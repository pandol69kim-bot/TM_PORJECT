'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Customer } from '@/lib/api/crm';

const schema = z.object({
  name: z.string().min(1, '이름을 입력해주세요'),
  email: z.string().email('올바른 이메일 형식이 아닙니다'),
  phone: z.string().optional(),
  company: z.string().optional(),
  segment: z.enum(['vip', 'regular', 'new', 'at_risk']),
});

type FormData = z.infer<typeof schema>;

interface AddCustomerModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: FormData) => Promise<void>;
  editCustomer?: Customer | null;
}

export function AddCustomerModal({ open, onClose, onSubmit, editCustomer }: AddCustomerModalProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { segment: 'new' },
  });

  useEffect(() => {
    if (editCustomer) {
      reset({
        name: editCustomer.name,
        email: editCustomer.email,
        phone: editCustomer.phone ?? '',
        company: editCustomer.company ?? '',
        segment: editCustomer.segment,
      });
    } else {
      reset({ segment: 'new' });
    }
  }, [editCustomer, reset]);

  const handleClose = () => { reset(); onClose(); };

  const onFormSubmit = async (data: FormData) => {
    await onSubmit(data);
    reset();
    onClose();
  };

  const isEdit = !!editCustomer;

  return (
    <Modal open={open} onClose={handleClose} title={isEdit ? '고객 정보 수정' : '새 고객 추가'} size="md">
      <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <Input label="이름" id="name" {...register('name')} error={errors.name?.message} placeholder="홍길동" />
          <Input label="이메일" id="email" type="email" {...register('email')} error={errors.email?.message} placeholder="email@example.com" />
          <Input label="전화번호" id="phone" {...register('phone')} placeholder="010-0000-0000 (선택)" />
          <Input label="회사" id="company" {...register('company')} placeholder="회사명 (선택)" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">세그먼트</label>
          <select
            {...register('segment')}
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="new">신규</option>
            <option value="regular">일반</option>
            <option value="vip">VIP</option>
            <option value="at_risk">이탈 위험</option>
          </select>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" size="sm" onClick={handleClose}>취소</Button>
          <Button type="submit" size="sm" isLoading={isSubmitting}>{isEdit ? '수정' : '추가'}</Button>
        </div>
      </form>
    </Modal>
  );
}
