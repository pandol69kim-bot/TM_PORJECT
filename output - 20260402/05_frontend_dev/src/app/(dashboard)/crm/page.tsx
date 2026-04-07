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

  const { customers, loading, error, createCustomer, deleteCustomer } = useCustomers(
    { segment: segment || undefined, search: search || undefined }
  );

  if (error) return <p className="text-sm text-red-600">{error}</p>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">고객 관리</h1>
        <Button size="sm" onClick={() => setIsModalOpen(true)}>+ 새 고객 추가</Button>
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
        onAddClick={() => setIsModalOpen(true)}
      />

      <AddCustomerModal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={async (data) => { await createCustomer(data); }}
      />
    </div>
  );
}
