import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import {
  ShortsGenerateSchema,
  ShortsSaveSchema,
  ShortsUpdateSchema,
} from '../models/shorts.schema';
import {
  generateShorts,
  saveShorts,
  getShortsList,
  getShortsItem,
  updateShorts,
  deleteShorts,
} from '../controllers/shorts.controller';

const router = Router();

router.use(authenticate);

// POST /api/shorts/generate  — AI 생성 (저장 안 함)
router.post('/generate', validate(ShortsGenerateSchema), generateShorts);

// POST /api/shorts            — 저장
router.post('/', validate(ShortsSaveSchema), saveShorts);

// GET  /api/shorts            — 목록
router.get('/', getShortsList);

// GET  /api/shorts/:id        — 단건 조회
router.get('/:id', getShortsItem);

// PUT  /api/shorts/:id        — 수정
router.put('/:id', validate(ShortsUpdateSchema), updateShorts);

// DELETE /api/shorts/:id      — 삭제
router.delete('/:id', deleteShorts);

export default router;
