/* Shared video uploader for the original admin and homepage inventory editors. */
(()=>{
 const form=document.querySelector('#productForm'),url=form?.querySelector('[data-product-video-url]'),file=form?.querySelector('[data-product-video-file]');
 if(!form||!url||!file)return;
 const preview=form.querySelector('[data-product-video-preview]'),status=form.querySelector('[data-product-video-status]'),remove=form.querySelector('[data-remove-product-video]');
 const safe=value=>{try{const parsed=new URL(value,document.baseURI);return value&&['http:','https:'].includes(parsed.protocol)&&!parsed.username&&!parsed.password&&/\.(mp4|webm)$/i.test(parsed.pathname)}catch{return false}};
 function refresh(){preview.pause();preview.hidden=!safe(url.value);if(!preview.hidden)preview.src=url.value;else preview.removeAttribute('src');preview.load();remove.hidden=!url.value}
 window.OMartVideoUpload={reset(){file.value='';status.textContent='';refresh()}};
 url.addEventListener('input',refresh);remove.addEventListener('click',()=>{url.value='';refresh();status.textContent='Video removed from this product. Save to publish the change.'});
 file.addEventListener('change',async()=>{
  const selected=file.files[0];if(!selected)return;
  status.setAttribute('role','status');status.textContent='';
  if(!/\.(mp4|webm)$/i.test(selected.name)||selected.size>50*1024*1024){status.setAttribute('role','alert');status.textContent='Choose an MP4 or WebM video of up to 50 MB.';file.value='';return}
  form.dataset.videoUploading='true';file.disabled=true;url.readOnly=true;remove.disabled=true;
  const submit=form.querySelector('[type=submit]'),wasDisabled=submit.disabled;submit.disabled=true;
  status.textContent='Uploading video… Keep this editor open.';
  try{
   const response=await fetch('/api/v1/admin/product-videos',{method:'POST',credentials:'same-origin',headers:{'Content-Type':selected.name.toLowerCase().endsWith('.webm')?'video/webm':'video/mp4'},body:selected});
   let result;try{result=await response.json()}catch{throw new Error('Uploads require the OMart server. Open http://localhost:3000/admin.html.')}
   if(!response.ok)throw new Error(result.error||'Could not upload this video.');url.value=result.url;refresh();status.textContent='Video uploaded. Save the product to publish it.';
  }catch(error){status.setAttribute('role','alert');status.textContent=error.message}
  finally{delete form.dataset.videoUploading;file.disabled=false;url.readOnly=false;remove.disabled=false;submit.disabled=wasDisabled;file.value=''}
 });
 form.addEventListener('submit',event=>{if(form.dataset.videoUploading){event.preventDefault();event.stopImmediatePropagation()}},true);
 form.closest('dialog')?.addEventListener('cancel',event=>{if(form.dataset.videoUploading)event.preventDefault()});
 preview.addEventListener('error',()=>{if(url.value){status.setAttribute('role','alert');status.textContent='This video could not be previewed. Check its path and browser compatibility.'}});
})();
