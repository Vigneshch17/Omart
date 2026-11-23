// Shared server-side catalog contract. Existing public field names and IDs remain stable.
export const detailLimits = Object.freeze({name:100, category:60, sku:40, emoji:12, imageUrl:1000, videoUrl:1000, summary:300, productGroup:100, barcode:60, shelfLife:100, ingredients:2000, storage:1000, origin:200, packQuantity:100, description:4000, badge:60, supplierProposalId:60});
const numeric = value => (typeof value === 'number' || typeof value === 'string' && value.trim() !== '') && Number.isFinite(Number(value));
function validDate(value) { return value === undefined || value === '' || typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().slice(0,10) === value; }
function validImage(value) { if (!value) return true; try { const url = new URL(value, 'https://omart.invalid/'); return ['http:','https:'].includes(url.protocol); } catch { return false; } }
export function validateProducts(list) {
  if (!Array.isArray(list) || list.length > 500) return 'Catalog must contain at most 500 products.';
  const ids = new Set(), skus = new Set();
  for (const [index,p] of list.entries()) {
    const prefix = `Product ${index + 1}: `;
    if (!p || typeof p !== 'object' || Array.isArray(p)) return prefix + 'invalid product.';
    for (const key of ['name','category','sku']) if (typeof p[key] !== 'string' || !p[key].trim()) return prefix + `${key} is required.`;
    for (const [key,max] of Object.entries(detailLimits)) if (p[key] !== undefined && (typeof p[key] !== 'string' || p[key].length > max)) return prefix + `${key} must be text of at most ${max} characters.`;
    if (p.bestseller !== undefined && typeof p.bestseller !== 'boolean') return prefix + 'bestseller must be a checkbox value.';
    if (!numeric(p.id) || !Number.isSafeInteger(Number(p.id)) || Number(p.id) < 1 || ids.has(Number(p.id))) return prefix + 'ID must be a unique positive integer.';
    const sku = p.sku.trim().toLowerCase(); if (skus.has(sku)) return prefix + 'SKU is already in use.';
    ids.add(Number(p.id)); skus.add(sku);
    if (!numeric(p.price) || !Number.isSafeInteger(Number(p.price)) || Number(p.price) <= 0) return prefix + 'selling price must be a positive whole rupee amount.';
    if (p.mrp !== undefined && (!numeric(p.mrp) || Number(p.mrp) < Number(p.price))) return prefix + 'MRP must be greater than or equal to selling price.';
    if (p.discountPercent !== undefined && (!numeric(p.discountPercent) || !Number.isInteger(Number(p.discountPercent)) || Number(p.discountPercent) < 0 || Number(p.discountPercent) > 99)) return prefix + 'Product discount must be a whole percentage from 0 to 99.';
    for (const key of ['quantity','lowStockThreshold']) if ((key === 'quantity' || p[key] !== undefined) && (!numeric(p[key]) || !Number.isSafeInteger(Number(p[key])) || Number(p[key]) < 0)) return prefix + `${key} must be a non-negative integer.`;
    if (!validDate(p.mfgDate) || !validDate(p.expDate) || p.mfgDate && p.expDate && p.expDate < p.mfgDate) return prefix + 'manufacturing and expiry dates are invalid.';
    if (p.videoUrl && !safeVideo(p.videoUrl)) return prefix + 'video must be an HTTP(S) MP4 or WebM URL or local path.';
    if(p.imageUrls!==undefined&&(!Array.isArray(p.imageUrls)||p.imageUrls.length>3||p.imageUrls.some(url=>typeof url!=='string'||!url||url.length>1000||!validImage(url))||new Set([p.imageUrl,...p.imageUrls].filter(Boolean)).size>3))return prefix+'Choose at most 3 valid product images.';
    if (!validImage(p.imageUrl)) return prefix + 'image must use an HTTP(S) URL or relative path.';
  }
  return null;
}
export function normalizeProduct(item) {
  const p = {id:Number(item.id), name:item.name.trim(), category:item.category.trim(), sku:item.sku.trim(), quantity:Number(item.quantity), price:Number(item.price), mrp:Number(item.mrp ?? item.price), lowStockThreshold:Number(item.lowStockThreshold ?? 10)};
  p.imageUrls = [...new Set([item.imageUrl,...(item.imageUrls||[])].filter(Boolean))];
  p.imageUrl = p.imageUrls[0] || '';
  p.bestseller = item.bestseller === true;
  if (item.discountPercent !== undefined) p.discountPercent = Number(item.discountPercent);
  for (const key of Object.keys(detailLimits)) if (!['name','category','sku'].includes(key)) p[key] = (key === 'imageUrl' ? p.imageUrls[0] : item[key]) || (key === 'emoji' ? '🌿' : '');
  p.mfgDate = item.mfgDate || ''; p.expDate = item.expDate || '';
  return p;
}

export function safeVideo(value) {
 if(typeof value!=='string'||!value.trim())return '';
 try{const url=new URL(value,'https://omart.invalid');if(url.username||url.password||!['https:','http:'].includes(url.protocol)||! /\.(mp4|webm)$/i.test(url.pathname))return '';return value.trim()}catch{return ''}
}
export function reviewFields(body) {
 if(!Number.isInteger(body?.rating)||body.rating<1||body.rating>5)throw new Error('Choose a rating from 1 to 5.');
 if(typeof body?.comment!=='string'||body.comment.trim().length<3||body.comment.trim().length>2000)throw new Error('Write a review between 3 and 2,000 characters.');
 const photos=body.photos??[];
 if(!Array.isArray(photos)||photos.length>3||new Set(photos).size!==photos.length||photos.some(url=>typeof url!=='string'||!/^\/media\/reviews\/[a-f0-9]{32}\.jpg$/.test(url)))throw new Error('Choose up to 3 uploaded review photos.');
 return {rating:body.rating,comment:body.comment.trim(),photos};
}
export function publicReview({id,productId,author,rating,comment,createdAt,updatedAt,photos=[],verifiedPurchase=false}){return {id,productId,author,rating,comment,createdAt,updatedAt,photos,verifiedPurchase}}
