'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import dayjs from 'dayjs';
import PageHeader from '../../components/common/PageHeader';
import { Button } from '../../components/tailwind/ui';
import { SaveRoundedIcon } from '../../components/tailwind/icons';
import { useAppData } from '../../context/AppDataContext';
import { formatCurrency, formatDateTime, formatNumber } from '../../utils/formatters';

const methods=['Cash','Bank Transfer','Online Transfer','Easypaisa','JazzCash'];
const empty=()=>{
  const now=dayjs().format('YYYY-MM-DDTHH:mm');
  return {customerId:'',newCustomerName:'',newCustomerPhone:'',qty12:0,qty19:0,emptyReturn12:0,emptyReturn19:0,receivedAmount:0,method:'Cash',directCost:0,costMethod:'Cash',arrivedAt:now,handedOverAt:now,notes:''};
};
const fieldClass='water-form-native w-full rounded-lg border border-[var(--water-border)] bg-[var(--water-paper)] px-3 py-2 text-sm';
const section='rounded-2xl border border-[var(--water-border)] bg-[var(--water-paper)] p-4 md:p-5';
const cell='whitespace-nowrap px-3 py-2';
function Field({label,children}){
  return <label className="flex min-w-0 flex-col gap-1.5 text-sm font-semibold"><span>{label}</span>{children}</label>;
}
export default function PickupsPage(){
  const {customers,deliveries,payments,expenses,settings,recordPickup,voidPickup}=useAppData();
  const [form,setForm]=useState(empty);
  const [message,setMessage]=useState(null);
  const [voidId,setVoidId]=useState('');
  const [voidReason,setVoidReason]=useState('');
  const [paymentReturned,setPaymentReturned]=useState(false);
  const submitLock=useRef(false);
  const set=(key)=>(e)=>setForm((p)=>({...p,[key]:e.target.value}));
  const pickups=deliveries.filter(d=>d.fulfillment==='Pickup').sort((a,b)=>b.date.localeCompare(a.date));
  const liters=Number(form.qty12||0)*12+Number(form.qty19||0)*19;
  const billed=Number(form.qty12||0)*Number(settings.price12??220)+Number(form.qty19||0)*Number(settings.price19??350);
  const submit=async(event)=>{
    event.preventDefault();
    if(submitLock.current)return;
    submitLock.current=true;
    const result=await recordPickup(form);
    if(!result.ok){submitLock.current=false;setMessage({type:'error',text:result.message});return;}
    setForm(empty());
    setMessage({type:'success',text:'Pickup '+result.delivery.id+' saved. Customer history, payments and stock are updated.'});
    window.setTimeout(()=>{submitLock.current=false},500);
  };
  const openVoid=(id)=>{setVoidId(id);setVoidReason('');setPaymentReturned(false);setMessage(null);};
  const confirmVoid=async(event)=>{
    event.preventDefault();
    const result=await voidPickup(voidId,voidReason,paymentReturned);
    if(!result.ok){setMessage({type:'error',text:result.message});return;}
    setMessage({type:'success',text:'Pickup '+voidId+' voided. Stock and linked entries were reversed; history was kept.'});
    setVoidId('');
  };
  return <div className="space-y-4">
    <PageHeader title="Customer Pickup" subtitle="Record a counter handover and payment without assigning a rider." />
    <section className={section}>
      <h2 className="mb-4 text-lg font-bold">New customer pickup</h2>
      {message&&<p className={'mb-4 rounded-lg border px-3 py-2 text-sm '+(message.type==='error'?'border-red-300 bg-red-50 text-red-900':'border-emerald-300 bg-emerald-50 text-emerald-900')} role={message.type==='error'?'alert':'status'}>{message.text}</p>}
      <form onSubmit={submit}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Field label="Customer"><select required className={fieldClass} value={form.customerId} onChange={set('customerId')}><option value="">Select a customer</option><option value="__new__">New walk-in customer</option>{customers.filter(c=>c.status==='Active').map(c=><option key={c.id} value={c.id}>{c.name} ({c.id})</option>)}</select></Field>
          {form.customerId==='__new__'&&<>
            <Field label="Walk-in customer name"><input required maxLength={120} className={fieldClass} value={form.newCustomerName} onChange={set('newCustomerName')}/></Field>
            <Field label="Phone (optional)"><input type="tel" maxLength={35} className={fieldClass} value={form.newCustomerPhone} onChange={set('newCustomerPhone')}/></Field>
          </>}
          <Field label="12L cans"><input type="number" min="0" step="1" className={fieldClass} value={form.qty12} onChange={set('qty12')}/></Field>
          <Field label="19L cans"><input type="number" min="0" step="1" className={fieldClass} value={form.qty19} onChange={set('qty19')}/></Field>
          <Field label="12L empty cans returned"><input type="number" min="0" step="1" className={fieldClass} value={form.emptyReturn12} onChange={set("emptyReturn12")}/></Field>
          <Field label="19L empty cans returned"><input type="number" min="0" step="1" className={fieldClass} value={form.emptyReturn19} onChange={set("emptyReturn19")}/></Field>
          <Field label="Arrival date and time"><input required type="datetime-local" className={fieldClass} value={form.arrivedAt} onChange={set('arrivedAt')}/></Field>
          <Field label="Handover date and time"><input required type="datetime-local" min={form.arrivedAt||undefined} className={fieldClass} value={form.handedOverAt} onChange={set('handedOverAt')}/></Field>
          <Field label="Amount received (Rs.)"><input type="number" min="0" step="0.01" className={fieldClass} value={form.receivedAmount} onChange={set('receivedAmount')}/></Field>
          <Field label="Payment method"><select className={fieldClass} value={form.method} onChange={set('method')}>{methods.map(method=><option key={method}>{method}</option>)}</select></Field>
          <Field label="Pickup cost (Rs., optional)"><input type="number" min="0" step="0.01" className={fieldClass} value={form.directCost} onChange={set('directCost')}/></Field>
          {Number(form.directCost) > 0 && <Field label="Cost paid by"><select className={fieldClass} value={form.costMethod} onChange={set("costMethod")}>{methods.map((method)=><option key={method}>{method}</option>)}</select></Field>}
          <Field label="Notes (optional)"><input maxLength={500} className={fieldClass} value={form.notes} onChange={set('notes')}/></Field>
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm">
          <span className="font-semibold">{formatNumber(liters)} L · Billed {formatCurrency(billed)} · Balance for this pickup {formatCurrency(billed-Number(form.receivedAmount||0))}</span>
          <Button type="submit" variant="contained" startIcon={<SaveRoundedIcon fontSize="small" />}>Save pickup</Button>
        </div>
        <p className="mt-2 text-xs text-[var(--water-muted)]">Enter only costs that have not already been recorded in Expenses. Amount received is the money kept after any change.</p>
      </form>
    </section>
    {voidId && <section className={section} aria-label="Void Pickup">
      <h2 className="mb-2 text-lg font-bold">Void pickup {voidId}</h2>
      <p className="mb-3 text-sm">For same-day mistakes only. Confirm that any previously hand-delivered cans have been returned to the appropriate stock and any received payment has already been returned. This records the reversal; it does not send money.</p>
      <form onSubmit={confirmVoid} className="space-y-3">
        <Field label="Void reason"><input required maxLength={250} className={fieldClass} value={voidReason} onChange={e=>setVoidReason(e.target.value)}/></Field>
        {payments.some((p)=>p.pickupId===voidId&&Number(p.amount)>0)&&<label className="flex gap-2 text-sm"><input type="checkbox" checked={paymentReturned} onChange={e=>setPaymentReturned(e.target.checked)}/>I already returned the received payment.</label>}
        <div className="flex gap-2"><Button type="submit" variant="contained" color="error">Confirm void</Button><Button type="button" variant="outlined" onClick={()=>setVoidId("")}>Keep pickup</Button></div>
      </form>
    </section>}
    <section className={section}>
      <h2 className="mb-4 text-lg font-bold">Pickup history</h2>
      {!pickups.length?<p className="text-sm text-[var(--water-muted)]">No customer pickups yet.</p>:<div className="overflow-x-auto"><table className="water-table">
        <thead><tr>{['Pickup ID','Customer','Arrival','Handover','12L','19L','Empty returned','Total litres','Billed','Received','Method','Cost','Status'].map(label=><th key={label} scope="col" className={cell}>{label}</th>)}</tr></thead>
        <tbody>{pickups.map(p=>{
          const linked=payments.filter(row=>row.pickupId===p.id);
          const payment=linked.find(row=>Number(row.amount)>0);
          const netReceived=linked.reduce((n,row)=>n+Number(row.amount||0),0);
          const netCost=expenses.filter(row=>row.pickupId===p.id).reduce((n,row)=>n+Number(row.amount||0),0);
          return <tr key={p.id}><td className={cell}>{p.id}</td><td className={cell}><Link href={'/customers/'+p.customerId} className="font-semibold text-[var(--water-primary)]">{customers.find(c=>c.id===p.customerId)?.name||p.customerId}</Link></td><td className={cell}>{formatDateTime(p.arrivedAt)}</td><td className={cell}>{formatDateTime(p.handedOverAt||p.date)}</td><td className={cell}>{p.qty12}</td><td className={cell}>{p.qty19}</td><td className={cell}>{p.emptyReturn12||0} × 12L / {p.emptyReturn19||0} × 19L</td><td className={cell}>{p.totalLitres}</td><td className={cell}>{formatCurrency(p.totalAmount)}{p.creditApplied>0&&<small className="block">Credit applied: {formatCurrency(p.creditApplied)} · Bill after credit: {formatCurrency(p.amountDueAfterCredit)}</small>}</td><td className={cell}>{formatCurrency(netReceived)}</td><td className={cell}>{payment?.method||'Unpaid'}</td><td className={cell}>{formatCurrency(netCost)}</td><td className={cell}>{p.voidedAt?<span title={p.voidReason}>Voided</span>:<button type="button" onClick={()=>openVoid(p.id)} className="rounded-lg border px-2 py-1">Void pickup</button>}</td></tr>;
        })}</tbody>
      </table></div>}
    </section>
  </div>;
}

