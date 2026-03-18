import { formatDateTime } from '@/utils/helpers';
import { CheckCircle, Circle, Clock, UserCheck, AlertCircle, PauseCircle, XCircle } from 'lucide-react';

const TIMELINE_ICONS = {
  open: Circle,
  in_progress: Clock,
  resolved: CheckCircle,
  closed: XCircle,
  on_hold: PauseCircle,
  assigned: UserCheck,
  default: AlertCircle,
};

const TIMELINE_COLORS = {
  open: 'text-blue-500 bg-blue-50 border-blue-100',
  in_progress: 'text-amber-500 bg-amber-50 border-amber-100',
  resolved: 'text-emerald-500 bg-emerald-50 border-emerald-100',
  closed: 'text-slate-400 bg-slate-50 border-slate-100',
  on_hold: 'text-purple-500 bg-purple-50 border-purple-100',
  default: 'text-slate-500 bg-slate-50 border-slate-100',
};

export default function TicketTimeline({ timeline = [] }) {
  if (!timeline.length) {
    return <p className="text-sm text-slate-400 py-4 text-center">No timeline events yet.</p>;
  }

  return (
    <div className="space-y-0">
      {[...timeline].reverse().map((event, i) => {
        const Icon = TIMELINE_ICONS[event.status] || TIMELINE_ICONS.default;
        const colors = TIMELINE_COLORS[event.status] || TIMELINE_COLORS.default;
        const isLast = i === timeline.length - 1;

        return (
          <div key={i} className="flex gap-4">
            {/* Icon + line */}
            <div className="flex flex-col items-center flex-shrink-0">
              <div className={`w-8 h-8 rounded-full border flex items-center justify-center z-10 ${colors}`}>
                <Icon size={14} />
              </div>
              {!isLast && <div className="w-px flex-1 bg-slate-100 my-1" />}
            </div>

            {/* Content */}
            <div className={`pb-5 ${isLast ? '' : ''}`}>
              <p className="text-sm font-medium text-slate-800">{event.message}</p>
              <div className="flex items-center gap-2 mt-0.5">
                {event.changedBy?.name && (
                  <span className="text-xs text-slate-500">{event.changedBy.name}</span>
                )}
                {event.changedBy?.name && <span className="text-slate-300">·</span>}
                <span className="text-xs text-slate-400">{formatDateTime(event.changedAt)}</span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
