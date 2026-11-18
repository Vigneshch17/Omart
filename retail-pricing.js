// Shared retail pricing for classic pages, React, and authoritative checkout quotes.
(function () {
  const PROMO_CATEGORIES = new Set(['Pantry', 'Oils & Ghee', 'Natural Care']);
  const toPaise = amount => Math.round(Number(amount) * 100);
  const money = value => '₹' + Number(value).toLocaleString('en-IN', {maximumFractionDigits:2});
  function effectiveDiscountPercent(product) {
    return product.discountPercent === undefined
      ? (PROMO_CATEGORIES.has(product.category) ? 10 : 0)
      : Number(product.discountPercent);
  }
  function sellingPaise(product) {
    return Math.round(toPaise(product.price) * (100 - effectiveDiscountPercent(product)) / 100);
  }
  const salePrice = product => sellingPaise(product) / 100;
  function cartTotals(cart, products, customer = null) {
    const catalog = new Map(products.map(p => [Number(p.id), p]));
    let subtotal = 0, discounted = 0;
    const issues = [];
    for (const item of cart) {
      const p = catalog.get(Number(item.id));
      if (!p) { issues.push({id:item.id, message:'This product is no longer available.'}); continue; }
      if (item.quantity > Math.min(Number(p.quantity), 100)) issues.push({id:item.id, message:'Requested quantity exceeds available stock or the order limit.'});
      subtotal += toPaise(p.price) * item.quantity;
      discounted += sellingPaise(p) * item.quantity;
    }
    const welcome = customer && !customer.used ? Math.round(discounted * .05) : 0;
    return {subtotal:subtotal / 100, categorySavings:(subtotal - discounted) / 100,
      welcomeSavings:welcome / 100, total:(discounted - welcome) / 100, issues};
  }
  globalThis.OMartPricing = Object.freeze({PROMO_CATEGORIES, toPaise, money,
    effectiveDiscountPercent, sellingPaise, salePrice, cartTotals});
})();
