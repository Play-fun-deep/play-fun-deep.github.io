
const COLS = { A: { near: "#d46a6a", far: "#ebb1aa" }, B: { near: "#4c6b8f", far: "#a5b6ca" } };

function scaled(s, fn) {
  if (s === 1) return fn();
  const old = Object.assign({}, L);
  Object.keys(L).forEach((k) => { L[k] *= s; });
  try { return fn(); } finally { Object.assign(L, old); }
}

function solveScene(sc, t) {
  const ph = phase(sc.tl, t);
  const poses = sc.figs.map((f) => poseAt(f, ph));
  const W = poses.map((p, i) => scaled(sc.figs[i].s, () => solve(p)));
  for (let pass = 0; pass < 2; pass++) {
    sc.figs.forEach((f, i) => {
      if (!f.link) return;
      const ex = f.link(W[1 - i], W[i]);
      const p = Object.assign({}, poses[i], { ik: Object.assign({}, poses[i].ik || {}, ex.ik || {}) });
      W[i] = scaled(f.s, () => solve(p));
    });
  }
  return W;
}

function sceneBox(sc) {
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  const T = sc.tl.reduce((s, x) => s + x[1], 0);
  for (let i = 0; i <= 16; i++) {
    solveScene(sc, (T * i) / 16).forEach((w) => Object.keys(w).forEach((k) => {
      if (k[0] === "_") return;
      x0 = Math.min(x0, w[k].x); x1 = Math.max(x1, w[k].x); y0 = Math.min(y0, w[k].y); y1 = Math.max(y1, w[k].y);
    }));
  }
  const pad = 0.2;
  if (sc.bed === "edge" || sc.bed === "chair") y0 = 0;
  if (sc.bed === "mat") y0 = Math.min(y0, -0.06);
  return [x0 - pad, x1 + pad, y0 - 0.06, y1 + pad];
}
SCENES.forEach((sc) => { sc._box = sceneBox(sc); });
const MAXW = Math.max(...SCENES.map((s) => s._box[1] - s._box[0]));
const MAXH = Math.max(...SCENES.map((s) => s._box[3] - s._box[2]));

