
const D2R = Math.PI / 180;
const V = (x, y, z) => ({ x, y, z: z || 0 });
const add = (a, b) => V(a.x + b.x, a.y + b.y, a.z + b.z);
const sub = (a, b) => V(a.x - b.x, a.y - b.y, a.z - b.z);
const mul = (a, k) => V(a.x * k, a.y * k, a.z * k);
const dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z;
const cross = (a, b) => V(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x);
const len = (a) => Math.sqrt(dot(a, a));
const norm = (a) => { const l = len(a); return l > 1e-9 ? mul(a, 1 / l) : V(0, 0, 0); };
const lerp = (a, b, t) => a + (b - a) * t;
const toV = (q) => (Array.isArray(q) ? V(q[0], q[1], q[2] || 0) : q);

const rotX = (v, d) => { const c = Math.cos(d * D2R), s = Math.sin(d * D2R); return V(v.x, v.y * c - v.z * s, v.y * s + v.z * c); };
const rotY = (v, d) => { const c = Math.cos(d * D2R), s = Math.sin(d * D2R); return V(v.x * c + v.z * s, v.y, -v.x * s + v.z * c); };
const rotZ = (v, d) => { const c = Math.cos(d * D2R), s = Math.sin(d * D2R); return V(v.x * c - v.y * s, v.x * s + v.y * c, v.z); };
function rotAxis(v, k, d) { // 绕单位向量 k 转 d 度
  const c = Math.cos(d * D2R), s = Math.sin(d * D2R);
  return add(add(mul(v, c), mul(cross(k, v), s)), mul(k, dot(k, v) * (1 - c)));
}

const L = { hipW: 0.17, shW: 0.36, torso: 0.50, neck: 0.09, head: 0.105, uarm: 0.29, farm: 0.27, thigh: 0.44, shin: 0.43, footF: 0.17, footB: 0.05, ankleH: 0.07 };
const W = { torso: 0.14, neck: 0.06, thigh: 0.11, shin: 0.085, foot: 0.05, uarm: 0.075, farm: 0.065 };
const COL = { body: "#5a524a", far: "#a69c92", ground: "#ddd5cc", eq: "#8a8178", eqDark: "#6b6159", pad: "#cfc5ba", padDark: "#b3a89c", band: "#d0895a", cable: "#7d746b", hot: "rgba(232,96,76,0.62)", hotFar: "rgba(232,96,76,0.32)", st: "rgba(64,132,206,0.62)", stFar: "rgba(64,132,206,0.32)" };

const limbDir = (ab, side) => {
  const a = ab[0] * D2R, b = (ab[1] || 0) * D2R;
  return V(Math.sin(a) * Math.cos(b), -Math.cos(a) * Math.cos(b), side * Math.sin(b));
};
const torsoDir = (t, s) => V(Math.sin(t * D2R) * Math.cos(s * D2R), Math.cos(t * D2R) * Math.cos(s * D2R), Math.sin(s * D2R));

const DEF = { t: 0, ts: 0, tw: 0, thR: [0, 4], thL: [0, 4], snR: [0, 4], snL: [0, 4], uaR: [4, 10], uaL: [4, 10], faR: [8, 10], faL: [8, 10], R: [0, 0, 0] };

function lerpAny(a, b, t) {
  if (a === undefined) return b;
  if (b === undefined) return a;
  if (typeof a === "number") return lerp(a, b, t);
  if (Array.isArray(a)) return a.map((x, i) => lerpAny(x, b[i], t));
  if (a && typeof a === "object") { const o = {}; new Set([...Object.keys(a), ...Object.keys(b)]).forEach((k) => { o[k] = lerpAny(a[k], b[k], t); }); return o; }
  return t < 0.5 ? a : b;
}

function ik3(a, b, l1, l2, pole) {
  const d0 = sub(b, a);
  const dist = Math.max(Math.abs(l1 - l2) + 1e-4, Math.min(len(d0), l1 + l2 - 1e-4));
  const dn = norm(d0);
  const ca = (l1 * l1 + dist * dist - l2 * l2) / (2 * l1 * dist);
  const A = Math.acos(Math.max(-1, Math.min(1, ca)));
  let pn = sub(pole, mul(dn, dot(pole, dn)));
  if (len(pn) < 1e-6) pn = V(0, 1, 0);
  pn = norm(pn);
  const j = add(add(a, mul(dn, l1 * Math.cos(A))), mul(pn, l1 * Math.sin(A)));
  return { j, end: add(j, mul(norm(sub(b, j)), l2)) };
}

