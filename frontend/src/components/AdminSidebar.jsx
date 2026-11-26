export const adminSections={
 dashboard:{title:'Dashboard',description:'Your store at a glance. Monitor orders, stock and partner activity.'},
 catalog:{title:'Products',description:'Manage your listings, pack sizes, images and stock. Make quick edits in one place.'},
 orders:{title:'Orders',description:'Review customer orders and manage fulfillment from processing to delivery.'},
 partners:{title:'Partners',description:'Manage wholesale accounts, supplier applications and partner requests.'},
 abandoned:{title:'Cart follow-ups',description:'Review saved carts and manage customer follow-up activity.'},
 vendors:{title:'Vendor submissions',description:'Review vendor product information, documents and media.'},
 margins:{title:'Partner margins',description:'Manage product and partner margin rules.'},
 access:{title:'Staff access',description:'Manage access credentials for your delivery and media teams.'},
};
function NavIcon({name}){
 const paths={dashboard:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',catalog:'m12 3 9 5-9 5-9-5 9-5 M3 8v9l9 5 9-5V8 M12 13v9',orders:'M6 3h12v18H6z M9 8h6 M9 12h6 M9 16h4',partners:'M4 21v-7h16v7 M8 14V7h8v7 M11 3h2v4',abandoned:'M3 4h2l3 12h10l3-9H6 M9 20h1 M17 20h1',vendors:'M3 21h18 M5 21V8l7-5 7 5v13 M9 21v-8h6v8',margins:'M5 4h14v16H5z M8 8h8 M8 12h8 M8 16h4',access:'M12 3 3 7v5c0 5 9 10 9 10s9-5 9-10V7l-9-4 M9 12l2 2 4-4'};
 return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]}/></svg>;
}
export default function AdminSidebar({section,onSelect,products,orders,onLogout,busy}){
 return <aside className="admin-sidebar"><a className="admin-sidebar-brand" href="/store/"><img src="/omart.jpeg" alt="O’Mart Organic logo"/><span>Admin back office</span></a><nav aria-label="Admin navigation">{[['Overview',['dashboard']],['Store management',['catalog','orders','partners','abandoned']],['Operations',['vendors','margins','access']]].map(([group,items])=><div className="admin-sidebar-group" key={group}><p>{group}</p>{items.map(key=><button type="button" key={key} className={section===key?'active':''} aria-current={section===key?'page':undefined} onClick={()=>onSelect(key)}><NavIcon name={key}/><span>{adminSections[key].title}</span>{key==='catalog'&&<small>{products}</small>}{key==='orders'&&<small>{orders}</small>}</button>)}</div>)}</nav><div className="admin-sidebar-account"><span className="admin-avatar" aria-hidden="true">OM</span><div><strong>Store administrator</strong><small>O’Mart operations</small></div><button type="button" onClick={onLogout} disabled={busy}>Sign out ↗</button></div></aside>;
}
