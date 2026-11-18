import {useEffect,useRef,useState} from 'react';
export default function usePincodeLookup(customer,setCustomer,disabled){
 const [lookup,setLookup]=useState({status:'idle',message:'',locations:[]}),[attempt,setAttempt]=useState(0),sequence=useRef(0);
 function apply(location,pincode,snapshot){setCustomer(previous=>previous.pincode!==pincode?previous:{...previous,state:previous.state===snapshot.state?location.state:previous.state,district:previous.district===snapshot.district?location.district:previous.district})}
 useEffect(()=>{
  const pincode=customer.pincode||'',token=++sequence.current,controller=new AbortController();setLookup({status:'idle',message:'',locations:[]});
  if(disabled||!/^[1-9][0-9]{5}$/.test(pincode))return()=>controller.abort();
  const snapshot={state:customer.state,district:customer.district};
  const timer=setTimeout(async()=>{
   setLookup({status:'loading',message:'Finding state and district…',locations:[]});
   try{
    const response=await fetch('/api/v1/checkout/pincode/'+pincode,{signal:controller.signal,cache:'no-store'});let result;try{result=await response.json()}catch{throw new Error('PIN lookup is unavailable. Enter state and district manually.')}
    if(!response.ok)throw new Error(result.error||'PIN lookup is unavailable. Enter state and district manually.');
    if(result.pincode!==pincode||!Array.isArray(result.locations)||!result.locations.length||result.locations.some(row=>typeof row.state!=='string'||typeof row.district!=='string'))throw new Error('PIN lookup is unavailable. Enter state and district manually.');
    if(controller.signal.aborted||token!==sequence.current)return;
    if(result.locations.length===1){apply(result.locations[0],pincode,snapshot);setLookup({status:'success',message:'PIN location found. Please review the state and district.',locations:result.locations})}
    else setLookup({status:'multiple',message:'This PIN covers more than one district. Choose your location or enter it manually.',locations:result.locations});
   }catch(error){if(controller.signal.aborted||token!==sequence.current)return;setLookup({status:'error',message:error.message,locations:[]})}
  },300);
  return()=>{clearTimeout(timer);controller.abort()};
 },[customer.pincode,disabled,attempt]);
 function changePincode(raw){const value=raw.replace(/\D/g,'').slice(0,6);if(value===customer.pincode)return;sequence.current++;setLookup({status:'idle',message:'',locations:[]});setCustomer(previous=>previous.pincode===value?previous:{...previous,pincode:value,state:'',district:''})}
 function choose(index){const location=lookup.locations[Number(index)];if(index!==''&&location)setCustomer(previous=>({...previous,state:location.state,district:location.district}))}
 return {...lookup,changePincode,choose,retry:()=>setAttempt(value=>value+1)};
}
