import test from 'node:test';
import assert from 'node:assert/strict';
import {packVariantDraft,prepareCatalog} from '../frontend/src/state/admin-catalog.mjs';
const original={id:1,name:'Almonds',category:'Dry Fruits',sku:'ALM-250',packQuantity:'250 g',price:250,mrp:300,quantity:10,lowStockThreshold:2,imageUrl:'/almonds.webp'};
test('creating a pack assigns a separate id and SKU and links both sizes without changing existing stock or price',()=>{
 const draft=packVariantDraft(original);
 assert.equal(draft.sku,'');assert.equal(draft.quantity,'0');
 const result=prepareCatalog({...draft,sku:'ALM-500',packQuantity:'500 g',price:480,mrp:600,quantity:7},null,[original]);
 assert.equal(result[0].productGroup,result[1].productGroup);
 assert.equal(result[0].sku,'ALM-250');assert.equal(result[0].quantity,10);assert.equal(result[0].price,250);
 assert.equal(result[1].sku,'ALM-500');assert.equal(result[1].quantity,7);assert.notEqual(result[0].id,result[1].id);
 assert.equal(result[1].packSourceId,undefined);assert.equal(original.productGroup,undefined);
});
test('pack variants require unique SKU and pack size and preserve an existing group',()=>{
 const source={...original,productGroup:'almonds'};
 const draft={...packVariantDraft(source),sku:'ALM-500',packQuantity:'500 g'};
 assert.equal(prepareCatalog(draft,null,[source])[1].productGroup,'almonds');
 assert.throws(()=>prepareCatalog({...draft,sku:source.sku},null,[source]),/SKU/);
 assert.throws(()=>prepareCatalog({...draft,packQuantity:''},null,[source]),/pack size/);
 assert.throws(()=>prepareCatalog(draft,null,[]),/no longer exists/);
});
