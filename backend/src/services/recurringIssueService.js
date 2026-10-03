import prisma from '../config/db.js';

const CATEGORY_RECOMMENDATIONS = {
  Plumbing: {
    title: 'Water Pipe & Drainage Infrastructure Inspection',
    reason: 'Frequent plumbing complaints reported across rooms in this block over the last 30 days.',
    recommendation: 'Inspect the main water riser line, floor trap joints, and valve seals for recurring leaks.'
  },
  Electrical: {
    title: 'Floor Distribution Board & Load Check',
    reason: 'Multiple electrical trips and socket failure complaints detected.',
    recommendation: 'Check distribution board, circuit breakers (MCBs), and room load balance for wire degradation.'
  },
  'AC/Fan': {
    title: 'Ceiling Fan & Capacitor Batch Servicing',
    reason: 'Multiple fan speed and regulator malfunctions reported.',
    recommendation: 'Schedule batch capacitor replacement and motor bearing lubrication before peak summer.'
  },
  Bathroom: {
    title: 'Sanitary Fittings & Waterproofing Audit',
    reason: 'Elevated rate of flush and drainage issues in block washrooms.',
    recommendation: 'Audit flush siphon mechanisms, waste pipes, and check for hidden wall seepage.'
  },
  'Water Supply': {
    title: 'Overhead Tank & Pressure Pump Audit',
    reason: 'Repeated reports of low water pressure and intermittent water supply.',
    recommendation: 'Conduct overhead tank level sensor check and inspect municipal booster pump lines.'
  },
  'Internet/Wi-Fi': {
    title: 'Access Point PoE & Switch Diagnostic',
    reason: 'Repeated connectivity dropouts reported by multiple resident students.',
    recommendation: 'Check floor network switch, PoE power delivery, and verify interference on 2.4/5GHz bands.'
  },
  Furniture: {
    title: 'Study Desk & Bed Hardware Maintenance',
    reason: 'Recurring loose hinges and broken wooden joint complaints.',
    recommendation: 'Perform preventative carpenter round to tighten bolts and replace worn bracket fixtures.'
  },
  Cleaning: {
    title: 'Pest Control & Deep Sanitization Cycle',
    reason: 'Recurring reports regarding corridor hygiene and pest sightings.',
    recommendation: 'Schedule proactive pest management and inspect common garbage collection chutes.'
  }
};

/**
 * Detect recurring issue patterns across all hostels
 * @param {number} daysWindow - Lookback window in days (default 30)
 * @param {number} threshold - Minimum complaints to trigger pattern (default 3)
 */
export async function detectRecurringIssues(daysWindow = 30, threshold = 3) {
  const sinceDate = new Date();
  sinceDate.setDate(sinceDate.getDate() - daysWindow);

  // Group by hostel and category
  const complaints = await prisma.complaint.findMany({
    where: {
      createdAt: { gte: sinceDate }
    },
    include: {
      hostel: true,
      verifications: true
    }
  });

  const patterns = [];
  const map = {};

  for (const complaint of complaints) {
    const key = `${complaint.hostelId}___${complaint.category}`;
    if (!map[key]) {
      map[key] = {
        hostelId: complaint.hostelId,
        hostelName: complaint.hostel.name,
        category: complaint.category,
        count: 0,
        rooms: new Set(),
        reopenedCount: 0,
        recentComplaints: []
      };
    }
    map[key].count += 1;
    map[key].rooms.add(complaint.roomNumber);
    if (complaint.reopenedCount > 0) {
      map[key].reopenedCount += complaint.reopenedCount;
    }
    if (map[key].recentComplaints.length < 5) {
      map[key].recentComplaints.push({
        id: complaint.id,
        code: complaint.complaintCode,
        room: complaint.roomNumber,
        title: complaint.title,
        status: complaint.status,
        createdAt: complaint.createdAt
      });
    }
  }

  for (const key of Object.keys(map)) {
    const item = map[key];
    if (item.count >= threshold) {
      const rec = CATEGORY_RECOMMENDATIONS[item.category] || {
        title: `${item.category} Preventative Review`,
        reason: `${item.count} complaints recorded within the last ${daysWindow} days.`,
        recommendation: `Inspect common infrastructure supporting ${item.category} in ${item.hostelName}.`
      };

      const patternObj = {
        id: `REC-${item.hostelId.slice(0, 4)}-${item.category.slice(0, 3)}`,
        hostelId: item.hostelId,
        hostelName: item.hostelName,
        category: item.category,
        complaintCount: item.count,
        affectedRoomsCount: item.rooms.size,
        affectedRooms: Array.from(item.rooms),
        reopenedCount: item.reopenedCount,
        title: rec.title,
        reason: `${item.category}-related complaints have increased significantly in ${item.hostelName} (${item.count} complaints in last ${daysWindow} days across ${item.rooms.size} rooms).`,
        recommendation: rec.recommendation,
        severity: item.count >= 6 ? 'CRITICAL' : 'HIGH',
        confidenceScore: Math.min(0.98, 0.70 + (item.count * 0.04)),
        badgeText: 'Recurring pattern detected',
        opportunityText: 'Potential preventive-maintenance opportunity',
        recentComplaints: item.recentComplaints
      };

      patterns.push(patternObj);

      // Upsert into PreventiveInspection table
      try {
        const existing = await prisma.preventiveInspection.findFirst({
          where: {
            hostelId: item.hostelId,
            category: item.category,
            status: 'OPEN'
          }
        });

        if (!existing) {
          await prisma.preventiveInspection.create({
            data: {
              hostelId: item.hostelId,
              category: item.category,
              title: rec.title,
              reason: patternObj.reason,
              recommendation: rec.recommendation,
              complaintCount: item.count,
              status: 'OPEN'
            }
          });
        } else {
          await prisma.preventiveInspection.update({
            where: { id: existing.id },
            data: {
              complaintCount: item.count,
              reason: patternObj.reason,
              recommendation: rec.recommendation
            }
          });
        }
      } catch (err) {
        console.error('Error saving preventive inspection:', err.message);
      }
    }
  }

  // Also detect recurring room hotspots (rooms with >= 2 complaints)
  const roomMap = {};
  for (const complaint of complaints) {
    const rKey = `${complaint.hostel.name}#${complaint.roomNumber}`;
    if (!roomMap[rKey]) {
      roomMap[rKey] = {
        hostelName: complaint.hostel.name,
        roomNumber: complaint.roomNumber,
        count: 0,
        categories: new Set()
      };
    }
    roomMap[rKey].count++;
    roomMap[rKey].categories.add(complaint.category);
  }

  const roomHotspots = Object.values(roomMap)
    .filter(r => r.count >= 2)
    .map(r => ({
      hostelName: r.hostelName,
      roomNumber: r.roomNumber,
      count: r.count,
      categories: Array.from(r.categories),
      level: r.count >= 4 ? 'RED' : r.count >= 2 ? 'YELLOW' : 'GREEN'
    }))
    .sort((a, b) => b.count - a.count);

  return {
    patterns,
    roomHotspots,
    evaluatedAt: new Date(),
    daysWindow
  };
}
