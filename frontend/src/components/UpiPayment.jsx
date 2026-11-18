import {useEffect,useState} from 'react';
import QRCode from 'qrcode';
import {upiPayment} from '../state/upi.mjs';
import {money} from '../state/pricing.mjs';
import './upi-payment.css';

const payee=import.meta.env.VITE_UPI_ID || 'abcde@ybl';
const name=import.meta.env.VITE_UPI_NAME || 'OMart';
const duration=10*60*1000;

export default function UpiPayment(props) {
 if(import.meta.env.VITE_DEMO_MODE==='true')return <section className="upi-payment" aria-label="Demo payment"><h3>Client demo</h3><p>Live payments are disabled. You can submit a test order request and review it in the admin panel.</p></section>;
 return <LiveUpiPayment {...props}/>;
}
function LiveUpiPayment({total,cartKey,disabled=false}) {
 const [attempt,setAttempt]=useState(0),[session,setSession]=useState(null),[now,setNow]=useState(Date.now),[failure,setFailure]=useState('');
 const key=JSON.stringify([cartKey,total,attempt]);
 useEffect(()=>{
  setSession(null);setFailure('');
  if(disabled || !Number.isFinite(total) || total<=0)return;
  let active=true;
  try {
   const reference=`OMART-${crypto.randomUUID()}`;
   const uri=upiPayment({payee,name,total,reference});
   QRCode.toDataURL(uri,{width:280,margin:4,errorCorrectionLevel:'M'}).then(image=>{
    if(active){const created=Date.now();setNow(created);setSession({key,image,uri,reference,expires:created+duration});}
   }).catch(()=>{if(active)setFailure('Could not generate your payment code. Please retry.');});
  }catch(error){setFailure(error.message)}
  return()=>{active=false};
 },[key,disabled,total]);
 useEffect(()=>{if(!session)return;const timer=setInterval(()=>setNow(Date.now()),1000);return()=>clearInterval(timer)},[session]);
 if(disabled || !Number.isFinite(total) || total<=0)return null;
 const current=session?.key===key?session:null;
 const seconds=current?Math.max(0,Math.ceil((current.expires-now)/1000)):0;
 return <section className="upi-payment" aria-label="UPI payment">
  <h3>Scan to pay with UPI</h3><p className="upi-amount">{money(total)}</p>
  <p>Payee: {name} · <span>{payee}</span></p>
  {failure?<p role="alert">{failure}</p>:current&&seconds>0?<><img src={current.image} width="280" height="280" alt={`UPI payment QR code for ${money(total)} to ${name}`}/><p>Refresh in {Math.floor(seconds/60)}:{String(seconds%60).padStart(2,'0')}</p><a className="upi-open" href={current.uri}>Open UPI app</a><small>Use Google Pay, PhonePe, Paytm or another UPI app.</small></>:current?<p role="status">This code has expired. Generate a new code to continue.</p>:<p role="status">Generating your payment code…</p>}
  {(failure||current&&seconds===0)&&<button type="button" onClick={()=>setAttempt(value=>value+1)}>Generate new QR code</button>}
  <small>Confirm the recipient in your UPI app before paying. Delivery charges may be confirmed separately. Payment requires manual verification by OMart; this code does not place your order.</small>
  <small>The code refreshes when your bag changes. The timer hides this code after 10 minutes; UPI apps may still accept a saved code.</small>
 </section>;
}
