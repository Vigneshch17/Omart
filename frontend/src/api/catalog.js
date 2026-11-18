import images from '../data/productImages.json';
import {validateProducts} from '../../../product-contract.mjs';
export async function fetchCatalog(signal){const controller=new AbortController();let timedOut=false;const cancel=()=>controller.abort();if(signal?.aborted)cancel();else signal?.addEventListener('abort',cancel,{once:true});const timer=setTimeout(()=>{timedOut=true;controller.abort()},8000);
 try{let response;try{response=await fetch('/api/v1/products',{cache:'no-store',signal:controller.signal})}catch(error){if(signal?.aborted)throw error;const failure=new Error(timedOut?'The catalog server took too long to respond.':'Could not connect to the catalog server.');failure.recoverable=true;throw failure}
 if(!response.ok){const error=new Error('Could not load products. Please check the OMart server and retry.');error.recoverable=response.status>=500;throw error}
 const products=await response.json();if(!Array.isArray(products)||validateProducts(products))throw new Error('The catalog response was invalid.');return products.map(p=>({...p,imageUrl:p.imageUrl||images[String(p.name||'').trim().toLowerCase()]||'',mrp:Number(p.mrp??p.price),lowStockThreshold:Number(p.lowStockThreshold??10)}));
 }catch(error){if(!signal?.aborted&&timedOut){const failure=new Error('The catalog server took too long to respond.');failure.recoverable=true;throw failure}throw error}finally{clearTimeout(timer);signal?.removeEventListener('abort',cancel)}
}
export function safeImage(value){try{const url=new URL(value,(typeof window==='undefined'?'http://localhost':window.location.origin)+'/');return value&&['https:','http:'].includes(url.protocol)?url.href:''}catch{return ''}}
export {money,salePrice} from '../state/pricing.mjs';
