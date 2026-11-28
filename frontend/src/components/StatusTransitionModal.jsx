import React, { useState, useEffect } from 'react';
import { X, CheckCircle } from 'lucide-react';
import { INCIDENT_STATUSES } from '../utils/constants';

export const StatusTransitionModal = ({
  isOpen,
  onClose,
  currentStatus,
  onUpdateStatus,
  loading = false,
}) => {
  // Allowed transitions
  const transitions = {
    Open: ['Assigned', 'In Progress', 'On Hold', 'Closed'],
    Assigned: ['In Progress', 'On Hold', 'Resolved', 'Closed'],
    'In Progress': ['On Hold', 'Resolved', 'Closed'],
    'On Hold': ['In Progress', 'Resolved', 'Closed'],
    Resolved: ['Closed', 'In Progress'],
    Closed: ['In Progress'],
  };

  const allowedStatuses = transitions[currentStatus] || INCIDENT_STATUSES;
  const [targetStatus, setTargetStatus] = useState(allowedStatuses[0] || 'In Progress');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (isOpen) {
      const allowed = transitions[currentStatus] || INCIDENT_STATUSES;
      setTargetStatus(allowed[0] || 'In Progress');
      setNotes('');
    }
  }, [isOpen, currentStatus]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onUpdateStatus(targetStatus, notes);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl border border-slate-100">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 text-slate-400 hover:text-slate-600"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center space-x-3 border-b border-slate-100 pb-3 mb-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
            <CheckCircle className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Update Incident Status
            </h3>
            <p className="text-xs text-slate-500">
              Current status:{' '}
              <span className="font-semibold text-slate-700">{currentStatus}</span>
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
              Select New Status
            </label>
            <div className="grid grid-cols-2 gap-2">
              {allowedStatuses.map((st) => (
                <button
                  type="button"
                  key={st}
                  onClick={() => setTargetStatus(st)}
                  className={`flex items-center justify-between rounded-lg border px-3 py-2.5 text-xs font-medium transition-all ${
                    targetStatus === st
                      ? 'border-indigo-600 bg-indigo-50/70 text-indigo-700 ring-1 ring-indigo-600'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span>{st}</span>
                  {targetStatus === st && (
                    <span className="h-2 w-2 rounded-full bg-indigo-600" />
                  )}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
              Resolution / Status Notes
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Provide context, diagnosis, or resolution details..."
              className="w-full rounded-lg border border-slate-300 p-2.5 text-xs text-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <div className="flex justify-end space-x-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700 shadow-sm"
            >
              {loading ? 'Updating...' : 'Update Status'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default StatusTransitionModal;
