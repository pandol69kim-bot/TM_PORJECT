'use client';

import { useState } from 'react';
import { useCustomers } from '@/hooks/useCustomers';
import { CustomerTable } from '@/components/crm/CustomerTable';
import { CustomerFilters } from '@/components/crm/CustomerFilters';
import { AddCustomerModal } from '@/components/crm/AddCustomerModal';
import { Button } from '@/components/ui/Button';

export default function CRMPage() {
  const [segment, setSegment] = useState('');
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editCustomer, setEditCustomer] = useState<import('@/lib/api/crm').Customer | null>(null);

  const { customers, loading, error, createCustomer, updateCustomer, deleteCustomer } = useCustomers(
    { segment: segment || undefined, search: search || undefined }
  );

  const handleOpenAdd = () => { setEditCustomer(null); setIsModalOpen(true); };
  const handleOpenEdit = (customer: import('@/lib/api/crm').Customer) => { setEditCustomer(customer); setIsModalOpen(true); };
  const handleClose = () => { setIsModalOpen(false); setEditCustomer(null); };

  const handleSubmit = async (data: Parameters<typeof createCustomer>[0]) => {
    if (editCustomer) {
      await updateCustomer(editCustomer.id, data);
    } else {
      await createCustomer(data);
    }
  };

  if (error) return <p className="text-sm text-red-600">{error}</p>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">고객 관리</h1>
        <Button size="sm" onClick={handleOpenAdd}>+ 새 고객 추가</Button>
      </div>

      <CustomerFilters
        segment={segment}
        search={search}
        onSegmentChange={setSegment}
        onSearchChange={setSearch}
      />

      <CustomerTable
        customers={customers}
        loading={loading}
        onDelete={deleteCustomer}
        onEdit={handleOpenEdit}
        onAddClick={handleOpenAdd}
      />

      <AddCustomerModal
        open={isModalOpen}
        onClose={handleClose}
        onSubmit={handleSubmit}
        editCustomer={editCustomer}
      />
    </div>
  );
}
