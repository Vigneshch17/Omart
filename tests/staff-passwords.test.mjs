import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createStaffHandler} from '../staff-api.mjs';
import {initializeDatabase,getStaffCredentials,saveStaffCredential} from '../database.mjs';
import {checkPassword} from '../customer-contract.mjs';

function fixture(records=new Map(),save=async(role,passwordHash)=>records.set(role,{role,passwordHash})){
 const handler=createStaffHandler({env:{OMART_ADMIN_PASSWORD:'master-secret-123',OMART_DELIVERY_PASSWORD:'delivery-secret-123',OMART_MEDIA_PASSWORD:'media-secret-456'},config:{production:false},json:(res,status,data,headers)=>Object.assign(res,{status,data,headers}),readBody:async req=>req.body,clientIp:()=> 'test',getStaffCredentials:async()=>[...records.values()],saveStaffCredential:save,requireAdmin:(req,res)=>{if(req.headers.cookie==='master-session')return true;Object.assign(res,{status:401,data:{error:'Admin sign-in required.'}});return false}});
 async function request(path,{method='GET',body,cookie}={}){const res={};await handler({method,body,headers:{cookie}},res,new URL('http://localhost/api/'+path));return res}
 async function login(role,password){return request('staff/login',{method:'POST',body:{role,password}})}
 const change=(role,password,extra={})=>request('admin/staff/'+role+'/password',{method:'PUT',cookie:'master-session',body:{password,confirmPassword:password},...extra});
 return {request,login,change,records};
}
test('only master admin can change either role password; saved hashes survive handler restart',async()=>{
 const f=fixture(),delivery=await f.login('delivery','delivery-secret-123'),media=await f.login('media','media-secret-456');
 const deliveryCookie=delivery.headers['Set-Cookie'].split(';')[0],mediaCookie=media.headers['Set-Cookie'].split(';')[0];
 for(const cookie of [undefined,deliveryCookie,mediaCookie,'customer-session'])for(const role of ['delivery','media'])assert.equal((await f.change(role,'new-password-123',{cookie})).status,401);
 assert.equal(f.records.size,0);
 const result=await f.change('delivery','new-delivery-789');assert.deepEqual(result.data,{saved:true});
 assert.match(f.records.get('delivery').passwordHash,/^scrypt\$/);assert.ok(!JSON.stringify([...f.records.values()]).includes('new-delivery-789'));
 assert.equal((await f.login('delivery','delivery-secret-123')).status,401);
 assert.equal((await f.login('delivery','new-delivery-789')).status,200);
 assert.equal((await f.request('staff/session',{cookie:deliveryCookie})).data.authenticated,false);
 assert.equal((await f.request('staff/session',{cookie:mediaCookie})).data.authenticated,true);
 const restarted=fixture(f.records);assert.equal((await restarted.login('delivery','new-delivery-789')).status,200);
 assert.equal((await f.change('media','new-media-789')).status,200);
 assert.equal((await f.request('staff/session',{cookie:mediaCookie})).data.authenticated,false);
 assert.equal((await restarted.login('media','new-media-789')).status,200);
});
test('password validation and failed persistence preserve current credentials and sessions',async()=>{
 const f=fixture();
 for(const password of ['short','x'.repeat(129),'master-secret-123','media-secret-456'])assert.equal((await f.change('delivery',password)).status,400);
 assert.equal((await f.change('delivery','valid-password-123',{body:{password:'valid-password-123',confirmPassword:'different'}})).status,400);
 assert.equal((await f.change('owner','valid-password-123')).status,404);
 assert.equal((await f.change('delivery','valid-password-123',{method:'GET'})).status,405);
 assert.equal(f.records.size,0);
 await f.change('media','changed-media-123');assert.equal((await f.change('delivery','changed-media-123')).status,400);
 const broken=fixture(new Map(),async()=>{throw Object.assign(new Error('Storage failed'),{code:'EIO'})});
 const session=await broken.login('delivery','delivery-secret-123'),cookie=session.headers['Set-Cookie'].split(';')[0];
 assert.equal((await broken.change('delivery','new-delivery-123')).status,503);
 assert.equal((await broken.request('staff/session',{cookie})).data.authenticated,true);
 assert.equal((await broken.login('delivery','delivery-secret-123')).status,200);
});
test('local password hashes persist across database initialization',async()=>{
 const directory=await mkdtemp(join(tmpdir(),'omart-staff-passwords-'));
 try{
  await initializeDatabase(null,[],{dataDir:directory});
  const {passwordHash}=await import('../customer-contract.mjs');
  await saveStaffCredential('delivery',await passwordHash('persistent-password-123'));
  await saveStaffCredential('media',await passwordHash('persistent-media-123'));
  await initializeDatabase(null,[],{dataDir:directory});const rows=await getStaffCredentials();assert.equal(rows.length,2);
  assert.ok(await checkPassword('persistent-password-123',rows.find(row=>row.role==='delivery').passwordHash));
  assert.ok(!(await readFile(join(directory,'staff-credentials.json'),'utf8')).includes('persistent-password-123'));
 }finally{await rm(directory,{recursive:true,force:true})}
});
