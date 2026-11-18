export const PENDING_SHOPPING_KEY='omart-pending-shopping-v1';
export function shoppingReturn(value){
 try{const url=new URL(value,'http://omart.local');if(url.origin==='http://omart.local'&&['/','/index.html','/store/'].includes(url.pathname)&&!url.searchParams.has('account')&&!url.searchParams.has('admin')&&!url.searchParams.has('partners'))return '/store/'+url.search+url.hash}catch{}
 return '/store/#shop';
}
export async function requireShoppingSession({check,apply,storage,redirect,intent,returnTo}){
 const result=await check();
 apply(result.authenticated?result.customer:null);
 if(result.authenticated&&result.customer)return result.customer;
 const target=shoppingReturn(returnTo);
 if(intent){try{storage?.setItem(PENDING_SHOPPING_KEY,JSON.stringify({...intent,returnTo:target,createdAt:Date.now()}))}catch{}}
 redirect('/store/?account=login&returnTo='+encodeURIComponent(target));
 const error=new Error('Please log in to use your cart and wishlist.');error.code='LOGIN_REQUIRED';throw error;
}
export function takeShoppingIntent(storage){
 try{const raw=storage?.getItem(PENDING_SHOPPING_KEY);storage?.removeItem(PENDING_SHOPPING_KEY);const item=JSON.parse(raw||'null');if(!item||!['cart','wishlist'].includes(item.type)||!Number.isSafeInteger(item.productId)||item.productId<1||!Number.isFinite(item.createdAt)||Date.now()-item.createdAt>30*60*1000)return null;if(item.type==='cart'&&(!Number.isSafeInteger(item.quantity)||item.quantity<1||item.quantity>100))return null;return {...item,returnTo:shoppingReturn(item.returnTo)}}catch{return null}
}
