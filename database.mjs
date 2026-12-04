import {cartRecord,cartAfterOrder,abandonedCartView} from './abandoned-cart.mjs';
import {verificationChallenge,verificationMatches} from './email-verification.mjs';
import {requireVendor,vendorProductFields,checkVendorAttachments,vendorAssetView} from './vendor-product-contract.mjs';
import {marginRule,marginRuleId,partnerCommission} from './partner-margin.mjs';
import {supplierFacility,requireSupplier,supplierLedger,supplierContract} from './supplier-contract.mjs';
import {dealerProfile,wholesaleLedger,requireDealer} from './wholesale-pricing.mjs';
import {validateStoreState} from './storage-state.mjs';
import {partnerReview,publicPartner,publicPartnerRequest} from './partner-contract.mjs';
import {summarizeAdmin} from './admin-summary.mjs';
import {canTransition} from './order-status.mjs';
import {normalizeProduct,validateProducts,reviewFields,publicReview} from './product-contract.mjs';
import {readFile,writeFile,rename,unlink,mkdir,access,open} from 'node:fs/promises';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {randomBytes,createHash} from 'node:crypto';
const root=resolve(fileURLToPath(new URL('.',import.meta.url)));let dataDirectory=resolve(root,'data'),productsFile=resolve(dataDirectory,'products.json'),stateFile=resolve(dataDirectory,'store.json'),databaseConnection=null;
let customerCarts,localCustomerCarts=[],vendorProducts,vendorAssets,localVendorProducts=[],localVendorAssets=[],marginRules,localMarginRules=[],reviews,localReviews=[],products,orders,partners,partnerRequests,customers,localProducts=[],localOrders=[],localPartners=[],localPartnerRequests=[],localCustomers=[],queue=Promise.resolve();
function serialize(task){const next=queue.then(task);queue=next.catch(()=>{});return next}
async function saveVerificationChange(account,changes){
 if(customers){const result=await customers.updateOne({id:account.id,status:'PendingVerification','emailVerification.nonce':account.emailVerification.nonce,'emailVerification.attempts':account.emailVerification.attempts},{$set:changes});return Boolean(result.matchedCount)}
 await persistLocal(localProducts,localOrders,localPartners,localPartnerRequests,localCustomers.map(row=>row.id===account.id?{...row,...changes}:row));return true;
}
export async function renewEmailVerification(email,secret){return serialize(async()=>{
 const account=await findCustomerByEmail(email);if(account?.status!=='PendingVerification')return null;
 const challenge=verificationChallenge(account.id,secret,account.emailVerification);
 if(!await saveVerificationChange(account,{emailVerification:challenge.record}))throw Object.assign(new Error('Another code was requested. Please try again.'),{status:409});
 return {id:account.id,name:account.name,email:account.email,code:challenge.code};
})}
export async function verifyCustomerEmail(email,code,secret){return serialize(async()=>{
 const account=await findCustomerByEmail(email);if(account?.status!=='PendingVerification'||!account.emailVerification)return false;
 const matches=verificationMatches(account.id,code,account.emailVerification,secret);
 if(!matches){await saveVerificationChange(account,{emailVerification:{...account.emailVerification,attempts:Math.min(5,account.emailVerification.attempts+1)}});return false}
 return saveVerificationChange(account,{status:'Active',emailVerifiedAt:new Date().toISOString(),emailVerification:null,welcomeEmail:{status:'pending',attempts:0,nextAttemptAt:new Date().toISOString()}});
})}
async function saveLoginChallenge(account,changes){
 if(customers){const previous=account.emailLoginVerification;const result=await customers.updateOne({id:account.id,status:'Active','emailLoginVerification.nonce':previous?.nonce??null,'emailLoginVerification.attempts':previous?.attempts??null,'emailLoginVerification.usedAt':previous?.usedAt??null},{$set:changes});return Boolean(result.matchedCount)}
 await persistLocal(localProducts,localOrders,localPartners,localPartnerRequests,localCustomers.map(row=>row.id===account.id?{...row,...changes}:row));return true;
}
export async function requestCustomerLoginCode(email,secret){return serialize(async()=>{
 const account=await findCustomerByEmail(email);if(account?.status!=='Active')return null;
 const challenge=verificationChallenge(account.id,secret+':email-login',account.emailLoginVerification);
 if(!await saveLoginChallenge(account,{emailLoginVerification:challenge.record}))throw Object.assign(new Error('Another code was requested. Please try again.'),{status:409});
 return {id:account.id,name:account.name,email:account.email,code:challenge.code};
})}
export async function verifyCustomerLoginCode(email,code,secret){return serialize(async()=>{
 const account=await findCustomerByEmail(email),record=account?.emailLoginVerification;
 if(account?.status!=='Active'||!record||record.usedAt)return null;
 const valid=verificationMatches(account.id,code,record,secret+':email-login');
 if(!await saveLoginChallenge(account,{emailLoginVerification:{...record,attempts:Math.min(5,record.attempts+1),...(valid?{usedAt:new Date().toISOString()}:{})}}))return null;
 return valid?account:null;
})}
export async function claimWelcomeEmail(){return serialize(async()=>{
 const now=new Date().toISOString(),lease=randomBytes(16).toString('hex'),until=new Date(Date.now()+120000).toISOString();
 const query={status:'Active','welcomeEmail.status':{$in:['pending','sending']},'welcomeEmail.attempts':{$lt:5},'welcomeEmail.nextAttemptAt':{$lte:now}};
 if(customers)return customers.findOneAndUpdate(query,{$set:{'welcomeEmail.status':'sending','welcomeEmail.lease':lease,'welcomeEmail.nextAttemptAt':until},$inc:{'welcomeEmail.attempts':1}},{returnDocument:'after',projection:{_id:0,id:1,name:1,email:1,welcomeEmail:1}});
 const row=localCustomers.find(c=>c.status==='Active'&&['pending','sending'].includes(c.welcomeEmail?.status)&&c.welcomeEmail.attempts<5&&c.welcomeEmail.nextAttemptAt<=now);if(!row)return null;
 const welcomeEmail={...row.welcomeEmail,status:'sending',lease,nextAttemptAt:until,attempts:row.welcomeEmail.attempts+1};
 await persistLocal(localProducts,localOrders,localPartners,localPartnerRequests,localCustomers.map(c=>c.id===row.id?{...c,welcomeEmail}:c));return {id:row.id,name:row.name,email:row.email,welcomeEmail};
})}
export async function completeWelcomeEmail(customer,sent){return serialize(async()=>{
 const exhausted=customer.welcomeEmail.attempts>=5;
 const welcomeEmail={...customer.welcomeEmail,status:sent?'sent':exhausted?'failed':'pending',nextAttemptAt:new Date(Date.now()+Math.min(3600000,60000*2**customer.welcomeEmail.attempts)).toISOString(),...(sent?{sentAt:new Date().toISOString()}:{})};delete welcomeEmail.lease;
 if(customers){await customers.updateOne({id:customer.id,'welcomeEmail.lease':customer.welcomeEmail.lease},{$set:{welcomeEmail}});return}
 await persistLocal(localProducts,localOrders,localPartners,localPartnerRequests,localCustomers.map(c=>c.id===customer.id&&c.welcomeEmail?.lease===customer.welcomeEmail.lease?{...c,welcomeEmail}:c));
})}
export async function getStaffCredentials(){return databaseConnection?await databaseConnection.collection('staffCredentials').find({},{projection:{_id:0}}).toArray():Object.entries(await readJson(resolve(dataDirectory,'staff-credentials.json'),{})).map(([role,record])=>({role,...record}))}
export async function saveStaffCredential(role,passwordHash){
 if(!['delivery','media'].includes(role))throw new Error('Unknown staff role.');
 return serialize(async()=>{const record={passwordHash,updatedAt:new Date().toISOString()};if(databaseConnection){await databaseConnection.collection('staffCredentials').updateOne({_id:role},{$set:{role,...record}},{upsert:true});return}const path=resolve(dataDirectory,'staff-credentials.json'),records=await readJson(path,{});await atomicWrite(path,{...records,[role]:record})});
}
async function readJson(path,fallback){try{return JSON.parse(await readFile(path,'utf8'))}catch(error){if(error.code==='ENOENT')return fallback;throw error}}
async function atomicWrite(path,value){const temporary=path+'.'+randomBytes(6).toString('hex')+'.tmp';let handle;try{handle=await open(temporary,'wx',0o600);await handle.writeFile(JSON.stringify(value,null,2)+'\n','utf8');await handle.sync();await handle.close();handle=null;await rename(temporary,path)}catch(error){await handle?.close().catch(()=>{});await unlink(temporary).catch(()=>{});throw error}}
async function persistLocal(nextProducts,nextOrders,nextPartners=localPartners,nextRequests=localPartnerRequests,nextCustomers=localCustomers,nextReviews=localReviews,nextMarginRules=localMarginRules,nextVendorProducts=localVendorProducts,nextVendorAssets=localVendorAssets,nextCustomerCarts=localCustomerCarts){await atomicWrite(stateFile,{version:3,products:nextProducts,orders:nextOrders,partners:nextPartners,partnerRequests:nextRequests,customers:nextCustomers,reviews:nextReviews,partnerMarginRules:nextMarginRules,vendorProducts:nextVendorProducts,vendorAssets:nextVendorAssets,customerCarts:nextCustomerCarts});localCustomerCarts=nextCustomerCarts;localVendorProducts=nextVendorProducts;localVendorAssets=nextVendorAssets;localMarginRules=nextMarginRules;localReviews=nextReviews;localProducts=nextProducts;localOrders=nextOrders;localPartners=nextPartners;localPartnerRequests=nextRequests;localCustomers=nextCustomers;try{await atomicWrite(productsFile,nextProducts)}catch(error){console.warn('Catalog preview snapshot could not be updated:',error.code)}}
export async function initializeDatabase(db,seedProducts,options={}){
 dataDirectory=resolve(options.dataDir||process.env.OMART_DATA_DIR||resolve(root,'data'));productsFile=resolve(dataDirectory,'products.json');stateFile=resolve(dataDirectory,'store.json');databaseConnection=db;await mkdir(dataDirectory,{recursive:true,mode:0o700});
 if(!db){const state=await readJson(stateFile,null);if(state!==null)validateStoreState(state);const legacy=state?.products??await readJson(productsFile,null);const initial=legacy??seedProducts??[];const error=validateProducts(initial);if(error)throw new Error('Invalid local catalog: '+error);localProducts=initial.map(normalizeProduct);localOrders=Array.isArray(state?.orders)?state.orders:[];localPartners=Array.isArray(state?.partners)?state.partners:[];localPartnerRequests=Array.isArray(state?.partnerRequests)?state.partnerRequests:[];localCustomers=Array.isArray(state?.customers)?state.customers:[];localCustomerCarts=state?.customerCarts||[];customerCarts=null;localVendorProducts=state?.vendorProducts||[];localVendorAssets=state?.vendorAssets||[];vendorProducts=null;vendorAssets=null;localMarginRules=state?.partnerMarginRules||[];marginRules=null;localReviews=state?.reviews||[];reviews=null;products=null;orders=null;partners=null;partnerRequests=null;customers=null;return}
 customerCarts=db.collection('customerCarts');await customerCarts.createIndex({id:1},{unique:true});vendorProducts=db.collection('vendorProducts');vendorAssets=db.collection('vendorAssets');await vendorProducts.createIndex({id:1},{unique:true});await vendorProducts.createIndex({partnerId:1,requestKey:1},{unique:true});await vendorAssets.createIndex({id:1},{unique:true});marginRules=db.collection('partnerMarginRules');await marginRules.createIndex({id:1},{unique:true});reviews=db.collection('reviews');await reviews.createIndex({productId:1,customerId:1},{unique:true});customers=db.collection('customers');await customers.createIndex({id:1},{unique:true});await customers.createIndex({email:1},{unique:true});partners=db.collection('partners');partnerRequests=db.collection('partnerRequests');await partners.createIndex({id:1},{unique:true});await partners.createIndex({requestKey:1},{unique:true});await partnerRequests.createIndex({id:1},{unique:true});await partnerRequests.createIndex({partnerId:1,requestKey:1},{unique:true});products=db.collection('products');orders=db.collection('orders');await products.createIndex({id:1},{unique:true});await orders.createIndex({id:1},{unique:true});await orders.createIndex({requestKey:1},{unique:true,partialFilterExpression:{requestKey:{$type:'string'}}});
 if(await products.countDocuments()===0){const legacy=await readJson(productsFile,seedProducts||[]);if(legacy.length)await products.insertMany(legacy.map(normalizeProduct))}
}
export async function getProducts(){return products?(await products.find({},{projection:{_id:0}}).sort({id:1}).toArray()).map(normalizeProduct):[...localProducts].sort((a,b)=>a.id-b.id)}
export async function findCustomerCart(customerId){return customerCarts?customerCarts.findOne({id:customerId},{projection:{_id:0}}):localCustomerCarts.find(row=>row.id===customerId)}
export async function saveCustomerCart(customerId,items,expectedVersion){return serialize(async()=>{
 const previous=await findCustomerCart(customerId);if(expectedVersion!==(previous?.version??0))throw Object.assign(new Error('The saved cart changed. Refresh and retry.'),{status:409});const record=cartRecord(previous,customerId,items);if(previous===record)return record;
 if(customerCarts){if(previous){const result=await customerCarts.updateOne({id:customerId,version:previous.version},{$set:record});if(!result.matchedCount)throw Object.assign(new Error('The saved cart changed. Refresh and retry.'),{status:409})}else{try{await customerCarts.insertOne(record)}catch(error){if(error.code===11000)throw Object.assign(new Error('The saved cart changed. Refresh and retry.'),{status:409});throw error}}}
 else await persistLocal(localProducts,localOrders,localPartners,localPartnerRequests,localCustomers,localReviews,localMarginRules,localVendorProducts,localVendorAssets,[...localCustomerCarts.filter(row=>row.id!==customerId),record]);return record;
})}
export async function setCartReminderConsent(customerId,enabled){return serialize(async()=>{
 if(typeof enabled!=='boolean')throw new Error('Choose whether to receive WhatsApp cart reminders.');
 const changes={whatsappCartOptIn:enabled,whatsappCartOptInUpdatedAt:new Date().toISOString()};
 if(customers)await customers.updateOne({id:customerId},{$set:changes});else await persistLocal(localProducts,localOrders,localPartners,localPartnerRequests,localCustomers.map(row=>row.id===customerId?{...row,...changes}:row));return {enabled};
})}
async function reconciledCart(record){
 if(!record||!record.items.length)return record;
 const order=orders?await orders.findOne({customerId:record.customerId,status:{$ne:'Cancelled'},createdAt:{$gte:record.lastActivityAt}},{sort:{createdAt:-1}}):localOrders.filter(row=>row.customerId===record.customerId&&row.status!=='Cancelled'&&row.createdAt>=record.lastActivityAt).sort((a,b)=>b.createdAt.localeCompare(a.createdAt))[0];
 return order&&!cartAfterOrder(record,order).items.length?{...record,status:'Converted'}:record;
}
export async function getAbandonedCartView(id,options){const record=await reconciledCart(await findCustomerCart(id));return record?abandonedCartView(record,await findCustomerById(id),await getProducts(),options):null}
export async function getAbandonedCarts(options){
 const records=customerCarts?await customerCarts.find({'items.0':{$exists:true}},{projection:{_id:0}}).sort({lastActivityAt:-1}).limit(500).toArray():localCustomerCarts.filter(row=>row.items.length).sort((a,b)=>b.lastActivityAt.localeCompare(a.lastActivityAt)).slice(0,500);
 const catalog=await getProducts();return Promise.all(records.map(async record=>abandonedCartView(await reconciledCart(record),await findCustomerById(record.customerId),catalog,options)));
}
export async function updateAbandonedCart(id,body,options){return serialize(async()=>{
 const record=await findCustomerCart(id);if(!record)return null;
 if(body.expectedVersion!==record.version)throw Object.assign(new Error('This cart changed. Refresh before following up.'),{status:409});
 if(!['Followed up','Dismissed'].includes(body.status))throw new Error('Choose Followed up or Dismissed.');
 const view=await getAbandonedCartView(id,options);
 if(!view.abandoned||body.status==='Followed up'&&!view.canFollowUp)throw Object.assign(new Error('This cart is no longer eligible for WhatsApp follow-up.'),{status:409});
 const next={...record,status:body.status,version:record.version+1,followedUpAt:body.status==='Followed up'?new Date().toISOString():null};
 if(customerCarts){const result=await customerCarts.updateOne({id,version:record.version},{$set:next});if(!result.matchedCount)throw Object.assign(new Error('This cart changed. Refresh before following up.'),{status:409})}
 else await persistLocal(localProducts,localOrders,localPartners,localPartnerRequests,localCustomers,localReviews,localMarginRules,localVendorProducts,localVendorAssets,localCustomerCarts.map(row=>row.id===id?next:row));return next;
})}
export async function findVendorAsset(id){return vendorAssets?vendorAssets.findOne({id},{projection:{_id:0}}):localVendorAssets.find(row=>row.id===id)}
export async function registerWholesaleAsset(record){return serialize(async()=>{
 if(record.purpose!=='wholesale-application'||!['photo','document'].includes(record.kind)||!await findCustomerById(record.partnerId))throw new Error('Invalid wholesale application upload.');
 if(vendorAssets)await vendorAssets.insertOne(record);
 else await persistLocal(localProducts,localOrders,localPartners,localPartnerRequests,localCustomers,localReviews,localMarginRules,localVendorProducts,[...localVendorAssets,record]);
 return {id:record.id,name:record.name,kind:record.kind,url:'/api/v1/partners/wholesale/assets/'+record.id};
})}
export async function registerVendorAsset(record){return serialize(async()=>{
 requireVendor(await findPartner(record.partnerId));
 if(vendorAssets)await vendorAssets.insertOne(record);
 else await persistLocal(localProducts,localOrders,localPartners,localPartnerRequests,localCustomers,localReviews,localMarginRules,localVendorProducts,[...localVendorAssets,record]);
 return vendorAssetView(record);
})}
async function decorateVendorProduct(record){const {requestKey,requestHash,_id,...safe}=record;return {...safe,assets:(await Promise.all(record.assetIds.map(findVendorAsset))).filter(Boolean).map(vendorAssetView)}}
export async function getVendorProducts(partnerId){
 const records=vendorProducts?await vendorProducts.find(partnerId?{partnerId}:{},{projection:{_id:0}}).sort({updatedAt:-1}).limit(200).toArray():localVendorProducts.filter(row=>!partnerId||row.partnerId===partnerId).sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt)).slice(0,200);
 return Promise.all(records.map(decorateVendorProduct));
}
export async function saveVendorProduct(partnerId,id,body){return serialize(async()=>{
 const partner=await findPartner(partnerId);requireVendor(partner);const fields=vendorProductFields(body);
 if(!id&&(typeof body.requestKey!=='string'||!/^[-a-zA-Z0-9]{20,100}$/.test(body.requestKey)))throw new Error('A valid save request key is required.');
 const existing=vendorProducts?await vendorProducts.findOne(id?{id,partnerId}:{partnerId,requestKey:body.requestKey},{projection:{_id:0}}):localVendorProducts.find(row=>row.partnerId===partnerId&&(id?row.id===id:row.requestKey===body.requestKey));
 const requestHash=createHash('sha256').update(JSON.stringify(fields)).digest('hex');
 if(!id&&existing){if(existing.requestHash!==requestHash)throw Object.assign(new Error('This request was already saved with different details. Reload your products before editing.'),{status:409});return {record:await decorateVendorProduct(existing),replayed:true}}
 if(id&&!existing)throw Object.assign(new Error('Vendor product not found.'),{status:404});
 if(!Number.isSafeInteger(body.expectedVersion)||body.expectedVersion!==(existing?.version??0))throw Object.assign(new Error('This product changed. Reload it before saving.'),{status:409});
 const assets=await Promise.all(fields.assetIds.map(findVendorAsset));checkVendorAttachments(assets,partnerId);
 const now=new Date().toISOString(),record={...existing,id:existing?.id||'OM-VP-'+randomBytes(12).toString('hex'),partnerId,company:partner.company,...fields,status:'Pending review',reviewNote:existing?.reviewNote||'',version:(existing?.version??0)+1,createdAt:existing?.createdAt||now,updatedAt:now,requestKey:existing?.requestKey||body.requestKey,requestHash};
 if(vendorProducts){if(existing){const result=await vendorProducts.updateOne({id:record.id,partnerId,version:existing.version},{$set:record});if(!result.matchedCount)throw Object.assign(new Error('This product changed. Reload it before saving.'),{status:409})}else await vendorProducts.insertOne(record)}
 else await persistLocal(localProducts,localOrders,localPartners,localPartnerRequests,localCustomers,localReviews,localMarginRules,[...localVendorProducts.filter(row=>row.id!==record.id),record]);
 return {record:await decorateVendorProduct(record),replayed:false};
})}
export async function reviewVendorProduct(id,body){return serialize(async()=>{
 const existing=vendorProducts?await vendorProducts.findOne({id},{projection:{_id:0}}):localVendorProducts.find(row=>row.id===id);if(!existing)return null;
 if(!Number.isSafeInteger(body.expectedVersion)||body.expectedVersion!==existing.version)throw Object.assign(new Error('This product changed. Reload it before reviewing.'),{status:409});
 if(!['Approved','Changes requested'].includes(body.status))throw new Error('Choose Approved or Changes requested.');
 if(typeof body.reviewNote!=='string'||body.reviewNote.length>2000||body.status==='Changes requested'&&body.reviewNote.trim().length<3)throw new Error('Add review feedback (up to 2,000 characters).');
 const changes={status:body.status,reviewNote:body.reviewNote.trim(),version:existing.version+1,updatedAt:new Date().toISOString()};
 if(vendorProducts){const result=await vendorProducts.updateOne({id,version:existing.version},{$set:changes});if(!result.matchedCount)throw Object.assign(new Error('This product changed. Reload it before reviewing.'),{status:409})}
 else await persistLocal(localProducts,localOrders,localPartners,localPartnerRequests,localCustomers,localReviews,localMarginRules,localVendorProducts.map(row=>row.id===id?{...row,...changes}:row));
 return decorateVendorProduct({...existing,...changes});
})}
export async function getPartnerMarginRules(){return marginRules?marginRules.find({},{projection:{_id:0}}).sort({id:1}).toArray():[...localMarginRules].sort((a,b)=>a.id.localeCompare(b.id))}
export async function getPartnerCommission(quote,partnerId){return partnerCommission(quote,await getPartnerMarginRules(),partnerId)}
export async function savePartnerMarginRule(body){return serialize(async()=>{
 const fields=marginRule(body),catalog=await getProducts();
 if(!catalog.some(p=>p.id===fields.productId))throw new Error('This product is no longer available.');
 if(fields.partnerId&&!await findPartner(fields.partnerId))throw new Error('This partner is no longer available.');
 const existing=marginRules?await marginRules.findOne({id:fields.id}):localMarginRules.find(row=>row.id===fields.id);
 if(!Number.isSafeInteger(body.expectedVersion)||body.expectedVersion!==(existing?.version??0))throw Object.assign(new Error('This margin rule changed. Reload it before saving.'),{status:409});
 const record={...fields,version:(existing?.version??0)+1,updatedAt:new Date().toISOString()};
 if(marginRules){if(existing){const result=await marginRules.updateOne({id:fields.id,version:existing.version},{$set:record});if(!result.matchedCount)throw Object.assign(new Error('This margin rule changed. Reload it before saving.'),{status:409})}else{try{await marginRules.insertOne(record)}catch(error){if(error.code===11000)throw Object.assign(new Error('This margin rule changed. Reload it before saving.'),{status:409});throw error}}}
 else await persistLocal(localProducts,localOrders,localPartners,localPartnerRequests,localCustomers,localReviews,[...localMarginRules.filter(row=>row.id!==fields.id),record]);
 return record;
})}
export async function deletePartnerMarginRule(body){return serialize(async()=>{
 const id=marginRuleId(body.productId,body.partnerId),existing=marginRules?await marginRules.findOne({id}):localMarginRules.find(row=>row.id===id);
 if(!existing)throw Object.assign(new Error('Margin rule not found.'),{status:404});
 if(!Number.isSafeInteger(body.expectedVersion)||body.expectedVersion!==existing.version)throw Object.assign(new Error('This margin rule changed. Reload it before removing.'),{status:409});
 if(marginRules){const result=await marginRules.deleteOne({id,version:existing.version});if(!result.deletedCount)throw Object.assign(new Error('This margin rule changed. Reload it before removing.'),{status:409})}
 else await persistLocal(localProducts,localOrders,localPartners,localPartnerRequests,localCustomers,localReviews,localMarginRules.filter(row=>row.id!==id));
 return {removed:true};
})}
export async function hasDeliveredProduct(customerId,productId){
 if(!customerId)return false;
 return orders?Boolean(await orders.findOne({customerId,status:'Delivered','items.id':productId},{projection:{id:1}})):localOrders.some(order=>order.customerId===customerId&&order.status==='Delivered'&&order.items.some(item=>Number(item.id)===productId));
}
export async function getPublicCatalog(){
 const catalog=await getProducts();
 const summaries=reviews?await reviews.aggregate([{$group:{_id:'$productId',reviewCount:{$sum:1},averageRating:{$avg:'$rating'}}}]).toArray():[...localReviews.reduce((groups,review)=>{const row=groups.get(review.productId)||{_id:review.productId,reviewCount:0,total:0};row.reviewCount++;row.total+=review.rating;groups.set(review.productId,row);return groups},new Map()).values()].map(row=>({...row,averageRating:row.total/row.reviewCount}));
 const byId=new Map(summaries.map(row=>[row._id,row]));
 return catalog.map(product=>({...product,reviewCount:byId.get(product.id)?.reviewCount||0,averageRating:byId.get(product.id)?.averageRating||0}));
}
export async function getProductReviews(productId,customerId){
 const list=reviews?await reviews.find({productId},{projection:{_id:0}}).sort({updatedAt:-1}).toArray():localReviews.filter(r=>r.productId===productId).sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt));
 const mine=customerId&&list.find(r=>r.customerId===customerId);
 return {count:list.length,average:list.length?list.reduce((sum,r)=>sum+r.rating,0)/list.length:0,reviews:list.slice(0,50).map(publicReview),mine:mine?publicReview(mine):null,canReview:await hasDeliveredProduct(customerId,productId)};
}
export async function saveProductReview(productId,account,body,photoService={}){return serialize(async()=>{
 if(!(await getProducts()).some(p=>p.id===productId))throw Object.assign(new Error('Product not found.'),{status:404});
 const fields=reviewFields(body),now=new Date().toISOString();
 if(!await hasDeliveredProduct(account.id,productId))throw Object.assign(new Error('You can review this product after an order placed with your account is marked Delivered.'),{status:403});
 const existing=reviews?await reviews.findOne({productId,customerId:account.id}):localReviews.find(r=>r.productId===productId&&r.customerId===account.id);
 if(fields.photos.some(url=>!existing?.photos?.includes(url)))throw new Error('Only photos already attached to your review can be retained.');
 const images=body.newPhotos??[];if(!Array.isArray(images)||images.length+fields.photos.length>3)throw new Error('Attach up to 3 photos per review.');
 if(images.length&&!photoService.store)throw new Error('Photo uploads are unavailable.');
 const uploaded=images.length?await photoService.store(images):[];fields.photos=[...fields.photos,...uploaded];fields.verifiedPurchase=true;
 const record={id:existing?.id||'OM-REV-'+randomBytes(12).toString('hex'),productId,customerId:account.id,author:account.name,...fields,createdAt:existing?.createdAt||now,updatedAt:now};
 try{
 if(reviews)await reviews.updateOne({productId,customerId:account.id},{$set:{author:record.author,...fields,updatedAt:now},$setOnInsert:{id:record.id,productId,customerId:account.id,createdAt:record.createdAt}},{upsert:true});
 else await persistLocal(localProducts,localOrders,localPartners,localPartnerRequests,localCustomers,[...localReviews.filter(r=>r.id!==record.id),record]);
 }catch(error){if(uploaded.length)await photoService.remove?.(uploaded);throw error}
 return publicReview(record);
})}
export function catalogRevision(items){return createHash('sha256').update(JSON.stringify(items.map(normalizeProduct).sort((a,b)=>a.id-b.id))).digest('hex')}
export async function replaceProducts(items,expectedRevision){return serialize(async()=>{if(expectedRevision!==undefined&&expectedRevision!==catalogRevision(await getProducts())){const error=new Error('The catalog changed since you opened it. Refresh and review the latest stock before saving.');error.status=409;throw error}const error=validateProducts(items);if(error)throw new Error(error);const normalized=items.map(normalizeProduct);if(!products)return persistLocal(normalized,localOrders);await products.deleteMany({});if(normalized.length)await products.insertMany(normalized)})}
export async function hasCustomerOrder(phone){return orders?Boolean(await orders.findOne({'customer.phone':phone,status:{$ne:'Cancelled'}})):localOrders.some(order=>(order.customer?.phone||String(order.buyerPhone||'').replace(/\D/g,'').slice(-10))===phone&&order.status!=='Cancelled')}
export async function findOrder(id){return orders?orders.findOne({id},{projection:{_id:0}}):localOrders.find(order=>order.id===id)}
export async function submitOrder(requestKey,build){return serialize(async()=>{
 const existing=requestKey&&(orders?await orders.findOne({requestKey},{projection:{_id:0}}):localOrders.find(order=>order.requestKey===requestKey));if(existing)return{order:existing,replayed:true};
 const order=await build(await getProducts());
 const tracked=order.customerId?await findCustomerCart(order.customerId):null,recovered=cartAfterOrder(tracked,order);
 if(!products){const nextProducts=localProducts.map(product=>{const item=order.items.find(item=>item.id===product.id);return item?{...product,quantity:product.quantity-item.quantity}:product});await persistLocal(nextProducts,[...localOrders,order],localPartners,localPartnerRequests,localCustomers,localReviews,localMarginRules,localVendorProducts,localVendorAssets,recovered?localCustomerCarts.map(row=>row.id===recovered.id?recovered:row):localCustomerCarts);return{order,replayed:false}}
 const reserved=[];try{for(const item of order.items){const result=await products.updateOne({id:item.id,quantity:{$gte:item.quantity}},{$inc:{quantity:-item.quantity}});if(!result.modifiedCount)throw new Error('Stock changed. Refresh your bag and try again.');reserved.push(item)}await orders.insertOne(order);if(recovered){try{await customerCarts.updateOne({id:recovered.id,version:tracked.version},{$set:recovered})}catch{console.warn('Saved cart conversion needs reconciliation.')}}return{order,replayed:false}}catch(error){for(const item of reserved)await products.updateOne({id:item.id},{$inc:{quantity:item.quantity}});if(error.code===11000&&requestKey){const replay=await orders.findOne({requestKey},{projection:{_id:0}});if(replay)return{order:replay,replayed:true}}throw error}
})}
export async function createOrder(order){return serialize(async()=>{if(orders)await orders.insertOne(order);else await persistLocal(localProducts,[...localOrders,order])})}
// Serialize payment changes with stock/order changes; provider callbacks are replay-safe.
export async function mutateOrderPayment(id,change){return serialize(async()=>{
 const order=await findOrder(id);if(!order)throw Object.assign(new Error('Order not found.'),{status:404});
 const patch=await change(order);if(!patch)return order;
 const updated={...order,...patch,version:Number(order.version??0)+1,updatedAt:new Date().toISOString()};
 if(orders){const result=await orders.updateOne({id,version:order.version===undefined?{$exists:false}:order.version},{$set:{...patch,version:updated.version,updatedAt:updated.updatedAt}});if(!result.matchedCount)throw Object.assign(new Error('Order changed. Retry payment verification.'),{status:409});}
 else await persistLocal(localProducts,localOrders.map(row=>row.id===id?updated:row));
 return updated;
})}
export async function getOrders(limit=500,paymentStatus){return orders?orders.find(paymentStatus?{paymentStatus}:{},{projection:{_id:0,trackingHash:0,requestHash:0,requestKey:0}}).sort({createdAt:-1}).limit(limit).toArray():localOrders.filter(order=>!paymentStatus||order.paymentStatus===paymentStatus).sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt)).slice(0,limit).map(({trackingHash,requestHash,requestKey,...order})=>order)}
export async function updateOrder(id,status,paymentStatus,expectedVersion){return serialize(async()=>{const order=await findOrder(id);if(!order)return false;if(expectedVersion!==undefined&&expectedVersion!==Number(order.version??0)){const error=new Error('This order changed. Refresh it before saving.');error.status=409;throw error}if(!canTransition(order.status,status))throw new Error('Choose the next fulfillment stage, or cancel before shipping.');if(['Cancelled','Delivered'].includes(order.status)&&status!==order.status)throw new Error('Completed or cancelled orders cannot be reopened.');if(status==='Cancelled'&&order.status==='Shipped')throw new Error('Shipped orders must be handled as returns before stock can be released.');const updated={...order,status,paymentStatus,version:Number(order.version??0)+1,updatedAt:new Date().toISOString()};if(status!==order.status)updated.history=[...(order.history||[{status:order.status,at:order.createdAt}]),{status,at:updated.updatedAt}];const release=status==='Cancelled'&&order.status!=='Cancelled'&&order.stockReserved;
 if(!orders){const nextProducts=release?localProducts.map(p=>{const item=order.items.find(item=>item.id===p.id);return item?{...p,quantity:p.quantity+item.quantity}:p}):localProducts;await persistLocal(nextProducts,localOrders.map(o=>o.id===id?updated:o));return true}
 const changed=await orders.updateOne({id,status:order.status},{$set:{status,paymentStatus,version:updated.version,updatedAt:updated.updatedAt,history:updated.history||[]}});if(!changed.matchedCount)throw new Error('The order changed. Refresh and try again.');if(release)for(const item of order.items)await products.updateOne({id:item.id},{$inc:{quantity:item.quantity}});return true
})}

