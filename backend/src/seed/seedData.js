import bcrypt from 'bcryptjs';
import prisma from '../config/db.js';

async function seed() {
  console.log('🌱 Starting Hostel Guardian database seed...');

  // Clean existing data
  await prisma.verification.deleteMany();
  await prisma.repairEvidence.deleteMany();
  await prisma.complaintTimeline.deleteMany();
  await prisma.complaintImage.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.preventiveInspection.deleteMany();
  await prisma.complaint.deleteMany();
  await prisma.room.deleteMany();
  await prisma.studentProfile.deleteMany();
  await prisma.wardenProfile.deleteMany();
  await prisma.maintenanceProfile.deleteMany();
  await prisma.hostel.deleteMany();
  await prisma.user.deleteMany();

  const defaultPasswordHash = await bcrypt.hash('password123', 10);

  // 1. Hostels
  const aryabhatta = await prisma.hostel.create({
    data: {
      name: 'Aryabhatta Boys Hostel',
      code: 'ABH',
      totalFloors: 4,
      totalRooms: 120,
      description: 'North Campus Senior Engineering Boys Hostel'
    }
  });

  const gargi = await prisma.hostel.create({
    data: {
      name: 'Gargi Girls Hostel',
      code: 'GGH',
      totalFloors: 4,
      totalRooms: 100,
      description: 'South Campus Girls Hostel with attached washrooms'
    }
  });

  const ramanujan = await prisma.hostel.create({
    data: {
      name: 'Ramanujan PG Hostel',
      code: 'RPH',
      totalFloors: 3,
      totalRooms: 80,
      description: 'Postgraduate and Research Scholar Residency'
    }
  });

  console.log('✅ Created 3 Hostels');

  // 2. Rooms
  const roomsData = [
    // Aryabhatta
    { hostelId: aryabhatta.id, block: 'Block A', floor: 1, roomNumber: 'A101' },
    { hostelId: aryabhatta.id, block: 'Block A', floor: 1, roomNumber: 'A102' },
    { hostelId: aryabhatta.id, block: 'Block A', floor: 1, roomNumber: 'A103' },
    { hostelId: aryabhatta.id, block: 'Block A', floor: 1, roomNumber: 'A104' },
    { hostelId: aryabhatta.id, block: 'Block A', floor: 2, roomNumber: 'A201' },
    { hostelId: aryabhatta.id, block: 'Block A', floor: 2, roomNumber: 'A202' },
    // Gargi
    { hostelId: gargi.id, block: 'Block B', floor: 1, roomNumber: 'B101' },
    { hostelId: gargi.id, block: 'Block B', floor: 1, roomNumber: 'B102' },
    { hostelId: gargi.id, block: 'Block B', floor: 2, roomNumber: 'B201' },
    { hostelId: gargi.id, block: 'Block B', floor: 2, roomNumber: 'B202' },
    { hostelId: gargi.id, block: 'Block B', floor: 2, roomNumber: 'B203' },
    { hostelId: gargi.id, block: 'Block B', floor: 2, roomNumber: 'B204' },
    // Ramanujan
    { hostelId: ramanujan.id, block: 'Block C', floor: 1, roomNumber: 'C101' },
    { hostelId: ramanujan.id, block: 'Block C', floor: 1, roomNumber: 'C102' },
    { hostelId: ramanujan.id, block: 'Block C', floor: 2, roomNumber: 'C201' }
  ];

  for (const r of roomsData) {
    await prisma.room.create({ data: r });
  }
  console.log(`✅ Created ${roomsData.length} Rooms`);

  // 3. Wardens
  const warden1 = await prisma.user.create({
    data: {
      email: 'warden.ramesh@hostelguardian.edu',
      passwordHash: defaultPasswordHash,
      name: 'Dr. Ramesh Kumar',
      role: 'WARDEN',
      phone: '+91 98765 43210',
      wardenProfile: {
        create: {
          designation: 'Chief Warden',
          officeLocation: 'Admin Block, Ground Floor',
          hostelId: aryabhatta.id
        }
      }
    }
  });

  const warden2 = await prisma.user.create({
    data: {
      email: 'warden.sunita@hostelguardian.edu',
      passwordHash: defaultPasswordHash,
      name: 'Prof. Sunita Menon',
      role: 'WARDEN',
      phone: '+91 98765 43211',
      wardenProfile: {
        create: {
          designation: 'Senior Warden',
          officeLocation: 'Gargi Wing A, Office 101',
          hostelId: gargi.id
        }
      }
    }
  });

  console.log('✅ Created 2 Wardens');

  // 4. Maintenance Staff
  const staffPlumber = await prisma.user.create({
    data: {
      email: 'raju.plumber@hostelguardian.edu',
      passwordHash: defaultPasswordHash,
      name: 'Raju M.',
      role: 'MAINTENANCE',
      phone: '+91 98111 22334',
      maintenanceProfile: {
        create: {
          specialization: 'Plumbing',
          staffCode: 'STF-PLM-01',
          rating: 4.8,
          totalRepairs: 48
        }
      }
    }
  });

  const staffElectrician = await prisma.user.create({
    data: {
      email: 'vikram.electrician@hostelguardian.edu',
      passwordHash: defaultPasswordHash,
      name: 'Vikram Sharma',
      role: 'MAINTENANCE',
      phone: '+91 98111 22335',
      maintenanceProfile: {
        create: {
          specialization: 'Electrical',
          staffCode: 'STF-ELE-02',
          rating: 4.9,
          totalRepairs: 62
        }
      }
    }
  });

  const staffCarpenter = await prisma.user.create({
    data: {
      email: 'suresh.carpenter@hostelguardian.edu',
      passwordHash: defaultPasswordHash,
      name: 'Suresh Kumar',
      role: 'MAINTENANCE',
      phone: '+91 98111 22336',
      maintenanceProfile: {
        create: {
          specialization: 'Furniture',
          staffCode: 'STF-FUR-03',
          rating: 4.6,
          totalRepairs: 31
        }
      }
    }
  });

  const staffNetwork = await prisma.user.create({
    data: {
      email: 'anil.network@hostelguardian.edu',
      passwordHash: defaultPasswordHash,
      name: 'Anil Das',
      role: 'MAINTENANCE',
      phone: '+91 98111 22337',
      maintenanceProfile: {
        create: {
          specialization: 'Internet/Wi-Fi',
          staffCode: 'STF-NET-04',
          rating: 4.7,
          totalRepairs: 55
        }
      }
    }
  });

  const staffGeneral = await prisma.user.create({
    data: {
      email: 'mahesh.facility@hostelguardian.edu',
      passwordHash: defaultPasswordHash,
      name: 'Mahesh Rao',
      role: 'MAINTENANCE',
      phone: '+91 98111 22338',
      maintenanceProfile: {
        create: {
          specialization: 'Common Area',
          staffCode: 'STF-GEN-05',
          rating: 4.5,
          totalRepairs: 28
        }
      }
    }
  });

  console.log('✅ Created 5 Maintenance Staff');

  // 5. Students
  const student1 = await prisma.user.create({
    data: {
      email: 'aarav.student@hostelguardian.edu',
      passwordHash: defaultPasswordHash,
      name: 'Aarav Sharma',
      role: 'STUDENT',
      phone: '+91 91234 56780',
      studentProfile: {
        create: {
          rollNo: '22CS0101',
          hostelId: aryabhatta.id,
          building: 'Block A',
          floor: 1,
          roomNo: 'A103',
          department: 'Computer Science',
          year: 3
        }
      }
    }
  });

  const student2 = await prisma.user.create({
    data: {
      email: 'priya.student@hostelguardian.edu',
      passwordHash: defaultPasswordHash,
      name: 'Priya Patel',
      role: 'STUDENT',
      phone: '+91 91234 56781',
      studentProfile: {
        create: {
          rollNo: '22EC0142',
          hostelId: gargi.id,
          building: 'Block B',
          floor: 2,
          roomNo: 'B204',
          department: 'Electronics',
          year: 3
        }
      }
    }
  });

  const student3 = await prisma.user.create({
    data: {
      email: 'rohan.student@hostelguardian.edu',
      passwordHash: defaultPasswordHash,
      name: 'Rohan Verma',
      role: 'STUDENT',
      phone: '+91 91234 56782',
      studentProfile: {
        create: {
          rollNo: '21ME0088',
          hostelId: aryabhatta.id,
          building: 'Block A',
          floor: 1,
          roomNo: 'A104',
          department: 'Mechanical',
          year: 4
        }
      }
    }
  });

  const student4 = await prisma.user.create({
    data: {
      email: 'ananya.student@hostelguardian.edu',
      passwordHash: defaultPasswordHash,
      name: 'Ananya Sen',
      role: 'STUDENT',
      phone: '+91 91234 56783',
      studentProfile: {
        create: {
          rollNo: '23IT0210',
          hostelId: gargi.id,
          building: 'Block B',
          floor: 1,
          roomNo: 'B101',
          department: 'Information Tech',
          year: 2
        }
      }
    }
  });

  const student5 = await prisma.user.create({
    data: {
      email: 'karthik.student@hostelguardian.edu',
      passwordHash: defaultPasswordHash,
      name: 'Karthik Nair',
      role: 'STUDENT',
      phone: '+91 91234 56784',
      studentProfile: {
        create: {
          rollNo: '22EE0054',
          hostelId: ramanujan.id,
          building: 'Block C',
          floor: 1,
          roomNo: 'C102',
          department: 'Electrical Eng',
          year: 3
        }
      }
    }
  });

  console.log('✅ Created 5 Students');

  // Realistic sample photo URLs (using Unsplash high-res maintenance/hardware images)
  const IMG_LEAK = 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=600&q=80';
  const IMG_PIPE_FIXED = 'https://images.unsplash.com/photo-1581244277943-fe4a9c777189?auto=format&fit=crop&w=600&q=80';
  const IMG_ELECTRICAL = 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=600&q=80';
  const IMG_FAN = 'https://images.unsplash.com/photo-1541888946425-d0fbb186c5f7?auto=format&fit=crop&w=600&q=80';
  const IMG_FURNITURE = 'https://images.unsplash.com/photo-1538688525198-9b88f6f53126?auto=format&fit=crop&w=600&q=80';
  const IMG_WIFI = 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=600&q=80';

  // 6. Complaints & Seed Lifecycle Records
  // We'll create:
  // - 1 Waiting for Student Verification with full repair proof (Aarav Sharma - A103)
  // - 1 Reopened complaint (Priya Patel - B204)
  // - 1 In Progress task assigned to staff
  // - 1 Critical Escalated task
  // - 4 Recurring Plumbing complaints in Gargi Hostel (B201, B202, B203, B204) to trigger recurring detection!
  // - 10+ varied closed and active complaints

  // Complaint 1: WAITING FOR STUDENT VERIFICATION (Perfect for student demo verification!)
  const c1 = await prisma.complaint.create({
    data: {
      complaintCode: 'HG-2026-0001',
      studentId: student1.id,
      hostelId: aryabhatta.id,
      roomNumber: 'A103',
      building: 'Block A',
      floor: 1,
      title: 'Water dripping continuously from bathroom washbasin pipe',
      description: 'The cold water flex pipe under the washbasin in Room A103 has a constant drip, soaking the floor tiles.',
      category: 'Plumbing',
      aiSuggestedCategory: 'Plumbing',
      aiConfidence: 0.94,
      aiSuggestedSeverity: 'HIGH',
      aiSuggestedResponseHours: 4,
      severity: 'HIGH',
      priority: 'HIGH',
      status: 'WAITING_FOR_STUDENT_VERIFICATION',
      assignedStaffId: staffPlumber.id,
      deadlineHours: 4,
      slaDeadline: new Date(Date.now() + 4 * 3600000),
      createdAt: new Date(Date.now() - 3 * 3600000),
      resolvedAt: new Date(Date.now() - 30 * 60000),
      images: {
        create: [{
          imageUrl: IMG_LEAK,
          caption: 'Leaking joint below washbasin',
          imageType: 'INITIAL_STUDENT'
        }]
      },
      repairEvidence: {
        create: {
          staffId: staffPlumber.id,
          beforeImageUrl: IMG_LEAK,
          afterImageUrl: IMG_PIPE_FIXED,
          repairNotes: 'Replaced degraded rubber washer and PTFE teflon tape on the 1/2 inch connector pipe. Tested under full pressure for 10 minutes, zero leakage.',
          partsUsed: '1x Flexible Braided Inlet Pipe, Teflon Seal Tape'
        }
      },
      timeline: {
        create: [
          {
            status: 'SUBMITTED',
            action: 'Complaint Submitted',
            actorName: student1.name,
            actorRole: 'STUDENT',
            notes: 'Reported with photo evidence.',
            createdAt: new Date(Date.now() - 3 * 3600000)
          },
          {
            status: 'ASSIGNED',
            action: 'Assigned to Maintenance Staff',
            actorName: warden1.name,
            actorRole: 'WARDEN',
            notes: `Assigned to Raju M. (Senior Plumber). Priority set to HIGH.`,
            createdAt: new Date(Date.now() - 2.5 * 3600000)
          },
          {
            status: 'IN_PROGRESS',
            action: 'Repair Started',
            actorName: staffPlumber.name,
            actorRole: 'MAINTENANCE',
            notes: 'Arrived at Room A103 with replacement fittings.',
            createdAt: new Date(Date.now() - 1.5 * 3600000)
          },
          {
            status: 'WAITING_FOR_STUDENT_VERIFICATION',
            action: 'Repair Completed by Staff (Awaiting Student Verification)',
            actorName: staffPlumber.name,
            actorRole: 'MAINTENANCE',
            notes: 'Fittings replaced and pressure tested. Awaiting student verification sign-off.',
            createdAt: new Date(Date.now() - 30 * 60000)
          }
        ]
      }
    }
  });

  // Complaint 2: REOPENED COMPLAINT (Demonstrates the student accountability loop!)
  const c2 = await prisma.complaint.create({
    data: {
      complaintCode: 'HG-2026-0002',
      studentId: student2.id,
      hostelId: gargi.id,
      roomNumber: 'B204',
      building: 'Block B',
      floor: 2,
      title: 'Ceiling fan makes loud grinding noise and wobbles at speed 3+',
      description: 'The ceiling fan regulator vibrates heavily and motor bearing seems worn out.',
      category: 'AC/Fan',
      aiSuggestedCategory: 'AC/Fan',
      aiConfidence: 0.91,
      aiSuggestedSeverity: 'MEDIUM',
      aiSuggestedResponseHours: 12,
      severity: 'MEDIUM',
      priority: 'MEDIUM',
      status: 'REOPENED',
      reopenedCount: 1,
      reopenedAt: new Date(Date.now() - 4 * 3600000),
      assignedStaffId: staffElectrician.id,
      deadlineHours: 12,
      slaDeadline: new Date(Date.now() + 6 * 3600000),
      createdAt: new Date(Date.now() - 24 * 3600000),
      images: {
        create: [{
          imageUrl: IMG_FAN,
          caption: 'Fan blade wobbling',
          imageType: 'INITIAL_STUDENT'
        }]
      },
      verifications: {
        create: {
          studentId: student2.id,
          isFixed: false,
          studentComments: 'Technician tightened the external screws, but when turned to speed 4 the loud mechanical humming and wobble still persists.',
          verifiedAt: new Date(Date.now() - 4 * 3600000)
        }
      },
      timeline: {
        create: [
          {
            status: 'SUBMITTED',
            action: 'Complaint Submitted',
            actorName: student2.name,
            actorRole: 'STUDENT',
            notes: 'Logged complaint regarding fan grinding sound.',
            createdAt: new Date(Date.now() - 24 * 3600000)
          },
          {
            status: 'ASSIGNED',
            action: 'Assigned to Maintenance',
            actorName: warden2.name,
            actorRole: 'WARDEN',
            notes: 'Assigned to Vikram Sharma.',
            createdAt: new Date(Date.now() - 20 * 3600000)
          },
          {
            status: 'WAITING_FOR_STUDENT_VERIFICATION',
            action: 'Repair Completed by Staff',
            actorName: staffElectrician.name,
            actorRole: 'MAINTENANCE',
            notes: 'Tightened downrod mounting bolts.',
            createdAt: new Date(Date.now() - 6 * 3600000)
          },
          {
            status: 'REOPENED',
            action: 'Repair Rejected by Student (REOPENED)',
            actorName: student2.name,
            actorRole: 'STUDENT',
            notes: 'Student selected "Problem Still Exists". Reason: Internal motor bearing noise remains unresolved.',
            createdAt: new Date(Date.now() - 4 * 3600000)
          }
        ]
      }
    }
  });

  // Complaint 3: IN_PROGRESS (Staff currently fixing)
  const c3 = await prisma.complaint.create({
    data: {
      complaintCode: 'HG-2026-0003',
      studentId: student3.id,
      hostelId: aryabhatta.id,
      roomNumber: 'A104',
      building: 'Block A',
      floor: 1,
      title: 'Power socket burnt with spark smell when charging laptop',
      description: 'Right wall 3-pin socket had an electrical spark and has charred black plastic marks.',
      category: 'Electrical',
      aiSuggestedCategory: 'Electrical',
      aiConfidence: 0.96,
      aiSuggestedSeverity: 'CRITICAL',
      aiSuggestedResponseHours: 2,
      severity: 'CRITICAL',
      priority: 'CRITICAL',
      status: 'IN_PROGRESS',
      assignedStaffId: staffElectrician.id,
      deadlineHours: 2,
      slaDeadline: new Date(Date.now() + 1 * 3600000),
      createdAt: new Date(Date.now() - 2 * 3600000),
      images: {
        create: [{
          imageUrl: IMG_ELECTRICAL,
          caption: 'Burn mark on socket plate',
          imageType: 'INITIAL_STUDENT'
        }]
      },
      timeline: {
        create: [
          {
            status: 'SUBMITTED',
            action: 'Complaint Submitted',
            actorName: student3.name,
            actorRole: 'STUDENT',
            notes: 'Reported critical electrical burning smell.',
            createdAt: new Date(Date.now() - 2 * 3600000)
          },
          {
            status: 'ASSIGNED',
            action: 'Emergency Dispatch',
            actorName: warden1.name,
            actorRole: 'WARDEN',
            notes: 'Priority CRITICAL - Dispatched Vikram Sharma immediately.',
            createdAt: new Date(Date.now() - 1.8 * 3600000)
          },
          {
            status: 'IN_PROGRESS',
            action: 'Power Isolated & Diagnostics Underway',
            actorName: staffElectrician.name,
            actorRole: 'MAINTENANCE',
            notes: 'Main room breaker switched off; opening modular gang box to replace burned 16A socket.',
            createdAt: new Date(Date.now() - 45 * 60000)
          }
        ]
      }
    }
  });

  // Complaint 4: ESCALATED (Overdue SLA)
  const c4 = await prisma.complaint.create({
    data: {
      complaintCode: 'HG-2026-0004',
      studentId: student5.id,
      hostelId: ramanujan.id,
      roomNumber: 'C102',
      building: 'Block C',
      floor: 1,
      title: 'Overhead solar water geyser inlet valve broken',
      description: 'Intermittent hot water supply causing complete disruption on Floor 1.',
      category: 'Water Supply',
      aiSuggestedCategory: 'Water Supply',
      aiConfidence: 0.89,
      aiSuggestedSeverity: 'HIGH',
      aiSuggestedResponseHours: 12,
      severity: 'HIGH',
      priority: 'CRITICAL',
      status: 'ESCALATED',
      deadlineHours: 12,
      slaDeadline: new Date(Date.now() - 5 * 3600000), // SLA expired!
      createdAt: new Date(Date.now() - 36 * 3600000),
      timeline: {
        create: [
          {
            status: 'SUBMITTED',
            action: 'Complaint Submitted',
            actorName: student5.name,
            actorRole: 'STUDENT',
            createdAt: new Date(Date.now() - 36 * 3600000)
          },
          {
            status: 'ESCALATED',
            action: 'Automated SLA Escalation',
            actorName: 'System Engine',
            actorRole: 'SYSTEM',
            notes: 'Resolution deadline passed without technician closure. Flagged to Chief Warden.',
            createdAt: new Date(Date.now() - 5 * 3600000)
          }
        ]
      }
    }
  });

  // Complaint 5: VERIFIED & CLOSED (Shows successful student resolution loop with 5★ feedback!)
  const c5 = await prisma.complaint.create({
    data: {
      complaintCode: 'HG-2026-0005',
      studentId: student4.id,
      hostelId: gargi.id,
      roomNumber: 'B101',
      building: 'Block B',
      floor: 1,
      title: 'Study table drawer slider stuck and broken rail',
      description: 'The right-hand wooden slider on the dorm desk came off its track and would not close.',
      category: 'Furniture',
      aiSuggestedCategory: 'Furniture',
      aiConfidence: 0.92,
      aiSuggestedSeverity: 'LOW',
      aiSuggestedResponseHours: 24,
      severity: 'LOW',
      priority: 'LOW',
      status: 'CLOSED',
      assignedStaffId: staffCarpenter.id,
      deadlineHours: 24,
      slaDeadline: new Date(Date.now() - 10 * 3600000),
      createdAt: new Date(Date.now() - 48 * 3600000),
      resolvedAt: new Date(Date.now() - 14 * 3600000),
      verifiedAt: new Date(Date.now() - 12 * 3600000),
      images: {
        create: [{
          imageUrl: IMG_FURNITURE,
          caption: 'Dorm study table',
          imageType: 'INITIAL_STUDENT'
        }]
      },
      repairEvidence: {
        create: {
          staffId: staffCarpenter.id,
          afterImageUrl: IMG_FURNITURE,
          repairNotes: 'Replaced wooden runner guide with smooth metal telescopic channel. Drawer operates smoothly.',
          partsUsed: '1x 14-inch Drawer Telescopic Channel Pair, 8x Wood Screws',
          completedAt: new Date(Date.now() - 14 * 3600000)
        }
      },
      verifications: {
        create: {
          studentId: student4.id,
          isFixed: true,
          feedbackRating: 5,
          studentComments: 'Super fast and clean work. The drawer is very smooth now!',
          verifiedAt: new Date(Date.now() - 12 * 3600000)
        }
      },
      timeline: {
        create: [
          {
            status: 'SUBMITTED',
            action: 'Complaint Submitted',
            actorName: student4.name,
            actorRole: 'STUDENT',
            createdAt: new Date(Date.now() - 48 * 3600000)
          },
          {
            status: 'ASSIGNED',
            action: 'Assigned to Staff',
            actorName: warden2.name,
            actorRole: 'WARDEN',
            notes: 'Assigned to Suresh Kumar (Carpentry)',
            createdAt: new Date(Date.now() - 40 * 3600000)
          },
          {
            status: 'WAITING_FOR_STUDENT_VERIFICATION',
            action: 'Repair Completed',
            actorName: staffCarpenter.name,
            actorRole: 'MAINTENANCE',
            notes: 'Installed metal telescopic channel.',
            createdAt: new Date(Date.now() - 14 * 3600000)
          },
          {
            status: 'CLOSED',
            action: 'Student Verified & Complaint Closed',
            actorName: student4.name,
            actorRole: 'STUDENT',
            notes: 'Student confirmed: "Problem Fixed". Rating 5/5.',
            createdAt: new Date(Date.now() - 12 * 3600000)
          }
        ]
      }
    }
  });

  // 7. Cluster of Plumbing Complaints in Gargi Hostel (Block B) to trigger Recurring Pattern
  // Rooms: B201, B202, B203, B204 (4 complaints in last 15 days)
  const plumbingClusterData = [
    {
      code: 'HG-2026-0006',
      room: 'B201',
      title: 'Drain pipe water backflow into bathroom floor trap',
      desc: 'Whenever next room uses shower, soapy water backs up through our floor drain in B201.',
      status: 'CLOSED'
    },
    {
      code: 'HG-2026-0007',
      room: 'B202',
      title: 'Water leaking continuously behind bathroom commode wall',
      desc: 'Audible hissing sound behind the tile wall and wet seepage on the floor in B202.',
      status: 'IN_PROGRESS'
    },
    {
      code: 'HG-2026-0008',
      room: 'B203',
      title: 'Low water pressure and sputtering tap in washbasin',
      desc: 'Brownish residue and air pockets in water pipeline in Room B203.',
      status: 'WAITING_FOR_STUDENT_VERIFICATION'
    },
    {
      code: 'HG-2026-0009',
      room: 'B204',
      title: 'Bathroom ceiling damp patch dripping drops at night',
      desc: 'Water seepage spreading across ceiling above the geyser in Room B204.',
      status: 'SUBMITTED'
    }
  ];

  for (const p of plumbingClusterData) {
    await prisma.complaint.create({
      data: {
        complaintCode: p.code,
        studentId: student2.id,
        hostelId: gargi.id,
        roomNumber: p.room,
        building: 'Block B',
        floor: 2,
        title: p.title,
        description: p.desc,
        category: 'Plumbing',
        aiSuggestedCategory: 'Plumbing',
        aiConfidence: 0.93,
        aiSuggestedSeverity: 'HIGH',
        aiSuggestedResponseHours: 4,
        severity: 'HIGH',
        priority: 'HIGH',
        status: p.status,
        assignedStaffId: staffPlumber.id,
        createdAt: new Date(Date.now() - Math.floor(Math.random() * 12 + 2) * 86400000),
        images: {
          create: [{
            imageUrl: IMG_LEAK,
            caption: 'Plumbing issue proof',
            imageType: 'INITIAL_STUDENT'
          }]
        },
        timeline: {
          create: [{
            status: p.status,
            action: `Complaint in ${p.status}`,
            actorName: 'System / Staff',
            actorRole: 'SYSTEM',
            notes: 'Logged for block maintenance review.'
          }]
        }
      }
    });
  }

  // 8. Additional realistic complaints for analytics distribution
  const additionalComplaints = [
    { title: 'Wi-Fi access point in 1st floor corridor dropping packets', cat: 'Internet/Wi-Fi', host: aryabhatta, room: 'A101', status: 'IN_PROGRESS', staff: staffNetwork, prio: 'MEDIUM', student: student1, img: IMG_WIFI },
    { title: 'Common washroom mirror broken near washbasin 3', cat: 'Common Area', host: aryabhatta, room: 'A102', status: 'SUBMITTED', staff: staffGeneral, prio: 'LOW', student: student3, img: IMG_LEAK },
    { title: 'Ceiling fan regulator knob broken off', cat: 'AC/Fan', host: aryabhatta, room: 'A201', status: 'CLOSED', staff: staffElectrician, prio: 'LOW', student: student1, img: IMG_FAN },
    { title: 'Balcony mesh latch loose and rusted', cat: 'Security', host: gargi, room: 'B102', status: 'SUBMITTED', staff: staffCarpenter, prio: 'MEDIUM', student: student4, img: IMG_FURNITURE },
    { title: 'Dirty staircase after rain storm - wet mud', cat: 'Cleaning', host: gargi, room: 'B201', status: 'CLOSED', staff: staffGeneral, prio: 'LOW', student: student2, img: IMG_LEAK },
    { title: 'Curtain rod fell from wall anchor', cat: 'Furniture', host: ramanujan, room: 'C101', status: 'CLOSED', staff: staffCarpenter, prio: 'LOW', student: student5, img: IMG_FURNITURE },
    { title: 'Cold drinking water cooler unit leaking on 2nd floor', cat: 'Water Supply', host: aryabhatta, room: 'A202', status: 'ASSIGNED', staff: staffPlumber, prio: 'HIGH', student: student3, img: IMG_LEAK },
    { title: 'Exhaust fan stopped spinning in washroom', cat: 'Bathroom', host: gargi, room: 'B203', status: 'IN_PROGRESS', staff: staffElectrician, prio: 'MEDIUM', student: student2, img: IMG_FAN },
    { title: 'Wi-Fi portal login fails with IP conflict', cat: 'Internet/Wi-Fi', host: ramanujan, room: 'C201', status: 'CLOSED', staff: staffNetwork, prio: 'MEDIUM', student: student5, img: IMG_WIFI },
    { title: 'Main door lock cylinder stiff to turn', cat: 'Security', host: aryabhatta, room: 'A103', status: 'CLOSED', staff: staffCarpenter, prio: 'MEDIUM', student: student1, img: IMG_FURNITURE },
    { title: 'Dustbins outside Wing B overflowing', cat: 'Cleaning', host: gargi, room: 'B202', status: 'CLOSED', staff: staffGeneral, prio: 'LOW', student: student4, img: IMG_LEAK },
    { title: 'Air conditioner filter clogged and emitting stale smell', cat: 'AC/Fan', host: ramanujan, room: 'C102', status: 'ASSIGNED', staff: staffElectrician, prio: 'MEDIUM', student: student5, img: IMG_FAN }
  ];

  let counter = 10;
  for (const c of additionalComplaints) {
    const code = `HG-2026-${String(counter++).padStart(4, '0')}`;
    await prisma.complaint.create({
      data: {
        complaintCode: code,
        studentId: c.student.id,
        hostelId: c.host.id,
        roomNumber: c.room,
        building: c.host.name.includes('Gargi') ? 'Block B' : c.host.name.includes('Aryabhatta') ? 'Block A' : 'Block C',
        floor: parseInt(c.room.replace(/[^0-9]/g, '')[0]) || 1,
        title: c.title,
        description: `Detailed report regarding: ${c.title}. Reported by resident for facility maintenance.`,
        category: c.cat,
        aiSuggestedCategory: c.cat,
        aiConfidence: 0.91,
        aiSuggestedSeverity: c.prio,
        aiSuggestedResponseHours: c.prio === 'HIGH' ? 4 : c.prio === 'MEDIUM' ? 12 : 24,
        severity: c.prio,
        priority: c.prio,
        status: c.status,
        assignedStaffId: c.staff?.id,
        createdAt: new Date(Date.now() - Math.floor(Math.random() * 20 + 1) * 86400000),
        resolvedAt: c.status === 'CLOSED' ? new Date(Date.now() - 86400000) : undefined,
        verifiedAt: c.status === 'CLOSED' ? new Date(Date.now() - 43200000) : undefined,
        images: {
          create: [{
            imageUrl: c.img,
            caption: 'Issue reference photo',
            imageType: 'INITIAL_STUDENT'
          }]
        },
        timeline: {
          create: [{
            status: c.status,
            action: `Complaint status: ${c.status}`,
            actorName: c.student.name,
            actorRole: 'STUDENT',
            notes: 'System lifecycle record'
          }]
        }
      }
    });
  }

  // 9. Notifications
  await prisma.notification.create({
    data: {
      userId: student1.id,
      title: 'Repair Completed - Action Required',
      message: 'Raju M. marked repair completed for HG-2026-0001 (Room A103). Please verify if fixed!',
      type: 'URGENT',
      complaintId: c1.id
    }
  });

  await prisma.notification.create({
    data: {
      userId: staffElectrician.id,
      title: 'REOPEN ALERT: HG-2026-0002',
      message: 'Student in Room B204 reported fan grinding noise still exists. Please re-visit.',
      type: 'REOPENED',
      complaintId: c2.id
    }
  });

  await prisma.notification.create({
    data: {
      userId: warden1.id,
      title: 'Recurring Pattern Detected in Gargi Hostel',
      message: '5 plumbing complaints recorded in Block B in the past 14 days. Inspection recommended.',
      type: 'WARNING'
    }
  });

  console.log('✅ Seed completed successfully with 22+ complaints, users, and lifecycle states!');
}

seed()
  .catch(e => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
