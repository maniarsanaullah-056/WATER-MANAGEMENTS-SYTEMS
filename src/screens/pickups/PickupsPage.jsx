'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import dayjs from 'dayjs';
import PageHeader from '../../components/common/PageHeader';
import { useAppData } from '../../context/AppDataContext';
import { formatCurrency, formatDateTime, formatNumber } from '../../utils/formatters';

const methods=['Cash','Bank Transfer','Online Transfer','Easypaisa','JazzCash'];
const empty=()=>{
  const now=dayjs().format('YYYY-MM-DDTHH:mm');
  return {customerId:'',newCustomerName:'',newCustomerPhone:'',qty12:0,qty19:0,receivedAmount:0,method:'Cash',directCost:0,arrivedAt:now,handedOverAt:now,notes:''};
};
const fieldClass='w-full rounded-lg border border-[var(--water-border)] bg-[var(--water-paper)] px-3 py-2 text-sm';
const section='rounded-2xl border border-[var(--water-border)] bg-[var(--water-paper)] p-4 md:p-5';
const cell='whitespace-nowrap px-3 py-2';
function Field({label,children}){
  return <label className="flex min-w-0 flex-col gap-1.5 text-sm font-semibold"><span>{label}</span>{children}</label>;
}
export default function PickupsPage(){
  const {customers,deliveries,payments,expenses,settings,recordPickup}=useAppData();
  const [form,setForm]=useState(empty);
  const [message,setMessage]=useState(null);
  const submitLock=useRef(false);
  const set=(key)=>(e)=>setForm((p)=>({...p,[key]:e.target.value}));
  const pickups=deliveries.filter(d=>d.fulfillment==='Pickup').sort((a,b)=>b.date.localeCompare(a.date));
  const liters=Number(form.qty12||0)*12+Number(form.qty19||0)*19;
  const billed=Number(form.qty12||0)*Number(settings.price12??220)+Number(form.qty19||0)*Number(settings.price19??350);
  const submit=(event)=>{
    event.preventDefault();
    if(submitLock.current)return;
    const result=recordPickup(form);
    if(!result.ok){setMessage({type:'error',text:result.message});return;}
    submitLock.current=true;
    setForm(empty());
    setMessage({type:'success',text:'Pickup '+result.delivery.id+' saved. Customer history, payments and stock are updated.'});
    window.setTimeout(()=>{submitLock.current=false},500);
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
          <Field label="Arrival date and time"><input required type="datetime-local" className={fieldClass} value={form.arrivedAt} onChange={set('arrivedAt')}/></Field>
          <Field label="Handover date and time"><input required type="datetime-local" min={form.arrivedAt||undefined} className={fieldClass} value={form.handedOverAt} onChange={set('handedOverAt')}/></Field>
          <Field label="Amount received (Rs.)"><input type="number" min="0" step="0.01" className={fieldClass} value={form.receivedAmount} onChange={set('receivedAmount')}/></Field>
          <Field label="Payment method"><select className={fieldClass} value={form.method} onChange={set('method')}>{methods.map(method=><option key={method}>{method}</option>)}</select></Field>
          <Field label="Pickup cost (Rs., optional)"><input type="number" min="0" step="0.01" className={fieldClass} value={form.directCost} onChange={set('directCost')}/></Field>
          <Field label="Notes (optional)"><input maxLength={500} className={fieldClass} value={form.notes} onChange={set('notes')}/></Field>
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm">
          <span className="font-semibold">{formatNumber(liters)} L · Billed {formatCurrency(billed)} · Balance for this pickup {formatCurrency(billed-Number(form.receivedAmount||0))}</span>
          <button type="submit" className="rounded-xl bg-sky-700 px-4 py-2.5 font-semibold text-white hover:bg-sky-800">Save pickup</button>
        </div>
        <p className="mt-2 text-xs text-[var(--water-muted)]">Enter only costs that have not already been recorded in Expenses. Amount received is the money kept after any change.</p>
      </form>
    </section>
    <section className={section}>
      <h2 className="mb-4 text-lg font-bold">Pickup history</h2>
      {!pickups.length?<p className="text-sm text-[var(--water-muted)]">No customer pickups yet.</p>:<div className="overflow-x-auto"><table className="water-table">
        <thead><tr>{['Pickup ID','Customer','Arrival','Handover','12L','19L','Total litres','Billed','Received','Method','Cost'].map(label=><th key={label} scope="col" className={cell}>{label}</th>)}</tr></thead>
        <tbody>{pickups.map(p=>{
          const payment=payments.find(row=>row.pickupId===p.id);
          const cost=expenses.find(row=>row.pickupId===p.id);
          return <tr key={p.id}><td className={cell}>{p.id}</td><td className={cell}><Link href={'/customers/'+p.customerId} className="font-semibold text-[var(--water-primary)]">{customers.find(c=>c.id===p.customerId)?.name||p.customerId}</Link></td><td className={cell}>{formatDateTime(p.arrivedAt)}</td><td className={cell}>{formatDateTime(p.handedOverAt||p.date)}</td><td className={cell}>{p.qty12}</td><td className={cell}>{p.qty19}</td><td className={cell}>{p.totalLitres}</td><td className={cell}>{formatCurrency(p.totalAmount)}</td><td className={cell}>{formatCurrency(payment?.amount||0)}</td><td className={cell}>{payment?.method||'Unpaid'}</td><td className={cell}>{formatCurrency(cost?.amount||0)}</td></tr>;
        })}</tbody>
      </table></div>}
    </section>
  </div>;
}

