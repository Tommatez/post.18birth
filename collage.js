/* Editor de collage (usa Fabric.js, incluido en vendor/fabric.min.js) */
initPage('collage.html');

const FORMATS = { '4:5': [1080, 1350], '1:1': [1080, 1080], '9:16': [1080, 1920], '16:9': [1920, 1080] };
const EXTRA = ['_kind', '_base', '_crop', '_filter', '_bright', '_radius', '_bw', '_locked', '_bgSpec', 'crossOrigin'];
const FONTS = ['New Rocker', 'Metamorphous', 'Cormorant Garamond', 'Jost', 'Caveat', 'Bebas Neue'];
const SWATCH = ['#04060F', '#111828', '#1C2438', '#3D1260', '#7B2FBE', '#B44FE8', '#5C1A1A', '#8B2E2E', '#1A4A7A', '#0bda3f', '#C4A882', '#E8DCC8', '#F2E4B8', '#FFFFFF', '#000000', '#F6D9D9', '#D9E8F6', '#DDEFD6'];
const GRADS = [['#04060F', '#3D1260'], ['#04060F', '#5C1A1A'], ['#111828', '#7B2FBE'], ['#3D1260', '#B44FE8'], ['#1A4A7A', '#04060F'], ['#E8DCC8', '#C4A882'], ['#5C1A1A', '#C4A882'], ['#04060F', '#0bda3f'], ['#F6D9D9', '#E6DAF5'], ['#7B2FBE', '#C0392B'], ['#000000', '#1C2438'], ['#C4A882', '#3D1260']];
const EMOJI = ['🎭', '💀', '🌕', '✨', '🥂', '🎉', '🎂', '🕯️', '👻', '🦇', '🔮', '🃏', '❤️', '🔥', '⭐', '🎈', '🍾', '🎁', '😎', '🤡', '👑', '🪩', '🎶', '📸', '🥳', '😈', '🌹', '🖤', '🎩', '🧙', '🧛', '🦄', '🐐', '🍕', '🍻', '💜'];

let W = 1080, H = 1350, zoom = 1;
const fine = matchMedia('(pointer:fine)').matches;
fabric.Object.prototype.set({ transparentCorners: false, cornerColor: '#C4A882', cornerStrokeColor: '#04060F', borderColor: '#B44FE8', cornerStyle: 'circle', cornerSize: fine ? 13 : 20, touchCornerSize: 34, borderScaleFactor: 2, borderOpacityWhenMoving: .6, strokeUniform: true });
const canvas = new fabric.Canvas('c', { preserveObjectStacking: true, backgroundColor: '#04060F', allowTouchScrolling: true, stopContextMenu: true, enableRetinaScaling: true });
canvas._bgSpec = { t: 'solid', c: '#04060F' };
window.__canvas = canvas;

/* ---------- Tamaño del lienzo ---------- */
function fit() {
  const st = $('#stage'), availW = Math.max(180, st.clientWidth - 24), maxH = Math.max(320, innerHeight * .74);
  zoom = Math.min(availW / W, maxH / H, 1);
  canvas.setZoom(zoom); canvas.setDimensions({ width: Math.round(W * zoom), height: Math.round(H * zoom) });
  $('#sizeinfo').textContent = `${W} × ${H} px · vista al ${Math.round(zoom * 100)}%`;
}
addEventListener('resize', fit); addEventListener('load', fit);

/* ---------- Historial (deshacer / rehacer) ---------- */
let hist = [], redoS = [], curS = null, lock = false, snapT = 0;
const snapNow = () => {
  if (lock) return; clearTimeout(snapT);
  const j = JSON.stringify(canvas.toJSON(EXTRA)); if (j === curS) return;
  if (curS !== null) hist.push(curS); curS = j; redoS = []; if (hist.length > 40) hist.shift(); updUndo(); autosave(j);
};
const snapSoon = () => { clearTimeout(snapT); snapT = setTimeout(snapNow, 220); };
function updUndo() { $('#undo').disabled = !hist.length; $('#redo').disabled = !redoS.length; $('#undo').style.opacity = hist.length ? 1 : .4; $('#redo').style.opacity = redoS.length ? 1 : .4; }
function restore(j) { lock = true; canvas.loadFromJSON(j, () => { lock = false; canvas.renderAll(); refreshProps(); autosave(j); }); }
function undo() { if (!hist.length) return; snapNow(); redoS.push(curS); curS = hist.pop(); restore(curS); updUndo(); }
function redo() { if (!redoS.length) return; hist.push(curS); curS = redoS.pop(); restore(curS); updUndo(); }
['object:added', 'object:removed', 'object:modified'].forEach(e => canvas.on(e, snapSoon));
$('#undo').onclick = undo; $('#redo').onclick = redo;

