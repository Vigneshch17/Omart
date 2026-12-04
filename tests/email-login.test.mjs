import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {customerRegistration,customerPublic} from '../customer-contract.mjs';
import {initializeDatabase,registerCustomer,findCustomerByEmail,requestCustomerLoginCode,verifyCustomerLoginCode,registerPartner,customerPartners} from '../database.mjs';
import {verificationChallenge} from '../email-verification.mjs';

test('passwordless registration validates identity and ignores supplied privileges',()=>{
 assert.deepEqual(customerRegistration({name:'Code Buyer',email:'CODE@EXAMPLE.COM',phone:'9876543210',role:'admin',status:'Active'}),{name:'Code Buyer',email:'code@example.com',phone:'9876543210'});
});
test('email login codes survive restart, enforce purpose and attempt limits, and are consumed once',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'omart-email-login-')),secret='test-secret';
 try{
  await initializeDatabase(null,[],{dataDir:dir});
  const account={id:'C1',name:'Buyer',email:'buyer@example.com',phone:'9876543210',passwordless:true,status:'Active'};
  await registerCustomer(account);
  assert.equal(await requestCustomerLoginCode('missing@example.com',secret),null);
  const challenge=await requestCustomerLoginCode(account.email,secret);
  assert.match(challenge.code,/^\d{6}$/);
  await assert.rejects(()=>requestCustomerLoginCode(account.email,secret),e=>e.status===429);
  assert.equal(customerPublic(await findCustomerByEmail(account.email)).emailLoginVerification,undefined);
  await initializeDatabase(null,[],{dataDir:dir});
  const results=await Promise.all([verifyCustomerLoginCode(account.email,challenge.code,secret),verifyCustomerLoginCode(account.email,challenge.code,secret)]);
  assert.equal(results.filter(Boolean).length,1);
  await assert.rejects(()=>requestCustomerLoginCode(account.email,secret),e=>e.status===429);
  const expired=verificationChallenge('C2',secret+':email-login',null,Date.now()-700000);
  await registerCustomer({...account,id:'C2',email:'expired@example.com',emailLoginVerification:expired.record});
  assert.equal(await verifyCustomerLoginCode('expired@example.com',expired.code,secret),null);
  const locked=verificationChallenge('C3',secret+':email-login');
  await registerCustomer({...account,id:'C3',email:'locked@example.com',emailLoginVerification:locked.record});
  for(let i=0;i<5;i++)assert.equal(await verifyCustomerLoginCode('locked@example.com','bad',secret),null);
  assert.equal(await verifyCustomerLoginCode('locked@example.com',locked.code,secret),null);
  const signup=verificationChallenge('C4',secret);
  await registerCustomer({...account,id:'C4',email:'purpose@example.com',emailLoginVerification:signup.record});
  assert.equal(await verifyCustomerLoginCode('purpose@example.com',signup.code,secret),null);
  await registerCustomer({...account,id:'C5',email:'pending@example.com',status:'PendingVerification'});
  assert.equal(await requestCustomerLoginCode('pending@example.com',secret),null);
 }finally{await rm(dir,{recursive:true,force:true})}
});
test('existing wholesale and vendor accounts can use email codes without changing assigned roles',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'omart-partner-code-'));
 try{
  await initializeDatabase(null,[],{dataDir:dir});
  for(const [index,role] of ['wholesaler','supplier'].entries()){
   const id='BUS-'+index,email=role+'@example.com';
   await registerCustomer({id,name:'Business Buyer',email,phone:'987654321'+index,status:'Active',passwordHash:'legacy-hash-unused'});
   await registerPartner({id:'PARTNER-'+index,customerId:id,role,status:'Approved',createdAt:new Date().toISOString(),requestKey:'business-request-'+index});
   const challenge=await requestCustomerLoginCode(email,'test-secret');
   assert.equal(await verifyCustomerLoginCode(email,'invalid','test-secret'),null);
   const signed=await verifyCustomerLoginCode(email,challenge.code,'test-secret');
   assert.equal(signed.id,id);assert.deepEqual(await customerPartners(signed.id),[{id:'PARTNER-'+index,role,status:'Approved'}]);
   assert.equal(await verifyCustomerLoginCode(email,challenge.code,'test-secret'),null);
  }
 }finally{await rm(dir,{recursive:true,force:true})}
});
