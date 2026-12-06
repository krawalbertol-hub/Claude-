// El pote de Orbixel: un bote de cristal en 3D que se llena con una moneda de 2 € por cada llamada que falta.
// Uso: const pot = await (await import('./pote.js')).mountPot(elemento); pot.set(monedas, euros); pot.stop();
const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';

export async function mountPot(host) {
  const THREE = await import(THREE_URL);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MAX = 260; // monedas dibujadas como máximo (el total en euros sigue contando)

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  host.appendChild(renderer.domElement);
  renderer.domElement.style.cssText = 'width:100%;height:100%;display:block;touch-action:pan-y;cursor:grab';

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  camera.position.set(0, 2.6, 7.4);
  camera.lookAt(0, 1.05, 0);

  // Reflejos: un estudio fotográfico sencillo convertido en mapa de entorno.
  const pmrem = new THREE.PMREMGenerator(renderer);
  const studio = new THREE.Scene();
  studio.background = new THREE.Color('#d9dce3');
  const panel = (w, h, x, y, z, c) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); studio.add(m); };
  panel(6, 3, 0, 6, 3, '#ffffff'); panel(3, 6, -6, 1, 0, '#ffffff'); panel(3, 6, 6, 2, -2, '#f4f6ff');
  panel(3, 0.5, 0, -1, -6, '#2F5BF7'); panel(10, 10, 0, -6, 0, '#50535a');
  scene.environment = pmrem.fromScene(studio, 0.03).texture;

  scene.add(new THREE.HemisphereLight('#ffffff', '#8a8d96', 0.6));
  const key = new THREE.DirectionalLight('#ffffff', 2.2); key.position.set(3, 6, 4); scene.add(key);
  const rim = new THREE.DirectionalLight('#9db3ff', 1.2); rim.position.set(-4, 3, -4); scene.add(rim);

  const jar = new THREE.Group(); scene.add(jar);

  // Bote de cristal (perfil girado).
  const R = 1.05, H = 2.2;
  const prof = [[0, 0], [R - 0.18, 0], [R - 0.04, 0.06], [R, 0.22], [R, H - 0.35], [R - 0.12, H - 0.12], [0.78, H - 0.04], [0.78, H + 0.12]].map(([x, y]) => new THREE.Vector2(x, y));
  const glass = new THREE.Mesh(new THREE.LatheGeometry(prof, 96), new THREE.MeshPhysicalMaterial({
    color: '#eef2ff', metalness: 0, roughness: 0.05, opacity: 0.2, transparent: true, depthWrite: false,
    clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.6, side: THREE.DoubleSide
  }));
  glass.renderOrder = 2;
  jar.add(glass);

  // Tapa de grafito metalizado con ranura y el píxel azul de Orbixel.
  const metal = new THREE.MeshPhysicalMaterial({ color: '#2a2b30', metalness: 1, roughness: 0.28, clearcoat: 0.6, envMapIntensity: 1.4 });
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.86, 0.26, 96), metal);
  lid.position.y = H + 0.22; jar.add(lid);
  const lip = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.035, 12, 96), metal);
  lip.rotation.x = Math.PI / 2; lip.position.y = H + 0.35; jar.add(lip);
  const slot = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.02, 0.1), new THREE.MeshBasicMaterial({ color: '#050506' }));
  slot.position.set(-0.12, H + 0.355, 0); jar.add(slot);
  const pixel = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.2), new THREE.MeshPhysicalMaterial({ color: '#2F5BF7', emissive: '#1d3fd0', emissiveIntensity: 0.25, roughness: 0.3, clearcoat: 1, envMapIntensity: 0.6 }));
  pixel.position.set(0.48, H + 0.46, 0.18); jar.add(pixel);

  // Etiqueta con la marca y el total.
  const lc = document.createElement('canvas'); lc.width = 1024; lc.height = 256;
  const ltex = new THREE.CanvasTexture(lc); ltex.colorSpace = THREE.SRGBColorSpace; ltex.anisotropy = 4;
  const label = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.012, R + 0.012, 0.62, 96, 1, true, -0.95, 1.9),
    new THREE.MeshPhysicalMaterial({ map: ltex, roughness: 0.55, clearcoat: 0.3, side: THREE.FrontSide }));
  label.position.y = 1.18; jar.add(label);
  function drawLabel(euros) {
    const g = lc.getContext('2d');
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, 1024, 256);
    g.fillStyle = '#E3E5EA'; g.fillRect(0, 0, 1024, 6); g.fillRect(0, 250, 1024, 6);
    const grad = g.createLinearGradient(220, 0, 560, 0);
    grad.addColorStop(0, '#0E0F11'); grad.addColorStop(0.3, '#33343A'); grad.addColorStop(0.52, '#111214'); grad.addColorStop(0.78, '#55565C'); grad.addColorStop(1, '#18191C');
    g.fillStyle = grad; g.font = '700 92px Outfit, Inter, sans-serif'; g.textBaseline = 'alphabetic';
    g.fillText('pote', 260, 120);
    const w = g.measureText('pote').width;
    g.fillStyle = '#2F5BF7'; g.fillRect(260 + w + 10, 52, 22, 22);
    g.fillStyle = '#6B6E76'; g.font = '500 30px Inter, sans-serif'; g.fillText('orbixel · 2 € por llamada', 262, 172);
    g.fillStyle = '#15161A'; g.font = '700 64px Outfit, Inter, sans-serif'; g.textAlign = 'right';
    g.fillText(euros + ' €', 780, 228); g.textAlign = 'left';
    ltex.needsUpdate = true;
  }

  // Monedas de 2 €: canto dorado y cara bimetálica.
  const fc = document.createElement('canvas'); fc.width = fc.height = 256;
  (g => {
    const rad = (r, c0, c1) => { const gr = g.createRadialGradient(100, 90, 10, 128, 128, r); gr.addColorStop(0, c0); gr.addColorStop(1, c1); g.fillStyle = gr; g.beginPath(); g.arc(128, 128, r, 0, 7); g.fill(); };
    rad(128, '#f3d27a', '#b8892c');
    rad(84, '#f2f3f5', '#9a9ea8');
    g.strokeStyle = 'rgba(80,60,20,.35)'; g.lineWidth = 4; g.beginPath(); g.arc(128, 128, 84, 0, 7); g.stroke();
    g.fillStyle = 'rgba(70,72,80,.75)'; g.font = '800 96px Outfit, Inter, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('2', 128, 134);
    g.fillStyle = 'rgba(120,90,30,.45)'; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.beginPath(); g.arc(128 + Math.cos(a) * 106, 128 + Math.sin(a) * 106, 5, 0, 7); g.fill(); }
  })(fc.getContext('2d'));
  const ftex = new THREE.CanvasTexture(fc); ftex.colorSpace = THREE.SRGBColorSpace;
  const face = new THREE.MeshPhysicalMaterial({ map: ftex, metalness: 0.85, roughness: 0.32, envMapIntensity: 1.2 });
  const edge = new THREE.MeshPhysicalMaterial({ color: '#d6a640', metalness: 1, roughness: 0.3, envMapIntensity: 1.2 });
  const CR = 0.2, CT = 0.045;
  const coins = new THREE.InstancedMesh(new THREE.CylinderGeometry(CR, CR, CT, 40), [edge, face, face], MAX);
  coins.count = 0; jar.add(coins);

  // Dónde acaba cada moneda: un montón que crece desde el fondo.
  let seed = 11; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const rest = [];
  for (let i = 0, layer = 0; i < MAX; layer++) {
    const per = 9 + Math.floor(rnd() * 3);
    for (let k = 0; k < per && i < MAX; k++, i++) {
      const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * (R - CR - 0.12);
      rest.push({ x: Math.cos(a) * r, z: Math.sin(a) * r, y: 0.06 + CT / 2 + layer * CT * 1.15 + rnd() * 0.02,
        rx: (rnd() - 0.5) * 0.5, rz: (rnd() - 0.5) * 0.5, ry: rnd() * 6.28 });
    }
  }
  const drop = []; // monedas en el aire: {i, t0}
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
  function place(i, t) {
    const p = rest[i];
    const d = drop.find(o => o.i === i);
    let y = p.y, x = p.x, z = p.z, spin = 0;
    if (d) {
      const k = Math.min(1, Math.max(0, (t - d.t0) / 700));
      if (k <= 0) { y = 50; } else {
        const fall = 1 - Math.pow(1 - k, 2) * (k < 1 ? 1 : 0);
        const bounce = k > 0.82 ? Math.sin((k - 0.82) / 0.18 * Math.PI) * 0.08 : 0;
        y = H + 0.5 + (p.y - H - 0.5) * Math.min(1, k * k * 1.22) + bounce;
        x = -0.12 + (p.x + 0.12) * Math.min(1, k * 1.4); z = p.z * Math.min(1, k * 1.4);
        spin = (1 - fall) * 9;
      }
    }
    e.set(p.rx + spin, p.ry, p.rz + spin * 0.4); q.setFromEuler(e); v.set(x, y, z);
    coins.setMatrixAt(i, m4.compose(v, q, one));
  }

  let shown = 0;
  function set(n, euros) {
    drawLabel(euros);
    const target = Math.min(MAX, n), t = performance.now();
    if (target > shown) {
      const fresh = reduce ? 0 : Math.min(target - shown, 12);
      for (let i = target - fresh, j = 0; i < target; i++, j++) drop.push({ i, t0: t + 250 + j * 160 });
    } else drop.length = 0;
    shown = target; coins.count = target;
    for (let i = 0; i < target; i++) place(i, t);
    coins.instanceMatrix.needsUpdate = true;
  }

  // Sombra suave en el suelo.
  const sc = document.createElement('canvas'); sc.width = sc.height = 128;
  (g => { const gr = g.createRadialGradient(64, 64, 4, 64, 64, 64); gr.addColorStop(0, 'rgba(20,22,28,.38)'); gr.addColorStop(1, 'rgba(20,22,28,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); })(sc.getContext('2d'));
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = -0.01; scene.add(shadow);

  // Girar arrastrando; si no, gira solo despacio.
  let rot = -0.5, vel = 0, dragging = false, lastX = 0, idle = 0;
  const el = renderer.domElement;
  el.addEventListener('pointerdown', ev => { dragging = true; lastX = ev.clientX; el.setPointerCapture(ev.pointerId); el.style.cursor = 'grabbing'; });
  el.addEventListener('pointermove', ev => { if (!dragging) return; const dx = ev.clientX - lastX; lastX = ev.clientX; vel = dx * 0.008; rot += vel; idle = 0; });
  const up = () => { dragging = false; el.style.cursor = 'grab'; };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);

  function resize() {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(resize); ro.observe(host); resize();

  let raf = 0, visible = true, last = performance.now();
  const io = new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible && !raf) loop(); }); io.observe(host);
  function loop() {
    raf = 0;
    if (!visible || document.hidden) return;
    const t = performance.now(), dt = Math.min(0.05, (t - last) / 1000); last = t;
    if (!dragging) { vel *= 0.94; rot += vel; idle += dt; if (!reduce && idle > 1.5) rot += dt * 0.25; }
    jar.rotation.y = rot;
    pixel.rotation.y = -rot * 0.5 + t / 2400;
    if (drop.length) {
      for (const d of drop) place(d.i, t);
      coins.instanceMatrix.needsUpdate = true;
      for (let k = drop.length - 1; k >= 0; k--) if (t - drop[k].t0 > 760) { place(drop[k].i, 1e12); drop.splice(k, 1); coins.instanceMatrix.needsUpdate = true; }
    }
    renderer.render(scene, camera);
    raf = requestAnimationFrame(loop);
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !raf) { last = performance.now(); loop(); } });
  drawLabel(0); loop();

  return {
    set,
    stop() { cancelAnimationFrame(raf); raf = 0; ro.disconnect(); io.disconnect(); renderer.dispose(); el.remove(); }
  };
}
