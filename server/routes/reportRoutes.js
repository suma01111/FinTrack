import { Router } from 'express';
import { downloadMonthlyReport, exportTransactionsCsv } from '../controllers/reportController.js';
import { protect } from '../middleware/auth.js';

const router = Router();
router.use(protect);
router.get('/pdf', downloadMonthlyReport);
router.get('/csv', exportTransactionsCsv);
export default router;

