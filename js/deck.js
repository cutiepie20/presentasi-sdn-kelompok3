(function () {
"use strict";
var $ = function (id) { return document.getElementById(id); };
var RM = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var TEAM = [
  { n: "Atilla Pramudya Nugroho", i: "AP", nim: "101072300039", job: "Kajian topologi, gambar topologi, Abstrak, Bagian I dan V, slide", ph: "assets/img/atilla.jpg", c: "#0a84ff", sl: "Slide 2–3", area: "a" },
  { n: "Hilal Hafizh Hidayat", i: "HH", nim: "101072300144", job: "Eksekusi Mininet dan POX, Wireshark, skrip dan olah data", ph: "assets/img/hilal.jpg", c: "#5e5ce6", sl: "Slide 4–5", area: "h" },
  { n: "Naufal Rafif", i: "NR", nim: "101072300126", job: "Pendamping eksekusi, pemeriksaan screenshot, Bagian III", ph: "assets/img/naufal.jpg", c: "#1f9d48", sl: "Slide 6–7", area: "n" },
  { n: "Febriani Mawar Istiqomah", i: "FM", nim: "101072300110", job: "Log eksperimen, data mentah, tabel dan grafik", ph: "assets/img/febriani.jpg", c: "#e0245e", sl: "Slide 8–9", area: "f" },
  { n: "Tanazwa Alsuci Fitria", i: "TA", nim: "101072300098", job: "Analisis QoS dan TIPHON, Bagian IV, README", ph: "assets/img/tanazwa.jpg", c: "#c8520a", sl: "Slide 10–11", area: "t" },
  { n: "Indra Maulana Pramudika", i: "IM", nim: "101072300135", job: "Analisis jurnal, pemetaan node, referensi, Bagian II", ph: "assets/img/indra.jpg", c: "#a43fd6", sl: "Slide 12–13", area: "i" }];
var ROLE = ["Penyaji 1 · Kajian", "Penyaji 2 · Eksekutor", "Penyaji 3 · Pendamping", "Penyaji 4 · Data", "Penyaji 5 · Analisis QoS", "Penyaji 6 · Literatur"];
var stage = $("stage"), slides = [].slice.call(document.querySelectorAll(".slide")), cur = -1;

/* ---------- stage scale ---------- */
function fit() { var s = Math.min(innerWidth / 1920, innerHeight / 1080);
  stage.style.transform = "translate(" + ((innerWidth - 1920 * s) / 2) + "px," + ((innerHeight - 1080 * s) / 2) + "px) scale(" + s + ")"; }
addEventListener("resize", fit); fit();

/* ---------- controls fade out when idle ---------- */
var idleT;
function wake() { document.body.classList.remove("idle"); clearTimeout(idleT);
  idleT = setTimeout(function () { if (!document.querySelector("nav:hover,.sheet.open")) document.body.classList.add("idle"); else wake(); }, 2600); }
["mousemove", "pointerdown", "keydown", "touchstart", "wheel"].forEach(function (e) { addEventListener(e, wake, { passive: true }); });
wake();

/* ---------- photos: embedded defaults, replaceable per browser ---------- */
var KEY = "sdnkel3-photos", photos = [];
try { photos = JSON.parse(localStorage.getItem(KEY) || "[]") || []; } catch (e) { photos = []; }
function photo(i) { return photos[i] || TEAM[i].ph; }
TEAM.forEach(function (t, i) { var b = document.createElement("button"); b.className = "slot"; b.dataset.i = i; b.setAttribute("aria-label", "Ganti foto " + t.n);
  b.innerHTML = '<div class="av" data-m="' + i + '">' + t.i + '</div><small>' + t.n.split(" ")[0] + '</small>'; $("photos").appendChild(b); });
var bento = $("bento");
TEAM.forEach(function (t, i) { var d = document.createElement("div"); d.className = "mem rv" + (i < 2 ? " big2" : ""); d.style.gridArea = t.area; d.style.setProperty("--i", 3 + i); d.style.setProperty("--c", t.c);
  d.innerHTML = '<div class="ph" data-m="' + i + '"></div><span class="sl">' + t.sl + '</span><span class="role">' + ROLE[i] + '</span><b>' + t.n + '</b><small>' + t.nim + ' · ' + t.job + '</small>'; bento.appendChild(d); });
var note = document.createElement("div"); note.className = "mem note rv"; note.style.gridArea = "q"; note.style.setProperty("--i", 9);
note.innerHTML = '<small style="letter-spacing:.06em;font-weight:700">KELOMPOK 3 · 23-GAB02</small><b style="margin:10px 0">Tugas Besar Software Defined Network</b><small>Replikasi tree depth 3 fanout 2 dengan POX.<br><br>Acuan: Asruddin &amp; Wiranata, INFOTECH 11(2):408–415, 2025, doi 10.31949/infotech.v11i2.16053</small>';
bento.appendChild(note);
function paint() {
  document.querySelectorAll("[data-m]").forEach(function (a) { a.style.backgroundImage = "url(" + photo(+a.dataset.m) + ")"; a.classList.add("has"); }); }
var pickFor = -1, pick = $("pick");
$("photos").addEventListener("click", function (e) { var b = e.target.closest(".slot"); if (!b) return; pickFor = +b.dataset.i; pick.value = ""; pick.click(); });
pick.addEventListener("change", function () { var f = pick.files[0]; if (!f || pickFor < 0) return; var r = new FileReader();
  r.onload = function () { var im = new Image(); im.onload = function () { var c = document.createElement("canvas"), S = 360, m = Math.min(im.width, im.height); c.width = c.height = S;
    c.getContext("2d").drawImage(im, (im.width - m) / 2, (im.height - m) / 2, m, m, 0, 0, S, S); photos[pickFor] = c.toDataURL("image/jpeg", .86);
    try { localStorage.setItem(KEY, JSON.stringify(photos)); } catch (e) {} paint(); }; im.src = r.result; }; r.readAsDataURL(f); });
paint();
/* 3D tilt on team cards */
bento.addEventListener("pointermove", function (e) { var c = e.target.closest(".mem"); if (!c || RM) return; var r = c.getBoundingClientRect();
  var x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
  c.style.transform = "perspective(900px) rotateY(" + (x * 10) + "deg) rotateX(" + (-y * 10) + "deg) translateZ(10px)"; });
bento.addEventListener("pointerout", function (e) { var c = e.target.closest(".mem"); if (c && !c.contains(e.relatedTarget)) c.style.transform = ""; });

/* ---------- nav ---------- */
var dots = $("dots"), groups = {}, list = $("list");
slides.forEach(function (s, i) { var w = s.dataset.who, k = w === "-1" ? "x" + i : w, g = groups[k];
  if (!g) { g = document.createElement("span"); g.className = "grp"; dots.appendChild(g); groups[k] = g; }
  var b = document.createElement("button"); b.setAttribute("aria-label", "Ke slide " + (i + 1) + ": " + s.dataset.title); b.onclick = function () { go(i); }; g.appendChild(b);
  var l = document.createElement("button"); l.innerHTML = "<b>" + String(i + 1).padStart(2, "0") + "</b>" + s.dataset.title + "<small>" + (+w < 0 ? "Semua" : TEAM[+w].n.split(" ")[0]) + "</small>";
  l.onclick = function () { go(i); toggle(list, false); }; list.appendChild(l); });
var dotBtns = [].slice.call(dots.querySelectorAll("button"));
var hooks = {};
function go(n) {
  n = Math.max(0, Math.min(slides.length - 1, n)); if (n === cur) return;
  if (cur >= 0 && hooks[cur] && hooks[cur].leave) hooks[cur].leave();
  slides.forEach(function (s, i) { s.classList.toggle("active", i === n); s.classList.toggle("past", i < n); if (i !== n) s.classList.remove("in"); s.setAttribute("aria-hidden", i !== n); });
  var s = slides[n]; void s.offsetWidth; s.classList.add("in"); cur = n;
  dotBtns.forEach(function (b, i) { b.classList.toggle("on", i === n); });
  [].forEach.call(list.children, function (b, i) { b.classList.toggle("on", i === n); });
  $("count").textContent = (n + 1) + " / " + slides.length; $("notes").innerHTML = s.dataset.notes || "";
  try { history.replaceState(null, "", "#" + (n + 1)); } catch (e) {}
  if (hooks[n] && hooks[n].enter) hooks[n].enter();
}
function toggle(el, on) { el.classList.toggle("open", on === undefined ? !el.classList.contains("open") : on); }
$("prev").onclick = function () { go(cur - 1); }; $("next").onclick = function () { go(cur + 1); };
$("bnotes").onclick = function () { toggle($("notes")); }; $("blist").onclick = function () { toggle(list); };
function full() { try { if (document.fullscreenElement) document.exitFullscreen(); else { var q = document.documentElement.requestFullscreen(); if (q && q.catch) q.catch(function () {}); } } catch (e) {} }
$("bfull").onclick = full;
var lb = $("lb");
addEventListener("keydown", function (e) { if (e.target.tagName === "INPUT") return; var k = e.key;
  if (lb.classList.contains("open")) { if (k === "Escape") lb.classList.remove("open"); return; }
  if (k === "ArrowRight" || k === "PageDown" || (k === " " && e.target === document.body)) { e.preventDefault(); go(cur + 1); }
  else if (k === "ArrowLeft" || k === "PageUp") { e.preventDefault(); go(cur - 1); }
  else if (k === "Home") go(0); else if (k === "End") go(slides.length - 1);
  else if (k === "n" || k === "N") toggle($("notes")); else if (k === "l" || k === "L") toggle(list);
  else if (k === "f" || k === "F") full(); else if (k === "Escape") { toggle($("notes"), false); toggle(list, false); } });
var tx = null; addEventListener("touchstart", function (e) { tx = e.touches[0].clientX; }, { passive: true });
addEventListener("touchend", function (e) { if (tx === null || e.target.closest("canvas")) { tx = null; return; } var d = e.changedTouches[0].clientX - tx; if (Math.abs(d) > 60) go(cur + (d < 0 ? 1 : -1)); tx = null; });

document.querySelectorAll(".shot").forEach(function (im) { im.tabIndex = 0; im.setAttribute("role", "button");
  function open() { lb.querySelector("img").src = im.src; lb.querySelector("img").alt = im.alt; lb.classList.add("open"); }
  im.onclick = open; im.onkeydown = function (e) { if (e.key === "Enter") open(); }; });
lb.onclick = function () { lb.classList.remove("open"); };
var discs = [].slice.call(document.querySelectorAll(".disc"));
discs.forEach(function (b) { b.onclick = function () { var on = b.getAttribute("aria-expanded") !== "true";
  discs.forEach(function (o) { o.setAttribute("aria-expanded", "false"); $(o.getAttribute("aria-controls")).classList.remove("open"); });
  if (on) { b.setAttribute("aria-expanded", "true"); $(b.getAttribute("aria-controls")).classList.add("open"); } }; });
function press(group, btn) { group.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", String(b === btn)); }); }

/* ---------- 3D helpers: created on first visit, rendered only while visible ---------- */
function make3d(id, opt) { var c = $(id), t = window.Topo3D ? new window.Topo3D(c, opt) : null; if (!t || !t.ok) { c.parentNode.classList.add("no3d"); return null; } return t; }
function lazy(slide, build) { var objs = null; hooks[slide] = hooks[slide] || {};
  var h = hooks[slide], oe = h.enter, ol = h.leave;
  h.enter = function () { if (!objs) objs = build(); objs.forEach(function (o) { if (o) { o.resize(); o.start(); } }); if (oe) oe(); };
  h.leave = function () { if (objs) objs.forEach(function (o) { if (o) o.stop(); }); if (ol) ol(); };
  return function () { return objs; }; }

/* 1 hero */
lazy(0, function () { return [make3d("c-hero", { accent: "#0a84ff", ctrlColor: "#5e5ce6", ctrlName: "c0 · POX", dist: 31, el: .58, az: -.35 })]; });

/* 3 dual topology */
var DUO = {
  topo: [["Struktur", "Tree (3, 2): 7 switch, 8 host", "Sama", 0], ["Link", "14 link, 10 Mbps, 2 ms", "Sama (TCLink)", 0], ["Controller", "ODL Carbon 0.6.1 (Java)", "POX 0.7.0 l2_learning (Python)", 1], ["OpenFlow", "Versi 1.3, port 6653", "Versi 1.0, port 6653", 1]],
  proc: [["Uji koneksi", "Tidak dilaporkan", "pingall + dump-flows", 1], ["Capture", "Tidak dilaporkan", "Wireshark W1–W5", 1], ["Pengukuran", "iperf3, client bergiliran", "iperf2 + ping, S0 · S1 · S2", 1], ["Olah data", "Rata-rata per parameter", "olah_data.py + data mentah per run", 1]],
  qos: [["Throughput", "TCP 8,42 · UDP 8,79", "TCP 8,20 · UDP 9,00", 0], ["Jitter", "4,12 ms", "0,82 ms", 1], ["Loss UDP", "0,086 %", "8,24 %", 1], ["Delay", "Tidak diukur", "36,04 ms", 1]] };
function duo(t) { ["odl", "pox"].forEach(function (side, k) {
  $("rows-" + side).innerHTML = DUO[t].map(function (r) { return '<div class="' + (r[3] ? "d" : "") + '"><span>' + r[0] + '</span>' + r[1 + k] + '</div>'; }).join(""); }); }
duo("topo");
$("duotab").addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; press(this, b); duo(b.dataset.t); });
lazy(2, function () { return [
  make3d("c-odl", { accent: "#ff9500", ctrlColor: "#ff9500", ctrlName: "c0 · OpenDaylight", dist: 23, el: .5, planeLabels: false, target: [0, 2.2, 0.6] }),
  make3d("c-pox", { accent: "#0a84ff", ctrlColor: "#0a84ff", ctrlName: "c0 · POX", dist: 23, el: .5, planeLabels: false, target: [0, 2.2, 0.6] })]; });

/* 4 path */
var pathT;
var hp = $("hostpick");
["h2", "h3", "h4", "h5", "h6", "h7", "h8"].forEach(function (h) { var b = document.createElement("button"); b.textContent = h; b.dataset.h = h; b.setAttribute("aria-pressed", String(h === "h8")); hp.appendChild(b); });
function showPath(h) { var r = window.TopoRoute(h, "h1"), sw = r.filter(function (n) { return n[0] === "s"; }).length;
  $("po-t").textContent = "JALUR " + h + " → h1"; $("po-l").textContent = r.length - 1; $("po-s").textContent = sw; $("po-r").textContent = r.join(" → ");
  if (pathT) pathT.setMode("path", h); }
hp.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; press(hp, b); showPath(b.dataset.h); });
lazy(3, function () { pathT = make3d("c-path", { accent: "#0a84ff", ctrlColor: "#bf5af2", ctrlName: "c0 · POX", mode: "path", host: "h8", dist: 29, el: .62 }); return [pathT]; });

