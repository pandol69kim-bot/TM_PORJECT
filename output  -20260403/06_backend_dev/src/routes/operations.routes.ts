import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import {
  TaskInputSchema,
  TaskUpdateSchema,
  TaskFiltersSchema,
} from '../models/task.schema';
import {
  InventoryInputSchema,
  InventoryUpdateSchema,
  InventoryQuantitySchema,
} from '../models/inventory.schema';
import {
  getTasks,
  getTask,
  createTask,
  updateTask,
  deleteTask,
  prioritizeTasks,
  getInventory,
  getInventoryItem,
  createInventoryItem,
  updateInventoryItem,
  adjustInventoryQuantity,
  deleteInventoryItem,
  suggestReorderPoints,
} from '../controllers/operations.controller';

const router = Router();

// 모든 라우트에 인증 적용
router.use(authenticate);

// ── 업무 관리 ─────────────────────────────────────────
// GET    /api/operations/tasks
router.get('/tasks', validate(TaskFiltersSchema), getTasks);
// POST   /api/operations/tasks
router.post('/tasks', validate(TaskInputSchema), createTask);
// GET    /api/operations/tasks/prioritize  (목록 전에 등록해야 :id보다 먼저 매칭)
router.get('/tasks/prioritize', prioritizeTasks);
// GET    /api/operations/tasks/:id
router.get('/tasks/:id', getTask);
// PUT    /api/operations/tasks/:id
router.put('/tasks/:id', validate(TaskUpdateSchema), updateTask);
// DELETE /api/operations/tasks/:id
router.delete('/tasks/:id', deleteTask);

// ── 재고 관리 ─────────────────────────────────────────
// GET    /api/operations/inventory
router.get('/inventory', getInventory);
// POST   /api/operations/inventory
router.post('/inventory', validate(InventoryInputSchema), createInventoryItem);
// GET    /api/operations/inventory/:id
router.get('/inventory/:id', getInventoryItem);
// PUT    /api/operations/inventory/:id
router.put('/inventory/:id', validate(InventoryUpdateSchema), updateInventoryItem);
// PATCH  /api/operations/inventory/:id/quantity
router.patch('/inventory/:id/quantity', validate(InventoryQuantitySchema), adjustInventoryQuantity);
// DELETE /api/operations/inventory/:id
router.delete('/inventory/:id', deleteInventoryItem);
// GET    /api/operations/inventory/:id/reorder-suggest
router.get('/inventory/:id/reorder-suggest', suggestReorderPoints);

export default router;
