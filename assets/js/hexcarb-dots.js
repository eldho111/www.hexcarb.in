/* HexCarb(TM) moving points behind the closing lines and the footer. White on black only.
   <canvas class="hc-dots" data-dots="thread | form | web"> is the first child of .hc-closing; it is stretched over the footer too.
     thread  scattered strands drawn together into one twisted thread, which turns and runs back behind the footer
     form    loose particles gather into nanotubes, hold, and drift apart again
     web     separated tubes drifting, light running along them */
(function () {
  "use strict";
  var KIND = { thread: 0, form: 1, web: 2 };
  var STILL = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var PHONE = window.innerWidth < 760;

  var VS = [
    "precision highp float;",
    "attribute vec4 a; attribute float s;",                 /* two pattern coordinates, a random number, the tube or strand it belongs to; dot size */
    "uniform float uT, uK, uAsp, uPx, uTop; uniform vec2 uLean; varying float vA;",
    "mat2 rot(float q){ float c = cos(q), n = sin(q); return mat2(c, n, -n, c); }",
    "float h1(float n){ return fract(sin(n*12.9898)*43758.5); }",
    "float h2(float n){ return fract(sin(n*78.233)*43758.5); }",
    "float h3(float n){ return fract(sin(n*39.425)*43758.5); }",
    "float h4(float n){ return fract(sin(n*93.989)*43758.5); }",
    "void main(){",
    "  vec3 p; float b, t = uT, id = a.w, quiet = 0.30;",
    "  if (uK < 0.5) {",
    /* the path: across the top, round a half circle on the right, back along the bottom */
    "    float u = fract(a.x + t*0.011*(0.85 + 0.3*h3(id))), L = u*118.0;",
    "    vec2 c, nrm; float R = 7.2, X = 6.9;",
    "    float L1 = 45.0, L2 = L1 + 3.14159*R;",
    "    if (L < L1) { c = vec2(X - (L1 - L), R); nrm = vec2(0.0, 1.0); }",
    "    else if (L < L2) { float q = (L - L1)/R; c = vec2(X + R*sin(q), R*cos(q)); nrm = vec2(sin(q), cos(q)); }",
    "    else { c = vec2(X - (L - L2), -R); nrm = vec2(0.0, -1.0); }",
    "    c += nrm*(0.75*sin(L*0.13 - t*0.55) + 0.35*sin(L*0.29 + t*0.4));",              /* the rope sways */
    "    float k = smoothstep(9.0, 36.0, L); k = k*k*(3.0 - 2.0*k);",
    "    vec2 wide = vec2((h1(id) - 0.5)*36.0 - 3.0 + 2.6*sin(L*0.16 + h2(id)*20.0 + t*0.55), (h2(id) - 0.5)*26.0 + 2.2*cos(L*0.13 + h1(id)*20.0 + t*0.45));",
    /* four plies wound round each other; every ply is a twisted bundle, its strands on the surface */
    "    float swell = pow(0.5 + 0.5*sin(L*0.15 - t*0.75), 4.0);",                        /* a swell runs along and opens the plies */
    "    float g = floor(h4(id)*4.0)*1.5708 + L*0.30 - t*0.75, g2 = h3(id)*6.2832 + L*0.75 - t*1.3;",
    "    float ro = 1.42*(1.0 + 0.42*swell), ri = 1.12*(0.80 + 0.20*sqrt(h1(id)))*(1.0 - 0.12*swell);",
    "    float loose = step(0.93, h2(id*1.7));",
    "    ri *= 1.0 + loose*(0.5 + 0.5*sin(L*0.5 + id + t*1.1));",
    "    vec2 q1 = vec2(cos(g), sin(g)), q2 = vec2(cos(g2), sin(g2));",
    "    vec2 tight = q1*ro + q2*ri;",
    "    vec2 o = mix(wide, tight, k);",
    "    p = vec3(c + nrm*o.x, o.y); p.xy = rot(0.10)*p.xy; p.y += 0.5;",
    /* light from above and in front; a ply at the back is in the shade of the ones before it */
    "    vec2 nn = normalize(q2 + 0.55*q1);",
    "    float lit = max(0.0, dot(nn, normalize(vec2(0.55, 0.85))));",
    "    float face = 0.03 + (0.12 + 1.0*lit*lit)*smoothstep(-0.75, 0.55, q1.y + 0.35*q2.y);",
    "    float run = fract(L/39.3333 - t*0.11), glow = smoothstep(0.72, 0.97, run)*(1.0 - smoothstep(0.97, 1.0, run));",
    "    b = mix(0.40, mix(face, 0.35, loose), k)*(1.0 + 1.5*glow*k); quiet = 0.085;",
    "    b *= smoothstep(0.0, 0.05, u)*(1.0 - smoothstep(0.96, 1.0, u));",
    "  } else if (uK < 1.5) {",
    /* where the particle drifts when it is loose */
    "    float z = a.z*917.0 + id*3.1;",
    "    vec3 loose = vec3((h1(z) - 0.5)*54.0, (h2(z) - 0.5)*34.0, (h3(z) - 0.5)*24.0 - 2.0);",
    "    loose += vec3(sin(t*0.21 + h4(z)*40.0), cos(t*0.17 + h1(z)*40.0), sin(t*0.19 + h2(z)*40.0))*1.3;",
    /* and its place in the wall of a nanotube; every tube keeps its own time, so one is always forming */
    "    float P = 26.0, q = mod(t + id*P*0.381966, P), at = (a.y + 0.5);",
    "    float late = at*4.0 + h4(z)*1.4;",
    "    float k = smoothstep(late, late + 2.8, q)*(1.0 - smoothstep(17.0 + at*4.0 + h3(z)*1.4, 20.0 + at*4.0 + h3(z)*1.4, q));",
    "    float big = step(id, 0.5), r = mix(1.25 + 0.5*h1(id), 2.7, big), len = mix(17.0 + 8.0*h2(id), 46.0, big);",
    "    float f = a.x + t*0.16*(h3(id) > 0.5 ? 1.0 : -1.0);",
    "    vec3 w = vec3(a.y*len, r*cos(f), r*sin(f)), n = vec3(0.0, cos(f), sin(f));",
    "    float e = mix((h4(id) - 0.5)*0.9, -0.28, big), m = mix((h1(id*3.7) - 0.5)*1.3, 0.16, big) + 0.04*sin(t*0.13 + id);",
    "    w.xz = rot(e)*w.xz; n.xz = rot(e)*n.xz; w.xy = rot(m)*w.xy; n.xy = rot(m)*n.xy;",
    "    vec3 c = mix(vec3((h2(id*5.3) - 0.5)*32.0, (fract(id*0.618) - 0.62)*21.0, -5.0*h3(id*2.1)), vec3(1.0, 3.6, 2.0), big);",
    "    w += c + vec3(0.0, 0.35*sin(t*0.2 + id*2.0), 0.0);",
    "    p = mix(loose, w, k);",
    "    p.xy += (1.0 - k)*k*4.0*vec2(sin(a.x + t), cos(a.x + t))*1.1;",
    "    float face = 0.10 + 0.80*smoothstep(-0.2, 0.9, n.z);",
    "    float run = fract(a.y + 0.5 - t*0.10 + h2(id));",
    "    b = mix(0.04 + 0.34*a.z*a.z, face*mix(1.15, 1.0, big)*(1.0 + smoothstep(0.80, 1.0, run)), k) + 0.5*k*(1.0 - k); quiet = 0.20;",
    "  } else {",
    "    float u = a.x; vec3 c = vec3((h1(id) - 0.5)*46.0, (h2(id) - 0.5)*30.0, (h3(id) - 0.5)*26.0 - 3.0);",
    "    c += vec3(sin(t*0.12 + h4(id)*40.0), cos(t*0.10 + h1(id)*40.0), sin(t*0.09 + h2(id)*40.0))*1.1;",
    "    float q = h4(id)*6.283 + 0.25*sin(t*0.1 + h3(id)*30.0), e = (fract(h1(id)*7.0) - 0.5)*1.4;",
    "    vec3 d = vec3(cos(q)*cos(e), sin(q)*cos(e), sin(e)), o = vec3(-sin(q), cos(q), 0.0);",
    "    p = c + d*(u - 0.5)*(10.0 + 12.0*h2(id)) + o*(0.9*sin(u*5.0 + h3(id)*9.0 + t*0.35) + 0.25*sin(u*13.0 + h1(id)*9.0 - t*0.5));",
    "    b = 0.36 + 1.1*smoothstep(0.80, 1.0, fract(u*0.5 - t*0.13 + h3(id)));",
    "  }",
    "  p.xz = rot(uLean.x)*p.xz; p.yz = rot(uLean.y)*p.yz;",
    "  float d = 30.0 - p.z, f = 2.35*clamp(uAsp/0.95, 0.62, 1.0);",
    "  gl_Position = vec4(p.x*f/uAsp, p.y*f, 0.0, d);",
    /* a dot smaller than the screen can show is drawn at the smallest clean size and made fainter, so nothing flickers */
    "  float size = s*(0.75 + 0.5*a.z)*uPx*66.0/d, least = 1.7;",
    "  gl_PointSize = clamp(size, least, 12.0); float thin = min(1.0, size*size/(least*least));",
    "  float y = p.y*f/d*0.5 + 0.5, x = p.x*f/uAsp/d*0.5 + 0.5;",
    "  float open = uK < 0.5 ? smoothstep(0.30, 0.66, y) : smoothstep(0.14, 0.62, y);",
    "  if (uTop > 0.0) { open = min(open, max(smoothstep(uTop - 0.06, uTop + 0.10, y), uAsp > 1.0 ? smoothstep(0.50, 0.66, x) : 0.0)); quiet *= 0.8; }",
    "  vA = b*thin*smoothstep(56.0, 24.0, d)*mix(quiet, 1.0, open);",        /* quieter behind the words and the links */
    "}"
  ].join("\n");
  var FS = "precision mediump float; varying float vA; void main(){ vec2 q = gl_PointCoord*2.0 - 1.0; gl_FragColor = vec4(clamp(vA, 0.0, 1.0)*smoothstep(1.0, 0.45, dot(q, q))); }";

  function strands(n, m, size) {
    var out = [], i, j;
    for (i = 1; i <= n; i++) for (j = 0; j < m; j++) out.push((j + Math.random() * 0.25) / m, 0, Math.random(), i, size);
    return out;
  }
  /* honeycomb tubes: x is the angle round the tube, y runs -0.5..0.5 along it; the bonds are dotted in */
  function tubes(count) {
    var at = [[0, 0], [.5, 1 / 6], [.5, .5], [0, 2 / 3]], lk = [[[.5, 1 / 6], [-.5, 1 / 6]], [[.5, .5]], [[0, 2 / 3], [1, 2 / 3]], [[0, 1]]], out = [];
    for (var id = 0; id < count; id++) {
      var nx = id ? 11 : 18, ny = id ? 14 : 22, dots = id ? 3 : 5;
      for (var i = 0; i < nx; i++) for (var j = 0; j < ny; j++) for (var n = 0; n < 4; n++) {
        var x = i + at[n][0], y = j + at[n][1];
        out.push(x / nx * 6.28318, y / ny - 0.5, Math.random(), id, id ? 1.4 : 1.5);
        lk[n].forEach(function (e) {
          for (var k = 1; k <= dots; k++) {
            var q = k / (dots + 1);
            out.push((x + (i + e[0] - x) * q) / nx * 6.28318, (y + (j + e[1] - y) * q) / ny - 0.5, Math.random(), id, id ? 0.72 : 0.78);
          }
        });
      }
    }
    return out;
  }

  function start(cv) {
    var kind = cv.getAttribute("data-dots"), band = cv.parentNode, foot = document.querySelector(".hc-footer");
    if (!(kind in KIND)) return;
    var gl = cv.getContext("webgl", { alpha: true, antialias: false, premultipliedAlpha: true });
    if (!gl) return;
    function shader(type, src) { var o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); return o; }
    var prog = gl.createProgram();
    gl.attachShader(prog, shader(gl.VERTEX_SHADER, VS));
    gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { if (window.console) console.error(gl.getProgramInfoLog(prog)); return; }
    gl.useProgram(prog);
    var data = new Float32Array(kind === "thread" ? strands(PHONE ? 110 : 280, PHONE ? 460 : 820, 0.78) : kind === "form" ? tubes(PHONE ? 4 : 7) : strands(PHONE ? 130 : 230, PHONE ? 100 : 150, 0.9));
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    var A = gl.getAttribLocation(prog, "a"), S = gl.getAttribLocation(prog, "s"), U = {};
    gl.enableVertexAttribArray(A); gl.vertexAttribPointer(A, 4, gl.FLOAT, false, 20, 0);
    gl.enableVertexAttribArray(S); gl.vertexAttribPointer(S, 1, gl.FLOAT, false, 20, 16);
    ["uT", "uK", "uAsp", "uPx", "uTop", "uLean"].forEach(function (k) { U[k] = gl.getUniformLocation(prog, k); });
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.uniform1f(U.uK, KIND[kind]);

    band.classList.add("hc-closing--dots");
    var follows = !!(foot && band.closest("main") && !band.nextElementSibling);   /* the footer comes straight after: carry on behind it */

    var words = band.classList.contains("hc-ap-cta") ? band.querySelector("h2") : null;
    var fine = 1, share = 1, slow = 0, count = 0, was = 0, lean = [0, 0], aim = [0, 0];
    var seen = false, asked = false, t0 = 0, hold = cv.getAttribute("data-at"), lost = false;
    function size() {
      var w = band.clientWidth, under = follows && w >= 1000;                     /* on a narrow screen the footer is too tall for that */
      if (foot) foot.classList.toggle("hc-footer--dots", under);
      var h = band.offsetHeight + (under ? foot.offsetHeight : 0), q = Math.min(window.devicePixelRatio || 1, 2)*fine;
      var W = Math.round(w * q), H = Math.round(h * q);
      if (cv.width !== W || cv.height !== H) { cv.style.height = h + "px"; cv.width = W; cv.height = H; }
      gl.viewport(0, 0, W, H); gl.uniform1f(U.uAsp, W / H); gl.uniform1f(U.uPx, kind === "thread" ? q * Math.max(1, Math.min(2.2, h / 480)) : q);   /* the rope stays as solid on a large screen as on a small one */
      /* small print on the points (the application pages): they go quiet from where the words begin */
      gl.uniform1f(U.uTop, words ? 1 - (words.getBoundingClientRect().top - band.getBoundingClientRect().top) / h : 0);
    }
    function draw(now) {
      asked = false;
      if (lost) return;
      if (!t0) t0 = now;                                     /* the pattern begins when it is first seen */
      size();
      gl.uniform1f(U.uT, hold !== null ? parseFloat(hold) : STILL ? 12 : (now - t0) / 1000);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      lean[0] += (aim[0] - lean[0]) * 0.05; lean[1] += (aim[1] - lean[1]) * 0.05;
      gl.uniform2f(U.uLean, lean[0], lean[1]);
      gl.drawArrays(gl.POINTS, 0, Math.floor(data.length / 5 * share));
      /* a machine that cannot keep up gets fewer, then larger, dots; a pause is not counted as slowness */
      var gap = now - was; was = now;
      if (gap > 0 && gap < 120) { slow += gap; if (++count === 60) { if (slow / 60 > 24) { if (share > 0.5) share -= 0.25; else if (fine > 0.6) fine -= 0.2; } slow = count = 0; } }
      if (seen && !STILL && !document.hidden) ask();
    }
    function ask() { if (!asked) { asked = true; window.requestAnimationFrame(draw); } }
    size();
    new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; if (seen) ask(); }, { rootMargin: "0px" }).observe(cv);
    document.addEventListener("visibilitychange", function () { if (seen) ask(); });
    window.addEventListener("resize", ask);
    if (!STILL) window.addEventListener("pointermove", function (e) {
      if (e.pointerType === "touch") return;
      aim[0] = (e.clientX / window.innerWidth - 0.5) * 0.16; aim[1] = (e.clientY / window.innerHeight - 0.5) * 0.10;
    }, { passive: true });
    cv.addEventListener("webglcontextlost", function () { lost = true; });
  }
  Array.prototype.forEach.call(document.querySelectorAll("canvas[data-dots]"), start);
})();
