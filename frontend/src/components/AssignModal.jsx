import React, { useState, useEffect } from 'react';
import { X, UserCheck } from 'lucide-react';
import { getInitials } from '../utils/formatters';

export const AssignModal = ({
  isOpen,
  onClose,
  technicians = [],
  currentTechnicianId = null,
  onAssign,
  loading = false,
}) => {
  const [selectedTechId, setSelectedTechId] = useState(
    currentTechnicianId || (technicians[0]?._id ?? '')
  );

  useEffect(() => {
    if (isOpen) {
      setSelectedTechId(currentTechnicianId || (technicians[0]?._id ?? ''));
    }
  }, [isOpen, currentTechnicianId, technicians]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (selectedTechId) {
      onAssign(selectedTechId);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-xl border border-slate-100">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 text-slate-400 hover:text-slate-600"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center space-x-3 border-b border-slate-100 pb-3 mb-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
            <UserCheck className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Assign Technician
            </h3>
            <p className="text-xs text-slate-500">
              Select an available technician to handle this incident
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
            {technicians.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-4">
                No active technicians available.
              </p>
            ) : (
              technicians.map((tech) => {
                const isSelected = selectedTechId === tech._id;
                return (
                  <div
                    key={tech._id}
                    onClick={() => setSelectedTechId(tech._id)}
                    className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all ${
                      isSelected
                        ? 'border-indigo-600 bg-indigo-50/60 ring-1 ring-indigo-600'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-600 text-white text-xs font-semibold">
                        {getInitials(tech.name)}
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-slate-900">
                          {tech.name}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {tech.department || 'Technical Team'} • {tech.email}
                        </p>
                      </div>
                    </div>
                    {isSelected && (
                      <span className="h-2 w-2 rounded-full bg-indigo-600" />
                    )}
                  </div>
                );
              })
            )}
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
              disabled={loading || !selectedTechId}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700 shadow-sm disabled:opacity-50"
            >
              {loading ? 'Assigning...' : 'Assign Technician'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AssignModal;
