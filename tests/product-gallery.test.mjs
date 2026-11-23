import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeProduct,validateProducts} from '../product-contract.mjs';
import {prepareCatalog} from '../frontend/src/state/admin-catalog.mjs';
import {mediaUpdate} from '../staff-api.mjs';
const base={id:1,name:'Millet',category:'Millets',sku:'M1',price:100,mrp:100,quantity:5,lowStockThreshold:1,imageUrl:'/one.webp'};
test('three photos survive editor preparation and normalization; cover can change or be removed',()=>{
 const draft={...base,imageUrls:['/one.webp','/two.webp','/three.webp']};
 assert.equal(validateProducts([draft]),null);
 assert.deepEqual(normalizeProduct(prepareCatalog(draft,base,[base])[0]).imageUrls,draft.imageUrls);
 const reordered=normalizeProduct({...draft,imageUrl:'/three.webp'});
 assert.deepEqual(reordered.imageUrls,['/three.webp','/one.webp','/two.webp']);
 assert.deepEqual(normalizeProduct({...base,imageUrl:'/two.webp',imageUrls:['/two.webp']}).imageUrls,['/two.webp']);
 assert.deepEqual(normalizeProduct({...base,imageUrl:'',imageUrls:[]}).imageUrls,[]);
});
test('image count and unsafe or invalid gallery values are rejected on server',()=>{
 for(const imageUrls of [['/one.webp','/two.webp','/three.webp','/four.webp'],['javascript:alert(1)'],[null],'bad'])assert.ok(validateProducts([{...base,imageUrls}]));
 assert.deepEqual(normalizeProduct(base).imageUrls,['/one.webp']);
 assert.equal(normalizeProduct({...base,imageUrl:'',imageUrls:['/two.webp']}).imageUrl,'/two.webp');
});
test('media manager restricted update accepts gallery and keeps unrelated product data',()=>{
 const [saved]=mediaUpdate([base],'1',{revision:'test',imageUrls:['/one.webp','/two.webp']});
 assert.deepEqual(saved.imageUrls,['/one.webp','/two.webp']);
 assert.equal(saved.price,100);
 assert.throws(()=>mediaUpdate([base],'1',{revision:'test',price:1}));
});
