import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import { AgentInputSchema, AgentUpdateSchema } from '../models/agent.schema';
import { getAgents, createAgent, getAgent, updateAgent, deleteAgent } from '../controllers/agent.controller';

const router = Router();
router.use(authenticate);

router.get('/', getAgents);
router.post('/', validate(AgentInputSchema), createAgent);
router.get('/:id', getAgent);
router.put('/:id', validate(AgentUpdateSchema), updateAgent);
router.delete('/:id', deleteAgent);

export default router;
