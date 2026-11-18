import test from 'node:test';
import assert from 'node:assert/strict';
import QRCode from 'qrcode';
import {upiPayment} from '../frontend/src/state/upi.mjs';

test('UPI payment encodes recipient, exact cart amount, currency and reference',async()=>{
 const uri=upiPayment({payee:'abcde@ybl',name:'OMart & Co',total:796.29,reference:'OMART-test'});
 const parsed=new URL(uri);
 assert.equal(parsed.protocol,'upi:');
 assert.equal(parsed.hostname,'pay');
 assert.equal(parsed.searchParams.get('pa'),'abcde@ybl');
 assert.equal(parsed.searchParams.get('pn'),'OMart & Co');
 assert.equal(parsed.searchParams.get('am'),'796.29');
 assert.equal(parsed.searchParams.get('cu'),'INR');
 assert.equal(parsed.searchParams.get('tr'),'OMART-test');
 assert.match(await QRCode.toDataURL(uri),/^data:image\/png;base64,/);
 assert.notEqual(uri,upiPayment({payee:'abcde@ybl',total:359.1,reference:'OMART-next'}));
});

test('invalid recipients, empty carts and non-finite amounts cannot generate payment URIs',()=>{
 for(const total of [0,-1,NaN,Infinity])assert.throws(()=>upiPayment({payee:'abcde@ybl',total,reference:'test'}));
 assert.throws(()=>upiPayment({payee:'invalid',total:10,reference:'test'}));
 assert.throws(()=>upiPayment({payee:'abcde@ybl',total:10}));
});
