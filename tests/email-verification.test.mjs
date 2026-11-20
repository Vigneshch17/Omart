import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {verificationChallenge,verificationMatches} from '../email-verification.mjs';
import {initializeDatabase,registerCustomer,findCustomerById,renewEmailVerification,verifyCustomerEmail,claimWelcomeEmail} from '../database.mjs';
import {verificationTemplate} from '../welcome-email.mjs';
const secret='server-test-secret';
test('codes are secret-bound, expire, lock after five attempts and have resend limits',()=>{
 const now=Date.now(),{code,record}=verificationChallenge('C1',secret,null,now);
 assert.match(code,/^\d{6}$/);assert.ok(!JSON.stringify(record).includes('"code":'));
 assert.equal(verificationMatches('C1',code,record,secret,now),true);
 assert.equal(verificationMatches('C2',code,record,secret,now),false);
 assert.equal(verificationMatches('C1',code,record,'wrong-secret',now),false);
 assert.equal(verificationMatches('C1',code,record,secret,now+600000),false);
 assert.equal(verificationMatches('C1',code,{...record,attempts:5},secret,now),false);
 assert.throws(()=>verificationChallenge('C1',secret,record,now+1000),e=>e.status===429);
 assert.throws(()=>verificationChallenge('C1',secret,{...record,sends:5},now+61000),e=>e.status===429);
 const renewed=verificationChallenge('C1',secret,record,now+61000);assert.notEqual(renewed.record.nonce,record.nonce);
 assert.equal(verificationMatches('C1',code,renewed.record,secret,now+61000),code===renewed.code);
 const mail=verificationTemplate({name:'<Buyer>',email:'buyer@example.com'},code);assert.ok(mail.html.includes('&lt;Buyer&gt;'));assert.ok(mail.text.includes(code));
});
test('pending accounts verify once, survive restart and queue welcome only on verification',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'omart-verify-'));
 try{
  await initializeDatabase(null,[],{dataDir:dir});
  const make=(id,challenge)=>({id,name:'Buyer',email:id+'@example.com',passwordHash:'scrypt$'+'0'.repeat(32)+'$'+'0'.repeat(128),status:'PendingVerification',emailVerification:challenge.record});
  const challenge=verificationChallenge('C1',secret);await registerCustomer(make('C1',challenge));assert.equal(await claimWelcomeEmail(),null);
  await initializeDatabase(null,[],{dataDir:dir});assert.equal(await verifyCustomerEmail('C1@example.com','invalid',secret),false);
  const verified=await Promise.all([verifyCustomerEmail('C1@example.com',challenge.code,secret),verifyCustomerEmail('C1@example.com',challenge.code,secret)]);assert.deepEqual(verified,[true,false]);
  const row=await findCustomerById('C1');assert.equal(row.status,'Active');assert.ok(row.emailVerifiedAt);assert.equal(row.emailVerification,null);assert.equal((await claimWelcomeEmail()).id,'C1');
  const locked=verificationChallenge('C2',secret,null,Date.now()-120000);await registerCustomer(make('C2',locked));for(let i=0;i<5;i++)await verifyCustomerEmail('C2@example.com','invalid',secret);assert.equal(await verifyCustomerEmail('C2@example.com',locked.code,secret),false);
  const renewed=await renewEmailVerification('C2@example.com',secret);assert.ok(renewed.code);assert.equal(await verifyCustomerEmail('C2@example.com',renewed.code,secret),true);
  assert.equal(await renewEmailVerification('missing@example.com',secret),null);
 }finally{await rm(dir,{recursive:true,force:true})}
});
