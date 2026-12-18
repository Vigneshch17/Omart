import {mkdir,open,rename,unlink,stat} from 'node:fs/promises';
import {createReadStream} from 'node:fs';
import {join} from 'node:path';
import {randomBytes} from 'node:crypto';

export const MAX_VIDEO_BYTES=50*1024*1024;
const fail=(message,status)=>Object.assign(new Error(message),{status});
export async function uploadProductVideo(req,root,mediaStorage=null){
 const type=String(req.headers['content-type']||'').split(';')[0].trim().toLowerCase();
 const extension={'video/mp4':'mp4','video/webm':'webm'}[type];
 if(!extension){req.resume();throw fail('Upload an MP4 or WebM video.',415)}
 if(Number(req.headers['content-length'])>MAX_VIDEO_BYTES){req.resume();throw fail('Videos must be 50 MB or smaller.',413)}
 const name=randomBytes(16).toString('hex')+'.'+extension;
 if(mediaStorage){const chunks=[];let bytes=0,prefix=Buffer.alloc(0);for await(const chunk of req.iterator({destroyOnReturn:false})){bytes+=chunk.length;if(bytes>MAX_VIDEO_BYTES){req.resume();throw fail('Videos must be 50 MB or smaller.',413)}if(prefix.length<16)prefix=Buffer.concat([prefix,chunk.subarray(0,16-prefix.length)]);chunks.push(chunk)}const valid=extension==='mp4'?prefix.length>=12&&prefix.toString('ascii',4,8)==='ftyp':prefix.length>=4&&prefix.subarray(0,4).equals(Buffer.from([0x1a,0x45,0xdf,0xa3]));if(!bytes||!valid)throw fail('This file is not a supported MP4 or WebM video.',400);await mediaStorage.put(name,Buffer.concat(chunks,bytes),type);return {url:'/media/products/'+name,bytes}}
 const directory=join(root,'media','products');
 await mkdir(directory,{recursive:true});
 const temporary=join(directory,name+'.upload'),target=join(directory,name);
 let handle,bytes=0,prefix=Buffer.alloc(0);
 try{
  handle=await open(temporary,'wx',0o600);
  for await(const chunk of req.iterator({destroyOnReturn:false})){
   bytes+=chunk.length;if(bytes>MAX_VIDEO_BYTES)throw fail('Videos must be 50 MB or smaller.',413);
   if(prefix.length<16)prefix=Buffer.concat([prefix,chunk.subarray(0,16-prefix.length)]);
   await handle.writeFile(chunk);
  }
  const valid=extension==='mp4'?prefix.length>=12&&prefix.toString('ascii',4,8)==='ftyp':prefix.length>=4&&prefix.subarray(0,4).equals(Buffer.from([0x1a,0x45,0xdf,0xa3]));
  if(!bytes||!valid)throw fail('This file is not a supported MP4 or WebM video.',400);
  await handle.sync();await handle.close();handle=null;await rename(temporary,target);
  return {url:'/media/products/'+name,bytes};
 }catch(error){await handle?.close().catch(()=>{});await unlink(temporary).catch(()=>{});req.resume();throw error}
}

export async function serveProductVideo(req,res,file,{privateAsset=false}={}){
 const {size}=await stat(file),type=file.endsWith('.webm')?'video/webm':'video/mp4';
 const headers={'Content-Type':type,'Accept-Ranges':'bytes','Cache-Control':privateAsset?'private, no-store':'public, max-age=86400'};
 let start=0,end=size-1,status=200;
 if(req.headers.range){
  const match=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range);
  if(!match||!match[1]&&!match[2]){res.writeHead(416,{'Content-Range':`bytes */${size}`});return res.end()}
  if(!match[1])start=Math.max(0,size-Number(match[2]));
  else{start=Number(match[1]);if(match[2])end=Math.min(end,Number(match[2]))}
  if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start>end||start>=size){res.writeHead(416,{'Content-Range':`bytes */${size}`});return res.end()}
  status=206;headers['Content-Range']=`bytes ${start}-${end}/${size}`;
 }
 headers['Content-Length']=end-start+1;res.writeHead(status,headers);
 if(req.method==='HEAD')return res.end();
 const stream=createReadStream(file,{start,end});stream.on('error',()=>res.destroy());res.on('close',()=>stream.destroy());stream.pipe(res);
}
