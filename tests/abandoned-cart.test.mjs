import test from 'node:test';
import assert from 'node:assert/strict';
import {cartRecord,cartAfterOrder,abandonedCartView,trackedItems} from '../abandoned-cart.mjs';
import {initializeDatabase,registerCustomer,saveCustomerCart,findCustomerCart,getAbandonedCarts,setCartReminderConsent,updateAbandonedCart,submitOrder} from '../database.mjs';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve,sep} from 'node:path';
const time='2026-11-18T10:00:00.000Z',items=[{id:1,quantity:2}],catalog=[{id:1,name:'Honey',category:'Pantry',price:100,quantity:50}],account={id:'C1',name:'Buyer',phone:'9876543210',status:'Active',whatsappCartOptIn:true};
test('cart abandonment uses actual item changes rather than repeated synchronization',()=>{
 const first=cartRecord(null,'C1',items,time);assert.equal(cartRecord(first,'C1',items,'2026-11-18T11:00:00Z'),first);
 const updated=cartRecord(first,'C1',[{id:1,quantity:3}],'2026-11-18T11:00:00Z');assert.equal(updated.version,2);assert.equal(updated.lastActivityAt,'2026-11-18T11:00:00Z');
 assert.throws(()=>trackedItems([{id:1,quantity:101}]));assert.throws(()=>trackedItems([{id:1,quantity:1.5}]));
});
test('WhatsApp drafts require elapsed inactivity, active customer and explicit opt-in',()=>{
 const record=cartRecord(null,'C1',items,time),options={now:Date.parse(time)+60*60000,origin:'https://omart.example'};
 const view=abandonedCartView(record,account,catalog,options);assert.equal(view.abandoned,true);assert.equal(view.canFollowUp,true);assert.ok(view.whatsappUrl.startsWith('https://wa.me/919876543210?text='));assert.equal(view.recoveryUrl,'https://omart.example/store/?recoverCart=1');
 assert.equal(abandonedCartView(record,account,catalog,{...options,now:Date.parse(time)+59*60000}).abandoned,false);
 for(const change of [{whatsappCartOptIn:false},{status:'Disabled'},{phone:'invalid'}])assert.equal(abandonedCartView(record,{...account,...change},catalog,options).whatsappUrl,null);
 assert.equal(abandonedCartView(record,account,catalog,{...options,origin:'http://localhost:3000'}).recoveryUrl,'');
});
test('orders remove submitted quantities and suppress completed carts',()=>{
 const record=cartRecord(null,'C1',items,time),order={customerId:'C1',id:'O1',createdAt:time,items:[{id:1,quantity:1}]};assert.equal(cartAfterOrder(record,order).items[0].quantity,1);
 const converted=cartAfterOrder(record,{...order,items});assert.equal(converted.status,'Converted');assert.equal(converted.items.length,0);
 assert.equal(cartAfterOrder(record,{...order,customerId:'C2'}),record);
});
test('follow-up status, opt-out and cart snapshots persist without duplicate follow-ups',async()=>{
 const directory=await mkdtemp(join(tmpdir(),'omart-abandoned-'));
 try{
  await initializeDatabase(null,catalog.map(p=>({...p,sku:'HONEY'})),{dataDir:directory});await registerCustomer({...account,email:'buyer@example.com',passwordHash:'scrypt$'+'0'.repeat(32)+'$'+'0'.repeat(128)});
  const initial=await saveCustomerCart('C1',items,0),options={delayMinutes:1,now:Date.now()+120000,origin:'https://omart.example'};
  assert.equal((await getAbandonedCarts(options))[0].canFollowUp,true);
  await updateAbandonedCart('C1',{status:'Followed up',expectedVersion:initial.version},options);
  const same=await saveCustomerCart('C1',items,2);assert.equal(same.status,'Followed up');assert.equal(same.version,2);
  await assert.rejects(updateAbandonedCart('C1',{status:'Followed up',expectedVersion:1},options),error=>error.status===409);
  await saveCustomerCart('C1',[{id:1,quantity:3}],2);await setCartReminderConsent('C1',false);assert.equal((await getAbandonedCarts(options))[0].canFollowUp,false);
  await submitOrder('cart-order-request',async()=>({id:'O1',customerId:'C1',createdAt:new Date().toISOString(),status:'Pending',items:[{id:1,quantity:3}]}));assert.equal((await findCustomerCart('C1')).status,'Converted');
  await initializeDatabase(null,[],{dataDir:directory});assert.equal((await findCustomerCart('C1')).status,'Converted');assert.equal((await getAbandonedCarts(options)).length,0);
 }finally{if(!resolve(directory).startsWith(resolve(tmpdir())+sep))throw Error('Unsafe cleanup path.');await rm(directory,{recursive:true,force:true})}
});
