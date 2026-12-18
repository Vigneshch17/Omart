import {DeleteObjectCommand,GetObjectCommand,HeadObjectCommand,PutObjectCommand,S3Client} from '@aws-sdk/client-s3';

const keyPattern=/^(?:reviews\/)?[a-f0-9]{32}\.(?:webp|jpg|mp4|webm)$/;
const fail=(message,status)=>Object.assign(new Error(message),{status});

export function createR2Media(env){
 const names=['OMART_R2_ACCOUNT_ID','OMART_R2_BUCKET','OMART_R2_ACCESS_KEY_ID','OMART_R2_SECRET_ACCESS_KEY'];
 const configured=names.map(name=>Boolean(env[name]?.trim()));
 if(configured.some(Boolean)&&!configured.every(Boolean))throw new Error('Configure all OMART_R2_ACCOUNT_ID, OMART_R2_BUCKET, OMART_R2_ACCESS_KEY_ID and OMART_R2_SECRET_ACCESS_KEY values together.');
 if(!configured.every(Boolean))return null;
 const account=env.OMART_R2_ACCOUNT_ID.trim(),bucket=env.OMART_R2_BUCKET.trim();
 if(!/^[a-f0-9]{32}$/i.test(account))throw new Error('OMART_R2_ACCOUNT_ID must be the 32-character Cloudflare Account ID, not an endpoint URL.');
 if(!/^[a-z0-9-]{3,63}$/.test(bucket))throw new Error('OMART_R2_BUCKET must be a valid bucket name.');
 const client=new S3Client({region:'auto',endpoint:`https://${account}.r2.cloudflarestorage.com`,forcePathStyle:true,credentials:{accessKeyId:env.OMART_R2_ACCESS_KEY_ID,secretAccessKey:env.OMART_R2_SECRET_ACCESS_KEY}});
 return{
  async put(key,body,contentType){if(!keyPattern.test(key))throw fail('Invalid media object key.',400);await client.send(new PutObjectCommand({Bucket:bucket,Key:key,Body:body,ContentType:contentType,CacheControl:'public, max-age=86400'}));},
  async delete(key){if(!keyPattern.test(key))return;await client.send(new DeleteObjectCommand({Bucket:bucket,Key:key}));},
  async stream(req,res,key){
   if(!keyPattern.test(key))throw fail('Media not found.',404);
   const common={Bucket:bucket,Key:key};
   let meta;
   try{meta=await client.send(new HeadObjectCommand(common))}catch(error){if(['NotFound','NoSuchKey','NoSuchObject','404'].includes(error.name)||error.$metadata?.httpStatusCode===404)throw fail('Media not found.',404);throw error}
   const type=meta.ContentType||({'webp':'image/webp','jpg':'image/jpeg','mp4':'video/mp4','webm':'video/webm'}[key.split('.').at(-1)]);
   const headers={'Content-Type':type,'Accept-Ranges':'bytes','Cache-Control':'public, max-age=86400','X-Content-Type-Options':'nosniff'};
   const size=meta.ContentLength||0;let range;
   if(req.headers.range){const match=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range);if(!match||!match[1]&&!match[2]){res.writeHead(416,{'Content-Range':`bytes */${size}`});return res.end()}
    let start=match[1]?Number(match[1]):Math.max(0,size-Number(match[2])),end=match[2]&&match[1]?Math.min(size-1,Number(match[2])):size-1;
    if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start>end||start>=size){res.writeHead(416,{'Content-Range':`bytes */${size}`});return res.end()}
    range=`bytes=${start}-${end}`;headers['Content-Range']=`bytes ${start}-${end}/${size}`;headers['Content-Length']=end-start+1;
   }else headers['Content-Length']=size;
   res.writeHead(range?206:200,headers);if(req.method==='HEAD')return res.end();
   const object=await client.send(new GetObjectCommand({...common,...(range?{Range:range}:{})}));
   object.Body.on('error',()=>res.destroy());res.on('close',()=>object.Body.destroy());object.Body.pipe(res);
  }
 };
}
