import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Box, Button, Card, CardContent, Chip, Dialog, DialogActions, DialogContent, DialogTitle,
  Grid, IconButton, InputAdornment, MenuItem, Stack, Table, TableBody, TableCell, TableHead, TableRow,
  TextField, Tooltip, Typography, TablePagination,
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
import { formatCurrency, formatDate } from '../../utils/formatters';
import { getCustomerBalance, getCustomerCanStats } from '../../utils/calculations';
import { validateCustomer, hasErrors } from '../../utils/validators';

const areas = ['F.B. Area', 'Gulshan-e-Iqbal', 'DHA Phase 5', 'PECHS', 'North Karachi', 'Karsaz', 'DHA Phase 8', 'North Nazimabad', 'Clifton', 'Gulistan-e-Johar', 'Buffer Zone', 'Bahadurabad', 'Malir', 'PIB Colony', 'SMCHS', 'Orangi Town', 'Saddar'];

const emptyForm = { name: '', phone: '', altPhone: '', address: '', area: '', registrationDate: new Date().toISOString().slice(0, 10), notes: '', status: 'Active', openingBalance: 0 };

export default function CustomersPage() {
  const router = useRouter();
  const { customers, deliveries, payments, addCustomer, updateCustomer, deleteCustomer } = useAppData();
  const [search, setSearch] = useState('');
  const [areaFilter, setAreaFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [confirm, setConfirm] = useState(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [sortBy, setSortBy] = useState('registrationDate');
  const [sortDir, setSortDir] = useState('desc');

  const rows = useMemo(() => {
    return customers.map((c) => {
      const stats = getCustomerCanStats(c.id, deliveries);
      const balance = getCustomerBalance(c, deliveries, payments);
      return { ...c, ...stats, balance, remainingCans: stats.outstanding19 + stats.outstanding12 };
    }).filter((c) => {
      const q = search.toLowerCase();
      const matchSearch = !q || [c.name, c.phone, c.area, c.id, c.address].some((v) => String(v || '').toLowerCase().includes(q));
      const matchArea = areaFilter === 'all' || c.area === areaFilter;
      const matchStatus = statusFilter === 'all' || c.status === statusFilter;
      return matchSearch && matchArea && matchStatus;
    }).sort((a, b) => {
      const dir = sortDir === 'asc' ? 1 : -1;
      const av = a[sortBy] ?? '';
      const bv = b[sortBy] ?? '';
      if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * dir;
      return String(av).localeCompare(String(bv)) * dir;
    });
  }, [customers, deliveries, payments, search, areaFilter, statusFilter, sortBy, sortDir]);

  const paged = rows.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  const openAdd = () => { setEditing(null); setForm(emptyForm); setErrors({}); setDialogOpen(true); };
  const openEdit = (customer) => {
    setEditing(customer);
    setForm({ name: customer.name, phone: customer.phone, altPhone: customer.altPhone || '', address: customer.address, area: customer.area, registrationDate: customer.registrationDate, notes: customer.notes || '', status: customer.status, openingBalance: customer.openingBalance || 0 });
    setErrors({});
    setDialogOpen(true);
  };

  const handleSave = async () => {
    const nextErrors = validateCustomer(form);
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) return;
    const result = await (editing ? updateCustomer(editing.id, form) : addCustomer(form));
    if (result?.ok === false) { window.alert(result.message); return; }
    setDialogOpen(false);
  };

  const handleDelete = async () => {
    if (!confirm) return;
    const res = await deleteCustomer(confirm.id);
    if (!res.ok) window.alert(res.message);
    setConfirm(null);
  };

  const toggleSort = (key) => {
    if (sortBy === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else { setSortBy(key); setSortDir('asc'); }
  };

  const SortLabel = ({ id, label }) => (
    <Box component="span" onClick={() => toggleSort(id)} sx={{ cursor: 'pointer', userSelect: 'none', fontWeight: 700 }}>
      {label}{sortBy === id ? (sortDir === 'asc' ? ' ↑' : ' ↓') : ''}
    </Box>
  );

  return (
    <Box>
      <PageHeader
        title="Customers"
        subtitle="Manage customer accounts, delivery history, balances and can tracking."
        action={<Button variant="contained" startIcon={<AddRoundedIcon />} onClick={openAdd}>Add Customer</Button>}
      />

      <Card sx={{ mb: 2.5 }}>
        <CardContent sx={{ pb: 2.25, '&:last-child': { pb: 2.25 } }}>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 5 }}>
              <TextField fullWidth size="small" placeholder="Search by name, phone, area, ID..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(0); }}
                InputProps={{ startAdornment: <InputAdornment position="start"><SearchRoundedIcon fontSize="small" /></InputAdornment> }} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3.5 }}>
              <TextField select fullWidth size="small" label="Area" value={areaFilter} onChange={(e) => { setAreaFilter(e.target.value); setPage(0); }}>
                <MenuItem value="all">All Areas</MenuItem>
                {areas.map((a) => <MenuItem key={a} value={a}>{a}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3.5 }}>
              <TextField select fullWidth size="small" label="Status" value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(0); }}>
                <MenuItem value="all">All Statuses</MenuItem>
                <MenuItem value="Active">Active</MenuItem>
                <MenuItem value="Inactive">Inactive</MenuItem>
              </TextField>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Card>
        <Box sx={{ overflowX: 'auto' }}>
          <Table sx={{ minWidth: 1200 }}>
            <TableHead>
              <TableRow>
                <TableCell><SortLabel id="id" label="Customer ID" /></TableCell>
                <TableCell><SortLabel id="name" label="Name" /></TableCell>
                <TableCell>Phone</TableCell>
                <TableCell>Address</TableCell>
                <TableCell><SortLabel id="area" label="Area" /></TableCell>
                <TableCell><SortLabel id="registrationDate" label="Registered" /></TableCell>
                <TableCell align="right">Delivered</TableCell>
                <TableCell align="right">Returned</TableCell>
                <TableCell align="right">Remaining</TableCell>
                <TableCell align="right"><SortLabel id="balance" label="Balance" /></TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {paged.length === 0 ? (
                <TableRow><TableCell colSpan={12}><EmptyState title="No customers found" description="Add a new customer or adjust your filters." /></TableCell></TableRow>
              ) : paged.map((c) => (
                <TableRow key={c.id} hover>
                  <TableCell sx={{ fontWeight: 600 }}>{c.id}</TableCell>
                  <TableCell>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>{c.name}</Typography>
                  </TableCell>
                  <TableCell>{c.phone}</TableCell>
                  <TableCell sx={{ maxWidth: 220 }}><Typography variant="body2" noWrap title={c.address}>{c.address}</Typography></TableCell>
                  <TableCell>{c.area}</TableCell>
                  <TableCell>{formatDate(c.registrationDate)}</TableCell>
                  <TableCell align="right">{c.delivered19 + c.delivered12}</TableCell>
                  <TableCell align="right">{c.returned19 + c.returned12}</TableCell>
                  <TableCell align="right">
                    <Chip size="small" label={c.remainingCans} color={c.remainingCans > 0 ? 'warning' : 'default'} variant="outlined" />
                  </TableCell>
                  <TableCell align="right" sx={{ fontWeight: 600, color: c.balance > 0 ? 'warning.main' : c.balance < 0 ? 'success.main' : 'text.primary' }}>
                    {formatCurrency(c.balance)}
                  </TableCell>
                  <TableCell><StatusChip status={c.status} /></TableCell>
                  <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                    <Tooltip title="View details"><IconButton size="small" onClick={() => router.push(`/customers/${c.id}`)}><VisibilityRoundedIcon fontSize="small" /></IconButton></Tooltip>
                    <Tooltip title="Edit"><IconButton size="small" onClick={() => openEdit(c)}><EditRoundedIcon fontSize="small" /></IconButton></Tooltip>
                    <Tooltip title="Delete"><IconButton size="small" color="error" onClick={() => setConfirm(c)}><DeleteOutlineRoundedIcon fontSize="small" /></IconButton></Tooltip>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Box>
        <TablePagination component="div" count={rows.length} page={page} onPageChange={(_, p) => setPage(p)} rowsPerPage={rowsPerPage} onRowsPerPageChange={(e) => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); }} rowsPerPageOptions={[5, 10, 20]} />
      </Card>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>{editing ? 'Edit Customer' : 'Add New Customer'}</DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2} sx={{ mt: 0.25 }}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField label="Full Name" fullWidth value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} error={!!errors.name} helperText={errors.name} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField label="Phone Number" fullWidth value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} error={!!errors.phone} helperText={errors.phone} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField label="Alternate Phone" fullWidth value={form.altPhone} onChange={(e) => setForm({ ...form, altPhone: e.target.value })} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField label="Area" fullWidth value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })} error={!!errors.area} helperText={errors.area || 'e.g. Gulshan-e-Iqbal'} />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField label="Complete Address" fullWidth value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} error={!!errors.address} helperText={errors.address} />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField label="Registration Date" type="date" fullWidth value={form.registrationDate} onChange={(e) => setForm({ ...form, registrationDate: e.target.value })} InputLabelProps={{ shrink: true }} error={!!errors.registrationDate} helperText={errors.registrationDate} />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField select label="Account Status" fullWidth value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <MenuItem value="Active">Active</MenuItem>
                <MenuItem value="Inactive">Inactive</MenuItem>
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField label="Opening Balance (Rs.)" type="number" fullWidth value={form.openingBalance} onChange={(e) => setForm({ ...form, openingBalance: e.target.value })} helperText="Use for previous outstanding/advance (negative for advance)." />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField label="Notes" fullWidth multiline minRows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setDialogOpen(false)} color="inherit">Cancel</Button>
          <Button variant="contained" onClick={handleSave}>{editing ? 'Save Changes' : 'Add Customer'}</Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog
        open={Boolean(confirm)}
        title="Delete Customer"
        message={confirm ? `Delete ${confirm.name}? This is only allowed when the customer has no delivery or payment records.` : ''}
        onClose={() => setConfirm(null)}
        onConfirm={handleDelete}
      />
    </Box>
  );
}