/* 5 diff */
var DIFF = [["same", "=", "Topologi", "Tree (3, 2): 7 switch, 8 host", "Sama"], ["same", "=", "Link, server, port", "10 Mbps, 2 ms, h1, 5566 / 5577", "Sama"],
  ["chg", "~", "Controller", "ODL Carbon, OpenFlow 1.3", "POX l2_learning, OpenFlow 1.0"], ["chg", "~", "Alat ukur", "iperf3", "iperf2, ping, Wireshark/TShark"],
  ["add", "+", "Parameter", "Throughput, jitter, loss", "+ delay, loss ICMP, flow setup, pesan OpenFlow"], ["add", "+", "Verifikasi", "Tidak dilaporkan", "pingall, dump-flows, capture W1–W5"],
  ["add", "+", "Skenario", "Client ke h1 bergiliran", "+ flow setup per jarak (S0), serentak (S2)"], ["add", "+", "Keterulangan", "Prosedur tertulis", "Prosedur, skrip, data mentah per run"]];
var ARR = '<span class="arr"><svg viewBox="0 0 34 34"><path d="M6 17h22M20 9l8 8-8 8"/></svg></span>';
$("diffrows").innerHTML = DIFF.map(function (r, i) { return '<div class="drow ' + r[0] + '" style="--i:' + i + '"><span class="sym">' + r[1] + '</span><b>' + r[2] + '</b><span class="from">' + r[3] + '</span>' + ARR + '<span class="to">' + r[4] + '</span></div>'; }).join("");
$("diffrows").style.cssText = "display:flex;flex-direction:column;gap:9px";

