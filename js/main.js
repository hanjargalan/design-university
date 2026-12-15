/* Design University v3: stacked full-screen renders, overlays that settle in,
   concept backdrop that changes per step, and a fixed plan map for interiors. */
(function () {
  "use strict";
  var root = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* hero entrance, once */
  var heroImg = document.querySelector(".hero > img");
  function ready() { root.classList.add("ready"); }
  if (heroImg && !heroImg.complete) { heroImg.addEventListener("load", ready, { once: true }); setTimeout(ready, 1400); }
  else { requestAnimationFrame(ready); }

  /* stacked slides: the incoming image settles from 1.1 to 1, the outgoing one dims */
  var slides = Array.prototype.slice.call(document.querySelectorAll(".slide"));
  var vh = window.innerHeight;
  var ticking = false;
  function measure() {
    vh = window.innerHeight;
    for (var i = 0; i < slides.length; i++) {
      var s = slides[i];
      var r = s.getBoundingClientRect();
      // own entry progress: 0 when its top is at the bottom of the screen, 1 when at top
      var natural = s.dataset.top ? +s.dataset.top : 0;
      var inP = 1 - Math.min(Math.max(r.top / vh, 0), 1);
      var next = s.nextElementSibling && s.nextElementSibling.classList.contains("slide") ? s.nextElementSibling : null;
      var outP = 0;
      if (next) { var nr = next.getBoundingClientRect(); outP = 1 - Math.min(Math.max(nr.top / vh, 0), 1); }
      if (!reduce) { s.style.setProperty("--in", inP.toFixed(3)); s.style.setProperty("--out", outP.toFixed(3)); }
      var on = inP > 0.6 && outP < 0.55;
      s.classList.toggle("on", on);
    }
    interiorTick();
    ticking = false;
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(measure); } }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);

  /* count-up for survey numbers */
  var counted = new WeakSet();
  function countUp(el) {
    if (counted.has(el)) return; counted.add(el);
    var end = parseFloat(el.dataset.count), t0 = null, dur = reduce ? 1 : 1400;
    function f(t) { if (!t0) t0 = t; var p = Math.min((t - t0) / dur, 1); var e = 1 - Math.pow(1 - p, 4);
      el.textContent = (end * e).toFixed(1); if (p < 1) requestAnimationFrame(f); }
    requestAnimationFrame(f);
  }
  var mo = new MutationObserver(function (list) {
    list.forEach(function (m) { if (m.target.classList.contains("on")) { var n = m.target.querySelector("[data-count]"); if (n) countUp(n); } });
  });
  document.querySelectorAll(".slide.stat").forEach(function (s) { mo.observe(s, { attributes: true, attributeFilter: ["class"] }); });

  /* concept: each step reveals and swaps the interior behind it */
  var bgImgs = Array.prototype.slice.call(document.querySelectorAll(".concept-bg img"));
  var steps = Array.prototype.slice.call(document.querySelectorAll("[data-step]"));
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting) {
        e.target.classList.add("on");
        var k = steps.indexOf(e.target) % bgImgs.length;
        bgImgs.forEach(function (im, i) { im.classList.toggle("on", i === k); });
      }
    });
  }, { threshold: 0.55 });
  steps.forEach(function (s) { io.observe(s); });
  // warm the first few backdrop images early
  bgImgs.slice(0, 3).forEach(function (im) { im.loading = "eager"; });

  /* interior HUD */
  var hud = document.getElementById("hud");
  var cam = document.getElementById("cam");
  var camRot = document.getElementById("camRot");
  var floorTxt = document.getElementById("hudFloor");
  var maps = hud ? hud.querySelectorAll(".hud-map img") : [];
  var intSlides = slides.filter(function (s) { return s.hasAttribute("data-int"); });
  var interior = document.getElementById("interior");
  var current = -1, lastDeg = 0;
  function setCam(i) {
    var c = window.CAMS[i]; if (!c) return;
    current = i;
    maps.forEach(function (m) { m.classList.toggle("on", m.dataset.floor === c.f); });
    cam.style.transform = "translate(" + c.x + "px," + c.y + "px)";
    cam.classList.toggle("up", c.d === null);
    if (c.d !== null) {
      var d = c.d; // rotate the short way round
      while (d - lastDeg > 180) d -= 360; while (d - lastDeg < -180) d += 360;
      lastDeg = d; camRot.style.transform = "rotate(" + d + "deg)";
    }
    floorTxt.textContent = c.d === null ? c.l + " · looking up" : c.l;
  }
  function interiorTick() {
    if (!hud || !interior) return;
    var r = interior.getBoundingClientRect();
    var show = r.top < vh * 0.5 && r.bottom > vh * 0.5;
    hud.classList.toggle("show", show);
    var idx = 0;
    for (var i = 0; i < intSlides.length; i++) { if (intSlides[i].getBoundingClientRect().top <= vh * 0.5) idx = i; }
    if (idx !== current) setCam(idx);
  }
  if (cam) { cam.style.transition = "none"; camRot.style.transition = "none"; setCam(0);
    requestAnimationFrame(function () { requestAnimationFrame(function () { cam.style.transition = ""; camRot.style.transition = ""; }); }); }

  /* nav: mark the section in view */
  var links = Array.prototype.slice.call(document.querySelectorAll(".nav-links a"));
  var secIO = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting) { var id = e.target.id === "top" ? "exterior" : e.target.id;
        links.forEach(function (a) { a.classList.toggle("on", a.getAttribute("href") === "#" + id); }); }
    });
  }, { rootMargin: "-50% 0px -50% 0px" });
  ["top", "exterior", "site", "research", "concept", "interior"].forEach(function (id) { var el = document.getElementById(id); if (el) secIO.observe(el); });

  measure();
})();
