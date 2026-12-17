/* HexCarb(TM) moving scenes: white dots on black, drawn as a simulation.
   <section data-scene="bundle | logo | nano | view | network"> gets a canvas behind its words.
     bundle   a bundle that comes apart as it is scrolled through (data-open="time": by itself)
     logo     the logo, formed and carried off by a wind; runs on behind the footer
     nano     nine views at the scale of a nanotube, one blown into the next
     view     one of those views, data-view="battery | thread | film | forest | felt | hybrid | apart"
     network  tap it and light runs from tube to tube; a slider takes tubes away
   A scene is built when it is nearly on screen and rests when it is not. */
(function () {
  "use strict";
  var STILL = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var PHONE = innerWidth < 760, TAU = Math.PI * 2, rnd = Math.random, cl = function (x, a, b) { return x < a ? a : x > b ? b : x; }, $ = function (q) { return document.querySelector(q); }, glow = 0, glowTo = 0;      /* white only */
  var COMMON = "precision highp float; uniform float A,F,Q,t,big,col; varying vec3 v;\n" +
    "vec3 plasma(float k){ vec3 a=vec3(.42,.10,1.), b=vec3(1.,.22,.80), c=vec3(1.,.66,.20), d=vec3(1.,.95,.85); k=clamp(k,0.,1.); return k<.4?mix(a,b,k/.4):k<.75?mix(b,c,(k-.4)/.35):mix(c,d,(k-.75)/.25); }\n" +
    "vec3 tint(float k){ vec3 p=plasma(k); return mix(vec3(dot(p,vec3(.35,.45,.20))*1.1+.15),p,col); }\n" +
    "void put(vec3 p,float s,vec3 c){ float d=30.-p.z; gl_Position=vec4(p.x*F/A,p.y*F,0.,d); float z=s*Q*66./d; float y=max(z,1.7); gl_PointSize=min(y*big,90.); v=c*min(1.,z*z/2.89)*(big>1.?.030:1.); }\n";
  var FS = "precision mediump float; varying vec3 v; uniform float soft; void main(){ vec2 q=gl_PointCoord*2.-1.; float r=dot(q,q); float m=soft>.5?pow(max(0.,1.-r),2.2):smoothstep(1.,.45,r); gl_FragColor=vec4(v*m,1.); }";
  function stage(el, vs, setup) {
    var cv = document.createElement("canvas"); cv.className = "hx-canvas"; cv.setAttribute("aria-hidden", "true"); el.insertBefore(cv, el.firstChild);
    var gl = cv.getContext("webgl", { antialias: false, alpha: false }), U = {}; if (!gl) { el.removeChild(cv); return null; } var o = { el: el, gl: gl, x: 0, y: 0, inside: false, force: 0, t: 0, hw: 20, hh: 12 };
    function sh(k, s) { var x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(x)); return x; }
    var p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, COMMON + vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS.replace("precision mediump float;", "precision highp float;"))); gl.linkProgram(p); gl.useProgram(p);
    o.u = function (n) { return U[n] === undefined ? (U[n] = gl.getUniformLocation(p, n)) : U[n]; };
    o.buf = function (d, dyn) { var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, dyn ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW); return b; };
    o.attr = function (n, b, k, every) { var l = gl.getAttribLocation(p, n); if (l < 0) return; gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, k, gl.FLOAT, false, k * 4 * (every || 1), 0); };
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    o.trail = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
    function at(e) { var r = cv.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width * 2 - 1) * o.hw, y = (1 - (e.clientY - r.top) / r.height * 2) * o.hh; if (!o.inside) o.trail.forEach(function (q) { q[0] = x; q[1] = y; }); o.x = x; o.y = y; o.inside = true; }
    el.addEventListener("pointermove", at); el.addEventListener("pointerdown", function (e) { at(e); if (o.tap) o.tap(); }); el.addEventListener("pointerleave", function () { o.inside = false; }); el.addEventListener("pointercancel", function () { o.inside = false; });
    var draw = setup(o), seen = false, on = false, last = 0;
    function frame(now) {
      on = false; var dt = Math.min(.05, (now - last) / 1000 || .016); last = now; o.t += dt; glow += (glowTo - glow) * Math.min(1, dt * 3);
      var q = Math.min(devicePixelRatio || 1, 2), w = Math.round(cv.clientWidth * q), h = Math.round(cv.clientHeight * q); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } gl.viewport(0, 0, w, h);
      var A = w / h, F = 2.35 * cl(A / .95, .55, 1); o.hw = 30 * A / F; o.hh = 30 / F;
      o.force += ((o.inside ? 1 : 0) - o.force) * Math.min(1, dt * 4);
      var f = [o.x, o.y]; [14, 6, 3].forEach(function (k, i) { var z = o.trail[i]; z[0] += (f[0] - z[0]) * Math.min(1, dt * k); z[1] += (f[1] - z[1]) * Math.min(1, dt * k); z[2] = o.force * [1, .75, .5][i]; });
      gl.uniform1f(o.u("A"), A); gl.uniform1f(o.u("F"), F); gl.uniform1f(o.u("Q"), q); gl.uniform1f(o.u("t"), o.t); gl.uniform1f(o.u("col"), glow);
      gl.uniform3fv(o.u("m"), [].concat(o.trail[0], o.trail[1], o.trail[2]));
      gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); draw(dt); if (seen && !document.hidden && !(STILL && o.t > 9)) go();
    }
    o.pass = function (n, every, big) { gl.uniform1f(o.u("big"), big); gl.uniform1f(o.u("soft"), big > 1 ? 1 : 0); gl.drawArrays(gl.POINTS, 0, Math.floor(n / every)); };
    function go() { if (!on) { on = true; requestAnimationFrame(frame); } }
    new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; if (seen) go(); }, { rootMargin: "60px" }).observe(cv);
    document.addEventListener("visibilitychange", function () { if (seen) go(); });
    return o;
  }

  /* ---------- the bundle: closed when it comes into view, separated by the time it has been scrolled past ---------- */
  function bundle(sec) {
    var timed = sec.getAttribute("data-open") === "time", M = PHONE ? 800 : 1500, C = Math.cos, I = Math.sin, T = [], q, r, i, j, k = 0;
    for (q = -3; q <= 3; q++) for (r = -3; r <= 3; r++) if (Math.abs(q + r) <= 3) { var g = rnd() * TAU, e = (rnd() - .5) * .7; T.push({ a: 1.42 * (q + r / 2), b: 1.42 * r * .866, s: (rnd() - .5) * 3, d: [C(g) * C(e), I(g) * C(e) * .9, I(e)], c: [rnd() * 1.5 - .55, (rnd() - .5) * 1.9, (rnd() - .5) * 15 - 2], L: 17 + rnd() * 9, o: 0, w: rnd(), p: rnd() * 9, px: 0, py: 0 }); }
    var n = T.length * M, U = new Float32Array(n), K = new Float32Array(n * 2), B = new Float32Array(n), P = new Float32Array(n * 3), Z = new Float32Array(n * 2), R = .64, NX = 8, NY = 24;
    var at = [[0, 0], [.5, 1 / 6], [.5, .5], [0, 2 / 3]], nb = [[.5, 1 / 6], [-.5, 1 / 6], [.5, .5], [0, 2 / 3], [1, 2 / 3], [0, 1]], own = [0, 0, 1, 2, 2, 3];
    for (k = 0; k < n; k++) { var atom = rnd() < .32, e2 = Math.floor(rnd() * 6), f = atom ? (rnd() < .5 ? 0 : 1) : rnd(), s = at[own[e2]], ang = (Math.floor(rnd() * NX) + s[0] + (nb[e2][0] - s[0]) * f) / NX * TAU; U[k] = cl((Math.floor(rnd() * NY) + s[1] + (nb[e2][1] - s[1]) * f) / NY, 0, 1) - .5; K[k * 2] = C(ang); K[k * 2 + 1] = I(ang); B[k] = atom ? 1 : .55; Z[k * 2 + 1] = rnd(); }
    var vs = "attribute vec3 p; attribute vec2 l; void main(){ put(p,.80+.20*l.y,vec3(l.x)); }";
    stage(sec, vs, function (o) {
      var gl = o.gl, bP = gl.createBuffer(), bZ = gl.createBuffer(), open = 0;
      return function (dt) {
        var t = o.t, box = sec.getBoundingClientRect(), go = timed ? cl((t - 1.6) / 4, 0, 1) : cl((innerHeight * .42 - box.top) / (innerHeight * .62), 0, 1); open += (go - open) * Math.min(1, dt * 2.2);
        var wide = o.hw > 17, ox = wide ? o.hw * .40 : 0, oy = wide ? 0 : o.hh * .30, k = 0, m = o.trail[0];
        for (var i = 0; i < T.length; i++) {
          var b = T[i], x = cl(open * 1.75 - b.w * .75, 0, 1); x = x * x * (3 - 2 * x); b.o = x;
          var d = [.93 + (b.d[0] - .93) * x, .22 + (b.d[1] - .22) * x, .30 + (b.d[2] - .30) * x], l = Math.hypot(d[0], d[1], d[2]) || 1; d[0] /= l; d[1] /= l; d[2] /= l;
          var h = Math.hypot(d[0], d[1]) || 1, e1 = [-d[1] / h, d[0] / h, 0], e3 = [d[1] * e1[2] - d[2] * e1[1], d[2] * e1[0] - d[0] * e1[2], d[0] * e1[1] - d[1] * e1[0]];
          var cx = ox * (1 - x) + b.c[0] * o.hw * x + I(t * .22 + b.p) * 1.3 * x, cy = oy + C(t * .19 + b.p) * 1.2 * x + b.c[1] * o.hh * x * .55, cz = b.c[2] * x;
          cx += (e1[0] * b.a + e3[0] * b.b + d[0] * b.s) * (1 - x); cy += (e1[1] * b.a + e3[1] * b.b + d[1] * b.s) * (1 - x); cz += (e1[2] * b.a + e3[2] * b.b + d[2] * b.s) * (1 - x);
          var qx = cx - m[0], qy = cy - m[1], gg = Math.exp(-(qx * qx + qy * qy) / 60) * m[2] * x * 2.4, ql = Math.hypot(qx, qy) + .5; b.px += (qx / ql * gg - b.px) * Math.min(1, dt * 3); b.py += (qy / ql * gg - b.py) * Math.min(1, dt * 3); cx += b.px; cy += b.py;
          var bend = .15 + 1.15 * x, dim = .30 + .95 * cl((cz + 9) / 12, 0, 1), spin = t * .12 + b.p, cs = C(spin), sn = I(spin);
          for (var j = 0; j < M; j++, k++) {
            var u = U[k], w = u * b.L, bb = bend * I(u * 4.6 + b.p + t * .35), g1 = K[k * 2] * cs - K[k * 2 + 1] * sn, g2 = K[k * 2 + 1] * cs + K[k * 2] * sn, nx = e1[0] * g1 + e3[0] * g2, ny = e1[1] * g1 + e3[1] * g2, nz = e1[2] * g1 + e3[2] * g2; if (nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
            var X = cx + d[0] * w + e1[0] * bb + nx * R, Y = cy + d[1] * w + e1[1] * bb + ny * R; P[k * 3] = X; P[k * 3 + 1] = Y; P[k * 3 + 2] = cz + d[2] * w + e1[2] * bb + nz * R;
            var li = .10 + 1.5 * Math.pow(Math.max(0, nz * .72 + ny * .55), 1.5); if (wide) li *= .14 + .86 * cl((X / o.hw + .22) / .34, 0, 1); else li *= .16 + .84 * cl((Y / o.hh + .05) / .25, 0, 1);
            Z[k * 2] = li * B[k] * dim * 1.15;
          }
        }
        [[bP, P, "p", 3], [bZ, Z, "l", 2]].forEach(function (b) { gl.bindBuffer(gl.ARRAY_BUFFER, b[0]); gl.bufferData(gl.ARRAY_BUFFER, b[1], gl.DYNAMIC_DRAW); o.attr(b[2], b[0], b[3]); });
        o.pass(n, 1, 1);
      };
    });
  }

  /* ---------- the nanoscale pictures: where every dot belongs. Self-contained, so it can run in the background ---------- */
  function kit(N) {
    var TAU = Math.PI * 2, rnd = Math.random, C = Math.cos, I = Math.sin, cl = function (x, a, b) { return x < a ? a : x > b ? b : x; };
    /* small builders: each returns one dot x, y, z, light */
    function box(cx, cy, cz, w, h, d, l) { var e = rnd() < .34, s = [rnd() - .5, rnd() - .5, rnd() - .5], a = Math.floor(rnd() * 3), b = (a + 1 + Math.floor(rnd() * 2)) % 3; s[a] = rnd() < .5 ? -.5 : .5; if (e) s[b] = rnd() < .5 ? -.5 : .5; return [cx + s[0] * w, cy + s[1] * h, cz + s[2] * d, e ? Math.min(1, l * 2.1) : l]; }
    function lot(list) { var t = 0, acc = list.map(function (q) { return t += q[0]; }); return function () { var r = rnd() * t, k = 0; while (acc[k] < r) k++; return list[k][1](); }; }
    function hash(n) { var x = Math.sin(n * 127.1) * 43758.5; return x - Math.floor(x); }
    var at = [[0, 0], [.5, 1 / 6], [.5, .5], [0, 2 / 3]], nb = [[.5, 1 / 6], [-.5, 1 / 6], [.5, .5], [0, 2 / 3], [1, 2 / 3], [0, 1]], own = [0, 0, 1, 2, 2, 3];
    function comb(nx, ny) { var a = Math.floor(rnd() * nx), b = Math.floor(rnd() * ny), e = Math.floor(rnd() * 6), q = Math.floor(rnd() * 6) / 5, s = at[own[e]]; return [(a + s[0] + (nb[e][0] - s[0]) * q) / nx - .5, (b + s[1] + (nb[e][1] - s[1]) * q) / ny - .5, q === 0 || q === 1 ? 1 : .42]; }

    /* ---- the nanoscale scenes. Every tube is a real honeycomb wall; what is in front hides what is behind ---- */
    function norm(v) { var l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
    function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
    function mixr(a, b) { return a + rnd() * (b - a); }
    /* a tube along any path(u), u = 0..1 */
    function tubeOn(path, L, R, n, lum) {
      var K = 60, F = [], i, up = [.13, .31, .94]; for (i = 0; i <= K; i++) { var a = path(Math.max(0, i / K - .01)), b = path(Math.min(1, i / K + .01)), d = norm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), e = norm(cross(d, up)); F.push([path(i / K), e, cross(d, e)]); }
      var ny = Math.max(3, Math.round(L / (3 * TAU * R / (n * 1.732))));
      function put(u, g, l) { var f = F[cl(Math.round(u * K), 0, K)], c = path(u), x = C(g), y = I(g), m = [f[1][0] * x + f[2][0] * y, f[1][1] * x + f[2][1] * y, f[1][2] * x + f[2][2] * y]; return [c[0] + m[0] * R, c[1] + m[1] * R, c[2] + m[2] * R, l * (lum || 1), m]; }
      return { w: n * ny, area: R * L, dot: function () { var a = Math.floor(rnd() * n), b = Math.floor(rnd() * ny), e = Math.floor(rnd() * 6), atom = rnd() < .30, q = atom ? (rnd() < .5 ? 0 : 1) : rnd(), s = at[own[e]]; return put(cl((b + s[1] + (nb[e][1] - s[1]) * q) / ny, 0, 1), (a + s[0] + (nb[e][0] - s[0]) * q) / n * TAU, atom ? 1 : .55); }, solid: function () { return put(rnd(), rnd() * TAU, 0); } };
    }
    function straight(c, d, L, R, n, bend, lum) { d = norm(d); var e = norm(cross(d, [.2, .1, .97])), p = rnd() * TAU; bend = bend || 0; return tubeOn(function (u) { var s = (u - .5) * L, b = bend * I(u * 4.2 + p); return [c[0] + d[0] * s + e[0] * b, c[1] + d[1] * s + e[1] * b, c[2] + d[2] * s + e[2] * b]; }, L, R, n, lum); }
    function ball(c, r, lum) { function on(l) { var z = 1 - 2 * rnd(), g = rnd() * TAU, s = Math.sqrt(1 - z * z), m = [s * C(g), z, s * I(g)]; return [c[0] + m[0] * r, c[1] + m[1] * r, c[2] + m[2] * r, l, m]; } return { w: 900 * r * r / .12 * (lum || 1), area: 2 * r * r, dot: function () { return on(.50); }, solid: function () { return on(0); } }; }
    function hexpack(rings, gap) { var o = [], q, r; for (q = -rings; q <= rings; q++) for (r = -rings; r <= rings; r++) if (Math.abs(q + r) <= rings) o.push([gap * (q + r / 2), gap * r * .866]); return o; }

    function one() { return { tilt: .10, a: .0, parts: [straight([-.62, -.02, 0], [1, .17, .13], 3.3, .175, 13, 0)] }; }
    function bundle() { var d = norm([1, .17, .42]), e = norm(cross(d, [0, 0, 1])), f = cross(d, e); return { tilt: .08, a: 0, parts: hexpack(2, .138).map(function (h) { var s = -.80 + (rnd() - .5) * .22; return straight([d[0] * s + e[0] * h[0] + f[0] * h[1], d[1] * s + e[1] * h[0] + f[1] * h[1] - .02, d[2] * s + e[2] * h[0] + f[2] * h[1]], d, 3.0, .061, 9, 0); }) }; }
    function apart() { var p = [], i, g; for (i = 0; i < 15; i++) { g = i * 2.4 + rnd() * .5; p.push(straight([(i % 6 - 2.5) * .40 + mixr(-.1, .1), (Math.floor(i / 6) - 1) * .34 + mixr(-.08, .08), mixr(-.55, .25)], [C(g), I(g) * .75, mixr(-.22, .22)], mixr(1.7, 2.7), mixr(.028, .042), 9, .10)); } return { tilt: 0, a: 0, parts: p }; }
    function thread() { return { tilt: .05, a: 0, parts: hexpack(2, .205).map(function (h) { var r = Math.hypot(h[0], h[1]), g0 = Math.atan2(h[1], h[0]); return tubeOn(function (u) { var g = g0 + u * 2.9, x = (u - .5) * 3.1; return [x, r * C(g) + x * .13, r * I(g)]; }, 3.2, .088, 10); }) }; }
    function battery() {
      var B = [[-.78, -.10, -.10, .40], [-.06, .12, -.22, .42], [.66, -.14, -.06, .41], [.22, -.52, .12, .34], [-.36, -.56, .10, .33], [1.22, .26, -.30, .36], [-1.28, .30, -.35, .36]], p = B.map(function (b) { return ball(b, b[3], 1.0); }), i;
      for (i = 0; i < 20; i++) (function () {
        var s = [mixr(-1.45, -.1), mixr(-.55, .5)], e = [s[0] + mixr(1.2, 2.0), s[1] + mixr(-.6, .6)], R = .0155, k = mixr(.02, .06), ph = rnd() * 6;
        p.push(tubeOn(function (u) { var x = s[0] + (e[0] - s[0]) * u, y = s[1] + (e[1] - s[1]) * u + k * I(u * 6 + ph), z = -.12; B.forEach(function (b) { var dx = x - b[0], dy = y - b[1], q = (b[3] + R * 1.3) * (b[3] + R * 1.3) - dx * dx - dy * dy; if (q > 0) z = Math.max(z, b[2] + Math.sqrt(q)); }); return [x, y, z]; }, 2.0, R, 6, 1.5));
      })();
      return { tilt: 0, a: 0, parts: p };
    }
    function film() { var p = [], i, g; for (i = 0; i < 64; i++) { g = rnd() * TAU; p.push(straight([mixr(-1.5, 1.5), mixr(-.035, .035), mixr(-1.5, .75)], [C(g), 0, I(g)], mixr(1.5, 2.9), .0165, 6, .10, 1.25)); } return { tilt: .62, a: 0, parts: p }; }
    function hybrid() {
      var nx = 30, ny = 11, WX = 3.1, WZ = WX * ny * 3 / (nx * 1.732), h = function (x, z) { return -.14 + .060 * I(x * 3.1 + 1) * C(z * 3.3) + .03 * I(x * 6 - z * 4); };
      function put(x, z, l) { var m = norm([h(x - .02, z) - h(x + .02, z), .04, h(x, z - .02) - h(x, z + .02)]); return [x, h(x, z), z, l, m]; }
      var p = [{ w: nx * ny * 2.6, area: 1.6, dot: function () { var q = comb(nx, ny); return put(q[0] * WX, q[1] * WZ - .25, q[2] === 1 ? .95 : .5); }, solid: function () { return put((rnd() - .5) * WX, (rnd() - .5) * WZ - .25, 0); } }];
      [[-.55, -.25, .55], [.15, .22, -.16], [.55, -.35, .42], [-.1, -.72, .06]].forEach(function (t) { var R = .046, L = 2.3; p.push(tubeOn(function (u) { var x = t[0] + (u - .5) * L * C(t[2]), z = t[1] + (u - .5) * L * I(t[2]); return [x, h(x, z) + R + .015, z]; }, L, R, 10, 1.1)); });
      return { tilt: .60, a: 0, parts: p };
    }
    function forest() { var p = [], i, j; for (i = 0; i < 13; i++) for (j = 0; j < 4; j++) (function (x, z, a, b) { p.push(tubeOn(function (u) { return [x + .035 * I(u * 5 + a), (u - .5) * 1.12, z + .03 * I(u * 4 + b)]; }, 1.15, .044, 9, [.16, .32, .62, 1.1][j])); })((i - 6) * .205 + (j % 2) * .10 + mixr(-.03, .03), (j - 2.6) * .26 + mixr(-.03, .03), rnd() * 6, rnd() * 6); return { tilt: .16, a: 0, parts: p }; }
    function felt() { var p = [], i, g; for (i = 0; i < 60; i++) { g = rnd() * TAU; p.push(straight([mixr(-1.35, 1.35), mixr(-.65, .65), -.75 * i / 60 + .22], [C(g), I(g), mixr(-.06, .06)], mixr(2.0, 3.2), .027, 8, .10, 1.15 * Math.pow(1 - i / 60, 1.5) + .10)); } return { tilt: 0, a: 0, parts: p }; }

    function picture(sc) {
      var ca = C(sc.a), sa = I(sc.a), cb = C(sc.tilt), sb = I(sc.tilt), FX = 22, GW = 420, GH = 220, Z = new Float32Array(GW * GH).fill(-99), P = sc.parts, w = 0, ar = 0, W1 = P.map(function (p) { return w += p.w; }), A1 = P.map(function (p) { return ar += p.area; }), i, out = [], tries = 0;
      function pick(a, t) { var r = rnd() * t, lo = 0, hi = a.length - 1; while (lo < hi) { var m = (lo + hi) >> 1; if (a[m] < r) lo = m + 1; else hi = m; } return P[lo]; }
      function view(v) { var x = v[0] * ca + v[2] * sa, z = v[2] * ca - v[0] * sa; return [x, v[1] * cb - z * sb, z * cb + v[1] * sb]; }
      function cell(q) { var k = 30 / (30 - q[2] * FX), x = Math.floor((q[0] * k / 2.7 + .5) * GW), y = Math.floor((q[1] * k / 1.41 + .5) * GH); return x < 0 || y < 0 || x >= GW || y >= GH ? -1 : y * GW + x; }
      for (i = 0; i < 420000; i++) { var q = view(pick(A1, ar).solid()), c = cell(q); if (c >= 0 && q[2] > Z[c]) Z[c] = q[2]; }
      while (out.length < N && tries++ < N * 14) {
        var d = pick(W1, w).dot(), v = view(d), c2 = cell(v); if (c2 < 0 || v[2] < Z[c2] - .020) continue;
        var m = view(d[4]), li = .05 + 1.10 * Math.pow(Math.max(0, m[2] * .74 + m[1] * .56), 1.7); out.push([d[0], d[1], d[2], Math.min(1.15, d[3] * li * (.62 + .55 * cl(v[2] + .6, 0, 1)) * 1.25)]);
      }
      return out;
    }
    var LIST = [["One nanotube", "A single sheet of carbon, closed into a tube", one, "one"],
      ["A bundle", "Nanotubes hold on to each other", bundle, "bundle"],
      ["Separated", "In a dispersion, every tube stands alone", apart, "apart"],
      ["Side by side", "Drawn together into a fibre", thread, "thread"],
      ["A web over the particles", "Inside a battery electrode", battery, "battery"],
      ["A thin network", "Inside a conductive film", film, "film"],
      ["On a sheet of graphene", "A hybrid of tubes and sheets", hybrid, "hybrid"],
      ["Upright", "Carrying heat from one side to the other", forest, "forest"],
      ["A dense felt", "Shielding, in development", felt, "felt"]];

    return { LIST: LIST, build: function (key) {
      var f = LIST.filter(function (q) { return q[3] === key; })[0] || LIST[2], sc = f[2](), p = picture(sc), a = new Float32Array(N * 4), i, j, q;
      for (i = p.length - 1; i > 0; i--) { j = Math.floor(rnd() * (i + 1)); q = p[i]; p[i] = p[j]; p[j] = q; }
      for (i = 0; i < N; i++) a.set(p[i % p.length], i * 4);
      return { d: a, a: sc.a, tilt: sc.tilt };
    } };
  }
  /* pictures are worked out beside the page, so scrolling and the moving dots never wait for them */
  function pictures(K, N, keys, done) {
    function here() { var i = 0; (function next() { if (i < keys.length) { done(keys[i], K.build(keys[i])); i++; window.setTimeout(next, 300); } })(); }
    try {
      var url = URL.createObjectURL(new Blob(["var kit=" + kit.toString() + ";onmessage=function(e){var K=kit(e.data.N);e.data.keys.forEach(function(k){var r=K.build(k);r.key=k;postMessage(r,[r.d.buffer]);});close();};"], { type: "text/javascript" })), w = new Worker(url), got = 0;
      w.onmessage = function (e) { got++; done(e.data.key, e.data); if (got === keys.length) URL.revokeObjectURL(url); };
      w.onerror = function () { if (!got) here(); };
      w.postMessage({ N: N, keys: keys });
    } catch (err) { here(); }
  }

  /* ---------- particles with weight, springs and a wind: the logo, the nine views, or one of them ---------- */
  function sim(el, mode) {
    var N = PHONE ? 24000 : mode === "logo" ? 62000 : 84000, C = Math.cos, I = Math.sin, foot = document.querySelector(".hc-footer"), cap = null;
    var W = PHONE ? 1600 : 2400, H = Math.round(W * 3209 / 6004);
    function logo(d) {
      var on = function (x, y) { return d[(y * W + x) * 4 + 3] > 120; }, area = 0, p = [], x, y, u, v, row = 0, sp;
      for (y = 8; y < H - 8; y += 2) for (x = 8; x < W - 8; x += 2) if (on(x, y)) area += 4;
      sp = Math.sqrt(area / N / .866) * 1.003;
      for (v = 8; v < H - 8; v += sp * .866, row++) for (u = 8 + (row % 2) * sp / 2; u < W - 8; u += sp) if (on(Math.round(u), Math.round(v))) p.push([(u + (rnd() - .5) * sp * .35 - W / 2) / (W / 2), (H / 2 - v - (rnd() - .5) * sp * .35) / (W / 2), 0, .86]);
      return p;
    }
    var K = kit(N), LIST = K.LIST;

    /* a real particle simulation: every dot has a place, a speed and a spring to its target; a wind field carries whatever is loose */
    var vs = "attribute vec3 p,w; attribute vec2 l; uniform float lag,fade; uniform vec3 m[3];\n" +
      "void main(){ float sp=length(w); vec3 q=p-w*lag; float a=lag>0.?fade*smoothstep(3.,14.,sp):1.; float f=.74+.38*step(.35,fract(l.y*19.7+floor(t*9.+l.y*9.)*.37)); put(q,"+(mode === "logo" ? ".60" : ".80")+"+.24*l.y,vec3(l.x*f*a)); }";
    stage(el, vs, function (o) {
      var gl = o.gl, S = null, at = 0, clock = 0, phase = 2, shown = -1, i;
      var blank = { d: new Float32Array(N * 4), k: 0, hold: 1 };
      var P = new Float32Array(N * 3), V = new Float32Array(N * 3), Z = new Float32Array(N * 2), R = new Float32Array(N), Q = new Float32Array(N), free = new Float32Array(N), bP = gl.createBuffer(), bV = gl.createBuffer(), bZ = gl.createBuffer();
      for (i = 0; i < N; i++) { R[i] = rnd(); Q[i] = rnd(); P[i * 3] = (rnd() - .5) * 64; P[i * 3 + 1] = (rnd() - .5) * 28; P[i * 3 + 2] = (rnd() - .5) * 10; Z[i * 2 + 1] = rnd(); }
      function load(p) { var a = new Float32Array(N * 4), i, j, q; for (i = p.length - 1; i > 0; i--) { j = Math.floor(rnd() * (i + 1)); q = p[i]; p[i] = p[j]; p[j] = q; } for (i = 0; i < N; i++) a.set(p[i % p.length], i * 4); return a; }
      if (mode === "logo") fetch("/logo-mono.svg").then(function (q) { return q.text(); }).then(function (svg) {
        var doc = new DOMParser().parseFromString(svg, "image/svg+xml"); doc.documentElement.setAttribute("width", W); doc.documentElement.setAttribute("height", H);
        var im = new Image(); im.onload = function () {
          var c = document.createElement("canvas"), g = c.getContext("2d"); c.width = W; c.height = H; g.drawImage(im, 0, 0, W, H);
          S = [{ d: load(logo(g.getImageData(0, 0, W, H).data)), k: 0, hold: 7.5 }];
        };
        im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(doc));
      }).catch(function () {});
      else if (mode === "view") pictures(K, N, [el.getAttribute("data-view")], function (key, q) { S = [{ d: q.d, a0: q.a, tilt: q.tilt, k: 1, hold: 1e9 }]; });
      else {
        cap = document.createElement("div"); cap.className = "hx-cap"; cap.innerHTML = "<b></b><span></span><i></i>"; el.appendChild(cap);
        cap.lastChild.innerHTML = LIST.map(function () { return "<u></u>"; }).join("");
        pictures(K, N, LIST.map(function (f) { return f[3]; }), function (key, q) {
          var f = LIST.filter(function (f) { return f[3] === key; })[0];
          (S = S || []).push({ d: q.d, a0: q.a, tilt: q.tilt, k: 1, hold: 4.2, name: f[0], what: f[1] });
        });
      }
      /* the wind: a steady drift to the right in gusts, with eddies rolling along in it */
      var GX = 56, GY = 30, GU = new Float32Array(GX * GY), GV = new Float32Array(GX * GY);
      function wind(t, X, Y) {
        var gust = 9 + 5 * Math.sin(t * .9) + 2.5 * Math.sin(t * 2.3 + 1);
        for (var j = 0, k = 0; j < GY; j++) for (var i = 0; i < GX; i++, k++) {
          var x = (i / (GX - 1) * 2 - 1) * X, y = (j / (GY - 1) * 2 - 1) * Y, a = x * .17 - t * 1.5, b = y * .30 + .7 * Math.sin(t * .4), c = x * .36 - t * 2.9 + y * .30, d = x * .85 - t * 5.2 - y * .75;
          GU[k] = gust * (.80 + .12 * Math.sin(x * .10 - t * 1.7)) - 8.0 * Math.sin(a) * Math.sin(b) + 2.4 * Math.cos(c) - 1.5 * Math.cos(d);
          GV[k] = -4.53 * Math.cos(a) * Math.cos(b) - 2.88 * Math.cos(c) - 1.7 * Math.cos(d);
        }
      }
      return function (dt) {
        if (mode === "logo" && foot) { var full = el.offsetHeight + foot.offsetHeight; if (o.full !== full) { o.full = full; gl.canvas.style.height = full + "px"; } }
        var wait = !S, t = o.t, X = o.hw * 1.18, Y = o.hh * 1.25; clock += dt; wind(t, X, Y); if (wait) clock = 0;                  /* until the first picture is ready the dots blow about loose */
        /* phase 0: the shape stands. 1: the wind takes it. 2: the next one gathers */
        var s = wait ? blank : S[at];
        if (wait) phase = 2; else if (phase === 0 && clock > s.hold) { phase = 1; clock = 0; }
        else if (phase === 1 && clock > 1.9) { phase = 2; clock = 0; at = (at + 1) % S.length; s = S[at]; s.a = s.a0 || 0; }
        else if (phase === 2 && clock > 1.7) { phase = 0; clock = 0; }
        s.a = (s.a0 || 0) + (s.k ? .16 * Math.sin(t * .45) : 0);
        var now = wait ? -2 : phase === 0 || phase === 2 && clock > .6 ? at : -2;
        if (cap && now !== shown) { shown = now; var z = S && S[now]; cap.className = z ? "hx-cap is-on" : "hx-cap"; if (z) { cap.children[0].textContent = z.name; cap.children[1].textContent = z.what; Array.prototype.forEach.call(cap.lastChild.children, function (e, i) { e.className = i === now ? "is-on" : ""; }); } }
        var sc = Math.min(o.hw * .86, 25), f = s.k ? Math.max(sc * .90, o.hw * .86) : Math.min(o.hw * .66, o.hh * .70), oy = s.k ? 0 : o.hh * .40, ca = C(s.a), sa = I(s.a), cb = C(s.tilt || 0), sb = I(s.tilt || 0), D = s.d, k3 = s.k, damp = Math.exp(-dt * 4.4), m = o.trail[0], ms = m[2], sx = (GX - 1) / (2 * X), sy = (GY - 1) / (2 * Y), shed = dt * (k3 ? .020 : .012);
        for (var i = 0; i < N; i++) {
          var j = i * 3, q = i * 4, x = P[j], y = P[j + 1], z = P[j + 2], vx = V[j], vy = V[j + 1], vz = V[j + 2];
          var gi = cl(Math.round((x + X) * sx), 0, GX - 1) + GX * cl(Math.round((y + Y) * sy), 0, GY - 1), wx = GU[gi] * (.7 + .6 * R[i]), wy = GV[gi] * (.7 + .6 * R[i]);
          var hx = D[q], hy = D[q + 1], hz = D[q + 2], li = D[q + 3];
          if (k3) { var rx = hx * ca + hz * sa, rz = hz * ca - hx * sa; hx = rx; hz = rz * cb + hy * sb; hy = hy * cb - rz * sb; }
          /* the wind starts at the downwind side and eats its way back; the next shape fills in from the side the wind comes from */
          var home = phase === 0 || (phase === 1 ? clock < (.5 - D[q] * .5) * .9 + Q[i] * .45 : clock > (.5 + D[q] * .5) * .45 + Q[i] * .55);
          if (wait || R[i] > .955) home = false;
          if (home && phase === 0 && free[i] <= 0 && rnd() < shed) free[i] = .7 + rnd() * 1.5; if (free[i] > 0) { free[i] -= dt; home = false; }
          if (home) {
            var K = 24, fl = (k3 ? .42 : .36) * (.94 + .12 * R[i]), ux = GU[gi] - 9, uy = GV[gi];                                        /* standing shapes still flutter as the gusts pass */
            vx = (vx + ((hx * f - x) * K + ux * fl) * dt) * damp; vy = (vy + ((hy * f + oy - y) * K + uy * fl) * dt) * damp; vz = (vz + (hz * f - z) * K * dt) * damp;
          } else { var e = Math.min(1, dt * (2.6 + 2.4 * R[i])); vx += (wx * 1.5 - vx) * e; vy += (wy * 1.35 - vy) * e; vz += ((R[i] - .5) * 12 - z) * dt * 1.5; vz *= 1 - dt; li = .34 * (mode === "logo" ? .35 + .65 * cl((y + o.hh * .35) / (o.hh * .5), 0, 1) : 1); }
          if (ms > .02) { var dx = x - o.x, dy = y - o.y, dd = dx * dx + dy * dy; if (dd < 18) { var g = (18 - dd) * 8 * ms * dt / (Math.sqrt(dd) + .4); vx += dx * g; vy += dy * g; } }
          x += vx * dt; y += vy * dt; z += vz * dt;
          if (!home && x > X) { x -= 2 * X; y = (rnd() * 2 - 1) * Y; } else if (!home && x < -X) x = -X; if (!home) { if (y > Y) y -= 2 * Y; else if (y < -Y) y += 2 * Y; }
          P[j] = x; P[j + 1] = y; P[j + 2] = z; V[j] = vx; V[j + 1] = vy; V[j + 2] = vz; Z[i * 2] += (li - Z[i * 2]) * Math.min(1, dt * 7);
        }
        [[bP, P, "p", 3], [bV, V, "w", 3], [bZ, Z, "l", 2]].forEach(function (b) { gl.bindBuffer(gl.ARRAY_BUFFER, b[0]); gl.bufferData(gl.ARRAY_BUFFER, b[1], gl.DYNAMIC_DRAW); o.attr(b[2], b[0], b[3]); });
        /* what moves fast leaves a short streak, so the flow of the wind can be seen */
        [[0, 1], [.010, .55], [.020, .36], [.031, .22], [.043, .12]].forEach(function (g) { gl.uniform1f(o.u("lag"), g[0]); gl.uniform1f(o.u("fade"), g[1]); o.pass(N, 1, 1); });
      };
    });
  }

  /* ---------- the network ---------- */
  function network(el) {
    var note = document.createElement("p"), lab = document.createElement("label"), range = document.createElement("input"); note.className = "hx-note"; note.setAttribute("role", "status"); lab.className = "hx-range"; lab.textContent = "How many tubes"; range.type = "range"; lab.appendChild(range); el.appendChild(note); el.appendChild(lab);
    var MAX = PHONE ? 360 : 1000, BACK = PHONE ? 120 : 420, M = PHONE ? 56 : 80, X = 5000, SP = 21, use = 0, i;
    range.min = PHONE ? 30 : 70; range.max = MAX; range.value = MAX * .85;
    var vs = "attribute vec4 a; attribute vec3 e; uniform vec3 at,m[3]; uniform float use;\n" +
      /* one shared motion moves the whole web, so tubes that touch stay touching */
      "vec3 sway(vec2 p){ return vec3(.55*sin(p.y*.33+t*.35)+.22*sin(p.y*.9-t*.5), .60*sin(p.x*.27-t*.3)+.22*cos(p.x*.8+t*.45), 2.2*sin(p.x*.13+p.y*.2+t*.4)); }\n" +
      "void main(){ float id=a.z, kind=a.w; float on=1.-smoothstep(use-12.,use+12.,id); bool back=kind>1.5, node=kind>.5&&!back; if(back)on=1.;\n" +
      " vec3 p=vec3(a.xy,back?-9.:0.); p+=sway(a.xy+(back?vec2(9.,4.):vec2(0.))); float hov=0.;\n" +
      " for(int i=0;i<3;i++){ vec2 d=p.xy-m[i].xy; float g=exp(-dot(d,d)/11.)*m[i].z; p.xy+=d*g*.16; p.z+=g*1.6; hov+=g; }\n" +
      " p.z-=(1.-on)*7.; float hot=0.,tail=0.; vec3 age=(vec3(t)-at)*" + SP + ".-e;\n" +
      " for(int i=0;i<3;i++){ float q=i==0?age.x:i==1?age.y:age.z; if(q>0.&&q<230.){ hot+=exp(-q*.42); tail+=exp(-q*.038); } }\n" +
      " float base=back?.07:node?.16:.15+.05*sin(id*3.7); vec3 c=vec3(base)+vec3(.16)*hov*(back?.2:1.);\n" +
      " c+=tint(.02+.30*min(tail,1.))*min(tail,1.4)*.62+tint(.55+.45*min(hot,1.))*min(hot,1.3)*1.15; c+=tint(.12)*hov*.22*(back?0.:1.);\n" +
      " float s=node?(.9+2.6*min(hot,1.)+.7*tail):(back?.7:.82+.55*min(hot,1.)); if(big>1.)c*=.10+1.5*hot+.55*tail;\n" +
      " put(p,s,c*on); }";
    stage(el, vs, function (o) {
      var gl = o.gl, T = [], NB, V, C = 0, E, be, ba, own = [], slot = 0, at = [-99, -99, -99], next = .6, wide = 0, lastFire = -9, want = 0;
      for (i = 0; i < MAX; i++) { var g = rnd() * TAU; T.push({ x: rnd() * 2.16 - 1.08, y: rnd() * 2.2 - 1.1, c: Math.cos(g), s: Math.sin(g), L: 3.6 + rnd() * 4.6 }); }
      function link() {
        wide = o.hw; NB = T.map(function () { return []; }); var v = []; own = [];
        T.forEach(function (b, n) { b.X = b.x * o.hw; b.Y = b.y * o.hh; for (var j = 0; j < M; j++) { var u = (j / (M - 1) - .5) * b.L; v.push(b.X + b.c * u, b.Y + b.s * u, n, 0); own.push(n, u); } });
        for (var i = 0; i < MAX; i++) for (var j = i + 1; j < MAX; j++) { var a = T[i], b = T[j], x = b.X - a.X, y = b.Y - a.Y; if (x * x + y * y > 70) continue; var D = a.c * b.s - a.s * b.c; if (Math.abs(D) < .06) continue; var u = (x * b.s - y * b.c) / D, w = (x * a.s - y * a.c) / D; if (Math.abs(u) < a.L / 2 && Math.abs(w) < b.L / 2) { NB[i].push([j, u, w]); NB[j].push([i, w, u]); if (own.length / 2 < MAX * M + X) { v.push(a.X + a.c * u, a.Y + a.s * u, j, 1); own.push(i, u); } } }
        for (i = 0; i < BACK; i++) { var g = rnd() * TAU, L = 5 + rnd() * 7, cx = (rnd() * 2.8 - 1.4) * o.hw, cy = (rnd() * 2.8 - 1.4) * o.hh; for (j = 0; j < 60; j++) { var q = (j / 59 - .5) * L; v.push(cx + Math.cos(g) * q, cy + Math.sin(g) * q, 0, 2); own.push(-1, 0); } }
        /* shuffled, so that every sixth dot is a fair sample for the glow */
        C = own.length / 2; var ord = new Uint32Array(C); for (i = 0; i < C; i++) ord[i] = i; for (i = C - 1; i > 0; i--) { var r = Math.floor(rnd() * (i + 1)), z = ord[i]; ord[i] = ord[r]; ord[r] = z; }
        V = new Float32Array(C * 4); var O = new Float32Array(C * 2); for (i = 0; i < C; i++) { for (j = 0; j < 4; j++) V[i * 4 + j] = v[ord[i] * 4 + j]; O[i * 2] = own[ord[i] * 2]; O[i * 2 + 1] = own[ord[i] * 2 + 1]; } own = O;
        E = new Float32Array(C * 3).fill(1e6); ba = o.buf(V); be = o.buf(E, true);
      }
      function near(x, y) { var n = 0, m = 1e9, uu = 0, lim = +range.value; for (var i = 0; i < lim; i++) { var b = T[i], dx = x - b.X, dy = y - b.Y, u = cl(dx * b.c + dy * b.s, -b.L / 2, b.L / 2), d = Math.hypot(dx - b.c * u, dy - b.s * u); if (d < m) { m = d; n = i; uu = u; } } return [n, uu]; }
      function fire(s, judge) {
        var lim = +range.value, H = [[0, s[0], s[1]]], hit = {}, lo = 1e9, hi = -1e9;
        function push(q) { var i = H.push(q) - 1; while (i > 0) { var p = (i - 1) >> 1; if (H[p][0] <= H[i][0]) break; var z = H[p]; H[p] = H[i]; H[i] = z; i = p; } }
        function pop() { var r = H[0], l = H.pop(); if (H.length) { H[0] = l; var i = 0; for (;;) { var c = i * 2 + 1; if (c >= H.length) break; if (c + 1 < H.length && H[c + 1][0] < H[c][0]) c++; if (H[i][0] <= H[c][0]) break; var z = H[c]; H[c] = H[i]; H[i] = z; i = c; } } return r; }
        while (H.length) { var c = pop(), n = c[1], h = hit[n]; if (h && h.length > 2) continue; if (!h) hit[n] = h = []; h.push([c[2], c[0]]); if (h.length > 1) continue; var b = T[n], ex = Math.abs(b.c) * b.L / 2; lo = Math.min(lo, b.X - ex); hi = Math.max(hi, b.X + ex); NB[n].forEach(function (e) { if (e[0] < lim && !(hit[e[0]] && hit[e[0]].length > 2)) push([c[0] + Math.abs(e[1] - c[2]), e[0], e[2]]); }); }
        for (var i = 0; i < C; i++) { var q = own[i * 2], w = 1e6; if (q >= 0 && hit[q]) hit[q].forEach(function (z) { var d = z[1] + Math.abs(own[i * 2 + 1] - z[0]); if (d < w) w = d; }); E[i * 3 + slot] = w; }
        gl.bindBuffer(gl.ARRAY_BUFFER, be); gl.bufferData(gl.ARRAY_BUFFER, E, gl.DYNAMIC_DRAW); at[slot] = o.t; slot = (slot + 1) % 3; lastFire = o.t;
        note.textContent = hi > o.hw * .94 && lo < -o.hw * .94 ? "Connected, edge to edge" : "The path breaks: too few tubes touch";
      }
      o.tap = function () { if (NB) { fire(near(o.x, o.y)); next = o.t + 5; } };
      range.addEventListener("input", function () { want = performance.now() + 160; next = o.t + 5; }); range.addEventListener("pointerdown", function (e) { e.stopPropagation(); });
      return function (dt) {
        if (Math.abs(o.hw - wide) > wide * .02 || !NB) link(); use += (+range.value - use) * Math.min(1, dt * 5);
        if (want && performance.now() > want) { want = 0; fire(near(-o.hw * .85, (rnd() - .5) * o.hh)); }
        if (o.t > next) { fire(near((rnd() * 1.7 - .85) * o.hw, (rnd() * 1.4 - .7) * o.hh)); next = o.t + 2.0; }
        gl.uniform3fv(o.u("at"), at); gl.uniform1f(o.u("use"), use + (use > MAX - 13 ? 30 : 0));
        [[1, 1], [4, 10]].forEach(function (q) { o.attr("a", ba, 4, q[0]); o.attr("e", be, 3, q[0]); o.pass(C, q[0], q[1]); });
      };
    });
  }

  var KINDS = { bundle: bundle, network: network, logo: function (e) { sim(e, "logo"); }, nano: function (e) { sim(e, "nano"); }, view: function (e) { sim(e, "view"); } };
  var soon = new IntersectionObserver(function (list) {
    list.forEach(function (e) { if (e.isIntersecting) { soon.unobserve(e.target); KINDS[e.target.getAttribute("data-scene")](e.target); } });
  }, { rootMargin: "500px" });
  Array.prototype.forEach.call(document.querySelectorAll("[data-scene]"), function (e) { if (KINDS[e.getAttribute("data-scene")]) soon.observe(e); });

  /* the menu bar takes the shade of whatever is under it */
  var head = $(".hc-header"), darks = document.querySelectorAll(".hx-dark, .hx-night, .hc-ap-stage, .hc-closing, .hc-footer");
  function shade() {
    var y = head.getBoundingClientRect().bottom + 2;
    head.classList.toggle("is-dark", Array.prototype.some.call(darks, function (d) { var r = d.getBoundingClientRect(); return r.top <= y && r.bottom > y; }));
  }
  if (head) {
    window.addEventListener("scroll", shade, { passive: true });
    window.addEventListener("resize", shade);
    if (window.ResizeObserver) new ResizeObserver(shade).observe(document.body);
    shade();
  }
})();
