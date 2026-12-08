/* Utilidades compartidas: menú, estrellas, avisos, subida de fotos/videos */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const lsGet = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
const tsOf = p => (p && (p.uploadedAt || p.createdAt)) || 0;   // las fotos viejas usan uploadedAt
const fmtTime = ts => ts ? new Date(ts).toLocaleString('es-AR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const mb = n => (n / 1048576).toFixed(n > 10485760 ? 0 : 1) + ' MB';

let toastTimer;
function toast(msg) {
  let t = $('#toast'); if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; document.body.appendChild(t); }
  t.textContent = msg; t.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 3400);
}

/* Menú superior (en el celu se abre con ☰) */
function buildNav(active) {
  const links = [['index.html', 'Inicio'], ['fotos.html', 'Fotos'], ['collage.html', 'Collage'], ['libro.html', 'Mensajes'], ['tarot.html', 'Tarot']];
  const nav = document.createElement('nav');
  nav.innerHTML = `<a class="nav-logo" href="index.html">🌕 18 · ${esc(CFG.evento.nombre).toUpperCase()}</a>
    <button class="nav-burger" aria-label="Menú" aria-expanded="false">☰</button>
    <div class="nav-links">` + links.map(([h, t]) => `<a href="${h}" ${h === active ? 'class="on"' : ''}>${t}</a>`).join('') + '</div>';
  document.body.prepend(nav);
  const bg = $('.nav-burger', nav), ls = $('.nav-links', nav);
  bg.onclick = () => { const o = ls.classList.toggle('open'); bg.setAttribute('aria-expanded', o); bg.textContent = o ? '✕' : '☰'; };
}

/* Cartel de modo demostración */
function demoBanner() {
  Store.ready.then(() => {
    if (!Store.demo) return;
    const b = document.createElement('div'); b.className = 'demo-banner noprint';
    b.textContent = Store.error ? 'Sin conexión con Firebase: modo demostración (los datos quedan solo en este navegador).' : 'Modo demostración: los datos quedan solo en este navegador.';
    document.body.appendChild(b);
  });
}

/* Fondo de estrellas (el mismo que usás en tu página) */
function stars() {
  const cv = document.createElement('canvas'); cv.id = 'bg-canvas'; cv.setAttribute('aria-hidden', 'true'); document.body.prepend(cv);
  const c = cv.getContext('2d'); let W, H, fr = 0;
  const rs = () => { W = cv.width = innerWidth; H = cv.height = innerHeight; }; rs(); addEventListener('resize', rs);
  const COL = ['#FFFFFF', '#1713cf', '#FFFFFF', '#C8D8FF', '#A8C4FF', '#E8EEFF', '#B44FE8'];
  const pts = Array.from({ length: 120 }, () => { const b = Math.random() < .08; return { x: Math.random(), y: Math.random(), vx: (Math.random() - .5) * .00003, vy: (Math.random() - .5) * .00003, s: b ? Math.random() * 2 + 1.5 : Math.random() + .3, a: b ? Math.random() * .4 + .5 : Math.random() * .5 + .1, sp: Math.random() * .02 + .005, o: Math.random() * 6.28, h: COL[Math.floor(Math.random() * COL.length)], b }; });
  const draw = still => {
    c.clearRect(0, 0, W, H); fr++;
    pts.forEach(p => {
      if (!still) { p.x = (p.x + p.vx + 1) % 1; p.y = (p.y + p.vy + 1) % 1; }
      const x = p.x * W, y = p.y * H, a = p.a + Math.sin(fr * p.sp + p.o) * (p.b ? .38 : .12);
      c.save(); c.globalAlpha = Math.max(0, a);
      if (p.b) { const g = c.createRadialGradient(x, y, 0, x, y, p.s * 4); g.addColorStop(0, p.h); g.addColorStop(1, 'transparent'); c.fillStyle = g; c.beginPath(); c.arc(x, y, p.s * 4, 0, 6.28); c.fill(); }
      c.fillStyle = p.h; c.beginPath(); c.arc(x, y, p.s, 0, 6.28); c.fill(); c.restore();
    });
  };
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { draw(true); return; }
  (function loop() { draw(false); requestAnimationFrame(loop); })();
}

/* Aparecer al hacer scroll */
function fadeIns() {
  const els = $$('.fade-in'); if (!('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('visible')); return; }
  const o = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); o.unobserve(e.target); } }), { threshold: .08 });
  els.forEach(e => o.observe(e));
}

/* Nombre recordado */
const myName = () => lsGet('post18_name') || '';
const saveName = n => lsSet('post18_name', n);

