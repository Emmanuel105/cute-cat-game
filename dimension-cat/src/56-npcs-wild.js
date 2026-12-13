// ============================================================================
// WILD CREATURES — crab, seagull, turtle, dog, penguin, yeti, deer, fox, frog,
// owl, fairy, butterfly, gumdrop beetle + Flyer / Hopper controllers.  All rigs face +Z.
// ============================================================================

// ---------------------------------------------------------------- crab (walks sideways: body is turned 90° inside the rig)
function makeCrab(color = 0xe8492b) {
  const g = new THREE.Group(), rig = { group: g, legs: [] };
  const shell = mat(color, { roughness: 0.55 }), dark = mat(0x1a1a1a);
  const body = group(0, 0.16, 0, g); body.rotation.y = PI / 2; rig.body = body;
  mesh(G.sphere(0.2, 14, 10), shell, { sy: 0.55, sz: 0.8, parent: body });
  for (const side of [1, -1]) {
    mesh(G.cyl(0.015, 0.015, 0.09, 5), shell, { x: side * 0.07, y: 0.12, z: 0.13, rx: -0.4, shadow: 'none', parent: body });
    mesh(G.sphere(0.028, 8, 6), dark, { x: side * 0.07, y: 0.17, z: 0.15, shadow: 'none', parent: body });
    const claw = group(side * 0.17, 0.02, 0.16, body); claw.rotation.y = side * 0.5;
    mesh(G.capsule(0.03, 0.08, 6), shell, { z: 0.06, rx: PI / 2, parent: claw });
    const pincer = group(0, 0, 0.13, claw);
    mesh(G.sphere(0.055, 8, 6), shell, { sz: 1.3, parent: pincer });
    const tip = mesh(G.cone(0.03, 0.09, 5), shell, { y: 0.03, z: 0.09, rx: PI / 2 + 0.6, shadow: 'none', parent: pincer });
    tip.userData.keep = true;   // the pincer tip snaps on its own
    rig['claw' + side] = { claw, tip };
    for (let i = 0; i < 4; i++) {
      const leg = group(side * 0.17, 0.0, -0.1 + i * 0.07, body); leg.rotation.z = side * 0.9;
      mesh(G.capsule(0.014, 0.12, 5), shell, { x: side * 0.07, rz: PI / 2, parent: leg });
      mesh(G.capsule(0.011, 0.1, 5), shell, { x: side * 0.16, y: -0.07, rz: PI / 2 - side * 0.9, shadow: 'none', parent: leg });
      rig.legs.push({ leg, side, i });
    }
  }
  rig.animate = (ph, moving, dt, t = 0) => {
    for (const L of rig.legs) L.leg.rotation.x = moving ? sin(ph * 2 + L.i * 1.5 + (L.side > 0 ? 0 : PI)) * 0.35 : damp(L.leg.rotation.x, 0, 8, dt);
    const snap = max(0, sin(t * 2.6)) > 0.92 ? 0.7 : 0;
    for (const side of [1, -1]) { const c = rig['claw' + side]; c.tip.rotation.x = damp(c.tip.rotation.x, PI / 2 + 0.6 - snap, 10, dt); c.claw.rotation.z = side * sin(t * 1.3 + side) * 0.15; }
    body.position.y = 0.16 + (moving ? abs(sin(ph * 2)) * 0.02 : 0);
  };
  bakeRig(g);
  return rig;
}

// ---------------------------------------------------------------- seagull (flyer)
function makeSeagull(o = {}) {
  const g = new THREE.Group(), rig = { group: g, wings: [] };
  const white = mat(o.color ?? 0xf4f4f4, { roughness: 0.8 }), grey = mat(0x9aa4ad, { roughness: 0.8 }), orange = mat(0xffa726, { roughness: 0.6 });
  const body = group(0, 0, 0, g); rig.body = body;
  mesh(G.bodySphere(14, 10), white, { sx: 0.11, sy: 0.1, sz: 0.24, parent: body });
  mesh(G.sphere(0.075, 12, 9), white, { y: 0.06, z: 0.22, parent: body });
  mesh(G.cone(0.025, 0.1, 6), orange, { y: 0.045, z: 0.3, rx: PI / 2, shadow: 'none', parent: body });
  for (const side of [1, -1]) mesh(G.sphere(0.012, 6, 6), mat(0x111111), { x: side * 0.04, y: 0.08, z: 0.26, shadow: 'none', parent: body });
  mesh(G.box(0.1, 0.02, 0.14), grey, { y: 0.02, z: -0.26, parent: body });
  for (const side of [1, -1]) {
    const w = group(side * 0.06, 0.05, 0.02, body);
    mesh(G.box(0.34, 0.02, 0.16), side > 0 ? grey : grey, { x: side * 0.17, parent: w });
    const tipW = group(side * 0.34, 0, 0, w); mesh(G.box(0.26, 0.018, 0.12), white, { x: side * 0.13, z: -0.01, parent: tipW });
    rig.wings.push({ w, tipW, side });
  }
  rig.animate = (ph, moving, dt, t = 0) => {
    const flap = sin(t * 7 + (o.phase ?? 0)), glide = (sin(t * 0.37 + (o.phase ?? 0)) > 0.55) ? 1 : 0;
    for (const W of rig.wings) { const a = glide ? 0.12 : flap * 0.6; W.w.rotation.z = W.side * -a; W.tipW.rotation.z = W.side * -a * 0.8; }
    body.rotation.z = sin(t * 0.8) * 0.15;
  };
  bakeRig(g);
  return rig;
}

// ---------------------------------------------------------------- pelican (perched: stands still on a rail or post; only animates, the same "perched" trick as the owls and the seal)
function makePelican(o = {}) {
  const g = new THREE.Group(), rig = { group: g };
  const plume = mat(o.body ?? 0xe8e3d4, { roughness: 0.85 }), wing = mat(0x8c8273, { roughness: 0.8 }),
    tip = mat(0x2a2620, { roughness: 0.75 }), bill = mat(o.bill ?? 0xd99a4a, { roughness: 0.6 }),
    pouch = mat(0xc77a3a, { roughness: 0.75 }), dark = mat(0x161412), legM = mat(0x8a7a56, { roughness: 0.7 });
  const body = group(0, 0.26, 0, g); rig.body = body;
  mesh(G.capsule(0.17, 0.5, 12), plume, { rx: PI / 2, parent: body });
  for (const side of [1, -1]) {   // folded wings along the flanks, dark at the tip
    const w = group(side * 0.14, 0.02, -0.04, body); rig['wing' + side] = w;
    mesh(G.box(0.1, 0.22, 0.46), wing, { x: side * 0.05, ry: side * 0.1, parent: w });
    mesh(G.box(0.08, 0.1, 0.18), tip, { x: side * 0.09, z: -0.22, ry: side * 0.1, shadow: 'none', parent: w });
  }
  const neck = group(0, 0.14, 0.27, body); rig.neck = neck;
  mesh(G.capsule(0.08, 0.2, 10), plume, { y: 0.1, rx: PI / 2 - 0.5, parent: neck });
  const head = group(0, 0.26, 0.09, neck); rig.head = head;
  mesh(G.sphere(0.11, 12, 10), plume, { sz: 1.1, parent: head });
  for (const side of [1, -1]) mesh(G.sphere(0.017, 6, 6), dark, { x: side * 0.065, y: 0.03, z: 0.08, shadow: 'none', parent: head });
  mesh(G.box(0.07, 0.035, 0.32), bill, { y: 0.015, z: 0.17, shadow: 'none', parent: head });   // the long flat upper bill
  mesh(G.cone(0.028, 0.07, 6), bill, { y: 0.015, z: 0.33, rx: PI / 2, shadow: 'none', parent: head });   // its hooked tip
  const jaw = group(0, -0.01, 0.1, head); rig.jaw = jaw;   // lower bill + pouch, hinged to mime a gulp
  mesh(G.box(0.06, 0.03, 0.3), bill, { y: 0, z: 0.14, shadow: 'none', parent: jaw });
  mesh(G.sphere(0.05, 10, 8), pouch, { y: -0.025, z: 0.12, sy: 0.55, sz: 1.2, shadow: 'none', parent: jaw });
  for (const side of [1, -1]) mesh(G.cyl(0.016, 0.018, 0.16, 6), legM, { x: side * 0.09, y: -0.15, parent: body });   // short legs down to the rail
  rig.animate = (ph, moving, dt, t = 0) => {
    body.scale.y = 1 + sin(t * 1.1) * 0.025;   // breathing
    neck.rotation.x = -0.15 + sin(t * 0.26) * 0.18;
    head.rotation.y = sin(t * 0.21) * 0.35;   // scanning the water
    const gulp = max(0, sin(t * 0.33 + 1)) > 0.93 ? 1 : 0;   // an occasional silent "swallowed a fish" mime
    jaw.rotation.x = damp(jaw.rotation.x, gulp * 0.4, 8, dt);
    for (const side of [1, -1]) rig['wing' + side].rotation.z = side * sin(t * 0.5) * 0.03;   // a slow resettle
  };
  bakeRig(g);
  return rig;
}

// ---------------------------------------------------------------- sea turtle
function makeTurtle() {
  const g = new THREE.Group(), rig = { group: g, fins: [] };
  const shell = mat(0x3f7a3a, { roughness: 0.7 }), skin = mat(0x8bb86a, { roughness: 0.9 }), dark = mat(0x2a4a24, { roughness: 0.7 });
  const body = group(0, 0, 0, g); rig.body = body;
  mesh(G.dome(0.32, 16, 10), shell, { y: 0.1, sy: 0.55, sz: 1.2, parent: body });
  mesh(G.cyl(0.33, 0.33, 0.08, 16), skin, { y: 0.1, sz: 1.2, shadow: 'none', parent: body });
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; mesh(G.sphere(0.07, 8, 6), dark, { x: cos(a) * 0.17, y: 0.2, z: sin(a) * 0.2, sy: 0.35, shadow: 'none', parent: body }); }
  const head = group(0, 0.12, 0.42, body); rig.head = head;
  mesh(G.sphere(0.08, 12, 9), skin, { sz: 1.3, parent: head });
  for (const side of [1, -1]) mesh(G.sphere(0.014, 6, 6), mat(0x111111), { x: side * 0.045, y: 0.03, z: 0.07, shadow: 'none', parent: head });
  for (const [x, z, front] of [[0.3, 0.22, true], [-0.3, 0.22, true], [0.26, -0.22, false], [-0.26, -0.22, false]]) {
    const f = group(x, 0.08, z, body); mesh(G.box(0.3, 0.04, 0.14), skin, { x: x > 0 ? 0.15 : -0.15, rz: x > 0 ? -0.15 : 0.15, parent: f }); rig.fins.push({ f, front, side: x > 0 ? 1 : -1 });
  }
  rig.animate = (ph, moving, dt, t = 0) => {
    for (const F of rig.fins) F.f.rotation.y = moving ? sin(ph + (F.front ? 0 : PI)) * 0.4 * F.side : damp(F.f.rotation.y, 0, 5, dt);
    head.rotation.y = moving ? 0 : sin(t * 0.6) * 0.3; head.position.z = 0.42 + (moving ? 0 : sin(t * 0.4) * 0.03);
  };
  bakeRig(g);
  return rig;
}

