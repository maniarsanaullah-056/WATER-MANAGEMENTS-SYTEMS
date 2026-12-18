import { useMemo, useState } from 'react';
import {
  Box, Button, Card, CardContent, Grid, MenuItem, Stack, Tab, Tabs, Table, TableBody, TableCell, TableHead, TableRow, TextField, Typography,
} from '../../components/tailwind/ui';
import { PrintRoundedIcon } from '../../components/tailwind/icons';
import { DownloadRoundedIcon } from '../../components/tailwind/icons';
import CollectionBreakdown from '../../components/common/CollectionBreakdown';
import { summarizePaymentChannels } from '../../utils/paymentChannels';
import PageHeader from '../../components/common/PageHeader';
import { useAppData } from '../../context/AppDataContext';
import { formatCurrency, formatDate, formatNumber } from '../../utils/formatters';
import { getPresetRange, inDateRange } from '../../utils/dateHelpers';
import { getCustomerBalance, sum } from '../../utils/calculations';
import dayjs from 'dayjs';

function downloadCSV(filename, rows) {
  if (!rows.length) return;
  const headers = Object.keys(rows[0]);
  const escape = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const csv = [headers.join(','), ...rows.map((r) => headers.map((h) => escape(r[h])).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function ReportsPage() {
  const { customers, riders, deliveries, payments, expenses, inventory, stockMovements } = useAppData();
  const [tab, setTab] = useState(0);
  const [preset, setPreset] = useState('thisMonth');
  const [start, setStart] = useState(dayjs().startOf('month').format('YYYY-MM-DD'));
  const [end, setEnd] = useState(dayjs().format('YYYY-MM-DD'));

  const range = useMemo(() => preset === 'custom' ? { start, end } : getPresetRange(preset), [preset, start, end]);

  const filteredDeliveries = useMemo(() => deliveries.filter((d) => inDateRange(d.date, range.start, range.end)), [deliveries, range]);
  const completed = useMemo(() => filteredDeliveries.filter((d) => d.status === 'Delivered'), [filteredDeliveries]);
  const filteredPayments = useMemo(() => payments.filter((p) => inDateRange(p.date, range.start, range.end)), [payments, range]);
  const filteredExpenses = useMemo(() => expenses.filter((e) => inDateRange(e.date, range.start, range.end)), [expenses, range]);
  const filteredMovements = useMemo(() => stockMovements.filter((m) => inDateRange(m.date, range.start, range.end)), [stockMovements, range]);

  const deliverySummary = {
    count: completed.length,
    qty19: sum(completed, (d) => d.qty19),
    qty12: sum(completed, (d) => d.qty12),
    ret19: sum(completed, (d) => d.emptyReturn19),
    ret12: sum(completed, (d) => d.emptyReturn12),
    litres: sum(completed, (d) => d.totalLitres),
    amount: sum(completed, (d) => d.totalAmount),
  };

  const channelSummary = useMemo(() => summarizePaymentChannels(filteredPayments, filteredExpenses), [filteredPayments, filteredExpenses]);

  const financial = {
    revenue: sum(completed, (d) => d.totalAmount),
    collection: channelSummary.collected,
    expenses: channelSummary.spent,
  };
  financial.profit = financial.revenue - financial.expenses;
  financial.outstanding = customers.reduce((acc, c) => { const b = getCustomerBalance(c, deliveries, payments); return acc + (b > 0 ? b : 0); }, 0);

  const customerReport = customers.map((c) => {
    const rows = completed.filter((d) => d.customerId === c.id);
    const balance = getCustomerBalance(c, deliveries, payments);
    return { id: c.id, name: c.name, area: c.area, deliveries: rows.length, qty19: sum(rows, (r) => r.qty19), qty12: sum(rows, (r) => r.qty12), litres: sum(rows, (r) => r.totalLitres), amount: sum(rows, (r) => r.totalAmount), balance };
  }).filter((r) => r.deliveries > 0 || r.balance !== 0);

  const riderReport = riders.map((r) => {
    const rows = completed.filter((d) => d.riderId === r.id);
    return { id: r.id, name: r.name, deliveries: rows.length, qty19: sum(rows, (d) => d.qty19), qty12: sum(rows, (d) => d.qty12), empty: sum(rows, (d) => Number(d.emptyReturn19) + Number(d.emptyReturn12)), litres: sum(rows, (d) => d.totalLitres), amount: sum(rows, (d) => d.totalAmount) };
  });

  const exportCurrent = () => {
    if (tab === 0) {
      downloadCSV('delivery-report.csv', filteredDeliveries.map((d) => ({ id: d.id, date: formatDate(d.date), customer: customers.find(c=>c.id===d.customerId)?.name || '', rider: riders.find(r=>r.id===d.riderId)?.name || '', qty19: d.qty19, qty12: d.qty12, empty19: d.emptyReturn19, empty12: d.emptyReturn12, litres: d.totalLitres, amount: d.totalAmount, status: d.status })));
    } else if (tab === 1) {
      downloadCSV('financial-report.csv', [
        { metric: 'Revenue (Completed Deliveries)', amount: financial.revenue },
        { metric: 'Total Collection', amount: financial.collection },
        { metric: 'Refunds Paid', amount: channelSummary.refunded },
        { metric: 'Net Money Movement', amount: channelSummary.movement },
        ...channelSummary.channels.flatMap((c) => [
          { metric: c.label + ' Collected', amount: c.collected },
          { metric: c.label + ' Refunds Paid', amount: c.refunded },
          { metric: c.label + ' Expenses Paid', amount: c.spent },
          { metric: c.label + ' Net Movement', amount: c.movement },
        ]),
        { metric: 'Outstanding Receivables', amount: financial.outstanding },
        { metric: 'Expenses', amount: financial.expenses },
        { metric: 'Net Profit', amount: financial.profit },
      ]);
    } else if (tab === 2) {
      downloadCSV('inventory-report.csv', inventory.map((i) => ({ size: i.size, totalFull: i.totalFull, totalEmpty: i.totalEmpty, fullAvailable: i.fullAvailable, emptyAvailable: i.emptyAvailable, withRiders: i.withRiders, damaged: i.damaged, missing: i.missing })));
    } else {
      downloadCSV('stock-movements.csv', filteredMovements.map((m) => ({ id: m.id, date: formatDate(m.date), canSize: m.canSize, type: m.type, quantity: m.quantity, reference: m.reference, relatedName: m.relatedName, notes: m.notes })));
    }
  };

  return (
    <Box>
      <PageHeader
        title="Reports & Analytics"
        subtitle="Generate delivery, financial and inventory reports for the selected period."
        action={<Stack direction="row" spacing={1}><Button variant="outlined" startIcon={<DownloadRoundedIcon />} onClick={exportCurrent}>Export Excel (CSV)</Button><Button variant="contained" startIcon={<PrintRoundedIcon />} onClick={() => window.print()}>Print / Save PDF</Button></Stack>}
      />

      <Card sx={{ mb: 2.5 }}>
        <CardContent sx={{ pb: 2.25, '&:last-child': { pb: 2.25 } }}>
          <Grid container spacing={2} alignItems="center">
            <Grid size={{ xs: 12, sm: 4, md: 3 }}>
              <TextField select fullWidth size="small" label="Date Range" value={preset} onChange={(e) => setPreset(e.target.value)}>
                <MenuItem value="today">Today</MenuItem>
                <MenuItem value="yesterday">Yesterday</MenuItem>
                <MenuItem value="last7">Last 7 Days</MenuItem>
                <MenuItem value="thisMonth">This Month</MenuItem>
                <MenuItem value="lastMonth">Last Month</MenuItem>
                <MenuItem value="custom">Custom</MenuItem>
              </TextField>
            </Grid>
            {preset === 'custom' && (
              <>
                <Grid size={{ xs: 6, sm: 4, md: 2.5 }}><TextField fullWidth size="small" type="date" label="From" value={start} onChange={(e) => setStart(e.target.value)} InputLabelProps={{ shrink: true }} /></Grid>
                <Grid size={{ xs: 6, sm: 4, md: 2.5 }}><TextField fullWidth size="small" type="date" label="To" value={end} onChange={(e) => setEnd(e.target.value)} InputLabelProps={{ shrink: true }} /></Grid>
              </>
            )}
            <Grid size={{ xs: 12, md: 'auto' }}>
              <Typography variant="body2" color="text.secondary">Period: {range.start ? formatDate(range.start) : 'Start'} — {range.end ? formatDate(range.end) : 'End'}</Typography>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Grid container spacing={2.25} sx={{ mb: 2.5 }}>
        {[
          ['Revenue', formatCurrency(financial.revenue), 'Completed delivery sales'],
          ['Collections', formatCurrency(financial.collection), 'Payments received'],
          ['Outstanding', formatCurrency(financial.outstanding), 'Current receivables'],
          ['Expenses', formatCurrency(financial.expenses), 'Period expenses'],
          ['Net Profit', formatCurrency(financial.profit), 'Revenue - expenses'],
        ].map(([label, value, sub]) => (
          <Grid key={label} size={{ xs: 12, sm: 6, md: 2.4 }}>
            <Card><CardContent><Typography variant="body2" color="text.secondary">{label}</Typography><Typography variant="h6" sx={{ mt: 0.5 }}>{value}</Typography><Typography variant="caption" color="text.secondary">{sub}</Typography></CardContent></Card>
          </Grid>
        ))}
      </Grid>

      <Card>
        <Tabs value={tab} onChange={(_, v) => setTab(v)} variant="scrollable" scrollButtons="auto" sx={{ px: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
          <Tab label="Delivery Reports" />
          <Tab label="Financial Reports" />
          <Tab label="Inventory Reports" />
          <Tab label="Stock Movements" />
        </Tabs>
        <CardContent>
          {tab === 0 && (
            <Box>
              <Typography variant="h6" sx={{ mb: 1 }}>Delivery Summary</Typography>
              <Stack direction="row" spacing={2} flexWrap="wrap" useFlexGap sx={{ mb: 2 }}>
                <Typography variant="body2"><b>Completed:</b> {deliverySummary.count}</Typography>
                <Typography variant="body2"><b>19L Delivered:</b> {deliverySummary.qty19}</Typography>
                <Typography variant="body2"><b>12L Delivered:</b> {deliverySummary.qty12}</Typography>
                <Typography variant="body2"><b>19L Returned:</b> {deliverySummary.ret19}</Typography>
                <Typography variant="body2"><b>12L Returned:</b> {deliverySummary.ret12}</Typography>
                <Typography variant="body2"><b>Total Litres:</b> {formatNumber(deliverySummary.litres)} L</Typography>
                <Typography variant="body2"><b>Amount:</b> {formatCurrency(deliverySummary.amount)}</Typography>
              </Stack>

              <Typography variant="subtitle1" sx={{ mt: 2, mb: 1 }}>Customer-wise Delivery Report</Typography>
              <Box sx={{ overflowX: 'auto', mb: 3 }}>
                <Table size="small" sx={{ minWidth: 900 }}>
                  <TableHead><TableRow><TableCell>Customer</TableCell><TableCell>Area</TableCell><TableCell align="right">Deliveries</TableCell><TableCell align="right">19L</TableCell><TableCell align="right">12L</TableCell><TableCell align="right">Litres</TableCell><TableCell align="right">Amount</TableCell><TableCell align="right">Balance</TableCell></TableRow></TableHead>
                  <TableBody>
                    {customerReport.map((r) => (<TableRow key={r.id} hover><TableCell>{r.name}</TableCell><TableCell>{r.area}</TableCell><TableCell align="right">{r.deliveries}</TableCell><TableCell align="right">{r.qty19}</TableCell><TableCell align="right">{r.qty12}</TableCell><TableCell align="right">{formatNumber(r.litres)}</TableCell><TableCell align="right">{formatCurrency(r.amount)}</TableCell><TableCell align="right" sx={{ color: r.balance > 0 ? 'warning.main' : 'text.primary', fontWeight: 600 }}>{formatCurrency(r.balance)}</TableCell></TableRow>))}
                  </TableBody>
                </Table>
              </Box>

              <Typography variant="subtitle1" sx={{ mb: 1 }}>Rider-wise Delivery Report</Typography>
              <Box sx={{ overflowX: 'auto' }}>
                <Table size="small" sx={{ minWidth: 800 }}>
                  <TableHead><TableRow><TableCell>Rider</TableCell><TableCell align="right">Deliveries</TableCell><TableCell align="right">19L</TableCell><TableCell align="right">12L</TableCell><TableCell align="right">Empty Collected</TableCell><TableCell align="right">Litres</TableCell><TableCell align="right">Amount</TableCell></TableRow></TableHead>
                  <TableBody>
                    {riderReport.map((r) => (<TableRow key={r.id} hover><TableCell>{r.name}</TableCell><TableCell align="right">{r.deliveries}</TableCell><TableCell align="right">{r.qty19}</TableCell><TableCell align="right">{r.qty12}</TableCell><TableCell align="right">{r.empty}</TableCell><TableCell align="right">{formatNumber(r.litres)}</TableCell><TableCell align="right">{formatCurrency(r.amount)}</TableCell></TableRow>))}
                  </TableBody>
                </Table>
              </Box>
            </Box>
          )}

          {tab === 1 && <CollectionBreakdown summary={channelSummary} />}
        {tab === 1 && (
            <Box>
              <Typography variant="h6" sx={{ mb: 2 }}>Financial Report</Typography>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Card variant="outlined"><CardContent>
                    <Typography variant="subtitle1" sx={{ mb: 1.5 }}>Profit & Loss Summary</Typography>
                    {[['Revenue (Completed Deliveries)', financial.revenue], ['Total Collection', financial.collection], ['Outstanding Receivables', financial.outstanding], ['Expenses', financial.expenses], ['Net Profit', financial.profit]].map(([k,v]) => (
                      <Box key={k} sx={{ display:'flex', justifyContent:'space-between', py: 1, borderBottom:'1px solid', borderColor:'divider' }}>
                        <Typography variant="body2">{k}</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 700, color: k === 'Expenses' ? 'error.main' : k === 'Net Profit' ? (v >= 0 ? 'success.main' : 'error.main') : 'text.primary' }}>{formatCurrency(v)}</Typography>
                      </Box>
                    ))}
                  </CardContent></Card>
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Card variant="outlined"><CardContent>
                    <Typography variant="subtitle1" sx={{ mb: 1.5 }}>Expense Breakdown</Typography>
                    {categoriesSummary(filteredExpenses).map((row) => (
                      <Box key={row.category} sx={{ display:'flex', justifyContent:'space-between', py: 1, borderBottom:'1px solid', borderColor:'divider' }}>
                        <Typography variant="body2">{row.category}</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>{formatCurrency(row.amount)}</Typography>
                      </Box>
                    ))}
                  </CardContent></Card>
                </Grid>
              </Grid>
            </Box>
          )}

          {tab === 2 && (
            <Box>
              <Typography variant="h6" sx={{ mb: 2 }}>Inventory Report</Typography>
              <Box sx={{ overflowX: 'auto' }}>
                <Table size="small" sx={{ minWidth: 800 }}>
                  <TableHead><TableRow><TableCell>Can Size</TableCell><TableCell align="right">Total Full</TableCell><TableCell align="right">Total Empty</TableCell><TableCell align="right">Full Available</TableCell><TableCell align="right">Empty Available</TableCell><TableCell align="right">With Riders</TableCell><TableCell align="right">Damaged</TableCell><TableCell align="right">Missing</TableCell></TableRow></TableHead>
                  <TableBody>
                    {inventory.map((i) => (
                      <TableRow key={i.size} hover>
                        <TableCell sx={{ fontWeight: 700 }}>{i.size}</TableCell>
                        <TableCell align="right">{i.totalFull}</TableCell>
                        <TableCell align="right">{i.totalEmpty}</TableCell>
                        <TableCell align="right">{i.fullAvailable}</TableCell>
                        <TableCell align="right">{i.emptyAvailable}</TableCell>
                        <TableCell align="right">{i.withRiders}</TableCell>
                        <TableCell align="right">{i.damaged}</TableCell>
                        <TableCell align="right">{i.missing}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Box>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                Note: "Cans with Customers" is calculated from completed delivery records (delivered minus returned). Warehouse/rider counts come from inventory records and movements.
              </Typography>
            </Box>
          )}

          {tab === 3 && (
            <Box>
              <Typography variant="h6" sx={{ mb: 2 }}>Stock Movement History</Typography>
              <Box sx={{ overflowX: 'auto' }}>
                <Table size="small" sx={{ minWidth: 900 }}>
                  <TableHead><TableRow><TableCell>Date</TableCell><TableCell>ID</TableCell><TableCell>Size</TableCell><TableCell>Type</TableCell><TableCell align="right">Qty</TableCell><TableCell>Reference</TableCell><TableCell>Related</TableCell></TableRow></TableHead>
                  <TableBody>
                    {filteredMovements.sort((a,b)=>dayjs(b.date).valueOf()-dayjs(a.date).valueOf()).map((m) => (
                      <TableRow key={m.id} hover>
                        <TableCell>{formatDate(m.date)}</TableCell><TableCell>{m.id}</TableCell><TableCell>{m.canSize}</TableCell><TableCell>{m.type}</TableCell><TableCell align="right">{m.quantity}</TableCell><TableCell>{m.reference || '-'}</TableCell><TableCell>{m.relatedName || '-'}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Box>
            </Box>
          )}
        </CardContent>
      </Card>
    </Box>
  );
}

function categoriesSummary(expenses) {
  const map = new Map();
  expenses.forEach((e) => map.set(e.category, (map.get(e.category) || 0) + Number(e.amount || 0)));
  return Array.from(map.entries()).map(([category, amount]) => ({ category, amount })).sort((a, b) => b.amount - a.amount);
}
