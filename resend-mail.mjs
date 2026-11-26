import {createHash} from 'node:crypto';

export function resendSettings(env){
 if(!env.OMART_RESEND_API_KEY||!env.OMART_MAIL_FROM)throw new Error('Set OMART_RESEND_API_KEY and OMART_MAIL_FROM for HTTPS email delivery.');
 const origin=new URL(env.OMART_PUBLIC_ORIGIN||'');
 if(!['https:','http:'].includes(origin.protocol)||origin.username||origin.password||origin.pathname!=='/'||origin.search||origin.hash)throw new Error('Set OMART_PUBLIC_ORIGIN to your storefront origin for emails.');
 if(/[\r\n]/.test(env.OMART_MAIL_FROM)||env.OMART_MAIL_REPLY_TO&&/[\r\n]/.test(env.OMART_MAIL_REPLY_TO))throw new Error('Invalid email sender settings.');
 return {origin:origin.origin,from:env.OMART_MAIL_FROM,replyTo:env.OMART_MAIL_REPLY_TO||undefined,key:env.OMART_RESEND_API_KEY};
}

export function createResendTransport(settings,fetchImpl=fetch){
 return {async sendMail(mail){
  const recipient=typeof mail.to==='string'?mail.to:mail.to.address;
  const payload={from:mail.from,to:[recipient],subject:mail.subject,text:mail.text,html:mail.html,...(mail.replyTo?{reply_to:mail.replyTo}:{})};
  // Retry the same message safely without placing verification codes in headers.
  const key=createHash('sha256').update(JSON.stringify(payload)).digest('hex');
  const response=await fetchImpl('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+settings.key,'Content-Type':'application/json','Idempotency-Key':key},body:JSON.stringify(payload),signal:AbortSignal.timeout(15000)});
  if(!response.ok)throw new Error('Email provider rejected delivery.');
  const result=await response.json();if(!result.id)throw new Error('Email provider did not confirm delivery.');
  return {accepted:[recipient]};
 },close(){}};
}