// ---------------------------------------------------------------- quadruped (dog / deer / fox / yeti-less generic)
function makeQuadruped(o) {
  const g = new THREE.Group(), rig = { group: g, legs: [] };
  const k = o.scale ?? 1, fur = mat(o.color, { roughness: 0.9, map: o.map ?? null }), fur2 = mat(o.color2 ?? o.color, { roughness: 0.9 }), belly = mat(o.belly ?? o.color2 ?? o.color, { roughness: 0.95 }), dark = mat(0x1a1a1a, { roughness: 0.4 });
  const body = group(0, 0, 0, g); body.scale.setScalar(k); rig.body = body;
  const H = o.bodyY ?? 0.5, L = o.length ?? 0.6;
  mesh(G.bodySphere(), fur, { y: H, sx: 0.22, sy: 0.22, sz: L / 2 + 0.05, parent: body });
  mesh(G.bodySphere(), belly, { y: H - 0.06, z: 0.02, sx: 0.17, sy: 0.15, sz: L / 2 - 0.02, shadow: 'none', parent: body });
  mesh(G.bodySphere(), fur, { y: H + 0.12, z: L / 2 + 0.05, sx: 0.13, sy: 0.12, sz: 0.16, parent: body });   // neck
  const head = group(0, H + 0.26 + (o.neck ?? 0), L / 2 + 0.22, body); rig.head = head;
  mesh(G.sphere(0.16, 16, 12), fur, { sz: 0.95, parent: head });
  mesh(G.sphere(0.09, 12, 9), fur2, { y: -0.05, z: 0.16, sz: 1.3, parent: head });                            // muzzle
  mesh(G.sphere(0.035, 8, 6), dark, { y: -0.02, z: 0.28, sx: 1.2, sy: 0.8, shadow: 'none', parent: head });
  for (const side of [1, -1]) {
    mesh(G.sphere(0.028, 8, 6), dark, { x: side * 0.07, y: 0.04, z: 0.13, shadow: 'none', parent: head });
    mesh(G.sphere(0.008, 6, 6), basic(0xffffff), { x: side * 0.075, y: 0.05, z: 0.155, shadow: 'none', parent: head });
    if (o.ears === 'floppy') mesh(G.box(0.07, 0.2, 0.03), fur2, { x: side * 0.16, y: 0.02, rz: side * 0.35, parent: head });
    else if (o.ears === 'round') mesh(G.sphere(0.06, 10, 8), fur, { x: side * 0.13, y: 0.13, z: -0.02, parent: head });
    else mesh(G.earCone(o.ears === 'big' ? 0.07 : 0.05, o.ears === 'big' ? 0.2 : 0.14), fur, { x: side * 0.1, y: 0.16, z: -0.03, rz: side * -0.3, parent: head });
    if (o.antlers) { const a = group(side * 0.07, 0.15, -0.04, head); const bone = mat(0xd9c9a8, { roughness: 0.8 }); mesh(G.cyl(0.015, 0.02, 0.32, 6), bone, { y: 0.16, rz: side * -0.35, parent: a }); mesh(G.cyl(0.012, 0.015, 0.18, 6), bone, { x: side * 0.06, y: 0.28, rz: side * -1.0, parent: a }); mesh(G.cyl(0.011, 0.014, 0.16, 6), bone, { x: side * 0.02, y: 0.36, rz: side * 0.5, parent: a }); }
    // a goat's horns: a single short, tapered sweep curving back and down from just above the ear,
    // two segments rather than the antlers' three-way branch above. Gated behind `o.horns` so every
    // other quadruped (dogs, foxes, the deer's own antlers) renders exactly as before.
    if (o.horns) { const hn = group(side * 0.06, 0.16, -0.03, head); const horn = mat(0x3a332a, { roughness: 0.7 }); mesh(G.cyl(0.018, 0.026, 0.17, 7), horn, { y: 0.08, rz: side * -0.3, rx: -0.5, parent: hn }); mesh(G.cyl(0.012, 0.018, 0.14, 7), horn, { y: 0.17, z: -0.07, rz: side * -0.3, rx: -1.15, parent: hn }); }
  }
  // an optional collar: a flat band just under the chin, where head meets neck, plus a small hanging
  // bell charm. Gated behind `o.collar` (a color) so every quadruped built without it — every dog, fox,
  // horse and the other two deer in a herd — looks exactly as it always has.
  if (o.collar) { const collarMat = mat(o.collar, { metalness: 0.35, roughness: 0.5 });
    mesh(G.cyl(0.095, 0.095, 0.025, 12), collarMat, { y: -0.16, z: 0.02, parent: head });
    mesh(G.sphere(0.026, 8, 6), collarMat, { y: -0.21, z: 0.08, parent: head }); }
  // legs
  for (const [x, z, front] of [[0.13, L / 2 - 0.05, true], [-0.13, L / 2 - 0.05, true], [0.13, -L / 2 + 0.05, false], [-0.13, -L / 2 + 0.05, false]]) {
    const hip = group(x, H - 0.08, z, body); mesh(G.capsule(0.05, H * 0.45 - 0.05), fur, { y: -(H * 0.45) / 2, parent: hip });
    const knee = group(0, -H * 0.45, 0, hip); mesh(G.capsule(0.042, H * 0.45 - 0.05), fur2, { y: -(H * 0.45) / 2, parent: knee });
    mesh(G.sphere(0.05, 8, 6), o.hooves ? dark : fur2, { y: -H * 0.45 - 0.02, z: 0.02, sy: 0.6, sz: 1.3, parent: knee });
    rig.legs.push({ hip, knee, front });
  }
  // tail
  const tail = group(0, H + 0.05, -L / 2 - 0.05, body); rig.tail = tail;
  if (o.tail === 'bushy') { for (let i = 0; i < 4; i++) mesh(G.sphere(0.08 - i * 0.008, 10, 8), i === 3 ? fur2 : fur, { y: 0.05 + i * 0.07, z: -0.08 - i * 0.09, parent: tail }); }
  else if (o.tail === 'stub') mesh(G.sphere(0.05, 8, 6), fur2, { y: 0.04, z: -0.03, parent: tail });
  else mesh(G.capsule(0.025, 0.28, 6), fur, { y: 0.1, z: -0.12, rx: 0.9, parent: tail });
  rig.animate = (ph, moving, dt, t = 0) => {
    for (let i = 0; i < 4; i++) { const Lg = rig.legs[i], p = ph + ((i === 0 || i === 3) ? 0 : PI);
      Lg.hip.rotation.x = moving ? sin(p) * 0.55 : damp(Lg.hip.rotation.x, 0, 8, dt); Lg.knee.rotation.x = moving ? -max(0, cos(p)) * 0.7 : damp(Lg.knee.rotation.x, 0, 8, dt); }
    body.position.y = moving ? abs(sin(ph)) * 0.03 : 0;
    tail.rotation.y = sin(t * (o.wag ?? 4)) * (moving ? 0.35 : 0.5);
    const graze = !moving && o.grazes && sin(t * 0.3) > 0.3 ? 1 : 0;
    head.rotation.x = damp(head.rotation.x, graze ? 0.9 : (moving ? 0.1 : 0), 3, dt);
    head.rotation.y = moving ? 0 : sin(t * 0.7) * 0.25 * (1 - graze);
  };
  bakeRig(g);
  return rig;
}
const makeHorse = (color = 0x5a3a22) => makeQuadruped({ color, color2: 0x3a2416, belly: 0x6a4a32, hooves: true, tail: 'long', bodyY: 0.92, length: 1.25, scale: 1.3, neck: 0.32, wag: 1.6 });
const makeDog = (color = 0xc8925a) => makeQuadruped({ color, color2: 0xf3e3c8, belly: 0xf3e3c8, ears: 'floppy', tail: 'curl', wag: 7, bodyY: 0.42, length: 0.6, scale: 0.95 });
const makeDeer = (o = {}) => makeQuadruped({ color: 0xa8763f, color2: 0xe8d7b8, belly: 0xe8d7b8, ears: 'big', tail: 'stub', antlers: true, hooves: true, grazes: true, bodyY: 0.62, length: 0.75, neck: 0.12, scale: 1.05, wag: 2, collar: o.collar });
const makeFox = () => makeQuadruped({ color: 0xe8702a, color2: 0xfff1e0, belly: 0xfff1e0, ears: 'big', tail: 'bushy', bodyY: 0.34, length: 0.5, scale: 0.8, wag: 3 });
const makeHare = () => makeQuadruped({ color: 0xf2f0ea, color2: 0xe3ded0, belly: 0xffffff, ears: 'big', tail: 'stub', bodyY: 0.2, length: 0.3, scale: 0.55, wag: 2 });
const makeHedgehog = () => makeQuadruped({ color: 0x3a2e22, color2: 0x241a12, belly: 0xcfc3a0, ears: 'round', tail: 'stub', bodyY: 0.13, length: 0.22, scale: 0.4, wag: 1.5 });
const makeArcticFox = () => makeQuadruped({ color: 0xf2f0e8, color2: 0xd9d4c2, belly: 0xffffff, ears: 'big', tail: 'bushy', bodyY: 0.3, length: 0.46, scale: 0.72, wag: 3 });
const makeSugarMouse = () => makeQuadruped({ color: 0xf7ecd9, color2: 0xffffff, belly: 0xffffff, ears: 'round', tail: 'long', bodyY: 0.09, length: 0.15, scale: 0.22, wag: 2.5 });
const makeFactoryMouse = () => makeQuadruped({ color: 0x6e6559, color2: 0x453f35, belly: 0x9a9080, ears: 'round', tail: 'long', bodyY: 0.09, length: 0.15, scale: 0.24, wag: 2.5 });
const makeAlleyRat = () => makeQuadruped({ color: 0x5c5448, color2: 0x322d26, belly: 0x847a68, ears: 'round', tail: 'long', bodyY: 0.1, length: 0.18, scale: 0.27, wag: 2.2 });
const makeMintHare = () => makeQuadruped({ color: 0xcdf2e0, color2: 0xffffff, belly: 0xffffff, ears: 'big', tail: 'stub', bodyY: 0.2, length: 0.3, scale: 0.55, wag: 2 });
const makeRaccoon = () => makeQuadruped({ color: 0x6b6b6b, color2: 0x2a2a2a, belly: 0xcfc9ba, ears: 'round', tail: 'bushy', bodyY: 0.22, length: 0.36, scale: 0.6, wag: 2 });
const makeMountainGoat = () => makeQuadruped({ color: 0xe8e4d6, color2: 0xcfc8b2, belly: 0xf5f2e8, ears: 'big', tail: 'stub', horns: true, hooves: true, grazes: true, bodyY: 0.42, length: 0.58, neck: 0.1, scale: 0.85, wag: 1.2 });

// ---------------------------------------------------------------- sandpiper (small shorebird, two legs, darts along the tideline)
function makeSandpiper() {
  const g = new THREE.Group(), rig = { group: g, legs: [] };
  const mottled = mat(0xb3a78f, { roughness: 0.85 }), pale = mat(0xf2ede0, { roughness: 0.85 }), dark = mat(0x5c5448, { roughness: 0.8 }),
    beakM = mat(0x3a3028, { roughness: 0.5 }), legM = mat(0xd9a86a, { roughness: 0.6 });
  const body = group(0, 0.09, 0, g); rig.body = body;
  mesh(G.bodySphere(12, 9), mottled, { sx: 0.065, sy: 0.06, sz: 0.11, parent: body });
  mesh(G.bodySphere(12, 9), pale, { y: -0.025, sx: 0.05, sy: 0.04, sz: 0.09, shadow: 'none', parent: body });
  const head = group(0, 0.05, 0.095, body); rig.head = head;
  mesh(G.sphere(0.04, 10, 8), mottled, { parent: head });
  mesh(G.cone(0.01, 0.075, 6), beakM, { y: -0.003, z: 0.055, rx: PI / 2, shadow: 'none', parent: head });
  for (const side of [1, -1]) mesh(G.sphere(0.007, 6, 6), mat(0x111111), { x: side * 0.022, y: 0.012, z: 0.03, shadow: 'none', parent: head });
  for (const side of [1, -1]) { const leg = group(side * 0.02, -0.05, 0, body); mesh(G.cyl(0.006, 0.005, 0.09, 5), legM, { y: -0.045, parent: leg }); rig.legs.push({ leg, side }); }
  const tail = group(0, 0.02, -0.11, body);
  mesh(G.cone(0.02, 0.06, 6), dark, { rx: -PI / 2, z: -0.02, shadow: 'none', parent: tail });
  rig.animate = (ph, moving, dt, t = 0) => {
    for (const L of rig.legs) L.leg.rotation.x = moving ? sin(ph * 6 + L.side * 1.5) * 0.5 : 0;
    head.rotation.x = moving ? 0 : (sin(t * 1.3) > 0.75 ? 0.6 : 0);   // the occasional quick peck at the sand
  };
  bakeRig(g);
  return rig;
}

// ---------------------------------------------------------------- pigeon (plump street bird, folded wings, pecks at the cobbles)
function makePigeon() {
  const g = new THREE.Group(), rig = { group: g, legs: [] };
  const grey = mat(0x9198a2, { roughness: 0.85 }), dark = mat(0x4a4f58, { roughness: 0.8 }), sheen = mat(0x3a6a7a, { roughness: 0.4 }),
    beakM = mat(0x2a2a2a, { roughness: 0.5 }), legM = mat(0xc9627a, { roughness: 0.6 }), eyeM = mat(0xff7a1a, { roughness: 0.3 });
  const body = group(0, 0.1, 0, g); rig.body = body;
  mesh(G.bodySphere(14, 10), grey, { sx: 0.09, sy: 0.09, sz: 0.14, parent: body });
  mesh(G.bodySphere(12, 9), sheen, { y: 0.015, z: 0.1, sx: 0.06, sy: 0.055, sz: 0.07, shadow: 'none', parent: body });   // the iridescent throat patch
  for (const side of [1, -1]) mesh(G.box(0.07, 0.05, 0.1), dark, { x: side * 0.08, z: -0.02, parent: body });            // folded wings
  const tail = group(0, 0.02, -0.14, body);
  mesh(G.box(0.12, 0.015, 0.08), dark, { z: -0.02, rx: 0.15, shadow: 'none', parent: tail });
  const head = group(0, 0.07, 0.11, body); rig.head = head;
  mesh(G.sphere(0.045, 10, 8), grey, { parent: head });
  mesh(G.cone(0.012, 0.045, 6), beakM, { y: -0.005, z: 0.045, rx: PI / 2, shadow: 'none', parent: head });
  for (const side of [1, -1]) mesh(G.sphere(0.008, 6, 6), eyeM, { x: side * 0.025, y: 0.01, z: 0.032, shadow: 'none', parent: head });
  for (const side of [1, -1]) { const leg = group(side * 0.025, -0.1, 0, body); mesh(G.cyl(0.007, 0.006, 0.1, 5), legM, { y: -0.05, parent: leg }); rig.legs.push({ leg, side }); }
  rig.animate = (ph, moving, dt, t = 0) => {
    for (const L of rig.legs) L.leg.rotation.x = moving ? sin(ph * 6 + L.side * 1.5) * 0.5 : 0;
    head.rotation.x = moving ? 0 : (sin(t * 1.1) > 0.8 ? 0.55 : 0);   // the occasional quick peck at the cobbles
  };
  bakeRig(g);
  return rig;
}

// ---------------------------------------------------------------- sparrow (small streaky garden bird, hops and pecks)
function makeSparrow(o = {}) {
  const g = new THREE.Group(), rig = { group: g, legs: [] };
  const brown = mat(o.body ?? 0x8a6a44, { roughness: 0.85 }), streak = mat(o.streak ?? 0x4a3a28, { roughness: 0.8 }), pale = mat(o.pale ?? 0xe8dcc0, { roughness: 0.85 }),
    beakM = mat(0x3a3028, { roughness: 0.5 }), legM = mat(0xc9a06a, { roughness: 0.6 });
  const body = group(0, 0.065, 0, g); rig.body = body;
  mesh(G.bodySphere(12, 9), brown, { sx: 0.055, sy: 0.05, sz: 0.08, parent: body });
  mesh(G.bodySphere(10, 8), pale, { y: -0.018, sx: 0.04, sy: 0.032, sz: 0.06, shadow: 'none', parent: body });
  for (const side of [1, -1]) mesh(G.box(0.05, 0.03, 0.06), streak, { x: side * 0.05, z: -0.01, parent: body });   // folded streaky wings
  const head = group(0, 0.045, 0.07, body); rig.head = head;
  mesh(G.sphere(0.032, 10, 8), brown, { parent: head });
  mesh(G.cone(0.008, 0.035, 6), beakM, { y: -0.002, z: 0.03, rx: PI / 2, shadow: 'none', parent: head });
  for (const side of [1, -1]) mesh(G.sphere(0.006, 6, 6), mat(0x111111), { x: side * 0.018, y: 0.01, z: 0.024, shadow: 'none', parent: head });
  for (const side of [1, -1]) { const leg = group(side * 0.016, -0.035, 0, body); mesh(G.cyl(0.005, 0.004, 0.065, 5), legM, { y: -0.033, parent: leg }); rig.legs.push({ leg, side }); }
  const tail = group(0, 0.015, -0.08, body);
  mesh(G.box(0.05, 0.012, 0.055), streak, { z: -0.015, rx: 0.2, shadow: 'none', parent: tail });
  rig.animate = (ph, moving, dt, t = 0) => {
    for (const L of rig.legs) L.leg.rotation.x = moving ? sin(ph * 6 + L.side * 1.5) * 0.5 : 0;
    head.rotation.x = moving ? 0 : (sin(t * 1.4) > 0.78 ? 0.6 : 0);   // the occasional quick peck at the grass
  };
  bakeRig(g);
  return rig;
}