const RAD = { pel: 0.07, sh: 0.07, head: L.head, knee: 0.05, ankle: 0.04, toe: 0.025, heel: 0.025, elbow: 0.037, hand: 0.033 };
function solve(pose0) {
  const p = Object.assign({}, DEF, pose0);
  const [pitch, roll, yaw] = p.R;
  const R = (v) => rotY(rotX(rotZ(v, pitch), roll), yaw);
  const b = {};
  b.pel = V(0, 0, 0);
  b.hipR = V(0, 0, L.hipW / 2); b.hipL = V(0, 0, -L.hipW / 2);
  const td = torsoDir(p.t, p.ts);
  const z0 = norm(sub(V(0, 0, 1), mul(td, td.z)));
  const zax = rotAxis(z0, td, -p.tw);
  b.sh = mul(td, L.torso);
  b.shR = add(b.sh, mul(zax, L.shW / 2)); b.shL = sub(b.sh, mul(zax, L.shW / 2));
  const tf = norm(cross(td, zax)); // 胸口朝向
  const TF = (v) => add(add(mul(tf, v.x), mul(td, v.y)), mul(zax, v.z)); // 躯干坐标 → 身体坐标
  const hs = (p.hs || 0) * D2R; // hs：头往右侧倒的角度（耳朵靠向右肩为正，相对躯干）
  const hd = TF(V(Math.sin((p.h || 0) * D2R) * Math.cos(hs), Math.cos((p.h || 0) * D2R) * Math.cos(hs), Math.sin(hs)));
  b.neck = add(b.sh, mul(hd, L.neck)); b.head = add(b.neck, mul(hd, L.head * 0.95));
  [["R", 1], ["L", -1]].forEach(([s, sg]) => {
    b["knee" + s] = add(b["hip" + s], mul(limbDir(p["th" + s], sg), L.thigh));
    b["ankle" + s] = add(b["knee" + s], mul(limbDir(p["sn" + s], sg), L.shin));
    b["elbow" + s] = add(b["sh" + s], mul(TF(limbDir(p["ua" + s], sg)), L.uarm));
    b["hand" + s] = add(b["elbow" + s], mul(TF(limbDir(p["fa" + s], sg)), L.farm));
  });
  const w = {};
  Object.keys(b).forEach((k) => { w[k] = R(b[k]); });
  const fwd = R(tf), up = R(td), right = R(zax), bodyFwd = R(V(1, 0, 0));
  let T = V(0, 0, 0);
  if (p.root) T = sub(toV(p.root), w.pel);
  else if (p.anchor) T = sub(toV(p.anchor[1]), w[p.anchor[0]]);
  Object.keys(w).forEach((k) => { w[k] = add(w[k], T); });
  w._fwd = fwd; w._up = up; w._right = right;
  const ik = Object.assign({}, p.ik || {}), pole = p.pole || {};
  Object.keys(p.ikT || {}).forEach((k) => { ik[k] = add(w.sh, add(add(mul(fwd, p.ikT[k][0]), mul(up, p.ikT[k][1])), mul(right, p.ikT[k][2] || 0))); });
  const tgt = (q) => (typeof q === "string" ? resolvePt(q, w) : toV(q));
  const poleOf = (k, dflt) => R(toV(pole[k] || dflt));
  const legT = {}, armT = {};
  ["R", "L"].forEach((s) => { if (ik["leg" + s]) legT[s] = tgt(ik["leg" + s]); if (ik["arm" + s]) armT[s] = tgt(ik["arm" + s]); });
  [["R", 1], ["L", -1]].forEach(([s, sg]) => {
    if (legT[s]) { const r = ik3(w["hip" + s], legT[s], L.thigh, L.shin, poleOf("leg" + s, [1, 0, 0.12 * sg])); w["knee" + s] = r.j; w["ankle" + s] = r.end; }
    if (armT[s]) { const r = ik3(w["sh" + s], armT[s], L.uarm, L.farm, poleOf("arm" + s, [-1, -0.3, 0.35 * sg])); w["elbow" + s] = r.j; w["hand" + s] = r.end; }
  });
  const fds = {};
  [["R", 1], ["L", -1]].forEach(([s, sg]) => {
    const an = w["ankle" + s], shinD = norm(sub(an, w["knee" + s]));
    let fd = norm(sub(bodyFwd, mul(shinD, dot(bodyFwd, shinD))));
    if (len(fd) < 0.5) fd = norm(sub(R(V(0, -1, 0)), mul(shinD, dot(R(V(0, -1, 0)), shinD))));
    if (p["ft" + s]) fd = R(limbDir(p["ft" + s], sg));
    fds[s] = { fd, shinD };
    w["toe" + s] = add(an, mul(fd, L.footF)); w["heel" + s] = sub(an, mul(fd, L.footB));
  });
  if (!p.root && !p.anchor) {
    let minY = Infinity;
    ["pel", "sh", "head", "kneeR", "kneeL", "ankleR", "ankleL", "elbowR", "elbowL", "handR", "handL", "toeR", "toeL", "heelR", "heelL"].forEach((k) => {
      const base = k.replace(/[RL]$/, "");
      const r = base === "ankle" ? (fds[k.slice(-1)].fd.y > -0.5 ? Math.min(L.ankleH, 0.05) : 0.04) : RAD[base] || 0.04;
      minY = Math.min(minY, w[k].y - r);
    });
    const dx = -w.pel.x, dy = -minY + (p.lift || 0), dz = -w.pel.z;
    Object.keys(w).forEach((k) => { if (k[0] !== "_") w[k] = add(w[k], V(dx, dy, dz)); });
  }
  ["R", "L"].forEach((s) => {
    const an = w["ankle" + s], { fd, shinD } = fds[s];
    if (p.flat === false || p["ft" + s] || !(an.y < 0.16 && Math.abs(shinD.y) > 0.3)) return;
    let hz = V(fd.x, 0, fd.z);
    if (len(hz) < 1e-3) hz = V(bodyFwd.x, 0, bodyFwd.z);
    hz = norm(hz);
    w["toe" + s] = V(an.x + hz.x * L.footF, 0.012, an.z + hz.z * L.footF);
    w["heel" + s] = V(an.x - hz.x * L.footB, 0.012, an.z - hz.z * L.footB);
  });
  return w;
}

