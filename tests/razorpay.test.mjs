import test from 'node:test';
import assert from 'node:assert/strict';
import {createHmac} from 'node:crypto';
import {Readable} from 'node:stream';
import {createRazorpay,capturedPayment,validSignature} from '../razorpay.mjs';
import {createPaymentHandler} from '../razorpay-handler.mjs';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {initializeDatabase,createOrder,findOrder,mutateOrderPayment} from '../database.mjs';
const sign=(value,secret='secret')=>createHmac('sha256',secret).update(value).digest('hex');
test('signatures bind the exact checkout order and raw webhook body',()=>{
 assert.equal(validSignature('order_1|pay_1',sign('order_1|pay_1'),'secret'),true);
 assert.equal(validSignature('order_2|pay_1',sign('order_1|pay_1'),'secret'),false);
 assert.equal(validSignature('{}','bad','secret'),false);
 assert.equal(validSignature('{}',sign('{}'),undefined),false);
 assert.equal(validSignature('{ }',sign('{}'),'secret'),false);
});
test('gateway creates an INR order from server totals and keeps credentials in headers',async()=>{
 let request;
 const gateway=createRazorpay({OMART_RAZORPAY_KEY_ID:'rzp_test_example',OMART_RAZORPAY_KEY_SECRET:'secret'},async(url,options)=>{request={url,...options};return {ok:true,json:async()=>({id:'order_1'})}});
 await gateway.createOrder({id:'OM-1',total:199.95});
 assert.deepEqual(JSON.parse(request.body),{amount:19995,currency:'INR',receipt:'OM-1',partial_payment:false,notes:{omartOrderId:'OM-1'}});
 assert.ok(request.headers.Authorization.startsWith('Basic '));
 assert.equal(createRazorpay({}).enabled,false);
 assert.throws(()=>createRazorpay({OMART_RAZORPAY_KEY_ID:'only-one'}));
});
function fixture(){
 let order={id:'OM-1',customerId:'cus-1',total:200,status:'Pending',paymentStatus:'Awaiting payment',razorpayOrderId:'order_1'};
 let writes=0,account={id:'cus-1',name:'Customer'},payment={id:'pay_1',order_id:'order_1',amount:20000,currency:'INR',status:'captured'};
 const gateway={enabled:true,key:'rzp_test_example',verifyCheckout:(order,id,sig)=>validSignature(order+'|'+id,sig,'secret'),verifyWebhook:(raw,sig)=>validSignature(raw,sig,'secret'),payment:async()=>payment,order:async()=>({receipt:'OM-1'}),payments:async()=>({items:[payment]})};
 const handler=createPaymentHandler({gateway,findOrder:async()=>order,mutateOrderPayment:async(id,change)=>{const patch=await change(order);if(patch){writes++;order={...order,...patch}}return order},customerSession:async()=>account,readBody:async req=>req.body,json:(res,status,body)=>Object.assign(res,{status,body}),rate:()=>true});
 return {handler,gateway,get order(){return order},get writes(){return writes},set account(value){account=value},set payment(value){payment=value}};
}
const response={razorpay_payment_id:'pay_1',razorpay_signature:sign('order_1|pay_1'),orderId:'OM-1'};
async function call(f,path,body=response){const res={};await f.handler({method:'POST',headers:{},body},res,{pathname:'/api/payments/razorpay/'+path});return res}
test('captured payment must match currency, amount and provider order',()=>{
 const order={total:200,razorpayOrderId:'order_1'},payment={id:'pay_1',amount:20000,currency:'INR',order_id:'order_1',status:'captured'};
 assert.equal(capturedPayment(order,payment),true);
 for(const patch of [{amount:1},{currency:'USD'},{order_id:'order_other'},{status:'authorized'}])assert.equal(capturedPayment(order,{...payment,...patch}),false);
});
test('verification rejects another customer and tampered signature, then consumes duplicates safely',async()=>{
 const f=fixture();f.account={id:'other'};assert.equal((await call(f,'verify')).status,403);
 f.account={id:'cus-1'};assert.equal((await call(f,'verify',{...response,razorpay_signature:'0'.repeat(64)})).status,400);
 assert.equal(f.writes,0);assert.equal((await call(f,'verify')).body.paid,true);
 assert.equal((await call(f,'verify')).body.paid,true);assert.equal(f.writes,1);
});
test('authorized and wrong-amount payments never mark an order paid',async()=>{
 for(const patch of [{amount:1},{status:'authorized'}]){const f=fixture();f.payment={id:'pay_1',order_id:'order_1',amount:20000,currency:'INR',status:'captured',...patch};assert.equal((await call(f,'verify')).status,409);assert.equal(f.writes,0)}
});
test('reopening payment recovers a captured payment without opening another checkout',async()=>{
 const f=fixture(),res=await call(f,'order',{orderId:'OM-1'});assert.equal(res.body.paid,true);assert.equal(f.writes,1);
});
test('webhook authenticates raw bytes and duplicate delivery does not rewrite paid order',async()=>{
 const f=fixture(),raw=JSON.stringify({event:'payment.captured',payload:{payment:{entity:{id:'pay_1'}}}});
 async function webhook(signature){const req=Readable.from([Buffer.from(raw)]);req.method='POST';req.headers={'x-razorpay-signature':signature};const res={};await f.handler(req,res,{pathname:'/api/payments/razorpay/webhook'});return res}
 assert.equal((await webhook('bad')).status,401);assert.equal(f.writes,0);
 assert.equal((await webhook(sign(raw))).status,200);assert.equal((await webhook(sign(raw))).status,200);assert.equal(f.writes,1);
});
test('concurrent payment creation creates one provider order and payment state survives restart',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'omart-razorpay-'));
 try{
  await initializeDatabase(null,[],{dataDir:dir});
  await createOrder({id:'OM-2',customerId:'cus-1',total:200,status:'Pending',paymentStatus:'Awaiting payment',items:[{id:1,name:'Honey',quantity:1}]});
  let calls=0;const f=fixture();f.gateway.payments=async()=>({items:[]});f.gateway.createOrder=async()=>{calls++;return {id:'order_2',amount:20000,currency:'INR'}};
  const handler=createPaymentHandler({gateway:f.gateway,findOrder,mutateOrderPayment,customerSession:async()=>({id:'cus-1'}),readBody:async req=>req.body,json:(res,status,body)=>Object.assign(res,{status,body}),rate:()=>true});
  const invoke=async()=>{const res={};await handler({method:'POST',headers:{},body:{orderId:'OM-2'}},res,{pathname:'/api/payments/razorpay/order'});assert.equal(res.status,200)};
  await Promise.all([invoke(),invoke()]);assert.equal(calls,1);
  await mutateOrderPayment('OM-2',()=>({paymentStatus:'Paid',paymentReference:'pay_2'}));
  await initializeDatabase(null,[],{dataDir:dir});
  const saved=await findOrder('OM-2');assert.equal(saved.razorpayOrderId,'order_2');assert.equal(saved.paymentStatus,'Paid');assert.equal(saved.paymentReference,'pay_2');
 }finally{await rm(dir,{recursive:true,force:true})}
});
