import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {initializeDatabase,getPublicCatalog,getProducts} from '../database.mjs';
test('public catalog shows average and total across all reviews without exposing review identities',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'omart-rating-'));
 try{
 const products=[1,2].map(id=>({id,name:'Millet '+id,category:'Millets',sku:'M'+id,price:100,quantity:5}));
 const reviews=Array.from({length:60},(_,i)=>({id:'r'+i,productId:1,rating:i%2?4:5,comment:'Good product',author:'Customer',customerId:'private-'+i}));
 await writeFile(join(dir,'store.json'),JSON.stringify({version:3,products,orders:[],reviews}));
 await initializeDatabase(null,[],{dataDir:dir});
 const catalog=await getPublicCatalog();
 assert.equal(catalog[0].reviewCount,60);assert.equal(catalog[0].averageRating,4.5);
 assert.equal(catalog[1].reviewCount,0);assert.equal(catalog[1].averageRating,0);
 assert.equal(catalog[0].reviews,undefined);assert.equal(catalog[0].customerId,undefined);
 assert.equal((await getProducts())[0].reviewCount,undefined);
 }finally{await rm(dir,{recursive:true,force:true})}
});