/* 7 process: auto-advance, typed command */
var STEPS = [
  ["Persiapan", "Salin 4 skrip ke ~/SDN_PROJECT dan cek sintaks", "SINTAKS OK", "#8e8e93"],
  ["Controller", "POX l2_learning aktif di port 6653, OpenFlow 1.0", "7 switch terhubung", "#bf5af2"],
  ["Topologi", "Tree (3, 2) naik sambil merekam handshake W1", "14 link (OK OK)", "#30d158"],
  ["Verifikasi", "pingall, flow table, rekaman W2 selama pingall", "0% dropped", "#ff9f0a"],
  ["Ukur & olah", "S0 flow setup, S1 bergiliran, S2 serentak, lalu olah_data.py", "S0 9 · S1 63 · S2 21 berkas", "#0a84ff"]];
var CMD = [
  ["Langkah 1 · Terminal", [["p", "$ "], ["", "cd ~/SDN_PROJECT\n"], ["p", "$ "], ["", "python3 -m py_compile topology/baseline_tree.py experiments/ukur.py experiments/olah_data.py && echo SINTAKS OK\n"], ["o", "SINTAKS OK"]]],
  ["Langkah 2 · T1", [["p", "$ "], ["", "sudo mn -c\n"], ["p", "$ "], ["", "bash ~/SDN_PROJECT/controller/jalankan_pox.sh\n"], ["c", "# ./pox.py log.level --DEBUG openflow.of_01 --port=6653 forwarding.l2_learning"]]],
  ["Langkah 3 · T3 lalu T2", [["p", "$ "], ["", "sudo tcpdump -Z root -i lo -w ~/SDN_PROJECT/wireshark/W1_of_handshake.pcap tcp port 6653\n"], ["p", "$ "], ["", "sudo env LC_ALL=C.UTF-8 python3 topology/baseline_tree.py\n"], ["p", "mininet> "], ["", "net   "], ["p", "mininet> "], ["", "links"]]],
  ["Langkah 4 · T2", [["p", "mininet> "], ["", "pingall\n"], ["o", "*** Results: 0% dropped (56/56 received)\n"], ["p", "mininet> "], ["", "h1 ping -i 0.5 10.0.0.8 > /dev/null &\n"], ["p", "mininet> "], ["", "dpctl dump-flows"]]],
  ["Langkah 5 · T2 lalu Terminal", [["p", "mininet> "], ["", "py exec(open('experiments/ukur.py').read(), {'net': net, 'SKENARIO': 's1'})\n"], ["p", "$ "], ["", "python3 experiments/olah_data.py\n"], ["p", "$ "], ["", "for t in 10 14 13; do tshark -r wireshark/W2_of_pingall.pcap -Y \"openflow_1_0.type == $t\" | wc -l; done"]]]];
