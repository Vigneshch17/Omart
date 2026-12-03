import {trackedItems} from './abandoned-cart.mjs';
import {vendorProductFields} from './vendor-product-contract.mjs';
import {marginRule} from './partner-margin.mjs';
import {validateProducts,reviewFields} from './product-contract.mjs';

export function validateStoreState(state){
 if(!state||![1,2,3].includes(state.version))throw new Error('Unsupported local store snapshot version.');
 const error=validateProducts(state.products);if(error)throw new Error('Invalid catalog in local snapshot: '+error);
 for(const key of ['orders','partners','partnerRequests','customers','reviews','partnerMarginRules','vendorProducts','vendorAssets','customerCarts']){
  const records=state[key]??(key==='orders'?null:[]);if(!Array.isArray(records))throw new Error('Invalid '+key+' list in local snapshot.');const ids=new Set();
  for(const row of records){
   if(!row||typeof row.id!=='string'||!row.id||ids.has(row.id))throw new Error('Invalid or duplicate '+key+' identifier.');ids.add(row.id);if(key==='customerCarts'){trackedItems(row.items);if(row.id!==row.customerId||!['Active','Empty','Converted','Followed up','Dismissed'].includes(row.status)||!Number.isSafeInteger(row.version)||row.version<1||!Number.isFinite(Date.parse(row.lastActivityAt)))throw new Error('Invalid saved customer cart.');}
   if(key==='vendorProducts'){
    vendorProductFields(row);
    if(typeof row.partnerId!=='string'||!Number.isSafeInteger(row.version)||row.version<1||!['Pending review','Approved','Changes requested'].includes(row.status))throw new Error('Invalid vendor product.');
   }
   if(key==='vendorAssets'&&(!/^[a-f0-9]{32}$/.test(row.id)||typeof row.partnerId!=='string'||!['photo','video','document'].includes(row.kind)||!new RegExp('^'+row.id+'\\.(jpg|mp4|webm|pdf)$').test(row.filename)||!Number.isSafeInteger(row.bytes)||row.bytes<1))throw new Error('Invalid vendor asset.');
   if(key==='partnerMarginRules'){const checked=marginRule(row);if(checked.id!==row.id||!Number.isSafeInteger(row.version)||row.version<1)throw new Error('Invalid partner margin rule.');}
   if(key==='reviews'){
    reviewFields(row);
    if(!Number.isSafeInteger(row.productId)||row.productId<1||typeof row.customerId!=='string'||typeof row.author!=='string'||!Number.isInteger(row.rating)||row.rating<1||row.rating>5||typeof row.comment!=='string'||row.comment.length<3||row.comment.length>2000)throw new Error('Invalid review in local snapshot.');
   }
   if(key==='orders'&&(!Array.isArray(row.items)||!row.items.length||row.items.some(item=>!Number.isSafeInteger(Number(item.id))||!Number.isSafeInteger(Number(item.quantity))||Number(item.quantity)<1)))throw new Error('Invalid order line in local snapshot.');
   if(key==='customers'&&(typeof row.email!=='string'||!(row.passwordless===true&&row.passwordHash===undefined)&&!/^scrypt\$[a-f0-9]{32}\$[a-f0-9]{128}$/.test(row.passwordHash||'')))throw new Error('Invalid customer credentials in local snapshot.');
   if(key==='partners'&&(!['wholesaler','supplier'].includes(row.role)||!/^[a-f0-9]{64}$/i.test(row.accessHash||'')))throw new Error('Invalid partner identity in local snapshot.');
  }
 }
 return state;
}
