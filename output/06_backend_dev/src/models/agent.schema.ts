import { z } from 'zod';

export const AgentInputSchema = z.object({
  body: z.object({
    name: z.string().min(1, '에이전트 이름은 필수입니다'),
    description: z.string().min(1, '에이전트 설명은 필수입니다'),
  }),
});

export const AgentUpdateSchema = z.object({
  body: z.object({
    name: z.string().min(1).optional(),
    description: z.string().min(1).optional(),
  }),
});

export type AgentInput = z.infer<typeof AgentInputSchema>['body'];
export type AgentUpdate = z.infer<typeof AgentUpdateSchema>['body'];