/* Achicar la foto antes de subirla (menos datos, sube más rápido, no se cuelga el celu) */
async function shrink(file, max = 1600, q = .82) {
  if (!file.type.startsWith('image/')) throw new Error(file.name + ' no es una imagen');
  let bmp;
  try { bmp = await createImageBitmap(file, { imageOrientation: 'from-image' }); }
  catch (e) { bmp = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('no se pudo leer la imagen')); i.src = URL.createObjectURL(file); }); }
  const w0 = bmp.width || bmp.naturalWidth, h0 = bmp.height || bmp.naturalHeight, k = Math.min(1, max / Math.max(w0, h0));
  const cv = document.createElement('canvas'); cv.width = Math.max(1, Math.round(w0 * k)); cv.height = Math.max(1, Math.round(h0 * k));
  const x = cv.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, cv.width, cv.height); x.drawImage(bmp, 0, 0, cv.width, cv.height);
  if (bmp.close) bmp.close();
  await sleep(60);
  const blob = await new Promise(r => cv.toBlob(r, 'image/jpeg', q));
  cv.width = cv.height = 0;
  if (!blob) throw new Error('no se pudo preparar la imagen');
  return new File([blob], (file.name.replace(/\.[^.]+$/, '') || 'foto') + '.jpg', { type: 'image/jpeg' });
}
const readDataUrl = f => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(f); });

/* Transformaciones de Cloudinary (si la URL no es de Cloudinary, se deja igual) */
const cl = (url, t) => /\/upload\//.test(url || '') ? url.replace('/upload/', '/upload/' + t + '/') : url;
const isVideo = p => p && (p.type === 'video' || p.type === 'link');
const ytId = u => { const m = String(u || '').match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/); return m ? m[1] : ''; };
const thumbOf = p => {
  if (p.thumb) return p.thumb;
  if (p.type === 'video') return cl(p.url, 'so_0,w_500,q_auto').replace(/\.[a-z0-9]+(\?.*)?$/i, '.jpg');
  if (p.type === 'link' && ytId(p.url)) return 'https://i.ytimg.com/vi/' + ytId(p.url) + '/hqdefault.jpg';
  return p.url;
};
const bigOf = p => cl(p.url, 'w_1800,q_auto,f_auto');
const videoSrc = p => /\/video\/upload\//.test(p.url) ? cl(p.url, 'vc_h264,f_mp4,w_1280,q_auto').replace(/\.[a-z0-9]+(\?.*)?$/i, '.mp4') : p.url;
function downloadFile(p, name) {
  const a = document.createElement('a');
  a.href = /\/upload\//.test(p.url) ? cl(p.url, 'fl_attachment') : p.url;
  a.download = name || 'archivo'; a.target = '_blank'; a.rel = 'noopener';
  document.body.appendChild(a); a.click(); a.remove();
}

/* Sube a Cloudinary con progreso real. En modo demostración guarda la imagen dentro del navegador. */
async function uploadFile(file, folder, onProgress) {
  await Store.ready;
  const vid = file.type.startsWith('video/');
  if (Store.demo) {
    onProgress && onProgress(1);
    const u = vid ? URL.createObjectURL(file) : await readDataUrl(file);
    return { url: u, thumb: vid ? '' : u, type: vid ? 'video' : 'image' };
  }
  const fd = new FormData(); fd.append('file', file); fd.append('upload_preset', CFG.cloudinary.preset); fd.append('folder', folder);
  const data = await new Promise((res, rej) => {
    const x = new XMLHttpRequest();
    x.open('POST', `https://api.cloudinary.com/v1_1/${CFG.cloudinary.cloud}/${vid ? 'video' : 'image'}/upload`);
    x.upload.onprogress = e => { if (e.lengthComputable && onProgress) onProgress(e.loaded / e.total); };
    x.onload = () => { let j = {}; try { j = JSON.parse(x.responseText); } catch (e) {} if (x.status >= 200 && x.status < 300 && j.secure_url) res(j); else rej(new Error((j.error && j.error.message) || 'error de Cloudinary (' + x.status + ')')); };
    x.onerror = () => rej(new Error('sin conexión')); x.ontimeout = () => rej(new Error('tardó demasiado'));
    x.timeout = 20 * 60 * 1000; x.send(fd);
  });
  if (vid) return { url: data.secure_url, thumb: '', type: 'video', dur: Math.round(data.duration || 0) };
  return { url: data.secure_url, thumb: cl(data.secure_url, 'w_500,q_auto,f_auto'), type: 'image' };
}

/* Mantener la pantalla prendida mientras se sube (si el navegador lo permite) */
let wl = null;
const keepAwake = async on => { try { if (on) wl = await navigator.wakeLock.request('screen'); else if (wl) { await wl.release(); wl = null; } } catch (e) {} };

/* Mis mensajes enviados (se guardan en este celu; los privados no se pueden volver a leer desde el servidor) */
const mineLoad = () => { try { return JSON.parse(lsGet('post18_mine') || '[]'); } catch (e) { return []; } };
const mineAdd = m => { const a = mineLoad(); a.unshift(m); lsSet('post18_mine', JSON.stringify(a.slice(0, 50))); };

function initPage(active, opts = {}) {
  stars(); buildNav(active); demoBanner(); fadeIns();
}
