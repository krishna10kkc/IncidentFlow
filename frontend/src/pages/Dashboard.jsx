import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import dashboardService from '../services/dashboardService';
import DashboardCard from '../components/DashboardCard';
import IncidentTable from '../components/IncidentTable';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import PriorityBadge from '../components/PriorityBadge';
import StatusBadge from '../components/StatusBadge';
import {
  AlertCircle,
  Clock,
  CheckCircle2,
  AlertTriangle,
  FolderOpen,
  PlusCircle,
  ArrowRight,
  TrendingUp,
  Wrench,
  Users,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';

export const Dashboard = () => {
  const { user, isAdmin, isTechnician } = useAuth();
  const navigate = useNavigate();

  const [statsData, setStatsData] = useState(null);
  const [trendsData, setTrendsData] = useState([]);
  const [workloadData, setWorkloadData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError(null);

      const [statsRes, trendsRes] = await Promise.all([
        dashboardService.getStats(),
        dashboardService.getTrends(),
      ]);

      setStatsData(statsRes.data);
      setTrendsData(trendsRes.data || []);

      if (isAdmin || isTechnician) {
        try {
          const workloadRes = await dashboardService.getTechnicianWorkload();
          setWorkloadData(workloadRes.data || []);
        } catch (wErr) {
          console.warn('[Workload fetch non-critical]', wErr.message);
        }
      }
    } catch (err) {
      console.error('[Dashboard fetch error]', err);
      setError(err.response?.data?.message || 'Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="py-20">
        <LoadingSpinner size="lg" text="Analyzing incident statistics and telemetry..." />
      </div>
    );
  }

  if (error) {
    return <ErrorMessage message={error} onRetry={fetchDashboard} />;
  }

  const summary = statsData?.summary || {};
  const priorityDist = statsData?.priorityDistribution || [];
  const statusDist = statsData?.statusDistribution || [];
  const recentIncidents = statsData?.recentIncidents || [];
  const criticalAlerts = statsData?.criticalAlerts || [];

  // Colors for Priority Pie Chart
  const PRIORITY_PIE_COLORS = {
    Low: '#94a3b8',
    Medium: '#3b82f6',
    High: '#f59e0b',
    Critical: '#ef4444',
  };

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            Welcome back, {user?.name}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Real-time incident tracking, telemetry, and operations overview
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={() => navigate('/incidents/new')}
            className="flex items-center space-x-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700 transition-colors"
          >
            <PlusCircle className="h-4 w-4" />
            <span>Report Incident</span>
          </button>
        </div>
      </div>

      {/* Critical Alerts Banner (If any active critical incidents) */}
      {criticalAlerts.length > 0 && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50/80 p-4 shadow-sm animate-fade-in">
          <div className="flex items-center justify-between border-b border-rose-200/60 pb-2 mb-3">
            <div className="flex items-center space-x-2 text-rose-800">
              <AlertTriangle className="h-5 w-5 text-rose-600 animate-bounce" />
              <h3 className="text-xs font-bold uppercase tracking-wider">
                Critical Incident Alerts ({criticalAlerts.length} Active)
              </h3>
            </div>
            <button
              onClick={() => navigate('/incidents?priority=Critical')}
              className="text-xs font-semibold text-rose-700 hover:text-rose-900 flex items-center space-x-1"
            >
              <span>View all critical</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {criticalAlerts.slice(0, 3).map((alert) => (
              <div
                key={alert._id}
                onClick={() => navigate(`/incidents/${alert._id}`)}
                className="bg-white rounded-xl border border-rose-200 p-3 shadow-xs hover:shadow-md cursor-pointer transition-all"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-rose-600">
                    {alert.incidentId}
                  </span>
                  <StatusBadge status={alert.status} size="xs" />
                </div>
                <h4 className="text-xs font-semibold text-slate-900 mt-1 truncate">
                  {alert.title}
                </h4>
                <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                  📍 {alert.location}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Summary Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <DashboardCard
          title="Total Incidents"
          value={summary.total ?? 0}
          subtitle="All registered cases"
          icon={FolderOpen}
          color="indigo"
          onClick={() => navigate('/incidents')}
        />
        <DashboardCard
          title="Open Incidents"
          value={summary.open ?? 0}
          subtitle="Awaiting technician review"
          icon={AlertCircle}
          color="blue"
          onClick={() => navigate('/incidents?status=Open')}
        />
        <DashboardCard
          title="In Progress"
          value={summary.inProgress ?? 0}
          subtitle="Active investigations"
          icon={Clock}
          color="amber"
          onClick={() => navigate('/incidents?status=In Progress')}
        />
        <DashboardCard
          title="Critical Alerts"
          value={summary.critical ?? 0}
          subtitle="High priority escalation"
          icon={AlertTriangle}
          color="rose"
          onClick={() => navigate('/incidents?priority=Critical')}
        />
        <DashboardCard
          title="Resolved"
          value={(summary.resolved ?? 0) + (summary.closed ?? 0)}
          subtitle="Successfully closed tickets"
          icon={CheckCircle2}
          color="emerald"
          onClick={() => navigate('/incidents?status=Resolved')}
        />
      </div>

      {/* Analytics Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 30-Day Trends Area Chart */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
            <div className="flex items-center space-x-2">
              <TrendingUp className="h-4 w-4 text-indigo-600" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                Incident Volume Trends (Last 30 Days)
              </h3>
            </div>
            <span className="text-[11px] font-medium text-slate-400">Daily Telemetry</span>
          </div>
          <div className="h-64 w-full">
            {trendsData.length === 0 ? (
              <div className="flex h-full items-center justify-center text-xs text-slate-400">
                No trend data available yet
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={trendsData}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="colorIncidents" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorResolved" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 10, fill: '#64748b' }}
                    tickFormatter={(val) => val.slice(5)}
                  />
                  <YAxis tick={{ fontSize: 10, fill: '#64748b' }} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      border: 'none',
                      borderRadius: '8px',
                      color: '#fff',
                      fontSize: '11px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="incidents"
                    name="Reported"
                    stroke="#4f46e5"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorIncidents)"
                  />
                  <Area
                    type="monotone"
                    dataKey="resolved"
                    name="Resolved"
                    stroke="#10b981"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorResolved)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Priority Breakdown Pie Chart */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
              Incidents by Priority
            </h3>
            <span className="text-[11px] text-slate-400">Current Distribution</span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={priorityDist}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {priorityDist.map((entry) => (
                    <Cell
                      key={`cell-${entry.name}`}
                      fill={PRIORITY_PIE_COLORS[entry.name] || '#94a3b8'}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderRadius: '8px',
                    color: '#fff',
                    fontSize: '11px',
                  }}
                />
                <Legend
                  verticalAlign="bottom"
                  iconType="circle"
                  wrapperStyle={{ fontSize: '11px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Status Distribution Bar Chart & Technician Workload */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Status Distribution */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
              Status Lifecycle Distribution
            </h3>
            <span className="text-[11px] text-slate-400">Total Pipeline</span>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={statusDist}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 10, fill: '#64748b' }} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderRadius: '8px',
                    color: '#fff',
                    fontSize: '11px',
                  }}
                />
                <Bar dataKey="value" name="Incidents" fill="#6366f1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Technician Workload / Capacity */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
            <div className="flex items-center space-x-2">
              <Wrench className="h-4 w-4 text-indigo-600" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                Technician Workload & Capacity
              </h3>
            </div>
            {isAdmin && (
              <button
                onClick={() => navigate('/users')}
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-800"
              >
                Manage Staff
              </button>
            )}
          </div>

          <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
            {workloadData.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-8">
                No technician workload data available.
              </p>
            ) : (
              workloadData.map((item) => (
                <div
                  key={item.technician._id}
                  className="flex items-center justify-between p-3 rounded-xl border border-slate-100 bg-slate-50/50"
                >
                  <div className="flex items-center space-x-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-100 text-indigo-700 font-bold text-xs">
                      {item.technician.name[0]}
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-900">
                        {item.technician.name}
                      </p>
                      <p className="text-[10px] text-slate-400">
                        {item.technician.department || 'Operations'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3 text-right">
                    <div>
                      <span className="text-xs font-bold text-indigo-600">
                        {item.activeIncidents} Active
                      </span>
                      <span className="text-[10px] text-slate-400 block">
                        {item.resolvedIncidents} Resolved
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Recent Incidents Table Section */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="flex items-center justify-between p-5 border-b border-slate-100">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
              Recent Incidents
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Latest reported incidents across all departments
            </p>
          </div>
          <button
            onClick={() => navigate('/incidents')}
            className="flex items-center space-x-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800"
          >
            <span>View all</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
        <IncidentTable incidents={recentIncidents} loading={false} />
      </div>
    </div>
  );
};

export default Dashboard;
