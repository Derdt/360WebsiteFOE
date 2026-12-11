// ---------------------------------------------------------------------------
//  Campus viewer: renderer, camera controls, map pins (with hover/click menu), hover tooltip.
//  Loaded by campus.html.
// ---------------------------------------------------------------------------
import * as THREE from 'three';
import { createWorld } from './world.js';
import { VR_DIR, BUILDINGS, MAP_SCALE, MAP_CENTER, GPS, PLACEABLES } from './config.js';
import { createGeoMapper } from './Gps-map.js';
import { t, placeText, getLang, setLang, onLang, LANGS } from './i18n.js';
import { createEditor } from './Editor.js';
import { createLoader } from './Loader.js';

const $ = (id) => document.getElementById(id);
const stage = $('stage'), pinLayer = $('pins');
const tooltip = $('tooltip'), hint = $('hint'), fallback = $('fallback');
// every piece of text that depends on the language registers a small repaint function here
const langHooks = [];
onLang(() => langHooks.forEach((f) => f()));

function fail(message, err) {
  try { loader.done(); } catch (e) { /* the loading screen may not exist yet */ }
  if (err) console.error(err);
  fallback.textContent = message; fallback.hidden = false;
}

const ICONS = {
  cap: '<svg viewBox="0 0 24 24"><path d="M12 3 1 9l11 6 9-4.9V17h2V9L12 3zM5 13.2v4L12 21l7-3.8v-4L12 17l-7-3.8z"/></svg>',
  bolt: '<svg viewBox="0 0 24 24"><path d="M11 21h-1l1-7H7.5c-.58 0-.57-.32-.38-.66C8.48 10.94 10.42 7.54 13 3h1l-1 7h3.5c.49 0 .56.33.47.51C12.96 17.55 11 21 11 21z"/></svg>',
  desk: '<svg viewBox="0 0 24 24"><path d="M21 2H3a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h7v2H8v2h8v-2h-2v-2h7a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2z"/></svg>',
  flask: '<svg viewBox="0 0 24 24"><path d="M9 2v2h1v5.2L4.6 18.5C4 19.6 4.8 21 6.1 21h11.8c1.3 0 2.1-1.4 1.5-2.5L14 9.2V4h1V2H9z"/></svg>',
  home: '<svg viewBox="0 0 24 24"><path d="M4 21V7l8-4 8 4v14h-6v-6h-4v6H4z"/></svg>',
  book: '<svg viewBox="0 0 24 24"><path d="M18 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2zM6 4h5v8l-2.5-1.5L6 12V4z"/></svg>',
  star: '<svg viewBox="0 0 24 24"><path d="M12 2l3 6.9 7.5.7-5.7 5 1.7 7.4L12 18l-6.5 4 1.7-7.4-5.7-5 7.5-.7z"/></svg>'
};

const loader = createLoader();       // loading screen: stays until the models are in
let loadTimeout = 0;

// Saved placements: one data file per kind (listed in PLACEABLES). A file that does not exist yet just means "none placed".
const PLACED = {};
await Promise.all(Object.entries(PLACEABLES).map(async ([kind, def]) => {
  try { PLACED[kind] = (await import('./' + def.file)).default || []; }
  catch (e) { PLACED[kind] = []; console.info('[' + kind + '] no ' + def.file + ' yet'); }
}));

