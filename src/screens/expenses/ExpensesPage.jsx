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
import { validateExpense, hasErrors } from '../../utils/validators';
import dayjs from 'dayjs';

const categories = ['Fuel', 'Rider Salaries', 'Vehicle Maintenance', 'Water Production', 'Electricity', 'Can Purchasing', 'Equipment', 'Office Expenses', 'Other Expenses'];
const methods = ['Cash', 'Bank Transfer', 'Online Transfer', 'Easypaisa', 'JazzCash'];
const emptyForm = { title: '', category: '', amount: '', date: dayjs().format('YYYY-MM-DD'), paymentMethod: 'Cash', description: '', receiptRef: '' };

export default function ExpensesPage() {
  const { expenses, addExpense, updateExpense, deleteExpense } = useAppData();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [viewing, setViewing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [confirm, setConfirm] = useState(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const rows = useMemo(() => {
    const q = search.toLowerCase();
    return expenses.filter((e) => {
      const matchSearch = !q || [e.title, e.category, e.description, e.receiptRef].some((v) => String(v || '').toLowerCase().includes(q));
      const matchCategory = categoryFilter === 'all' || e.category === categoryFilter;
      const matchFrom = !dateFrom || dayjs(e.date).isSame(dayjs(dateFrom), 'day') || dayjs(e.date).isAfter(dayjs(dateFrom));
      const matchTo = !dateTo || dayjs(e.date).isSame(dayjs(dateTo), 'day') || dayjs(e.date).isBefore(dayjs(dateTo).endOf('day'));
      return matchSearch && matchCategory && matchFrom && matchTo;
    }).sort((a, b) => dayjs(b.date).valueOf() - dayjs(a.date).valueOf());
  }, [expenses, search, categoryFilter, dateFrom, dateTo]);

  const total = rows.reduce((s, e) => s + Number(e.amount || 0), 0);
  const paged = rows.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  const openAdd = () => { setEditing(null); setForm(emptyForm); setErrors({}); setDialogOpen(true); };
  const openEdit = (e) => { setEditing(e); setForm({ title: e.title, category: e.category, amount: e.amount, date: e.date, paymentMethod: e.paymentMethod, description: e.description || '', receiptRef: e.receiptRef || '' }); setErrors({}); setDialogOpen(true); };

  const handleSave = async () => {
    const e = validateExpense(form);
    setErrors(e);
    if (hasErrors(e)) return;
    const payload = { ...form, amount: Number(form.amount) };
    const result = await (editing ? updateExpense(editing.id, payload) : addExpense(payload));
    if (result?.ok === false) { window.alert(result.message); return; }
    setDialogOpen(false);
  };

  return (
    <Box>
      <PageHeader title="Expenses" subtitle="Track business expenses and monitor monthly spending." action={<Button variant="contained" startIcon={<AddRoundedIcon />} onClick={openAdd}>Add Expense</Button>} />

      <Grid container spacing={2.25} sx={{ mb: 2.5 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}><Card><CardContent><Typography variant="body2" color="text.secondary">Filtered Total</Typography><Typography variant="h5" sx={{ mt: 0.5, color: 'error.main' }}>{formatCurrency(total)}</Typography></CardContent></Card></Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}><Card><CardContent><Typography variant="body2" color="text.secondary">Expense Records</Typography><Typography variant="h5" sx={{ mt: 0.5 }}>{rows.length}</Typography></CardContent></Card></Grid>
      </Grid>

      <Card sx={{ mb: 2.5 }}>
        <CardContent sx={{ pb: 2.25, '&:last-child': { pb: 2.25 } }}>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 4 }}><TextField fullWidth size="small" placeholder="Search expenses..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(0); }} InputProps={{ startAdornment: <InputAdornment position="start"><SearchRoundedIcon fontSize="small" /></InputAdornment> }} /></Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}><TextField select fullWidth size="small" label="Category" value={categoryFilter} onChange={(e) => { setCategoryFilter(e.target.value); setPage(0); }}><MenuItem value="all">All Categories</MenuItem>{categories.map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}</TextField></Grid>
            <Grid size={{ xs: 6, md: 2.5 }}><TextField fullWidth size="small" type="date" label="From" value={dateFrom} onChange={(e) => { setDateFrom(e.target.value); setPage(0); }} InputLabelProps={{ shrink: true }} /></Grid>
            <Grid size={{ xs: 6, md: 2.5 }}><TextField fullWidth size="small" type="date" label="To" value={dateTo} onChange={(e) => { setDateTo(e.target.value); setPage(0); }} InputLabelProps={{ shrink: true }} /></Grid>
          </Grid>
        </CardContent>
      </Card>

      <Card>
        <Box sx={{ overflowX: 'auto' }}>
          <Table sx={{ minWidth: 1000 }}>
            <TableHead><TableRow><TableCell>ID</TableCell><TableCell>Date</TableCell><TableCell>Title</TableCell><TableCell>Category</TableCell><TableCell>Method</TableCell><TableCell>Receipt Ref</TableCell><TableCell align="right">Amount</TableCell><TableCell align="right">Actions</TableCell></TableRow></TableHead>
            <TableBody>
              {paged.length === 0 ? <TableRow><TableCell colSpan={8}><EmptyState title="No expenses found" /></TableCell></TableRow> : paged.map((e) => (
                <TableRow key={e.id} hover>
                  <TableCell sx={{ fontWeight: 600 }}>{e.id}</TableCell>
                  <TableCell>{formatDate(e.date)}</TableCell>
                  <TableCell><Typography variant="body2" sx={{ fontWeight: 500 }}>{e.title}</Typography></TableCell>
                  <TableCell>{e.category}</TableCell>
                  <TableCell>{e.paymentMethod}</TableCell>
                  <TableCell>{e.receiptRef || '-'}</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700, color: 'error.main' }}>{formatCurrency(e.amount)}</TableCell>
                  <TableCell align="right">
                    <Tooltip title="View"><IconButton size="small" onClick={() => setViewing(e)}><VisibilityRoundedIcon fontSize="small" /></IconButton></Tooltip>
                    {!e.pickupId && <><Tooltip title="Edit"><IconButton size="small" onClick={() => openEdit(e)}><EditRoundedIcon fontSize="small" /></IconButton></Tooltip>
                    <Tooltip title="Delete"><IconButton size="small" color="error" onClick={() => setConfirm(e)}><DeleteOutlineRoundedIcon fontSize="small" /></IconButton></Tooltip></>}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Box>
        <TablePagination component="div" count={rows.length} page={page} onPageChange={(_, p) => setPage(p)} rowsPerPage={rowsPerPage} onRowsPerPageChange={(e) => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); }} />
      </Card>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>{editing ? 'Edit Expense' : 'Add Expense'}</DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2} sx={{ mt: 0.25 }}>
            <Grid size={{ xs: 12 }}><TextField label="Expense Title" fullWidth value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} error={!!errors.title} helperText={errors.title} /></Grid>
            <Grid size={{ xs: 12, sm: 6 }}><TextField select label="Category" fullWidth value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} error={!!errors.category} helperText={errors.category}>{categories.map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}</TextField></Grid>
            <Grid size={{ xs: 12, sm: 6 }}><TextField label="Amount (Rs.)" type="number" fullWidth value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} error={!!errors.amount} helperText={errors.amount} /></Grid>
            <Grid size={{ xs: 12, sm: 6 }}><TextField label="Date" type="date" fullWidth value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} InputLabelProps={{ shrink: true }} error={!!errors.date} helperText={errors.date} /></Grid>
            <Grid size={{ xs: 12, sm: 6 }}><TextField select label="Payment Method" fullWidth value={form.paymentMethod} onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })} error={!!errors.paymentMethod} helperText={errors.paymentMethod}>{methods.map((m) => <MenuItem key={m} value={m}>{m}</MenuItem>)}</TextField></Grid>
            <Grid size={{ xs: 12 }}><TextField label="Receipt Reference (optional)" fullWidth value={form.receiptRef} onChange={(e) => setForm({ ...form, receiptRef: e.target.value })} /></Grid>
            <Grid size={{ xs: 12 }}><TextField label="Description" fullWidth multiline minRows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}><Button onClick={() => setDialogOpen(false)} color="inherit">Cancel</Button><Button variant="contained" onClick={handleSave}>{editing ? 'Save Changes' : 'Add Expense'}</Button></DialogActions>
      </Dialog>

      <Dialog open={Boolean(viewing)} onClose={() => setViewing(null)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>Expense Details</DialogTitle>
        <DialogContent dividers>
          {viewing && <Stack spacing={1.25}>{[['ID', viewing.id], ['Date', formatDate(viewing.date)], ['Title', viewing.title], ['Category', viewing.category], ['Amount', formatCurrency(viewing.amount)], ['Payment Method', viewing.paymentMethod], ['Receipt Ref', viewing.receiptRef || '-'], ['Description', viewing.description || '-']].map(([k,v]) => (<Box key={k} sx={{ display:'flex', justifyContent:'space-between', gap:2, borderBottom:'1px solid', borderColor:'divider', pb:1 }}><Typography variant="body2" color="text.secondary">{k}</Typography><Typography variant="body2" sx={{ fontWeight: 600, textAlign:'right' }}>{v}</Typography></Box>))}</Stack>}
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}><Button onClick={() => setViewing(null)}>Close</Button></DialogActions>
      </Dialog>

      <ConfirmDialog open={Boolean(confirm)} title="Delete Expense" message={confirm ? `Delete expense "${confirm.title}"?` : ''} onClose={() => setConfirm(null)} onConfirm={async () => { const result = await deleteExpense(confirm.id); if (result?.ok === false) { window.alert(result.message); return; } setConfirm(null); }} />
    </Box>
  );
}
