import Notification from '../models/Notification.js';
import User from '../models/User.js';

/**
 * Create a single in-app notification
 */
export const createNotification = async ({
  recipientId,
  senderId = null,
  incidentId = null,
  title,
  message,
  type = 'SYSTEM',
}) => {
  try {
    return await Notification.create({
      recipient: recipientId,
      sender: senderId,
      incident: incidentId,
      title,
      message,
      type,
    });
  } catch (error) {
    console.error('[Notification Service Error]', error.message);
  }
};

/**
 * Notify all system administrators
 */
export const notifyAdmins = async ({
  senderId = null,
  incidentId = null,
  title,
  message,
  type = 'SYSTEM',
}) => {
  try {
    const admins = await User.find({ role: 'admin', isActive: true }).select('_id');
    const promises = admins.map((admin) =>
      Notification.create({
        recipient: admin._id,
        sender: senderId,
        incident: incidentId,
        title,
        message,
        type,
      })
    );
    await Promise.all(promises);
  } catch (error) {
    console.error('[Notify Admins Error]', error.message);
  }
};
