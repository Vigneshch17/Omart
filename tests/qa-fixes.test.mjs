import test from 'node:test';
import assert from 'node:assert/strict';
import {sitemap,sendNotFound} from '../public-pages.mjs';
import {pageTitle} from '../frontend/src/state/page-title.mjs';
import {createWelcomeMailer} from '../welcome-email.mjs';

test('sitemap uses configured HTTPS origin, escapes URLs, deduplicates products and omits private routes',()=>{
 const xml=sitemap('https://shop.example.com',[{id:1},{id:1},{id:'a&b'}]);
 assert.equal((xml.match(/<url>/g)||[]).length,3);assert.ok(xml.includes('https://shop.example.com/store/?product=a%26b'));assert.ok(!xml.includes('admin'));assert.ok(!xml.includes('localhost'));
});
test('missing public pages offer recovery with 404 while API errors remain JSON and HEAD has no body',()=>{
 for(const [url,method,type]of [['/missing','GET','text/html'],['/api/missing','GET','application/json'],['/missing','HEAD','text/html']]){
  const res={writeHead(status,headers){this.status=status;this.headers=headers},end(body){this.body=body}};
  sendNotFound({url,method},res);assert.equal(res.status,404);assert.ok(res.headers['Content-Type'].startsWith(type));
  if(method==='HEAD')assert.equal(res.body,undefined);else if(type==='text/html')assert.ok(res.body.includes('Back to O’Mart'));else assert.deepEqual(JSON.parse(res.body),{error:'Not found.'});
 }
});
test('route titles distinguish account, partner, admin, tracking and product screens',()=>{
 const titles=[{}, {account:'signup'},{account:'login'},{partners:true},{admin:true},{tracking:true},{checkout:true},{staff:'delivery'},{staff:'media'},{productId:'1'}].map(route=>pageTitle(route,{name:'Honey'}));
 assert.equal(new Set(titles).size,titles.length);assert.equal(pageTitle({productId:'2'}),'Product unavailable | O’Mart');
});
test('HTTPS verification sends through provider with bounded request and stable idempotency, rejects provider failures',async()=>{
 const calls=[],env={OMART_EMAIL_PROVIDER:'resend',OMART_RESEND_API_KEY:'test-key',OMART_MAIL_FROM:'OMart <test@example.com>',OMART_PUBLIC_ORIGIN:'https://shop.example.com'};
 let rejected=false;
 const mailer=createWelcomeMailer({env,claim:async()=>null,complete:async()=>{},fetchImpl:async(url,options)=>{calls.push({url,options});return {ok:!rejected,json:async()=>({id:'message-1'})}}});
 assert.equal(mailer.enabled,true);const customer={id:'C1',name:'Test',email:'qa@example.com'};
 await mailer.sendVerification(customer,'123456');await mailer.sendVerification(customer,'123456');await mailer.sendVerification(customer,'654321');
 assert.equal(calls[0].url,'https://api.resend.com/emails');assert.equal(calls[0].options.headers.Authorization,'Bearer test-key');assert.ok(calls[0].options.signal);assert.deepEqual(JSON.parse(calls[0].options.body).to,['qa@example.com']);
 assert.equal(calls[0].options.headers['Idempotency-Key'],calls[1].options.headers['Idempotency-Key']);assert.notEqual(calls[0].options.headers['Idempotency-Key'],calls[2].options.headers['Idempotency-Key']);
 rejected=true;await assert.rejects(mailer.sendVerification(customer,'123456'),/rejected delivery/);await mailer.stop();
 assert.throws(()=>createWelcomeMailer({env:{...env,OMART_RESEND_API_KEY:''}}),/OMART_RESEND_API_KEY/);
});
