import { useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Box, Button, Card, CardContent, Chip, Grid, Stack, Table, TableBody, TableCell, TableHead, TableRow, Typography, Divider } from '../../components/tailwind/ui';
import { ArrowBackRoundedIcon } from '../../components/tailwind/icons';
import { PersonRoundedIcon } from '../../components/tailwind/icons';
import PageHeader from '../../components/common/PageHeader';
import StatCard from '../../components/common/StatCard';
import StatusChip from '../../components/common/StatusChip';
import { useAppData } from '../../context/AppDataContext';
import { formatCurrency, formatDate, formatDateTime, formatNumber } from '../../utils/formatters';
import { getCustomerBalance, getCustomerCanStats, getCustomerBilled, getCustomerPaid } from '../../utils/calculations';
import dayjs from 'dayjs';
import { WaterDropRoundedIcon } from '../../components/tailwind/icons';
import { Inventory2RoundedIcon } from '../../components/tailwind/icons';
import { AccountBalanceWalletRoundedIcon } from '../../components/tailwind/icons';
import { ReceiptLongRoundedIcon } from '../../components/tailwind/icons';

export default function CustomerDetailsPage() {
  const { id } = useParams();
  const router = useRouter();
  const { customers, deliveries, payments, riders } = useAppData();
  const customer = customers.find((c) => c.id === id);

  const stats = useMemo(() => customer ? getCustomerCanStats(customer.id, deliveries) : null, [customer, deliveries]);
  const balance = useMemo(() => customer ? getCustomerBalance(customer, deliveries, payments) : 0, [customer, deliveries, payments]);
  const billed = useMemo(() => customer ? getCustomerBilled(customer.id, deliveries) : 0, [customer, deliveries]);
  const paid = useMemo(() => customer ? getCustomerPaid(customer.id, payments) : 0, [customer, payments]);

  const customerDeliveries = useMemo(() => deliveries.filter((d) => d.customerId === id).sort((a, b) => dayjs(b.date).valueOf() - dayjs(a.date).valueOf()), [deliveries, id]);
  const customerPayments = useMemo(() => payments.filter((p) => p.customerId === id).sort((a, b) => dayjs(b.date).valueOf() - dayjs(a.date).valueOf()), [payments, id]);

  const ledger = useMemo(() => {
    if (!customer) return [];
    const entries = [];
    const opening = Number(customer.openingBalance || 0);
    entries.push({ date: customer.registrationDate || dayjs().format('YYYY-MM-DD'), description: 'Opening balance', debit: opening > 0 ? opening : 0, credit: opening < 0 ? Math.abs(opening) : 0, ref: '-' });

    deliveries.filter((d) => d.customerId === id && d.status === 'Delivered').forEach((d) => {
      entries.push({ date: d.date, description: `Delivery ${d.id} (${d.qty19}x19L, ${d.qty12}x12L)`, debit: Number(d.totalAmount || 0), credit: 0, ref: d.id });
    });
    payments.filter((p) => p.customerId === id).forEach((p) => {
      const amount = Number(p.amount || 0);
      const isRefund = amount < 0;
      entries.push({ date: p.date, description: (isRefund ? 'Refund ' : 'Payment ') + p.id + ' (' + p.method + ')', debit: isRefund ? -amount : 0, credit: isRefund ? 0 : amount, ref: p.reference || p.id });
    });

    entries.sort((a, b) => dayjs(a.date).valueOf() - dayjs(b.date).valueOf());
    let running = 0;
    return entries.map((e) => {
      running += Number(e.debit || 0) - Number(e.credit || 0);
      return { ...e, balance: running };
    });
  }, [customer, deliveries, payments, id]);

  if (!customer) {
    return (
      <Box>
        <PageHeader title="Customer Not Found" subtitle="The requested customer record does not exist." action={<Button startIcon={<ArrowBackRoundedIcon />} onClick={() => router.push('/customers')}>Back to Customers</Button>} />
      </Box>
    );
  }

  return (
    <Box>
      <PageHeader
        title={customer.name}
        subtitle={`${customer.id} • ${customer.area} • Registered ${formatDate(customer.registrationDate)}`}
        breadcrumbs={[{ label: 'Customers', to: '/customers' }, { label: customer.name }]}
        action={<Button startIcon={<ArrowBackRoundedIcon />} onClick={() => router.push('/customers')}>Back</Button>}
      />

      <Grid container spacing={2.25}>
        <Grid size={{ xs: 12, md: 4, xl: 3 }}>
          <StatCard title="19L Cans Received" value={formatNumber(stats.delivered19)} subtitle={`Returned: ${stats.returned19} • Outstanding: ${stats.outstanding19}`} icon={<WaterDropRoundedIcon />} color="primary" />
        </Grid>
        <Grid size={{ xs: 12, md: 4, xl: 3 }}>
          <StatCard title="12L Cans Received" value={formatNumber(stats.delivered12)} subtitle={`Returned: ${stats.returned12} • Outstanding: ${stats.outstanding12}`} icon={<WaterDropRoundedIcon />} color="info" />
        </Grid>
        <Grid size={{ xs: 12, md: 4, xl: 3 }}>
          <StatCard title="Total Billed" value={formatCurrency(billed)} subtitle={`Paid: ${formatCurrency(paid)}`} icon={<ReceiptLongRoundedIcon />} color="secondary" />
        </Grid>
        <Grid size={{ xs: 12, md: 4, xl: 3 }}>
          <StatCard title={balance < 0 ? "Available Credit" : "Outstanding Balance"} value={formatCurrency(Math.abs(balance))} subtitle={balance > 0 ? 'Amount due from customer' : balance < 0 ? 'Advance balance' : 'No dues'} icon={<AccountBalanceWalletRoundedIcon />} color={balance > 0 ? 'warning' : 'success'} />
        </Grid>
      </Grid>

      <Grid container spacing={2.25} sx={{ mt: 0.5 }}>
        <Grid size={{ xs: 12, lg: 4 }}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2 }}>Customer Overview</Typography>
              <Stack spacing={1.25}>
                <InfoRow label="Name" value={customer.name} />
                <InfoRow label="Phone" value={customer.phone} />
                <InfoRow label="Alternate Phone" value={customer.altPhone || '-'} />
                <InfoRow label="Address" value={customer.address} />
                <InfoRow label="Area" value={customer.area} />
                <InfoRow label="Status" value={<StatusChip status={customer.status} />} />
                <InfoRow label="Registration Date" value={formatDate(customer.registrationDate)} />
                <InfoRow label="Notes" value={customer.notes || '-'} />
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, lg: 8 }}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 0.5 }}>Delivery History</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>All deliveries for this customer.</Typography>
              <Box sx={{ overflowX: 'auto' }}>
                <Table size="small" sx={{ minWidth: 900 }}>
                  <TableHead>
                    <TableRow>
                      <TableCell>Date</TableCell>
                      <TableCell>Order ID</TableCell>
                    <TableCell>Fulfillment</TableCell>
                      <TableCell align="right">19L</TableCell>
                      <TableCell align="right">12L</TableCell>
                      <TableCell align="right">19L Empty</TableCell>
                      <TableCell align="right">12L Empty</TableCell>
                      <TableCell align="right">Litres</TableCell>
                      <TableCell align="right">Amount</TableCell>
                      <TableCell>Status</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {customerDeliveries.length === 0 ? (
                      <TableRow><TableCell colSpan={10}><Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>No deliveries yet.</Typography></TableCell></TableRow>
                    ) : customerDeliveries.map((d) => (
                      <TableRow key={d.id} hover>
                        <TableCell>{formatDate(d.date)}</TableCell>
                        <TableCell>{d.id}</TableCell>
                      <TableCell>{d.fulfillment === 'Pickup' ? 'Customer pickup' : riders.find((r) => r.id === d.riderId)?.name || '-'}</TableCell>
                        <TableCell align="right">{d.qty19}</TableCell>
                        <TableCell align="right">{d.qty12}</TableCell>
                        <TableCell align="right">{d.emptyReturn19}</TableCell>
                        <TableCell align="right">{d.emptyReturn12}</TableCell>
                        <TableCell align="right">{d.totalLitres} L</TableCell>
                        <TableCell align="right">{formatCurrency(d.totalAmount)}{d.creditApplied > 0 && <small className="block text-[var(--water-muted)]">Prior credit {formatCurrency(d.creditApplied)} · Bill after credit {formatCurrency(d.amountDueAfterCredit)}</small>}</TableCell>
                        <TableCell><StatusChip status={d.voidedAt ? "Voided" : d.status} /></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, lg: 5 }}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 0.5 }}>Payment History</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>Payments received from this customer.</Typography>
              <Box sx={{ overflowX: 'auto' }}>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Date</TableCell>
                      <TableCell>Method</TableCell>
                      <TableCell align="right">Amount</TableCell>
                      <TableCell>Reference</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {customerPayments.length === 0 ? (
                      <TableRow><TableCell colSpan={4}><Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>No payments recorded.</Typography></TableCell></TableRow>
                    ) : customerPayments.map((p) => (
                      <TableRow key={p.id} hover>
                        <TableCell>{formatDate(p.date)}</TableCell>
                        <TableCell>{Number(p.amount) < 0 ? "Refund · " + p.method : p.method}</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 600, color: 'success.main' }}>{formatCurrency(p.amount)}</TableCell>
                        <TableCell>{p.reference || '-'}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, lg: 7 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 0.5 }}>Customer Ledger</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>Chronological account statement with running balance.</Typography>
              <Box sx={{ overflowX: 'auto' }}>
                <Table size="small" sx={{ minWidth: 700 }}>
                  <TableHead>
                    <TableRow>
                      <TableCell>Date</TableCell>
                      <TableCell>Description</TableCell>
                      <TableCell align="right">Debit (Charge)</TableCell>
                      <TableCell align="right">Credit (Payment)</TableCell>
                      <TableCell align="right">Running Balance</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {ledger.map((row, idx) => (
                      <TableRow key={idx} hover>
                        <TableCell>{formatDate(row.date)}</TableCell>
                        <TableCell>{row.description}</TableCell>
                        <TableCell align="right">{row.debit ? formatCurrency(row.debit) : '-'}</TableCell>
                        <TableCell align="right" sx={{ color: row.credit ? 'success.main' : 'text.secondary' }}>{row.credit ? formatCurrency(row.credit) : '-'}</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700, color: row.balance > 0 ? 'warning.main' : row.balance < 0 ? 'success.main' : 'text.primary' }}>{formatCurrency(row.balance)}</TableCell>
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

function InfoRow({ label, value }) {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, borderBottom: '1px solid', borderColor: 'divider', pb: 1 }}>
      <Typography variant="body2" color="text.secondary">{label}</Typography>
      <Typography variant="body2" sx={{ fontWeight: 500, textAlign: 'right' }}>{value}</Typography>
    </Box>
  );
}