// ---------------------------------------------------------------- hen (a plump ground bird, three-bump comb and a hanging wattle; pecks the ground when idle, same `Hopper` controller every other small ground critter already uses)
function makeHen(o = {}) {
  const g = new THREE.Group(), rig = { group: g, legs: [] };
  const bodyM = mat(o.body ?? 0xf0e8d6, { roughness: 0.85 }), wingM = mat(o.wing ?? 0xd6c49c, { roughness: 0.8 }),
    combM = mat(0xcc2f3a, { roughness: 0.5 }), beakM = mat(0xe0a13a, { roughness: 0.5 }), legM = mat(0xdb9a3a, { roughness: 0.6 }), eyeM = mat(0x1a1410, { roughness: 0.6 });
  const body = group(0, 0.16, 0, g); rig.body = body;
  mesh(G.bodySphere(14, 10), bodyM, { sx: 0.12, sy: 0.12, sz: 0.17, parent: body });
  for (const side of [1, -1]) mesh(G.box(0.05, 0.08, 0.12), wingM, { x: side * 0.1, y: -0.01, z: -0.01, parent: body });   // folded wings
  const tail = group(0, 0.08, -0.14, body);
  for (const a of [-0.35, -0.12, 0.12, 0.35]) mesh(G.box(0.02, 0.12, 0.012), wingM, { rx: -1.0 + a * 0.6, y: 0.01, shadow: 'none', parent: tail });   // fanned tail, cocked up
  const head = group(0, 0.13, 0.13, body); rig.head = head;
  mesh(G.sphere(0.05, 10, 8), bodyM, { parent: head });
  mesh(G.cone(0.016, 0.05, 6), beakM, { y: -0.005, z: 0.05, rx: PI / 2, shadow: 'none', parent: head });
  for (const dz of [-0.01, 0.015, 0.04]) mesh(G.sphere(0.017, 6, 6), combM, { y: 0.05, z: dz, shadow: 'none', parent: head });   // comb: three bumps along the crown
  mesh(G.sphere(0.013, 6, 6), combM, { y: -0.025, z: 0.045, sy: 1.5, shadow: 'none', parent: head });   // wattle, hanging under the beak
  for (const side of [1, -1]) mesh(G.sphere(0.007, 6, 6), eyeM, { x: side * 0.025, y: 0.012, z: 0.04, shadow: 'none', parent: head });
  for (const side of [1, -1]) { const leg = group(side * 0.035, -0.12, 0.01, body); mesh(G.cyl(0.007, 0.006, 0.12, 5), legM, { y: -0.06, parent: leg }); rig.legs.push({ leg, side }); }
  rig.animate = (ph, moving, dt, t = 0) => {
    for (const L of rig.legs) L.leg.rotation.x = moving ? sin(ph * 6 + L.side * 1.5) * 0.6 : 0;
    const peck = !moving && sin(t * 1.6) > 0.8;
    head.rotation.x = peck ? 0.8 : 0;
    body.position.y = 0.16 - (peck ? 0.025 : 0);
  };
  bakeRig(g);
  return rig;
}

// ---------------------------------------------------------------- duck (floats on the water, no legs shown — they're paddling under the surface)
function makeDuck(o = {}) {
  const g = new THREE.Group(), rig = { group: g }, drake = o.drake !== false;
  const bodyM = mat(drake ? 0x5a4a3a : 0x7a6a4a, { roughness: 0.85 }), paleM = mat(0xe8dcc0, { roughness: 0.85 }),
    headM = mat(drake ? 0x2e6a46 : 0x6a5a3a, { roughness: 0.55 }), ringM = mat(0xf5f2ea, { roughness: 0.8 }),
    billM = mat(drake ? 0xd9a21a : 0xc97a3a, { roughness: 0.5 }), darkM = mat(0x2a2420, { roughness: 0.8 });
  const body = group(0, 0.095, 0, g); rig.body = body;
  mesh(G.bodySphere(14, 10), bodyM, { sx: 0.1, sy: 0.085, sz: 0.16, parent: body });
  mesh(G.bodySphere(12, 9), paleM, { y: -0.02, z: 0.02, sx: 0.07, sy: 0.055, sz: 0.1, shadow: 'none', parent: body });
  for (const side of [1, -1]) mesh(G.box(0.07, 0.05, 0.09), darkM, { x: side * 0.085, y: 0.01, z: -0.02, parent: body });   // folded wings
  const tail = group(0, 0.03, -0.15, body);
  mesh(G.cone(0.025, 0.08, 6), darkM, { rx: -PI / 2.4, z: -0.02, shadow: 'none', parent: tail });   // cocked tail
  const neck = group(0, 0.07, 0.13, body); rig.head = neck;
  if (drake) mesh(G.cyl(0.045, 0.05, 0.04, 10), ringM, { y: -0.01, shadow: 'none', parent: neck });   // white collar
  mesh(G.sphere(0.055, 12, 9), headM, { y: 0.03, parent: neck });
  mesh(G.cone(0.016, 0.07, 6), billM, { y: 0.015, z: 0.06, rx: PI / 2, shadow: 'none', parent: neck });
  for (const side of [1, -1]) mesh(G.sphere(0.009, 6, 6), mat(0x111111), { x: side * 0.03, y: 0.04, z: 0.04, shadow: 'none', parent: neck });
  bakeRig(g);
  return rig;
}

// ---------------------------------------------------------------- swan (bigger than a duck, held upright on a long curved neck)
function makeSwan() {
  const g = new THREE.Group(), rig = { group: g };
  const bodyM = mat(0xf4f4ee, { roughness: 0.75 }), billM = mat(0xe8820a, { roughness: 0.45 }), darkM = mat(0x1a1a1a, { roughness: 0.7 });
  const body = group(0, 0.15, 0, g); rig.body = body;
  mesh(G.bodySphere(16, 11), bodyM, { sx: 0.18, sy: 0.15, sz: 0.34, parent: body });
  mesh(G.cone(0.09, 0.18, 8), bodyM, { y: 0.05, z: -0.22, rx: PI / 2.2, shadow: 'none', parent: body });              // tapered tail
  for (const side of [1, -1]) mesh(G.box(0.1, 0.05, 0.22), bodyM, { x: side * 0.1, y: 0.04, z: -0.02, parent: body }); // folded wings
  const neck = group(0, 0.11, 0.2, body); rig.head = neck; neck.rotation.x = -0.25;
  mesh(G.capsule(0.045, 0.3, 8), bodyM, { y: 0.17, rx: PI / 2, parent: neck });
  const head = group(0, 0.35, 0.05, neck);
  mesh(G.sphere(0.058, 12, 9), bodyM, { parent: head });
  mesh(G.cone(0.024, 0.09, 8), billM, { z: 0.08, rx: PI / 2, shadow: 'none', parent: head });
  mesh(G.sphere(0.016, 6, 6), darkM, { z: 0.025, shadow: 'none', parent: head });                                     // black knob at the base of the bill
  for (const side of [1, -1]) mesh(G.sphere(0.009, 6, 6), darkM, { x: side * 0.032, y: 0.012, z: 0.045, shadow: 'none', parent: head });
  bakeRig(g);
  return rig;
}

// ---------------------------------------------------------------- koi (swims below a pond's surface, no legs or ground contact — the whole rig is moved and tilted by its caller, same convention as the dolphin and the whale)
function makeKoi(o = {}) {
  const g = new THREE.Group(), rig = { group: g };
  const skin = mat(o.color ?? 0xe8642a, { roughness: 0.4, metalness: 0.1 }), pale = mat(0xf3e9d8, { roughness: 0.45 }), dark = mat(0x161414);
  const body = group(0, 0, 0, g); rig.body = body;
  mesh(G.bodySphere(14, 10), skin, { sx: 0.06, sy: 0.1, sz: 0.26, parent: body });
  if (o.white) mesh(G.bodySphere(12, 9), pale, { y: 0.02, z: -0.05, sx: 0.05, sy: 0.08, sz: 0.14, shadow: 'none', parent: body });   // a white saddle patch, koi-style
  for (const side of [1, -1]) mesh(G.box(0.015, 0.05, 0.07), skin, { x: side * 0.035, y: -0.015, z: 0.06, rz: side * 0.35, shadow: 'none', parent: body });   // pectoral fins, swept back
  mesh(G.cone(0.08, 0.09, 4), skin, { y: 0.09, z: -0.02, sx: 0.18, shadow: 'none', parent: body });   // dorsal fin
  mesh(G.box(0.015, 0.13, 0.14), skin, { y: 0, z: -0.32, shadow: 'none', parent: body });   // caudal (tail) fin, flat and upright
  for (const side of [1, -1]) mesh(G.sphere(0.012, 6, 6), dark, { x: side * 0.025, y: 0.02, z: 0.12, shadow: 'none', parent: body });   // eyes
  for (const side of [1, -1]) noInk(mesh(G.cyl(0.004, 0.004, 0.06, 4), dark, { x: side * 0.012, y: -0.015, z: 0.145, rx: 1.3, ry: side * 0.3, shadow: 'none', parent: body }));   // barbels, drooping near the mouth
  bakeRig(g);
  return rig;
}

// ---------------------------------------------------------------- dolphin (porpoises in open water, no legs or ground contact — the whole rig is moved and tilted by its caller)
function makeDolphin(o = {}) {
  const g = new THREE.Group(), rig = { group: g };
  const skin = mat(o.color ?? 0x5b6b7c, { roughness: 0.3, metalness: 0.1 }), belly = mat(0xe4e9ee, { roughness: 0.4 }), dark = mat(0x161616);
  const body = group(0, 0, 0, g); rig.body = body;
  mesh(G.bodySphere(16, 12), skin, { sx: 0.16, sy: 0.17, sz: 0.6, parent: body });
  mesh(G.bodySphere(14, 10), belly, { y: -0.07, sx: 0.12, sy: 0.1, sz: 0.48, shadow: 'none', parent: body });
  mesh(G.cone(0.055, 0.22, 10), skin, { y: -0.01, z: 0.58, rx: PI / 2, shadow: 'none', parent: body });              // beak
  mesh(G.cone(0.15, 0.26, 4), skin, { y: 0.19, sx: 0.32, sz: 1.3, shadow: 'none', parent: body });                   // dorsal fin
  for (const side of [1, -1]) mesh(G.box(0.14, 0.02, 0.08), skin, { x: side * 0.15, y: -0.03, z: 0.16, rz: side * 0.4, shadow: 'none', parent: body });   // pectoral fins
  for (const side of [1, -1]) mesh(G.sphere(0.012, 6, 6), dark, { x: side * 0.08, y: 0.04, z: 0.42, shadow: 'none', parent: body });                      // eyes
  mesh(G.box(0.42, 0.025, 0.17), skin, { z: -0.62, shadow: 'none', parent: body });                                  // tail fluke
  bakeRig(g);
  return rig;
}

// ---------------------------------------------------------------- whale (surfaces far out at sea, same no-legs convention as the dolphin — moved and tilted by its caller)
function makeWhale(o = {}) {
  const g = new THREE.Group(), rig = { group: g };
  const skin = mat(o.color ?? 0x3a4a56, { roughness: 0.45, metalness: 0.05 }), belly = mat(0xd8e0e4, { roughness: 0.5 }), dark = mat(0x12161a);
  const body = group(0, 0, 0, g); rig.body = body;
  mesh(G.bodySphere(18, 12), skin, { sx: 0.55, sy: 0.6, sz: 2.1, parent: body });
  mesh(G.bodySphere(15, 10), belly, { y: -0.3, sx: 0.44, sy: 0.4, sz: 1.85, shadow: 'none', parent: body });
  mesh(G.cone(0.14, 0.32, 4), skin, { y: 0.52, z: 0.3, sz: 1.4, shadow: 'none', parent: body });                     // low dorsal hump
  for (const side of [1, -1]) mesh(G.box(0.55, 0.05, 0.3), skin, { x: side * 0.52, y: -0.15, z: 0.7, rz: side * 0.35, shadow: 'none', parent: body });   // pectoral fins
  for (const side of [1, -1]) mesh(G.sphere(0.03, 6, 6), dark, { x: side * 0.2, y: 0.2, z: 1.5, shadow: 'none', parent: body });                        // eyes
  mesh(G.box(1.3, 0.08, 0.45), skin, { z: -2.05, shadow: 'none', parent: body });                                     // tail fluke
  bakeRig(g);
  return rig;
}

