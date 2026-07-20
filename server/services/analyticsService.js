import dayjs from 'dayjs';
import mongoose from 'mongoose';
import Transaction from '../models/Transaction.js';

export const getAnalyticsData = async (userId, months = 12) => {
  const objectId = new mongoose.Types.ObjectId(userId);
  const startDate = dayjs().subtract(months - 1, 'month').startOf('month').toDate();
  const pipeline = [
    { $match: { userId: objectId } },
    {
      $facet: {
        totals: [
          { $group: { _id: '$type', total: { $sum: '$amount' }, average: { $avg: '$amount' }, count: { $sum: 1 }, highest: { $max: '$amount' } } },
        ],
        categories: [
          { $match: { type: 'Expense' } },
          { $group: { _id: '$category', value: { $sum: '$amount' }, count: { $sum: 1 } } },
          { $sort: { value: -1 } },
        ],
        monthly: [
          { $match: { date: { $gte: startDate } } },
          { $group: { _id: { month: { $dateToString: { format: '%Y-%m', date: '$date' } }, type: '$type' }, total: { $sum: '$amount' } } },
          { $sort: { '_id.month': 1 } },
        ],
        recent: [{ $sort: { date: -1, createdAt: -1 } }, { $limit: 5 }],
        highestIncome: [{ $match: { type: 'Income' } }, { $sort: { amount: -1 } }, { $limit: 1 }],
        highestExpense: [{ $match: { type: 'Expense' } }, { $sort: { amount: -1 } }, { $limit: 1 }],
        categoryUsage: [{ $group: { _id: '$category', count: { $sum: 1 } } }, { $sort: { count: -1 } }, { $limit: 1 }],
      },
    },
  ];

  const [result] = await Transaction.aggregate(pipeline);
  const totals = Object.fromEntries(result.totals.map((item) => [item._id, item]));
  const income = totals.Income?.total ?? 0;
  const expense = totals.Expense?.total ?? 0;
  const monthlyMap = new Map();
  result.monthly.forEach(({ _id, total }) => {
    const row = monthlyMap.get(_id.month) ?? { month: _id.month, income: 0, expense: 0, savings: 0 };
    row[_id.type.toLowerCase()] = total;
    row.savings = row.income - row.expense;
    monthlyMap.set(_id.month, row);
  });

  return {
    summary: { balance: income - expense, income, expense, savings: income - expense },
    categories: result.categories.map(({ _id, ...rest }) => ({ category: _id, ...rest })),
    monthly: [...monthlyMap.values()],
    recentTransactions: result.recent,
    statistics: {
      highestIncome: result.highestIncome[0] ?? null,
      highestExpense: result.highestExpense[0] ?? null,
      averageIncome: totals.Income?.average ?? 0,
      averageExpense: totals.Expense?.average ?? 0,
      mostUsedCategory: result.categoryUsage[0]?._id ?? null,
      transactionCount: (totals.Income?.count ?? 0) + (totals.Expense?.count ?? 0),
    },
  };
};

