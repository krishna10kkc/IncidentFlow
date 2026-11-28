import { body } from 'express-validator';
import { validate } from './authValidator.js';

export const createUserValidator = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2 and 50 characters'),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(),
  body('password')
    .notEmpty()
    .withMessage('Password is required')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters'),
  body('role')
    .notEmpty()
    .withMessage('Role is required')
    .isIn(['admin', 'technician', 'reporter'])
    .withMessage('Role must be admin, technician, or reporter'),
  body('department')
    .optional()
    .trim(),
  body('phone')
    .optional()
    .trim(),
  validate,
];

export const updateUserValidator = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2 and 50 characters'),
  body('role')
    .optional()
    .isIn(['admin', 'technician', 'reporter'])
    .withMessage('Role must be admin, technician, or reporter'),
  body('department')
    .optional()
    .trim(),
  body('phone')
    .optional()
    .trim(),
  validate,
];
