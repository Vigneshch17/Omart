export function pageTitle(route,product){
 if(route.admin)return 'Admin operations | O’Mart';
 if(route.staff)return (route.staff==='media'?'Media Manager':'Delivery Manager')+' | O’Mart';
 if(route.account)return ({signup:'Create an account',login:'Customer login'}[route.account]||'My account')+' | O’Mart';
 if(route.partners)return 'Partner and vendor desk | O’Mart';
 if(route.checkout)return 'Checkout | O’Mart';
 if(route.tracking)return 'Track your order | O’Mart';
 if(route.productId)return (product?.name||'Product unavailable')+' | O’Mart';
 if(route.catalog)return 'Shop all products | O’Mart';
 return 'O’Mart Organic — Naturally good';
}
