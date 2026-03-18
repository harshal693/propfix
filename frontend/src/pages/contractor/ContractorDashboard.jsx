import { useTickets } from '@/hooks/useQueries';
import { useAuthStore } from '@/store/authStore';
import { StatCard, PageHeader, TicketCardSkeleton, StatCardSkeleton, EmptyState } from '@/components/common';
import TicketCard from '@/components/tickets/TicketCard';
import { Link } from 'react-router-dom';
import { Ticket, Clock, CheckCircle, Wrench } from 'lucide-react';

export default function ContractorDashboard() {
  const { user } = useAuthStore();
  const { data, isLoading } = useTickets({ limit: 10 });

  const tickets = data?.data?.tickets || [];
  const total = data?.pagination?.total || 0;
  const inProgress = tickets.filter((t) => t.status === 'in_progress').length;
  const resolved = tickets.filter((t) => t.status === 'resolved').length;
  const open = tickets.filter((t) => t.status === 'open').length;

  return (
    <div>
      <PageHeader
        title={`My Work Queue`}
        description={`Hi ${user?.name?.split(' ')[0]}, here are your assigned tickets.`}
        action={
          <Link to="/contractor/tickets" className="btn-secondary">
            <Ticket size={16} /> All Tickets
          </Link>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {isLoading ? (
          Array(4).fill(0).map((_, i) => <StatCardSkeleton key={i} />)
        ) : (
          <>
            <StatCard title="Assigned" value={total} icon={Wrench} color="primary" />
            <StatCard title="Open" value={open} icon={Ticket} color="blue" subtitle="Not started" />
            <StatCard title="In Progress" value={inProgress} icon={Clock} color="amber" subtitle="Active" />
            <StatCard title="Resolved" value={resolved} icon={CheckCircle} color="emerald" subtitle="Completed" />
          </>
        )}
      </div>

      {/* Urgent tickets first */}
      {!isLoading && tickets.some((t) => t.priority === 'urgent') && (
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-3">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
            <h2 className="text-sm font-semibold text-red-600">Urgent — Needs Immediate Attention</h2>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            {tickets.filter((t) => t.priority === 'urgent').map((t) => (
              <TicketCard key={t._id} ticket={t} />
            ))}
          </div>
        </div>
      )}

      {/* All assigned tickets */}
      <h2 className="text-base font-semibold text-slate-800 mb-4">All Assigned Tickets</h2>
      {isLoading ? (
        <div className="grid sm:grid-cols-2 gap-4">
          {Array(4).fill(0).map((_, i) => <TicketCardSkeleton key={i} />)}
        </div>
      ) : tickets.length === 0 ? (
        <EmptyState
          icon={Wrench}
          title="No tickets assigned"
          description="You'll see your assigned maintenance tickets here once a manager assigns them to you."
        />
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {tickets.filter((t) => t.priority !== 'urgent').map((t) => (
            <TicketCard key={t._id} ticket={t} />
          ))}
        </div>
      )}
    </div>
  );
}
