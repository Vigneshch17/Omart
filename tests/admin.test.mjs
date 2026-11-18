import test from 'node:test';
import assert from 'node:assert/strict';
import {prepareCatalog,emptyProduct,productFields} from '../frontend/src/state/admin-catalog.mjs';
import {summarizeAdmin} from '../admin-summary.mjs';
import {canTransition} from '../order-status.mjs';
const product={id:1,name:'Honey',sku:'H1',category:'Pantry',price:399,mrp:450,quantity:5,lowStockThreshold:3,packQuantity:'500 g',mfgDate:'2026-11-01',expDate:'2027-05-01',imageUrl:'img/products/honey-v1.png',description:'Original details',productGroup:'honey',barcode:'123',origin:'India',shelfLife:'6 months',ingredients:'Honey',storage:'Keep dry',emoji:'🍯'};
test('admin edits preserve specifications and validate prices and identity',()=>{const edited=prepareCatalog({...emptyProduct(),...product,price:'420',mrp:'500'},product,[product]);assert.equal(edited[0].price,420);for(const key of ['id','sku','imageUrl','description','productGroup','barcode','origin','ingredients','storage','mfgDate','expDate'])assert.equal(edited[0][key],product[key]);assert.throws(()=>prepareCatalog({...product,mrp:1},product,[product]));assert.throws(()=>prepareCatalog({...product,price:''},product,[product]));assert.throws(()=>prepareCatalog({...product,sku:'H1'},null,[product]));assert.ok(productFields.some(([key])=>key==='expDate'));const added=prepareCatalog({...emptyProduct(),name:'New product',sku:'N1',category:'Pantry'},null,[product]);assert.equal(added.length,2);assert.notEqual(added[1].id,product.id)});
test('dashboard reports actual available stock and request value, not collected revenue',()=>{const result=summarizeAdmin([product,{...product,id:2,quantity:0},{...product,id:3,quantity:2}],[{status:'Pending',total:100},{status:'Cancelled',total:900},{status:'Shipped',total:25.99},{status:'Processing'}]);assert.equal(result.units,7);assert.equal(result.lowStock,1);assert.equal(result.outOfStock,1);assert.equal(result.orders,4);assert.equal(result.activeProductValue,125.99);assert.equal(result.ordersWithoutTotals,1);assert.equal(result.cancelled,1)});
test('fulfillment stages cannot skip forward, reopen terminal requests or cancel after shipping',()=>{assert.ok(canTransition('Pending','Processing'));assert.ok(canTransition('Pending','Cancelled'));assert.ok(canTransition('Processing','Shipped'));assert.ok(canTransition('Shipped','Delivered'));assert.ok(!canTransition('Pending','Delivered'));assert.ok(!canTransition('Shipped','Cancelled'));assert.ok(!canTransition('Cancelled','Processing'));assert.ok(!canTransition('Delivered','Pending'))});

test('master telemetry uses real calendar-month totals and partner queues',()=>{const now=new Date('2026-10-31T20:00:00Z');const result=summarizeAdmin([product,{...product,id:2,quantity:0}],[{status:'Processing',total:200,createdAt:'2026-11-01T00:00:00Z',paymentStatus:'Paid'},{status:'Delivered',total:100,createdAt:'2026-10-15T00:00:00Z'},{status:'Cancelled',total:999,createdAt:'2026-11-01T00:00:00Z'}],[{kind:'wholesale',status:'Submitted'},{kind:'supplier',status:'In lab audit'}],now);assert.equal(result.grossSales,300);assert.equal(result.paidSales,200);assert.equal(result.currentMonthSales,200);assert.equal(result.previousMonthSales,100);assert.equal(result.monthOnMonthPercent,100);assert.equal(result.activeOrders,1);assert.equal(result.pendingDispatch,1);assert.equal(result.wholesalePending,1);assert.equal(result.supplierPending,1);assert.equal(result.stockAlerts,1);assert.equal(summarizeAdmin([],[],[],now).monthOnMonthPercent,null)});

test('CMS rejects zero and fractional selling prices while retaining MRP and stock rules',()=>{for(const price of [0,-1,1.5])assert.throws(()=>prepareCatalog({...product,price},product,[product]));assert.throws(()=>prepareCatalog({...product,quantity:1.5},product,[product]));assert.throws(()=>prepareCatalog({...product,imageUrl:'javascript:alert(1)'},product,[product]));assert.equal(prepareCatalog({...product,price:400,mrp:400,badge:'Best Seller',imageUrl:'/img/honey.jpg'},product,[product])[0].badge,'Best Seller')});

test('admin product offers distinguish defaults, explicit discounts and no offer',()=>{
 const values={...emptyProduct(),...product};
 assert.equal(values.discountPercent,'');
 assert.ok(productFields.some(([key,label,type])=>key==='discountPercent'&&label==='Product discount (%)'&&type==='number'));
 const defaultOffer=prepareCatalog(values,product,[product])[0];
 assert.equal(Object.hasOwn(defaultOffer,'discountPercent'),false);
 const offer=prepareCatalog({...values,discountPercent:'25'},product,[product])[0];
 assert.equal(offer.discountPercent,25);assert.equal(offer.price,product.price);assert.equal(offer.mrp,product.mrp);
 assert.equal(prepareCatalog({...offer,discountPercent:'0'},offer,[offer])[0].discountPercent,0);
 assert.equal(Object.hasOwn(prepareCatalog({...offer,discountPercent:''},offer,[offer])[0],'discountPercent'),false);
 for(const discountPercent of [-1,100,2.5,'abc'])assert.throws(()=>prepareCatalog({...values,discountPercent},product,[product]));
});
