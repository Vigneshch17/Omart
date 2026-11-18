const error=(message,status)=>Object.assign(new Error(message),{status});
export function postalLocations(payload,pincode){
 if(!Array.isArray(payload)||!payload[0]||!['Success','Error'].includes(payload[0].Status))throw error('PIN lookup is unavailable. Enter state and district manually.',503);
 if(payload[0].Status!=='Success')throw error('PIN code not found. Check the PIN or enter state and district manually.',404);
 if(!Array.isArray(payload[0].PostOffice))throw error('PIN lookup is unavailable. Enter state and district manually.',503);
 const locations=new Map();
 for(const office of payload[0].PostOffice){
  if(String(office?.Pincode)!==pincode||office.Country&&office.Country!=='India')continue;
  const state=typeof office.State==='string'?office.State.trim():'',district=typeof office.District==='string'?office.District.trim():'';
  if([state,district].some(value=>value.length<2||value.length>80||/^(?:na|null|none|not available)$/i.test(value)))continue;
  locations.set((state+'|'+district).toLowerCase(),{state,district});
 }
 if(!locations.size)throw error('PIN code location could not be found. Enter state and district manually.',404);
 return {pincode,locations:[...locations.values()].sort((a,b)=>(a.state+a.district).localeCompare(b.state+b.district))};
}
export function createPincodeLookup({fetcher=fetch,now=Date.now,timeoutMs=6000}={}){
 const cache=new Map(),pending=new Map();
 return async function lookup(pincode){
  if(!/^[1-9][0-9]{5}$/.test(pincode))throw error('Enter a valid six-digit Indian PIN code.',400);
  const saved=cache.get(pincode);if(saved&&saved.expires>now())return saved.value;
  if(pending.has(pincode))return pending.get(pincode);
  const promise=(async()=>{
   try{
    const response=await fetcher('https://api.postalpincode.in/pincode/'+pincode,{signal:AbortSignal.timeout(timeoutMs),redirect:'error'});
    if(!response.ok)throw error('PIN lookup is unavailable. Enter state and district manually.',503);
    const value=postalLocations(await response.json(),pincode);
    if(cache.size>=2000)cache.delete(cache.keys().next().value);cache.set(pincode,{value,expires:now()+6*60*60*1000});return value;
   }catch(failure){if(failure.status)throw failure;throw error('PIN lookup is unavailable. Enter state and district manually.',503)}
  })();pending.set(pincode,promise);try{return await promise}finally{pending.delete(pincode)}
 };
}
export const lookupPincode=createPincodeLookup();
