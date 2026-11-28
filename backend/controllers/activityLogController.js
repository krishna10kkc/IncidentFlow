import ActivityLog from '../models/ActivityLog.js';
import Incident from '../models/Incident.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';

/**
 * @desc    Get complete activity timeline for an incident
 * @route   GET /api/incidents/:id/activity
 * @access  Private
 */
export const getIncidentActivity = async (req, res, next) => {
  try {
    const { id } = req.params;

    const incident = await Incident.findById(id);
    if (!incident) {
      return errorResponse(res, 404, 'Incident not found');
    }

    // Permission check for reporters
    if (
      req.user.role === 'reporter' &&
      incident.reportedBy.toString() !== req.user._id.toString()
    ) {
      return errorResponse(res, 403, 'Access denied.');
    }

    const activities = await ActivityLog.find({ incident: id })
      .populate('user', 'name email role department avatar')
      .sort({ timestamp: -1 })
      .lean();

    return successResponse(
      res,
      200,
      'Incident activity timeline retrieved',
      activities
    );
  } catch (error) {
    next(error);
  }
};
