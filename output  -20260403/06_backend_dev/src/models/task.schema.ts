import { z } from 'zod';

export const TaskInputSchema = z.object({
  body: z.object({
    title: z.string().min(1, '제목은 필수입니다'),
    description: z.string().optional(),
    priority: z.enum(['low', 'medium', 'high']).default('medium'),
    dueDate: z.string().datetime().optional(),
    assignedTo: z.string().optional(),
    tags: z.array(z.string()).default([]),
  }),
});

export const TaskUpdateSchema = z.object({
  body: z.object({
    title: z.string().min(1).optional(),
    description: z.string().optional(),
    status: z.enum(['todo', 'in_progress', 'done', 'cancelled']).optional(),
    priority: z.enum(['low', 'medium', 'high']).optional(),
    dueDate: z.string().datetime().optional(),
    assignedTo: z.string().optional(),
    tags: z.array(z.string()).optional(),
  }),
});

export const TaskFiltersSchema = z.object({
  query: z.object({
    status: z.enum(['todo', 'in_progress', 'done', 'cancelled']).optional(),
    priority: z.enum(['low', 'medium', 'high']).optional(),
    dueBefore: z.string().datetime().optional(),
    cursor: z.string().optional(),
    limit: z.coerce.number().int().min(1).max(100).default(20),
  }),
});

export type TaskInput = z.infer<typeof TaskInputSchema>['body'];
export type TaskUpdate = z.infer<typeof TaskUpdateSchema>['body'];
export type TaskFilters = z.infer<typeof TaskFiltersSchema>['query'];