function drawScene(ctx, sc, t, Wd, Ht) {
  const k = Math.min(Wd / MAXW, Ht / MAXH);
  const [x0, x1, y0, y1] = sc._box;
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  const S = (p) => [Wd / 2 + (p.x - cx) * k, Ht / 2 - (p.y - cy) * k, p.z];
  const prims = [];
  const line = (a, b, wd, c, d) => { const A = S(a), B = S(b); prims.push({ k: "line", a: A, b: B, w: wd * k, c, d: d !== undefined ? d : (A[2] + B[2]) / 2 }); };
  const circ = (a, r, c, d) => { const A = S(a); prims.push({ k: "circ", a: A, r: r * k, c, d: d !== undefined ? d : A[2] }); };
  const poly = (pts, c, d) => { const Q = pts.map(S); prims.push({ k: "poly", p: Q, c, d: d !== undefined ? d : Q.reduce((s, q) => s + q[2], 0) / Q.length }); };
  const rect = (ax, ay, bx, by, c, rr) => prims.push({ k: "rect", a: S(V(ax, ay, 0)), b: S(V(bx, by, 0)), c, rr: (rr || 0) * k, d: -99 });

  if (sc.bed === "mat") rect(-2.2, 0, 2.2, -0.2, "#efe7de");
  if (sc.bed === "edge") {
    const h = sc.bedH || 0.72;
    rect(-2.2, h, 0, 0, "#efe7de"); rect(-2.2, h, 0, h - 0.12, "#e6dbcf");
    prims.push({ k: "line", a: S(V(-2.2, 0, 0)), b: S(V(2.2, 0, 0)), w: 0.012 * k, c: "#d8cfc5", d: -98 });
  }
  if (sc.bed === "top") {
    const b = sc.topBed || [-1.5, -0.2, 1.3, 0.75], pl = sc.topPillow || [-1.0, 0.6, -0.55, -0.12];
    rect(b[0], b[1], b[2], b[3], "#f2ebe3", 0.06); rect(pl[0], pl[1], pl[2], pl[3], "#e3d8cb", 0.06);
  }
  if (sc.bed === "chair") { // 椅子：座面、椅背、前后腿，人面朝 +x 坐
    const x = sc.chairX || 0, h = sc.seatH || 0.46, wood = "#d9ccbf";
    prims.push({ k: "line", a: S(V(-2.2, 0, 0)), b: S(V(2.2, 0, 0)), w: 0.012 * k, c: "#d8cfc5", d: -98 });
    rect(x - 0.24, h, x + 0.22, h - 0.05, wood, 0.01);
    rect(x - 0.24, h, x - 0.2, 0, wood); rect(x + 0.18, h - 0.05, x + 0.22, 0, wood);
    rect(x - 0.27, h + 0.5, x - 0.22, h - 0.05, wood, 0.01);
  }
  if (sc.pillow) { const [px, py] = sc.pillow; rect(px - 0.2, py + 0.08, px + 0.2, py - 0.04, "#e3d8cb", 0.04); }

  const W = solveScene(sc, t);
  sc.figs.forEach((f, i) => {
    const w = W[i], C = COLS[f.who], s = f.s, dz = f.dz;
    const dep = (p) => p.z + dz;
    const farLeg = w.hipR.z < w.hipL.z - 1e-3 ? "R" : w.hipL.z < w.hipR.z - 1e-3 ? "L" : null;
    const farArm = w.shR.z < w.shL.z - 1e-3 ? "R" : w.shL.z < w.shR.z - 1e-3 ? "L" : null;
    const ln = (a, b, wd, c, d) => line(a, b, wd * s, c, d !== undefined ? d : (dep(a) + dep(b)) / 2);
    ["R", "L"].forEach((sd) => {
      const cl = farLeg === sd ? C.far : C.near, ca = farArm === sd ? C.far : C.near;
      ln(w["hip" + sd], w["knee" + sd], 0.11, cl);
      ln(w["knee" + sd], w["ankle" + sd], 0.085, cl);
      ln(w["heel" + sd], w["toe" + sd], 0.05, cl);
      ln(w["ankle" + sd], w["heel" + sd], 0.05, cl);
      ln(w["sh" + sd], w["elbow" + sd], 0.075, ca);
      ln(w["elbow" + sd], w["hand" + sd], 0.065, ca);
    });
    const dT = (dep(w.pel) + dep(w.sh)) / 2;
    poly([w.hipL, w.hipR, w.shR, w.shL], C.near, dT);
    ln(w.pel, w.sh, 0.14, C.near, dT);
    ln(w.hipL, w.hipR, 0.12, C.near, dT);
    ln(w.shL, w.shR, 0.11, C.near, dT);
    ln(w.sh, w.neck, 0.06, C.near, dT);
    circ(w.head, 0.105 * s, C.near, dep(w.head));
  });

  prims.sort((a, b) => a.d - b.d);
  ctx.clearRect(0, 0, Wd, Ht);
  ctx.lineCap = "round"; ctx.lineJoin = "round";
  prims.forEach((o) => {
    if (o.k === "line") { ctx.strokeStyle = o.c; ctx.lineWidth = o.w; ctx.beginPath(); ctx.moveTo(o.a[0], o.a[1]); ctx.lineTo(o.b[0], o.b[1]); ctx.stroke(); }
    else if (o.k === "circ") { ctx.fillStyle = o.c; ctx.beginPath(); ctx.arc(o.a[0], o.a[1], o.r, 0, Math.PI * 2); ctx.fill(); }
    else if (o.k === "poly") { ctx.fillStyle = o.c; ctx.beginPath(); o.p.forEach((q, j) => (j ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.closePath(); ctx.fill(); }
    else if (o.k === "rect") {
      const x = Math.min(o.a[0], o.b[0]), y = Math.min(o.a[1], o.b[1]), w = Math.abs(o.b[0] - o.a[0]), h = Math.abs(o.b[1] - o.a[1]);
      ctx.fillStyle = o.c; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, o.rr); else ctx.rect(x, y, w, h); ctx.fill();
    }
  });
}
