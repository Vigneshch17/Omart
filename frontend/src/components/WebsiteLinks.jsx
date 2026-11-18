import websites from '../data/websiteLinks.json';
import './website-links.css';

function destination(value){
 try{const url=new URL(value);return ['https:','http:'].includes(url.protocol)&&!url.username&&!url.password?url.href:null}catch{return null}
}

export default function WebsiteLinks(){
 const links=websites.map(site=>({...site,href:destination(site.url)})).filter(site=>site.href&&site.name);
 return <section className="website-links shop-section" id="other-websites" aria-labelledby="websiteLinksTitle">
   <div className="shop-section-head"><div><div className="shop-eyebrow">MORE TO EXPLORE</div><h2 id="websiteLinksTitle">Explore our other websites</h2><p className="website-links-intro">Discover more destinations, all in one place.</p></div></div>
   {links.length?<div className="website-links-grid">{links.map(site=><a className="website-link-card" key={site.href} href={site.href}><span className="website-link-icon" aria-hidden="true">↗</span><h3>{site.name}</h3>{site.description&&<p>{site.description}</p>}<span className="website-link-action">Visit website →</span></a>)}</div>:<div className="website-links-empty"><span className="website-link-icon" aria-hidden="true">↗</span><div><h3>More coming soon</h3><p>New destinations to explore will appear here.</p></div><span className="website-links-soon">STAY TUNED</span></div>}
 </section>;
}
