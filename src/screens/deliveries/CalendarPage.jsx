import { useMemo, useState } from 'react';
import { Box, Button, Card, CardContent, Chip, Grid, Paper, Stack, Typography } from '../../components/tailwind/ui';
import { useRouter } from 'next/navigation';
import dayjs from 'dayjs';
import PageHeader from '../../components/common/PageHeader';
import StatusChip from '../../components/common/StatusChip';
import { useAppData } from '../../context/AppDataContext';

const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function CalendarPage() {
  const [month, setMonth] = useState(() => dayjs().startOf('month'));
  const router = useRouter();
  const { deliveries, customers, riders } = useAppData();
  const today = dayjs().format('YYYY-MM-DD');
  const first = month.subtract((month.day() + 6) % 7, 'day');
  const byDate = useMemo(() => {
    const grouped = new Map();
    for (const delivery of deliveries) {
      const date = dayjs(delivery.date);
      if (!date.isValid()) continue;
      const key = date.format('YYYY-MM-DD');
      grouped.set(key, [...(grouped.get(key) || []), delivery]);
    }
    grouped.forEach((rows) => rows.sort((a, b) => dayjs(a.date).valueOf() - dayjs(b.date).valueOf()));
    return grouped;
  }, [deliveries]);
  return <Box>
    <PageHeader title="Delivery Calendar" subtitle="See scheduled and completed deliveries by date." />
    <Card><CardContent>
      <Stack direction="row" flexWrap="wrap" gap={1} justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
        <Typography variant="h5" aria-live="polite">{month.format('MMMM YYYY')}</Typography>
        <Stack direction="row" spacing={1}>
          <Button onClick={() => setMonth((m) => m.subtract(1, 'month'))}>Previous</Button>
          <Button onClick={() => setMonth(dayjs().startOf('month'))}>Today</Button>
          <Button onClick={() => setMonth((m) => m.add(1, 'month'))}>Next</Button>
        </Stack>
      </Stack>
      <Box sx={{ overflowX: 'auto' }}>
        <Grid container columns={7} spacing={1} sx={{ minWidth: 840 }}>
          {weekdays.map((label) => <Grid key={label} size={1}><Typography align="center" color="text.secondary">{label}</Typography></Grid>)}
          {Array.from({ length: 42 }, (_, index) => {
            const date = first.add(index, 'day');
            const key = date.format('YYYY-MM-DD');
            const rows = byDate.get(key) || [];
            return <Grid size={1} key={key}>
              <Paper variant="outlined" sx={{ minHeight: 105, height: '100%', p: 0.75, opacity: date.month() === month.month() ? 1 : 0.55, borderColor: key === today ? 'primary.main' : 'divider' }}>
                <Typography variant="subtitle2">{date.date()}{key === today ? ' · Today' : ''}</Typography>
                <Stack spacing={0.5}>
                  {rows.map((d) => <Box key={d.id} sx={{ bgcolor: 'action.hover', borderRadius: 1, p: 0.5 }}>
                    <Typography variant="caption" display="block">{dayjs(d.date).format('h:mm A')} · {customers.find((c) => c.id === d.customerId)?.name || d.id}</Typography>
                    <Typography variant="caption" color="text.secondary" display="block">{d.fulfillment === 'Pickup' ? 'Customer pickup' : riders.find((r) => r.id === d.riderId)?.name || 'Unassigned'}</Typography>
                    <StatusChip status={d.voidedAt ? "Voided" : d.status} />
                  </Box>)}
                  {rows.length > 0 && <Chip size="small" label="Open deliveries" onClick={() => router.push('/deliveries?date=' + key)} />}
                </Stack>
              </Paper>
            </Grid>;
          })}
        </Grid>
      </Box>
    </CardContent></Card>
  </Box>;
}