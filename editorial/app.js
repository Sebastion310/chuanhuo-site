/* ============================================================
   海斗符文小助手 — editorial edition
   Signature: a grid of rune glyphs that light up under the cursor;
   a scroll-driven manifesto that fills word by word.
   ============================================================ */
(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var coarse = window.matchMedia("(hover: none), (pointer: coarse)").matches;

  /* ---------- custom cursor ---------- */
  var cursor = document.querySelector(".cursor");
  if (!coarse && cursor) {
    window.addEventListener("pointermove", function (e) {
      cursor.style.opacity = "1";
      cursor.style.left = e.clientX + "px";
      cursor.style.top = e.clientY + "px";
    }, { passive: true });
    document.addEventListener("mouseleave", function () { cursor.style.opacity = "0"; });
    document.addEventListener("mouseenter", function () { cursor.style.opacity = "1"; });
    document.querySelectorAll("a,button,.feat,.ps-row").forEach(function (el) {
      el.addEventListener("pointerenter", function () { cursor.classList.add("ring"); });
      el.addEventListener("pointerleave", function () { cursor.classList.remove("ring"); });
    });
  }

  /* ---------- nav pill sliding highlight ---------- */
  var pill = document.getElementById("pill");
  var slide = document.getElementById("slide");
  var links = pill ? Array.prototype.slice.call(pill.querySelectorAll("a")) : [];
  function moveSlide(el) {
    if (!slide || !el) return;
    slide.style.width = el.offsetWidth + "px";
    slide.style.transform = "translateX(" + (el.offsetLeft - 5) + "px)";
  }
  if (links.length) {
    moveSlide(links[0]);
    links.forEach(function (a) {
      a.addEventListener("pointerenter", function () { moveSlide(a); });
      a.addEventListener("click", function () {
        links.forEach(function (l) { l.classList.remove("on"); });
        a.classList.add("on");
      });
    });
    window.addEventListener("resize", function () {
      var on = pill.querySelector("a.on") || links[0];
      moveSlide(on);
    });
  }

  /* ---------- rune matrix + cursor lighting ---------- */
  var glyphs = ["攻", "迅", "守", "专", "生", "破", "强", "敏", "御", "法", "穿", "愈",
                "暴", "速", "盾", "冷", "回", "锐", "闪", "坚", "衡", "灵", "狂", "静", "绝"];
  var grid = document.getElementById("runeGrid");
  var runeCells = [];
  if (grid) {
    glyphs.forEach(function (g, i) {
      var d = document.createElement("div");
      d.className = "rune" + (i % 4 === 0 ? " seed" : "");
      d.textContent = g;
      grid.appendChild(d);
      runeCells.push(d);
    });
    // light cells near the pointer
    if (!coarse && !reduce) {
      var field = document.getElementById("runeField");
      field.addEventListener("pointermove", function (e) {
        var r = field.getBoundingClientRect();
        var mx = e.clientX - r.left, my = e.clientY - r.top;
        runeCells.forEach(function (cell) {
          var cr = cell.getBoundingClientRect();
          var cx = cr.left - r.left + cr.width / 2;
          var cy = cr.top - r.top + cr.height / 2;
          var d = Math.hypot(mx - cx, my - cy);
          if (d < cr.width * 0.95) cell.classList.add("lit");
          else cell.classList.remove("lit");
        });
      }, { passive: true });
      field.addEventListener("pointerleave", function () {
        runeCells.forEach(function (c) { c.classList.remove("lit"); });
      });
      if (cursor) field.addEventListener("pointerenter", function () { cursor.classList.add("active"); });
      if (cursor) field.addEventListener("pointerleave", function () { cursor.classList.remove("active"); });
    }
    // idle twinkle on a few cells (respects reduced motion)
    if (!reduce) {
      setInterval(function () {
        var pool = runeCells.filter(function (c) { return !c.classList.contains("lit"); });
        if (!pool.length) return;
        var pick = pool[Math.floor(Math.random() * pool.length)];
        pick.classList.add("lit");
        setTimeout(function () { pick.classList.remove("lit"); }, 420);
      }, 1100);
    }
  }

  /* ---------- manifesto: split into words, fill on scroll ---------- */
  var mText = document.getElementById("manifestoText");
  var words = [];
  if (mText) {
    // split Chinese into characters but keep it visually like words
    var raw = mText.textContent.trim();
    mText.textContent = "";
    // chunk into 2-char words for a natural reading fill
    var chunks = raw.match(/.{1,2}/g) || [];
    var hlIndex = raw.indexOf("微信");
    chunks.forEach(function (ch, i) {
      var s = document.createElement("span");
      s.className = "w";
      // highlight the phrase around 微信
      if (ch.indexOf("微") >= 0 || ch.indexOf("信") >= 0) s.className += " hl";
      s.textContent = ch;
      mText.appendChild(s);
      words.push(s);
    });
    function updateFill() {
      var r = mText.getBoundingClientRect();
      var prog = (window.innerHeight * 0.85 - r.top) / (r.height + window.innerHeight * 0.5);
      prog = Math.max(0, Math.min(1, prog));
      var upto = prog * (words.length + 2);
      words.forEach(function (w, i) {
        if (i <= upto) w.classList.add("on"); else w.classList.remove("on");
      });
    }
    if (!reduce) {
      window.addEventListener("scroll", updateFill, { passive: true });
      updateFill();
    } else {
      words.forEach(function (w) { w.classList.add("on"); });
    }
  }

  /* ---------- reveal on scroll ---------- */
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- count-up stats ---------- */
  var counters = document.querySelectorAll("[data-count]");
  function runCount(el) {
    var target = parseInt(el.getAttribute("data-count"), 10);
    if (reduce) { el.textContent = target; return; }
    var start = performance.now(), dur = 1300;
    function step(now) {
      var p = Math.min(1, (now - start) / dur);
      var e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * e);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if (counters.length) {
    if ("IntersectionObserver" in window) {
      var cio = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting) { runCount(e.target); cio.unobserve(e.target); }
        });
      }, { threshold: 0.5 });
      counters.forEach(function (c) { cio.observe(c); });
    } else counters.forEach(runCount);
  }

  /* ---------- phone rune rows toggle ---------- */
  document.querySelectorAll(".ps-row").forEach(function (row) {
    row.addEventListener("click", function () {
      document.querySelectorAll(".ps-row").forEach(function (r) { r.classList.remove("on"); });
      row.classList.add("on");
    });
  });

  /* ---------- QR placeholder ---------- */
  (function () {
    var svg = document.getElementById("qrSvg");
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
    var seed = 88231;
    function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
    for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) {
      var inF = (x < 7 && y < 7) || (x > N - 8 && y < 7) || (x < 7 && y > N - 8);
      if (inF) continue;
      if (rnd() > 0.5) out += '<rect x="' + x + '" y="' + y + '" width="1" height="1"/>';
    }
    svg.setAttribute("fill", "#141210");
    svg.innerHTML = out + finder(0, 0) + finder(N - 7, 0) + finder(0, N - 7);
  })();

  window.__editorialReady = true;
})();
