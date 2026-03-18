import { Link } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { useTickets } from '@/hooks/useQueries';
import { StatCard, PageHeader, TicketCardSkeleton, StatCardSkeleton, EmptyState } from '@/components/common';
import TicketCard from '@/components/tickets/TicketCard';
import { Plus, Ticket, CheckCircle, Clock, AlertCircle } from 'lucide-react';

export default function TenantDashboard() {
  const { user } = useAuthStore();
  const { data, isLoading } = useTickets({ limit: 5 });

  const tickets = data?.data?.tickets || [];
  const total = data?.pagination?.total || 0;

  const open = tickets.filter((t) => t.status === 'open').length;
  const inProgress = tickets.filter((t) => t.status === 'in_progress').length;
  const resolved = tickets.filter((t) => t.status === 'resolved').length;

  return (
    <div>
      <PageHeader
        title={`Good ${getGreeting()}, ${user?.name?.split(' ')[0]} 👋`}
        description="Here's an overview of your maintenance requests."
        action={
          <Link to="/tenant/tickets/new" className="btn-primary">
            <Plus size={16} />
            New Ticket
          </Link>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {isLoading ? (
          Array(4).fill(0).map((_, i) => <StatCardSkeleton key={i} />)
        ) : (
          <>
            <StatCard title="Total Tickets" value={total} icon={Ticket} color="primary" subtitle="All time" />
            <StatCard title="Open" value={open} icon={AlertCircle} color="blue" subtitle="Awaiting action" />
            <StatCard title="In Progress" value={inProgress} icon={Clock} color="amber" subtitle="Being worked on" />
            <StatCard title="Resolved" value={resolved} icon={CheckCircle} color="emerald" subtitle="Completed" />
          </>
        )}
      </div>

      {/* Recent tickets */}
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-base font-semibold text-slate-800">Recent Tickets</h2>
        <Link to="/tenant/tickets" className="text-sm text-primary-600 hover:text-primary-700 font-medium transition-colors">
          View all →
        </Link>
      </div>

      {isLoading ? (
        <div className="grid sm:grid-cols-2 gap-4">
          {Array(4).fill(0).map((_, i) => <TicketCardSkeleton key={i} />)}
        </div>
      ) : tickets.length === 0 ? (
        <EmptyState
          icon={Ticket}
          title="No tickets yet"
          description="Submit your first maintenance request to get started."
          action={
            <Link to="/tenant/tickets/new" className="btn-primary">
              <Plus size={16} /> Create Ticket
            </Link>
          }
        />
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {tickets.map((ticket) => <TicketCard key={ticket._id} ticket={ticket} />)}
        </div>
      )}
    </div>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}
