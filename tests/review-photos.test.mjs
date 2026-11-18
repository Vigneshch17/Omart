import test from 'node:test';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import {mkdtemp,readFile,readdir,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve,sep} from 'node:path';
import {storeReviewPhotos,MAX_PHOTO_BYTES} from '../review-photos.mjs';
import {reviewFields} from '../product-contract.mjs';

test('review photos are decoded, resized, stripped of metadata and cleaned up on batch failure',async()=>{
 const directory=await mkdtemp(join(tmpdir(),'omart-review-photo-'));
 try{
  const original=await sharp({create:{width:1800,height:900,channels:3,background:'#c96328'}}).withMetadata().jpeg().toBuffer();
  assert.ok((await sharp(original).metadata()).exif);
  const image='data:image/jpeg;base64,'+original.toString('base64');
  const urls=await storeReviewPhotos(directory,[image,image,image]);assert.equal(urls.length,3);assert.equal(new Set(urls).size,3);
  const output=await readFile(join(directory,urls[0]));const metadata=await sharp(output).metadata();assert.equal(metadata.width,1600);assert.equal(metadata.height,800);assert.equal(metadata.format,'jpeg');assert.equal(metadata.exif,undefined);
  const savedFiles=await readdir(join(directory,'media','reviews'));
  await assert.rejects(storeReviewPhotos(directory,[image,'data:image/png;base64,aW52YWxpZA==']));
  assert.deepEqual(await readdir(join(directory,'media','reviews')),savedFiles);
  await assert.rejects(storeReviewPhotos(directory,[image,image,image,image]));
  await assert.rejects(storeReviewPhotos(directory,['data:image/svg+xml;base64,PHN2Zy8+']));
  await assert.rejects(storeReviewPhotos(directory,['data:image/jpeg;base64,'+Buffer.alloc(MAX_PHOTO_BYTES+1).toString('base64')]));
  assert.throws(()=>reviewFields({rating:4,comment:'Good product',photos:[...urls,urls[0]]}));
  assert.throws(()=>reviewFields({rating:4,comment:'Good product',photos:['https://untrusted.example/photo.jpg']}));
 }finally{
  if(!resolve(directory).startsWith(resolve(tmpdir())+sep))throw new Error('Unsafe cleanup path.');
  await rm(directory,{recursive:true,force:true});
 }
});