function phase(tl, t) { // 返回 { a: 起点关键帧, b: 终点关键帧, f: 0~1 }
  const T = tl.reduce((s, x) => s + x[1], 0);
  let tt = ((t % T) + T) % T, prev = 0;
  for (const [to, d] of tl) {
    if (tt <= d) { const r = d ? tt / d : 1; return { a: prev, b: to, f: 0.5 - 0.5 * Math.cos(Math.PI * r) }; }
    tt -= d; prev = to;
  }
  return { a: prev, b: prev, f: 0 };
}
function withBase(base, k) {
  const r = Object.assign({}, base || {}, k);
  ["ik", "ikT", "pole"].forEach((f) => { if (base && base[f] && k[f]) r[f] = Object.assign({}, base[f], k[f]); });
  return r;
}
function poseAt(m, ph) {
  const K = m.keys;
  return lerpAny(withBase(m.base, K[ph.a]), withBase(m.base, K[ph.b]), ph.f);
}

function resolvePt(q, w) {
  if (typeof q === "string") {
    if (q.startsWith("T:")) { const [x, y, z] = q.slice(2).split(",").map(Number); return add(w.sh, add(add(mul(w._fwd, x), mul(w._up, y)), mul(w._right, z || 0))); }
    const [name, ...off] = q.split("+");
    let base;
    if (name.startsWith("mid:")) { const [, a, b] = name.split(":"); base = mul(add(w[a], w[b]), 0.5); } else base = w[name];
    return off.length ? add(base, toV(off[0].split(",").map(Number))) : base;
  }
  return toV(q);
}

function camOf(m) {
  const v = m.view === "front" ? -90 : m.view === "q" ? -35 : m.view === "qb" ? 35 : typeof m.view === "number" ? m.view : 0;
  return (p) => { const q = rotY(p, v); return { x: q.x, y: q.y, d: q.z }; };
}

