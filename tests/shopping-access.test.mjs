import test from 'node:test';
import assert from 'node:assert/strict';
import {requireShoppingSession,takeShoppingIntent,shoppingReturn,PENDING_SHOPPING_KEY} from '../frontend/src/state/shopping-access.mjs';
function storage(){const values=new Map();return {getItem:key=>values.get(key)??null,setItem:(key,value)=>values.set(key,value),removeItem:key=>values.delete(key)}}
test('guest actions request login before a shopping write and resume only once',async()=>{
 for(const type of ['cart','wishlist']){const saved=storage();let writes=0,destination,profile='cached';
 const action=async()=>{await requireShoppingSession({check:async()=>({authenticated:false}),apply:value=>{profile=value},storage:saved,redirect:url=>{destination=url},intent:{type,productId:1,quantity:2},returnTo:'/index.html?product=1'});writes++};
 await assert.rejects(action,{code:'LOGIN_REQUIRED'});assert.equal(writes,0);assert.equal(profile,null);assert.match(destination,/account=login/);
 const pending=takeShoppingIntent(saved);assert.equal(pending.type,type);assert.equal(pending.productId,1);assert.equal(pending.returnTo,'/store/?product=1');assert.equal(takeShoppingIntent(saved),null);
 }
});
test('shopping requires a fresh authenticated session; network failures never authorize a write',async()=>{
 let applied;const customer={id:'customer-1'};assert.equal(await requireShoppingSession({check:async()=>({authenticated:true,customer}),apply:value=>{applied=value},redirect:()=>assert.fail('Should not redirect a signed-in customer')}),customer);assert.equal(applied,customer);
 let writes=0;await assert.rejects(async()=>{await requireShoppingSession({check:async()=>{throw Error('Offline')},apply:()=>assert.fail(),redirect:()=>assert.fail()});writes++},/Offline/);assert.equal(writes,0);
});
test('return paths and deferred actions reject external destinations, stale or invalid requests',()=>{
 for(const path of ['https://evil.invalid/','//evil.invalid/','/store/?admin=1','/store/?account=login','/api/customers/logout'])assert.equal(shoppingReturn(path),'/store/#shop');
 assert.equal(shoppingReturn('/store/?product=4#specTitle'),'/store/?product=4#specTitle');
 const saved=storage();for(const item of [{type:'cart',productId:1,quantity:101,createdAt:Date.now()},{type:'wishlist',productId:-1,createdAt:Date.now()},{type:'cart',productId:1,quantity:1,createdAt:Date.now()-31*60*1000}]){saved.setItem(PENDING_SHOPPING_KEY,JSON.stringify(item));assert.equal(takeShoppingIntent(saved),null)}
});
