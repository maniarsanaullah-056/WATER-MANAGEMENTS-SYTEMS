import { useMemo, useState } from 'react';
import {
  Box, Button, Card, CardContent, Dialog, DialogActions, DialogContent, DialogTitle, Grid, IconButton, InputAdornment,
  MenuItem, Stack, Table, TableBody, TableCell, TableHead, TableRow, TextField, Tooltip, Typography, TablePagination,
} from '../../components/tailwind/ui';
import { AddRoundedIcon } from '../../components/tailwind/icons';
import { SearchRoundedIcon } from '../../components/tailwind/icons';
import { EditRoundedIcon } from '../../components/tailwind/icons';
import { DeleteOutlineRoundedIcon } from '../../components/tailwind/icons';
import { VisibilityRoundedIcon } from '../../components/tailwind/icons';
import PageHeader from '../../components/common/PageHeader';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import EmptyState from '../../components/common/EmptyState';
import { useAppData } from '../../context/AppDataContext';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { getCustomerBalance } from '../../utils/calculations';
import { validatePayment, hasErrors } from '../../utils/validators';
import dayjs from 'dayjs';
import RefundDialog from './RefundDialog';
import { createPaymentReference } from '../../utils/id';

const emptyForm = { customerId: '', date: dayjs().format('YYYY-MM-DD'), amount: '', method: 'Cash', receivedBy: 'Admin', receivedByRiderId: '', notes: '' };

