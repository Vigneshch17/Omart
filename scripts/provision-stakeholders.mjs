import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {randomBytes} from 'node:crypto';
import {resolve} from 'node:path';
const root=resolve(import.meta.dirname,'..'),env={...process.env};
try{for(const line of (await readFile(resolve(root,'.env'),'utf8')).split(/\r?\n/)){const m=/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/.exec(line);if(m&&env[m[1]]===undefined)env[m[1]]=m[2].replace(/^['"]|['"]$/g,'')}}catch(error){if(error.code!=='ENOENT')throw error}
const base='http://localhost:'+(env.PORT||3000),folder=resolve(root,env.OMART_ACCESS_DIR||'.local'),file=resolve(folder,'stakeholder-access.json');
const roleIndex=process.argv.indexOf('--role'),selectedRole=roleIndex>=0?process.argv[roleIndex+1]:null;
if(roleIndex>=0&&!['customer','wholesaler','supplier'].includes(selectedRole))throw Error('Use --role customer, wholesaler or supplier.');
let saved;try{saved=JSON.parse(await readFile(file,'utf8'))}catch(error){if(error.code!=='ENOENT')throw error;saved={createdAt:new Date().toISOString(),base,accounts:[]}}
await mkdir(folder,{recursive:true,mode:0o700});
const persist=()=>writeFile(file,JSON.stringify(saved,null,2)+'\n',{mode:0o600});
async function request(path,body,cookie,method=body?'POST':'GET'){const response=await fetch(base+'/api/v1/'+path,{method,headers:{'Content-Type':'application/json',...(cookie?{cookie}:{})},...(body?{body:JSON.stringify(body)}:{})});let data;try{data=await response.json()}catch{throw Error('Account API unavailable; restart the current OMart server.')}if(!response.ok)throw Object.assign(Error(path+': '+(data.error||response.status)),{status:response.status});return{data,cookie:response.headers.getSetCookie().find(value=>value.startsWith('omart_'))?.split(';')[0]}}
const storage=(await request('health/ready')).data.storage;
const admin=await request('admin/login',{password:env.OMART_ADMIN_PASSWORD});
saved.admin={login:base+'/store/?admin=1',username:'No username required',password:env.OMART_ADMIN_PASSWORD};await persist();
const entries=[['Customer','customer','9000000101',null],['Wholesale / Dealer','wholesale','9000000102','wholesaler'],['Vendor / Labs','vendor','9000000104','supplier']];
for(const [label,alias,phone,role] of entries){if(selectedRole&&(role||'customer')!==selectedRole)continue;const email=alias+'.demo@omart.test';let account=saved.accounts.find(row=>row.email===email);if(!account){account={stakeholder:label,email,password:env.OMART_DEMO_PASSWORD||'OM-'+randomBytes(15).toString('base64url'),phone,role:role||'customer',login:base+'/store/?account=login'};saved.accounts.push(account);await persist()}
account.stakeholder=label;await persist();
let signed;
try{signed=await request('customers/login',{email,password:account.password})}catch(error){
// Saved credentials may belong to MongoDB while development is using the local fallback store.
if(error.status!==401)throw error;
try{await request('customers/register',{name:'OMart Demo '+label,email,phone:account.phone||phone,password:account.password})}catch(registrationError){
if(registrationError.status===409)throw Error(label+': the account exists in the active store but its saved password is not accepted. No password or account status was changed.');
throw registrationError;
}
signed=await request('customers/login',{email,password:account.password});
}
if(account.customerId&&account.customerId!==signed.data.customer.id){account.identityHistory??=[];if(!account.identityHistory.some(row=>row.customerId===account.customerId))account.identityHistory.push({customerId:account.customerId,partnerId:account.partnerId,storage:account.storage||'previous store',archivedAt:new Date().toISOString()});delete account.partnerId}
account.customerId=signed.data.customer.id;account.storage=storage;await persist();
if(role){let partners=(await request('admin/partners',null,admin.cookie)).data;let partner=partners.find(record=>record.customerId===signed.data.customer.id&&record.role===role);if(!partner){account.application??={requestKey:randomBytes(20).toString('hex'),accessKey:randomBytes(32).toString('hex')};await persist();partner=(await request('partners/apply',{...account.application,role,company:'OMart Demo '+label,contactName:'Demo '+label,email,phone,city:'Chennai',address:'Demo address, Chennai — not a real business location',...(role==='wholesaler'?{gstReference:'33AAAAA0000A1Z5'}:{}),about:'Local stakeholder access test account; placeholder GSTIN and address, no verified business claims.'},signed.cookie)).data.partner}
if(partner.status==='Pending')await request('admin/partners/'+partner.id,{status:'Approved',expectedVersion:partner.version,reviewNote:'Owner-requested demo stakeholder access.'},admin.cookie,'PUT');else if(partner.status!=='Approved')throw Error(label+' application is '+partner.status+'; manual review required.');
const session=(await request('partners/session?role='+role,null,signed.cookie)).data;if(!session.authenticated||session.partner.status!=='Approved')throw Error(label+' role verification failed');account.partnerId=partner.id;account.access=base+'/store/?partners=1&role='+role;account.status='Approved';await persist()}
else{const orders=(await request('customers/orders',null,signed.cookie)).data;if(!Array.isArray(orders))throw Error('Customer access verification failed');account.status='Active';await persist()}
await request('customers/logout',{},signed.cookie);console.log(label+': verified')}
await request('admin/logout',{},admin.cookie);console.log('Credentials saved in '+file);
