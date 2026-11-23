import {ReviewPhotoEditor,ReviewPhotoGallery,readPhoto} from './ReviewPhotos';
import {useEffect,useState} from 'react';
import {useAuth} from '../state/AuthContext';

async function request(productId,body,signal){
 const response=await fetch(`/api/v1/products/${productId}/reviews`,{credentials:'same-origin',cache:'no-store',signal,...(body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})});
 let result;try{result=await response.json()}catch{throw new Error('Reviews are unavailable. Please try again later.')}
 if(!response.ok)throw new Error(result.error||'Could not load reviews.');return result;
}
export default function ProductReviews({productId,offline=false}){
 const auth=useAuth(),[data,setData]=useState(null),[rating,setRating]=useState('5'),[comment,setComment]=useState(''),[error,setError]=useState(''),[notice,setNotice]=useState(''),[busy,setBusy]=useState(false),[attempt,setAttempt]=useState(0),[loaded,setLoaded]=useState(false),[photos,setPhotos]=useState([]),[files,setFiles]=useState([]);
 useEffect(()=>{
  const controller=new AbortController();setData(null);setLoaded(false);setError('');setNotice('');setRating('5');setComment('');setPhotos([]);setFiles([]);
  if(offline){setError('Connect to the internet to read and write reviews.');return()=>controller.abort()}
  request(productId,null,controller.signal).then(result=>{setData(result);setLoaded(true);if(result.mine?.id){setRating(String(result.mine.rating));setComment(result.mine.comment);setPhotos(result.mine.photos||[])}}).catch(error=>{if(error.name!=='AbortError')setError(error.message)});
  return()=>controller.abort();
 },[productId,auth.customer?.id,attempt,offline]);
 async function submit(event){event.preventDefault();if(busy||offline||!loaded)return;setBusy(true);setError('');setNotice('');try{
  const newPhotos=await Promise.all(files.map(readPhoto));const saved=await request(productId,{rating:Number(rating),comment,photos,newPhotos});setPhotos(saved.photos||[]);setFiles([]);
  setData(previous=>{if(!previous)return previous;const mine=previous.mine?.id;return {...previous,mine:saved,reviews:[saved,...previous.reviews.filter(r=>r.id!==saved.id)].slice(0,50),count:previous.count+(mine?0:1),average:(previous.average*previous.count-(mine?previous.mine.rating:0)+saved.rating)/(previous.count+(mine?0:1))}});
  setNotice('Your review has been saved.');window.dispatchEvent(new Event('omart-catalog-updated'));
 }catch(error){setError(error.message)}finally{setBusy(false)}}
 return <section className="product-reviews spec-panel" aria-labelledby="reviewsTitle"><div className="eyebrow">FROM OUR CUSTOMERS</div><h2 id="reviewsTitle">Customer reviews</h2>
  {data&&<p className="review-summary">{data.count?`${data.average.toFixed(1)} / 5 · ${data.count} review${data.count===1?'':'s'}`:'No reviews yet. Be the first to share your experience.'}</p>}
  {!data&&!error&&<p role="status">Loading reviews…</p>}{error&&<p role="alert">{error} {!loaded&&!offline&&<button type="button" onClick={()=>setAttempt(n=>n+1)}>Retry reviews</button>}</p>}
  {auth.loading?<p>Checking your customer session…</p>:auth.customer&&data&&!data.canReview?<p>You can review this product and add photos after an order placed with your account is marked Delivered.</p>:auth.customer?<form className="review-form" onSubmit={submit}><h3>{data?.mine?.id?'Edit your review':'Write a review'}</h3><p>Posting as {auth.customer.name}. Your name and review will be public.</p><fieldset disabled={busy||offline||!loaded}><label>Rating<select value={rating} onChange={event=>setRating(event.target.value)} required>{[5,4,3,2,1].map(n=><option key={n} value={n}>{n} {n===1?'star':'stars'}</option>)}</select></label><label>Your review<textarea value={comment} onChange={event=>setComment(event.target.value)} minLength={3} maxLength={2000} rows={4} required placeholder="Tell other customers about your experience"/></label><ReviewPhotoEditor photos={photos} files={files} setPhotos={setPhotos} setFiles={setFiles} onError={setError}/><small>{comment.length} / 2,000 characters · One review per customer per product.</small><button className="primary" type="submit">{busy?'Saving…':data?.mine?.id?'Update review':'Post review'}</button></fieldset></form>:<p><a href="/store/?account=login">Sign in</a> to write a review. After signing in, return to this product page.</p>}
  {notice&&<p role="status">{notice}</p>}<div className="review-list">{data?.reviews.map(review=><article key={review.id}><div><strong>{review.author}{review.verifiedPurchase&&<small className="review-verified">Received product · Verified purchase</small>}</strong><span aria-label={`${review.rating} out of 5 stars`}>{'★'.repeat(review.rating)}{'☆'.repeat(5-review.rating)}</span></div><time dateTime={review.updatedAt}>{new Date(review.updatedAt).toLocaleDateString('en-IN')}</time><p>{review.comment}</p><ReviewPhotoGallery photos={review.photos}/></article>)}</div>{data?.count>50&&<small>Showing the 50 most recently updated reviews.</small>}
 </section>;
}