function start() {
  loader.progress(0.08);
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true });
  } catch (err) { fail('This 3D campus needs WebGL. Please try another browser or device.', err); return; }
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;   // keeps the demo's look (see world.js)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  stage.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(52, 1, 0.2, 900);
  const world = createWorld(scene, PLACED);
  const places = world.places;
  {                                                       // loading screen follows the real downloads
    const ld = world.loading, finish = () => { clearTimeout(loadTimeout); loader.done(); };
    ld.onChange((l) => {
      if (l.done) { if (l.failed.length) console.warn('[loading] files that could not be loaded:', l.failed); finish(); return; }
      loader.progress(0.1 + 0.85 * (l.total ? l.loaded / l.total : 0), l.total ? l.loaded + ' / ' + l.total : '');
      if (l.failed.length) loader.note(t('loadMissing', { n: l.failed.length }));
    });
    ld.check();                                           // nothing to download -> done right away
    loadTimeout = setTimeout(finish, 45000);              // never trap the visitor on this screen
  }

  // Bounding box of the actual campus, worked out from the buildings themselves (plus a small
  // margin for the fence/grounds around them) — used to keep zoom-to-cursor from wandering off
  // into open ground or sky, so zooming always stays "inside the fence".
  const BOUNDS_MARGIN = 10;
  const campusBounds = places.reduce((b, p) => ({
    minX: Math.min(b.minX, p.anchor.x), maxX: Math.max(b.maxX, p.anchor.x),
    minZ: Math.min(b.minZ, p.anchor.z), maxZ: Math.max(b.maxZ, p.anchor.z)
  }), { minX: Infinity, maxX: -Infinity, minZ: Infinity, maxZ: -Infinity });
  campusBounds.minX -= BOUNDS_MARGIN; campusBounds.maxX += BOUNDS_MARGIN;
  campusBounds.minZ -= BOUNDS_MARGIN; campusBounds.maxZ += BOUNDS_MARGIN;

  /* ---------- extra UI: compass + "explored" markers (self-contained, no campus.css needed) ---------- */
  const extraCSS = document.createElement('style');
  extraCSS.textContent = `
    .compass-wrap { position: fixed; top: 16px; left: 16px; z-index: 30; width: 56px; height: 56px;
      pointer-events: none; font: 700 10px/1 system-ui, sans-serif; color: #fff; }
    .compass-pointer { position: absolute; left: 50%; top: -5px; width: 0; height: 0; margin-left: -5px;
      border-left: 5px solid transparent; border-right: 5px solid transparent; border-bottom: 8px solid #4da3ff; }
    .compass-ring { position: absolute; inset: 0; border-radius: 50%; background: rgba(15,20,30,0.55);
      border: 1px solid rgba(255,255,255,0.25); }
    .compass-ring b { position: absolute; }
    .pin.explored .drop { position: relative; box-shadow: 0 0 0 2px #2ecc71 inset; }
    .pin.explored .drop::after { content: ''; position: absolute; top: -2px; right: -2px; width: 7px; height: 7px;
      border-radius: 50%; background: #2ecc71; border: 1px solid rgba(0,0,0,0.4); }
  `;
  document.head.appendChild(extraCSS);

  // "Explored" tracker: remembers (via localStorage) which buildings have been opened before.
  const EXPLORED_KEY = 'campus-explored-v1';
  let explored;
  try { explored = new Set(JSON.parse(localStorage.getItem(EXPLORED_KEY) || '[]')); }
  catch (e) { explored = new Set(); }
  function markExplored(id) {
    if (!id || explored.has(id)) return;
    explored.add(id);
    try { localStorage.setItem(EXPLORED_KEY, JSON.stringify([...explored])); } catch (e) { /* ignore */ }
    const p = places.find((q) => q.id === id);
    if (p) p.el.classList.add('explored');
  }

  /* ---------- pins: each pin opens a small menu (on hover with a mouse, or on click / tap) ---------- */
  let menuOpen = null;                       // the place whose menu is held open by a click / tap
  let hoverPin = null, lastHl = null;        // pin under the mouse; outline currently showing
  // Shows the building's outline for: the open menu, else the hovered pin, else the hovered building.
  function updateHighlight() {
    const id = menuOpen ? menuOpen.id : (hoverPin || hover);
    if (id !== lastHl) { lastHl = id; world.setHighlight(id); }
  }
  function openMenu(p) {
    if (menuOpen && menuOpen !== p) { menuOpen.el.classList.remove('menu-open'); menuOpen.el.setAttribute('aria-expanded', 'false'); }
    menuOpen = p || null;
    if (p) { p.el.classList.add('menu-open'); p.el.setAttribute('aria-expanded', 'true'); }
    updateHighlight();
  }
  places.forEach((p) => {
    const el = document.createElement('div');
    el.className = 'pin' + (p.main ? ' main' : '');
    el.setAttribute('role', 'button'); el.tabIndex = 0; el.setAttribute('aria-label', placeText(p, 'name'));
    el.setAttribute('aria-haspopup', 'menu'); el.setAttribute('aria-expanded', 'false');
    el.innerHTML = '<span class="bob"><span class="drop">' + (ICONS[p.icon] || ICONS.home) + '</span><span class="tag"></span></span>';
    const tagEl = el.querySelector('.tag');
    tagEl.textContent = placeText(p, 'short');
    tagEl.style.opacity = '1';          // names visible at all times by default
    tagEl.style.visibility = 'visible';

    // The menu: 1) view the model (fly the camera to it)  2) open the panorama page
    const menu = document.createElement('div'); menu.className = 'pin-menu';
    const card = document.createElement('div'); card.className = 'pm-card'; card.setAttribute('role', 'menu');
    const bModel = document.createElement('button');
    bModel.type = 'button'; bModel.className = 'pm-btn'; bModel.setAttribute('role', 'menuitem'); bModel.textContent = t('viewModel');
    bModel.addEventListener('click', (e) => { e.stopPropagation(); select(sel === p.id ? null : p.id); openMenu(null); });
    let bPano;
    if (p.vrPage) {
      bPano = document.createElement('a');
      bPano.href = VR_DIR + p.vrPage; bPano.textContent = t('panorama');
      bPano.addEventListener('click', (e) => { e.stopPropagation(); markExplored(p.id); });
    } else {                                // no panorama page for this building yet
      bPano = document.createElement('button');
      bPano.type = 'button'; bPano.disabled = true; bPano.textContent = t('panoSoon');
    }
    bPano.className = 'pm-btn alt'; bPano.setAttribute('role', 'menuitem');
    card.append(bModel, bPano); menu.appendChild(card); el.appendChild(menu);
    p.modelBtn = bModel;
    langHooks.push(() => {
      el.setAttribute('aria-label', placeText(p, 'name'));
      tagEl.textContent = placeText(p, 'short');
      bModel.textContent = t(sel === p.id ? 'backOverview' : 'viewModel');
      bPano.textContent = t(p.vrPage ? 'panorama' : 'panoSoon');
    });

    const toggle = () => openMenu(menuOpen === p ? null : p);
    el.addEventListener('click', (e) => { if (!e.target.closest('.pin-menu')) toggle(); });
    el.addEventListener('keydown', (e) => { if (e.target === el && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); toggle(); } });
    el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { hoverPin = p.id; updateHighlight(); } });
    el.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && hoverPin === p.id) { hoverPin = null; updateHighlight(); } });
    pinLayer.appendChild(el); p.el = el;

    if (explored.has(p.id)) el.classList.add('explored');
  });
  /* ---------- name-only labels: no icon, no click, just the building's name ---------- */
  const nameLabels = world.labels || [];
  nameLabels.forEach((p) => {
    const el = document.createElement('div');
    el.textContent = placeText(p, 'name');
    langHooks.push(() => { el.textContent = placeText(p, 'name'); });
    el.setAttribute('aria-hidden', 'true');
    Object.assign(el.style, {
      position: 'absolute', left: '0', top: '0', pointerEvents: 'none',
      background: 'rgba(15,20,30,0.72)', color: '#fff', font: '600 12px/1.3 system-ui, sans-serif',
      padding: '2px 7px', borderRadius: '10px', whiteSpace: 'nowrap'
    });
    pinLayer.appendChild(el); p.el = el;
  });

  window.addEventListener('keydown', (e) => { if (e.key === 'Escape') { openMenu(null); select(null); } });
  const overviewBtn = $('overviewBtn');
  overviewBtn.addEventListener('click', () => { openMenu(null); resetView(); });   // back to the original view
  langHooks.push(() => { overviewBtn.textContent = t('overview'); hint.textContent = t('hint'); });

  /* ---------- camera state ---------- */
  const home = { theta: 0.22, e: 0.55, r: 56, tx: 0, ty: 1, tz: -1 };   // default overview angle, pulled back to show the fence + neighborhood
  const cam = { theta: 0.7, e: 0.06, r: 66, tx: 0, ty: 7, tz: -8 };    // start values: the intro swoops into `goal`
  const goal = { ...home };
  let sel = null, hover = null, lastInput = -10, time = 0, fit = 1;

  function select(id) {
    sel = id;
    places.forEach((p) => {
      p.el.classList.toggle('on', p.id === id);
      if (p.modelBtn) p.modelBtn.textContent = t(p.id === id ? 'backOverview' : 'viewModel');
    });
    overviewBtn.classList.toggle('on', !id);
    if (id) {
      const p = places.find((q) => q.id === id);
      goal.tx = p.anchor.x; goal.ty = 0.8; goal.tz = p.anchor.z; goal.r = 20; goal.e = Math.max(goal.e, 0.48);
      markExplored(id);
    } else {
      goal.tx = home.tx; goal.ty = home.ty; goal.tz = home.tz; goal.r = home.r;
    }
    try { history.replaceState(null, '', id ? '#' + id : location.pathname + location.search); } catch (e) { /* ignore */ }
  }

  /* ---------- compass: ring carries N/E/S/W and turns with the view; the pointer marks "forward" ---------- */
  const compassWrap = document.createElement('div');
  compassWrap.className = 'compass-wrap';
  compassWrap.innerHTML =
    '<div class="compass-pointer"></div>' +
    '<div class="compass-ring" id="compassRing">' +
    '<b style="top:3px;left:50%;transform:translateX(-50%);">N</b>' +
    '<b style="top:50%;right:4px;transform:translateY(-50%);">E</b>' +
    '<b style="bottom:3px;left:50%;transform:translateX(-50%);">S</b>' +
    '<b style="top:50%;left:4px;transform:translateY(-50%);">W</b>' +
    '</div>';
  document.body.appendChild(compassWrap);
  const compassRing = compassWrap.querySelector('#compassRing');

  /* ---------- admin build mode (created with the hamburger menu below) ---------- */
  let editor = null;
  const adminPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), adminHit = new THREE.Vector3();
  const aim = (x, y) => {
    const r = stage.getBoundingClientRect();
    ndc.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
  };
  const groundAtY0 = (x, y) => { aim(x, y); return raycaster.ray.intersectPlane(adminPlane, adminHit) ? { x: adminHit.x, z: adminHit.z } : null; };
  const pickLayerAt = (kind, x, y) => { aim(x, y); const L = world.placeables[kind]; return L ? L.pickAt(raycaster) : null; };

  /* ---------- pointer input: drag = look around (full 360°), wheel/pinch = small zoom ---------- */
  const raycaster = new THREE.Raycaster(), ndc = new THREE.Vector2();
  const pointers = new Map();
  let pinch = 0, downAt = null;
  const touched = () => { lastInput = time; hint.classList.add('gone'); };
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const ROT_X = 0.006, ROT_Y = 0.004;           // drag-to-rotate sensitivity (theta / elevation)
  const ELEV_MIN = 0.12, ELEV_MAX = 0.85;       // keep the look angle from flipping over the top/bottom
  const WHEEL_SENS = 0.02, PINCH_SENS = 0.04;   // deliberately gentle — this is a nudge, not a dive into the model
  const ZOOM_FOCUS_PULL = 0.08;                 // each zoom tick nudges the target toward the point under the cursor
  const INERTIA_DECAY = 0.92, INERTIA_STOP = 0.00005; // how fast a drag's spin settles after release
  // Overview can pull back/push in a bit; a selected building gets its own tighter window
  // so zooming never reaches all the way down onto the model's surface.
  const building = () => !!(editor && editor.active);   // build mode: no zoom limits, so you can go right down to the ground (or far out)
  function zoomRange() { return building() ? [2, 400] : sel ? [15, 26] : [45, 70]; }
  function pick(e) {
    const r = stage.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    const hit = raycaster.intersectObjects(world.buildingMeshes, false)[0];
    return hit ? places.find((p) => p.id === hit.object.userData.id) : null;
  }
  // "Ground" point under a screen position, at the current look-at height — used so zooming nudges
  // the view toward wherever the cursor/pinch is, instead of always zooming on the dead centre.
  const focusPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), focusHit = new THREE.Vector3();
  function groundPointAt(x, y) {
    const r = stage.getBoundingClientRect();
    ndc.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    focusPlane.constant = -cam.ty;
    return raycaster.ray.intersectPlane(focusPlane, focusHit) ? focusHit : null;
  }
  function insideCampus(x, z) {
    return x >= campusBounds.minX && x <= campusBounds.maxX && z >= campusBounds.minZ && z <= campusBounds.maxZ;
  }
  function pullTargetToward(x, y) {
    if (sel) return;   // zoom-to-cursor is overview-only; a selected building stays centred on itself
    const hit = groundPointAt(x, y);
    if (building()) {                                  // build mode: zoom toward the cursor anywhere on the map
      if (!hit) return;
      goal.tx += (hit.x - goal.tx) * ZOOM_FOCUS_PULL * 2; goal.tz += (hit.z - goal.tz) * ZOOM_FOCUS_PULL * 2;
      return;
    }
    if (!hit || !insideCampus(hit.x, hit.z)) return;   // cursor outside the fence — zoom normally, no pull
    goal.tx = clamp(goal.tx + (hit.x - goal.tx) * ZOOM_FOCUS_PULL, campusBounds.minX, campusBounds.maxX);
    goal.tz = clamp(goal.tz + (hit.z - goal.tz) * ZOOM_FOCUS_PULL, campusBounds.minZ, campusBounds.maxZ);
  }
  let velTheta = 0, velE = 0;                   // drag speed, carried into inertia on release
  const inertia = { theta: 0, e: 0 };
  function resetView() {                        // double-click/double-tap: snap back to the start angle
    select(null);
    goal.theta = home.theta; goal.e = home.e;
    inertia.theta = 0; inertia.e = 0; velTheta = 0; velE = 0;
    touched();
  }
  let lastTap = { time: 0, x: 0, y: 0 };
  let eDrag = null;                             // build mode: 'editor' = the editor owns this drag (draw a road / move an item), 'mid' = middle button turns the piece
  stage.addEventListener('pointerdown', (e) => {
    stage.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (eDrag && pointers.size > 1) { if (eDrag === 'editor') editor.cancelDrag(); eDrag = null; }      // a second finger: back to pinch-zooming
    if (editor && editor.active && pointers.size === 1) {
      if (e.pointerType === 'mouse' && e.button === 1) { e.preventDefault(); eDrag = 'mid'; downAt = null; return; }     // middle button: drag sideways to turn
      if (editor.onDown(e)) { eDrag = 'editor'; downAt = null; return; }
    }
    downAt = pointers.size === 1 ? { x: e.clientX, y: e.clientY } : null;
    if (pointers.size === 2) { const a = [...pointers.values()]; pinch = Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y); }
    inertia.theta = 0; inertia.e = 0; velTheta = 0; velE = 0;   // grabbing the view cancels any ongoing spin
    tooltip.style.opacity = 0; openMenu(null); touched();
  });
  stage.addEventListener('pointermove', (e) => {
    const p = pointers.get(e.pointerId);
    if (p && eDrag) {
      if (eDrag === 'mid') editor.rotateBy((e.clientX - p.x) * 0.5);
      else editor.onDrag(e);
      p.x = e.clientX; p.y = e.clientY; return;
    }
    if (!p) {                                      // hovering (mouse only)
      if (editor && editor.active) { if (e.pointerType === 'mouse') editor.onMove(e); return; }   // build mode: the ghost piece follows the cursor
      const hit = e.pointerType === 'mouse' ? pick(e) : null;
      hover = hit ? hit.id : null; updateHighlight();
      stage.style.cursor = hit ? 'pointer' : '';
      if (hit) { tooltip.textContent = placeText(hit, 'name'); tooltip.style.transform = `translate(${e.clientX + 16}px, ${e.clientY + 16}px)`; tooltip.style.opacity = 1; }
      else tooltip.style.opacity = 0;
      return;
    }
    if (pointers.size === 2) {                 // two fingers: pinch to zoom a little, toward the pinch point
      p.x = e.clientX; p.y = e.clientY;
      const a = [...pointers.values()];
      const dist = Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y);
      if (pinch > 0) {
        const [minR, maxR] = zoomRange();
        goal.r = clamp(goal.r - (dist - pinch) * PINCH_SENS * (building() ? 3 : 1), minR, maxR);
        pullTargetToward((a[0].x + a[1].x) / 2, (a[0].y + a[1].y) / 2);
      }
      pinch = dist;
      touched();
      return;
    }
    // one finger / mouse drag: orbit the look direction — full 360° rotation, tilt clamped
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    p.x = e.clientX; p.y = e.clientY;
    velTheta = -dx * ROT_X; velE = -dy * ROT_Y;     // remembered in case the drag ends here (inertia)
    cam.theta += velTheta; goal.theta = cam.theta;
    cam.e = clamp(cam.e + velE, ELEV_MIN, ELEV_MAX); goal.e = cam.e;
    touched();
  });
  const endPointer = (e) => { pointers.delete(e.pointerId); pinch = 0; };
  stage.addEventListener('pointerup', (e) => {
    if (eDrag) { const m = eDrag; eDrag = null; endPointer(e); if (m === 'editor') editor.onUp(e); downAt = null; return; }
    const wasClick = downAt && pointers.size === 1 && Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) < 6;
    const wasRotateDrag = downAt && !wasClick;  // single-finger/mouse drag that actually moved (not a pinch release)
    endPointer(e);
    if (wasRotateDrag) {                        // a drag just ended — let it coast to a stop
      inertia.theta = velTheta; inertia.e = velE;
    } else if (wasClick && editor && editor.active) {      // build mode: a tap places / selects / deletes (no double-tap reset)
      editor.onTap(e); downAt = null; return;
    } else if (wasClick && e.pointerType !== 'mouse') {     // touch: a tap — check whether it's the second of a double-tap
      const now = performance.now();
      const isDouble = now - lastTap.time < 320 && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 30;
      lastTap = { time: now, x: e.clientX, y: e.clientY };
      if (isDouble) { resetView(); downAt = null; return; }
    }
    if (wasClick && gpsTestClick(e)) { downAt = null; return; }   // GPS test mode: a click places the test position
    if (wasClick) {
      const hit = pick(e);
      if (hit && hit.el.style.display !== 'none') openMenu(hit);   // tapping a building opens the same menu as its pin
      else if (hit) select(hit.id);
      else { openMenu(null); if (sel) select(null); }              // empty ground: close menu / back to overview
    }
    downAt = null;
  });
  stage.addEventListener('pointercancel', (e) => { if (eDrag === 'editor') editor.cancelDrag(); eDrag = null; endPointer(e); downAt = null; });
  stage.addEventListener('mousedown', (e) => { if (e.button === 1 && building()) e.preventDefault(); });   // no auto-scroll circle on the middle button
  stage.addEventListener('pointerleave', () => { hover = null; tooltip.style.opacity = 0; updateHighlight(); });
  stage.addEventListener('dblclick', (e) => { e.preventDefault(); if (editor && editor.active) return; resetView(); });   // mouse: double-click to reset
  stage.addEventListener('wheel', (e) => {     // mouse wheel / trackpad: small clamped zoom, toward the cursor
    e.preventDefault();
    if (building() && editor.onWheel(e)) return;          // build mode: the wheel turns the piece (Shift = raise/sink); Ctrl + wheel zooms
    const [minR, maxR] = zoomRange();
    goal.r = clamp(goal.r + e.deltaY * WHEEL_SENS * (building() ? 3 : 1), minR, maxR);
    pullTargetToward(e.clientX, e.clientY);
    touched();
  }, { passive: false });

  function resize() {
    const w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix();
    fit = camera.aspect < 1.7 ? Math.pow(1.7 / camera.aspect, 0.6) : 1;   // pull back on narrow screens
  }
  window.addEventListener('resize', resize); resize();

  /* ---------- "My location": real GPS position shown on the map (see GPS in config.js) ---------- */
  let mapper = null;
  try { mapper = GPS && GPS.enabled ? createGeoMapper(GPS, BUILDINGS) : null; } catch (err) { console.warn('[GPS] switched off:', err.message); }
  const gpsTest = new URLSearchParams(location.search).has('gpstest');   // campus.html?gpstest -> click the map to place yourself
  let me = null, watchId = null, testing = false, firstFix = true, toastTimer = 0, testClick = null;
  const NAME_KEY = 'campus-gps-name';
  const meName = () => { try { return localStorage.getItem(NAME_KEY) || ''; } catch (e) { return ''; } };
  // how far outside the buildings a position may be and still be drawn
  const roadBoxes = (world.roads ? world.roads.list : []).map((p) => ({ x: p.x - 39, y: p.y - 19, w: 78, h: 38 }));
  const gpsBox = [...BUILDINGS, ...roadBoxes].reduce((b, q) => ({
    x0: Math.min(b.x0, q.x), x1: Math.max(b.x1, q.x + (q.w || 0)), y0: Math.min(b.y0, q.y), y1: Math.max(b.y1, q.y + (q.h || 0))
  }), { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity });
  const GPS_MARGIN = 150;

  if (mapper) {
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'gps-btn';
    const toastEl = document.createElement('div'); toastEl.className = 'gps-toast'; toastEl.setAttribute('role', 'status');
    document.body.append(btn, toastEl);
    const toast = (msg, ms = 4500) => {
      toastEl.textContent = msg; toastEl.classList.add('show');
      clearTimeout(toastTimer); toastTimer = setTimeout(() => toastEl.classList.remove('show'), ms);
    };
    const paintBtn = () => { const on = testing || watchId !== null; btn.classList.toggle('on', on); btn.textContent = gpsTest ? (on ? '\u{1F4CD} Test: click the map' : '\u{1F4CD} Test position') : t(on ? 'stop' : 'myLocation'); };
    paintBtn();
    langHooks.push(() => { paintBtn(); if (me) setMe(me.x3, me.z3, me.acc); });

    function clearMe() { if (me) { me.el.remove(); me = null; } }
    function setMe(x3, z3, accuracy) {
      if (!me) {
        const el = document.createElement('div'); el.className = 'me-pin';
        el.innerHTML = '<span class="me-dot"></span><span class="me-label"></span>';
        pinLayer.appendChild(el); me = { el, label: el.querySelector('.me-label'), x3, z3 };
      }
      me.x3 = x3; me.z3 = z3; me.acc = accuracy;
      me.label.textContent = (meName() || (GPS.defaultName && GPS.defaultName !== 'You' ? GPS.defaultName : t('you'))) + (accuracy ? ' \u00B1' + Math.round(accuracy) + ' m' : '');
    }
    const toScene = (px, py) => ({ x: (px - MAP_CENTER.x) / MAP_SCALE, z: (py - MAP_CENTER.y) / MAP_SCALE });
    function flyToMe() {
      if (sel) select(null);
      goal.tx = me.x3; goal.tz = me.z3; goal.ty = home.ty; goal.r = Math.min(home.r, 50);
    }
    function onFix(pos) {
      const { latitude: lat, longitude: lng, accuracy } = pos.coords;
      const p = mapper.toPixel(lat, lng);
      if (p.x < gpsBox.x0 - GPS_MARGIN || p.x > gpsBox.x1 + GPS_MARGIN || p.y < gpsBox.y0 - GPS_MARGIN || p.y > gpsBox.y1 + GPS_MARGIN) {
        clearMe();
        const d = mapper.distanceMeters(lat, lng);
        toast(t('outside', { d: d >= 1000 ? (d / 1000).toFixed(1) + ' km' : Math.round(d) + ' m' }));
        return;
      }
      const s = toScene(p.x, p.y); setMe(s.x, s.z, accuracy);
      if (firstFix) { firstFix = false; flyToMe(); }
    }
    function onError(err) {
      const msg = t({ 1: 'err1', 2: 'err2', 3: 'err3' }[err.code] || 'errX');
      toast(msg);
      if (err.code === 1) stopWatch();       // denied: give up.  Signal lost / slow fix: keep watching, the marker stays where it was
    }
    function stopWatch() { if (watchId !== null) { navigator.geolocation.clearWatch(watchId); watchId = null; } clearMe(); firstFix = true; paintBtn(); }

    btn.addEventListener('pointerdown', (e) => e.stopPropagation());
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (gpsTest) {                                                   // test mode: the map click does the work
        testing = !testing; if (!testing) clearMe(); else toast('Click anywhere on the map to place yourself there.'); paintBtn(); return;
      }
      if (watchId !== null) { stopWatch(); return; }
      if (!('geolocation' in navigator)) { toast(t('noGeo')); return; }
      if (!window.isSecureContext) { toast(t('needHttps')); return; }
      if (!meName()) {                                                 // ask once, then remember
        let n = null; try { n = window.prompt(t('askName'), GPS.defaultName && GPS.defaultName !== 'You' ? GPS.defaultName : t('you')); } catch (err) { /* ignore */ }
        if (n && n.trim()) { try { localStorage.setItem(NAME_KEY, n.trim().slice(0, 24)); } catch (err) { /* ignore */ } }
      }
      toast(t('finding'), 8000);
      watchId = navigator.geolocation.watchPosition((pos) => { toastEl.classList.remove('show'); onFix(pos); }, onError, { enableHighAccuracy: true, maximumAge: 2000, timeout: 20000 });
      paintBtn();
    });

    // test mode: a click on the map becomes the position (and shows the GPS numbers for that spot)
    const gpsPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), gpsHit = new THREE.Vector3();
    testClick = function (e) {
      if (!testing) return false;
      const r = stage.getBoundingClientRect();
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
      if (!raycaster.ray.intersectPlane(gpsPlane, gpsHit)) return true;
      const ll = mapper.toLatLng(gpsHit.x * MAP_SCALE + MAP_CENTER.x, gpsHit.z * MAP_SCALE + MAP_CENTER.y);
      setMe(gpsHit.x, gpsHit.z, 0);
      toast('Test position: ' + ll.lat.toFixed(6) + ', ' + ll.lng.toFixed(6), 6000);
      return true;
    };
    console.log('[GPS] ready:', mapper.info);
  }
  function gpsTestClick(e) { return testClick ? testClick(e) : false; }

  /* ---------- hamburger menu: choose the ground (spring, winter, desert, ...) ---------- */
  const fx = world.effects;
  if (fx && fx.themes) {
    const mBtn = document.createElement('button');
    mBtn.type = 'button'; mBtn.className = 'menu-btn'; mBtn.setAttribute('aria-label', t('menu'));
    mBtn.setAttribute('aria-haspopup', 'true'); mBtn.setAttribute('aria-expanded', 'false');
    mBtn.innerHTML = '<span></span><span></span><span></span>';
    const mPanel = document.createElement('div'); mPanel.className = 'menu-panel card'; mPanel.hidden = true;
    const head = document.createElement('p'); head.className = 'menu-title'; head.textContent = t('ground');
    mPanel.appendChild(head);
    const opts = fx.themes.map((th) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'theme-opt'; b.dataset.id = th.id;
      b.innerHTML = '<span class="theme-swatch"></span><span class="theme-name"></span><span class="theme-wx"></span>';
      b.querySelector('.theme-swatch').style.background = th.swatch;
      b.addEventListener('click', () => fx.setTheme(th.id));
      mPanel.appendChild(b); return b;
    });
    const paintThemes = () => fx.themes.forEach((th, i) => {
      opts[i].querySelector('.theme-name').textContent = th.icon + ' ' + t('theme.' + th.id, null, th.name);
      opts[i].querySelector('.theme-wx').textContent = th.weather ? t('wx.' + th.id, null, th.weather) : '';
    });
    // language picker
    const langHead = document.createElement('p'); langHead.className = 'menu-title menu-title-lang';
    const langRow = document.createElement('div'); langRow.className = 'lang-row'; langRow.setAttribute('role', 'group');
    const langBtns = LANGS.map((L) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'lang-opt'; b.dataset.id = L.id; b.textContent = L.label; b.lang = L.id;
      b.addEventListener('click', () => setLang(L.id));
      langRow.appendChild(b); return b;
    });
    mPanel.append(langHead, langRow);
    const paintLang = () => {
      head.textContent = t('ground'); langHead.textContent = t('language'); mBtn.setAttribute('aria-label', t('menu')); paintThemes();
      langBtns.forEach((b) => { const on = b.dataset.id === getLang(); b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
    };
    langHooks.push(paintLang);
    // admin: login + build mode (road pieces)
    if (world.placeables) {
      let note = null, noteTimer = 0;
      const notify = (msg) => {
        if (!note) { note = document.createElement('div'); note.className = 'gps-toast'; note.setAttribute('role', 'status'); document.body.appendChild(note); }
        note.textContent = msg; note.classList.add('show'); clearTimeout(noteTimer); noteTimer = setTimeout(() => note.classList.remove('show'), 4500);
      };
      editor = createEditor({ layers: world.placeables, saved: PLACED, groundAt: groundAtY0, pickAt: pickLayerAt, toast: notify });
      editor.mount(mPanel, langHooks);
    }
    const paintMenu = (st) => opts.forEach((b) => { const on = b.dataset.id === st.theme; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
    fx.onChange(paintMenu); paintMenu(fx.state);
    const setOpen = (open) => { mPanel.hidden = !open; mBtn.classList.toggle('open', open); mBtn.setAttribute('aria-expanded', String(open)); };
    mBtn.addEventListener('click', (e) => { e.stopPropagation(); setOpen(mPanel.hidden); });
    mBtn.addEventListener('pointerdown', (e) => e.stopPropagation());
    mPanel.addEventListener('pointerdown', (e) => e.stopPropagation());
    stage.addEventListener('pointerdown', () => setOpen(false));          // tap the map: close the menu
    window.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });
    document.body.append(mBtn, mPanel);
  }

  langHooks.forEach((f) => f());       // paint every label in the starting language

  /* ---------- main loop ---------- */
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const v3 = new THREE.Vector3();
  let prev = performance.now();

  function frame(now) {
    const dt = Math.min(0.05, (now - prev) / 1000); prev = now; time += dt;
    if (!reduce && (Math.abs(inertia.theta) > INERTIA_STOP || Math.abs(inertia.e) > INERTIA_STOP)) {
      cam.theta += inertia.theta; goal.theta = cam.theta;
      cam.e = clamp(cam.e + inertia.e, ELEV_MIN, ELEV_MAX); goal.e = cam.e;
      inertia.theta *= INERTIA_DECAY; inertia.e *= INERTIA_DECAY;
    } else { inertia.theta = 0; inertia.e = 0; }
    if (!building()) {                       // leaving build mode: ease back into the normal zoom window / campus area
      const [zr0, zr1] = zoomRange(); goal.r = clamp(goal.r, zr0, zr1);
      if (!sel) { goal.tx = clamp(goal.tx, campusBounds.minX, campusBounds.maxX); goal.tz = clamp(goal.tz, campusBounds.minZ, campusBounds.maxZ); }
    }
    const k = 1 - Math.exp(-dt * (reduce ? 20 : 3.2));
    for (const key of ['theta', 'e', 'r', 'tx', 'ty', 'tz']) cam[key] += (goal[key] - cam[key]) * k;

    const idle = 0;   // no automatic sway — rotation is drag/pinch-driven only
    const th = cam.theta + Math.sin(time * 0.22) * 0.16 * idle, dist = cam.r * fit;
    camera.position.set(cam.tx + dist * Math.sin(th) * Math.cos(cam.e), cam.ty + dist * Math.sin(cam.e), cam.tz + dist * Math.cos(th) * Math.cos(cam.e));
    camera.lookAt(cam.tx, cam.ty, cam.tz); camera.updateMatrixWorld();
    compassRing.style.transform = `rotate(${(-cam.theta * 180 / Math.PI).toFixed(1)}deg)`;

    world.update(dt, time, camera);
    // for (const p of places) {
    //   const m = p.hit.material;
    //   m.opacity = 0;
    // }
    renderer.render(scene, camera);

    const w = window.innerWidth, h = window.innerHeight;
    for (const p of places) {
      v3.copy(p.anchor).project(camera);
      const vis = v3.z < 1 && Math.abs(v3.x) < 1.15 && Math.abs(v3.y) < 1.15;
      p.el.style.display = vis ? '' : 'none';
      if (!vis) continue;
      const x = (v3.x * 0.5 + 0.5) * w, y = (-v3.y * 0.5 + 0.5) * h;
      const s = Math.max(0.7, Math.min(1.25, 48 / camera.position.distanceTo(p.anchor)));
      p.el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${s.toFixed(3)})`;
      p.el.style.setProperty('--ps', s.toFixed(3));              // lets the menu cancel the pin's scale (keeps it a readable size)
      p.el.classList.toggle('flip', x > w - 200);                // open the menu to the left near the right edge
      p.el.classList.toggle('up', y > h - 120);                  // open it upwards near the bottom edge
      p.el.style.zIndex = Math.round(y);
    }
    for (const p of nameLabels) {
      v3.copy(p.anchor).project(camera);
      const vis = v3.z < 1 && Math.abs(v3.x) < 1.15 && Math.abs(v3.y) < 1.15;
      p.el.style.display = vis ? '' : 'none';
      if (!vis) continue;
      const x = (v3.x * 0.5 + 0.5) * w, y = (-v3.y * 0.5 + 0.5) * h;
      const s = Math.max(0.7, Math.min(1.1, 44 / camera.position.distanceTo(p.anchor)));
      p.el.style.transform = `translate(-50%, -100%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${s.toFixed(3)})`;
      p.el.style.zIndex = Math.round(y);
    }
    if (me) {                                                        // GPS marker
      v3.set(me.x3, 0.2, me.z3).project(camera);
      const vis = v3.z < 1 && Math.abs(v3.x) < 1.15 && Math.abs(v3.y) < 1.15;
      me.el.style.display = vis ? '' : 'none';
      if (vis) {
        me.el.style.transform = `translate(${((v3.x * 0.5 + 0.5) * w).toFixed(1)}px, ${((-v3.y * 0.5 + 0.5) * h).toFixed(1)}px)`;
        me.el.style.zIndex = 5000;
      }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  document.body.classList.add('ready');

  // Open a place straight from the address, e.g. campus.html#engineering
  // (handy for the "Back" button of a VR page).
  const wanted = decodeURIComponent(location.hash.slice(1));
  if (places.some((p) => p.id === wanted)) setTimeout(() => select(wanted), 1200);
}

try { start(); } catch (err) { fail('Something went wrong while loading the campus. Check the browser console for details.', err); }