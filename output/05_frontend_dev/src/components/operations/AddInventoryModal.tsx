'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

const schema = z.object({
  productName: z.string().min(1, '제품명을 입력하세요.'),
  sku: z.string().optional(),
  quantity: z.coerce.number().int().min(0, '0 이상의 정수'),
  unit: z.string().default('개'),
  unitCost: z.coerce.number().min(0).optional(),
  averageDailyUsage: z.coerce.number().min(0).default(0),
  leadTimeDays: z.coerce.number().int().min(0).default(0),
  safetyStockDays: z.coerce.number().int().min(0).default(7),
  category: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

interface AddInventoryModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: FormData) => Promise<void>;
}

export function AddInventoryModal({ open, onClose, onSubmit }: AddInventoryModalProps) {
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { unit: '개', averageDailyUsage: 0, leadTimeDays: 0, safetyStockDays: 7 },
  });

  const handleClose = () => { reset(); onClose(); };

  const onFormSubmit = async (data: FormData) => {
    await onSubmit(data);
    reset();
    onClose();
  };

  return (
    <Modal open={open} onClose={handleClose} title="재고 항목 추가" size="lg">
      <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <Input label="제품명" id="productName" {...register('productName')} error={errors.productName?.message} placeholder="제품명" />
          <Input label="SKU" id="sku" {...register('sku')} placeholder="선택" />
          <Input label="수량" id="quantity" type="number" {...register('quantity')} error={errors.quantity?.message} />
          <Input label="단위" id="unit" {...register('unit')} placeholder="개, kg, L..." />
          <Input label="단가 (원)" id="unitCost" type="number" {...register('unitCost')} placeholder="선택" />
          <Input label="카테고리" id="category" {...register('category')} placeholder="선택" />
          <Input label="일 평균 사용량" id="averageDailyUsage" type="number" {...register('averageDailyUsage')} />
          <Input label="리드타임 (일)" id="leadTimeDays" type="number" {...register('leadTimeDays')} />
          <Input label="안전재고 기준 (일)" id="safetyStockDays" type="number" {...register('safetyStockDays')} />
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" size="sm" onClick={handleClose}>취소</Button>
          <Button type="submit" size="sm" isLoading={isSubmitting}>추가</Button>
        </div>
      </form>
    </Modal>
  );
}
