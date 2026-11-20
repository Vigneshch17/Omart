import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {randomBytes} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
const root=fileURLToPath(new URL('../',import.meta.url));
const path=resolve(root,'.env');let source='';try{source=await readFile(path,'utf8')}catch(error){if(error.code!=='ENOENT')throw error}
const credentials=[];
for(const [role,key] of [['Delivery Manager','OMART_DELIVERY_PASSWORD'],['Media manager','OMART_MEDIA_PASSWORD']]){
 const match=source.split(/\r?\n/).map(line=>/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/.exec(line)).find(entry=>entry?.[1]===key);
 const existing=match?.[2].replace(/^(['"])(.*)\1$/,'$2');
 const password=existing||randomBytes(24).toString('base64url');
 if(!existing){source=source.replace(new RegExp('^\\s*'+key+'\\s*=.*$','m'),'');source+='\n'+key+'='+password+'\n'}
 credentials.push(`${role}\nLogin: http://localhost:3000/store/?staff=${role.startsWith('Delivery')?'delivery':'media'}\nPassword: ${password}\n`);
}
await writeFile(path,source,{mode:0o600});await mkdir(resolve(root,'.local'),{recursive:true});await writeFile(resolve(root,'.local/staff-logins.txt'),credentials.join('\n'),{mode:0o600});
console.log('Staff credentials configured. Private login details: .local/staff-logins.txt');
