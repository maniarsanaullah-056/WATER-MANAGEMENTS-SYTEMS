import { Box, Typography } from '../tailwind/ui';
import { InboxRoundedIcon } from '../tailwind/icons';

export default function EmptyState({ title = 'No records found', description = 'Try adjusting your filters or add a new record.', icon }) {
  return (
    <Box className='water-empty-state' sx={{ textAlign: 'center', color: 'text.secondary' }}>
      <Box className='water-empty-icon' aria-hidden='true'>{icon || <InboxRoundedIcon />}</Box>
      <Typography variant="subtitle1" sx={{ color: 'text.primary', mb: 0.5 }}>{title}</Typography>
      <Typography variant="body2">{description}</Typography>
    </Box>
  );
}
