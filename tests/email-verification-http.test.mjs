import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,readFile,writeFile,copyFile,readdir,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawn} from 'node:child_process';
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';

test('HTTP signup requires email code, blocks login, supports resend limits and verifies once',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'omart-verification-http-'));let child;
 try{
  const root=new URL('../',import.meta.url),require=createRequire(import.meta.url);
  for(const file of await readdir(root))if(file.endsWith('.mjs')||file==='retail-pricing.js')await copyFile(new URL(file,root),join(dir,file));
  for(const [file,dependency]of [['welcome-email.mjs','nodemailer'],['server.mjs','mongodb'],['staff-api.mjs','sharp'],['review-photos.mjs','sharp'],['vendor-assets.mjs','sharp']]){const path=join(dir,file);await writeFile(path,(await readFile(path,'utf8')).replace("from '"+dependency+"'","from '"+pathToFileURL(require.resolve(dependency)).href+"'"))}
  const path=join(dir,'server.mjs');let server=await readFile(path,'utf8');
  server=server.replace('claim:claimWelcomeEmail,complete:completeWelcomeEmail',()=>String.raw`claim:claimWelcomeEmail,complete:completeWelcomeEmail,createTransport:()=>({sendMail:async mail=>{await (await import('node:fs/promises')).appendFile(process.env.OMART_TEST_MAILBOX,JSON.stringify(mail)+'\n');return {accepted:[mail.to.address]}}})`);
  server=server.replace('server.listen(port, () => console.log(`Omart is running at http://localhost:${port}`));','server.listen(port, () => console.log(`Omart is running at http://localhost:${server.address().port}`));');await writeFile(path,server);
  child=spawn(process.execPath,[path],{env:{...process.env,NODE_ENV:'test',PORT:'0',MONGODB_URI:'',OMART_STORAGE_MODE:'local',OMART_DATA_DIR:join(dir,'data'),OMART_ADMIN_PASSWORD:'master-test-secret-123',OMART_MEDIA_PASSWORD:'',OMART_DELIVERY_PASSWORD:'',OMART_SMTP_HOST:'smtp.test',OMART_SMTP_USER:'test',OMART_SMTP_PASSWORD:'test',OMART_MAIL_FROM:'test@example.com',OMART_PUBLIC_ORIGIN:'https://example.com',OMART_TEST_MAILBOX:join(dir,'mailbox')},stdio:['ignore','pipe','pipe'],windowsHide:true});
  let errors='';child.stderr.on('data',chunk=>{errors+=chunk});
  const port=await new Promise((resolve,reject)=>{const timeout=setTimeout(()=>reject(new Error('Startup timeout '+errors)),10000);child.stdout.on('data',chunk=>{const match=/localhost:(\d+)/.exec(String(chunk));if(match){clearTimeout(timeout);resolve(match[1])}});child.once('exit',()=>{clearTimeout(timeout);reject(new Error(errors))})});
  const base='http://127.0.0.1:'+port;
  const post=(path,body)=>fetch(base+'/api/v1/customers/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  const values={name:'New Buyer',email:'new@example.com',phone:'9876543210',password:'customer-secret-123'};
  const signup=await post('register',values);assert.equal(signup.status,201);assert.equal(signup.headers.get('set-cookie'),null);assert.deepEqual((await signup.json()).verificationRequired,true);
  const login=await post('login',values);assert.equal(login.status,403);assert.equal(login.headers.get('set-cookie'),null);assert.equal((await login.json()).verificationRequired,true);
  assert.equal((await post('verify-email',{email:values.email,code:'invalid'})).status,400);
  assert.equal((await post('resend-verification',{email:values.email})).status,429);
  const emails=(await readFile(join(dir,'mailbox'),'utf8')).trim().split('\n').map(JSON.parse),code=/code is: (\d{6})/.exec(emails[0].text)[1];
  assert.equal((await post('verify-email',{email:values.email,code})).status,200);
  assert.equal((await post('verify-email',{email:values.email,code})).status,400);
  const signed=await post('login',values);assert.equal(signed.status,200);assert.match(signed.headers.get('set-cookie'),/omart_customer=.*HttpOnly/);
  assert.equal((await post('register',values)).status,409);
  const codeBuyer={name:'Code Buyer',email:'code@example.com',phone:'9876543211'};
  assert.equal((await post('register',codeBuyer)).status,201);
  const readMails=async()=> (await readFile(join(dir,'mailbox'),'utf8')).trim().split('\n').map(JSON.parse);
  const signupMail=(await readMails()).find(mail=>mail.to.address===codeBuyer.email&&mail.subject.includes('Verify'));
  const signupCode=/code is: (\d{6})/.exec(signupMail.text)[1];
  const activated=await post('verify-email',{email:codeBuyer.email,code:signupCode});assert.equal(activated.status,200);assert.match(activated.headers.get('set-cookie'),/omart_customer=.*HttpOnly/);
  const activatedData=await activated.json();assert.equal(activatedData.customer.email,codeBuyer.email);assert.equal(activatedData.customer.role,'customer');
  assert.equal((await post('verify-login-code',{email:codeBuyer.email,code:signupCode})).status,400);
  const requestCode=await post('request-login-code',{email:codeBuyer.email});assert.equal(requestCode.status,200);assert.equal((await requestCode.json()).code,undefined);
  assert.equal((await post('request-login-code',{email:codeBuyer.email})).status,429);
  assert.equal((await post('request-login-code',{email:'missing@example.com'})).status,200);
  const loginMail=(await readMails()).find(mail=>mail.to.address===codeBuyer.email&&mail.subject.includes('sign-in'));
  const loginCode=/code is: (\d{6})/.exec(loginMail.text)[1];
  const verifiedLogin=await post('verify-login-code',{email:codeBuyer.email,code:loginCode});assert.equal(verifiedLogin.status,200);assert.match(verifiedLogin.headers.get('set-cookie'),/omart_customer=.*HttpOnly/);
  assert.equal((await post('verify-login-code',{email:codeBuyer.email,code:loginCode})).status,400);
  const snapshot=JSON.parse(await readFile(join(dir,'data','store.json'),'utf8'));assert.equal(snapshot.customers[0].status,'Active');assert.equal(snapshot.customers[0].emailVerification,null);assert.equal(snapshot.customers[1].passwordless,true);assert.equal(snapshot.customers[1].passwordHash,undefined);
 }finally{if(child&&child.exitCode===null){child.kill();await new Promise(resolve=>child.once('exit',resolve))}await rm(dir,{recursive:true,force:true})}
});
