import { useRef, useState } from 'react';
import {
  Box, Button, Card, CardContent, Divider, Grid, MenuItem, Stack, Switch, TextField, Typography, Alert,
} from '../../components/tailwind/ui';
import { SaveRoundedIcon } from '../../components/tailwind/icons';
import { DownloadRoundedIcon } from '../../components/tailwind/icons';
import { UploadRoundedIcon } from '../../components/tailwind/icons';
import { RestartAltRoundedIcon } from '../../components/tailwind/icons';
import PageHeader from '../../components/common/PageHeader';
import { useAppData } from '../../context/AppDataContext';
import { setWorkspaceTheme, useWorkspaceTheme } from '../../theme/localTheme';

export default function SettingsPage() {
  const { settings, updateSettings, exportAll, importAll, resetDemo, live } = useAppData();
  const mode = useWorkspaceTheme();
  const [form, setForm] = useState({
    companyName: settings.companyName || '',
    logoText: settings.logoText || '',
    phone: settings.phone || '',
    email: settings.email || '',
    address: settings.address || '',
    price19: settings.price19 ?? 350,
    price12: settings.price12 ?? 220,
    defaultDeliveryCharges: settings.defaultDeliveryCharges ?? 0,
    defaultAdditionalCharges: settings.defaultAdditionalCharges ?? 0,
    currency: settings.currency || 'PKR',
    currencySymbol: settings.currencySymbol || 'Rs.',
    dateFormat: settings.dateFormat || 'DD MMM YYYY',
    notifications: settings.notifications || { lowStock: true, outstandingBalances: true, dailySummary: true },
  });
  const [message, setMessage] = useState(null);
  const fileRef = useRef();

  const save = async () => {
    const result = await updateSettings({
      ...form,
      price19: Number(form.price19 || 0),
      price12: Number(form.price12 || 0),
      defaultDeliveryCharges: Number(form.defaultDeliveryCharges || 0),
      defaultAdditionalCharges: Number(form.defaultAdditionalCharges || 0),
    });
    if (result?.ok === false) { setMessage({ type: 'error', text: result.message }); return; }
    setMessage({ type: 'success', text: 'Settings saved successfully. New prices apply to future deliveries only.' });
  };

  const handleExport = () => {
    const data = exportAll();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pure-water-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setMessage({ type: 'success', text: 'Data exported as JSON.' });
  };

  const handleImport = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const json = JSON.parse(text);
      if (!window.confirm('Restore this backup? It will replace the current records. Export a backup first if you want to keep them.')) return;
      importAll(json);
      setMessage({ type: 'success', text: 'Data imported successfully. The app is now using the imported dataset.' });
      // refresh form from imported settings
      const s = json.settings || {};
      setForm((prev) => ({ ...prev, ...s }));
    } catch (err) {
      setMessage({ type: 'error', text: err.message || 'Failed to import data.' });
    } finally {
      e.target.value = '';
    }
  };

  const handleReset = () => {
    if (window.confirm('Reset all demo data to the original sample dataset? Current changes will be lost.')) {
      resetDemo();
      setMessage({ type: 'success', text: 'Demo data has been reset to the original sample dataset.' });
      setTimeout(() => window.location.reload(), 400);
    }
  };

  return (
    <Box>
      <PageHeader title="Settings" subtitle="Configure company details, pricing, preferences and demo data." action={<Button variant="contained" startIcon={<SaveRoundedIcon />} onClick={save}>Save Settings</Button>} />

      {message && <Alert severity={message.type} sx={{ mb: 2.5 }} onClose={() => setMessage(null)}>{message.text}</Alert>}

      <Grid container spacing={2.25}>
        <Grid size={{ xs: 12, lg: 6 }}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 0.5 }}>Company Settings</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>Business identity shown across the admin workspace.</Typography>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6 }}><TextField label="Company Name" fullWidth value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} /></Grid>
                <Grid size={{ xs: 12, sm: 6 }}><TextField label="Logo / Short Name" fullWidth value={form.logoText} onChange={(e) => setForm({ ...form, logoText: e.target.value })} /></Grid>
                <Grid size={{ xs: 12, sm: 6 }}><TextField label="Phone Number" fullWidth value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></Grid>
                <Grid size={{ xs: 12, sm: 6 }}><TextField label="Email" fullWidth value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Grid>
                <Grid size={{ xs: 12 }}><TextField label="Business Address" fullWidth value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, lg: 6 }}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 0.5 }}>Water Pricing</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>Default prices used for new deliveries. Existing delivery records keep their saved prices.</Typography>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6 }}><TextField label="19L Can Price (Rs.)" type="number" fullWidth value={form.price19} onChange={(e) => setForm({ ...form, price19: e.target.value })} /></Grid>
                <Grid size={{ xs: 12, sm: 6 }}><TextField label="12L Can Price (Rs.)" type="number" fullWidth value={form.price12} onChange={(e) => setForm({ ...form, price12: e.target.value })} /></Grid>
                <Grid size={{ xs: 12, sm: 6 }}><TextField label="Default Delivery Charges (Rs.)" type="number" fullWidth value={form.defaultDeliveryCharges} onChange={(e) => setForm({ ...form, defaultDeliveryCharges: e.target.value })} /></Grid>
                <Grid size={{ xs: 12, sm: 6 }}><TextField label="Default Additional Charges (Rs.)" type="number" fullWidth value={form.defaultAdditionalCharges} onChange={(e) => setForm({ ...form, defaultAdditionalCharges: e.target.value })} /></Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, lg: 6 }}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 0.5 }}>System Settings</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>Display and notification preferences.</Typography>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6 }}><TextField label="Currency" fullWidth value={form.currency} onChange={(e) => setForm({ ...form, currency: e.target.value })} helperText="Default: PKR" disabled={live} /></Grid>
                <Grid size={{ xs: 12, sm: 6 }}><TextField label="Currency Symbol" fullWidth value={form.currencySymbol} onChange={(e) => setForm({ ...form, currencySymbol: e.target.value })} helperText="Default: Rs." /></Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField select label="Date Format" fullWidth value={form.dateFormat} onChange={(e) => setForm({ ...form, dateFormat: e.target.value })}>
                    <MenuItem value="DD MMM YYYY">DD MMM YYYY</MenuItem>
                    <MenuItem value="YYYY-MM-DD">YYYY-MM-DD</MenuItem>
                    <MenuItem value="DD/MM/YYYY">DD/MM/YYYY</MenuItem>
                  </TextField>
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField select label="Theme" fullWidth value={mode} onChange={(e) => setWorkspaceTheme(e.target.value)} helperText="Saved in this browser only.">
                    <MenuItem value="light">Light</MenuItem>
                    <MenuItem value="dark">Dark</MenuItem>
                  </TextField>
                </Grid>
              </Grid>
              <Divider sx={{ my: 2 }} />
              <Typography variant="subtitle2" sx={{ mb: 1 }}>Notification Preferences</Typography>
              <Stack spacing={1}>
                {[['lowStock', 'Low stock alerts'], ['outstandingBalances', 'Outstanding balance reminders'], ['dailySummary', 'Daily summary notifications']].map(([key, label]) => (
                  <Box key={key} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="body2">{label}</Typography>
                    <Switch checked={Boolean(form.notifications?.[key])} onChange={(e) => setForm({ ...form, notifications: { ...form.notifications, [key]: e.target.checked } })} />
                  </Box>
                ))}
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, lg: 6 }}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 0.5 }}>Data Management</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>{live ? 'Export a copy of the live records. Import and reset are disabled for live data.' : 'Backup, restore, or reset the local demo dataset stored in this browser.'}</Typography>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mb: 2 }}>
                <Button variant="outlined" startIcon={<DownloadRoundedIcon />} onClick={handleExport}>Export JSON</Button>
                <Button variant="outlined" startIcon={<UploadRoundedIcon />} disabled={live} onClick={() => fileRef.current?.click()}>Import JSON</Button>
                <input ref={fileRef} type="file" accept="application/json" hidden onChange={handleImport} />
              </Stack>
              <Divider sx={{ my: 2 }} />
              <Typography variant="subtitle2" sx={{ mb: 1 }}>Reset Demo Data</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Restores the original sample customers, riders, deliveries, payments, expenses, inventory and settings. This is useful for client presentations.
              </Typography>
              <Button color="error" variant="outlined" startIcon={<RestartAltRoundedIcon />} disabled={live} onClick={handleReset}>Reset Demo Data</Button>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
