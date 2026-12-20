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

  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();
})();
