(()=>{
 if(typeof window==='undefined'||window.omartResponsiveNavigation)return;window.omartResponsiveNavigation=true;
 const menus=()=>[...document.querySelectorAll('.omart-mobile-nav,.partner-console')];
 document.addEventListener('toggle',event=>{if(!event.target.matches?.('.omart-mobile-nav,.partner-console')||!event.target.open)return;menus().forEach(menu=>{if(menu!==event.target)menu.open=false})},true);
 document.addEventListener('click',event=>{menus().forEach(menu=>{if(!menu.contains(event.target)||event.target.closest('a'))menu.open=false})});
 document.addEventListener('keydown',event=>{if(event.key!=='Escape')return;const open=menus().find(menu=>menu.open);if(open){open.open=false;open.querySelector('summary')?.focus()}});
})();
