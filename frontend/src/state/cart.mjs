export const CART_KEY='omart-cart-v1';
export function normalizeCart(value){if(!Array.isArray(value))return [];const entries=new Map();for(const item of value){const id=Number(item?.id),quantity=Number(item?.quantity);if(!Number.isSafeInteger(id)||id<1||!Number.isSafeInteger(quantity)||quantity<1)continue;entries.set(id,{id,quantity:(entries.get(id)?.quantity||0)+quantity})}return [...entries.values()].filter(item=>Number.isSafeInteger(item.quantity))}
export function parseCart(value){try{return normalizeCart(JSON.parse(value||'[]'))}catch{return []}}
export function readCart(storage){try{return parseCart(storage?.getItem(CART_KEY))}catch{return []}}
export function changeCart(cart,product,quantity,mode='set'){
 if(!product)throw new Error('This product is no longer available.');
 const next=normalizeCart(cart),id=Number(product.id),entry=next.find(item=>item.id===id);
 const requested=mode==='add'?Number(entry?.quantity||0)+quantity:quantity;
 if(!Number.isSafeInteger(requested)||requested<1||requested>Math.min(Number(product.quantity),100))throw new Error('Choose a quantity within available stock and the 100-unit order limit.');
 return entry?next.map(item=>item.id===id?{id,quantity:requested}:item):[...next,{id,quantity:requested}];
}
export function removeFromCart(cart,id){return normalizeCart(cart).filter(item=>item.id!==Number(id))}
