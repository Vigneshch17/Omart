import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {welcomeTemplate,smtpSettings,createWelcomeMailer} from '../welcome-email.mjs';
import {initializeDatabase,registerCustomer,claimWelcomeEmail,completeWelcomeEmail,findCustomerById} from '../database.mjs';
const env={OMART_SMTP_HOST:'smtp.example.com',OMART_SMTP_USER:'hello@example.com',OMART_SMTP_PASSWORD:'test-secret',OMART_MAIL_FROM:'OMart <hello@example.com>',OMART_PUBLIC_ORIGIN:'https://shop.example.com'};
test('welcome email escapes user content and contains the customer email and real store link',()=>{
 const mail=welcomeTemplate({name:'<script>\nTest & Co',email:'a@example.com'},env.OMART_PUBLIC_ORIGIN);
 assert.ok(mail.html.includes('&lt;script&gt;'));assert.ok(!mail.html.includes('<script>'));assert.ok(mail.html.includes('a@example.com'));assert.ok(mail.html.includes('https://shop.example.com/store/'));assert.ok(!mail.subject.includes('\n'));assert.ok(mail.text.includes('5%'));assert.equal(mail.to.address,'a@example.com');
});
test('SMTP configuration uses TLS and requires complete settings',()=>{
 assert.equal(smtpSettings({}),null);assert.throws(()=>smtpSettings({OMART_SMTP_HOST:'smtp.example.com'}));
 assert.equal(smtpSettings(env).transport.requireTLS,true);assert.equal(smtpSettings({...env,OMART_SMTP_PORT:'465'}).transport.secure,true);
 assert.throws(()=>smtpSettings({...env,OMART_PUBLIC_ORIGIN:''}));assert.throws(()=>smtpSettings({...env,OMART_SMTP_PORT:'invalid'}));
});
test('worker sends automatically, coalesces wakes, and records failure without exposing SMTP secrets',async()=>{
 for(const fail of [false,true]){
  let claimed=false,sends=0;const completed=[],logs=[];
  const mailer=createWelcomeMailer({env,claim:async()=>{if(claimed)return null;claimed=true;return {id:'C1',name:'Customer',email:'customer@example.com'}},complete:async(row,sent)=>completed.push(sent),logger:{warn:message=>logs.push(message)},createTransport:()=>({sendMail:async mail=>{sends++;assert.equal(mail.to.address,'customer@example.com');if(fail)throw new Error('test-secret');return {accepted:['customer@example.com']}},close(){}})});
  await Promise.all([mailer.wake(),mailer.wake()]);await mailer.stop();assert.equal(sends,1);assert.deepEqual(completed,[!fail]);assert.ok(!logs.join('').includes('test-secret'));
 }
 const disabled=createWelcomeMailer({env:{},claim:async()=>{throw new Error('Must not claim without SMTP')},logger:{warn(){}}});assert.equal(disabled.enabled,false);await disabled.wake();await disabled.stop();
});
test('saved signup queue survives restart, claims once, retains retries, and does not email old customers',async()=>{
 const directory=await mkdtemp(join(tmpdir(),'omart-mail-'));
 const customer=id=>({id,name:'New Customer',email:id+'@example.com',passwordHash:'scrypt$'+'0'.repeat(32)+'$'+'0'.repeat(128),status:'Active',welcomeEmail:{status:'pending',attempts:0,nextAttemptAt:'2000-01-01T00:00:00.000Z'}});
 try{
  await initializeDatabase(null,[],{dataDir:directory});const old=customer('old');delete old.welcomeEmail;await registerCustomer(old);await registerCustomer(customer('new'));assert.equal(await registerCustomer(customer('new')),false);
  await initializeDatabase(null,[],{dataDir:directory});const claims=await Promise.all([claimWelcomeEmail(),claimWelcomeEmail()]);assert.equal(claims.filter(Boolean).length,1);const claimed=claims.find(Boolean);assert.equal(claimed.id,'new');
  await completeWelcomeEmail(claimed,false);assert.equal((await findCustomerById('new')).welcomeEmail.status,'pending');assert.equal(await claimWelcomeEmail(),null);
  await registerCustomer(customer('success'));const sent=await claimWelcomeEmail();await completeWelcomeEmail(sent,true);await initializeDatabase(null,[],{dataDir:directory});assert.equal((await findCustomerById('success')).welcomeEmail.status,'sent');assert.equal(await claimWelcomeEmail(),null);
 }finally{await rm(directory,{recursive:true,force:true})}
});
