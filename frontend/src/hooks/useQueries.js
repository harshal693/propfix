import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ticketApi, propertyApi, userApi, commentApi } from '@/services/api';
import toast from 'react-hot-toast';

// ─── Ticket Hooks ─────────────────────────────────────────────────────────────
export const useTickets = (params) =>
  useQuery({
    queryKey: ['tickets', params],
    queryFn: () => ticketApi.getAll(params).then((r) => r.data),
    keepPreviousData: true,
  });

export const useTicket = (id) =>
  useQuery({
    queryKey: ['ticket', id],
    queryFn: () => ticketApi.getOne(id).then((r) => r.data),
    enabled: !!id,
  });

export const useCreateTicket = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data) => ticketApi.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['tickets'] });
      toast.success('Ticket created successfully!');
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to create ticket'),
  });
};

export const useUpdateTicket = (id) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data) => ticketApi.update(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['ticket', id] });
      qc.invalidateQueries({ queryKey: ['tickets'] });
      toast.success('Ticket updated successfully!');
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to update ticket'),
  });
};

export const useDeleteTicket = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id) => ticketApi.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['tickets'] });
      toast.success('Ticket deleted');
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to delete ticket'),
  });
};

export const useAnalytics = () =>
  useQuery({
    queryKey: ['analytics'],
    queryFn: () => ticketApi.getAnalytics().then((r) => r.data),
    refetchInterval: 30000,
  });

// ─── Property Hooks ───────────────────────────────────────────────────────────
export const useProperties = () =>
  useQuery({
    queryKey: ['properties'],
    queryFn: () => propertyApi.getAll().then((r) => r.data),
  });

export const useCreateProperty = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data) => propertyApi.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['properties'] });
      toast.success('Property created!');
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to create property'),
  });
};

// ─── User Hooks ───────────────────────────────────────────────────────────────
export const useContractors = () =>
  useQuery({
    queryKey: ['contractors'],
    queryFn: () => userApi.getContractors().then((r) => r.data),
  });

export const useUsers = (params) =>
  useQuery({
    queryKey: ['users', params],
    queryFn: () => userApi.getAll(params).then((r) => r.data),
  });

// ─── Comment Hooks ────────────────────────────────────────────────────────────
export const useComments = (ticketId) =>
  useQuery({
    queryKey: ['comments', ticketId],
    queryFn: () => commentApi.getAll(ticketId).then((r) => r.data),
    enabled: !!ticketId,
    refetchInterval: 15000,
  });

export const useAddComment = (ticketId) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data) => commentApi.add(ticketId, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['comments', ticketId] }),
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to add comment'),
  });
};

export const useDeleteComment = (ticketId) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id) => commentApi.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['comments', ticketId] }),
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to delete comment'),
  });
};
