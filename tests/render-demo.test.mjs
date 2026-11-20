import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,readFile,writeFile,copyFile,readdir,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createServer as createTcpServer} from 'node:net';
import {spawn} from 'node:child_process';
import {createRequire} from 'node:module';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {renderDemoEnvironment} from '../scripts/start-render-demo.mjs';

const settings={RENDER:'true',RENDER_EXTERNAL_URL:'https://demo.example.test',OMART_ADMIN_PASSWORD:'demo-admin-secret-123',OMART_DEMO_PASSWORD:'demo-customer-secret-123'};
test('Render demo uses isolated temporary data and never inherits the live MongoDB connection',()=>{
 const env=renderDemoEnvironment({...settings,MONGODB_URI:'mongodb://live.invalid',OMART_DATA_DIR:'live-data'},'/project');
 assert.equal(env.OMART_STORAGE_MODE,'local');assert.equal(env.MONGODB_URI,'');assert.equal(env.NODE_ENV,'production');assert.equal(env.OMART_SEED_DEMO,'1');assert.ok(env.OMART_DATA_DIR.endsWith(join('.render-demo','data')));assert.ok(env.OMART_ACCESS_DIR.endsWith(join('.render-demo','access')));
 for(const change of [{RENDER:'false'},{OMART_ADMIN_PASSWORD:''},{OMART_DEMO_PASSWORD:'short'},{RENDER_EXTERNAL_URL:'http://insecure.test'},{RENDER_EXTERNAL_URL:'https://example.test/path'}])assert.throws(()=>renderDemoEnvironment({...settings,...change},'/project'));
});

test('Render demo startup provisions working role accounts without printing their passwords',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'omart-render-demo-'));let child;
 try{
  const root=new URL('../',import.meta.url);for(const file of await readdir(root))if(file.endsWith('.mjs')||file==='retail-pricing.js')await copyFile(new URL(file,root),join(dir,file));
  await mkdir(join(dir,'scripts'));for(const file of ['start-render-demo.mjs','provision-stakeholders.mjs'])await copyFile(new URL('scripts/'+file,root),join(dir,'scripts',file));
  await mkdir(join(dir,'frontend/dist'),{recursive:true});await writeFile(join(dir,'frontend/dist/index.html'),'<html>Demo</html>');
  const require=createRequire(import.meta.url);for(const [file,dependency]of [['welcome-email.mjs','nodemailer'],['server.mjs','mongodb'],['staff-api.mjs','sharp'],['review-photos.mjs','sharp'],['vendor-assets.mjs','sharp']]){const target=join(dir,file);await writeFile(target,(await readFile(target,'utf8')).replace("from '"+dependency+"'","from '"+pathToFileURL(require.resolve(dependency)).href+"'"));}
  const reservation=createTcpServer();await new Promise(resolve=>reservation.listen(0,'127.0.0.1',resolve));const port=reservation.address().port;await new Promise(resolve=>reservation.close(resolve));
  child=spawn(process.execPath,[join(dir,'scripts/start-render-demo.mjs')],{env:{...process.env,...settings,PORT:String(port)},stdio:['ignore','pipe','pipe']});let output='';
  await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('Demo startup timed out')),15000);child.stdout.on('data',chunk=>{output+=chunk;if(output.includes('Client demo ready:')){clearTimeout(timer);resolve()}});child.stderr.on('data',chunk=>{output+=chunk});child.once('exit',code=>{clearTimeout(timer);reject(Error('Demo exited: '+code+' '+output))})});
  const base='http://127.0.0.1:'+port;
  for(const alias of ['customer','wholesale','vendor']){const response=await fetch(base+'/api/v1/customers/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:alias+'.demo@omart.test',password:settings.OMART_DEMO_PASSWORD})});assert.equal(response.status,200,alias);const account=(await response.json()).customer;if(alias!=='customer')assert.ok(account.partnerAccess.some(row=>row.role===(alias==='wholesale'?'wholesaler':'supplier')&&row.status==='Approved'));}
  assert.ok(!output.includes(settings.OMART_ADMIN_PASSWORD));assert.ok(!output.includes(settings.OMART_DEMO_PASSWORD));assert.equal((await(await fetch(base+'/api/v1/products')).json()).length,8);
 }finally{if(child&&child.exitCode===null){child.kill();await new Promise(resolve=>child.once('exit',resolve))}await rm(dir,{recursive:true,force:true});}
});

test('client demo builds display no actionable payment QR or payment deep link',async()=>{
 const {createServer}=await import('vite'),{renderToStaticMarkup}=await import('react-dom/server'),React=await import('react');
 const vite=await createServer({configFile:fileURLToPath(new URL('../vite.config.mjs',import.meta.url)),define:{'import.meta.env.VITE_DEMO_MODE':'"true"'},server:{middlewareMode:true},optimizeDeps:{noDiscovery:true,entries:[]},appType:'custom'});
 try{const {default:Payment}=await vite.ssrLoadModule('/src/components/UpiPayment.jsx');const html=renderToStaticMarkup(React.createElement(Payment,{total:100,cartKey:'test'}));assert.ok(html.includes('Live payments are disabled'));assert.ok(!html.includes('upi://'));assert.ok(!html.includes('<img'));}finally{await vite.close()}
});