export default function PaymentsPage() {
  const { customers, riders, payments, deliveries, settings, addPayment, updatePayment, deletePayment, recordRefund } = useAppData();
  const [search, setSearch] = useState('');
  const [methodFilter, setMethodFilter] = useState('all');
  const [customerFilter, setCustomerFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [viewing, setViewing] = useState(null);
  const [savedReference, setSavedReference] = useState('');
  const [refundOpen, setRefundOpen] = useState(false);
  const [refundReference, setRefundReference] = useState('');
  const [showAllCustomers, setShowAllCustomers] = useState(false);

  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [confirm, setConfirm] = useState(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const rows = useMemo(() => {
    const q = search.toLowerCase();
    return payments.filter((p) => {
      const c = customers.find((x) => x.id === p.customerId);
      const matchSearch = !q || [p.id, p.method, p.reference, c?.name].some((v) => String(v || '').toLowerCase().includes(q));
      const matchMethod = methodFilter === 'all' || p.method === methodFilter;
      const matchCustomer = customerFilter === 'all' || p.customerId === customerFilter;
      const matchFrom = !dateFrom || dayjs(p.date).isSame(dayjs(dateFrom), 'day') || dayjs(p.date).isAfter(dayjs(dateFrom));
      const matchTo = !dateTo || dayjs(p.date).isSame(dayjs(dateTo), 'day') || dayjs(p.date).isBefore(dayjs(dateTo).endOf('day'));
      return matchSearch && matchMethod && matchCustomer && matchFrom && matchTo;
    }).sort((a, b) => dayjs(b.date).valueOf() - dayjs(a.date).valueOf());
  }, [payments, customers, search, methodFilter, customerFilter, dateFrom, dateTo]);

  const paged = rows.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
  const totalCollected = rows.reduce((s, p) => s + Number(p.amount || 0), 0);

  const canShowReference = !editing && Boolean(form.customerId) && Number.isFinite(Number(form.amount)) && Number(form.amount) > 0;
  const draftReference = canShowReference ? createPaymentReference(payments, settings.paymentReferenceHistory) : '';
  const openAdd = () => { setEditing(null); setShowAllCustomers(false); setForm(emptyForm); setErrors({}); setDialogOpen(true); };
  const openEdit = (p) => { setEditing(p); setShowAllCustomers(false); setForm({ customerId: p.customerId, date: p.date, amount: p.amount, method: p.method, receivedBy: p.receivedBy || 'Admin', receivedByRiderId: p.receivedByRiderId || '', notes: p.notes || '' }); setErrors({}); setDialogOpen(true); };

  const paymentCustomers = useMemo(() => customers.map((customer) => ({ customer, balance: getCustomerBalance(customer, deliveries, payments) })), [customers, deliveries, payments]);
  const hasDue = (balance) => Math.round(balance * 100) > 0;
  const dueCustomers = paymentCustomers.filter(({ customer, balance }) => hasDue(balance) || customer.id === editing?.customerId);
  const customerOptions = showAllCustomers ? paymentCustomers : dueCustomers;
  const toggleCustomerScope = () => {
    if (showAllCustomers && form.customerId && !dueCustomers.some(({ customer }) => customer.id === form.customerId)) {
      setForm((previous) => ({ ...previous, customerId: '' }));
    }
    setShowAllCustomers(!showAllCustomers);
  };

  const handleSave = async () => {
    const e = validatePayment(form);
    if (form.customerId && !customerOptions.some(({ customer }) => customer.id === form.customerId)) e.customerId = 'Choose a customer from the list.';
    if (form.receivedBy === "Rider" && !riders.some((r) => r.id === form.receivedByRiderId)) e.receivedByRiderId = "Select the rider who received the payment.";
    setErrors(e);
    if (hasErrors(e)) return;
    const payload = { ...form, amount: Number(form.amount), receivedByRiderId: form.receivedBy === "Rider" ? form.receivedByRiderId : "" };
    if (editing) {
      const result = await updatePayment(editing.id, payload);
      if (result?.ok === false) { setErrors({ reference: result.message }); return; }
    } else {
      const payment = await addPayment({ ...payload, reference: draftReference });
      if (payment?.ok === false) { setErrors({ reference: payment.message }); return; }
      if (!payment) { setErrors({ reference: 'All four-digit references have been used.' }); return; }
      setRefundReference("");
      setSavedReference(payment.reference);
    }
    setDialogOpen(false);
  };

  const selectedAccount = paymentCustomers.find(({ customer }) => customer.id === form.customerId);
  const selectedBalance = selectedAccount?.balance ?? 0;
  const customerHint = selectedAccount ? (hasDue(selectedBalance) ? 'Outstanding: ' + formatCurrency(selectedBalance) : selectedBalance < 0 ? 'Credit: ' + formatCurrency(-selectedBalance) : 'No outstanding balance') : customerOptions.length ? '' : showAllCustomers ? 'Add a customer first from Customers.' : 'No outstanding payments. Use Show all customers for a new or advance payment.';

  return (
    <Box>
      <PageHeader title="Payments" subtitle="Record customer payments, track collections and manage outstanding balances." action={<div className="flex flex-wrap gap-2"><Button variant="outlined" onClick={() => setRefundOpen(true)}>Record Refund</Button><Button variant="contained" startIcon={<AddRoundedIcon />} onClick={openAdd}>Record Payment</Button></div>} />

      {refundReference && <p role="status" className="mb-4 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-950">Refund recorded. Reference: <strong>{refundReference}</strong></p>}
      {savedReference && <p role="status" className="mb-4 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-2 text-sm text-emerald-900">Payment recorded. Reference: <strong>{savedReference}</strong></p>}

      <Grid container spacing={2.25} sx={{ mb: 2.5 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card><CardContent><Typography variant="body2" color="text.secondary">Filtered Collection</Typography><Typography variant="h5" sx={{ mt: 0.5 }}>{formatCurrency(totalCollected)}</Typography></CardContent></Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card><CardContent><Typography variant="body2" color="text.secondary">Payment Records</Typography><Typography variant="h5" sx={{ mt: 0.5 }}>{rows.length}</Typography></CardContent></Card>
        </Grid>
      </Grid>

      <Card sx={{ mb: 2.5 }}>
        <CardContent sx={{ pb: 2.25, '&:last-child': { pb: 2.25 } }}>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 4 }}><TextField fullWidth size="small" placeholder="Search payment, customer, reference..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(0); }} InputProps={{ startAdornment: <InputAdornment position="start"><SearchRoundedIcon fontSize="small" /></InputAdornment> }} /></Grid>
            <Grid size={{ xs: 12, sm: 6, md: 2 }}><TextField select fullWidth size="small" label="Method" value={methodFilter} onChange={(e) => { setMethodFilter(e.target.value); setPage(0); }}><MenuItem value="all">All Methods</MenuItem>{['Cash','Bank Transfer','Online Transfer','Easypaisa','JazzCash'].map((m) => <MenuItem key={m} value={m}>{m}</MenuItem>)}</TextField></Grid>
            <Grid size={{ xs: 12, sm: 6, md: 2 }}><TextField select fullWidth size="small" label="Customer" value={customerFilter} onChange={(e) => { setCustomerFilter(e.target.value); setPage(0); }}><MenuItem value="all">All Customers</MenuItem>{customers.map((c) => <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>)}</TextField></Grid>
            <Grid size={{ xs: 6, md: 2 }}><TextField fullWidth size="small" type="date" label="From" value={dateFrom} onChange={(e) => { setDateFrom(e.target.value); setPage(0); }} InputLabelProps={{ shrink: true }} /></Grid>
            <Grid size={{ xs: 6, md: 2 }}><TextField fullWidth size="small" type="date" label="To" value={dateTo} onChange={(e) => { setDateTo(e.target.value); setPage(0); }} InputLabelProps={{ shrink: true }} /></Grid>
          </Grid>
        </CardContent>
      </Card>

      <Card>
        <Box sx={{ overflowX: 'auto' }}>
          <Table sx={{ minWidth: 1000 }}>
            <TableHead><TableRow><TableCell>Payment ID</TableCell><TableCell>Date</TableCell><TableCell>Customer</TableCell><TableCell>Method</TableCell><TableCell>Reference</TableCell><TableCell>Received By</TableCell><TableCell align="right">Amount</TableCell><TableCell align="right">Actions</TableCell></TableRow></TableHead>
            <TableBody>
              {paged.length === 0 ? <TableRow><TableCell colSpan={8}><EmptyState title="No payments found" /></TableCell></TableRow> : paged.map((p) => {
                const c = customers.find((x) => x.id === p.customerId);
                return (
                  <TableRow key={p.id} hover>
                    <TableCell sx={{ fontWeight: 600 }}>{p.id}</TableCell>
                    <TableCell>{formatDate(p.date)}</TableCell>
                    <TableCell>{c?.name || '-'}</TableCell>
                    <TableCell>{Number(p.amount) < 0 ? "Refund · " + p.method : p.method}</TableCell>
                    <TableCell>{p.reference || '-'}</TableCell>
                    <TableCell>{p.receivedBy === 'Rider' ? (riders.find((r) => r.id === p.receivedByRiderId)?.name || 'Rider') : 'Admin'}</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700, color: 'success.main' }}>{formatCurrency(p.amount)}</TableCell>
                    <TableCell align="right">
                      <Tooltip title="View"><IconButton size="small" onClick={() => setViewing(p)}><VisibilityRoundedIcon fontSize="small" /></IconButton></Tooltip>
                      {!p.pickupId && !p.kind && <><Tooltip title="Edit"><IconButton size="small" onClick={() => openEdit(p)}><EditRoundedIcon fontSize="small" /></IconButton></Tooltip>
                      <Tooltip title="Delete"><IconButton size="small" color="error" onClick={() => setConfirm(p)}><DeleteOutlineRoundedIcon fontSize="small" /></IconButton></Tooltip></>}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </Box>
        <TablePagination component="div" count={rows.length} page={page} onPageChange={(_, p) => setPage(p)} rowsPerPage={rowsPerPage} onRowsPerPageChange={(e) => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); }} />
      </Card>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>{editing ? 'Edit Payment' : 'Record Payment'}</DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2} sx={{ mt: 0.25 }}>
            <Grid size={{ xs: 12 }}>
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[var(--water-muted)]">{showAllCustomers ? 'All customers' : 'Outstanding payments only'}</span>
                <Button size="small" variant="outlined" onClick={toggleCustomerScope}>{showAllCustomers ? 'Show outstanding only' : 'Show all customers'}</Button>
              </div>
              <TextField select label="Customer" fullWidth value={form.customerId} onChange={(e) => setForm({ ...form, customerId: e.target.value })} error={!!errors.customerId} helperText={errors.customerId || customerHint}>
                <MenuItem value="">Select customer</MenuItem>
                {customerOptions.map(({ customer, balance }) => <MenuItem key={customer.id} value={customer.id}>{customer.name} ({customer.id}){hasDue(balance) ? ' · Due ' + formatCurrency(balance) : ''}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}><TextField label="Payment Date" type="date" fullWidth value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} InputLabelProps={{ shrink: true }} error={!!errors.date} helperText={errors.date} /></Grid>
            <Grid size={{ xs: 12, sm: 6 }}><TextField label="Amount (Rs.)" type="number" fullWidth value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} error={!!errors.amount} helperText={errors.amount} /></Grid>
            <Grid size={{ xs: 12, sm: 6 }}><TextField select label="Payment Method" fullWidth value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value })} error={!!errors.method} helperText={errors.method}>{['Cash','Bank Transfer','Online Transfer','Easypaisa','JazzCash'].map((m) => <MenuItem key={m} value={m}>{m}</MenuItem>)}</TextField></Grid>
            <Grid size={{ xs: 12, sm: 6 }}><TextField label="Reference Number" fullWidth value={editing ? (editing.reference || "") : draftReference} inputProps={{ readOnly: true }} error={!!errors.reference} helperText={errors.reference || (editing ? "Existing references cannot be changed." : canShowReference && !draftReference ? "All four-digit references have been used." : "Appears after selecting a customer and entering an amount.")} /></Grid>
            <Grid size={{ xs: 12, sm: 6 }}><TextField select label="Received By" fullWidth value={form.receivedBy} onChange={(e) => setForm({ ...form, receivedBy: e.target.value })}><MenuItem value="Admin">Admin</MenuItem><MenuItem value="Rider">Rider</MenuItem></TextField></Grid>
            {form.receivedBy === 'Rider' && (
              <Grid size={{ xs: 12, sm: 6 }}><TextField select label="Rider" fullWidth error={!!errors.receivedByRiderId} helperText={errors.receivedByRiderId} value={form.receivedByRiderId} onChange={(e) => setForm({ ...form, receivedByRiderId: e.target.value })}><MenuItem value="">Select rider</MenuItem>{riders.map((r) => <MenuItem key={r.id} value={r.id}>{r.name}</MenuItem>)}</TextField></Grid>
            )}
            <Grid size={{ xs: 12 }}><TextField label="Notes" fullWidth multiline minRows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setDialogOpen(false)} color="inherit">Cancel</Button>
          <Button variant="contained" onClick={handleSave}>{editing ? 'Save Changes' : 'Record Payment'}</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={Boolean(viewing)} onClose={() => setViewing(null)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>Payment Details</DialogTitle>
        <DialogContent dividers>
          {viewing && <Stack spacing={1.25}>
            {[['Payment ID', viewing.id], ['Date', formatDate(viewing.date)], ['Customer', customers.find((c) => c.id === viewing.customerId)?.name || '-'], ['Amount', formatCurrency(viewing.amount)], ['Method', viewing.method], ['Reference', viewing.reference || '-'], ['Received By', viewing.receivedBy === 'Rider' ? (riders.find((r) => r.id === viewing.receivedByRiderId)?.name || 'Rider') : 'Admin'], ['Notes', viewing.notes || '-']].map(([k,v]) => (
              <Box key={k} sx={{ display:'flex', justifyContent:'space-between', gap:2, borderBottom:'1px solid', borderColor:'divider', pb:1 }}><Typography variant="body2" color="text.secondary">{k}</Typography><Typography variant="body2" sx={{ fontWeight: 600 }}>{v}</Typography></Box>
            ))}
          </Stack>}
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}><Button onClick={() => setViewing(null)}>Close</Button></DialogActions>
      </Dialog>

      <RefundDialog open={refundOpen} onClose={() => setRefundOpen(false)} accounts={paymentCustomers} recordRefund={recordRefund} onSaved={(payment) => { setSavedReference(""); setRefundReference(payment.reference); }} />
      <ConfirmDialog open={Boolean(confirm)} title="Delete Payment" message={confirm ? `Delete payment ${confirm.id}? The customer balance will be recalculated automatically.` : ''} onClose={() => setConfirm(null)} onConfirm={async () => { const result = await deletePayment(confirm.id); if (result?.ok === false) { window.alert(result.message); return; } setConfirm(null); }} />
    </Box>
  );
}
