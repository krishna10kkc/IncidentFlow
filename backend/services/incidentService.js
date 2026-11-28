/**
 * Incident Lifecycle Management & Business Rules
 */

// Define allowed status transitions
export const VALID_TRANSITIONS = {
  Open: ['Assigned', 'In Progress', 'On Hold', 'Closed'],
  Assigned: ['In Progress', 'On Hold', 'Resolved', 'Closed'],
  'In Progress': ['On Hold', 'Resolved', 'Closed'],
  'On Hold': ['In Progress', 'Resolved', 'Closed'],
  Resolved: ['Closed', 'In Progress'], // Can be reopened if issue persists
  Closed: ['In Progress'], // Reopening requires administrative permissions
};

export const isValidTransition = (currentStatus, targetStatus) => {
  if (currentStatus === targetStatus) return true;
  const allowed = VALID_TRANSITIONS[currentStatus];
  return Array.isArray(allowed) && allowed.includes(targetStatus);
};
