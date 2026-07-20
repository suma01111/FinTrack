import { Router } from 'express';
import { createTransaction, deleteTransaction, getTransactions, updateTransaction } from '../controllers/transactionController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createTransactionSchema, transactionQuerySchema, updateTransactionSchema } from '../validators/transactionValidators.js';

const router = Router();
router.use(protect);
router.get('/', validate(transactionQuerySchema, 'query'), getTransactions);
router.post('/', validate(createTransactionSchema), createTransaction);
router.put('/:id', validate(updateTransactionSchema), updateTransaction);
router.delete('/:id', deleteTransaction);
export default router;

