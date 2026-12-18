import {randomBytes,createHash,timingSafeEqual} from 'node:crypto';
import {mkdir,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import sharp from 'sharp';
import {validateProducts} from './product-contract.mjs';
import {passwordHash,checkPassword} from './customer-contract.mjs';
import {canTransition} from './order-status.mjs';

const fail=(message,status=400)=>Object.assign(new Error(message),{status});
const equal=(a,b)=>timingSafeEqual(createHash('sha256').update(a).digest(),createHash('sha256').update(b).digest());
export async function uploadProductImage(req,root,mediaStorage=null){
    if(!['image/jpeg','image/png','image/webp'].includes(String(req.headers['content-type']).split(';')[0]))throw fail('Choose a JPEG, PNG or WebP image.',415);
    const chunks=[];let bytes=0;for await(const chunk of req.iterator({destroyOnReturn:false})){bytes+=chunk.length;if(bytes>10*1024*1024){req.resume();throw fail('Images must be 10 MB or smaller.',413)}chunks.push(chunk)}
    let image;try{image=await sharp(Buffer.concat(chunks),{limitInputPixels:40000000}).rotate().resize({width:1800,height:1800,fit:'inside',withoutEnlargement:true}).webp({quality:88}).toBuffer()}catch{throw fail('This image could not be read. Choose a valid JPEG, PNG or WebP.')}
    const name=randomBytes(16).toString('hex')+'.webp';if(mediaStorage)await mediaStorage.put(name,image,'image/webp');else{await mkdir(join(root,'media','products'),{recursive:true});await writeFile(join(root,'media','products',name),image,{flag:'wx'})}return {url:'/media/products/'+name};
}
export function mediaUpdate(products,id,body){
 if(!body||Object.keys(body).some(k=>!['imageUrl','imageUrls','videoUrl','revision'].includes(k)))throw fail('Only product image and video fields can be changed.');
 if(typeof body.revision!=='string'||!body.revision)throw fail('Refresh the catalog before saving.',409);
 if(!products.some(p=>String(p.id)===id))throw fail('Product not found.',404);
 const updated=products.map(p=>String(p.id)===id?{...p,...Object.fromEntries(['imageUrl','imageUrls','videoUrl'].filter(k=>Object.hasOwn(body,k)).map(k=>[k,body[k]]))}:p);
 const error=validateProducts(updated);if(error)throw fail(error);return updated;
}
export function deliveryUpdate(order,body){
 if(!body||Object.keys(body).some(k=>!['status','expectedVersion'].includes(k)))throw fail('Only delivery status can be changed.');
 if(!Number.isInteger(body.expectedVersion))throw fail('Refresh the order before saving.',409);
 if(!['Processing','Shipped','Delivered'].includes(body.status)||!canTransition(order.status,body.status))throw fail('Choose the next delivery stage.');
 return [order.id,body.status,order.paymentStatus||'Not collected online',body.expectedVersion];
}
export function createStaffHandler({env,config,root,json,readBody,clientIp,getProducts,catalogRevision,replaceProducts,getOrders,findOrder,updateOrder,uploadProductImage:storeProductImage=uploadProductImage,uploadProductVideo,handleAbandonedCarts,requireAdmin=()=>false,getStaffCredentials=async()=>[],saveStaffCredential=async()=>{throw new Error('Password storage unavailable.')}}){
 const sessions=new Map(),attempts=new Map(),uploads=new Map();
 let passwordChanges=Promise.resolve();
 const initial=role=>role==='delivery'?env.OMART_DELIVERY_PASSWORD:role==='media'?env.OMART_MEDIA_PASSWORD:null;
 const credential=(role,records)=>records.find(row=>row.role===role)?.passwordHash||initial(role);
 const matches=async(value,stored)=>stored?.startsWith('scrypt$')?checkPassword(value,stored):Boolean(stored)&&equal(value,stored);
 const cookie=(token,age=28800)=>`omart_staff=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${age}${config.production?'; Secure':''}`;
 return async function staff(req,res,url){
  const passwordMatch=/^\/api\/admin\/staff\/([^/]+)\/password$/.exec(url.pathname);
  if(!passwordMatch&&!url.pathname.startsWith('/api/staff/'))return false;
  try{
   if(passwordMatch){
    if(!requireAdmin(req,res))return true;
    if(req.method!=='PUT'){json(res,405,{error:'Method not allowed.'});return true}
    const role=passwordMatch[1],body=await readBody(req);
    if(!['delivery','media'].includes(role))throw fail('Unknown staff role.',404);
    if(!body||Object.keys(body).some(key=>!['password','confirmPassword'].includes(key)))throw fail('Only password fields are allowed.');
    if(typeof body.password!=='string'||body.password.length<12||body.password.length>128)throw fail('Use a password between 12 and 128 characters.');
    if(body.password!==body.confirmPassword)throw fail('Passwords do not match.');
    const change=async()=>{
     const records=await getStaffCredentials(),other=role==='delivery'?'media':'delivery';
     if(equal(body.password,env.OMART_ADMIN_PASSWORD||'')||await matches(body.password,credential(other,records)))throw fail('Choose a password different from the master admin and other staff role.');
     await saveStaffCredential(role,await passwordHash(body.password));
     for(const [token,session] of sessions)if(session.role===role){sessions.delete(token);uploads.delete(token)}
    };
    const pending=passwordChanges.then(change);passwordChanges=pending.catch(()=>{});await pending;
    json(res,200,{saved:true});return true;
   }
   const records=await getStaffCredentials();
   const token=/(?:^|;\s*)omart_staff=([^;]+)/.exec(req.headers.cookie||'')?.[1];
   let session=token&&sessions.get(token);if(session&&(session.expires<Date.now()||session.credential!==credential(session.role,records))){sessions.delete(token);session=null}
   const path=url.pathname.slice('/api/staff/'.length);
   if(path==='login'&&req.method==='POST'){
    const ip=clientIp(req,config),now=Date.now();let state=attempts.get(ip);if(!state||state.until<now)state={count:0,until:now+60000};
    if(state.count>=5)throw fail('Too many attempts. Try again in a minute.',429);
    const body=await readBody(req),password=credential(body.role,records);
    if(!password||password.length<12||typeof body.password!=='string'||body.password.length>128||!await matches(body.password,password)){state.count++;attempts.set(ip,state);throw fail('That role or password is not correct.',401)}
    attempts.delete(ip);if(token)sessions.delete(token);const next=randomBytes(32).toString('base64url');sessions.set(next,{role:body.role,expires:now+28800000,credential:password});json(res,200,{authenticated:true,role:body.role},{'Set-Cookie':cookie(next)});return true;
   }
   if(path==='session'&&req.method==='GET'){json(res,200,session?{authenticated:true,role:session.role}:{authenticated:false});return true}
   if(path==='logout'&&req.method==='POST'){sessions.delete(token);json(res,200,{authenticated:false},{'Set-Cookie':cookie('',0)});return true}
   if(!session)throw fail('Staff sign-in required.',401);
   const role=path.split('/')[0];if(role!==session.role)throw fail('This dashboard is not available for your role.',403);
   if(/^media\/abandoned-carts(?:\/[^/]+(?:\/(?:draft|opt-out))?)?$/.test(path)){
    const cartUrl=new URL(url);cartUrl.pathname=cartUrl.pathname.replace('/api/staff/media/','/api/admin/');
    await handleAbandonedCarts(req,res,cartUrl);return true;
   }
   if(path==='delivery/orders'&&req.method==='GET'){
    const orders=await getOrders(200,url.searchParams.get("payment")==="paid"?"Paid":undefined);json(res,200,orders.map(o=>({id:o.id,status:o.status,version:o.version??0,createdAt:o.createdAt,updatedAt:o.updatedAt,customer:o.customer,buyerName:o.buyerName,buyerPhone:o.buyerPhone,items:(o.items||[]).map(({name,quantity})=>({name,quantity})),history:o.history,paymentStatus:o.paymentStatus,...(o.paymentStatus==='Paid'?{total:o.total,paymentReference:o.paymentReference||undefined}:{})})));return true;
   }
   if(/^delivery\/orders\/[^/]+$/.test(path)&&req.method==='PUT'){
    const order=await findOrder(decodeURIComponent(path.split('/')[2]));if(!order)throw fail('Order not found.',404);
    const args=deliveryUpdate(order,await readBody(req));if(!await updateOrder(...args))throw fail('Order not found.',404);json(res,200,{saved:true});return true;
   }
   if(path==='media/catalog'&&req.method==='GET'){
    const products=await getProducts();
    json(res,200,products,{'X-Catalog-Revision':catalogRevision(products)});return true;
   }
   if((path==='media/catalog'&&req.method==='POST')||(/^media\/catalog\/\d+$/.test(path)&&req.method==='PUT')){
    const {product,revision,sourceProductId}=await readBody(req);
    if(!product||typeof product!=='object'||Array.isArray(product))throw fail('Product details are required.');
    if(typeof revision!=='string'||!revision)throw fail('Refresh the catalog before saving.',409);
    const products=await getProducts();
    let id=Number(path.split('/')[2]);
    if(req.method==='POST'){
     id=Date.now();
     while(products.some(item=>Number(item.id)===id))id++;
    }else if(!products.some(item=>Number(item.id)===id))throw fail('Product not found.',404);
    let catalog=products;
    if(req.method==='POST'&&sourceProductId!==undefined){
     const source=products.find(item=>Number(item.id)===Number(sourceProductId));
     if(!source)throw fail('Original product not found.',404);
     if(!String(product.packQuantity||'').trim())throw fail('Enter the new pack size.');
     product.productGroup=source.productGroup||'packs-'+source.id;
     catalog=products.map(item=>item.id===source.id?{...item,productGroup:product.productGroup}:item);
    }
    const updated=req.method==='POST'?[...catalog,{...product,id}]:catalog.map(item=>Number(item.id)===id?{...item,...product,id}:item);
    if(product.discountPercent===undefined)delete updated.find(item=>item.id===id).discountPercent;
    const error=validateProducts(updated);if(error)throw fail(error);
    await replaceProducts(updated,revision);
    json(res,req.method==='POST'?201:200,{id});return true;
   }
   if(/^media\/catalog\/\d+$/.test(path)&&req.method==='DELETE'){
    const {revision}=await readBody(req);
    if(typeof revision!=='string'||!revision)throw fail('Refresh the catalog before removing a product.',409);
    const products=await getProducts(),id=Number(path.split('/')[2]);
    if(!products.some(item=>Number(item.id)===id))throw fail('Product not found.',404);
    await replaceProducts(products.filter(item=>Number(item.id)!==id),revision);
    json(res,200,{removed:true,id});return true;
   }
   if(path==='media/products'&&req.method==='GET'){const products=await getProducts();json(res,200,products.map(({id,name,sku,imageUrl,videoUrl})=>({id,name,sku,imageUrl,videoUrl})),{'X-Catalog-Revision':catalogRevision(products)});return true}
   if(/^media\/products\/[^/]+$/.test(path)&&req.method==='PUT'){
    const body=await readBody(req),products=await getProducts();await replaceProducts(mediaUpdate(products,decodeURIComponent(path.split('/')[2]),body),body.revision);json(res,200,{saved:true});return true;
   }
   if(['media/images','media/videos'].includes(path)&&req.method==='POST'){
    const now=Date.now();let rate=uploads.get(token);if(!rate||rate.until<now)rate={count:0,until:now+60000};if(++rate.count>10)throw fail('Too many uploads. Try again in a minute.',429);uploads.set(token,rate);
    if(path==='media/videos'){json(res,201,await uploadProductVideo(req,root));return true}
    json(res,201,await storeProductImage(req,root));return true;
   }
   throw fail('Staff operation not found.',404);
  }catch(error){json(res,error.status||(error.code?503:400),{error:error.code?'The operation could not be completed. Please retry.':error.message});return true}
 };
}
