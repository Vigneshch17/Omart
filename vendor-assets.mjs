import sharp from 'sharp';
import {mkdir,open,rename,unlink,readFile,writeFile,stat} from 'node:fs/promises';
import {createReadStream} from 'node:fs';
import {resolve,join,dirname,extname} from 'node:path';
import {randomBytes} from 'node:crypto';
import {serveProductVideo} from './product-video.mjs';
const fail=(message,status=400)=>Object.assign(new Error(message),{status});
export function vendorAssetPath(root,filename){if(!/^[a-f0-9]{32}\.(jpg|mp4|webm|pdf)$/.test(filename))throw fail('File not found.',404);return join(resolve(root,process.env.OMART_DATA_DIR||'data'),'vendor-assets',filename)}
export async function deleteVendorFile(root,filename){await unlink(vendorAssetPath(root,filename)).catch(()=>{})}
export async function uploadVendorAsset(req,root,partnerId,kind){
 const type=String(req.headers['content-type']||'').split(';')[0].trim().toLowerCase(),image=['image/jpeg','image/png','image/webp'].includes(type),video=['video/mp4','video/webm'].includes(type),pdf=type==='application/pdf';
 if(!['photo','video','document'].includes(kind)||kind==='photo'&&!image||kind==='video'&&!video||kind==='document'&&!image&&!pdf){req.resume();throw fail('Use JPEG, PNG or WebP photos, MP4/WebM videos, or PDF/image documents.',415)}
 const max=kind==='video'?50*1024*1024:kind==='document'?10*1024*1024:5*1024*1024;
 if(Number(req.headers['content-length'])>max){req.resume();throw fail(`This upload must be ${max/1024/1024} MB or smaller.`,413)}
 const id=randomBytes(16).toString('hex'),extension=image?'jpg':pdf?'pdf':type==='video/mp4'?'mp4':'webm',filename=id+'.'+extension,target=vendorAssetPath(root,filename),temporary=target+'.upload';
 await mkdir(dirname(target),{recursive:true});let handle,size=0,prefix=Buffer.alloc(0);
 try{
  handle=await open(temporary,'wx',0o600);
  for await(const chunk of req.iterator({destroyOnReturn:false})){size+=chunk.length;if(size>max)throw fail(`This upload must be ${max/1024/1024} MB or smaller.`,413);if(prefix.length<16)prefix=Buffer.concat([prefix,chunk.subarray(0,16-prefix.length)]);await handle.writeFile(chunk)}
  await handle.sync();await handle.close();handle=null;if(!size)throw fail('Choose a non-empty file.');
  if(image){let output;try{const input=sharp(await readFile(temporary),{limitInputPixels:40000000,failOn:'warning'}),metadata=await input.metadata();if(!['jpeg','png','webp'].includes(metadata.format)||(metadata.pages||1)>1)throw Error('Invalid image');output=await input.rotate().resize({width:1800,height:1800,fit:'inside',withoutEnlargement:true}).flatten({background:'#ffffff'}).jpeg({quality:85}).toBuffer()}catch{throw fail('The selected image could not be read. Choose a valid JPEG, PNG or WebP file.')}await writeFile(temporary,output,{mode:0o600});size=output.length}
  else if(pdf){if(prefix.toString('ascii',0,5)!=='%PDF-')throw fail('Choose a valid PDF document.')}
  else if(extension==='mp4'?prefix.length<12||prefix.toString('ascii',4,8)!=='ftyp':!prefix.subarray(0,4).equals(Buffer.from([0x1a,0x45,0xdf,0xa3])))throw fail('Choose a valid MP4 or WebM video.');
  await rename(temporary,target);
  let name;try{name=decodeURIComponent(String(req.headers['x-file-name']||'Uploaded file'))}catch{name='Uploaded file'}
  name=name.split(/[\\/]/).pop().replace(/[\x00-\x1f\x7f]/g,'').slice(0,150)||'Uploaded file';
  return {id,partnerId,kind,name,filename,contentType:image?'image/jpeg':type,bytes:size,createdAt:new Date().toISOString()};
 }catch(error){await handle?.close().catch(()=>{});await unlink(temporary).catch(()=>{});req.resume();throw error}
}
export async function serveVendorAsset(req,res,root,asset){
 const path=vendorAssetPath(root,asset.filename);res.setHeader('Cache-Control','private, no-store');res.setHeader('Content-Security-Policy',"default-src 'none'; sandbox");
 if(asset.kind==='video')return serveProductVideo(req,res,path,{privateAsset:true});
 const downloadName=asset.name.replace(/\.[^.]*$/,'')+extname(asset.filename);
 const {size}=await stat(path);res.writeHead(200,{'Content-Type':asset.contentType,'Content-Length':size,'Content-Disposition':(asset.kind==='document'?'attachment':'inline')+"; filename*=UTF-8''"+encodeURIComponent(downloadName)});
 if(req.method==='HEAD')return res.end();const stream=createReadStream(path);stream.on('error',()=>res.destroy());res.on('close',()=>stream.destroy());stream.pipe(res);
}
