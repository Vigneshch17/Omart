import test from 'node:test';
import assert from 'node:assert/strict';
import {homeCollections} from '../frontend/src/state/home-collections.mjs';

test('homepage limits each row and only labels checked products as bestsellers',()=>{
 const products=Array.from({length:20},(_,id)=>({id,category:'Millets',bestseller:id%2===0}));
 const result=homeCollections(products);
 assert.equal(result.bestsellers.length,8);
 assert.ok(result.bestsellers.every(p=>p.bestseller===true));
 assert.equal(result.featured.length,8);
 assert.equal(products.length,20);
});
test('featured collection prefers millets and handles missing categories and empty catalog',()=>{
 assert.equal(homeCollections([{category:'Spices'},{category:'Millets'}]).category,'Millets');
 assert.equal(homeCollections([{category:'Spices'}]).category,'Spices');
 assert.deepEqual(homeCollections([]),{bestsellers:[],category:undefined,featured:[]});
 assert.equal(homeCollections([{category:'Spices',bestseller:false}]).bestsellers.length,0);
});
