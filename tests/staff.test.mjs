import test from 'node:test';
import assert from 'node:assert/strict';
import {createStaffHandler,mediaUpdate,deliveryUpdate} from '../staff-api.mjs';
const product={id:1,name:'Honey',category:'Pantry',sku:'H1',quantity:3,price:399,imageUrl:'/img/honey.png',videoUrl:''};
function fixture(){
 const calls=[],order={id:'ORDER1',status:'Processing',version:2,paymentStatus:'Paid',trackingHash:'private',total:999,customer:{name:'Buyer'},items:[]};
 const handler=createStaffHandler({env:{OMART_DELIVERY_PASSWORD:'delivery-secret-123',OMART_MEDIA_PASSWORD:'media-secret-456'},config:{production:false},json:(res,status,data,headers)=>Object.assign(res,{status,data,headers}),readBody:async req=>req.body,clientIp:()=> 'test',getProducts:async()=>[product],catalogRevision:()=> 'revision1',replaceProducts:async(...args)=>calls.push(args),getOrders:async()=>[order],findOrder:async id=>id===order.id?order:null,updateOrder:async(...args)=>{calls.push(args);return true},handleAbandonedCarts:async(req,res,url)=>{calls.push({path:url.pathname,query:url.search,method:req.method,body:req.body});Object.assign(res,{status:200,data:{carts:[]}})}});
 async function request(path,{method='GET',body,cookie}={}){const res={};await handler({method,body,headers:{cookie}},res,new URL('http://localhost/api/staff/'+path));return res}
 async function login(role){const res=await request('login',{method:'POST',body:{role,password:role==='delivery'?'delivery-secret-123':'media-secret-456'}});assert.equal(res.status,200);return res.headers['Set-Cookie'].split(';')[0]}
 return {request,login,calls};
}
test('staff endpoints require authentication and separate role credentials',async()=>{const {request,login}=fixture();assert.equal((await request('delivery/orders')).status,401);assert.equal((await request('login',{method:'POST',body:{role:'delivery',password:'media-secret-456'}})).status,401);const cookie=await login('delivery');assert.match(cookie,/^omart_staff=/);assert.equal((await request('session',{cookie})).data.role,'delivery');assert.equal((await request('media/products',{cookie})).status,403);await request('logout',{method:'POST',cookie});assert.equal((await request('delivery/orders',{cookie})).status,401)});
test('media staff cannot access deliveries; delivery projection shows confirmed payment details without tracking secrets',async()=>{const {request,login}=fixture();const media=await login('media');assert.equal((await request('delivery/orders',{cookie:media})).status,403);const delivery=await login('delivery');const res=await request('delivery/orders',{cookie:delivery});assert.equal(res.status,200);assert.equal(res.data[0].customer.name,'Buyer');assert.ok(!JSON.stringify(res.data).includes('private'));assert.equal(res.data[0].total,999);assert.equal(res.data[0].paymentStatus,'Paid')});
test('delivery staff advances statuses while preserving payment and requiring a version',async()=>{const {request,login,calls}=fixture(),cookie=await login('delivery');assert.equal((await request('delivery/orders/ORDER1',{method:'PUT',cookie,body:{status:'Shipped',expectedVersion:2}})).status,200);assert.deepEqual(calls[0],['ORDER1','Shipped','Paid',2]);for(const body of [{status:'Delivered',expectedVersion:2},{status:'Cancelled',expectedVersion:2},{status:'Shipped',expectedVersion:2,paymentStatus:'Refunded'},{status:'Shipped'}])assert.notEqual((await request('delivery/orders/ORDER1',{method:'PUT',cookie,body})).status,200)});
test('media writes cannot change price, stock, identity or omit catalog revision',async()=>{const {request,login,calls}=fixture(),cookie=await login('media');const res=await request('media/products/1',{method:'PUT',cookie,body:{imageUrl:'/media/new.webp',videoUrl:'/media/new.mp4',revision:'revision1'}});assert.equal(res.status,200);assert.equal(calls[0][0][0].price,399);assert.equal(calls[0][0][0].quantity,3);assert.equal(calls[0][1],'revision1');for(const body of [{imageUrl:'javascript:alert(1)',revision:'revision1'},{price:1,revision:'revision1'},{quantity:100,revision:'revision1'},{imageUrl:'/new.png'}])assert.notEqual((await request('media/products/1',{method:'PUT',cookie,body})).status,200)});
test('media manager removes catalog products with revision and role protection',async()=>{
 const {request,login,calls}=fixture(),cookie=await login('media');
 assert.equal((await request('media/catalog/1',{method:'DELETE'})).status,401);
 assert.equal((await request('media/catalog/1',{method:'DELETE',cookie,body:{}})).status,409);
 assert.equal((await request('media/catalog/999',{method:'DELETE',cookie,body:{revision:'revision1'}})).status,404);
 const delivery=await login('delivery');
 assert.equal((await request('media/catalog/1',{method:'DELETE',cookie:delivery,body:{revision:'revision1'}})).status,403);
 assert.equal(calls.length,0);
 const result=await request('media/catalog/1',{method:'DELETE',cookie,body:{revision:'revision1'}});
 assert.equal(result.status,200);
 assert.deepEqual(result.data,{removed:true,id:1});
 assert.deepEqual(calls,[[[],'revision1']]);
});
test('staff login throttles repeated failures',async()=>{const {request}=fixture();for(let i=0;i<5;i++)assert.equal((await request('login',{method:'POST',body:{role:'media',password:'wrong'}})).status,401);assert.equal((await request('login',{method:'POST',body:{role:'media',password:'media-secret-456'}})).status,429)});
test('media and delivery validation preserve unrelated state and reject unknown records',()=>{const updated=mediaUpdate([product],'1',{imageUrl:'',revision:'r'});assert.equal(updated[0].imageUrl,'');assert.equal(updated[0].sku,product.sku);assert.throws(()=>mediaUpdate([product],'2',{revision:'r'}),e=>e.status===404);assert.throws(()=>deliveryUpdate({id:'O',status:'Delivered'},{status:'Shipped',expectedVersion:0}));});
test('media manager can view, add and edit catalog products with revision checks',async()=>{
 const {request,login,calls}=fixture(),cookie=await login('media');
 const catalog=await request('media/catalog',{cookie});
 assert.equal(catalog.data[0].price,399);
 const body={product:{...product,price:450},revision:'revision1'};
 assert.equal((await request('media/catalog/1',{method:'PUT',cookie,body})).status,200);
 assert.equal(calls[0][0][0].price,450);
 const newProduct={...product,name:'Tea',sku:'T1'};
 assert.equal((await request('media/catalog',{method:'POST',cookie,body:{product:newProduct,revision:'revision1'}})).status,201);
 assert.equal(calls[1][0].length,2);
 assert.notEqual(calls[1][0][1].id,1);
 assert.equal((await request('media/catalog/1',{method:'PUT',cookie,body:{product}})).status,409);
 const delivery=await login('delivery');
 assert.equal((await request('media/catalog',{cookie:delivery})).status,403);
});

 test('only media staff can use abandoned cart list, WhatsApp drafts and follow-up actions',async()=>{
 const {request,login,calls}=fixture();
 assert.equal((await request('media/abandoned-carts')).status,401);
 const delivery=await login('delivery');
 assert.equal((await request('media/abandoned-carts',{cookie:delivery})).status,403);
 const cookie=await login('media');
 for(const [path,method,body] of [
 ['media/abandoned-carts?delayMinutes=90','GET'],
 ['media/abandoned-carts/cart1/draft?delayMinutes=90','GET'],
 ['media/abandoned-carts/cart1','PUT',{expectedVersion:2,status:'Followed up'}],
 ['media/abandoned-carts/cart1/opt-out','PUT',{optOut:true}]
 ]){
 assert.equal((await request(path,{cookie,method,body})).status,200);
 const call=calls.at(-1);assert.equal(call.path,'/api/admin/'+path.split('?')[0].slice('media/'.length));assert.equal(call.method,method);assert.deepEqual(call.body,body);
 if(path.includes('?'))assert.equal(call.query,'?delayMinutes=90');
 }
 });
