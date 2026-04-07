import { z } from 'zod';

export const CampaignInputSchema = z.object({
  body: z.object({
    title: z.string().min(1, '제목은 필수입니다'),
    channel: z.enum(['email', 'sms', 'sns', 'search_ad', 'display']),
    budget: z.number().positive('예산은 양수여야 합니다').optional(),
    targetAudience: z.string().optional(),
    startDate: z.string().datetime().optional(),
    endDate: z.string().datetime().optional(),
    content: z.string().optional(),
    tags: z.array(z.string()).default([]),
  }),
});

export const CampaignUpdateSchema = z.object({
  body: z.object({
    title: z.string().min(1).optional(),
    channel: z.enum(['email', 'sms', 'sns', 'search_ad', 'display']).optional(),
    budget: z.number().positive().optional(),
    targetAudience: z.string().optional(),
    startDate: z.string().datetime().optional(),
    endDate: z.string().datetime().optional(),
    content: z.string().optional(),
    status: z.enum(['draft', 'active', 'paused', 'completed', 'cancelled']).optional(),
    tags: z.array(z.string()).optional(),
    metrics: z
      .object({
        impressions: z.number().optional(),
        clicks: z.number().optional(),
        conversions: z.number().optional(),
        spend: z.number().optional(),
        revenue: z.number().optional(),
      })
      .optional(),
  }),
});

export const CampaignFiltersSchema = z.object({
  query: z.object({
    status: z.enum(['draft', 'active', 'paused', 'completed', 'cancelled']).optional(),
    channel: z.enum(['email', 'sms', 'sns', 'search_ad', 'display']).optional(),
    cursor: z.string().optional(),
    limit: z.coerce.number().int().min(1).max(100).default(20),
  }),
});

export const AICopyInputSchema = z.object({
  body: z.object({
    product: z.string().min(1, '제품명은 필수입니다'),
    targetAudience: z.string().min(1, '타겟 오디언스를 입력하세요'),
    channels: z.array(z.string()).min(1, '채널을 하나 이상 선택하세요'),
  }),
});

export type CampaignInput = z.infer<typeof CampaignInputSchema>['body'];
export type CampaignUpdate = z.infer<typeof CampaignUpdateSchema>['body'];
export type CampaignFilters = z.infer<typeof CampaignFiltersSchema>['query'];
export type AICopyInput = z.infer<typeof AICopyInputSchema>['body'];