export async function getAdminOverview(){const records=orders?await orders.find({},{projection:{_id:0,status:1,total:1,createdAt:1,paymentStatus:1}}).toArray():localOrders;const business=partnerRequests?await partnerRequests.find({},{projection:{kind:1,status:1}}).toArray():localPartnerRequests;return summarizeAdmin(await getProducts(),records,business)}

export async function findPartner(id){return partners?partners.findOne({id},{projection:{_id:0}}):localPartners.find(p=>p.id===id)}
export async function registerPartner(record){return serialize(async()=>{const existing=partners?await partners.findOne({requestKey:record.requestKey},{projection:{_id:0}}):localPartners.find(p=>p.requestKey===record.requestKey);if(existing)return{record:existing,replayed:true};if(partners){try{await partners.insertOne(record)}catch(error){if(error.code===11000)return{record:await partners.findOne({requestKey:record.requestKey},{projection:{_id:0}}),replayed:true};throw error}}else await persistLocal(localProducts,localOrders,[...localPartners,record]);return{record,replayed:false}})}
export async function getPartners(){return (partners?await partners.find({},{projection:{_id:0,accessHash:0,requestHash:0,requestKey:0}}).sort({createdAt:-1}).limit(200).toArray():[...localPartners].sort((a,b)=>b.createdAt.localeCompare(a.createdAt)).slice(0,200)).map(publicPartner)}
export async function getPartnerRequests(partnerId){const filter=partnerId?{partnerId}:{};return (partnerRequests?await partnerRequests.find(filter,{projection:{_id:0,requestHash:0,requestKey:0}}).sort({createdAt:-1}).limit(200).toArray():localPartnerRequests.filter(r=>!partnerId||r.partnerId===partnerId).sort((a,b)=>b.createdAt.localeCompare(a.createdAt)).slice(0,200)).map(publicPartnerRequest)}
export async function submitPartnerRequest(partnerId,requestKey,build){return serialize(async()=>{const partner=await findPartner(partnerId);if(!partner||partner.status!=='Approved'){const error=new Error('Approved partner access is required.');error.status=403;throw error}const existing=partnerRequests?await partnerRequests.findOne({partnerId,requestKey},{projection:{_id:0}}):localPartnerRequests.find(r=>r.partnerId===partnerId&&r.requestKey===requestKey);if(existing)return{record:existing,replayed:true};const record=await build(partner,await getProducts());if(record.resubmissionOf){const parent=partnerRequests?await partnerRequests.findOne({id:record.resubmissionOf,partnerId},{projection:{_id:0}}):localPartnerRequests.find(r=>r.id===record.resubmissionOf&&r.partnerId===partnerId);if(!parent||parent.kind!=='supplier'||parent.intakeVersion!==2||parent.status!=='Rejected')throw new Error('Only your rejected technical proposals can be revised and resubmitted.');}if(partnerRequests){try{await partnerRequests.insertOne(record)}catch(error){if(error.code===11000)return{record:await partnerRequests.findOne({partnerId,requestKey},{projection:{_id:0}}),replayed:true};throw error}}else await persistLocal(localProducts,localOrders,localPartners,[...localPartnerRequests,record]);return{record,replayed:false}})}
export async function reviewPartnerRecord(id,body,application=false){return serialize(async()=>{const collection=application?partners:partnerRequests,list=application?localPartners:localPartnerRequests,record=collection?await collection.findOne({id},{projection:{_id:0}}):list.find(item=>item.id===id);if(!record)return null;if(!application&&record.pricingMode==='Tiered volume pricing'&&body.status==='Release approved')requireDealer(await findPartner(record.partnerId));if(!application&&record.kind==='supplier'&&record.intakeVersion===2&&body.status==='Approved')requireSupplier(await findPartner(record.partnerId));const changes=partnerReview(record,body,{application});if(collection){const result=await collection.updateOne({id,version:record.version},{$set:changes});if(!result.matchedCount){const error=new Error('This record changed. Refresh before saving.');error.status=409;throw error}}else{const next=list.map(item=>item.id===id?{...item,...changes}:item);await persistLocal(localProducts,localOrders,application?next:localPartners,application?localPartnerRequests:next)}return application?publicPartner({...record,...changes}):publicPartnerRequest({...record,...changes})})}

