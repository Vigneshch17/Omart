export const escapeXml=value=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[char]));

export function sitemap(origin,products){
 const urls=[new URL('/store/',origin).href,...products.map(product=>new URL('/store/?product='+encodeURIComponent(product.id),origin).href)];
 return '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+[...new Set(urls)].map(url=>'<url><loc>'+escapeXml(url)+'</loc></url>').join('')+'</urlset>';
}

export function sendNotFound(req,res){
 if(req.url.startsWith('/api/')){res.writeHead(404,{'Content-Type':'application/json; charset=utf-8'});return res.end(req.method==='HEAD'?undefined:JSON.stringify({error:'Not found.'}))}
 res.writeHead(404,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-cache'});
 return res.end(req.method==='HEAD'?undefined:'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Page not found | O’Mart</title><style>body{margin:0;background:#fbf6ed;color:#57371f;font:18px/1.6 system-ui}main{max-width:600px;margin:15vh auto;padding:24px}a{color:#a54519}a:focus-visible{outline:3px solid #a54519;outline-offset:4px}</style></head><body><main><h1>Page not found</h1><p>This page may have moved or no longer exists.</p><a href="/store/">Back to O’Mart</a> · <a href="/store/#shop">Browse products</a></main></body></html>');
}
