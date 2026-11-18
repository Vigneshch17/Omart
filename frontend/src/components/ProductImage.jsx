import {useEffect,useState} from 'react';
import {safeImage} from '../api/catalog';
export default function ProductImage({product,className='',eager=false}){const src=safeImage(product.imageUrl),[failed,setFailed]=useState(false);useEffect(()=>setFailed(false),[src]);return <div className={className+(!src||failed?' placeholder-art':'')}>{src&&!failed?<img src={src} alt={product.name} loading={eager?'eager':'lazy'} decoding="async" onError={()=>setFailed(true)}/>:<span role="img" aria-label={product.name}>{product.emoji||'🌿'}</span>}</div>}
