export function upiPayment({payee, name, total, reference}) {
 if (!/^[a-zA-Z0-9.\-_]+@[a-zA-Z0-9]+$/.test(payee || '')) throw new Error('A valid merchant UPI ID is required.');
 if (!Number.isFinite(total) || total <= 0) throw new Error('A positive payment amount is required.');
 if (!reference) throw new Error('A payment reference is required.');
 const query = new URLSearchParams({pa:payee,pn:name || 'OMart',am:total.toFixed(2),cu:'INR',tr:reference,tn:'OMart shopping bag'});
 return `upi://pay?${query}`;
}
