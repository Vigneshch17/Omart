import {facilityFields} from '../state/supplier-fields.mjs';
import {useRef,useState} from 'react';
import {useAuth} from '../state/AuthContext';
import {partnerRequest} from '../api/partners';

export default function WholesaleApplication({onApplied,role='wholesaler'}){
 const supplier=role==='supplier';
 const [facility,setFacility]=useState({});
 const auth=useAuth(),pending=useRef(null),uploaded=useRef(new Map());
 const [photos,setPhotos]=useState([]),[documents,setDocuments]=useState([]),[progress,setProgress]=useState('');
 const [values,setValues]=useState({company:'',contactName:auth.customer?.name||'',phone:auth.customer?.phone||'',email:auth.customer?.email||'',city:'',address:'',gstReference:'',about:'',password:''});
 const [busy,setBusy]=useState(false),[error,setError]=useState('');
 function chooseFiles(event,kind){const files=Array.from(event.target.files||[]),max=(kind==='photo'?5:10)*1024*1024,types=kind==='photo'?['image/jpeg','image/png','image/webp']:['application/pdf','image/jpeg','image/png','image/webp'];if(files.length>3||files.some(file=>!types.includes(file.type)||file.size>max)){setError('Choose up to 3 '+(kind==='photo'?'JPEG, PNG or WebP photos, 5 MB each.':'PDF or image documents, 10 MB each.'));event.target.value='';(kind==='photo'?setPhotos:setDocuments)([]);pending.current=null;return}setError('');pending.current=null;(kind==='photo'?setPhotos:setDocuments)(files)}
 function change(key,value){setValues(current=>({...current,[key]:value}));pending.current=null}
 async function submit(event){
  event.preventDefault();setBusy(true);setError('');
  try{
   let customer=auth.customer;
   if(!customer){await auth.register({name:values.contactName,email:values.email,phone:values.phone,password:values.password});setValues(current=>({...current,password:''}));throw new Error('Verify your email in Login / Sign up, then log in before submitting your application.')}
   const assetIds=[];
   for(const [kind,files] of [['photo',photos],['document',documents]])for(const file of files){
    let asset=uploaded.current.get(file);
    if(!asset){setProgress('Uploading '+file.name+'…');const response=await fetch('/api/v1/partners/wholesale/assets?kind='+kind,{method:'POST',credentials:'same-origin',headers:{'Content-Type':file.type,'X-File-Name':encodeURIComponent(file.name)},body:file});let result;try{result=await response.json()}catch{throw new Error('Upload failed. Restart the server and retry.')}if(!response.ok)throw new Error(result.error||'Upload failed.');asset=result;uploaded.current.set(file,asset)}
    assetIds.push(asset.id);
   }
   setProgress('Submitting application…');
   if(!pending.current)pending.current={assetIds,...values,password:undefined,role,...(supplier?{facility}:{}),email:customer.email,requestKey:crypto.randomUUID(),accessKey:crypto.randomUUID()+crypto.randomUUID()};
   await partnerRequest('apply',{method:'POST',body:JSON.stringify(pending.current)});
   await onApplied();
  }catch(error){setError(error.message)}finally{setBusy(false);setProgress('')}
 }
 return <form id="wholesale-application" className="partner-form" onSubmit={submit} aria-labelledby="wholesale-application-title">
  <div className="shop-eyebrow">{supplier?'SUPPLIER ONBOARDING & LAB COMPLIANCE':'BECOME AN O’MART PARTNER'}</div>
  <h2 id="wholesale-application-title" tabIndex={-1}>Apply to Partner</h2>
  <p>{supplier?'New vendor or lab? Submit your business and facility details for admin review. Technical proposals require business approval and verified facility accreditation.':'New dealer? Submit your business details for admin review. Once approved and verified, you can place wholesale purchase orders.'}</p>
  {!auth.customer&&<p>Already have an account? Sign in above first. Otherwise, this form creates your account and submits your application.</p>}
  {auth.customer&&<p>Applying with {auth.customer.email}.</p>}
  <fieldset disabled={busy}>
   <label>Company / business name<input required minLength={2} maxLength={120} value={values.company} onChange={e=>change('company',e.target.value)} autoComplete="organization"/></label>
   <label>Contact name<input required minLength={2} maxLength={100} value={values.contactName} onChange={e=>change('contactName',e.target.value)} autoComplete="name"/></label>
   <label>Mobile number<input type="tel" required pattern="[0-9]{10}" maxLength={10} value={values.phone} onChange={e=>change('phone',e.target.value)} autoComplete="tel" title="Enter a 10-digit mobile number"/></label>
   {!auth.customer&&<label>Email<input type="email" required maxLength={150} value={values.email} onChange={e=>change('email',e.target.value)} autoComplete="email"/></label>}
   <label className="partner-wide">Business address<textarea required minLength={10} maxLength={500} rows={3} autoComplete="street-address" placeholder="Door / building number, street, area, state and PIN code" value={values.address} onChange={e=>change('address',e.target.value)}/></label>
   <label>City<input required minLength={2} maxLength={80} value={values.city} onChange={e=>change('city',e.target.value)} autoComplete="address-level2"/></label>
   <label>GSTIN{supplier?' (optional)':''}<input required={!supplier} pattern="[0-9]{2}[A-Za-z]{5}[0-9]{4}[A-Za-z][1-9A-Za-z][Zz][0-9A-Za-z]" maxLength={15} value={values.gstReference} onChange={e=>change('gstReference',e.target.value.toUpperCase())} title="Enter a valid 15-character GSTIN"/></label>
   <label className="partner-wide">Tell us about your business<textarea required minLength={10} maxLength={1500} rows={4} placeholder="Business type, products of interest, expected order quantities and service area" value={values.about} onChange={e=>change('about',e.target.value)}/></label>
   {!auth.customer&&<label>Create password<input type="password" required minLength={12} maxLength={128} value={values.password} onChange={e=>change('password',e.target.value)} autoComplete="new-password"/><small>Use at least 12 characters. Use this password to check your application later.</small></label>}
   {supplier&&<div className="partner-wide"><h3>Supplier onboarding & lab compliance</h3><p>Enter facility identity, accreditation references and technical lead details. Attach supporting certificates below for manual review.</p>{facilityFields.map(([key,label,max,type])=><label key={key}>{label}<input required type={type||'text'} maxLength={max} value={facility[key]||''} onChange={event=>{setFacility(current=>({...current,[key]:event.target.value}));pending.current=null}}/></label>)}</div>}
   <label className="partner-wide">Business / shop photos (optional)<input type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={event=>chooseFiles(event,'photo')}/><small>Up to 3 photos; JPEG, PNG or WebP; 5 MB each.</small></label>
   <label className="partner-wide">Supporting documents (optional)<input type="file" multiple accept="application/pdf,image/jpeg,image/png,image/webp" onChange={event=>chooseFiles(event,'document')}/><small>GST certificate, business registration, ISO/GMP certificates or lab compliance evidence. Up to 3 PDF or image files; 10 MB each. Only you and admin can access your uploads.</small></label>
  </fieldset>
  {progress&&<p role="status">{progress}</p>}
  {error&&<p className="partner-error" role="alert">{error}</p>}
  <button className="partner-primary" disabled={busy}>{busy?'Submitting application…':supplier?'Submit supplier application →':'Submit wholesale application →'}</button>
 </form>
}
