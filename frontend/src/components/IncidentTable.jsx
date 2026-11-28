import React from 'react';
import { useNavigate } from 'react-router-dom';
import PriorityBadge from './PriorityBadge';
import StatusBadge from './StatusBadge';
import { formatDate, getInitials } from '../utils/formatters';
import { MapPin, Calendar, ArrowRight } from 'lucide-react';

export const IncidentTable = ({ incidents = [], loading = false }) => {
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="p-8 text-center">
        <div className="inline-block h-6 w-6 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-xs text-slate-500 mt-2">Loading incidents...</p>
      </div>
    );
  }

  if (incidents.length === 0) {
    return (
      <div className="p-12 text-center">
        <p className="text-sm font-semibold text-slate-700">No incidents found</p>
        <p className="text-xs text-slate-400 mt-1">
          Try adjusting your search or filters.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50/75 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
            <th className="py-3 px-4">Incident ID</th>
            <th className="py-3 px-4">Title & Location</th>
            <th className="py-3 px-4">Category</th>
            <th className="py-3 px-4">Priority</th>
            <th className="py-3 px-4">Status</th>
            <th className="py-3 px-4">Assigned To</th>
            <th className="py-3 px-4">Reported</th>
            <th className="py-3 px-4 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-xs">
          {incidents.map((incident) => (
            <tr
              key={incident._id}
              onClick={() => navigate(`/incidents/${incident._id}`)}
              className="hover:bg-indigo-50/40 cursor-pointer transition-colors group"
            >
              {/* Incident ID */}
              <td className="py-3.5 px-4 font-mono font-bold text-indigo-600 group-hover:text-indigo-800">
                {incident.incidentId}
              </td>

              {/* Title & Location */}
              <td className="py-3.5 px-4 max-w-xs">
                <p className="font-semibold text-slate-900 truncate">
                  {incident.title}
                </p>
                <div className="flex items-center space-x-1 text-[11px] text-slate-400 mt-0.5">
                  <MapPin className="w-3 h-3 text-slate-400 flex-shrink-0" />
                  <span className="truncate">{incident.location}</span>
                </div>
              </td>

              {/* Category */}
              <td className="py-3.5 px-4">
                <span className="inline-block rounded-md bg-slate-100 px-2 py-0.5 font-medium text-slate-700 text-[11px]">
                  {incident.category}
                </span>
              </td>

              {/* Priority */}
              <td className="py-3.5 px-4">
                <PriorityBadge priority={incident.priority} />
              </td>

              {/* Status */}
              <td className="py-3.5 px-4">
                <StatusBadge status={incident.status} />
              </td>

              {/* Assigned To */}
              <td className="py-3.5 px-4">
                {incident.assignedTo ? (
                  <div className="flex items-center space-x-2">
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-200 text-slate-700 text-[10px] font-bold">
                      {getInitials(incident.assignedTo.name)}
                    </div>
                    <span className="text-slate-800 truncate max-w-[120px]">
                      {incident.assignedTo.name}
                    </span>
                  </div>
                ) : (
                  <span className="text-slate-400 italic">Unassigned</span>
                )}
              </td>

              {/* Reported Date */}
              <td className="py-3.5 px-4 text-slate-500 whitespace-nowrap">
                <div className="flex items-center space-x-1">
                  <Calendar className="w-3 h-3 text-slate-400" />
                  <span>{formatDate(incident.createdAt, { hour: undefined, minute: undefined })}</span>
                </div>
              </td>

              {/* Action Button */}
              <td className="py-3.5 px-4 text-right">
                <span className="inline-flex items-center space-x-1 text-xs font-semibold text-indigo-600 group-hover:text-indigo-800">
                  <span>View</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default IncidentTable;
