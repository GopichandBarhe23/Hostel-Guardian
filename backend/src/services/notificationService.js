import prisma from '../config/db.js';

export async function createNotification({ userId, title, message, type = 'INFO', complaintId = null }) {
  try {
    return await prisma.notification.create({
      data: {
        userId,
        title,
        message,
        type,
        complaintId,
        isRead: false
      }
    });
  } catch (error) {
    console.error('Failed to create notification:', error.message);
    return null;
  }
}

export async function notifyWardens({ title, message, type = 'INFO', complaintId = null, hostelId = null }) {
  try {
    // Find all wardens, optionally matching hostel
    const wardens = await prisma.user.findMany({
      where: {
        role: 'WARDEN'
      }
    });

    for (const warden of wardens) {
      await createNotification({
        userId: warden.id,
        title,
        message,
        type,
        complaintId
      });
    }
  } catch (err) {
    console.error('Failed to notify wardens:', err.message);
  }
}
