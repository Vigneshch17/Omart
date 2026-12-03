import nodemailer from 'nodemailer';
import {resendSettings,createResendTransport} from './resend-mail.mjs';
import {brevoSettings,createBrevoTransport} from './brevo-mail.mjs';

const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function welcomeTemplate(customer,origin){
 const url=new URL('/store/',origin).href,name=String(customer.name).replace(/[\r\n]/g,' ');
 const text=`Hi ${name},\n\nWelcome to O’Mart! Your account has been created with ${customer.email}.\n\nExplore our collection of organic foods, pantry essentials, and natural care products. Enjoy 5% off your first order, subject to eligibility at checkout.\n\nStart shopping: ${url}\n\nSign in anytime to view your orders and follow their progress.\n\nNeed help? Chat with us on WhatsApp: https://wa.me/917672000284\n\nWarm regards,\nTeam O’Mart`;
 const html=`<!doctype html><html><body style="margin:0;background:#fbf6ed;font-family:Arial,sans-serif;color:#3c2a1f"><div style="max-width:560px;margin:auto;padding:32px 24px"><h1 style="color:#855019">Welcome to O’Mart!</h1><p>Hi ${escape(name)},</p><p>Your account has been created with <strong>${escape(customer.email)}</strong>.</p><p>Explore our collection of organic foods, pantry essentials, and natural care products. Enjoy <strong>5% off your first order</strong>, subject to eligibility at checkout.</p><p style="margin:28px 0"><a href="${escape(url)}" style="background:#a54519;color:#fff;padding:14px 22px;border-radius:8px;text-decoration:none">Start shopping</a></p><p>Sign in anytime to view your orders and follow their progress.</p><p>Need help? <a href="https://wa.me/917672000284">Chat with us on WhatsApp</a>.</p><p>Warm regards,<br><strong>Team O’Mart</strong></p></div></body></html>`;
 return {to:{name,address:customer.email},subject:`Welcome to O’Mart, ${name}!`,text,html};
}
export function verificationTemplate(customer,code){
 return {to:{name:customer.name,address:customer.email},subject:'Verify your O’Mart email address',text:`Hi ${String(customer.name).replace(/[\r\n]/g,' ')},\n\nYour O’Mart verification code is: ${code}\n\nThis code expires in 10 minutes. Enter it on the email verification screen to activate your account, then log in. Never share this code. If you did not sign up, ignore this email.\n\nTeam O’Mart`,html:`<div style="font-family:Arial,sans-serif;max-width:560px;padding:24px"><h1>Verify your email</h1><p>Hi ${escape(customer.name)},</p><p>Enter this code on O’Mart to activate your account, then log in:</p><p style="font-size:32px;font-weight:bold;letter-spacing:6px">${escape(code)}</p><p>This code expires in 10 minutes. Never share it. If you did not sign up, ignore this email.</p><p>Team O’Mart</p></div>`};
}
export function loginCodeTemplate(customer,code){
 return {to:{name:customer.name,address:customer.email},subject:'Your O’Mart sign-in code',text:`Hi ${String(customer.name).replace(/[\r\n]/g,' ')},\n\nYour O’Mart sign-in code is: ${code}\n\nIt expires in 10 minutes and can be used once. Never share this code. If you did not request it, ignore this email.\n\nTeam O’Mart`,html:`<div style="font-family:Arial,sans-serif;max-width:560px;padding:24px"><h1>Sign in to O’Mart</h1><p>Hi ${escape(customer.name)},</p><p>Your one-time sign-in code:</p><p style="font-size:32px;font-weight:bold;letter-spacing:6px">${escape(code)}</p><p>Expires in 10 minutes. Never share it. If you did not request it, ignore this email.</p></div>`};
}
export function smtpSettings(env){
 const keys=['OMART_SMTP_HOST','OMART_SMTP_USER','OMART_SMTP_PASSWORD','OMART_MAIL_FROM'];
 if(!keys.some(key=>env[key]))return null;
 if(keys.some(key=>!env[key]))throw new Error('Set OMART_SMTP_HOST, OMART_SMTP_USER, OMART_SMTP_PASSWORD and OMART_MAIL_FROM for welcome emails.');
 const port=Number(env.OMART_SMTP_PORT||587);
 if(!Number.isInteger(port)||port<1||port>65535)throw new Error('Invalid OMART_SMTP_PORT.');
 const origin=new URL(env.OMART_PUBLIC_ORIGIN||'');
 if(!['https:','http:'].includes(origin.protocol)||origin.username||origin.password||origin.pathname!=='/'||origin.search||origin.hash)throw new Error('Set OMART_PUBLIC_ORIGIN to your storefront origin for welcome emails.');
 if(/[\r\n]/.test(env.OMART_MAIL_FROM)||env.OMART_MAIL_REPLY_TO&&/[\r\n]/.test(env.OMART_MAIL_REPLY_TO))throw new Error('Invalid email sender settings.');
 return {origin:origin.origin,from:env.OMART_MAIL_FROM,replyTo:env.OMART_MAIL_REPLY_TO||undefined,transport:{host:env.OMART_SMTP_HOST,port,secure:port===465,requireTLS:port!==465,auth:{user:env.OMART_SMTP_USER,pass:env.OMART_SMTP_PASSWORD},connectionTimeout:10000,greetingTimeout:10000,socketTimeout:15000,dnsTimeout:10000,disableFileAccess:true,disableUrlAccess:true}};
}
export function createWelcomeMailer({env,claim,complete,createTransport=nodemailer.createTransport,fetchImpl=fetch,logger=console}){
 const provider=env.OMART_EMAIL_PROVIDER||'smtp';
 if(!['smtp','resend','brevo'].includes(provider))throw new Error('OMART_EMAIL_PROVIDER must be smtp, resend or brevo.');
 const settings=provider==='brevo'?brevoSettings(env):provider==='resend'?resendSettings(env):smtpSettings(env);
 const transport=settings?(provider==='brevo'?createBrevoTransport(settings,fetchImpl):provider==='resend'?createResendTransport(settings,fetchImpl):createTransport(settings.transport)):null;
 let running=null,stopped=false,timer=null;
 async function deliver(){
  for(let i=0;i<10&&!stopped;i++){
   const customer=await claim();if(!customer)break;
   try{const result=await transport.sendMail({from:settings.from,replyTo:settings.replyTo,...welcomeTemplate(customer,settings.origin)});if(!result.accepted?.length)throw new Error('Recipient not accepted');await complete(customer,true)}
   catch{await complete(customer,false);logger.warn('Welcome email delivery failed; retry scheduled where attempts remain. Customer: '+customer.id)}
  }
 }
 function wake(){if(!transport||stopped)return Promise.resolve();if(!running)running=deliver().catch(()=>logger.warn('Welcome email queue unavailable; will retry.')).finally(()=>{running=null});return running}
 return {enabled:Boolean(transport),wake,async sendLoginCode(customer,code){if(!transport)throw new Error('Email transport unavailable');const result=await transport.sendMail({from:settings.from,replyTo:settings.replyTo,...loginCodeTemplate(customer,code)});if(!result.accepted?.length)throw new Error('Recipient not accepted')},async sendVerification(customer,code){if(!transport)throw new Error('Email transport unavailable');const result=await transport.sendMail({from:settings.from,replyTo:settings.replyTo,...verificationTemplate(customer,code)});if(!result.accepted?.length)throw new Error('Recipient not accepted')},start(){if(!transport){logger.warn('Email verification requires email provider configuration.');return}timer=setInterval(wake,30000);timer.unref?.();void wake()},async stop(){stopped=true;clearInterval(timer);await running;transport?.close?.()}};
}
