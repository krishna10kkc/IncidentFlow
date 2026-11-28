import React from 'react';
import { PRIORITY_COLORS } from '../utils/constants';

export const PriorityBadge = ({ priority, size = 'sm' }) => {
  const config = PRIORITY_COLORS[priority] || PRIORITY_COLORS.Medium;
  const sizeClasses =
    size === 'xs'
      ? 'px-2 py-0.5 text-xs'
      : size === 'lg'
      ? 'px-3.5 py-1 text-sm'
      : 'px-2.5 py-0.5 text-xs';

  return (
    <span
      className={`inline-flex items-center font-medium rounded-full border ${config.bg} ${config.text} ${config.border} ${sizeClasses}`}
    >
      {priority === 'Critical' && (
        <span className="w-1.5 h-1.5 mr-1.5 rounded-full bg-rose-500 animate-ping" />
      )}
      {priority}
    </span>
  );
};

export default PriorityBadge;
