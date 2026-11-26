import './promise-faq.css';

const promises = [
 ['leaf', 'Thoughtful sourcing', 'Ingredients chosen with everyday goodness in mind.'],
 ['bowl', 'Traditional staples', 'Millets, dals and flours for your kitchen.'],
 ['sun', 'Everyday variety', 'Discover spices, seeds, nuts and more.'],
 ['heart', 'Chosen with care', 'A considered collection for your home.'],
 ['list', 'Clear product details', 'Check ingredients, pack sizes and storage guidance.'],
 ['chat', 'A helping hand', 'Ask us about a product before you order.'],
];
const questions = [
 ['What can I shop for at O’Mart?', 'Explore our current collection of millets, dals and pulses, spices, flours, dry fruits and dates, edible seeds, jaggery, snacks and rolled flakes. Browse the catalog for the latest products and availability.'],
 ['How do I choose products for everyday use?', 'Start with the staples you enjoy cooking with. Each product page shows its pack size and available product details to help you choose.'],
 ['Where can I check ingredients and storage instructions?', 'Open a product’s detail page to see its ingredients, storage instructions, origin and shelf life where provided. If any details are missing, ask us on WhatsApp before ordering.'],
 ['Are all products gluten-free or suitable for allergies?', 'Suitability varies by product. Our range includes wheat and nuts. Check the product label and ask us about ingredients and possible cross-contact before buying for a dietary requirement.'],
 ['How can I get help with a product or order?', 'Message us on WhatsApp at +91 76720 00284. Share the product name or your order reference so we can help with your question.'],
];
function Icon({kind}) {
 const paths = {
  leaf: <><path d="M19 5C9 3 4 9 7 16c7 4 14-2 12-11Z"/><path d="m5 20 10-10"/></>,
  bowl: <><path d="M3 11h18c-1 7-5 9-9 9s-8-2-9-9Z"/><path d="M8 3v4m4-5v5m4-4v4"/></>,
  sun: <><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/></>,
  heart: <path d="M12 20S2 14 3 8c1-5 7-5 9-1 2-4 8-4 9 1 1 6-9 12-9 12Z"/>,
  list: <><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6m-6 4h6m-6 4h4"/></>,
  chat: <path d="M21 11a9 9 0 0 1-9 9H4l1-5a9 9 0 1 1 16-4Z"/>,
 };
 return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[kind]}</svg>;
}
export default function PromiseFaq() {
 return <section className="promise-faq" aria-label="Our promise and frequently asked questions">
  <div className="promise-panel">
   <div className="promise-panel-brand"><img className="promise-brand-logo" src="/omart.jpeg" alt="O’Mart Organic logo" width="1080" height="956" loading="lazy"/><span>GOODNESS FOR EVERYDAY</span></div>
   <h2>The O’Mart <strong>promise</strong></h2>
   <div className="promise-benefits">{promises.map(([kind,title,text])=><div className="promise-benefit" key={kind}><span className="promise-icon"><Icon kind={kind}/></span><h3>{title}</h3><p>{text}</p></div>)}</div>
  </div>
  <div className="faq-panel">
   <h2>FAQs</h2>
   <div>{questions.map(([question,answer])=><details className="faq-item" key={question}><summary><span className="faq-question-icon" aria-hidden="true">?</span><span>{question}</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><path d="m5 9 7 7 7-7"/></svg></summary><p>{answer}</p></details>)}</div>
   <a className="faq-contact" href="https://wa.me/917672000284" target="_blank" rel="noopener noreferrer">Still have a question? Chat on WhatsApp ↗</a>
  </div>
 </section>;
}
