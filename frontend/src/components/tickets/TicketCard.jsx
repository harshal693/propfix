import { Link } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { StatusBadge, PriorityBadge, CategoryBadge, Avatar } from '@/components/common';
import { timeAgo, truncate } from '@/utils/helpers';
import { MessageSquare, Calendar, Building2, Image } from 'lucide-react';

export default function TicketCard({ ticket }) {
  const { user } = useAuthStore();

  const detailPath = `/${user.role}/tickets/${ticket._id}`;

  return (
    <Link to={detailPath} className="block group">
      <div className="card p-5 hover:shadow-soft transition-all duration-200 hover:-translate-y-0.5">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-semibold text-slate-800 group-hover:text-primary-600 transition-colors truncate">
              {ticket.title}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1">
              <Building2 size={11} />
              {ticket.propertyId?.name || 'Unknown Property'}
            </p>
          </div>
          <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
            <StatusBadge status={ticket.status} />
            <PriorityBadge priority={ticket.priority} />
          </div>
        </div>

        {/* Description */}
        <p className="text-sm text-slate-500 mb-3 leading-relaxed">
          {truncate(ticket.description, 100)}
        </p>

        {/* Images preview */}
        {ticket.images?.length > 0 && (
          <div className="flex items-center gap-1.5 mb-3">
            <div className="flex -space-x-1">
              {ticket.images.slice(0, 3).map((img, i) => (
                <div key={i} className="w-8 h-8 rounded-md overflow-hidden border-2 border-white">
                  <img src={img.url} alt="" className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
            <span className="text-xs text-slate-400 flex items-center gap-1">
              <Image size={11} />
              {ticket.images.length} photo{ticket.images.length !== 1 ? 's' : ''}
            </span>
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between pt-3 border-t border-slate-50">
          <div className="flex items-center gap-2">
            <CategoryBadge category={ticket.category} />
          </div>

          <div className="flex items-center gap-3 text-xs text-slate-400">
            {ticket.assignedContractorId && (
              <div className="flex items-center gap-1.5">
                <Avatar name={ticket.assignedContractorId.name} size="sm" />
                <span className="hidden sm:block">{ticket.assignedContractorId.name?.split(' ')[0]}</span>
              </div>
            )}
            <span className="flex items-center gap-1">
              <Calendar size={11} />
              {timeAgo(ticket.createdAt)}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
