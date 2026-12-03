import test from 'node:test';
import assert from 'node:assert/strict';
import {brevoSettings,createBrevoTransport} from '../brevo-mail.mjs';
import {createWelcomeMailer} from '../welcome-email.mjs';

const env={OMART_EMAIL_PROVIDER:'brevo',OMART_BREVO_API_KEY:'private-test-key',OMART_MAIL_FROM:'O’Mart <sender@example.com>',OMART_MAIL_REPLY_TO:'Help <help@example.com>',OMART_PUBLIC_ORIGIN:'https://omart.example.com'};
test('Brevo settings require complete configuration and valid addresses without exposing keys',()=>{
 const settings=brevoSettings(env);assert.deepEqual(settings.sender,{name:'O’Mart',email:'sender@example.com'});
 for(const values of [{...env,OMART_BREVO_API_KEY:''},{...env,OMART_MAIL_FROM:''},{...env,OMART_MAIL_FROM:'invalid'},{...env,OMART_MAIL_FROM:'sender@example.com\nBcc:other@example.com'},{...env,OMART_MAIL_REPLY_TO:'invalid'},{...env,OMART_PUBLIC_ORIGIN:'https://shop.example.com/path'}])assert.throws(()=>brevoSettings(values));
 assert.deepEqual(brevoSettings({...env,OMART_MAIL_FROM:'sender@example.com'}).sender,{email:'sender@example.com'});
});
test('Brevo sends verification and welcome templates over HTTPS without creating an SMTP transport',async()=>{
 const calls=[],completed=[];let claimed=false;
 const mailer=createWelcomeMailer({env,claim:async()=>{if(claimed)return null;claimed=true;return{id:'C1',name:'Test Customer',email:'recipient@example.com'}},complete:async(_,sent)=>completed.push(sent),createTransport(){throw new Error('SMTP must not be used')},fetchImpl:async(url,options)=>{calls.push({url,options});return{ok:true,json:async()=>({messageId:'brevo-id'})}}});
 assert.equal(mailer.enabled,true);await mailer.sendVerification({name:'Test Customer',email:'recipient@example.com'},'123456');await mailer.wake();await mailer.stop();
 assert.equal(calls.length,2);assert.deepEqual(completed,[true]);
 for(const {url,options} of calls){assert.equal(url,'https://api.brevo.com/v3/smtp/email');assert.equal(options.headers['api-key'],env.OMART_BREVO_API_KEY);assert.ok(options.signal);const body=JSON.parse(options.body);assert.deepEqual(body.to,[{email:'recipient@example.com',name:'Test Customer'}]);assert.equal(body.sender.email,'sender@example.com');assert.equal(body.replyTo.email,'help@example.com');assert.match(body.headers.IdempotencyKey,/^[a-f0-9]{64}$/);}
 assert.match(JSON.parse(calls[0].options.body).textContent,/123456/);assert.match(JSON.parse(calls[1].options.body).htmlContent,/Welcome/);
 assert.ok(!JSON.stringify(calls[0].options.headers).includes('123456'));
});
test('Brevo rejects HTTP failures and unconfirmed responses; verification errors are sanitized',async()=>{
 for(const result of [{ok:false,status:401},{ok:true,json:async()=>({})},{ok:true,json:async()=>{throw new Error('private-test-key')}}]){
  const transport=createBrevoTransport(brevoSettings(env),async()=>result);
  await assert.rejects(()=>transport.sendMail({to:'recipient@example.com',subject:'Test',text:'test',html:'test'}),error=>!error.message.includes(env.OMART_BREVO_API_KEY));
 }
 const transport=createBrevoTransport(brevoSettings(env),async()=>{throw new Error(env.OMART_BREVO_API_KEY)});
 await assert.rejects(()=>transport.sendMail({to:'recipient@example.com',subject:'Test'}),/could not be completed/);
});
test('failed Brevo welcome delivery stays in the existing retry flow',async()=>{
 let claimed=false;const completed=[],logs=[];
 const mailer=createWelcomeMailer({env,claim:async()=>{if(claimed)return null;claimed=true;return{id:'C1',name:'Test',email:'recipient@example.com'}},complete:async(_,sent)=>completed.push(sent),logger:{warn:m=>logs.push(m)},fetchImpl:async()=>({ok:false,status:429})});
 await mailer.wake();await mailer.stop();assert.deepEqual(completed,[false]);assert.ok(logs.length);assert.ok(!logs.join('').includes('recipient@example.com'));assert.ok(!logs.join('').includes(env.OMART_BREVO_API_KEY));
});
