import {createContext,useCallback,useContext,useEffect,useState} from 'react';
import {customerRequest} from '../api/customers';
import {requireShoppingSession} from './shopping-access.mjs';
const AuthContext=createContext({customer:null,loading:false,error:'',refresh:async()=>{}});
export function AuthProvider({children}){const [customer,setCustomer]=useState(null),[loading,setLoading]=useState(true),[error,setError]=useState('');
 const apply=useCallback(profile=>{setCustomer(profile);window.dispatchEvent(new Event('omart-session-updated'));setError('');try{const value=profile?JSON.stringify({id:profile.id,name:profile.name,email:profile.email,phone:profile.phone,code:'OMARTWELCOME5',used:!profile.welcomeAvailable}):null;if(localStorage.getItem('omart-customer-v1')!==value){if(value)localStorage.setItem('omart-customer-v1',value);else localStorage.removeItem('omart-customer-v1')}}catch{}},[]);
 const refresh=useCallback(async()=>{try{const result=await customerRequest('session');apply(result.authenticated?result.customer:null)}catch(error){setError(error.message)}finally{setLoading(false)}},[apply]);
 useEffect(()=>{refresh();const visible=()=>{if(document.visibilityState==='visible')refresh()};window.addEventListener('focus',refresh);window.addEventListener('omart-customer-changed',refresh);window.addEventListener('storage',refresh);document.addEventListener('visibilitychange',visible);return()=>{window.removeEventListener('focus',refresh);window.removeEventListener('omart-customer-changed',refresh);window.removeEventListener('storage',refresh);document.removeEventListener('visibilitychange',visible)}},[refresh]);
 async function login(values){const result=await customerRequest('login',values);apply(result.customer);return result.customer}
 async function register(values){const result=await customerRequest('register',values);apply(result.customer);return result.customer}
 async function logout(){await customerRequest('logout',{});apply(null)}
 const requireCustomer=useCallback(intent=>requireShoppingSession({check:()=>customerRequest('session'),apply,storage:(()=>{try{return sessionStorage}catch{return null}})(),redirect:url=>window.location.assign(url),intent,returnTo:window.location.pathname+window.location.search+window.location.hash}),[apply]);
 return <AuthContext.Provider value={{customer,loading,error,refresh,login,register,logout,requireCustomer}}>{children}</AuthContext.Provider>
}
export const useAuth=()=>useContext(AuthContext);