var flow = $("flow");
flow.innerHTML = STEPS.map(function (s, i) { return (i ? '<span class="pipe rv" style="--i:' + (2 + i) + '"></span>' : "") +
  '<button class="step glass rv" style="--i:' + (2 + i) + ';--c:' + s[3] + '" data-k="' + i + '" aria-expanded="false"><span class="n">' + (i + 1) + '</span><h3>' + s[0] + '</h3><p>' + s[1] + '</p><span class="tag ok">' + s[2] + '</span></button>'; }).join("");
var steps = [].slice.call(flow.querySelectorAll(".step")), stepK = 0, auto = true, stepT = null, typeT = null;
function typeCmd(k) {
  clearTimeout(typeT); var box = $("cmd"); box.innerHTML = ""; $("cmdttl").textContent = CMD[k][0]; $("cmdout").textContent = STEPS[k][2];
  var segs = CMD[k][1], si = 0, ci = 0, span = null;
  if (RM) { box.innerHTML = segs.map(function (g) { return '<span class="' + g[0] + '">' + g[1].replace(/&/g, "&amp;").replace(/</g, "&lt;") + '</span>'; }).join(""); return; }
  (function tick() { if (si >= segs.length) return; if (!span) { span = document.createElement("span"); span.className = segs[si][0]; box.appendChild(span); }
    var t = segs[si][1]; ci = Math.min(t.length, ci + 3); span.textContent = t.slice(0, ci);
    if (ci >= t.length) { si++; ci = 0; span = null; } typeT = setTimeout(tick, 16); })();
}
function showStep(k) { stepK = k; steps.forEach(function (s) { s.setAttribute("aria-expanded", String(+s.dataset.k === k)); }); typeCmd(k);
  var pb = $("progbar"); pb.classList.remove("run"); void pb.offsetWidth; if (auto && !RM) pb.classList.add("run"); else pb.style.width = auto ? "" : "100%"; }
