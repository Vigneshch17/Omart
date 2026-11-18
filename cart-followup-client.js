/* Signed-in cart capture and explicit WhatsApp reminder preference on all storefronts. */
(()=>{
 if(typeof window==='undefined'||window.omartCartFollowup)return;window.omartCartFollowup=true;
 const cartKey='omart-cart-v1';let account=null,synced='',version=0,timer,working=false,refreshing=false,refreshAgain=false,recoveryPending=new URLSearchParams(location.search).get('recoverCart')==='1';
 const read=()=>{try{const items=JSON.parse(localStorage.getItem(cartKey)||'[]');return Array.isArray(items)?items:[]}catch{return []}};
 async function request(path,body){const response=await fetch('/api/v1/customers/'+path,{credentials:'same-origin',cache:'no-store',...(body?{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),keepalive:JSON.stringify(body).length<60000}:{})});const result=await response.json();if(!response.ok)throw Object.assign(new Error(result.error||'The saved cart is unavailable.'),{status:response.status});return result}
 function notify(){document.querySelectorAll('cart-followup-preference').forEach(element=>element.render?.(account))}
 async function refresh(){
  if(refreshing){refreshAgain=true;return}refreshing=true;
  try{const result=await request('session'),next=result.authenticated?result.customer:null;
   if(!next&&recoveryPending&&new URLSearchParams(location.search).get('account')!=='login'){location.assign('/store/?account=login&recoverCart=1');return}
   if(next?.id!==account?.id){account=next;synced='';version=0;if(account){const saved=await request('cart');version=saved.version;
    if(recoveryPending){showRecovery(saved.items);}
    else if(['Converted','Empty'].includes(saved.status)&&saved.version>0||saved.items.length&&!read().length){synced=JSON.stringify(read());}
   }}else account=next;notify();schedule();
  }catch{}finally{refreshing=false;if(refreshAgain){refreshAgain=false;refresh()}}
 }
 function showRecovery(items){
  const panel=document.createElement('div');panel.setAttribute('role','status');panel.style.cssText='position:fixed;inset:auto 18px 20px;z-index:10000;padding:20px;background:#fffaf1;color:#57371f;border:1px solid #dec8aa;border-radius:12px;box-shadow:0 8px 30px #0002;font:14px system-ui';
  const text=document.createElement('p');text.textContent=items.length?'Your saved OMart bag is ready. Restore it to this browser? This replaces the current bag on this device.':'Your saved bag is empty or has already been ordered.';panel.append(text);
  if(items.length){const restore=document.createElement('button');restore.type='button';restore.textContent='Restore my saved bag';restore.onclick=()=>{localStorage.setItem(cartKey,JSON.stringify(items));synced=JSON.stringify(items);window.dispatchEvent(new Event('omart-customer-changed'));window.dispatchEvent(new Event('omart-cart-changed'));recoveryPending=false;panel.remove();location.assign('/store/?checkout=1')};panel.append(restore)}
  const close=document.createElement('button');close.type='button';close.textContent='Keep current bag';close.style.marginLeft='12px';close.onclick=()=>{recoveryPending=false;panel.remove();schedule()};panel.append(close);document.body.append(panel);
 }
 async function sync(){
  if(!account||working||recoveryPending)return;const items=read(),fingerprint=JSON.stringify(items);if(fingerprint===synced)return;const id=account.id;working=true;
  try{const result=await request('cart',{accountId:id,items,expectedVersion:version});if(account?.id===id){version=result.version;synced=fingerprint}}
  catch(error){if(error.status===409){try{const current=await request('cart');if(account?.id===id)version=current.version}catch{}}}
  finally{working=false}
 }
 function schedule(){clearTimeout(timer);timer=setTimeout(sync,300)}
 class CartFollowupPreference extends HTMLElement{
  connectedCallback(){this.render(account)}
  render(profile){this.replaceChildren();if(!profile)return;this.style.cssText='display:block;margin:16px 0;font:12px/1.7 system-ui;color:#846d57';const label=document.createElement('label'),input=document.createElement('input');input.type='checkbox';input.checked=profile.whatsappCartOptIn===true;input.style.marginRight='8px';label.append(input,document.createTextNode('Send me WhatsApp reminders about items left in my OMart cart.'));this.append(label);const status=document.createElement('span');status.setAttribute('role','status');status.style.display='block';this.append(status);
   input.onchange=async()=>{const enabled=input.checked;input.disabled=true;try{await request('cart-reminders',{enabled});status.textContent=enabled?'Cart reminders enabled. You can turn them off here anytime.':'WhatsApp cart reminders turned off.';if(account?.id===profile.id)account.whatsappCartOptIn=enabled;window.dispatchEvent(new Event('omart-customer-changed'))}catch(error){input.checked=!enabled;status.textContent=error.message}finally{input.disabled=false}};
  }
 }
 if(!customElements.get('cart-followup-preference'))customElements.define('cart-followup-preference',CartFollowupPreference);
 window.addEventListener('omart-cart-changed',schedule);window.addEventListener('omart-customer-changed',refresh);window.addEventListener('omart-session-updated',refresh);window.addEventListener('omart-account-changed',refresh);
 window.addEventListener('storage',event=>{if(event.key===cartKey)schedule();if(event.key==='omart-customer-v1')refresh()});window.addEventListener('focus',refresh);window.addEventListener('pagehide',sync);
 setInterval(()=>{if(document.visibilityState==='visible')sync()},10000);refresh();
})();
