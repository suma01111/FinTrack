import Transaction from '../models/Transaction.js';
import AppError from '../utils/AppError.js';

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const getTransactions = async (request, response) => {
  const { page, limit, search, type, category, startDate, endDate, sort } = request.validatedQuery;
  const filter = { userId: request.user.id };
  if (search) {
    const pattern = new RegExp(escapeRegExp(search), 'i');
    filter.$or = [{ title: pattern }, { note: pattern }];
  }
  if (type) filter.type = type;
  if (category) filter.category = category;
  if (startDate || endDate) {
    filter.date = {};
    if (startDate) filter.date.$gte = startDate;
    if (endDate) filter.date.$lte = endDate;
  }

  const [items, total] = await Promise.all([
    Transaction.find(filter).sort(sort).skip((page - 1) * limit).limit(limit).lean(),
    Transaction.countDocuments(filter),
  ]);
  response.json({
    success: true,
    data: { items, pagination: { page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) } },
  });
};

export const createTransaction = async (request, response) => {
  const transaction = await Transaction.create({ ...request.body, userId: request.user.id });
  response.status(201).json({ success: true, data: { transaction } });
};

export const updateTransaction = async (request, response) => {
  const transaction = await Transaction.findOne({ _id: request.params.id, userId: request.user.id });
  if (!transaction) throw new AppError('Transaction not found', 404);
  Object.assign(transaction, request.body);
  await transaction.save();
  response.json({ success: true, data: { transaction } });
};

export const deleteTransaction = async (request, response) => {
  const transaction = await Transaction.findOneAndDelete({ _id: request.params.id, userId: request.user.id });
  if (!transaction) throw new AppError('Transaction not found', 404);
  response.json({ success: true, message: 'Transaction deleted successfully' });
};

