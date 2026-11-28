export const INCIDENT_CATEGORIES = [
  'Technical',
  'Electrical',
  'Security',
  'Maintenance',
  'Network',
  'Safety',
  'Other',
];

export const INCIDENT_PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];

export const INCIDENT_STATUSES = [
  'Open',
  'Assigned',
  'In Progress',
  'On Hold',
  'Resolved',
  'Closed',
];

export const USER_ROLES = {
  ADMIN: 'admin',
  TECHNICIAN: 'technician',
  REPORTER: 'reporter',
};

export const DEPARTMENTS = [
  'IT Support',
  'Facilities & Maintenance',
  'Network Operations',
  'Physical Security',
  'Electrical Systems',
  'Health & Safety',
  'General Operations',
];

export const STATUS_COLORS = {
  Open: {
    bg: 'bg-blue-50',
    text: 'text-blue-700',
    border: 'border-blue-200',
    dot: 'bg-blue-500',
  },
  Assigned: {
    bg: 'bg-indigo-50',
    text: 'text-indigo-700',
    border: 'border-indigo-200',
    dot: 'bg-indigo-500',
  },
  'In Progress': {
    bg: 'bg-amber-50',
    text: 'text-amber-700',
    border: 'border-amber-200',
    dot: 'bg-amber-500',
  },
  'On Hold': {
    bg: 'bg-orange-50',
    text: 'text-orange-700',
    border: 'border-orange-200',
    dot: 'bg-orange-500',
  },
  Resolved: {
    bg: 'bg-emerald-50',
    text: 'text-emerald-700',
    border: 'border-emerald-200',
    dot: 'bg-emerald-500',
  },
  Closed: {
    bg: 'bg-slate-100',
    text: 'text-slate-700',
    border: 'border-slate-300',
    dot: 'bg-slate-500',
  },
};

export const PRIORITY_COLORS = {
  Low: {
    bg: 'bg-slate-100',
    text: 'text-slate-700',
    border: 'border-slate-300',
    badge: 'bg-slate-100 text-slate-800',
  },
  Medium: {
    bg: 'bg-blue-50',
    text: 'text-blue-700',
    border: 'border-blue-200',
    badge: 'bg-blue-100 text-blue-800',
  },
  High: {
    bg: 'bg-amber-50',
    text: 'text-amber-700',
    border: 'border-amber-200',
    badge: 'bg-amber-100 text-amber-800',
  },
  Critical: {
    bg: 'bg-rose-50',
    text: 'text-rose-700',
    border: 'border-rose-300',
    badge: 'bg-rose-100 text-rose-800 animate-pulse',
  },
};