function frame(id, t, Wd, Ht, MOVES) {
  const m = MOVES[id];
  const cam = camOf(m);
  const ph = phase(m.tl, t);
  const w = solve(poseAt(m, ph));
  if (!m._box) m._box = boxOf(m, cam);
  const [x0, x1, y0, y1] = m._box;
  const k = Math.min(Wd / (x1 - x0), Ht / (y1 - y0));
  const ox = (Wd - (x1 - x0) * k) / 2 - x0 * k, oy = Ht - (Ht - (y1 - y0) * k) / 2 + y0 * k;
  const S = (p) => { const c = cam(p); return [ox + c.x * k, oy - c.y * k, c.d]; };
  const prims = [];
  const P = (d, o) => { o.d = d; prims.push(o); };
  const line = (a, b, wd, c, dd) => { const A = S(a), B = S(b); P(dd !== undefined ? dd : (A[2] + B[2]) / 2, { k: "line", a: [A[0], A[1]], b: [B[0], B[1]], w: wd * k, c }); };
  const circ = (a, r, c, dd) => { const A = S(a); P(dd !== undefined ? dd : A[2], { k: "circ", a: [A[0], A[1]], r: r * k, c }); };
  const poly = (pts, c, dd, stroke) => { const Q = pts.map(S); P(dd !== undefined ? dd : Q.reduce((s, q) => s + q[2], 0) / Q.length, { k: "poly", p: Q.map((q) => [q[0], q[1]]), c, s: stroke }); };
  const disc = (c0, r, ax, fill, stroke, wd, dd) => { // 圆盘（杠铃片、滚轮）：在垂直于 ax 的平面上
    const a = norm(toV(ax)); let u = norm(cross(a, V(0, 1, 0))); if (len(u) < 0.1) u = norm(cross(a, V(1, 0, 0)));
    const v = cross(a, u), pts = [];
    for (let i = 0; i < 28; i++) { const th = (i / 28) * Math.PI * 2; pts.push(add(c0, add(mul(u, r * Math.cos(th)), mul(v, r * Math.sin(th))))); }
    const Q = pts.map(S); P(dd !== undefined ? dd : S(c0)[2], { k: "poly", p: Q.map((q) => [q[0], q[1]]), c: fill, s: stroke, sw: (wd || 0.03) * k });
  };

  const g0 = S(V(0, 0, 0));
  prims.push({ k: "line", a: [6, g0[1]], b: [Wd - 6, g0[1]], w: 0.012 * k, c: COL.ground, d: -99 });

  (m.props || []).forEach((q) => drawProp(q, w, { line, circ, poly, disc, S }));
  (m.propsAt ? m.propsAt(w, ph) : []).forEach((q) => drawProp(q, w, { line, circ, poly, disc, S }));

  const depth = (pt) => S(pt)[2];
  const farLeg = depth(w.hipR) < depth(w.hipL) - 1e-3 ? "R" : depth(w.hipL) < depth(w.hipR) - 1e-3 ? "L" : null;
  const farArm = depth(w.shR) < depth(w.shL) - 1e-3 ? "R" : depth(w.shL) < depth(w.shR) - 1e-3 ? "L" : null;
  const side = m.only; // 单侧动作只画一条腿 / 手臂时用
  ["R", "L"].forEach((s) => {
    const cl = farLeg === s ? COL.far : COL.body, ca = farArm === s ? COL.far : COL.body;
    line(w["hip" + s], w["knee" + s], W.thigh, cl);
    line(w["knee" + s], w["ankle" + s], W.shin, cl);
    line(w["heel" + s], w["toe" + s], W.foot, cl, (depth(w["heel" + s]) + depth(w["toe" + s])) / 2);
    line(w["ankle" + s], w["heel" + s], W.foot, cl);
    line(w["sh" + s], w["elbow" + s], W.uarm, ca);
    line(w["elbow" + s], w["hand" + s], W.farm, ca);
  });
  const dT = (depth(w.pel) + depth(w.sh)) / 2;
  poly([w.hipL, w.hipR, w.shR, w.shL], COL.body, dT);
  line(w.pel, w.sh, W.torso, COL.body, dT);
  line(w.hipL, w.hipR, 0.12, COL.body, dT);
  line(w.shL, w.shR, 0.11, COL.body, dT);
  line(w.sh, w.neck, W.neck, COL.body, dT);
  circ(w.head, L.head, COL.body, depth(w.head));
  hotSpots(m.hot || [], w, { line, circ, depth, farLeg, farArm, only: m.hotSide, st: m.st });

  prims.sort((a, b) => a.d - b.d);
  return prims;
}