function autosave(j) { try { if (/"src":"(data|blob):/.test(j) || j.length > 2.5e6) { localStorage.removeItem('post18_draft'); return; } localStorage.setItem('post18_draft', JSON.stringify({ W, H, j })); } catch (e) {} }

/* ---------- Sliders ---------- */
const S = (id, label, min, max, step = 1, unit = '') => `<label class="rg"><span>${label}</span><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" data-u="${unit}"><output id="${id}o"></output></label>`;
$('#sl-tr').innerHTML = S('s-rot', 'Rotación', -180, 180, 1, '°') + S('s-size', 'Tamaño', 3, 250, 1, '%') + S('s-skx', 'Inclinar ↔', -45, 45, 1, '°') + S('s-sky', 'Inclinar ↕', -45, 45, 1, '°') + S('s-op', 'Opacidad', 5, 100, 1, '%');
$('#sl-img').innerHTML = S('s-cl', 'Recorte izq.', 0, 45, 1, '%') + S('s-cr', 'Recorte der.', 0, 45, 1, '%') + S('s-ct', 'Recorte arriba', 0, 45, 1, '%') + S('s-cb', 'Recorte abajo', 0, 45, 1, '%') + S('s-rad', 'Esquinas', 0, 50, 1, '%') + S('s-br', 'Brillo', -50, 50, 1, '');
$('#sl-txt').innerHTML = S('s-sp', 'Espaciado', 0, 800, 10, '') + S('s-lh', 'Interlineado', 80, 200, 5, '%');
$('#sl-bd').innerHTML = S('s-bw', 'Grosor borde', 0, 40, 1, 'px');
$('#gl').innerHTML = S('g-gap', 'Espacio', 0, 60, 1, 'px') + S('g-rad', 'Esquinas', 0, 50, 1, '%');
const out = el => { const o = $('#' + el.id + 'o'); if (o) o.textContent = el.value + (el.dataset.u || ''); };
$$('input[type=range]').forEach(r => { out(r); r.addEventListener('input', () => out(r)); });
const sv = id => +$('#' + id).value;
function setS(id, v) { const e = $('#' + id); e.value = v; out(e); }
/* aplica el cambio mientras se arrastra y guarda al soltar */
function bind(id, fn) { const e = $('#' + id); e.addEventListener('input', () => { const o = canvas.getActiveObject(); if (!o) return; fn(o, +e.value); o.setCoords(); canvas.requestRenderAll(); }); e.addEventListener('change', snapNow); }

/* ---------- Agregar imágenes ---------- */
function addImage(url, opt = {}) {
  return new Promise(res => {
    fabric.Image.fromURL(url, img => {
      if (!img || !img.width) { toast('No se pudo cargar esa imagen'); return res(null); }
      const s = Math.min(W * .62 / img.width, H * .5 / img.height), j = canvas.getObjects().length % 6 * 22;
      img.set({ originX: 'center', originY: 'center', left: W / 2 + j - 55, top: H / 2 + j - 55, scaleX: s, scaleY: s, _kind: 'img', _crop: { l: 0, r: 0, t: 0, b: 0 }, _radius: 0, _bw: 0, _filter: 'none', _bright: 0 });
      canvas.add(img); canvas.setActiveObject(img); canvas.requestRenderAll(); res(img);
    }, { crossOrigin: 'anonymous' });
  });
}
function applyCrop(o) {
  const { width: iw, height: ih } = o.getOriginalSize(), c = o._crop || { l: 0, r: 0, t: 0, b: 0 };
  o.set({ cropX: iw * c.l, cropY: ih * c.t, width: Math.max(2, iw * (1 - c.l - c.r)), height: Math.max(2, ih * (1 - c.t - c.b)) });
  applyRadius(o);
}
function applyRadius(o) {
  if (o._kind !== 'img') return;
  const r = (o._radius || 0) / 100 * Math.min(o.width, o.height);
  o.clipPath = new fabric.Rect({ width: o.width, height: o.height, rx: r, ry: r, originX: 'center', originY: 'center' });
  o.set({ strokeWidth: (o._bw || 0) * 2 }); o.dirty = true;
}
const FILTERS = { none: [], bw: () => [new fabric.Image.filters.Grayscale()], sepia: () => [new fabric.Image.filters.Sepia()], vintage: () => [new fabric.Image.filters.Sepia(), new fabric.Image.filters.Contrast({ contrast: .12 }), new fabric.Image.filters.Brightness({ brightness: -.04 })], noir: () => [new fabric.Image.filters.Grayscale(), new fabric.Image.filters.Contrast({ contrast: .3 })], vivid: () => [new fabric.Image.filters.Saturation({ saturation: .45 }), new fabric.Image.filters.Contrast({ contrast: .12 })], soft: () => [new fabric.Image.filters.Brightness({ brightness: .08 }), new fabric.Image.filters.Contrast({ contrast: -.15 })] };
const FNAMES = { none: 'Normal', bw: 'B/N', sepia: 'Sepia', vintage: 'Vintage', noir: 'Noir', vivid: 'Vivo', soft: 'Suave' };
$('#filt').innerHTML = Object.keys(FNAMES).map(k => `<button class="chip" data-f="${k}">${FNAMES[k]}</button>`).join('');
function applyFilters(o) {
  if (o.type !== 'image') return;
  const f = FILTERS[o._filter || 'none']; let list = typeof f === 'function' ? f() : [];
  if (o._bright) list.push(new fabric.Image.filters.Brightness({ brightness: o._bright / 100 }));
  try { o.filters = list; o.applyFilters(); } catch (e) { console.warn('filtro', e); }
  o.dirty = true;
}
$('#filt').addEventListener('click', e => { const b = e.target.closest('[data-f]'), o = canvas.getActiveObject(); if (!b || !o || o.type !== 'image') return; o._filter = b.dataset.f; applyFilters(o); canvas.requestRenderAll(); snapNow(); refreshProps(); });

/* ---------- Panel de fotos (galería) ---------- */
let gal = [], pmode = 'add', pshown = 45, pauth = '';
Store.onValue('fotos', v => {
  gal = Object.entries(v || {}).map(([id, p]) => ({ id, ...p })).filter(p => !isVideo(p)).sort((a, b) => tsOf(b) - tsOf(a)); renderGal();
  const want = new URLSearchParams(location.search).get('add');
  if (want && !window._added) { const p = gal.find(x => x.id === want); if (p) { window._added = true; addImage(bigOf(p)); } }
});
function renderGal() {
  const au = [...new Set(gal.map(p => (p.author || '').trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'es')), sel = $('#pauth');
  if (sel.options.length - 1 !== au.length) { sel.innerHTML = '<option value="">Todos los autores</option>' + au.map(a => `<option>${esc(a)}</option>`).join(''); sel.value = au.includes(pauth) ? pauth : ''; }
  const rows = gal.filter(p => !pauth || (p.author || '').trim() === pauth);
  $('#pgrid').innerHTML = rows.length ? rows.slice(0, pshown).map(p => `<button data-id="${p.id}" title="${esc(p.author)}"><img src="${esc(thumbOf(p))}" alt="" loading="lazy"><span class="tt">${esc(p.author || '')}</span></button>`).join('') : '<div class="hint" style="grid-column:1/-1">Todavía no hay fotos en la galería. Podés subir desde tu celu con el botón de arriba.</div>';
  $('#pmore').hidden = rows.length <= pshown;
}
$('#pmore').onclick = () => { pshown += 45; renderGal(); };
$('#pauth').onchange = e => { pauth = e.target.value; pshown = 45; renderGal(); };
$('#pmode').addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (!b) return; pmode = b.dataset.m; $$('#pmode .chip').forEach(c => c.classList.toggle('on', c === b)); });
$('#pgrid').addEventListener('click', e => { const b = e.target.closest('[data-id]'); if (!b) return; const p = gal.find(x => x.id === b.dataset.id); if (!p) return; if (pmode === 'bg') setBg({ t: 'photo', url: bigOf(p) }); else addImage(bigOf(p)); });
$('#up').addEventListener('change', async e => {
  const fs = Array.from(e.target.files); e.target.value = ''; if (!fs.length) return;
  toast('Preparando ' + fs.length + ' foto' + (fs.length > 1 ? 's' : '') + '…');
  for (const f of fs) { try { const s = await shrink(f, 2000, .88); const u = URL.createObjectURL(s); if (pmode === 'bg') await setBg({ t: 'photo', url: u }); else await addImage(u); } catch (er) { toast(er.message || 'No se pudo leer la foto'); } }
});

/* ---------- Diseños automáticos ---------- */
function slotsFor(kind, n, w0, h0, g) {
  const x0 = g, y0 = g, w = w0 - 2 * g, h = h0 - 2 * g, R = [];
  const rowsOf = (counts, ax, ay, aw, ah) => { const nr = counts.length, rh = (ah - (nr - 1) * g) / nr; counts.forEach((c, r) => { const cw = (aw - (c - 1) * g) / c; for (let i = 0; i < c; i++) R.push({ x: ax + i * (cw + g), y: ay + r * (rh + g), w: cw, h: rh }); }); };
  if (n === 1) return [{ x: x0, y: y0, w, h }];
  if (kind === 'grid') {
    let best = null; for (let c = 1; c <= n; c++) { const r = Math.ceil(n / c), cw = (w - (c - 1) * g) / c, ch = (h - (r - 1) * g) / r, sc = Math.abs(Math.log(cw / ch)) + (c * r - n) * .18; if (!best || sc < best.s) best = { c, r, s: sc }; }
    const counts = Array(best.r).fill(best.c); counts[best.r - 1] = n - best.c * (best.r - 1); rowsOf(counts, x0, y0, w, h);
  } else if (kind === 'rows') rowsOf(Array(n).fill(1), x0, y0, w, h);
  else if (kind === 'cols') { const cw = (w - (n - 1) * g) / n; for (let i = 0; i < n; i++) R.push({ x: x0 + i * (cw + g), y: y0, w: cw, h }); }
  else if (kind === 'hero') {
    const bw = (w - g) * .62; R.push({ x: x0, y: y0, w: bw, h }); const rest = n - 1, cols = rest > 4 ? 2 : 1, per = Math.ceil(rest / cols), cw = (w - g - bw - (cols - 1) * g) / cols, rh = (h - (per - 1) * g) / per;
    for (let i = 0; i < rest; i++) { const c = Math.floor(i / per), r = i % per; R.push({ x: x0 + bw + g + c * (cw + g), y: y0 + r * (rh + g), w: cw, h: rh }); }
  } else if (kind === 'banner') {
    const bh = (h - g) * .55; R.push({ x: x0, y: y0, w, h: bh }); const rest = n - 1, per = Math.min(rest, 3), rows = Math.ceil(rest / per), rh = (h - g - bh - (rows - 1) * g) / rows;
    for (let i = 0; i < rest; i++) { const r = Math.floor(i / per), inRow = r === rows - 1 ? rest - per * (rows - 1) : per, idx = i - r * per, cw = (w - (inRow - 1) * g) / inRow; R.push({ x: x0 + idx * (cw + g), y: y0 + bh + g + r * (rh + g), w: cw, h: rh }); }
  } else { // mosaic
    const L = [{ x: x0, y: y0, w, h }];
    while (L.length < n) { L.sort((a, b) => b.w * b.h - a.w * a.h); const a = L.shift(), t = .38 + Math.random() * .24; if (a.w >= a.h) { const w1 = (a.w - g) * t; L.push({ x: a.x, y: a.y, w: w1, h: a.h }, { x: a.x + w1 + g, y: a.y, w: a.w - g - w1, h: a.h }); } else { const h1 = (a.h - g) * t; L.push({ x: a.x, y: a.y, w: a.w, h: h1 }, { x: a.x, y: a.y + h1 + g, w: a.w, h: a.h - g - h1 }); } }
    L.sort((a, b) => a.y - b.y || a.x - b.x); return L;
  }
  return R;
}
const TPL = { grid: 'Grilla', hero: 'Una grande', banner: 'Banner', rows: 'Filas', cols: 'Columnas', mosaic: 'Mosaico', polaroid: 'Polaroids' };
$('#tpl').innerHTML = Object.keys(TPL).map(k => {
  let inner = ''; if (k === 'polaroid') inner = [[8, 10, -8], [28, 20, 6], [14, 42, 4], [30, 50, -6]].map(([x, y, a]) => `<rect x="${x}" y="${y}" width="22" height="26" fill="#C4A882" transform="rotate(${a} ${x + 11} ${y + 13})"/>`).join('');
  else inner = slotsFor(k, 5, 60, 80, 3).map(r => `<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" fill="#C4A882"/>`).join('');
  return `<button data-k="${k}" title="${TPL[k]}"><svg viewBox="0 0 60 80" width="100%" height="100%" opacity=".75">${inner}</svg></button>`; }).join('');
let lastTpl = 'grid';
function fitSlot(o, r) {
  const { width: iw, height: ih } = o.getOriginalSize(), s = Math.max(r.w / iw, r.h / ih), vw = r.w / s, vh = r.h / s;
  o._crop = { l: (iw - vw) / 2 / iw, r: (iw - vw) / 2 / iw, t: (ih - vh) / 2 / ih, b: (ih - vh) / 2 / ih };
  o.set({ scaleX: s, scaleY: s, angle: 0, skewX: 0, skewY: 0, left: r.x + r.w / 2, top: r.y + r.h / 2 }); applyCrop(o); o.setCoords();
}
function applyLayout(kind) {
  const imgs = canvas.getObjects().filter(o => o._kind === 'img'); if (!imgs.length) { toast('Primero agregá algunas fotos (pestaña Fotos)'); return; }
  lastTpl = kind; const g = sv('g-gap'), n = imgs.length; canvas.discardActiveObject();
  if (kind === 'polaroid') {
    const cols = Math.ceil(Math.sqrt(n * W / H)), rows = Math.ceil(n / cols), size = Math.min(W / cols, H / rows) * 1.05;
    imgs.forEach((o, i) => { const c = i % cols, r = Math.floor(i / cols), cx = (c + .5) * W / cols + (Math.random() - .5) * size * .18, cy = (r + .5) * H / rows + (Math.random() - .5) * size * .18; o._crop = { l: 0, r: 0, t: 0, b: 0 }; o._bw = 14; applyCrop(o); const sc = size * .86 / Math.max(o.width, o.height); o.set({ scaleX: sc, scaleY: sc, left: cx, top: cy, angle: (Math.random() - .5) * 24, skewX: 0, skewY: 0, stroke: '#ffffff', strokeWidth: 28, shadow: new fabric.Shadow({ color: 'rgba(0,0,0,.55)', blur: 26, offsetX: 0, offsetY: 10 }) }); o.setCoords(); canvas.bringToFront(o); });
  } else {
    const sl = slotsFor(kind, n, W, H, g); imgs.forEach((o, i) => { o.set({ shadow: null }); fitSlot(o, sl[i]); });
  }
  canvas.requestRenderAll(); snapNow();
}
$('#tpl').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) applyLayout(b.dataset.k); });
$('#reroll').onclick = () => applyLayout(lastTpl);
bind0('g-gap', () => {}, () => { if (lastTpl !== 'polaroid') applyLayout(lastTpl); });
bind0('g-rad', v => canvas.getObjects().filter(o => o._kind === 'img').forEach(o => { o._radius = v; applyRadius(o); }), snapNow);
function bind0(id, fn, done) { const e = $('#' + id); e.addEventListener('input', () => { fn(+e.value); canvas.requestRenderAll(); }); e.addEventListener('change', done); }

