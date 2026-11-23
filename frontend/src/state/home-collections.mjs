export function homeCollections(products) {
 const bestsellers=products.filter(product=>product.bestseller===true).slice(0,8);
 const categories=[...new Set(products.map(product=>product.category))];
 const category=categories.includes('Millets')?'Millets':categories[0];
 return {bestsellers,category,featured:products.filter(product=>product.category===category).slice(0,8)};
}
