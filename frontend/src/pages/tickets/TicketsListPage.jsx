import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTickets, useProperties } from '@/hooks/useQueries';
import { useAuthStore } from '@/store/authStore';
import TicketCard from '@/components/tickets/TicketCard';
import { PageHeader, TicketCardSkeleton, EmptyState } from '@/components/common';
import { Search, Filter, Plus, Ticket, X, ChevronLeft, ChevronRight } from 'lucide-react';

export default function TicketsListPage() {
  const { user } = useAuthStore();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [propertyId, setPropertyId] = useState('');
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  const params = {
    search: search || undefined,
    status: status || undefined,
    priority: priority || undefined,
    propertyId: propertyId || undefined,
    page,
    limit: 12,
  };

  const { data, isLoading } = useTickets(params);
  const { data: propData } = useProperties();

  const tickets = data?.data?.tickets || [];
  const pagination = data?.pagination;
  const properties = propData?.data?.properties || [];

  const hasFilters = status || priority || propertyId || search;

  const clearFilters = () => {
    setSearch(''); setStatus(''); setPriority(''); setPropertyId(''); setPage(1);
  };

  return (
    <div>
      <PageHeader
        title="Tickets"
        description={pagination ? `${pagination.total} ticket${pagination.total !== 1 ? 's' : ''}` : 'Loading...'}
        action={
          user?.role === 'tenant' && (
            <Link to="/tenant/tickets/new" className="btn-primary">
              <Plus size={16} /> New Ticket
            </Link>
          )
        }
      />

      {/* Search & filter bar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search tickets..."
            className="input pl-10"
          />
        </div>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`btn-secondary gap-2 ${showFilters || hasFilters ? 'border-primary-300 text-primary-600' : ''}`}
        >
          <Filter size={15} />
          Filters
          {hasFilters && (
            <span className="w-4 h-4 bg-primary-600 text-white text-[10px] rounded-full flex items-center justify-center">
              {[status, priority, propertyId].filter(Boolean).length}
            </span>
          )}
        </button>
      </div>

      {/* Expanded filters */}
      {showFilters && (
        <div className="card p-4 mb-5 animate-fade-in">
          <div className="flex flex-wrap gap-3">
            <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className="input w-44 text-sm">
              <option value="">All Statuses</option>
              <option value="open">Open</option>
              <option value="in_progress">In Progress</option>
              <option value="resolved">Resolved</option>
              <option value="closed">Closed</option>
              <option value="on_hold">On Hold</option>
            </select>

            <select value={priority} onChange={(e) => { setPriority(e.target.value); setPage(1); }} className="input w-40 text-sm">
              <option value="">All Priorities</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>

            {user?.role === 'manager' && properties.length > 0 && (
              <select value={propertyId} onChange={(e) => { setPropertyId(e.target.value); setPage(1); }} className="input w-52 text-sm">
                <option value="">All Properties</option>
                {properties.map((p) => (
                  <option key={p._id} value={p._id}>{p.name}</option>
                ))}
              </select>
            )}

            {hasFilters && (
              <button onClick={clearFilters} className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-red-500 transition-colors">
                <X size={14} /> Clear all
              </button>
            )}
          </div>
        </div>
      )}

      {/* Active filter chips */}
      {hasFilters && !showFilters && (
        <div className="flex flex-wrap gap-2 mb-4">
          {status && <FilterChip label={`Status: ${status.replace('_', ' ')}`} onRemove={() => setStatus('')} />}
          {priority && <FilterChip label={`Priority: ${priority}`} onRemove={() => setPriority('')} />}
          {propertyId && <FilterChip label="Property filtered" onRemove={() => setPropertyId('')} />}
          {search && <FilterChip label={`"${search}"`} onRemove={() => setSearch('')} />}
        </div>
      )}

      {/* Results */}
      {isLoading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array(6).fill(0).map((_, i) => <TicketCardSkeleton key={i} />)}
        </div>
      ) : tickets.length === 0 ? (
        <EmptyState
          icon={Ticket}
          title={hasFilters ? 'No tickets match your filters' : 'No tickets yet'}
          description={hasFilters ? 'Try adjusting or clearing your filters.' : 'Tickets will appear here once created.'}
          action={hasFilters && (
            <button onClick={clearFilters} className="btn-secondary">Clear filters</button>
          )}
        />
      ) : (
        <>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {tickets.map((t) => <TicketCard key={t._id} ticket={t} />)}
          </div>

          {/* Pagination */}
          {pagination && pagination.totalPages > 1 && (
            <div className="flex items-center justify-between mt-6 pt-4 border-t border-slate-100">
              <p className="text-sm text-slate-500">
                Page {pagination.page} of {pagination.totalPages} · {pagination.total} results
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="btn-secondary py-2 px-3 disabled:opacity-40"
                >
                  <ChevronLeft size={15} />
                </button>
                <button
                  onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                  disabled={page === pagination.totalPages}
                  className="btn-secondary py-2 px-3 disabled:opacity-40"
                >
                  <ChevronRight size={15} />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function FilterChip({ label, onRemove }) {
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-primary-50 text-primary-700 text-xs font-medium rounded-full border border-primary-100">
      {label}
      <button onClick={onRemove} className="hover:text-primary-900">
        <X size={11} />
      </button>
    </span>
  );
}
