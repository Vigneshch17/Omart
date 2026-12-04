import {salePrice,toPaise} from './commerce-pricing.mjs';
export function normalizePhone(value){return String(value||'').replace(/\D/g,'').replace(/^(?:91)?(\d{10})$/,'$1')}
export function customerDetails(body,{required=true}={}){
 const source=body.customer||body,name=String(source.name||'').trim(),phone=normalizePhone(source.phone),email=String(source.email||'').trim();
 if(required&&(name.length<2||name.length>100||!/^\d{10}$/.test(phone)))throw new Error('Enter your full name and a valid 10-digit mobile number.');
 if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>120)throw new Error('Enter a valid email address.');
 const customer={name,phone,email};
 if(body.customer&&source.district!==undefined){if(typeof source.district!=='string')throw new Error('Enter a valid district.');customer.district=source.district.trim();if(customer.district.length<2||customer.district.length>80)throw new Error('Enter a valid district (2–80 characters).');}
 if(required&&body.customer){for(const key of ['address','city','state','pincode'])customer[key]=String(source[key]||'').trim();if(customer.address.length<8||customer.address.length>300||customer.city.length<2||customer.city.length>80||customer.state.length<2||customer.state.length>80||!/^\d{6}$/.test(customer.pincode))throw new Error('Enter a complete delivery address, city, state and 6-digit PIN code.');}
 customer.notes=String(source.notes||'').trim();if(customer.notes.length>500)throw new Error('Delivery notes must be at most 500 characters.');return customer;
}
export function quoteOrder(body,catalog,{welcomeEligible=false}={}){
 if(!Array.isArray(body.items)||!body.items.length||body.items.length>50)throw new Error('Choose between 1 and 50 products.');const quantities=new Map();
 for(const row of body.items){const id=Number(row.id),quantity=Number(row.quantity);if(!Number.isSafeInteger(id)||!Number.isSafeInteger(quantity)||quantity<1)throw new Error('Choose a valid product and quantity.');quantities.set(id,(quantities.get(id)||0)+quantity)}
 let subtotalPaise=0,categoryTotalPaise=0;const items=[];
 for(const [id,quantity]of quantities){const p=catalog.find(p=>Number(p.id)===id);if(!p||quantity>100||quantity>Number(p.quantity))throw new Error('One or more products are unavailable in the requested quantity. Refresh your bag and try again.');const unitPaise=toPaise(salePrice(p));subtotalPaise+=toPaise(p.price)*quantity;categoryTotalPaise+=unitPaise*quantity;items.push({id,name:p.name,sku:p.sku,packQuantity:p.packQuantity||'',quantity,unitPrice:unitPaise/100,lineTotal:unitPaise*quantity/100})}
 items.sort((a,b)=>a.id-b.id);const welcomePaise=welcomeEligible&&body.welcomeOffer===true?Math.round(categoryTotalPaise*.05):0;
 return{items,subtotal:subtotalPaise/100,categorySavings:(subtotalPaise-categoryTotalPaise)/100,welcomeSavings:welcomePaise/100,total:(categoryTotalPaise-welcomePaise)/100,shipping:null,shippingNote:'Delivery charges, if any, will be confirmed by OMart before fulfillment.',currency:'INR'};
}
export function trackingView(order){return{orderId:order.id,paymentStatus:order.paymentStatus||'Not collected online',createdAt:order.createdAt,updatedAt:order.updatedAt||order.createdAt,status:order.status,items:order.items.map(({name,quantity})=>({name,quantity})),total:order.total??null,shippingNote:order.shippingNote||'Contact OMart for delivery details.',history:order.history||[{status:order.status,at:order.createdAt}]}}
