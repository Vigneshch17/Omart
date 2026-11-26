import {useEffect} from 'react';

export default function SkipLink(){
 useEffect(()=>{
  const mark=()=>{const main=document.querySelector('main')||document.querySelector('.admin-login');if(main){main.id='main-content';main.tabIndex=-1}};
  mark();const observer=new MutationObserver(mark);observer.observe(document.getElementById('root'),{childList:true,subtree:true});return()=>observer.disconnect();
 },[]);
 return <a className="skip-to-content" href="#main-content" onClick={event=>{const target=document.getElementById('main-content');if(target){event.preventDefault();target.focus();target.scrollIntoView({block:'start'})}}}>Skip to content</a>;
}
