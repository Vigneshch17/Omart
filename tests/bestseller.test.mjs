import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeProduct,validateProducts} from '../product-contract.mjs';
import {emptyProduct,prepareCatalog} from '../frontend/src/state/admin-catalog.mjs';

const product={id:1,name:'Honey',category:'Pantry',sku:'H1',price:100,mrp:100,quantity:5,lowStockThreshold:10};
test('bestseller defaults off and survives checking, saving, reopening and unchecking',()=>{
 assert.equal(emptyProduct().bestseller,false);
 assert.equal(normalizeProduct(product).bestseller,false);
 const saved=normalizeProduct(prepareCatalog({...product,bestseller:true},product,[product])[0]);
 assert.equal(saved.bestseller,true);
 const cleared=normalizeProduct(prepareCatalog({...saved,bestseller:false},saved,[saved])[0]);
 assert.equal(cleared.bestseller,false);
 assert.equal(validateProducts([saved]),null);
 for(const value of ['true','false',1,null])assert.match(validateProducts([{...product,bestseller:value}]),/bestseller/);
});