/* ---------- Formato ---------- */
$('#fmt').onchange = e => {
  const [nw, nh] = FORMATS[e.target.value], dx = (nw - W) / 2, dy = (nh - H) / 2; canvas.discardActiveObject();
  canvas.getObjects().forEach(o => { o.left += dx; o.top += dy; o.setCoords(); });
  W = nw; H = nh; fit(); setBg(canvas._bgSpec, true); hist = []; redoS = []; curS = null; snapNow();
};

/* ---------- Fondo ---------- */
async function setBg(spec, quiet) {
  canvas._bgSpec = spec;
  const done = () => { canvas.requestRenderAll(); if (!quiet) snapNow(); };
  if (spec.t === 'solid') { canvas.setBackgroundImage(null); canvas.setBackgroundColor(spec.c, done); return; }
  if (spec.t === 'grad') { const a = Math.PI / 4, cx = W / 2, cy = H / 2, L = Math.hypot(W, H) / 2; canvas.setBackgroundImage(null); canvas.setBackgroundColor(new fabric.Gradient({ type: 'linear', gradientUnits: 'pixels', coords: { x1: cx - Math.cos(a) * L * .7, y1: cy - Math.sin(a) * L, x2: cx + Math.cos(a) * L * .7, y2: cy + Math.sin(a) * L }, colorStops: [{ offset: 0, color: spec.a }, { offset: 1, color: spec.b }] }), done); return; }
  let url;
  if (spec.t === 'stars') {
    const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#04060F'); g.addColorStop(.6, '#090D1A'); g.addColorStop(1, '#2a0e48'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    const rg = x.createRadialGradient(W * .75, H * .2, 0, W * .75, H * .2, Math.max(W, H) * .6); rg.addColorStop(0, 'rgba(123,47,190,.35)'); rg.addColorStop(1, 'rgba(123,47,190,0)'); x.fillStyle = rg; x.fillRect(0, 0, W, H);
    for (let i = 0; i < Math.round(W * H / 5000); i++) { const b = Math.random() < .07; x.globalAlpha = b ? .9 : Math.random() * .6 + .15; x.fillStyle = ['#fff', '#fff', '#C8D8FF', '#B44FE8'][Math.floor(Math.random() * 4)]; x.beginPath(); x.arc(Math.random() * W, Math.random() * H, b ? 2.6 : Math.random() * 1.4 + .4, 0, 6.28); x.fill(); }
    url = c.toDataURL('image/jpeg', .85);
  } else url = spec.url;
  fabric.Image.fromURL(url, img => {
    if (!img || !img.width) { toast('No se pudo poner ese fondo'); return; }
    const s = Math.max(W / img.width, H / img.height); img.set({ originX: 'center', originY: 'center', left: W / 2, top: H / 2, scaleX: s, scaleY: s });
    canvas.setBackgroundImage(img, done);
  }, { crossOrigin: 'anonymous' });
}
$('#sw').innerHTML = SWATCH.map(c => `<button style="background:${c}" data-c="${c}" aria-label="${c}"></button>`).join('');
$('#gr').innerHTML = GRADS.map(([a, b], i) => `<button style="background:linear-gradient(135deg,${a},${b})" data-g="${i}" aria-label="Degradado ${i + 1}"></button>`).join('');
$('#sw').addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (b) setBg({ t: 'solid', c: b.dataset.c }); });
$('#gr').addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (b) { const [a, c] = GRADS[+b.dataset.g]; setBg({ t: 'grad', a, b: c }); } });
$('#bgstars').onclick = () => setBg({ t: 'stars' });
$('#bgcolor').oninput = e => setBg({ t: 'solid', c: e.target.value }, true); $('#bgcolor').onchange = snapNow;

