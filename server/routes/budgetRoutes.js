import { Router } from 'express';
import { getBudget, upsertBudget } from '../controllers/budgetController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { budgetQuerySchema, budgetSchema } from '../validators/budgetValidators.js';

const router = Router();
router.use(protect);
router.get('/', validate(budgetQuerySchema, 'query'), getBudget);
router.post('/', validate(budgetSchema), upsertBudget);
router.put('/', validate(budgetSchema), upsertBudget);
export default router;

