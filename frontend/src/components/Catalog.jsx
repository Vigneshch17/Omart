import {useEffect,useRef,useState} from 'react';
import ProductCard from './ProductCard';
import {homeCollections} from '../state/home-collections.mjs';
import './home-collections.css';

function CollectionRow({title,description,products,category,add,offline,id,promotional=true}) {
 const track=useRef(null);
 function move(direction){const el=track.current,card=el?.firstElementChild;if(!card)return;const gap=parseFloat(getComputedStyle(el).columnGap)||0,step=card.getBoundingClientRect().width+gap,visible=Math.max(1,Math.floor((el.clientWidth+gap+1)/step));el.scrollBy({left:direction*step*visible,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}
 return <section className="home-collection" aria-labelledby={id}>
  <div className="collection-heading"><h2 id={id}>{title}</h2><div className="collection-controls"><button type="button" aria-label={'Scroll '+title+' left'} onClick={()=>move(-1)}>←</button><button type="button" aria-label={'Scroll '+title+' right'} onClick={()=>move(1)}>→</button></div></div>
  <div className="collection-track" ref={track} tabIndex={0} role="region" aria-label={title+' products'}>
   {promotional&&<article className="collection-intro"><span className="collection-kicker">THE O’MART COLLECTION</span><h3>{title==='Bestsellers'?'Our most loved picks':category+' for every day'}</h3><p>{description}</p><a href="/store/#shop" data-shop-category={category||'bestsellers'}>Explore collection ↗</a><img src={title==='Bestsellers'?'/img/hero/collection-bestsellers-branded.webp':category==='Millets'?'/img/hero/collection-millets.webp':'/img/hero/updated-pantry-v2.webp'} alt="" loading="lazy"/></article>}
   {products.map(product=><ProductCard key={product.id} product={product} add={add} disabled={offline}/>)}
  </div>
 </section>;
}
function useMobileCatalog(){
 const [mobile,setMobile]=useState(()=>typeof window!=='undefined'&&window.matchMedia('(max-width:700px)').matches);
 useEffect(()=>{const media=window.matchMedia('(max-width:700px)'),update=()=>setMobile(media.matches);update();media.addEventListener('change',update);return()=>media.removeEventListener('change',update)},[]);
 return mobile;
}
function MobileCategories({products,add,offline}){
 const groups=new Map();
 for(const product of products){if(!groups.has(product.category))groups.set(product.category,[]);groups.get(product.category).push(product)}
 return <div className="mobile-catalog-collections">{[...groups].map(([name,items],index)=><CollectionRow key={name} id={'mobileCategory'+index} title={name} products={items} add={add} offline={offline} promotional={false}/>)}</div>;
}
export default function Catalog({products,loading,error,refresh,category,setCategory,query,add,offline=false}) {
 const mobile=useMobileCatalog();
 const categories=[...new Set(products.map(p=>p.category))];
 const fullView=typeof window!=='undefined'&&(window.location.hash==='#shop'||new URLSearchParams(window.location.search).get('catalog')==='1')||category!=='all'||Boolean(query.trim());
 const {bestsellers,category:featuredCategory,featured}=homeCollections(products);
 const shown=products.filter(p=>(category==='all'||category==='bestsellers'?category==='all'||p.bestseller===true:p.category===category)&&(!query||`${p.name} ${p.category} ${p.sku}`.toLowerCase().includes(query.trim().toLowerCase())));
 return <section className="shop-section" id={fullView?'shop':'home-collections'}>
  {loading&&<p role="status">Loading products…</p>}
  {error&&<p className="react-notice" role="alert">{error} <button onClick={refresh}>Retry</button></p>}
  {fullView?<>
   <div className="shop-section-head"><div><div className="shop-eyebrow">From our shelves to yours</div><h2>{category==='bestsellers'?'Bestsellers':'Shop our collection'}</h2></div><a className="shop-cat" href="/store/#home" data-shop-category="all">Back to home →</a></div>
   <div className="react-filter-bar" aria-label="Filter products">{['all','bestsellers',...categories].map(cat=><button key={cat} className={'shop-cat '+(category===cat?'selected':'')} aria-pressed={category===cat} onClick={()=>setCategory(cat)}>{cat==='all'?'All products':cat==='bestsellers'?'Bestsellers':cat}</button>)}</div>
   {mobile?<MobileCategories products={shown} add={add} offline={offline}/>:<div className="shop-grid">{shown.map(p=><ProductCard key={p.id} product={p} add={add} disabled={offline}/>)}</div>}
   {!loading&&!error&&!shown.length&&<p className="shop-empty">No products match your search.</p>}
  </>:<>
   {bestsellers.length>0&&<CollectionRow id="bestsellersTitle" title="Bestsellers" description="Discover our selected bestseller collection, ready for your everyday pantry." products={bestsellers} add={add} offline={offline}/>}
   {featured.length>0&&<CollectionRow id="featuredCategoryTitle" title={'Explore '+featuredCategory} description="Make room for wholesome staples. Find your next everyday favourite." products={featured} category={featuredCategory} add={add} offline={offline}/>}
   {!loading&&!error&&!products.length&&<p className="shop-empty">Our collection is being updated. Please check back soon.</p>}
   <div className="collection-shop-all"><a className="shop-cat" href="#shop" data-shop-category="all">Shop all products →</a></div>
  </>}
 </section>;
}
