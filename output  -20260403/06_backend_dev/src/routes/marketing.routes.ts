import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import {
  CampaignInputSchema,
  CampaignUpdateSchema,
  CampaignFiltersSchema,
  AICopyInputSchema,
} from '../models/campaign.schema';
import {
  createCampaign,
  getCampaigns,
  getCampaign,
  updateCampaign,
  deleteCampaign,
  generateAICopy,
  recommendTargetAudience,
} from '../controllers/marketing.controller';

const router = Router();

// 모든 라우트에 인증 적용
router.use(authenticate);

// ── 캠페인 CRUD ──────────────────────────────────────
// POST   /api/marketing/campaigns
router.post('/campaigns', validate(CampaignInputSchema), createCampaign);
// GET    /api/marketing/campaigns
router.get('/campaigns', validate(CampaignFiltersSchema), getCampaigns);
// GET    /api/marketing/campaigns/:id
router.get('/campaigns/:id', getCampaign);
// PUT    /api/marketing/campaigns/:id
router.put('/campaigns/:id', validate(CampaignUpdateSchema), updateCampaign);
// DELETE /api/marketing/campaigns/:id
router.delete('/campaigns/:id', deleteCampaign);

// ── AI 기능 ──────────────────────────────────────────
// POST   /api/marketing/ai/copy
router.post('/ai/copy', validate(AICopyInputSchema), generateAICopy);
// GET    /api/marketing/campaigns/:id/audience-recommend
router.get('/campaigns/:id/audience-recommend', recommendTargetAudience);

export default router;
