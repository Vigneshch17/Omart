import sharp from 'sharp';
import {mkdir,writeFile,unlink} from 'node:fs/promises';
import {join,basename} from 'node:path';
import {randomBytes} from 'node:crypto';
export const MAX_PHOTO_BYTES=5*1024*1024;
const fail=message=>Object.assign(new Error(message),{status:400});
export async function removeReviewPhotos(root,urls,mediaStorage=null){
 await Promise.all(urls.filter(url=>/^\/media\/reviews\/[a-f0-9]{32}\.jpg$/.test(url)).map(url=>mediaStorage?mediaStorage.delete('reviews/'+basename(url)):unlink(join(root,'media','reviews',basename(url))).catch(()=>{})));
}
export async function storeReviewPhotos(root,images,mediaStorage=null){
 if(!Array.isArray(images)||images.length>3)throw fail('Attach up to 3 review photos.');
 const urls=[];
 try{
  for(const image of images){
   if(typeof image!=='string'||image.length>Math.ceil(MAX_PHOTO_BYTES/3)*4+100)throw fail('Each review photo must be 5 MB or smaller.');
   const match=/^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(image);
   if(!match)throw fail('Upload JPEG, PNG or WebP review photos.');
   const bytes=Buffer.from(match[2],'base64');if(!bytes.length||bytes.length>MAX_PHOTO_BYTES)throw fail('Each review photo must be 5 MB or smaller.');
   let output;
   try{
    const input=sharp(bytes,{limitInputPixels:40000000,failOn:'warning'}),metadata=await input.metadata();
    if(!['jpeg','png','webp'].includes(metadata.format)||(metadata.pages||1)>1)throw new Error('Unsupported image');
    output=await input.rotate().resize({width:1600,height:1600,fit:'inside',withoutEnlargement:true}).flatten({background:'#ffffff'}).jpeg({quality:82}).toBuffer();
   }catch{throw fail('This photo could not be read. Choose a valid JPEG, PNG or WebP image.')}
   const name=randomBytes(16).toString('hex')+'.jpg';
   if(mediaStorage)await mediaStorage.put('reviews/'+name,output,'image/jpeg');
   else{await mkdir(join(root,'media','reviews'),{recursive:true});await writeFile(join(root,'media','reviews',name),output,{flag:'wx',mode:0o600})}
   urls.push('/media/reviews/'+name);
  }
  return urls;
 }catch(error){await removeReviewPhotos(root,urls,mediaStorage);throw error}
}
