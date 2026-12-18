'use client';
import {useEffect,useRef,useState} from 'react';
import {AppDataContext} from './AppDataContext';
import {waterApi} from '../services/waterApi';
import {exportData} from '../services/storage/storage';

const empty={customers:[],riders:[],deliveries:[],payments:[],expenses:[],inventory:[],stockMovements:[],notifications:[],settings:{}};
const numeric=new Set(['openingBalance','qty12','qty19','emptyReturn12','emptyReturn19','amount','receivedAmount','directCost','quantity','price12','price19','deliveryCharges','additionalCharges']);
const numberFields=record=>Object.fromEntries(Object.entries(record).map(([k,v])=>[k,numeric.has(k)?Number(v===''?0:v):v]));
const edits=['updateCustomer','updateRider','updateDelivery','updatePayment','updateExpense'];
const deletes=['deleteCustomer','deleteRider','deleteDelivery','deletePayment','deleteExpense'];
const raw=['addCustomer','addRider','addDelivery','addPayment','addExpense','recordPickup','recordRefund','recordStockMovement','updateSettings','markAllNotificationsRead'];

export default function LiveDataProvider({children}){
  const [state,setState]=useState(null),[account,setAccount]=useState(null),[screen,setScreen]=useState('loading');
  const [setupAvailable,setSetupAvailable]=useState(false),[error,setError]=useState(''),[busy,setBusy]=useState(false);
  const gate=useRef(false), needsReload=useRef(false);
  async function refresh(){
    try{const snapshot=await waterApi('/bootstrap');setState(snapshot);needsReload.current=false;setError('');}
    catch(e){if(e.status===401){setState(null);setAccount(null);setScreen('signin');}throw e;}
  }
  useEffect(()=>{let current=true;
    (async()=>{
      try{
        const {admin}=await waterApi('/auth/me');
        const snapshot=await waterApi('/bootstrap');
        if(current){setAccount(admin);setState(snapshot);setScreen('ready');}
      }catch(e){
        if(!current)return;
        if(e.status===401){setScreen('signin');try{const config=await waterApi('/auth/status');if(current)setSetupAvailable(config.setupAvailable);}catch(err){if(current)setError(err.message);}}
        else{setError(e.message);setScreen('unavailable');}
      }
    })();
    return()=>{current=false;};
  },[]);
  const failure=message=>({ok:false,message});
  async function action(name,body){
    if(gate.current)return failure('Another change is still being saved.');
    if(needsReload.current)return failure('Refresh the current records before making another change.');
    gate.current=true;setBusy(true);setError('');
    let committed=false;
    try{
      const {result}=await waterApi('/actions/'+name,body);
      committed=true;
      try{await refresh();}catch(e){needsReload.current=true;setError('Saved on the server. Refresh to load the updated records. '+e.message);}
      return result&&typeof result==='object'?{...result,ok:true}:{ok:true};
    }catch(e){
      if(e.uncertain)needsReload.current=true;
      if(e.status===401){setState(null);setAccount(null);setScreen('signin');}
      setError(e.message);
      return committed?{ok:true}:failure(e.message);
    }finally{gate.current=false;setBusy(false);}
  }
  async function authenticate(event){
    event.preventDefault();
    if(gate.current)return;
    const data=new FormData(event.currentTarget);
    const payload={email:data.get('email'),password:data.get('password')};
    if(setupAvailable)payload.setupKey=data.get('setupKey');
    gate.current=true;setBusy(true);setError('');
    try{
      const {admin}=await waterApi('/auth/'+(setupAvailable?'signup':'signin'),payload);
      setSetupAvailable(false);setAccount(admin);
      await refresh();setScreen('ready');
    }catch(e){
      setError(e.message);
      if(e.status===409)setSetupAvailable(false);
    }finally{gate.current=false;setBusy(false);}
  }
  async function signOut(){
    if(gate.current)return;
    gate.current=true;setBusy(true);
    try{await waterApi('/auth/signout',{});setState(null);setAccount(null);setScreen('signin');setError('');needsReload.current=false;}
    catch(e){setError(e.message);}finally{gate.current=false;setBusy(false);}
  }
  if(screen!=='ready'||!state)return <main className="mx-auto mt-16 max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-slate-900 shadow-sm">
    <h1 className="mb-2 text-2xl font-bold">Water Management</h1>
    {screen==='loading'?<p role="status">Checking admin session…</p>:screen==='unavailable'?<button className="rounded-lg border px-4 py-2" onClick={()=>window.location.reload()}>Retry connection</button>:
      <form className="grid gap-4" onSubmit={authenticate}>
        <p>{setupAvailable?'Create the one-time administrator account.':'Sign in to the admin workspace.'}</p>
        <label>Email<input className="block w-full rounded-lg border p-2" name="email" type="email" autoComplete="username" required/></label>
        <label>Password<input className="block w-full rounded-lg border p-2" name="password" type="password" autoComplete={setupAvailable?'new-password':'current-password'} minLength={setupAvailable?12:undefined} required/></label>
        {setupAvailable&&<label>Admin setup key<input className="block w-full rounded-lg border p-2" name="setupKey" type="password" autoComplete="off" required/></label>}
        <button className="rounded-lg bg-sky-700 px-4 py-2 font-semibold text-white disabled:opacity-60" disabled={busy}>{busy?'Please wait…':setupAvailable?'Create admin':'Sign in'}</button>
      </form>}
    {error&&<p className="mt-3 text-red-800" role="alert">{error}</p>}
  </main>;
  const value={...empty,...state, live:true, saveBusy:busy, exportAll:()=>exportData(state)};
  for(const name of raw)value[name]=(data={})=>action(name,numberFields(data));
  for(const name of edits)value[name]=(id,data)=>action(name,{id,data:numberFields(data)});
  for(const name of deletes)value[name]=id=>action(name,{id});
  value.updateDeliveryStatus=(id,status)=>action('updateDeliveryStatus',{id,status});
  value.voidPickup=(id,reason,paymentReturned)=>action('voidPickup',{id,reason,paymentReturned});
  return <AppDataContext.Provider value={value}>
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-sky-50 px-4 py-2 text-sm text-slate-900">
      <span>Live backend · {account?.email}</span>
      {busy&&<span role="status">Saving…</span>}
      <button disabled={busy} onClick={signOut} className="rounded border border-slate-400 px-3 py-1">Sign out</button>
    </div>
    {error&&<div className="bg-amber-50 px-4 py-2 text-amber-900" role="alert">{error} <button className="underline" disabled={busy} onClick={()=>refresh().catch(e=>setError(e.message))}>Refresh records</button></div>}
    {children}
  </AppDataContext.Provider>;
}
