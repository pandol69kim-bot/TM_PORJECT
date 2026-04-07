import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import { CustomerInputSchema, CustomerUpdateSchema, CustomerFiltersSchema } from '../models/customer.schema';
import {
  createCustomer,
  getCustomers,
  getCustomer,
  updateCustomer,
  deleteCustomer,
  analyzeCustomer,
} from '../controllers/crm.controller';

const router = Router();
router.use(authenticate);

router.post('/', validate(CustomerInputSchema), createCustomer);
router.get('/', validate(CustomerFiltersSchema), getCustomers);
router.get('/:id', getCustomer);
router.put('/:id', validate(CustomerUpdateSchema), updateCustomer);
router.delete('/:id', deleteCustomer);
router.post('/:id/analyze', analyzeCustomer);

export default router;
