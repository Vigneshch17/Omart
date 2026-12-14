import {motion,useMotionValue,useSpring,useReducedMotion} from 'motion/react';
import ProductImage from './ProductImage';
import {safeImage} from '../api/catalog';

export default function CategoryGrid({products}) {
 const categories = new Map();
 for (const product of products) {
  if (!product.category) continue;
  const current = categories.get(product.category);
  if (!current || (!safeImage(current.imageUrl) && safeImage(product.imageUrl))) {
   categories.set(product.category, product);
  }
 }

 return <section className="category-section category-collection" aria-labelledby="categoryTitle">
  <div className="category-heading">
   <h2 id="categoryTitle">Find Your Everyday Essentials</h2>
  </div>
  <div className="category-grid category-photo-grid">
   {[...categories].map(([category, product],index) => <CategoryCard key={category} category={category} product={product} index={index}/>)}

  </div>
 </section>;
}

function CategoryCard({category,product,index}){
 const reduced=useReducedMotion(),x=useMotionValue(0),y=useMotionValue(0),lift=useMotionValue(0);
 const rotateX=useSpring(x,{stiffness:180,damping:24}),rotateY=useSpring(y,{stiffness:180,damping:24}),offset=useSpring(lift,{stiffness:180,damping:24});
 function reset(){x.set(0);y.set(0);lift.set(0)}
 function move(event){if(reduced||event.pointerType!=='mouse'||!window.matchMedia('(hover:hover) and (pointer:fine)').matches)return;const rect=event.currentTarget.getBoundingClientRect();x.set(-((event.clientY-rect.top)/rect.height-.5)*8);y.set(((event.clientX-rect.left)/rect.width-.5)*8);lift.set(-4)}
 return <motion.div className="category-motion-slot" initial={reduced?false:{opacity:0,y:16}} whileInView={{opacity:1,y:0}} transition={{duration:.45,delay:Math.min(index,5)*.05}} viewport={{once:true,amount:.15}}><motion.a className="category-photo-card category-motion-card" href="/store/#shop" data-shop-category={category} style={reduced?{rotateX:0,rotateY:0,y:0}:{rotateX,rotateY,y:offset,transformPerspective:900}} onPointerMove={move} onPointerLeave={reset} onPointerCancel={reset} onBlur={reset}>
 <div aria-hidden="true" className="category-photo-visual"><ProductImage className="category-photo-image" product={product}/></div>
 <div className="category-photo-copy"><h3>{category}</h3><span className="category-explore" aria-hidden="true">Explore →</span></div>
 </motion.a></motion.div>
}
