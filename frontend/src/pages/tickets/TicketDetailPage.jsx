import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTicket, useUpdateTicket, useDeleteTicket, useContractors } from '@/hooks/useQueries';
import { useAuthStore } from '@/store/authStore';
import { StatusBadge, PriorityBadge, CategoryBadge, Avatar, LoadingScreen, Modal } from '@/components/common';
import TicketTimeline from '@/components/tickets/TicketTimeline';
import CommentSection from '@/components/tickets/CommentSection';
import { formatDateTime, formatDate } from '@/utils/helpers';
import {
  ArrowLeft, Building2, User, Calendar, Wrench, AlertTriangle,
  Edit2, Trash2, CheckCircle, ChevronDown, Image as ImageIcon, Clock
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function TicketDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { data, isLoading } = useTicket(id);
  const updateTicket = useUpdateTicket(id);
  const deleteTicket = useDeleteTicket();
  const { data: contractorsData } = useContractors();

  const [activeTab, setActiveTab] = useState('details');
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [selectedContractor, setSelectedContractor] = useState('');
  const [newStatus, setNewStatus] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [lightboxImg, setLightboxImg] = useState(null);

  const ticket = data?.data?.ticket;
  const contractors = contractorsData?.data?.contractors || [];

  if (isLoading) return <LoadingScreen />;
  if (!ticket) return (
    <div className="text-center py-20">
      <p className="text-slate-500">Ticket not found.</p>
      <button onClick={() => navigate(-1)} className="btn-secondary mt-4">Go back</button>
    </div>
  );

  const handleAssign = () => {
    if (!selectedContractor) return;
    updateTicket.mutate(
      { assignedContractorId: selectedContractor },
      { onSuccess: () => { setAssignModalOpen(false); setSelectedContractor(''); } }
    );
  };

  const handleStatusUpdate = () => {
    if (!newStatus) return;
    updateTicket.mutate(
      { status: newStatus, statusMessage },
      { onSuccess: () => { setStatusModalOpen(false); setNewStatus(''); setStatusMessage(''); } }
    );
  };

  const handleDelete = () => {
    deleteTicket.mutate(id, {
      onSuccess: () => navigate(`/${user.role}/tickets`),
    });
  };

  const canAssign = user?.role === 'manager';
  const canChangeStatus = user?.role === 'manager' || user?.role === 'contractor';
  const canDelete = user?.role === 'manager';

  const TABS = [
    { key: 'details', label: 'Details' },
    { key: 'timeline', label: `Timeline (${ticket.timeline?.length || 0})` },
    { key: 'comments', label: 'Comments' },
    ...(ticket.completionImages?.length > 0 ? [{ key: 'completion', label: `Completion Photos (${ticket.completionImages.length})` }] : []),
  ];

  return (
    <div className="max-w-4xl mx-auto">
      {/* Back */}
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-800 transition-colors mb-5">
        <ArrowLeft size={16} /> Back to tickets
      </button>

      {/* Header card */}
      <div className="card p-6 mb-5">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <StatusBadge status={ticket.status} />
              <PriorityBadge priority={ticket.priority} />
              <CategoryBadge category={ticket.category} />
            </div>
            <h1 className="text-xl font-bold text-slate-900">{ticket.title}</h1>
            <p className="text-sm text-slate-500 mt-1 flex items-center gap-1.5">
              <Building2 size={13} />
              {ticket.propertyId?.name}
              <span className="text-slate-300">·</span>
              <Calendar size={13} />
              {formatDateTime(ticket.createdAt)}
            </p>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap gap-2 flex-shrink-0">
            {canChangeStatus && (
              <button onClick={() => setStatusModalOpen(true)} className="btn-secondary text-xs py-2">
                <Edit2 size={13} /> Update Status
              </button>
            )}
            {canAssign && (
              <button onClick={() => setAssignModalOpen(true)} className="btn-primary text-xs py-2">
                <Wrench size={13} />
                {ticket.assignedContractorId ? 'Reassign' : 'Assign Contractor'}
              </button>
            )}
            {canDelete && (
              <button onClick={() => setDeleteConfirmOpen(true)} className="btn-danger text-xs py-2">
                <Trash2 size={13} />
              </button>
            )}
          </div>
        </div>

        {/* Meta row */}
        <div className="grid sm:grid-cols-3 gap-4 pt-4 border-t border-slate-100">
          <div>
            <p className="text-xs text-slate-400 mb-1">Reported by</p>
            <div className="flex items-center gap-2">
              <Avatar name={ticket.tenantId?.name} size="sm" />
              <div>
                <p className="text-sm font-medium text-slate-700">{ticket.tenantId?.name}</p>
                <p className="text-xs text-slate-400">{ticket.tenantId?.email}</p>
              </div>
            </div>
          </div>
          <div>
            <p className="text-xs text-slate-400 mb-1">Assigned to</p>
            {ticket.assignedContractorId ? (
              <div className="flex items-center gap-2">
                <Avatar name={ticket.assignedContractorId.name} size="sm" />
                <div>
                  <p className="text-sm font-medium text-slate-700">{ticket.assignedContractorId.name}</p>
                  <p className="text-xs text-slate-400">{ticket.assignedContractorId.phone || 'No phone'}</p>
                </div>
              </div>
            ) : (
              <p className="text-sm text-slate-400 italic">Unassigned</p>
            )}
          </div>
          <div>
            <p className="text-xs text-slate-400 mb-1">Resolved</p>
            <p className="text-sm text-slate-700">
              {ticket.resolvedAt ? formatDate(ticket.resolvedAt) : <span className="text-slate-400 italic">Not yet</span>}
            </p>
          </div>
        </div>
      </div>

      {/* Tab navigation */}
      <div className="flex gap-1 bg-slate-100 p-1 rounded-xl mb-5">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex-1 py-2 px-3 text-sm font-medium rounded-lg transition-colors ${
              activeTab === tab.key
                ? 'bg-white text-slate-800 shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="card p-6">
        {activeTab === 'details' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-semibold text-slate-700 mb-2">Description</h3>
              <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">{ticket.description}</p>
            </div>

            {ticket.notes && (
              <div>
                <h3 className="text-sm font-semibold text-slate-700 mb-2">Additional Notes</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{ticket.notes}</p>
              </div>
            )}

            {/* Images */}
            {ticket.images?.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-1.5">
                  <ImageIcon size={14} /> Issue Photos ({ticket.images.length})
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {ticket.images.map((img, i) => (
                    <button
                      key={i}
                      onClick={() => setLightboxImg(img.url)}
                      className="aspect-video rounded-xl overflow-hidden bg-slate-100 hover:opacity-90 transition-opacity"
                    >
                      <img src={img.url} alt={`Issue ${i + 1}`} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'timeline' && (
          <TicketTimeline timeline={ticket.timeline || []} />
        )}

        {activeTab === 'comments' && (
          <CommentSection ticketId={id} />
        )}

        {activeTab === 'completion' && (
          <div>
            <h3 className="text-sm font-semibold text-slate-700 mb-3">Completion Photos</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {ticket.completionImages?.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setLightboxImg(img.url)}
                  className="aspect-video rounded-xl overflow-hidden bg-slate-100 hover:opacity-90"
                >
                  <img src={img.url} alt={`Completion ${i + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Assign Contractor Modal */}
      <Modal open={assignModalOpen} onClose={() => setAssignModalOpen(false)} title="Assign Contractor">
        <div className="space-y-4">
          <p className="text-sm text-slate-600">Select a contractor to assign this ticket to.</p>
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {contractors.length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-4">No contractors registered yet.</p>
            ) : contractors.map((c) => (
              <label
                key={c._id}
                className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${
                  selectedContractor === c._id
                    ? 'border-primary-300 bg-primary-50'
                    : 'border-slate-100 hover:bg-slate-50'
                }`}
              >
                <input
                  type="radio"
                  name="contractor"
                  value={c._id}
                  checked={selectedContractor === c._id}
                  onChange={(e) => setSelectedContractor(e.target.value)}
                  className="accent-primary-600"
                />
                <Avatar name={c.name} size="sm" />
                <div>
                  <p className="text-sm font-medium text-slate-800">{c.name}</p>
                  <p className="text-xs text-slate-400">{c.email}</p>
                </div>
              </label>
            ))}
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setAssignModalOpen(false)} className="btn-secondary">Cancel</button>
            <button onClick={handleAssign} disabled={!selectedContractor || updateTicket.isPending} className="btn-primary">
              {updateTicket.isPending ? 'Assigning...' : 'Assign'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Update Status Modal */}
      <Modal open={statusModalOpen} onClose={() => setStatusModalOpen(false)} title="Update Ticket Status">
        <div className="space-y-4">
          <div>
            <label className="label">New Status</label>
            <select value={newStatus} onChange={(e) => setNewStatus(e.target.value)} className="input">
              <option value="">Select status...</option>
              {user?.role === 'manager' && <option value="open">Open</option>}
              <option value="in_progress">In Progress</option>
              <option value="resolved">Resolved</option>
              {user?.role === 'manager' && <option value="closed">Closed</option>}
              {user?.role === 'manager' && <option value="on_hold">On Hold</option>}
            </select>
          </div>
          <div>
            <label className="label">Note (optional)</label>
            <textarea
              value={statusMessage}
              onChange={(e) => setStatusMessage(e.target.value)}
              placeholder="Add a note about this status change..."
              rows={3}
              className="input resize-none"
            />
          </div>
          <div className="flex justify-end gap-3">
            <button onClick={() => setStatusModalOpen(false)} className="btn-secondary">Cancel</button>
            <button onClick={handleStatusUpdate} disabled={!newStatus || updateTicket.isPending} className="btn-primary">
              {updateTicket.isPending ? 'Updating...' : 'Update Status'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Delete confirm */}
      <Modal open={deleteConfirmOpen} onClose={() => setDeleteConfirmOpen(false)} title="Delete Ticket" size="sm">
        <div className="space-y-4">
          <div className="flex items-center gap-3 p-3 bg-red-50 rounded-xl">
            <AlertTriangle size={18} className="text-red-500 flex-shrink-0" />
            <p className="text-sm text-red-700">This action cannot be undone. All comments and images will be permanently deleted.</p>
          </div>
          <div className="flex justify-end gap-3">
            <button onClick={() => setDeleteConfirmOpen(false)} className="btn-secondary">Cancel</button>
            <button onClick={handleDelete} disabled={deleteTicket.isPending} className="btn-danger">
              {deleteTicket.isPending ? 'Deleting...' : 'Delete Ticket'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Image lightbox */}
      {lightboxImg && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          onClick={() => setLightboxImg(null)}
        >
          <img src={lightboxImg} alt="" className="max-w-full max-h-full rounded-2xl shadow-2xl object-contain" />
        </div>
      )}
    </div>
  );
}
