import {useState} from 'react';
import {postJson} from '../api/orders';
let loading;
function loadCheckout(){
 if(window.Razorpay)return Promise.resolve();
 if(!loading)loading=new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='https://checkout.razorpay.com/v1/checkout.js';script.onload=resolve;script.onerror=()=>{script.remove();loading=null;reject(new Error('Could not load secure checkout. Please retry.'))};document.head.appendChild(script)});
 return loading;
}
export default function RazorpayPayment({orderId}){
 const [busy,setBusy]=useState(false),[paid,setPaid]=useState(false),[error,setError]=useState('');
 async function pay(){setBusy(true);setError('');try{
  const order=await postJson('payments/razorpay/order',{orderId});if(order.paid){setPaid(true);setBusy(false);return}
  await loadCheckout();
  const checkout=new window.Razorpay({key:order.key,order_id:order.providerOrderId,amount:order.amount,currency:order.currency,name:'O’Mart Organic',description:orderId,prefill:order.prefill,theme:{color:'#a54519'},modal:{ondismiss:()=>{setBusy(false);setError('Checkout closed. You can retry payment for this same order.')}},handler:async response=>{
   try{await postJson('payments/razorpay/verify',{orderId,...response});setPaid(true)}catch(e){setError(e.message+' If your account was debited, check order tracking before retrying.')}finally{setBusy(false)}
  }});checkout.on('payment.failed',()=>{setError('Payment was unsuccessful. You can retry this same order.');setBusy(false)});checkout.open();
 }catch(e){setError(e.message);setBusy(false)}}
 return <section className="upi-payment" aria-label="Secure payment"><h3>{paid?'Payment confirmed':'Pay securely with Razorpay'}</h3>{paid?<p role="status">Your payment has been verified. Thank you!</p>:<><p>Your order is saved. Closing checkout will not create another order.</p><button type="button" disabled={busy} onClick={pay}>{busy?'Confirming payment…':'Pay / check payment status'}</button></>}{error&&<p role="alert">{error}</p>}</section>;
}
