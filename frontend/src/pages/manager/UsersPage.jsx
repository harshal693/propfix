import { useState } from 'react';
import { useUsers } from '@/hooks/useQueries';
import { PageHeader, Avatar, LoadingScreen, EmptyState } from '@/components/common';
import { Search, Users, Shield, Wrench, Home } from 'lucide-react';
import { formatDate } from '@/utils/helpers';

const ROLE_CONFIG = {
  tenant: { label: 'Tenant', icon: Home, color: 'bg-blue-100 text-blue-700' },
  manager: { label: 'Manager', icon: Shield, color: 'bg-primary-100 text-primary-700' },
  contractor: { label: 'Contractor', icon: Wrench, color: 'bg-emerald-100 text-emerald-700' },
};

export default function UsersPage() {
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');

  const { data, isLoading } = useUsers({ search: search || undefined, role: role || undefined });
  const users = data?.data?.users || [];
  const pagination = data?.data?.pagination;

  if (isLoading) return <LoadingScreen />;

  return (
    <div>
      <PageHeader title="Users" description={`${pagination?.total || 0} users registered`} />

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1 max-w-xs">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email..."
            className="input pl-9 text-sm"
          />
        </div>
        <select
          value={role}
          onChange={(e) => setRole(e.target.value)}
          className="input w-40 text-sm"
        >
          <option value="">All Roles</option>
          <option value="tenant">Tenants</option>
          <option value="manager">Managers</option>
          <option value="contractor">Contractors</option>
        </select>
      </div>

      {users.length === 0 ? (
        <EmptyState icon={Users} title="No users found" description="Try adjusting your search filters." />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50">
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">User</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Role</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider hidden sm:table-cell">Phone</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider hidden md:table-cell">Joined</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {users.map((user) => {
                  const rc = ROLE_CONFIG[user.role] || ROLE_CONFIG.tenant;
                  return (
                    <tr key={user._id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <Avatar name={user.name} src={user.avatar} size="sm" />
                          <div>
                            <p className="font-medium text-slate-800">{user.name}</p>
                            <p className="text-xs text-slate-400">{user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className={`badge ${rc.color}`}>
                          <rc.icon size={11} />
                          {rc.label}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-slate-500 hidden sm:table-cell">{user.phone || '—'}</td>
                      <td className="px-5 py-3.5 text-slate-500 hidden md:table-cell">{formatDate(user.createdAt)}</td>
                      <td className="px-5 py-3.5">
                        <span className={`badge ${user.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${user.isActive ? 'bg-emerald-500' : 'bg-red-500'}`} />
                          {user.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
