import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Box, Card, CardContent, Grid, Typography, Button, Stack, ToggleButtonGroup, ToggleButton,
  Table, TableBody, TableCell, TableHead, TableRow, TextField, Divider, Chip, alpha,
} from '../../components/tailwind/ui';
import { PeopleAltRoundedIcon } from '../../components/tailwind/icons';
import { LocalShippingRoundedIcon } from '../../components/tailwind/icons';
import { AssignmentTurnedInRoundedIcon } from '../../components/tailwind/icons';
import { WaterDropRoundedIcon } from '../../components/tailwind/icons';
import { Inventory2RoundedIcon } from '../../components/tailwind/icons';
import { PaymentsRoundedIcon } from '../../components/tailwind/icons';
import { AccountBalanceWalletRoundedIcon } from '../../components/tailwind/icons';
import { TrendingUpRoundedIcon } from '../../components/tailwind/icons';
import { ReceiptLongRoundedIcon } from '../../components/tailwind/icons';
import { SavingsRoundedIcon } from '../../components/tailwind/icons';
import { AddRoundedIcon } from '../../components/tailwind/icons';
import { WarningAmberRoundedIcon } from '../../components/tailwind/icons';
import {
  ResponsiveContainer, LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, PieChart, Pie, Cell,
} from 'recharts';
import dayjs from 'dayjs';
import CollectionBreakdown from '../../components/common/CollectionBreakdown';
import { summarizePaymentChannels } from '../../utils/paymentChannels';
import PageHeader from '../../components/common/PageHeader';
import StatCard from '../../components/common/StatCard';
import StatusChip from '../../components/common/StatusChip';
import { useAppData } from '../../context/AppDataContext';
import { formatCurrency, formatDate, formatNumber } from '../../utils/formatters';
import { computeDashboardStats, getCustomerBalance, getCompletedDeliveries, sum } from '../../utils/calculations';
import { getPresetRange, inDateRange, daysInRange, dayLabel } from '../../utils/dateHelpers';

const COLORS = ['#1e6fbf', '#0f9d8a', '#e09b2d', '#d95c5c', '#7a6ff0'];

