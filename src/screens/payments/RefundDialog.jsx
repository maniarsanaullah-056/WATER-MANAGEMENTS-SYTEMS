'use client';
import { useState } from 'react';
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Grid, MenuItem, TextField } from '../../components/tailwind/ui';
import { formatCurrency } from '../../utils/formatters';
import { availableCredit } from '../../utils/waterAccounting';
import { paymentMethods } from '../../utils/paymentChannels';

const initial = { customerId:'', amount:'', method:'Cash', notes:'' };
export default function RefundDialog({open,onClose,accounts,recordRefund,onSaved}) {
  const [form,setForm]=useState(initial);
  const [error,setError]=useState('');
  const creditAccounts=accounts.filter(({balance})=>availableCredit(balance)>0);
  const selected=creditAccounts.find(({customer})=>customer.id===form.customerId);
  const reset=()=>{setForm(initial);setError('');onClose();};
  const update=(key)=>(e)=>{setForm(prev=>({...prev,[key]:e.target.value}));setError('');};
  const save=async () =>{
    const result=await recordRefund(form);
    if(!result.ok){setError(result.message);return;}
    onSaved(result.payment);
    reset();
  };
  return <Dialog open={open} onClose={reset} maxWidth="sm" fullWidth>
    <DialogTitle>Record Refund</DialogTitle>
    <DialogContent dividers>
      <Box className="mb-3 text-sm text-[var(--water-muted)]">Record money already returned to the customer. Only unused customer credit can be refunded.</Box>
      {error&&<p role="alert" className="mb-3 rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-900">{error}</p>}
      <Grid container spacing={2}>
        <Grid size={12}><TextField select label="Customer" fullWidth value={form.customerId} onChange={update('customerId')} helperText={!creditAccounts.length?'No customers have refundable credit.':selected?'Available credit: '+formatCurrency(availableCredit(selected.balance)):''}>
          <MenuItem value="">Select customer</MenuItem>{creditAccounts.map(({customer,balance})=><MenuItem key={customer.id} value={customer.id}>{customer.name} ({customer.id}) · {formatCurrency(availableCredit(balance))}</MenuItem>)}
        </TextField></Grid>
        <Grid size={{xs:12,sm:6}}><TextField label="Refund Amount (Rs.)" type="number" fullWidth value={form.amount} onChange={update('amount')} inputProps={{min:0.01,step:0.01}}/></Grid>
        <Grid size={{xs:12,sm:6}}><TextField select label="Refund Method" fullWidth value={form.method} onChange={update('method')}>{paymentMethods.map(m=><MenuItem key={m} value={m}>{m}</MenuItem>)}</TextField></Grid>
        <Grid size={12}><TextField label="Notes (optional)" fullWidth value={form.notes} onChange={update('notes')}/></Grid>
      </Grid>
    </DialogContent>
    <DialogActions><Button onClick={reset}>Cancel</Button><Button variant="contained" color="error" disabled={!creditAccounts.length} onClick={save}>Save Refund</Button></DialogActions>
  </Dialog>;
}

