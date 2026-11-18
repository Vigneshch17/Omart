export const VENDOR_ATTACHMENT_LIMITS=Object.freeze({photo:6,video:2,document:5});
export function requireVendor(partner){if(partner?.role!=='supplier'||!['Pending','Approved'].includes(partner.status))throw Object.assign(new Error('Active Vendor login is required.'),{status:403})}
function text(value,label,max,required=false){if(value!==undefined&&typeof value!=='string')throw new Error(label+' must be text.');const result=(value||'').trim();if(result.length>max||required&&result.length<2)throw new Error(`Enter ${label} (up to ${max} characters).`);return result}
export function vendorProductFields(body){
 const result={name:text(body.name,'product name',100,true),category:text(body.category,'category',60,true),packQuantity:text(body.packQuantity,'pack quantity',100),description:text(body.description,'product description',4000,true),process:text(body.process,'production / manufacturing process',4000,true),ingredients:text(body.ingredients,'ingredients',2000),origin:text(body.origin,'origin',200),licenseReference:text(body.licenseReference,'licence reference',200)};
 if(!Array.isArray(body.assetIds)||body.assetIds.length>13||new Set(body.assetIds).size!==body.assetIds.length||body.assetIds.some(id=>typeof id!=='string'||! /^[a-f0-9]{32}$/.test(id)))throw new Error('Choose valid uploaded photos, videos and documents.');
 result.assetIds=[...body.assetIds];return result;
}
export function checkVendorAttachments(assets,partnerId){
 for(const asset of assets)if(!asset||asset.partnerId!==partnerId||!Object.hasOwn(VENDOR_ATTACHMENT_LIMITS,asset.kind))throw new Error('Only your own uploaded files can be attached.');
 for(const [kind,max]of Object.entries(VENDOR_ATTACHMENT_LIMITS))if(assets.filter(asset=>asset.kind===kind).length>max)throw new Error(`Attach at most ${max} ${kind==='photo'?'photos':kind==='video'?'videos':'licences / documents'} per product.`);
}
export function vendorAssetView({id,kind,name,contentType,bytes,createdAt}){return {id,kind,name,contentType,bytes,createdAt,url:'/api/v1/vendor-assets/'+id}}