// ---------------------------------------------------------------- penguin
function makePenguin(o = {}) {
  const g = new THREE.Group(), rig = { group: g, flippers: [] }, k = o.scale ?? 1;
  const black = mat(0x1c2230, { roughness: 0.85 }), white = mat(0xf6f6f6, { roughness: 0.9 }), orange = mat(0xff9800, { roughness: 0.6 });
  const body = group(0, 0, 0, g); body.scale.setScalar(k); rig.body = body;
  mesh(G.capsule(0.2, 0.28, 12), black, { y: 0.42, parent: body });
  mesh(G.capsule(0.15, 0.24, 12), white, { y: 0.4, z: 0.08, shadow: 'none', parent: body });
  const head = group(0, 0.74, 0, body); rig.head = head;
  mesh(G.sphere(0.15, 14, 10), black, { parent: head });
  mesh(G.sphere(0.09, 10, 8), white, { y: -0.02, z: 0.09, sy: 0.9, shadow: 'none', parent: head });
  mesh(G.cone(0.035, 0.12, 6), orange, { y: -0.02, z: 0.17, rx: PI / 2, shadow: 'none', parent: head });
  for (const side of [1, -1]) { mesh(G.sphere(0.02, 8, 6), mat(0x111111), { x: side * 0.055, y: 0.03, z: 0.125, shadow: 'none', parent: head }); mesh(G.sphere(0.006, 6, 6), basic(0xffffff), { x: side * 0.06, y: 0.04, z: 0.143, shadow: 'none', parent: head }); }
  for (const side of [1, -1]) { const f = group(side * 0.19, 0.52, 0, body); mesh(G.box(0.06, 0.3, 0.12), black, { x: side * 0.02, y: -0.14, rz: side * -0.15, parent: f }); rig.flippers.push({ f, side }); }
  for (const side of [1, -1]) mesh(G.box(0.12, 0.03, 0.2), orange, { x: side * 0.09, y: 0.015, z: 0.05, parent: body });
  if (o.scarf) mesh(G.torus(0.14, 0.04, 6, 16), mat(o.scarf, { roughness: 1 }), { y: 0.62, rx: PI / 2, shadow: 'none', parent: body });
  rig.animate = (ph, moving, dt, t = 0) => {
    body.rotation.z = moving ? sin(ph) * 0.22 : damp(body.rotation.z, 0, 5, dt);
    body.rotation.x = moving ? 0.08 : 0;
    body.position.y = moving ? abs(sin(ph)) * 0.035 : 0;
    for (const F of rig.flippers) F.f.rotation.z = F.side * (moving ? 0.4 + sin(ph * 2) * 0.25 : 0.1 + sin(t * 1.5) * 0.05);
    head.rotation.y = moving ? 0 : sin(t * 0.8) * 0.4; head.rotation.z = moving ? -body.rotation.z * 0.5 : 0;
  };
  bakeRig(g);
  return rig;
}

// ---------------------------------------------------------------- seal (basks on the ice; perched, only animates — breathing, a head turn, a flipper slap)
function makeSeal(o = {}) {
  const g = new THREE.Group(), rig = { group: g };
  const skin = mat(o.color ?? 0x7a7568, { roughness: 0.75 }), belly = mat(o.belly ?? 0xc2bba8, { roughness: 0.8 }), dark = mat(0x18160f);
  const body = group(0, 0, 0, g); rig.body = body;
  mesh(G.capsule(0.19, 0.5, 12), skin, { y: 0.19, rx: PI / 2, parent: body });
  mesh(G.capsule(0.13, 0.36, 12), belly, { y: 0.1, z: 0.03, rx: PI / 2, shadow: 'none', parent: body });
  const head = group(0, 0.2, 0.44, body); rig.head = head;
  mesh(G.sphere(0.13, 12, 9), skin, { sz: 1.1, parent: head });
  for (const side of [1, -1]) {
    mesh(G.sphere(0.017, 6, 6), dark, { x: side * 0.065, y: 0.05, z: 0.1, shadow: 'none', parent: head });
    for (const wz of [-0.025, 0, 0.025]) noInk(mesh(G.cyl(0.0025, 0.0025, 0.12, 4), dark, { x: side * 0.09, y: wz, z: 0.1, rz: PI / 2, ry: side * 0.2 + wz, shadow: 'none', parent: head }));
  }
  mesh(G.sphere(0.022, 8, 6), dark, { y: -0.02, z: 0.13, shadow: 'none', parent: head });
  for (const side of [1, -1]) { const f = group(side * 0.2, 0.02, 0.1, body); rig['fin' + side] = f; mesh(G.box(0.22, 0.03, 0.13), skin, { x: side * 0.1, rz: side * -0.25, parent: f }); }
  const tail = group(0, 0.05, -0.42, body); rig.tail = tail;
  for (const side of [1, -1]) mesh(G.box(0.1, 0.03, 0.1), skin, { x: side * 0.08, ry: side * 0.3, parent: tail });
  rig.animate = (ph, moving, dt, t = 0) => {
    body.scale.y = 1 + sin(t * 1.3) * 0.03;    // breathing
    head.rotation.x = -0.1 + sin(t * 0.3) * 0.12;
    head.rotation.y = sin(t * 0.22) * 0.3;
    for (const side of [1, -1]) rig['fin' + side].rotation.z = side * (0.08 + max(0, sin(t * 0.5 + side)) * 0.18);
    tail.rotation.x = sin(t * 0.4) * 0.08;
  };
  bakeRig(g);
  return rig;
}

// ---------------------------------------------------------------- otter (slides back and forth on its own belly; ambient only, no controller)
/** A small otter, built facing +z, sliding on its belly. The caller drives the actual back-and-forth
 *  by rotating `rig.body` ±90° about Y and offsetting its own local X — `rig.animate` itself only
 *  handles the small per-frame flourishes (bob, tail swish, head turn, ear twitch). */
function makeOtter(o = {}) {
  const g = new THREE.Group(), rig = { group: g };
  const fur = mat(o.color ?? 0x6b4a32, { roughness: 0.85 }), fur2 = mat(o.color2 ?? 0xcbaa7a, { roughness: 0.9 }), dark = mat(0x18130d);
  const body = group(0, 0, 0, g); rig.body = body;
  mesh(G.capsule(0.095, 0.28, 10), fur, { y: 0.1, rx: PI / 2, parent: body });
  mesh(G.capsule(0.065, 0.2, 10), fur2, { y: 0.045, z: 0.02, rx: PI / 2, shadow: 'none', parent: body });
  const head = group(0, 0.11, 0.21, body); rig.head = head;
  mesh(G.sphere(0.075, 12, 9), fur, { sz: 1.05, parent: head });
  for (const side of [1, -1]) mesh(G.sphere(0.022, 8, 6), fur, { x: side * 0.055, y: 0.06, z: -0.015, sy: 0.6, parent: head });   // small round ears
  for (const side of [1, -1]) {
    mesh(G.sphere(0.012, 6, 6), dark, { x: side * 0.032, y: 0.02, z: 0.065, shadow: 'none', parent: head });
    for (const wz of [-0.015, 0, 0.015]) noInk(mesh(G.cyl(0.0018, 0.0018, 0.08, 4), dark, { x: side * 0.05, y: wz, z: 0.06, rz: PI / 2, ry: side * 0.2 + wz, shadow: 'none', parent: head }));
  }
  mesh(G.sphere(0.014, 6, 6), dark, { y: -0.01, z: 0.075, shadow: 'none', parent: head });   // nose
  const tail = group(0, 0.05, -0.19, body); rig.tail = tail;
  mesh(G.cone(0.045, 0.24, 8), fur, { rx: -PI / 2, z: -0.1, parent: tail });
  for (const side of [1, -1]) { const p = group(side * 0.09, -0.07, 0.1, body); mesh(G.sphere(0.03, 8, 6), fur, { sy: 0.6, parent: p }); }   // tucked front paws
  rig.animate = (ph, moving, dt, t = 0) => {
    body.position.y = 0.01 + max(0, sin(t * 2.4)) * 0.02;
    head.rotation.y = sin(t * 1.5) * 0.25;
    head.rotation.x = -0.15 + sin(t * 2.1) * 0.08;
    tail.rotation.x = sin(t * 5) * 0.18;
  };
  bakeRig(g);
  return rig;
}

// ---------------------------------------------------------------- nap cat (curled asleep, ambient only)
/** A stray cat curled up asleep in a loaf, tail wrapped round to the nose. Breathes; never greets, never moves. */
function makeNapCat(o = {}) {
  const g = new THREE.Group(), rig = { group: g };
  const fur = mat(o.color ?? 0xd9823b, { roughness: 0.85 }), fur2 = mat(o.color2 ?? 0xf3e3c8, { roughness: 0.9 }), dark = mat(0x2a2016, { roughness: 0.6 }), pink = mat(0xe9a0a8, { roughness: 0.6 });
  const body = group(0, 0, 0, g); rig.body = body;
  mesh(G.sphere(0.2, 14, 10), fur, { y: 0.16, sx: 1.15, sy: 0.82, sz: 1.3, parent: body });
  mesh(G.sphere(0.2, 14, 10), fur2, { y: 0.05, z: 0.1, sx: 0.8, sy: 0.5, sz: 0.85, shadow: 'none', parent: body });
  const head = group(0.08, 0.22, 0.2, body); rig.head = head;
  mesh(G.sphere(0.12, 14, 10), fur, { sz: 0.92, parent: head });
  for (const side of [1, -1]) mesh(G.earCone(0.045, 0.1), fur, { x: side * 0.075, y: 0.095, z: -0.02, rz: side * -0.3, parent: head });
  mesh(G.sphere(0.018, 6, 6), pink, { y: -0.03, z: 0.1, shadow: 'none', parent: head });
  for (const side of [1, -1]) noInk(mesh(G.box(0.045, 0.006, 0.012), dark, { x: side * 0.045, y: 0.01, z: 0.1, ry: side * 0.15, shadow: 'none', parent: head }));   // shut eyes
  const tail = group(0, 0.1, -0.16, body); rig.tail = tail;
  const segs = 6;
  for (let i = 0; i < segs; i++) { const a = i / (segs - 1) * 2.3, rr = 0.24 - i * 0.012;
    mesh(G.sphere(0.055 - i * 0.004, 8, 6), i === segs - 1 ? fur2 : fur, { x: sin(a) * rr, y: 0.02 + i * 0.002, z: -cos(a) * rr * 0.9, parent: tail }); }
  rig.animate = (ph, moving, dt, t = 0) => {
    body.scale.y = 1 + sin(t * 0.9) * 0.025;
    head.rotation.z = sin(t * 0.4) * 0.03;
    tail.rotation.y = sin(t * 0.6) > 0.96 ? sin(t * 9) * 0.04 : 0;
  };
  bakeRig(g);
  return rig;
}

// ---------------------------------------------------------------- yeti (friendly biped)
/**
 * The Frosty Peak yeti: a big shaggy softie. Shaggy silhouette (tufts of fur all over the body),
 * a proper cartoon face with brows, tusks and rosy cheeks, heavy hands and feet, and a slow breath.
 */
function makeYeti() {
  const g = new THREE.Group(), rig = { group: g, legs: [], arms: [] };
  const fur = mat(0xeef2f6, { roughness: 1, map: TEX.fur('yeti', 210, 15, 92, 'plain') });
  const fur2 = mat(0xdbe6f2, { roughness: 1 }), skin = mat(0x8ea0b8, { roughness: 0.8 }), dark = mat(0x1a1a22);
  const white = basic(0xffffff), iris = mat(0x2b4a7a, { roughness: 0.3 }), tooth = mat(0xfbfdff, { roughness: 0.4 });
  const blush = mat(0x8fb6e8, { roughness: 1, transparent: true, opacity: 0.55 });
  const body = group(0, 0, 0, g); rig.body = body;
  /** A ring of fur tufts around a joint — what makes the yeti read as shaggy rather than smooth. */
  const shag = (parent, y, rad, n, size, m = fur2) => { for (let i = 0; i < n; i++) { const a = i / n * TAU; mesh(G.cone(size, size * 1.7, 5), m, { x: cos(a) * rad, y, z: sin(a) * rad, rx: cos(a) * 0.5, rz: -sin(a) * 0.5 + PI * 0.92, parent }); } };
  // legs: short and heavy, with broad feet
  for (const side of [1, -1]) {
    const hip = group(side * 0.26, 0.95, 0, body);
    mesh(G.capsule(0.19, 0.42, 12), fur, { y: -0.32, parent: hip });
    shag(hip, -0.6, 0.18, 6, 0.08);
    mesh(G.capsule(0.15, 0.2, 10), skin, { y: -0.78, z: 0.1, rx: PI / 2, sy: 0.7, parent: hip });
    for (let i = 0; i < 3; i++) mesh(G.sphere(0.055, 8, 6), skin, { x: (i - 1) * 0.09, y: -0.8, z: 0.28, parent: hip });   // toes
    rig.legs.push(hip);
  }
  // torso: a broad barrel with a pale chest, shaggy at the shoulders and the waist
  mesh(G.bodySphere(), fur, { y: 1.5, sx: 0.66, sy: 0.74, sz: 0.54, rx: -PI / 2, parent: body });
  mesh(G.sphere(0.42, 16, 12), fur2, { y: 1.38, z: 0.3, sy: 0.95, sz: 0.5, shadow: 'none', parent: body });
  shag(body, 1.02, 0.55, 10, 0.1);
  shag(body, 1.92, 0.5, 10, 0.11);
  // arms: long, with big open hands
  for (const side of [1, -1]) {
    const sh = group(side * 0.56, 1.92, 0, body);
    mesh(G.sphere(0.25, 12, 10), fur, { x: side * -0.04, parent: sh });
    mesh(G.capsule(0.17, 0.5, 10), fur, { y: -0.36, rz: side * 0.16, parent: sh });
    const el = group(0, -0.7, 0, sh);
    mesh(G.sphere(0.17, 12, 10), fur, { parent: el });
    mesh(G.capsule(0.15, 0.42, 10), fur, { y: -0.28, parent: el });
    shag(el, -0.5, 0.13, 5, 0.07);
    mesh(G.sphere(0.18, 12, 10), skin, { y: -0.62, sz: 0.85, parent: el });
    for (let i = 0; i < 4; i++) mesh(G.capsule(0.045, 0.08, 6), skin, { x: (i - 1.5) * 0.08, y: -0.75, z: 0.04, parent: el });   // fingers
    rig.arms.push({ sh, el });
  }
  // head: big, round, and friendly
  const head = group(0, 2.36, 0.06, body); rig.head = head; const R = 0.44;
  mesh(G.sphere(R, 20, 16), fur, { sy: 0.98, parent: head });
  mesh(G.sphere(R * 0.72, 16, 12), fur2, { y: -R * 0.16, z: R * 0.54, sx: 1.04, sy: 0.82, sz: 0.62, shadow: 'none', parent: head });   // muzzle
  rig.eyes = [];
  for (const side of [1, -1]) {
    const e = group(side * R * 0.34, R * 0.18, R * 0.8, head);
    mesh(G.sphere(R * 0.24, 14, 12), white, { sz: 0.5, shadow: 'none', parent: e });
    mesh(G.sphere(R * 0.13, 10, 8), iris, { z: R * 0.1, sz: 0.55, shadow: 'none', parent: e });
    mesh(G.sphere(R * 0.045, 6, 6), white, { x: side * R * 0.06, y: R * 0.07, z: R * 0.14, shadow: 'none', parent: e });
    rig.eyes.push(e);
    mesh(G.box(R * 0.42, R * 0.1, R * 0.08), mat(0xb9c9de, { roughness: 1 }), { x: side * R * 0.34, y: R * 0.48, z: R * 0.82, rz: side * 0.2, shadow: 'none', parent: head });   // brow
    mesh(G.sphere(R * 0.2, 10, 8), blush, { x: side * R * 0.62, y: -R * 0.16, z: R * 0.62, sz: 0.3, shadow: 'none', parent: head });
    mesh(G.cone(0.075, 0.2, 5), fur, { x: side * R * 0.78, y: R * 0.72, rz: side * -0.45, parent: head });                     // little horn-ears
    mesh(G.cone(R * 0.11, R * 0.2, 5), tooth, { x: side * R * 0.2, y: -R * 0.5, z: R * 0.72, rx: PI, shadow: 'none', parent: head });   // tusks
  }
  mesh(G.sphere(R * 0.17, 10, 8), mat(0x5d7290, { roughness: 0.6 }), { y: -R * 0.02, z: R * 1.06, sx: 1.4, sy: 0.85, shadow: 'none', parent: head });   // nose
  rig.mouth = mesh(G.torus(R * 0.3, R * 0.07, 6, 16, PI), dark, { y: -R * 0.34, z: R * 0.92, rz: PI, shadow: 'none', parent: head });
  shag(head, -R * 0.55, R * 0.86, 9, 0.075);   // a beard of fur under the chin
  rig.blinkT = rnd.range(1, 4);
  rig.animate = (ph, moving, dt, t = 0) => {
    for (let i = 0; i < 2; i++) {
      const p = ph + i * PI;
      rig.legs[i].rotation.x = moving ? -sin(p) * 0.5 : damp(rig.legs[i].rotation.x, 0, 6, dt);
      rig.arms[i].sh.rotation.x = moving ? sin(p) * 0.45 : sin(t * 0.9 + i) * 0.1;
      rig.arms[i].sh.rotation.z = (i ? -1 : 1) * 0.1;
      rig.arms[i].el.rotation.x = -0.35 - (moving ? 0 : sin(t * 0.7 + i) * 0.08);
    }
    body.position.y = moving ? abs(sin(ph)) * 0.06 : sin(t * 1.1) * 0.015;
    body.rotation.z = moving ? sin(ph) * 0.06 : 0;
    body.scale.y = 1 + sin(t * 1.4) * 0.012;                     // breathing
    rig.blinkT -= dt;
    const shut = rig.blinkT < 0 && rig.blinkT > -0.14 ? 0.08 : 1;
    if (rig.blinkT < -0.14) rig.blinkT = rnd.range(2, 6);
    for (const e of rig.eyes) e.scale.y = damp(e.scale.y, shut, 26, dt);
    head.rotation.y = moving ? 0 : sin(t * 0.5) * 0.4;
    head.rotation.x = moving ? 0.05 : sin(t * 0.8) * 0.05;
  };
  bakeRig(g);
  return rig;
}

