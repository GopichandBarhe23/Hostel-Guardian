import prisma from '../config/db.js';

export async function getHostels(req, res) {
  try {
    const hostels = await prisma.hostel.findMany({
      include: {
        rooms: true,
        _count: {
          select: { complaints: true, studentProfiles: true }
        }
      }
    });
    return res.json({ hostels });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch hostels' });
  }
}

export async function getMaintenanceStaff(req, res) {
  try {
    const staff = await prisma.user.findMany({
      where: { role: 'MAINTENANCE' },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        avatar: true,
        maintenanceProfile: true,
        assignedComplaints: {
          where: {
            status: { in: ['ASSIGNED', 'IN_PROGRESS', 'REOPENED'] }
          },
          select: { id: true, complaintCode: true, priority: true }
        }
      }
    });

    const formatted = staff.map(s => ({
      id: s.id,
      name: s.name,
      email: s.email,
      phone: s.phone,
      avatar: s.avatar,
      specialization: s.maintenanceProfile?.specialization || 'General',
      staffCode: s.maintenanceProfile?.staffCode || 'STF-001',
      rating: s.maintenanceProfile?.rating || 5.0,
      totalRepairs: s.maintenanceProfile?.totalRepairs || 0,
      isAvailable: s.maintenanceProfile?.isAvailable ?? true,
      activeTasksCount: s.assignedComplaints.length
    }));

    return res.json({ staff: formatted });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch maintenance staff' });
  }
}

export async function getPreventiveInspections(req, res) {
  try {
    const inspections = await prisma.preventiveInspection.findMany({
      include: { hostel: true },
      orderBy: { generatedAt: 'desc' }
    });
    return res.json({ inspections });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch preventive inspections' });
  }
}

export async function updateInspectionStatus(req, res) {
  try {
    const { id } = req.params;
    const { status } = req.body; // OPEN, INSPECTED, RESOLVED, DISMISSED
    const updated = await prisma.preventiveInspection.update({
      where: { id },
      data: { status }
    });
    return res.json({ inspection: updated });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to update inspection' });
  }
}
