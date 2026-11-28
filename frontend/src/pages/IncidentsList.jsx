import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import incidentService from '../services/incidentService';
import IncidentTable from '../components/IncidentTable';
import SearchBar from '../components/SearchBar';
import FilterPanel from '../components/FilterPanel';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import { PlusCircle, ChevronLeft, ChevronRight, SlidersHorizontal } from 'lucide-react';

export const IncidentsList = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const [incidents, setIncidents] = useState([]);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    limit: 10,
    totalRecords: 0,
    totalPages: 1,
    hasNextPage: false,
    hasPrevPage: false,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showFilters, setShowFilters] = useState(false);

  // Filters state from query parameters
  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    status: searchParams.get('status') || '',
    priority: searchParams.get('priority') || '',
    category: searchParams.get('category') || '',
    startDate: searchParams.get('startDate') || '',
    endDate: searchParams.get('endDate') || '',
    myIncidents: searchParams.get('my') || '',
    page: parseInt(searchParams.get('page') || '1', 10),
    sortBy: searchParams.get('sortBy') || 'createdAt',
    order: searchParams.get('order') || 'desc',
  });

  // Synchronize state when URL query parameters change (e.g. sidebar navigation, dashboard card clicks)
  useEffect(() => {
    setFilters((prev) => ({
      ...prev,
      search: searchParams.get('search') || '',
      status: searchParams.get('status') || '',
      priority: searchParams.get('priority') || '',
      category: searchParams.get('category') || '',
      myIncidents: searchParams.get('my') || '',
      page: parseInt(searchParams.get('page') || '1', 10),
    }));
  }, [searchParams]);

  const fetchIncidents = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const params = {
        page: filters.page,
        limit: 10,
        sortBy: filters.sortBy,
        order: filters.order,
      };

      if (filters.search) params.search = filters.search;
      if (filters.status) params.status = filters.status;
      if (filters.priority) params.priority = filters.priority;
      if (filters.category) params.category = filters.category;
      if (filters.startDate) params.startDate = filters.startDate;
      if (filters.endDate) params.endDate = filters.endDate;
      if (filters.myIncidents) params.myIncidents = filters.myIncidents;

      const res = await incidentService.getIncidents(params);
      setIncidents(res.data || []);
      if (res.pagination) {
        setPagination(res.pagination);
      }
    } catch (err) {
      console.error('[Fetch incidents error]', err);
      setError(err.response?.data?.message || 'Failed to retrieve incidents.');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchIncidents();
  }, [fetchIncidents]);

  const handleSearch = (keyword) => {
    setFilters((prev) => ({ ...prev, search: keyword, page: 1 }));
  };

  const handleFilterChange = (newFilters) => {
    setFilters((prev) => ({ ...prev, ...newFilters, page: 1 }));
  };

  const handleResetFilters = () => {
    setFilters({
      search: '',
      status: '',
      priority: '',
      category: '',
      startDate: '',
      endDate: '',
      myIncidents: '',
      page: 1,
      sortBy: 'createdAt',
      order: 'desc',
    });
    setSearchParams({});
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= pagination.totalPages) {
      setFilters((prev) => ({ ...prev, page: newPage }));
    }
  };

  // Quick Tab Filter
  const currentTab = filters.myIncidents
    ? 'my'
    : filters.status || (filters.priority === 'Critical' ? 'critical' : 'all');

  const setTab = (tab) => {
    if (tab === 'all') {
      setFilters((prev) => ({ ...prev, status: '', priority: '', myIncidents: '', page: 1 }));
    } else if (tab === 'my') {
      setFilters((prev) => ({ ...prev, myIncidents: 'true', status: '', priority: '', page: 1 }));
    } else if (tab === 'critical') {
      setFilters((prev) => ({ ...prev, priority: 'Critical', status: '', myIncidents: '', page: 1 }));
    } else {
      setFilters((prev) => ({ ...prev, status: tab, priority: '', myIncidents: '', page: 1 }));
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            Incident Management
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            View, triage, assign, and track organizational incident reports
          </p>
        </div>
        <button
          onClick={() => navigate('/incidents/new')}
          className="flex items-center space-x-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700 transition-colors self-start sm:self-auto"
        >
          <PlusCircle className="h-4 w-4" />
          <span>Report Incident</span>
        </button>
      </div>

      {/* Quick Status Navigation Tabs */}
      <div className="flex items-center space-x-1 border-b border-slate-200 overflow-x-auto pb-1 text-xs">
        <button
          onClick={() => setTab('all')}
          className={`px-3 py-2 font-medium rounded-lg transition-colors whitespace-nowrap ${
            currentTab === 'all'
              ? 'bg-indigo-50 text-indigo-700 font-semibold'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          All Incidents
        </button>
        <button
          onClick={() => setTab('my')}
          className={`px-3 py-2 font-medium rounded-lg transition-colors whitespace-nowrap ${
            currentTab === 'my'
              ? 'bg-indigo-50 text-indigo-700 font-semibold'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          My Incidents
        </button>
        <button
          onClick={() => setTab('Open')}
          className={`px-3 py-2 font-medium rounded-lg transition-colors whitespace-nowrap ${
            currentTab === 'Open'
              ? 'bg-indigo-50 text-indigo-700 font-semibold'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          Open
        </button>
        <button
          onClick={() => setTab('In Progress')}
          className={`px-3 py-2 font-medium rounded-lg transition-colors whitespace-nowrap ${
            currentTab === 'In Progress'
              ? 'bg-indigo-50 text-indigo-700 font-semibold'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          In Progress
        </button>
        <button
          onClick={() => setTab('critical')}
          className={`px-3 py-2 font-medium rounded-lg transition-colors whitespace-nowrap ${
            currentTab === 'critical'
              ? 'bg-rose-50 text-rose-700 font-semibold'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          Critical Escalations
        </button>
        <button
          onClick={() => setTab('Resolved')}
          className={`px-3 py-2 font-medium rounded-lg transition-colors whitespace-nowrap ${
            currentTab === 'Resolved'
              ? 'bg-emerald-50 text-emerald-700 font-semibold'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          Resolved
        </button>
      </div>

      {/* Search and Filters Bar */}
      <div className="flex flex-col sm:flex-row items-center gap-3">
        <div className="flex-1 w-full">
          <SearchBar
            value={filters.search}
            onChange={(val) => setFilters((p) => ({ ...p, search: val }))}
            onSearch={handleSearch}
          />
        </div>
        <button
          type="button"
          onClick={() => setShowFilters((prev) => !prev)}
          className={`flex items-center space-x-2 rounded-xl border px-3.5 py-2 text-xs font-semibold shadow-sm transition-colors ${
            showFilters || filters.status || filters.priority || filters.category
              ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
              : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          <SlidersHorizontal className="h-4 w-4" />
          <span>Filters</span>
        </button>
      </div>

      {/* Expanded Filter Panel */}
      {showFilters && (
        <FilterPanel
          filters={filters}
          onChange={handleFilterChange}
          onReset={handleResetFilters}
        />
      )}

      {/* Incidents Table Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {error ? (
          <div className="p-6">
            <ErrorMessage message={error} onRetry={fetchIncidents} />
          </div>
        ) : loading ? (
          <div className="py-20">
            <LoadingSpinner size="lg" text="Retrieving incidents..." />
          </div>
        ) : (
          <>
            <IncidentTable incidents={incidents} loading={false} />

            {/* Pagination Controls */}
            <div className="flex items-center justify-between border-t border-slate-100 px-6 py-4 bg-slate-50/50">
              <span className="text-xs text-slate-500">
                Showing{' '}
                <span className="font-semibold text-slate-800">
                  {incidents.length > 0
                    ? (pagination.currentPage - 1) * pagination.limit + 1
                    : 0}
                </span>{' '}
                to{' '}
                <span className="font-semibold text-slate-800">
                  {Math.min(
                    pagination.currentPage * pagination.limit,
                    pagination.totalRecords
                  )}
                </span>{' '}
                of{' '}
                <span className="font-semibold text-slate-800">
                  {pagination.totalRecords}
                </span>{' '}
                incidents
              </span>

              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={() => handlePageChange(pagination.currentPage - 1)}
                  disabled={!pagination.hasPrevPage}
                  className="rounded-lg border border-slate-300 bg-white p-1.5 text-xs text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="text-xs font-semibold text-slate-700 px-2">
                  Page {pagination.currentPage} of {pagination.totalPages}
                </span>
                <button
                  type="button"
                  onClick={() => handlePageChange(pagination.currentPage + 1)}
                  disabled={!pagination.hasNextPage}
                  className="rounded-lg border border-slate-300 bg-white p-1.5 text-xs text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default IncidentsList;