// ---------------------------------------------------------------- frog (hopper)
function makeFrog(color = 0x4caf50, belly = 0xc8e6a0) {
  const g = new THREE.Group(), rig = { group: g };
  const skin = mat(color, { roughness: 0.6 }), light = mat(belly, { roughness: 0.7 }), dark = mat(0x111111);
  const body = group(0, 0, 0, g); rig.body = body;
  mesh(G.bodySphere(14, 10), skin, { y: 0.11, sx: 0.13, sy: 0.1, sz: 0.16, parent: body });
  mesh(G.bodySphere(14, 10), light, { y: 0.08, z: 0.02, sx: 0.1, sy: 0.07, sz: 0.13, shadow: 'none', parent: body });
  for (const side of [1, -1]) {
    mesh(G.sphere(0.05, 10, 8), skin, { x: side * 0.08, y: 0.2, z: 0.08, parent: body });
    mesh(G.sphere(0.03, 8, 6), basic(0xfff2a8), { x: side * 0.08, y: 0.21, z: 0.11, shadow: 'none', parent: body });
    mesh(G.sphere(0.014, 6, 6), dark, { x: side * 0.08, y: 0.21, z: 0.135, shadow: 'none', parent: body });
    const thigh = group(side * 0.12, 0.08, -0.08, body); mesh(G.sphere(0.06, 8, 6), skin, { sz: 1.4, parent: thigh }); mesh(G.box(0.03, 0.02, 0.14), skin, { x: side * 0.02, y: -0.06, z: 0.06, parent: thigh });
    mesh(G.capsule(0.015, 0.06, 5), skin, { x: side * 0.09, y: 0.04, z: 0.12, rx: 1.2, parent: body });
    rig['thigh' + side] = thigh;
  }
  rig.animate = (ph, moving, dt, t = 0) => {
    body.scale.y = moving ? 1.15 : 1 + sin(t * 3) * 0.04;      // throat puff when idle
    body.rotation.x = moving ? -0.4 : 0;
    for (const side of [1, -1]) rig['thigh' + side].rotation.x = moving ? -0.9 : 0;
  };
  bakeRig(g);
  return rig;
}

// ---------------------------------------------------------------- snail (very slow Wanderer; foot, coiled shell, two eye stalks)
function makeSnail(shellColor = 0xc9a24a) {
  const g = new THREE.Group(), rig = { group: g };
  const shellM = mat(shellColor, { roughness: 0.55 }), bandM = mat(0x7a5a24, { roughness: 0.6 }), skin = mat(0xcbb98a, { roughness: 0.85 }), dark = mat(0x161412);
  const body = group(0, 0, 0, g); rig.body = body;
  mesh(G.capsule(0.035, 0.1, 6), skin, { y: 0.035, z: -0.02, rx: PI / 2, sy: 0.55, parent: body });   // flat foot, hugging the ground
  const shell = group(0, 0.065, -0.05, body); rig.shell = shell;
  mesh(G.sphere(0.08, 14, 10), shellM, { sy: 0.8, parent: shell });
  for (let i = 0; i < 2; i++) mesh(G.torus(0.075 - i * 0.028, 0.009, 5, 16), bandM, { y: 0.01 - i * 0.015, sy: 0.8, rx: PI / 2, shadow: 'none', parent: shell });
  const head = group(0, 0.03, 0.1, body); rig.head = head;
  mesh(G.sphere(0.025, 10, 8), skin, { sz: 1.4, parent: head });
  for (const side of [1, -1]) {
    const stalk = group(side * 0.014, 0.012, 0.02, head); rig['stalk' + side] = stalk;
    mesh(G.cyl(0.005, 0.005, 0.055, 5), skin, { y: 0.028, rx: -0.35, parent: stalk });
    mesh(G.sphere(0.009, 6, 6), dark, { y: 0.058, shadow: 'none', parent: stalk });
  }
  rig.animate = (ph, moving, dt, t = 0) => {
    const alert = moving ? 1 : 0.6 + sin(t * 1.4) * 0.15;
    for (const side of [1, -1]) rig['stalk' + side].rotation.x = -0.35 * alert + sin(t * 2 + side) * 0.05;
    shell.rotation.z = sin(t * 0.8) * 0.02;
  };
  bakeRig(g);
  return rig;
}

// ---------------------------------------------------------------- scrap-bug (Robot City's answer to the ladybug: a palm-sized scavenger-bot, same short Hopper scuttle, metal dome shell and a blinking lens instead of antennae-and-spots)
function makeScrapBug(color = 0x6b7480) {
  const g = new THREE.Group(), rig = { group: g };
  const shellM = mat(color, { metalness: 0.75, roughness: 0.35 }), darkM = mat(0x24282e, { metalness: 0.6, roughness: 0.5 }), legM = mat(0x3a3f48, { metalness: 0.5, roughness: 0.6 }), eyeM = glowMat(0x00e5ff, 2.2);
  const body = group(0, 0, 0, g); rig.body = body;
  const shell = group(0, 0.05, -0.01, body); rig.shell = shell;
  mesh(G.dome(0.07, 10, 6), shellM, { sy: 0.65, parent: shell });
  mesh(G.box(0.1, 0.012, 0.03), darkM, { y: 0.04, shadow: 'none', parent: shell });   // the rivet seam down the shell's spine
  const head = group(0, 0.02, 0.065, body); rig.head = head;
  mesh(G.box(0.045, 0.03, 0.03), darkM, { parent: head });
  rig.eye = mesh(G.sphere(0.012, 8, 6), eyeM, { z: 0.02, shadow: 'none', parent: head });
  for (const side of [1, -1]) { const ant = group(side * 0.015, 0.02, 0.01, head); rig['ant' + side] = ant; mesh(G.cyl(0.003, 0.003, 0.05, 4), legM, { y: 0.025, rx: -0.5, parent: ant }); }   // whisker-thin sensor feelers, the ladybug's antennae in steel
  for (const side of [1, -1]) for (const z of [0.035, 0, -0.035]) mesh(G.cyl(0.004, 0.004, 0.05, 4), legM, { x: side * 0.04, y: 0.01, z, rz: side * 1.2, parent: body });
  rig.animate = (ph, moving, dt, t = 0) => {
    const alert = moving ? 1 : 0.6 + sin(t * 2.2) * 0.25;
    for (const side of [1, -1]) rig['ant' + side].rotation.z = side * 0.3 * alert;
    body.position.y = moving ? abs(sin(t * 18)) * 0.007 : 0;
    rig.eye.material.emissiveIntensity = moving ? 2.6 : 1.2 + max(0, sin(t * 1.6)) * 1.4;
  };
  bakeRig(g);
  return rig;
}

// ---------------------------------------------------------------- ladybug (short Hopper scuttles; domed, seamed shell with spots, thread legs)
function makeLadybug(color = 0xd6263a) {
  const g = new THREE.Group(), rig = { group: g };
  const shellM = mat(color, { roughness: 0.4 }), darkM = mat(0x171310, { roughness: 0.6 }), legM = mat(0x241f1a, { roughness: 0.7 });
  const body = group(0, 0, 0, g); rig.body = body;
  const shell = group(0, 0.045, -0.015, body); rig.shell = shell;
  mesh(G.dome(0.085, 14, 8), shellM, { sy: 0.8, parent: shell });
  mesh(G.box(0.004, 0.07, 0.17), darkM, { y: 0.03, shadow: 'none', parent: shell });   // the seam where the two wing cases meet
  for (const side of [1, -1]) for (const sz of [0.05, 0.01, -0.035]) mesh(G.sphere(0.012, 6, 5), darkM, { x: side * 0.038, y: 0.065, z: sz, sy: 0.55, shadow: 'none', parent: shell });
  const head = group(0, 0.025, 0.075, body); rig.head = head;
  mesh(G.sphere(0.028, 10, 8), darkM, { sz: 0.75, parent: head });
  for (const side of [1, -1]) { const ant = group(side * 0.012, 0.018, 0.015, head); rig['ant' + side] = ant; mesh(G.cyl(0.0035, 0.0035, 0.045, 4), legM, { y: 0.022, rx: -0.6, parent: ant }); }
  for (const side of [1, -1]) for (const z of [0.045, 0, -0.045]) mesh(G.capsule(0.005, 0.045, 4), legM, { x: side * 0.045, y: 0.012, z, rz: side * 1.15, parent: body });
  rig.animate = (ph, moving, dt, t = 0) => {
    const alert = moving ? 1 : 0.65 + sin(t * 1.8) * 0.2;
    for (const side of [1, -1]) rig['ant' + side].rotation.z = side * 0.3 * alert;
    body.position.y = moving ? abs(sin(t * 16)) * 0.008 : 0;
  };
  bakeRig(g);
  return rig;
}

// ---------------------------------------------------------------- tiger beetle (the ladybug's sun-bleached cousin on dry sand: longer, flatter, iridescent green-gold shell with a pale diagonal marking per side rather than spots, longer running legs)
function makeTigerBeetle(color = 0x2e6b4a) {
  const g = new THREE.Group(), rig = { group: g };
  const shellM = mat(color, { roughness: 0.25, metalness: 0.2 }), darkM = mat(0x14120f, { roughness: 0.6 }), legM = mat(0x241f1a, { roughness: 0.7 }), markM = mat(0xe8dcc0, { roughness: 0.5 });
  const body = group(0, 0, 0, g); rig.body = body;
  const shell = group(0, 0.038, -0.01, body); rig.shell = shell;
  mesh(G.dome(0.07, 12, 7), shellM, { sy: 0.55, sz: 1.35, parent: shell });
  mesh(G.box(0.003, 0.05, 0.14), darkM, { y: 0.026, shadow: 'none', parent: shell });   // the seam where the two wing cases meet
  for (const side of [1, -1]) mesh(G.box(0.03, 0.01, 0.045), markM, { x: side * 0.034, y: 0.045, z: 0.015, ry: side * 0.55, shadow: 'none', parent: shell });   // the pale diagonal marking real tiger beetles carry
  const head = group(0, 0.02, 0.095, body); rig.head = head;
  mesh(G.box(0.032, 0.026, 0.028), darkM, { parent: head });
  for (const side of [1, -1]) { const ant = group(side * 0.012, 0.016, 0.012, head); rig['ant' + side] = ant; mesh(G.cyl(0.003, 0.003, 0.05, 4), legM, { y: 0.025, rx: -0.5, parent: ant }); }
  for (const side of [1, -1]) for (const z of [0.05, 0.005, -0.04]) mesh(G.capsule(0.0038, 0.06, 4), legM, { x: side * 0.042, y: 0.013, z, rz: side * 1.1, parent: body });   // long, quick legs — tiger beetles outrun almost anything their size
  rig.animate = (ph, moving, dt, t = 0) => {
    const alert = moving ? 1 : 0.6 + sin(t * 2.4) * 0.25;
    for (const side of [1, -1]) rig['ant' + side].rotation.z = side * 0.3 * alert;
    body.position.y = moving ? abs(sin(t * 22)) * 0.006 : 0;
  };
  bakeRig(g);
  return rig;
}

