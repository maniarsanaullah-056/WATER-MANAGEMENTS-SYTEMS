'use client';
import AdminAccess from '../components/layout/AdminAccess';
import DashboardLoader from '../app/admin/login/DashboardLoader';

const authRequestOptions=()=>({signal:AbortSignal.timeout(12000)});
const connectionProblem=e=>e.connectionError||e.timedOut||e.status>=500;
const retryMessage=e=>e.timedOut
  ? 'The server took too long to respond. Try signing in again.'
  : 'Unable to reach the Water Management server. Check your connection and try signing in again.';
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
  async function refresh(options){
    try{const snapshot=await waterApi('/bootstrap',undefined,options);setState(snapshot);needsReload.current=false;setError('');}
    catch(e){if(e.status===401){setState(null);setAccount(null);setScreen('signin');}throw e;}
  }
  useEffect(()=>{let current=true;
    (async()=>{
      try{
        const options=authRequestOptions();
        const {admin}=await waterApi('/auth/me',undefined,options);
        const snapshot=await waterApi('/bootstrap',undefined,options);
        if(current){setAccount(admin);setState(snapshot);setScreen('ready');}
      }catch(e){
        if(!current)return;
        if(e.status===401){setScreen('signin');try{const config=await waterApi('/auth/status');if(current)setSetupAvailable(config.setupAvailable);}catch(err){if(current)setError(err.message);}}
        else{setError(connectionProblem(e)?'Unable to connect to the workspace. Check your connection and retry.':e.message);setScreen('unavailable');}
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
    const feedbackStarted=performance.now();
    const options=authRequestOptions();
    let loginConfirmed=false;
    gate.current=true;setBusy(true);setError('');
    try{
      const {admin}=await waterApi('/auth/'+(setupAvailable?'signup':'signin'),payload,options);
      loginConfirmed=true;
      setSetupAvailable(false);setAccount(admin);
      await refresh(options);
      const remainingFeedback=500-(performance.now()-feedbackStarted);
      if(remainingFeedback>0)await new Promise(resolve=>setTimeout(resolve,remainingFeedback));
      setScreen('ready');
    }catch(e){
      if (e.status===401 && loginConfirmed) {
        setError('Your session could not be loaded. Please sign in again.');
      } else if (loginConfirmed || (setupAvailable && connectionProblem(e))) {
        setError(loginConfirmed
          ? 'You signed in, but the workspace could not load. Retry the connection.'
          : 'We could not confirm admin setup. Retry the connection before trying again.');
        setScreen('unavailable');
      } else {
        setError(connectionProblem(e)?retryMessage(e):e.message);
        if(e.status===409)setSetupAvailable(false);
      }
    }finally{gate.current=false;setBusy(false);}
  }
  async function signOut(){
    if(gate.current)return;
    gate.current=true;setBusy(true);
    try{await waterApi('/auth/signout',{});setState(null);setAccount(null);setScreen('signin');setError('');needsReload.current=false;}
    catch(e){setError(e.message);}finally{gate.current=false;setBusy(false);}
  }
  if(screen==='loading')return <DashboardLoader />;
  if(screen!=='ready'||!state)return <AdminAccess {...{screen,setupAvailable,busy,error,authenticate}} />;
  const value={...empty,...state, live:true, saveBusy:busy, exportAll:()=>exportData(state)};
  for(const name of raw)value[name]=(data={})=>action(name,numberFields(data));
  for(const name of edits)value[name]=(id,data)=>action(name,{id,data:numberFields(data)});
  for(const name of deletes)value[name]=id=>action(name,{id});
  value.updateDeliveryStatus=(id,status)=>action('updateDeliveryStatus',{id,status});
  value.voidPickup=(id,reason,paymentReturned)=>action('voidPickup',{id,reason,paymentReturned});
  return <AppDataContext.Provider value={value}>
    <div className="water-session-strip flex flex-wrap items-center justify-between gap-2 px-4 py-2 text-sm">
      <span className="min-w-0 break-all font-medium">Connected workspace / {account?.email}</span>
      {busy&&<span role="status">Saving…</span>}
      <button disabled={busy} onClick={signOut} className="shrink-0">Sign out</button>
    </div>
    {error&&<div className="bg-amber-50 px-4 py-2 text-amber-900" role="alert">{error} <button className="underline" disabled={busy} onClick={()=>refresh().catch(e=>setError(e.message))}>Refresh records</button></div>}
    {children}
  </AppDataContext.Provider>;
}
