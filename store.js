/* Capa de datos. Usa Firebase; si no se puede conectar, cae a un modo demostración
   (datos solo en este navegador) y la página avisa con un cartel.
   Es un script común (no módulo), así funciona también abriendo el archivo con doble clic.

   Anfitrión: se entra con Google (anfitrion.html). Solo el mail de CFG.hostEmail cuenta como anfitrión
   y las reglas de Firebase lo verifican del lado del servidor. */
(function () {
  const CFG = window.CFG;
  const S = (window.Store = { demo: false, uid: null, error: '', isHost: false, email: '' });
  const forceDemo = /[?&]demo=1/.test(location.search);
  const hostSubs = [];
  const fireHost = () => hostSubs.forEach(f => { try { f(S.isHost); } catch (e) {} });
  S.onHost = f => { hostSubs.push(f); f(S.isHost); };

  /* ---------- Modo demostración (todo en localStorage) ---------- */
  function memImpl() {
    const KEY = 'post18_demo_db';
    let data = {};
    try { data = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) {}
    const subs = [];
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {} };
    const walk = (p, create) => {
      const ks = p.split('/'); let o = data;
      for (let i = 0; i < ks.length - 1; i++) { if (!o[ks[i]]) { if (!create) return [null, null]; o[ks[i]] = {}; } o = o[ks[i]]; }
      return [o, ks[ks.length - 1]];
    };
    const get = p => { const [o, k] = walk(p, false); return o ? o[k] : undefined; };
    const clone = v => v === undefined ? null : JSON.parse(JSON.stringify(v));
    const emit = () => subs.forEach(s => s.cb(clone(get(s.p))));
    S.uid = localStorage.getItem('post18_demo_uid') || ('demo' + Math.random().toString(36).slice(2, 10));
    try { localStorage.setItem('post18_demo_uid', S.uid); } catch (e) {}
    if (/[?&]host=1/.test(location.search)) { try { localStorage.setItem('post18_demo_host', '1'); } catch (e) {} }
    if (/[?&]host=0/.test(location.search)) { try { localStorage.removeItem('post18_demo_host'); } catch (e) {} }
    S.isHost = localStorage.getItem('post18_demo_host') === '1'; S.email = S.isHost ? CFG.hostEmail : '';
    return {
      onValue(p, cb) {
        const s = { p, cb }; subs.push(s);
        // los privados solo los ve el anfitrión (igual que en las reglas)
        setTimeout(() => cb(/^msgs_priv/.test(p) && !S.isHost ? null : clone(get(p))), 0);
        return () => subs.splice(subs.indexOf(s), 1);
      },
      async push(p, o) { const id = 'k' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); const [c, k] = walk(p, true); if (!c[k]) c[k] = {}; c[k][id] = { ...o, createdAt: Date.now() }; save(); emit(); return id; },
      async remove(p) { const [o, k] = walk(p, false); if (o) delete o[k]; save(); emit(); },
      async vote(id, d) { const f = get('fotos/' + id); if (f) { f.votes = Math.max(0, (f.votes || 0) + d); save(); emit(); } },
      async login() { try { localStorage.setItem('post18_demo_host', '1'); } catch (e) {} S.isHost = true; S.email = CFG.hostEmail; fireHost(); subs.forEach(s => s.cb(clone(get(s.p)))); return S.email; },
      async logout() { try { localStorage.removeItem('post18_demo_host'); } catch (e) {} S.isHost = false; S.email = ''; fireHost(); }
    };
  }

  /* ---------- Firebase real ---------- */
  async function realImpl() {
    const base = 'https://www.gstatic.com/firebasejs/12.0.0/';
    const [app, db, auth] = await Promise.all([
      import(base + 'firebase-app.js'), import(base + 'firebase-database.js'), import(base + 'firebase-auth.js')]);
    const a = app.initializeApp(CFG.firebase), d = db.getDatabase(a), au = auth.getAuth(a);
    const apply = u => {
      S.uid = u ? u.uid : null;
      S.email = u && !u.isAnonymous ? (u.email || '') : '';
      S.isHost = !!(u && !u.isAnonymous && u.emailVerified && S.email.toLowerCase() === CFG.hostEmail.toLowerCase());
    };
    // Si ya hay una sesión (por ejemplo la tuya de Google) se respeta; si no, entra como anónimo
    if (au.authStateReady) await au.authStateReady();
    if (!au.currentUser) await auth.signInAnonymously(au);
    apply(au.currentUser);
    auth.onAuthStateChanged(au, u => { const was = S.isHost; apply(u); if (was !== S.isHost) fireHost(); });
    return {
      onValue: (p, cb, err) => db.onValue(db.ref(d, p), s => cb(s.val()), err),
      push: (p, o) => db.push(db.ref(d, p), { ...o, createdAt: db.serverTimestamp() }).then(r => r.key),
      remove: p => db.remove(db.ref(d, p)),
      vote: (id, delta) => db.runTransaction(db.ref(d, 'fotos/' + id + '/votes'), v => Math.max(0, (v || 0) + delta)),
      async login() {
        const prov = new auth.GoogleAuthProvider();
        try { await auth.signInWithPopup(au, prov); }
        catch (e) {
          if (e && (e.code === 'auth/popup-blocked' || e.code === 'auth/operation-not-supported-in-this-environment')) { await auth.signInWithRedirect(au, prov); return ''; }
          throw e;
        }
        apply(au.currentUser); fireHost(); return S.email;
      },
      async logout() { await auth.signOut(au); await auth.signInAnonymously(au); apply(au.currentUser); fireHost(); }
    };
  }

  const timeout = ms => new Promise((_, rej) => setTimeout(() => rej(new Error('tiempo agotado')), ms));
  S.ready = (async () => {
    if (forceDemo) { S.demo = true; return memImpl(); }
    try { return await Promise.race([realImpl(), timeout(9000)]); }
    catch (e) { console.error(e); S.demo = true; S.error = String(e && e.message || e); return memImpl(); }
  })();

  S.onValue = (p, cb, err) => { let off = () => {}, dead = false; S.ready.then(i => { if (!dead) off = i.onValue(p, cb, err) || off; }); return () => { dead = true; off(); }; };
  S.push = (p, o) => S.ready.then(i => i.push(p, o));
  S.remove = p => S.ready.then(i => i.remove(p));
  S.vote = (id, d) => S.ready.then(i => i.vote(id, d));
  S.login = () => S.ready.then(i => i.login());
  S.logout = () => S.ready.then(i => i.logout());
})();
