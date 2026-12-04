import {capturedPayment} from './razorpay.mjs';
export function createPaymentHandler({gateway,findOrder,mutateOrderPayment,customerSession,readBody,json,rate}){
 async function settle(id,payment){return mutateOrderPayment(id,order=>{
  if(!capturedPayment(order,payment))throw Object.assign(new Error('Payment is not captured for this order and amount.'),{status:409});
  if(order.paymentStatus==='Paid')return null;
  return {paymentStatus:'Paid',paymentMode:'Razorpay',paymentReference:payment.id,paidAt:new Date().toISOString(),...(order.status==='Cancelled'?{paymentNeedsReview:true}:{})};
 })}
 return async(req,res,url)=>{
  if(!url.pathname.startsWith('/api/payments/razorpay/'))return false;
  try{
   if(req.method!=='POST'){json(res,405,{error:'Method not allowed.'});return true}
   if(!gateway.enabled){json(res,503,{error:'Online payments are not configured yet.'});return true}
   if(url.pathname==='/api/payments/razorpay/webhook'){
    const chunks=[];let size=0;for await(const chunk of req){size+=chunk.length;if(size>1000000)throw Object.assign(new Error('Webhook too large.'),{status:413});chunks.push(chunk)}
    const raw=Buffer.concat(chunks);
    if(!gateway.verifyWebhook(raw,req.headers['x-razorpay-signature']))throw Object.assign(new Error('Invalid webhook signature.'),{status:401});
    const event=JSON.parse(raw.toString());
    if(['payment.captured','order.paid'].includes(event.event)){
     const entity=event.payload?.payment?.entity;if(!entity?.id)throw new Error('Missing payment.');
     const payment=await gateway.payment(entity.id),providerOrder=await gateway.order(payment.order_id);
     if(providerOrder.receipt)await settle(providerOrder.receipt,payment);
    }
    json(res,200,{received:true});return true;
   }
   if(!rate(req,'razorpay',30))throw Object.assign(new Error('Too many payment attempts. Retry in a minute.'),{status:429});
   const body=await readBody(req),account=await customerSession(req),order=await findOrder(String(body.orderId||''));
   if(!account||!order||order.customerId!==account.id)throw Object.assign(new Error('Sign in to the account that placed this order.'),{status:403});
   if(url.pathname.endsWith('/order')){
    let saved=await mutateOrderPayment(order.id,async current=>{
     if(current.paymentStatus==='Paid'||current.razorpayOrderId)return null;
     if(current.status==='Cancelled')throw new Error('This order has been cancelled.');
     if(!Number.isSafeInteger(Math.round(current.total*100))||current.total<=0)throw new Error('Invalid payment amount.');
     const provider=await gateway.createOrder(current);
     if(!provider.id||provider.amount!==Math.round(current.total*100)||provider.currency!=='INR')throw new Error('Invalid provider order.');
     return {razorpayOrderId:provider.id,paymentStatus:'Awaiting payment',paymentMode:'Razorpay'};
    });
    if(saved.status==='Cancelled')throw new Error('This order has been cancelled.');
    if(saved.paymentStatus!=='Paid'){
     const payments=await gateway.payments(saved.razorpayOrderId);
     const captured=payments.items?.find(payment=>capturedPayment(saved,payment));
     if(captured)saved=await settle(saved.id,captured);
    }
    json(res,200,{paid:saved.paymentStatus==='Paid',key:gateway.key,providerOrderId:saved.razorpayOrderId,amount:Math.round(saved.total*100),currency:'INR',prefill:{name:account.name,email:account.email,contact:account.phone}});return true;
   }
   if(url.pathname.endsWith('/verify')){
    if(!/^pay_[a-zA-Z0-9]+$/.test(body.razorpay_payment_id||'')||!order.razorpayOrderId||!gateway.verifyCheckout(order.razorpayOrderId,body.razorpay_payment_id,body.razorpay_signature))throw Object.assign(new Error('Payment signature could not be verified.'),{status:400});
    const saved=await settle(order.id,await gateway.payment(body.razorpay_payment_id));json(res,200,{paid:saved.paymentStatus==='Paid'});return true;
   }
   json(res,404,{error:'Payment endpoint not found.'});return true;
  }catch(error){json(res,error.status||400,{error:error.status?error.message:'Payment could not be confirmed. Retry or contact O’Mart with your order reference.'});return true}
 };
}
