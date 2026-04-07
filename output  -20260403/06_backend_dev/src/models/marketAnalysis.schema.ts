import { z } from 'zod';

export const MarketAnalysisInputSchema = z.object({
  body: z.object({
    title: z.string().min(1, '제목은 필수입니다'),
    industry: z.string().min(1, '산업명은 필수입니다'),
    targetMarket: z.string().min(1, '타겟 시장은 필수입니다'),
    region: z.string().optional(),
    additionalContext: z.string().optional(),
  }),
});

export const MarketAnalysisResponseSchema = z.object({
  summary: z.string(),
  marketSize: z.string(),
  growthRate: z.string(),
  trends: z.array(z.string()),
  opportunities: z.array(z.string()),
  threats: z.array(z.string()),
  rawContent: z.string(),
});

export type MarketAnalysisInput = z.infer<typeof MarketAnalysisInputSchema>['body'];
export type MarketAnalysisResponse = z.infer<typeof MarketAnalysisResponseSchema>;
