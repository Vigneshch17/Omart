import {useState} from 'react';
import ProductImage from './ProductImage';
import {safeVideo} from '../../../product-contract.mjs';

export default function ProductMedia({product}){
 const [selected,setSelected]=useState('photo'),[failed,setFailed]=useState(false),src=safeVideo(product.videoUrl);
 return <><div className="gallery-frame">{selected==='video'&&src?<div className="product-video"><video key={src} controls playsInline preload="metadata" aria-label={product.name+' product video'} onError={()=>setFailed(true)}><source src={src}/></video>{failed&&<p role="alert">This video could not be played. Please try again later or view the product photo.</p>}</div>:<><ProductImage product={product} className="art" eager/><span className="category-tag">{product.badge||product.category}</span></>}</div>{src&&<div className="product-media-switch" aria-label="Product photos and video"><button type="button" aria-pressed={selected==='photo'} onClick={()=>setSelected('photo')}>Photo</button><button type="button" aria-pressed={selected==='video'} onClick={()=>setSelected('video')}>▶ Product video</button></div>}</>;
}
