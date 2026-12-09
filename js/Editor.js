// ---------------------------------------------------------------------------
//  Admin + build mode: log in from the menu button, then place / select / delete things on the map
//  (roads, trees, bushes ... whatever is listed in PLACEABLES in config.js).  Goes next to config.js  ->  js/editor.js
//
//  What it can do:  place (tap the ground), select (turn / resize / nudge / change type / delete an item),
//  delete (tap an item), undo, "Download", reset.  Your work is kept as a draft in this browser;
//  it only reaches visitors after you upload the downloaded data file (e.g. trees-data.js).
// ---------------------------------------------------------------------------
import { t } from './i18n.js';
import { ADMIN, MAP_SCALE, MAP_CENTER, PLACEABLES } from './config.js';

const SESSION_KEY = 'campus-admin';
const ROT_STEP = 15;
const draftKey = (k) => 'campus-' + k + 's-draft';

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const norm = (list) => JSON.stringify((list || []).map((p) => [Math.round(p.x * 100) / 100, Math.round(p.y * 100) / 100, Math.round(p.s * 1000) / 1000, Math.round(p.rot * 100) / 100, p.type || '', Math.round((p.w || 0) * 100) / 100, Math.round((p.h || 0) * 100) / 100, Math.round((p.dy || 0) * 1000) / 1000, Math.round((p.len || 0) * 1000) / 1000, p.i === undefined ? -1 : p.i]));

async function sha256(text) {
  if (!(window.crypto && crypto.subtle)) throw new Error('nocrypto');
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((x) => x.toString(16).padStart(2, '0')).join('');
}
const store = {
  get(area, k) { try { return window[area].getItem(k); } catch (e) { return null; } },
  set(area, k, v) { try { window[area].setItem(k, v); } catch (e) { /* ignore */ } },
  del(area, k) { try { window[area].removeItem(k); } catch (e) { /* ignore */ } }
};

