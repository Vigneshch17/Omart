import sharp from 'sharp';
import {facilityFixture,technicalFixture,approvalFixture} from './supplier-fixtures.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,copyFile,mkdtemp,mkdir,rm,cp} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve,sep} from 'node:path';
import {spawn} from 'node:child_process';
import vm from 'node:vm';
import {normalizeProduct,validateProducts} from '../product-contract.mjs';
const catalog=JSON.parse(await readFile(new URL('./fixtures/products.json',import.meta.url),'utf8'));
test('bundled public product photos work without runtime uploads',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'omart-catalog-'));let child;
 try{
  await mkdir(join(dir,'data'));for(const file of ['welcome-email.mjs','email-verification.mjs','staff-api.mjs','abandoned-cart.mjs','pincode-lookup.mjs','vendor-product-contract.mjs','vendor-assets.mjs','partner-margin.mjs','review-photos.mjs','product-video.mjs','server.mjs','database.mjs','product-contract.mjs','order-contract.mjs','commerce-pricing.mjs','retail-pricing.js','admin-summary.mjs','order-status.mjs','partner-contract.mjs','runtime-config.mjs','storage-state.mjs','customer-contract.mjs','wholesale-pricing.mjs','supplier-contract.mjs'])await copyFile(new URL('../'+file,import.meta.url),join(dir,file));
  // Resolve the installed driver from the source workspace without copying secrets or node_modules.
  const serverPath=join(dir,'server.mjs');const {writeFile}=await import('node:fs/promises');let server=await readFile(serverPath,'utf8');const {createRequire}=await import('node:module');const {pathToFileURL}=await import('node:url');server=server.replace("from 'mongodb'",`from '${pathToFileURL(createRequire(import.meta.url).resolve('mongodb')).href}'`);await writeFile(serverPath,server);for(const module of ['staff-api.mjs','review-photos.mjs','vendor-assets.mjs']){const photoPath=join(dir,module);await writeFile(photoPath,(await readFile(photoPath,'utf8')).replace("from 'sharp'",`from '${pathToFileURL(createRequire(import.meta.url).resolve('sharp')).href}'`));}
  const mailPath=join(dir,'welcome-email.mjs');await writeFile(mailPath,(await readFile(mailPath,'utf8')).replace("from 'nodemailer'", "from '"+pathToFileURL(createRequire(import.meta.url).resolve('nodemailer')).href+"'"));
  server=server.replace('claim:claimWelcomeEmail,complete:completeWelcomeEmail','claim:claimWelcomeEmail,complete:completeWelcomeEmail,createTransport:()=>({sendMail:async mail=>{await (await import("node:fs/promises")).appendFile(process.env.OMART_TEST_MAILBOX,JSON.stringify(mail)+"\\n");return {accepted:[mail.to.address]}}})');
  await mkdir(join(dir,'img','uploaded-products'),{recursive:true});
  await writeFile(join(dir,'img','uploaded-products','a'.repeat(32)+'.webp'),Buffer.from('bundled-public-photo'));
  await writeFile(join(dir,'data/products.json'),JSON.stringify(catalog));
  server=server.replace('server.listen(port, () => console.log(`Omart is running at http://localhost:${port}`));','server.listen(port, () => console.log(`Omart is running at http://localhost:${server.address().port}`));');await writeFile(serverPath,server);
  child=spawn(process.execPath,[...process.execArgv.filter(arg=>arg==='--no-opt'),serverPath],{env:{...process.env,PORT:'0',NODE_ENV:'test',OMART_SMTP_HOST:'smtp.test',OMART_SMTP_USER:'test',OMART_SMTP_PASSWORD:'test-password',OMART_MAIL_FROM:'OMart <test@example.com>',OMART_PUBLIC_ORIGIN:'http://localhost',OMART_TEST_MAILBOX:join(dir,'mailbox.jsonl'),OMART_STORAGE_MODE:'local',OMART_DATA_DIR:join(dir,'data'),MONGODB_URI:'',OMART_ADMIN_PASSWORD:'test-catalog-password-123',OMART_MEDIA_PASSWORD:'test-media-password-123',OMART_DELIVERY_PASSWORD:'test-delivery-password-123'},stdio:['ignore','pipe','pipe']});
  const port=await new Promise((resolve,reject)=>{const timeout=setTimeout(()=>reject(Error('Server startup timed out')),8000);child.stdout.on('data',data=>{const match=/localhost:(\d+)/.exec(String(data));if(match){clearTimeout(timeout);resolve(match[1]);}});child.once('exit',code=>{clearTimeout(timeout);reject(Error('Server exited '+code));});});
  await mkdir(join(dir,'frontend'),{recursive:true});await cp(new URL('../frontend/dist',import.meta.url),join(dir,'frontend/dist'),{recursive:true});
  const base='http://127.0.0.1:'+port;const bundledPhoto=await fetch(base+'/media/products/'+ 'a'.repeat(32)+'.webp');assert.equal(bundledPhoto.status,200);assert.equal(bundledPhoto.headers.get('content-type'),'image/webp');assert.equal(await bundledPhoto.text(),'bundled-public-photo');
  assert.equal((await fetch(base+'/media/products/'+ 'b'.repeat(32)+'.webp')).status,404);
  assert.equal((await fetch(base+'/media/reviews/'+ 'a'.repeat(32)+'.webp')).status,404);
await mkdir(join(dir,'media','products'),{recursive:true});await writeFile(join(dir,'media','products','a'.repeat(32)+'.webp'),'new-upload');assert.equal(await(await fetch(base+'/media/products/'+'a'.repeat(32)+'.webp')).text(),'new-upload');
 }finally{if(child){child.kill();await new Promise(r=>child.once('exit',r))}if(!resolve(dir).startsWith(resolve(tmpdir())+sep))throw new Error('Unsafe cleanup target.');await rm(dir,{recursive:true,force:true});}
});
