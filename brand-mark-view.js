// Shared, lazy 3D brand mark used by both storefronts.
export function mountBrandMark(stage) {
  stage.dataset.markState = 'poster';
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData === true ||
      !('IntersectionObserver' in window) || !('ResizeObserver' in window)) return () => {};

  const controller = new AbortController();
  let destroyed = false, model = null;
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    stage.dataset.markState = 'loading';
    (async () => {
      try {
        const [{createMark}, response] = await Promise.all([
          import('./mark3d.js'),
          fetch('/img/mark.svg', {signal:controller.signal})
        ]);
        if (!response.ok) throw new Error('Could not load the OMart mark.');
        const svg = await response.text();
        if (destroyed) return;
        const created = await createMark(stage, {
          svg, colors:['#f3ecdc', '#d9a85c'], depth:0.26, bevel:0.028,
          dust:!matchMedia('(pointer: coarse)').matches, idle:false, interactive:true, progressRotation:false
        });
        if (destroyed) { created?.destroy(); return; }
        model = created;
        stage.dataset.markState = model ? 'ready' : 'fallback';
      } catch (error) {
        if (!destroyed) {
          stage.dataset.markState = 'fallback';
          console.warn('The 3D OMart mark could not be loaded. Showing the logo instead.', error);
        }
      }
    })();
  }, {rootMargin:'160px'});
  observer.observe(stage);

  return () => {
    destroyed = true;
    controller.abort();
    observer.disconnect();
    model?.destroy();
  };
}
