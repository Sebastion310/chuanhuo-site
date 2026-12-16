/* ============================================================
   海斗符文小助手 · cinematic scene
   Signature: a faceted rune crystal that turns toward the cursor,
   breaks into a particle burst on hover, and drifts with scroll.
   Built with three.js r128 (global THREE). Graceful no-WebGL fallback.
   ============================================================ */
(function () {
  "use strict";

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var coarse = window.matchMedia("(hover: none), (pointer: coarse)").matches;
  var canvas = document.getElementById("gl");

  /* ---------- 1. reveal on scroll ---------- */
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- 2. pointer state + custom cursor ---------- */
  var px = 0, py = 0, tx = 0, ty = 0;          // normalized -1..1
  var cursor = document.querySelector(".cursor");
  window.addEventListener("pointermove", function (e) {
    tx = (e.clientX / window.innerWidth) * 2 - 1;
    ty = -((e.clientY / window.innerHeight) * 2 - 1);
    if (cursor) {
      cursor.style.opacity = "1";
      cursor.style.left = e.clientX + "px";
      cursor.style.top = e.clientY + "px";
    }
  }, { passive: true });
  window.addEventListener("pointerdown", function () { if (cursor) cursor.classList.add("ring"); });
  window.addEventListener("pointerup", function () { if (cursor) cursor.classList.remove("ring"); });
  document.addEventListener("mouseleave", function () { if (cursor) cursor.classList.add("hide"); });
  document.addEventListener("mouseenter", function () { if (cursor) cursor.classList.remove("hide"); });
  // hover ring on interactive elements
  document.querySelectorAll("a,button,.rune-row,.feat").forEach(function (el) {
    el.addEventListener("pointerenter", function () { if (cursor) cursor.classList.add("ring"); });
    el.addEventListener("pointerleave", function () { if (cursor) cursor.classList.remove("ring"); });
  });

  /* ---------- 3. rune rows toggle (UI mock interactivity) ---------- */
  document.querySelectorAll(".rune-row").forEach(function (row) {
    row.addEventListener("click", function () {
      document.querySelectorAll(".rune-row").forEach(function (r) { r.classList.remove("on"); });
      row.classList.add("on");
    });
  });

  /* ---------- 4. QR code (deterministic placeholder pattern) ----------
     Replace the <svg id="qr-svg"> content with real mini-program code. */
  (function drawQr() {
    var svg = document.getElementById("qr-svg");
    if (!svg) return;
    var N = 21, out = "";
    function finder(ox, oy) {
      var s = "";
      for (var y = 0; y < 7; y++) for (var x = 0; x < 7; x++) {
        var edge = x === 0 || x === 6 || y === 0 || y === 6;
        var core = x >= 2 && x <= 4 && y >= 2 && y <= 4;
        if (edge || core) s += '<rect x="' + (ox + x) + '" y="' + (oy + y) + '" width="1" height="1"/>';
      }
      return s;
    }
    // pseudo-random but stable
    var seed = 20261216;
    function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
    for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) {
      var inF = (x < 7 && y < 7) || (x > N - 8 && y < 7) || (x < 7 && y > N - 8);
      if (inF) continue;
      if (rnd() > 0.52) out += '<rect x="' + x + '" y="' + y + '" width="1" height="1"/>';
    }
    svg.setAttribute("fill", "#0a0a0a");
    svg.innerHTML = out + finder(0, 0) + finder(N - 7, 0) + finder(0, N - 7);
  })();

  /* ---------- 5. WebGL scene ---------- */
  var hasWebGL = false;
  try {
    var test = document.createElement("canvas");
    hasWebGL = !!(window.WebGLRenderingContext &&
      (test.getContext("webgl") || test.getContext("experimental-webgl")));
  } catch (e) { hasWebGL = false; }

  if (!hasWebGL || typeof THREE === "undefined") {
    document.body.classList.add("no-webgl");
    var fb = document.createElement("div");
    fb.className = "fallback-orb";
    var facets = "";
    for (var f = 1; f <= 8; f++) facets += '<div class="facet f' + f + '"></div>';
    fb.innerHTML =
      '<div class="halo"></div>' +
      '<div class="ring"></div><div class="ring"></div>' +
      '<div class="stage"><div class="spin">' + facets + '</div></div>';
    document.body.appendChild(fb);
    // rotate the CSS crystal toward the cursor
    if (!coarse && !reduce) {
      window.addEventListener("pointermove", function (e) {
        var nx = (e.clientX / window.innerWidth - 0.5) * 2;
        var ny = (e.clientY / window.innerHeight - 0.5) * 2;
        var st = fb.querySelector(".stage");
        if (st) {
          st.style.setProperty("--ry", (18 + nx * 26) + "deg");
          st.style.setProperty("--rx", (-8 - ny * 20) + "deg");
        }
      }, { passive: true });
    }
    return;
  }

  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  } catch (e) {
    document.body.classList.add("no-webgl");
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.setClearColor(0x07090c, 1);
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 0, 9);

  // lights: warm key + cool rim
  var key = new THREE.DirectionalLight(0xffe6bd, 2.0);
  key.position.set(-3, 4, 5); scene.add(key);
  var rim = new THREE.DirectionalLight(0x8fa8c8, 1.4);
  rim.position.set(4, -2, -3); scene.add(rim);
  var amb = new THREE.AmbientLight(0x404a56, 0.7); scene.add(amb);
  var point = new THREE.PointLight(0xc9a86a, 1.6, 30);
  point.position.set(2, 1, 3); scene.add(point);

  /* --- the rune crystal group --- */
  var crystal = new THREE.Group();
  scene.add(crystal);
  // position: right third on desktop, centre-back on mobile
  function placeCrystal() {
    if (window.innerWidth < 760) {
      crystal.position.set(0, 0.4, -1.5);
      crystal.scale.setScalar(0.9);
    } else {
      crystal.position.set(2.7, 0, 0);
      crystal.scale.setScalar(1);
    }
  }
  placeCrystal();

  // core: an icosahedron with faceted physical material
  var coreGeo = new THREE.IcosahedronGeometry(1.5, 0);
  var coreMat = new THREE.MeshPhysicalMaterial({
    color: 0x1a1d22, metalness: 0.35, roughness: 0.18,
    transparent: true, opacity: 0.92,
    clearcoat: 1.0, clearcoatRoughness: 0.08,
    flatShading: true, side: THREE.DoubleSide
  });
  var core = new THREE.Mesh(coreGeo, coreMat);
  crystal.add(core);

  // inner glow crystal
  var innerGeo = new THREE.IcosahedronGeometry(0.95, 0);
  var innerMat = new THREE.MeshBasicMaterial({ color: 0xc9a86a, transparent: true, opacity: 0.18, wireframe: true });
  var inner = new THREE.Mesh(innerGeo, innerMat);
  crystal.add(inner);

  // edge lines (bright hairline rims)
  var edges = new THREE.LineSegments(
    new THREE.EdgesGeometry(coreGeo),
    new THREE.LineBasicMaterial({ color: 0xd8c39a, transparent: true, opacity: 0.55 })
  );
  crystal.add(edges);

  // orbiting rune rings
  var rings = [];
  for (var i = 0; i < 3; i++) {
    var r = new THREE.Mesh(
      new THREE.TorusGeometry(2.1 + i * 0.35, 0.006, 8, 120),
      new THREE.MeshBasicMaterial({ color: 0xc9a86a, transparent: true, opacity: 0.28 - i * 0.06 })
    );
    r.rotation.x = Math.PI * (0.18 + i * 0.22);
    r.rotation.y = Math.PI * (i * 0.15);
    crystal.add(r); rings.push(r);
  }

  /* --- particle field (ambient dust) --- */
  var DUST = reduce ? 0 : (window.innerWidth < 760 ? 350 : 700);
  var dustGeo = new THREE.BufferGeometry();
  var dustPos = new Float32Array(DUST * 3);
  var dustSeed = [];
  (function () {
    var s = 1337; function rnd() { s = (s * 16807) % 2147483647; return s / 2147483647; }
    for (var i = 0; i < DUST; i++) {
      var x = (rnd() - 0.5) * 22, y = (rnd() - 0.5) * 14, z = (rnd() - 0.5) * 10 - 2;
      dustPos[i * 3] = x; dustPos[i * 3 + 1] = y; dustPos[i * 3 + 2] = z;
      dustSeed.push({ x: x, y: y, z: z, ph: rnd() * Math.PI * 2, sp: 0.3 + rnd() * 0.6 });
    }
  })();
  dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
  var dustMat = new THREE.PointsMaterial({ color: 0xcbb98f, size: 0.035, transparent: true, opacity: 0.5, sizeAttenuation: true });
  var dust = new THREE.Points(dustGeo, dustMat);
  scene.add(dust);

  /* --- burst particles (on hover) --- */
  var BURST = 260;
  var burstGeo = new THREE.BufferGeometry();
  var burstPos = new Float32Array(BURST * 3);
  var burstVel = [];
  var burstActive = 0; // 0..1 life
  for (var i = 0; i < BURST; i++) {
    burstPos[i * 3] = 0; burstPos[i * 3 + 1] = 0; burstPos[i * 3 + 2] = 0;
    var a = Math.random() * Math.PI * 2, b = (Math.random() - 0.5) * Math.PI;
    var sp = 0.04 + Math.random() * 0.09;
    burstVel.push(new THREE.Vector3(Math.cos(a) * Math.cos(b) * sp, Math.sin(b) * sp, Math.cos(a) * Math.sin(b) * sp));
  }
  burstGeo.setAttribute("position", new THREE.BufferAttribute(burstPos, 3));
  var burstMat = new THREE.PointsMaterial({ color: 0xe6cf9e, size: 0.06, transparent: true, opacity: 0, sizeAttenuation: true, blending: THREE.AdditiveBlending });
  var burst = new THREE.Points(burstGeo, burstMat);
  crystal.add(burst);

  function fireBurst() {
    if (reduce || coarse) return;
    for (var i = 0; i < BURST; i++) {
      burstPos[i * 3] = 0; burstPos[i * 3 + 1] = 0; burstPos[i * 3 + 2] = 0;
    }
    burstActive = 1;
  }

  // hover detection over the crystal's screen area
  var hovering = false, lastHoverCheck = 0;
  function checkHover() {
    if (coarse || reduce) return;
    // crystal centre in screen space
    var v = crystal.position.clone().project(camera);
    var cx = (v.x * 0.5 + 0.5) * window.innerWidth;
    var cy = (-v.y * 0.5 + 0.5) * window.innerHeight;
    var mx = (tx * 0.5 + 0.5) * window.innerWidth;
    var my = (-ty * 0.5 + 0.5) * window.innerHeight;
    var d = Math.hypot(mx - cx, my - cy);
    var near = d < Math.min(window.innerWidth, window.innerHeight) * 0.19;
    if (near && !hovering) { hovering = true; fireBurst(); }
    else if (!near && hovering) { hovering = false; }
  }

  /* --- scroll-driven rotation --- */
  var scrollY = 0, scrollTarget = 0;
  window.addEventListener("scroll", function () { scrollTarget = window.scrollY / window.innerHeight; }, { passive: true });

  /* --- resize --- */
  window.addEventListener("resize", function () {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    placeCrystal();
  });

  /* --- render loop --- */
  var clock = new THREE.Clock();
  function frame() {
    requestAnimationFrame(frame);
    var t = clock.getElapsedTime();
    var dt = Math.min(0.05, clock.getDelta ? 0.016 : 0.016);

    // smooth pointer
    px += (tx - px) * 0.06;
    py += (ty - py) * 0.06;
    scrollY += (scrollTarget - scrollY) * 0.05;

    if (!reduce) {
      // crystal turns toward cursor + idle spin + scroll tilt
      crystal.rotation.y += (px * 0.9 + t * 0.12 + scrollY * 1.4 - crystal.rotation.y) * 0.05;
      crystal.rotation.x += (-py * 0.55 - scrollY * 0.6 - crystal.rotation.x) * 0.05;
      crystal.position.y = Math.sin(t * 0.6) * 0.12;

      inner.rotation.y -= 0.008;
      inner.rotation.x += 0.005;
      innerMat.opacity = 0.14 + 0.08 * Math.sin(t * 1.4);

      edges.material.opacity = 0.45 + 0.18 * Math.sin(t * 0.9);

      rings.forEach(function (r, idx) {
        r.rotation.z += (idx % 2 ? -1 : 1) * (0.002 + idx * 0.0008);
      });

      // key light follows pointer a little
      point.position.x += (px * 4 - point.position.x) * 0.04;
      point.position.y += (py * 3 - point.position.y) * 0.04;

      // dust drift
      var dp = dustGeo.attributes.position.array;
      for (var i = 0; i < DUST; i++) {
        var s = dustSeed[i];
        dp[i * 3] = s.x + Math.sin(t * s.sp + s.ph) * 0.25;
        dp[i * 3 + 1] = s.y + Math.cos(t * s.sp * 0.8 + s.ph) * 0.25;
      }
      dustGeo.attributes.position.needsUpdate = true;
      dust.rotation.y = t * 0.01;

      // hover check (throttled)
      var now = performance.now();
      if (now - lastHoverCheck > 90) { checkHover(); lastHoverCheck = now; }

      // burst physics
      if (burstActive > 0) {
        var bp = burstGeo.attributes.position.array;
        for (var j = 0; j < BURST; j++) {
          bp[j * 3] += burstVel[j].x;
          bp[j * 3 + 1] += burstVel[j].y;
          bp[j * 3 + 2] += burstVel[j].z;
          burstVel[j].multiplyScalar(0.965);
        }
        burstGeo.attributes.position.needsUpdate = true;
        burstMat.opacity = burstActive * 0.9;
        burstActive -= 0.012;
        if (burstActive < 0) burstActive = 0;
      }
    } else {
      px += (tx - px) * 0.1; py += (ty - py) * 0.1;
      crystal.rotation.y = t * 0.1;
    }

    renderer.render(scene, camera);
  }
  frame();

  // pause rendering when tab hidden
  document.addEventListener("visibilitychange", function () {
    // rAF auto-throttles when hidden; no-op keeps it simple
  });

  // expose a tiny hook for debugging
  window.__runeReady = true;
})();
