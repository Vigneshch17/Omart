import test from 'node:test';
import assert from 'node:assert/strict';
import {vendorProductFields,checkVendorAttachments,requireVendor,vendorAssetView} from '../vendor-product-contract.mjs';
import {vendorAssetPath} from '../vendor-assets.mjs';
const body={name:'Coconut oil',category:'Oils',description:'Cold pressed coconut oil.',process:'Press, filter and pack at low temperature.',assetIds:[]};
test('vendors edit product process and details without supplying identity or approval',()=>{
 const fields=vendorProductFields({...body,name:' Coconut oil ',status:'Approved',partnerId:'other'});assert.equal(fields.name,'Coconut oil');assert.equal(fields.process,body.process);assert.ok(!('status' in fields));assert.ok(!('partnerId' in fields));
 for(const change of [{process:''},{name:' '},{description:'x'.repeat(4001)},{assetIds:['not-an-id']},{assetIds:['a'.repeat(32),'a'.repeat(32)]}])assert.throws(()=>vendorProductFields({...body,...change}));
});
test('vendor files have ownership and category limits and expose only authenticated URLs',()=>{
 const asset={id:'a'.repeat(32),kind:'photo',partnerId:'V1',filename:'a'.repeat(32)+'.jpg',name:'photo.jpg',contentType:'image/jpeg',bytes:100,createdAt:'now'};
 assert.doesNotThrow(()=>checkVendorAttachments([asset],'V1'));assert.throws(()=>checkVendorAttachments([asset],'V2'));assert.throws(()=>checkVendorAttachments([null],'V1'));assert.throws(()=>checkVendorAttachments(Array.from({length:7},()=>asset),'V1'));
 const view=vendorAssetView(asset);assert.equal(view.url,'/api/v1/vendor-assets/'+asset.id);assert.ok(!('filename' in view));assert.ok(!('partnerId' in view));
 for(const filename of ['../secret.pdf','C:/private.pdf','a'.repeat(32)+'.html'])assert.throws(()=>vendorAssetPath('C:/OMart',filename));
});
test('suspended vendors and other stakeholder roles cannot manage vendor entries',()=>{
 assert.doesNotThrow(()=>requireVendor({role:'supplier',status:'Approved'}));assert.doesNotThrow(()=>requireVendor({role:'supplier',status:'Pending'}));
 for(const partner of [null,{role:'wholesaler',status:'Approved'},{role:'supplier',status:'Suspended'},{role:'supplier',status:'Declined'}])assert.throws(()=>requireVendor(partner),error=>error.status===403);
});