// ctx: { layers: { kind: layer }, saved: { kind: [items from the data file] }, groundAt(x, y) -> {x,z}|null,
//        pickAt(kind, x, y) -> id|null, toast(msg) }
export function createEditor(ctx) {
  const layers = ctx.layers, saved = ctx.saved || {};
  const KS = Object.keys(PLACEABLES).filter((k) => layers[k]);
  const toast = ctx.toast || (() => {});
  const st = {
    user: store.get('sessionStorage', SESSION_KEY), build: false, tool: 'place', kind: KS[0], snap: true, sel: null,
    rot: {}, s: {}, w: {}, h: {}, dy: {}, len: {}, type: {}, undo: {}, draftLoaded: false
  };
  KS.forEach((k) => {
    const ty = layers[k].types[0];
    st.dy[k] = 0; st.len[k] = 1; st.rot[k] = 0; st.undo[k] = []; st.type[k] = ty.id; st.s[k] = layers[k].typeScale(ty.id);
    if (layers[k].decal) { const z = layers[k].typeSize(ty.id); st.w[k] = z.w; st.h[k] = z.h; }
  });
  const L = () => layers[st.kind];
  const snapSize = () => Number.isFinite(PLACEABLES[st.kind].snap) ? PLACEABLES[st.kind].snap : 5;
  const hooks = [];                                   // repaint functions (language, state)
  const repaint = () => hooks.forEach((f) => f());

  /* ---------- state helpers ---------- */
  const snapPx = (v) => (st.snap ? Math.round(v / snapSize()) * snapSize() : Math.round(v));
  const toPx = (g) => ({ x: snapPx(g.x * MAP_SCALE + MAP_CENTER.x), y: snapPx(g.z * MAP_SCALE + MAP_CENTER.y) });
  const pushUndo = () => { const u = st.undo[st.kind]; u.push(L().list); if (u.length > 100) u.shift(); };
  const dirtyKind = (k) => norm(layers[k].list) !== norm(saved[k]);
  const dirtyFiles = () => KS.filter(dirtyKind).map((k) => layers[k].file);
  function saveDraft() { store.set('localStorage', draftKey(st.kind), JSON.stringify(L().list)); repaint(); }
  function select(id) { st.sel = id; L().highlight(id); repaint(); }
  function clearGhosts() { pending = null; drag = null; KS.forEach((k) => layers[k].ghost(null)); }
  const ghostOf = (p) => ({ x: p.x, y: p.y, s: st.s[st.kind], rot: st.rot[st.kind], type: st.type[st.kind], w: st.w[st.kind], h: st.h[st.kind], dy: st.dy[st.kind], len: st.len[st.kind] });
  let lastPx = null, drag = null, pending = null;       // pending = the first point of a two-tap road / hedge                       // last cursor spot (map px) / the drag in progress
  const refreshGhost = () => {
    if (!(api.active && st.tool === 'place' && lastPx && !L().adjust && !drag)) return;
    if (pending) showSpan(pending.a, lastPx, false); else L().ghost(ghostOf(lastPx));
  };
  function showSpan(a, b, shift) { const it = stretchItem(a, b, shift); if (it.dist < snapSize()) L().ghost(ghostOf(a)); else L().ghost(it); }
  const rawPx = (g) => ({ x: g.x * MAP_SCALE + MAP_CENTER.x, y: g.z * MAP_SCALE + MAP_CENTER.y });
  // a road piece drawn from point a to point b: centre, turn and length multiplier
  function stretchItem(a, b, shift) {
    const k = st.kind, ty = st.type[k], def = PLACEABLES[k];
    let dx = b.x - a.x, dy = b.y - a.y, dist = Math.hypot(dx, dy), ang = Math.atan2(dy, dx);
    if (st.snap || shift) { const q = (shift ? 15 : 5) * Math.PI / 180; ang = Math.round(ang / q) * q; if (!L().tile) dist = Math.round(dist / snapSize()) * snapSize(); }
    const bx = a.x + Math.cos(ang) * dist, by = a.y + Math.sin(ang) * dist;
    const base = (def.w || 60) * st.s[k] / L().typeScale(ty);          // length of one piece in map px at the current size
    if (L().tile) {                                              // whole panels only: the end moves to the nearest full panel
      const n = Math.max(1, Math.round(dist / base)), whole = n * base;
      const ex = a.x + Math.cos(ang) * whole, ey = a.y + Math.sin(ang) * whole;
      return { x: (a.x + ex) / 2, y: (a.y + ey) / 2, s: st.s[k], rot: ((-ang * 180 / Math.PI) % 360 + 360) % 360, type: ty, len: n, dy: st.dy[k], dist: dist < base * 0.5 ? 0 : whole };
    }
    return { x: (a.x + bx) / 2, y: (a.y + by) / 2, s: st.s[k], rot: ((-ang * 180 / Math.PI) % 360 + 360) % 360, type: ty, len: Math.max(0.05, dist / base), dy: st.dy[k], dist };
  }

  /* ---------- the page calls these ---------- */
  const api = {
    get active() { return !!st.user && st.build; },
    onTap(e) {
      if (!api.active) return false;
      if (st.tool === 'place') {
        if (L().adjust) { toast(t('bAdjustOnly')); return true; }
        const g = ctx.groundAt(e.clientX, e.clientY); if (!g) return true;
        const p = toPx(g); pushUndo(); L().add(ghostOf(p)); saveDraft();
      } else {
        const id = ctx.pickAt(st.kind, e.clientX, e.clientY);
        if (st.tool === 'select') select(id);
        else if (st.tool === 'delete' && id != null) { pushUndo(); L().remove(id); if (st.sel === id) select(null); saveDraft(); }
      }
      return true;
    },
    onMove(e) {
      if (!api.active) return false;
      if (st.tool === 'place') { const g = ctx.groundAt(e.clientX, e.clientY); if (g) { lastPx = toPx(g); if (!L().adjust) { if (pending) showSpan(pending.a, lastPx, e.shiftKey); else L().ghost(ghostOf(lastPx)); } } }
      else L().ghost(null);
      return true;
    },
    // ----- mouse drags (campus-app forwards them while building) -----
    onDown(e) {                                      // returns true when the editor takes this drag (so the view does not orbit)
      if (!api.active || (e.button !== undefined && e.button > 0)) return false;
      const g = ctx.groundAt(e.clientX, e.clientY);
      if (st.tool === 'place' && L().stretch && g) {            // roads: press where it starts, drag to where it ends
        const here = toPx(g), a = pending ? pending.a : here;
        drag = { mode: 'draw', a, b: here, x0: e.clientX, y0: e.clientY, moved: false, second: !!pending };
        if (!pending) L().ghost(ghostOf(a)); return true;
      }
      if (st.tool === 'select') {                               // press an item and drag to move it
        const id = ctx.pickAt(st.kind, e.clientX, e.clientY);
        if (id != null && g) {
          select(id); const d = L().get(id);
          drag = { mode: 'move', id, start: rawPx(g), orig: { x: d.x, y: d.y }, x0: e.clientX, y0: e.clientY, moved: false, undone: false };
          return true;
        }
      }
      return false;
    },
    onDrag(e) {
      if (!drag) return;
      if (!drag.moved && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 5) return;
      drag.moved = true;
      const g = ctx.groundAt(e.clientX, e.clientY); if (!g) return;
      if (drag.mode === 'draw') {
        drag.b = toPx(g); const it = stretchItem(drag.a, drag.b, e.shiftKey);
        if (it.dist < snapSize()) L().ghost(ghostOf(drag.a)); else L().ghost(it);
      } else if (drag.mode === 'move') {
        if (!drag.undone) { pushUndo(); drag.undone = true; }
        const c = rawPx(g);
        L().update(drag.id, { x: snapPx(drag.orig.x + c.x - drag.start.x), y: snapPx(drag.orig.y + c.y - drag.start.y) }); L().highlight(drag.id); repaint();
      }
    },
    onUp(e) {
      const d = drag; drag = null; if (!d) return;
      if (d.mode === 'draw') {
        if (!d.second && !d.moved) { pending = { a: d.a }; repaint(); return; }      // a tap: this is the START, now tap where it ends
        const it = stretchItem(d.a, d.b, e.shiftKey); L().ghost(null);
        pushUndo();
        if (it.dist < snapSize()) L().add(ghostOf(d.a)); else L().add(it);
        pending = null; saveDraft(); refreshGhost();
      } else if (d.mode === 'move' && d.moved) saveDraft();
    },
    cancelDrag() { if (drag && drag.mode === 'draw') L().ghost(null); drag = null; },
    cancelSpan() { if (pending) { pending = null; L().ghost(null); repaint(); } },
    // mouse wheel / middle button: turn (wheel), raise or sink (Shift + wheel).  Ctrl + wheel is left for zooming.
    onWheel(e) {
      if (!api.active || e.ctrlKey || st.tool === 'delete') return false;
      if (st.tool === 'select' && st.sel == null && !e.shiftKey) return false;
      const dir = e.deltaY < 0 ? 1 : -1;
      if (e.shiftKey) lift(dir); else rotate(dir, 5);
      return true;
    },
    rotateBy(deg) { rotate(Math.sign(deg), Math.abs(deg)); },
    mount
  };

  /* ---------- actions ---------- */
  const editing = () => st.tool === 'select' && st.sel != null;
  let wheelUndoAt = 0;
  const undoBurst = () => { const n = performance.now(); if (n - wheelUndoAt > 600) pushUndo(); wheelUndoAt = n; };   // one undo step per burst of wheel clicks
  function rotate(dir, step) {
    const st0 = step || ROT_STEP;
    if (editing()) { const d = L().get(st.sel); if (!d) return; undoBurst(); L().update(st.sel, { rot: ((d.rot + dir * st0) % 360 + 360) % 360 }); L().highlight(st.sel); saveDraft(); }
    else { st.rot[st.kind] = (st.rot[st.kind] + dir * st0 + 360) % 360; L().ghost(null); refreshGhost(); repaint(); }
  }
  const DY_STEP = 0.05;
  function lift(dir) {                                          // raise (+1) or sink (-1) by a small step
    const r3 = (v) => Math.round(v * 1000) / 1000;
    if (editing()) { const d = L().get(st.sel); if (!d) return; undoBurst(); L().update(st.sel, { dy: r3((d.dy || 0) + dir * DY_STEP) }); L().highlight(st.sel); saveDraft(); }
    else { st.dy[st.kind] = r3(st.dy[st.kind] + dir * DY_STEP); L().ghost(null); refreshGhost(); repaint(); }
  }
  function resize(f, axis) {                                     // axis: 'w' | 'h' = only that side (ground paint); roads: 'w' = length; otherwise everything
    const r3 = (v) => Math.round(v * 1000) / 1000;
    if (L().tile && axis === 'w') {
      const step = f > 1 ? 1 : -1;
      if (editing()) { const d = L().get(st.sel); if (!d) return; pushUndo(); L().update(st.sel, { len: Math.max(1, Math.round((d.len || 1) + step)) }); L().highlight(st.sel); saveDraft(); }
      else { st.len[st.kind] = Math.max(1, Math.round(st.len[st.kind] + step)); L().ghost(null); refreshGhost(); repaint(); }
      return;
    }
    if (L().stretch && axis === 'w') {
      if (editing()) { const d = L().get(st.sel); if (!d) return; pushUndo(); L().update(st.sel, { len: r3(Math.max(0.05, (d.len || 1) * f)) }); L().highlight(st.sel); saveDraft(); }
      else { st.len[st.kind] = r3(Math.max(0.05, st.len[st.kind] * f)); L().ghost(null); refreshGhost(); repaint(); }
      return;
    }
    if (L().decal) {
      const both = !axis, k = st.kind;
      if (editing()) {
        const d = L().get(st.sel); if (!d) return; pushUndo();
        const patch = {}; if (both || axis === 'w') patch.w = Math.max(5, Math.round(d.w * f)); if (both || axis === 'h') patch.h = Math.max(5, Math.round(d.h * f));
        L().update(st.sel, patch); L().highlight(st.sel); saveDraft();
      } else {
        if (both || axis === 'w') st.w[k] = Math.max(5, Math.round(st.w[k] * f)); if (both || axis === 'h') st.h[k] = Math.max(5, Math.round(st.h[k] * f));
        L().ghost(null); repaint();
      }
      return;
    }
    if (editing()) { const d = L().get(st.sel); if (!d) return; pushUndo(); L().update(st.sel, { s: r3(d.s * f) }); L().highlight(st.sel); saveDraft(); }
    else { st.s[st.kind] = r3(st.s[st.kind] * f); L().ghost(null); repaint(); }
  }
  function nudge(dx, dy) {
    if (st.sel == null) return; const d = L().get(st.sel); if (!d) return;
    pushUndo(); L().update(st.sel, { x: d.x + dx * snapSize(), y: d.y + dy * snapSize() }); L().highlight(st.sel); saveDraft();
  }
  function pickType(id) {
    if (editing()) {                                             // a selected item changes into this type (keeping its size)
      const d = L().get(st.sel); if (!d || d.type === id) return;
      pushUndo(); L().update(st.sel, { type: id }); L().highlight(st.sel); saveDraft();
    } else {                                                     // otherwise: the type that will be placed next
      st.type[st.kind] = id; st.s[st.kind] = L().typeScale(id);
      if (L().decal) { const z = L().typeSize(id); st.w[st.kind] = z.w; st.h[st.kind] = z.h; }
      L().ghost(null); repaint();
    }
  }
  function removeSel() { if (st.sel == null) return; pushUndo(); L().remove(st.sel); select(null); saveDraft(); }
  function undo() { const prev = st.undo[st.kind].pop(); if (!prev) return; L().set(prev); select(null); saveDraft(); }
  function download() {
    const blob = new Blob([L().exportFile()], { type: 'text/javascript' });
    const a = el('a'); a.href = URL.createObjectURL(blob); a.download = L().file;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }
  function resetAll() {
    if (!window.confirm(t('bResetAsk', { f: L().file }))) return;
    pushUndo(); L().set(saved[st.kind] || []); store.del('localStorage', draftKey(st.kind)); select(null); repaint();
  }
  function setBuild(on) {
    st.build = !!on && !!st.user;
    document.body.classList.toggle('building', st.build);
    if (st.build) {
      if (!st.draftLoaded) {
        let restored = false;
        KS.forEach((k) => {
          const draft = store.get('localStorage', draftKey(k));
          if (!draft) return;
          try { const list = JSON.parse(draft); if (Array.isArray(list) && norm(list) !== norm(layers[k].list)) { layers[k].set(list); restored = true; } } catch (e) { /* ignore */ }
        });
        if (restored) toast(t('bDraft'));
      }
      st.draftLoaded = true;
    } else { clearGhosts(); select(null); }
    repaint();
  }
  function logout() { st.user = null; store.del('sessionStorage', SESSION_KEY); setBuild(false); repaint(); }

  /* ---------- keyboard ---------- */
  window.addEventListener('keydown', (e) => {
    if (!api.active) return;
    const tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    const k = e.key.toLowerCase();
    if ((e.ctrlKey || e.metaKey) && k === 'z') { e.preventDefault(); undo(); }
    else if (k === 'r') rotate(e.shiftKey ? -1 : 1);
    else if (k === 'pageup') { e.preventDefault(); lift(1); }
    else if (k === 'pagedown') { e.preventDefault(); lift(-1); }
    else if (k === 'delete' || k === 'backspace') { if (st.sel != null) { e.preventDefault(); removeSel(); } }
    else if (k === 'escape') { if (pending) { pending = null; L().ghost(null); repaint(); } else select(null); }
  });

  /* ---------- menu section (inside the hamburger panel) ---------- */
  function mount(panel, langHooks) {
    const box = el('div', 'admin-sec');
    const head = el('p', 'menu-title menu-title-admin');
    const open = el('button', 'admin-btn'); open.type = 'button';
    const form = el('form', 'admin-form'); form.hidden = true;
    const inName = el('input'); inName.autocomplete = 'username'; inName.spellcheck = false;
    const inPass = el('input'); inPass.type = 'password'; inPass.autocomplete = 'current-password';
    const go = el('button', 'admin-btn go'); go.type = 'submit';
    const msg = el('p', 'admin-msg');
    form.append(inName, inPass, go, msg);
    const who = el('p', 'admin-who');
    const buildBtn = el('button', 'admin-btn'); buildBtn.type = 'button';
    const outBtn = el('button', 'admin-btn ghost'); outBtn.type = 'button';
    box.append(head, open, form, who, buildBtn, outBtn);
    panel.appendChild(box);
    [open, form, buildBtn, outBtn].forEach((n) => n.addEventListener('pointerdown', (e) => e.stopPropagation()));

    open.addEventListener('click', () => { form.hidden = !form.hidden; if (!form.hidden) inName.focus(); });
    form.addEventListener('submit', async (e) => {
      e.preventDefault(); msg.textContent = '';
      try {
        const name = inName.value.trim(), hash = await sha256(name + ':' + inPass.value);
        const ok = (ADMIN.users || []).some((u) => u.name === name && u.hash === hash);
        if (!ok) { msg.textContent = t('adminBad'); return; }
        st.user = name; store.set('sessionStorage', SESSION_KEY, name);
        inPass.value = ''; form.hidden = true; repaint();
      } catch (err) { msg.textContent = t('adminNeedHttps'); }
    });
    buildBtn.addEventListener('click', () => setBuild(!st.build));
    outBtn.addEventListener('click', logout);

    const paint = () => {
      head.textContent = t('admin');
      const inn = !!st.user;
      open.hidden = inn; form.hidden = inn || form.hidden; who.hidden = !inn; buildBtn.hidden = !inn; outBtn.hidden = !inn;
      open.textContent = '🔒 ' + t('adminLogin');
      inName.placeholder = t('adminName'); inPass.placeholder = t('adminPass'); go.textContent = t('adminLogIn');
      who.textContent = '👤 ' + (st.user || '');
      buildBtn.textContent = '🛠 ' + t('adminBuild'); buildBtn.classList.toggle('on', st.build);
      outBtn.textContent = t('adminLogOut');
    };
    hooks.push(paint); langHooks.push(repaint); paint();
    buildBar();
  }

  /* ---------- the toolbar shown while building ---------- */
  function buildBar() {
    const bar = el('div', 'build-bar card'); bar.hidden = true;
    bar.addEventListener('pointerdown', (e) => e.stopPropagation());
    const row0 = el('div', 'bb-row'), rowT = el('div', 'bb-row'), row1 = el('div', 'bb-row'), row2 = el('div', 'bb-row'), row3 = el('div', 'bb-row bb-nudge');
    const btn = (cls, fn) => { const b = el('button', 'bb-btn ' + cls); b.type = 'button'; b.addEventListener('click', fn); return b; };
    const kinds = KS.map((k) => { const b = btn('tool kind', () => { if (st.kind === k) return; clearGhosts(); select(null); st.kind = k; repaint(); }); b.dataset.id = k; return b; });
    row0.append(...kinds);
    const typeBtns = new Map();                                  // kind -> [buttons]; only the current kind's are shown
    KS.forEach((k) => {
      const list = layers[k].types.map((ty) => { const b = btn('tool type', () => pickType(ty.id)); b.dataset.id = ty.id; b.textContent = ty.name || ty.id; return b; });
      typeBtns.set(k, list); rowT.append(...list);
    });
    const tools = ['place', 'select', 'delete'].map((id) => { const b = btn('tool', () => { st.tool = id; clearGhosts(); if (id !== 'select') select(null); repaint(); }); b.dataset.id = id; return b; });
    row1.append(...tools);
    const bL = btn('', () => rotate(-1)), bR = btn('', () => rotate(1)), bM = btn('', () => resize(0.9)), bP = btn('', () => resize(1.1));
    const bUp = btn('', () => lift(1)), bDn = btn('', () => lift(-1));
    const bGrid = btn('', () => { st.snap = !st.snap; repaint(); });
    const bWm = btn('', () => resize(0.9, 'w')), bWp = btn('', () => resize(1.1, 'w')), bHm = btn('', () => resize(0.9, 'h')), bHp = btn('', () => resize(1.1, 'h'));
    const bUndo = btn('', undo), bDown = btn('primary', download), bReset = btn('', resetAll), bClose = btn('ghost', () => setBuild(false));
    row2.append(bL, bR, bM, bP, bWm, bWp, bHm, bHp, bUp, bDn, bGrid, bUndo, bDown, bReset, bClose);
    const nud = ['◀', '▲', '▼', '▶'].map((ch, i) => { const b = btn('nudge', () => nudge([-1, 0, 0, 1][i], [0, -1, 1, 0][i])); b.textContent = ch; return b; });
    const bDel = btn('danger', removeSel);
    row3.append(...nud, bDel);
    const status = el('p', 'bb-status');
    bar.append(...(KS.length > 1 ? [row0] : []), rowT, row1, row2, row3, status);
    document.body.appendChild(bar);

    const paint = () => {
      bar.hidden = !api.active;
      const def = PLACEABLES[st.kind];
      kinds.forEach((b) => { const d = PLACEABLES[b.dataset.id]; b.textContent = (d.icon || '') + ' ' + t('kind.' + b.dataset.id, null, d.label || b.dataset.id); b.classList.toggle('on', b.dataset.id === st.kind); });
      // type buttons: only for the current kind, and only when it has more than one
      const sel = editing() ? L().get(st.sel) : null, activeType = sel ? sel.type : st.type[st.kind];
      typeBtns.forEach((list, k) => list.forEach((b) => { b.hidden = k !== st.kind; b.classList.toggle('on', b.dataset.id === activeType); }));
      rowT.hidden = L().types.length < 2;
      tools.forEach((b) => { b.textContent = ({ place: '➕ ' + t('bToolPlace'), select: '👆 ' + t('bToolSelect'), delete: '🗑 ' + t('bToolDelete') })[b.dataset.id]; b.classList.toggle('on', b.dataset.id === st.tool); });
      bL.textContent = '⟲'; bL.title = t('bRotL'); bR.textContent = '⟳'; bR.title = t('bRotR');
      bM.textContent = '−'; bM.title = t('bSmaller'); bP.textContent = '+'; bP.title = t('bBigger');
      bWm.textContent = '↔−'; bWp.textContent = '↔+'; bHm.textContent = '↕−'; bHp.textContent = '↕+';
      bWm.title = bWp.title = t('bWidth'); bHm.title = bHp.title = t('bHeight');
      const sized = L().decal || L().stretch;
      bWm.hidden = bWp.hidden = !sized; bHm.hidden = bHp.hidden = !L().decal;
      if (L().stretch) { bWm.textContent = '↔−'; bWp.textContent = '↔+'; bWm.title = bWp.title = t('bLength'); }
      bUp.textContent = '⬆'; bDn.textContent = '⬇'; bUp.title = t('bRaise'); bDn.title = t('bLower');
      bM.hidden = bP.hidden = false;
      bGrid.textContent = '▦ ' + t('bGrid'); bGrid.classList.toggle('on', st.snap);
      bUndo.textContent = '↶ ' + t('bUndo'); bUndo.disabled = !st.undo[st.kind].length;
      bDown.textContent = '💾 ' + t('bDownload') + ' ' + L().file; bReset.textContent = '↺ ' + t('bReset'); bClose.textContent = '✕';
      bDel.textContent = '🗑 ' + t('bToolDelete');
      row3.hidden = !editing();
      const hint = { place: L().adjust ? t('bAdjustOnly') : (L().stretch ? t(pending ? 'bHintEnd' : 'bHintDraw') : t('bHintPlace')), select: t('bHintSelect'), delete: L().adjust ? t('bHintReset') : t('bHintDelete') }[st.tool];
      const dirty = dirtyFiles();
      status.textContent = hint + '  ·  ' + t('bCount', { n: L().ids().length }) + '  ·  ' + t('bKeys') + '  ·  ' + (dirty.length ? '● ' + t('bUnsaved', { f: dirty.join(', ') }) : '✓ ' + t('bSaved'));
      status.classList.toggle('dirty', dirty.length > 0);
      document.body.dataset.tool = api.active ? st.tool : '';
      void def;
    };
    hooks.push(paint); paint();
    return bar;
  }

  return api;
}