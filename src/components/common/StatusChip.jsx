import { Chip } from '../tailwind/ui';

const map = {
  Active: { color: 'success', variant: 'soft' },
  Inactive: { color: 'default', variant: 'soft' },
  Delivered: { color: 'success' },
  Pending: { color: 'warning' },
  Assigned: { color: 'info' },
  'In Progress': { color: 'secondary' },
  Cancelled: { color: 'error' },
  Voided: { color: 'error' },
  Paid: { color: 'success' },
  Partial: { color: 'warning' },
  Unpaid: { color: 'error' },
};

export default function StatusChip({ status }) {
  const conf = map[status] || { color: 'default' };
  return (
    <Chip
      label={status}
      size="small"
      color={conf.color}
      variant="outlined"
      sx={{
        fontWeight: 700,
        borderRadius: 1.5,
        bgcolor: (t) => {
          const c = t.palette[conf.color]?.main;
          return c ? `${c}14` : t.palette.action.hover;
        },
      }}
    />
  );
}
