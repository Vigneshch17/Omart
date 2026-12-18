import {createRazorpay} from './razorpay.mjs';
import {createPaymentHandler} from './razorpay-handler.mjs';
import {mutateOrderPayment} from './database.mjs';
import {verificationChallenge} from './email-verification.mjs';
import {sitemap,sendNotFound} from './public-pages.mjs';
import {createWelcomeMailer} from './welcome-email.mjs';
import {supplierFacility} from './supplier-contract.mjs';
import {createStaffHandler,uploadProductImage} from './staff-api.mjs';
import {lookupPincode} from './pincode-lookup.mjs';
import {requireVendor} from './vendor-product-contract.mjs';
import {uploadVendorAsset,serveVendorAsset,deleteVendorFile} from './vendor-assets.mjs';
import {calculatePartnerMargin} from './partner-margin.mjs';
import {uploadProductVideo,serveProductVideo} from './product-video.mjs';
import {createR2Media} from './r2-media.mjs';
import {storeReviewPhotos,removeReviewPhotos} from './review-photos.mjs';
import {wholesalePrice,requireDealer,dealerSnapshot} from './wholesale-pricing.mjs';
import {customerRegistration,passwordHash,checkPassword,customerPublic} from './customer-contract.mjs';
import {runtimeConfig,allowsMutation,readJsonBody,clientIp} from './runtime-config.mjs';
import {wholesaleApplicationAttachments,partnerApplication,partnerSubmission,publicPartner,publicPartnerRequest} from './partner-contract.mjs';
import {customerDetails,normalizePhone,quoteOrder,trackingView} from './order-contract.mjs';
import { validateProducts } from './product-contract.mjs';
import { createServer } from 'node:http';
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { MongoClient } from 'mongodb';
import { initializeDatabase, requestCustomerLoginCode, verifyCustomerLoginCode, renewEmailVerification, verifyCustomerEmail, claimWelcomeEmail, completeWelcomeEmail, getStaffCredentials, saveStaffCredential, getProducts, getPublicCatalog, findCustomerCart, saveCustomerCart, setCartReminderConsent, getAbandonedCarts, getAbandonedCartView, updateAbandonedCart, getVendorProducts, saveVendorProduct, reviewVendorProduct, registerWholesaleAsset, registerVendorAsset, findVendorAsset, getPartnerMarginRules, savePartnerMarginRule, deletePartnerMarginRule, getPartnerCommission, getProductReviews, saveProductReview, getOrders, createOrder, replaceProducts, updateOrder, submitOrder, findOrder, hasCustomerOrder, catalogRevision, getAdminOverview, registerPartner, getPartners, getPartnerRequests, submitPartnerRequest, reviewPartnerRecord, storageReady, drainWrites, findCustomerByEmail, findCustomerById, registerCustomer, hasAccountOrder, customerPartners, findCustomerPartner, customerOrders, updateDealerProfile, getWholesaleLedger, updateSupplierFacility, getSupplierLedger, updateSupplierContract } from './database.mjs';

