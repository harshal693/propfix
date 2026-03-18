import { clsx } from 'clsx';
import { format, formatDistanceToNow, parseISO } from 'date-fns';

export const cn = (...inputs) => clsx(inputs);

export const formatDate = (date) => {
  if (!date) return 'N/A';
  return format(parseISO(date), 'MMM d, yyyy');
};

export const formatDateTime = (date) => {
  if (!date) return 'N/A';
  return format(parseISO(date), 'MMM d, yyyy · h:mm a');
};

export const timeAgo = (date) => {
  if (!date) return '';
  return formatDistanceToNow(parseISO(date), { addSuffix: true });
};

export const PRIORITY_CONFIG = {
  low: { label: 'Low', color: 'bg-slate-100 text-slate-600', dot: 'bg-slate-400' },
  medium: { label: 'Medium', color: 'bg-amber-50 text-amber-700', dot: 'bg-amber-400' },
  high: { label: 'High', color: 'bg-orange-50 text-orange-700', dot: 'bg-orange-400' },
  urgent: { label: 'Urgent', color: 'bg-red-50 text-red-700', dot: 'bg-red-500' },
};

export const STATUS_CONFIG = {
  open: { label: 'Open', color: 'bg-blue-50 text-blue-700', dot: 'bg-blue-500' },
  in_progress: { label: 'In Progress', color: 'bg-amber-50 text-amber-700', dot: 'bg-amber-500' },
  resolved: { label: 'Resolved', color: 'bg-emerald-50 text-emerald-700', dot: 'bg-emerald-500' },
  closed: { label: 'Closed', color: 'bg-slate-100 text-slate-600', dot: 'bg-slate-400' },
  on_hold: { label: 'On Hold', color: 'bg-purple-50 text-purple-700', dot: 'bg-purple-500' },
};

export const CATEGORY_ICONS = {
  plumbing: '🔧',
  electrical: '⚡',
  hvac: '🌡️',
  structural: '🏗️',
  appliance: '🔌',
  pest: '🐛',
  cleaning: '🧹',
  security: '🔐',
  other: '📋',
};

export const getInitials = (name = '') =>
  name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);

export const truncate = (str, n = 60) =>
  str?.length > n ? str.slice(0, n - 3) + '...' : str;
