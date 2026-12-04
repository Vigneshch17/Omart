import {createHmac,timingSafeEqual} from 'node:crypto';
export function validSignature(value,signature,secret){
 if(!secret||typeof signature!=='string'||!/^[a-f0-9]{64}$/i.test(signature))return false;
 return timingSafeEqual(createHmac('sha256',secret).update(value).digest(),Buffer.from(signature,'hex'));
}
export function capturedPayment(order,payment){
 return payment?.status==='captured'&&payment.currency==='INR'&&payment.amount===Math.round(order.total*100)&&payment.order_id===order.razorpayOrderId&&typeof payment.id==='string';
}
export function createRazorpay(env,fetcher=fetch){
 const key=env.OMART_RAZORPAY_KEY_ID,secret=env.OMART_RAZORPAY_KEY_SECRET,webhookSecret=env.OMART_RAZORPAY_WEBHOOK_SECRET;
 if(Boolean(key)!==Boolean(secret))throw new Error('Set both Razorpay key ID and key secret.');
 const enabled=Boolean(key&&secret)&&env.VITE_DEMO_MODE!=='true';
 async function api(path,body){
  const response=await fetcher('https://api.razorpay.com/v1/'+path,{method:body?'POST':'GET',headers:{Authorization:'Basic '+Buffer.from(key+':'+secret).toString('base64'),'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{}),signal:AbortSignal.timeout(15000)});
  if(!response.ok)throw Object.assign(new Error('Payment provider is unavailable. Please retry.'),{status:502});
  return response.json();
 }
 return {enabled,key,webhookEnabled:Boolean(webhookSecret),verifyCheckout:(order,id,signature)=>validSignature(order+'|'+id,signature,secret),verifyWebhook:(raw,signature)=>validSignature(raw,signature,webhookSecret),
  createOrder:order=>api('orders',{amount:Math.round(order.total*100),currency:'INR',receipt:order.id,partial_payment:false,notes:{omartOrderId:order.id}}),
  payment:id=>api('payments/'+encodeURIComponent(id)),order:id=>api('orders/'+encodeURIComponent(id)),payments:id=>api('orders/'+encodeURIComponent(id)+'/payments')};
}