const root = resolve(fileURLToPath(new URL('.', import.meta.url)));
// Load local secrets without requiring a third-party dotenv package.
try {
  const envFile = await readFile(resolve(root, '.env'), 'utf8');
  for (const line of envFile.split(/\r?\n/)) {
    const match = /^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/.exec(line);
    if (match && process.env[match[1]] === undefined) process.env[match[1]] = match[2].replace(/^(['"])(.*)\1$/, '$2');
  }
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}
const password = process.env.OMART_ADMIN_PASSWORD;
const mongoUri = process.env.MONGODB_URI;
const port = Number(process.env.PORT || 3000);
if (!password || password.length < 12) {
  console.error('Set OMART_ADMIN_PASSWORD to a password at least 12 characters long before starting Omart.');
  process.exit(1);
}
const config=runtimeConfig(process.env);
const mediaStorage=createR2Media(process.env);
const staffPasswords=[process.env.OMART_DELIVERY_PASSWORD,process.env.OMART_MEDIA_PASSWORD].filter(Boolean);
if(staffPasswords.some(value=>value.length<12||value===password)||new Set(staffPasswords).size!==staffPasswords.length)throw new Error('Staff passwords must be distinct, at least 12 characters, and different from the master admin password.');
let shuttingDown=false;
let mongoClient = null;
let mongoDb = null;
if (mongoUri && config.storageMode!=='local') {
  try {
    mongoClient = new MongoClient(mongoUri, { serverSelectionTimeoutMS: 12000, retryWrites: false, tls: true });
    await mongoClient.connect();
    mongoDb = mongoClient.db('omart');
    console.log(`Connected to MongoDB database: ${mongoDb.databaseName}`);
  } catch (error) {
    if(config.storageMode==='mongo'||config.production){await mongoClient?.close();throw new Error('Configured MongoDB is unavailable. Refusing to switch to a different catalog.')}
    await mongoClient?.close();mongoClient=null;
    console.warn('MongoDB is unavailable; development auto mode is using the local store.');
  }
} else {
  console.log('OMart is using the local store.');
}
const seedProducts = [
  { id: 1, name: 'Wild Forest Honey', category: 'Pantry', sku: 'PAN-001', quantity: 24, price: 399, emoji: '🍯' },
  { id: 2, name: 'Cold Pressed Coconut Oil', category: 'Oils & Ghee', sku: 'OIL-014', quantity: 8, price: 349, emoji: '🥥' },
  { id: 3, name: 'Organic Turmeric Powder', category: 'Spices', sku: 'SPI-006', quantity: 42, price: 120, emoji: '🌾' },
  { id: 4, name: 'Wood Pressed Groundnut Oil', category: 'Oils & Ghee', sku: 'OIL-021', quantity: 15, price: 289, emoji: '🫙' },
  { id: 5, name: 'Neem & Tulsi Soap', category: 'Natural Care', sku: 'CAR-008', quantity: 6, price: 95, emoji: '🧼' },
  { id: 6, name: 'Raw Jackfruit Chips', category: 'Snacks', sku: 'SNA-003', quantity: 0, price: 150, emoji: '🍃' },
  { id: 7, name: 'Organic Jaggery', category: 'Pantry', sku: 'PAN-012', quantity: 31, price: 85, emoji: '🍬' },
  { id: 8, name: 'Cold Pressed Sesame Oil', category: 'Oils & Ghee', sku: 'OIL-009', quantity: 11, price: 320, emoji: '🌻' }
];
const sessions = new Map();
const attempts = new Map();
const trackingAttempts = new Map();
const partnerAttempts=new Map(),customerSessions=new Map();
const mime = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.jpeg': 'image/jpeg', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.webp':'image/webp', '.avif':'image/avif', '.mp4':'video/mp4', '.webm':'video/webm' };
const json = (res, status, value, extra = {}) => { res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...extra }); res.end(JSON.stringify(value)); };
const equal = (a, b) => { const x = createHash('sha256').update(a).digest(), y = createHash('sha256').update(b).digest(); return timingSafeEqual(x, y); };
function getSession(req) {
  const token = /(?:^|;\s*)omart_admin=([^;]+)/.exec(req.headers.cookie || '')?.[1];
  const expires = token && sessions.get(token);
  if (!expires || expires < Date.now()) { if (token) sessions.delete(token); return false; }
  return true;
}
function requireAdmin(req, res) { if (getSession(req)) return true; json(res, 401, { error: 'Admin sign-in required.' }); return false; }
const readBody=readJsonBody;
const hash=value=>createHash('sha256').update(value).digest('hex');
function partnerRate(req,kind,max=15){const key=kind+':'+clientIp(req,config),now=Date.now();let state=partnerAttempts.get(key);if(!state||state.until<now)state={count:0,until:now+60000};state.count++;partnerAttempts.set(key,state);if(partnerAttempts.size>5000)partnerAttempts.clear();return state.count<=max}
function cookieToken(req,name){return new RegExp('(?:^|;\\s*)'+name+'=([^;]+)').exec(req.headers.cookie||'')?.[1]}
function sessionCookie(name,token,age=28800){return name+'='+token+'; HttpOnly; SameSite=Strict; Path=/; Max-Age='+age+(config.production?'; Secure':'')}
async function customerSession(req){const token=cookieToken(req,'omart_customer'),session=token&&customerSessions.get(token);if(!session||session.expires<Date.now()){if(token)customerSessions.delete(token);return null}const account=await findCustomerById(session.id);return account?.status==='Active'?account:null}
async function customerProfile(account){return customerPublic(account,{welcomeAvailable:!await hasAccountOrder(account.id)&&!await hasCustomerOrder(account.phone),partnerAccess:await customerPartners(account.id)})}
function signCustomerIn(req,res,account,profile,status=200){const old=cookieToken(req,'omart_customer');if(old)customerSessions.delete(old);const token=randomBytes(32).toString('base64url');customerSessions.set(token,{id:account.id,expires:Date.now()+8*60*60*1000});return json(res,status,{customer:profile},{'Set-Cookie':[sessionCookie('omart_customer',token),sessionCookie('omart_partner','',0)]})}
async function partnerSession(req,role){if(role&&!['wholesaler','supplier'].includes(role))return null;const account=await customerSession(req);return account?findCustomerPartner(account.id,role):null}
function validPartnerKeys(body){return typeof body.requestKey==='string'&&/^[-a-zA-Z0-9]{20,100}$/.test(body.requestKey)}
async function handleAbandonedCarts(req,res,url){
    const abandonedMatch=/^\/api\/admin\/abandoned-carts(?:\/([^/]+)(?:\/(draft|opt-out))?)?$/.exec(url.pathname);
    if(abandonedMatch){const requested=Number(url.searchParams.get('delayMinutes')||process.env.OMART_ABANDONED_CART_MINUTES||60);if(!Number.isFinite(requested)||requested<1||requested>10080)return json(res,400,{error:'Choose a delay between 1 and 10,080 minutes.'});const options={delayMinutes:requested,origin:config.origin};try{if(abandonedMatch[2]==='opt-out'){if(req.method!=='PUT')return json(res,405,{error:'Method not allowed.'});const body=await readBody(req);if(body.optOut!==true)return json(res,400,{error:'Confirm the customer requested an opt-out.'});if(!await findCustomerCart(abandonedMatch[1]))return json(res,404,{error:'Cart not found.'});return json(res,200,await setCartReminderConsent(abandonedMatch[1],false))}if(abandonedMatch[2]==='draft'){if(req.method!=='GET')return json(res,405,{error:'Method not allowed.'});const view=await getAbandonedCartView(abandonedMatch[1],options);if(!view?.canFollowUp)return json(res,409,{error:'This cart is no longer eligible for WhatsApp follow-up.'});res.writeHead(302,{Location:view.whatsappUrl,'Cache-Control':'no-store'});return res.end()}if(req.method==='GET'&&!abandonedMatch[1])return json(res,200,{delayMinutes:requested,automaticSending:false,carts:await getAbandonedCarts(options)});if(req.method==='PUT'&&abandonedMatch[1]){const result=await updateAbandonedCart(abandonedMatch[1],await readBody(req),options);return json(res,result?200:404,result||{error:'Cart not found.'})}return json(res,405,{error:'Method not allowed.'})}catch(error){return json(res,error.status||(error.code?503:400),{error:error.code?'Cart follow-up is unavailable.':error.message})}}
}
const staffHandler=createStaffHandler({env:process.env,config,root,json,readBody,clientIp,requireAdmin,getStaffCredentials,saveStaffCredential,getProducts,catalogRevision,replaceProducts,getOrders,findOrder,updateOrder,uploadProductImage:(req,root)=>uploadProductImage(req,root,mediaStorage),uploadProductVideo:(req,root)=>uploadProductVideo(req,root,mediaStorage),handleAbandonedCarts});
const welcomeMailer=createWelcomeMailer({env:process.env,claim:claimWelcomeEmail,complete:completeWelcomeEmail});
const razorpay=createRazorpay(process.env);
const paymentHandler=createPaymentHandler({gateway:razorpay,findOrder,mutateOrderPayment,customerSession,readBody,json,rate:partnerRate});
const server = createServer(async (req, res) => {
  res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('X-Frame-Options','DENY');res.setHeader('Referrer-Policy','strict-origin-when-cross-origin');
  if(process.env.OMART_NOINDEX==='1')res.setHeader('X-Robots-Tag','noindex, nofollow');
  try {
    if(shuttingDown)return json(res,503,{error:'Server is restarting. Retry the same request shortly.'});
    if(!allowsMutation(req,config))return json(res,403,{error:'Requests must come from the configured OMart origin.'});
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    // Versioned routes share the existing handlers during the migration.
    if (url.pathname.startsWith('/api/v1/')) url.pathname = '/api/' + url.pathname.slice(8);
    if(await paymentHandler(req,res,url))return;
    if(await staffHandler(req,res,url))return;
    if(req.method==='GET'&&['/vendor','/vendor/','/vendor.html'].includes(url.pathname)){res.writeHead(302,{Location:'/store/?partners=1&role=supplier','Cache-Control':'no-store'});return res.end()}
    if(req.method==='GET'&&url.pathname==='/api/health/live')return json(res,200,{status:'ok'});
    if(req.method==='GET'&&url.pathname==='/api/health/ready'){let timer;try{const storage=await Promise.race([storageReady(),new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error('Storage timeout')),2500)})]);if(config.production)await readFile(resolve(root,'frontend/dist/index.html'));return json(res,200,{status:'ready',storage,payments:razorpay.enabled?'razorpay':'disabled'})}catch{return json(res,503,{status:'unavailable'})}finally{clearTimeout(timer)}}
    if(req.method==='POST'&&url.pathname==='/api/customers/register'){
      if(!partnerRate(req,'customer-register',8))return json(res,429,{error:'Too many attempts. Try again in a minute.'});
      if(!welcomeMailer.enabled)return json(res,503,{error:'Email verification is temporarily unavailable. Please try signing up later.'});
      try{
       const body=await readBody(req),fields=customerRegistration(body),id='OM-CUS-'+randomBytes(6).toString('hex').toUpperCase(),challenge=verificationChallenge(id,password);
       const account={id,...fields,...(body.password===undefined?{passwordless:true}:{passwordHash:await passwordHash(body.password)}),status:'PendingVerification',createdAt:new Date().toISOString(),emailVerification:challenge.record};
       if(!await registerCustomer(account))return json(res,409,{error:'An account with this email already exists. Please sign in or verify your email.'});
       let codeSent=true;try{await welcomeMailer.sendVerification(account,challenge.code)}catch{codeSent=false;console.warn('Verification email delivery failed. Customer: '+id)}
       return json(res,201,{verificationRequired:true,email:account.email,codeSent,message:codeSent?'Enter the verification code sent to your email.':'Your account is awaiting verification, but the email could not be sent. Wait one minute and resend the code.'});
      }catch(error){return json(res,error.status||503,{error:error.status?error.message:'Account creation could not be confirmed. Try signing in before registering again.'})}
    }
    if(req.method==='POST'&&url.pathname==='/api/customers/verify-email'){
      if(!partnerRate(req,'verify-email',15))return json(res,429,{error:'Too many attempts. Try again in a minute.'});
      const body=await readBody(req),email=String(body.email||'').trim().toLowerCase();
      if(!await verifyCustomerEmail(email,body.code,password))return json(res,400,{error:'The code is incorrect, expired, or has reached its attempt limit. Request a new code if needed.'});
      void welcomeMailer.wake();const verifiedAccount=await findCustomerByEmail(email);if(verifiedAccount?.passwordless)return signCustomerIn(req,res,verifiedAccount,await customerProfile(verifiedAccount));return json(res,200,{verified:true,message:'Email verified. You can now log in.'});
    }
    if(req.method==='POST'&&url.pathname==='/api/customers/resend-verification'){
      if(!partnerRate(req,'resend-verification',5))return json(res,429,{error:'Too many requests. Try again in a minute.'});
      if(!welcomeMailer.enabled)return json(res,503,{error:'Email verification is temporarily unavailable. Please try again later.'});
      const body=await readBody(req),email=String(body.email||'').trim().toLowerCase();
      if(email.length>150||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return json(res,400,{error:'Enter a valid email address.'});
      try{const account=await renewEmailVerification(email,password);if(account)await welcomeMailer.sendVerification(account,account.code);return json(res,200,{message:'If this email is awaiting verification, a new code has been sent. Check your inbox and spam folder.'})}catch(error){return json(res,error.status||503,{error:error.status?error.message:'The verification email could not be sent. Wait one minute and try again.'})}
    }
    if(req.method==='POST'&&url.pathname==='/api/customers/request-login-code'){
      if(!partnerRate(req,'request-login-code',5))return json(res,429,{error:'Too many requests. Try again in a minute.'});
      if(!welcomeMailer.enabled)return json(res,503,{error:'Email login is temporarily unavailable. Please try again later.'});
      const body=await readBody(req),email=String(body.email||'').trim().toLowerCase();
      if(email.length>150||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return json(res,400,{error:'Enter a valid email address.'});
      try{const account=await requestCustomerLoginCode(email,password);if(account)await welcomeMailer.sendLoginCode(account,account.code);return json(res,200,{email,message:'If this email belongs to an active account, a sign-in code has been sent. Check your inbox and spam folder. New customers should sign up first.'})}catch(error){return json(res,error.status||503,{error:error.status?error.message:'The sign-in email could not be sent. Wait one minute and try again.'})}
    }
    if(req.method==='POST'&&url.pathname==='/api/customers/verify-login-code'){
      if(!partnerRate(req,'verify-login-code',15))return json(res,429,{error:'Too many attempts. Try again in a minute.'});
      const body=await readBody(req),email=String(body.email||'').trim().toLowerCase();
      if(email.length>150)return json(res,400,{error:'The code is incorrect or expired. Request a new sign-in code.'});
      const account=await verifyCustomerLoginCode(email,body.code,password);
      if(!account)return json(res,400,{error:'The code is incorrect, expired, or already used. Request a new sign-in code if needed.'});
      return signCustomerIn(req,res,account,await customerProfile(account));
    }
    if(req.method==='POST'&&url.pathname==='/api/customers/login'){
      if(!partnerRate(req,'customer-login',15))return json(res,429,{error:'Too many attempts. Try again in a minute.'});const body=await readBody(req),email=String(body.email||'').trim().toLowerCase();if(email.length>150)return json(res,401,{error:'Email or password is incorrect.'});const account=await findCustomerByEmail(email),dummy='scrypt$'+'0'.repeat(32)+'$'+'0'.repeat(128);const valid=await checkPassword(body.password,account?.passwordHash||dummy);if(account&&valid&&account.status==='PendingVerification')return json(res,403,{error:'Verify your email before logging in.',verificationRequired:true,email:account.email});if(!account||!valid||account.status!=='Active')return json(res,401,{error:'Email or password is incorrect.'});return signCustomerIn(req,res,account,await customerProfile(account))
    }
    if(req.method==='GET'&&url.pathname==='/api/customers/session'){const account=await customerSession(req);return json(res,200,account?{authenticated:true,customer:await customerProfile(account)}:{authenticated:false})}
    if(req.method==='POST'&&url.pathname==='/api/customers/logout'){const token=cookieToken(req,'omart_customer');if(token)customerSessions.delete(token);return json(res,200,{authenticated:false},{'Set-Cookie':[sessionCookie('omart_customer','',0),sessionCookie('omart_partner','',0)]})}
    if(url.pathname==='/api/customers/cart'){
      const account=await customerSession(req);if(!account)return json(res,401,{error:'Customer sign-in required.'});
      if(req.method==='GET'){const cart=await findCustomerCart(account.id);return json(res,200,{items:cart?.items||[],status:cart?.status||'Empty',version:cart?.version??0})}
      if(req.method==='PUT'){if(!partnerRate(req,'cart-sync',120))return json(res,429,{error:'Too many cart updates. Retry shortly.'});try{const body=await readBody(req);if(body.accountId!==account.id)return json(res,409,{error:'Your signed-in account changed. Refresh and retry.'});const cart=await saveCustomerCart(account.id,body.items,body.expectedVersion);return json(res,200,{saved:true,version:cart.version})}catch(error){return json(res,error.status||(error.code?503:400),{error:error.code?'Could not save cart for follow-up.':error.message})}}return json(res,405,{error:'Method not allowed.'});
    }
    if(url.pathname==='/api/customers/cart-reminders'){
      const account=await customerSession(req);if(!account)return json(res,401,{error:'Customer sign-in required.'});if(req.method!=='PUT')return json(res,405,{error:'Method not allowed.'});try{return json(res,200,await setCartReminderConsent(account.id,(await readBody(req)).enabled))}catch(error){return json(res,error.code?503:400,{error:error.code?'Could not save reminder preference.':error.message})}
    }
    if(url.pathname.startsWith('/api/admin/abandoned-carts')){if(!requireAdmin(req,res))return;return handleAbandonedCarts(req,res,url)}
    if(req.method==='GET'&&url.pathname==='/api/customers/orders'){const account=await customerSession(req);if(!account)return json(res,401,{error:'Customer sign-in required.'});return json(res,200,(await customerOrders(account.id)).map(trackingView))}
    if(req.method==='POST'&&url.pathname==='/api/partners/apply'){
      if(!partnerRate(req,'apply',8))return json(res,429,{error:'Too many applications. Try again in a minute.'});try{const body=await readBody(req);if(!validPartnerKeys(body)||typeof body.accessKey!=='string'||!/^[-a-zA-Z0-9]{32,128}$/.test(body.accessKey))return json(res,400,{error:'Valid request and private access keys are required.'});const linkedCustomer=await customerSession(req);if(body.role==='wholesaler'){
 if(!linkedCustomer)return json(res,401,{error:'Sign in or create an account before applying as a wholesale dealer.'});
 body.email=linkedCustomer.email;
 body.gstReference=String(body.gstReference||'').trim().toUpperCase();
 if(!/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(body.gstReference))return json(res,400,{error:'Enter a valid 15-character GSTIN.'});
 if(typeof body.address!=='string'||body.address.trim().length<10||body.address.trim().length>500)return json(res,400,{error:'Enter a business address between 10 and 500 characters.'});
 if(String(body.about||'').trim().length<10)return json(res,400,{error:'Add at least 10 characters about your business.'});
 const existing=await findCustomerPartner(linkedCustomer.id,'wholesaler');
 if(existing&&existing.requestKey!==body.requestKey)return json(res,409,{error:'You already have a wholesale application. Refresh the wholesale dashboard to view its status.'});
 }
 if(body.role==='supplier'&&body.facility){
 if(!linkedCustomer)return json(res,401,{error:'Sign in or create an account before applying as a supplier.'});
 body.email=linkedCustomer.email;
 const existing=await findCustomerPartner(linkedCustomer.id,'supplier');
 if(existing&&existing.requestKey!==body.requestKey)return json(res,409,{error:'You already have a supplier application. Refresh the vendor dashboard to view its status.'});
 if(typeof body.address!=='string'||body.address.trim().length<10||body.address.trim().length>500)return json(res,400,{error:'Enter a business address between 10 and 500 characters.'});
 }
 const fields=partnerApplication(body);
 if(body.role==='supplier'&&body.facility)fields.facility={...supplierFacility(body.facility),accreditationStatus:'Pending',accreditationNote:''};
 if(body.role==='wholesaler'||body.role==='supplier'&&body.facility){
 const ids=body.assetIds||[];
 if(!Array.isArray(ids)||ids.length>6||new Set(ids).size!==ids.length)return json(res,400,{error:'Attach up to six distinct photos or documents.'});
 const attachments=[];
 for(const id of ids){const asset=typeof id==='string'&&/^[a-f0-9]{32}$/.test(id)?await findVendorAsset(id):null;
 if(!asset||asset.purpose!=='wholesale-application'||asset.partnerId!==linkedCustomer.id)return json(res,400,{error:'Choose your own uploaded application files.'});
 attachments.push(asset);
 }
 fields.attachments=wholesaleApplicationAttachments(attachments,linkedCustomer.id);
 }
 const accessHash=hash(body.accessKey),requestHash=hash(JSON.stringify({...fields,accessHash,customerId:linkedCustomer?.id||null}));const result=await registerPartner({id:'OM-PTN-'+randomBytes(6).toString('hex').toUpperCase(),...fields,...(linkedCustomer?{customerId:linkedCustomer.id}:{}),status:'Pending',version:0,createdAt:new Date().toISOString(),requestKey:body.requestKey,requestHash,accessHash});if(result.replayed&&result.record.requestHash!==requestHash)return json(res,409,{error:'This request key was already used for a different application.'});return json(res,result.replayed?200:201,{partner:publicPartner(result.record),message:'Application received. Keep your private access key to check progress. New submissions require admin approval.'})}catch(error){return json(res,error.status||(error.code||String(error.name).startsWith('Mongo')?503:400),{error:error.code||String(error.name).startsWith('Mongo')?'The request could not be confirmed. Retry the same request in a moment.':error.message})}
    }
    if(req.method==='POST'&&url.pathname==='/api/partners/login')return json(res,410,{error:'Private-key sign-in is no longer available. Sign in with your stakeholder email code.'},{'Set-Cookie':sessionCookie('omart_partner','',0)});
    if(req.method==='POST'&&url.pathname==='/api/partners/logout'){const token=cookieToken(req,'omart_customer');if(token)customerSessions.delete(token);return json(res,200,{authenticated:false},{'Set-Cookie':[sessionCookie('omart_customer','',0),sessionCookie('omart_partner','',0)]})}
    if(req.method==='GET'&&url.pathname==='/api/partners/session'){const record=await partnerSession(req,url.searchParams.get('role'));return json(res,200,record?{authenticated:true,partner:publicPartner(record)}:{authenticated:false})}
    if(req.method==='PUT'&&url.pathname==='/api/partners/supplier/profile'){try{const partner=await partnerSession(req,'supplier');if(!partner)return json(res,401,{error:'Vendor / Labs email-code sign-in required.'});const result=await updateSupplierFacility(partner.id,await readBody(req));return json(res,200,result)}catch(error){return json(res,error.status||(error.code?503:400),{error:error.code?'Facility details could not be saved.':error.message})}}
    if(req.method==='GET'&&url.pathname==='/api/partners/supplier/ledger'){const partner=await partnerSession(req,'supplier');if(!partner)return json(res,401,{error:'Vendor / Labs sign-in required.'});return json(res,200,await getSupplierLedger(partner.id))}
    const supplierAuditMatch=/^\/api\/admin\/partners\/([^/]+)\/accreditation$/.exec(url.pathname),supplierContractMatch=/^\/api\/admin\/partner-requests\/([^/]+)\/contract$/.exec(url.pathname);if(supplierAuditMatch||supplierContractMatch){if(!requireAdmin(req,res))return;if(req.method!=='PUT')return json(res,405,{error:'Method not allowed.'});try{const result=supplierAuditMatch?await updateSupplierFacility(decodeURIComponent(supplierAuditMatch[1]),await readBody(req),true):await updateSupplierContract(decodeURIComponent(supplierContractMatch[1]),await readBody(req));return json(res,result?200:404,result||{error:'Record not found.'})}catch(error){return json(res,error.status||(error.code?503:400),{error:error.code?'Supplier review could not be saved.':error.message})}}
    const wholesaleAssetMatch=/^\/api\/partners\/wholesale\/assets(?:\/([a-f0-9]{32}))?$/.exec(url.pathname);
    if(wholesaleAssetMatch){
     const admin=getSession(req),account=await customerSession(req);
     if(!admin&&!account)return json(res,401,{error:'Sign in to access application files.'});
     if(wholesaleAssetMatch[1]){
      if(!['GET','HEAD'].includes(req.method))return json(res,405,{error:'Method not allowed.'});
      const asset=await findVendorAsset(wholesaleAssetMatch[1]);
      if(!asset||asset.purpose!=='wholesale-application'||!admin&&asset.partnerId!==account.id)return json(res,404,{error:'File not found.'});
      return await serveVendorAsset(req,res,root,asset);
     }
     if(req.method!=='POST')return json(res,405,{error:'Method not allowed.'});
     if(!account)return json(res,401,{error:'Dealer account sign-in required.'});
     const kind=url.searchParams.get('kind');
     if(!['photo','document'].includes(kind))return json(res,400,{error:'Choose a photo or document.'});
     if(!partnerRate(req,'wholesale-upload',20))return json(res,429,{error:'Too many uploads. Try again shortly.'});
     let uploaded;try{uploaded=await uploadVendorAsset(req,root,account.id,kind);return json(res,201,await registerWholesaleAsset({...uploaded,purpose:'wholesale-application'}))}catch(error){if(uploaded)await deleteVendorFile(root,uploaded.filename);return json(res,error.status||400,{error:error.code?'Upload failed. Please retry.':error.message})}
    }
    const vendorAssetMatch=/^\/api\/vendor-assets\/([a-f0-9]{32})$/.exec(url.pathname);
    if(vendorAssetMatch){
      if(!['GET','HEAD'].includes(req.method))return json(res,405,{error:'Method not allowed.'});
      const admin=getSession(req),partner=admin?null:await partnerSession(req,'supplier');
      if(!admin&&!partner)return json(res,401,{error:'Vendor or admin sign-in required.'});
      const asset=await findVendorAsset(vendorAssetMatch[1]);
      if(!asset||!admin&&(asset.partnerId!==partner.id||!['Pending','Approved'].includes(partner.status)))return json(res,404,{error:'File not found.'});
      return await serveVendorAsset(req,res,root,asset);
    }
    if(url.pathname==='/api/partners/supplier/assets'){
      const partner=await partnerSession(req,'supplier');if(!partner)return json(res,401,{error:'Vendor sign-in required.'});
      let uploaded;try{requireVendor(partner);if(req.method!=='POST')return json(res,405,{error:'Method not allowed.'});if(!partnerRate(req,'vendor-upload',30))return json(res,429,{error:'Too many uploads. Try again in a minute.'});uploaded=await uploadVendorAsset(req,root,partner.id,url.searchParams.get('kind'));return json(res,201,await registerVendorAsset(uploaded))}catch(error){if(uploaded)await deleteVendorFile(root,uploaded.filename);return json(res,error.status||(error.code?503:400),{error:error.code?'The file could not be uploaded. Please retry.':error.message})}
    }
    const vendorProductMatch=/^\/api\/partners\/supplier\/products(?:\/([^/]+))?$/.exec(url.pathname);
    if(vendorProductMatch){
      const partner=await partnerSession(req,'supplier');if(!partner)return json(res,401,{error:'Vendor sign-in required.'});
      try{requireVendor(partner);const id=vendorProductMatch[1];if(req.method==='GET'&&!id)return json(res,200,await getVendorProducts(partner.id));if(req.method==='POST'&&!id||req.method==='PUT'&&id){if(!partnerRate(req,'vendor-product',30))return json(res,429,{error:'Too many saves. Try again in a minute.'});const result=await saveVendorProduct(partner.id,id,await readBody(req));return json(res,id||result.replayed?200:201,result.record)}return json(res,405,{error:'Method not allowed.'})}catch(error){return json(res,error.status||(error.code?503:400),{error:error.code?'Product details could not be saved. Retry the same request.':error.message})}
    }
    const vendorReviewMatch=/^\/api\/admin\/vendor-products(?:\/([^/]+)\/review)?$/.exec(url.pathname);
    if(vendorReviewMatch){if(!requireAdmin(req,res))return;try{if(req.method==='GET'&&!vendorReviewMatch[1])return json(res,200,await getVendorProducts());if(req.method==='PUT'&&vendorReviewMatch[1]){const result=await reviewVendorProduct(vendorReviewMatch[1],await readBody(req));return json(res,result?200:404,result||{error:'Vendor product not found.'})}return json(res,405,{error:'Method not allowed.'})}catch(error){return json(res,error.status||(error.code?503:400),{error:error.code?'Vendor review could not be saved.':error.message})}}
    if(req.method==='POST'&&url.pathname==='/api/partners/wholesale/quote'){try{const partner=await partnerSession(req,'wholesaler');if(!partner)return json(res,401,{error:'Stakeholder email-code sign-in required.'});requireDealer(partner);const body=await readBody(req),quote={...wholesalePrice(body.items,await getProducts()),dealer:dealerSnapshot(partner)};const commission=await getPartnerCommission(quote,partner.id);if(commission)quote.partnerCommission=commission;return json(res,200,{...quote,revision:hash(JSON.stringify(quote))})}catch(error){return json(res,error.status||400,{error:error.status||!error.code?error.message:'Live wholesale pricing is unavailable.'})}}
    if(req.method==='GET'&&url.pathname==='/api/partners/wholesale/ledger'){const partner=await partnerSession(req,'wholesaler');if(!partner)return json(res,401,{error:'Wholesale sign-in required.'});return json(res,200,await getWholesaleLedger(partner.id))}
    const dealerProfileMatch=/^\/api\/admin\/partners\/([^/]+)\/profile$/.exec(url.pathname);if(dealerProfileMatch){if(!requireAdmin(req,res))return;try{if(req.method!=='PUT')return json(res,405,{error:'Method not allowed.'});const record=await updateDealerProfile(decodeURIComponent(dealerProfileMatch[1]),await readBody(req));return json(res,record?200:404,record||{error:'Business not found.'})}catch(error){return json(res,error.status||(error.code?503:400),{error:error.code?'Dealer qualification could not be saved.':error.message})}}
    if(url.pathname==='/api/partners/requests'){
      const partner=await partnerSession(req,url.searchParams.get('role'));if(!partner)return json(res,401,{error:'Partner sign-in required.'});if(req.method==='GET')return json(res,200,await getPartnerRequests(partner.id));if(req.method==='POST'){if(!partnerRate(req,'submit',30))return json(res,429,{error:'Too many submissions. Try again in a minute.'});if(partner.status!=='Approved')return json(res,403,{error:'Approved partner access is required.'});try{const body=await readBody(req);if(!validPartnerKeys(body))return json(res,400,{error:'A valid request key is required.'});const requestHash=hash(JSON.stringify(body));const result=await submitPartnerRequest(partner.id,body.requestKey,async(account,catalog)=>{const fields=partnerSubmission(body,account,catalog);if(account.role==='wholesaler'){const commission=await getPartnerCommission(fields,account.id);if(commission)fields.partnerCommission=commission;const {kind,destination,notes,...quote}=fields;if(typeof body.quoteRevision!=='string'||body.quoteRevision!==hash(JSON.stringify(quote)))throw Object.assign(new Error('Wholesale prices or dealer terms changed. Review the live calculation and submit again.'),{status:409})}return{id:(account.role==='wholesaler'?'OM-WHL-':'OM-PROP-')+randomBytes(6).toString('hex').toUpperCase(),partnerId:account.id,company:account.company,...fields,status:'Submitted',version:0,createdAt:new Date().toISOString(),requestKey:body.requestKey,requestHash}});if(result.replayed&&result.record.requestHash!==requestHash)return json(res,409,{error:'This request key was already used for a different submission.'});return json(res,result.replayed?200:201,publicPartnerRequest(result.record))}catch(error){return json(res,error.status||(error.code||String(error.name).startsWith('Mongo')?503:400),{error:error.code||String(error.name).startsWith('Mongo')?'The request could not be confirmed. Retry the same request in a moment.':error.message})}}return json(res,405,{error:'Method not allowed.'})
    }
    if(req.method==='GET'&&['/api/admin/partners','/api/admin/partner-requests'].includes(url.pathname)){if(!requireAdmin(req,res))return;return json(res,200,url.pathname.endsWith('/partners')?await getPartners():await getPartnerRequests())}
    const partnerReviewMatch=/^\/api\/admin\/(partners|partner-requests)\/([^/]+)$/.exec(url.pathname);if(partnerReviewMatch){if(!requireAdmin(req,res))return;if(req.method!=='PUT')return json(res,405,{error:'Method not allowed.'});try{const result=await reviewPartnerRecord(decodeURIComponent(partnerReviewMatch[2]),await readBody(req),partnerReviewMatch[1]==='partners');if(!result)return json(res,404,{error:'Partner record not found.'});return json(res,200,result)}catch(error){return json(res,error.status||(error.code||String(error.name).startsWith('Mongo')?503:400),{error:error.code||String(error.name).startsWith('Mongo')?'The request could not be confirmed. Retry the same request in a moment.':error.message})}}
    const reviewMatch=/^\/api\/products\/(\d+)\/reviews$/.exec(url.pathname);
    if(reviewMatch){
      const productId=Number(reviewMatch[1]);
      if(req.method==='GET'){
        if(!(await getProducts()).some(p=>p.id===productId))return json(res,404,{error:'Product not found.'});
        const account=await customerSession(req);return json(res,200,await getProductReviews(productId,account?.id));
      }
      if(req.method==='POST'){
        const account=await customerSession(req);if(!account)return json(res,401,{error:'Sign in to write a review.'});
        if(!partnerRate(req,'product-review',20))return json(res,429,{error:'Too many reviews. Try again in a minute.'});
        try{return json(res,200,await saveProductReview(productId,account,await readBody(req,22*1024*1024),{store:images=>storeReviewPhotos(root,images,mediaStorage),remove:urls=>removeReviewPhotos(root,urls,mediaStorage)}))}catch(error){return json(res,error.status||(error.code?503:400),{error:error.code?'Your review could not be saved. Please retry.':error.message})}
      }
      return json(res,405,{error:'Method not allowed.'});
    }
    if (req.method === 'GET' && url.pathname === '/api/products') return json(res, 200, await getPublicCatalog());
    if (req.method === 'GET' && url.pathname === '/api/admin/session') return json(res, 200, { authenticated: getSession(req) });
    const pincodeMatch=/^\/api\/checkout\/pincode\/([^/]+)$/.exec(url.pathname);
    if(pincodeMatch){if(req.method!=='GET')return json(res,405,{error:'Method not allowed.'});if(!partnerRate(req,'pincode-lookup',60))return json(res,429,{error:'Too many PIN lookups. Enter your state and district manually or retry in a minute.'});try{return json(res,200,await lookupPincode(pincodeMatch[1]))}catch(error){return json(res,error.status||503,{error:error.message})}}
    if(req.method==='POST'&&url.pathname==='/api/checkout/quote'){
      try{const body=await readBody(req);const phone=normalizePhone(body.customer?.phone||body.phone),account=await customerSession(req);const quote=quoteOrder(body,await getProducts(),{welcomeEligible:Boolean(account)&&/^\d{10}$/.test(phone)&&!await hasCustomerOrder(phone)&&!await hasAccountOrder(account.id)});const revision=createHash('sha256').update(JSON.stringify(quote)).digest('hex');return json(res,200,{...quote,revision,onlinePayment:razorpay.enabled})}catch(error){return json(res,400,{error:error.message})}
    }
    if(req.method==='POST'&&url.pathname==='/api/orders/track'){
      const ip=clientIp(req,config),now=Date.now();let limit=trackingAttempts.get(ip);if(!limit||limit.until<now)limit={count:0,until:now+60000};limit.count++;trackingAttempts.set(ip,limit);if(trackingAttempts.size>5000)trackingAttempts.clear();if(limit.count>30)return json(res,429,{error:'Too many tracking attempts. Try again in a minute.'});
      const body=await readBody(req);const id=String(body.orderId||'').trim().slice(0,50),token=String(body.trackingToken||'');const order=await findOrder(id);if(!order?.trackingHash||!equal(createHash('sha256').update(token).digest('hex'),order.trackingHash))return json(res,404,{error:'Order not found. Check the order reference and tracking key.'});return json(res,200,trackingView(order))
    }
    if(req.method==='POST'&&url.pathname==='/api/orders'){
      try{const body=await readBody(req),customer=customerDetails(body),account=await customerSession(req);const requestKey=body.requestKey; if(requestKey!==undefined&&(typeof requestKey!=='string'||!/^[-a-zA-Z0-9]{20,100}$/.test(requestKey)))return json(res,400,{error:'Invalid order request key.'});
      if(requestKey&&!body.trackingToken)return json(res,400,{error:'A tracking key is required for repeat-safe submissions.'});const trackingToken=body.trackingToken||randomBytes(32).toString('hex');if(typeof trackingToken!=='string'||!/^[-a-zA-Z0-9]{32,128}$/.test(trackingToken))return json(res,400,{error:'Invalid tracking key.'});
      const requestHash=createHash('sha256').update(JSON.stringify({...body,requestKey:undefined})).digest('hex');
      const result=await submitOrder(requestKey,async catalog=>{const quote=quoteOrder(body,catalog,{welcomeEligible:Boolean(account)&&!await hasCustomerOrder(customer.phone)&&!await hasAccountOrder(account.id)});const revision=createHash('sha256').update(JSON.stringify(quote)).digest('hex');if(body.revision&&revision!==body.revision){const error=new Error('Prices or offers changed. Review your updated order summary and submit again.');error.status=409;throw error}
      return{id:'OM-ORD-'+randomBytes(6).toString('hex').toUpperCase(),createdAt:new Date().toISOString(),buyerName:customer.name,buyerPhone:customer.phone,...(account?{customerId:account.id}:{}),customer,...quote,status:'Pending',paymentStatus:razorpay.enabled?'Awaiting payment':'Not collected online',stockReserved:true,trackingHash:createHash('sha256').update(trackingToken).digest('hex'),requestHash,...(requestKey?{requestKey}:{}),history:[{status:'Pending',at:new Date().toISOString()}]}});
      if(result.replayed&&result.order.requestHash!==requestHash)return json(res,409,{error:'This request key was already used for a different order.'});
      return json(res,result.replayed?200:201,{orderId:result.order.id,trackingToken,...trackingView(result.order),onlinePayment:razorpay.enabled,message:razorpay.enabled?'Your order is saved. Complete payment below. Delivery charges, if any, will be confirmed separately.':'Order request received. OMart will confirm availability and delivery details. No payment has been collected online.'})
      }catch(error){const unavailable=Boolean(error.code)||String(error.name).startsWith('Mongo');return json(res,error.status||(unavailable?503:400),{error:unavailable?'Could not confirm the order request. Retry the same request in a moment.':error.message})}
    }
    if (req.method === 'POST' && url.pathname === '/api/admin/login') {
      const ip = clientIp(req,config), state = attempts.get(ip) || { count: 0, until: 0 };
      if (state.until > Date.now()) return json(res, 429, { error: 'Too many attempts. Try again in a minute.' });
      const body = await readBody(req);
      if (!equal(String(body.password || ''), password)) {
        state.count++; if (state.count >= 5) { state.count = 0; state.until = Date.now() + 60_000; }
        attempts.set(ip, state); return json(res, 401, { error: 'That admin password is not correct.' });
      }
      attempts.delete(ip); const token = randomBytes(32).toString('base64url'); sessions.set(token, Date.now() + 8 * 60 * 60 * 1000);
      const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
      return json(res, 200, { authenticated: true }, { 'Set-Cookie': `omart_admin=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=28800${secure}` });
    }
    if (req.method === 'POST' && url.pathname === '/api/admin/logout') {
      const token = /(?:^|;\s*)omart_admin=([^;]+)/.exec(req.headers.cookie || '')?.[1]; if (token) sessions.delete(token);
      return json(res, 200, { authenticated: false }, { 'Set-Cookie': 'omart_admin=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0' });
    }
    if(req.method==='GET'&&url.pathname==='/api/admin/overview'){if(!requireAdmin(req,res))return;return json(res,200,await getAdminOverview())}
    if (url.pathname === '/api/admin/orders') {
      if (!requireAdmin(req, res)) return;
      if (req.method === 'GET') return json(res, 200, await getOrders(Math.min(200,Math.max(1,Number.parseInt(url.searchParams.get('limit'),10)||50))));
      return json(res, 405, { error: 'Method not allowed.' });
    }
    const orderMatch = /^\/api\/admin\/orders\/([^/]+)$/.exec(url.pathname);
    if (orderMatch) {
      if (!requireAdmin(req, res)) return;
      if (req.method !== 'PUT') return json(res, 405, { error: 'Method not allowed.' });
      const body = await readBody(req);
      const validStatuses = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
      const validPayments = ['Not collected online', 'Awaiting payment', 'Paid', 'Failed', 'Refunded'];
      if (!validStatuses.includes(body.status) || !validPayments.includes(body.paymentStatus)) return json(res, 400, { error: 'Choose a valid order and payment status.' });
      const orderId = decodeURIComponent(orderMatch[1]);
      try{if(!await updateOrder(orderId,body.status,body.paymentStatus,body.expectedVersion))return json(res,404,{error:'Order not found.'})}catch(error){return json(res,error.status||(error.code||String(error.name).startsWith('Mongo')?503:400),{error:error.code||String(error.name).startsWith('Mongo')?'The request could not be confirmed. Retry the same request in a moment.':error.message})}
      return json(res, 200, { saved: true });
    }
    if(url.pathname==='/api/admin/partner-margins'||url.pathname==='/api/admin/partner-margins/preview'){
      if(!requireAdmin(req,res))return;
      try{
        if(url.pathname.endsWith('/preview')){if(req.method!=='POST')return json(res,405,{error:'Method not allowed.'});const body=await readBody(req);return json(res,200,calculatePartnerMargin(body.rule,body.unitPrice,body.quantity))}
        if(req.method==='GET')return json(res,200,{products:await getProducts(),partners:await getPartners(),rules:await getPartnerMarginRules()});
        if(req.method==='PUT')return json(res,200,await savePartnerMarginRule(await readBody(req)));
        if(req.method==='DELETE')return json(res,200,await deletePartnerMarginRule(await readBody(req)));
        return json(res,405,{error:'Method not allowed.'});
      }catch(error){return json(res,error.status||(error.code?503:400),{error:error.code?'Margin settings could not be saved. Please retry.':error.message})}
    }
    if(url.pathname==='/api/admin/product-images'){
      if(!requireAdmin(req,res))return;
      if(req.method!=='POST')return json(res,405,{error:'Method not allowed.'});
      if(!partnerRate(req,'image-upload',10))return json(res,429,{error:'Too many uploads. Try again in a minute.'});
      try{return json(res,201,await uploadProductImage(req,root,mediaStorage))}catch(error){return json(res,error.status||400,{error:error.message})}
    }
    if(url.pathname==='/api/admin/product-videos'){
      if(!requireAdmin(req,res))return;
      if(req.method!=='POST')return json(res,405,{error:'Method not allowed.'});
      if(!partnerRate(req,'video-upload',10))return json(res,429,{error:'Too many uploads. Try again in a minute.'});
      try{return json(res,201,await uploadProductVideo(req,root,mediaStorage))}catch(error){return json(res,error.status||500,{error:error.status?error.message:'The video could not be uploaded. Please retry.'})}
    }
    if (url.pathname === '/api/admin/products') {
      if (!requireAdmin(req, res)) return;
      if (req.method === 'GET'){const list=await getProducts();return json(res,200,list,{'X-Catalog-Revision':catalogRevision(list)})}
      if (req.method === 'PUT') {
        const body = await readBody(req); const error = validateProducts(body.products); if (error) return json(res, 400, { error });
        try{await replaceProducts(body.products,body.revision);const list=await getProducts();return json(res,200,{saved:true,revision:catalogRevision(list)})}catch(error){return json(res,error.status||(error.code||String(error.name).startsWith('Mongo')?503:400),{error:error.code||String(error.name).startsWith('Mongo')?'The request could not be confirmed. Retry the same request in a moment.':error.message})}
      }
      return json(res, 405, { error: 'Method not allowed.' });
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') return json(res, 404, { error: 'Not found.' });
    if(url.pathname==='/robots.txt'){
      const body='User-agent: *\n'+(process.env.OMART_NOINDEX==='1'?'Disallow: /\n':'Allow: /\n')+(config.origin?'Sitemap: '+new URL('/sitemap.xml',config.origin).href+'\n':'');
      res.writeHead(200,{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-cache'});return res.end(req.method==='HEAD'?undefined:body);
    }
    if(url.pathname==='/sitemap.xml'){
      if(!config.origin)return json(res,503,{error:'Public origin is not configured.'});
      const body=sitemap(config.origin,await getPublicCatalog());
      res.writeHead(200,{'Content-Type':'application/xml; charset=utf-8','Cache-Control':'no-cache'});return res.end(req.method==='HEAD'?undefined:body);
    }
    if (url.pathname === '/store') {res.writeHead(302,{Location:'/store/'+url.search,'Cache-Control':'no-cache'});return res.end();}
    if (url.pathname === '/product.html') {const params=new URLSearchParams(url.search);const id=params.get('id');params.delete('id');if(id)params.set('product',id);res.writeHead(302,{Location:'/store/?'+params.toString(),'Cache-Control':'no-cache'});return res.end();}
    if (url.pathname === '/admin.html') {const params=new URLSearchParams(url.search);params.set('admin','1');res.writeHead(302,{Location:'/store/?'+params.toString(),'Cache-Control':'no-cache'});return res.end();}
    const productMedia=/^\/media\/products\/([a-f0-9]{32}\.(?:webp|mp4|webm))$/.exec(url.pathname);
    if(productMedia&&mediaStorage){try{return await mediaStorage.stream(req,res,productMedia[1])}catch(error){if(error.status!==404)throw error}}
    const reviewMedia=/^\/media\/reviews\/([a-f0-9]{32}\.jpg)$/.exec(url.pathname);
    if(reviewMedia&&mediaStorage){try{return await mediaStorage.stream(req,res,'reviews/'+reviewMedia[1])}catch(error){if(error.status!==404)throw error}}
    // All public storefront entry points use the same built application.
    const relative = ['/', '/index.html', '/store/'].includes(url.pathname) ? 'frontend/dist/index.html' : url.pathname.startsWith('/store/assets/') ? 'frontend/dist/assets/' + decodeURIComponent(url.pathname.slice('/store/assets/'.length)) : url.pathname === '/' ? 'index.html' : decodeURIComponent(url.pathname.slice(1));
    const file = resolve(root, relative);
    const publicTypes=new Set(['.html','.css','.js','.jpeg','.jpg','.png','.svg','.webp','.avif','.ico','.mp4','.webm']);
    const publicFile=publicTypes.has(extname(file).toLowerCase())&&(dirname(file)===root||file===resolve(root,'frontend/dist/index.html')||['img','media','vendor','frontend/dist/assets'].some(dir=>file.startsWith(resolve(root,dir)+sep)));
    if (!file.startsWith(root + sep) || !publicFile) return sendNotFound(req,res);
    if(/\.(mp4|webm)$/i.test(file))return await serveProductVideo(req,res,file);
    let content;
    try{content=await readFile(file)}catch(error){
      // Existing public catalog photos are bundled for deployments without local uploads.
      const photo=/^\/media\/products\/([a-f0-9]{32}\.webp)$/.exec(url.pathname);
      if(error.code!=='ENOENT'||!photo)throw error;
      content=await readFile(resolve(root,'img','uploaded-products',photo[1]));
    }
    res.writeHead(200, { 'Content-Type': mime[extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control':url.pathname.startsWith('/store/assets/')?'public, max-age=31536000, immutable':'no-cache', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin' });
    if (req.method === 'HEAD') return res.end(); res.end(content);
  } catch (error) {
    if (error.code === 'ENOENT') return sendNotFound(req,res);
    if (!res.headersSent) json(res, error.status||400, { error:error.status?error.message:'Could not process request.' }); else res.end();
  }
});
await initializeDatabase(mongoDb,config.production&&process.env.OMART_SEED_DEMO!=='1'?[]:seedProducts);
welcomeMailer.start();
server.requestTimeout=30000;server.headersTimeout=15000;
server.listen(port, () => console.log(`Omart is running at http://localhost:${port}`));

async function shutdown() {
  if(shuttingDown)return;shuttingDown=true;
  const force=setTimeout(()=>server.closeAllConnections(),15000);force.unref();
  await new Promise(resolve=>server.close(resolve));clearTimeout(force);
  await welcomeMailer.stop();await drainWrites();if(mongoClient)await mongoClient.close();
}
process.once('SIGINT', shutdown);
process.once('SIGTERM', shutdown);
