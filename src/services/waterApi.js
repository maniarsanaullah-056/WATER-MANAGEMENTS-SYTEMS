const api=(process.env.NEXT_PUBLIC_WATER_API_URL||'').replace(/\/$/,'');
export const usesLiveBackend=Boolean(api);
export async function waterApi(path,body,{signal=AbortSignal.timeout(25000)}={}){
  let response;
  try {
    response=await fetch(api+'/api'+path,{credentials:'include',cache:'no-store',signal,...(body===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})});
  }catch{throw Object.assign(new Error(body===undefined?'Cannot reach the Water Management API. Check that the backend is running.':'No confirmation was received. Refresh the records before trying again.'),{uncertain:body!==undefined,connectionError:true,timedOut:signal.reason?.name==='TimeoutError'});}
  if(response.status===204)return null;
  const data=await response.json().catch(()=>null);
  if(!response.ok||!data){
    const fields=data?.fields?.map(({path,message})=>[path,message].filter(Boolean).join(': ')).join('; ');
    throw Object.assign(new Error(fields||data?.message||'Unexpected response from the Water Management API.'),{status:response.status,connectionError:response.ok&&!data,timedOut:signal.reason?.name==='TimeoutError'});
  }
  return data;
}
