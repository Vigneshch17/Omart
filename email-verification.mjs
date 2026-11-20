import {randomInt,randomBytes,createHmac,timingSafeEqual} from 'node:crypto';
const digest=(id,code,nonce,secret)=>createHmac('sha256',secret).update(JSON.stringify([id,nonce,code])).digest('hex');
export function verificationChallenge(id,secret,previous=null,now=Date.now()){
 const recent=previous&&now-Date.parse(previous.windowAt)<3600000;
 if(previous&&now-Date.parse(previous.sentAt)<60000)throw Object.assign(new Error('Wait one minute before requesting another code.'),{status:429});
 if(recent&&previous.sends>=5)throw Object.assign(new Error('Too many codes requested. Try again in an hour.'),{status:429});
 const code=String(randomInt(0,1000000)).padStart(6,'0'),nonce=randomBytes(16).toString('hex');
 return {code,record:{nonce,codeHash:digest(id,code,nonce,secret),attempts:0,expiresAt:new Date(now+600000).toISOString(),sentAt:new Date(now).toISOString(),windowAt:recent?previous.windowAt:new Date(now).toISOString(),sends:recent?previous.sends+1:1}};
}
export function verificationMatches(id,code,record,secret,now=Date.now()){
 if(!record||record.attempts>=5||Date.parse(record.expiresAt)<=now||typeof code!=='string'||!/^\d{6}$/.test(code))return false;
 return timingSafeEqual(Buffer.from(digest(id,code,record.nonce,secret),'hex'),Buffer.from(record.codeHash,'hex'));
}
