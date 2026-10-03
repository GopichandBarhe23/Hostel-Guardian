import prisma from '../config/db.js';
import { detectRecurringIssues } from '../services/recurringIssueService.js';

export async function getAnalyticsOverview(req, res) {
  try {
    const { hostelId, startDate, endDate } = req.query;

    const where = {};
    if (hostelId && hostelId !== 'ALL') {
      where.hostelId = hostelId;
    }
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = new Date(startDate);
      if (endDate) where.createdAt.lte = new Date(endDate);
    }

    const allComplaints = await prisma.complaint.findMany({
      where,
      include: {
        hostel: { select: { id: true, name: true } },
        verifications: true
      }
    });

    const total = allComplaints.length;
    let pending = 0;
    let inProgress = 0;
    let waitingVerification = 0;
    let closed = 0;
    let reopened = 0;
    let escalated = 0;

    let totalResolutionHours = 0;
    let resolvedCount = 0;

    const categoryMap = {};
    const hostelMap = {};
    const priorityMap = { LOW: 0, MEDIUM: 0, HIGH: 0, CRITICAL: 0 };
    const statusMap = {};
    const monthlyMap = {};

    for (const c of allComplaints) {
      // Status counts
      statusMap[c.status] = (statusMap[c.status] || 0) + 1;

      if (c.status === 'SUBMITTED' || c.status === 'UNDER_REVIEW') pending++;
      else if (c.status === 'ASSIGNED' || c.status === 'IN_PROGRESS') inProgress++;
      else if (c.status === 'WAITING_FOR_STUDENT_VERIFICATION') waitingVerification++;
      else if (c.status === 'CLOSED' || c.status === 'VERIFIED') closed++;
      else if (c.status === 'REOPENED') reopened++;
      else if (c.status === 'ESCALATED') escalated++;

      // Resolution time
      if (c.resolvedAt && c.createdAt) {
        const diffHours = (new Date(c.resolvedAt) - new Date(c.createdAt)) / (1000 * 60 * 60);
        if (diffHours > 0) {
          totalResolutionHours += diffHours;
          resolvedCount++;
        }
      }

      // Category breakdown
      categoryMap[c.category] = (categoryMap[c.category] || 0) + 1;

      // Hostel breakdown
      const hName = c.hostel?.name || 'Unassigned';
      hostelMap[hName] = (hostelMap[hName] || 0) + 1;

      // Priority breakdown
      if (priorityMap[c.priority] !== undefined) {
        priorityMap[c.priority]++;
      }

      // Monthly breakdown
      const date = new Date(c.createdAt);
      const monthKey = date.toLocaleString('default', { month: 'short' });
      monthlyMap[monthKey] = (monthlyMap[monthKey] || 0) + 1;
    }

    const avgResolutionTime = resolvedCount > 0 ? Number((totalResolutionHours / resolvedCount).toFixed(1)) : 8.5;
    const reopenRate = total > 0 ? Number(((reopened / total) * 100).toFixed(1)) : 0;

    // Format chart datasets
    const categoryChartData = Object.keys(categoryMap).map(cat => ({
      name: cat,
      count: categoryMap[cat]
    })).sort((a, b) => b.count - a.count);

    const hostelChartData = Object.keys(hostelMap).map(h => ({
      name: h,
      count: hostelMap[h]
    }));

    const priorityChartData = Object.keys(priorityMap).map(p => ({
      name: p,
      value: priorityMap[p]
    }));

    // Recurring patterns check
    const recurringData = await detectRecurringIssues(30, 3);

    return res.json({
      metrics: {
        total,
        pending,
        inProgress,
        waitingVerification,
        closed,
        reopened,
        escalated,
        avgResolutionHours: avgResolutionTime,
        reopenRatePercent: reopenRate,
        verificationRatePercent: closed > 0 ? 100 : 0
      },
      charts: {
        categoryData: categoryChartData,
        hostelData: hostelChartData,
        priorityData: priorityChartData,
        monthlyData: Object.keys(monthlyMap).map(m => ({ month: m, complaints: monthlyMap[m] }))
      },
      recurringIssues: recurringData.patterns,
      roomHotspots: recurringData.roomHotspots
    });
  } catch (err) {
    console.error('Analytics overview error:', err);
    return res.status(500).json({ error: 'Failed to generate analytics overview.' });
  }
}

export async function getRecurringIssues(req, res) {
  try {
    const { days = 30, threshold = 3 } = req.query;
    const data = await detectRecurringIssues(parseInt(days), parseInt(threshold));
    return res.json(data);
  } catch (err) {
    console.error('Recurring issues error:', err);
    return res.status(500).json({ error: 'Failed to detect recurring issues.' });
  }
}

export async function getHostelHeatmap(req, res) {
  try {
    const { hostelId } = req.query;

    const hostels = await prisma.hostel.findMany({
      where: hostelId && hostelId !== 'ALL' ? { id: hostelId } : {},
      include: {
        rooms: true,
        complaints: {
          select: {
            id: true,
            complaintCode: true,
            roomNumber: true,
            title: true,
            category: true,
            priority: true,
            status: true,
            createdAt: true
          }
        }
      }
    });

    const heatmap = hostels.map(h => {
      // Map complaints by room
      const roomComplaints = {};
      h.complaints.forEach(c => {
        if (!roomComplaints[c.roomNumber]) roomComplaints[c.roomNumber] = [];
        roomComplaints[c.roomNumber].push(c);
      });

      // Assemble room objects
      const roomsWithStatus = h.rooms.map(room => {
        const complaintsInRoom = roomComplaints[room.roomNumber] || [];
        const count = complaintsInRoom.length;
        let health = 'GREEN';
        if (count >= 4) health = 'RED';
        else if (count >= 2) health = 'YELLOW';

        return {
          id: room.id,
          roomNumber: room.roomNumber,
          block: room.block,
          floor: room.floor,
          complaintCount: count,
          health, // GREEN, YELLOW, RED
          complaints: complaintsInRoom
        };
      });

      return {
        hostelId: h.id,
        hostelName: h.name,
        code: h.code,
        rooms: roomsWithStatus,
        totalComplaints: h.complaints.length
      };
    });

    return res.json({ heatmap });
  } catch (err) {
    console.error('Heatmap error:', err);
    return res.status(500).json({ error: 'Failed to generate hostel heatmap.' });
  }
}
