import {useAuth} from './AuthContext';
import {createContext,useCallback,useContext,useEffect,useMemo,useState} from 'react';
import {CART_KEY,readCart,changeCart,removeFromCart} from './cart.mjs';
import {cartTotals} from './pricing.mjs';
const CartContext=createContext(null);
function storage(){try{return globalThis.localStorage}catch{return undefined}}
export function CartProvider({products,children}){
 const {customer:account,requireCustomer}=useAuth();const customer=useMemo(()=>account?{...account,used:!account.welcomeAvailable,code:'OMARTWELCOME5'}:null,[account]);
 const [cart,setCart]=useState(()=>readCart(storage())),[open,setOpen]=useState(()=>typeof window!=='undefined'&&new URLSearchParams(window.location.search).get('cart')==='open'),[error,setError]=useState('');
 const refresh=useCallback(()=>{setCart(readCart(storage()))},[]);
 useEffect(()=>{const visible=()=>{if(document.visibilityState==='visible')refresh()};window.addEventListener('storage',refresh);window.addEventListener('focus',refresh);window.addEventListener('omart-customer-changed',refresh);document.addEventListener('visibilitychange',visible);return()=>{window.removeEventListener('storage',refresh);window.removeEventListener('focus',refresh);window.removeEventListener('omart-customer-changed',refresh);document.removeEventListener('visibilitychange',visible)}},[refresh]);
 const commit=useCallback(transform=>{const target=storage();if(!target)throw new Error('Please allow browser storage to save your cart.');const next=transform(readCart(target));try{target.setItem(CART_KEY,JSON.stringify(next))}catch{throw new Error('Could not save your cart. Please allow browser storage and try again.')}window.dispatchEvent(new Event('omart-cart-changed'));setCart(next);setError('');return next},[]);
 const add=useCallback(async(id,quantity=1)=>{await requireCustomer({type:'cart',productId:Number(id),quantity});return commit(current=>changeCart(current,products.find(p=>Number(p.id)===Number(id)),quantity,'add'))},[commit,products,requireCustomer]);
 const setQuantity=useCallback(async(id,quantity)=>{await requireCustomer();return commit(current=>changeCart(current,products.find(p=>Number(p.id)===Number(id)),quantity))},[commit,products,requireCustomer]);
 const toggleWishlist=useCallback(async id=>{await requireCustomer({type:'wishlist',productId:Number(id)});const target=storage();if(!target)throw new Error('Please allow browser storage to save your wishlist.');let value;try{value=JSON.parse(target.getItem('omart-wishlist-v1')||'[]')}catch{value=[]}const list=Array.isArray(value)?value:[],exists=list.some(value=>Number(value)===Number(id)),next=exists?list.filter(value=>Number(value)!==Number(id)):[...list,Number(id)];target.setItem('omart-wishlist-v1',JSON.stringify(next));return !exists},[requireCustomer]);
 const remove=useCallback(id=>commit(current=>removeFromCart(current,id)),[commit]);
 const totals=useMemo(()=>cartTotals(cart,products,customer),[cart,products,customer]);
 const completeOrder=items=>{commit(current=>current.flatMap(line=>{const ordered=items.find(item=>Number(item.id)===Number(line.id))?.quantity||0;return line.quantity>ordered?[{...line,quantity:line.quantity-ordered}]:[]}));};
 return <CartContext.Provider value={{cart,customer,add,setQuantity,toggleWishlist,remove,completeOrder,totals,count:cart.reduce((n,item)=>n+item.quantity,0),open,setOpen,error,setError}}>{children}</CartContext.Provider>;
}
export function useCart(){const context=useContext(CartContext);if(!context)throw new Error('CartProvider is required.');return context}
