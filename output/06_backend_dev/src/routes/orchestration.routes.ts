import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import { OrchestrationInputSchema, OrchestrationUpdateSchema, RunInputSchema } from '../models/orchestration.schema';
import {
  getPipelines,
  createPipeline,
  getPipeline,
  updatePipeline,
  deletePipeline,
  runPipeline,
  getRuns,
} from '../controllers/orchestration.controller';

const router = Router();
router.use(authenticate);

router.get('/', getPipelines);
router.post('/', validate(OrchestrationInputSchema), createPipeline);
router.get('/:id', getPipeline);
router.put('/:id', validate(OrchestrationUpdateSchema), updatePipeline);
router.delete('/:id', deletePipeline);
router.post('/:id/run', validate(RunInputSchema), runPipeline);
router.get('/:id/runs', getRuns);

export default router;