function hotSpots(hot, w, g) {
  const { line, circ, depth, farLeg, farArm, only } = g; // only = "R" / "L"：单侧动作只标做动作那一侧
  const HOT = g.st ? COL.st : COL.hot, FAR = g.st ? COL.stFar : COL.hotFar;
  const fwd = w._fwd, up = w._up, right = w._right;
  const ortho = (v, axis) => norm(sub(v, mul(axis, dot(v, axis))));
  const seg = (a, b, f0, f1, offDir, off, wd, c, dd) => {
    const d = sub(b, a);
    line(add(add(a, mul(d, f0)), mul(offDir, off)), add(add(a, mul(d, f1)), mul(offDir, off)), wd, c, dd);
  };
  ["R", "L"].forEach((s) => {
    if (only && s !== only) return;
    const sg = s === "R" ? 1 : -1;
    const legC = farLeg === s ? FAR : HOT, armC = farArm === s ? FAR : HOT;
    const thighD = norm(sub(w["knee" + s], w["hip" + s])), shinD = norm(sub(w["ankle" + s], w["knee" + s]));
    const uaD = norm(sub(w["elbow" + s], w["sh" + s]));
    const thFront = ortho(add(fwd, mul(up, 0.0)), thighD); // 大腿前侧
    const kneeBend = ortho(sub(w["knee" + s], mul(add(w["hip" + s], w["ankle" + s]), 0.5)), thighD);
    const tf = len(sub(w["knee" + s], mul(add(w["hip" + s], w["ankle" + s]), 0.5))) > 0.03 ? kneeBend : thFront;
    const dTh = depth(mul(add(w["hip" + s], w["knee" + s]), 0.5)) + 0.002;
    const dSn = depth(mul(add(w["knee" + s], w["ankle" + s]), 0.5)) + 0.002;
    const dUa = depth(mul(add(w["sh" + s], w["elbow" + s]), 0.5)) + 0.002;
    const elbBend = ortho(sub(w["elbow" + s], mul(add(w["sh" + s], w["hand" + s]), 0.5)), uaD);
    const uaBack = len(sub(w["elbow" + s], mul(add(w["sh" + s], w["hand" + s]), 0.5))) > 0.03 ? elbBend : ortho(mul(fwd, -1), uaD);
    if (hot.includes("quad")) seg(w["hip" + s], w["knee" + s], 0.15, 0.82, tf, 0.03, 0.05, legC, dTh);
    if (hot.includes("ham")) seg(w["hip" + s], w["knee" + s], 0.15, 0.82, mul(tf, -1), 0.03, 0.05, legC, dTh);
    if (hot.includes("adductor")) seg(w["hip" + s], w["knee" + s], 0.12, 0.7, ortho(mul(right, -sg), thighD), 0.03, 0.045, legC, dTh);
    if (hot.includes("calf")) seg(w["knee" + s], w["ankle" + s], 0.1, 0.5, ortho(mul(fwd, -1), shinD), 0.022, 0.05, legC, dSn);
    if (hot.includes("glute")) circ(add(add(w["hip" + s], mul(fwd, -0.06)), mul(up, -0.02)), 0.062, legC, depth(w["hip" + s]) + 0.003);
    if (hot.includes("abductor")) circ(add(add(w["hip" + s], mul(right, sg * 0.05)), mul(up, 0.05)), 0.05, legC, depth(w["hip" + s]) + 0.004);
    if (hot.includes("bicep")) seg(w["sh" + s], w["elbow" + s], 0.2, 0.85, mul(uaBack, -1), 0.02, 0.045, armC, dUa);
    if (hot.includes("tricep")) seg(w["sh" + s], w["elbow" + s], 0.2, 0.85, uaBack, 0.02, 0.045, armC, dUa);
    const shD = depth(w["sh" + s]) + 0.003;
    if (hot.includes("delt_f")) circ(add(w["sh" + s], mul(fwd, 0.035)), 0.048, armC, shD);
    if (hot.includes("delt_s")) circ(add(add(w["sh" + s], mul(right, sg * 0.035)), mul(up, 0.01)), 0.048, armC, shD);
    if (hot.includes("delt_r")) circ(add(w["sh" + s], mul(fwd, -0.035)), 0.048, armC, shD);
    if (hot.includes("forearm")) seg(w["elbow" + s], w["hand" + s], 0.12, 0.8, ortho(mul(up, -1), norm(sub(w["hand" + s], w["elbow" + s]))), 0.015, 0.04, armC, depth(mul(add(w["elbow" + s], w["hand" + s]), 0.5)) + 0.002);
    if (hot.includes("hipflex")) seg(w["hip" + s], w["knee" + s], -0.08, 0.32, thFront, 0.035, 0.055, legC, dTh);
    if (hot.includes("neck")) line(add(w["sh" + s], mul(up, 0.02)), add(add(w.neck, mul(right, sg * 0.03)), mul(up, 0.03)), 0.04, armC, Math.max(depth(w.neck), depth(w["sh" + s])) + 0.004);
    const sideC = farArm === s ? FAR : HOT;
    if (hot.includes("lat")) line(add(add(w["sh" + s], mul(up, -0.08)), mul(fwd, -0.04)), add(add(add(w.pel, mul(up, 0.18)), mul(right, sg * 0.07)), mul(fwd, -0.05)), 0.06, sideC, depth(w["sh" + s]) + 0.003);
  });
  const dT = (depth(w.pel) + depth(w.sh)) / 2 + 0.004;
  if (hot.includes("chest")) line(add(add(w.shL, mul(up, -0.09)), mul(fwd, 0.06)), add(add(w.shR, mul(up, -0.09)), mul(fwd, 0.06)), 0.07, HOT, dT);
  if (hot.includes("upper_chest")) line(add(add(w.shL, mul(up, -0.05)), mul(fwd, 0.06)), add(add(w.shR, mul(up, -0.05)), mul(fwd, 0.06)), 0.06, HOT, dT);
  if (hot.includes("upback")) line(add(add(w.shL, mul(up, -0.08)), mul(fwd, -0.06)), add(add(w.shR, mul(up, -0.08)), mul(fwd, -0.06)), 0.08, HOT, dT);
  if (hot.includes("abs")) line(add(add(w.pel, mul(up, 0.08)), mul(fwd, 0.06)), add(add(w.pel, mul(up, 0.34)), mul(fwd, 0.06)), 0.07, HOT, dT);
  if (hot.includes("lowabs")) line(add(add(w.pel, mul(up, 0.05)), mul(fwd, 0.065)), add(add(w.pel, mul(up, 0.2)), mul(fwd, 0.065)), 0.07, HOT, dT);
  if (hot.includes("oblique")) line(add(add(w.pel, mul(up, 0.08)), mul(right, 0.07)), add(add(w.pel, mul(up, 0.3)), mul(right, 0.08)), 0.06, HOT, dT);
  if (hot.includes("lowback")) line(add(add(w.pel, mul(up, 0.06)), mul(fwd, -0.06)), add(add(w.pel, mul(up, 0.24)), mul(fwd, -0.06)), 0.07, HOT, dT);
  if (hot.includes("neck_b")) line(add(w.sh, mul(fwd, -0.03)), add(add(w.neck, mul(fwd, -0.035)), mul(sub(w.head, w.neck), 0.25)), 0.05, HOT, Math.max(depth(w.neck), depth(w.sh)) + 0.004);
  if (hot.includes("core")) line(add(add(w.pel, mul(up, 0.06)), mul(fwd, 0.06)), add(add(w.pel, mul(up, 0.36)), mul(fwd, 0.06)), 0.07, HOT, dT);
}

