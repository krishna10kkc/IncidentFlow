import React from 'react';
import { AlertCircle } from 'lucide-react';

export const ErrorMessage = ({ message = 'Something went wrong', onRetry }) => {
  return (
    <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-rose-800 flex items-start space-x-3">
      <AlertCircle className="w-5 h-5 text-rose-500 mt-0.5 flex-shrink-0" />
      <div className="flex-1">
        <h4 className="text-sm font-semibold">Error</h4>
        <p className="text-sm mt-0.5">{message}</p>
        {onRetry && (
          <button
            onClick={onRetry}
            className="mt-2 text-xs font-semibold text-rose-700 hover:text-rose-900 underline"
          >
            Try Again
          </button>
        )}
      </div>
    </div>
  );
};

export default ErrorMessage;
