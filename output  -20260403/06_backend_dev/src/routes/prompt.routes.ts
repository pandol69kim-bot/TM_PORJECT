import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import { PromptInputSchema, PromptUpdateSchema, PromptFiltersSchema } from '../models/prompt.schema';
import {
  createPrompt,
  getPrompts,
  getPrompt,
  updatePrompt,
  deletePrompt,
  activatePrompt,
} from '../controllers/prompt.controller';

const router = Router();
router.use(authenticate);

router.post('/', validate(PromptInputSchema), createPrompt);
router.get('/', validate(PromptFiltersSchema), getPrompts);
router.get('/:id', getPrompt);
router.put('/:id', validate(PromptUpdateSchema), updatePrompt);
router.delete('/:id', deletePrompt);
router.post('/:id/activate', activatePrompt);

export default router;
