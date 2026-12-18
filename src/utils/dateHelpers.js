import dayjs from 'dayjs';
import isBetween from 'dayjs/plugin/isBetween';
import customParseFormat from 'dayjs/plugin/customParseFormat';

dayjs.extend(isBetween);
dayjs.extend(customParseFormat);

export const inDateRange = (value, start, end) => {
  if (!value) return false;
  const d = dayjs(value);
  if (!d.isValid()) return false;
  const s = start ? dayjs(start).startOf('day') : null;
  const e = end ? dayjs(end).endOf('day') : null;
  if (s && e) return d.isBetween(s, e, null, '[]');
  if (s) return d.isSame(s, 'day') || d.isAfter(s);
  if (e) return d.isSame(e, 'day') || d.isBefore(e);
  return true;
};

export const getPresetRange = (preset) => {
  const now = dayjs();
  switch (preset) {
    case 'today':
      return { start: now.startOf('day').format('YYYY-MM-DD'), end: now.endOf('day').format('YYYY-MM-DD') };
    case 'yesterday': {
      const y = now.subtract(1, 'day');
      return { start: y.startOf('day').format('YYYY-MM-DD'), end: y.endOf('day').format('YYYY-MM-DD') };
    }
    case 'last7':
      return { start: now.subtract(6, 'day').startOf('day').format('YYYY-MM-DD'), end: now.endOf('day').format('YYYY-MM-DD') };
    case 'thisMonth':
      return { start: now.startOf('month').format('YYYY-MM-DD'), end: now.endOf('month').format('YYYY-MM-DD') };
    case 'lastMonth': {
      const lm = now.subtract(1, 'month');
      return { start: lm.startOf('month').format('YYYY-MM-DD'), end: lm.endOf('month').format('YYYY-MM-DD') };
    }
    case 'all':
      return { start: '', end: '' };
    default:
      return { start: now.startOf('month').format('YYYY-MM-DD'), end: now.endOf('month').format('YYYY-MM-DD') };
  }
};

export const monthLabel = (value) => dayjs(value).format('MMM YYYY');
export const dayLabel = (value) => dayjs(value).format('DD MMM');
export const sortByDateDesc = (arr, key = 'date') =>
  [...arr].sort((a, b) => dayjs(b[key]).valueOf() - dayjs(a[key]).valueOf());
export const sortByDateAsc = (arr, key = 'date') =>
  [...arr].sort((a, b) => dayjs(a[key]).valueOf() - dayjs(b[key]).valueOf());

export const isSameMonth = (value, ref = dayjs()) => dayjs(value).isSame(dayjs(ref), 'month');
export const isSameDay = (value, ref = dayjs()) => dayjs(value).isSame(dayjs(ref), 'day');

export const daysInRange = (start, end) => {
  const s = dayjs(start).startOf('day');
  const e = dayjs(end).startOf('day');
  const out = [];
  let cur = s;
  while (cur.isBefore(e) || cur.isSame(e, 'day')) {
    out.push(cur.format('YYYY-MM-DD'));
    cur = cur.add(1, 'day');
  }
  return out;
};