export default function DashboardPage() {
  const router = useRouter();
  const { customers, riders, deliveries, payments, expenses, inventory, settings } = useAppData();
  const [preset, setPreset] = useState('thisMonth');
  const [customStart, setCustomStart] = useState(dayjs().startOf('month').format('YYYY-MM-DD'));
  const [customEnd, setCustomEnd] = useState(dayjs().format('YYYY-MM-DD'));

  const range = useMemo(() => {
    if (preset === 'custom') return { start: customStart, end: customEnd };
    return getPresetRange(preset);
  }, [preset, customStart, customEnd]);

  const stats = useMemo(() => computeDashboardStats({ customers, riders, deliveries, payments, expenses }, range), [customers, riders, deliveries, payments, expenses, range]);

  const filteredCompleted = useMemo(
    () => deliveries.filter((d) => d.status === 'Delivered' && inDateRange(d.date, range.start, range.end)),
    [deliveries, range]
  );
  const filteredPayments = useMemo(() => payments.filter((p) => inDateRange(p.date, range.start, range.end)), [payments, range]);
  const filteredExpenses = useMemo(() => expenses.filter((e) => inDateRange(e.date, range.start, range.end)), [expenses, range]);

  const channelSummary = useMemo(() => summarizePaymentChannels(filteredPayments, filteredExpenses), [filteredPayments, filteredExpenses]);

  const periodPickups = filteredCompleted.filter((d) => d.fulfillment === 'Pickup');
  const pickup12 = sum(periodPickups, (d) => d.qty12);
  const pickup19 = sum(periodPickups, (d) => d.qty19);
  const pickupCollection = sum(filteredPayments.filter((p) => p.pickupId), (p) => p.amount);
  const pickupCosts = sum(filteredExpenses.filter((e) => e.pickupId), (e) => e.amount);
  const pickupRevenue = sum(periodPickups, (d) => d.totalAmount);

  const dailyDeliveryData = useMemo(() => {
    const start = range.start || dayjs().subtract(13, 'day').format('YYYY-MM-DD');
    const end = range.end || dayjs().format('YYYY-MM-DD');
    const days = daysInRange(start, end).slice(-14); // keep chart readable
    return days.map((date) => {
      const rows = filteredCompleted.filter((d) => dayjs(d.date).format('YYYY-MM-DD') === date);
      return {
        date: dayLabel(date),
        litres: sum(rows, (r) => r.totalLitres),
        cans19: sum(rows, (r) => r.qty19),
        cans12: sum(rows, (r) => r.qty12),
        empty19: sum(rows, (r) => r.emptyReturn19),
        empty12: sum(rows, (r) => r.emptyReturn12),
      };
    });
  }, [filteredCompleted, range]);

  const monthlyFinanceData = useMemo(() => {
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const m = dayjs().subtract(i, 'month');
      const monthStart = m.startOf('month').format('YYYY-MM-DD');
      const monthEnd = m.endOf('month').format('YYYY-MM-DD');
      const revenue = sum(deliveries.filter((d) => d.status === 'Delivered' && inDateRange(d.date, monthStart, monthEnd)), (d) => d.totalAmount);
      const expense = sum(expenses.filter((e) => inDateRange(e.date, monthStart, monthEnd)), (e) => e.amount);
      months.push({ month: m.format('MMM'), revenue, expenses: expense, profit: revenue - expense });
    }
    return months;
  }, [deliveries, expenses]);

  const canComparisonData = useMemo(() => ([
    { name: '19L Cans', delivered: stats.delivered19, returned: stats.emptyReturned19 },
    { name: '12L Cans', delivered: stats.delivered12, returned: stats.emptyReturned12 },
  ]), [stats]);

  const riderPerformance = useMemo(() => {
    return riders.map((r) => {
      const rows = filteredCompleted.filter((d) => d.riderId === r.id);
      return { name: r.name.split(' ')[0], deliveries: rows.length, litres: sum(rows, (d) => d.totalLitres) };
    }).filter((r) => r.deliveries > 0 || riders.length <= 6);
  }, [riders, filteredCompleted]);

  const paymentTrend = useMemo(() => {
    const start = range.start || dayjs().subtract(13, 'day').format('YYYY-MM-DD');
    const end = range.end || dayjs().format('YYYY-MM-DD');
    const days = daysInRange(start, end).slice(-14);
    return days.map((date) => {
      const rows = filteredPayments.filter((p) => dayjs(p.date).format('YYYY-MM-DD') === date);
      return { date: dayLabel(date), amount: sum(rows, (r) => r.amount) };
    });
  }, [filteredPayments, range]);

  const recentDeliveries = [...deliveries].sort((a, b) => dayjs(b.date).valueOf() - dayjs(a.date).valueOf()).slice(0, 6);
  const recentPayments = [...payments].sort((a, b) => dayjs(b.date).valueOf() - dayjs(a.date).valueOf()).slice(0, 5);
  const recentExpenses = [...expenses].sort((a, b) => dayjs(b.date).valueOf() - dayjs(a.date).valueOf()).slice(0, 5);

  const topCustomers = useMemo(() => {
    return customers.map((c) => {
      const rows = deliveries.filter((d) => d.customerId === c.id && d.status === 'Delivered');
      return { ...c, delivered: sum(rows, (r) => Number(r.qty19) + Number(r.qty12)), revenue: sum(rows, (r) => r.totalAmount) };
    }).sort((a, b) => b.revenue - a.revenue).slice(0, 5);
  }, [customers, deliveries]);

  const topRiders = useMemo(() => {
    return riders.map((r) => {
      const rows = deliveries.filter((d) => d.riderId === r.id && d.status === 'Delivered');
      return { ...r, completed: rows.length, litres: sum(rows, (d) => d.totalLitres) };
    }).sort((a, b) => b.completed - a.completed).slice(0, 5);
  }, [riders, deliveries]);

  const outstandingCustomers = useMemo(() => {
    return customers.map((c) => ({ ...c, balance: getCustomerBalance(c, deliveries, payments) }))
      .filter((c) => c.balance > 0)
      .sort((a, b) => b.balance - a.balance)
      .slice(0, 5);
  }, [customers, deliveries, payments]);

  const lowInventory = useMemo(() => {
    const alerts = [];
    inventory.forEach((i) => {
      if (Number(i.fullAvailable) < 30) alerts.push(`${i.size} full cans are low (${i.fullAvailable} available).`);
      if (Number(i.emptyAvailable) < 20) alerts.push(`${i.size} empty cans stock is low (${i.emptyAvailable} available).`);
      if (Number(i.damaged) > 5) alerts.push(`${i.size} damaged cans need attention (${i.damaged}).`);
    });
    return alerts;
  }, [inventory]);

  const statCards = [
    { title: 'Total Customers', value: formatNumber(stats.totalCustomers), subtitle: 'Active customer accounts', icon: <PeopleAltRoundedIcon />, color: 'primary', onClick: '/customers' },
    { title: 'Active Riders', value: formatNumber(stats.activeRiders), subtitle: 'Currently active riders', icon: <LocalShippingRoundedIcon />, color: 'secondary', onClick: '/riders' },
    { title: "Today's Deliveries", value: formatNumber(deliveries.filter((d) => d.status === 'Delivered' && dayjs(d.date).isSame(dayjs(), 'day')).length), subtitle: 'Completed today', icon: <AssignmentTurnedInRoundedIcon />, color: 'success', onClick: '/deliveries' },
    { title: '19L Cans Delivered', value: formatNumber(stats.delivered19), subtitle: 'In selected period', icon: <WaterDropRoundedIcon />, color: 'primary' },
    { title: '12L Cans Delivered', value: formatNumber(stats.delivered12), subtitle: 'In selected period', icon: <WaterDropRoundedIcon />, color: 'info' },
    { title: 'Empty Cans Returned', value: formatNumber(stats.emptyReturned19 + stats.emptyReturned12), subtitle: `19L: ${stats.emptyReturned19} • 12L: ${stats.emptyReturned12}`, icon: <Inventory2RoundedIcon />, color: 'secondary' },
    { title: 'Total Litres Supplied', value: `${formatNumber(stats.totalLitres)} L`, subtitle: 'Delivered volume', icon: <WaterDropRoundedIcon />, color: 'info' },
    { title: 'Total Collection', value: formatCurrency(channelSummary.collected), subtitle: 'After refunds', icon: <PaymentsRoundedIcon />, color: 'success', onClick: '/payments' },
    { title: 'Total Refunds', value: formatCurrency(channelSummary.refunded), subtitle: 'Money returned in selected period', icon: <ReceiptLongRoundedIcon />, color: 'warning', onClick: '/payments' },
    { title: 'Outstanding Balance', value: formatCurrency(stats.outstanding), subtitle: 'All-time receivables', icon: <AccountBalanceWalletRoundedIcon />, color: 'warning' },
    { title: 'Billed Revenue', value: formatCurrency(stats.revenue), subtitle: 'Completed deliveries and pickups', icon: <TrendingUpRoundedIcon />, color: 'primary' },
    { title: 'Expenses', value: formatCurrency(stats.expenses), subtitle: 'Period expenses', icon: <ReceiptLongRoundedIcon />, color: 'error', onClick: '/expenses' },
    { title: 'Net Profit', value: formatCurrency(stats.netProfit), subtitle: 'Revenue minus expenses', icon: <SavingsRoundedIcon />, color: stats.netProfit >= 0 ? 'success' : 'error', onClick: '/reports' },
  ];

  const keyMetrics = ['Total Collection', 'Billed Revenue', 'Net Profit', "Today's Deliveries"];
  const primaryCards = keyMetrics.map((title) => statCards.find((card) => card.title === title));
  const otherCards = statCards.filter((card) => !keyMetrics.includes(card.title));
  const renderStat = (card) => card.onClick
    ? <Link href={card.onClick} className="water-metric-link"><StatCard {...card} /></Link>
    : <StatCard {...card} />;

  return (
    <Box>
      <PageHeader
        title="Business Overview" eyebrow="Operations dashboard" featured
        subtitle={`Track deliveries, collections, inventory and profitability for ${settings.companyName || 'Pure Water Management'}.`}
        action={
          <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap" }}>
            <Button variant="outlined" sx={{ color: "#d9fcf5", borderColor: "#88c8ca" }} onClick={() => router.push('/deliveries')}>View Deliveries</Button>
            <Button variant="contained" startIcon={<AddRoundedIcon />} onClick={() => router.push('/deliveries?new=1')}>New Delivery</Button>
          </Stack>
        }
      />

      <Card sx={{ mb: 3 }}>
        <CardContent sx={{ py: 2, '&:last-child': { pb: 2 } }}>
          <Stack direction={{ xs: 'column', lg: 'row' }} spacing={2} alignItems={{ lg: 'center' }} justifyContent="space-between">
            <Box>
              <Typography variant="subtitle2" sx={{ mb: 1 }}>Date Range</Typography>
              <ToggleButtonGroup size="small" value={preset} exclusive onChange={(_, v) => v && setPreset(v)} sx={{ flexWrap: 'wrap' }}>
                <ToggleButton value="today">Today</ToggleButton>
                <ToggleButton value="yesterday">Yesterday</ToggleButton>
                <ToggleButton value="last7">Last 7 Days</ToggleButton>
                <ToggleButton value="thisMonth">This Month</ToggleButton>
                <ToggleButton value="lastMonth">Last Month</ToggleButton>
                <ToggleButton value="custom">Custom</ToggleButton>
              </ToggleButtonGroup>
            </Box>
            {preset === 'custom' && (
              <Stack direction="row" spacing={1.5}>
                <TextField label="From" type="date" size="small" value={customStart} onChange={(e) => setCustomStart(e.target.value)} InputLabelProps={{ shrink: true }} />
                <TextField label="To" type="date" size="small" value={customEnd} onChange={(e) => setCustomEnd(e.target.value)} InputLabelProps={{ shrink: true }} />
              </Stack>
            )}
            <Typography variant="body2" color="text.secondary">
              Showing: {range.start ? formatDate(range.start) : 'Start'} to {range.end ? formatDate(range.end) : 'End'}
            </Typography>
          </Stack>
        </CardContent>
      </Card>

      <section aria-label="Key metrics" className="water-overview-primary">
        {primaryCards.map((card) => <div key={card.title} className="min-w-0">{renderStat(card)}</div>)}
      </section>

      <CollectionBreakdown summary={channelSummary} />

      <section className="water-hover-panel mb-5 rounded-2xl border border-[var(--water-border)] bg-[var(--water-paper)] p-4" aria-label="Customer pickups">
        <h2 className="mb-3 text-lg font-bold">Customer pickups / selected period</h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
          {[['12L cans', formatNumber(pickup12)], ['19L cans', formatNumber(pickup19)], ['Water handed over', formatNumber(pickup12 * 12 + pickup19 * 19) + ' L'], ['Pickup collection', formatCurrency(pickupCollection)], ['Recorded pickup costs', formatCurrency(pickupCosts)], ['Pickup revenue less direct costs', formatCurrency(pickupRevenue - pickupCosts)]].map(([label,value]) => <div key={label} className="rounded-xl bg-[var(--water-hover)] p-3"><p className="text-xs text-[var(--water-muted)]">{label}</p><p className="mt-1 text-lg font-bold">{value}</p></div>)}
        </div>
        <p className="mt-2 text-xs text-[var(--water-muted)]">Pickup payments are included in Total Collection. Recorded pickup costs are included in Expenses and overall Net Profit.</p>
      </section>
      <Grid container spacing={2.25}>
        {otherCards.map((card) => (
          <Grid key={card.title} size={{ xs: 12, sm: 6, md: 4, xl: 3 }}>
            {renderStat(card)}
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={2.25} sx={{ mt: 0.5 }}>
        <Grid size={{ xs: 12, xl: 8 }}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 0.5 }}>Daily Water Delivery</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>Litres supplied over the selected period.</Typography>
              <Box sx={{ width: '100%', height: 320 }}>
                <ResponsiveContainer>
                  <LineChart data={dailyDeliveryData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#dbe6f0" />
                    <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="litres" name="Litres" stroke="#1e6fbf" strokeWidth={2.5} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, xl: 4 }}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 0.5 }}>19L vs 12L Comparison</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>Delivered and empty returned in selected period.</Typography>
              <Box sx={{ width: '100%', height: 320 }}>
                <ResponsiveContainer>
                  <BarChart data={canComparisonData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#dbe6f0" />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="delivered" name="Delivered" fill="#1e6fbf" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="returned" name="Empty Returned" fill="#0f9d8a" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, xl: 8 }}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 0.5 }}>Monthly Revenue vs Expenses</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>Last 6 months financial performance.</Typography>
              <Box sx={{ width: '100%', height: 320 }}>
                <ResponsiveContainer>
                  <BarChart data={monthlyFinanceData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#dbe6f0" />
                    <XAxis dataKey="month" />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip formatter={(v) => formatCurrency(v)} />
                    <Legend />
                    <Bar dataKey="revenue" name="Revenue" fill="#1e6fbf" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="expenses" name="Expenses" fill="#e09b2d" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="profit" name="Net Profit" fill="#0f9d8a" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, xl: 4 }}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 0.5 }}>Payment Collection Trend</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>Cash/transfer collections in selected period.</Typography>
              <Box sx={{ width: '100%', height: 320 }}>
                <ResponsiveContainer>
                  <LineChart data={paymentTrend}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#dbe6f0" />
                    <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip formatter={(v) => formatCurrency(v)} />
                    <Line type="monotone" dataKey="amount" name="Collection" stroke="#0f9d8a" strokeWidth={2.5} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 0.5 }}>Daily Empty Can Return</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>Returned cans by type.</Typography>
              <Box sx={{ width: '100%', height: 280 }}>
                <ResponsiveContainer>
                  <BarChart data={dailyDeliveryData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#dbe6f0" />
                    <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="empty19" name="19L Returned" fill="#1e6fbf" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="empty12" name="12L Returned" fill="#7a6ff0" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 0.5 }}>Rider Performance</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>Completed deliveries in selected period.</Typography>
              <Box sx={{ width: '100%', height: 280 }}>
                <ResponsiveContainer>
                  <BarChart data={riderPerformance} layout="vertical" margin={{ left: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#dbe6f0" />
                    <XAxis type="number" />
                    <YAxis dataKey="name" type="category" tick={{ fontSize: 12 }} width={70} />
                    <Tooltip />
                    <Bar dataKey="deliveries" name="Deliveries" fill="#0f9d8a" radius={[0, 6, 6, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Grid container spacing={2.25} sx={{ mt: 0.5 }}>
        <Grid size={{ xs: 12, xl: 7 }}>
          <Card>
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                <Box>
                  <Typography variant="h6">Recent Deliveries</Typography>
                  <Typography variant="body2" color="text.secondary">Latest delivery activity across the business.</Typography>
                </Box>
                <Button size="small" onClick={() => router.push('/deliveries')}>View all</Button>
              </Stack>
              <Box sx={{ overflowX: 'auto' }}>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>ID</TableCell>
                      <TableCell>Date</TableCell>
                      <TableCell>Customer</TableCell>
                      <TableCell>Rider</TableCell>
                      <TableCell align="right">Amount</TableCell>
                      <TableCell>Status</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {recentDeliveries.map((d) => (
                      <TableRow key={d.id} hover>
                        <TableCell sx={{ fontWeight: 600 }}>{d.id}</TableCell>
                        <TableCell>{formatDate(d.date)}</TableCell>
                        <TableCell>{customers.find((c) => c.id === d.customerId)?.name || '-'}</TableCell>
                        <TableCell>{riders.find((r) => r.id === d.riderId)?.name || '-'}</TableCell>
                        <TableCell align="right">{formatCurrency(d.totalAmount)}</TableCell>
                        <TableCell><StatusChip status={d.status} /></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, xl: 5 }}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                <Box>
                  <Typography variant="h6">Recent Payments</Typography>
                  <Typography variant="body2" color="text.secondary">Latest collections received.</Typography>
                </Box>
                <Button size="small" onClick={() => router.push('/payments')}>View all</Button>
              </Stack>
              <Stack spacing={1.5}>
                {recentPayments.map((p) => {
                  const c = customers.find((x) => x.id === p.customerId);
                  return (
                    <Box key={p.id} sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, p: 1.25, borderRadius: 2, bgcolor: 'action.hover' }}>
                      <Box sx={{ minWidth: 0 }}>
                        <Typography variant="body2" sx={{ fontWeight: 600 }} noWrap>{c?.name || p.customerId}</Typography>
                        <Typography variant="caption" color="text.secondary">{formatDate(p.date)} • {p.method}</Typography>
                      </Box>
                      <Typography variant="body2" sx={{ fontWeight: 700, color: 'success.main' }}>{formatCurrency(p.amount)}</Typography>
                    </Box>
                  );
                })}
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 6, xl: 4 }}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 0.5 }}>Top Customers</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>By delivered revenue.</Typography>
              <Stack spacing={1.25}>
                {topCustomers.map((c, i) => (
                  <Box key={c.id} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}>
                      <Box sx={{ width: 28, height: 28, borderRadius: 1.5, bgcolor: (t) => alpha(t.palette.primary.main, 0.1), color: 'primary.main', display: 'grid', placeItems: 'center', fontSize: 12, fontWeight: 700 }}>{i + 1}</Box>
                      <Box sx={{ minWidth: 0 }}>
                        <Typography variant="body2" sx={{ fontWeight: 600 }} noWrap>{c.name}</Typography>
                        <Typography variant="caption" color="text.secondary">{c.delivered} cans delivered</Typography>
                      </Box>
                    </Box>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>{formatCurrency(c.revenue)}</Typography>
                  </Box>
                ))}
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 6, xl: 4 }}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 0.5 }}>Top Performing Riders</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>By completed deliveries.</Typography>
              <Stack spacing={1.25}>
                {topRiders.map((r) => (
                  <Box key={r.id} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
                    <Box sx={{ minWidth: 0 }}>
                      <Typography variant="body2" sx={{ fontWeight: 600 }} noWrap>{r.name}</Typography>
                      <Typography variant="caption" color="text.secondary">{formatNumber(r.litres)} litres supplied</Typography>
                    </Box>
                    <Chip label={`${r.completed} deliveries`} size="small" color="primary" variant="outlined" />
                  </Box>
                ))}
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 6, xl: 4 }}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 0.5 }}>Outstanding Customer Balances</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>Customers with pending dues.</Typography>
              <Stack spacing={1.25}>
                {outstandingCustomers.length === 0 ? <Typography variant="body2" color="text.secondary">No outstanding balances.</Typography> : outstandingCustomers.map((c) => (
                  <Box key={c.id} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
                    <Box sx={{ minWidth: 0 }}>
                      <Typography variant="body2" sx={{ fontWeight: 600 }} noWrap>{c.name}</Typography>
                      <Typography variant="caption" color="text.secondary">{c.area}</Typography>
                    </Box>
                    <Typography variant="body2" sx={{ fontWeight: 700, color: 'warning.main' }}>{formatCurrency(c.balance)}</Typography>
                  </Box>
                ))}
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 6, xl: 6 }}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 0.5 }}>Low Inventory Alerts</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>Stock items that need attention.</Typography>
              <Stack spacing={1.25}>
                {lowInventory.length === 0 ? <Typography variant="body2" color="text.secondary">Inventory levels look healthy.</Typography> : lowInventory.map((msg, i) => (
                  <Box key={i} sx={{ display: 'flex', gap: 1.25, alignItems: 'flex-start', p: 1.25, borderRadius: 2, bgcolor: (t) => alpha(t.palette.warning.main, 0.08) }}>
                    <WarningAmberRoundedIcon color="warning" fontSize="small" sx={{ mt: 0.2 }} />
                    <Typography variant="body2">{msg}</Typography>
                  </Box>
                ))}
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 6, xl: 6 }}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                <Box>
                  <Typography variant="h6">Recent Expenses</Typography>
                  <Typography variant="body2" color="text.secondary">Latest business spending.</Typography>
                </Box>
                <Button size="small" onClick={() => router.push('/expenses')}>View all</Button>
              </Stack>
              <Stack spacing={1.25}>
                {recentExpenses.map((e) => (
                  <Box key={e.id} sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
                    <Box sx={{ minWidth: 0 }}>
                      <Typography variant="body2" sx={{ fontWeight: 600 }} noWrap>{e.title}</Typography>
                      <Typography variant="caption" color="text.secondary">{formatDate(e.date)} • {e.category}</Typography>
                    </Box>
                    <Typography variant="body2" sx={{ fontWeight: 700, color: 'error.main' }}>{formatCurrency(e.amount)}</Typography>
                  </Box>
                ))}
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
