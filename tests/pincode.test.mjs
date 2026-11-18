import test from 'node:test';
import assert from 'node:assert/strict';
import {createPincodeLookup,postalLocations} from '../pincode-lookup.mjs';
import {customerDetails} from '../order-contract.mjs';
const office={Pincode:'600001',State:'Tamil Nadu',District:'Chennai',Country:'India'};
const payload=offices=>[{Status:'Success',PostOffice:offices}];

test('PIN lookup deduplicates post offices without confusing postal office names with districts',()=>{
 assert.deepEqual(postalLocations(payload([{...office,Name:'Chennai GPO'},{...office,Name:'Another office'}]),'600001'),{pincode:'600001',locations:[{state:'Tamil Nadu',district:'Chennai'}]});
 const result=postalLocations(payload([office,{...office,District:'Another district'},{...office,Pincode:'600002',District:'Wrong PIN'}]),'600001');assert.equal(result.locations.length,2);assert.ok(!result.locations.some(row=>row.district==='Wrong PIN'));
});

test('invalid and unknown PIN codes have clear errors and are not guessed',async()=>{
 let calls=0;const lookup=createPincodeLookup({fetcher:async()=>{calls++;return {ok:true,json:async()=>[{Status:'Error',PostOffice:null}]}}});
 for(const pin of ['000000','12345','6000011','abc600001'])await assert.rejects(lookup(pin),error=>error.status===400);
 assert.equal(calls,0);await assert.rejects(lookup('999999'),error=>error.status===404);
 assert.throws(()=>postalLocations(payload([{...office,District:'NA'}]),'600001'),error=>error.status===404);
});

test('repeated PIN lookups share requests and expire their successful cache',async()=>{
 let calls=0,time=0,release;const gate=new Promise(resolve=>{release=resolve});const lookup=createPincodeLookup({now:()=>time,fetcher:async(url,options)=>{calls++;assert.equal(url,'https://api.postalpincode.in/pincode/600001');assert.ok(options.signal);await gate;return {ok:true,json:async()=>payload([office])}}});
 const first=lookup('600001'),second=lookup('600001');release();assert.deepEqual(await first,await second);assert.equal(calls,1);await lookup('600001');assert.equal(calls,1);time=6*60*60*1000+1;await lookup('600001');assert.equal(calls,2);
});

test('provider failures and malformed responses allow manual entry and a later retry',async()=>{
 let attempts=0;const lookup=createPincodeLookup({fetcher:async()=>{if(++attempts===1)throw new Error('network down');return {ok:true,json:async()=>payload([office])}}});
 await assert.rejects(lookup('600001'),error=>error.status===503&&/manually/.test(error.message));assert.equal((await lookup('600001')).locations[0].district,'Chennai');
 for(const fetcher of [async()=>({ok:false}),async()=>({ok:true,json:async()=>({unexpected:true})}),async()=>{throw new DOMException('Timed out','TimeoutError')}])await assert.rejects(createPincodeLookup({fetcher})('600001'),error=>error.status===503);
});

test('district is retained for fulfillment and older order clients remain compatible',()=>{
 const customer={name:'Customer',phone:'9876543210',address:'12 Example Street',city:'Chennai',district:'Chennai',state:'Tamil Nadu',pincode:'600001'};
 assert.equal(customerDetails({customer}).district,'Chennai');const {district,...older}=customer;assert.equal(customerDetails({customer:older}).district,undefined);assert.throws(()=>customerDetails({customer:{...customer,district:'x'.repeat(81)}}));
});