/* ---------- Texto ---------- */
$('#tfont').innerHTML = $('#t-font').innerHTML = FONTS.map(f => `<option style="font-family:'${f}'">${f}</option>`).join('');
const PRESETS = [['18', { font: 'New Rocker', size: .34, fill: '#B44FE8', y: .5 }], [CFG.evento.firma, { font: 'Jost', size: .035, fill: '#E8DCC8', y: .94, sp: 200 }], ['Noche inolvidable', { font: 'Cormorant Garamond', size: .075, fill: '#E8DCC8', y: .08, italic: true }], ['Gracias por venir', { font: 'New Rocker', size: .07, fill: '#C4A882', y: .08 }], ['Disfraz del año', { font: 'Bebas Neue', size: .09, fill: '#ffffff', y: .1, sp: 100 }], ['¡Qué noche!', { font: 'Caveat', size: .11, fill: '#E8C4FF', y: .9 }]];
$('#tpre').innerHTML = PRESETS.map(([t], i) => `<button class="chip" data-i="${i}">${esc(t.length > 18 ? t.slice(0, 16) + '…' : t)}</button>`).join('');
async function addText(txt, o = {}) {
  const font = o.font || $('#tfont').value; try { await document.fonts.load(`40px "${font}"`); } catch (e) {}
  const t = new fabric.IText(txt, { originX: 'center', originY: 'center', left: W / 2, top: (o.y || .5) * H, fontFamily: font, fontSize: Math.round((o.size || .08) * W), fill: o.fill || '#E8DCC8', textAlign: 'center', fontStyle: o.italic ? 'italic' : 'normal', charSpacing: o.sp || 0, _kind: 'text', _bw: 0 });
  canvas.add(t); canvas.setActiveObject(t); canvas.requestRenderAll();
}
$('#tadd').onclick = () => { const v = $('#tin').value.trim() || 'Tu texto'; addText(v); $('#tin').value = ''; };
$('#tpre').addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (!b) return; const [t, o] = PRESETS[+b.dataset.i]; addText(t, o); });
document.fonts && document.fonts.ready.then(() => { canvas.getObjects().forEach(o => { if (o.type === 'i-text') { o.initDimensions(); o.setCoords(); } }); canvas.requestRenderAll(); });