function autoNext() { clearTimeout(stepT); if (!auto) return; stepT = setTimeout(function () { showStep((stepK + 1) % 5); autoNext(); }, 4500); }
steps.forEach(function (s) { s.onclick = function () { auto = false; clearTimeout(stepT); showStep(+s.dataset.k); }; });
hooks[6] = { enter: function () { auto = !RM; $("progbar").style.width = ""; showStep(0); autoNext(); }, leave: function () { clearTimeout(stepT); clearTimeout(typeT); } };

/* 8 pingall matrix */
var mat = $("mat"), cells = {};
mat.innerHTML = "<span></span>" + [1, 2, 3, 4, 5, 6, 7, 8].map(function (j) { return "<span>h" + j + "</span>"; }).join("");
for (var a = 1; a <= 8; a++) { var lab = document.createElement("span"); lab.textContent = "h" + a; mat.appendChild(lab);
  for (var b = 1; b <= 8; b++) { var c = document.createElement("i"); c.className = "c" + (a === b ? " self" : ""); c.style.width = "52px"; mat.appendChild(c); cells[a + "-" + b] = c; } }
var pingT = null;
hooks[7] = { enter: function () { var order = [], n = 0; for (var a = 1; a <= 8; a++) for (var b = 1; b <= 8; b++) if (a !== b) order.push(a + "-" + b);
    order.forEach(function (k) { cells[k].className = "c"; }); $("pc").textContent = 0;
    if (RM) { order.forEach(function (k) { cells[k].className = "c ok"; }); $("pc").textContent = 56; return; }
    clearInterval(pingT); pingT = setInterval(function () { if (n > 0) cells[order[n - 1]].className = "c ok"; if (n >= order.length) { clearInterval(pingT); return; }
      cells[order[n]].className = "c go"; n++; $("pc").textContent = n; }, 70); },
  leave: function () { clearInterval(pingT); } };

