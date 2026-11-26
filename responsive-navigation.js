(()=>{
 if(typeof window==='undefined'||window.omartResponsiveNavigation)return;window.omartResponsiveNavigation=true;
 const menus=()=>[...document.querySelectorAll('.omart-mobile-nav,.partner-console')];
 let locked=false,scrollY=0,previous={};
 function syncScroll(){
  const shouldLock=menus().some(menu=>menu.matches('.omart-mobile-nav')&&menu.open&&getComputedStyle(menu).display!=='none');
  if(shouldLock===locked)return;
  locked=shouldLock;
  if(locked){scrollY=window.scrollY;previous={position:document.body.style.position,top:document.body.style.top,width:document.body.style.width,overflow:document.body.style.overflow};Object.assign(document.body.style,{position:'fixed',top:`-${scrollY}px`,width:'100%',overflow:'hidden'})}
  else{Object.assign(document.body.style,previous);window.scrollTo({top:scrollY,behavior:'instant'})}
 }
 document.addEventListener('toggle',event=>{if(!event.target.matches?.('.omart-mobile-nav,.partner-console'))return;if(event.target.open)menus().forEach(menu=>{if(menu!==event.target)menu.open=false});syncScroll()},true);
 new MutationObserver(syncScroll).observe(document.documentElement,{childList:true,subtree:true});
 window.addEventListener('resize',syncScroll);
 document.addEventListener('click',event=>{menus().forEach(menu=>{if(!menu.contains(event.target)||event.target.closest('a'))menu.open=false})});
 document.addEventListener('keydown',event=>{if(event.key!=='Escape')return;const open=menus().find(menu=>menu.open);if(open){open.open=false;open.querySelector('summary')?.focus()}});
})();