/* ---------- Stickers y formas ---------- */
$('#emo').innerHTML = EMOJI.map(e => `<button data-e="${e}" aria-label="${e}">${e}</button>`).join('');
$('#emo').addEventListener('click', e => { const b = e.target.closest('[data-e]'); if (!b) return; const t = new fabric.IText(b.dataset.e, { originX: 'center', originY: 'center', left: W / 2, top: H / 2, fontSize: Math.round(W * .16), _kind: 'emoji', _bw: 0 }); canvas.add(t); canvas.setActiveObject(t); canvas.requestRenderAll(); });
const addSticker = (url, w) => fabric.Image.fromURL(url, img => { const s = W * w / img.width; img.set({ originX: 'center', originY: 'center', left: W / 2, top: H / 2, scaleX: s, scaleY: s, _kind: 'sticker', _crop: { l: 0, r: 0, t: 0, b: 0 }, _radius: 0, _bw: 0, _filter: 'none', _bright: 0 }); canvas.add(img); canvas.setActiveObject(img); canvas.requestRenderAll(); }, { crossOrigin: 'anonymous' });
$('#stskull').onclick = () => addSticker('skull-light.png', .6);
$('#stcard').onclick = () => addSticker('tarot/back.jpg', .35);
$$('[data-shape]').forEach(b => b.onclick = () => {
  const k = b.dataset.shape, base = { originX: 'center', originY: 'center', left: W / 2, top: H / 2, fill: '#B44FE8', _kind: 'shape', _bw: 0 };
  const s = k === 'rect' ? new fabric.Rect({ ...base, width: W * .5, height: H * .25 }) : k === 'circle' ? new fabric.Circle({ ...base, radius: W * .15 }) : new fabric.Triangle({ ...base, width: W * .3, height: W * .26 });
  canvas.add(s); canvas.setActiveObject(s); canvas.requestRenderAll();
});

