import { z } from 'zod';
import { ALL_CATEGORIES, TRANSACTION_TYPES } from '../utils/financeConstants.js';

const transactionFields = {
  title: z.string().trim().min(2).max(120),
  amount: z.coerce.number().positive().finite().multipleOf(0.01),
  type: z.enum(Object.values(TRANSACTION_TYPES)),
  category: z.enum(ALL_CATEGORIES),
  note: z.string().trim().max(500).default(''),
  date: z.coerce.date(),
};

export const createTransactionSchema = z.object(transactionFields);
export const updateTransactionSchema = z.object(transactionFields).partial().refine(
  (value) => Object.keys(value).length > 0,
  'At least one field is required',
);

export const transactionQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().trim().max(120).optional(),
  type: z.enum(Object.values(TRANSACTION_TYPES)).optional(),
  category: z.enum(ALL_CATEGORIES).optional(),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
  sort: z.enum(['date', '-date', 'amount', '-amount', 'title', '-title']).default('-date'),
});

