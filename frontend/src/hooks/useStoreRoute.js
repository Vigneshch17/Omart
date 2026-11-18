import {useCallback,useEffect,useState} from 'react';
import {routeFromUrl} from '../state/routes.mjs';
export default function useStoreRoute(){const [route,setRoute]=useState(()=>routeFromUrl(typeof window==='undefined'?'/store/':window.location.href));
 useEffect(()=>{const update=()=>setRoute(routeFromUrl(window.location.href));window.addEventListener('popstate',update);window.addEventListener('hashchange',update);return()=>{window.removeEventListener('popstate',update);window.removeEventListener('hashchange',update)}},[]);
 const navigate=useCallback(href=>{window.history.pushState({},'',href);setRoute(routeFromUrl(window.location.href));requestAnimationFrame(()=>{const id=window.location.hash.slice(1);if(id&&!id.startsWith('product='))document.getElementById(id)?.scrollIntoView();else window.scrollTo(0,0)})},[]);
 return{...route,navigate};
}
