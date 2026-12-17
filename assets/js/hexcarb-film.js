/* Rendered film and loops.
   Where a rendered video exists for a scene, it takes the place of the live 3D
   scene. This file must load before hexcarb-3d.js: it claims those elements by
   removing their data-hc-3d attribute, so the 3D engine leaves them alone.
   Any scene without a video here is still drawn live.
   The videos are black nanotubes on white; the stylesheet turns them inside
   out for dark mode. */
(function () {
  "use strict";

  var HERO = "/assets/media/hero-film/";
  var BASE = "/assets/media/loops/";
  var STAMP = "?v=20261218g";
  var LOOPS = { dispersion: 1, debundle: 1, fibre: 1, tim: 1, hybrid: 1, shield: 1, nanotube: 1, mwcnt: 1,
                stretch: 1, current: 1, heat: 1, bend: 1, "use-battery": 1, "use-concrete": 1, "use-film": 1,
                "use-textile": 1, "use-composite": 1, "use-sport": 1, "use-water": 1, "use-lightning": 1 };
  var LEADS = { dispersion: "#hexflow-a", debundle: "#hexflow-a", fibre: "#hexweave", tim: "#hextim", hybrid: "#hexblend", shield: "#hexshield", "use-battery": "#hexflow-s", "use-film": "#hexink", "use-composite": "#hexblend" };
  var PAGES = { "use-battery": "battery", fibre: "fibers", "use-film": "thin-films", tim: "thermal-interface-materials", shield: "emi-shielding", "use-composite": "esd-protection" };
  var SHARP = { "use-battery": 1, shield: 1, fibre: 1, "use-film": 1, "use-composite": 1 };                /* films rendered at full HD, 24 frames a second */
  var REDUCED = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var HOVER = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var PHONE = window.matchMedia && window.matchMedia("(max-width: 760px)").matches;
  if (!document.createElement("video").canPlayType) return;

  function dark() { return document.documentElement.getAttribute("data-theme") === "dark"; }

  function video(src, loop, full) {
    var v = document.createElement("video");
    v.muted = true;
    v.defaultMuted = true;
    v.loop = !!loop;
    v.playsInline = true;
    v.setAttribute("muted", "");
    v.setAttribute("playsinline", "");
    v.setAttribute("aria-hidden", "true");
    v.setAttribute("disableremoteplayback", "");
    v.setAttribute("webkit-playsinline", "");
    v.preload = "none";
    v.src = src + (PHONE && !full ? "_phone" : "") + ".mp4" + STAMP;      /* a large panel always takes the full-size film */
    return v;
  }

  /* A phone saving battery or data refuses a film that starts by itself, and it stays a still picture.
     It does allow one started by a touch, so the first touch anywhere starts whatever is on screen,
     and coming back to the page starts it again. */
  var seen = [];
  function wake() {
    if (REDUCED) return;
    seen.forEach(function (el) {
      if (!el.hcSeen || (el.hcHero && dark())) return;
      Array.prototype.forEach.call(el.querySelectorAll("video"), function (v) {
        v.muted = true;
        if (v.preload === "none") v.preload = "auto";
        if (v.paused) v.play().catch(function () {});
      });
    });
  }
  ["touchend", "pointerup", "click", "keydown"].forEach(function (name) {
    document.addEventListener(name, wake, { passive: true, capture: true });
  });
  document.addEventListener("visibilitychange", function () { if (!document.hidden) wake(); });
  window.addEventListener("pageshow", wake);

  /* play only what is on screen */
  var watch = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      var el = e.target;
      el.hcSeen = e.isIntersecting;
      if (seen.indexOf(el) < 0) seen.push(el);
      var vids = el.querySelectorAll("video");
      Array.prototype.forEach.call(vids, function (v) {
        if (e.isIntersecting) {
          if (v.preload === "none") v.preload = "auto";
          if (!REDUCED && !(el.hcHero && dark())) v.play().catch(function () {});
        } else {
          v.pause();
        }
      });
    });
  }, { rootMargin: "200px" });

  /* ---- the hero film: one video that runs from the single nanotube out to the tangle it is made as,
     into liquid, apart into free tubes, and back to the single nanotube, so it loops without a seam ---- */
  var STORY = [
    /* [from second, label beside the film, caption under the headline] */
    [0.0, "Single-walled carbon nanotube", "One nanotube: 1.5 nm across, 7,500 times as long."],
    [6.5, "Nanotube bundle", "Left alone, they cling together in bundles."],
    [14.0, "As made: tangled bundles", "As made: tangled into clumps, most tubes buried."],
    [25.0, "Debundling in liquid", "Debundling: the step that makes them usable."],
    [37.0, "Nanotube dispersion", "Dispersed: every tube free, and never still."],
    [44.5, "Single-walled carbon nanotube", "One nanotube: 1.5 nm across, 7,500 times as long."]
  ];
  var LENGTH = 51.0;
  var STAGES = 5;                                           /* the last entry is the first again */

  function hero(el) {
    el.removeAttribute("data-hc-3d");
    el.classList.add("hc-film-video");
    el.hcHero = true;
    var v = video(HERO + "film", true);
    v.poster = HERO + "poster.jpg" + STAMP;
    v.preload = "auto";
    v.classList.add("is-on");
    el.appendChild(v);
    var win = el.closest(".hc-film-window");
    if (win) win.classList.add("hc-film-window--video");
    var captionEl = document.querySelector("[data-hc-film-caption]");
    var whatEl = document.querySelector("[data-hc-film-what]");
    var barEl = document.querySelector("[data-hc-film-bar]");
    var beat = -1;

    var GOES = ["", "", "", "#hexflow-a", "#hexflow-a", ""];
    var indexEl = document.querySelector("[data-hc-film-index]");
    var linkEl = document.querySelector("[data-hc-film-link]");
    el.style.cursor = "pointer";
    el.title = "See the products";
    el.addEventListener("click", function () { window.location.href = "/shop.html" + (GOES[beat < 0 ? 0 : beat] || ""); });

    function say(now) {
      if (now === beat) return;
      var same = beat >= 0 && STORY[beat][1] === STORY[now][1];
      var first = beat < 0;
      beat = now;
      function name() {
        if (linkEl) linkEl.setAttribute("href", "/shop.html" + (GOES[beat] || ""));
        if (whatEl) whatEl.textContent = STORY[beat][1];
        if (indexEl) indexEl.textContent = ("0" + (beat % STAGES + 1)).slice(-2);
        if (linkEl) linkEl.classList.remove("is-out");
      }
      /* the name slips out and the next one slips in, so it changes with the film rather than snapping */
      if (linkEl && !same && !first) {
        linkEl.classList.add("is-out");
        window.setTimeout(name, 260);
      } else {
        name();
      }
      if (captionEl && !same) {
        captionEl.classList.remove("is-in");
        window.setTimeout(function () { captionEl.textContent = STORY[beat][2]; captionEl.classList.add("is-in"); }, 180);
      }
    }

    function tick() {
      if (dark()) return;
      var t = v.currentTime || 0, k, now = 0;
      for (k = 0; k < STORY.length; k++) if (t >= STORY[k][0]) now = k;
      say(now);
      if (barEl) barEl.style.transform = "scaleX(" + Math.min(1, t / (v.duration || LENGTH)).toFixed(4) + ")";
    }
    v.addEventListener("timeupdate", tick);

    /* dark mode, for now: the five stages of the film as stills on the dark stage, one after another.
       The dark-stage film takes their place when it is rendered. */
    var stills = null, at = 0, timer = null;
    function stage(i) {
      at = i;
      Array.prototype.forEach.call(stills.children, function (img, k) { img.classList.toggle("is-on", k === i); });
      say(i);
      if (barEl) barEl.style.transform = "scaleX(" + ((i + 1) / STAGES).toFixed(4) + ")";
    }
    function theme() {
      if (dark()) {
        v.pause();
        if (!stills) {
          stills = document.createElement("div");
          stills.className = "hc-film-stills";
          for (var i = 1; i <= STAGES; i++) {
            var img = document.createElement("img");
            img.alt = "";
            img.decoding = "async";
            img.src = HERO + "dark/" + (i < 10 ? "0" : "") + i + ".jpg" + STAMP;
            stills.appendChild(img);
          }
          el.appendChild(stills);
        }
        stage(at);
        if (!timer && !REDUCED) timer = window.setInterval(function () { if (el.hcSeen !== false) stage((at + 1) % STAGES); }, 4800);
      } else {
        if (timer) { window.clearInterval(timer); timer = null; }
        beat = -1;
        if (!REDUCED && el.hcSeen !== false) v.play().catch(function () {});
      }
    }
    new MutationObserver(theme).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    theme();
    watch.observe(el);
  }

  /* A home panel shows four seconds of its film at half speed, so eight seconds on screen. The film has few
     frames a second, which would stutter when slowed, so each new frame is laid over the last ones a little at a
     time on a canvas: one frame melts into the next and the movement reads as continuous. Where the film cannot
     play (a phone saving battery), the panel keeps its still picture. */
  var CLIPS = { "use-battery": 4.58, fibre: 6.67, "use-film": 4.58, tim: 0.5, shield: 6.67, "use-composite": 6.67 };
  var CLIP = 4.0, RATE = 0.5;
  function clip(el, kind) {
    var from = CLIPS[kind];
    var img = document.createElement("img");
    img.alt = "";
    img.decoding = "async";
    img.src = BASE + kind + (kind === "tim" ? "" : "_still") + ".jpg" + STAMP;
    el.classList.add("hc-loop--clip");
    el.appendChild(img);
    if (!el.closest("a")) {
      el.style.cursor = "pointer";
      el.title = "See how it works";
      el.addEventListener("click", function () { window.location.href = "/applications/" + PAGES[kind] + ".html"; });
    }
    if (REDUCED) return;
    var v = video(BASE + kind, false, false);
    v.className = "hc-clip-source";
    el.appendChild(v);
    var cv = document.createElement("canvas"), ctx = cv.getContext("2d"), drawn = false, tries = 0, raf = 0;
    var big = SHARP[kind] && !PHONE;
    cv.width = big ? 1280 : SHARP[kind] ? 854 : 640;
    cv.height = big ? 720 : SHARP[kind] ? 480 : 360;
    el.appendChild(cv);
    function jump() {
      if (++tries > 6) from = 0;                               /* a server that cannot hand out the middle of a file */
      try { v.currentTime = from; } catch (e) { from = 0; }
    }
    v.addEventListener("loadedmetadata", function () { v.playbackRate = RATE; jump(); });
    v.addEventListener("seeked", function () { if (Math.abs(v.currentTime - from) < 0.3) tries = 0; });
    v.addEventListener("ended", function () { jump(); if (el.hcSeen) v.play().catch(function () {}); });   /* the clip can reach the very end of the film */
    v.addEventListener("play", function () { v.playbackRate = RATE; if (!raf) raf = window.requestAnimationFrame(paint); });
    function paint() {
      raf = 0;
      if (v.paused || !el.hcSeen) return;
      var t = v.currentTime;
      if (t < from - 0.3 || t >= from + CLIP || v.ended) {
        jump();
        if (v.paused) v.play().catch(function () {});
      } else if (v.readyState >= 2 && !v.seeking) {
        ctx.globalAlpha = drawn ? (SHARP[kind] ? 0.6 : 0.4) : 1;
        ctx.drawImage(v, 0, 0, cv.width, cv.height);
        if (!drawn) { drawn = true; cv.classList.add("is-on"); }
      }
      raf = window.requestAnimationFrame(paint);
    }
    if (!HOVER) { watch.observe(el); return; }
    /* with a mouse: the panel rests on its picture and moves only while the pointer is on its card */
    var card = el.closest(".hc-work-panel") || el, off = 0;
    function on() {
      window.clearTimeout(off);
      el.hcSeen = true;
      v.muted = true;
      if (v.preload === "none") v.preload = "auto";
      v.play().catch(function () {});
      if (drawn) cv.classList.add("is-on");
    }
    function rest() {
      cv.classList.remove("is-on");                            /* fades back to the picture, which is the first frame */
      off = window.setTimeout(function () { el.hcSeen = false; v.pause(); tries = 0; jump(); drawn = false; }, 420);
    }
    card.addEventListener("pointerenter", on);
    card.addEventListener("pointerleave", rest);
    card.addEventListener("focusin", on);
    card.addEventListener("focusout", rest);
    new IntersectionObserver(function (e, io) {                /* fetched when it comes into view, so it starts at once */
      if (e[e.length - 1].isIntersecting) { v.preload = "auto"; io.disconnect(); }
    }, { rootMargin: "200px" }).observe(el);
  }

  var playing = null;
  function still(v) {
    if (!v) return;
    v.pause();
    if (v.currentTime > 0) v.load();                         /* back to the picture */
    if (playing === v) playing = null;
  }
  function rest(el, host, v) {
    function go() {
      if (REDUCED || playing === v) return;
      still(playing);
      playing = v;
      v.muted = true;
      v.play().catch(function () {});
    }
    host.addEventListener("pointerenter", function (e) { if (e.pointerType !== "touch") go(); });
    host.addEventListener("pointerleave", function (e) { if (e.pointerType !== "touch") still(v); });
    host.addEventListener("touchstart", go, { passive: true });
    host.addEventListener("focusin", go);
    host.addEventListener("focusout", function () { still(v); });
    new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (!e.isIntersecting) still(v); });
    }).observe(el);
    if (!el.closest("a") && !el.closest(".hc-use")) {
      el.style.cursor = "pointer";
      el.addEventListener("click", function () { window.location.href = "/shop.html" + (LEADS[el.getAttribute("data-hc-loop")] || ""); });
    }
  }

  Array.prototype.forEach.call(document.querySelectorAll("[data-hc-3d]"), function (el) {
    var kind = el.getAttribute("data-hc-3d");
    if (kind === "journey") { hero(el); return; }
    if (!LOOPS[kind]) return;
    el.removeAttribute("data-hc-3d");
    el.setAttribute("data-hc-loop", kind);
    el.classList.add("hc-loop");
    if (el.classList.contains("hc-work-media") && PAGES[kind]) { clip(el, kind); return; }
    var page = !!el.closest(".hc-ap-window");                  /* the large window of an application page takes the full HD file */
    var v = video(BASE + kind + (SHARP[kind] && page && !PHONE ? "_hd" : ""), true, el.classList.contains("hc-work-media"));
    v.poster = BASE + kind + ".jpg" + STAMP;
    el.appendChild(v);
    /* in a grid of panels the film rests on its best picture and plays only for the panel under the mouse or finger */
    var host = el.closest(".hc-use");
    if (host) { rest(el, host, v); return; }
    /* a scene that is not already inside a link leads to the matching products */
    if (!el.closest("a") && !el.closest(".hc-use")) {
      el.style.cursor = "pointer";
      el.title = "See the products";
      el.addEventListener("click", function () { window.location.href = "/shop.html" + (LEADS[kind] || ""); });
    }
    watch.observe(el);
  });

  /* an application page: the caption for what is on screen lights up as the film reaches it */
  Array.prototype.forEach.call(document.querySelectorAll("[data-hc-film-steps]"), function (box) {
    var v = box.querySelector("video"), steps = box.querySelectorAll("[data-at]");
    if (!v || !steps.length) return;
    function mark() {
      var t = v.currentTime || 0, on = 0;
      Array.prototype.forEach.call(steps, function (li, k) { if (t >= parseFloat(li.getAttribute("data-at"))) on = k; });
      Array.prototype.forEach.call(steps, function (li, k) { li.classList.toggle("is-on", k === on); });
    }
    v.addEventListener("timeupdate", mark);
    mark();
    Array.prototype.forEach.call(steps, function (li) {
      li.style.cursor = "pointer";
      li.addEventListener("click", function () { v.currentTime = parseFloat(li.getAttribute("data-at")); v.play().catch(function () {}); });
    });
  });
})();
