import test from 'node:test';
import assert from 'node:assert/strict';
import {wholesaleApplicationAttachments} from '../partner-contract.mjs';
import {uploadVendorAsset} from '../vendor-assets.mjs';
import {Readable} from 'node:stream';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const photo={id:'a'.repeat(32),purpose:'wholesale-application',partnerId:'C1',kind:'photo',name:'Shop.jpg',filename:'private.jpg'};
test('wholesale attachments enforce ownership, purpose, categories and counts',()=>{
 const view=wholesaleApplicationAttachments([photo],'C1')[0];
 assert.equal(view.url,'/api/v1/partners/wholesale/assets/'+photo.id);
 assert.ok(!('filename' in view));assert.ok(!('partnerId' in view));
 for(const assets of [[null],[{...photo,partnerId:'C2'}],[{...photo,purpose:undefined}],[{...photo,kind:'video'}],[photo,photo],Array.from({length:4},(_,i)=>({...photo,id:String(i).repeat(32)}))])assert.throws(()=>wholesaleApplicationAttachments(assets,'C1'));
});
test('wholesale file uploader rejects fake documents, invalid photos and oversized files',async()=>{
 const root=await mkdtemp(join(tmpdir(),'omart-wholesale-files-'));
 try{
  for(const [kind,type,data,length] of [['document','application/pdf','fake pdf',8],['photo','image/jpeg','fake image',10],['photo','image/jpeg','x',6*1024*1024]]){
   const req=Readable.from([Buffer.from(data)]);req.headers={'content-type':type,'content-length':String(length)};
   await assert.rejects(uploadVendorAsset(req,root,'C1',kind));
  }
 }finally{await rm(root,{recursive:true,force:true})}
});
