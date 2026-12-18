import dayjs from 'dayjs';

export const CURRENCY = 'Rs.';

export const formatCurrency = (amount) => {
  const num = Number(amount || 0);
  return `${CURRENCY} ${num.toLocaleString('en-PK', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
};

export const formatNumber = (value) => Number(value || 0).toLocaleString('en-PK');

export const formatDate = (value, fmt = 'DD MMM YYYY') => {
  if (!value) return '-';
  const d = dayjs(value);
  return d.isValid() ? d.format(fmt) : '-';
};

export const formatDateTime = (value) => formatDate(value, 'DD MMM YYYY, hh:mm A');

export const formatPhone = (phone) => phone || '-';

export const toISODate = (value) => {
  if (!value) return dayjs().format('YYYY-MM-DD');
  const d = dayjs(value);
  return d.isValid() ? d.format('YYYY-MM-DD') : dayjs().format('YYYY-MM-DD');
};

export const todayISO = () => dayjs().format('YYYY-MM-DD');

export const humanStatus = (status) => {
  if (!status) return '-';
  return String(status)
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
};
