import { useAnalytics, useTickets } from '@/hooks/useQueries';
import { useAuthStore } from '@/store/authStore';
import { StatCard, PageHeader, TicketCardSkeleton, StatCardSkeleton, EmptyState } from '@/components/common';
import TicketCard from '@/components/tickets/TicketCard';
import { Link } from 'react-router-dom';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { Ticket, CheckCircle, Clock, AlertCircle, Building2, TrendingUp } from 'lucide-react';

const STATUS_COLORS = { open: '#3b82f6', in_progress: '#f59e0b', resolved: '#10b981', closed: '#94a3b8', on_hold: '#a855f7' };
const PRIORITY_COLORS = { low: '#94a3b8', medium: '#f59e0b', high: '#f97316', urgent: '#ef4444' };

export default function ManagerDashboard() {
  const { user } = useAuthStore();
  const { data: analytics, isLoading: analyticsLoading } = useAnalytics();
  const { data: ticketsData, isLoading: ticketsLoading } = useTickets({ limit: 6 });

  const stats = analytics?.data || {};
  const tickets = ticketsData?.data?.tickets || [];

  const statusData = Object.entries(stats.statusCounts || {}).map(([name, value]) => ({ name, value }));
  const priorityData = Object.entries(stats.priorityCounts || {}).map(([name, value]) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1), value,
  }));

  return (
    <div>
      <PageHeader
        title={`Dashboard`}
        description={`Welcome back, ${user?.name?.split(' ')[0]}. Here's what needs your attention.`}
        action={
          <Link to="/manager/tickets" className="btn-primary">
            <Ticket size={16} /> View All Tickets
          </Link>
        }
      />

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {analyticsLoading ? (
          Array(4).fill(0).map((_, i) => <StatCardSkeleton key={i} />)
        ) : (
          <>
            <StatCard title="Total Tickets" value={stats.totalTickets || 0} icon={Ticket} color="primary" />
            <StatCard title="Open" value={stats.statusCounts?.open || 0} icon={AlertCircle} color="blue" subtitle="Awaiting assignment" />
            <StatCard title="In Progress" value={stats.statusCounts?.in_progress || 0} icon={Clock} color="amber" subtitle="Active work" />
            <StatCard title="Resolved" value={stats.statusCounts?.resolved || 0} icon={CheckCircle} color="emerald" subtitle="Completed" />
          </>
        )}
      </div>

      {/* Charts row */}
      <div className="grid lg:grid-cols-2 gap-5 mb-8">
        {/* Status pie */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-800">Tickets by Status</h3>
            <TrendingUp size={16} className="text-slate-400" />
          </div>
          {analyticsLoading ? (
            <div className="h-48 flex items-center justify-center">
              <div className="w-6 h-6 border-2 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
            </div>
          ) : statusData.length ? (
            <div className="flex items-center gap-4">
              <ResponsiveContainer width="60%" height={160}>
                <PieChart>
                  <Pie data={statusData} dataKey="value" innerRadius={45} outerRadius={70} paddingAngle={3}>
                    {statusData.map((entry) => (
                      <Cell key={entry.name} fill={STATUS_COLORS[entry.name] || '#94a3b8'} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v, n) => [v, n.replace('_', ' ')]} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2 flex-1">
                {statusData.map((item) => (
                  <div key={item.name} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full" style={{ background: STATUS_COLORS[item.name] || '#94a3b8' }} />
                      <span className="text-slate-600 capitalize">{item.name.replace('_', ' ')}</span>
                    </div>
                    <span className="font-semibold text-slate-800">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-sm text-slate-400 text-center py-10">No data yet</p>
          )}
        </div>

        {/* Priority bar chart */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-800">Tickets by Priority</h3>
            <AlertCircle size={16} className="text-slate-400" />
          </div>
          {analyticsLoading ? (
            <div className="h-48 flex items-center justify-center">
              <div className="w-6 h-6 border-2 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
            </div>
          ) : priorityData.length ? (
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={priorityData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                  {priorityData.map((entry, i) => (
                    <Cell key={i} fill={PRIORITY_COLORS[entry.name.toLowerCase()] || '#6366f1'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-sm text-slate-400 text-center py-10">No data yet</p>
          )}
        </div>
      </div>

      {/* Recent tickets */}
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-base font-semibold text-slate-800">Recent Tickets</h2>
        <Link to="/manager/tickets" className="text-sm text-primary-600 hover:text-primary-700 font-medium">
          View all →
        </Link>
      </div>

      {ticketsLoading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array(6).fill(0).map((_, i) => <TicketCardSkeleton key={i} />)}
        </div>
      ) : tickets.length === 0 ? (
        <EmptyState icon={Ticket} title="No tickets yet" description="Tickets from your properties will appear here." />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {tickets.map((t) => <TicketCard key={t._id} ticket={t} />)}
        </div>
      )}
    </div>
  );
}