export async function drainWrites(){await queue}
export async function storageReady(){if(databaseConnection){await databaseConnection.command({ping:1});return 'mongo'}await access(dataDirectory);return 'local'}

export async function findCustomerByEmail(email){return customers?customers.findOne({email},{projection:{_id:0}}):localCustomers.find(c=>c.email===email)}
export async function findCustomerById(id){return customers?customers.findOne({id},{projection:{_id:0}}):localCustomers.find(c=>c.id===id)}
export async function registerCustomer(record){return serialize(async()=>{if(await findCustomerByEmail(record.email))return false;if(customers){try{await customers.insertOne(record)}catch(error){if(error.code===11000)return false;throw error}}else await persistLocal(localProducts,localOrders,localPartners,localPartnerRequests,[...localCustomers,record]);return true})}
export async function hasAccountOrder(customerId){return orders?Boolean(await orders.findOne({customerId,status:{$ne:'Cancelled'}})):localOrders.some(o=>o.customerId===customerId&&o.status!=='Cancelled')}
export async function customerPartners(customerId){const list=partners?await partners.find({customerId},{projection:{_id:0,id:1,role:1,status:1,createdAt:1}}).sort({createdAt:-1}).toArray():localPartners.filter(p=>p.customerId===customerId).sort((a,b)=>b.createdAt.localeCompare(a.createdAt));return list.map(({id,role,status})=>({id,role,status}))}
export async function findCustomerPartner(customerId,role){return partners?partners.findOne({customerId,...(role?{role}:{})},{projection:{_id:0},sort:{createdAt:-1}}):localPartners.filter(p=>p.customerId===customerId&&(!role||p.role===role)).sort((a,b)=>b.createdAt.localeCompare(a.createdAt))[0]}
export async function customerOrders(customerId){return orders?orders.find({customerId},{projection:{_id:0,trackingHash:0,requestHash:0,requestKey:0}}).sort({createdAt:-1}).limit(100).toArray():localOrders.filter(o=>o.customerId===customerId).sort((a,b)=>b.createdAt.localeCompare(a.createdAt)).slice(0,100)}

