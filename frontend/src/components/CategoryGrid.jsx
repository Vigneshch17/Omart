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
   <h2 id="categoryTitle">Shop by category</h2>
  </div>
  <div className="category-grid category-photo-grid">
   {[...categories].map(([category, product]) => <a key={category} className="category-photo-card" href="#shop" data-shop-category={category}>
    <div aria-hidden="true" className="category-photo-visual"><ProductImage className="category-photo-image" product={product}/></div>
    <div className="category-photo-copy"><h3>{category}</h3></div>
   </a>)}
  </div>
 </section>;
}
