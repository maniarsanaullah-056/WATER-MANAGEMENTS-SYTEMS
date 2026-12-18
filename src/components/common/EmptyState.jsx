import { Box, Typography } from '../tailwind/ui';
import { InboxRoundedIcon } from '../tailwind/icons';

export default function EmptyState({ title = 'No records found', description = 'Try adjusting your filters or add a new record.', icon }) {
  return (
    <Box sx={{ py: 6, px: 2, textAlign: 'center', color: 'text.secondary' }}>
      <Box sx={{ mb: 1.5, color: 'text.disabled' }}>{icon || <InboxRoundedIcon sx={{ fontSize: 44 }} />}</Box>
      <Typography variant="subtitle1" sx={{ color: 'text.primary', mb: 0.5 }}>{title}</Typography>
      <Typography variant="body2">{description}</Typography>
    </Box>
  );
}
