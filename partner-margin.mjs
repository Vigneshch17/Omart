function percent(value,label,nullable=false){
 if(nullable&&(value===null||value===undefined||value===''))return null;
 if(typeof value!=='number'||!Number.isFinite(value)||value<0||value>100||Math.round(value*100)/100!==value)throw new Error(`${label} must be between 0 and 100, with at most 2 decimal places.`);
 return value;
}
export function marginRuleId(productId,partnerId){return `${productId}:${partnerId||'*'}`}
export function marginRule(body){
 if(!Number.isSafeInteger(body.productId)||body.productId<1)throw new Error('Select a product / unit.');
 const partnerId=body.partnerId||null;if(partnerId!==null&&(typeof partnerId!=='string'||!/^[-a-zA-Z0-9]{1,100}$/.test(partnerId)))throw new Error('Select a valid partner.');
 if(typeof body.enabled!=='boolean')throw new Error('Choose whether this margin rule is enabled.');
 if(!['margin','selling-price'].includes(body.basis))throw new Error('Choose the commission calculation basis.');
 const result={id:marginRuleId(body.productId,partnerId),productId:body.productId,partnerId,enabled:body.enabled,basis:body.basis,marginPercent:percent(body.marginPercent,'Unit margin'),lowBandSharePercent:percent(body.lowBandSharePercent??30,'20–49% band share'),highBandSharePercent:percent(body.highBandSharePercent??70,'50–80% band share'),overridePercent:percent(body.overridePercent,'Partner share override',true)};
 if(result.enabled&&result.overridePercent===null&&(result.marginPercent<20||result.marginPercent>80))throw new Error('Set a partner share override for margins below 20% or above 80%.');
 return result;
}
export function calculatePartnerMargin(rule,unitPrice,quantity=1){
 const checked=marginRule(rule);
 if(typeof unitPrice!=='number'||!Number.isFinite(unitPrice)||unitPrice<0||unitPrice>100000000||Math.round(unitPrice*100)/100!==unitPrice)throw new Error('Enter a unit selling price with at most 2 decimal places.');
 if(!Number.isSafeInteger(quantity)||quantity<1||quantity>1000000)throw new Error('Enter between 1 and 1,000,000 whole units.');
 const unitPaise=BigInt(Math.round(unitPrice*100)),marginBps=BigInt(Math.round(checked.marginPercent*100));
 const share=checked.enabled?(checked.overridePercent??(checked.marginPercent>=50?checked.highBandSharePercent:checked.lowBandSharePercent)):0;
 const round=(n,d)=>(n+d/2n)/d;
 const margin=round(unitPaise*marginBps,10000n),base=checked.basis==='margin'?margin:unitPaise;
 const partner=round(base*BigInt(Math.round(share*100)),10000n),units=BigInt(quantity);
 if(partner*units>BigInt(Number.MAX_SAFE_INTEGER)||unitPaise*units>BigInt(Number.MAX_SAFE_INTEGER))throw new Error('The calculation exceeds the supported order value.');
 return {quantity,unitPrice,marginPercent:checked.marginPercent,effectiveSharePercent:share,basis:checked.basis,marginPerUnit:Number(margin)/100,partnerPerUnit:Number(partner)/100,companyMarginPerUnit:Number(margin-partner)/100,partnerTotal:Number(partner*units)/100,companyMarginTotal:Number((margin-partner)*units)/100};
}
export function partnerCommission(quote,rules,partnerId){
 const items=[];
 for(const line of quote.items){
  const rule=rules.find(row=>row.productId===line.id&&row.partnerId===partnerId)||rules.find(row=>row.productId===line.id&&!row.partnerId);
  if(!rule?.enabled)continue;
  const unitPrice=Math.round(Math.round(line.mrp*100)*(100-quote.discountPercent)/100)/100;
  const result=calculatePartnerMargin(rule,unitPrice,line.quantity);
  items.push({productId:line.id,sku:line.sku,packQuantity:line.packQuantity,quantity:line.quantity,unitPrice,basis:result.basis,sharePercent:result.effectiveSharePercent,perUnit:result.partnerPerUnit,total:result.partnerTotal,ruleId:rule.id,ruleVersion:rule.version});
 }
 if(!items.length)return null;
 return {rulesVersion:'partner-margin-v1',total:items.reduce((sum,row)=>sum+Math.round(row.total*100),0)/100,items};
}
