const generatedProductImages = {
  "wild forest honey": "img/products/honey-v1.png",
  "cold pressed coconut oil": "img/products/coconut-oil-v1.png",
  "organic turmeric powder": "img/products/turmeric-v1.png",
  "wood pressed groundnut oil": "img/products/groundnut-oil-v1.png",
  "neem & tulsi soap": "img/products/soap-v1.png",
  "raw jackfruit chips": "img/products/jackfruit-chips-v1.png",
  "organic jaggery": "img/products/jaggery-v1.png",
  "cold pressed sesame oil": "img/products/sesame-oil-v1.png"
};
function applyProductImages(products) { return products.map(product => ({...product, imageUrl: product.imageUrl || generatedProductImages[String(product.name || '').trim().toLowerCase()] || ''})); }
/* Shared catalog source for the storefront and individual product pages. */
async function loadCatalog() {
  let response;
  try { response = await fetch(new URL('api/products', document.baseURI), { cache: 'no-store' }); }
  catch { return loadStaticCatalog(); }
  if (response.ok && response.headers.get('content-type')?.includes('application/json')) {
    const products = await response.json();
    if (!Array.isArray(products)) throw new Error('Invalid product catalog response.');
    return applyProductImages(products);
  }
  // Static previews do not implement the Node API. Use the saved public catalog.
  if ([404, 405].includes(response.status) || response.ok && !response.headers.get('content-type')?.includes('application/json')) return loadStaticCatalog();
  throw new Error('Unable to load products. Please try again.');
}
async function loadStaticCatalog() {
  const response = await fetch(new URL('data/products.json', document.baseURI), { cache: 'no-store' });
  if (!response.ok) throw new Error('Unable to load products. Start the OMart server or try again.');
  const products = await response.json();
  if (!Array.isArray(products)) throw new Error('Invalid product catalog response.');
  return applyProductImages(products);
}
