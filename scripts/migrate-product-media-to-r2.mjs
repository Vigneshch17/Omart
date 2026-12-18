import {createReadStream} from 'node:fs';
import {readdir,readFile,stat} from 'node:fs/promises';
import {extname,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createR2Media} from '../r2-media.mjs';

const root=resolve(fileURLToPath(new URL('..',import.meta.url)));
const keyPattern=/^[a-f0-9]{32}\.(?:webp|jpg|mp4|webm)$/;
const contentTypes={'.webp':'image/webp','.jpg':'image/jpeg','.mp4':'video/mp4','.webm':'video/webm'};

try{
 const envFile=await readFile(resolve(root,'.env'),'utf8').catch(error=>error.code==='ENOENT'?'':Promise.reject(error));
 for(const line of envFile.split(/\r?\n/)){
  const match=/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/.exec(line);
  if(match&&process.env[match[1]]===undefined)process.env[match[1]]=match[2].replace(/^(['"])(.*)\1$/,'$2');
 }
 const apply=process.argv.includes('--apply');
 const files=new Map();
 for(const [directory,prefix] of [['media/products',''],['img/uploaded-products',''],['media/reviews','reviews/']]){
  const absolute=resolve(root,directory);
  const entries=await readdir(absolute,{withFileTypes:true}).catch(error=>error.code==='ENOENT'?[]:Promise.reject(error));
  for(const entry of entries){
   if(!entry.isFile()||!keyPattern.test(entry.name))continue;
   const key=prefix+entry.name;
   if(!files.has(key)||directory==='media/products')files.set(key,resolve(absolute,entry.name));
  }
 }
 if(!files.size)throw new Error('No hashed product or review media files were found in media/products, media/reviews or img/uploaded-products.');
 const storage=apply?createR2Media(process.env):null;
 if(apply&&!storage)throw new Error('R2 credentials are missing. Add the four OMART_R2_* values to your local .env file.');
 console.log(`${apply?'Uploading':'Dry run'} ${files.size} unique media files${apply?` to R2 bucket ${process.env.OMART_R2_BUCKET}`:''}.`);
 let totalBytes=0;
 for(const [key,path] of files){
  const {size}=await stat(path);
  totalBytes+=size;
  if(apply){
   await storage.put(key,createReadStream(path),contentTypes[extname(key).toLowerCase()]);
   console.log(`Uploaded ${key}`);
  }
 }
 console.log(`${apply?'Migration complete':'Dry run complete'}: ${files.size} files, ${(totalBytes/1024/1024).toFixed(1)} MiB${apply?'.':' — re-run with --apply to upload them.'}`);
}catch(error){console.error(error.message);process.exitCode=1}