export async function updateDealerProfile(id,body){return serialize(async()=>{const record=await findPartner(id);if(!record)return null;if(record.role!=='wholesaler')throw new Error('Dealer profiles apply only to Wholesale / Dealer accounts.');if(!Number.isSafeInteger(body.expectedVersion)||body.expectedVersion!==Number(record.version??0))throw Object.assign(new Error('This business changed. Refresh before saving.'),{status:409});const changes={...dealerProfile(body),dealerVerifiedAt:body.dealerVerified?new Date().toISOString():null,version:Number(record.version??0)+1,updatedAt:new Date().toISOString()};if(!record.company?.trim()||!record.city?.trim())throw new Error('Company and registered city are required before dealer verification.');if(partners){const result=await partners.updateOne({id,version:record.version},{$set:changes});if(!result.matchedCount)throw Object.assign(new Error('This business changed. Refresh before saving.'),{status:409})}else await persistLocal(localProducts,localOrders,localPartners.map(p=>p.id===id?{...p,...changes}:p));return publicPartner({...record,...changes})})}
export async function getWholesaleLedger(partnerId){const records=partnerRequests?await partnerRequests.find({partnerId,kind:'wholesale'},{projection:{kind:1,pricingMode:1,status:1,netPayable:1}}).toArray():localPartnerRequests.filter(r=>r.partnerId===partnerId);return wholesaleLedger(records)}