const axOf = (ax, w) => (typeof ax === "string" ? w[ax] : toV(ax || [0, 0, 1]));
function drawProp(q, w, g) {
  const { line, circ, poly, disc, S } = g;
  const at = (x) => resolvePt(x, w);
  if (q.t === "db") { // 哑铃：ax 是握把方向
    const c = at(q.at), ax = norm(axOf(q.ax, w)), h = q.h || 0.1;
    const a = add(c, mul(ax, h)), b = sub(c, mul(ax, h));
    line(a, b, 0.03, COL.eqDark);
    disc(a, q.r || 0.055, ax, COL.eqDark, COL.eqDark, 0.02); disc(b, q.r || 0.055, ax, COL.eqDark, COL.eqDark, 0.02);
  } else if (q.t === "bar") { // 杠铃：中心 + 方向，两头杠铃片
    const c = at(q.at), ax = norm(axOf(q.ax, w)), hl = q.len || 0.62, r = q.r === undefined ? 0.225 : q.r;
    line(add(c, mul(ax, hl)), sub(c, mul(ax, hl)), 0.028, COL.eqDark);
    if (r > 0) [1, -1].forEach((sg) => disc(add(c, mul(ax, sg * (hl - 0.1))), r, ax, "rgba(138,129,120,0.22)", COL.eqDark, 0.035));
  } else if (q.t === "box") { // 长方体（凳子、垫子、箱子）；rot 绕 z 轴转（上斜凳）
    const c = at(q.c), s = q.s, rz = typeof q.rot === "string" ? w[q.rot] : q.rot || 0, col = q.col || COL.pad;
    const cs = [];
    for (const dx of [-1, 1]) for (const dy of [-1, 1]) for (const dz of [-1, 1]) cs.push(add(c, rotZ(V(dx * s[0] / 2, dy * s[1] / 2, dz * s[2] / 2), rz)));
    const F = [[0, 1, 3, 2], [4, 5, 7, 6], [0, 1, 5, 4], [2, 3, 7, 6], [0, 2, 6, 4], [1, 3, 7, 5]];
    F.forEach((f, i) => poly(f.map((j) => cs[j]), i === 3 ? (q.top || COL.pad) : (q.col2 || COL.padDark), undefined));
  } else if (q.t === "line") { // 绳索、弹力带、腿
    line(at(q.a), at(q.b), q.w || 0.018, q.c === "band" ? COL.band : q.c === "cable" ? COL.cable : q.c || COL.eq, q.d);
  } else if (q.t === "disc") {
    disc(at(q.at), q.r, q.ax || [0, 0, 1], q.c || COL.eqDark, q.s || COL.eqDark, q.w);
  } else if (q.t === "ball") {
    circ(at(q.at), q.r || 0.04, q.c || COL.eqDark);
  }
}

