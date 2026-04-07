import { z } from 'zod';

export const InventoryInputSchema = z.object({
  body: z.object({
    productName: z.string().min(1, '제품명은 필수입니다'),
    sku: z.string().optional(),
    quantity: z.number().int().min(0, '수량은 0 이상이어야 합니다'),
    unit: z.string().default('개'),
    unitCost: z.number().min(0).optional(),
    averageDailyUsage: z.number().min(0).default(0),
    leadTimeDays: z.number().int().min(0).default(0),
    safetyStockDays: z.number().int().min(0).default(7),
    category: z.string().optional(),
    location: z.string().optional(),
  }),
});

export const InventoryUpdateSchema = z.object({
  body: z.object({
    productName: z.string().min(1).optional(),
    sku: z.string().optional(),
    quantity: z.number().int().min(0).optional(),
    unit: z.string().optional(),
    unitCost: z.number().min(0).optional(),
    averageDailyUsage: z.number().min(0).optional(),
    leadTimeDays: z.number().int().min(0).optional(),
    safetyStockDays: z.number().int().min(0).optional(),
    category: z.string().optional(),
    location: z.string().optional(),
  }),
});

export const InventoryQuantitySchema = z.object({
  body: z.object({
    quantity: z.number().int('정수여야 합니다'),
    reason: z.string().optional(),
  }),
});

export type InventoryInput = z.infer<typeof InventoryInputSchema>['body'];
export type InventoryUpdate = z.infer<typeof InventoryUpdateSchema>['body'];
export type InventoryQuantityInput = z.infer<typeof InventoryQuantitySchema>['body'];
