import { body, param, query } from 'express-validator';
import { validate } from './authValidator.js';

export const createIncidentValidator = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Incident title is required')
    .isLength({ min: 5, max: 150 })
    .withMessage('Title must be between 5 and 150 characters'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Detailed description is required')
    .isLength({ min: 10 })
    .withMessage('Description must be at least 10 characters long'),
  body('category')
    .notEmpty()
    .withMessage('Category is required')
    .isIn([
      'Technical',
      'Electrical',
      'Security',
      'Maintenance',
      'Network',
      'Safety',
      'Other',
    ])
    .withMessage('Invalid incident category'),
  body('priority')
    .optional()
    .isIn(['Low', 'Medium', 'High', 'Critical'])
    .withMessage('Invalid priority level'),
  body('location')
    .trim()
    .notEmpty()
    .withMessage('Location / venue is required'),
  body('dueDate')
    .optional({ checkFalsy: true })
    .isISO8601()
    .toDate()
    .withMessage('Due date must be a valid ISO8601 date'),
  validate,
];

export const updateStatusValidator = [
  body('status')
    .notEmpty()
    .withMessage('Status is required')
    .isIn(['Open', 'Assigned', 'In Progress', 'On Hold', 'Resolved', 'Closed'])
    .withMessage('Invalid incident status'),
  body('resolutionNotes')
    .optional()
    .trim(),
  validate,
];

export const assignTechnicianValidator = [
  body('technicianId')
    .notEmpty()
    .withMessage('Technician ID is required')
    .isMongoId()
    .withMessage('Invalid technician ID format'),
  validate,
];

export const updatePriorityValidator = [
  body('priority')
    .notEmpty()
    .withMessage('Priority is required')
    .isIn(['Low', 'Medium', 'High', 'Critical'])
    .withMessage('Invalid priority level'),
  validate,
];
