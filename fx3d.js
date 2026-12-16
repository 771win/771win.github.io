/* ============================================================
   fx3d.js — campo 3D ambiente do Hub (Three.js, WebGL)
   Moedas de ouro orbitando + faiscas douradas/lima/teal + brilhos.
   Fica atras do conteudo (canvas em z-index -3), com parallax do
   ponteiro.
   ============================================================ */

import * as THREE from "./vendor/three.module.min.js";

const canvas = document.getElementById("fx");

if (canvas) init();

function init() {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
  } catch (e) {
    return;
  }

  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 16 / 9, 0.1, 60);
  camera.position.set(0, 0, 9);

  /* ---------- luzes ---------- */
  scene.add(new THREE.HemisphereLight(0xfff1cd, 0x3c073a, 0.7));
  const key = new THREE.DirectionalLight(0xffdf9c, 2.4);
  key.position.set(4, 5, 8);
  scene.add(key);
  const warm = new THREE.PointLight(0xff8a1e, 40, 26, 2);
  warm.position.set(4.5, 2.5, 4);
  scene.add(warm);
  const limeL = new THREE.PointLight(0xff3075, 26, 26, 2);
  limeL.position.set(-5, -2, 3);
  scene.add(limeL);

  /* ---------- ambiente metálico (equirect procedural) ---------- */
  {
    const c = document.createElement("canvas");
    c.width = 512; c.height = 256;
    const g = c.getContext("2d");
    const gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, "#331533");
    gr.addColorStop(0.45, "#92264e");
    gr.addColorStop(0.52, "#ffcf5c");
    gr.addColorStop(0.62, "#3a2206");
    gr.addColorStop(1, "#030a07");
    g.fillStyle = gr; g.fillRect(0, 0, 512, 256);
    g.fillStyle = "rgba(255,240,200,.95)"; g.fillRect(70, 50, 50, 36); g.fillRect(330, 40, 36, 26);
    g.fillStyle = "rgba(255,74,92,.9)"; g.fillRect(412, 70, 28, 24);
    const tex = new THREE.CanvasTexture(c);
    tex.mapping = THREE.EquirectangularReflectionMapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    const pm = new THREE.PMREMGenerator(renderer);
    scene.environment = pm.fromEquirectangular(tex).texture;
    pm.dispose();
  }

  /* ---------- sprite de brilho ---------- */
  function glowTexture() {
    const c = document.createElement("canvas");
    c.width = 128; c.height = 128;
    const g = c.getContext("2d");
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, "rgba(255,255,255,1)");
    gr.addColorStop(0.3, "rgba(255,255,255,.55)");
    gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }
  const glowTex = glowTexture();

  /* ---------- moedas orbitando (InstancedMesh) ---------- */
  const COIN_N = window.innerWidth < 700 ? 14 : 30;
  // Marca cunhada em relevo, reutilizada em todas as fichas.
  const stamp = document.createElement("canvas");
  stamp.width = stamp.height = 256;
  const ink = stamp.getContext("2d");
  ink.fillStyle="#82725d"; ink.fillRect(0,0,256,256);
  ink.strokeStyle="#ffefbc"; ink.lineWidth=6;
  for (const r of [118,98]) {
    ink.beginPath();ink.arc(128,128,r,0,Math.PI*2);ink.stroke();
  }
  ink.save(); ink.translate(128,128); ink.fillStyle="#fff7cf";
  for (let k=0;k<44;k++) { ink.rotate(Math.PI/22);ink.fillRect(-2,-112,4,8); }
  ink.restore();
  ink.fillStyle="#fff4d0";
  ink.fill(new Path2D("M56 177V91H81L128 132L175 91H200V177H168V140L128 174L88 140V177ZM128 55L155 83L128 110L101 83Z"));
  const imprint=new THREE.CanvasTexture(stamp);
  const coinMat=new THREE.MeshStandardMaterial({map:imprint,bumpMap:imprint,bumpScale:.055,
    color:0xffcb70,metalness:.73,roughness:.32,emissive:0x6c300b,emissiveIntensity:.42});
  const rim = new THREE.MeshStandardMaterial({color:0xe79536,metalness:.86,roughness:.32});
  const coins=new THREE.InstancedMesh(new THREE.CylinderGeometry(.22,.22,.044,40),[rim,coinMat,coinMat],COIN_N);
  coins.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  coins.frustumCulled = false;
  scene.add(coins);

  const dummy = new THREE.Object3D();
  const coinData = [];
  for (let i = 0; i < COIN_N; i++) {
    const ring = 2.6 + Math.random() * 5.2;
    coinData.push({
      radius: ring,
      ang0: Math.random() * Math.PI * 2,
      speed: (0.05 + Math.random() * 0.1) * (Math.random() > 0.5 ? 1 : -1) / (ring * 0.25 + 1),
      y: (Math.random() - 0.5) * 6.4,
      yAmp: 0.3 + Math.random() * 0.7,
      yPh: Math.random() * 6.28,
      scale: 0.43 + Math.random() * 0.92,
      rx: Math.random() * 6.28, ry: Math.random() * 6.28, rz: Math.random() * 6.28,
      sx: (Math.random() - 0.5) * 2.2, sy: (Math.random() - 0.5) * 2.6,
      zJit: (Math.random() - 0.5) * 2.4,
    });
  }

  /* ---------- faiscas (Points) ---------- */
  const P_N = window.innerWidth < 700 ? 420 : 780;
  const pos = new Float32Array(P_N * 3);
  const col = new Float32Array(P_N * 3);
  const pData = [];
  const C = new THREE.Color();
  const palette = [0xffd24a, 0xffe9a1, 0xff4285, 0x5cefff, 0xffb300];
  for (let i = 0; i < P_N; i++) {
    const x = (Math.random() - 0.5) * 18;
    const y = (Math.random() - 0.5) * 10;
    const z = -6 + Math.random() * 8;
    pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;
    C.setHex(palette[i % palette.length]);
    col[i * 3] = C.r; col[i * 3 + 1] = C.g; col[i * 3 + 2] = C.b;
    pData.push({
      x, y, z,
      speed: 0.12 + Math.random() * 0.4,
      sway: 0.2 + Math.random() * 0.7,
      ph: Math.random() * 6.28,
      tw: 0.5 + Math.random() * 2.2,
    });
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  pGeo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const pMat = new THREE.PointsMaterial({
    size: 0.14, map: glowTex, vertexColors: true, transparent: true,
    opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true,
  });
  const points = new THREE.Points(pGeo, pMat);
  points.frustumCulled = false;
  scene.add(points);

  /* ---------- brilhos grandes de fundo ---------- */
  const glows = new THREE.Group();
  scene.add(glows);
  const glowColors = [0xffb300, 0xe33371, 0xff8a1e, 0xff6850, 0xffd24a, 0xffb300];
  for (let i = 0; i < 6; i++) {
    const m = new THREE.SpriteMaterial({
      map: glowTex, color: glowColors[i], transparent: true,
      opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false,
    });
    const s = new THREE.Sprite(m);
    const sc = 3 + Math.random() * 3.2;
    s.scale.set(sc, sc, 1);
    s.position.set((Math.random() - 0.5) * 14, (Math.random() - 0.5) * 7, -5 - Math.random() * 3);
    s.userData = { ph: Math.random() * 6.28, baseX: s.position.x, baseY: s.position.y, amp: 0.5 + Math.random() * 0.9 };
    glows.add(s);
  }

  /* ---------- ajuste / camera ---------- */
  function resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // afasta um pouco no mobile para o campo nao ficar gigante
    camera.fov = w < 700 ? 50 : 42;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener("resize", resize);

  /* ---------- ponteiro (parallax) ---------- */
  const ptr = { tx: 0, ty: 0, x: 0, y: 0, has: false };
  window.addEventListener("pointermove", function (e) {
    ptr.tx = (e.clientX / window.innerWidth - 0.5) * 2;
    ptr.ty = (e.clientY / window.innerHeight - 0.5) * 2;
    ptr.has = true;
  }, { passive: true });

  /* ---------- loop ---------- */
  let visible = true;
  let raf = 0;
  let last = 0;

  function drawStatic() {
    update(0, 0, true);
  }

  function update(dt, now, isStatic) {
    const t = now * 0.001;

    // parallax suave do mundo
    ptr.x += (ptr.tx - ptr.x) * Math.min(1, dt * 2.4);
    ptr.y += (ptr.ty - ptr.y) * Math.min(1, dt * 2.4);
    const px = isStatic ? 0 : ptr.x;
    const py = isStatic ? 0 : ptr.y;

    camera.position.x = px * 0.9 + Math.sin(t * 0.12) * 0.25;
    camera.position.y = -py * 0.55 + Math.cos(t * 0.1) * 0.15;
    camera.lookAt(px * 0.35, -py * 0.2, 0);

    // moedas
    for (let i = 0; i < COIN_N; i++) {
      const d = coinData[i];
      const a = d.ang0 + (isStatic ? 0 : t * d.speed);
      const rad = d.radius;
      const x = Math.cos(a) * rad;
      const z = Math.sin(a) * rad * 0.55 + d.zJit;
      const y = d.y + Math.sin(t * 0.5 + d.yPh) * d.yAmp;
      dummy.position.set(x, y, z - 2.5);
      dummy.rotation.set(
        d.rx + (isStatic ? 0 : t * d.sx * 0.4),
        d.ry + (isStatic ? 0 : t * d.sy * 0.4),
        d.rz
      );
      // Reuse the outer coins for a short cascade when the gallery changes.
      if (!isStatic && i % 2 === 0) {
        const u = (now - lastChange - 63 * (i % 11)) / 2150;
        const v = Math.max(0, Math.min(1, u));
        const h = 9 * Math.tan(camera.fov * Math.PI / 360);
        const side = (i % 4 === 0 ? 1 : -1);
        const lane = .52 + (i * .137 % .42);
        const blend = Math.min(1, v * 7, (1-v) * 6);
        if (blend > .5) {
          dummy.position.set(side * h * camera.aspect * lane + .15 * Math.sin(v * 6 + i),
            h * (1.34 - 2.75 * v * (.5 + .5 * v)), 0);
          dummy.rotation.set(v * 10 + i, v * 5 + i, d.rz + v * 2);
        }
        dummy.scale.setScalar(d.scale * (u < 0 || u > 1 ? 1 : Math.abs(2 * blend - 1)));
      } else dummy.scale.setScalar(d.scale);
      dummy.updateMatrix();
      coins.setMatrixAt(i, dummy.matrix);
    }
    coins.instanceMatrix.needsUpdate = true;

    // faiscas
    const p = pGeo.attributes.position.array;
    for (let i = 0; i < P_N; i++) {
      const d = pData[i];
      const rise = isStatic ? 0 : ((t * d.speed) % 1);
      let y = d.y + rise * 1.6;
      if (y > 6) y -= 12;
      p[i * 3] = d.x + Math.sin(t * 0.4 + d.ph) * d.sway;
      p[i * 3 + 1] = y;
    }
    pGeo.attributes.position.needsUpdate = true;
    pMat.opacity = isStatic ? 0.7 : 0.62 + Math.sin(t * 1.4) * 0.14;

    // brilhos
    glows.children.forEach(function (s) {
      const u = s.userData;
      s.position.x = u.baseX + Math.sin(t * 0.22 + u.ph) * u.amp;
      s.position.y = u.baseY + Math.cos(t * 0.18 + u.ph) * u.amp * 0.6;
      s.material.opacity = 0.16 + (Math.sin(t * 0.6 + u.ph) * 0.5 + 0.5) * 0.14;
    });

    // luzes pulsando
    warm.intensity = 36 + Math.sin(t * 0.8) * 10;
    limeL.intensity = 22 + Math.sin(t * 0.7 + 1.2) * 8;
    renderer.toneMappingExposure = 1.25;

    renderer.render(scene, camera);
  }

  let elapsed = 0;
  let lastChange = 0;
  window.addEventListener('changegame', () => { lastChange = elapsed; });
  function paused() { return !visible || document.hidden || document.documentElement.hasAttribute("data-idle") || document.documentElement.hasAttribute("data-still"); }
  function loop(now) {
    if (paused()) { raf = 0; return; }
    if (now - last < (innerWidth < 760 ? 32 : 16)) {
      raf = requestAnimationFrame(loop);
      return;
    }
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    elapsed += dt * 1000;
    update(dt, elapsed, false);
    raf = window.requestAnimationFrame(loop);
  }

  function start() {
    if (raf || paused()) return;
    last = performance.now();
    raf = window.requestAnimationFrame(loop);
  }

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      if (visible) start();
    }, { threshold: 0.02 }).observe(canvas);
  } else {
    visible = true;
  }

  document.addEventListener("visibilitychange", function () {
    if (!document.hidden) start();
  });

  window.addEventListener("motionchange", start);
  window.addEventListener("resize", () => { if (paused()) update(0,elapsed,false); });
  if (paused()) drawStatic();
  else start();
}
