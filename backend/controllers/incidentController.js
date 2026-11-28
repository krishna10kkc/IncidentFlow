import mongoose from 'mongoose';
import Incident from '../models/Incident.js';
import User from '../models/User.js';
import Comment from '../models/Comment.js';
import ActivityLog from '../models/ActivityLog.js';
import Notification from '../models/Notification.js';
import { generateIncidentId } from '../utils/incidentIdGenerator.js';
import {
  successResponse,
  errorResponse,
  paginateResponse,
} from '../utils/apiResponse.js';
import { logActivity } from '../services/activityLogService.js';
import {
  createNotification,
  notifyAdmins,
} from '../services/notificationService.js';
import { isValidTransition } from '../services/incidentService.js';

/**
 * @desc    Create a new incident
 * @route   POST /api/incidents
 * @access  Private (All authenticated roles)
 */
export const createIncident = async (req, res, next) => {
  try {
    const {
      title,
      description,
      category,
      priority = 'Medium',
      location,
      dueDate,
      tags = [],
    } = req.body;

    const incidentId = await generateIncidentId();

    const incident = await Incident.create({
      incidentId,
      title,
      description,
      category,
      priority,
      status: 'Open',
      reportedBy: req.user._id,
      location,
      dueDate: dueDate || null,
      tags: Array.isArray(tags) ? tags : [],
    });

    // Log incident creation in activity timeline
    await logActivity({
      incidentId: incident._id,
      userId: req.user._id,
      action: 'CREATED',
      description: `Incident ${incident.incidentId} reported by ${req.user.name}`,
    });

    // Notify admins about new incident
    await notifyAdmins({
      senderId: req.user._id,
      incidentId: incident._id,
      title: `New Incident Reported: ${incident.incidentId}`,
      message: `${req.user.name} reported a new incident "${incident.title}" with priority ${incident.priority}.`,
      type: incident.priority === 'Critical' ? 'CRITICAL_ALERT' : 'SYSTEM',
    });

    const populatedIncident = await Incident.findById(incident._id)
      .populate('reportedBy', 'name email department phone avatar')
      .populate('assignedTo', 'name email department phone avatar');

    return successResponse(
      res,
      201,
      'Incident created successfully',
      populatedIncident
    );
  } catch (error) {
    next(error);
  }
};

const escapeRegex = (text) => text.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&');

/**
 * @desc    Get all incidents with advanced search, filtering, and pagination
 * @route   GET /api/incidents
 * @access  Private
 */
