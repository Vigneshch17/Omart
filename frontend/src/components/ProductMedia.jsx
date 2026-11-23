import {useEffect,useState} from 'react';
import ProductImage from './ProductImage';
import {safeImage} from '../api/catalog';
import {safeVideo} from '../../../product-contract.mjs';

export default function ProductMedia({product}){
 const photos=[...new Set([product.imageUrl,...(product.imageUrls||[])].filter(url=>safeImage(url)))].slice(0,3);
 const [selected,setSelected]=useState(0),[failed,setFailed]=useState(false),src=safeVideo(product.videoUrl);
 const signature=photos.join('|');
 useEffect(()=>{setSelected(0);setFailed(false)},[product.id,signature,src]);
 return <><div className="gallery-frame">{selected==='video'&&src?<div className="product-video"><video key={src} controls playsInline preload="metadata" aria-label={product.name+' product video'} onError={()=>setFailed(true)}><source src={src}/></video>{failed&&<p role="alert">This video could not be played. Please try again later or view the product photos.</p>}</div>:<><ProductImage product={{...product,imageUrl:photos[selected]||product.imageUrl}} className="art" eager/><span className="category-tag">{product.badge||product.category}</span></>}</div>{(photos.length>1||src)&&<div className="product-media-switch" aria-label="Product photos and video">{photos.map((url,index)=><button type="button" key={url} aria-pressed={selected===index} aria-label={'View photo '+(index+1)} onClick={()=>setSelected(index)}><img src={safeImage(url)} alt="" width="52" height="52" loading="lazy"/>Photo {index+1}</button>)}{src&&<button type="button" aria-pressed={selected==='video'} onClick={()=>setSelected('video')}>▶ Product video</button>}</div>}</>;
}
