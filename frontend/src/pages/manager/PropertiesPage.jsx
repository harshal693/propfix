import { useState } from 'react';
import { useProperties, useCreateProperty } from '@/hooks/useQueries';
import { PageHeader, Modal, LoadingScreen, EmptyState, InputField, Select } from '@/components/common';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Building2, MapPin, Users, Home } from 'lucide-react';
import { propertyApi } from '@/services/api';
import toast from 'react-hot-toast';
import { useQueryClient } from '@tanstack/react-query';

const propertySchema = z.object({
  name: z.string().min(2, 'Name required'),
  'address.street': z.string().min(2, 'Street required'),
  'address.city': z.string().min(2, 'City required'),
  'address.state': z.string().min(2, 'State required'),
  'address.zipCode': z.string().min(3, 'Zip required'),
  propertyType: z.enum(['apartment','house','commercial','condo','townhouse','other']),
  units: z.coerce.number().min(1),
  description: z.string().optional(),
});

export default function PropertiesPage() {
  const { data, isLoading } = useProperties();
  const createProperty = useCreateProperty();
  const [createOpen, setCreateOpen] = useState(false);
  const [tenantModal, setTenantModal] = useState(null);
  const [tenantEmail, setTenantEmail] = useState('');
  const [addingTenant, setAddingTenant] = useState(false);
  const qc = useQueryClient();

  const properties = data?.data?.properties || [];

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(propertySchema),
    defaultValues: { propertyType: 'apartment', units: 1 },
  });

  const onCreateSubmit = (data) => {
    const payload = {
      name: data.name,
      address: {
        street: data['address.street'],
        city: data['address.city'],
        state: data['address.state'],
        zipCode: data['address.zipCode'],
      },
      propertyType: data.propertyType,
      units: data.units,
      description: data.description,
    };
    createProperty.mutate(payload, {
      onSuccess: () => { setCreateOpen(false); reset(); },
    });
  };

  const handleAddTenant = async () => {
    if (!tenantEmail.trim()) return;
    setAddingTenant(true);
    try {
      await propertyApi.addTenant(tenantModal, tenantEmail);
      toast.success('Tenant added successfully');
      qc.invalidateQueries({ queryKey: ['properties'] });
      setTenantEmail('');
      setTenantModal(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add tenant');
    } finally {
      setAddingTenant(false);
    }
  };

  if (isLoading) return <LoadingScreen />;

  return (
    <div>
      <PageHeader
        title="Properties"
        description={`${properties.length} propert${properties.length !== 1 ? 'ies' : 'y'} managed`}
        action={
          <button onClick={() => setCreateOpen(true)} className="btn-primary">
            <Plus size={16} /> Add Property
          </button>
        }
      />

      {properties.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No properties yet"
          description="Add your first property to start managing maintenance tickets."
          action={<button onClick={() => setCreateOpen(true)} className="btn-primary"><Plus size={16} />Add Property</button>}
        />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {properties.map((p) => (
            <div key={p._id} className="card p-5 hover:shadow-soft transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 bg-primary-50 rounded-xl flex items-center justify-center">
                  <Building2 size={20} className="text-primary-600" />
                </div>
                <span className="badge bg-slate-100 text-slate-600 capitalize">{p.propertyType}</span>
              </div>

              <h3 className="font-semibold text-slate-800 mb-1">{p.name}</h3>
              <p className="text-xs text-slate-500 flex items-center gap-1 mb-4">
                <MapPin size={11} />
                {p.address?.street}, {p.address?.city}, {p.address?.state}
              </p>

              <div className="flex items-center gap-4 text-xs text-slate-500 mb-4">
                <span className="flex items-center gap-1"><Home size={11} /> {p.units} unit{p.units !== 1 ? 's' : ''}</span>
                <span className="flex items-center gap-1"><Users size={11} /> {p.tenants?.length || 0} tenant{p.tenants?.length !== 1 ? 's' : ''}</span>
              </div>

              <button
                onClick={() => setTenantModal(p._id)}
                className="btn-secondary w-full text-xs py-2"
              >
                <Users size={13} /> Manage Tenants
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Create Property Modal */}
      <Modal open={createOpen} onClose={() => { setCreateOpen(false); reset(); }} title="Add New Property" size="lg">
        <form onSubmit={handleSubmit(onCreateSubmit)} className="space-y-4">
          <InputField label="Property Name *" placeholder="Sunset Apartments" error={errors.name?.message} {...register('name')} />

          <div className="grid sm:grid-cols-2 gap-4">
            <InputField label="Street *" placeholder="123 Main St" error={errors['address.street']?.message} {...register('address.street')} />
            <InputField label="City *" placeholder="Austin" error={errors['address.city']?.message} {...register('address.city')} />
            <InputField label="State *" placeholder="TX" error={errors['address.state']?.message} {...register('address.state')} />
            <InputField label="ZIP *" placeholder="78701" error={errors['address.zipCode']?.message} {...register('address.zipCode')} />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <Select label="Type" {...register('propertyType')}>
              {['apartment','house','commercial','condo','townhouse','other'].map((t) => (
                <option key={t} value={t} className="capitalize">{t.charAt(0).toUpperCase() + t.slice(1)}</option>
              ))}
            </Select>
            <InputField label="Number of Units" type="number" min="1" error={errors.units?.message} {...register('units')} />
          </div>

          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => { setCreateOpen(false); reset(); }} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={createProperty.isPending} className="btn-primary">
              {createProperty.isPending ? 'Creating...' : 'Create Property'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Add Tenant Modal */}
      <Modal open={!!tenantModal} onClose={() => { setTenantModal(null); setTenantEmail(''); }} title="Add Tenant to Property">
        <div className="space-y-4">
          <p className="text-sm text-slate-600">Enter the email address of an existing tenant account to add them to this property.</p>
          <InputField
            label="Tenant Email"
            type="email"
            placeholder="tenant@example.com"
            value={tenantEmail}
            onChange={(e) => setTenantEmail(e.target.value)}
          />
          <div className="flex justify-end gap-3">
            <button onClick={() => { setTenantModal(null); setTenantEmail(''); }} className="btn-secondary">Cancel</button>
            <button onClick={handleAddTenant} disabled={addingTenant || !tenantEmail} className="btn-primary">
              {addingTenant ? 'Adding...' : 'Add Tenant'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
