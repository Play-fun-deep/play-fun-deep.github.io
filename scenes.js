
const mix = (a, b, f) => V(a.x + (b.x - a.x) * f, a.y + (b.y - a.y) * f, a.z + (b.z - a.z) * f);
const at = (p, dx, dy, dz) => V(p.x + dx, p.y + dy, p.z + (dz || 0));

const HER = { who: "A", s: 0.93, dz: 0 };
const HIM = { who: "B", s: 1, dz: 0.001 };

const SUP = { R: [90, 0, 0], h: 20 };
const FACE_L = { R: [0, 0, 180] };

const SCENES = [
  {
    id: "mis_wrap", group: "传教士位 Missionary", title: "双腿环腰", bed: "mat", pillow: [-0.72, 0.1],
    tl: [[1, 0.9], [0, 0.9]],
    figs: [
      Object.assign({}, HER, {
        base: Object.assign({}, SUP, { pole: { legR: [1, 0.3, 1.2], legL: [1, 0.3, -1.2], armR: [-0.3, 0.3, 1], armL: [-0.3, 0.3, -1] } }),
        keys: [{ root: [0, 0.09, 0] }, { root: [0.01, 0.1, 0], R: [87, 0, 0] }],
        link: (o) => ({ ik: {
          legR: at(o.pel, 0.13, 0.12, -0.03), legL: at(o.pel, 0.13, 0.12, 0.03),
          armR: at(mix(o.pel, o.sh, 0.3), 0, 0.03, 0.13), armL: at(mix(o.pel, o.sh, 0.3), 0, 0.03, -0.13),
        } }),
      }),
      Object.assign({}, HIM, {
        base: Object.assign({}, FACE_L, { h: 5,
          ftR: [0, 0], ftL: [0, 0], ik: { legR: [0.88, 0.17, -0.1], legL: [0.88, 0.17, 0.1], armR: [-0.36, 0.03, -0.24], armL: [-0.36, 0.03, 0.24] },
          pole: { legR: [0, -1, 0.2], legL: [0, -1, -0.2], armR: [-1, 0, 1], armL: [-1, 0, -1] } }),
        keys: [{ root: [0.06, 0.25, 0], t: 71 }, { root: [0.0, 0.23, 0], t: 73 }],
      }),
    ],
  },
  {
    id: "mis_closed", group: "传教士位 Missionary", title: "双腿并拢伸直", bed: "mat", pillow: [-0.72, 0.1],
    tl: [[1, 0.9], [0, 0.9]],
    figs: [
      Object.assign({}, HER, {
        base: Object.assign({}, SUP, { thR: [0, 1], thL: [0, 1], snR: [0, 1], snL: [0, 1], pole: { armR: [-0.3, 0.3, 1], armL: [-0.3, 0.3, -1] } }),
        keys: [{ root: [0, 0.09, 0] }, { root: [0, 0.095, 0], R: [89, 0, 0] }],
        link: (o) => ({ ik: { armR: at(o.sh, 0.04, 0.07, 0.13), armL: at(o.sh, 0.04, 0.07, -0.13) } }),
      }),
      Object.assign({}, HIM, {
        base: Object.assign({}, FACE_L, { h: 5,
          ftR: [0, 0], ftL: [0, 0], ik: { legR: [0.84, 0.17, -0.24], legL: [0.84, 0.17, 0.24], armR: [-0.3, 0.03, -0.24], armL: [-0.3, 0.03, 0.24] },
          pole: { legR: [0, -1, 0.3], legL: [0, -1, -0.3], armR: [-1, -1, 0.6], armL: [-1, -1, -0.6] } }),
        keys: [{ root: [0.04, 0.235, 0], t: 74 }, { root: [0.0, 0.22, 0], t: 75 }],
      }),
    ],
  },
  {
    id: "mis_up", group: "传教士位 Missionary", title: "双腿抬高", bed: "mat", pillow: [-0.7, 0.07],
    tl: [[1, 0.9], [0, 0.9]],
    figs: [
      Object.assign({}, HER, {
        base: { R: [100, 0, 0], h: 32, ik: { armR: [-0.22, 0.03, 0.32], armL: [-0.22, 0.03, -0.32] }, pole: { legR: [1, 0.5, 0.25], legL: [1, 0.5, -0.25], armR: [-0.3, 0, 1], armL: [-0.3, 0, -1] } },
        keys: [{ root: [0, 0.17, 0] }, { root: [-0.01, 0.17, 0] }],
        link: (o) => ({ ik: { legR: at(o.shL, 0.1, 0.05, 0.03), legL: at(o.shR, 0.1, 0.05, -0.03) } }),
      }),
      Object.assign({}, HIM, {
        base: Object.assign({}, FACE_L, { h: 10,
          ftR: [-90, 0], ftL: [-90, 0], ik: { legR: [0.9, 0.05, -0.14], legL: [0.9, 0.05, 0.14] },
          pole: { legR: [0, -1, 0.1], legL: [0, -1, -0.1], armR: [-1, -0.3, 1], armL: [-1, -0.3, -1] } }),
        keys: [{ root: [0.1, 0.33, 0], t: 32 }, { root: [0.05, 0.32, 0], t: 35 }],
        link: (o) => ({ ik: { armR: mix(o.hipL, o.kneeL, 0.6), armL: mix(o.hipR, o.kneeR, 0.6) } }),
      }),
    ],
  },
  {
    id: "mis_cat", group: "传教士位 Missionary", title: "贴身研磨（CAT）", bed: "mat", pillow: [-0.72, 0.1],
    tl: [[1, 1.0], [0, 1.0]],
    figs: [
      Object.assign({}, HER, {
        base: Object.assign({}, SUP, { thR: [8, 7], thL: [8, 7], snR: [2, 7], snL: [2, 7], pole: { armR: [-0.3, 0.3, 1], armL: [-0.3, 0.3, -1] } }),
        keys: [{ root: [0, 0.09, 0] }, { root: [0, 0.09, 0] }],
        link: (o) => ({ ik: { armR: at(o.sh, 0.06, 0.07, 0.13), armL: at(o.sh, 0.06, 0.07, -0.13) } }),
      }),
      Object.assign({}, HIM, {
        base: Object.assign({}, FACE_L, { h: 8,
          ftR: [0, 0], ftL: [0, 0], ik: { legR: [0.78, 0.17, -0.05], legL: [0.78, 0.17, 0.05], armR: [-0.36, 0.03, -0.25], armL: [-0.36, 0.03, 0.25] },
          pole: { legR: [0, -1, 0.1], legL: [0, -1, -0.1], armR: [-1, -1, 0.6], armL: [-1, -1, -0.6] } }),
        keys: [{ root: [-0.1, 0.205, 0], t: 80 }, { root: [-0.04, 0.2, 0], t: 81 }],
      }),
    ],
  },

  {
    id: "cowgirl", group: "女上位 Cowgirl", title: "面对面跨坐", bed: "mat", pillow: [-0.72, 0.1],
    tl: [[1, 1.0], [0, 1.0]],
    figs: [
      Object.assign({}, HIM, {
        base: Object.assign({}, SUP, { thR: [0, 4], thL: [0, 4], snR: [0, 3], snL: [0, 3], pole: { armR: [-0.3, 0, 1], armL: [-0.3, 0, -1] } }),
        keys: [{ root: [0, 0.09, 0] }, { root: [0, 0.09, 0] }],
        link: (o) => ({ ik: { armR: at(mix(o.hipL, o.kneeL, 0.45), 0, 0.04, 0.02), armL: at(mix(o.hipR, o.kneeR, 0.45), 0, 0.04, -0.02) } }),
      }),
      Object.assign({}, HER, { dz: 0.002,
        base: Object.assign({}, FACE_L, { h: 18,
          ftR: [-90, 0], ftL: [-90, 0], ik: { legR: [0.28, 0.05, -0.33], legL: [0.28, 0.05, 0.33] },
          pole: { legR: [1, -0.4, 1], legL: [1, -0.4, -1], armR: [-1, 0, 0.5], armL: [-1, 0, -0.5] } }),
        keys: [{ root: [0.03, 0.26, 0], t: 10 }, { root: [-0.04, 0.255, 0], t: 18 }],
        link: (o) => ({ ik: { armR: at(mix(o.pel, o.sh, 0.72), 0, 0.08, -0.1), armL: at(mix(o.pel, o.sh, 0.72), 0, 0.08, 0.1) } }),
      }),
    ],
  },
  {
    id: "cow_lean", group: "女上位 Cowgirl", title: "上身趴下贴身", bed: "mat", pillow: [-0.72, 0.1],
    tl: [[1, 1.0], [0, 1.0]],
    figs: [
      Object.assign({}, HIM, {
        base: Object.assign({}, SUP, { h: 15, thR: [0, 6], thL: [0, 6], snR: [0, 2], snL: [0, 2], pole: { armR: [-0.3, 0.3, 1], armL: [-0.3, 0.3, -1] } }),
        keys: [{ root: [0, 0.09, 0] }, { root: [0, 0.09, 0] }],
        link: (o) => ({ ik: { armR: at(mix(o.pel, o.sh, 0.55), 0, 0.08, 0.12), armL: at(mix(o.pel, o.sh, 0.55), 0, 0.08, -0.12) } }),
      }),
      Object.assign({}, HER, { dz: 0.002,
        base: Object.assign({}, FACE_L, { h: 10,
          ftR: [-90, 0], ftL: [-90, 0], ik: { legR: [0.44, 0.05, -0.3], legL: [0.44, 0.05, 0.3], armR: [-0.36, 0.03, -0.24], armL: [-0.36, 0.03, 0.24] },
          pole: { legR: [1, -0.4, 1], legL: [1, -0.4, -1], armR: [-1, -1, 0.6], armL: [-1, -1, -0.6] } }),
        keys: [{ root: [0.03, 0.235, 0], t: 73 }, { root: [-0.03, 0.235, 0], t: 74 }],
      }),
    ],
  },
  {
    id: "reverse", group: "反向女上位 Reverse cowgirl", title: "背对跨坐，上身前倾", bed: "mat", pillow: [-0.72, 0.1],
    tl: [[1, 1.0], [0, 1.0]],
    figs: [
      Object.assign({}, HIM, {
        base: Object.assign({}, SUP, { thR: [0, 6], thL: [0, 6], snR: [0, 2], snL: [0, 2], ik: { armR: [-0.15, 0.03, 0.3], armL: [-0.15, 0.03, -0.3] }, pole: { armR: [-0.3, 0, 1], armL: [-0.3, 0, -1] } }),
        keys: [{ root: [0, 0.09, 0] }, { root: [0, 0.09, 0] }],
      }),
      Object.assign({}, HER, { dz: 0.002,
        base: { R: [0, 0, 0], h: -10,
          ftR: [-90, 0], ftL: [-90, 0], ik: { legR: [-0.3, 0.05, 0.33], legL: [-0.3, 0.05, -0.33] },
          pole: { legR: [1, -0.4, 1], legL: [1, -0.4, -1], armR: [-1, 0, 1], armL: [-1, 0, -1] } },
        keys: [{ root: [0.0, 0.265, 0], t: 38 }, { root: [0.05, 0.26, 0], t: 44 }],
        link: (o) => ({ ik: { armR: at(mix(o.hipR, o.kneeR, 0.62), 0, 0.06, 0.03), armL: at(mix(o.hipL, o.kneeL, 0.62), 0, 0.06, -0.03) } }),
      }),
    ],
  },
  {
    id: "squat", group: "蹲姿 Squatting", title: "女上位改成双脚踩床蹲着", bed: "mat", pillow: [-0.72, 0.1],
    tl: [[1, 0.8], [0, 0.8]],
    figs: [
      Object.assign({}, HIM, {
        base: Object.assign({}, SUP, { thR: [0, 4], thL: [0, 4], snR: [0, 3], snL: [0, 3], ik: { armR: [0.05, 0.03, 0.32], armL: [0.05, 0.03, -0.32] }, pole: { armR: [-0.3, 0, 1], armL: [-0.3, 0, -1] } }),
        keys: [{ root: [0, 0.09, 0] }, { root: [0, 0.09, 0] }],
      }),
      Object.assign({}, HER, { dz: 0.002,
        base: Object.assign({}, FACE_L, { h: 15,
          ik: { legR: [-0.1, 0.07, -0.3], legL: [-0.1, 0.07, 0.3] },
          pole: { legR: [1, 0.4, 1], legL: [1, 0.4, -1], armR: [-1, 0, 1], armL: [-1, 0, -1] } }),
        keys: [{ root: [0.02, 0.27, 0], t: 14 }, { root: [0.02, 0.37, 0], t: 10 }],
        link: (o, me) => ({ ik: { armR: at(me.kneeR, 0.02, 0.05, 0), armL: at(me.kneeL, 0.02, 0.05, 0) } }),
      }),
    ],
  },

  {
    id: "doggy", group: "后入 Doggy style", title: "跪趴，上身低、臀部高", bed: "mat",
    tl: [[1, 0.9], [0, 0.9]],
    figs: [
      Object.assign({}, HER, {
        base: { R: [0, 0, 0], t: 117, h: -48,
          ftR: [-90, 0], ftL: [-90, 0], ik: { legR: [-0.4, 0.05, 0.12], legL: [-0.4, 0.05, -0.12], armR: [0.72, 0.03, 0.15], armL: [0.72, 0.03, -0.15] },
          pole: { legR: [1, -1, 0.1], legL: [1, -1, -0.1], armR: [-1, -1, 0.4], armL: [-1, -1, -0.4] } },
        keys: [{ root: [0, 0.455, 0] }, { root: [-0.025, 0.455, 0] }],
      }),
      Object.assign({}, HIM, {
        base: { R: [0, 0, 0], h: 12,
          ftR: [-90, 0], ftL: [-90, 0], ik: { legR: [-0.64, 0.05, 0.14], legL: [-0.64, 0.05, -0.14] },
          pole: { legR: [1, -1, 0.1], legL: [1, -1, -0.1], armR: [-1, -0.5, 0.6], armL: [-1, -0.5, -0.6] } },
        keys: [{ root: [-0.17, 0.49, 0], t: 8 }, { root: [-0.11, 0.48, 0], t: 11 }],
        link: (o) => ({ ik: { armR: at(o.hipR, 0.02, 0.05, 0.08), armL: at(o.hipL, 0.02, 0.05, -0.08) } }),
      }),
    ],
  },
  {
    id: "prone", group: "并腿趴着 Prone bone", title: "平趴、双腿并拢", bed: "mat", pillow: [0.7, 0.07],
    tl: [[1, 0.9], [0, 0.9]],
    figs: [
      Object.assign({}, HER, {
        base: { R: [-90, 0, 0], h: -25, thR: [0, -1], thL: [0, -1], snR: [0, 0], snL: [0, 0],
          ik: { armR: [0.66, 0.06, 0.2], armL: [0.66, 0.06, -0.2] }, pole: { armR: [0, 1, 1], armL: [0, 1, -1] } },
        keys: [{ root: [0, 0.08, 0] }, { root: [0, 0.08, 0] }],
      }),
      Object.assign({}, HIM, {
        base: { h: -10,
          ftR: [74, 0], ftL: [74, 0], ik: { legR: [-0.92, 0.17, 0.22], legL: [-0.92, 0.17, -0.22], armR: [0.36, 0.03, 0.27], armL: [0.36, 0.03, -0.27] },
          pole: { legR: [1, 0, 0.3], legL: [1, 0, -0.3], armR: [-1, 0, 1], armL: [-1, 0, -1] } },
        keys: [{ root: [-0.07, 0.225, 0], R: [-74, 0, 0] }, { root: [-0.02, 0.215, 0], R: [-76, 0, 0] }],
      }),
    ],
  },

  {
    id: "standing", group: "站立后入 Standing", title: "上身前倾，手扶床沿", bed: "edge", bedH: 0.66,
    tl: [[1, 0.9], [0, 0.9]],
    figs: [
      Object.assign({}, HER, {
        base: Object.assign({}, FACE_L, { h: -35,
          ik: { legR: [0.36, 0.07, -0.13], legL: [0.36, 0.07, 0.13], armR: [-0.06, 0.69, -0.18], armL: [-0.06, 0.69, 0.18] },
          pole: { legR: [1, 0, 0.1], legL: [1, 0, -0.1], armR: [-1, -0.5, 0.6], armL: [-1, -0.5, -0.6] } }),
        keys: [{ root: [0.3, 0.84, 0], t: 75 }, { root: [0.31, 0.84, 0], t: 75 }],
      }),
      Object.assign({}, HIM, {
        base: Object.assign({}, FACE_L, { h: 12,
          ik: { legR: [0.56, 0.07, -0.15], legL: [0.56, 0.07, 0.15] },
          pole: { legR: [1, 0, 0.15], legL: [1, 0, -0.15], armR: [-1, -0.5, 0.8], armL: [-1, -0.5, -0.8] } }),
        keys: [{ root: [0.47, 0.87, 0], t: 10 }, { root: [0.42, 0.865, 0], t: 13 }],
        link: (o) => ({ ik: { armR: at(o.hipR, 0.02, 0.05, -0.08), armL: at(o.hipL, 0.02, 0.05, 0.08) } }),
      }),
    ],
  },
  {
    id: "edge", group: "床边式 Edge of the bed", title: "躺床沿，对方站着", bed: "edge", pillow: [-0.8, 0.76],
    tl: [[1, 0.9], [0, 0.9]],
    figs: [
      Object.assign({}, HER, {
        base: Object.assign({}, SUP, { ik: { armR: [-0.3, 0.75, 0.3], armL: [-0.3, 0.75, -0.3] }, pole: { legR: [1, 0.3, 1.2], legL: [1, 0.3, -1.2], armR: [-0.3, 0, 1], armL: [-0.3, 0, -1] } }),
        keys: [{ root: [-0.06, 0.81, 0] }, { root: [-0.05, 0.815, 0], R: [88, 0, 0] }],
        link: (o) => ({ ik: { legR: at(o.pel, 0.13, 0.1, -0.03), legL: at(o.pel, 0.13, 0.1, 0.03) } }),
      }),
      Object.assign({}, HIM, {
        base: Object.assign({}, FACE_L, { h: 14,
          ik: { legR: [0.3, 0.07, -0.15], legL: [0.3, 0.07, 0.15] },
          pole: { legR: [1, 0, 0.15], legL: [1, 0, -0.15], armR: [-1, -0.3, 1], armL: [-1, -0.3, -1] } }),
        keys: [{ root: [0.12, 0.86, 0], t: 12 }, { root: [0.07, 0.85, 0], t: 15 }],
        link: (o) => ({ ik: { armR: mix(o.hipL, o.kneeL, 0.55), armL: mix(o.hipR, o.kneeR, 0.55) } }),
      }),
    ],
  },
  {
    id: "lotus", group: "面对面坐姿 Lotus", title: "坐在对方腿上，腿环在背后", bed: "mat",
    tl: [[1, 1.2], [0, 1.2]],
    figs: [
      Object.assign({}, HIM, {
        base: { R: [0, 0, 0], h: 0,
          ik: { legR: [0.26, 0.05, -0.1], legL: [0.3, 0.05, 0.1] },
          pole: { legR: [0.3, 0.2, 1], legL: [0.3, 0.2, -1], armR: [-0.5, -0.5, 1], armL: [-0.5, -0.5, -1] } },
        keys: [{ root: [0, 0.09, 0], t: -8 }, { root: [0, 0.09, 0], t: -10 }],
        link: (o) => ({ ik: { armR: at(mix(o.pel, o.sh, 0.6), 0.1, 0, 0.1), armL: at(mix(o.pel, o.sh, 0.6), 0.1, 0, -0.1) } }),
      }),
      Object.assign({}, HER, { dz: 0.002,
        base: Object.assign({}, FACE_L, { h: 8,
          ik: { legR: [-0.24, 0.12, -0.05], legL: [-0.24, 0.12, 0.05] },
          pole: { legR: [0.3, 0.3, 1], legL: [0.3, 0.3, -1], armR: [-0.5, 0, 1], armL: [-0.5, 0, -1] } }),
        keys: [{ root: [0.22, 0.2, 0], t: 8 }, { root: [0.2, 0.215, 0], t: 11 }],
        link: (o) => ({ ik: { armR: at(o.neck, -0.07, 0, -0.1), armL: at(o.neck, -0.07, 0, 0.1) } }),
      }),
    ],
  },
  {
    id: "chair", group: "椅子式 Chair", title: "男方坐着，女方面对面跨坐", bed: "chair",
    tl: [[1, 1.0], [0, 1.0]],
    figs: [
      Object.assign({}, HIM, {
        base: { R: [0, 0, 0], h: 4,
          ik: { legR: [0.46, 0.07, 0.15], legL: [0.46, 0.07, -0.15] },
          pole: { legR: [1, 0.3, 0.15], legL: [1, 0.3, -0.15], armR: [-0.5, -0.5, 1], armL: [-0.5, -0.5, -1] } },
        keys: [{ root: [-0.05, 0.53, 0], t: -10 }, { root: [-0.05, 0.53, 0], t: -12 }],
        link: (o) => ({ ik: { armR: at(o.hipL, 0.04, 0.06, 0.07), armL: at(o.hipR, 0.04, 0.06, -0.07) } }),
      }),
      Object.assign({}, HER, { dz: 0.002,
        base: Object.assign({}, FACE_L, { h: 6,
          ik: { legR: [-0.12, 0.07, -0.36], legL: [-0.12, 0.07, 0.36] },
          pole: { legR: [1, 0.2, 0.6], legL: [1, 0.2, -0.6], armR: [-0.5, 0, 1], armL: [-0.5, 0, -1] } }),
        keys: [{ root: [0.17, 0.67, 0], t: 6 }, { root: [0.16, 0.71, 0], t: 9 }],
        link: (o) => ({ ik: { armR: at(o.shR, -0.02, 0.03, -0.04), armL: at(o.shL, -0.02, 0.03, 0.04) } }),
      }),
    ],
  },
  {
    id: "spoon", group: "侧位 Side-lying", title: "勺子式：从后面贴着（从上往下看）", bed: "top",
    tl: [[1, 1.3], [0, 1.3]],
    figs: [
      Object.assign({}, HER, {
        base: { R: [90, 0, 0], h: 15, flat: false, thR: [58, 0], thL: [50, 0], snR: [-35, 0], snL: [-30, 0], uaR: [70, 0], faR: [110, 0], uaL: [60, 0], faL: [100, 0] },
        keys: [{ root: [0.02, 0.3, 0] }, { root: [0.02, 0.3, 0] }],
      }),
      Object.assign({}, HIM, {
        base: { R: [90, 0, 0], h: 10, flat: false, thR: [54, 0], thL: [48, 0], snR: [-32, 0], snL: [-28, 0], pole: { armR: [0.5, 0, 1], armL: [-1, 0, -0.5] } },
        keys: [{ root: [-0.06, 0.13, 0] }, { root: [-0.035, 0.14, 0] }],
        link: (o, me) => ({ ik: { armR: at(mix(o.pel, o.sh, 0.4), 0, 0.12, 0.09), armL: at(me.head, 0.02, 0.1, -0.08) } }),
      }),
    ],
  },
  {
    id: "side_face", group: "侧位 Side-lying", title: "面对面侧躺（从上往下看）", bed: "top",
    tl: [[1, 1.3], [0, 1.3]],
    figs: [
      Object.assign({}, HER, {
        base: { R: [90, 0, 0], h: 5, flat: false, thR: [35, 0], thL: [12, 0], snR: [-25, 0], snL: [-10, 0], uaL: [40, 0], faL: [70, 0], pole: { armR: [0.5, 0, 1] } },
        keys: [{ root: [0, 0.1, 0] }, { root: [0, 0.1, 0] }],
        link: (o) => ({ ik: { armR: at(mix(o.pel, o.sh, 0.7), 0, 0.02, 0.1) } }),
      }),
      Object.assign({}, HIM, {
        base: { R: [-90, 0, 180], h: 5, flat: false, thR: [12, 0], thL: [35, 0], snR: [-10, 0], snL: [-25, 0], uaR: [40, 0], faR: [70, 0], pole: { armL: [0.5, 0, -1] } },
        keys: [{ root: [0.02, 0.35, 0] }, { root: [0.02, 0.33, 0] }],
        link: (o) => ({ ik: { armL: at(mix(o.pel, o.sh, 0.45), 0, -0.02, 0.1) } }),
      }),
    ],
  },
  {
    id: "scissors", group: "侧位 Side-lying", title: "剪刀式：侧面交叉（从上往下看）", bed: "top",
    topBed: [-0.88, -0.84, 1.1, 0.8], topPillow: [-0.25, 0.76, 0.25, 0.46],
    tl: [[1, 1.2], [0, 1.2]],
    figs: [
      Object.assign({}, HER, {
        base: { R: [0, 0, -90], h: 0, flat: false, thR: [8, 10], snR: [2, 10], thL: [50, 16], snL: [-30, 16], uaR: [12, 32], faR: [22, 32], uaL: [12, 32], faL: [22, 32] },
        keys: [{ root: [0, 0, 0] }, { root: [0, 0, 0] }],
      }),
      Object.assign({}, HIM, { dz: 0.002,
        base: { R: [90, 0, 180], h: 8, flat: false, thR: [25, 0], snR: [-15, 0], thL: [12, 0], snL: [-5, 0], pole: { armL: [0.5, 0, -1] } },
        keys: [{ root: [0.17, -0.06, 0.02] }, { root: [0.14, -0.05, 0.02] }],
        link: (o, me) => ({ ik: { armL: at(mix(o.pel, o.sh, 0.35), -0.06, 0, 0.12), armR: at(me.head, 0.08, -0.06, -0.1) } }),
      }),
    ],
  },
];
