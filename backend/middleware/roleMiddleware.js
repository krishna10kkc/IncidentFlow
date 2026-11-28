import { errorResponse } from '../utils/apiResponse.js';

/**
 * Role-Based Access Control (RBAC) Middleware
 * @param  {...string} allowedRoles Roles permitted to access the endpoint
 */
export const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return errorResponse(res, 401, 'Authentication required before permission check.');
    }

    if (!allowedRoles.includes(req.user.role)) {
      return errorResponse(
        res,
        403,
        `Access denied: Role '${req.user.role}' is not authorized to access this resource. Allowed roles: ${allowedRoles.join(
          ', '
        )}`
      );
    }

    next();
  };
};
