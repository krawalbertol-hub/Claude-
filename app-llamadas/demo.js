// Modo demo de Orbixel Llamadas: imita Supabase en memoria con datos de ejemplo.
// Solo se usa cuando config.js no tiene Supabase configurado. Nada se guarda: al recargar vuelve a empezar.
window.makeOrbixelDemo = async function () {
  const pad = n => String(n).padStart(2, '0');
  const ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const ME = 'demo-yo', PARTNER = 'demo-socio';
  const db = {
    socios: [
      { id: ME, nombre: 'Tú', color: '#2F5BF7', alta: new Date(Date.now() - 22 * 864e5).toISOString() },
      { id: PARTNER, nombre: 'Tu socio', color: '#15161A', alta: new Date(Date.now() - 22 * 864e5).toISOString() }
    ],
    clientes: [], llamadas: [], tareas: []
  };
  let list = [];
  try { list = await (await fetch('clientes-girona.json')).json(); } catch (e) { list = []; }
  db.clientes = list.map(o => ({ empresa: '', email: '', notas: '', socio: '', ultima: '', ultima_nota: '', proxima: '', ...o, nota_google: o.notaGoogle || 0 }));
  db.clientes.forEach(c => delete c.notaGoogle);

  // Historial inventado de las últimas 3 semanas para ver el progreso.
  const RES = ['no_contesta', 'no_contesta', 'volver', 'interesado', 'reunion', 'no_interesa'];
  let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  // Reparto como en la app real: los del grupo K para ti, los del P para tu socio, en orden de lista.
  db.clientes.sort((a, b) => (a.orden || 0) - (b.orden || 0));
  db.clientes.forEach((c, i) => { c.socio = (c.para || (i % 2 ? 'P' : 'K')) === 'K' ? ME : PARTNER; });
  const next = { [ME]: 0, [PARTNER]: 0 };
  const own = u => db.clientes.filter(c => c.socio === u);
  let id = 1;
  const today = new Date();
  for (let d = 20; d >= 1; d--) {
    const dt = new Date(today); dt.setDate(dt.getDate() - d);
    if (dt.getDay() === 0 || dt.getDay() === 6) continue;
    for (const u of [ME, PARTNER]) {
      const list = own(u), n = 3 + Math.floor(rnd() * 3); // algunos días no llegan a 5: esos clientes se repiten al día siguiente
      for (let j = 0; j < n && next[u] < list.length; j++) {
        const c = list[next[u]++], r = RES[Math.floor(rnd() * RES.length)];
        db.llamadas.push({ id: 'l' + id++, cliente: c.id, cliente_nombre: c.nombre, socio: u, fecha: ymd(dt), hora: pad(9 + j) + ':' + pad(Math.floor(rnd() * 60)), ts: dt.getTime() + j * 3600e3, resultado: r, nota: r === 'reunion' ? 'Demo agendada' : r === 'interesado' ? 'Pide precios por email' : '' });
        Object.assign(c, { estado: r, ultima: ymd(dt), ultima_nota: '', proxima: r === 'volver' && rnd() < 0.3 ? ymd(today) : '' });
      }
    }
  }
  const t0 = ymd(today);
  db.tareas.push(
    { id: 't1', titulo: 'Revisar las llamadas de ayer', socio: ME, fecha: '', diaria: true, hecha: false, hecha_fecha: '', hechos: {}, creado_por: ME, ts: 1 },
    { id: 't2', titulo: 'Enviar propuesta a MIMA CLINIC', socio: ME, fecha: t0, diaria: false, hecha: false, hecha_fecha: '', hechos: {}, creado_por: ME, ts: 2 },
    { id: 't3', titulo: 'Preparar la demo del asistente 24/7', socio: PARTNER, fecha: t0, diaria: false, hecha: false, hecha_fecha: '', hechos: {}, creado_por: ME, ts: 3 }
  );

  let session = null; const subs = [];
  const uid = () => Math.random().toString(36).slice(2);
  const clone = v => JSON.parse(JSON.stringify(v ?? null));
  function q(t) {
    let op = 'select', payload = null, filt = [], single = false, sortKey = null, desc = false;
    const api = {
      select() { return api; }, range() { return api },
      order(k, o) { sortKey = k; desc = !(o && o.ascending); return api },
      insert(r) { op = 'insert'; payload = Array.isArray(r) ? r : [r]; return api },
      upsert(r) { op = 'upsert'; payload = r; return api },
      update(r) { op = 'update'; payload = r; return api },
      delete() { op = 'delete'; return api },
      eq(k, v) { filt.push(x => x[k] === v); return api },
      in(k, v) { filt.push(x => v.includes(x[k])); return api },
      single() { single = true; return api },
      then(res) {
        let data; const T = db[t];
        if (op === 'select') { data = T.slice(); if (sortKey) data.sort((a, b) => (desc ? -1 : 1) * ((a[sortKey] || 0) - (b[sortKey] || 0))); }
        if (op === 'insert') { data = payload.map(r => ({ id: r.id || uid(), ...r })); T.push(...data); }
        if (op === 'upsert') { data = []; for (const r of payload) if (!T.find(x => x.id === r.id)) { T.push(r); data.push(r); } }
        if (op === 'update') { data = T.filter(x => filt.every(f => f(x))); data.forEach(x => Object.assign(x, clone(payload))); }
        if (op === 'delete') { db[t] = T.filter(x => !filt.every(f => f(x))); data = null; }
        if (single) data = data && data[0];
        return Promise.resolve(res({ data: clone(data), error: null }));
      }
    };
    return api;
  }
  const emit = ev => subs.forEach(f => setTimeout(() => f(ev, session), 0));
  return {
    demo: true,
    from: q,
    channel: () => { const c = { on: () => c, subscribe: () => c }; return c },
    removeChannel() {},
    auth: {
      onAuthStateChange(f) { subs.push(f); setTimeout(() => f('INITIAL_SESSION', session), 0); return { data: { subscription: { unsubscribe() {} } } } },
      async signInDemo() { session = { user: { id: ME, email: 'demo@orbixel' } }; emit('SIGNED_IN'); },
      async signUp() { return { data: {}, error: { message: 'En la demo no se crean cuentas.' } } },
      async signInWithPassword() { return { data: {}, error: { message: 'En la demo no hace falta contraseña.' } } },
      async signOut() { session = null; emit('SIGNED_OUT'); return { error: null } },
      async resetPasswordForEmail() { return { error: null } },
      async updateUser() { return { error: null } }
    }
  };
};
