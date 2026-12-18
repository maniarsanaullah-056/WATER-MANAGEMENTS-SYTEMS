'use client';

import { useMemo, useState } from 'react';
import {
  Box, Button, Card, CardContent, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Grid, IconButton,
  InputAdornment, MenuItem, Stack, Table, TableBody, TableCell, TableHead, TableRow, TextField, Tooltip, Typography, TablePagination,
} from '../../components/tailwind/ui';
import { AddRoundedIcon } from '../../components/tailwind/icons';
import { SearchRoundedIcon } from '../../components/tailwind/icons';
import { EditRoundedIcon } from '../../components/tailwind/icons';
import { DeleteOutlineRoundedIcon } from '../../components/tailwind/icons';
import { VisibilityRoundedIcon } from '../../components/tailwind/icons';
import PageHeader from '../../components/common/PageHeader';
import StatusChip from '../../components/common/StatusChip';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import EmptyState from '../../components/common/EmptyState';
import { useAppData } from '../../context/AppDataContext';
import { formatCurrency, formatDate, formatDateTime } from '../../utils/formatters';
import { calcDeliveryAmount, calcLitres } from '../../utils/calculations';
import { validateDelivery, hasErrors } from '../../utils/validators';
import dayjs from 'dayjs';
import { applyCustomerCredit } from '../../utils/waterAccounting';
import { getCustomerBalance } from '../../utils/calculations';

const emptyForm = (settings) => ({
  customerId: '',
  riderId: '',
  date: dayjs().format('YYYY-MM-DDTHH:mm'),
  qty19: 0,
  qty12: 0,
  emptyReturn19: 0,
  emptyReturn12: 0,
  price19: settings.price19 ?? 350,
  price12: settings.price12 ?? 220,
  deliveryCharges: settings.defaultDeliveryCharges ?? 0,
  additionalCharges: settings.defaultAdditionalCharges ?? 0,
  status: 'Pending',
  notes: '',
});

