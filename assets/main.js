(function () {
  var root = document.documentElement;

  /* ---- Language ---- */
  var META = {
    fr: {
      title: "Wrida Khriji — Ingénieure en Technologies Avancées",
      desc: "Wrida Khriji, ingénieure ENSTAB : applications de gestion industrielle, systèmes embarqués & IoT, IA appliquée, conception mécanique, hydraulique et froid."
    },
    en: {
      title: "Wrida Khriji — Advanced Technology Engineer",
      desc: "Wrida Khriji, ENSTAB engineer: industrial management software, embedded systems & IoT, applied AI, mechanical, hydraulic and refrigeration design."
    }
  };
  function setLang(l) {
    if (!META[l]) l = "fr";
    root.setAttribute("data-lang", l);
    root.setAttribute("lang", l);
    document.title = META[l].title;
    var d = document.querySelector('meta[name="description"]');
    if (d) d.setAttribute("content", META[l].desc);
    document.querySelectorAll("[data-set-lang]").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-set-lang") === l));
    });
    try { localStorage.setItem("lang", l); } catch (e) {}
  }
  var saved = null;
  try { saved = localStorage.getItem("lang"); } catch (e) {}
  var fromUrl = new URLSearchParams(location.search).get("lang");
  var guess = (navigator.language || "fr").slice(0, 2) === "en" ? "en" : "fr";
  setLang(fromUrl || saved || guess);
  document.querySelectorAll("[data-set-lang]").forEach(function (b) {
    b.addEventListener("click", function () { setLang(b.getAttribute("data-set-lang")); });
  });

  /* ---- Project filters ---- */
  var chips = document.querySelectorAll(".chip");
  chips.forEach(function (c) {
    c.addEventListener("click", function () {
      chips.forEach(function (x) { x.classList.toggle("on", x === c); });
      var f = c.getAttribute("data-filter");
      document.querySelector(".grid").setAttribute("data-filter", f);
      document.querySelectorAll(".proj").forEach(function (p) {
        p.classList.toggle("hide", f !== "all" && p.getAttribute("data-cat") !== f);
        p.classList.add("in");
      });
    });
  });

  /* ---- Nav border on scroll ---- */
  var nav = document.querySelector(".nav");
  function onScroll() { nav.classList.toggle("scrolled", window.scrollY > 8); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---- Reveal on scroll ---- */
  var items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---- Galleries + lightbox ---- */
  var lb = document.querySelector(".lightbox"), lbImg = lb && lb.querySelector("img");
  document.querySelectorAll(".gallery").forEach(function (g) {
    var main = g.querySelector(".g-main img");
    g.querySelectorAll(".thumb").forEach(function (t) {
      t.addEventListener("click", function () {
        g.querySelectorAll(".thumb").forEach(function (x) { x.classList.toggle("on", x === t); });
        main.src = t.getAttribute("data-src");
        main.alt = t.getAttribute("data-alt");
        main.classList.toggle("tall", t.classList.contains("tall"));
      });
    });
    g.querySelector(".g-main").addEventListener("click", function () {
      lbImg.src = main.src; lbImg.alt = main.alt; lb.hidden = false;
    });
  });
  function closeLb() { if (lb) lb.hidden = true; }
  if (lb) lb.addEventListener("click", closeLb);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeLb(); });

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- Scène 3D : sphère en réseau + orbites ---- */
  var cv = document.getElementById("orb");
  if (cv && cv.getContext) {
    var ctx = cv.getContext("2d"), W = 0, H = 0, DPR = 1;
    var N = 240, pts = [], edges = [], rings = [];
    var ga = Math.PI * (3 - Math.sqrt(5));
    for (var i = 0; i < N; i++) {
      var yy = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - yy * yy), th = ga * i;
      pts.push([Math.cos(th) * r, yy, Math.sin(th) * r]);
    }
    for (var a = 0; a < N; a++) for (var b = a + 1; b < N; b++) {
      var dx = pts[a][0] - pts[b][0], dy = pts[a][1] - pts[b][1], dz = pts[a][2] - pts[b][2];
      if (dx * dx + dy * dy + dz * dz < 0.05) edges.push([a, b]);
    }
    [[1.32, 0.35, 0.2], [1.5, -0.5, 1.1]].forEach(function (cfg) {
      var ring = [];
      for (var k = 0; k < 96; k++) {
        var t = (k / 96) * Math.PI * 2, x = Math.cos(t) * cfg[0], z = Math.sin(t) * cfg[0], y0 = 0;
        var c1 = Math.cos(cfg[1]), s1 = Math.sin(cfg[1]);
        var y1 = y0 * c1 - z * s1, z1 = y0 * s1 + z * c1;
        var c2 = Math.cos(cfg[2]), s2 = Math.sin(cfg[2]);
        ring.push([x * c2 - y1 * s2, x * s2 + y1 * c2, z1]);
      }
      rings.push(ring);
    });
    var rotY = 0, rotX = -0.35, mx = 0, my = 0, tmx = 0, tmy = 0, t0 = 0, running = true;
    function size() {
      var r = cv.getBoundingClientRect();
      DPR = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height;
      cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    }
    function proj(p, R, cx, cy) {
      var ry = rotY + mx * 0.5, rx = rotX + my * 0.3;
      var cY = Math.cos(ry), sY = Math.sin(ry), cX = Math.cos(rx), sX = Math.sin(rx);
      var x = p[0] * cY + p[2] * sY, z = -p[0] * sY + p[2] * cY;
      var y = p[1] * cX - z * sX; z = p[1] * sX + z * cX;
      var f = 3.2 / (3.2 + z);
      return [cx + x * R * f, cy + y * R * f, z];
    }
    function draw(ts) {
      var dt = t0 ? Math.min(ts - t0, 50) : 16; t0 = ts;
      rotY += dt * 0.00018;
      mx += (tmx - mx) * 0.05; my += (tmy - my) * 0.05;
      ctx.clearRect(0, 0, W, H);
      var R = Math.min(W, H) * 0.31, cx = W / 2, cy = H / 2;
      var halo = ctx.createRadialGradient(cx, cy, R * 0.2, cx, cy, R * 1.6);
      halo.addColorStop(0, "rgba(59,123,255,0.22)"); halo.addColorStop(1, "rgba(59,123,255,0)");
      ctx.fillStyle = halo; ctx.fillRect(0, 0, W, H);
      var P = pts.map(function (p) { return proj(p, R, cx, cy); });
      ctx.lineWidth = 0.8;
      edges.forEach(function (e) {
        var A = P[e[0]], B = P[e[1]], d = ((A[2] + B[2]) / 2 + 1) / 2;
        ctx.strokeStyle = "rgba(124,196,255," + (0.5 - d * 0.42).toFixed(3) + ")";
        ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.stroke();
      });
      P.forEach(function (q) {
        var d = (q[2] + 1) / 2;
        ctx.fillStyle = "rgba(" + (d < 0.5 ? "190,225,255," : "76,141,255,") + (0.95 - d * 0.7).toFixed(3) + ")";
        ctx.beginPath(); ctx.arc(q[0], q[1], 1.9 - d * 1.1, 0, 6.283); ctx.fill();
      });
      rings.forEach(function (ring, ri) {
        var RP = ring.map(function (p) { return proj(p, R, cx, cy); });
        for (var k = 0; k < RP.length; k++) {
          var A = RP[k], B = RP[(k + 1) % RP.length], d = ((A[2] + B[2]) / 2 + 1.7) / 3.4;
          ctx.strokeStyle = "rgba(76,141,255," + (0.55 - d * 0.45).toFixed(3) + ")";
          ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.stroke();
        }
        var idx = Math.floor(((ts * (ri ? 0.00006 : 0.00009)) % 1) * RP.length), S = RP[idx];
        var g = ctx.createRadialGradient(S[0], S[1], 0, S[0], S[1], 14);
        g.addColorStop(0, "rgba(200,230,255,1)"); g.addColorStop(0.3, "rgba(124,196,255,0.7)"); g.addColorStop(1, "rgba(76,141,255,0)");
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(S[0], S[1], 14, 0, 6.283); ctx.fill();
      });
      if (running && !reduce) requestAnimationFrame(draw);
    }
    size();
    window.addEventListener("resize", size);
    window.addEventListener("pointermove", function (e) {
      tmx = (e.clientX / window.innerWidth - 0.5) * 2;
      tmy = (e.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });
    if ("IntersectionObserver" in window && !reduce) {
      new IntersectionObserver(function (en) {
        var vis = en[0].isIntersecting;
        if (vis && !running) { running = true; t0 = 0; requestAnimationFrame(draw); }
        running = vis;
      }).observe(cv);
    }
    requestAnimationFrame(draw);
  }

  /* ---- Effet de relief 3D au survol des cartes ---- */
  if (!reduce && window.matchMedia("(hover: hover)").matches) {
    document.querySelectorAll(".proj:not(.feature), .sk").forEach(function (el) {
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = "perspective(900px) rotateY(" + (px * 7).toFixed(2) + "deg) rotateX(" + (-py * 7).toFixed(2) + "deg) translateY(-4px)";
      });
      el.addEventListener("pointerleave", function () { el.style.transform = ""; });
    });
  }

  /* ---- Lien actif dans le menu ---- */
  var navLinks = document.querySelectorAll(".links a");
  if ("IntersectionObserver" in window) {
    var secIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        navLinks.forEach(function (a) { a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    document.querySelectorAll("main section[id]").forEach(function (s) { secIo.observe(s); });
  }

  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();
})();
