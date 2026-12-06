/*
  Adegan 3D hero: dua model GLB dari pemilik proyek, americano es dan americano panas (Three.js r128 dari cdnjs, GLTFLoader lokal).
  - assets/models/americano-es.glb dan americano-panas.glb; tombol Es/Panas bergantian menampilkannya.
  - Tulisan pada label adalah bagian dari tekstur model (ejaan "Calibree Caffe" dari berkas pemilik).
  - Bisa diputar dengan menggeser (drag), mengikuti pointer, dan bergetar saat diklik.
  - Berhenti saat hero tidak terlihat atau tab tersembunyi; satu frame statis bila efek dimatikan.
  - Jika WebGL atau Three.js tidak tersedia, kanvas disembunyikan dan ilustrasi SVG cadangan tampil.
*/
(function () {
  "use strict";
  const canvas = document.querySelector("[data-cup]");
  const fallback = document.querySelector("[data-hero-art]");
  if (!canvas) return;
  const fail = () => { canvas.hidden = true; if (fallback) fallback.hidden = false; };
  // Perangkat sederhana, mode hemat data, koneksi 2G, atau gerak dikurangi: pakai ilustrasi SVG dan jangan unduh Three.js.
  const net = navigator.connection || {};
  const hemat = net.saveData || /(^|-)2g$/.test(net.effectiveType || "") || (navigator.deviceMemory && navigator.deviceMemory <= 2) ||
    (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (hemat) { fail(); return; }
  const THREE_URL = "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js";
  function loadThree(cb) {
    if (window.THREE) { cb(); return; }
    const sc = document.createElement("script");
    sc.src = THREE_URL;
    sc.onload = cb;
    sc.onerror = fail;
    document.head.appendChild(sc);
  }

  function boot() {
  if (!window.THREE) { fail(); return; }
  const THREE = window.THREE;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
  } catch (_) { fail(); return; }
  if (fallback) fallback.hidden = true;
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
  camera.position.set(0, 0.1, 9);
  scene.add(new THREE.AmbientLight(0xffffff, 0.5));
  const key = new THREE.DirectionalLight(0xfff3e0, 0.8);
  key.position.set(3.5, 4, 2);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 0.5, far: 20 });
  key.shadow.bias = -0.0006;
  key.shadow.radius = 4;
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xbdc89e, 0.5);
  fill.position.set(-5, 1, 3);
  scene.add(fill);
  const rim = new THREE.DirectionalLight(0xffffff, 0.5);
  rim.position.set(-2, 3, -5);
  scene.add(rim);
  /* Bayangan sentuh di bawah gelas (tanpa meja) supaya gelas tidak terasa melayang di atas foto */
  const blobTex = (function () {
    const c = document.createElement("canvas"); c.width = c.height = 128;
    const g = c.getContext("2d"), gr = g.createRadialGradient(64, 64, 4, 64, 64, 62);
    gr.addColorStop(0, "rgba(0,0,0,0.62)"); gr.addColorStop(0.55, "rgba(0,0,0,0.28)"); gr.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  })();
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false }));
  blob.rotation.x = -Math.PI / 2; blob.position.y = -1.318;
  scene.add(blob);
  const lantai = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.ShadowMaterial({ opacity: 0.3 }));
  lantai.rotation.x = -Math.PI / 2; lantai.position.y = -1.317; lantai.receiveShadow = true;
  scene.add(lantai);

  const H = 2.3;                                  // tinggi gelas es
  const rAt = (y) => 0.55 + 0.24 * (y / H);       // radius gelas melebar ke atas
  const group = new THREE.Group();
  group.position.y = -1.3;
  scene.add(group);
  const esG = new THREE.Group(), panasG = new THREE.Group();
  group.add(esG, panasG);

  const profile = (r0, y0, y1, steps) => {
    const pts = [];
    for (let i = 0; i <= steps; i++) { const y = y0 + (y1 - y0) * (i / steps); pts.push(new THREE.Vector2(rAt(y) + r0, y)); }
    return pts;
  };

  /* ---- Model dari pemilik proyek (GLB): americano es dan americano panas ---- */
  const ice = [];
  const HM = 1.5;
  const K = 19;                                   // model berukuran meter (tinggi 0,14 sampai 0,2), diperbesar ke satuan adegan
  panasG.visible = false;
  const muat = (url) => new Promise((ok, gagal) => new THREE.GLTFLoader().load(url, ok, undefined, gagal));
  const muatSkrip = (src) => new Promise((ok, gagal) => {
    if (THREE.GLTFLoader) { ok(); return; }
    const sc = document.createElement("script");
    sc.src = src; sc.onload = ok; sc.onerror = gagal;
    document.head.appendChild(sc);
  });
  muatSkrip("js/vendor/GLTFLoader.js?v=1")
    .then(() => Promise.all([muat("assets/models/americano-es.glb"), muat("assets/models/americano-panas.glb")]))
    .then(([es, panas]) => {
      [[es, esG], [panas, panasG]].forEach(([g, host]) => {
        g.scene.scale.setScalar(K);
        g.scene.traverse((o) => { if (o.isMesh && o.material && o.material.transparent) o.material.depthWrite = false; });
        g.scene.traverse((o) => { if (o.isMesh) o.castShadow = true; });
        host.add(g.scene);
      });
      if (fallback) fallback.hidden = true;
      renderOnce();
    })
    .catch(() => { stop(); fail(); });


  /* ---- ukuran ---- */
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderOnce();
  }

  /* ---- interaksi ---- */
  let rotY = 0.6, vel = 0, dragging = false, lastX = 0, kick = 0;
  canvas.addEventListener("pointerdown", (e) => { dragging = true; lastX = e.clientX; kick = 1; try { canvas.setPointerCapture(e.pointerId); } catch (_) {} });
  canvas.addEventListener("pointermove", (e) => { if (!dragging) return; vel = (e.clientX - lastX) * 0.012; rotY += vel; lastX = e.clientX; });
  const endDrag = () => { dragging = false; };
  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", endDrag);

  /* ---- loop ---- */
  const clock = new THREE.Clock();
  let raf = 0, running = false, visible = true;
  const FX = () => window.FX;
  const motionOn = () => !FX() || FX().enabled();

  function pose(t, p, sc) {
    if (!dragging) { vel *= 0.94; rotY += vel + 0.006; }
    group.rotation.y = rotY + sc * 0.0016;
    group.rotation.x += ((-p.y * 0.14) - group.rotation.x) * 0.06;
    group.rotation.z += ((p.x * 0.08) - group.rotation.z) * 0.06;
    group.position.y = -1.32;
    kick *= 0.93;
    ice.forEach((m) => {
      const u = m.userData;
      m.position.set(Math.cos(u.a + t * 0.25) * u.r, u.y + Math.sin(t * 1.4 + u.ph) * (0.03 + kick * 0.12), Math.sin(u.a + t * 0.25) * u.r);
      m.rotation.x += 0.004 + kick * 0.05 * u.rot[0]; m.rotation.y += 0.005 + kick * 0.05 * u.rot[1];
    });
    steam.forEach((sp) => {
      if (!sp.visible) return;
      const u = sp.userData, k = (t * 0.25 + u.ph) % 1;
      sp.position.set(u.x + Math.sin(t + u.ph * 6) * 0.12, HM + 0.25 + k * 1.5, 0);
      sp.scale.setScalar(0.5 + k * 0.9);
      sp.material.opacity = Math.sin(k * Math.PI) * 0.55;
    });
  }
  function frame() {
    pose(clock.getElapsedTime(), (FX() && FX().pointer) || { x: 0, y: 0 }, window.scrollY || 0);
    renderer.render(scene, camera);
    raf = running ? requestAnimationFrame(frame) : 0;
  }
  function renderOnce() {
    pose(1.2, { x: 0, y: 0 }, 0);
    renderer.render(scene, camera);
  }
  function start() { if (running || !motionOn() || !visible || document.hidden) return; running = true; clock.start(); raf = requestAnimationFrame(frame); }
  function stop() { running = false; if (raf) cancelAnimationFrame(raf); raf = 0; }
  function sync() { if (motionOn() && visible && !document.hidden) start(); else { stop(); renderOnce(); } }

  /* ---- mode Es / Panas ---- */
  const steam = [];
  (function () {
    const c = document.createElement("canvas"); c.width = c.height = 64;
    const g = c.getContext("2d"), gr = g.createRadialGradient(32, 32, 2, 32, 32, 30);
    gr.addColorStop(0, "rgba(255,255,255,0.9)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    const t = new THREE.CanvasTexture(c);
    for (let i = 0; i < 6; i++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, color: 0x8c8f92, transparent: true, opacity: 0, depthWrite: false }));
      sp.userData = { ph: i / 6, x: (Math.random() - 0.5) * 0.5 };
      sp.visible = false; group.add(sp); steam.push(sp);
    }
  })();
  function setMode(m) {
    const hot = m === "panas";
    esG.visible = !hot; panasG.visible = hot;
    steam.forEach((x) => { x.visible = false; });
    Array.from(document.querySelectorAll("[data-cup-mode]")).forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.cupMode === m)));
    if (!running) renderOnce();
  }
  Array.from(document.querySelectorAll("[data-cup-mode]")).forEach((b) => b.addEventListener("click", () => { setMode(b.dataset.cupMode); kick = 1; }));

  resize();
  if ("ResizeObserver" in window) new ResizeObserver(resize).observe(canvas);
  document.addEventListener("visibilitychange", sync);
  const hero = document.querySelector("[data-hero]");
  if (hero && "IntersectionObserver" in window) new IntersectionObserver((en) => { visible = en[0].isIntersecting; sync(); }).observe(hero);
  if (FX()) FX().onChange(sync);
  sync();
  }

  // Three.js (sekitar 600 KB) baru diunduh saat hero benar-benar terlihat
  const heroEl = document.querySelector("[data-hero]");
  let started = false;
  const go = () => { if (started) return; started = true; loadThree(boot); };
  const heroTampil = () => { if (!heroEl || heroEl.closest("[hidden]")) return false; const r = heroEl.getBoundingClientRect(); return r.bottom > 0 && r.top < window.innerHeight; };
  if (heroEl && "IntersectionObserver" in window) {
    const io = new IntersectionObserver((en) => { if (en[0].isIntersecting) { io.disconnect(); go(); } });
    io.observe(heroEl);
    // cadangan bila IntersectionObserver tidak terkirim (mis. halaman tersembunyi) atau pindah ke Beranda
    setTimeout(() => { if (!started && heroTampil()) go(); }, 1200);
    window.addEventListener("routechange", (e) => { if (e.detail.route === "beranda") setTimeout(() => { if (!started && heroTampil()) go(); }, 200); });
  } else go();
})();