export default function DeliveriesPage({ initialDate = '', initialOpenCreate = false }) {
  const { customers, riders, deliveries, payments, settings, addDelivery, updateDelivery, deleteDelivery, updateDeliveryStatus } = useAppData();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [riderFilter, setRiderFilter] = useState('all');
  const [customerFilter, setCustomerFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState(initialDate);
  const [dateTo, setDateTo] = useState(initialDate);
  const [dialogOpen, setDialogOpen] = useState(initialOpenCreate);
  const [viewing, setViewing] = useState(null);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm(settings));
  const [errors, setErrors] = useState({});
  const [confirm, setConfirm] = useState(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const rows = useMemo(() => {
    const q = search.toLowerCase();
    return deliveries.filter((d) => {
      const customer = customers.find((c) => c.id === d.customerId);
      const rider = riders.find((r) => r.id === d.riderId);
      const matchSearch = !q || [d.id, d.status, customer?.name, rider?.name, customer?.area].some((v) => String(v || '').toLowerCase().includes(q));
      const matchStatus = statusFilter === 'all' || d.status === statusFilter;
      const matchRider = riderFilter === 'all' || d.riderId === riderFilter;
      const matchCustomer = customerFilter === 'all' || d.customerId === customerFilter;
      const matchFrom = !dateFrom || dayjs(d.date).isSame(dayjs(dateFrom), 'day') || dayjs(d.date).isAfter(dayjs(dateFrom));
      const matchTo = !dateTo || dayjs(d.date).isSame(dayjs(dateTo), 'day') || dayjs(d.date).isBefore(dayjs(dateTo).endOf('day'));
      return matchSearch && matchStatus && matchRider && matchCustomer && matchFrom && matchTo;
    }).sort((a, b) => dayjs(b.date).valueOf() - dayjs(a.date).valueOf());
  }, [deliveries, customers, riders, search, statusFilter, riderFilter, customerFilter, dateFrom, dateTo]);

  const paged = rows.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  const openAdd = () => { setEditing(null); setForm(emptyForm(settings)); setErrors({}); setDialogOpen(true); };
  const openEdit = (d) => {
    setEditing(d);
    setForm({
      customerId: d.customerId,
      riderId: d.riderId,
      date: dayjs(d.date).format('YYYY-MM-DDTHH:mm'),
      qty19: d.qty19,
      qty12: d.qty12,
      emptyReturn19: d.emptyReturn19,
      emptyReturn12: d.emptyReturn12,
      price19: d.price19,
      price12: d.price12,
      deliveryCharges: d.deliveryCharges,
      additionalCharges: d.additionalCharges,
      status: d.status,
      notes: d.notes || '',
    });
    setErrors({});
    setDialogOpen(true);
  };

  const totalLitres = calcLitres(form.qty19, form.qty12);
  const totalAmount = calcDeliveryAmount(form);
  const orderCustomer = customers.find((c) => c.id === form.customerId);
  const previewCredit = applyCustomerCredit(totalAmount, orderCustomer ? getCustomerBalance(orderCustomer, deliveries, payments) : 0);

  const handleSave = async () => {
    const e = validateDelivery(form);
    setErrors(e);
    if (hasErrors(e)) return;
    if (!dayjs(form.date).isValid()) { window.alert("Enter a valid delivery date."); return; }
    const payload = { ...form, date: dayjs(form.date).toISOString() };
    const result = await (editing ? updateDelivery(editing.id, payload) : addDelivery(payload));
    if (!result.ok) { window.alert(result.message); return; }
    setDialogOpen(false);
  };

  const handleDelete = async () => { if (!confirm) return; const result = await deleteDelivery(confirm.id); if (!result.ok) window.alert(result.message); setConfirm(null); };

  return (
    <Box>
      <PageHeader title="Deliveries" subtitle="Create, assign and track water can deliveries and empty returns." action={<Button variant="contained" startIcon={<AddRoundedIcon />} onClick={openAdd}>Create Delivery</Button>} />

      <Card sx={{ mb: 2.5 }}>
        <CardContent sx={{ pb: 2.25, '&:last-child': { pb: 2.25 } }}>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 4 }}>
              <TextField fullWidth size="small" placeholder="Search delivery, customer, rider..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(0); }} InputProps={{ startAdornment: <InputAdornment position="start"><SearchRoundedIcon fontSize="small" /></InputAdornment> }} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 2 }}>
              <TextField select fullWidth size="small" label="Status" value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(0); }}>
                <MenuItem value="all">All Statuses</MenuItem>
                {['Pending', 'Assigned', 'In Progress', 'Delivered', 'Cancelled'].map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 2 }}>
              <TextField select fullWidth size="small" label="Rider" value={riderFilter} onChange={(e) => { setRiderFilter(e.target.value); setPage(0); }}>
                <MenuItem value="all">All Riders</MenuItem>
                {riders.map((r) => <MenuItem key={r.id} value={r.id}>{r.name}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 2 }}>
              <TextField select fullWidth size="small" label="Customer" value={customerFilter} onChange={(e) => { setCustomerFilter(e.target.value); setPage(0); }}>
                <MenuItem value="all">All Customers</MenuItem>
                {customers.map((c) => <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid size={{ xs: 6, sm: 3, md: 1 }}>
              <TextField fullWidth size="small" label="From" type="date" value={dateFrom} onChange={(e) => { setDateFrom(e.target.value); setPage(0); }} InputLabelProps={{ shrink: true }} />
            </Grid>
            <Grid size={{ xs: 6, sm: 3, md: 1 }}>
              <TextField fullWidth size="small" label="To" type="date" value={dateTo} onChange={(e) => { setDateTo(e.target.value); setPage(0); }} InputLabelProps={{ shrink: true }} />
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Card>
        <Box sx={{ overflowX: 'auto' }}>
          <Table sx={{ minWidth: 1400 }}>
            <TableHead>
              <TableRow>
                <TableCell>Delivery ID</TableCell>
                <TableCell>Date</TableCell>
                <TableCell>Customer</TableCell>
                <TableCell>Rider</TableCell>
                <TableCell align="right">19L</TableCell>
                <TableCell align="right">12L</TableCell>
                <TableCell align="right">19L Empty</TableCell>
                <TableCell align="right">12L Empty</TableCell>
                <TableCell align="right">Litres</TableCell>
                <TableCell align="right">Amount</TableCell>
                <TableCell>Customer Balance</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {paged.length === 0 ? <TableRow><TableCell colSpan={13}><EmptyState title="No deliveries found" description="Create a delivery or adjust filters." /></TableCell></TableRow> : paged.map((d) => {
                const customer = customers.find((c) => c.id === d.customerId);
                const rider = riders.find((r) => r.id === d.riderId);
                const customerBalance = customer ? Number(customer.openingBalance || 0) + deliveries.filter((x) => x.customerId === customer.id && x.status === 'Delivered').reduce((s, x) => s + Number(x.totalAmount || 0), 0) - payments.filter((p) => p.customerId === customer.id).reduce((s, p) => s + Number(p.amount || 0), 0) : 0;

                return (
                  <TableRow key={d.id} hover>
                    <TableCell sx={{ fontWeight: 600 }}>{d.id}</TableCell>
                    <TableCell>{formatDate(d.date)}</TableCell>
                    <TableCell><Typography variant="body2" sx={{ fontWeight: 500 }}>{customer?.name || '-'}</Typography><Typography variant="caption" color="text.secondary">{customer?.area || ''}</Typography></TableCell>
                    <TableCell>{d.fulfillment === "Pickup" ? "Customer pickup" : rider?.name || '-'}</TableCell>
                    <TableCell align="right">{d.qty19}</TableCell>
                    <TableCell align="right">{d.qty12}</TableCell>
                    <TableCell align="right">{d.emptyReturn19}</TableCell>
                    <TableCell align="right">{d.emptyReturn12}</TableCell>
                    <TableCell align="right">{d.totalLitres} L</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 600 }}>{formatCurrency(d.totalAmount)}</TableCell>
                    <TableCell>{customer ? formatCurrency(customerBalance) : '—'}</TableCell>
                    <TableCell><StatusChip status={d.status} /></TableCell>
                    <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                      <Tooltip title="View"><IconButton size="small" onClick={() => setViewing(d)}><VisibilityRoundedIcon fontSize="small" /></IconButton></Tooltip>
                      {d.fulfillment !== "Pickup" && d.status !== "Delivered" && <><Tooltip title="Edit"><IconButton size="small" onClick={() => openEdit(d)}><EditRoundedIcon fontSize="small" /></IconButton></Tooltip>
                      <Tooltip title="Delete"><IconButton size="small" color="error" onClick={() => setConfirm(d)}><DeleteOutlineRoundedIcon fontSize="small" /></IconButton></Tooltip></>}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </Box>
        <TablePagination component="div" count={rows.length} page={page} onPageChange={(_, p) => setPage(p)} rowsPerPage={rowsPerPage} onRowsPerPageChange={(e) => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); }} />
      </Card>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>{editing ? `Edit Delivery ${editing.id}` : 'Create Delivery'}</DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2} sx={{ mt: 0.25 }}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField select label="Customer" fullWidth value={form.customerId} onChange={(e) => setForm({ ...form, customerId: e.target.value })} error={!!errors.customerId} helperText={errors.customerId}>
                {customers.filter((c) => c.status === 'Active' || c.id === form.customerId).map((c) => <MenuItem key={c.id} value={c.id}>{c.name} ({c.area})</MenuItem>)}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField select label="Rider" fullWidth value={form.riderId} onChange={(e) => setForm({ ...form, riderId: e.target.value })} error={!!errors.riderId} helperText={errors.riderId}>
                {riders.filter((r) => r.status === 'Active' || r.id === form.riderId).map((r) => <MenuItem key={r.id} value={r.id}>{r.name}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField label="Delivery Date & Time" type="datetime-local" fullWidth value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} InputLabelProps={{ shrink: true }} error={!!errors.date} helperText={errors.date} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField select label="Status" fullWidth value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                {['Pending', 'Assigned', 'In Progress', 'Delivered', 'Cancelled'].map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
              </TextField>
            </Grid>

            <Grid size={{ xs: 12 }}><Typography variant="subtitle2" color="text.secondary">Can Quantities</Typography></Grid>
            <Grid size={{ xs: 6, sm: 3 }}><TextField label="19L Qty Delivered" type="number" fullWidth value={form.qty19} onChange={(e) => setForm({ ...form, qty19: e.target.value })} error={!!errors.qty19 || !!errors.qty} helperText={errors.qty19} /></Grid>
            <Grid size={{ xs: 6, sm: 3 }}><TextField label="12L Qty Delivered" type="number" fullWidth value={form.qty12} onChange={(e) => setForm({ ...form, qty12: e.target.value })} error={!!errors.qty12 || !!errors.qty} helperText={errors.qty12 || errors.qty} /></Grid>
            <Grid size={{ xs: 6, sm: 3 }}><TextField label="19L Empty Returned" type="number" fullWidth value={form.emptyReturn19} onChange={(e) => setForm({ ...form, emptyReturn19: e.target.value })} error={!!errors.emptyReturn19} helperText={errors.emptyReturn19} /></Grid>
            <Grid size={{ xs: 6, sm: 3 }}><TextField label="12L Empty Returned" type="number" fullWidth value={form.emptyReturn12} onChange={(e) => setForm({ ...form, emptyReturn12: e.target.value })} error={!!errors.emptyReturn12} helperText={errors.emptyReturn12} /></Grid>

            <Grid size={{ xs: 12 }}><Typography variant="subtitle2" color="text.secondary">Pricing & Charges</Typography></Grid>
            <Grid size={{ xs: 6, sm: 3 }}><TextField label="19L Price (Rs.)" type="number" fullWidth value={form.price19} onChange={(e) => setForm({ ...form, price19: e.target.value })} error={!!errors.price19} helperText={errors.price19} /></Grid>
            <Grid size={{ xs: 6, sm: 3 }}><TextField label="12L Price (Rs.)" type="number" fullWidth value={form.price12} onChange={(e) => setForm({ ...form, price12: e.target.value })} error={!!errors.price12} helperText={errors.price12} /></Grid>
            <Grid size={{ xs: 6, sm: 3 }}><TextField label="Delivery Charges" type="number" fullWidth value={form.deliveryCharges} onChange={(e) => setForm({ ...form, deliveryCharges: e.target.value })} error={!!errors.deliveryCharges} helperText={errors.deliveryCharges} /></Grid>
            <Grid size={{ xs: 6, sm: 3 }}><TextField label="Additional Charges" type="number" fullWidth value={form.additionalCharges} onChange={(e) => setForm({ ...form, additionalCharges: e.target.value })} error={!!errors.additionalCharges} helperText={errors.additionalCharges} /></Grid>

            <Grid size={{ xs: 12 }}>
              <Box sx={{ p: 2, borderRadius: 2, bgcolor: 'action.hover', display: 'flex', gap: 3, flexWrap: 'wrap' }}>
                <Box><Typography variant="caption" color="text.secondary">Total Litres</Typography><Typography variant="h6">{totalLitres} L</Typography></Box>
                <Box><Typography variant="caption" color="text.secondary">Total Amount</Typography><Typography variant="h6" color="primary.main">{formatCurrency(totalAmount)}</Typography></Box>
                <Box><Typography variant="caption" color="text.secondary">Formula</Typography><Typography variant="body2">(19L × {form.qty19 || 0}) + (12L × {form.qty12 || 0}) + charges</Typography></Box>
              </Box>
            </Grid>

            <Grid size={{ xs: 12 }}>
              <TextField label="Notes" fullWidth multiline minRows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
            </Grid>
          </Grid>
        </DialogContent>
        {previewCredit.creditApplied > 0 && <p className="px-5 pb-3 text-sm text-[var(--water-muted)]">Available advance applied on completion: {formatCurrency(previewCredit.creditApplied)}. Bill after credit: {formatCurrency(previewCredit.amountDueAfterCredit)}.</p>}
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setDialogOpen(false)} color="inherit">Cancel</Button>
          <Button variant="contained" onClick={handleSave}>{editing ? 'Save Changes' : 'Create Delivery'}</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={Boolean(viewing)} onClose={() => setViewing(null)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>Delivery Details</DialogTitle>
        <DialogContent dividers>
          {viewing && (
            <Stack spacing={1.25}>
              {[
                ['Delivery ID', viewing.id],
                ['Date', formatDateTime(viewing.date)],
                ['Customer', customers.find((c) => c.id === viewing.customerId)?.name || '-'],
                ['Rider', riders.find((r) => r.id === viewing.riderId)?.name || '-'],
                ['19L Delivered / Returned', `${viewing.qty19} / ${viewing.emptyReturn19}`],
                ['12L Delivered / Returned', `${viewing.qty12} / ${viewing.emptyReturn12}`],
                ['Total Litres', `${viewing.totalLitres} L`],
                ['Unit Prices', `19L: ${formatCurrency(viewing.price19)} • 12L: ${formatCurrency(viewing.price12)}`],
                ['Delivery / Extra Charges', `${formatCurrency(viewing.deliveryCharges)} / ${formatCurrency(viewing.additionalCharges)}`],
                ['Total Amount', formatCurrency(viewing.totalAmount)],
                ...(viewing.creditApplied > 0 ? [['Previous credit applied', formatCurrency(viewing.creditApplied)], ['Bill after credit', formatCurrency(viewing.amountDueAfterCredit)]] : []),
                ['Status', viewing.voidedAt ? 'Voided' : viewing.status],
                ['Notes', viewing.notes || '-'],
              ].map(([k, v]) => (
                <Box key={k} sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, borderBottom: '1px solid', borderColor: 'divider', pb: 1 }}>
                  <Typography variant="body2" color="text.secondary">{k}</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600, textAlign: 'right' }}>{k === 'Status' ? <StatusChip status={v} /> : v}</Typography>
                </Box>
              ))}
              <Box sx={{ pt: 1 }}>
                <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 1 }}>{viewing.status === "Delivered" ? "Completed delivery is locked" : "Quick status update"}</Typography>
                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                  {(viewing.fulfillment === 'Pickup' || viewing.status === 'Delivered' ? [] : ['Pending', 'Assigned', 'In Progress', 'Delivered', 'Cancelled']).map((s) => (
                    <Button key={s} size="small" variant={viewing.status === s ? 'contained' : 'outlined'} onClick={async () => { const result = await updateDeliveryStatus(viewing.id, s); if (!result.ok) { window.alert(result.message); return; } setViewing(result.delivery); }}>{s}</Button>
                  ))}
                </Stack>
              </Box>
            </Stack>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}><Button onClick={() => setViewing(null)}>Close</Button></DialogActions>
      </Dialog>

      <ConfirmDialog open={Boolean(confirm)} title="Delete Delivery" message={confirm ? `Delete ${confirm.id}? Stock and ledger impacts from this delivery will be reversed.` : ''} onClose={() => setConfirm(null)} onConfirm={handleDelete} />
    </Box>
  );
}
