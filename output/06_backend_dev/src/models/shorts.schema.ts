import { z } from 'zod';

const SceneSchema = z.object({
  order: z.number().int().min(1),
  duration: z.number().positive(),
  narration: z.string(),
  visualNote: z.string(),
});

export const ShortsGenerateSchema = z.object({
  body: z.object({
    topic: z.string().min(1, '주제를 입력하세요'),
    targetAudience: z.string().min(1, '타겟 고객을 입력하세요'),
    duration: z.union([z.literal(15), z.literal(30), z.literal(60)]),
    style: z.enum(['informative', 'entertaining', 'promotional']),
  }),
});

export const ShortsSaveSchema = z.object({
  body: z.object({
    topic: z.string().min(1),
    targetAudience: z.string().min(1),
    duration: z.union([z.literal(15), z.literal(30), z.literal(60)]),
    style: z.enum(['informative', 'entertaining', 'promotional']),
    title: z.string(),
    script: z.string(),
    scenes: z.array(SceneSchema).default([]),
    hashtags: z.array(z.string()).default([]),
    thumbnailText: z.string().default(''),
    callToAction: z.string().default(''),
  }),
});

export const ShortsUpdateSchema = z.object({
  body: z.object({
    title: z.string().optional(),
    script: z.string().optional(),
    scenes: z.array(SceneSchema).optional(),
    hashtags: z.array(z.string()).optional(),
    thumbnailText: z.string().optional(),
    callToAction: z.string().optional(),
  }),
});

export type ShortsGenerateInput = z.infer<typeof ShortsGenerateSchema>['body'];
export type ShortsSaveInput = z.infer<typeof ShortsSaveSchema>['body'];
export type ShortsUpdateInput = z.infer<typeof ShortsUpdateSchema>['body'];
