import { z } from 'zod';

export const PipelineStepSchema = z.object({
  order: z.number().int().min(0),
  agentId: z.string().min(1),
  agentName: z.string().min(1),
  promptId: z.string().optional(),
});

export const OrchestrationInputSchema = z.object({
  body: z.object({
    name: z.string().min(1, '파이프라인 이름은 필수입니다'),
    description: z.string().default(''),
    steps: z.array(PipelineStepSchema).min(1, '최소 1개의 에이전트 단계가 필요합니다'),
  }),
});

export const OrchestrationUpdateSchema = z.object({
  body: z.object({
    name: z.string().min(1).optional(),
    description: z.string().optional(),
    steps: z.array(PipelineStepSchema).min(1).optional(),
  }),
});

export const RunInputSchema = z.object({
  body: z.object({
    input: z.string().min(1, '실행 입력값은 필수입니다'),
  }),
});

export type PipelineStep = z.infer<typeof PipelineStepSchema>;
export type OrchestrationInput = z.infer<typeof OrchestrationInputSchema>['body'];
export type OrchestrationUpdate = z.infer<typeof OrchestrationUpdateSchema>['body'];
export type RunInput = z.infer<typeof RunInputSchema>['body'];