function boxOf(m, cam) {
  let x0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  const T = m.tl.reduce((s, x) => s + x[1], 0);
  for (let i = 0; i <= 24; i++) {
    const w = solve(poseAt(m, phase(m.tl, (T * i) / 24)));
    Object.keys(w).forEach((k) => { if (k[0] === "_") return; const c = cam(w[k]); x0 = Math.min(x0, c.x); x1 = Math.max(x1, c.x); y1 = Math.max(y1, c.y); });
    const pts = [];
    (m.props || []).forEach((q) => (q.t === "box" ? ["c"] : ["at", "a", "b"]).forEach((f) => { if (q[f] !== undefined) pts.push(resolvePt(q[f], w)); }));
    pts.forEach((p) => { const c = cam(p); x0 = Math.min(x0, c.x - 0.15); x1 = Math.max(x1, c.x + 0.15); y1 = Math.max(y1, c.y + 0.1); });
  }
  const pad = 0.16;
  return [x0 - pad, x1 + pad, -0.05, Math.max(y1 + pad, 0.9)];
}

function paint(ctx, prims, Wd, Ht) {
  ctx.clearRect(0, 0, Wd, Ht);
  ctx.lineCap = "round"; ctx.lineJoin = "round";
  prims.forEach((o) => {
    if (o.k === "line") { ctx.strokeStyle = o.c; ctx.lineWidth = o.w; ctx.beginPath(); ctx.moveTo(o.a[0], o.a[1]); ctx.lineTo(o.b[0], o.b[1]); ctx.stroke(); }
    else if (o.k === "circ") { ctx.fillStyle = o.c; ctx.beginPath(); ctx.arc(o.a[0], o.a[1], o.r, 0, Math.PI * 2); ctx.fill(); }
    else if (o.k === "poly") {
      ctx.beginPath(); o.p.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.closePath();
      if (o.c) { ctx.fillStyle = o.c; ctx.fill(); }
      if (o.s) { ctx.strokeStyle = o.s; ctx.lineWidth = o.sw || 1; ctx.stroke(); }
    }
  });
}

module.exports = { frame, paint, phase, solve, poseAt, L, V };
