import {createHash} from 'node:crypto';
import {salePrice} from './commerce-pricing.mjs';
export function trackedItems(items){
 if(!Array.isArray(items)||items.length>50)throw new Error('A cart can contain at most 50 products.');
 const counts=new Map();for(const item of items){if(!Number.isSafeInteger(item?.id)||item.id<1||!Number.isSafeInteger(item.quantity)||item.quantity<1||item.quantity>100)throw new Error('Choose valid cart products and quantities.');counts.set(item.id,(counts.get(item.id)||0)+item.quantity);if(counts.get(item.id)>100)throw new Error('The cart quantity exceeds the 100-unit limit.');}
 return [...counts].sort((a,b)=>a[0]-b[0]).map(([id,quantity])=>({id,quantity}));
}
export function cartRecord(existing,customerId,items,now=new Date().toISOString()){
 const normalized=trackedItems(items),fingerprint=createHash('sha256').update(JSON.stringify(normalized)).digest('hex');
 if(existing?.fingerprint===fingerprint)return existing;
 return {id:customerId,customerId,items:normalized,fingerprint,status:normalized.length?'Active':'Empty',version:(existing?.version??0)+1,lastActivityAt:now,createdAt:existing?.createdAt||now};
}
export function cartAfterOrder(record,order){
 if(!record||record.customerId!==order.customerId)return record;
 const items=record.items.flatMap(item=>{const used=order.items.find(row=>Number(row.id)===item.id)?.quantity||0;return item.quantity>used?[{...item,quantity:item.quantity-used}]:[]});
 const next=cartRecord(record,record.customerId,items,order.createdAt);return {...next,status:items.length?'Active':'Converted',convertedOrderId:order.id,version:record.version+1};
}
export function abandonedCartView(record,account,catalog,{delayMinutes=60,origin='',now=Date.now()}={}){
 const items=record.items.map(item=>{const product=catalog.find(p=>p.id===item.id);return {...item,name:product?.name||'Unavailable product',packQuantity:product?.packQuantity||'',available:Boolean(product&&product.quantity>=item.quantity),unitPrice:product?salePrice(product):null}});
 const estimatedTotal=items.reduce((sum,item)=>sum+Math.round((item.unitPrice||0)*100)*item.quantity,0)/100;
 const abandoned=record.status==='Active'&&items.length>0&&now-Date.parse(record.lastActivityAt)>=delayMinutes*60000&&account?.status==='Active';
 const optedIn=account?.whatsappCartOptIn===true,phone=String(account?.phone||'').replace(/\D/g,'');
 const recoveryUrl=origin&&/^https:\/\//.test(origin)?origin+'/store/?recoverCart=1':'';
 const message=`Hi ${account?.name||'there'}, you left ${items.map(item=>item.name+' × '+item.quantity).join(', ')} in your OMart bag. Would you like help completing your order?${recoveryUrl?' Review your bag: '+recoveryUrl:' Sign in to OMart to review your saved bag.'} Reply STOP if you do not want cart reminders.`;
 const canFollowUp=abandoned&&optedIn&&/^\d{10}$/.test(phone);
 return {...record,customerName:account?.name||'Unavailable account',phone:account?.phone||'',optedIn,items,estimatedTotal,abandoned,canFollowUp,recoveryUrl,whatsappUrl:canFollowUp?'https://wa.me/91'+phone+'?text='+encodeURIComponent(message):null};
}
