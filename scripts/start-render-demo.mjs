import {resolve,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawn} from 'node:child_process';

export function renderDemoEnvironment(env,root){
 if(env.RENDER!=='true')throw new Error('This demo launcher is for Render. Use npm start for your local store.');
 for(const key of ['OMART_ADMIN_PASSWORD','OMART_DEMO_PASSWORD'])if(typeof env[key]!=='string'||env[key].length<12||env[key].length>128)throw new Error(key+' must contain 12–128 characters. Set it privately in Render.');
 const value=env.OMART_PUBLIC_ORIGIN||env.RENDER_EXTERNAL_URL;
 let origin;try{const url=new URL(value);if(url.protocol!=='https:'||url.username||url.password||url.search||url.hash||url.pathname!=='/')throw new Error();origin=url.origin}catch{throw new Error('Render must provide RENDER_EXTERNAL_URL, or set OMART_PUBLIC_ORIGIN to the HTTPS site origin.');}
 return {...env,NODE_ENV:'production',OMART_STORAGE_MODE:'local',MONGODB_URI:'',OMART_SEED_DEMO:'1',OMART_PUBLIC_ORIGIN:origin,OMART_DATA_DIR:join(root,'.render-demo','data'),OMART_ACCESS_DIR:join(root,'.render-demo','access')};
}

async function start(){
 const root=resolve(import.meta.dirname,'..');Object.assign(process.env,renderDemoEnvironment(process.env,root));
 console.log('Starting temporary client demo. Accounts, orders and uploads may reset on Render.');
 await import('../server.mjs');
 // Seed only the launcher's known .test demo identities; public signup still requires email verification.
 const {findCustomerByEmail,registerCustomer}=await import('../database.mjs');
 const {passwordHash}=await import('../customer-contract.mjs');
 const {randomBytes}=await import('node:crypto');
 for(const [alias,label,phone] of [['customer','Customer','9000000101'],['wholesale','Wholesale / Dealer','9000000102'],['vendor','Vendor / Labs','9000000104']]){
  const email=alias+'.demo@omart.test';
  if(!await findCustomerByEmail(email))await registerCustomer({id:'OM-CUS-'+randomBytes(6).toString('hex').toUpperCase(),name:'OMart Demo '+label,email,phone,passwordHash:await passwordHash(process.env.OMART_DEMO_PASSWORD),status:'Active',createdAt:new Date().toISOString(),demoAccount:true});
 }
 const base='http://127.0.0.1:'+(process.env.PORT||3000);let ready=false;
 for(let attempt=0;attempt<20;attempt++){try{const response=await fetch(base+'/api/v1/health/ready',{signal:AbortSignal.timeout(1000)});if(response.ok){ready=true;break}}catch{}await new Promise(resolve=>setTimeout(resolve,250));}
 if(!ready)throw new Error('Demo server did not become ready.');
 await new Promise((resolve,reject)=>{const child=spawn(process.execPath,[join(root,'scripts','provision-stakeholders.mjs')],{cwd:root,env:process.env,stdio:'inherit',windowsHide:true});child.once('error',reject);child.once('exit',code=>code===0?resolve():reject(new Error('Demo account setup failed. Check the preceding deployment logs.')));});
 console.log('Client demo ready: customer, wholesale and vendor accounts verified. Admin uses its separate configured password.');
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))start().catch(error=>{console.error(error.message);process.exit(1)});