/* ---------- Propiedades del elemento elegido ---------- */
const isTxt = o => o && (o.type === 'i-text' || o.type === 'text' || o.type === 'textbox');
function refreshProps() {
  const o = canvas.getActiveObject(); $('#noSel').hidden = !!o; $('#selUI').hidden = !o; if (!o) return;
  const img = o.type === 'image', txt = isTxt(o);
  $('#imgUI').hidden = !img; $('#txtUI').hidden = !txt; $('#fillrow').hidden = img;
  const ang = ((o.angle % 360) + 540) % 360 - 180; setS('s-rot', Math.round(ang));
  setS('s-size', Math.round(Math.max(3, Math.min(250, o.getScaledWidth() / W * 100)))); setS('s-skx', Math.round(o.skewX || 0)); setS('s-sky', Math.round(o.skewY || 0)); setS('s-op', Math.round((o.opacity == null ? 1 : o.opacity) * 100));
  setS('s-bw', o._bw || 0); $('#p-shadow').classList.toggle('on', !!o.shadow); $('#a-lock').textContent = o._locked ? '🔒 Desbloquear' : '🔓 Bloquear';
  if (typeof o.fill === 'string' && /^#/.test(o.fill)) $('#p-fill').value = o.fill.length === 7 ? o.fill : '#ffffff';
  if (typeof o.stroke === 'string' && /^#/.test(o.stroke) && o.stroke.length === 7) $('#p-stroke').value = o.stroke;
  if (img) { const c = o._crop || {}; setS('s-cl', Math.round((c.l || 0) * 100)); setS('s-cr', Math.round((c.r || 0) * 100)); setS('s-ct', Math.round((c.t || 0) * 100)); setS('s-cb', Math.round((c.b || 0) * 100)); setS('s-rad', o._radius || 0); setS('s-br', o._bright || 0); $$('#filt .chip').forEach(b => b.classList.toggle('on', b.dataset.f === (o._filter || 'none'))); }
  if (txt) { $('#t-txt').value = o.text; $('#t-font').value = o.fontFamily; $('#t-b').classList.toggle('on', o.fontWeight === 'bold'); $('#t-i').classList.toggle('on', o.fontStyle === 'italic'); setS('s-sp', o.charSpacing || 0); setS('s-lh', Math.round((o.lineHeight || 1.16) * 100)); $$('[data-al]').forEach(b => b.classList.toggle('on', b.dataset.al === o.textAlign)); }
}
canvas.on('selection:created', refreshProps); canvas.on('selection:updated', refreshProps); canvas.on('selection:cleared', refreshProps);
canvas.on('object:scaling', refreshProps); canvas.on('object:rotating', refreshProps); canvas.on('object:modified', refreshProps);
canvas.on('text:changed', () => { const o = canvas.getActiveObject(); if (o && isTxt(o)) $('#t-txt').value = o.text; snapSoon(); });

bind('s-rot', (o, v) => o.rotate(v));
bind('s-size', (o, v) => { const k = (W * v / 100) / o.getScaledWidth(); o.set({ scaleX: o.scaleX * k, scaleY: o.scaleY * k }); });
bind('s-skx', (o, v) => o.set('skewX', v)); bind('s-sky', (o, v) => o.set('skewY', v));
bind('s-op', (o, v) => o.set('opacity', v / 100));
['l', 'r', 't', 'b'].forEach(k => bind('s-c' + k, (o, v) => { o._crop = o._crop || { l: 0, r: 0, t: 0, b: 0 }; o._crop[k] = v / 100; if (o._crop.l + o._crop.r > .9) o._crop[k] = .9 - o._crop[k === 'l' ? 'r' : 'l']; applyCrop(o); }));
bind('s-rad', (o, v) => { o._radius = v; applyRadius(o); });
bind('s-br', (o, v) => { o._bright = v; applyFilters(o); });
bind('s-sp', (o, v) => { o.set('charSpacing', v); o.initDimensions(); });
bind('s-lh', (o, v) => { o.set('lineHeight', v / 100); o.initDimensions(); });
bind('s-bw', (o, v) => { o._bw = v; if (o._kind === 'img') applyRadius(o); else o.set({ strokeWidth: v, stroke: o.stroke || $('#p-stroke').value }); if (v && !o.stroke) o.set('stroke', $('#p-stroke').value); });
$('#p-fill').addEventListener('input', e => { const o = canvas.getActiveObject(); if (!o) return; o.set('fill', e.target.value); canvas.requestRenderAll(); }); $('#p-fill').addEventListener('change', snapNow);
$('#p-stroke').addEventListener('input', e => { const o = canvas.getActiveObject(); if (!o) return; o.set('stroke', e.target.value); canvas.requestRenderAll(); }); $('#p-stroke').addEventListener('change', snapNow);
$('#p-shadow').onclick = () => { const o = canvas.getActiveObject(); if (!o) return; o.set('shadow', o.shadow ? null : new fabric.Shadow({ color: 'rgba(0,0,0,.6)', blur: 28, offsetX: 0, offsetY: 10 })); canvas.requestRenderAll(); snapNow(); refreshProps(); };
$('#t-txt').addEventListener('input', e => { const o = canvas.getActiveObject(); if (!isTxt(o)) return; o.set('text', e.target.value); o.initDimensions(); o.setCoords(); canvas.requestRenderAll(); }); $('#t-txt').addEventListener('change', snapNow);
$('#t-font').onchange = async e => { const o = canvas.getActiveObject(); if (!isTxt(o)) return; try { await document.fonts.load(`40px "${e.target.value}"`); } catch (er) {} o.set('fontFamily', e.target.value); o.initDimensions(); o.setCoords(); canvas.requestRenderAll(); snapNow(); };
$('#t-b').onclick = () => { const o = canvas.getActiveObject(); if (!isTxt(o)) return; o.set('fontWeight', o.fontWeight === 'bold' ? 'normal' : 'bold'); o.initDimensions(); canvas.requestRenderAll(); snapNow(); refreshProps(); };
$('#t-i').onclick = () => { const o = canvas.getActiveObject(); if (!isTxt(o)) return; o.set('fontStyle', o.fontStyle === 'italic' ? 'normal' : 'italic'); o.initDimensions(); canvas.requestRenderAll(); snapNow(); refreshProps(); };
$$('[data-al]').forEach(b => b.onclick = () => { const o = canvas.getActiveObject(); if (!isTxt(o)) return; o.set('textAlign', b.dataset.al); canvas.requestRenderAll(); snapNow(); refreshProps(); });

/* acciones */
const act = fn => () => { const o = canvas.getActiveObject(); if (!o) return; fn(o); o.setCoords(); canvas.requestRenderAll(); snapNow(); refreshProps(); };
$('#a-fx').onclick = act(o => o.set('flipX', !o.flipX)); $('#a-fy').onclick = act(o => o.set('flipY', !o.flipY));
$('#r-m90').onclick = act(o => o.rotate((o.angle || 0) - 90)); $('#r-p90').onclick = act(o => o.rotate((o.angle || 0) + 90)); $('#r-0').onclick = act(o => o.rotate(0));
$('#ctr').onclick = act(o => { o.setPositionByOrigin(new fabric.Point(W / 2, H / 2), 'center', 'center'); });
$('#a-lock').onclick = act(o => { const l = !o._locked; o._locked = l; o.set({ lockMovementX: l, lockMovementY: l, lockRotation: l, lockScalingX: l, lockScalingY: l, lockSkewingX: l, lockSkewingY: l, hasControls: !l }); });
$('#l-front').onclick = act(o => canvas.bringToFront(o)); $('#l-up').onclick = act(o => canvas.bringForward(o)); $('#l-down').onclick = act(o => canvas.sendBackwards(o)); $('#l-back').onclick = act(o => canvas.sendToBack(o));
function delSel() { const os = canvas.getActiveObjects(); if (!os.length) return; canvas.discardActiveObject(); os.forEach(o => canvas.remove(o)); canvas.requestRenderAll(); snapNow(); }
function dupSel() { canvas.getActiveObjects().forEach(o => o.clone(c => { c.set({ left: o.left + 36, top: o.top + 36 }); canvas.add(c); canvas.setActiveObject(c); canvas.requestRenderAll(); }, EXTRA)); }
$('#a-del').onclick = delSel; $('#a-dup').onclick = dupSel;
$('#clear').onclick = () => { if (!canvas.getObjects().length || confirm('¿Vaciar todo el collage?')) { canvas.discardActiveObject(); canvas.clear(); setBg({ t: 'solid', c: '#04060F' }, true); try { localStorage.removeItem('post18_draft'); } catch (e) {} hist = []; redoS = []; curS = null; snapNow(); } };
$('#gotoprops').onclick = () => $('#props').scrollIntoView({ behavior: 'smooth', block: 'start' });

/* teclado */
addEventListener('keydown', e => {
  const tag = (e.target.tagName || '').toLowerCase(); if (['input', 'textarea', 'select'].includes(tag) || (canvas.getActiveObject() && canvas.getActiveObject().isEditing)) return;
  const mod = e.ctrlKey || e.metaKey, o = canvas.getActiveObject();
  if (mod && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); }
  else if (mod && e.key.toLowerCase() === 'y') { e.preventDefault(); redo(); }
  else if (mod && e.key.toLowerCase() === 'd') { e.preventDefault(); dupSel(); }
  else if ((e.key === 'Delete' || e.key === 'Backspace') && o) { e.preventDefault(); delSel(); }
  else if (o && e.key.startsWith('Arrow')) { e.preventDefault(); const d = e.shiftKey ? 10 : 1; o.set({ left: o.left + (e.key === 'ArrowRight' ? d : e.key === 'ArrowLeft' ? -d : 0), top: o.top + (e.key === 'ArrowDown' ? d : e.key === 'ArrowUp' ? -d : 0) }); o.setCoords(); canvas.requestRenderAll(); snapSoon(); }
});

/* guías de centro al mover */
const gv = document.createElement('div'), gh = document.createElement('div'); gv.className = 'guide v'; gh.className = 'guide h';
canvas.wrapperEl.appendChild(gv); canvas.wrapperEl.appendChild(gh);
canvas.on('object:moving', e => {
  const o = e.target, c = o.getCenterPoint(), t = 8 / zoom; let nx = c.x, ny = c.y;
  const sx = Math.abs(c.x - W / 2) < t, sy = Math.abs(c.y - H / 2) < t; if (sx) nx = W / 2; if (sy) ny = H / 2;
  if (sx || sy) o.setPositionByOrigin(new fabric.Point(nx, ny), 'center', 'center');
  gv.style.display = sx ? 'block' : 'none'; gh.style.display = sy ? 'block' : 'none';
});
canvas.on('mouse:up', () => { gv.style.display = gh.style.display = 'none'; });

/* pellizcar con dos dedos: tamaño y giro */
(function () {
  const up = canvas.upperCanvasEl; let pin = null; const dist = (a, b) => Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), ang = (a, b) => Math.atan2(b.clientY - a.clientY, b.clientX - a.clientX) * 180 / Math.PI;
  up.addEventListener('touchstart', e => { if (e.touches.length !== 2) return; const o = canvas.getActiveObject(); if (!o || o._locked) return; const [a, b] = e.touches; pin = { d: dist(a, b), a: ang(a, b), sx: o.scaleX, sy: o.scaleY, r: o.angle }; canvas._currentTransform = null; e.stopImmediatePropagation(); e.preventDefault(); }, { capture: true, passive: false });
  up.addEventListener('touchmove', e => { if (!pin || e.touches.length !== 2) return; const o = canvas.getActiveObject(); if (!o) return; const [a, b] = e.touches, k = dist(a, b) / pin.d; o.set({ scaleX: pin.sx * k, scaleY: pin.sy * k, angle: pin.r + (ang(a, b) - pin.a) }); o.setCoords(); canvas.requestRenderAll(); e.stopImmediatePropagation(); e.preventDefault(); }, { capture: true, passive: false });
  const end = e => { if (!pin) return; if (e.touches.length < 2) { pin = null; canvas._currentTransform = null; snapNow(); refreshProps(); } e.stopImmediatePropagation(); };
  up.addEventListener('touchend', end, { capture: true }); up.addEventListener('touchcancel', end, { capture: true });
})();

