import { useMemo, useState } from 'react';
import {
  Box, Button, Card, CardContent, Dialog, DialogActions, DialogContent, DialogTitle, Grid, MenuItem, Stack,
  Table, TableBody, TableCell, TableHead, TableRow, TextField, Typography, Chip,
} from '../../components/tailwind/ui';
import { AddRoundedIcon } from '../../components/tailwind/icons';
import { Inventory2RoundedIcon } from '../../components/tailwind/icons';
import PageHeader from '../../components/common/PageHeader';
import StatCard from '../../components/common/StatCard';
import { useAppData } from '../../context/AppDataContext';
import { formatDate, formatNumber } from '../../utils/formatters';
import { getInventorySnapshot } from '../../utils/calculations';
import dayjs from 'dayjs';

const movementTypes = ['Stock Added', 'Empty Added', 'Damaged', 'Missing', 'Recovered', 'Full Sent Out', 'Empty Returned', 'Assigned To Rider', 'Returned From Rider'];

export default function InventoryPage() {
  const { inventory, deliveries, stockMovements, recordStockMovement } = useAppData();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [filterSize, setFilterSize] = useState('all');
  const [form, setForm] = useState({ canSize: '19L', type: 'Stock Added', quantity: 1, date: dayjs().format('YYYY-MM-DDTHH:mm'), reference: '', relatedName: '', notes: '', source: 'empty' });

  const snapshot = useMemo(() => getInventorySnapshot(inventory, deliveries), [inventory, deliveries]);

  const rows = useMemo(() => {
    return stockMovements
      .filter((m) => filterSize === 'all' || m.canSize === filterSize)
      .sort((a, b) => dayjs(b.date).valueOf() - dayjs(a.date).valueOf());
  }, [stockMovements, filterSize]);

  const handleSave = async () => {
    const qty = Number(form.quantity || 0);
    if (!qty || qty <= 0) { window.alert('Quantity must be greater than 0.'); return; }
    if (!dayjs(form.date).isValid()) { window.alert('Enter a valid date and time.'); return; }
    const result = await recordStockMovement({ ...form, quantity: qty, date: dayjs(form.date).toISOString() });
    if (!result.ok) { window.alert(result.message); return; }
    setDialogOpen(false);
    setForm({ canSize: '19L', type: 'Stock Added', quantity: 1, date: dayjs().format('YYYY-MM-DDTHH:mm'), reference: '', relatedName: '', notes: '', source: 'empty' });
  };

  const cards = [
    { size: '19L', color: 'primary' },
    { size: '12L', color: 'info' },
  ];

  return (
    <Box>
      <PageHeader title="Can Inventory" subtitle="Track 19L and 12L can stock, movements, damages and customer holdings." action={<Button variant="contained" startIcon={<AddRoundedIcon />} onClick={() => setDialogOpen(true)}>Record Stock Movement</Button>} />

      <Grid container spacing={2.25}>
        {cards.map(({ size, color }) => {
          const s = snapshot[size] || {};
          return (
            <Grid key={size} size={{ xs: 12, md: 6 }}>
              <Card sx={{ height: '100%' }}>
                <CardContent>
                  <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                    <Box>
                      <Typography variant="h6">{size} Water Cans</Typography>
                      <Typography variant="body2" color="text.secondary">Live stock summary</Typography>
                    </Box>
                    <Chip label={size} color={color} />
                  </Stack>
                  <Grid container spacing={1.5}>
                    {[
                      ['Total Full Cans', s.totalFull],
                      ['Total Empty Cans', s.totalEmpty],
                      ['Full Available', s.fullAvailable],
                      ['Empty Available', s.emptyAvailable],
                      ['Cans with Customers', s.withCustomers],
                      ['Cans with Riders', s.withRiders],
                      ['Damaged Cans', s.damaged],
                      ['Missing Cans', s.missing],
                    ].map(([label, value]) => (
                      <Grid key={label} size={{ xs: 6, sm: 3 }}>
                        <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: 'action.hover', height: '100%' }}>
                          <Typography variant="caption" color="text.secondary">{label}</Typography>
                          <Typography variant="h6" sx={{ mt: 0.25 }}>{formatNumber(value)}</Typography>
                        </Box>
                      </Grid>
                    ))}
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
          );
        })}
      </Grid>

      <Card sx={{ mt: 2.5 }}>
        <CardContent>
          <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ sm: 'center' }} spacing={2} sx={{ mb: 2 }}>
            <Box>
              <Typography variant="h6">Stock Movement History</Typography>
              <Typography variant="body2" color="text.secondary">Every stock change is recorded for audit and reconciliation.</Typography>
            </Box>
            <TextField select size="small" label="Can Size" value={filterSize} onChange={(e) => setFilterSize(e.target.value)} sx={{ minWidth: 160 }}>
              <MenuItem value="all">All Sizes</MenuItem>
              <MenuItem value="19L">19L</MenuItem>
              <MenuItem value="12L">12L</MenuItem>
            </TextField>
          </Stack>
          <Box sx={{ overflowX: 'auto' }}>
            <Table size="small" sx={{ minWidth: 950 }}>
              <TableHead>
                <TableRow>
                  <TableCell>Date</TableCell>
                  <TableCell>Transaction</TableCell>
                  <TableCell>Can Size</TableCell>
                  <TableCell>Type</TableCell>
                  <TableCell align="right">Qty</TableCell>
                  <TableCell>Reference</TableCell>
                  <TableCell>Related</TableCell>
                  <TableCell>Notes</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {rows.map((m) => (
                  <TableRow key={m.id} hover>
                    <TableCell>{formatDate(m.date)}</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>{m.id}</TableCell>
                    <TableCell>{m.canSize}</TableCell>
                    <TableCell><Chip size="small" label={m.type} variant="outlined" /></TableCell>
                    <TableCell align="right">{m.quantity}</TableCell>
                    <TableCell>{m.reference || '-'}</TableCell>
                    <TableCell>{m.relatedName || '-'}</TableCell>
                    <TableCell>{m.notes || '-'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Box>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>Record Stock Movement</DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2} sx={{ mt: 0.25 }}>
            <Grid size={{ xs: 12, sm: 6 }}><TextField select label="Can Size" fullWidth value={form.canSize} onChange={(e) => setForm({ ...form, canSize: e.target.value })}><MenuItem value="19L">19L</MenuItem><MenuItem value="12L">12L</MenuItem></TextField></Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField select label="Movement Type" fullWidth value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                {movementTypes.map((t) => <MenuItem key={t} value={t}>{t}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}><TextField label="Quantity" type="number" fullWidth value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} /></Grid>
            <Grid size={{ xs: 12, sm: 6 }}><TextField label="Date & Time" type="datetime-local" fullWidth value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} InputLabelProps={{ shrink: true }} /></Grid>
            {(form.type === 'Damaged' || form.type === 'Missing') && (
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField select label="Source" fullWidth value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })}>
                  <MenuItem value="empty">Empty stock</MenuItem>
                  <MenuItem value="full">Full stock</MenuItem>
                </TextField>
              </Grid>
            )}
            <Grid size={{ xs: 12, sm: 6 }}><TextField label="Reference" fullWidth value={form.reference} onChange={(e) => setForm({ ...form, reference: e.target.value })} /></Grid>
            <Grid size={{ xs: 12, sm: 6 }}><TextField label="Related Customer/Rider" fullWidth value={form.relatedName} onChange={(e) => setForm({ ...form, relatedName: e.target.value })} /></Grid>
            <Grid size={{ xs: 12 }}><TextField label="Notes" fullWidth multiline minRows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setDialogOpen(false)} color="inherit">Cancel</Button>
          <Button variant="contained" onClick={handleSave}>Save Movement</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
