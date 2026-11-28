import express from 'express';
import {
  createIncident,
  getIncidents,
  getIncidentById,
  updateIncident,
  deleteIncident,
  updateIncidentStatus,
  assignIncident,
  updateIncidentPriority,
  acceptIncident,
} from '../controllers/incidentController.js';
import {
  getIncidentComments,
  addComment,
  deleteComment,
} from '../controllers/commentController.js';
import { getIncidentActivity } from '../controllers/activityLogController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import {
  createIncidentValidator,
  updateStatusValidator,
  assignTechnicianValidator,
  updatePriorityValidator,
} from '../validators/incidentValidator.js';

const router = express.Router();

router.use(protect); // All incident routes require authentication

router.route('/')
  .get(getIncidents)
  .post(createIncidentValidator, createIncident);

router.route('/:id')
  .get(getIncidentById)
  .put(updateIncident)
  .delete(authorizeRoles('admin'), deleteIncident);

router.patch('/:id/status', authorizeRoles('admin', 'technician'), updateStatusValidator, updateIncidentStatus);
router.patch('/:id/assign', authorizeRoles('admin'), assignTechnicianValidator, assignIncident);
router.patch('/:id/accept', authorizeRoles('admin', 'technician'), acceptIncident);
router.patch('/:id/priority', authorizeRoles('admin'), updatePriorityValidator, updateIncidentPriority);

// Comments endpoints
router.route('/:id/comments')
  .get(getIncidentComments)
  .post(addComment);

router.delete('/:id/comments/:commentId', deleteComment);

// Activity Timeline endpoint
router.get('/:id/activity', getIncidentActivity);

export default router;

