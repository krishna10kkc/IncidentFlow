import Incident from '../models/Incident.js';
import User from '../models/User.js';
import { successResponse } from '../utils/apiResponse.js';

/**
 * @desc    Get comprehensive dashboard stats and distributions
 * @route   GET /api/dashboard/stats
 * @access  Private
 */
export const getDashboardStats = async (req, res, next) => {
  try {
    const scopeQuery = {};
    if (req.user.role === 'reporter') {
      scopeQuery.reportedBy = req.user._id;
    } else if (req.user.role === 'technician') {
      // Tech can see overview of their assigned tickets or team overview
      scopeQuery.assignedTo = req.user._id;
    }

    // 1. High-level Summary Counts
    const [
      totalIncidents,
      openIncidents,
      assignedIncidents,
      inProgressIncidents,
      onHoldIncidents,
      resolvedIncidents,
      closedIncidents,
      criticalIncidents,
    ] = await Promise.all([
      Incident.countDocuments(scopeQuery),
      Incident.countDocuments({ ...scopeQuery, status: 'Open' }),
      Incident.countDocuments({ ...scopeQuery, status: 'Assigned' }),
      Incident.countDocuments({ ...scopeQuery, status: 'In Progress' }),
      Incident.countDocuments({ ...scopeQuery, status: 'On Hold' }),
      Incident.countDocuments({ ...scopeQuery, status: 'Resolved' }),
      Incident.countDocuments({ ...scopeQuery, status: 'Closed' }),
      Incident.countDocuments({ ...scopeQuery, priority: 'Critical' }),
    ]);

    // 2. Priority Distribution
    const priorityAggregation = await Incident.aggregate([
      { $match: scopeQuery },
      { $group: { _id: '$priority', count: { $sum: 1 } } },
    ]);

    const priorityMap = { Low: 0, Medium: 0, High: 0, Critical: 0 };
    priorityAggregation.forEach((item) => {
      if (item._id) priorityMap[item._id] = item.count;
    });

    const priorityDistribution = Object.keys(priorityMap).map((key) => ({
      name: key,
      value: priorityMap[key],
    }));

    // 3. Category Distribution
    const categoryAggregation = await Incident.aggregate([
      { $match: scopeQuery },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    const categoryDistribution = categoryAggregation.map((item) => ({
      name: item._id || 'Other',
      value: item.count,
    }));

    // 4. Status Distribution
    const statusDistribution = [
      { name: 'Open', value: openIncidents },
      { name: 'Assigned', value: assignedIncidents },
      { name: 'In Progress', value: inProgressIncidents },
      { name: 'On Hold', value: onHoldIncidents },
      { name: 'Resolved', value: resolvedIncidents },
      { name: 'Closed', value: closedIncidents },
    ];

    // 5. Recent Incidents (Latest 5)
    const recentIncidents = await Incident.find(scopeQuery)
      .populate('reportedBy', 'name email department avatar')
      .populate('assignedTo', 'name email department avatar')
      .sort({ createdAt: -1 })
      .limit(5)
      .lean();

    // 6. Recently Resolved (Latest 5)
    const recentlyResolved = await Incident.find({
      ...scopeQuery,
      status: { $in: ['Resolved', 'Closed'] },
    })
      .populate('reportedBy', 'name email department avatar')
      .populate('assignedTo', 'name email department avatar')
      .sort({ resolvedAt: -1, updatedAt: -1 })
      .limit(5)
      .lean();

    // 7. Active Critical Alerts
    const criticalAlerts = await Incident.find({
      ...scopeQuery,
      priority: 'Critical',
      status: { $nin: ['Resolved', 'Closed'] },
    })
      .populate('reportedBy', 'name email')
      .populate('assignedTo', 'name email')
      .sort({ createdAt: -1 })
      .limit(5)
      .lean();

    return successResponse(res, 200, 'Dashboard statistics retrieved', {
      summary: {
        total: totalIncidents,
        open: openIncidents,
        assigned: assignedIncidents,
        inProgress: inProgressIncidents,
        onHold: onHoldIncidents,
        resolved: resolvedIncidents,
        closed: closedIncidents,
        critical: criticalIncidents,
      },
      priorityDistribution,
      categoryDistribution,
      statusDistribution,
      recentIncidents,
      recentlyResolved,
      criticalAlerts,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get incident trends over time (weekly / monthly)
 * @route   GET /api/dashboard/trends
 * @access  Private
 */
export const getDashboardTrends = async (req, res, next) => {
  try {
    const scopeQuery = {};
    if (req.user.role === 'reporter') {
      scopeQuery.reportedBy = req.user._id;
    } else if (req.user.role === 'technician') {
      scopeQuery.assignedTo = req.user._id;
    }

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const trends = await Incident.aggregate([
      {
        $match: {
          ...scopeQuery,
          createdAt: { $gte: thirtyDaysAgo },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' },
          },
          total: { $sum: 1 },
          resolved: {
            $sum: {
              $cond: [{ $in: ['$status', ['Resolved', 'Closed']] }, 1, 0],
            },
          },
          critical: {
            $sum: {
              $cond: [{ $eq: ['$priority', 'Critical'] }, 1, 0],
            },
          },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // Format for Recharts
    const formattedTrends = trends.map((item) => ({
      date: item._id,
      incidents: item.total,
      resolved: item.resolved,
      critical: item.critical,
    }));

    return successResponse(res, 200, 'Trends data retrieved', formattedTrends);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get technician workload statistics
 * @route   GET /api/dashboard/technician-workload
 * @access  Private (Admin & Technician)
 */
export const getTechnicianWorkload = async (req, res, next) => {
  try {
    const technicians = await User.find({
      role: { $in: ['technician', 'admin'] },
      isActive: true,
    }).select('name email department avatar role');

    const workloadData = await Promise.all(
      technicians.map(async (tech) => {
        const [activeCount, resolvedCount, criticalCount] = await Promise.all([
          Incident.countDocuments({
            assignedTo: tech._id,
            status: { $in: ['Assigned', 'In Progress', 'On Hold'] },
          }),
          Incident.countDocuments({
            assignedTo: tech._id,
            status: { $in: ['Resolved', 'Closed'] },
          }),
          Incident.countDocuments({
            assignedTo: tech._id,
            priority: 'Critical',
            status: { $nin: ['Resolved', 'Closed'] },
          }),
        ]);

        return {
          technician: tech,
          activeIncidents: activeCount,
          resolvedIncidents: resolvedCount,
          criticalIncidents: criticalCount,
          totalAssigned: activeCount + resolvedCount,
        };
      })
    );

    workloadData.sort((a, b) => b.activeIncidents - a.activeIncidents);

    return successResponse(
      res,
      200,
      'Technician workload retrieved',
      workloadData
    );
  } catch (error) {
    next(error);
  }
};
