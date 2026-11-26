import '../../cart-followup-client.js';
import {useEffect,useRef,useState,lazy,Suspense} from 'react';
import useCatalog from './hooks/useCatalog';
import useStoreRoute from './hooks/useStoreRoute';
import {CartProvider,useCart} from './state/CartContext';
import Header from './components/Header';
import Hero from './components/Hero';
import HeroRibbon from './components/HeroRibbon';
import Story from './components/Story';
import BrandStory from './components/BrandStory';
import Values from './components/Values';
import CategoryGrid from './components/CategoryGrid';
import Catalog from './components/Catalog';
import Bundles from './components/Bundles';
import WebsiteLinks from './components/WebsiteLinks';
import PromiseFaq from './components/PromiseFaq';
import Newsletter from './components/Newsletter';
import Footer from './components/Footer';
import SkipLink from './components/SkipLink';
import {pageTitle} from './state/page-title.mjs';
import Signup from './components/Signup';
import ProductDetailPage from './pages/ProductDetailPage';
import CartDrawer from './components/CartDrawer';
import Checkout from './pages/Checkout';
import OrderTracking from './pages/OrderTracking';
import './checkout.css';
import './cart.css';
import {AuthProvider,useAuth} from './state/AuthContext';
import {shoppingReturn,takeShoppingIntent} from './state/shopping-access.mjs';
import './account.css';
import '../../responsive.css';
import '../../responsive-navigation.js';
const StaffDashboard=lazy(()=>import('./pages/StaffDashboard'));
const AccountPage=lazy(()=>import('./pages/AccountPage'));
const PartnerPortal=lazy(()=>import('./pages/PartnerPortal'));
const AdminPage=lazy(()=>import('./pages/AdminPage')); 
export default function App(){return <AuthProvider><SkipLink/><ShopApp/></AuthProvider>}
function ShopApp(){const catalog=useCatalog();return <CartProvider products={catalog.products}><Storefront catalog={catalog}/></CartProvider>}
function Storefront({catalog}){const {products,loading,error,refresh,offline,savedAt}=catalog,bag=useCart(),route=useStoreRoute(),auth=useAuth();const [category,setCategory]=useState('all'),[query,setQuery]=useState(''),[message,setMessage]=useState('');const timer=useRef(null);const product=products.find(p=>String(p.id)===route.productId);
 useEffect(()=>()=>clearTimeout(timer.current),[]);
 useEffect(()=>{document.title=pageTitle(route,product)},[route.admin,route.staff,route.account,route.partners,route.checkout,route.tracking,route.productId,product?.name]);
 useEffect(()=>{if(products.length&&category!=='all'&&category!=='bestsellers'&&!products.some(p=>p.category===category))setCategory('all')},[products,category]);
 useEffect(()=>{if(route.productId||route.checkout||route.tracking||route.admin||route.partners||route.account)return;const steps=[...document.querySelectorAll('.story-step')],scenes=[...document.querySelectorAll('.story-scene')];if(!('IntersectionObserver'in window))return;const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){const index=steps.indexOf(entry.target);steps.forEach((step,i)=>step.classList.toggle('active',i===index));scenes.forEach((scene,i)=>scene.classList.toggle('active',i===index))}}),{rootMargin:'-35% 0px -35% 0px'});steps.forEach(step=>observer.observe(step));return()=>observer.disconnect()},[route.productId,route.checkout,route.tracking,route.admin,route.partners,route.account]);
 useEffect(()=>{if(!loading&&window.location.hash&&!route.productId)requestAnimationFrame(()=>document.getElementById(window.location.hash==='#story'?'our-way':window.location.hash.slice(1))?.scrollIntoView())},[loading,route.productId]);
 function notify(text){setMessage(text);clearTimeout(timer.current);timer.current=setTimeout(()=>setMessage(''),3000)}
 async function addProduct(p){try{await bag.add(p.id);notify(p.name+' added to your cart')}catch(error){notify(error.message)}}
 useEffect(()=>{if(route.checkout&&!auth.loading&&!auth.customer){bag.setOpen(false);route.navigate('/store/?account=login&returnTo='+encodeURIComponent('/store/?checkout=1'))}},[route.checkout,auth.loading,auth.customer?.id]);
 useEffect(()=>{if(!route.account||!auth.customer||auth.loading||loading||offline)return;let intent;try{intent=takeShoppingIntent(sessionStorage)}catch{}const fallback=new URLSearchParams(window.location.search).get('returnTo');if(!intent){if(fallback)route.navigate(shoppingReturn(fallback));return}(async()=>{try{if(intent.type==='cart'){await bag.add(intent.productId,intent.quantity);notify('Product added to your cart')}else {const saved=await bag.toggleWishlist(intent.productId);notify(saved?'Saved to your wishlist':'Removed from your wishlist')}route.navigate(intent.returnTo)}catch(error){notify(error.message);if(error.code!=='LOGIN_REQUIRED')route.navigate(intent.returnTo)}})()},[route.account,auth.customer?.id,auth.loading,loading,offline]);
 function navigate(event){if(event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;const categoryLink=event.target.closest('[data-shop-category]');if(categoryLink){setCategory(categoryLink.dataset.shopCategory);setQuery('')}if(event.target.closest('#footerShopAll')){setCategory('all');setQuery('')}const anchor=event.target.closest('a[href]');if(!anchor||anchor.target==='_blank'||anchor.hasAttribute('download'))return;const url=new URL(anchor.href,window.location.href);if(url.origin===window.location.origin&&url.pathname==='/store/'){event.preventDefault();bag.setOpen(false);route.navigate(url.pathname+url.search+url.hash)}}
 function search(value){setQuery(value);if(route.productId||route.checkout||route.tracking||route.partners||route.account){setCategory('all');route.navigate('/store/#shop')}}
 if(route.staff)return <Suspense fallback={<p role="status">Loading staff dashboard…</p>}><StaffDashboard key={route.staff} role={route.staff}/></Suspense>;
 if(route.admin)return <Suspense fallback={<p role="status">Loading admin operations…</p>}><AdminPage/></Suspense>;
 return <div className="storefront" onClick={navigate}><Signup/><Header query={query} setQuery={search} count={bag.count} onCart={()=>bag.setOpen(true)}/>{offline&&<div className="catalog-offline-notice" role="status">{savedAt?'Showing the saved catalog from '+new Date(savedAt).toLocaleString('en-IN')+'.':'The live catalog is unavailable.'} Prices and availability may have changed. Reconnect before ordering. <button onClick={refresh}>Try live catalog</button></div>}{route.account?<Suspense fallback={<main className="shop-content"><p role="status">Loading your account…</p></main>}><AccountPage key={route.account} mode={route.account} navigate={route.navigate}/></Suspense>:route.partners?<Suspense fallback={<main className="shop-content"><p role="status">Loading partner desk…</p></main>}><PartnerPortal selectedRole={typeof window==='undefined'?null:new URLSearchParams(window.location.search).get('role')} products={products} loading={loading||offline} catalogError={error}/></Suspense>:route.checkout?(auth.customer?<Checkout onPlaced={refresh} offline={offline}/>:<main className="shop-content"><p role="status">Checking your customer login…</p></main>):route.tracking?<OrderTracking/>:route.productId?<>{loading?<main className="shop-content"><p role="status">Loading product details…</p></main>:error?<main className="shop-content react-error"><h1>Product unavailable</h1><p>{error}</p><button onClick={refresh}>Retry</button></main>:product?<ProductDetailPage key={product.id} product={product} products={products} onAdded={notify} offline={offline}/>:<main className="shop-content react-error"><h1>Product not found</h1><p>This product may have been removed from the catalog.</p><a href="/store/#shop">Back to shop</a></main>}</>:<><Hero/><HeroRibbon/><main className="shop-content"><Story/><BrandStory/><Values/><CategoryGrid products={products}/><Catalog products={products} loading={loading} error={error} refresh={refresh} category={category} setCategory={setCategory} query={query} add={addProduct} offline={offline}/><Bundles/><PromiseFaq/><WebsiteLinks/></main><Newsletter/></>}<Footer/><CartDrawer products={products} loading={loading} catalogError={error||(offline?'Reconnect to check current availability before checkout.':'')}/><div className={'cart-toast '+(message?'show':'')} role="status" aria-live="polite">{message}</div></div>
}
