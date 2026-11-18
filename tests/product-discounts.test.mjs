import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import {validateProducts,normalizeProduct} from '../product-contract.mjs';
import {effectiveDiscountPercent,salePrice,sellingPaise,cartTotals} from '../commerce-pricing.mjs';
import {quoteOrder} from '../order-contract.mjs';

const honey={id:1,name:'Forest Honey',sku:'HONEY-500',category:'Pantry',price:399,mrp:499,quantity:20,packQuantity:'500 g'};

test('product discount validation accepts explicit zero and boundaries while preserving legacy catalogs',()=>{
 assert.equal(validateProducts([honey]),null);
 assert.equal(normalizeProduct(honey).discountPercent,undefined);
 for(const discountPercent of [0,25,99,'25']){
  const product={...honey,discountPercent};
  assert.equal(validateProducts([product]),null,String(discountPercent));
  const saved=normalizeProduct(product);
  assert.equal(saved.discountPercent,Number(discountPercent));
  assert.equal(saved.price,honey.price);
  assert.equal(saved.mrp,honey.mrp);
  assert.equal(normalizeProduct(saved).discountPercent,Number(discountPercent));
 }
 for(const discountPercent of [-1,100,1000,1.5,NaN,Infinity,'',' ',null,true,false,[],{},'sale']){
  assert.ok(validateProducts([{...honey,discountPercent}]),'Must reject '+String(discountPercent));
 }
});

test('product offers replace category defaults and do not discount MRP or stack twice',()=>{
 assert.equal(effectiveDiscountPercent(honey),10);
 assert.equal(salePrice(honey),359.1);
 assert.equal(effectiveDiscountPercent({...honey,discountPercent:0}),0);
 assert.equal(salePrice({...honey,discountPercent:0}),399);
 assert.equal(salePrice({...honey,discountPercent:25}),299.25);
 assert.equal(salePrice({...honey,discountPercent:25,mrp:1000}),299.25);
 assert.equal(salePrice({...honey,category:'Spices',discountPercent:25}),299.25);
 assert.equal(salePrice({...honey,category:'Spices'}),399);
 assert.equal(sellingPaise({...honey,price:1,mrp:1,discountPercent:99}),1);
});

test('mixed product offers agree between customer bag and authoritative order quote',()=>{
 const products=[
  {...honey,discountPercent:0},
  {...honey,id:2,sku:'SPICE',category:'Spices',price:137,mrp:200,discountPercent:17},
  {...honey,id:3,sku:'CARE',category:'Natural Care',price:95,mrp:100},
  {...honey,id:4,sku:'SNACK',category:'Snacks',price:20,mrp:30}
 ];
 const items=[{id:1,quantity:2},{id:2,quantity:3},{id:3,quantity:1},{id:4,quantity:2}];
 const bag=cartTotals(items,products,{used:false});
 const quote=quoteOrder({items:items.map(item=>({...item,price:1,discountPercent:99})),discountPercent:99,total:1,welcomeOffer:true},products,{welcomeEligible:true});
 const expected={subtotal:1344,categorySavings:79.37,welcomeSavings:63.23,total:1201.4};
 for(const [key,value] of Object.entries(expected)){
  assert.equal(bag[key],value,key+' in bag');
  assert.equal(quote[key],value,key+' in quote');
 }
 assert.equal(quote.items.find(item=>item.id===1).unitPrice,399);
 assert.equal(quote.items.find(item=>item.id===2).unitPrice,113.71);
 assert.equal(quoteOrder({items,welcomeOffer:true},products,{welcomeEligible:false}).welcomeSavings,0);
});

test('new admin offers reprice checkout while existing quote snapshots retain their amounts',()=>{
 const items=[{id:1,quantity:2}];
 const before=quoteOrder({items},[honey]);
 const after=quoteOrder({items},[{...honey,discountPercent:20}]);
 assert.equal(before.total,718.2);
 assert.equal(after.total,638.4);
 assert.equal(before.items[0].unitPrice,359.1);
 assert.equal(after.items[0].unitPrice,319.2);
 assert.equal(before.total,718.2);
});

test('classic storefront helper agrees with module pricing for custom and inherited offers',async()=>{
 const context=vm.createContext({window:{}});
 vm.runInContext(await readFile(new URL('../retail-pricing.js',import.meta.url),'utf8'),context,{filename:'retail-pricing.js'});
 const classic=context.OMartPricing||context.window.OMartPricing;
 assert.ok(classic,'Classic storefront pricing API must be available.');
 for(const product of [honey,{...honey,discountPercent:0},{...honey,discountPercent:37},{...honey,category:'Spices',discountPercent:15},{...honey,category:'Spices'}]){
  assert.equal(classic.effectiveDiscountPercent(product),effectiveDiscountPercent(product));
  assert.equal(classic.salePrice(product),salePrice(product));
  assert.equal(classic.sellingPaise(product),sellingPaise(product));
  const items=[{id:product.id,quantity:3}];
  assert.deepEqual(JSON.parse(JSON.stringify(classic.cartTotals(items,[product],{used:false}))),cartTotals(items,[product],{used:false}));
 }
});
