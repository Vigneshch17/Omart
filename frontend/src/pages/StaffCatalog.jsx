import {useEffect,useState} from 'react';
import AdminProductForm from '../components/AdminProductForm';
import ProductImage from '../components/ProductImage';
import {emptyProduct,prepareCatalog} from '../state/admin-catalog.mjs';
import {productHref} from '../state/routes.mjs';
import {money} from '../state/pricing.mjs';

export default function StaffCatalog({request,onExpired}){
 const [catalog,setCatalog]=useState({data:[],revision:null});
 const [draft,setDraft]=useState(null);
 const [query,setQuery]=useState('');
 const [category,setCategory]=useState('');
 const [stock,setStock]=useState('');
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState('');
 const [notice,setNotice]=useState('');

 function handleError(error){
  if(error.status===401||error.status===403)onExpired();
  else setError(error.message);
 }
 async function load(){
  setBusy(true);
  setError('');
  try{setCatalog(await request('media/catalog'))}
  catch(error){handleError(error)}
  finally{setBusy(false)}
 }
 useEffect(()=>{load()},[]);

 function edit(original){
  setError('');
  setDraft({original,values:{...emptyProduct(),...original},revision:catalog.revision});
 }
 async function save(){
  setBusy(true);
  setError('');
  try{
   const products=prepareCatalog(draft.values,draft.original,catalog.data);
   const product=draft.original?products.find(item=>item.id===draft.original.id):products.at(-1);
   const path=draft.original?'media/catalog/'+draft.original.id:'media/catalog';
   await request(path,{method:draft.original?'PUT':'POST',body:JSON.stringify({product,revision:draft.revision,sourceProductId:draft.values.packSourceId})});
   try{localStorage.setItem('omart-catalog-updated',String(Date.now()))}catch{}
   window.dispatchEvent(new Event('omart-catalog-updated'))
   setDraft(null);
   setNotice('Product saved.');
   await load();
  }catch(error){handleError(error)}
  finally{setBusy(false)}
 }
 async function remove(product){
  if(!window.confirm(`Remove “${product.name}” from the catalog? This removes it from the storefront.`))return;
  setBusy(true);
  setError('');
  setNotice('');
  try{
   await request('media/catalog/'+product.id,{method:'DELETE',body:JSON.stringify({revision:catalog.revision})});
   try{localStorage.setItem('omart-catalog-updated',String(Date.now()))}catch{}
   window.dispatchEvent(new Event('omart-catalog-updated'))
   setNotice('Product removed.');
   await load();
  }catch(error){handleError(error)}
  finally{setBusy(false)}
 }
 const categories=[...new Set(catalog.data.map(product=>product.category))].sort();
 const shown=catalog.data.filter(product=>{
  const stockLevel=product.quantity===0?'out':product.quantity<=product.lowStockThreshold?'low':'available';
  return (!category||product.category===category)&&(!stock||stockLevel===stock)&&
   `${product.name} ${product.sku} ${product.category}`.toLowerCase().includes(query.trim().toLowerCase());
 });
 return <section className="admin-panel">
  <div className="admin-panel-heading">
   <h2>Product catalog</h2>
   <button className="admin-primary" disabled={busy||!catalog.revision} onClick={()=>edit(null)}>Add product</button>
  </div>
  <div className="admin-filters">
   <input type="search" aria-label="Search catalog" placeholder="Search product, category or SKU" value={query} onChange={event=>setQuery(event.target.value)}/>
   <select aria-label="Filter by category" value={category} onChange={event=>setCategory(event.target.value)}>
    <option value="">All categories</option>
    {categories.map(name=><option key={name}>{name}</option>)}
   </select>
   <select aria-label="Filter by stock" value={stock} onChange={event=>setStock(event.target.value)}>
    <option value="">All stock levels</option>
    <option value="available">In stock</option>
    <option value="low">Low stock</option>
    <option value="out">Out of stock</option>
   </select>
   <button className="admin-secondary" disabled={busy} onClick={load}>Refresh catalog</button>
  </div>
  {!draft&&error&&<p className="admin-error" role="alert">{error}</p>}
  {notice&&<p className="admin-notice" role="status">{notice}</p>}
  <div className="staff-records">
   {shown.map(product=><article key={product.id} className="admin-panel staff-record">
    <ProductImage className="admin-list-image" product={product}/>
    <h3>{product.name}</h3>
    <p>{product.category} · {product.sku}</p>
    <p>{money(product.price)} · {product.quantity} in stock</p>
    <div className="admin-row-actions">
     <button disabled={busy} onClick={()=>edit(product)}>Edit product</button>
     <button disabled={busy||!catalog.revision} onClick={()=>remove(product)} aria-label={'Remove '+product.name}>Remove product</button>
     <a href={productHref(product.id)} target="_blank" rel="noopener noreferrer">View in store ↗</a>
    </div>
   </article>)}
   {!busy&&!shown.length&&<p className="admin-empty">No matching products.</p>}
  </div>
  {draft&&<AdminProductForm draft={draft} setDraft={setDraft} onSave={save} onClose={()=>{setDraft(null);setError('')}} error={error} busy={busy} imageEndpoint="/api/v1/staff/media/images" videoEndpoint="/api/v1/staff/media/videos"/>}
 </section>;
}
