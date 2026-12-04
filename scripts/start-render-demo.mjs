import {resolve,join} from 'node:path';
import {fileURLToPath} from 'node:url';

export function renderDemoEnvironment(env,root){
 if(env.RENDER!=='true')throw new Error('This demo launcher is for Render. Use npm start for your local store.');
 if(typeof env.OMART_ADMIN_PASSWORD!=='string'||env.OMART_ADMIN_PASSWORD.length<12||env.OMART_ADMIN_PASSWORD.length>128)throw new Error('OMART_ADMIN_PASSWORD must contain 12–128 characters. Set it privately in Render.');
 const value=env.OMART_PUBLIC_ORIGIN||env.RENDER_EXTERNAL_URL;
 let origin;try{const url=new URL(value);if(url.protocol!=='https:'||url.username||url.password||url.search||url.hash||url.pathname!=='/')throw new Error();origin=url.origin}catch{throw new Error('Render must provide RENDER_EXTERNAL_URL, or set OMART_PUBLIC_ORIGIN to the HTTPS site origin.');}
 return {...env,NODE_ENV:'production',OMART_STORAGE_MODE:'local',MONGODB_URI:'',OMART_SEED_DEMO:'1',OMART_PUBLIC_ORIGIN:origin,OMART_DATA_DIR:join(root,'.render-demo','data'),OMART_ACCESS_DIR:join(root,'.render-demo','access')};
}

async function start(){
 const root=resolve(import.meta.dirname,'..');Object.assign(process.env,renderDemoEnvironment(process.env,root));
 console.log('Starting temporary client demo. Accounts, orders and uploads may reset on Render.');
 await import('../server.mjs');
 const base='http://127.0.0.1:'+(process.env.PORT||3000);let ready=false;
 for(let attempt=0;attempt<20;attempt++){try{const response=await fetch(base+'/api/v1/health/ready',{signal:AbortSignal.timeout(1000)});if(response.ok){ready=true;break}}catch{}await new Promise(resolve=>setTimeout(resolve,250));}
 if(!ready)throw new Error('Demo server did not become ready.');
 console.log('Client demo ready: sample catalog only. No customer or partner accounts are provisioned.');
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))start().catch(error=>{console.error(error.message);process.exit(1)});
