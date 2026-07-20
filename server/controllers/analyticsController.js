import dayjs from 'dayjs';
import Budget from '../models/Budget.js';
import { getAnalyticsData } from '../services/analyticsService.js';

export const getAnalytics = async (request, response) => {
  const analytics = await getAnalyticsData(request.user.id);
  const month = dayjs().format('YYYY-MM');
  const budget = await Budget.findOne({ userId: request.user.id, month }).lean();
  const currentMonthExpense = analytics.monthly.find((item) => item.month === month)?.expense ?? 0;
  response.json({
    success: true,
    data: {
      ...analytics,
      budget: {
        limit: budget?.limit ?? 0,
        spent: currentMonthExpense,
        remaining: (budget?.limit ?? 0) - currentMonthExpense,
        exceeded: Boolean(budget && currentMonthExpense > budget.limit),
      },
    },
  });
};