// ---------------------------------------------------------------- frost beetle (the ladybug's and tiger beetle's cousin for the snow: a stockier, paler shell with a frosted sheen and a pair of icy-white markings instead of spots, short slow legs for picking across packed snow)
function makeFrostBeetle(color = 0x4a6a8a) {
  const g = new THREE.Group(), rig = { group: g };
  const shellM = mat(color, { roughness: 0.2, metalness: 0.1 }), darkM = mat(0x1a2230, { roughness: 0.6 }), legM = mat(0x232a36, { roughness: 0.7 }), frostM = mat(0xeaf4ff, { roughness: 0.3 });
  const body = group(0, 0, 0, g); rig.body = body;
  const shell = group(0, 0.042, -0.012, body); rig.shell = shell;
  mesh(G.dome(0.08, 13, 7), shellM, { sy: 0.72, parent: shell });
  mesh(G.box(0.0035, 0.06, 0.155), darkM, { y: 0.028, shadow: 'none', parent: shell });   // the seam where the two wing cases meet
  for (const side of [1, -1]) mesh(G.sphere(0.016, 7, 6), frostM, { x: side * 0.03, y: 0.05, z: 0.01, sy: 0.6, shadow: 'none', parent: shell });   // a pair of frost-white markings in place of the ladybug's spots
  const head = group(0, 0.022, 0.085, body); rig.head = head;
  mesh(G.sphere(0.03, 10, 8), darkM, { sz: 0.75, parent: head });
  for (const side of [1, -1]) { const ant = group(side * 0.013, 0.018, 0.015, head); rig['ant' + side] = ant; mesh(G.cyl(0.0035, 0.0035, 0.042, 4), legM, { y: 0.02, rx: -0.55, parent: ant }); }
  for (const side of [1, -1]) for (const z of [0.045, 0, -0.04]) mesh(G.capsule(0.005, 0.042, 4), legM, { x: side * 0.045, y: 0.012, z, rz: side * 1.15, parent: body });
  rig.animate = (ph, moving, dt, t = 0) => {
    const alert = moving ? 1 : 0.65 + sin(t * 1.6) * 0.2;
    for (const side of [1, -1]) rig['ant' + side].rotation.z = side * 0.3 * alert;
    body.position.y = moving ? abs(sin(t * 14)) * 0.007 : 0;
  };
  bakeRig(g);
  return rig;
}

// ---------------------------------------------------------------- gumdrop beetle (the ladybug's cousin for the sweet-lands: a glossy candy-shell dome
// with a scatter of sugar-sprinkle flecks in place of spots, otherwise the same short Hopper scuttle)
function makeGumdropBeetle(color = 0xff4fa0) {
  const g = new THREE.Group(), rig = { group: g };
  const shellM = mat(color, { roughness: 0.12, metalness: 0.05 }), darkM = mat(0x3a2a1a, { roughness: 0.5 }), legM = mat(0x4a3220, { roughness: 0.6 });
  const body = group(0, 0, 0, g); rig.body = body;
  const shell = group(0, 0.048, -0.014, body); rig.shell = shell;
  mesh(G.dome(0.09, 14, 8), shellM, { sy: 0.95, parent: shell });
  mesh(G.box(0.004, 0.075, 0.18), darkM, { y: 0.032, shadow: 'none', parent: shell });   // the seam where the two wing cases meet
  const sprinkles = [[0.03, 0.075, 0.05, 0xffffff, 0.3], [-0.028, 0.072, -0.015, 0x9adcff, -0.4], [0.018, 0.068, -0.065, 0xffe9a8, 0.6],
    [-0.032, 0.065, 0.085, 0xffe9a8, -0.2], [0.006, 0.08, -0.1, 0x9adcff, 0.5], [0.0, 0.07, 0.02, 0xffffff, -0.6]];
  for (const [sx, sy, sz, sc, srz] of sprinkles) mesh(G.capsule(0.006, 0.017, 4), mat(sc, { roughness: 0.3 }), { x: sx, y: sy, z: sz, rz: srz, shadow: 'none', parent: shell });
  const head = group(0, 0.025, 0.08, body); rig.head = head;
  mesh(G.sphere(0.028, 10, 8), darkM, { sz: 0.75, parent: head });
  for (const side of [1, -1]) { const ant = group(side * 0.012, 0.018, 0.015, head); rig['ant' + side] = ant; mesh(G.cyl(0.0035, 0.0035, 0.045, 4), legM, { y: 0.022, rx: -0.6, parent: ant }); }
  for (const side of [1, -1]) for (const z of [0.045, 0, -0.045]) mesh(G.capsule(0.005, 0.045, 4), legM, { x: side * 0.045, y: 0.012, z, rz: side * 1.15, parent: body });
  rig.animate = (ph, moving, dt, t = 0) => {
    const alert = moving ? 1 : 0.65 + sin(t * 1.8) * 0.2;
    for (const side of [1, -1]) rig['ant' + side].rotation.z = side * 0.3 * alert;
    body.position.y = moving ? abs(sin(t * 16)) * 0.008 : 0;
  };
  bakeRig(g);
  return rig;
}

// ---------------------------------------------------------------- grasshopper (the ladybug's cousin for the lawn: a longer, legs-first body with no shell dome,
// a pair of folded wing-cases laid flat along the back instead, and the one feature none of its beetle cousins carry — big bent hind legs, cocked for a spring)
function makeGrasshopper(color = 0x6fae3a) {
  const g = new THREE.Group(), rig = { group: g };
  const bodyM = mat(color, { roughness: 0.55 }), wingM = mat(0x4a8a2e, { roughness: 0.4 }), darkM = mat(0x1c1a12, { roughness: 0.6 }), legM = mat(0x3a6a28, { roughness: 0.6 });
  const body = group(0, 0, 0, g); rig.body = body;
  mesh(G.capsule(0.022, 0.08, 10), bodyM, { y: 0.026, rx: PI / 2, parent: body });
  for (const side of [1, -1]) mesh(G.capsule(0.013, 0.09, 6), wingM, { x: side * 0.012, y: 0.036, z: -0.01, rx: PI / 2, shadow: 'none', parent: body });   // folded wing-cases laid flat along the back
  const head = group(0, 0.03, 0.065, body); rig.head = head;
  mesh(G.sphere(0.018, 10, 8), bodyM, { sz: 1.1, parent: head });
  for (const side of [1, -1]) mesh(G.sphere(0.009, 8, 6), darkM, { x: side * 0.013, y: 0.004, z: 0.013, shadow: 'none', parent: head });   // big bulging eyes
  for (const side of [1, -1]) { const ant = group(side * 0.008, 0.012, 0.015, head); rig['ant' + side] = ant; mesh(G.cyl(0.0025, 0.0025, 0.055, 4), legM, { y: 0.027, rx: -0.7, parent: ant }); }
  for (const side of [1, -1]) for (const z of [0.02, -0.025]) mesh(G.capsule(0.0035, 0.035, 4), legM, { x: side * 0.022, y: 0.01, z, rz: side * 1.1, parent: body });   // short front and middle legs
  // the hind legs: the grasshopper's own signature — a thigh angled up and back, a shin folded under it, cocked like a loaded spring
  for (const side of [1, -1]) {
    const hip = group(side * 0.02, 0.015, -0.045, body); hip.rotation.z = side * 0.3; rig['hip' + side] = hip;
    mesh(G.capsule(0.0075, 0.07, 6), legM, { y: -0.035, rz: side * 0.55, parent: hip });
    const knee = group(0, -0.07, 0, hip); knee.rotation.z = side * -1.9; rig['knee' + side] = knee;
    mesh(G.capsule(0.005, 0.075, 6), legM, { y: -0.0375, parent: knee });
  }
  rig.animate = (ph, moving, dt, t = 0) => {
    const alert = moving ? 1 : 0.6 + sin(t * 1.7) * 0.25;
    for (const side of [1, -1]) rig['ant' + side].rotation.z = side * 0.3 * alert;
    const spring = moving ? 1 : 0;   // hind legs kick out mid-hop, snap back cocked the instant it lands
    for (const side of [1, -1]) { rig['hip' + side].rotation.z = side * (0.3 - spring * 0.5); rig['knee' + side].rotation.z = side * (-1.9 + spring * 0.9); }
    body.position.y = moving ? abs(sin(t * 16)) * 0.01 : 0;
  };
  bakeRig(g);
  return rig;
}

// ---------------------------------------------------------------- caterpillar (perched on a leaf; only animates — same trick as the owl and the
// grasshopper just above: a travelling hump runs tail to nose and back, but the rig never actually moves from its spot)
function makeCaterpillar(color = 0x8fbf4a) {
  const g = new THREE.Group(), rig = { group: g };
  const bodyM = mat(color, { roughness: 0.6 }), bandM = mat(0xf2e14a, { roughness: 0.55 }), darkM = mat(0x1c1a12, { roughness: 0.6 });
  const body = group(0, 0, 0, g); rig.body = body;
  const N = 6, spacing = 0.026;
  rig.segs = [];
  for (let i = 0; i < N; i++) {
    const seg = group(0, 0, -i * spacing, body); rig.segs.push(seg);
    const rad = 0.02 - i * 0.0012;
    mesh(G.sphere(rad, 10, 8), bodyM, { parent: seg });
    if (i % 2 === 1) mesh(G.torus(rad * 0.9, rad * 0.22, 5, 10), bandM, { rx: PI / 2, shadow: 'none', parent: seg });   // every other segment gets a pale band
  }
  const head = rig.segs[0];
  for (const side of [1, -1]) mesh(G.sphere(0.0045, 6, 6), darkM, { x: side * 0.01, y: 0.006, z: 0.016, shadow: 'none', parent: head });   // tiny dark eye dots
  for (const side of [1, -1]) { const ant = group(side * 0.008, 0.012, 0.012, head); rig['ant' + side] = ant; mesh(G.cyl(0.0018, 0.0018, 0.03, 4), darkM, { y: 0.015, rx: -0.5, parent: ant }); }
  rig.animate = (ph, moving, dt, t = 0) => {
    for (let i = 0; i < N; i++) rig.segs[i].position.y = Math.max(0, sin(t * 3 - i * 0.9)) * 0.012;   // the hump travels from tail to nose and back
    for (const side of [1, -1]) rig['ant' + side].rotation.z = side * 0.25 + sin(t * 2 + side) * 0.08;
  };
  bakeRig(g);
  return rig;
}

// ---------------------------------------------------------------- owl (perched; only animates)
// `o.body`/`o.face` recolour it (a snowy owl for Frosty Peak); omitted, it's the brown tawny owl
// Whisper Woods has always had, so every existing call is unaffected.
function makeOwl(o = {}) {
  const g = new THREE.Group(), rig = { group: g };
  const brown = mat(o.body ?? 0x6d4c2f, { roughness: 1 }), cream = mat(o.face ?? 0xe8d4b0, { roughness: 1 }), dark = mat(0x111111), amber = glowMat(0xffb300, 0.9);
  const body = group(0, 0, 0, g); rig.body = body;
  mesh(G.capsule(0.13, 0.16, 12), brown, { y: 0.24, parent: body });
  mesh(G.capsule(0.09, 0.12, 12), cream, { y: 0.21, z: 0.07, shadow: 'none', parent: body });
  const head = group(0, 0.46, 0, body); rig.head = head;
  mesh(G.sphere(0.14, 14, 10), brown, { parent: head });
  for (const side of [1, -1]) {
    mesh(G.sphere(0.07, 10, 8), cream, { x: side * 0.06, y: 0.01, z: 0.09, sz: 0.5, shadow: 'none', parent: head });
    rig['eye' + side] = mesh(G.sphere(0.04, 10, 8), amber, { x: side * 0.06, y: 0.01, z: 0.115, sz: 0.5, shadow: 'none', parent: head });
    rig['eye' + side].userData.keep = true;   // blinks by scale, so it stays its own mesh
    mesh(G.sphere(0.018, 6, 6), dark, { x: side * 0.06, y: 0.01, z: 0.135, shadow: 'none', parent: head });
    mesh(G.earCone(0.035, 0.1), brown, { x: side * 0.09, y: 0.13, rz: side * -0.4, parent: head });
    mesh(G.box(0.05, 0.22, 0.1), brown, { x: side * 0.14, y: 0.25, rz: side * 0.15, parent: body });
  }
  mesh(G.cone(0.025, 0.06, 5), mat(0xffb74d), { y: -0.04, z: 0.14, rx: PI / 2, shadow: 'none', parent: head });
  rig.animate = (ph, moving, dt, t = 0) => {
    const turn = sin(t * 0.35) > 0.6 ? 1.6 : sin(t * 0.35) < -0.6 ? -1.6 : 0;
    head.rotation.y = damp(head.rotation.y, turn, 3, dt);
    const blink = (sin(t * 1.9) > 0.97) ? 0.1 : 1; rig.eye1.scale.y = damp(rig.eye1.scale.y, blink, 20, dt); rig['eye-1'].scale.y = rig.eye1.scale.y;
    body.scale.y = 1 + sin(t * 1.2) * 0.015;
  };
  bakeRig(g);
  return rig;
}