function checkRecordVersion(record,body){if(!Number.isSafeInteger(body.expectedVersion)||body.expectedVersion!==Number(record.version??0))throw Object.assign(new Error('This record changed. Refresh before saving.'),{status:409})}
export async function updateSupplierFacility(id,body,admin=false){return serialize(async()=>{const record=await findPartner(id);if(!record)return null;if(record.role!=='supplier')throw new Error('Vendor / Labs access is required.');checkRecordVersion(record,body);let facility;if(admin){if(!record.facility)throw new Error('The supplier must submit facility details first.');supplierFacility(record.facility);if(!['Verified','Needs changes'].includes(body.accreditationStatus))throw new Error('Choose Verified or Needs changes.');if(typeof body.accreditationNote!=='string'||body.accreditationNote.trim().length<3||body.accreditationNote.length>2000)throw new Error('Add accreditation audit feedback.');facility={...record.facility,accreditationStatus:body.accreditationStatus,accreditationNote:body.accreditationNote.trim(),verifiedAt:body.accreditationStatus==='Verified'?new Date().toISOString():null}}else{facility={...supplierFacility(body),accreditationStatus:'Pending',accreditationNote:'',submittedAt:new Date().toISOString()}}const changes={facility,version:Number(record.version??0)+1,updatedAt:new Date().toISOString()};if(partners){const result=await partners.updateOne({id,version:record.version},{$set:changes});if(!result.matchedCount)throw Object.assign(new Error('This business changed. Refresh before saving.'),{status:409})}else await persistLocal(localProducts,localOrders,localPartners.map(p=>p.id===id?{...p,...changes}:p));return publicPartner({...record,...changes})})}
export async function getSupplierLedger(partnerId){const records=partnerRequests?await partnerRequests.find({partnerId,kind:'supplier'},{projection:{_id:0,requestKey:0,requestHash:0}}).sort({createdAt:-1}).toArray():localPartnerRequests.filter(r=>r.partnerId===partnerId).sort((a,b)=>b.createdAt.localeCompare(a.createdAt));return supplierLedger(records)}
export async function updateSupplierContract(id,body){return serialize(async()=>{const record=partnerRequests?await partnerRequests.findOne({id},{projection:{_id:0}}):localPartnerRequests.find(r=>r.id===id);if(!record)return null;checkRecordVersion(record,body);const changes={...supplierContract(record,body),version:Number(record.version??0)+1,updatedAt:new Date().toISOString()};changes.history=[...(record.history||[]),{status:'Contract '+changes.contractStatus,at:changes.updatedAt,reviewNote:changes.contractNote}];if(partnerRequests){const result=await partnerRequests.updateOne({id,version:record.version},{$set:changes});if(!result.matchedCount)throw Object.assign(new Error('This contract changed. Refresh before saving.'),{status:409})}else await persistLocal(localProducts,localOrders,localPartners,localPartnerRequests.map(r=>r.id===id?{...r,...changes}:r));return publicPartnerRequest({...record,...changes})})}
