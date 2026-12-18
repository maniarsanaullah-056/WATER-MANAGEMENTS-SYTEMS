import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Box, Button, Card, CardContent, Dialog, DialogActions, DialogContent, DialogTitle, Grid, IconButton,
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
import { formatCurrency, formatDate } from '../../utils/formatters';
import { getRiderStats } from '../../utils/calculations';
import { validateRider, hasErrors } from '../../utils/validators';

const emptyForm = { name: '', phone: '', address: '', joiningDate: new Date().toISOString().slice(0, 10), status: 'Active', notes: '' };

export default function RidersPage() {
  const router = useRouter();
  const { riders, deliveries, payments, addRider, updateRider, deleteRider } = useAppData();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [confirm, setConfirm] = useState(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const rows = useMemo(() => {
    return riders.map((r) => ({ ...r, stats: getRiderStats(r.id, deliveries, payments) }))
      .filter((r) => {
        const q = search.toLowerCase();
        const matchSearch = !q || [r.name, r.phone, r.id].some((v) => String(v || '').toLowerCase().includes(q));
        const matchStatus = statusFilter === 'all' || r.status === statusFilter;
        return matchSearch && matchStatus;
      })
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [riders, deliveries, payments, search, statusFilter]);

  const paged = rows.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
  const openAdd = () => { setEditing(null); setForm(emptyForm); setErrors({}); setDialogOpen(true); };
  const openEdit = (r) => { setEditing(r); setForm({ name: r.name, phone: r.phone, address: r.address || '', joiningDate: r.joiningDate, status: r.status, notes: r.notes || '' }); setErrors({}); setDialogOpen(true); };
  const handleSave = async () => {
    const e = validateRider(form);
    setErrors(e);
    if (hasErrors(e)) return;
    const result = await (editing ? updateRider(editing.id, form) : addRider(form));
    if (result?.ok === false) { window.alert(result.message); return; }
    setDialogOpen(false);
  };
  const handleDelete = async () => { if (!confirm) return; const res = await deleteRider(confirm.id); if (!res.ok) window.alert(res.message); setConfirm(null); };

  return (
    <Box>
      <PageHeader title="Riders" subtitle="Manage delivery riders, assignments and performance." action={<Button variant="contained" startIcon={<AddRoundedIcon />} onClick={openAdd}>Add Rider</Button>} />
      <Card sx={{ mb: 2.5 }}>
        <CardContent sx={{ pb: 2.25, '&:last-child': { pb: 2.25 } }}>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 7 }}>
              <TextField fullWidth size="small" placeholder="Search riders by name, phone or ID..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(0); }} InputProps={{ startAdornment: <InputAdornment position="start"><SearchRoundedIcon fontSize="small" /></InputAdornment> }} />
            </Grid>
            <Grid size={{ xs: 12, md: 5 }}>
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
          <Table sx={{ minWidth: 1100 }}>
            <TableHead>
              <TableRow>
                <TableCell>Rider ID</TableCell>
                <TableCell>Name</TableCell>
                <TableCell>Phone</TableCell>
                <TableCell>Joining Date</TableCell>
                <TableCell align="right">Assigned</TableCell>
                <TableCell align="right">Completed</TableCell>
                <TableCell align="right">Cans Delivered</TableCell>
                <TableCell align="right">Empty Collected</TableCell>
                <TableCell align="right">Collection</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {paged.length === 0 ? <TableRow><TableCell colSpan={11}><EmptyState title="No riders found" /></TableCell></TableRow> : paged.map((r) => (
                <TableRow key={r.id} hover>
                  <TableCell sx={{ fontWeight: 600 }}>{r.id}</TableCell>
                  <TableCell><Typography variant="body2" sx={{ fontWeight: 600 }}>{r.name}</Typography><Typography variant="caption" color="text.secondary">{r.address || '-'}</Typography></TableCell>
                  <TableCell>{r.phone}</TableCell>
                  <TableCell>{formatDate(r.joiningDate)}</TableCell>
                  <TableCell align="right">{r.stats.assignedCount}</TableCell>
                  <TableCell align="right">{r.stats.completedCount}</TableCell>
                  <TableCell align="right">{r.stats.delivered19 + r.stats.delivered12}</TableCell>
                  <TableCell align="right">{r.stats.emptyCollected19 + r.stats.emptyCollected12}</TableCell>
                  <TableCell align="right">{formatCurrency(r.stats.cashCollected)}</TableCell>
                  <TableCell><StatusChip status={r.status} /></TableCell>
                  <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                    <Tooltip title="View"><IconButton size="small" onClick={() => router.push(`/riders/${r.id}`)}><VisibilityRoundedIcon fontSize="small" /></IconButton></Tooltip>
                    <Tooltip title="Edit"><IconButton size="small" onClick={() => openEdit(r)}><EditRoundedIcon fontSize="small" /></IconButton></Tooltip>
                    <Tooltip title="Delete"><IconButton size="small" color="error" onClick={() => setConfirm(r)}><DeleteOutlineRoundedIcon fontSize="small" /></IconButton></Tooltip>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Box>
        <TablePagination component="div" count={rows.length} page={page} onPageChange={(_, p) => setPage(p)} rowsPerPage={rowsPerPage} onRowsPerPageChange={(e) => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); }} />
      </Card>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>{editing ? 'Edit Rider' : 'Add Rider'}</DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2} sx={{ mt: 0.25 }}>
            <Grid size={{ xs: 12, sm: 6 }}><TextField label="Rider Name" fullWidth value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} error={!!errors.name} helperText={errors.name} /></Grid>
            <Grid size={{ xs: 12, sm: 6 }}><TextField label="Phone Number" fullWidth value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} error={!!errors.phone} helperText={errors.phone} /></Grid>
            <Grid size={{ xs: 12 }}><TextField label="Address" fullWidth value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></Grid>
            <Grid size={{ xs: 12, sm: 6 }}><TextField label="Joining Date" type="date" fullWidth value={form.joiningDate} onChange={(e) => setForm({ ...form, joiningDate: e.target.value })} InputLabelProps={{ shrink: true }} error={!!errors.joiningDate} helperText={errors.joiningDate} /></Grid>
            <Grid size={{ xs: 12, sm: 6 }}><TextField select label="Status" fullWidth value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}><MenuItem value="Active">Active</MenuItem><MenuItem value="Inactive">Inactive</MenuItem></TextField></Grid>
            <Grid size={{ xs: 12 }}><TextField label="Notes" fullWidth multiline minRows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setDialogOpen(false)} color="inherit">Cancel</Button>
          <Button variant="contained" onClick={handleSave}>{editing ? 'Save Changes' : 'Add Rider'}</Button>
        </DialogActions>
      </Dialog>
      <ConfirmDialog open={Boolean(confirm)} title="Delete Rider" message={confirm ? `Delete ${confirm.name}? This is only allowed when the rider has no delivery or payment records.` : ''} onClose={() => setConfirm(null)} onConfirm={handleDelete} />
    </Box>
  );
}
