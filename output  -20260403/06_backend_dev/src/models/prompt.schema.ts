import { z } from 'zod';

export const PromptInputSchema = z.object({
  body: z.object({
    agentId: z.string().min(1, '에이전트 ID는 필수입니다'),
    name: z.string().min(1, '프롬프트 이름은 필수입니다'),
    content: z.string().min(1, '프롬프트 내용은 필수입니다'),
  }),
});

export const PromptUpdateSchema = z.object({
  body: z.object({
    name: z.string().min(1).optional(),
    content: z.string().min(1).optional(),
  }),
});

export const PromptFiltersSchema = z.object({
  query: z.object({
    agentId: z.string().optional(),
  }),
});

export type PromptInput = z.infer<typeof PromptInputSchema>['body'];
export type PromptUpdate = z.infer<typeof PromptUpdateSchema>['body'];
export type PromptFilters = z.infer<typeof PromptFiltersSchema>['query'];
