import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewFields,publicReview,safeVideo,validateProducts,normalizeProduct} from '../product-contract.mjs';

test('reviews validate ratings and comments and expose no private customer identity',()=>{
 for(const rating of [0,6,1.5,'5',null])assert.throws(()=>reviewFields({rating,comment:'Good product'}));
 for(const comment of ['', '  ', 'ab', 'x'.repeat(2001),{}])assert.throws(()=>reviewFields({rating:4,comment}));
 assert.deepEqual(reviewFields({rating:4,comment:' Great product ',author:'Impersonated',customerId:'other'}),{rating:4,comment:'Great product',photos:[]});
 assert.deepEqual(publicReview({id:'r1',productId:1,author:'Patron',rating:4,comment:'Good',createdAt:'now',updatedAt:'now',customerId:'private',email:'private@example.com'}),{id:'r1',productId:1,author:'Patron',rating:4,comment:'Good',createdAt:'now',updatedAt:'now',photos:[],verifiedPurchase:false});
});

test('product video settings reject unsafe schemes and unsupported formats and survive normalization',()=>{
 const product={id:1,name:'Honey',sku:'H1',category:'Pantry',price:100,quantity:3};
 for(const videoUrl of ['javascript:alert(1)','data:video/mp4;base64,AAAA','https://example.com/page.html','https://user:pass@example.com/a.mp4']){
  assert.equal(safeVideo(videoUrl),'');assert.ok(validateProducts([{...product,videoUrl}]));
 }
 for(const videoUrl of ['/media/products/honey.mp4','https://example.com/demo.webm?token=abc']){
  assert.equal(validateProducts([{...product,videoUrl}]),null);assert.equal(normalizeProduct({...product,videoUrl}).videoUrl,videoUrl);
 }
 assert.equal(normalizeProduct(product).videoUrl,'');
});
