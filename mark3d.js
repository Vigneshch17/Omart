// mark3d.js — turn any SVG logo into a premium extruded 3D mark (the "big moment"), driven by scroll progress.
// No textures to download: matcaps are painted on a 2D canvas. ~2 draw calls per material + 1 for dust.
// const mark = await createMark(container, { svg: '<svg …>…</svg>', colors: ['#f4efe6', '#c9a46a'], dust: true });
// section.addEventListener('scrub', e => mark?.setProgress(e.detail));      // from motion.js data-pin-scrub
import * as THREE from './vendor/three.module.min.js';
import { SVGLoader } from './vendor/SVGLoader.js';

const coarse = matchMedia('(pointer: coarse)').matches;

// Painted matcap: a lit sphere drawn with gradients. Works like a studio light setup, costs one texture.
export function paintMatcap(base = '#f4efe6', { rim = '#ffffff', shadow = null, size = 256 } = {}) {
  const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'), r = size / 2;
  const col = new THREE.Color(base), dark = shadow ? new THREE.Color(shadow) : col.clone().multiplyScalar(0.42);
  g.fillStyle = `#${dark.getHexString()}`; g.fillRect(0, 0, size, size);
  let gr = g.createRadialGradient(r * 0.75, r * 0.6, r * 0.05, r, r, r);       // key light, upper left
  gr.addColorStop(0, `#${col.clone().lerp(new THREE.Color('#fff'), 0.55).getHexString()}`);
  gr.addColorStop(0.45, `#${col.getHexString()}`); gr.addColorStop(1, `#${dark.getHexString()}`);
  g.fillStyle = gr; g.beginPath(); g.arc(r, r, r, 0, Math.PI * 2); g.fill();
  gr = g.createRadialGradient(r, r, r * 0.78, r, r, r);                        // rim light around the silhouette
  gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, rim); g.globalAlpha = 0.35;
  g.fillStyle = gr; g.beginPath(); g.arc(r, r, r, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1;
  g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.ellipse(r * 0.62, r * 0.5, r * 0.12, r * 0.07, -0.6, 0, Math.PI * 2); g.fill(); // specular
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export async function createMark(container, opts = {}) {
  const { svg, colors = ['#f4efe6', '#c9a46a'], depth = 0.22, bevel = 0.03, scale = 1, dust = true, idle = true,
    interactive = true, progressRotation = true } = opts;
  const dpr = Math.min(devicePixelRatio || 1, coarse ? 1.5 : 2);
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: dpr < 2, alpha: true, powerPreference: coarse ? 'low-power' : 'high-performance' }); }
  catch { return null; }                                                        // no WebGL: the CSS poster stays
  renderer.setPixelRatio(dpr); renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100); camera.position.set(0, 0, 7.4);

  // --- SVG → shapes → extruded geometry (one material per SVG fill colour, up to colors.length) ---
  const data = new SVGLoader().parse(svg);
  const groups = new Map();
  data.paths.forEach((p) => {
    const fill = p.userData?.style?.fill; if (!fill || fill === 'none') return;
    const key = fill.toLowerCase(); if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(...SVGLoader.createShapes(p));
  });
  const mats = colors.map((c) => new THREE.MeshMatcapMaterial({ matcap: paintMatcap(c) }));
  const mark = new THREE.Group(); let i = 0;
  const box = new THREE.Box3();
  for (const shapes of groups.values()) {
    const geo = new THREE.ExtrudeGeometry(shapes, { depth: 1, bevelEnabled: false, curveSegments: 10 });
    geo.computeBoundingBox(); box.union(geo.boundingBox);
    const mesh = new THREE.Mesh(geo, mats[Math.min(i, mats.length - 1)]); mesh.userData.layer = i; mark.add(mesh); i++;
  }
  // normalise: centre, flip SVG's y-down, fit to ~2.6 units tall, then apply depth/bevel in world units
  const size = box.getSize(new THREE.Vector3()), centre = box.getCenter(new THREE.Vector3());
  const s = (2.6 / Math.max(size.x, size.y)) * scale;
  mark.children.forEach((m) => {
    const shapes = m.geometry.parameters.shapes; m.geometry.dispose();
    m.geometry = new THREE.ExtrudeGeometry(shapes, { depth: depth / s, bevelEnabled: true, bevelThickness: bevel / s, bevelSize: bevel / s,
      bevelSegments: 4, curveSegments: 10 });
    m.geometry.translate(-centre.x, -centre.y, -(depth / s) / 2 + m.userData.layer * (0.06 / s)); // accent layer sits proud
  });
  mark.scale.set(s, -s, s);
  const pivot = new THREE.Group(); pivot.add(mark); scene.add(pivot);

  // --- dust: additive points around the mark ---
  let points = null;
  if (dust) {
    const n = coarse ? 90 : 200, pos = new Float32Array(n * 3);
    for (let k = 0; k < n; k++) { const r = 2 + Math.random() * 2.6, a = Math.random() * Math.PI * 2;
      pos.set([Math.cos(a) * r, (Math.random() - 0.5) * 4.5, Math.sin(a) * r - 1], k * 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d');
    const gr = x.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,240,210,1)');
    gr.addColorStop(0.35, 'rgba(220,198,160,.55)'); gr.addColorStop(1, 'rgba(220,198,160,0)'); x.fillStyle = gr; x.fillRect(0, 0, 32, 32);
    points = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.07, map: new THREE.CanvasTexture(c), transparent: true,
      depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.85 }));
    scene.add(points);
  }

  // --- sizing, input, loop ---
  const resize = () => { const w = container.clientWidth, h = container.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); };
  const ro = new ResizeObserver(resize); ro.observe(container); resize();
  const ptr = { x: 0, y: 0, tx: 0, ty: 0 };
  const onMove = (e) => { const r = container.getBoundingClientRect(); if(!r.width||!r.height)return; ptr.tx = Math.max(-3,Math.min(3,((e.clientX - r.left) / r.width - 0.5) * 2)); ptr.ty = Math.max(-1,Math.min(1,((e.clientY - r.top) / r.height - 0.5) * 2)); };
  // Touch drags stay on the model; vertical gestures remain native page scrolling.
  let touchId = null, touchX = 0;
  const onPointerDown = (e) => {
    if (e.pointerType !== 'touch' || !e.isPrimary || touchId !== null) return;
    touchId = e.pointerId; touchX = e.clientX;
    container.setPointerCapture(e.pointerId);
  };
  const onTouchMove = (e) => {
    if (e.pointerId !== touchId) return;
    const width = container.clientWidth;
    if (width) ptr.tx = Math.max(-3, Math.min(3, ptr.tx + (e.clientX - touchX) / width * 8));
    touchX = e.clientX;
  };
  const onTouchEnd = (e) => {
    if (e.pointerId !== touchId) return;
    touchId = null;
    if (container.hasPointerCapture(e.pointerId)) container.releasePointerCapture(e.pointerId);
  };
  const onMouseMove = (e) => { if (e.pointerType !== 'touch' && touchId === null) onMove(e); };
  if (interactive) {
    window.addEventListener('pointermove', onMouseMove, { passive: true });
    container.addEventListener('pointerdown', onPointerDown, { passive: true });
    container.addEventListener('pointermove', onTouchMove, { passive: true });
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) container.addEventListener(type, onTouchEnd);
  }
  let target = 0, prog = 0, raf = 0, running = false; const clock = new THREE.Clock();
  const loop = () => {
    raf = requestAnimationFrame(loop); const t = clock.getElapsedTime();
    ptr.x += (ptr.tx - ptr.x) * 0.12; ptr.y += (ptr.ty - ptr.y) * 0.12; prog += (target - prog) * 0.08;
    const sway = idle ? Math.sin(t * 0.55) * 0.32 : 0;
    pivot.rotation.y = sway + ptr.x * 0.55 + (progressRotation ? (1 - prog) * -1.9 + prog * 0.25 : 0);   // turns to face you as you scroll
    pivot.rotation.x = ptr.y * 0.25 + (idle ? Math.sin(t * 0.8) * 0.04 : 0);
    pivot.rotation.z = progressRotation ? (1 - prog) * 0.25 : 0;
    pivot.position.y = idle ? Math.sin(t * 1.1) * 0.06 : 0;
    if (points) { points.rotation.y = t * 0.04 + prog * 0.6; points.position.y = Math.sin(t * 0.3) * 0.1; }
    renderer.render(scene, camera);
  };
  const io = new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !running) { running = true; clock.start(); raf = requestAnimationFrame(loop); }
    else if (!e.isIntersecting && running) { running = false; cancelAnimationFrame(raf); clock.stop(); }
  }, { rootMargin: '100px' });
  renderer.compile(scene, camera); renderer.render(scene, camera);
  container.classList.add('is-ready'); io.observe(container);

  return {
    setProgress(p) { target = Math.max(0, Math.min(1, p)); },
    destroy() { io.disconnect(); ro.disconnect(); cancelAnimationFrame(raf); window.removeEventListener('pointermove', onMouseMove);
      container.removeEventListener('pointerdown', onPointerDown); container.removeEventListener('pointermove', onTouchMove);
      for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) container.removeEventListener(type, onTouchEnd);
      if (touchId !== null) onTouchEnd({pointerId:touchId});
      scene.traverse((o) => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.matcap?.dispose(); o.material?.dispose(); }); renderer.dispose(); renderer.domElement.remove(); container.classList.remove('is-ready'); },
  };
}
