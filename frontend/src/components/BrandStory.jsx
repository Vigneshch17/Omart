import {useEffect,useRef} from 'react';
import {mountBrandMark} from '../../../brand-mark-view.js';
import '../../../brand-mark.css';
export default function BrandStory(){const stage=useRef(null);useEffect(()=>mountBrandMark(stage.current),[]);return (<section className="brand-mark-section" aria-labelledby="brandMarkTitle">
<div className="brand-mark-grid">
<div className="brand-mark-copy">
<div className="shop-eyebrow">The O’Mart way</div>
<h2 id="brandMarkTitle">Good food comes full circle.</h2>
<p>Our mark celebrates the connection between thoughtful growing, careful making, and the goodness we bring home.</p>
<a href="#our-way">Discover our story&nbsp; →</a>
</div>
<div className="brand-mark-stage" ref={stage} data-brand-mark aria-hidden="true"><img className="brand-mark-poster" src="/img/mark.svg" alt="" width="1100" height="1360" /></div>
</div>
</section>);}
