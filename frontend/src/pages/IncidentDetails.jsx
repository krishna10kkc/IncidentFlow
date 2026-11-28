import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import incidentService from '../services/incidentService';
import userService from '../services/userService';
import PriorityBadge from '../components/PriorityBadge';
import StatusBadge from '../components/StatusBadge';
import StatusTransitionModal from '../components/StatusTransitionModal';
import AssignModal from '../components/AssignModal';
import ConfirmationModal from '../components/ConfirmationModal';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import { formatDate, formatTimeAgo, getInitials } from '../utils/formatters';
import { INCIDENT_PRIORITIES } from '../utils/constants';
import toast from 'react-hot-toast';
import {
  ArrowLeft,
  MapPin,
  Calendar,
  User,
  Wrench,
  CheckCircle,
  MessageSquare,
  Clock,
  Trash2,
  Send,
  Lock,
} from 'lucide-react';

export const IncidentDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAdmin, isTechnician } = useAuth();

  const [incident, setIncident] = useState(null);
  const [comments, setComments] = useState([]);
  const [activities, setActivities] = useState([]);
  const [technicians, setTechnicians] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Modals state
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  // Comment submission state
  const [commentContent, setCommentContent] = useState('');
  const [isInternalComment, setIsInternalComment] = useState(false);
  const [submittingComment, setSubmittingComment] = useState(false);

  const fetchIncidentDetails = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const [incRes, comRes, actRes] = await Promise.all([
        incidentService.getIncidentById(id),
        incidentService.getComments(id),
        incidentService.getActivity(id),
      ]);

      setIncident(incRes.data);
      setComments(comRes.data || []);
      setActivities(actRes.data || []);

      if (isAdmin) {
        try {
          const techRes = await userService.getTechnicians();
          setTechnicians(techRes.data || []);
        } catch (techErr) {
          console.warn('[Technician list non-critical]', techErr.message);
        }
      }
    } catch (err) {
      console.error('[Incident details fetch error]', err);
      setError(err.response?.data?.message || 'Failed to retrieve incident details.');
    } finally {
      setLoading(false);
    }
  }, [id, isAdmin]);

  useEffect(() => {
    fetchIncidentDetails();
  }, [fetchIncidentDetails]);

  // Handle Status Update
  const handleUpdateStatus = async (newStatus, notes) => {
    try {
      await incidentService.updateStatus(incident._id, {
        status: newStatus,
        resolutionNotes: notes,
      });
      toast.success(`Status updated to ${newStatus}`);
      setStatusModalOpen(false);
      fetchIncidentDetails();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update status.');
    }
  };

  // Handle Technician Self-Acceptance
  const handleAcceptIncident = async () => {
    try {
      await incidentService.acceptIncident(incident._id);
      toast.success('Incident accepted! Status updated to In Progress.');
      fetchIncidentDetails();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to accept incident.');
    }
  };

  // Handle Technician Assignment
  const handleAssignTechnician = async (techId) => {
    try {
      await incidentService.assignTechnician(incident._id, techId);
      toast.success('Technician assigned successfully!');
      setAssignModalOpen(false);
      fetchIncidentDetails();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to assign technician.');
    }
  };

  // Handle Priority Change
  const handlePriorityChange = async (newPriority) => {
    try {
      await incidentService.updatePriority(incident._id, newPriority);
      toast.success(`Priority updated to ${newPriority}`);
      fetchIncidentDetails();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change priority.');
    }
  };

  // Handle Delete Incident
  const handleDeleteIncident = async () => {
    try {
      await incidentService.deleteIncident(incident._id);
      toast.success('Incident deleted successfully.');
      navigate('/incidents');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete incident.');
    }
  };

  // Handle Add Comment
  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!commentContent.trim()) return;

    try {
      setSubmittingComment(true);
      await incidentService.addComment(incident._id, {
        content: commentContent.trim(),
        isInternal: isInternalComment,
      });
      setCommentContent('');
      setIsInternalComment(false);
      toast.success('Comment added!');
      // Refresh comments and activity
      const [comRes, actRes] = await Promise.all([
        incidentService.getComments(id),
        incidentService.getActivity(id),
      ]);
      setComments(comRes.data || []);
      setActivities(actRes.data || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to post comment.');
    } finally {
      setSubmittingComment(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20">
        <LoadingSpinner size="lg" text="Loading incident record and audit trail..." />
      </div>
    );
  }

  if (error || !incident) {
    return (
      <div className="max-w-2xl mx-auto py-12">
        <ErrorMessage message={error || 'Incident not found'} onRetry={fetchIncidentDetails} />
      </div>
    );
  }

  // Can the current user update status? Admin or assigned technician
  const canUpdateStatus =
    isAdmin ||
    (isTechnician && incident.assignedTo?._id?.toString() === user?._id?.toString());

  // Can technician claim/accept this ticket?
  const canAccept =
    (isTechnician || isAdmin) &&
    !['Resolved', 'Closed'].includes(incident.status) &&
    (!incident.assignedTo ||
      (incident.assignedTo._id?.toString() === user?._id?.toString() &&
        incident.status === 'Assigned'));

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Header Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center space-x-3">
          <button
            onClick={() => navigate('/incidents')}
            className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-mono text-base font-bold text-indigo-600">
                {incident.incidentId}
              </span>
              <StatusBadge status={incident.status} />
              <PriorityBadge priority={incident.priority} />
            </div>
            <h1 className="text-lg sm:text-xl font-bold text-slate-900 mt-1">
              {incident.title}
            </h1>
          </div>
        </div>

        {/* Quick Lifecycle Action Buttons */}
        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          {canAccept && (
            <button
              onClick={handleAcceptIncident}
              className="flex items-center space-x-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-emerald-700 transition-colors"
            >
              <CheckCircle className="h-4 w-4" />
              <span>Accept Incident</span>
            </button>
          )}

          {canUpdateStatus && (
            <button
              onClick={() => setStatusModalOpen(true)}
              className="flex items-center space-x-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700 transition-colors"
            >
              <CheckCircle className="h-4 w-4" />
              <span>Update Status</span>
            </button>
          )}

          {isAdmin && (
            <button
              onClick={() => setAssignModalOpen(true)}
              className="flex items-center space-x-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-sm transition-colors"
            >
              <Wrench className="h-4 w-4 text-indigo-600" />
              <span>{incident.assignedTo ? 'Reassign' : 'Assign Technician'}</span>
            </button>
          )}

          {isAdmin && (
            <button
              onClick={() => setDeleteModalOpen(true)}
              className="flex items-center space-x-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 transition-colors"
            >
              <Trash2 className="h-4 w-4 text-rose-600" />
              <span>Delete</span>
            </button>
          )}
        </div>
      </div>

      {/* Main 2-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Columns: Description, Resolution Notes, Comments */}
        <div className="lg:col-span-2 space-y-6">
          {/* Incident Overview Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 border-b border-slate-100 pb-2">
              Detailed Description
            </h3>
            <p className="text-xs sm:text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">
              {incident.description}
            </p>

            {/* Tags */}
            {incident.tags && incident.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-2">
                {incident.tags.map((t) => (
                  <span
                    key={t}
                    className="rounded-md bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600"
                  >
                    #{t}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Resolution Notes (If Resolved or Provided) */}
          {incident.resolutionNotes && (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5 shadow-sm">
              <div className="flex items-center space-x-2 text-emerald-800 font-bold text-xs uppercase tracking-wider mb-2">
                <CheckCircle className="h-4 w-4 text-emerald-600" />
                <span>Resolution Summary</span>
              </div>
              <p className="text-xs text-slate-800 whitespace-pre-wrap">
                {incident.resolutionNotes}
              </p>
              {incident.resolvedAt && (
                <p className="text-[10px] text-slate-500 mt-2">
                  Resolved on: {formatDate(incident.resolvedAt)}
                </p>
              )}
            </div>
          )}

          {/* Discussion Thread & Comments Section */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center space-x-2">
                <MessageSquare className="h-4 w-4 text-indigo-600" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                  Activity Discussion & Notes ({comments.length})
                </h3>
              </div>
            </div>

            {/* Comments List */}
            <div className="space-y-4 max-h-96 overflow-y-auto pr-1">
              {comments.length === 0 ? (
                <p className="text-xs text-slate-400 py-6 text-center">
                  No comments or updates posted yet.
                </p>
              ) : (
                comments.map((comm) => (
                  <div
                    key={comm._id}
                    className={`p-3.5 rounded-xl border ${
                      comm.isInternal
                        ? 'border-amber-200 bg-amber-50/50'
                        : 'border-slate-100 bg-slate-50/60'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center space-x-2">
                        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-white text-[10px] font-bold">
                          {getInitials(comm.author?.name)}
                        </div>
                        <span className="text-xs font-bold text-slate-900">
                          {comm.author?.name}
                        </span>
                        <span className="text-[10px] text-slate-500 capitalize">
                          ({comm.author?.role})
                        </span>
                        {comm.isInternal && (
                          <span className="inline-flex items-center space-x-0.5 rounded px-1.5 py-0.5 text-[10px] font-bold bg-amber-200 text-amber-900">
                            <Lock className="w-2.5 h-2.5 mr-0.5" />
                            Internal Note
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-slate-400">
                        {formatTimeAgo(comm.createdAt)}
                      </span>
                    </div>
                    <p className="text-xs text-slate-700 whitespace-pre-wrap pl-8">
                      {comm.content}
                    </p>
                  </div>
                ))
              )}
            </div>

            {/* Post Comment Form */}
            <form onSubmit={handleAddComment} className="pt-3 border-t border-slate-100 space-y-3">
              <textarea
                rows={3}
                value={commentContent}
                onChange={(e) => setCommentContent(e.target.value)}
                placeholder="Write a message, note, or update..."
                required
                className="w-full rounded-xl border border-slate-300 p-3 text-xs text-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              />

              <div className="flex items-center justify-between">
                {/* Technician/Admin internal checkbox */}
                {(isAdmin || isTechnician) ? (
                  <label className="flex items-center space-x-1.5 text-xs text-slate-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isInternalComment}
                      onChange={(e) => setIsInternalComment(e.target.checked)}
                      className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span>Visible to technicians & admins only</span>
                  </label>
                ) : <div />}

                <button
                  type="submit"
                  disabled={submittingComment || !commentContent.trim()}
                  className="flex items-center space-x-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50 transition-colors shadow-sm"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>{submittingComment ? 'Sending...' : 'Post Comment'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Right Column: Metadata Details & Audit Activity Timeline */}
        <div className="space-y-6">
          {/* Metadata Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 border-b border-slate-100 pb-2">
              Incident Metadata
            </h3>

            <div className="space-y-3 text-xs">
              {/* Category */}
              <div className="flex justify-between items-center py-1">
                <span className="text-slate-500 font-medium">Category</span>
                <span className="font-semibold text-slate-800 bg-slate-100 px-2 py-0.5 rounded">
                  {incident.category}
                </span>
              </div>

              {/* Priority with Admin change ability */}
              <div className="flex justify-between items-center py-1">
                <span className="text-slate-500 font-medium">Priority</span>
                {isAdmin ? (
                  <select
                    value={incident.priority}
                    onChange={(e) => handlePriorityChange(e.target.value)}
                    className="text-xs font-semibold rounded border border-slate-300 py-0.5 px-2 bg-white"
                  >
                    {INCIDENT_PRIORITIES.map((pr) => (
                      <option key={pr} value={pr}>
                        {pr}
                      </option>
                    ))}
                  </select>
                ) : (
                  <PriorityBadge priority={incident.priority} />
                )}
              </div>

              {/* Location */}
              <div className="flex justify-between items-start py-1">
                <span className="text-slate-500 font-medium flex items-center space-x-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  <span>Location</span>
                </span>
                <span className="font-semibold text-slate-800 text-right max-w-[160px]">
                  {incident.location}
                </span>
              </div>

              {/* Reported By */}
              <div className="flex justify-between items-center py-1">
                <span className="text-slate-500 font-medium flex items-center space-x-1">
                  <User className="w-3.5 h-3.5 text-slate-400" />
                  <span>Reporter</span>
                </span>
                <span className="font-semibold text-slate-800">
                  {incident.reportedBy?.name || 'Unknown'}
                </span>
              </div>

              {/* Assigned Technician */}
              <div className="flex justify-between items-center py-1">
                <span className="text-slate-500 font-medium flex items-center space-x-1">
                  <Wrench className="w-3.5 h-3.5 text-slate-400" />
                  <span>Assigned To</span>
                </span>
                <span className="font-semibold text-slate-800">
                  {incident.assignedTo ? (
                    incident.assignedTo.name
                  ) : (
                    <span className="text-slate-400 italic">Unassigned</span>
                  )}
                </span>
              </div>

              {/* Reported Date */}
              <div className="flex justify-between items-center py-1">
                <span className="text-slate-500 font-medium flex items-center space-x-1">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  <span>Reported On</span>
                </span>
                <span className="font-semibold text-slate-800">
                  {formatDate(incident.createdAt)}
                </span>
              </div>

              {/* Due Date */}
              {incident.dueDate && (
                <div className="flex justify-between items-center py-1">
                  <span className="text-slate-500 font-medium flex items-center space-x-1">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    <span>Due Date</span>
                  </span>
                  <span className="font-semibold text-slate-800">
                    {formatDate(incident.dueDate, { hour: undefined, minute: undefined })}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Chronological Audit Activity Timeline */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 border-b border-slate-100 pb-2">
              Audit Activity Timeline
            </h3>

            <div className="relative pl-4 space-y-4 before:absolute before:left-1.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
              {activities.length === 0 ? (
                <p className="text-xs text-slate-400 py-3">No activity recorded</p>
              ) : (
                activities.map((act) => (
                  <div key={act._id} className="relative">
                    {/* Timeline bullet */}
                    <div className="absolute -left-[19px] top-1 h-2.5 w-2.5 rounded-full border-2 border-white bg-indigo-600" />
                    <div>
                      <p className="text-xs font-semibold text-slate-800">
                        {act.description}
                      </p>
                      <span className="text-[10px] text-slate-400 block mt-0.5">
                        {formatTimeAgo(act.timestamp)} • by {act.user?.name || 'System'}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Lifecycle Status Modal */}
      <StatusTransitionModal
        isOpen={statusModalOpen}
        onClose={() => setStatusModalOpen(false)}
        currentStatus={incident.status}
        onUpdateStatus={handleUpdateStatus}
      />

      {/* Assign Technician Modal */}
      <AssignModal
        isOpen={assignModalOpen}
        onClose={() => setAssignModalOpen(false)}
        technicians={technicians}
        currentTechnicianId={incident.assignedTo?._id}
        onAssign={handleAssignTechnician}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmationModal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={handleDeleteIncident}
        title="Delete Incident Record"
        message={`Are you sure you want to permanently delete ${incident.incidentId}? This will remove all associated comments and activity logs.`}
        confirmText="Delete Incident"
        type="danger"
      />
    </div>
  );
};

export default IncidentDetails;
