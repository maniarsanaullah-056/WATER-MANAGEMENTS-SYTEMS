const api=(process.env.NEXT_PUBLIC_WATER_API_URL||'').replace(/\/$/,'');
const loopbackHosts = new Set(['localhost', '127.0.0.1']);
function apiForBrowser() {
  if (process.env.NODE_ENV !== 'development' || typeof window === 'undefined' || !api) return api;
  try {
    const target = new URL(api);
    const page = window.location;
    if (target.protocol === 'http:' && page.protocol === 'http:'
      && loopbackHosts.has(target.hostname) && loopbackHosts.has(page.hostname)) {
      target.hostname = page.hostname;
      return target.href.replace(/\/$/, '');
    }
  } catch { /* Preserve the configured value so the existing error remains visible. */ }
  return api;
}
export const usesLiveBackend=Boolean(api);
export async function waterApi(path,body,{signal=AbortSignal.timeout(25000)}={}){
  let response;
  try {
    response=await fetch(apiForBrowser()+'/api'+path,{credentials:'include',cache:'no-store',signal,...(body===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})});
  }catch{throw Object.assign(new Error(body===undefined?'Cannot reach the Water Management API. Check that the backend is running.':'No confirmation was received. Refresh the records before trying again.'),{uncertain:body!==undefined,connectionError:true,timedOut:signal.reason?.name==='TimeoutError'});}
  if(response.status===204)return null;
  const data=await response.json().catch(()=>null);
  if(!response.ok||!data){
    const fields=data?.fields?.map(({path,message})=>[path,message].filter(Boolean).join(': ')).join('; ');
    throw Object.assign(new Error(fields||data?.message||'Unexpected response from the Water Management API.'),{status:response.status,connectionError:response.ok&&!data,timedOut:signal.reason?.name==='TimeoutError'});
  }
  return data;
}
