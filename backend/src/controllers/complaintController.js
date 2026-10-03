import prisma from '../config/db.js';
import { classifyComplaint } from '../services/aiClassifier.js';
import { createNotification, notifyWardens } from '../services/notificationService.js';

// Helper to compute SLA deadline based on priority
function computeSlaDeadline(priority, customHours) {
  const hoursMap = {
    CRITICAL: 4,
    HIGH: 12,
    MEDIUM: 24,
    LOW: 48
  };
  const hours = customHours || hoursMap[priority] || 24;
  const deadline = new Date();
  deadline.setHours(deadline.getHours() + hours);
  return { deadline, hours };
}

// Generate human-friendly complaint code: HG-2026-0042
async function generateComplaintCode() {
  const year = new Date().getFullYear();
  const count = await prisma.complaint.count();
  const seq = String(count + 1).padStart(4, '0');
  return `HG-${year}-${seq}`;
}

export async function suggestClassification(req, res) {
  try {
    const { title, description } = req.body;
    if (!description && !title) {
      return res.status(400).json({ error: 'Title or description required for suggestion.' });
    }
    const suggestion = await classifyComplaint(description || '', title || '');
    return res.json({ suggestion });
  } catch (err) {
    console.error('Classification error:', err);
    return res.status(500).json({ error: 'Failed to generate classification suggestion.' });
  }
}

export async function createComplaint(req, res) {
  try {
    const studentId = req.user.id;
    const {
      title,
      description,
      hostelId,
      roomNumber,
      building,
      floor,
      category: userCategory,
      severity: userSeverity,
      preferredContact,
      images = [] // Array of image URLs or base64
    } = req.body;

    if (!title || !description || !hostelId || !roomNumber) {
      return res.status(400).json({ error: 'Title, description, hostel, and room number are required.' });
    }

    // Smart classification check
    const classification = await classifyComplaint(description, title);
    const finalCategory = userCategory || classification.category;
    const finalSeverity = userSeverity || classification.severity;
    const finalPriority = finalSeverity; // Initial priority defaults to severity

    const { deadline, hours } = computeSlaDeadline(finalPriority, classification.suggestedResponseHours);
    const complaintCode = await generateComplaintCode();

    const complaint = await prisma.complaint.create({
      data: {
        complaintCode,
        studentId,
        hostelId,
        roomNumber: String(roomNumber),
        building: building || 'Block A',
        floor: parseInt(floor) || 1,
        title,
        description,
        category: finalCategory,
        aiSuggestedCategory: classification.category,
        aiConfidence: classification.confidence,
        aiSuggestedSeverity: classification.severity,
        aiSuggestedResponseHours: classification.suggestedResponseHours,
        severity: finalSeverity,
        priority: finalPriority,
        status: 'SUBMITTED',
        preferredContact: preferredContact || req.user.phone || '',
        deadlineHours: hours,
        slaDeadline: deadline,
        timeline: {
          create: {
            status: 'SUBMITTED',
            action: 'Complaint Submitted',
            actorId: studentId,
            actorName: req.user.name,
            actorRole: 'STUDENT',
            notes: 'Complaint logged into Hostel Guardian system.'
          }
        },
        images: {
          create: images.map(img => ({
            imageUrl: typeof img === 'string' ? img : img.url,
            caption: typeof img === 'object' && img.caption ? img.caption : 'Initial complaint evidence',
            imageType: 'INITIAL_STUDENT'
          }))
        }
      },
      include: {
        hostel: true,
        student: { select: { id: true, name: true, email: true, phone: true } },
        timeline: true,
        images: true
      }
    });

    // Notify wardens
    await notifyWardens({
      title: `New ${complaint.priority} Complaint: ${complaint.complaintCode}`,
      message: `${req.user.name} reported a ${complaint.category} issue in Room ${complaint.roomNumber} (${complaint.hostel.name}).`,
      type: complaint.priority === 'CRITICAL' ? 'URGENT' : 'INFO',
      complaintId: complaint.id,
      hostelId: complaint.hostelId
    });

    // In-app confirmation to student
    await createNotification({
      userId: studentId,
      title: `Complaint Submitted (${complaint.complaintCode})`,
      message: `Your complaint for ${complaint.category} has been received and assigned standard SLA of ${hours}h.`,
      type: 'SUCCESS',
      complaintId: complaint.id
    });

    return res.status(201).json({
      message: 'Complaint created successfully',
      complaint
    });
  } catch (err) {
    console.error('Create complaint error:', err);
    return res.status(500).json({ error: 'Failed to create complaint.' });
  }
}

