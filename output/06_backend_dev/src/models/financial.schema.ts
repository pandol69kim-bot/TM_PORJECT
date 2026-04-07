import { z } from 'zod';

export const FinancialDataInputSchema = z.object({
  body: z.object({
    revenue: z.array(z.number()).min(1, '매출 데이터는 필수입니다'),
    costs: z.array(z.number()).min(1, '비용 데이터는 필수입니다'),
    periods: z.array(z.string()).min(1, '기간 데이터는 필수입니다'),
    currency: z.string().default('KRW'),
    projectionPeriod: z.number().int().min(1).max(12).default(3),
  }),
});

export const ForecastResponseSchema = z.object({
  projectedRevenue: z.array(z.number()),
  projectedCosts: z.array(z.number()),
  breakEvenPoint: z.string(),
  insights: z.array(z.string()),
  rawContent: z.string(),
});

export type FinancialDataInput = z.infer<typeof FinancialDataInputSchema>['body'];
export type ForecastResponse = z.infer<typeof ForecastResponseSchema>;
