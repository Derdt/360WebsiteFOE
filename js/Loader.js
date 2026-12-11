// ---------------------------------------------------------------------------
//  Loading screen.  Covers the page until the 3D models are in, so visitors see progress
//  instead of a half-built scene.  Goes next to campus-app.js  ->  js/loader.js
//
//    const loader = createLoader();          // shows the screen right away
//    loader.progress(0.4, '12 / 30');        // 0..1  (the bar never reaches 100% by itself)
//    loader.note('2 files missing');         // small line under the bar (optional)
//    loader.done();                          // fills the bar, then fades the screen out
// ---------------------------------------------------------------------------
import { t, onLang } from './i18n.js';

export function createLoader(opts = {}) {
  const title = opts.title || 'Faculty of Engineering';
  const sub = opts.subtitle || 'National University of Laos';
  const root = document.createElement('div');
  root.setAttribute('role', 'status'); root.setAttribute('aria-live', 'polite');
  root.style.cssText = 'position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:18px;'
    + 'background:radial-gradient(ellipse at 50% 35%,#1d3a63 0%,#0e1a30 70%);color:#fff;font:500 15px system-ui,Noto Sans Thai,Noto Sans Lao,sans-serif;'
    + 'transition:opacity .55s ease,visibility .55s;padding:24px;text-align:center';
  root.innerHTML = '<div class="ld-ring"></div><div class="ld-title"></div><div class="ld-sub"></div>'
    + '<div class="ld-bar"><div class="ld-fill"></div></div><div class="ld-pct"></div><div class="ld-note"></div>';
  const style = document.createElement('style');
  style.textContent = '.ld-ring{width:54px;height:54px;border-radius:50%;border:4px solid rgba(255,255,255,.18);border-top-color:#7cc4ff;animation:ldspin 1s linear infinite}'
    + '@keyframes ldspin{to{transform:rotate(360deg)}}'
    + '.ld-title{font-size:22px;font-weight:700;letter-spacing:.2px}.ld-sub{opacity:.7;margin-top:-10px}'
    + '.ld-bar{width:min(320px,76vw);height:8px;border-radius:99px;background:rgba(255,255,255,.14);overflow:hidden}'
    + '.ld-fill{height:100%;width:0;border-radius:99px;background:linear-gradient(90deg,#4aa3ff,#9ad7ff);transition:width .25s ease-out}'
    + '.ld-pct{font-variant-numeric:tabular-nums;opacity:.9}.ld-note{font-size:12px;opacity:.65;min-height:16px}'
    + '@media (prefers-reduced-motion:reduce){.ld-ring{animation:none}}';
  root.prepend(style);
  const q = (c) => root.querySelector(c);
  const fill = q('.ld-fill'), pct = q('.ld-pct'), note = q('.ld-note');
  q('.ld-title').textContent = title; q('.ld-sub').textContent = sub;
  document.body.appendChild(root);

  let shown = 0, target = 0, extra = '', finished = false, raf = 0, hasNote = '';
  const paintText = () => {
    pct.textContent = (finished ? t('loadReady') : t('loading')) + '  ' + Math.round(shown * 100) + '%' + (extra ? '  ·  ' + extra : '');
    note.textContent = hasNote;
  };
  const tick = () => {                                       // the bar glides toward its target, so it never jumps
    shown += (target - shown) * 0.12 + (target > shown ? 0.002 : 0);
    if (Math.abs(target - shown) < 0.002) shown = target;
    fill.style.width = (shown * 100).toFixed(1) + '%'; paintText();
    if (shown < target || (!finished && shown < 1)) raf = requestAnimationFrame(tick); else raf = 0;
    if (finished && shown >= 1 && !closing) { closing = true; setTimeout(() => { root.style.opacity = '0'; root.style.visibility = 'hidden'; setTimeout(() => root.remove(), 700); }, 350); }
  };
  let closing = false;
  const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
  onLang(paintText);
  paintText(); kick();
  return {
    progress(p, text) { if (finished) return; target = Math.max(target, Math.min(0.97, p)); extra = text || extra; kick(); },
    note(text) { hasNote = text || ''; paintText(); },
    done() { finished = true; target = 1; kick(); }
  };
}