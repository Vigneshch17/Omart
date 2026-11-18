import {useRef,useEffect,useState} from 'react';
export default function SourceShelf(){const track=useRef(null),[atStart,setStart]=useState(true),[atEnd,setEnd]=useState(false);useEffect(()=>{const el=track.current;const update=()=>{setStart(el.scrollLeft<2);setEnd(el.scrollLeft+el.clientWidth>=el.scrollWidth-2)};el.addEventListener('scroll',update,{passive:true});window.addEventListener('resize',update);update();return()=>{el.removeEventListener('scroll',update);window.removeEventListener('resize',update)}},[]);function move(direction){const el=track.current;el.scrollBy({left:direction*((el.querySelector('article')?.getBoundingClientRect().width||300)+20),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}return (<section className="source-shelf" id="source-to-shelf" aria-labelledby="sourceShelfTitle">
    <div className="source-shelf-heading">
      <div><p className="source-shelf-eyebrow">From source to shelf</p><h2 id="sourceShelfTitle">How a pack gets <em>to you.</em></h2></div>
      <p>A little more care in what we choose, how it’s made, and the everyday moments it becomes part of.</p>
    </div>
    <div className="source-shelf-track" id="sourceShelfTrack" ref={track} tabIndex="0" aria-label="From source to shelf steps">
      <article className="source-shelf-card"><span className="source-shelf-card__n">01</span>
        <div className="source-shelf-icon" aria-hidden="true"><svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M24 42V22"/><path d="M24 26c-8 0-13-5-13-13 8 0 13 5 13 13Z"/><path d="M24 22c0-7 4-12 12-12 0 7-4 12-12 12Z"/><path d="M14 42h20"/></svg></div>
        <h3>Good starts at the source</h3><p>We look for honest ingredients and thoughtful makers, so what you bring home has a story worth sharing.</p></article>
      <article className="source-shelf-card"><span className="source-shelf-card__n">02</span>
        <div className="source-shelf-icon" aria-hidden="true"><svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6h12v6l4 6v20a4 4 0 0 1-4 4H18a4 4 0 0 1-4-4V18l4-6Z"/><path d="M14 24h20"/><path d="M24 30c-2 2.4-3 4-3 5.2a3 3 0 0 0 6 0c0-1.2-1-2.8-3-5.2Z"/></svg></div>
        <h3>Made with care, kept simple</h3><p>Wood-pressed and cold-pressed oils, raw honey, stone-ground spices: traditional ways of making, nothing added for show.</p></article>
      <article className="source-shelf-card source-shelf-card--photo">
        <img src="/omart-rice-blackgram.jpeg" alt="O’Mart organic rice and split black gram in kraft packs" loading="lazy" />
        <div><span className="source-shelf-card__n" style={{"color":"rgb(255 255 255 / .7)"}}>03</span><h3>Packed so you can see it</h3><p>Kraft pouches with a clear window: you see exactly what you’re buying before you open it.</p></div></article>
      <article className="source-shelf-card"><span className="source-shelf-card__n">04</span>
        <div className="source-shelf-icon" aria-hidden="true"><svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 22 24 9l16 13"/><path d="M12 19v20h24V19"/><path d="M20 39V28h8v11"/></svg></div>
        <h3>Better choices, one day at a time</h3><p>From seeds and grains to the staples in your kitchen: thoughtful ingredients for the rhythms of home.</p></article>
      <article className="source-shelf-card source-shelf-card--dark"><p className="eyebrow">Questions?</p><h3>Ask us about any product.</h3><p>Sizes, sourcing, what goes with what. Message us and a real person replies.</p><a className="source-shelf-whatsapp" href="https://wa.me/917672000284?text=Hi%20O%27Mart%2C%20I%20have%20a%20question%20about%20a%20product." target="_blank" rel="noopener">Ask on WhatsApp</a></article>
    </div>
    <div className="source-shelf-controls"><span>Follow the journey <span aria-hidden="true">→</span></span><div><button type="button" id="sourceShelfPrev" onClick={() => move(-1)} disabled={atStart} aria-label="Previous journey cards" aria-controls="sourceShelfTrack">←</button><button type="button" id="sourceShelfNext" onClick={() => move(1)} disabled={atEnd} aria-label="Next journey cards" aria-controls="sourceShelfTrack">→</button></div></div>
  </section>);}
