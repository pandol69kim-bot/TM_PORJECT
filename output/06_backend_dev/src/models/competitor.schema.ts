import { z } from 'zod';

export const CompetitorAnalysisInputSchema = z.object({
  body: z.object({
    myBusiness: z.string().min(1, '내 비즈니스 설명은 필수입니다'),
    competitors: z.array(z.string()).min(1, '최소 1개의 경쟁사를 입력해주세요'),
    industry: z.string().optional(),
  }),
});

export const CompetitorAnalysisResponseSchema = z.object({
  swot: z.object({
    strengths: z.array(z.string()),
    weaknesses: z.array(z.string()),
    opportunities: z.array(z.string()),
    threats: z.array(z.string()),
  }),
  competitorSummaries: z.array(
    z.object({
      name: z.string(),
      strengths: z.array(z.string()),
      weaknesses: z.array(z.string()),
    }),
  ),
  recommendations: z.array(z.string()),
  rawContent: z.string(),
});

export type CompetitorAnalysisInput = z.infer<typeof CompetitorAnalysisInputSchema>['body'];
export type CompetitorAnalysisResponse = z.infer<typeof CompetitorAnalysisResponseSchema>;
