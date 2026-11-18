import test from 'node:test';
import assert from 'node:assert/strict';
import {marginRule,calculatePartnerMargin,partnerCommission} from '../partner-margin.mjs';
const base={productId:1,partnerId:null,enabled:true,basis:'margin',marginPercent:40,lowBandSharePercent:30,highBandSharePercent:70,overridePercent:null};
const rule=changes=>({...marginRule({...base,...changes}),version:1});

test('margin band boundaries use the agreed 30% and 70% partner shares',()=>{
 for(const marginPercent of [20,40,49,49.99])assert.equal(calculatePartnerMargin(rule({marginPercent}),100).effectiveSharePercent,30);
 for(const marginPercent of [50,65,80])assert.equal(calculatePartnerMargin(rule({marginPercent}),100).effectiveSharePercent,70);
 for(const marginPercent of [0,19.99,80.01,100])assert.throws(()=>marginRule({...base,marginPercent}));
 assert.equal(calculatePartnerMargin(rule({marginPercent:10,overridePercent:25}),100).partnerPerUnit,2.5);
});

test('commission is calculated per unit in paise with explicit calculation basis',()=>{
 const result=calculatePartnerMargin(rule({}),100,3);assert.equal(result.marginPerUnit,40);assert.equal(result.partnerPerUnit,12);assert.equal(result.companyMarginPerUnit,28);assert.equal(result.partnerTotal,36);
 assert.equal(calculatePartnerMargin(rule({marginPercent:50}),100).partnerPerUnit,35);
 assert.equal(calculatePartnerMargin(rule({basis:'selling-price'}),100).partnerPerUnit,30);
 assert.equal(calculatePartnerMargin(rule({basis:'selling-price',overridePercent:90}),100).companyMarginPerUnit,-50);
 assert.equal(calculatePartnerMargin(rule({enabled:false}),100,3).partnerTotal,0);
 assert.equal(calculatePartnerMargin(rule({marginPercent:50}),0.05,3).partnerTotal,0.06);
 assert.equal(calculatePartnerMargin(rule({overridePercent:0}),100).partnerPerUnit,0);
});

test('invalid margin inputs and fractional unit quantities cannot be saved or calculated',()=>{
 for(const marginPercent of [-1,101,NaN,'40',null,40.001])assert.throws(()=>marginRule({...base,marginPercent}));
 for(const overridePercent of [-1,101,NaN,'30'])assert.throws(()=>marginRule({...base,overridePercent}));
 for(const quantity of [0,-1,1.5,1000001])assert.throws(()=>calculatePartnerMargin(rule({}),100,quantity));
 assert.throws(()=>marginRule({...base,enabled:'true'}));assert.throws(()=>marginRule({...base,basis:'unknown'}));
});

test('partner-specific rules override product defaults and snapshots retain unit percentages',()=>{
 const quote={discountPercent:30,items:[{id:1,sku:'HONEY-500',packQuantity:'500 g',mrp:100,quantity:20},{id:2,sku:'HONEY-1KG',packQuantity:'1 kg',mrp:200,quantity:5}]};
 const defaults=rule({}),specific=rule({partnerId:'OM-PTN-TEST',overridePercent:50});
 assert.equal(partnerCommission(quote,[],'OM-PTN-TEST'),null);
 const common=partnerCommission(quote,[defaults],'OTHER');assert.equal(common.total,168);assert.equal(common.items.length,1);assert.equal(common.items[0].perUnit,8.4);
 const own=partnerCommission(quote,[defaults,specific],'OM-PTN-TEST');assert.equal(own.total,280);assert.equal(own.items[0].sharePercent,50);assert.equal(own.items[0].quantity,20);
 assert.equal(partnerCommission(quote,[defaults,{...specific,enabled:false}],'OM-PTN-TEST'),null);
 assert.equal(partnerCommission(quote,[{...defaults,overridePercent:80,version:2}],'OTHER').items[0].ruleVersion,2);assert.equal(common.items[0].ruleVersion,1);assert.equal(common.total,168);
});
