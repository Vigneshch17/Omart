import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const env=Object.fromEntries((await readFile(new URL('../.env',import.meta.url),'utf8')).split(/\r?\n/).map(line=>/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/.exec(line)).filter(Boolean).map(m=>[m[1],m[2].replace(/^(['"])(.*)\1$/,'$2')]));
const base='http://localhost:3000';
for(const role of ['delivery','media']){
 const response=await fetch(base+'/api/v1/staff/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({role,password:env[role==='delivery'?'OMART_DELIVERY_PASSWORD':'OMART_MEDIA_PASSWORD']})});
 assert.equal(response.status,200,role+' login');const cookie=response.headers.get('set-cookie').split(';')[0];
 const own=await fetch(base+'/api/v1/staff/'+role+(role==='delivery'?'/orders':'/products'),{headers:{cookie}});assert.equal(own.status,200);assert.ok(Array.isArray(await own.json()));
 const other=await fetch(base+'/api/v1/staff/'+(role==='delivery'?'media/products':'delivery/orders'),{headers:{cookie}});assert.equal(other.status,403);
 for(const endpoint of ['overview','products','orders','partners'])assert.equal((await fetch(base+'/api/v1/admin/'+endpoint,{headers:{cookie}})).status,401,role+' denied master '+endpoint);
 assert.equal((await fetch(base+'/api/v1/staff/logout',{method:'POST',headers:{cookie}})).status,200);
 assert.equal((await fetch(base+'/api/v1/staff/'+role+(role==='delivery'?'/orders':'/products'),{headers:{cookie}})).status,401);
 console.log(role+': login, own dashboard, role isolation, master protection and logout passed');
}
const master=await fetch(base+'/api/v1/admin/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({password:env.OMART_ADMIN_PASSWORD})});assert.equal(master.status,200);const cookie=master.headers.get('set-cookie').split(';')[0];assert.equal((await fetch(base+'/api/v1/admin/overview',{headers:{cookie}})).status,200);await fetch(base+'/api/v1/admin/logout',{method:'POST',headers:{cookie}});console.log('Master admin login and overview remain available');