/* 9 OpenFlow ladder */
var NS = "http://www.w3.org/2000/svg", lad = $("ladder");
function el(t, a, p) { var e = document.createElementNS(NS, t); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
var XS = 110, XP = 590;
[[XS, "Switch (OVS)", "#46464c"], [XP, "POX", "#0a84ff"]].forEach(function (h) { el("rect", { x: h[0] - 95, y: 6, width: 190, height: 50, rx: 16, fill: "#fff", stroke: h[2], "stroke-width": 2.5 }, lad);
  var t = el("text", { x: h[0], y: 38, "text-anchor": "middle", fill: h[2], style: "font:700 22px Inter" }, lad); t.textContent = h[1];
  el("line", { class: "lifel", x1: h[0], y1: 60, x2: h[0], y2: 465 }, lad); });
var MSG = [["HELLO (dua arah)", 0, 100, "#8e8e93"], ["FEATURES_REQUEST", -1, 150, "#5e5ce6"], ["FEATURES_REPLY", 1, 200, "#5e5ce6"],
  ["PACKET_IN · paket tanpa flow", 1, 300, "#ff9f0a"], ["FLOW_MOD · pasang flow", -1, 355, "#30d158"], ["PACKET_OUT · kirim paket", -1, 410, "#bf5af2"]];
var sep = el("text", { x: 350, y: 250, "text-anchor": "middle", fill: "#66666d", style: "font:600 17px Inter" }, lad); sep.textContent = "W1 di atas · W2 (berulang, ribuan kali) di bawah";
el("line", { x1: 30, y1: 260, x2: 670, y2: 260, stroke: "#c7c7cc", "stroke-width": 1.5, "stroke-dasharray": "4 6" }, lad);
var msgs = MSG.map(function (m) { var g = el("g", { class: "msg", style: "opacity:.25;transition:opacity .35s" }, lad), y = m[2];
  var x1 = m[1] >= 0 ? XS : XP, x2 = m[1] >= 0 ? XP : XS, d = x2 > x1 ? 1 : -1;
  el("line", { x1: x1, y1: y, x2: x2 - d * 12, y2: y, stroke: m[3] }, g);
  el("path", { d: "M" + x2 + " " + y + "l" + (-d * 16) + " -9v18z", fill: m[3] }, g);
  if (m[1] === 0) el("path", { d: "M" + x1 + " " + y + "l" + (d * 16) + " -9v18z", fill: m[3] }, g);
  var t = el("text", { x: 350, y: y - 12, "text-anchor": "middle", fill: m[3] === "#8e8e93" ? "#46464c" : m[3] }, g); t.textContent = m[0];
  var dot = el("circle", { cx: x1, cy: y, r: 9, fill: m[3], style: "opacity:0" }, g);
  return { g: g, dot: dot, x1: x1, x2: x2 }; });
var ladT = [];
function ladder() { ladT.forEach(clearTimeout); ladT = [];
  msgs.forEach(function (m) { m.g.style.opacity = .25; });
  if (RM) { msgs.forEach(function (m) { m.g.style.opacity = 1; }); return; }
  msgs.forEach(function (m, i) { ladT.push(setTimeout(function () { m.g.style.opacity = 1; m.dot.style.opacity = 1;
    m.dot.animate([{ transform: "translateX(0)" }, { transform: "translateX(" + (m.x2 - m.x1) + "px)" }], { duration: 650, easing: "cubic-bezier(.32,.72,0,1)", fill: "forwards" })
      .onfinish = function () { m.dot.style.opacity = 0; }; }, 400 + i * 850)); });
  ladT.push(setTimeout(ladder, 400 + msgs.length * 850 + 2200)); }
hooks[8] = { enter: ladder, leave: function () { ladT.forEach(clearTimeout); } };

/* 11 flow setup */
var S0 = { h2: { v: "22,73", t: 8, sw: 1 }, h3: { v: "64,87", t: 16, sw: 3 }, h8: { v: "113,33", t: 24, sw: 5 } }, setupT, curH = "h8";
function s0info(h) { var d = S0[h], per = (parseFloat(d.v.replace(",", ".")) / d.sw).toFixed(1).replace(".", ",");
  $("s0txt").innerHTML = "<span>Animasi: paket oranye pertama dari <b>" + h + "</b> berhenti di <b>" + d.sw + " switch</b>. Di tiap switch, titik ungu (PACKET_IN) naik ke POX dan titik hijau (FLOW_MOD) turun memasang flow; setelah itu paket berikutnya melaju tanpa berhenti. Terukur <b>" + d.v + " ms</b>, teori " + d.t + " ms, atau <b>" + per + " ms per switch</b>.</span>";
  $("rt-l").textContent = "RTT PAKET PERTAMA · " + h; $("rt-v").innerHTML = d.v + "<small> ms</small>";
  document.querySelectorAll("#cols .col").forEach(function (c) { c.classList.toggle("dim", c.dataset.h !== h); });
  document.querySelectorAll("#s0seg button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.h === h)); }); }
function pickS0(h) { curH = h; s0info(h); if (setupT) setupT.setMode("setup", h); }
document.querySelectorAll("#s0seg button, #cols .col").forEach(function (b) { b.addEventListener("click", function () { pickS0(b.dataset.h); }); });
s0info("h8");
lazy(10, function () { setupT = make3d("c-setup", { accent: "#0a84ff", ctrlColor: "#bf5af2", ctrlName: "c0 · POX", mode: "setup", host: curH, dist: 22, el: .48, az: .12, target: [0, 2.4, 0.6],
  onEvent: function (k, v) {
    if (k === "reset") { $("ev-in").textContent = "PACKET_IN: 0 / " + v; $("ev-st").textContent = "Paket pertama berangkat, flow table kosong"; }
    if (k === "packet_in") { $("ev-in").textContent = "PACKET_IN: " + v.n; $("ev-st").textContent = v.sw + " bertanya ke POX"; }
    if (k === "flow_mod") $("ev-st").textContent = "Flow terpasang di " + v.sw;
    if (k === "arrived") $("ev-st").textContent = "Sampai di h1 · paket berikutnya langsung lewat"; } }); return [setupT]; });

/* 12 convergence */
var HOSTS = [["h2", 2.90, 60.83], ["h3", 1.61, 77.30], ["h4", 1.23, 83.57], ["h5", 0.70, 90.40], ["h6", 0.67, 90.93], ["h7", 0.71, 90.50], ["h8", 0.66, 90.97]];
$("hrows").innerHTML = HOSTS.map(function (h) { return '<div class="hrow"><b>' + h[0] + '</b><div class="bar"><i class="me" style="--v:' + (h[1] / 3 * 100) + '%"></i></div><span class="tp">' + h[1].toFixed(2).replace(".", ",") + '</span><span class="ls">' + h[2].toFixed(1).replace(".", ",") + ' %</span></div>'; }).join("");
var cv = $("c-conv"), cx = cv.getContext("2d"), convRun = false, convRaf = 0, parts = [], spawn = 0, got = 0, sent = 0;
var NP = { h2: [.07, .10], h3: [.07, .22], h4: [.07, .34], h5: [.07, .46], h6: [.07, .58], h7: [.07, .70], h8: [.07, .82],
  s4: [.28, .28], s6: [.28, .52], s7: [.28, .76], s5: [.44, .64], s1: [.58, .56], s2: [.70, .44], s3: [.82, .34], h1: [.94, .34] };
var CR = { h2: ["h2", "s3", "h1"], h3: ["h3", "s4", "s2", "s3", "h1"], h4: ["h4", "s4", "s2", "s3", "h1"], h5: ["h5", "s6", "s5", "s1", "s2", "s3", "h1"],
  h6: ["h6", "s6", "s5", "s1", "s2", "s3", "h1"], h7: ["h7", "s7", "s5", "s1", "s2", "s3", "h1"], h8: ["h8", "s7", "s5", "s1", "s2", "s3", "h1"] };
var HOT = { "s1-s2": 1, "s2-s3": 1, "s3-h1": 1 };
var W = 0, H = 0;
function convSize() { var r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight - 70; cv.width = W * d; cv.height = cv.clientHeight * d; cx.setTransform(d, 0, 0, d, 0, 0); }
function P(n) { return [NP[n][0] * W, 24 + NP[n][1] * H]; }
function rr(x, y, w, h, r) { cx.beginPath(); cx.moveTo(x + r, y); cx.arcTo(x + w, y, x + w, y + h, r); cx.arcTo(x + w, y + h, x, y + h, r); cx.arcTo(x, y + h, x, y, r); cx.arcTo(x, y, x + w, y, r); cx.fill(); }
function drawNet() {
  var drawn = {};
  Object.keys(CR).forEach(function (h) { var r = CR[h]; for (var i = 1; i < r.length; i++) { var k = r[i - 1] + "-" + r[i]; if (drawn[k]) continue; drawn[k] = 1;
    var a = P(r[i - 1]), b = P(r[i]); cx.strokeStyle = HOT[k] ? "rgba(255,59,48,.45)" : "rgba(142,142,147,.45)"; cx.lineWidth = HOT[k] ? 9 : 5; cx.lineCap = "round";
    cx.beginPath(); cx.moveTo(a[0], a[1]); cx.lineTo(b[0], b[1]); cx.stroke(); } });
  cx.font = "700 18px Inter, sans-serif"; cx.textAlign = "center"; cx.textBaseline = "middle";
  Object.keys(NP).forEach(function (n) { var p = P(n), host = n[0] === "h";
    cx.fillStyle = n === "h1" ? "#1d1d1f" : host ? "#ffffff" : "#e3efff"; cx.strokeStyle = host ? "#9aa0ad" : "#0a84ff";
    var w = n === "h1" ? 92 : host ? 56 : 70, h = 40; rr(p[0] - w / 2, p[1] - h / 2, w, h, 12); cx.lineWidth = 2.5; cx.stroke();
    cx.fillStyle = n === "h1" ? "#fff" : "#1d1d1f"; cx.fillText(n === "h1" ? "h1 server" : n, p[0], p[1] + 1); });
  cx.fillStyle = "#c0262d"; cx.font = "600 16px Inter, sans-serif"; var m = P("s2"), q = P("s1"); cx.fillText("link macet", (m[0] + q[0]) / 2 + 40, (m[1] + q[1]) / 2 + 30);
}
function convStep(dt) {
  spawn += dt; while (spawn > 0.075) { spawn -= 0.075;
    HOSTS.forEach(function (h) { var r = CR[h[0]], ok = Math.random() < h[1] / 10, cut = -1, f = 1;
      if (!ok) { var hotIdx = []; for (var i = 1; i < r.length; i++) if (HOT[r[i - 1] + "-" + r[i]]) hotIdx.push(i - 1); cut = hotIdx[Math.floor(Math.random() * hotIdx.length)]; f = .2 + Math.random() * .7; }
      parts.push({ r: r, i: 0, t: 0, ok: ok, cut: cut, cf: f, x: 0, y: 0, vy: 0, life: 1, fall: false }); sent++; }); }
  parts = parts.filter(function (p) {
    if (p.fall) { p.vy += 900 * dt; p.y += p.vy * dt; p.life -= dt * 1.3; return p.life > 0; }
    var a = P(p.r[p.i]), b = P(p.r[p.i + 1]), L = Math.hypot(b[0] - a[0], b[1] - a[1]); p.t += 330 * dt / L;
    if (!p.ok && p.i === p.cut && p.t >= p.cf) { p.fall = true; p.x = a[0] + (b[0] - a[0]) * p.cf; p.y = a[1] + (b[1] - a[1]) * p.cf; return true; }
    if (p.t >= 1) { p.i++; p.t = 0; if (p.i >= p.r.length - 1) { got++; return false; } a = P(p.r[p.i]); b = P(p.r[p.i + 1]); }
    p.x = a[0] + (b[0] - a[0]) * p.t; p.y = a[1] + (b[1] - a[1]) * p.t; return true; });
}
function convDraw() {
  cx.clearRect(0, 0, W, cv.clientHeight); drawNet();
  parts.forEach(function (p) { cx.globalAlpha = p.fall ? Math.max(0, p.life) : 1; cx.fillStyle = p.fall ? "#ff3b30" : (p.ok ? "#0a84ff" : "#ff9f0a");
    cx.beginPath(); cx.arc(p.x, p.y, 5, 0, 6.3); cx.fill(); }); cx.globalAlpha = 1;
  var h1 = P("h1"); cx.fillStyle = "#0058d6"; cx.font = "700 20px Inter, sans-serif"; cx.fillText("sampai di h1: " + (sent ? Math.round(got / sent * 1000) / 10 : 0).toString().replace(".", ",") + " %", h1[0] - 20, h1[1] + 46);
}
function convLoop(now) { if (!convRun) return; var dt = Math.min(.05, (now - (convLoop.l || now)) / 1000); convLoop.l = now; convStep(dt); convDraw(); convRaf = requestAnimationFrame(convLoop); }
hooks[11] = { enter: function () { convSize(); parts = []; got = sent = 0;
    if (RM) { for (var i = 0; i < 120; i++) convStep(1 / 30); convDraw(); return; }
    convRun = true; convLoop.l = 0; convRaf = requestAnimationFrame(convLoop); },
  leave: function () { convRun = false; cancelAnimationFrame(convRaf); } };
addEventListener("resize", function () { if (cur === 11) convSize(); });

/* 13 prism */
var face = 0, prT = null, prAuto = true;
function turn(k) { face = k; $("prism").style.transform = "translateZ(-283px) rotateX(-5deg) rotateY(" + (-120 * k) + "deg)"; press($("pseg"), $("pseg").children[k]); }
$("pseg").addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; prAuto = false; clearInterval(prT); turn(+b.dataset.f); });
hooks[12] = { enter: function () { turn(0); prAuto = !RM; clearInterval(prT); if (prAuto) prT = setInterval(function () { turn((face + 1) % 3); }, 6000); }, leave: function () { clearInterval(prT); } };

var start = parseInt(location.hash.slice(1), 10); go(isNaN(start) ? 0 : start - 1);
})();
