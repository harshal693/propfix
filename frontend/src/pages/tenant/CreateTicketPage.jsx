import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useCreateTicket, useProperties } from '@/hooks/useQueries';
import { PageHeader, InputField, TextareaField } from '@/components/common';
import ImageDropzone from '@/components/common/ImageDropzone';
import { ArrowLeft, Send } from 'lucide-react';

const schema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters').max(200),
  description: z.string().min(10, 'Description must be at least 10 characters').max(2000),
  propertyId: z.string().min(1, 'Please select a property'),
  priority: z.enum(['low', 'medium', 'high', 'urgent'], 'Please select a priority'),
  category: z.enum(['plumbing', 'electrical', 'hvac', 'structural', 'appliance', 'pest', 'cleaning', 'security', 'other'], 'Please select a category'),
  notes: z.string().optional(),
});

export default function CreateTicketPage() {
  const navigate = useNavigate();
  const [images, setImages] = useState([]);
  const createTicket = useCreateTicket();
  const { data: propData } = useProperties();
  const properties = propData?.data?.properties || [];

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      priority: 'medium',
      category: 'other',
      propertyId: '',
      notes: '',
    },
    mode: 'onChange',
  });

  const onSubmit = async (data) => {
    console.log('Form data:', data); // Debug
    const formData = new FormData();
    Object.entries(data).forEach(([k, v]) => {
      if (v !== '' && v !== undefined && v !== null) formData.append(k, v);
    });
    images.forEach((img) => formData.append('images', img));
    console.log('FormData keys:', Array.from(formData.keys())); // Debug
    createTicket.mutate(formData, {
      onSuccess: () => navigate('/tenant/tickets'),
    });
  };

  return (
    <div className="max-w-2xl mx-auto">
      <PageHeader
        title="New Maintenance Ticket"
        description="Describe the issue and we'll get it sorted."
        action={
          <button onClick={() => navigate(-1)} className="btn-secondary">
            <ArrowLeft size={16} /> Back
          </button>
        }
      />

      <form onSubmit={handleSubmit(onSubmit)} className="card p-6 space-y-5">

        <InputField
          label="Title *"
          placeholder="e.g. Leaking faucet in bathroom"
          error={errors.title?.message}
          {...register('title')}
        />

        <TextareaField
          label="Description *"
          placeholder="Describe the issue in detail — when it started, how severe it is, etc."
          rows={4}
          error={errors.description?.message}
          {...register('description')}
        />

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="label">Property *</label>
            <select className="input" {...register('propertyId')}>
              <option value="">Select a property</option>
              {properties.map((p) => (
                <option key={p._id} value={p._id}>{p.name}</option>
              ))}
            </select>
            {errors.propertyId && (
              <p className="mt-1 text-xs text-red-500">{errors.propertyId.message}</p>
            )}
          </div>

          <div>
            <label className="label">Category *</label>
            <select className="input" {...register('category')}>
              <option value="plumbing">Plumbing</option>
              <option value="electrical">Electrical</option>
              <option value="hvac">HVAC</option>
              <option value="structural">Structural</option>
              <option value="appliance">Appliance</option>
              <option value="pest">Pest</option>
              <option value="cleaning">Cleaning</option>
              <option value="security">Security</option>
              <option value="other">Other</option>
            </select>
            {errors.category && (
              <p className="mt-1 text-xs text-red-500">{errors.category.message}</p>
            )}
          </div>
        </div>

        <div>
          <label className="label">Priority *</label>
          <select className="input" {...register('priority')}>
            <option value="low">Low — Not urgent</option>
            <option value="medium">Medium — Needs attention soon</option>
            <option value="high">High — Needs prompt attention</option>
            <option value="urgent">Urgent — Safety / emergency</option>
          </select>
          {errors.priority && (
            <p className="mt-1 text-xs text-red-500">{errors.priority.message}</p>
          )}
        </div>

        <ImageDropzone
          files={images}
          onChange={setImages}
          maxFiles={5}
          label="Photos (optional)"
        />

        <TextareaField
          label="Additional notes (optional)"
          placeholder="Any other details for the maintenance team..."
          rows={2}
          error={errors.notes?.message}
          {...register('notes')}
        />

        <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
          <button type="button" onClick={() => navigate(-1)} className="btn-secondary">
            Cancel
          </button>
          <button type="submit" disabled={createTicket.isPending} className="btn-primary">
            <Send size={15} />
            {createTicket.isPending ? 'Submitting...' : 'Submit Ticket'}
          </button>
        </div>

      </form>
    </div>
  );
}