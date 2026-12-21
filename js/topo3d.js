/* Topologi tree (depth 3, fanout 2) dalam 3D: data plane di bawah, controller di control plane di atas.
   Mode: "ambient" (lalu lintas acak), "path" (aliran hX -> h1), "setup" (paket pertama + PACKET_IN per switch). */
(function () {
  "use strict";
  var POS = { s1: [0, -4.2], s2: [-5, -0.8], s5: [5, -0.8], s3: [-7.5, 2.6], s4: [-2.5, 2.6], s6: [2.5, 2.6], s7: [7.5, 2.6],
    h1: [-8.75, 6.4], h2: [-6.25, 6.4], h3: [-3.75, 6.4], h4: [-1.25, 6.4], h5: [1.25, 6.4], h6: [3.75, 6.4], h7: [6.25, 6.4], h8: [8.75, 6.4] };
  var UP = { s2: "s1", s5: "s1", s3: "s2", s4: "s2", s6: "s5", s7: "s5", h1: "s3", h2: "s3", h3: "s4", h4: "s4", h5: "s6", h6: "s6", h7: "s7", h8: "s7" };
  var SW = ["s1", "s2", "s5", "s3", "s4", "s6", "s7"];
  var CTRL_Y = 6.2;

  function chain(n) { var c = [n]; while (UP[n]) { n = UP[n]; c.push(n); } return c; }
  function route(a, b) {
    var A = chain(a), B = chain(b), lca = A.find(function (x) { return B.indexOf(x) >= 0; });
    return A.slice(0, A.indexOf(lca) + 1).concat(B.slice(0, B.indexOf(lca)).reverse());
  }
  window.TopoRoute = route;

  function label(T, text, opt) {
    opt = opt || {};
    var c = document.createElement("canvas"), x = c.getContext("2d"), fs = 44, pad = 22;
    x.font = "700 " + fs + "px Inter, sans-serif";
    var w = Math.ceil(x.measureText(text).width) + pad * 2, h = fs + pad * 1.2;
    c.width = w; c.height = h;
    x.font = "700 " + fs + "px Inter, sans-serif";
    x.fillStyle = opt.bg || "rgba(255,255,255,.9)";
    var r = h / 2; x.beginPath(); x.moveTo(r, 0); x.arcTo(w, 0, w, h, r); x.arcTo(w, h, 0, h, r); x.arcTo(0, h, 0, 0, r); x.arcTo(0, 0, w, 0, r); x.fill();
    x.fillStyle = opt.color || "#1d1d1f"; x.textBaseline = "middle"; x.fillText(text, pad, h / 2 + 2);
    var tex = new T.CanvasTexture(c); tex.anisotropy = 4;
    var s = new T.Sprite(new T.SpriteMaterial({ map: tex, depthTest: false, transparent: true }));
    var k = (opt.size || 0.55) / fs * 1.0; s.scale.set(w * k, h * k, 1); s.renderOrder = 10;
    return s;
  }

  function Topo3D(canvas, opt) {
    var T = window.THREE; this.ok = false;
    if (!T) return;
    try { this.r = new T.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true }); } catch (e) { return; }
    this.ok = true; this.T = T; this.opt = opt = opt || {};
    this.accent = new T.Color(opt.accent || "#0a84ff");
    this.ctrlColor = new T.Color(opt.ctrlColor || opt.accent || "#0a84ff");
    var r = this.r; r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    var sc = this.scene = new T.Scene();
    this.cam = new T.PerspectiveCamera(opt.fov || 34, 1, 0.1, 200);
    this.az = opt.az || 0; this.el = opt.el || 0.62; this.dist = opt.dist || 30; this.drag = 0;
    sc.add(new T.HemisphereLight(0xffffff, 0xb8c4e0, 0.95));
    var d = new T.DirectionalLight(0xffffff, 0.75); d.position.set(6, 14, 10); sc.add(d);

    /* planes */
    var dp = new T.Mesh(new T.PlaneGeometry(24, 16), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, depthWrite: false }));
    dp.rotation.x = -Math.PI / 2; dp.position.set(0, -0.36, 1.2); sc.add(dp);
    var g = new T.GridHelper(24, 24, 0x9fb0d6, 0xc9d3ea); g.position.set(0, -0.34, 1.2); g.material.transparent = true; g.material.opacity = 0.45; sc.add(g);
    var cp = new T.Mesh(new T.PlaneGeometry(24, 9), new T.MeshBasicMaterial({ color: this.ctrlColor, transparent: true, opacity: 0.06, depthWrite: false, side: T.DoubleSide }));
    cp.rotation.x = -Math.PI / 2; cp.position.set(0, CTRL_Y, -2.2); sc.add(cp);
    var cpe = new T.LineSegments(new T.EdgesGeometry(cp.geometry), new T.LineBasicMaterial({ color: this.ctrlColor, transparent: true, opacity: 0.35 }));
    cpe.rotation.copy(cp.rotation); cpe.position.copy(cp.position); sc.add(cpe);
    if (opt.planeLabels !== false) {
      var l1 = label(T, "Control plane", { color: "#" + this.ctrlColor.getHexString(), size: 0.5 }); l1.position.set(-9.6, CTRL_Y + 0.2, -6.2); sc.add(l1);
      var l2 = label(T, "Data plane", { color: "#46464c", size: 0.5 }); l2.position.set(-9.8, 0.2, -5.6); sc.add(l2);
    }

    /* controller */
    var ctrl = this.ctrl = new T.Group(); ctrl.position.set(0, CTRL_Y + 0.9, -2.2);
    this.core = new T.Mesh(new T.IcosahedronGeometry(0.95, 1), new T.MeshStandardMaterial({ color: this.ctrlColor, emissive: this.ctrlColor, emissiveIntensity: 0.35, roughness: 0.3, metalness: 0.2, flatShading: true }));
    ctrl.add(this.core);
    this.ring = new T.Mesh(new T.TorusGeometry(1.55, 0.05, 12, 64), new T.MeshBasicMaterial({ color: this.ctrlColor, transparent: true, opacity: 0.6 }));
    this.ring.rotation.x = Math.PI / 2.3; ctrl.add(this.ring);
    var cl = label(T, opt.ctrlName || "c0 · POX", { color: "#" + this.ctrlColor.getHexString(), size: 0.62 }); cl.position.set(0, 1.9, 0); ctrl.add(cl);
    sc.add(ctrl);

    /* nodes */
    this.node = {}; this.mats = {};
    var self = this;
    SW.forEach(function (s) {
      var p = POS[s], grp = new T.Group(); grp.position.set(p[0], 0, p[1]);
      var m = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35, metalness: 0.08, emissive: self.accent, emissiveIntensity: 0 });
      var b = new T.Mesh(new T.BoxGeometry(2.1, 0.62, 1.25), m); grp.add(b);
      var stripe = new T.Mesh(new T.BoxGeometry(2.12, 0.08, 1.27), new T.MeshStandardMaterial({ color: 0x8e9ab4, roughness: 0.5 })); stripe.position.y = 0.33; grp.add(stripe);
      for (var i = 0; i < 4; i++) { var led = new T.Mesh(new T.BoxGeometry(0.16, 0.1, 0.04), new T.MeshBasicMaterial({ color: 0x34c759 })); led.position.set(-0.6 + i * 0.4, 0.02, 0.64); grp.add(led); }
      var lb = label(T, s, { size: 0.5 }); lb.position.set(0, 1.05, 0); grp.add(lb);
      sc.add(grp); self.node[s] = grp; self.mats[s] = { m: m, stripe: stripe.material };
    });
    for (var h = 1; h <= 8; h++) (function (n) {
      var p = POS[n], grp = new T.Group(); grp.position.set(p[0], 0, p[1]);
      var srv = n === "h1";
      var m = new T.MeshStandardMaterial({ color: srv ? 0x2c2c30 : 0xf2f4f8, roughness: 0.4, emissive: self.accent, emissiveIntensity: 0 });
      if (srv) { var tower = new T.Mesh(new T.BoxGeometry(0.9, 1.4, 0.9), m); tower.position.y = 0.38; grp.add(tower);
        for (var i = 0; i < 3; i++) { var sl = new T.Mesh(new T.BoxGeometry(0.7, 0.06, 0.02), new T.MeshBasicMaterial({ color: 0x64d2ff })); sl.position.set(0, 0.1 + i * 0.32, 0.46); grp.add(sl); } }
      else { var scr = new T.Mesh(new T.BoxGeometry(1.1, 0.72, 0.1), m); scr.position.y = 0.55; grp.add(scr);
        var face = new T.Mesh(new T.PlaneGeometry(0.96, 0.58), new T.MeshBasicMaterial({ color: 0x1d2a44 })); face.position.set(0, 0.55, 0.056); grp.add(face);
        var st = new T.Mesh(new T.BoxGeometry(0.12, 0.32, 0.12), new T.MeshStandardMaterial({ color: 0xb8bfcc })); st.position.y = 0.05; grp.add(st); }
      var lb = label(T, srv ? "h1 · server" : n, { size: 0.46, bg: srv ? "rgba(29,29,31,.88)" : undefined, color: srv ? "#fff" : undefined }); lb.position.set(0, srv ? 1.55 : 1.4, 0); grp.add(lb);
      sc.add(grp); self.node[n] = grp; self.mats[n] = { m: m };
    })("h" + h);

    /* links */
    this.links = {};
    var up = new T.Vector3(0, 1, 0);
    Object.keys(UP).forEach(function (n) {
      var a = new T.Vector3(POS[n][0], 0.05, POS[n][1]), b = new T.Vector3(POS[UP[n]][0], 0.05, POS[UP[n]][1]);
      var len = a.distanceTo(b), mid = a.clone().add(b).multiplyScalar(0.5);
      var m = new T.MeshStandardMaterial({ color: 0xaeb6c8, roughness: 0.5, emissive: self.accent, emissiveIntensity: 0 });
      var t = new T.Mesh(new T.CylinderGeometry(0.07, 0.07, len, 10), m);
      t.position.copy(mid); t.quaternion.setFromUnitVectors(up, b.clone().sub(a).normalize()); sc.add(t);
      self.links[n] = { mesh: t, m: m };
    });
    /* control channels */
    this.chan = {};
    SW.forEach(function (s) {
      var a = new T.Vector3(POS[s][0], 0.4, POS[s][1]), b = ctrl.position.clone().add(new T.Vector3(0, -0.8, 0));
      var geo = new T.BufferGeometry().setFromPoints([a, b]);
      var l = new T.Line(geo, new T.LineDashedMaterial({ color: self.ctrlColor, dashSize: 0.25, gapSize: 0.22, transparent: true, opacity: 0.45 }));
      l.computeLineDistances(); sc.add(l); self.chan[s] = l;
    });

    this.pk = []; this.t = 0; this.last = 0; this.mode = "ambient"; this.host = "h8"; this.timer = 0; this.onEvent = opt.onEvent || null;
    this._bindDrag(canvas);
    var ro = new ResizeObserver(function () { self.resize(); }); ro.observe(canvas.parentNode); this.resize();
    this.setMode(opt.mode || "ambient", opt.host);
  }

  var P = Topo3D.prototype;
  P.resize = function () {
    var c = this.r.domElement, w = c.parentNode.clientWidth, h = c.parentNode.clientHeight;
    if (!w || !h) return; this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); this.render();
  };
  P._bindDrag = function (c) {
    var self = this, x0 = null;
    c.addEventListener("pointerdown", function (e) { x0 = e.clientX; c.setPointerCapture(e.pointerId); });
    c.addEventListener("pointermove", function (e) { if (x0 === null) return; self.drag += (e.clientX - x0) * 0.006; x0 = e.clientX; if (!self.running) self.render(); });
    c.addEventListener("pointerup", function () { x0 = null; });
  };
  P.pos = function (n, lift) {
    if (n === "ctrl") return this.ctrl.position.clone().add(new this.T.Vector3(0, -0.6, 0));
    return new this.T.Vector3(POS[n][0], lift === undefined ? (n[0] === "s" ? 0.45 : 0.6) : lift, POS[n][1]);
  };
  P.packet = function (pts, speed, color, done, size) {
    var T = this.T, m = new T.Mesh(new T.SphereGeometry(size || 0.2, 16, 12), new T.MeshBasicMaterial({ color: color }));
    var glow = new T.Mesh(new T.SphereGeometry((size || 0.2) * 2.1, 16, 12), new T.MeshBasicMaterial({ color: color, transparent: true, opacity: 0.22, depthWrite: false }));
    m.add(glow); m.position.copy(pts[0]); this.scene.add(m);
    this.pk.push({ m: m, pts: pts, i: 0, f: 0, v: speed, done: done });
  };
  P.clearPk = function () { var s = this.scene; this.pk.forEach(function (p) { s.remove(p.m); }); this.pk = []; };
  P.light = function (names, on) {
    var self = this;
    Object.keys(this.mats).forEach(function (n) { self.mats[n].m.emissiveIntensity = 0; if (self.mats[n].stripe) self.mats[n].stripe.color.set(0x8e9ab4); });
    Object.keys(this.links).forEach(function (n) { self.links[n].m.emissiveIntensity = 0; self.links[n].m.color.set(0xaeb6c8); });
    if (!on) return;
    names.forEach(function (n, i) {
      if (n[0] === "s") { self.mats[n].m.emissiveIntensity = 0.18; }
      if (i > 0) { var p = names[i - 1], child = UP[p] === n ? p : n; self.links[child].m.color.copy(self.accent); self.links[child].m.emissiveIntensity = 0.55; }
    });
  };
  P.install = function (s) { this.mats[s].stripe.color.copy(this.accent); this.mats[s].m.emissiveIntensity = 0.32; };
  P.ev = function (k, v) { if (this.onEvent) this.onEvent(k, v); };

  P.setMode = function (mode, host) {
    this.mode = mode; if (host) this.host = host; this.clearPk(); this.seq = 0; this.timer = 0;
    var r = mode === "ambient" ? [] : route(this.host, "h1");
    this.route = r; this.light(r, mode === "path");
    if (mode === "setup") this.startSetup();
    this.render();
  };
  P.ptsOf = function (names) { var self = this; return names.map(function (n) { return self.pos(n); }); };

  /* setup: the first packet stops at every switch, asks the controller, gets a flow, moves on */
  P.startSetup = function () {
    var self = this, r = this.route, T = this.T, col = 0xff9f0a, nIn = 0;
    this.light([], false); this.ev("reset", r.filter(function (n) { return n[0] === "s"; }).length);
    function hop(i) {
      if (self.mode !== "setup" || self.route !== r) return;
      if (i >= r.length - 1) { self.ev("arrived", nIn); follow(0); return; }
      self.packet([self.pos(r[i]), self.pos(r[i + 1])], 7, col, function () {
        var n = r[i + 1];
        if (n[0] !== "s") { hop(i + 1); return; }
        nIn++; self.ev("packet_in", { sw: n, n: nIn });
        self.packet([self.pos(n, 0.6), self.pos("ctrl")], 9, 0xbf5af2, function () {
          self.pulse = 1;
          self.packet([self.pos("ctrl"), self.pos(n, 0.6)], 9, 0x30d158, function () {
            self.install(n);
            var child = UP[r[i]] === n ? r[i] : n; self.links[child].m.color.copy(self.accent); self.links[child].m.emissiveIntensity = 0.55;
            self.ev("flow_mod", { sw: n, n: nIn });
            hop(i + 1);
          }, 0.16);
        }, 0.16);
      });
    }
    function follow(k) {
      if (self.mode !== "setup" || self.route !== r) return;
      if (k >= 6) { self.later(1800, function () { if (self.mode === "setup" && self.route === r) self.startSetup(); }); return; }
      self.packet(self.ptsOf(r), 14, col, null);
      self.later(380, function () { follow(k + 1); });
    }
    self.later(600, function () { hop(0); });
  };
  P.later = function (ms, fn) { (this.q = this.q || []).push({ at: this.t + ms / 1000, fn: fn }); };

  P.ambient = function () {
    var hs = ["h2", "h3", "h4", "h5", "h6", "h7", "h8"], a = hs[Math.floor(Math.random() * hs.length)];
    var names = Math.random() < 0.8 ? route(a, "h1") : route(a, hs[Math.floor(Math.random() * hs.length)]);
    if (names.length < 2) return;
    this.packet(this.ptsOf(names), 9, Math.random() < 0.5 ? this.accent.getHex() : 0xff9f0a, null, 0.17);
    if (Math.random() < 0.35) { var s = names[1]; this.packet([this.pos(s, 0.6), this.pos("ctrl")], 8, this.ctrlColor.getHex(), null, 0.12); }
  };

  P.step = function (dt) {
    this.t += dt; this.timer += dt;
    var self = this;
    if (this.q) { var due = this.q.filter(function (x) { return x.at <= self.t; }); this.q = this.q.filter(function (x) { return x.at > self.t; }); due.forEach(function (x) { x.fn(); }); }
    if (this.mode === "ambient" && this.timer > 0.45) { this.timer = 0; this.ambient(); }
    if (this.mode === "path" && this.timer > 0.42) { this.timer = 0; this.packet(this.ptsOf(this.route), 8, this.accent.getHex(), null); }
    for (var i = this.pk.length - 1; i >= 0; i--) {
      var p = this.pk[i], a = p.pts[p.i], b = p.pts[p.i + 1], L = a.distanceTo(b) || 0.001;
      p.f += p.v * dt / L;
      while (p.f >= 1 && p.i < p.pts.length - 2) { p.f -= 1; p.i++; a = p.pts[p.i]; b = p.pts[p.i + 1]; L = a.distanceTo(b) || 0.001; }
      if (p.f >= 1) { this.scene.remove(p.m); this.pk.splice(i, 1); if (p.done) p.done(); continue; }
      p.m.position.copy(a).lerp(b, p.f);
    }
    this.core.rotation.y += dt * 0.6; this.core.rotation.x += dt * 0.25;
    this.pulse = Math.max(0, (this.pulse || 0) - dt * 2.5);
    this.core.scale.setScalar(1 + this.pulse * 0.35); this.ring.scale.setScalar(1 + this.pulse * 0.5);
  };
  P.render = function () {
    var a = this.az + this.drag + (this.opt.sway === false ? 0 : Math.sin(this.t * 0.25) * 0.14);
    var c = this.cam, D = this.dist, tgt = this.opt.target || [0, 1.6, 0.8];
    c.position.set(tgt[0] + Math.sin(a) * D * Math.cos(this.el), tgt[1] + D * Math.sin(this.el), tgt[2] + Math.cos(a) * D * Math.cos(this.el));
    c.lookAt(tgt[0], tgt[1], tgt[2]);
    this.r.render(this.scene, c);
  };
  P.start = function () {
    if (!this.ok || this.running) return; this.running = true; var self = this; this.last = performance.now();
    var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    (function loop(now) {
      if (!self.running) return;
      var dt = Math.min(0.05, (now - self.last) / 1000); self.last = now;
      if (!still) self.step(dt); else if (!self._shown) { for (var i = 0; i < 90; i++) self.step(1 / 30); self._shown = 1; }
      self.render(); self.raf = requestAnimationFrame(loop);
    })(this.last);
  };
  P.stop = function () { this.running = false; cancelAnimationFrame(this.raf); };

  window.Topo3D = Topo3D;
})();