/* ---------- Exportar ---------- */
async function render(fmt, q) {
  canvas.discardActiveObject(); gv.style.display = gh.style.display = 'none';
  const vt = canvas.viewportTransform.slice(), cw = canvas.getWidth(), ch = canvas.getHeight();
  canvas.setViewportTransform([1, 0, 0, 1, 0, 0]); canvas.setDimensions({ width: W, height: H }); canvas.renderAll();
  try { return await new Promise((res, rej) => { try { const u = canvas.toDataURL({ format: fmt, quality: q, multiplier: 1, enableRetinaScaling: false }); fetch(u).then(r => r.blob()).then(res, rej); } catch (e) { rej(e); } }); }
  finally { canvas.setViewportTransform(vt); canvas.setDimensions({ width: cw, height: ch }); canvas.renderAll(); }
}
function noEmpty() { if (!canvas.getObjects().length) { toast('Todavía no agregaste nada al collage'); return true; } return false; }
async function saveAs(fmt) {
  if (noEmpty()) return;
  try { const b = await render(fmt === 'jpg' ? 'jpeg' : 'png', .9), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'collage-18-tomas.' + fmt; document.body.appendChild(a); a.click(); a.remove(); toast('Descargado ✓ (' + mb(b.size) + ')'); }
  catch (e) { console.error(e); toast('No se pudo exportar. Alguna foto no permite copiarse; probá desde la página publicada.'); }
}
$('#dl').onclick = () => saveAs('png'); $('#dljpg').onclick = () => saveAs('jpg');
$('#share').onclick = async () => {
  if (noEmpty()) return;
  try { const b = await render('jpeg', .9), f = new File([b], 'collage-18-tomas.jpg', { type: 'image/jpeg' });
    if (navigator.canShare && navigator.canShare({ files: [f] })) await navigator.share({ files: [f], title: 'Collage de la fiesta de ' + CFG.evento.nombre }); else { await saveAs('jpg'); toast('Este navegador no comparte archivos: lo descargué'); } }
  catch (e) { if (e.name !== 'AbortError') toast('No se pudo compartir'); }
};
$('#pub').onclick = async () => {
  if (noEmpty()) return;
  const name = (prompt('Tu nombre para firmar el collage:', myName()) || '').trim(); if (!name) return; saveName(name);
  $('#pub').disabled = true; toast('Publicando…');
  try { const b = await render('jpeg', .9), f = new File([b], 'collage.jpg', { type: 'image/jpeg' }); const r = await uploadFile(f, 'collages'); await Store.push('collages', { url: r.url, thumb: r.thumb, author: name, uid: Store.uid, type: 'image' }); toast('¡Publicado en la galería! 🎉'); }
  catch (e) { console.error(e); toast('No se pudo publicar: ' + (e.message || e)); }
  $('#pub').disabled = false;
};

/* ---------- Pestañas ---------- */
$('#tabs').addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (!b) return; $$('#tabs .chip').forEach(c => c.classList.toggle('on', c === b)); ['fotos', 'plant', 'fondo', 'texto', 'stick'].forEach(k => $('#p-' + k).hidden = k !== b.dataset.p); });

/* ---------- Arranque ---------- */
(function init() {
  fit(); let restored = false;
  try { const d = JSON.parse(localStorage.getItem('post18_draft') || 'null'); if (d && d.j && !/[?&]add=/.test(location.search)) { W = d.W; H = d.H; const k = Object.keys(FORMATS).find(k => FORMATS[k][0] === W && FORMATS[k][1] === H); if (k) $('#fmt').value = k; fit(); lock = true; canvas.loadFromJSON(d.j, () => { lock = false; canvas.renderAll(); curS = JSON.stringify(canvas.toJSON(EXTRA)); updUndo(); toast('Recuperé tu collage anterior (botón Vaciar para empezar de cero)'); }); restored = true; } } catch (e) {}
  if (!restored) { setBg({ t: 'stars' }, true); setTimeout(snapNow, 600); }
  updUndo(); refreshProps();
})();
