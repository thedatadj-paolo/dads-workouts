/* Animated movement diagrams. A demo turns a phase t (0 to 1) into a pose.
   Limbs use fixed bone lengths, so the figure never stretches.
   Angles are in degrees: 0 = forward, 90 = down, -90 = up. */
const Demos = (() => {
  const L = { torso: 64, upper: 34, fore: 32, thigh: 48, shin: 48, foot: 16 };
  const rad = d => d * Math.PI / 180;
  const polar = (p, len, deg) => [p[0] + len * Math.cos(rad(deg)), p[1] + len * Math.sin(rad(deg))];
  const mix = (a, b, k) => {
    if (typeof a === "number") return a + (b - a) * k;
    if (Array.isArray(a)) return a.map((v, i) => mix(v, b[i], k));
    if (a && typeof a === "object") return Object.fromEntries(Object.keys(a).map(key => [key, mix(a[key], b[key], k)]));
    return a;
  };
  const ease = k => k * k * (3 - 2 * k);

  // A limb target is a point [x, y] (solved), {u, f} upper and lower angles,
  // or {mid, end} points for a limb that also moves towards the viewer.
  function limb(root, target, l1, l2, bend) {
    if (target.mid) return [root, target.mid, target.end];
    if (!Array.isArray(target)) {
      const mid = polar(root, l1, target.u);
      return [root, mid, polar(mid, l2, target.f)];
    }
    const dx = target[0] - root[0], dy = target[1] - root[1];
    const d = Math.min(Math.max(Math.hypot(dx, dy), Math.abs(l1 - l2) + 1), l1 + l2 - 0.5);
    const base = Math.atan2(dy, dx) * 180 / Math.PI;
    const off = Math.acos((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)) * 180 / Math.PI;
    return [root, polar(root, l1, base + bend * off), polar(root, d, base)];
  }

  // Move through key poses and back again, with a short hold at each end.
  const rep = (...keys) => t => {
    let k = t < .08 ? 0 : t < .44 ? (t - .08) / .36 : t < .58 ? 1 : t < .96 ? 1 - (t - .58) / .38 : 0;
    k = ease(k);
    const s = k * (keys.length - 1), i = Math.min(Math.floor(s), keys.length - 2);
    return { ...mix(keys[i], keys[i + 1], s - i), k };
  };

  const line = (pts, w, cls) => `<polyline class="${cls}" stroke-width="${w}" points="${pts.map(p => p.map(n => n.toFixed(1)).join()).join(" ")}"/>`;
  const box = (x, y, w, h, cls = "pad", r = 4) => `<rect class="${cls}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>`;
  const dot = (p, r, cls) => `<circle class="${cls}" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${r}"/>`;

  // Equipment
  const seat = (x, y, back = true) =>
    line([[x + 6, y + 14], [x + 6, 216]], 7, "frame") + line([[x - 16, 217], [x + 30, 217]], 6, "frame") +
    box(x - 18, y + 9, 56, 10) + (back ? box(x - 25, y - 76, 10, 82) : "");
  const stack = (x, k) => box(x, 30, 40, 188, "tower") +
    box(x + 7, 168, 26, 44, "plate", 2) + box(x + 7, 140 - k * 46, 26, 25, "weight", 2);
  const rail = (x, y) => line([[x, y], [x, 216]], 6, "frame") + line([[x - 9, y], [x + 26, y]], 8, "frame") + line([[x + 20, y], [x + 20, 216]], 6, "frame");
  const bell = p => box(p[0] - 11, p[1] - 6, 22, 12, "weight", 4);
  const bench = x => box(x - 26, 171, 58, 11) + line([[x + 3, 182], [x + 3, 214]], 8, "frame") + line([[x - 18, 217], [x + 24, 217]], 6, "frame");
  const chair = x => box(x - 18, 171, 56, 9) + box(x - 24, 104, 8, 76) + line([[x - 19, 178], [x - 19, 216]], 6, "frame") + line([[x + 32, 178], [x + 32, 216]], 6, "frame");

  const sitFeet = x => [[x + 48, 212], [x + 40, 212]];
  const stand = { hip: [150, 116.6], lean: 0, feet: [[152, 212], [144, 212]] };
  const both = v => [v, v];

  const D = {
    "chest-press": { focus: "arms", cues: ["Push", "Slowly back"],
      pose: rep({ hip: [130, 162], lean: -3, hands: both([155, 104]), feet: sitFeet(130) }, { hip: [130, 162], lean: -3, hands: both([191, 101]), feet: sitFeet(130) }),
      back: (j, p) => stack(30, p.k) + line([[70, 44], [104, 44], [104, 28], [158, 28]], 8, "frame") + line([[104, 44], [104, 150]], 8, "frame") + seat(130, 162) + line([[158, 28], j.hand], 6, "frame") + dot([158, 28], 6, "plate"),
      front: j => line([[j.hand[0], j.hand[1] - 12], [j.hand[0], j.hand[1] + 12]], 8, "grip") },
    "seated-row": { focus: "arms", cues: ["Sit back, arms straight", "Now pull", "Slowly forward"], secs: 5.5,
      pose: rep(
        { hip: [100, 168], lean: 24, hands: both({ u: 12, f: 9 }), feet: [[186, 184], [182, 182]], toe: -75 },
        { hip: [100, 168], lean: -4, hands: both({ u: 15, f: 12 }), feet: [[186, 184], [182, 182]], toe: -75 },
        { hip: [100, 168], lean: -5, hands: both({ u: 106, f: 4 }), feet: [[186, 184], [182, 182]], toe: -75 }),
      back: (j, p) => box(70, 178, 92, 10) + line([[84, 188], [84, 216]], 7, "frame") + line([[150, 188], [150, 216]], 7, "frame") + stack(262, p.k) + line([j.hand, [262, 122]], 3, "cable") + line([[198, 160], [194, 214]], 8, "frame"),
      front: j => line([[j.hand[0], j.hand[1] - 9], [j.hand[0], j.hand[1] + 9]], 8, "grip") },
    "lat-pulldown": { focus: "arms", cues: ["Pull down", "Slowly up"],
      pose: rep({ hip: [120, 162], lean: -4, hands: both([134, 37]), feet: sitFeet(120) }, { hip: [120, 162], lean: -10, hands: both([139, 92]), feet: sitFeet(120) }),
      back: (j, p) => seat(120, 162, false) + stack(262, p.k) + line([[136, -8], [282, -8], [282, 32]], 7, "frame") + line([[137, -8], j.hand], 3, "cable"),
      front: j => box(146, 140, 28, 12) + line([[j.hand[0] - 13, j.hand[1] + 3], [j.hand[0] + 13, j.hand[1] - 3]], 8, "grip") },
    "shoulder-press": { focus: "arms", cues: ["Press up", "Slowly down"],
      pose: rep({ hip: [140, 162], lean: 0, hands: both([160, 88]), feet: sitFeet(140) }, { hip: [140, 162], lean: 0, hands: both([146, 35]), feet: sitFeet(140) }),
      back: () => seat(140, 162), front: j => bell(j.hand) },
    "bicep-curl": { focus: "arms", cues: ["Curl up", "Slowly down"],
      pose: rep({ ...stand, hands: both({ u: 92, f: 82 }) }, { ...stand, hands: both({ u: 88, f: -52 }) }),
      front: j => bell(j.hand) },
    "triceps-pushdown": { focus: "arms", cues: ["Push down", "Slowly up"],
      pose: rep({ ...stand, lean: 5, hands: both({ u: 96, f: -30 }) }, { ...stand, lean: 5, hands: both({ u: 94, f: 72 }) }),
      back: (j, p) => stack(262, p.k) + line([[182, -8], [282, -8], [282, 32]], 7, "frame") + line([[183, -8], j.hand], 3, "cable"),
      front: j => line([[j.hand[0] - 9, j.hand[1]], [j.hand[0] + 9, j.hand[1]]], 8, "grip") },
    "lateral-raise": { view: "front", focus: "arms", cues: ["Lift out", "Slowly down"],
      // Palms face down at the top, so the dumbbells are seen end-on under the hands.
      pose: rep({ arm: { u: 68, f: 96 } }, { arm: { u: -2, f: 20 } }),
      back: j => [j.hand, j.hand2].map(h => box((h[0] - 10).toFixed(1), (h[1] - 4).toFixed(1), 20, 20, "weight", 6)).join("") },
    "chest-opener": { view: "front", focus: "arms", cues: ["Open wide", "Bring in"],
      pose: rep({ arm: { u: 78, f: -100 } }, { arm: { u: 5, f: -72 } }) },
    "bench-squat": { focus: "legs", cues: ["Sit back slowly", "Stand up"],
      pose: rep(
        { hip: [150, 116.8], lean: 2, hands: both({ u: 60, f: 15 }), feet: [[156, 212], [148, 212]] },
        { hip: [128, 148], lean: 32, hands: both({ u: 40, f: 5 }), feet: [[156, 212], [148, 212]] },
        { hip: [114, 160], lean: 16, hands: both({ u: 45, f: 5 }), feet: [[156, 212], [148, 212]] }),
      back: () => bench(102) },
    "leg-press": { focus: "legs", cues: ["Push away", "Slowly back"],
      pose: rep({ hip: [104, 172], lean: -26, hands: both([104, 170]), feet: [[158, 146], [158, 152]], toe: -82 }, { hip: [104, 172], lean: -26, hands: both([104, 170]), feet: [[193, 146], [193, 152]], toe: -82 }),
      back: (j, p) => box(84, 183, 54, 10) + line([[84, 186], [54, 108]], 11, "padline") + line([[108, 192], [108, 216]], 8, "frame") + line([[80, 217], [262, 217]], 6, "frame") + stack(262, p.k) + line([[j.ankle[0] + 11, 146], [262, 146]], 6, "frame"),
      front: j => line([[j.ankle[0] + 11, 112], [j.ankle[0] + 11, 168]], 8, "grip") },
    "leg-extension": { focus: "legs", cues: ["Lift", "Slowly down"],
      pose: rep({ hip: [120, 150], lean: -6, hands: both([122, 146]), feet: both({ u: 2, f: 96 }), toe: 0 }, { hip: [120, 150], lean: -6, hands: both([122, 146]), feet: both({ u: 0, f: 10 }), toe: -72 }),
      back: () => seat(120, 150), front: j => dot([j.ankle[0] + 9 * Math.sin(rad(j.shin)), j.ankle[1] - 9 * Math.cos(rad(j.shin)) - 2], 8, "grip-fill") },
    "leg-curl": { focus: "legs", cues: ["Bend knees", "Slowly up"],
      pose: rep({ hip: [120, 150], lean: -6, hands: both([122, 146]), feet: both({ u: 0, f: 12 }), toe: -72 }, { hip: [120, 150], lean: -6, hands: both([122, 146]), feet: both({ u: 2, f: 102 }), toe: 5 }),
      back: () => seat(120, 150), front: j => box(142, 132, 26, 10) + dot([j.ankle[0] - 10 * Math.sin(rad(j.shin)), j.ankle[1] + 10 * Math.cos(rad(j.shin))], 8, "grip-fill") },
    "calf-raise": { focus: "legs", cues: ["Up on toes", "Slowly down"],
      pose: rep({ hip: [150, 116.6], lean: 0, hands: both([182, 98]), feet: both([150, 212]), toe: 7 }, { hip: [154, 106.6], lean: 0, hands: both([182, 98]), feet: both([154, 202]), toe: 45 }),
      back: () => rail(182, 101) },
    "step-up": { focus: "legs", cues: ["Step up", "Step down"], secs: 5.5,
      pose: rep(
        { hip: [130, 116.8], lean: 2, hands: both({ u: 95, f: 70 }), feet: [[130, 212], [122, 212]] },
        { hip: [134, 119], lean: 6, hands: both({ u: 88, f: 55 }), feet: [[156, 178], [124, 212]] },
        { hip: [142, 118], lean: 12, hands: both({ u: 80, f: 45 }), feet: [[182, 188], [126, 210]] },
        { hip: [176, 97], lean: 8, hands: both({ u: 85, f: 50 }), feet: [[182, 188], [152, 176]] },
        { hip: [184, 92.8], lean: 2, hands: both({ u: 95, f: 70 }), feet: [[182, 188], [190, 188]] }),
      back: () => box(162, 195, 74, 23, "pad", 3) },
    "treadmill": { focus: "legs", cues: ["Easy pace", "Easy pace"], secs: 1.7,
      pose: t => {
        const foot = p => [150 + 25 * Math.cos(p), 199 - Math.max(0, -Math.sin(p)) * 13];
        const a = -2 * Math.PI * t;
        return { hip: [152, 108], lean: 3, hands: both([192, 88]), feet: [foot(-a), foot(-a + Math.PI)], k: 0 };
      },
      back: () => box(86, 206, 150, 11, "weight") + line([[224, 210], [214, 74]], 8, "frame") + line([[217, 90], [178, 92]], 7, "frame") + line([[204, 66], [224, 80]], 12, "grip") },
    "bike": { focus: "legs", cues: ["Smooth and easy", "Smooth and easy"], secs: 2,
      pose: t => {
        const foot = p => [172 + 15 * Math.cos(p), 180 + 15 * Math.sin(p)];
        const a = 2 * Math.PI * t;
        return { hip: [128, 118], lean: 16, hands: both([192, 88]), feet: [foot(a), foot(a + Math.PI)], k: 0 };
      },
      back: j => dot([214, 180], 30, "wheel") + line([[126, 130], [134, 214]], 8, "frame") + line([[132, 184], [214, 180], [196, 86]], 8, "frame") + line([[104, 217], [240, 217]], 7, "frame") + box(106, 125, 40, 9) + line([[186, 88], [202, 84]], 8, "grip") + line([j.ankle, [172, 184], j.ankle2], 5, "grip") },
    "march": { focus: "legs", cues: ["Lift one knee", "Swap legs"], secs: 5, still: .25,
      pose: t => {
        const up = s => { const v = Math.max(0, Math.sin(2 * Math.PI * s)); return [150 + 14 * v, 212 - 38 * v]; };
        return { hip: [150, 116.6], lean: 0, hands: both([184, 98]), feet: [up(t), up(t - .5)], k: 0 };
      },
      back: () => rail(184, 101) },
    "arm-circles": { focus: "arms", cues: ["Slow circles", "Slow circles"], secs: 4.5,
      pose: t => ({ ...stand, hands: both({ u: 90 - 360 * t, f: 84 - 360 * t }), k: 0 }) },
    "hamstring-stretch": { focus: "legs", cues: ["Lean and hold", "Come back up"], secs: 6,
      pose: rep({ hip: [120, 162], lean: 2, hands: both([148, 150]), feet: [[204, 202], [160, 212]], toe: [-65, 0] }, { hip: [120, 162], lean: 32, hands: both([178, 160]), feet: [[204, 202], [160, 212]], toe: [-65, 0] }),
      back: () => chair(114) },
    "calf-stretch": { focus: "legs", cues: ["Lean and hold", "Ease off"], secs: 6,
      pose: rep({ hip: [141, 120.6], lean: 8, hands: both([209, 78]), feet: [[108, 210], [172, 212]] }, { hip: [153, 126], lean: 16, hands: both([209, 78]), feet: [[108, 210], [172, 212]] }),
      back: () => box(216, 0, 14, 218, "tower", 2) },
    "db-bench-press": { focus: "arms", cues: ["Push up", "Slowly down"],
      pose: rep({ hip: [170, 156], lean: -90, hands: both({ mid: [120, 169], end: [118, 137] }), feet: [[206, 212], [198, 212]] }, { hip: [170, 156], lean: -90, hands: both({ mid: [110, 123], end: [109, 91] }), feet: [[206, 212], [198, 212]] }),
      back: () => box(62, 170, 124, 10) + line([[82, 180], [82, 216]], 7, "frame") + line([[166, 180], [166, 216]], 7, "frame"),
      front: j => bell(j.hand) },
    "wall-push-up": { focus: "arms", cues: ["Lean in", "Push away"],
      pose: rep({ hip: [137.7, 119], lean: 12, hands: both([209, 72]), feet: [[118, 212], [112, 212]] }, { hip: [156, 125.5], lean: 24, hands: both([209, 72]), feet: [[118, 212], [112, 212]] }),
      back: () => box(216, 0, 14, 218, "tower", 2) },
    "straight-arm-pulldown": { focus: "arms", cues: ["Sweep down", "Slowly up"],
      pose: rep({ ...stand, lean: 12, hands: both({ u: -22, f: -18 }) }, { ...stand, lean: 12, hands: both({ u: 78, f: 84 }) }),
      back: (j, p) => stack(262, p.k) + line([[236, -8], [282, -8], [282, 32]], 7, "frame") + line([[237, -8], j.hand], 3, "cable"),
      front: j => line([[j.hand[0] - 7, j.hand[1] - 5], [j.hand[0] + 7, j.hand[1] + 5]], 8, "grip") },
    "db-row": { focus: "arms", cues: ["Pull up", "Slowly down"],
      pose: rep({ hip: [130, 119], lean: 74, hands: [{ u: 90, f: 90 }, [202, 152]], feet: [[122, 212], [138, 212]] }, { hip: [130, 119], lean: 74, hands: [{ u: 184, f: 92 }, [202, 152]], feet: [[122, 212], [138, 212]] }),
      back: () => box(176, 157, 96, 10) + line([[190, 167], [190, 216]], 7, "frame") + line([[258, 167], [258, 216]], 7, "frame"),
      front: j => bell(j.hand) },
    "barbell-row": { focus: "arms", cues: ["Pull to stomach", "Slowly down"],
      pose: rep({ hip: [126, 123], lean: 54, hands: both({ u: 90, f: 90 }), feet: [[140, 212], [134, 212]] }, { hip: [126, 123], lean: 54, hands: both({ u: 168, f: 76 }), feet: [[140, 212], [134, 212]] }),
      front: j => dot(j.hand, 17, "weight") + dot(j.hand, 5, "plate") },
    "machine-shoulder-press": { focus: "arms", cues: ["Press up", "Slowly down"],
      pose: rep({ hip: [140, 162], lean: 0, hands: both([161, 88]), feet: sitFeet(140) }, { hip: [140, 162], lean: 0, hands: both([149, 36]), feet: sitFeet(140) }),
      back: (j, p) => stack(30, p.k) + line([[70, 72], [92, 72]], 8, "frame") + line([[108, 150], [108, 72], [92, 72]], 8, "frame") + seat(140, 162) + line([[92, 72], j.hand], 6, "frame") + dot([92, 72], 6, "plate"),
      front: j => line([[j.hand[0] - 10, j.hand[1]], [j.hand[0] + 10, j.hand[1]]], 8, "grip") },
    "one-arm-press": { focus: "arms", cues: ["Press one up", "Slowly down"],
      pose: rep({ hip: [140, 162], lean: 0, hands: [[160, 88], [172, 150]], feet: sitFeet(140) }, { hip: [140, 162], lean: 0, hands: [[146, 35], [172, 150]], feet: sitFeet(140) }),
      back: () => seat(140, 162), front: j => bell(j.hand) },
    "cable-lateral-raise": { view: "front", focus: "arms", cues: ["Lift out", "Slowly down"],
      pose: rep({ arm: { u: 82, f: 84 }, arm2: { u: 84, f: 88 } }, { arm: { u: 8, f: 4 }, arm2: { u: 84, f: 88 } }),
      back: (j, p) => stack(24, p.k) + line([[64, 204], [76, 204]], 8, "frame") + line([[76, 204], j.hand], 3, "cable") },
    "machine-lateral-raise": { view: "front", focus: "arms", cues: ["Lift elbows", "Slowly down"], fore: 9,
      pose: rep({ arm: { u: 78, f: 80 } }, { arm: { u: 6, f: 70 } }),
      back: j => box(145, -6, 30, 222, "tower") + line([j.elbow, [160, 52], j.elbow2], 6, "frame"),
      front: j => dot([j.elbow[0] + 2, j.elbow[1] - 9], 8, "grip-fill") + dot([j.elbow2[0] - 2, j.elbow2[1] - 9], 8, "grip-fill") },
    "goblet-squat": { focus: "legs", cues: ["Sit back slowly", "Stand up"],
      pose: rep({ hip: [148, 116.8], lean: 2, hands: both({ u: 78, f: -58 }), feet: [[152, 212], [144, 212]] }, { hip: [118, 157], lean: 26, hands: both({ u: 78, f: -58 }), feet: [[152, 212], [144, 212]] }),
      back: () => bench(102),
      front: j => box(j.hand[0] - 7, j.hand[1] - 13, 14, 26, "weight") },
    "romanian-deadlift": { focus: "legs", cues: ["Hips back", "Stand tall"],
      pose: rep({ ...stand, hands: both({ u: 88, f: 82 }) }, { hip: [126, 121.5], lean: 58, hands: both({ u: 92, f: 92 }), feet: stand.feet }),
      front: j => bell(j.hand) },
    "cable-pull-through": { focus: "legs", cues: ["Hips back", "Stand tall"],
      pose: rep({ ...stand, hands: both({ u: 82, f: 76 }) }, { hip: [126, 121.5], lean: 52, hands: both({ u: 108, f: 128 }), feet: stand.feet }),
      back: (j, p) => stack(20, 1 - p.k) + line([[60, 196], [72, 196]], 8, "frame") + line([[72, 196], j.hand], 3, "cable") },
    "glute-bridge": { focus: "legs", cues: ["Lift hips", "Slowly down"],
      pose: rep({ hip: [150, 202], lean: -90, look: -180, hands: both({ u: 8, f: 5 }), feet: [[196, 212], [190, 212]] }, { hip: [145, 178], lean: -112, look: -180, hands: both({ u: 8, f: 5 }), feet: [[196, 212], [190, 212]] }),
      back: () => box(40, 215, 190, 6, "pad", 3) },
    "split-squat": { focus: "legs", cues: ["Lower down", "Push up"],
      pose: rep({ hip: [146, 124], lean: 0, hands: both([196, 98]), feet: [[176, 212], [112, 203]], toe: [0, 45] }, { hip: [146, 148], lean: 2, hands: both([196, 98]), feet: [[176, 212], [112, 203]], toe: [0, 45] }),
      back: () => rail(198, 101) },
    "seated-calf-raise": { focus: "legs", cues: ["Heels up", "Slowly down"],
      pose: rep({ hip: [120, 162], lean: 0, hands: both([156, 143]), feet: both([164, 212]), toe: 7 }, { hip: [120, 162], lean: 0, hands: both([156, 136]), feet: both([168, 202]), toe: 45 }),
      back: () => seat(120, 162, false),
      front: j => box((j.knee[0] - 16).toFixed(1), (j.knee[1] - 18).toFixed(1), 28, 11, "weight") },
    "leg-press-calf-raise": { focus: "legs", cues: ["Push with toes", "Slowly back"],
      pose: rep({ hip: [104, 172], lean: -26, hands: both([104, 170]), feet: [[191, 146], [191, 150]], toe: -108 }, { hip: [104, 172], lean: -26, hands: both([104, 170]), feet: [[191, 146], [191, 150]], toe: -52 }),
      back: (j, p) => box(84, 183, 54, 10) + line([[84, 186], [54, 108]], 11, "padline") + line([[108, 192], [108, 216]], 8, "frame") + line([[80, 217], [262, 217]], 6, "frame") + stack(262, p.k * .5) + line([[j.toe[0] + 11, 135], [262, 135]], 6, "frame"),
      front: j => line([[j.toe[0] + 11, 104], [j.toe[0] + 11, 160]], 8, "grip") },
    "cross-trainer": { focus: "legs", cues: ["Smooth and easy", "Smooth and easy"], secs: 2.4, still: .1,
      pose: t => {
        const a = 2 * Math.PI * t, foot = p => [150 + 24 * Math.cos(p), 192 + 9 * Math.sin(p)];
        return { hip: [148, 104], lean: 4, hands: [[186 - 12 * Math.cos(a), 84], [186 + 12 * Math.cos(a), 84]], feet: [foot(a), foot(a + Math.PI)], k: 0 };
      },
      back: j => dot([232, 186], 27, "wheel") + line([[100, 217], [262, 217]], 7, "frame") + line([j.hand2, [212, 160]], 6, "frame") + line([[212, 214], [212, 70]], 7, "frame") + [j.ankle2, j.ankle].map(a => line([[a[0] - 12, a[1] + 9], [a[0] + 20, a[1] + 9], [232, 186]], 6, "grip")).join(""),
      front: j => line([[j.hand[0], j.hand[1] - 8], [212, 160]], 6, "frame") },
    "one-leg-stand": { focus: "legs", cues: ["Lift and hold", "Lower"], secs: 6,
      pose: rep({ ...stand, hands: both([182, 98]) }, { ...stand, hands: both([182, 98]), feet: [[124, 186], [146, 212]], toe: [35, 0] }),
      back: () => rail(182, 101) },
    "heel-to-toe": { focus: "legs", cues: ["Heel to toe", "Heel to toe"], secs: 4, still: .25,
      pose: t => {
        const foot = s => { s %= 1; const u = (s - .5) * 2; return s < .5 ? [170 - 80 * s, 212] : [130 + 40 * u, 212 - 14 * Math.sin(Math.PI * u)]; };
        return { hip: [150, 119], lean: 0, hands: both({ u: 60, f: 20 }), feet: [foot(t), foot(t + .5)], k: t };
      },
      back: (j, p) => [0, 1, 2, 3, 4, 5, 6].map(i => { const x = 40 + i * 40 - (p.k * 80) % 40; return line([[x, 221], [x + 14, 221]], 5, "grip"); }).join("") },
    "standing-hamstring-stretch": { focus: "legs", cues: ["Lean and hold", "Come back up"], secs: 6,
      pose: rep({ hip: [140, 118], lean: 2, hands: both({ u: 78, f: 70 }), feet: [[199, 191], [140, 212]], toe: [-62, 0] }, { hip: [138, 118], lean: 30, hands: both({ u: 78, f: 62 }), feet: [[199, 191], [140, 212]], toe: [-62, 0] }),
      back: () => box(180, 198, 60, 20, "pad", 3) },
    "kettlebell-deadlift": { focus: "legs", cues: ["Stand up", "Slowly down"], still: 0,
      pose: rep({ hip: [112, 153], lean: 52, hands: both({ u: 90, f: 90 }), feet: [[150, 212], [142, 212]] }, { hip: [148, 116.8], lean: 0, hands: both({ u: 86, f: 82 }), feet: [[150, 212], [142, 212]] }),
      front: j => line([[j.hand[0] - 7, j.hand[1] + 12], [j.hand[0] - 6, j.hand[1]], [j.hand[0] + 6, j.hand[1]], [j.hand[0] + 7, j.hand[1] + 12]], 5, "grip") + dot([j.hand[0], j.hand[1] + 23], 14, "weight") },
    "barbell-deadlift": { focus: "legs", cues: ["Stand up", "Slowly down"], still: 0,
      pose: rep({ hip: [112, 153], lean: 52, hands: both({ u: 90, f: 90 }), feet: [[150, 212], [142, 212]] }, { hip: [148, 116.8], lean: 0, hands: both({ u: 86, f: 82 }), feet: [[150, 212], [142, 212]] }),
      back: j => dot(j.hand, 36, "plate"),
      front: j => dot(j.hand, 6, "weight") },
    "cable-kickback": { focus: "legs", cues: ["Leg back", "Slowly in"],
      pose: rep({ hip: [150, 117], lean: 12, hands: both([214, 88]), feet: [[158, 206], [150, 212]] }, { hip: [150, 117], lean: 14, hands: both([214, 88]), feet: [[96, 188], [150, 212]], toe: [35, 0] }),
      back: (j, p) => stack(262, p.k) + line([[214, 88], [262, 88]], 7, "frame") + line([[262, 204], [246, 204]], 8, "frame"),
      front: j => line([j.ankle, [246, 204]], 3, "cable") + dot(j.ankle, 8, "grip-fill") },
  };

  function draw(id, t) {
    const d = D[id], p = d.pose(t), arms = d.focus === "arms";
    const armCls = arms ? "work" : "body", legCls = arms ? "body" : "work";
    let fig, j;
    if (d.view === "front") {
      const c = 160, flip = a => ({ u: 180 - a.u, f: 180 - a.f });
      const fore = d.fore || L.fore, r = limb([c + 17, 58], p.arm, L.upper, fore, 1), l = limb([c - 17, 58], flip(p.arm2 || p.arm), L.upper, fore, 1);
      j = { hand: r[2], hand2: l[2], elbow: r[1], elbow2: l[1] };
      fig = [1, -1].map(s => line([[c + s * 9, 120], [c + s * 13, 166], [c + s * 15, 212], [c + s * 24, 214]], 14, legCls)).join("") +
        `<path class="torso" d="M${c - 17} 58H${c + 17}L${c + 10} 116H${c - 10}Z"/>` +
        line(r, 11, armCls) + line(l, 11, armCls) + dot([c, 28], 14, "head");
    } else {
      const sh = polar(p.hip, L.torso, p.lean - 90), head = polar(sh, 26, p.look ?? p.lean - 90);
      const toes = Array.isArray(p.toe) ? p.toe : both(p.toe || 0);
      const arm = p.hands.map(h => limb(sh, h, L.upper, L.fore, 1));
      const leg = p.feet.map((f, i) => { const a = limb(p.hip, f, L.thigh, L.shin, -1); return [...a, polar(a[2], L.foot, toes[i])]; });
      j = { hand: arm[0][2], hand2: arm[1][2], knee: leg[0][1], toe: leg[0][3], ankle: leg[0][2], ankle2: leg[1][2], shin: Array.isArray(p.feet[0]) ? 90 : p.feet[0].f };
      fig = line(arm[1], 11, armCls + " far") + line(leg[1], 14, legCls + " far") +
        line([p.hip, sh], 25, "torso-line") + line(leg[0], 14, legCls) + dot([head[0] + 2, head[1]], 14, "head");
      fig += "%GRIP%" + line(arm[0], 11, armCls);
    }
    const front = d.front ? d.front(j, p) : "";
    fig = fig.includes("%GRIP%") ? fig.replace("%GRIP%", front) : fig + front;
    return `<line class="floor" x1="20" x2="312" y1="221" y2="221"/>` + (d.back ? d.back(j, p) : "") + fig;
  }

  return {
    has: id => Object.hasOwn(D, id),
    draw,
    still: id => D[id].still ?? .5,  // the moment shown in small pictures
    secs: id => D[id].secs || 4,
    cue: (id, t) => { const c = D[id].cues; return c.length === 3 ? c[t < .27 ? 0 : t < .52 ? 1 : 2] : c[t < .52 ? 0 : 1]; },
  };
})();
