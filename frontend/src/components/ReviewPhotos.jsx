import {useEffect,useState} from 'react';

export function validatePhotoFiles(files,count){
 if(count+files.length>3)throw new Error('Attach up to 3 photos per review.');
 if(files.some(file=>!['image/jpeg','image/png','image/webp'].includes(file.type)))throw new Error('Choose JPEG, PNG or WebP photos.');
 if(files.some(file=>file.size>5*1024*1024))throw new Error('Each photo must be 5 MB or smaller.');
}
export function readPhoto(file){return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(new Error('A photo could not be read. Please select it again.'));reader.readAsDataURL(file)})}

export function ReviewPhotoEditor({photos,files,setPhotos,setFiles,onError}){
 const [previews,setPreviews]=useState([]);
 useEffect(()=>{const urls=files.map(file=>URL.createObjectURL(file));setPreviews(urls);return()=>urls.forEach(url=>URL.revokeObjectURL(url))},[files]);
 function choose(event){const selected=Array.from(event.target.files||[]);try{validatePhotoFiles(selected,photos.length+files.length);setFiles(previous=>[...previous,...selected]);onError('')}catch(error){onError(error.message)}event.target.value=''}
 return <div className="review-photo-editor"><label>Photos of your received product (optional)<input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={choose}/></label><small>Add up to 3 photos · JPEG, PNG or WebP · 5 MB per photo. Photos will be public.</small><div className="review-photo-previews">{photos.map((url,index)=><div key={url}><img src={url} alt={`Attached review photo ${index+1}`}/><button type="button" onClick={()=>setPhotos(previous=>previous.filter(value=>value!==url))}>Remove photo {index+1}</button></div>)}{files.map((file,index)=><div key={index}><img src={previews[index]} alt={`Selected review photo ${photos.length+index+1}`}/><button type="button" onClick={()=>setFiles(previous=>previous.filter((_,i)=>i!==index))}>Remove photo {photos.length+index+1}</button></div>)}</div></div>;
}
export function ReviewPhotoGallery({photos=[]}){return photos.length>0&&<div className="review-photos">{photos.map((url,index)=><a href={url} key={url} target="_blank" rel="noopener noreferrer"><img src={url} alt={`Customer review photo ${index+1}`} loading="lazy"/></a>)}</div>}
