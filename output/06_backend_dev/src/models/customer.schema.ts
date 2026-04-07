import { z } from 'zod';

export const CustomerInputSchema = z.object({
  body: z.object({
    name: z.string().min(1, '이름은 필수입니다'),
    email: z.string().email('올바른 이메일 형식이 아닙니다'),
    phone: z.string().optional(),
    company: z.string().optional(),
    segment: z.enum(['vip', 'regular', 'new', 'at_risk']).default('new'),
    customFields: z.record(z.string(), z.unknown()).optional(),
  }),
});

export const CustomerUpdateSchema = z.object({
  body: z.object({
    name: z.string().min(1).optional(),
    email: z.string().email().optional(),
    phone: z.string().optional(),
    company: z.string().optional(),
    segment: z.enum(['vip', 'regular', 'new', 'at_risk']).optional(),
    customFields: z.record(z.string(), z.unknown()).optional(),
  }),
});

export const CustomerFiltersSchema = z.object({
  query: z.object({
    segment: z.enum(['vip', 'regular', 'new', 'at_risk']).optional(),
    search: z.string().optional(),
    startDate: z.string().datetime().optional(),
    endDate: z.string().datetime().optional(),
    cursor: z.string().optional(),
    limit: z.coerce.number().int().min(1).max(100).default(20),
  }),
});

export const PaginationInputSchema = z.object({
  cursor: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const PaginatedResponseSchema = <T extends z.ZodTypeAny>(itemSchema: T) =>
  z.object({
    data: z.array(itemSchema),
    hasMore: z.boolean(),
    nextCursor: z.string().optional(),
  });

export type CustomerInput = z.infer<typeof CustomerInputSchema>['body'];
export type CustomerUpdate = z.infer<typeof CustomerUpdateSchema>['body'];
export type CustomerFilters = z.infer<typeof CustomerFiltersSchema>['query'];
export type PaginationInput = z.infer<typeof PaginationInputSchema>;