// ---------------------------------------------------------------- woodpecker (clings to a trunk, head pecks on its own)
function makeWoodpecker() {
  const g = new THREE.Group(), rig = { group: g };
  const black = mat(0x1c1a18, { roughness: 0.8 }), white = mat(0xf2ede0, { roughness: 0.85 }),
    red = mat(0xd6283f, { roughness: 0.6 }), beakM = mat(0x2a2420, { roughness: 0.5 }), legM = mat(0x3a3028, { roughness: 0.6 });
  const body = group(0, 0.11, 0, g); rig.body = body;   // long axis vertical: clinging to the bark, belly facing out
  mesh(G.bodySphere(12, 9), black, { sx: 0.045, sy: 0.1, sz: 0.05, parent: body });
  mesh(G.bodySphere(10, 8), white, { z: 0.03, sx: 0.032, sy: 0.085, sz: 0.035, shadow: 'none', parent: body });
  for (const side of [1, -1]) mesh(G.box(0.014, 0.07, 0.02), white, { x: side * 0.032, y: 0.01, parent: body });   // barred flank
  const head = group(0, 0.1, 0.015, body); rig.head = head;
  mesh(G.sphere(0.034, 10, 8), black, { parent: head });
  mesh(G.sphere(0.02, 8, 6), red, { y: 0.03, z: -0.004, sy: 0.75, shadow: 'none', parent: head });   // red cap
  mesh(G.cone(0.011, 0.05, 6), beakM, { y: -0.004, z: 0.034, rx: PI / 2, shadow: 'none', parent: head });
  for (const side of [1, -1]) mesh(G.sphere(0.006, 6, 6), mat(0x111111), { x: side * 0.018, y: 0.012, z: 0.028, shadow: 'none', parent: head });
  const tail = group(0, -0.015, -0.03, body);   // stiff tail braced against the bark, propping the bird up
  mesh(G.box(0.03, 0.09, 0.012), black, { y: -0.065, rx: -0.5, shadow: 'none', parent: tail });
  for (const side of [1, -1]) mesh(G.cyl(0.004, 0.004, 0.03, 5), legM, { x: side * 0.03, y: -0.01, z: 0.01, rx: -0.5, parent: body });
  bakeRig(g);
  return rig;
}

// ---------------------------------------------------------------- snow bird (flyer: a small flock wheeling over the mountain)
function makeSnowBird(o = {}) {
  const g = new THREE.Group(), rig = { group: g, wings: [] };
  const white = mat(o.color ?? 0xf4f6fa, { roughness: 0.85 }), dark = mat(0x2a2a2a, { roughness: 0.7 }), beakM = mat(0xd68a2a, { roughness: 0.5 });
  const body = group(0, 0, 0, g); rig.body = body;
  mesh(G.bodySphere(12, 9), white, { sx: 0.045, sy: 0.045, sz: 0.09, parent: body });
  mesh(G.sphere(0.035, 10, 8), white, { y: 0.02, z: 0.08, parent: body });
  mesh(G.cone(0.01, 0.035, 6), beakM, { y: 0.015, z: 0.1, rx: PI / 2, shadow: 'none', parent: body });
  for (const side of [1, -1]) mesh(G.sphere(0.006, 6, 6), mat(0x111111), { x: side * 0.015, y: 0.03, z: 0.095, shadow: 'none', parent: body });
  mesh(G.box(0.05, 0.015, 0.06), dark, { y: -0.005, z: -0.09, parent: body });   // dark tail, the one patch that isn't winter-white
  for (const side of [1, -1]) {
    const w = group(side * 0.03, 0.01, 0, body);
    mesh(G.box(0.14, 0.012, 0.06), dark, { x: side * 0.07, parent: w });
    const tipW = group(side * 0.14, 0, 0, w); mesh(G.box(0.1, 0.01, 0.045), white, { x: side * 0.05, parent: tipW });
    rig.wings.push({ w, tipW, side });
  }
  rig.animate = (ph, moving, dt, t = 0) => {
    const flap = sin(t * 9 + (o.phase ?? 0));
    for (const W of rig.wings) { W.w.rotation.z = W.side * -flap * 0.7; W.tipW.rotation.z = W.side * -flap * 0.4; }
    body.rotation.z = sin(t * 0.9) * 0.1;
  };
  bakeRig(g);
  return rig;
}

// ---------------------------------------------------------------- dove (flyer, overhead — the market square's own pigeons stay grounded)
function makeDove(o = {}) {
  const g = new THREE.Group(), rig = { group: g, wings: [] };
  const white = mat(o.color ?? 0xeee8dc, { roughness: 0.8 }), sheen = mat(0xd9cfc0, { roughness: 0.7 }), beakM = mat(0xc97a5a, { roughness: 0.5 });
  const body = group(0, 0, 0, g); rig.body = body;
  mesh(G.bodySphere(12, 9), white, { sx: 0.055, sy: 0.055, sz: 0.1, parent: body });
  mesh(G.sphere(0.04, 10, 8), white, { y: 0.025, z: 0.09, parent: body });
  mesh(G.cone(0.011, 0.038, 6), beakM, { y: 0.015, z: 0.115, rx: PI / 2, shadow: 'none', parent: body });
  for (const side of [1, -1]) mesh(G.sphere(0.007, 6, 6), mat(0x2a1f1a), { x: side * 0.017, y: 0.035, z: 0.105, shadow: 'none', parent: body });
  mesh(G.box(0.06, 0.016, 0.07), sheen, { y: -0.005, z: -0.1, parent: body });   // fantail
  for (const side of [1, -1]) {
    const w = group(side * 0.035, 0.012, 0, body);
    mesh(G.box(0.16, 0.014, 0.07), white, { x: side * 0.08, parent: w });
    const tipW = group(side * 0.16, 0, 0, w); mesh(G.box(0.12, 0.012, 0.055), sheen, { x: side * 0.06, parent: tipW });
    rig.wings.push({ w, tipW, side });
  }
  rig.animate = (ph, moving, dt, t = 0) => {
    const flap = sin(t * 8 + (o.phase ?? 0)), glide = (sin(t * 0.3 + (o.phase ?? 0)) > 0.6) ? 1 : 0;
    for (const W of rig.wings) { const a = glide ? 0.1 : flap * 0.65; W.w.rotation.z = W.side * -a; W.tipW.rotation.z = W.side * -a * 0.75; }
    body.rotation.z = sin(t * 0.85) * 0.12;
  };
  bakeRig(g);
  return rig;
}

// ---------------------------------------------------------------- fairy (flyer) + butterfly (flyer)
function makeFairy(color = 0xa8ff9a) {
  const g = new THREE.Group(), rig = { group: g };
  const body = group(0, 0, 0, g); rig.body = body;
  mesh(G.capsule(0.03, 0.06, 6), glowMat(color, 1.2), { shadow: 'none', parent: body });
  mesh(G.sphere(0.035, 8, 6), mat(0xffe0c0, { emissive: 0xffe0c0, emissiveIntensity: 0.6 }), { y: 0.08, shadow: 'none', parent: body });
  const wingM = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false }); worldBag.track(wingM);
  rig.wings = [1, -1].map((side) => { const w = group(0, 0.04, -0.02, body); mesh(G.plane(0.12, 0.16), wingM, { x: side * 0.07, ry: side * 0.4, shadow: 'none', parent: w }); return { w, side }; });
  glowSprite(color, 0.7, 0.7, body);
  rig.light = pointLight(color, 3, 4, 0, 0, 0, body);
  rig.animate = (ph, moving, dt, t = 0) => { for (const W of rig.wings) W.w.rotation.y = W.side * (0.3 + sin(t * 22) * 0.5); body.position.y = sin(t * 3) * 0.05; rig.light.intensity = 2.5 + sin(t * 9) * 1; };
  bakeRig(g);
  return rig;
}
function makeButterfly(hue = 300) {
  const g = new THREE.Group(), rig = { group: g };
  const body = group(0, 0, 0, g); rig.body = body;
  mesh(G.capsule(0.008, 0.05, 5), mat(0x222222), { rx: PI / 2, shadow: 'none', parent: body });
  for (const side of [1, -1]) mesh(G.cyl(0.002, 0.002, 0.05, 3), mat(0x222222), { x: side * 0.01, y: 0.02, z: 0.05, rx: -0.9, rz: side * 0.4, shadow: 'none', parent: body });   // antennae
  const wingM = new THREE.MeshBasicMaterial({ map: TEX.wing(hue), transparent: true, side: THREE.DoubleSide, depthWrite: false, alphaTest: 0.2 }); worldBag.track(wingM);
  rig.wings = [1, -1].map((side) => { const w = group(0, 0, 0, body); const m = mesh(G.plane(0.12, 0.12), wingM, { x: side * 0.06, rx: -PI / 2, shadow: 'none', parent: w }); if (side < 0) m.scale.x = -1; return { w, side }; });
  rig.animate = (ph, moving, dt, t = 0) => { for (const W of rig.wings) W.w.rotation.z = W.side * sin(t * 14 + (rig.phase ?? 0)) * 0.9; };
  bakeRig(g);
  return rig;
}

// ---------------------------------------------------------------- bee (flyer): a striped capsule body, a dark head, two blurred wings — the
// same `Flyer` controller every other world's flock already loops with, just a much tighter orbit and a much faster flap, so it reads as a
// bee circling close round a hive rather than a butterfly out wandering the glade.
function makeBee() {
  const g = new THREE.Group(), rig = { group: g };
  const body = group(0, 0, 0, g); rig.body = body;
  const gold = mat(0xf2b705, { roughness: 0.45 }), black = mat(0x18140f, { roughness: 0.5 });
  mesh(G.capsule(0.021, 0.018, 6), gold, { rx: PI / 2, shadow: 'none', parent: body });
  for (const z of [-0.013, 0.001, 0.015]) mesh(G.torus(0.0215, 0.006, 4, 10), black, { z, shadow: 'none', parent: body });
  mesh(G.sphere(0.013, 6, 6), black, { z: 0.033, shadow: 'none', parent: body });
  const wingM = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.4, side: THREE.DoubleSide, depthWrite: false }); worldBag.track(wingM);
  rig.wings = [1, -1].map((side) => { const w = group(side * 0.012, 0.018, 0, body); mesh(G.plane(0.05, 0.028), wingM, { x: side * 0.024, ry: side * 0.3, shadow: 'none', parent: w }); return { w, side }; });
  rig.animate = (ph, moving, dt, t = 0) => { for (const W of rig.wings) W.w.rotation.y = W.side * (0.25 + sin(t * 42 + (rig.phase ?? 0)) * 1.1); };
  bakeRig(g);
  return rig;
}

// ---------------------------------------------------------------- dragonfly (flyer): a bulbous thorax, a long thin iridescent abdomen trailing
// behind it, two fused bulging eyes up front, and two pairs of narrow near-transparent wings (forewings a touch longer than the hind pair,
// beating slightly out of phase) — the glowing pond had fairies over the rushes, frogs on the rim and an angler at the edge, but nothing ever
// skimmed the water itself. Same `Flyer` controller every other flyer in this glade already loops with.
function makeDragonfly(color = 0x2f6a5a) {
  const g = new THREE.Group(), rig = { group: g };
  const body = group(0, 0, 0, g); rig.body = body;
  const shell = mat(color, { roughness: 0.3, metalness: 0.35 });
  mesh(G.sphere(0.016, 8, 7), shell, { z: 0.02, shadow: 'none', parent: body });   // thorax
  mesh(G.capsule(0.008, 0.08, 6), shell, { z: -0.065, rx: PI / 2, shadow: 'none', parent: body });   // abdomen
  mesh(G.sphere(0.013, 8, 7), mat(0x1a1410, { roughness: 0.25 }), { y: 0.004, z: 0.036, sx: 1.4, shadow: 'none', parent: body });   // fused eyes
  const wingM = new THREE.MeshBasicMaterial({ color: 0xdff6f0, transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false }); worldBag.track(wingM);
  rig.wings = [[1, 0.012, 1], [1, -0.01, 0.8], [-1, 0.012, 1], [-1, -0.01, 0.8]].map(([side, zOff, scale]) => {
    const w = group(side * 0.01, 0.014, zOff, body);
    mesh(G.plane(0.075 * scale, 0.018 * scale), wingM, { x: side * 0.04 * scale, ry: side * 0.3, shadow: 'none', parent: w });
    return { w, side };
  });
  rig.animate = (ph, moving, dt, t = 0) => { for (let i = 0; i < rig.wings.length; i++) { const W = rig.wings[i]; W.w.rotation.y = W.side * (0.2 + sin(t * 38 + i * 1.4 + (rig.phase ?? 0)) * 0.9); } body.rotation.y = sin(t * 2.3 + (rig.phase ?? 0)) * 0.22; };
  bakeRig(g);
  return rig;
}

// ---------------------------------------------------------------- drone-fly (flyer: Robot City's own answer to a butterfly or a gull — every
// other world has an ambient flock wheeling overhead by now (butterflies, gulls, snow buntings, doves, fairies), but Robot City's single
// maintenance drone over the ring-dance clearing never had any company, and nothing in this city's sky was alive. A little swarm of these now
// buzzes over the factory floor: a steel bead body, two spinning rotor blades standing in for wings, and a blinking sensor eye instead of a
// face — the same Flyer controller every other world's flock already uses, so it needs no new orbit or bob logic.
function makeDroneFly(o = {}) {
  const g = new THREE.Group(), rig = { group: g };
  const steel = mat(o.color ?? 0x8a929c, { metalness: 0.7, roughness: 0.35 }), dark = mat(0x2a2f38, { roughness: 0.6 });
  const body = group(0, 0, 0, g); rig.body = body;
  mesh(G.sphere(0.032, 10, 8), steel, { sy: 0.75, parent: body });
  mesh(G.cyl(0.01, 0.014, 0.03, 6), dark, { y: -0.028, parent: body });   // stubby tail fin
  const eye = mesh(G.sphere(0.011, 8, 6), glowMat(o.eye ?? 0xff3b3b, 1.6), { z: 0.028, shadow: 'none', parent: body });
  rig.rotors = [1, -1].map((side) => {
    const arm = group(side * 0.045, 0.012, 0, body);
    mesh(G.box(0.07, 0.006, 0.018), dark, { x: side * 0.03, parent: arm });
    return arm;
  });
  rig.animate = (ph, moving, dt, t = 0) => {
    for (const arm of rig.rotors) arm.rotation.y += dt * 30;
    eye.material.emissiveIntensity = 0.8 + max(0, sin(t * 3 + (o.phase ?? 0))) * 1.6;
    body.rotation.z = sin(t * 2.2 + (o.phase ?? 0)) * 0.14;
  };
  bakeRig(g);
  return rig;
}

