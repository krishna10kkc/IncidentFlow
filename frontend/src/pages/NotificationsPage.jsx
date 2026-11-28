import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useNotifications } from '../hooks/useNotifications';
import notificationService from '../services/notificationService';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import { formatTimeAgo } from '../utils/formatters';
import toast from 'react-hot-toast';
import {
  Bell,
  CheckCheck,
  Trash2,
  AlertTriangle,
  MessageSquare,
  CheckCircle,
  Wrench,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

export const NotificationsPage = () => {
  const navigate = useNavigate();
  const { fetchNotifications: refreshNavBadge } = useNotifications();

  const [notifications, setNotifications] = useState([]);
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    limit: 20,
    totalRecords: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchList = useCallback(async (page = 1) => {
    try {
      setLoading(true);
      setError(null);
      const res = await notificationService.getNotifications({
        page,
        limit: 20,
        unreadOnly: unreadOnly ? 'true' : 'false',
      });
      setNotifications(res.data || []);
      if (res.pagination) setPagination(res.pagination);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to retrieve notifications.');
    } finally {
      setLoading(false);
    }
  }, [unreadOnly]);

  useEffect(() => {
    fetchList(1);
  }, [fetchList]);

  const handleMarkAsRead = async (id, incidentId) => {
    try {
      await notificationService.markAsRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
      );
      refreshNavBadge();
      if (incidentId) {
        navigate(`/incidents/${incidentId}`);
      }
    } catch {
      // Ignore
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationService.markAllAsRead();
      toast.success('All notifications marked as read.');
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      refreshNavBadge();
    } catch {
      toast.error('Failed to mark all as read.');
    }
  };

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    try {
      await notificationService.deleteNotification(id);
      setNotifications((prev) => prev.filter((n) => n._id !== id));
      refreshNavBadge();
      toast.success('Notification removed');
    } catch {
      toast.error('Failed to delete notification.');
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'CRITICAL_ALERT':
        return <AlertTriangle className="h-5 w-5 text-rose-500" />;
      case 'ASSIGNMENT':
        return <Wrench className="h-5 w-5 text-indigo-500" />;
      case 'RESOLUTION':
        return <CheckCircle className="h-5 w-5 text-emerald-500" />;
      case 'COMMENT':
        return <MessageSquare className="h-5 w-5 text-blue-500" />;
      default:
        return <Bell className="h-5 w-5 text-slate-400" />;
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            Notification Center
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time assignment updates, status transitions, and incident alerts
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={handleMarkAllRead}
            className="flex items-center space-x-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-sm"
          >
            <CheckCheck className="h-4 w-4 text-indigo-600" />
            <span>Mark All as Read</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center space-x-2 border-b border-slate-200 pb-2 text-xs">
        <button
          onClick={() => setUnreadOnly(false)}
          className={`px-3 py-1.5 rounded-lg font-semibold transition-colors ${
            !unreadOnly
              ? 'bg-indigo-50 text-indigo-700'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          All Notifications
        </button>
        <button
          onClick={() => setUnreadOnly(true)}
          className={`px-3 py-1.5 rounded-lg font-semibold transition-colors ${
            unreadOnly
              ? 'bg-indigo-50 text-indigo-700'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Unread Only
        </button>
      </div>

      {/* Notifications List */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {error ? (
          <div className="p-6">
            <ErrorMessage message={error} onRetry={() => fetchList(1)} />
          </div>
        ) : loading ? (
          <div className="py-20">
            <LoadingSpinner size="lg" text="Retrieving notifications..." />
          </div>
        ) : notifications.length === 0 ? (
          <div className="p-16 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400 mb-3">
              <Bell className="h-6 w-6" />
            </div>
            <p className="text-sm font-semibold text-slate-700">No notifications</p>
            <p className="text-xs text-slate-400 mt-1">
              You are all caught up on incident activity!
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {notifications.map((n) => (
              <div
                key={n._id}
                onClick={() => handleMarkAsRead(n._id, n.incident?._id || n.incident)}
                className={`flex items-start justify-between p-4 sm:p-5 hover:bg-indigo-50/30 cursor-pointer transition-colors group ${
                  !n.isRead ? 'bg-indigo-50/20' : ''
                }`}
              >
                <div className="flex items-start space-x-3.5 min-w-0">
                  <div className="mt-0.5 flex-shrink-0">{getTypeIcon(n.type)}</div>
                  <div className="min-w-0">
                    <div className="flex items-center space-x-2">
                      <h4
                        className={`text-xs ${
                          !n.isRead
                            ? 'font-bold text-slate-900'
                            : 'font-semibold text-slate-700'
                        }`}
                      >
                        {n.title}
                      </h4>
                      {!n.isRead && (
                        <span className="h-2 w-2 rounded-full bg-indigo-600" />
                      )}
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                      {n.message}
                    </p>
                    <span className="text-[10px] text-slate-400 mt-1.5 block">
                      {formatTimeAgo(n.createdAt)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center space-x-2 pl-4">
                  <button
                    onClick={(e) => handleDelete(e, n._id)}
                    title="Delete notification"
                    className="opacity-0 group-hover:opacity-100 p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-all"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between px-2">
          <span className="text-xs text-slate-500">
            Showing page {pagination.currentPage} of {pagination.totalPages}
          </span>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => fetchList(pagination.currentPage - 1)}
              disabled={pagination.currentPage <= 1}
              className="rounded-lg border border-slate-300 bg-white p-1.5 text-xs text-slate-600 disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={() => fetchList(pagination.currentPage + 1)}
              disabled={pagination.currentPage >= pagination.totalPages}
              className="rounded-lg border border-slate-300 bg-white p-1.5 text-xs text-slate-600 disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationsPage;
