import dayjs from 'dayjs';
import Budget from '../models/Budget.js';
import Transaction from '../models/Transaction.js';

const buildBudgetResponse = async (userId, month) => {
  const budget = await Budget.findOne({ userId, month }).lean();
  const start = dayjs(`${month}-01`).startOf('month').toDate();
  const end = dayjs(start).endOf('month').toDate();
  const [spending = { spent: 0 }] = await Transaction.aggregate([
    { $match: { userId, type: 'Expense', date: { $gte: start, $lte: end } } },
    { $group: { _id: null, spent: { $sum: '$amount' } } },
  ]);
  const limit = budget?.limit ?? 0;
  return { budget, spent: spending.spent, remaining: limit - spending.spent, exceeded: Boolean(budget && spending.spent > limit) };
};

export const getBudget = async (request, response) => {
  const month = request.validatedQuery.month ?? dayjs().format('YYYY-MM');
  response.json({ success: true, data: await buildBudgetResponse(request.user._id, month) });
};

export const upsertBudget = async (request, response) => {
  await Budget.findOneAndUpdate(
    { userId: request.user.id, month: request.body.month },
    { $set: { limit: request.body.limit } },
    { upsert: true, new: true, runValidators: true },
  );
  response.json({ success: true, data: await buildBudgetResponse(request.user._id, request.body.month) });
};

