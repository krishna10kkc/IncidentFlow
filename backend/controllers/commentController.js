import Comment from '../models/Comment.js';
import Incident from '../models/Incident.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';
import { logActivity } from '../services/activityLogService.js';
import { createNotification, notifyAdmins } from '../services/notificationService.js';

/**
 * @desc    Get comments for an incident
 * @route   GET /api/incidents/:id/comments
 * @access  Private
 */
export const getIncidentComments = async (req, res, next) => {
  try {
    const { id } = req.params;

    const incident = await Incident.findById(id);
    if (!incident) {
      return errorResponse(res, 404, 'Incident not found');
    }

    // Reporter access check
    if (
      req.user.role === 'reporter' &&
      incident.reportedBy.toString() !== req.user._id.toString()
    ) {
      return errorResponse(res, 403, 'Access denied to this incident comments.');
    }

    const query = { incident: id };
    // Hide internal technician notes from regular reporters
    if (req.user.role === 'reporter') {
      query.isInternal = false;
    }

    const comments = await Comment.find(query)
      .populate('author', 'name email role department avatar')
      .sort({ createdAt: 1 })
      .lean();

    return successResponse(res, 200, 'Comments retrieved', comments);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Add a comment to an incident
 * @route   POST /api/incidents/:id/comments
 * @access  Private
 */
export const addComment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { content, isInternal = false } = req.body;

    if (!content || content.trim() === '') {
      return errorResponse(res, 400, 'Comment content cannot be empty.');
    }

    const incident = await Incident.findById(id);
    if (!incident) {
      return errorResponse(res, 404, 'Incident not found');
    }

    // Reporter access check
    if (
      req.user.role === 'reporter' &&
      incident.reportedBy.toString() !== req.user._id.toString()
    ) {
      return errorResponse(res, 403, 'Access denied.');
    }

    // Reporters cannot create internal comments
    const internalFlag = req.user.role === 'reporter' ? false : Boolean(isInternal);

    const comment = await Comment.create({
      incident: id,
      author: req.user._id,
      content: content.trim(),
      isInternal: internalFlag,
    });

    // Record activity in incident timeline
    await logActivity({
      incidentId: id,
      userId: req.user._id,
      action: 'COMMENT_ADDED',
      description: `${req.user.name} added a comment${internalFlag ? ' (Internal Note)' : ''}`,
    });

    // Send notifications if comment is not internal
    if (!internalFlag) {
      // If author is NOT the reporter, notify the reporter
      if (incident.reportedBy.toString() !== req.user._id.toString()) {
        await createNotification({
          recipientId: incident.reportedBy,
          senderId: req.user._id,
          incidentId: incident._id,
          title: `New Comment on Incident ${incident.incidentId}`,
          message: `${req.user.name}: "${content.slice(0, 80)}${content.length > 80 ? '...' : ''}"`,
          type: 'COMMENT',
        });
      }

      // If author is NOT the assigned technician, notify the technician
      if (
        incident.assignedTo &&
        incident.assignedTo.toString() !== req.user._id.toString()
      ) {
        await createNotification({
          recipientId: incident.assignedTo,
          senderId: req.user._id,
          incidentId: incident._id,
          title: `New Comment on Incident ${incident.incidentId}`,
          message: `${req.user.name}: "${content.slice(0, 80)}${content.length > 80 ? '...' : ''}"`,
          type: 'COMMENT',
        });
      }
    }

    const populatedComment = await Comment.findById(comment._id).populate(
      'author',
      'name email role department avatar'
    );

    return successResponse(res, 201, 'Comment added successfully', populatedComment);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a comment
 * @route   DELETE /api/incidents/:id/comments/:commentId
 * @access  Private
 */
export const deleteComment = async (req, res, next) => {
  try {
    const { id, commentId } = req.params;

    const comment = await Comment.findOne({ _id: commentId, incident: id });
    if (!comment) {
      return errorResponse(res, 404, 'Comment not found');
    }

    // Only author or admin can delete
    if (
      comment.author.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return errorResponse(res, 403, 'You do not have permission to delete this comment.');
    }

    await Comment.findByIdAndDelete(commentId);
    return successResponse(res, 200, 'Comment deleted successfully');
  } catch (error) {
    next(error);
  }
};
