import dayjs from 'dayjs';

export const formatCurrency = (value, compact = false) => new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', maximumFractionDigits: compact ? 0 : 2,
  ...(compact && { notation: 'compact' }),
}).format(Number(value) || 0);

export const formatDate = (value, format = 'DD MMM YYYY') => dayjs(value).format(format);