export async function getComplaints(req, res) {
  try {
    const { role, id: userId } = req.user;
    const {
      status,
      category,
      severity,
      priority,
      hostelId,
      search,
      page = 1,
      limit = 50
    } = req.query;

    const where = {};

    // Role-based visibility
    if (role === 'STUDENT') {
      where.studentId = userId;
    } else if (role === 'MAINTENANCE') {
      // Staff sees tasks assigned to them OR unassigned matching tasks
      where.OR = [
        { assignedStaffId: userId },
        { status: 'SUBMITTED' }
      ];
    }
    // Wardens can see everything

    // Filters
    if (status && status !== 'ALL') {
      where.status = status;
    }
    if (category && category !== 'ALL') {
      where.category = category;
    }
    if (severity && severity !== 'ALL') {
      where.severity = severity;
    }
    if (priority && priority !== 'ALL') {
      where.priority = priority;
    }
    if (hostelId && hostelId !== 'ALL') {
      where.hostelId = hostelId;
    }
    if (search) {
      where.OR = [
        { complaintCode: { contains: search } },
        { title: { contains: search } },
        { description: { contains: search } },
        { roomNumber: { contains: search } }
      ];
    }

    const complaints = await prisma.complaint.findMany({
      where,
      include: {
        hostel: { select: { id: true, name: true, code: true } },
        student: { select: { id: true, name: true, email: true, phone: true } },
        assignedStaff: { select: { id: true, name: true, phone: true } },
        images: true,
        repairEvidence: { include: { staff: { select: { name: true } } } },
        verifications: true
      },
      orderBy: [
        { priority: 'desc' },
        { createdAt: 'desc' }
      ],
      skip: (parseInt(page) - 1) * parseInt(limit),
      take: parseInt(limit)
    });

    const total = await prisma.complaint.count({ where });

    return res.json({
      complaints,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (err) {
    console.error('Get complaints error:', err);
    return res.status(500).json({ error: 'Failed to retrieve complaints.' });
  }
}

export async function getComplaintById(req, res) {
  try {
    const { id } = req.params;
    const complaint = await prisma.complaint.findUnique({
      where: { id },
      include: {
        hostel: true,
        student: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            studentProfile: true
          }
        },
        assignedStaff: {
          select: {
            id: true,
            name: true,
            phone: true,
            avatar: true,
            maintenanceProfile: true
          }
        },
        images: true,
        timeline: {
          orderBy: { createdAt: 'asc' }
        },
        repairEvidence: {
          include: {
            staff: { select: { name: true, phone: true } }
          }
        },
        verifications: {
          include: {
            student: { select: { name: true } }
          },
          orderBy: { verifiedAt: 'desc' }
        }
      }
    });

    if (!complaint) {
      return res.status(404).json({ error: 'Complaint not found.' });
    }

    // Role check: Students only view their own
    if (req.user.role === 'STUDENT' && complaint.studentId !== req.user.id) {
      return res.status(403).json({ error: 'Access denied to this complaint record.' });
    }

    return res.json({ complaint });
  } catch (err) {
    console.error('Get complaint detail error:', err);
    return res.status(500).json({ error: 'Failed to fetch complaint details.' });
  }
}

export async function assignComplaint(req, res) {
  try {
    const { id } = req.params;
    const { staffId, deadlineHours, notes } = req.body;

    if (!staffId) {
      return res.status(400).json({ error: 'Maintenance staff ID is required.' });
    }

    const staffUser = await prisma.user.findUnique({
      where: { id: staffId },
      include: { maintenanceProfile: true }
    });

    if (!staffUser || staffUser.role !== 'MAINTENANCE') {
      return res.status(400).json({ error: 'Selected user is not a valid maintenance staff member.' });
    }

    const complaint = await prisma.complaint.findUnique({ where: { id } });
    if (!complaint) {
      return res.status(404).json({ error: 'Complaint not found.' });
    }

    const hours = deadlineHours ? parseInt(deadlineHours) : complaint.deadlineHours;
    const newDeadline = new Date();
    newDeadline.setHours(newDeadline.getHours() + hours);

    const updated = await prisma.complaint.update({
      where: { id },
      data: {
        assignedStaffId: staffId,
        status: 'ASSIGNED',
        deadlineHours: hours,
        slaDeadline: newDeadline,
        timeline: {
          create: {
            status: 'ASSIGNED',
            action: 'Assigned to Maintenance Staff',
            actorId: req.user.id,
            actorName: req.user.name,
            actorRole: req.user.role,
            notes: notes || `Assigned to ${staffUser.name} (${staffUser.maintenanceProfile?.specialization || 'Maintenance'}). SLA set to ${hours} hours.`,
            metadataJson: JSON.stringify({ staffName: staffUser.name, staffCode: staffUser.maintenanceProfile?.staffCode })
          }
        }
      },
      include: {
        assignedStaff: true,
        timeline: true
      }
    });

    // Notify staff
    await createNotification({
      userId: staffId,
      title: `New Task Assigned: ${complaint.complaintCode}`,
      message: `You were assigned ${complaint.category} task in Room ${complaint.roomNumber}. Priority: ${complaint.priority}.`,
      type: 'INFO',
      complaintId: complaint.id
    });

    // Notify student
    await createNotification({
      userId: complaint.studentId,
      title: `Staff Assigned to Your Complaint`,
      message: `${staffUser.name} (${staffUser.maintenanceProfile?.specialization || 'Technician'}) has been assigned to fix your issue.`,
      type: 'INFO',
      complaintId: complaint.id
    });

    return res.json({ message: 'Complaint assigned successfully', complaint: updated });
  } catch (err) {
    console.error('Assign complaint error:', err);
    return res.status(500).json({ error: 'Failed to assign complaint.' });
  }
}

export async function startWork(req, res) {
  try {
    const { id } = req.params;
    const complaint = await prisma.complaint.findUnique({ where: { id } });
    if (!complaint) {
      return res.status(404).json({ error: 'Complaint not found.' });
    }

    if (complaint.assignedStaffId && complaint.assignedStaffId !== req.user.id && req.user.role !== 'WARDEN') {
      return res.status(403).json({ error: 'You are not assigned to this complaint.' });
    }

    const updated = await prisma.complaint.update({
      where: { id },
      data: {
        status: 'IN_PROGRESS',
        timeline: {
          create: {
            status: 'IN_PROGRESS',
            action: 'Repair Started',
            actorId: req.user.id,
            actorName: req.user.name,
            actorRole: req.user.role,
            notes: 'Maintenance staff has arrived on site and commenced diagnostic/repair work.'
          }
        }
      },
      include: { timeline: true }
    });

    // Notify student
    await createNotification({
      userId: complaint.studentId,
      title: `Repair In Progress (${complaint.complaintCode})`,
      message: `${req.user.name} has begun work on your ${complaint.category} complaint.`,
      type: 'INFO',
      complaintId: complaint.id
    });

    return res.json({ message: 'Work marked as in progress', complaint: updated });
  } catch (err) {
    console.error('Start work error:', err);
    return res.status(500).json({ error: 'Failed to update work status.' });
  }
}

export async function completeRepair(req, res) {
  try {
    const { id } = req.params;
    const { beforeImageUrl, afterImageUrl, repairNotes, partsUsed } = req.body;

    if (!afterImageUrl || !repairNotes) {
      return res.status(400).json({ error: 'After-repair photo and repair notes are required as proof of completion.' });
    }

    const complaint = await prisma.complaint.findUnique({
      where: { id },
      include: { student: true }
    });

    if (!complaint) {
      return res.status(404).json({ error: 'Complaint not found.' });
    }

    // Save repair evidence and update status to WAITING_FOR_STUDENT_VERIFICATION
    // CRITICAL DIFFERENTIATOR: Staff CANNOT permanently close!
    const updated = await prisma.complaint.update({
      where: { id },
      data: {
        status: 'WAITING_FOR_STUDENT_VERIFICATION',
        resolvedAt: new Date(),
        repairEvidence: {
          create: {
            staffId: req.user.id,
            beforeImageUrl: beforeImageUrl || null,
            afterImageUrl,
            repairNotes,
            partsUsed: partsUsed || null
          }
        },
        timeline: {
          create: {
            status: 'WAITING_FOR_STUDENT_VERIFICATION',
            action: 'Repair Completed by Staff (Awaiting Student Verification)',
            actorId: req.user.id,
            actorName: req.user.name,
            actorRole: req.user.role,
            notes: `Repair concluded: "${repairNotes}". Parts used: ${partsUsed || 'None'}. Submitted for student sign-off.`,
            metadataJson: JSON.stringify({ afterImageUrl, beforeImageUrl, partsUsed })
          }
        }
      },
      include: {
        repairEvidence: true,
        timeline: true
      }
    });

    // Notify student to verify
    await createNotification({
      userId: complaint.studentId,
      title: `Verification Needed: Complaint ${complaint.complaintCode}`,
      message: `Staff marked your ${complaint.category} repair as completed. Please review the repair proof and verify if the issue is solved.`,
      type: 'URGENT',
      complaintId: complaint.id
    });

    return res.json({
      message: 'Repair marked as completed and submitted for student verification.',
      complaint: updated
    });
  } catch (err) {
    console.error('Complete repair error:', err);
    return res.status(500).json({ error: 'Failed to submit repair completion.' });
  }
}

export async function verifyComplaint(req, res) {
  try {
    const { id } = req.params;
    const { isFixed, feedbackRating, studentComments, reopenImageUrl } = req.body;

    if (typeof isFixed !== 'boolean') {
      return res.status(400).json({ error: 'Verification status (isFixed: true/false) is required.' });
    }

    const complaint = await prisma.complaint.findUnique({
      where: { id },
      include: {
        student: true,
        assignedStaff: true,
        hostel: true
      }
    });

    if (!complaint) {
      return res.status(404).json({ error: 'Complaint not found.' });
    }

    // Only the student who filed it (or admin) can verify
    if (req.user.role === 'STUDENT' && complaint.studentId !== req.user.id) {
      return res.status(403).json({ error: 'Only the complainant student can verify the repair.' });
    }

    if (isFixed) {
      // Flow: Student confirms fixed -> VERIFIED -> CLOSED
      const verified = await prisma.complaint.update({
        where: { id },
        data: {
          status: 'CLOSED',
          verifiedAt: new Date(),
          verifications: {
            create: {
              studentId: req.user.id,
              isFixed: true,
              feedbackRating: feedbackRating ? parseInt(feedbackRating) : 5,
              studentComments: studentComments || 'Issue resolved to satisfaction.'
            }
          },
          timeline: {
            create: {
              status: 'CLOSED',
              action: 'Student Verified & Complaint Closed',
              actorId: req.user.id,
              actorName: req.user.name,
              actorRole: 'STUDENT',
              notes: `Student confirmed repair: "Problem Fixed". Rating: ${feedbackRating || 5}/5. Feedback: "${studentComments || 'Satisfied'}". Complaint permanently closed.`,
              metadataJson: JSON.stringify({ rating: feedbackRating || 5, feedback: studentComments })
            }
          }
        },
        include: {
          verifications: true,
          timeline: true
        }
      });

      // Update maintenance staff stats
      if (complaint.assignedStaffId) {
        await prisma.maintenanceProfile.updateMany({
          where: { userId: complaint.assignedStaffId },
          data: { totalRepairs: { increment: 1 } }
        });

        await createNotification({
          userId: complaint.assignedStaffId,
          title: `Task Verified & Closed (${complaint.complaintCode})`,
          message: `Student verified your repair in Room ${complaint.roomNumber}. Thank you! Rating: ${feedbackRating || 5}★`,
          type: 'SUCCESS',
          complaintId: complaint.id
        });
      }

      await notifyWardens({
        title: `Complaint Closed: ${complaint.complaintCode}`,
        message: `${complaint.category} issue in ${complaint.hostel.name} Room ${complaint.roomNumber} confirmed fixed by student.`,
        type: 'SUCCESS',
        complaintId: complaint.id
      });

      return res.json({
        message: 'Complaint successfully verified and permanently closed.',
        complaint: verified
      });
    } else {
      // Flow: Student says problem STILL exists -> REOPENED -> returns to IN_PROGRESS/ASSIGNED
      const updated = await prisma.complaint.update({
        where: { id },
        data: {
          status: 'REOPENED',
          reopenedAt: new Date(),
          reopenedCount: { increment: 1 },
          verifications: {
            create: {
              studentId: req.user.id,
              isFixed: false,
              studentComments: studentComments || 'Problem still exists after repair attempt.'
            }
          },
          images: reopenImageUrl ? {
            create: {
              imageUrl: reopenImageUrl,
              caption: 'Student evidence showing unresolved problem',
              imageType: 'REOPEN_EVIDENCE'
            }
          } : undefined,
          timeline: {
            create: {
              status: 'REOPENED',
              action: 'Repair Rejected by Student (REOPENED)',
              actorId: req.user.id,
              actorName: req.user.name,
              actorRole: 'STUDENT',
              notes: `Student reported: "Problem Still Exists". Reason: "${studentComments || 'Repair did not fix the core issue'}". Task flagged for immediate re-work.`,
              metadataJson: JSON.stringify({ studentReason: studentComments, reopenPhoto: reopenImageUrl })
            }
          }
        },
        include: {
          verifications: true,
          timeline: true
        }
      });

      // Alert maintenance staff
      if (complaint.assignedStaffId) {
        await createNotification({
          userId: complaint.assignedStaffId,
          title: `REOPEN ALERT: Complaint ${complaint.complaintCode}`,
          message: `Student verified that issue is NOT fixed in Room ${complaint.roomNumber}. Reason: ${studentComments}. Immediate re-visit required.`,
          type: 'REOPENED',
          complaintId: complaint.id
        });
      }

      // Alert wardens
      await notifyWardens({
        title: `REOPENED COMPLAINT: ${complaint.complaintCode}`,
        message: `Student rejected repair in ${complaint.hostel.name} Room ${complaint.roomNumber}. Reason: "${studentComments}". Requires supervisor oversight.`,
        type: 'REOPENED',
        complaintId: complaint.id
      });

      return res.json({
        message: 'Complaint marked as REOPENED. Staff has been notified for re-work.',
        complaint: updated
      });
    }
  } catch (err) {
    console.error('Verify complaint error:', err);
    return res.status(500).json({ error: 'Failed to verify complaint.' });
  }
}

export async function overridePriority(req, res) {
  try {
    const { id } = req.params;
    const { priority, severity, reason } = req.body;

    const complaint = await prisma.complaint.findUnique({ where: { id } });
    if (!complaint) {
      return res.status(404).json({ error: 'Complaint not found.' });
    }

    const updated = await prisma.complaint.update({
      where: { id },
      data: {
        priority: priority || complaint.priority,
        severity: severity || complaint.severity,
        priorityOverridden: true,
        priorityOverrideReason: reason || 'Manual administrative override by Warden.',
        timeline: {
          create: {
            status: complaint.status,
            action: 'Priority Overridden by Warden',
            actorId: req.user.id,
            actorName: req.user.name,
            actorRole: 'WARDEN',
            notes: `Priority adjusted from ${complaint.priority} to ${priority || complaint.priority}. Reason: ${reason || 'Warden assessment'}.`
          }
        }
      },
      include: { timeline: true }
    });

    return res.json({ message: 'Priority updated', complaint: updated });
  } catch (err) {
    console.error('Override priority error:', err);
    return res.status(500).json({ error: 'Failed to override priority.' });
  }
}

export async function escalateComplaint(req, res) {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    const complaint = await prisma.complaint.findUnique({ where: { id } });
    if (!complaint) {
      return res.status(404).json({ error: 'Complaint not found.' });
    }

    const updated = await prisma.complaint.update({
      where: { id },
      data: {
        status: 'ESCALATED',
        priority: 'CRITICAL',
        timeline: {
          create: {
            status: 'ESCALATED',
            action: 'Complaint Escalated',
            actorId: req.user.id,
            actorName: req.user.name,
            actorRole: req.user.role,
            notes: reason || 'Complaint exceeded SLA resolution threshold or flagged by supervisor.'
          }
        }
      },
      include: { timeline: true }
    });

    await notifyWardens({
      title: `ESCALATION: ${complaint.complaintCode}`,
      message: `Complaint in Room ${complaint.roomNumber} has been ESCALATED. Reason: ${reason || 'SLA Overdue'}.`,
      type: 'URGENT',
      complaintId: complaint.id
    });

    return res.json({ message: 'Complaint escalated', complaint: updated });
  } catch (err) {
    console.error('Escalate complaint error:', err);
    return res.status(500).json({ error: 'Failed to escalate complaint.' });
  }
}
