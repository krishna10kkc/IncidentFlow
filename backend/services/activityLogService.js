import ActivityLog from '../models/ActivityLog.js';

/**
 * Log an activity event on an incident
 */
export const logActivity = async ({
  incidentId,
  userId,
  action,
  description,
  previousValue = null,
  newValue = null,
}) => {
  try {
    return await ActivityLog.create({
      incident: incidentId,
      user: userId,
      action,
      description,
      previousValue: previousValue ? String(previousValue) : null,
      newValue: newValue ? String(newValue) : null,
    });
  } catch (error) {
    console.error('[ActivityLog Service Error]', error.message);
  }
};