export const getIncidents = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 10,
      search,
      status,
      priority,
      category,
      assignedTo,
      reportedBy,
      startDate,
      endDate,
      sortBy = 'createdAt',
      order = 'desc',
      myIncidents,
    } = req.query;

    const query = {};

    // Role-based scoping:
    // - Reporter: can only see their own incidents
    // - Technician: can see incidents assigned to them or unassigned/open, or filter by myIncidents
    // - Admin: can view all
    if (req.user.role === 'reporter') {
      query.reportedBy = req.user._id;
    } else if (req.user.role === 'technician') {
      if (myIncidents === 'true') {
        query.assignedTo = req.user._id;
      }
    } else if (req.user.role === 'admin' && myIncidents === 'true') {
      query.reportedBy = req.user._id;
    }

    // Specific filters
    if (status) query.status = status;
    if (priority) query.priority = priority;
    if (category) query.category = category;
    if (assignedTo && req.user.role === 'admin') query.assignedTo = assignedTo;
    if (reportedBy && req.user.role === 'admin') query.reportedBy = reportedBy;

    // Date range filter
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        query.createdAt.$lte = end;
      }
    }

    // Full-text search with regex escaping to prevent injection/crashes
    if (search && search.trim() !== '') {
      const sanitized = escapeRegex(search.trim());
      const searchRegex = new RegExp(sanitized, 'i');
      query.$or = [
        { title: searchRegex },
        { description: searchRegex },
        { incidentId: searchRegex },
        { location: searchRegex },
      ];
    }

    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.max(1, Math.min(100, parseInt(limit, 10)));
    const skip = (pageNum - 1) * limitNum;

    const sortOrder = order === 'asc' ? 1 : -1;
    const sortOptions = { [sortBy]: sortOrder };

    const [incidents, total] = await Promise.all([
      Incident.find(query)
        .populate('reportedBy', 'name email department phone avatar')
        .populate('assignedTo', 'name email department phone avatar')
        .sort(sortOptions)
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Incident.countDocuments(query),
    ]);

    return paginateResponse(
      res,
      incidents,
      pageNum,
      limitNum,
      total,
      'Incidents retrieved successfully'
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single incident details by ID or incidentId
 * @route   GET /api/incidents/:id
 * @access  Private
 */
export const getIncidentById = async (req, res, next) => {
  try {
    const { id } = req.params;

    let incident;
    if (mongoose.Types.ObjectId.isValid(id)) {
      incident = await Incident.findById(id)
        .populate('reportedBy', 'name email department phone avatar')
        .populate('assignedTo', 'name email department phone avatar');
    } else {
      incident = await Incident.findOne({ incidentId: id.toUpperCase() })
        .populate('reportedBy', 'name email department phone avatar')
        .populate('assignedTo', 'name email department phone avatar');
    }

    if (!incident) {
      return errorResponse(res, 404, 'Incident not found');
    }

    // Access control:
    // Reporter can only view their own incidents
    if (
      req.user.role === 'reporter' &&
      incident.reportedBy._id.toString() !== req.user._id.toString()
    ) {
      return errorResponse(
        res,
        403,
        'Access denied: You are not authorized to view this incident.'
      );
    }

    return successResponse(
      res,
      200,
      'Incident retrieved successfully',
      incident
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update incident general details (Admin or original Reporter if status is Open)
 * @route   PUT /api/incidents/:id
 * @access  Private
 */
export const updateIncident = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, description, category, location, dueDate, tags } = req.body;

    const incident = await Incident.findById(id);
    if (!incident) {
      return errorResponse(res, 404, 'Incident not found');
    }

    // Check permissions
    const isReporter =
      incident.reportedBy.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isAdmin && (!isReporter || incident.status !== 'Open')) {
      return errorResponse(
        res,
        403,
        'Access denied: Only administrators or reporters (before incident is assigned) can modify details.'
      );
    }

    if (title) incident.title = title;
    if (description) incident.description = description;
    if (category) incident.category = category;
    if (location) incident.location = location;
    if (dueDate !== undefined) incident.dueDate = dueDate;
    if (tags && Array.isArray(tags)) incident.tags = tags;

    const updatedIncident = await incident.save();

    await logActivity({
      incidentId: incident._id,
      userId: req.user._id,
      action: 'UPDATED',
      description: `Incident details updated by ${req.user.name}`,
    });

    const populated = await Incident.findById(updatedIncident._id)
      .populate('reportedBy', 'name email department phone avatar')
      .populate('assignedTo', 'name email department phone avatar');

    return successResponse(
      res,
      200,
      'Incident updated successfully',
      populated
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete incident (Admin only)
 * @route   DELETE /api/incidents/:id
 * @access  Private (Admin only)
 */
export const deleteIncident = async (req, res, next) => {
  try {
    const { id } = req.params;

    const incident = await Incident.findById(id);
    if (!incident) {
      return errorResponse(res, 404, 'Incident not found');
    }

    // Cascade deletion of comments, activity logs, and notifications
    await Promise.all([
      Incident.findByIdAndDelete(id),
      Comment.deleteMany({ incident: id }),
      ActivityLog.deleteMany({ incident: id }),
      Notification.deleteMany({ incident: id }),
    ]);

    return successResponse(
      res,
      200,
      `Incident ${incident.incidentId} and associated records deleted successfully`
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update incident lifecycle status
 * @route   PATCH /api/incidents/:id/status
 * @access  Private (Admin or Assigned Technician)
 */
export const updateIncidentStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, resolutionNotes } = req.body;

    const incident = await Incident.findById(id);
    if (!incident) {
      return errorResponse(res, 404, 'Incident not found');
    }

    // Technicians can only update status of incidents assigned to them
    if (
      req.user.role === 'technician' &&
      (!incident.assignedTo ||
        incident.assignedTo.toString() !== req.user._id.toString())
    ) {
      return errorResponse(
        res,
        403,
        'Access denied: You can only update the status of incidents assigned to you.'
      );
    }

    // Validate lifecycle status transition
    if (!isValidTransition(incident.status, status)) {
      return errorResponse(
        res,
        400,
        `Invalid status transition from '${incident.status}' to '${status}'.`
      );
    }

    // Only Admin can reopen a Closed incident
    if (incident.status === 'Closed' && req.user.role !== 'admin') {
      return errorResponse(
        res,
        403,
        'Only administrators can reopen a closed incident.'
      );
    }

    const oldStatus = incident.status;
    incident.status = status;

    if (resolutionNotes) {
      incident.resolutionNotes = resolutionNotes;
    }

    // Lifecycle timestamps
    if (status === 'Resolved' && !incident.resolvedAt) {
      incident.resolvedAt = new Date();
    } else if (status === 'Closed' && !incident.closedAt) {
      incident.closedAt = new Date();
    }

    await incident.save();

    let actionType = 'STATUS_CHANGED';
    if (status === 'Resolved') actionType = 'RESOLVED';
    if (status === 'Closed') actionType = 'CLOSED';

    await logActivity({
      incidentId: incident._id,
      userId: req.user._id,
      action: actionType,
      description: `Status changed from "${oldStatus}" to "${status}" by ${req.user.name}${
        resolutionNotes ? ` (Notes: ${resolutionNotes})` : ''
      }`,
      previousValue: oldStatus,
      newValue: status,
    });

    // Notify the reporter
    await createNotification({
      recipientId: incident.reportedBy,
      senderId: req.user._id,
      incidentId: incident._id,
      title: `Incident ${incident.incidentId} Status Updated`,
      message: `Your incident status changed to "${status}".`,
      type: status === 'Resolved' ? 'RESOLUTION' : 'STATUS_CHANGE',
    });

    // If updated by admin, also notify the assigned technician
    if (
      incident.assignedTo &&
      req.user._id.toString() !== incident.assignedTo.toString()
    ) {
      await createNotification({
        recipientId: incident.assignedTo,
        senderId: req.user._id,
        incidentId: incident._id,
        title: `Incident ${incident.incidentId} Status Updated`,
        message: `${req.user.name} changed status to "${status}".`,
        type: 'STATUS_CHANGE',
      });
    }

    const populated = await Incident.findById(incident._id)
      .populate('reportedBy', 'name email department phone avatar')
      .populate('assignedTo', 'name email department phone avatar');

    return successResponse(
      res,
      200,
      `Incident status updated to ${status}`,
      populated
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Assign technician to incident (Admin only)
 * @route   PATCH /api/incidents/:id/assign
 * @access  Private (Admin only)
 */
export const assignIncident = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { technicianId } = req.body;

    const incident = await Incident.findById(id);
    if (!incident) {
      return errorResponse(res, 404, 'Incident not found');
    }

    const technician = await User.findById(technicianId);
    if (!technician) {
      return errorResponse(res, 404, 'Technician user not found');
    }

    if (technician.role !== 'technician' && technician.role !== 'admin') {
      return errorResponse(
        res,
        400,
        `User ${technician.name} is a ${technician.role}, not a technician.`
      );
    }

    const previousTechnician = incident.assignedTo;
    incident.assignedTo = technician._id;

    // Automatically transition Open status to Assigned
    if (incident.status === 'Open') {
      incident.status = 'Assigned';
    }

    await incident.save();

    await logActivity({
      incidentId: incident._id,
      userId: req.user._id,
      action: previousTechnician ? 'REASSIGNED' : 'ASSIGNED',
      description: `Incident assigned to technician ${technician.name} by ${req.user.name}`,
      previousValue: previousTechnician ? String(previousTechnician) : null,
      newValue: technician.name,
    });

    // Notify assigned technician
    await createNotification({
      recipientId: technician._id,
      senderId: req.user._id,
      incidentId: incident._id,
      title: `New Assignment: Incident ${incident.incidentId}`,
      message: `You have been assigned to incident "${incident.title}" with priority ${incident.priority}.`,
      type: 'ASSIGNMENT',
    });

    // Notify reporter that technician was assigned
    await createNotification({
      recipientId: incident.reportedBy,
      senderId: req.user._id,
      incidentId: incident._id,
      title: `Technician Assigned to Incident ${incident.incidentId}`,
      message: `${technician.name} has been assigned to handle your reported incident.`,
      type: 'ASSIGNMENT',
    });

    const populated = await Incident.findById(incident._id)
      .populate('reportedBy', 'name email department phone avatar')
      .populate('assignedTo', 'name email department phone avatar');

    return successResponse(
      res,
      200,
      `Incident assigned to ${technician.name}`,
      populated
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update incident priority (Admin only)
 * @route   PATCH /api/incidents/:id/priority
 * @access  Private (Admin only)
 */
export const updateIncidentPriority = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { priority } = req.body;

    const incident = await Incident.findById(id);
    if (!incident) {
      return errorResponse(res, 404, 'Incident not found');
    }

    const oldPriority = incident.priority;
    incident.priority = priority;
    await incident.save();

    await logActivity({
      incidentId: incident._id,
      userId: req.user._id,
      action: 'PRIORITY_CHANGED',
      description: `Priority changed from ${oldPriority} to ${priority} by ${req.user.name}`,
      previousValue: oldPriority,
      newValue: priority,
    });

    // If raised to Critical, trigger alert
    if (priority === 'Critical') {
      await notifyAdmins({
        senderId: req.user._id,
        incidentId: incident._id,
        title: `CRITICAL ALERT: Incident ${incident.incidentId}`,
        message: `Incident "${incident.title}" escalated to CRITICAL priority!`,
        type: 'CRITICAL_ALERT',
      });
    }

    const populated = await Incident.findById(incident._id)
      .populate('reportedBy', 'name email department phone avatar')
      .populate('assignedTo', 'name email department phone avatar');

    return successResponse(
      res,
      200,
      `Priority updated to ${priority}`,
      populated
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Accept an incident (Technician self-service assignment)
 * @route   PATCH /api/incidents/:id/accept
 * @access  Private (Technician & Admin)
 */
export const acceptIncident = async (req, res, next) => {
  try {
    const { id } = req.params;

    const incident = await Incident.findById(id);
    if (!incident) {
      return errorResponse(res, 404, 'Incident not found');
    }

    if (incident.status === 'Resolved' || incident.status === 'Closed') {
      return errorResponse(
        res,
        400,
        `Cannot accept an incident that is already ${incident.status}.`
      );
    }

    if (
      incident.assignedTo &&
      incident.assignedTo.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return errorResponse(
        res,
        400,
        'This incident is already assigned to another technician.'
      );
    }

    const previousStatus = incident.status;
    incident.assignedTo = req.user._id;
    if (incident.status === 'Open' || incident.status === 'Assigned') {
      incident.status = 'In Progress';
    }

    await incident.save();

    await logActivity({
      incidentId: incident._id,
      userId: req.user._id,
      action: 'ASSIGNED',
      description: `Incident accepted by technician ${req.user.name} (Status moved to ${incident.status})`,
      previousValue: previousStatus,
      newValue: incident.status,
    });

    // Notify reporter
    await createNotification({
      recipientId: incident.reportedBy,
      senderId: req.user._id,
      incidentId: incident._id,
      title: `Technician Accepted Incident ${incident.incidentId}`,
      message: `${req.user.name} accepted your incident and is now working on it.`,
      type: 'ASSIGNMENT',
    });

    const populated = await Incident.findById(incident._id)
      .populate('reportedBy', 'name email department phone avatar')
      .populate('assignedTo', 'name email department phone avatar');

    return successResponse(
      res,
      200,
      `Incident accepted by ${req.user.name}`,
      populated
    );
  } catch (error) {
    next(error);
  }
};