// ---------------------------------------------------------------- crow (flyer, overhead — the Neighborhood's last world without an ambient
// flock wheeling above it: Candy Land and Whisper Woods got butterflies, Sunny Shore gulls, Frosty Peak snow buntings, Victorian doves and
// Robot City its drone-flies, but the street's own sky, past the kite and the odd sparrow hopping the grass, never had a single real bird
// in it. Same wing/flap build as makeSeagull and makeDove, just glossy black with a plain black beak and a fanned tail instead of a webbed one.
function makeCrow(o = {}) {
  const g = new THREE.Group(), rig = { group: g, wings: [] };
  const black = mat(o.color ?? 0x1c1c1e, { roughness: 0.55 }), sheen = mat(0x2e3542, { roughness: 0.4, metalness: 0.2 }), beakM = mat(0x161616, { roughness: 0.5 });
  const body = group(0, 0, 0, g); rig.body = body;
  mesh(G.bodySphere(14, 10), black, { sx: 0.08, sy: 0.075, sz: 0.17, parent: body });
  mesh(G.sphere(0.055, 12, 9), black, { y: 0.03, z: 0.15, parent: body });
  mesh(G.cone(0.018, 0.075, 6), beakM, { y: 0.01, z: 0.2, rx: PI / 2, shadow: 'none', parent: body });
  for (const side of [1, -1]) mesh(G.sphere(0.009, 6, 6), mat(0x111111), { x: side * 0.022, y: 0.045, z: 0.175, shadow: 'none', parent: body });
  mesh(G.box(0.07, 0.016, 0.09), black, { y: -0.01, z: -0.17, rx: 0.15, shadow: 'none', parent: body });   // fanned tail
  for (const side of [1, -1]) {
    const w = group(side * 0.05, 0.02, 0, body);
    mesh(G.box(0.26, 0.02, 0.1), black, { x: side * 0.13, parent: w });
    const tipW = group(side * 0.26, 0, 0, w); mesh(G.box(0.2, 0.018, 0.085), sheen, { x: side * 0.1, parent: tipW });
    rig.wings.push({ w, tipW, side });
  }
  rig.animate = (ph, moving, dt, t = 0) => {
    const flap = sin(t * 6.5 + (o.phase ?? 0)), glide = (sin(t * 0.28 + (o.phase ?? 0)) > 0.5) ? 1 : 0;
    for (const W of rig.wings) { const a = glide ? 0.14 : flap * 0.6; W.w.rotation.z = W.side * -a; W.tipW.rotation.z = W.side * -a * 0.8; }
    body.rotation.z = sin(t * 0.75) * 0.13;
  };
  bakeRig(g);
  return rig;
}

// ---------------------------------------------------------------- bat (small dark flier, wide membrane wings instead of the crow's feathered ones, no beak — a pair of ear cones and a fast, floppy flap)
function makeBat(o = {}) {
  const g = new THREE.Group(), rig = { group: g, wings: [] };
  const fur = mat(o.color ?? 0x201c1a, { roughness: 0.75 }), mem = mat(0x2a2320, { roughness: 0.55 });
  const body = group(0, 0, 0, g); rig.body = body;
  mesh(G.bodySphere(12, 9), fur, { sx: 0.065, sy: 0.07, sz: 0.1, parent: body });
  mesh(G.sphere(0.045, 10, 8), fur, { y: 0.03, z: 0.09, parent: body });
  for (const side of [1, -1]) mesh(G.cone(0.018, 0.05, 6), fur, { x: side * 0.022, y: 0.065, z: 0.08, rx: -0.35, shadow: 'none', parent: body });   // ears
  for (const side of [1, -1]) {
    const w = group(side * 0.04, 0.01, 0, body);
    mesh(G.box(0.32, 0.012, 0.16), mem, { x: side * 0.16, parent: w });
    const tipW = group(side * 0.32, 0, 0.02, w); mesh(G.box(0.22, 0.01, 0.12), mem, { x: side * 0.11, parent: tipW });
    rig.wings.push({ w, tipW, side });
  }
  rig.animate = (ph, moving, dt, t = 0) => {
    const flap = sin(t * 9.5 + (o.phase ?? 0));
    for (const W of rig.wings) { const a = 0.55 + flap * 0.8; W.w.rotation.z = W.side * -a; W.tipW.rotation.z = W.side * -max(0, flap) * 0.6; }
    body.rotation.z = sin(t * 1.4 + (o.phase ?? 0)) * 0.1;
  };
  bakeRig(g);
  return rig;
}

// ---------------------------------------------------------------- Flyer controller: loops around a centre in the air
class Flyer {
  /** o: {cx, cz, r, h, speed, bob, wobble, phase, cw, t0} — t0 seeds the bob/animate clock from a caller's own
   * seeded `r()` instead of the shared global `rnd()`, the same escape hatch `WindupRobot`/`Raker` already take */
  constructor(game, rig, o) {
    this.game = game; this.rig = rig; this.cx = o.cx; this.cz = o.cz; this.r = o.r ?? 8; this.h = o.h ?? 6; this.speed = o.speed ?? 3; this.bob = o.bob ?? 0.6; this.wobble = o.wobble ?? 0;
    this.a = o.phase ?? rnd() * TAU; this.dir = o.cw === false ? -1 : 1; this.t = o.t0 ?? rnd() * 10; this.rx = o.rx ?? this.r; this.rz = o.rz ?? this.r;
    rig.phase = this.a;
    game.world.add(rig.group);
    this.update(0);
  }
  update(dt) {
    this.t += dt; this.a += this.dir * this.speed / max(1, this.r) * dt;
    const wob = this.wobble ? sin(this.t * 1.7) * this.wobble : 0;
    const x = this.cx + cos(this.a) * (this.rx + wob), z = this.cz + sin(this.a) * (this.rz + wob);
    const ground = this.game.physics.ground0(x, z);
    const y = ground + this.h + sin(this.t * 1.3) * this.bob;
    const g = this.rig.group, dx = x - g.position.x, dz = z - g.position.z;
    if (dx * dx + dz * dz > 1e-6) g.rotation.y = dampAngle(g.rotation.y, atan2(dx, dz), 6, dt || 1);
    g.position.set(x, y, z);
    this.rig.animate(0, true, dt, this.t);
  }
}

// ---------------------------------------------------------------- Hopper controller: random hops (frogs, bunnies, small critters)
class Hopper {
  /** o.t0/o.timer0/o.heading0 seed the clock, the idle countdown and the facing from a caller's own
   * seeded `r()` instead of the shared global `rnd()`, the same escape hatch `WindupRobot`/`Flyer` already take. */
  constructor(game, rig, o) {
    this.game = game; this.rig = rig; this.x = o.x; this.z = o.z; this.hx = o.x; this.hz = o.z; this.leash = o.leash ?? 5; this.r = o.r ?? 0.2;
    this.dist = o.dist ?? [0.4, 1.0]; this.dur = o.dur ?? 0.4; this.height = o.height ?? 0.3; this.idle = o.idle ?? [0.8, 3]; this.shy = o.shy ?? true; this.onHop = o.onHop || null;
    this.state = 'idle'; this.timer = o.timer0 ?? rnd.range(0.2, 2); this.t = o.t0 ?? rnd() * 10; this.hop = null; this.heading = o.heading0 ?? rnd() * TAU;
    this.circle = game.physics.addCircle(this, o.x, o.z, this.r);
    rig.group.position.set(o.x, game.physics.ground0(o.x, o.z), o.z); rig.group.rotation.y = this.heading; game.world.add(rig.group);
  }
  startHop(dir, dist) {
    let tx = this.x + sin(dir) * dist, tz = this.z + cos(dir) * dist;
    if (dist2(tx, tz, this.hx, this.hz) > this.leash * this.leash) { dir = atan2(this.hx - this.x, this.hz - this.z); tx = this.x + sin(dir) * dist; tz = this.z + cos(dir) * dist; }
    if (this.game.physics.blocked(tx, tz, this.r, this, this.game.physics.ground0(tx, tz), 0.3, 0.6)) return false;
    this.hop = { sx: this.x, sz: this.z, tx, tz, t: 0 }; this.heading = dir; this.state = 'hop'; this.onHop?.(); return true;
  }
  update(dt) {
    this.t += dt; this.timer -= dt; const P = this.game.physics, cat = this.game.cat.group.position;
    if (this.state === 'hop') {
      const h = this.hop; h.t += dt; const k = min(1, h.t / this.dur);
      this.x = lerp(h.sx, h.tx, k); this.z = lerp(h.sz, h.tz, k); this.circle.x = this.x; this.circle.z = this.z;
      this.rig.group.position.set(this.x, P.ground0(this.x, this.z) + sin(k * PI) * this.height, this.z);
      if (k >= 1) { this.state = 'idle'; this.timer = rnd.range(...this.idle); }
      this.rig.animate(0, true, dt, this.t);
    } else {
      const near = this.shy && dist2(this.x, this.z, cat.x, cat.z) < 2.2 * 2.2;
      if (this.timer <= 0 || near) { const dir = near ? atan2(this.x - cat.x, this.z - cat.z) + rnd.range(-0.5, 0.5) : rnd() * TAU; if (!this.startHop(dir, rnd.range(...this.dist))) this.timer = 0.4; }
      this.rig.group.position.y = P.ground0(this.x, this.z);
      this.rig.animate(0, false, dt, this.t);
    }
    this.rig.group.rotation.y = dampAngle(this.rig.group.rotation.y, this.heading, 10, dt);
  }
}

// ---------------------------------------------------------------- Follower controller: a friendly animal that trots after the cat when close
// ---------------------------------------------------------------- dog walker: a stroller with a dog trotting behind on a lead
class DogWalker {
  constructor(game, person, dog, o) {
    this.game = game; this.rig = person; this.dog = dog; this.x = o.x; this.z = o.z;
    game.world.add(dog.group);
    this.walker = new Wanderer(game, person, { ...o, idle: [1.5, 4], walk: [4, 9] });
    this.follow = new Follower(game, dog, { x: o.x + 1, z: o.z + 0.6, r: 0.3, speed: (o.speed ?? 1) * 1.6, range: 99, keep: 1.2, leash: 99, height: 0.9, step: 0.3,
      target: () => this.walker, sfx: () => { if (rnd.chance(0.3)) SFX.woof(); } });
    // the lead: a unit cylinder along z, stretched from the hand to the collar every frame
    this.lead = group(0, 0, 0, game.world);
    noInk(mesh(G.cyl(0.012, 0.012, 1, 4), mat(0x8a2f2f, { roughness: 0.9 }), { rx: PI / 2, shadow: 'none', parent: this.lead }));
    this.hand = V3(); this.collar = V3();
    const did = game.namedFriend(o.key ?? 'dog'); game.addInteractable({ obj: dog.group, radius: 2.2, label: () => 'Pet the dog', onUse: () => { game.befriend(did); SFX.woof(); game.hearts(dog.group.position.x, 0.8, dog.group.position.z, 4); game.toast('\ud83d\udc15 *happy tail wag*'); } });
  }
  update(dt) {
    this.walker.update(dt); this.follow.update(dt);
    this.x = this.walker.x; this.z = this.walker.z;
    this.rig.hands[1].getWorldPosition(this.hand);
    const d = this.dog.group;
    this.collar.set(d.position.x + sin(d.rotation.y) * 0.22, d.position.y + 0.5, d.position.z + cos(d.rotation.y) * 0.22);
    this.lead.position.copy(this.hand).lerp(this.collar, 0.5); this.lead.lookAt(this.collar);
    this.lead.scale.set(1, 1, max(0.01, this.hand.distanceTo(this.collar)));
  }
}

class Follower {
  constructor(game, rig, o) {
    this.game = game; this.rig = rig; this.x = o.x; this.z = o.z; this.r = o.r ?? 0.35; this.speed = o.speed ?? 2.4; this.range = o.range ?? 9; this.keep = o.keep ?? 1.6;
    this.target = o.target ?? null;    // () => {x, z}; the cat when not given
    // t0 falls back to the exact rnd() call it replaces when not supplied, matching the override already
    // on WindupRobot/Flyer/Kneeler/Raker/Vendor/Charger/Patroller/Hopper/Chopper: every existing call site
    // (DogWalker's own Follower among them) still draws its clock off the shared global rnd() unchanged.
    this.phase = 0; this.t = o.t0 ?? rnd() * 10; this.wander = new Wanderer(game, rig, { ...o, r: this.r });
    this.circle = this.wander.circle; this.barkT = 0; this.sfx = o.sfx || null; this.happy = false;
  }
  update(dt) {
    this.t += dt; const cat = this.target ? this.target() : this.game.cat.group.position, w = this.wander, d2 = dist2(w.x, w.z, cat.x, cat.z);
    if (d2 > this.range * this.range || d2 < this.keep * this.keep) { if (d2 < this.keep * this.keep) { w.state = 'idle'; w.timer = max(w.timer, 0.3); } this.happy = d2 < this.keep * this.keep; w.update(dt); return; }
    const ang = atan2(cat.x - w.x, cat.z - w.z), nx = w.x + sin(ang) * this.speed * dt, nz = w.z + cos(ang) * this.speed * dt;
    if (!this.game.physics.blocked(nx, nz, this.r, w, this.game.physics.ground0(nx, nz), 0.3, 1.2)) { w.x = nx; w.z = nz; w.circle.x = nx; w.circle.z = nz; w.angle = ang; }
    this.phase += dt * this.speed * 3.2; this.barkT -= dt;
    if (this.barkT <= 0 && this.sfx) { this.sfx(); this.barkT = rnd.range(3, 7); }
    this.rig.group.position.set(w.x, this.game.physics.ground0(w.x, w.z), w.z); this.rig.group.rotation.y = dampAngle(this.rig.group.rotation.y, ang, 8, dt);
    this.rig.animate(this.phase, true, dt, this.t);
  }
}
