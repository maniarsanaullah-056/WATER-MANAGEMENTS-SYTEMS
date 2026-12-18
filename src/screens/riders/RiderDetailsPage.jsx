import { useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Box, Button, Card, CardContent, Grid, Stack, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '../../components/tailwind/ui';
import { ArrowBackRoundedIcon } from '../../components/tailwind/icons';
import PageHeader from '../../components/common/PageHeader';
import StatCard from '../../components/common/StatCard';
import StatusChip from '../../components/common/StatusChip';
import { useAppData } from '../../context/AppDataContext';
import { getRiderStats } from '../../utils/calculations';
import { formatCurrency, formatDate, formatNumber } from '../../utils/formatters';
import { LocalShippingRoundedIcon } from '../../components/tailwind/icons';
import { WaterDropRoundedIcon } from '../../components/tailwind/icons';
import { PaymentsRoundedIcon } from '../../components/tailwind/icons';
import dayjs from 'dayjs';

export default function RiderDetailsPage() {
  const { id } = useParams();
  const router = useRouter();
  const { riders, deliveries, payments, customers } = useAppData();
  const rider = riders.find((r) => r.id === id);
  const stats = useMemo(() => rider ? getRiderStats(rider.id, deliveries, payments) : null, [rider, deliveries, payments]);

  const riderDeliveries = useMemo(() => deliveries.filter((d) => d.riderId === id).sort((a, b) => dayjs(b.date).valueOf() - dayjs(a.date).valueOf()), [deliveries, id]);
  const assignedCustomers = useMemo(() => {
    const map = new Map();
    riderDeliveries.forEach((d) => {
      const c = customers.find((x) => x.id === d.customerId);
      if (!c) return;
      const entry = map.get(c.id) || { ...c, count: 0, lastDate: d.date };
      entry.count += 1;
      if (dayjs(d.date).isAfter(dayjs(entry.lastDate))) entry.lastDate = d.date;
      map.set(c.id, entry);
    });
    return Array.from(map.values()).sort((a, b) => b.count - a.count);
  }, [riderDeliveries, customers]);

  const riderPayments = useMemo(() => payments.filter((p) => p.receivedByRiderId === id).sort((a, b) => dayjs(b.date).valueOf() - dayjs(a.date).valueOf()), [payments, id]);

  if (!rider) return <PageHeader title="Rider Not Found" action={<Button startIcon={<ArrowBackRoundedIcon />} onClick={() => router.push('/riders')}>Back</Button>} />;

  return (
    <Box>
      <PageHeader
        title={rider.name}
        subtitle={`${rider.id} • ${rider.phone} • Joined ${formatDate(rider.joiningDate)}`}
        breadcrumbs={[{ label: 'Riders', to: '/riders' }, { label: rider.name }]}
        action={<Button startIcon={<ArrowBackRoundedIcon />} onClick={() => router.push('/riders')}>Back</Button>}
      />
      <Grid container spacing={2.25}>
        <Grid size={{ xs: 12, sm: 6, xl: 3 }}><StatCard title="Assigned / Pending" value={formatNumber(stats.assignedCount)} subtitle="Deliveries not completed" icon={<LocalShippingRoundedIcon />} color="info" /></Grid>
        <Grid size={{ xs: 12, sm: 6, xl: 3 }}><StatCard title="Completed Deliveries" value={formatNumber(stats.completedCount)} subtitle="Successfully delivered" icon={<LocalShippingRoundedIcon />} color="success" /></Grid>
        <Grid size={{ xs: 12, sm: 6, xl: 3 }}><StatCard title="Cans Delivered" value={formatNumber(stats.delivered19 + stats.delivered12)} subtitle={`19L: ${stats.delivered19} • 12L: ${stats.delivered12}`} icon={<WaterDropRoundedIcon />} color="primary" /></Grid>
        <Grid size={{ xs: 12, sm: 6, xl: 3 }}><StatCard title="Total Collected" value={formatCurrency(stats.cashCollected)} subtitle={`Empty collected: ${stats.emptyCollected19 + stats.emptyCollected12}`} icon={<PaymentsRoundedIcon />} color="secondary" /></Grid>
      </Grid>

      <Grid container spacing={2.25} sx={{ mt: 0.5 }}>
        <Grid size={{ xs: 12, lg: 4 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2 }}>Rider Profile</Typography>
              <Stack spacing={1.25}>
                <Row label="Name" value={rider.name} />
                <Row label="Phone" value={rider.phone} />
                <Row label="Address" value={rider.address || '-'} />
                <Row label="Joining Date" value={formatDate(rider.joiningDate)} />
                <Row label="Status" value={<StatusChip status={rider.status} />} />
                <Row label="Notes" value={rider.notes || '-'} />
              </Stack>
            </CardContent>
          </Card>
          <Card sx={{ mt: 2.25 }}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 0.5 }}>Assigned Customers</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>Customers served by this rider.</Typography>
              <Stack spacing={1.25}>
                {assignedCustomers.length === 0 ? <Typography variant="body2" color="text.secondary">No deliveries yet.</Typography> : assignedCustomers.map((c) => (
                  <Box key={c.id} sx={{ display: 'flex', justifyContent: 'space-between', gap: 1 }}>
                    <Box><Typography variant="body2" sx={{ fontWeight: 600 }}>{c.name}</Typography><Typography variant="caption" color="text.secondary">{c.area}</Typography></Box>
                    <Typography variant="caption" color="text.secondary">{c.count} deliveries</Typography>
                  </Box>
                ))}
              </Stack>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, lg: 8 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 0.5 }}>Delivery History</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>All deliveries assigned to this rider.</Typography>
              <Box sx={{ overflowX: 'auto' }}>
                <Table size="small" sx={{ minWidth: 850 }}>
                  <TableHead>
                    <TableRow>
                      <TableCell>Date</TableCell>
                      <TableCell>Delivery ID</TableCell>
                      <TableCell>Customer</TableCell>
                      <TableCell align="right">19L</TableCell>
                      <TableCell align="right">12L</TableCell>
                      <TableCell align="right">Empty Ret.</TableCell>
                      <TableCell align="right">Amount</TableCell>
                      <TableCell>Status</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {riderDeliveries.map((d) => (
                      <TableRow key={d.id} hover>
                        <TableCell>{formatDate(d.date)}</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>{d.id}</TableCell>
                        <TableCell>{customers.find((c) => c.id === d.customerId)?.name || '-'}</TableCell>
                        <TableCell align="right">{d.qty19}</TableCell>
                        <TableCell align="right">{d.qty12}</TableCell>
                        <TableCell align="right">{Number(d.emptyReturn19) + Number(d.emptyReturn12)}</TableCell>
                        <TableCell align="right">{formatCurrency(d.totalAmount)}</TableCell>
                        <TableCell><StatusChip status={d.status} /></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Box>
            </CardContent>
          </Card>

          <Card sx={{ mt: 2.25 }}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 0.5 }}>Cash Collection Records</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>Payments collected by this rider.</Typography>
              <Box sx={{ overflowX: 'auto' }}>
                <Table size="small">
                  <TableHead><TableRow><TableCell>Date</TableCell><TableCell>Payment ID</TableCell><TableCell>Customer</TableCell><TableCell>Method</TableCell><TableCell align="right">Amount</TableCell></TableRow></TableHead>
                  <TableBody>
                    {riderPayments.length === 0 ? <TableRow><TableCell colSpan={5}><Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>No rider-collected payments recorded.</Typography></TableCell></TableRow> : riderPayments.map((p) => (
                      <TableRow key={p.id} hover>
                        <TableCell>{formatDate(p.date)}</TableCell>
                        <TableCell>{p.id}</TableCell>
                        <TableCell>{customers.find((c) => c.id === p.customerId)?.name || '-'}</TableCell>
                        <TableCell>{p.method}</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 600 }}>{formatCurrency(p.amount)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}

function Row({ label, value }) {
  return <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, borderBottom: '1px solid', borderColor: 'divider', pb: 1 }}><Typography variant="body2" color="text.secondary">{label}</Typography><Typography variant="body2" sx={{ fontWeight: 500, textAlign: 'right' }}>{value}</Typography></Box>;
}
