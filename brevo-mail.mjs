import {createHash} from 'node:crypto';

function emailAddress(value){
 const raw=typeof value==='string'?value.trim():value?.address;
 if(typeof raw!=='string'||/[\r\n]/.test(raw))throw new Error('Invalid email address settings.');
 const match=/^(.*?)\s*<([^<>]+)>$/.exec(raw);
 const email=(match?match[2]:raw).trim();
 const name=match?match[1].trim().replace(/^"(.*)"$/,'$1'):typeof value==='object'?value.name:undefined;
 if(!/^[^\s<>@,;]+@[^\s<>@,;]+\.[^\s<>@,;]+$/.test(email)||name&&/[\r\n]/.test(name))throw new Error('Invalid email address settings.');
 return {email,...(name?{name}:{})};
}

export function brevoSettings(env){
 if(!env.OMART_BREVO_API_KEY?.trim()||!env.OMART_MAIL_FROM)throw new Error('Set OMART_BREVO_API_KEY and OMART_MAIL_FROM for Brevo email delivery.');
 if(/[\r\n]/.test(env.OMART_BREVO_API_KEY))throw new Error('Invalid Brevo API key settings.');
 let origin;try{origin=new URL(env.OMART_PUBLIC_ORIGIN||'')}catch{throw new Error('Set OMART_PUBLIC_ORIGIN to your storefront origin for emails.')}
 if(!['https:','http:'].includes(origin.protocol)||origin.username||origin.password||origin.pathname!=='/'||origin.search||origin.hash)throw new Error('Set OMART_PUBLIC_ORIGIN to your storefront origin for emails.');
 return {origin:origin.origin,from:env.OMART_MAIL_FROM,replyTo:env.OMART_MAIL_REPLY_TO||undefined,key:env.OMART_BREVO_API_KEY.trim(),sender:emailAddress(env.OMART_MAIL_FROM),...(env.OMART_MAIL_REPLY_TO?{replyAddress:emailAddress(env.OMART_MAIL_REPLY_TO)}:{})};
}

export function createBrevoTransport(settings,fetchImpl=fetch){
 return {async sendMail(mail){
  const recipient=emailAddress(mail.to);
  const payload={sender:settings.sender,to:[recipient],subject:mail.subject,textContent:mail.text,htmlContent:mail.html,...(settings.replyAddress?{replyTo:settings.replyAddress}:{})};
  const idempotencyKey=createHash('sha256').update(JSON.stringify(payload)).digest('hex');
  payload.headers={IdempotencyKey:idempotencyKey};
  let response;
  try{response=await fetchImpl('https://api.brevo.com/v3/smtp/email',{method:'POST',headers:{'api-key':settings.key,'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(payload),signal:AbortSignal.timeout(15000)})}catch{throw new Error('Brevo email request could not be completed.');}
  if(!response.ok)throw new Error('Brevo rejected the email request (HTTP '+response.status+').');
  let result;try{result=await response.json()}catch{throw new Error('Brevo did not confirm message acceptance.')}
  if(typeof result.messageId!=='string'||!result.messageId)throw new Error('Brevo did not confirm message acceptance.');
  return {accepted:[recipient.email]};
 },close(){}};
}
