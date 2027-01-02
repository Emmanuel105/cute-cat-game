// ============================================================================
// PROPS — reusable set pieces for all four worlds
// ============================================================================
function glowSprite(color, size, opacity = 0.6, parent = null) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.glow(), color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false }));
  worldBag.track(s.material); s.scale.set(size, size, 1); if (parent) parent.add(s); return s;
}
/**
 * A point light for a prop. It is a wish, not a real light — the LightPool hands the real ones to
 * whatever is nearest the camera. The returned object still takes `.intensity` and `.color` changes,
 * so prop update loops (flickering fires, pulsing crystals) work unchanged.
 */
function pointLight(color, intensity, distance, x, y, z, parent) { return LIGHTS.add(color, intensity, distance, x, y, z, parent); }

// ---------------------------------------------------------------- nature
/** Leaf material: textured, two lightness steps per tree so the canopy has depth. */
function leafMat(hue, light, sat = 0.5) { return mat(new THREE.Color().setHSL(hue / 360, sat, light), { roughness: 0.95, map: TEX.leaf(hue) }); }
function makeTree(kind, r = rnd) {
  const g = new THREE.Group();
  if (kind === 'pine') {
    const trunk = mat(0x5a3a26, { roughness: 1, map: TEX.bark() }), dark = leafMat(140, 0.2), light = leafMat(125, 0.27);
    mesh(G.cyl(0.11, 0.26, 3.2, 9), trunk, { y: 1.6, parent: g });
    for (let j = 0; j < 6; j++) { const rr = 1.75 - j * 0.24; mesh(G.cone(rr, 1.35, 10), j % 2 ? light : dark, { y: 1.85 + j * 0.74, parent: g }); }
    mesh(G.cone(0.32, 0.8, 8), light, { y: 6.45, parent: g });
    g.userData.col = [1.5, 6.6];
  } else if (kind === 'birch') {
    const trunk = mat(0xefe9dc, { roughness: 0.9, map: TEX.birchBark() }), leaf = leafMat(92, 0.42), leaf2 = leafMat(78, 0.5);
    mesh(G.cyl(0.09, 0.16, 3.9, 9), trunk, { y: 1.95, parent: g });
    for (const s of [1, -1]) mesh(G.cyl(0.05, 0.08, 1.5, 6), trunk, { x: s * 0.38, y: 3.3, rz: -s * 0.55, parent: g });
    const n = r.int(5, 7); for (let j = 0; j < n; j++) { const a = j / n * TAU; mesh(G.sphere(1, 12, 9), j % 2 ? leaf : leaf2, { x: cos(a) * 0.8, y: 3.9 + r.range(-0.2, 0.7), z: sin(a) * 0.8, sx: r.range(0.7, 1.0), sy: r.range(0.8, 1.2), sz: r.range(0.7, 1.0), parent: g }); }
    mesh(G.sphere(1.1, 12, 9), leaf, { y: 4.7, parent: g });
    g.userData.col = [1.3, 5.4];
  } else {
    const trunk = mat(0x5b3d24, { roughness: 1, map: TEX.bark() }), hue = r.pick([108, 118, 96, 128]), leaf = leafMat(hue, 0.27), leaf2 = leafMat(hue + 8, 0.36);
    mesh(G.cyl(0.24, 0.4, 2.9, 9), trunk, { y: 1.45, parent: g });
    for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + 0.5; mesh(G.cyl(0.1, 0.34, 1.1, 6), trunk, { x: cos(a) * 0.42, y: 0.4, z: sin(a) * 0.42, rz: -cos(a) * 0.55, rx: sin(a) * 0.55, parent: g }); }      // root flare
    for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + 0.9; mesh(G.cyl(0.09, 0.18, 1.9, 6), trunk, { x: cos(a) * 0.75, y: 3.4, z: sin(a) * 0.75, rz: -cos(a) * 0.8, rx: sin(a) * 0.8, parent: g }); }      // limbs
    const n = r.int(7, 9); for (let j = 0; j < n; j++) { const a = j / n * TAU, d = r.range(0.9, 1.6); mesh(G.sphere(1, 12, 9), j % 2 ? leaf : leaf2, { x: cos(a) * d, y: 3.6 + r.range(-0.3, 0.9), z: sin(a) * d, sx: r.range(1.1, 1.5), sy: r.range(0.9, 1.3), sz: r.range(1.1, 1.5), parent: g }); }
    mesh(G.sphere(1.75, 14, 10), leaf2, { y: 4.4, parent: g }); mesh(G.sphere(1.25, 12, 9), leaf, { y: 5.35, parent: g });
    g.userData.col = [1.8, 6.4];
  }
  g.rotation.y = r() * TAU; g.scale.setScalar(r.range(0.85, 1.25));
  return g;
}
function makeBush(r = rnd, color = 0x2f7a2f) {
  const g = new THREE.Group(), [h] = hexToHsl(color), m = leafMat(h, 0.3), m2 = leafMat(h + 10, 0.38), n = r.int(4, 6);
  for (let j = 0; j < n; j++) mesh(G.sphere(1, 10, 8), j % 2 ? m : m2, { x: r.range(-0.4, 0.4), y: r.range(0.3, 0.5), z: r.range(-0.3, 0.3), sx: r.range(0.45, 0.7), sy: r.range(0.4, 0.55), sz: r.range(0.45, 0.7), parent: g });
  if (r.chance(0.5)) for (let j = 0; j < 6; j++) mesh(G.sphere(0.05, 6, 5), mat(r.pick([0xff5c8a, 0xffffff, 0xffd54a]), { roughness: 0.7 }), { x: r.range(-0.5, 0.5), y: r.range(0.5, 0.85), z: r.range(-0.4, 0.4), shadow: 'none', parent: g });   // blossoms
  return g;
}
/**
 * Samples `n` points inside each [x, z, radius, count] spot, throwing away any that land in a keep-out
 * zone (`pad` is the clearance the prop needs). Returns the accepted points, so callers can size their
 * instanced meshes to what actually fits.
 */
function scatterPoints(game, spots, r = rnd, pad = 0.35) {
  const zones = game.zones, out = [];
  for (const [cx, cz, rad, n] of spots) for (let k = 0; k < n; k++) {
    let x = 0, z = 0, ok = false;
    for (let tries = 0; tries < 8 && !ok; tries++) {
      const a = r() * TAU, d = sqrt(r()) * rad; x = cx + cos(a) * d; z = cz + sin(a) * d;
      ok = !zones || !zones.blocked(x, z, pad);
    }
    if (ok) out.push([x, z]);
  }
  return out;
}
/** Instanced grass tufts on lawns: bent blades in mixed greens. spots = [[x,z,radius,count]] */
function makeGrass(game, spots, r = rnd, o = {}) {
  const pts = scatterPoints(game, spots, r, o.pad ?? 0.3);
  const total = pts.length;
  if (!total) return null;
  const hue = o.hue ?? [0.22, 0.3], light = o.light ?? [0.27, 0.42], tall = o.tall ?? 0.8, wide = o.wide ?? 1.15;
  const im = new THREE.InstancedMesh(G.blade(), mat(0xffffff, { roughness: 1, side: THREE.DoubleSide }), total * 3);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), Pv = new THREE.Vector3(), E = new THREE.Euler(), C = new THREE.Color();
  let i = 0;
  for (const [x, z] of pts) {
    const y = game.physics.ground0(x, z) + (o.y ?? 0);
    for (let b = 0; b < 3; b++, i++) {
      Q.setFromEuler(E.set(r.range(-0.4, 0.4), r() * TAU, r.range(-0.4, 0.4)));
      M.compose(Pv.set(x + r.range(-0.1, 0.1), y, z + r.range(-0.1, 0.1)), Q, S.set(r.range(0.9, 1.5) * wide, r.range(0.6, 1.2) * tall, wide)); im.setMatrixAt(i, M);
      im.setColorAt(i, C.setHSL(r.range(hue[0], hue[1]), 0.55, r.range(light[0], light[1])));
    }
  }
  im.instanceColor.needsUpdate = true; im.castShadow = false; im.receiveShadow = true; game.world.add(im); worldBag.track(im);
  return im;
}
/** Instanced flower bed: petalled heads (rosettes) on stems with a leaf, plus yellow centres. spots = [[x,z,radius,count]] */
function makeFlowers(game, spots, r = rnd, ground = null) {
  const parent = game.world, pts = scatterPoints(game, spots, r, 0.4);
  const total = pts.length;
  if (!total) return;
  // Thin parts come out solid black once the ink pass has drawn both of their edges, so flowers are
  // built chunky: a stem you can see, a wide head and a fat middle.
  const stem = new THREE.InstancedMesh(G.cyl(0.022, 0.026, 0.26, 5), mat(0x3d8a2a, { roughness: 1 }), total);
  const head = new THREE.InstancedMesh(G.rosette(5, 0.115, 0.05), mat(0xffffff, { roughness: 0.7, side: THREE.DoubleSide }), total);
  const centre = new THREE.InstancedMesh(G.sphere(0.036, 8, 6), mat(0xffd54a, { roughness: 0.6, emissive: 0xffb300, emissiveIntensity: 0.25 }), total);
  const leafy = new THREE.InstancedMesh(G.sphere(0.075, 7, 6), mat(0x4caf50, { roughness: 1 }), total);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), Pv = new THREE.Vector3(), C = new THREE.Color(), E = new THREE.Euler(), Q0 = new THREE.Quaternion();
  let i = 0;
  for (const [x, z] of pts) {
    const y0 = ground ? ground(x, z) : game.physics.ground0(x, z), h = r.range(0.18, 0.36), s = r.range(0.75, 1.3);
    M.compose(Pv.set(x, y0 + h / 2, z), Q0, S.set(1, h / 0.26, 1)); stem.setMatrixAt(i, M);
    Q.setFromEuler(E.set(r.range(-0.3, 0.3), r() * TAU, r.range(-0.3, 0.3)));
    M.compose(Pv.set(x, y0 + h, z), Q, S.set(s, s, s)); head.setMatrixAt(i, M); centre.setMatrixAt(i, M.compose(Pv.set(x, y0 + h + 0.018 * s, z), Q, S.set(s, s, s)));
    head.setColorAt(i, C.setHSL(r.pick([0.0, 0.05, 0.1, 0.14, 0.58, 0.72, 0.8, 0.9, 0.96]), 0.85, r.range(0.55, 0.72)));
    M.compose(Pv.set(x + 0.04, y0 + h * 0.4, z), Q0, S.set(1.5, 0.6, 1)); leafy.setMatrixAt(i, M);
    i++;
  }
  head.instanceColor.needsUpdate = true; head.castShadow = false; stem.castShadow = false; centre.castShadow = false; leafy.castShadow = false;
  parent.add(stem, head, centre, leafy); worldBag.track(stem); worldBag.track(head); worldBag.track(centre); worldBag.track(leafy);
}
/**
 * The far horizon. Three rings, all outside the playable area so nothing can grow through a roof:
 * a belt of woodland just past the edge, rolling hills behind it, then snow-capped peaks.
 * `clear` is the radius everything must stay outside of — pass the distance to the outermost building.
 * `keep(x, z)` can veto a spot, which is how the shore keeps its hills on the land and out of the sea.
 */
function makeHorizon(game, r, o = {}) {
  const W = game.world, clear = o.clear ?? (game.physics.limit + 6), keep = o.keep ?? (() => true);
  const ground = (x, z) => game.physics.ground0(x, z);
  // peaks
  const rock = mat(o.rock ?? 0x4f6b4a, { roughness: 1 }), rock2 = mat(o.rock2 ?? 0x5e6f78, { roughness: 1 }), snow = mat(o.snow ?? 0xf4f7fb, { roughness: 0.9 });
  const peaks = o.peaks ?? 26, snowLine = o.snowLine ?? 42;
  /** One mountain: a main cone with a couple of lower shoulders leaning on it, capped if it is tall enough. */
  const massif = (x, z, h, w, y0) => {
    const parts = [[0, 0, 1, 1]];
    for (let k = 0, n = r.int(1, 3); k < n; k++) { const a2 = r() * TAU, off = r.range(0.4, 0.75); parts.push([cos(a2) * w * off, sin(a2) * w * off, r.range(0.45, 0.78), r.range(0.4, 0.7)]); }
    parts.forEach(([dx, dz, hk, wk], k) => {
      const hh = h * hk, ww = w * wk, ry = r() * TAU;
      mesh(G.cone(1, 1, r.int(6, 8)), (k + floor(abs(x))) % 3 ? rock : rock2, { x: x + dx, y: y0 + hh / 2 - 3, z: z + dz, sx: ww, sy: hh, sz: ww, ry, shadow: 'none', parent: W });
      if (hh > snowLine) mesh(G.cone(1, 1, 7), snow, { x: x + dx, y: y0 + hh - 3 - hh * 0.16, z: z + dz, sx: ww * 0.34, sy: hh * 0.32, sz: ww * 0.34, ry, shadow: 'none', parent: W });
    });
  };
  for (let i = 0; i < peaks; i++) {
    const a = i / peaks * TAU + r.range(-0.09, 0.09), d = clear * r.range(1.35, 1.8), h = r.range(o.peakH ? o.peakH[0] : 34, o.peakH ? o.peakH[1] : 78), w = r.range(26, 54);
    const x = cos(a) * d, z = sin(a) * d;
    if (!keep(x, z)) continue;
    massif(x, z, h, w, ground(x, z));
  }
  // rolling hills, each pushed far enough out that its own radius still clears the town
  if (o.hills !== false) {
    const hill = mat(o.hill ?? 0x5d9a44, { roughness: 1 }), hillN = o.hillCount ?? 24;
    for (let i = 0; i < hillN; i++) {
      const a = i / hillN * TAU + r.range(-0.13, 0.13), rad = r.range(18, 38), d = clear + rad * 0.95 + r.range(0, 16);
      const x = cos(a) * d, z = sin(a) * d, hh = r.range(7, 16);
      if (!keep(x, z)) continue;
      // sunk most of the way into the ground, so only the crown of each dome shows above the horizon
      mesh(G.sphere(1, 16, 10), hill, { x, y: ground(x, z) - hh * 0.55, z, sx: rad, sy: hh, sz: rad, shadow: 'none', parent: W });
    }
  }
  // a belt of woodland in the gap, so the edge of the map reads as countryside carrying on
  if (o.woods !== false) {
    const n = o.woodCount ?? 340, trunkM = mat(o.trunk ?? 0x5a3f28, { roughness: 1 }), leafM = mat(0xffffff, { roughness: 1 });
    const trunks = new THREE.InstancedMesh(G.cyl(0.2, 0.34, 2.8, 5), trunkM, n), tops = new THREE.InstancedMesh(G.cone(1.9, 4.6, 6), leafM, n);
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), Pv = new THREE.Vector3(), C = new THREE.Color();
    const hue = o.woodHue ?? [0.24, 0.34], lightRange = o.woodLight ?? [0.16, 0.3];
    for (let i = 0; i < n; i++) {
      const a = r() * TAU, d = clear + 2 + sqrt(r()) * (o.woodBand ?? 34), x = cos(a) * d, z = sin(a) * d, y = ground(x, z), s = keep(x, z) ? r.range(0.8, 1.9) : 0;
      M.compose(Pv.set(x, y + 1.4 * s, z), Q, S.set(s, s, s)); trunks.setMatrixAt(i, M);
      M.compose(Pv.set(x, y + 4.4 * s, z), Q, S.set(s, s, s)); tops.setMatrixAt(i, M);
      tops.setColorAt(i, C.setHSL(r.range(hue[0], hue[1]), 0.5, r.range(lightRange[0], lightRange[1])));
    }
    tops.instanceColor.needsUpdate = true;
    trunks.castShadow = tops.castShadow = false; W.add(trunks, tops); worldBag.track(trunks); worldBag.track(tops);
  }
}
function makePond(parent, x, z, rad, r = rnd) {
  const g = group(x, 0, z, parent);
  mesh(G.cyl(rad, rad, 0.06, 28), mat(0x3d8fd1, { roughness: 0.15, metalness: 0.2, transparent: true, opacity: 0.85, emissive: 0x1a4a7a, emissiveIntensity: 0.25 }), { y: 0.02, shadow: 'receive', parent: g });
  mesh(G.cyl(rad + 0.5, rad + 0.6, 0.12, 28), mat(0x8a7f6b, { roughness: 1 }), { y: 0.0, shadow: 'receive', parent: g });
  const stone = mat(0x77736a, { roughness: 1 });
  for (let i = 0; i < 22; i++) { const a = i / 22 * TAU; mesh(G.sphere(1, 8, 6), stone, { x: cos(a) * (rad + 0.35), y: 0.05, z: sin(a) * (rad + 0.35), sx: r.range(0.18, 0.32), sy: r.range(0.12, 0.2), sz: r.range(0.18, 0.32), parent: g }); }
  const reed = mat(0x5b8f3a, { roughness: 1 });
  for (let i = 0; i < 14; i++) { const a = r() * TAU, d = rad + r.range(0.4, 0.9); mesh(G.cyl(0.02, 0.03, r.range(0.6, 1.1), 5), reed, { x: cos(a) * d, y: 0.4, z: sin(a) * d, rx: r.range(-0.15, 0.15), rz: r.range(-0.15, 0.15), shadow: 'none', parent: g }); }
  for (let i = 0; i < 3; i++) mesh(G.cyl(0.25, 0.25, 0.02, 12), mat(0x3f9a3a, { roughness: 0.6 }), { x: r.range(-rad * 0.6, rad * 0.6), y: 0.06, z: r.range(-rad * 0.6, rad * 0.6), shadow: 'none', parent: g });
  return g;
}

/** A small folded paper boat, free-standing (not parented or placed) so a caller can drift it across a pond frame by frame: a flattened diamond hull with a creased fold standing up amidships. */
function makePaperBoat() {
  const g = new THREE.Group(), paper = mat(0xf2ecd8, { roughness: 0.9 }), fold = mat(0xe0d6ba, { roughness: 0.9 });
  mesh(G.gem(), paper, { sx: 0.07, sy: 0.028, sz: 0.15, parent: g });
  mesh(G.cone(0.045, 0.07, 4), fold, { sx: 0.55, sz: 0.9, y: 0.045, parent: g });
  return g;
}

// ---------------------------------------------------------------- neighborhood buildings
/** A neighbour's house: clapboard siding, shuttered windows, a real porch with posts and a roof, optional second storey with a dormer. */
function makeHouse(o, r = rnd) {
  const { w = 7, d = 6, h = 3.1 } = o, storeys = o.storeys ?? 1, H = h * storeys, wallC = o.wall ?? 0xf1e6cf;
  const g = new THREE.Group(), wall = mat(0xffffff, { roughness: 0.9, map: TEX.siding(wallC).clone() }); wall.map.needsUpdate = true; wall.map.repeat.set(w / 2.2, H / 1.6); worldBag.track(wall.map);
  const roof = mat(o.roof ?? 0x8b3a2a, { roughness: 0.85 }), trim = mat(0xffffff, { roughness: 0.6 }), shutter = mat(o.shutter ?? o.roof ?? 0x3f5573, { roughness: 0.8 }), stone = mat(0x9a948a, { roughness: 1, map: TEX.stone(30) });
  const glass = mat(0xbfe7ff, { roughness: 0.1, metalness: 0.3, emissive: 0xffd9a0, emissiveIntensity: o.lit ? 0.5 : 0.08 }), doorM = mat(o.door ?? 0x6b3f22, { roughness: 0.8, map: TEX.planks(25, 30) });
  mesh(G.box(w + 0.2, 0.4, d + 0.2), stone, { y: 0.2, parent: g });                                     // foundation
  mesh(G.box(w, H, d), wall, { y: H / 2, shadow: 'both', parent: g });
  for (let s = 1; s <= storeys; s++) mesh(G.box(w + 0.3, 0.22, d + 0.3), trim, { y: h * s, parent: g });  // fascia band per storey
  for (const [cx, cz] of [[-w / 2, -d / 2], [w / 2, -d / 2], [-w / 2, d / 2], [w / 2, d / 2]]) mesh(G.box(0.18, H, 0.18), trim, { x: cx, y: H / 2, z: cz, shadow: 'none', parent: g });   // corner boards
  mesh(G.gable(d + 0.9, o.roofH ?? 2.4, w + 0.9), roof, { y: H + 0.1, ry: PI / 2, parent: g });
  mesh(G.box(0.7, 1.4, 0.7), mat(0x7a5040, { roughness: 1, map: TEX.brick(14) }), { x: w * 0.3, y: H + 1.6, z: -d * 0.2, parent: g });
  g.userData.chimney = [w * 0.3, H + 2.3, -d * 0.2];   // local offset to the chimney pot's top, for smoke
  if (o.dormer ?? (storeys > 1 || r.chance(0.4))) { mesh(G.box(1.5, 1.2, 1.4), wall, { x: -w * 0.2, y: H + 0.9, z: d * 0.28, parent: g }); mesh(G.gable(1.7, 0.8, 1.6), roof, { x: -w * 0.2, y: H + 1.5, z: d * 0.28, ry: PI / 2, parent: g }); mesh(G.box(0.8, 0.7, 0.1), glass, { x: -w * 0.2, y: H + 0.95, z: d * 0.28 + 0.72, shadow: 'none', parent: g }); }
  // windows on every storey, front and back, with shutters and a sill; one per storey on each side wall
  const win = (x, y, z, ry = 0) => {
    const q = group(x, y, z, g); q.rotation.y = ry;
    mesh(G.box(1.2, 1.3, 0.12), trim, { z: 0.02, parent: q }); mesh(G.box(1.0, 1.1, 0.14), glass, { z: 0.03, shadow: 'none', parent: q });
    mesh(G.box(0.06, 1.1, 0.16), trim, { z: 0.04, shadow: 'none', parent: q }); mesh(G.box(1.0, 0.06, 0.16), trim, { z: 0.04, shadow: 'none', parent: q });
    for (const s of [-1, 1]) mesh(G.box(0.34, 1.3, 0.06), shutter, { x: s * 0.8, z: 0.02, parent: q });
    mesh(G.box(1.4, 0.08, 0.2), trim, { y: -0.7, z: 0.06, parent: q });
  };
  const dx = o.doorRight ? w * 0.3 : 0;
  for (let s = 0; s < storeys; s++) {
    const y = 1.75 + s * h;
    for (const side of [1, -1]) for (const wx of [-w * 0.3, w * 0.3]) { if (s === 0 && side === 1 && wx === dx) continue; win(wx, y, side * d / 2, side === 1 ? 0 : PI); }
    win(-w / 2, y, 0, -PI / 2); win(w / 2, y, 0, PI / 2);
  }
  // door + porch: deck, two posts, a little roof, a step, a light and a house number
  mesh(G.box(1.2, 2.2, 0.12), trim, { x: dx, y: 1.1, z: d / 2 + 0.02, parent: g });
  mesh(G.box(1.0, 2.05, 0.14), doorM, { x: dx, y: 1.02, z: d / 2 + 0.03, parent: g });
  mesh(G.box(0.6, 0.35, 0.16), glass, { x: dx, y: 1.7, z: d / 2 + 0.04, shadow: 'none', parent: g });
  mesh(G.sphere(0.04, 8, 6), mat(0xd4af37, { metalness: 0.9, roughness: 0.3 }), { x: dx + 0.35, y: 1.0, z: d / 2 + 0.12, shadow: 'none', parent: g });
  mesh(G.box(3.0, 0.22, 1.5), mat(0xb9b2a6, { roughness: 0.95, map: TEX.planks(30, 44) }), { x: dx, y: 0.11, z: d / 2 + 0.75, shadow: 'receive', parent: g });
  mesh(G.box(1.4, 0.12, 0.5), mat(0xb9b2a6, { roughness: 0.95 }), { x: dx, y: 0.06, z: d / 2 + 1.75, shadow: 'receive', parent: g });
  for (const s of [-1, 1]) { mesh(G.box(0.14, 2.5, 0.14), trim, { x: dx + s * 1.35, y: 1.35, z: d / 2 + 1.35, parent: g }); for (let i = 0; i < 4; i++) mesh(G.box(0.05, 0.7, 0.05), trim, { x: dx + s * 1.35, y: 0.55, z: d / 2 + 0.25 + i * 0.32, shadow: 'none', parent: g }); mesh(G.box(0.06, 0.06, 1.2), trim, { x: dx + s * 1.35, y: 0.9, z: d / 2 + 0.75, shadow: 'none', parent: g }); }
  mesh(G.box(3.4, 0.1, 1.9), roof, { x: dx, y: 2.72, z: d / 2 + 1.0, rx: 0.16, parent: g }); mesh(G.box(3.4, 0.14, 0.14), trim, { x: dx, y: 2.6, z: d / 2 + 1.5, parent: g });
  mesh(G.sphere(0.08, 8, 6), glowMat(0xffe3a0, 1.5), { x: dx + 0.75, y: 2.15, z: d / 2 + 0.12, shadow: 'none', parent: g });
  mesh(G.box(0.3, 0.2, 0.04), mat(0x2b2b2b), { x: dx - 0.8, y: 1.9, z: d / 2 + 0.08, shadow: 'none', parent: g });
  if (o.lit) mesh(G.box(1.1, 0.3, 0.5), mat(r.pick([0xd62839, 0x2f6fd6, 0xffd54a]), { roughness: 0.9 }), { x: -w * 0.3, y: 1.1, z: d / 2 + 0.3, parent: g });   // window box
  g.userData.h = H + (o.roofH ?? 2.4);
  return g;
}

/**
 * The player's home: four rooms (living room, kitchen, bedroom, bathroom) with real doorways, real windows and furniture.
 * Footprint 10.4 × 8.4 m; the front door is at x 0.4..1.4 on the +z wall. Returns { group, door }.
 */
function makeHome(game) {
  const g = new THREE.Group(), P = game.physics;
  const wall = mat(0xf3ead6, { roughness: 0.9 }), inner = mat(0xe9dcc4, { roughness: 0.95 }), trim = mat(0xffffff, { roughness: 0.6 }), roof = mat(0x8b3a2a, { roughness: 0.85 });
  const siding = mat(0xffffff, { roughness: 0.9, map: TEX.siding(0xf3ead6).clone() }); siding.map.needsUpdate = true; siding.map.repeat.set(4, 1.7); worldBag.track(siding.map);
  const planks = mat(0xa9764a, { roughness: 0.8, map: TEX.planks(28, 38).clone() }); planks.map.needsUpdate = true; planks.map.repeat.set(4, 4); worldBag.track(planks.map);
  const tile = mat(0xffffff, { roughness: 0.4, map: TEX.tiles() }), tileK = mat(0xffffff, { roughness: 0.5, map: TEX.tiles('#f3e8d2', '#d9c9a8') });
  const glass = mat(0xbfe7ff, { roughness: 0.1, metalness: 0.3, transparent: true, opacity: 0.35 }), frosted = mat(0xdfeff8, { roughness: 0.4, transparent: true, opacity: 0.8 });
  const W = 10.4, D = 8.4, H = 2.7, T = 0.2, F = 0.16;
  // floor by room, ceiling, roof, chimney
  mesh(G.box(7.1, F, 4.8), planks, { x: -1.65, y: F / 2, z: 1.8, shadow: 'receive', parent: g });        // living room
  mesh(G.box(7.1, F, 3.6), tileK, { x: -1.65, y: F / 2, z: -2.4, shadow: 'receive', parent: g });        // kitchen
  mesh(G.box(3.3, F, 4.8), planks, { x: 3.55, y: F / 2, z: -1.8, shadow: 'receive', parent: g });        // bedroom
  mesh(G.box(3.3, F, 3.6), tile, { x: 3.55, y: F / 2, z: 2.4, shadow: 'receive', parent: g });           // bathroom
  P.addBox(0, F / 2, 0, W, F, D, { cam: false });
  mesh(G.box(W + 0.4, 0.1, D + 0.4), inner, { y: H + 0.05, shadow: 'none', parent: g }); P.addBox(0, H + 0.05, 0, W + 0.4, 0.1, D + 0.4, { walk: false });
  mesh(G.box(W + 0.5, 0.3, D + 0.5), trim, { y: H + 0.15, parent: g });
  mesh(G.gable(D + 1.2, 3.0, W + 1.2), roof, { y: H + 0.28, ry: PI / 2, parent: g }); P.addBox(0, H + 1.8, 0, W + 1.2, 3.0, D + 1.2, { walk: false });
  mesh(G.box(0.8, 1.9, 0.8), mat(0x7a5040, { roughness: 1, map: TEX.brick(14) }), { x: -3.2, y: H + 2.5, z: -1.4, parent: g });
  mesh(G.box(2.0, 1.3, 1.6), siding, { x: 3.0, y: H + 1.1, z: 2.6, parent: g }); mesh(G.gable(2.3, 0.9, 1.9), roof, { x: 3.0, y: H + 1.75, z: 2.6, ry: PI / 2, parent: g }); mesh(G.box(1.0, 0.8, 0.1), glass, { x: 3.0, y: H + 1.15, z: 3.42, shadow: 'none', parent: g });   // dormer
  /**
   * A wall along one axis with openings. axis 'x': the wall runs along x at z=fixed; axis 'z': runs along z at x=fixed.
   * holes: [{ a, b, y0, y1 }] — a..b along the axis, y0..y1 the opening. Pieces are solid walls + colliders; the strip above an
   * opening is a collider the small player forms pass under (its bottom is above their height).
   */
  const buildWall = (axis, fixed, from, to, holes, m = wall) => {
    const piece = (a, b, y0, y1) => { if (b - a < 0.01 || y1 - y0 < 0.01) return; const c = (a + b) / 2, len = b - a, cy = (y0 + y1) / 2, h = y1 - y0;
      if (axis === 'x') { mesh(G.box(len, h, T), m, { x: c, y: cy, z: fixed, shadow: 'both', parent: g }); P.addBox(c, cy, fixed, len, h, T, { walk: false }); }
      else { mesh(G.box(T, h, len), m, { x: fixed, y: cy, z: c, shadow: 'both', parent: g }); P.addBox(fixed, cy, c, T, h, len, { walk: false }); } };
    let cur = from;
    for (const hole of [...holes].sort((p, q) => p.a - q.a)) { piece(cur, hole.a, 0, H); piece(hole.a, hole.b, 0, hole.y0); piece(hole.a, hole.b, hole.y1, H); cur = hole.b; }
    piece(cur, to, 0, H);
  };
  const WIN = (c, w = 1.1) => ({ a: c - w / 2, b: c + w / 2, y0: 1.05, y1: 2.15 }), DOOR = (c, w = 1.0) => ({ a: c - w / 2, b: c + w / 2, y0: 0, y1: 2.04 });
  const win = (x, z, ry, m = glass) => {   // glass + frame + cross bars, seen from both sides
    const q = group(x, 1.6, z, g); q.rotation.y = ry;
    mesh(G.box(1.1, 1.1, 0.08), m, { shadow: 'none', parent: q });
    mesh(G.box(1.3, 0.1, T + 0.06), trim, { y: -0.6, parent: q }); mesh(G.box(1.3, 0.1, T + 0.06), trim, { y: 0.6, parent: q });
    mesh(G.box(0.1, 1.3, T + 0.06), trim, { x: -0.6, parent: q }); mesh(G.box(0.1, 1.3, T + 0.06), trim, { x: 0.6, parent: q });
    mesh(G.box(0.05, 1.1, T + 0.04), trim, { shadow: 'none', parent: q }); mesh(G.box(1.1, 0.05, T + 0.04), trim, { shadow: 'none', parent: q });
    for (const s of [-1, 1]) mesh(G.box(0.3, 1.3, 0.05), mat(0x3f5573, { roughness: 0.8 }), { x: s * 0.82, z: ry === 0 || ry === PI ? 0.12 : 0.12, shadow: 'none', parent: q });   // shutters (outside)
  };
  // outer walls (siding outside is the same mesh; interior paint shares it — fine for a cosy house)
  buildWall('x', D / 2, -W / 2, W / 2, [WIN(-2.6), DOOR(0.9), WIN(3.6)], siding);          // front
  buildWall('x', -D / 2, -W / 2, W / 2, [WIN(-2.6), WIN(3.6)], siding);                    // back
  buildWall('z', -W / 2, -D / 2, D / 2, [WIN(2.0)], siding);                                // left
  buildWall('z', W / 2, -D / 2, D / 2, [WIN(-2.2)], siding);                                // right
  win(-2.6, D / 2, 0); win(3.6, D / 2, 0, frosted); win(-2.6, -D / 2, PI); win(3.6, -D / 2, PI); win(-W / 2, 2.0, -PI / 2); win(W / 2, -2.2, PI / 2);
  // interior walls: living|kitchen (z=-0.6), left|right (x=1.9), bedroom|bathroom (z=0.6)
  buildWall('x', -0.6, -W / 2, 1.9, [DOOR(-0.7)]);
  buildWall('z', 1.9, -D / 2, D / 2, [DOOR(-1.7), DOOR(2.1)]);
  buildWall('x', 0.6, 1.9, W / 2, []);
  for (const [x, z, ry] of [[-0.7, -0.6, 0], [1.9, -1.7, PI / 2], [1.9, 2.1, PI / 2]]) { const q = group(x, 0, z, g); q.rotation.y = ry; for (const s of [-1, 1]) mesh(G.box(0.08, 2.1, T + 0.04), trim, { x: s * 0.54, y: 1.05, parent: q }); mesh(G.box(1.16, 0.08, T + 0.04), trim, { y: 2.08, parent: q }); }   // door frames
  for (const cx of [-3.3, -1.9]) mesh(G.box(0.34, 1.5, 0.06), mat(0xc94f6a, { roughness: 0.9 }), { x: cx, y: 1.55, z: D / 2 - 0.16, shadow: 'none', parent: g });   // curtains
  // front door (hinge on the left edge of the doorway) + frame
  const door = group(0.4, 0, D / 2, g);
  const doorMat = mat(0x6b3f22, { roughness: 0.8, map: TEX.planks(25, 30) });
  mesh(G.box(0.96, 2.0, 0.07), doorMat, { x: 0.49, y: 1.0, parent: door });
  mesh(G.box(0.5, 0.3, 0.09), glass, { x: 0.49, y: 1.6, shadow: 'none', parent: door });
  for (const dz of [0.06, -0.06]) mesh(G.sphere(0.035, 8, 6), mat(0xd4af37, { metalness: 0.9, roughness: 0.3 }), { x: 0.86, y: 1.0, z: dz, shadow: 'none', parent: door });
  mesh(G.box(0.1, 2.1, T + 0.06), trim, { x: 0.35, y: 1.05, z: D / 2, parent: g }); mesh(G.box(0.1, 2.1, T + 0.06), trim, { x: 1.45, y: 1.05, z: D / 2, parent: g }); mesh(G.box(1.3, 0.1, T + 0.06), trim, { x: 0.9, y: 2.09, z: D / 2, parent: g });
  const doorCol = P.addBox(0.9, 1.0, D / 2, 1.0, 2.0, 0.2);
  const doorState = { open: false };
  doorState.open = () => { if (doorState.isOpen) return; doorState.isOpen = true; P.removeBox(doorCol); SFX.door(); tween(0.7, (k) => { door.rotation.y = -1.85 * k; }); };
  // porch with posts and a little roof + light + doormat
  mesh(G.box(3.2, F, 1.4), mat(0xb9b2a6, { roughness: 0.95, map: TEX.planks(30, 44) }), { x: 0.9, y: F / 2, z: D / 2 + 0.7, shadow: 'receive', parent: g }); P.addBox(0.9, F / 2, D / 2 + 0.7, 3.2, F, 1.4, { cam: false });
  mesh(G.box(1.2, 0.02, 0.6), mat(0x8a5a32, { roughness: 1 }), { x: 0.9, y: F + 0.01, z: D / 2 + 0.5, shadow: 'none', parent: g });
  for (const s of [-1, 1]) { mesh(G.box(0.14, 2.5, 0.14), trim, { x: 0.9 + s * 1.45, y: 1.25, z: D / 2 + 1.3, parent: g }); P.addBox(0.9 + s * 1.45, 1.25, D / 2 + 1.3, 0.14, 2.5, 0.14, { cam: false }); }
  mesh(G.box(3.6, 0.1, 1.8), roof, { x: 0.9, y: 2.62, z: D / 2 + 0.95, rx: 0.16, parent: g });
  mesh(G.sphere(0.08, 8, 6), glowMat(0xffe3a0, 1.4), { x: 1.7, y: 2.3, z: D / 2 + 0.12, shadow: 'none', parent: g });
  const addF = (geo, m, x, y, z, w, h, d, opts) => { const mm = mesh(geo, m, { x, y, z, shadow: 'both', parent: g }); if (w) P.addBox(x, y, z, w, h, d, opts); return mm; };
  // ---- living room (x -5.2..1.9, z -0.6..4.2): couch, rug, coffee table, bookshelf, TV, lamp, plant
  const couch = mat(0x3f5fbf, { roughness: 0.95 }), couchD = mat(0x34509f, { roughness: 0.95 });
  addF(G.box(1.9, 0.44, 0.85), couch, -3.0, F + 0.22, 0.1, 1.9, 0.44, 0.85, { cam: false });
  addF(G.box(1.9, 0.6, 0.22), couchD, -3.0, F + 0.74, -0.24, 1.9, 0.6, 0.22, { cam: false });
  addF(G.box(0.22, 0.62, 0.85), couchD, -4.06, F + 0.31, 0.1, 0.22, 0.62, 0.85, { cam: false });
  addF(G.box(0.22, 0.62, 0.85), couchD, -1.94, F + 0.31, 0.1, 0.22, 0.62, 0.85, { cam: false });
  for (const cx of [-3.42, -2.58]) mesh(G.box(0.78, 0.1, 0.7), mat(0x4a6ad0, { roughness: 1 }), { x: cx, y: F + 0.49, z: 0.15, shadow: 'none', parent: g });
  mesh(G.sphere(0.17, 10, 8), mat(0xff6f61, { roughness: 1 }), { x: -3.6, y: F + 0.66, z: 0.0, sy: 0.6, parent: g }); mesh(G.sphere(0.17, 10, 8), mat(0x8bc34a, { roughness: 1 }), { x: -2.4, y: F + 0.66, z: 0.0, sy: 0.6, parent: g });
  mesh(G.cyl(1.6, 1.6, 0.03, 28), mat(0xb03a48, { roughness: 1 }), { x: -2.6, y: F + 0.015, z: 1.8, shadow: 'receive', parent: g }); mesh(G.cyl(1.1, 1.1, 0.032, 28), mat(0xe8c9a0, { roughness: 1 }), { x: -2.6, y: F + 0.016, z: 1.8, shadow: 'receive', parent: g });
  const tableM = mat(0x8a5a32, { roughness: 0.7, map: TEX.planks(28, 32) });
  addF(G.box(1.2, 0.07, 0.65), tableM, -2.9, F + 0.5, 1.5, 1.2, 0.5, 0.65, { cam: false });
  for (const [lx, lz] of [[-0.5, -0.25], [0.5, -0.25], [-0.5, 0.25], [0.5, 0.25]]) mesh(G.cyl(0.035, 0.035, 0.48, 6), tableM, { x: -2.9 + lx, y: F + 0.24, z: 1.5 + lz, parent: g });
  mesh(G.cyl(0.07, 0.06, 0.12, 10), mat(0xffffff, { roughness: 0.4 }), { x: -2.6, y: F + 0.6, z: 1.55, parent: g }); mesh(G.torus(0.05, 0.012, 6, 12), mat(0xffffff, { roughness: 0.4 }), { x: -2.52, y: F + 0.6, z: 1.55, parent: g });
  addF(G.box(0.36, 2.0, 1.6), mat(0x6e4a2b, { roughness: 0.8 }), -4.95, F + 1.0, 2.9, 0.36, 2.0, 1.6, { cam: false });   // bookshelf on the left wall
  const bookR = seeded(42);
  for (let s = 0; s < 4; s++) { for (let b = 0; b < 8; b++) mesh(G.box(0.22, bookR.range(0.22, 0.32), 0.12), mat(new THREE.Color().setHSL(bookR(), 0.6, 0.45), { roughness: 0.9 }), { x: -4.9, y: F + 0.32 + s * 0.47, z: 2.22 + b * 0.17, shadow: 'none', parent: g }); mesh(G.box(0.36, 0.03, 1.6), mat(0x8a6a48), { x: -4.95, y: F + 0.15 + s * 0.47, z: 2.9, shadow: 'none', parent: g }); }
  addF(G.box(1.4, 0.5, 0.45), mat(0x3a2a1a, { roughness: 0.8 }), -0.2, F + 0.25, 3.95, 1.4, 0.5, 0.45, { cam: false });                                   // TV stand under the front window's neighbour
  mesh(G.box(1.2, 0.7, 0.06), mat(0x111111, { roughness: 0.3 }), { x: -0.2, y: F + 0.9, z: 3.95, parent: g }); mesh(G.box(1.1, 0.6, 0.02), mat(0x2a4a7a, { emissive: 0x3a7ad8, emissiveIntensity: 0.35 }), { x: -0.2, y: F + 0.9, z: 3.91, shadow: 'none', parent: g });
  mesh(G.cyl(0.2, 0.22, 0.04, 12), mat(0x333333), { x: 1.5, y: F + 0.02, z: 0.0, parent: g }); mesh(G.cyl(0.02, 0.02, 1.55, 6), mat(0x999999, { metalness: 0.8, roughness: 0.4 }), { x: 1.5, y: F + 0.8, z: 0.0, parent: g });
  mesh(G.cyl(0.22, 0.32, 0.4, 14), mat(0xf6d8a8, { roughness: 0.9, emissive: 0xffc78a, emissiveIntensity: 0.6, side: THREE.DoubleSide }), { x: 1.5, y: F + 1.75, z: 0.0, shadow: 'none', parent: g });
  pointLight(0xffc78a, 18, 10, 1.5, F + 1.6, 0.0, g); P.addBox(1.5, 0.9, 0.0, 0.4, 1.8, 0.4, { cam: false });
  mesh(G.cyl(0.18, 0.14, 0.32, 10), mat(0xc0603a, { roughness: 0.9 }), { x: -4.7, y: F + 0.16, z: 3.8, parent: g });
  for (let i = 0; i < 6; i++) mesh(G.sphere(0.16, 8, 6), mat(0x3f9a3a, { roughness: 1 }), { x: -4.7 + rnd.range(-0.15, 0.15), y: F + 0.5 + rnd.range(0, 0.25), z: 3.8 + rnd.range(-0.15, 0.15), sy: 0.7, parent: g });
  P.addBox(-4.7, 0.4, 3.8, 0.4, 0.8, 0.4, { cam: false });
  mesh(G.box(0.05, 0.7, 0.9), mat(0x3d2a1a), { x: 1.78, y: 1.7, z: 0.6, shadow: 'none', parent: g }); mesh(G.box(0.02, 0.56, 0.76), mat(0x87b7e8, { emissive: 0x2a5a9a, emissiveIntensity: 0.2 }), { x: 1.75, y: 1.7, z: 0.6, shadow: 'none', parent: g }); mesh(G.box(0.01, 0.2, 0.7), mat(0x5a9a3a), { x: 1.74, y: 1.5, z: 0.6, shadow: 'none', parent: g });
  // ---- kitchen (x -5.2..1.9, z -4.2..-0.6): counter with sink and stove, fridge, table + chairs, cat bowls
  const counterM = mat(0xdfd6c6, { roughness: 0.8 }), topM = mat(0x5a4a3a, { roughness: 0.5 }), steel = mat(0xbfc5cc, { metalness: 0.8, roughness: 0.3 });
  addF(G.box(4.4, 0.85, 0.6), counterM, -3.0, F + 0.425, -3.85, 4.4, 0.85, 0.6, { cam: false }); mesh(G.box(4.5, 0.06, 0.66), topM, { x: -3.0, y: F + 0.88, z: -3.85, parent: g });
  for (let i = 0; i < 5; i++) mesh(G.box(0.02, 0.6, 0.02), mat(0x8a8a8a), { x: -5.0 + i * 0.88, y: F + 0.4, z: -3.55, shadow: 'none', parent: g });
  mesh(G.box(0.7, 0.05, 0.42), steel, { x: -2.6, y: F + 0.9, z: -3.85, shadow: 'none', parent: g }); mesh(G.box(0.6, 0.2, 0.34), mat(0x9aa0a6, { metalness: 0.8, roughness: 0.3 }), { x: -2.6, y: F + 0.82, z: -3.85, shadow: 'none', parent: g }); mesh(G.cyl(0.02, 0.02, 0.3, 6), steel, { x: -2.6, y: F + 1.05, z: -4.05, rx: 0.4, parent: g });
  mesh(G.box(0.8, 0.03, 0.5), mat(0x222222, { roughness: 0.4 }), { x: -4.2, y: F + 0.92, z: -3.85, shadow: 'none', parent: g }); for (const [ox, oz] of [[-0.18, -0.12], [0.18, -0.12], [-0.18, 0.12], [0.18, 0.12]]) mesh(G.torus(0.09, 0.015, 6, 14), mat(0x444444), { x: -4.2 + ox, y: F + 0.945, z: -3.85 + oz, rx: PI / 2, shadow: 'none', parent: g });
  for (let i = 0; i < 4; i++) mesh(G.box(0.9, 0.5, 0.4), counterM, { x: -4.4 + i * 1.0, y: F + 2.2, z: -3.95, parent: g });   // wall cupboards
  addF(G.box(0.8, 1.9, 0.75), mat(0xe8ecef, { roughness: 0.4 }), 1.3, F + 0.95, -3.75, 0.8, 1.9, 0.75, { cam: false }); mesh(G.box(0.03, 0.4, 0.04), steel, { x: 0.95, y: F + 1.4, z: -3.36, shadow: 'none', parent: g }); mesh(G.box(0.03, 0.3, 0.04), steel, { x: 0.95, y: F + 0.6, z: -3.36, shadow: 'none', parent: g });
  addF(G.cyl(0.65, 0.65, 0.06, 20), tableM, -2.2, F + 0.72, -2.0, 1.3, 0.75, 1.3, { cam: false }); mesh(G.cyl(0.06, 0.08, 0.7, 8), tableM, { x: -2.2, y: F + 0.35, z: -2.0, parent: g });
  mesh(G.cyl(0.2, 0.2, 0.06, 12), mat(0xffffff, { roughness: 0.5 }), { x: -2.2, y: F + 0.78, z: -2.0, shadow: 'none', parent: g }); for (const [fx, fz, c] of [[-0.06, 0.04, 0xff5c2a], [0.07, -0.03, 0xffd54a], [0, 0.08, 0x8bc34a]]) mesh(G.sphere(0.06, 8, 6), mat(c, { roughness: 0.6 }), { x: -2.2 + fx, y: F + 0.86, z: -2.0 + fz, shadow: 'none', parent: g });
  for (const [cx, cz, ry] of [[-3.1, -2.0, PI / 2], [-1.3, -2.0, -PI / 2]]) { const q = group(cx, F, cz, g); q.rotation.y = ry; mesh(G.box(0.42, 0.05, 0.42), tableM, { y: 0.45, parent: q }); mesh(G.box(0.42, 0.5, 0.05), tableM, { y: 0.72, z: -0.2, parent: q }); for (const [lx, lz] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) mesh(G.box(0.04, 0.45, 0.04), tableM, { x: lx, y: 0.22, z: lz, parent: q }); P.addBox(cx, F + 0.4, cz, 0.45, 0.8, 0.45, { cam: false }); }
  for (const [bx, c] of [[0.5, 0xd62839], [0.85, 0x2f6fd6]]) { mesh(G.cyl(0.12, 0.1, 0.06, 12), mat(c, { roughness: 0.5 }), { x: bx, y: F + 0.03, z: -1.0, parent: g }); mesh(G.cyl(0.09, 0.09, 0.02, 12), mat(bx < 0.7 ? 0x8a5a32 : 0x7fd7ff, { roughness: 0.6 }), { x: bx, y: F + 0.065, z: -1.0, shadow: 'none', parent: g }); }   // cat bowls
  // ---- bedroom (x 1.9..5.2, z -4.2..0.6): bed, wardrobe, nightstand with a lamp, rug, cat bed
  addF(G.box(1.5, 0.45, 2.1), mat(0x6e4a2b, { roughness: 0.8 }), 4.3, F + 0.225, -2.4, 1.5, 0.45, 2.1, { cam: false }); mesh(G.box(1.4, 0.22, 2.0), mat(0xf4f0e8, { roughness: 1 }), { x: 4.3, y: F + 0.56, z: -2.4, parent: g });
  mesh(G.box(1.4, 0.18, 1.3), mat(0x8e6ba8, { roughness: 1 }), { x: 4.3, y: F + 0.74, z: -2.0, parent: g }); mesh(G.box(0.55, 0.16, 0.36), mat(0xffffff, { roughness: 1 }), { x: 4.3, y: F + 0.75, z: -3.2, parent: g });
  mesh(G.box(1.5, 0.9, 0.08), mat(0x6e4a2b, { roughness: 0.8 }), { x: 4.3, y: F + 0.7, z: -3.5, parent: g });
  addF(G.box(1.1, 2.1, 0.6), mat(0x8a6a48, { roughness: 0.8 }), 2.6, F + 1.05, -3.85, 1.1, 2.1, 0.6, { cam: false }); mesh(G.box(0.02, 1.9, 0.02), mat(0x3a2a1a), { x: 2.6, y: F + 1.05, z: -3.54, shadow: 'none', parent: g }); for (const s of [-1, 1]) mesh(G.sphere(0.03, 6, 5), mat(0xd4af37, { metalness: 0.9, roughness: 0.3 }), { x: 2.6 + s * 0.08, y: F + 1.05, z: -3.53, shadow: 'none', parent: g });
  addF(G.box(0.5, 0.55, 0.5), mat(0x8a6a48, { roughness: 0.8 }), 3.2, F + 0.275, -3.6, 0.5, 0.55, 0.5, { cam: false }); mesh(G.cyl(0.1, 0.13, 0.22, 10), mat(0xf6d8a8, { emissive: 0xffc78a, emissiveIntensity: 0.6 }), { x: 3.2, y: F + 0.72, z: -3.6, shadow: 'none', parent: g }); pointLight(0xffc78a, 6, 6, 3.2, F + 0.8, -3.6, g);
  mesh(G.cyl(0.9, 0.9, 0.03, 20), mat(0x4a7a8a, { roughness: 1 }), { x: 3.4, y: F + 0.015, z: -0.6, shadow: 'receive', parent: g });
  mesh(G.torus(0.42, 0.14, 8, 22), mat(0x8e6ba8, { roughness: 1 }), { x: 2.8, y: F + 0.12, z: -0.4, rx: PI / 2, parent: g }); mesh(G.cyl(0.42, 0.42, 0.06, 22), mat(0xd9c7e8, { roughness: 1 }), { x: 2.8, y: F + 0.05, z: -0.4, shadow: 'receive', parent: g });   // cat bed
  mesh(G.box(0.04, 0.6, 0.8), mat(0x3d2a1a), { x: 5.15, y: 1.75, z: 0.0, shadow: 'none', parent: g }); mesh(G.box(0.02, 0.48, 0.68), mat(0xffb3c1, { emissive: 0xff8fab, emissiveIntensity: 0.15 }), { x: 5.13, y: 1.75, z: 0.0, shadow: 'none', parent: g });
  // ---- bathroom (x 1.9..5.2, z 0.6..4.2): tub, toilet, sink + mirror, mat, towel
  const white = mat(0xf7f9fb, { roughness: 0.25 });
  addF(G.box(1.7, 0.6, 0.8), white, 4.25, F + 0.3, 3.7, 1.7, 0.6, 0.8, { cam: false }); mesh(G.box(1.5, 0.05, 0.6), mat(0x9fd8f0, { roughness: 0.1, transparent: true, opacity: 0.7 }), { x: 4.25, y: F + 0.55, z: 3.7, shadow: 'none', parent: g });
  mesh(G.cyl(0.02, 0.02, 0.3, 6), steel, { x: 4.25, y: F + 0.75, z: 4.05, parent: g }); mesh(G.box(0.12, 0.05, 0.16), steel, { x: 4.25, y: F + 0.9, z: 4.0, shadow: 'none', parent: g });
  const toilet = group(2.5, F, 3.6, g); mesh(G.cyl(0.24, 0.2, 0.4, 14), white, { y: 0.2, parent: toilet }); mesh(G.cyl(0.28, 0.28, 0.06, 14), white, { y: 0.43, z: 0.02, parent: toilet }); mesh(G.box(0.45, 0.5, 0.2), white, { y: 0.55, z: -0.3, parent: toilet }); mesh(G.box(0.06, 0.03, 0.08), steel, { x: 0.15, y: 0.82, z: -0.3, shadow: 'none', parent: toilet }); P.addBox(2.5, F + 0.4, 3.6, 0.6, 0.8, 0.7, { cam: false });
  addF(G.cyl(0.12, 0.16, 0.7, 12), white, 4.6, F + 0.35, 1.2, 0.5, 0.8, 0.5, { cam: false }); mesh(G.box(0.5, 0.12, 0.42), white, { x: 4.6, y: F + 0.76, z: 1.2, parent: g }); mesh(G.cyl(0.015, 0.015, 0.2, 6), steel, { x: 4.6, y: F + 0.9, z: 1.05, rx: 0.5, parent: g });
  mesh(G.box(0.03, 0.6, 0.5), mat(0xc9d6e2, { roughness: 0.05, metalness: 0.9 }), { x: 5.13, y: 1.6, z: 1.2, shadow: 'none', parent: g }); mesh(G.box(0.05, 0.68, 0.58), mat(0x3d2a1a), { x: 5.15, y: 1.6, z: 1.2, shadow: 'none', parent: g });
  mesh(G.box(0.7, 0.02, 0.5), mat(0x7fb0d0, { roughness: 1 }), { x: 4.3, y: F + 0.01, z: 3.0, shadow: 'none', parent: g }); mesh(G.box(0.05, 0.5, 0.35), mat(0xffd54a, { roughness: 1 }), { x: 1.98, y: 1.3, z: 3.2, shadow: 'none', parent: g });
  game.addInteractable({ obj: door, radius: 2.2, label: () => doorState.isOpen ? null : 'Open the door', onUse: () => { doorState.open(); game.toast('🚪 The door creaks open…'); } });
  return { group: g, door: doorState, size: [W, D, H] };
}

function makeFence(len, color = 0x2e63d8) {
  const g = new THREE.Group(), m = mat(color, { roughness: 0.8 }), n = floor(len / 0.32);
  for (let i = 0; i <= n; i++) { const x = -len / 2 + i * (len / n); mesh(G.box(0.09, 1.0 + (i % 2 ? 0 : 0.08), 0.05), m, { x, y: 0.5, parent: g }); mesh(G.cone(0.065, 0.12, 4), m, { x, y: 1.06 + (i % 2 ? 0 : 0.08), ry: PI / 4, shadow: 'none', parent: g }); }
  mesh(G.box(len, 0.08, 0.04), m, { y: 0.78, z: -0.04, shadow: 'none', parent: g }); mesh(G.box(len, 0.08, 0.04), m, { y: 0.32, z: -0.04, shadow: 'none', parent: g });
  return g;
}
function makeCar(color) {
  const g = new THREE.Group(), body = mat(color, { roughness: 0.3, metalness: 0.4 }), glass = mat(0x223344, { roughness: 0.1, metalness: 0.6 }), tire = mat(0x1a1a1a, { roughness: 0.9 }), rim = mat(0xcccccc, { metalness: 0.9, roughness: 0.3 });
  mesh(G.box(1.8, 0.55, 4.0), body, { y: 0.55, parent: g });
  mesh(G.box(1.6, 0.5, 2.0), body, { y: 1.05, z: -0.2, parent: g });
  mesh(G.box(1.62, 0.36, 2.02), glass, { y: 1.08, z: -0.2, shadow: 'none', parent: g });
  mesh(G.box(1.5, 0.08, 0.2), glowMat(0xfff2c0, 1.6), { y: 0.55, z: 2.0, shadow: 'none', parent: g });
  mesh(G.box(1.5, 0.08, 0.2), glowMat(0xff2222, 1.2), { y: 0.55, z: -2.0, shadow: 'none', parent: g });
  mesh(G.box(1.9, 0.12, 0.3), mat(0x333333), { y: 0.35, z: 2.0, parent: g }); mesh(G.box(1.9, 0.12, 0.3), mat(0x333333), { y: 0.35, z: -2.0, parent: g });
  const wheels = [];
  for (const [x, z] of [[0.85, 1.3], [-0.85, 1.3], [0.85, -1.3], [-0.85, -1.3]]) {
    const w = group(x, 0.3, z, g); mesh(G.cyl(0.3, 0.3, 0.22, 14), tire, { rz: PI / 2, parent: w }); mesh(G.cyl(0.16, 0.16, 0.23, 8), rim, { rz: PI / 2, shadow: 'none', parent: w }); wheels.push(w);
  }
  return { group: g, wheels };
}
function makeLamp(style) {
  const g = new THREE.Group();
  if (style === 'victorian') {
    const iron = mat(0x1e2426, { roughness: 0.6, metalness: 0.5 });
    mesh(G.cyl(0.14, 0.2, 0.3, 8), iron, { y: 0.15, parent: g }); mesh(G.cyl(0.05, 0.08, 3.4, 8), iron, { y: 1.9, parent: g });
    mesh(G.cyl(0.02, 0.02, 0.4, 6), iron, { y: 3.6, parent: g }); mesh(G.cone(0.25, 0.25, 6), iron, { y: 4.15, parent: g });
    mesh(G.box(0.34, 0.45, 0.34), mat(0xffe6a8, { roughness: 0.3, transparent: true, opacity: 0.85, emissive: 0xffc46a, emissiveIntensity: 1.6 }), { y: 3.82, shadow: 'none', parent: g });
    for (const a of [0, PI / 2]) mesh(G.box(0.38, 0.04, 0.04), iron, { y: 3.6, ry: a, shadow: 'none', parent: g });
    glowSprite(0xffb85a, 2.2, 0.45, g).position.y = 3.85;
    g.userData.light = pointLight(0xffb060, 42, 18, 0, 3.7, 0, g);
  } else {
    const m = mat(0x4a4f57, { roughness: 0.5, metalness: 0.6 });
    mesh(G.cyl(0.08, 0.1, 4.5, 8), m, { y: 2.25, parent: g }); mesh(G.box(1.0, 0.08, 0.08), m, { x: 0.45, y: 4.5, parent: g });
    mesh(G.box(0.5, 0.14, 0.3), mat(0xeeeeee, { emissive: 0xfff3c4, emissiveIntensity: 0.6 }), { x: 0.85, y: 4.45, shadow: 'none', parent: g });
    g.userData.light = pointLight(0xfff0c0, 0, 16, 0.85, 4.2, 0, g); g.userData.streetLamp = true;
  }
  return g;
}
/**
 * A small hanging flower basket on a short iron bracket, for a Victorian lamp post: a tapered wire
 * basket with a ring of blooms, swaying gently on the world clock. Built and placed separately from
 * `makeLamp()` itself, and only ever called on the dozen hand-placed lamps along the Victorian main
 * street — `makeLamp('victorian')` is also used, unbaked and update-free, by the market square and
 * avenue lamps and by `68-regions.js`'s outer-country fill, and giving every one of those an update
 * tick too would have cost a lot more than a dozen lamps' worth.
 */
function makeLampBasket(hue = 0xd6487a) {
  const g = new THREE.Group();
  const iron = mat(0x1e2426, { roughness: 0.6, metalness: 0.5 });
  mesh(G.box(0.26, 0.025, 0.025), iron, { x: 0.13, parent: g });
  const hang = group(0.25, -0.05, 0, g);
  noInk(mesh(G.cyl(0.004, 0.004, 0.1, 4), iron, { y: 0.05, shadow: 'none', parent: hang }));
  mesh(G.cyl(0.1, 0.08, 0.13, 10), iron, { y: -0.065, parent: hang });
  const petal = mat(hue, { roughness: 0.7 }), leaf = mat(0x2f7a3f, { roughness: 0.8 });
  for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU, rr = 0.085;
    mesh(G.sphere(0.04, 6, 5), i % 2 ? petal : leaf, { x: cos(a) * rr, y: -0.13 - (i % 3) * 0.025, z: sin(a) * rr, parent: hang }); }
  g.userData.update = (dt, t) => { hang.rotation.z = sin(t * 0.6 + g.position.x) * 0.035; hang.rotation.x = sin(t * 0.5 + g.position.z) * 0.03; };
  return g;
}
function makeBench() {
  const g = new THREE.Group(), wood = mat(0x8a5a32, { roughness: 0.8, map: TEX.planks(28, 32) }), iron = mat(0x2b2b2b, { metalness: 0.7, roughness: 0.4 });
  for (let i = 0; i < 3; i++) mesh(G.box(1.8, 0.05, 0.12), wood, { y: 0.48, z: -0.14 + i * 0.14, parent: g });
  for (let i = 0; i < 2; i++) mesh(G.box(1.8, 0.05, 0.12), wood, { y: 0.72 + i * 0.16, z: -0.32, rx: 0.2, parent: g });
  for (const x of [-0.8, 0.8]) { mesh(G.box(0.06, 0.48, 0.5), iron, { x, y: 0.24, parent: g }); mesh(G.box(0.06, 0.5, 0.06), iron, { x, y: 0.7, z: -0.33, rx: 0.2, parent: g }); }
  return g;
}
/**
 * A swing set: two A-frames, a top bar, and one seat on two ropes. `userData.pivot` is the group the
 * seat hangs from — rotate it about x to swing. The ropes stay out of the ink pass.
 */
function makeSwingSet(o = {}) {
  const g = new THREE.Group(), frame = mat(o.color ?? 0xd62839, { roughness: 0.6, metalness: 0.2 }), rope = mat(0x8a7a5a, { roughness: 1 }), seat = mat(0x3a2a1e, { roughness: 0.9 });
  const H = 2.6, W2 = 1.3, L = 2.05;
  for (const sx of [-W2, W2]) for (const sz of [-0.7, 0.7]) mesh(G.cyl(0.05, 0.06, H + 0.2, 8), frame, { x: sx, y: H / 2, z: sz * 0.62, rx: -sz * 0.36, parent: g });
  mesh(G.cyl(0.055, 0.055, W2 * 2 + 0.3, 8), frame, { y: H, rz: PI / 2, parent: g });
  const pivot = group(0, H, 0, g); g.userData.pivot = pivot;
  for (const sx of [-0.28, 0.28]) noInk(mesh(G.cyl(0.014, 0.014, L, 4), rope, { x: sx, y: -L / 2, parent: pivot }));
  mesh(G.box(0.7, 0.05, 0.28), seat, { y: -L, parent: pivot });
  g.userData.seatY = H - L;   // seat height above the ground when hanging straight
  return g;
}
/**
 * A seesaw: a plank on a central fulcrum, running along local x. `userData.pivot` is the group that
 * tips — rotate it about z and the two ends (at ±`userData.armLen`) rise and fall in opposite senses
 * for free, since they are just points either side of the same rotating axis.
 */
function makeSeesaw(o = {}) {
  const g = new THREE.Group(), frame = mat(o.color ?? 0xf2c744, { roughness: 0.55, metalness: 0.2 }), wood = mat(0x8a5a32, { roughness: 0.85, map: TEX.planks(30, 40) });
  const H = 0.46, L = 3.3, arm = L / 2 - 0.3;
  mesh(G.box(0.22, H, 0.5), frame, { y: H / 2, parent: g });                      // the fulcrum post
  mesh(G.cyl(0.07, 0.07, 0.3, 10), frame, { y: H, rz: PI / 2, parent: g });       // the pivot bar, under the plank
  const pivot = group(0, H + 0.1, 0, g); g.userData.pivot = pivot; g.userData.armLen = arm;
  mesh(G.box(L, 0.1, 0.4), wood, { parent: pivot });
  for (const sx of [-1, 1]) mesh(G.box(0.1, 0.1, 0.1), frame, { x: sx * (arm + 0.22), y: 0.12, parent: pivot });   // handle knobs
  g.userData.seatY = H + 0.1;   // plank-top height above the ground at rest
  return g;
}
/**
 * A trampoline: a round steel rim on four angled legs, a dark jumping mat and a padded rim in a
 * bright colour. `userData.matY` is the mat's own height above the ground, for whoever bounces on it.
 */
function makeTrampoline(o = {}) {
  const g = new THREE.Group(), R = 1.1, matY = 0.42;
  const steel = mat(0x8a8f96, { roughness: 0.4, metalness: 0.7 }), pad = mat(o.color ?? 0xd6455c, { roughness: 0.75 }), jumpMat = mat(0x1c2733, { roughness: 0.9 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) mesh(G.cyl(0.035, 0.045, matY + 0.1, 6), steel, { x: sx * R * 0.72, y: matY / 2, z: sz * R * 0.72, rx: -sz * 0.22, rz: sx * 0.22, parent: g });   // four splayed legs
  mesh(G.cyl(R, R, 0.03, 20), steel, { y: matY, parent: g });                                       // the steel rim
  noInk(mesh(G.cyl(R - 0.05, R - 0.05, 0.02, 20), jumpMat, { y: matY + 0.015, parent: g }));         // the jumping mat
  mesh(G.torus(R - 0.1, 0.06, 6, 18), pad, { y: matY + 0.02, rx: PI / 2, parent: g });               // the safety pad over the springs
  g.userData.matY = matY + 0.02;
  return g;
}
/**
 * A wooden ride-on rocking horse: two curved rockers (the sled's own runner-tip curl, reused at both
 * ends instead of just the front) under a short plank, a painted horse body and a saddle. Built with
 * its local origin at the rockers' own resting point on the ground, so a controller can tip the whole
 * returned group a few degrees on the world clock alone and have it read as rocking in place.
 */
function makeRockingHorse(bodyColor = 0xd9682a, saddleColor = 0xc81f3a, rockerColor = 0xa86a3a) {
  const g = new THREE.Group();
  const wood = mat(rockerColor, { roughness: 0.85 }), hide = mat(bodyColor, { roughness: 0.6 }),
    saddleM = mat(saddleColor, { roughness: 0.55 }), mane = mat(0x3a2a1e, { roughness: 0.85 }), white = mat(0xf7f3ec, { roughness: 0.6 });
  for (const s of [-1, 1]) {
    mesh(G.box(0.045, 0.045, 0.5), wood, { x: s * 0.22, y: 0.08, parent: g });                                              // the straight middle of the rail
    for (const dz of [-1, 1]) noInk(mesh(G.torus(0.2, 0.03, 6, 10, PI / 2), wood, { x: s * 0.22, y: 0.08 + 0.2, z: dz * 0.25, ry: dz > 0 ? 0 : PI, rx: -PI / 2, shadow: 'none', parent: g }));   // the curled ends
  }
  mesh(G.box(0.42, 0.035, 0.1), wood, { y: 0.08, z: -0.2, parent: g });
  mesh(G.box(0.42, 0.035, 0.1), wood, { y: 0.08, z: 0.2, parent: g });
  mesh(G.box(0.16, 0.04, 0.72), wood, { y: 0.28, parent: g });                                                              // the plank the horse stands on
  for (const dz of [-1, 1]) mesh(G.cyl(0.028, 0.032, 0.16, 8), wood, { y: 0.38, z: dz * 0.14, parent: g });                 // two posts up to the belly
  const horse = group(0, 0.52, 0, g);
  mesh(G.cyl(0.15, 0.17, 0.44, 12), hide, { rx: PI / 2, parent: horse });                                                   // the barrel, lying along z
  mesh(G.cyl(0.08, 0.1, 0.16, 8), hide, { y: 0.1, z: 0.26, rx: 0.9, parent: horse });                                       // the neck, tilted up and forward
  mesh(G.box(0.13, 0.15, 0.2), hide, { y: 0.26, z: 0.4, parent: horse });                                                   // the head
  mesh(G.box(0.06, 0.06, 0.1), hide, { y: 0.22, z: 0.52, parent: horse });                                                  // the snout
  for (const s of [-1, 1]) mesh(G.earCone(0.045, 0.1), hide, { x: s * 0.05, y: 0.36, z: 0.36, rx: -0.3, parent: horse });   // ears
  for (let i = 0; i < 4; i++) mesh(G.earCone(0.03, 0.07), mane, { y: 0.14 + i * 0.03, z: 0.3 - i * 0.07, rx: PI / 2 - 0.3, ry: PI, parent: horse });   // a mane down the neck
  mesh(G.cone(0.05, 0.22, 8), mane, { y: 0.12, z: -0.24, rx: -PI / 2 - 0.3, parent: horse });                               // the tail
  mesh(G.box(0.2, 0.03, 0.24), saddleM, { y: 0.17, parent: horse });                                                        // the saddle
  for (const s of [-1, 1]) mesh(G.sphere(0.018, 6, 6), white, { x: s * 0.065, y: 0.3, z: 0.42, parent: horse });           // eyes
  return g;
}
/**
 * One balloon on a string: the string is a unit cylinder along z from the group's origin, stretched
 * to the balloon each frame by `update`, and the balloon bobs. `keep` puts the materials in the
 * global bag, for a balloon that travels between worlds with the cat.
 */
function makeBalloon(color, o = {}, keep = false) {
  const g = new THREE.Group(), balloon = group(o.x ?? 0, o.y ?? 1.4, o.z ?? 0, g);
  const m = mat(color, { roughness: 0.35 }, keep);
  mesh(G.sphere(0.22, 14, 12), m, { sy: 1.15, parent: balloon });
  mesh(G.cone(0.05, 0.08, 6), m, { y: -0.26, rx: PI, shadow: 'none', parent: balloon });   // the knot
  const string = group(0, 0, 0, g); noInk(mesh(G.cyl(0.006, 0.006, 1, 4), mat(0xf0ece4, { roughness: 1 }, keep), { rx: PI / 2, shadow: 'none', parent: string }));
  const rest = balloon.position.clone(), ph = rnd() * TAU, tip = V3(), w = V3();
  g.userData.balloon = balloon;
  g.userData.update = (dt, t) => {
    balloon.position.set(rest.x + sin(t * 0.9 + ph) * 0.06, rest.y + sin(t * 1.3 + ph) * 0.05, rest.z + cos(t * 0.7 + ph) * 0.06);
    balloon.rotation.z = sin(t * 0.8 + ph) * 0.08;
    tip.copy(balloon.position); tip.y -= 0.3;
    w.copy(tip); if (g.localToWorld) g.localToWorld(w); string.lookAt(w);   // lookAt wants world space, and the bunch may hang from a hand
    string.scale.set(1, 1, max(0.01, tip.length())); string.position.copy(tip).multiplyScalar(0.5);
  };
  return g;
}
/** A bunch of balloons for a seller to hold: several makeBalloon()s fanned out above one point. */
function makeBalloonBunch(colors) {
  const g = new THREE.Group(), parts = [];
  colors.forEach((c, i) => { const a = i / colors.length * TAU, b = makeBalloon(c, { x: cos(a) * 0.32, y: 1.25 + (i % 2) * 0.3, z: sin(a) * 0.32 }); g.add(b); parts.push(b); });
  g.userData.update = (dt, t) => { for (const b of parts) b.userData.update(dt, t); };
  return g;
}
/** A wicker basket of fruit for a market stall keeper to hold up. */
function makeFruitBasket() {
  const g = new THREE.Group(), wicker = mat(0xb8894a, { roughness: 0.95 });
  mesh(G.cyl(0.1, 0.08, 0.11, 12), wicker, { y: 0.055, parent: g });
  for (const [c, x, z, s] of [[0xd62839, -0.04, 0.02, 1], [0xf2c744, 0.03, -0.03, 0.9], [0x8bc34a, 0.0, 0.04, 1], [0xd62839, 0.045, 0.02, 0.85]]) mesh(G.sphere(0.045 * s, 8, 6), mat(c, { roughness: 0.6 }), { x, y: 0.12, z, shadow: 'none', parent: g });
  return g;
}
/** A tied bunch of flowers, paper-wrapped, for a market stall keeper to hold up. */
function makeFlowerBouquet() {
  const g = new THREE.Group(), wrap = mat(0xd9c9a8, { roughness: 0.9 });
  mesh(G.cyl(0.05, 0.075, 0.2, 10), wrap, { y: 0.1, parent: g });
  mesh(G.torus(0.06, 0.012, 5, 12), mat(0x8a3a3a, { roughness: 0.7 }), { y: 0.16, rx: PI / 2, shadow: 'none', parent: g });
  for (const [hue, x, z, h] of [[0.0, 0, 0, 0.32], [0.14, -0.045, 0.03, 0.28], [0.58, 0.04, -0.02, 0.30], [0.9, -0.02, -0.045, 0.26], [0.08, 0.045, 0.03, 0.29]]) mesh(G.sphere(0.045, 8, 6), mat(new THREE.Color().setHSL(hue, 0.75, 0.6), { roughness: 0.65 }), { x, y: h, z, shadow: 'none', parent: g });
  return g;
}
/** A wooden tray of meat pies, golden-domed with a lattice top, for a market stall keeper to hold up. */
function makePieTray() {
  const g = new THREE.Group(), wood = mat(0x8a5a32, { roughness: 0.9, map: TEX.planks(24, 24) }), crust = mat(0xc98a3f, { roughness: 0.75 });
  mesh(G.box(0.24, 0.02, 0.16), wood, { y: 0.01, parent: g });
  for (const [x, z] of [[-0.07, -0.035], [0.07, -0.035], [0, 0.04]]) {
    mesh(G.cyl(0.05, 0.055, 0.03, 12), crust, { x, y: 0.035, z, parent: g });
    mesh(G.sphere(0.05, 10, 7), crust, { x, y: 0.055, z, sy: 0.55, shadow: 'none', parent: g });
    for (const [dx, dz] of [[-0.02, 0], [0.02, 0], [0, -0.02], [0, 0.02]]) mesh(G.box(0.008, 0.01, 0.045), mat(0xa8722f, { roughness: 0.8 }), { x: x + dx, y: 0.07, z: z + dz, ry: dx ? PI / 2 : 0, shadow: 'none', parent: g });
  }
  return g;
}
/** A stack of cheese wheels on a board, waxed rinds cut to show the pale flesh inside, for a market stall keeper to hold up. */
function makeCheeseWheel() {
  const g = new THREE.Group(), board = mat(0x8a5a32, { roughness: 0.9, map: TEX.planks(24, 24) });
  mesh(G.box(0.24, 0.02, 0.16), board, { y: 0.01, parent: g });
  for (const [x, z, r, h, rind, y] of [[-0.06, 0, 0.08, 0.05, 0xd68a3a, 0.045], [0.06, -0.02, 0.06, 0.04, 0xc9b040, 0.04], [0.02, 0.045, 0.05, 0.035, 0xd68a3a, 0.0375]]) {
    mesh(G.cyl(r, r, h, 16), mat(rind, { roughness: 0.7 }), { x, y, z, parent: g });
    mesh(G.cyl(r * 0.94, r * 0.94, h * 0.35, 16), mat(0xf2e2a8, { roughness: 0.85 }), { x, y: y + h / 2 - h * 0.35 / 2, z, parent: g });
  }
  return g;
}
/** A tied bundle of folded newspapers, for a newsboy to hold up to the street. */
function makeNewspaperBundle() {
  const g = new THREE.Group(), paper = mat(0xe8e2d0, { roughness: 0.95 });
  for (let i = 0; i < 6; i++) mesh(G.box(0.17, 0.012, 0.12), paper, { y: i * 0.013, ry: (i % 2) * 0.1 - 0.05, z: (i % 3 - 1) * 0.006, parent: g });
  mesh(G.cyl(0.006, 0.006, 0.17, 6), mat(0x8a3a3a, { roughness: 0.7 }), { y: 0.04, rz: PI / 2, parent: g });
  mesh(G.cyl(0.006, 0.006, 0.12, 6), mat(0x8a3a3a, { roughness: 0.7 }), { y: 0.04, rx: PI / 2, parent: g });
  return g;
}
/** A brass hand bell with a turned wooden handle, for a town crier to ring overhead. */
function makeTownBell() {
  const g = new THREE.Group(), brass = mat(0xc9a84a, { metalness: 0.6, roughness: 0.3 }), wood = mat(0x6a4426, { roughness: 0.85 });
  mesh(G.cyl(0.004, 0.012, 0.09, 8), wood, { y: 0.045, parent: g });                                      // handle, narrow at the top where the hand closes round it
  mesh(G.cyl(0.055, 0.02, 0.11, 14), brass, { y: -0.055, parent: g });                                    // the bell itself, flared skirt
  mesh(G.sphere(0.018, 10, 8), brass, { y: -0.01, shadow: 'none', parent: g });                           // domed crown where the handle meets the bell
  mesh(G.sphere(0.014, 8, 6), mat(0x8a7a4a, { metalness: 0.5, roughness: 0.4 }), { y: -0.1, shadow: 'none', parent: g });   // the clapper, just visible below the skirt
  return g;
}
/** A bootblack's shine box: a low wooden stand with a curved foot rest on top, a tin of polish and a brush left lying on the lid. Sits on the ground beside a kneeling bootblack. */
function makeShineBox() {
  const g = new THREE.Group(), wood = mat(0x6a4426, { roughness: 0.9, map: TEX.planks(20, 20) }), dark = mat(0x3a2414, { roughness: 0.85 });
  mesh(G.box(0.3, 0.16, 0.22), wood, { y: 0.08, parent: g });
  mesh(G.box(0.3, 0.02, 0.22), dark, { y: 0.17, parent: g });
  mesh(G.box(0.22, 0.03, 0.05), dark, { y: 0.21, z: 0.03, rx: 0.05, parent: g });   // the curved foot rest a boot goes up on
  mesh(G.cyl(0.035, 0.035, 0.025, 12), mat(0x2a2a2a, { roughness: 0.5, metalness: 0.3 }), { x: -0.08, y: 0.195, z: -0.03, parent: g });   // tin of polish
  mesh(G.cyl(0.012, 0.012, 0.14, 8), mat(0x8a5a32, { roughness: 0.8 }), { x: 0.06, y: 0.185, z: 0.02, rz: PI / 2, ry: 0.3, parent: g });   // brush handle
  mesh(G.box(0.05, 0.02, 0.05), mat(0x2a1a10, { roughness: 0.95 }), { x: 0.12, y: 0.185, z: 0.03, parent: g });   // brush bristles
  return g;
}
/** A fiddle case lying open on the ground beside a busker: a felt-lined tray with a raised rim at each end and a few coins tossed in. */
function makeFiddleCase() {
  const g = new THREE.Group(), shellM = mat(0x241a14, { roughness: 0.85 }), feltM = mat(0x5a1f28, { roughness: 0.95 }), goldM = mat(0xd4af37, { metalness: 0.7, roughness: 0.35 });
  mesh(G.box(0.6, 0.05, 0.22), shellM, { y: 0.025, parent: g });                                                 // the base tray, flat on the cobbles
  mesh(G.box(0.54, 0.015, 0.16), feltM, { y: 0.05, shadow: 'none', parent: g });                                 // felt lining
  for (const s of [-1, 1]) mesh(G.box(0.03, 0.08, 0.22), shellM, { x: s * 0.3, y: 0.06, parent: g });             // raised rim at each end
  for (const [cx, cz] of [[0.1, 0.03], [-0.08, -0.04], [0.18, -0.03]]) mesh(G.cyl(0.028, 0.028, 0.006, 10), goldM, { x: cx, y: 0.058, z: cz, rx: PI / 2, shadow: 'none', parent: g });   // a few coins
  return g;
}
/** A barrel organ on its own single folding leg, five brass pipes ranked along the top and a crank
    that turns on its own clock, for a street organ grinder to stand beside and wind. Free-standing —
    not held — so it gets its own `userData.update` rather than following a hand. */
function makeBarrelOrgan() {
  const g = new THREE.Group();
  const wood = mat(0x6a4426, { roughness: 0.75, map: TEX.planks(20, 28) }), trim = mat(0xc9a84a, { metalness: 0.55, roughness: 0.35 });
  const panel = mat(0xaa1f2a, { roughness: 0.6 }), dark = mat(0x2a1a10, { roughness: 0.85 });
  mesh(G.box(0.46, 0.5, 0.3), wood, { y: 0.78, parent: g });                                             // the cabinet
  mesh(G.box(0.47, 0.03, 0.31), trim, { y: 1.015, shadow: 'none', parent: g });                          // top trim band
  mesh(G.box(0.47, 0.03, 0.31), trim, { y: 0.545, shadow: 'none', parent: g });                          // bottom trim band
  mesh(G.box(0.28, 0.3, 0.02), panel, { y: 0.78, z: 0.16, parent: g });                                  // the painted front panel
  const heights = [0.18, 0.26, 0.32, 0.26, 0.18];
  for (let i = 0; i < heights.length; i++) { const h = heights[i]; mesh(G.cyl(0.035, 0.035, h, 10), trim, { x: -0.16 + i * 0.08, y: 1.03 + h / 2, parent: g }); }   // the pipes
  mesh(G.cyl(0.032, 0.026, 0.76, 8), dark, { y: 0.39, z: 0.12, rx: 0.12, parent: g });                   // the single folding leg
  mesh(G.cyl(0.05, 0.05, 0.03, 10), dark, { y: 0.01, z: 0.21, parent: g });                               // its foot
  mesh(G.cyl(0.018, 0.018, 0.14, 8), trim, { x: 0.16, y: 0.78, rz: PI / 2, shadow: 'none', parent: g });  // the axle stub
  const crank = group(0.23, 0.78, 0, g);
  mesh(G.cyl(0.013, 0.013, 0.09, 8), trim, { z: 0.045, rx: PI / 2, shadow: 'none', parent: crank });      // the crank arm, out from the axle
  mesh(G.cyl(0.022, 0.022, 0.05, 8), dark, { z: 0.09, rz: PI / 2, shadow: 'none', parent: crank });       // the handle grip, parallel to the axle
  g.userData.update = (dt, t) => { crank.rotation.x = t * 3.4; };
  return g;
}
/** A cast-iron cauldron of fudge on three squat legs, filled almost to the rim with a glossy brown
    surface, for a candy-maker to stand beside and stir. Free-standing — not held — and fully static
    (the spoon doing the stirring lives on the stirrer's own hand, not here), so it needs no
    `userData.update` of its own. */
function makeCauldron() {
  const g = new THREE.Group();
  const iron = mat(0x2a2a2a, { roughness: 0.55, metalness: 0.4 }), fudge = mat(0x5a3015, { roughness: 0.3, metalness: 0.05 });
  mesh(G.cyl(0.32, 0.24, 0.4, 20), iron, { y: 0.22, parent: g });                                  // the pot, narrower at the foot than the rim
  mesh(G.torus(0.32, 0.025, 6, 20), iron, { y: 0.41, rx: PI / 2, shadow: 'none', parent: g });      // lip around the rim
  mesh(G.cyl(0.29, 0.29, 0.02, 20), fudge, { y: 0.405, shadow: 'none', parent: g });                // the fudge itself, just below the rim
  for (const a of [0, 2.09, 4.19]) mesh(G.cyl(0.02, 0.025, 0.2, 8), iron, { x: cos(a) * 0.22, y: 0.1, z: sin(a) * 0.22, rz: 0.3, parent: g });   // three squat legs
  for (const s of [-1, 1]) mesh(G.torus(0.04, 0.012, 6, 10), iron, { x: s * 0.33, y: 0.3, ry: PI / 2, shadow: 'none', parent: g });   // a handle ring each side
  return g;
}
/** A squat steel coolant vat, built on the fudge cauldron's own shape, with a glowing cyan-green
    surface near the rim and a hazard-yellow ring painted around the belly in place of handles. Free-
    standing, fully static, same reasoning as the cauldron above. */
function makeCoolantVat() {
  const g = new THREE.Group();
  const steel = mat(0x5a6470, { metalness: 0.75, roughness: 0.35 }), dark = mat(0x2a2f38, { roughness: 0.6, metalness: 0.5 });
  mesh(G.cyl(0.32, 0.26, 0.4, 20), steel, { y: 0.22, parent: g });                                  // the tank, narrower at the foot than the rim
  mesh(G.torus(0.32, 0.025, 6, 20), dark, { y: 0.41, rx: PI / 2, shadow: 'none', parent: g });       // lip around the rim
  mesh(G.cyl(0.29, 0.29, 0.02, 20), glowMat(0x4ade80, 1.1), { y: 0.405, shadow: 'none', parent: g }); // the coolant itself, glowing just below the rim
  for (const a of [0, 2.09, 4.19]) mesh(G.cyl(0.02, 0.025, 0.2, 8), steel, { x: cos(a) * 0.22, y: 0.1, z: sin(a) * 0.22, rz: 0.3, parent: g });   // three squat legs
  mesh(G.torus(0.27, 0.025, 6, 20), mat(0xffb020, { roughness: 0.6 }), { y: 0.3, rx: PI / 2, shadow: 'none', parent: g });   // hazard-yellow band around the belly
  mesh(G.cyl(0.03, 0.035, 0.1, 8), dark, { x: 0.3, y: 0.14, rz: PI / 2, parent: g });                 // a stubby drain valve low on one side
  return g;
}
/** A sunken coolant runoff pool, the vat's own glowing cyan-green surface at full size instead of
    knee-high, ringed by a raised steel lip with a hazard-yellow band and six squat bollards standing
    in for the pond-reed ring `makePond()`/`makeGlowPond()` plant around their own water. Lives on the
    world directly (not free-standing, since it has to sit at the caller's own ground height), with a
    slow pulse on the glow the same `userData.update` trick `makeGlowPond()` already uses in place of
    that function's own scrolling water texture — nothing here scrolls, so a plain pulse reads as well
    against a flat factory floor without implying a current that isn't there. */
function makeCoolantPool(game, x, z, rad, r = rnd) {
  const y0 = game.physics.ground0(x, z), g = group(x, y0, z, game.world);
  const steel = mat(0x4a525c, { metalness: 0.7, roughness: 0.4 }), dark = mat(0x22262e, { roughness: 0.55, metalness: 0.5 });
  const liquid = glowMat(0x4ade80, 1.0);
  mesh(G.cyl(rad, rad, 0.06, 28), liquid, { y: 0.02, shadow: 'receive', parent: g });
  mesh(G.cyl(rad + 0.4, rad + 0.5, 0.12, 28), dark, { y: -0.02, shadow: 'receive', parent: g });        // raised steel lip
  mesh(G.torus(rad + 0.42, 0.04, 6, 28), mat(0xffb020, { roughness: 0.6 }), { y: 0.05, rx: PI / 2, shadow: 'none', parent: g });   // hazard-yellow band
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, bx = cos(a) * (rad + 0.55), bz = sin(a) * (rad + 0.55);
    mesh(G.cyl(0.07, 0.08, 0.3, 10), steel, { x: bx, y: 0.15, z: bz, parent: g });                       // a squat bollard
    mesh(G.cyl(0.085, 0.085, 0.03, 10), mat(0xffb020, { roughness: 0.6 }), { x: bx, y: 0.3, z: bz, shadow: 'none', parent: g }); }   // its hazard cap
  const pipeA = r() * TAU, px = cos(pipeA) * (rad + 0.3), pz = sin(pipeA) * (rad + 0.3);
  mesh(G.cyl(0.09, 0.09, 0.7, 10), steel, { x: px, y: 0.35, z: pz, rx: PI / 2 - 0.4, parent: g });        // a short runoff pipe feeding the pool
  g.userData.light = pointLight(0x4ade80, 9, 9, 0, 0.6, 0, g);
  g.userData.update = (dt, t) => { const k = 0.9 + sin(t * 1.6) * 0.3; liquid.emissiveIntensity = k; g.userData.light.intensity = 7 + sin(t * 1.6) * 2; };
  return g;
}
/** A black iron cauldron of simmering potion, built on the fudge cauldron's own shape, with a glowing
    violet-green surface in place of fudge and a pair of dried herb bundles tied to the rim in place of
    handle rings. Free-standing, fully static, same reasoning as the cauldron above. */
function makeWitchCauldron() {
  const g = new THREE.Group();
  const iron = mat(0x1f1f24, { roughness: 0.6, metalness: 0.35 }), herb = mat(0x5a6a3a, { roughness: 0.9 });
  mesh(G.cyl(0.32, 0.24, 0.4, 20), iron, { y: 0.22, parent: g });                                  // the pot, narrower at the foot than the rim
  mesh(G.torus(0.32, 0.025, 6, 20), iron, { y: 0.41, rx: PI / 2, shadow: 'none', parent: g });      // lip around the rim
  mesh(G.cyl(0.29, 0.29, 0.02, 20), glowMat(0x9a5fd6, 0.9), { y: 0.405, shadow: 'none', parent: g }); // the potion itself, glowing just below the rim
  for (const a of [0, 2.09, 4.19]) mesh(G.cyl(0.02, 0.025, 0.2, 8), iron, { x: cos(a) * 0.22, y: 0.1, z: sin(a) * 0.22, rz: 0.3, parent: g });   // three squat legs
  for (const s of [-1, 1]) {
    mesh(G.cone(0.035, 0.16, 6), herb, { x: s * 0.33, y: 0.32, z: 0.05, rx: 0.3, ry: s * 0.4, parent: g });   // a dried herb bundle each side, tucked under the rim
  }
  return g;
}
/** A copper kettle of hot cocoa, built on the fudge cauldron's own shape, with a matte dark-brown
    surface in place of fudge, a trio of small marshmallows bobbing on top in place of handle rings,
    and a little ring of glowing embers tucked under the foot for warmth. Free-standing, fully static,
    same reasoning as the cauldron above. */
function makeCocoaCauldron() {
  const g = new THREE.Group();
  const copper = mat(0xb8793f, { roughness: 0.4, metalness: 0.7 }), cocoa = mat(0x3b2415, { roughness: 0.35 }), mallow = mat(0xfff8ea, { roughness: 0.85 });
  mesh(G.cyl(0.32, 0.24, 0.4, 20), copper, { y: 0.22, parent: g });                                 // the pot, narrower at the foot than the rim
  mesh(G.torus(0.32, 0.025, 6, 20), copper, { y: 0.41, rx: PI / 2, shadow: 'none', parent: g });     // lip around the rim
  mesh(G.cyl(0.29, 0.29, 0.02, 20), cocoa, { y: 0.405, shadow: 'none', parent: g });                 // the cocoa itself, just below the rim
  for (const a of [0, 2.09, 4.19]) mesh(G.cyl(0.02, 0.025, 0.2, 8), copper, { x: cos(a) * 0.22, y: 0.1, z: sin(a) * 0.22, rz: 0.3, parent: g });   // three squat legs
  for (const [mx, mz] of [[0.1, 0.08], [-0.12, 0.02], [0.02, -0.14]]) mesh(G.sphere(0.035, 8, 6), mallow, { x: mx, y: 0.41, z: mz, parent: g });   // marshmallows bobbing on the surface
  mesh(G.torus(0.2, 0.02, 6, 16), glowMat(0xff8a3a, 1.3), { y: 0.015, rx: PI / 2, shadow: 'none', parent: g });   // a ring of embers glowing under the foot
  return g;
}
/** A galvanised tin washtub of hot soapy water, built on the fudge cauldron's own shape, with a pale
    grey-blue suds surface in place of fudge, a scatter of foam bubbles dotted across the top in place
    of handle rings, and a ribbed scrub-board leaning against the rim. Free-standing, fully static,
    same reasoning as the cauldron above. */
function makeLaundryBoiler() {
  const g = new THREE.Group();
  const tin = mat(0x9aa4ac, { roughness: 0.5, metalness: 0.5 }), suds = mat(0xc8d2d8, { roughness: 0.3, metalness: 0.05 }), wood = mat(0x6a4a30, { roughness: 0.85 }), rib = mat(0x4a3220, { roughness: 0.8 }), foam = mat(0xf0f4f6, { roughness: 0.9 });
  mesh(G.cyl(0.32, 0.24, 0.4, 20), tin, { y: 0.22, parent: g });                                  // the tub, narrower at the foot than the rim
  mesh(G.torus(0.32, 0.025, 6, 20), tin, { y: 0.41, rx: PI / 2, shadow: 'none', parent: g });      // lip around the rim
  mesh(G.cyl(0.29, 0.29, 0.02, 20), suds, { y: 0.405, shadow: 'none', parent: g });                // the soapy water itself, just below the rim
  for (const a of [0, 2.09, 4.19]) mesh(G.cyl(0.02, 0.025, 0.2, 8), tin, { x: cos(a) * 0.22, y: 0.1, z: sin(a) * 0.22, rz: 0.3, parent: g });   // three squat legs
  for (const [fx2, fz2, fs] of [[0.1, 0.1, 0.03], [-0.14, 0.04, 0.025], [0.02, -0.16, 0.028], [-0.06, -0.08, 0.022]]) mesh(G.sphere(fs, 7, 5), foam, { x: fx2, y: 0.41, z: fz2, parent: g });   // a scatter of suds bubbles on the surface
  const board = group(0.36, 0.1, 0, g); board.rotation.z = 0.55;                                  // a ribbed scrub-board leaning against the rim
  mesh(G.box(0.03, 0.42, 0.26), wood, { y: 0.21, parent: board });
  for (let i = 0; i < 6; i++) mesh(G.box(0.032, 0.03, 0.24), rib, { y: 0.05 + i * 0.065, parent: board });   // washboard ribs
  return g;
}
/** A potter's kick-wheel: a squat stone pedestal, a wooden wheel-head that spins on its own clock,
    and a lump of clay riding on top. Free-standing, not held — the spin gets its own `userData.update`
    (the same split `makeBarrelOrgan()`'s crank already uses), and the clay's own height is the
    `Potter` controller's to drive frame by frame, so the mesh is handed back as `userData.clay` with
    `userData.clayBaseY` marking the wheel-head's own top surface, the pin point the clay never moves
    off of as it grows and shrinks back. */
function makePotterWheel() {
  const g = new THREE.Group();
  const stone = mat(0x8c867a, { roughness: 0.9 }), wood = mat(0x6a4426, { roughness: 0.8 });
  mesh(G.cyl(0.2, 0.25, 0.42, 14), stone, { y: 0.21, parent: g });                 // the pedestal
  mesh(G.cyl(0.04, 0.05, 0.06, 10), wood, { y: 0.45, parent: g });                 // the hub, a short stub up to the wheel-head
  const disc = group(0, 0.48, 0, g);
  mesh(G.cyl(0.3, 0.3, 0.025, 20), wood, { parent: disc });                        // the wheel-head
  const clay = mesh(G.cyl(0.09, 0.12, 1, 14), mat(0xb5693a, { roughness: 0.92 }), { y: 0.1, parent: disc });   // unit-height cylinder: the Potter controller scales/repositions it every frame so the base stays pinned to the wheel-head while the top grows up
  g.userData.disc = disc; g.userData.clay = clay; g.userData.clayBaseY = 0.013;
  g.userData.update = (dt, t) => { disc.rotation.y = t * 2.6; };
  return g;
}
/** A chandler's dipping frame: two posts holding a crossbar over a copper vat of melted wax, three
    thin wicks hanging from the bar. Free-standing, not held — the `Chandler` controller's to dip and
    thicken frame by frame (the same split `makePotterWheel()`'s own clay already uses between the
    wheel's autonomous spin and the pot's controller-driven growth), so the whole hanging group comes
    back as `userData.rod` with `userData.taperMeshes` the three candles themselves (their shared
    material in `taperMeshes[0].material`, since all three thicken together) and `userData.barY` the
    bar's own rest height, the pin point the rod only ever drops below as it dips. */
function makeChandlerFrame() {
  const g = new THREE.Group();
  const wood = mat(0x5a4328, { roughness: 0.85 }), copper = mat(0x8a5a34, { roughness: 0.4, metalness: 0.6 }), waxSurf = mat(0xd9b35c, { roughness: 0.35, metalness: 0.05 });
  const barY = 0.95;
  for (const px of [-0.26, 0.26]) mesh(G.box(0.045, barY, 0.045), wood, { x: px, y: barY / 2, parent: g });   // the two posts
  mesh(G.box(0.58, 0.045, 0.045), wood, { y: barY, parent: g });                 // the crossbar
  mesh(G.cyl(0.24, 0.19, 0.32, 16), copper, { y: 0.16, parent: g });             // the vat
  mesh(G.cyl(0.215, 0.215, 0.02, 16), waxSurf, { y: 0.315, shadow: 'none', parent: g });   // the wax, just under the rim
  const rod = group(0, barY, 0, g);
  const wickM = mat(0x4a3a2a, { roughness: 0.9 });
  const taperMeshes = [];
  for (const tx of [-0.14, 0, 0.14]) taperMeshes.push(noInk(mesh(G.cyl(0.022, 0.022, 0.46, 8), wickM, { x: tx, y: -0.23, parent: rod })));   // unit-radius cylinders: the Chandler controller scales x/z wider every dip while the pin (the bar) never moves
  g.userData.rod = rod; g.userData.taperMeshes = taperMeshes; g.userData.barY = barY;
  return g;
}
/** A glassblower's pipe rest: two short iron uprights holding a horizontal rail over a glowing bed of
    embers, with the blowpipe itself resting across it — a plain iron rod ending in a bare glass
    gather. Free-standing, not held, the same split `makePotterWheel()`'s wheel and clay already use:
    the rail and ember bed are static, while the pipe (`userData.pipe`, a small group so the
    `Glassblower` controller can tip it) and the gather (`userData.bulb`, a unit-radius sphere the
    controller scales up as it grows and recolours when a piece is finished) are handed back by name. */
function makeGlassblowStand() {
  const g = new THREE.Group();
  const iron = mat(0x2e2a26, { metalness: 0.5, roughness: 0.45 }), ember = mat(0xff6a1a, { roughness: 0.55, emissive: 0xff5500, emissiveIntensity: 1.0 });
  const barY = 0.95;
  for (const px of [-0.22, 0.22]) mesh(G.box(0.045, barY, 0.045), iron, { x: px, y: barY / 2, parent: g });   // the two uprights
  mesh(G.box(0.5, 0.045, 0.045), iron, { y: barY, parent: g });                 // the rail
  mesh(G.cyl(0.18, 0.22, 0.12, 14), mat(0x2a1c16, { roughness: 0.9 }), { y: 0.06, parent: g });   // the cold ash bed
  mesh(G.cyl(0.14, 0.16, 0.02, 14), ember, { y: 0.12, shadow: 'none', parent: g });                // the embers themselves, glowing
  const pipe = group(0, barY, 0, g);
  mesh(G.cyl(0.018, 0.018, 0.9, 8), iron, { rx: PI / 2, z: 0.05, parent: pipe });                  // the rod, lying along local z, resting on the rail
  const bulb = mesh(G.sphere(1, 14, 10), mat(0xff8a3a, { roughness: 0.3, emissive: 0xff5500, emissiveIntensity: 1.2 }), { z: 0.38, parent: pipe });   // unit sphere: the Glassblower controller scales it up as the gather grows
  g.userData.pipe = pipe; g.userData.bulb = bulb; g.userData.emberMat = ember;
  return g;
}
/** A tall case clock: a wooden case with a round painted dial behind a glass hood (two fixed hands —
    close enough for a prop nobody reads the exact time off) and a lower glass door over a pendulum on
    a rod that swings back and forth on its own, `userData.update` ticking it every frame regardless of
    whatever the `Clockmaker` controller parked beside it is doing — the same split `makePotterWheel()`'s
    own disc spin already uses between a fixture's autonomous motion and a controller's own separate
    business. Free-standing, not held. */
function makeGrandfatherClock() {
  const g = new THREE.Group();
  const wood = mat(0x4a3322, { roughness: 0.6 }), trim = mat(0x6a4a2e, { roughness: 0.55 }),
        brass = mat(0xc9a227, { metalness: 0.6, roughness: 0.35 }), faceM = mat(0xf0e6d2, { roughness: 0.5 }),
        glass = mat(0xbcd8e0, { roughness: 0.1, transparent: true, opacity: 0.3 }), handM = mat(0x2a2420, { roughness: 0.6 });
  mesh(G.box(0.5, 1.9, 0.32), wood, { y: 0.95, parent: g });                    // the case
  mesh(G.box(0.58, 0.07, 0.4), trim, { y: 1.935, parent: g });                  // cap
  mesh(G.box(0.58, 0.07, 0.4), trim, { y: 0.035, parent: g });                  // plinth
  const dial = group(0, 1.58, 0.165, g);
  mesh(G.cyl(0.19, 0.19, 0.02, 20), faceM, { rx: PI / 2, parent: dial });                           // the painted face
  mesh(G.torus(0.19, 0.015, 6, 20), brass, { parent: dial });                                       // its brass bezel
  const hourHand = group(0, 0, 0.013, dial); hourHand.rotation.z = 0.9;
  mesh(G.box(0.014, 0.1, 0.01), handM, { y: 0.05, parent: hourHand });
  const minHand = group(0, 0, 0.014, dial); minHand.rotation.z = -1.6;
  mesh(G.box(0.01, 0.15, 0.01), handM, { y: 0.075, parent: minHand });
  mesh(G.box(0.4, 0.5, 0.02), glass, { y: 1.58, z: 0.167, shadow: 'none', parent: g });              // hood glass, over the dial
  mesh(G.box(0.36, 0.95, 0.02), glass, { y: 0.78, z: 0.167, shadow: 'none', parent: g });            // the lower door's own glass pane
  const pend = group(0, 1.25, 0.12, g);                                                              // pivots near the door's own top
  mesh(G.cyl(0.006, 0.006, 0.75, 6), brass, { y: -0.37, parent: pend });                             // the rod
  mesh(G.cyl(0.09, 0.09, 0.03, 16), brass, { y: -0.74, rx: PI / 2, parent: pend });                  // the bob
  g.userData.update = (dt, t) => { pend.rotation.z = sin(t * 1.6) * 0.2; };
  return g;
}
/** A steel chowder pot, built on the fudge cauldron's own shape, with a creamy pale surface in place
    of fudge, a scatter of shell chips and a parsley fleck dotted across the top in place of handle
    rings, and a basket of crackers leaning against the rim. Free-standing, fully static, same
    reasoning as the cauldron above. */
function makeChowderPot() {
  const g = new THREE.Group();
  const steel = mat(0x8a8f95, { roughness: 0.45, metalness: 0.55 }), chowder = mat(0xe9dcb8, { roughness: 0.3, metalness: 0.05 }), shell = mat(0xd8cab0, { roughness: 0.75 }), herb = mat(0x4a6a34, { roughness: 0.9 }), basket = mat(0x8a6a3a, { roughness: 0.85 }), cracker = mat(0xe8c88a, { roughness: 0.7 });
  mesh(G.cyl(0.32, 0.24, 0.4, 20), steel, { y: 0.22, parent: g });                                 // the pot, narrower at the foot than the rim
  mesh(G.torus(0.32, 0.025, 6, 20), steel, { y: 0.41, rx: PI / 2, shadow: 'none', parent: g });     // lip around the rim
  mesh(G.cyl(0.29, 0.29, 0.02, 20), chowder, { y: 0.405, shadow: 'none', parent: g });              // the chowder itself, just below the rim
  for (const a of [0, 2.09, 4.19]) mesh(G.cyl(0.02, 0.025, 0.2, 8), steel, { x: cos(a) * 0.22, y: 0.1, z: sin(a) * 0.22, rz: 0.3, parent: g });   // three squat legs
  for (const [sx, sz, sa] of [[0.11, 0.07, 0.3], [-0.13, 0.03, 1.1]]) mesh(G.sphere(0.045, 8, 5), shell, { x: sx, y: 0.415, z: sz, ry: sa, sy: 0.4, parent: g });   // a shell chip or two bobbing on the surface
  for (const [fx2, fz2] of [[0.02, -0.14], [-0.04, -0.09]]) mesh(G.sphere(0.012, 6, 5), herb, { x: fx2, y: 0.415, z: fz2, parent: g });   // a parsley fleck
  const bk = group(0.34, 0, -0.08, g);                                                             // a basket of crackers leaning against the rim
  mesh(G.cyl(0.07, 0.06, 0.1, 10), basket, { y: 0.05, parent: bk });
  for (const [cx3, cz3] of [[0, 0], [0.025, 0.02], [-0.02, -0.015]]) mesh(G.box(0.06, 0.012, 0.06), cracker, { x: cx3, y: 0.1, z: cz3, ry: cx3 * 3, parent: bk });
  return g;
}
/** An enamel pot of chili, built on the fudge cauldron's own shape, with a deep red-brown surface in
    place of fudge, a scatter of corn kernels and kidney beans dotted across the top in place of
    handle rings, and a stack of three bowls leaning against the rim. Free-standing, fully static,
    same reasoning as the cauldron above. */
function makeChiliPot() {
  const g = new THREE.Group();
  const enamel = mat(0xb33a3a, { roughness: 0.35, metalness: 0.15 }), chili = mat(0x5a2416, { roughness: 0.35 }), corn = mat(0xe8c84a, { roughness: 0.6 }), bean = mat(0x3a2418, { roughness: 0.7 }), bowl = mat(0xf2ece0, { roughness: 0.4 });
  mesh(G.cyl(0.32, 0.24, 0.4, 20), enamel, { y: 0.22, parent: g });                                 // the pot, narrower at the foot than the rim
  mesh(G.torus(0.32, 0.025, 6, 20), enamel, { y: 0.41, rx: PI / 2, shadow: 'none', parent: g });     // lip around the rim
  mesh(G.cyl(0.29, 0.29, 0.02, 20), chili, { y: 0.405, shadow: 'none', parent: g });                // the chili itself, just below the rim
  for (const a of [0, 2.09, 4.19]) mesh(G.cyl(0.02, 0.025, 0.2, 8), enamel, { x: cos(a) * 0.22, y: 0.1, z: sin(a) * 0.22, rz: 0.3, parent: g });   // three squat legs
  for (const [kx, kz] of [[0.1, 0.06], [-0.08, 0.1], [0.04, -0.12], [-0.1, -0.05]]) mesh(G.box(0.02, 0.012, 0.012), corn, { x: kx, y: 0.415, z: kz, ry: kx * 3, parent: g });   // corn kernels
  for (const [bx2, bz2] of [[-0.12, 0.08], [0.08, -0.08], [0.0, 0.12]]) mesh(G.sphere(0.018, 7, 5), bean, { x: bx2, y: 0.415, z: bz2, sy: 0.75, parent: g });   // kidney beans
  const stack = group(0.34, 0, -0.06, g);                                                          // a stack of three bowls leaning against the rim
  for (let i = 0; i < 3; i++) mesh(G.cyl(0.1 - i * 0.004, 0.06, 0.05, 14), bowl, { y: 0.03 + i * 0.045, parent: stack });
  return g;
}
/** A small brass table lamp, bell-shaded, for the yard sale table below. */
function makeOldLamp() {
  const g = new THREE.Group(), brass = mat(0xc9a84a, { metalness: 0.5, roughness: 0.4 }), shade = mat(0xe8dcc0, { roughness: 0.85 });
  mesh(G.cyl(0.045, 0.05, 0.015, 12), brass, { y: 0.0075, parent: g });                          // base
  mesh(G.cyl(0.01, 0.014, 0.12, 8), brass, { y: 0.075, parent: g });                              // stem
  mesh(G.cyl(0.055, 0.075, 0.09, 12), shade, { y: 0.19, parent: g });                               // the shade
  mesh(G.sphere(0.018, 8, 6), glowMat(0xfff3c4, 0.7), { y: 0.15, shadow: 'none', parent: g });     // bulb glowing faintly inside
  return g;
}
/** A yard sale table: a trestle table with a chipped teapot, a stack of old books, a leaning picture frame,
    a small brass lamp and a crate of odds and ends, plus a cardboard box of more junk left on the ground
    beside it. No seller minding it — just the table, propped against the fence that borders every lawn. */
function makeYardSaleTable() {
  const g = new THREE.Group(), topY = 0.72, wood = mat(0x8a6a42, { roughness: 0.9, map: TEX.planks(22, 18) }), leg = mat(0x5a4428, { roughness: 0.85 });
  mesh(G.box(1.0, 0.04, 0.6), wood, { y: topY, shadow: 'both', parent: g });
  for (const [lx, lz] of [[-0.44, -0.24], [0.44, -0.24], [-0.44, 0.24], [0.44, 0.24]]) mesh(G.cyl(0.02, 0.024, topY - 0.02, 8), leg, { x: lx, y: (topY - 0.02) / 2, z: lz, parent: g });
  // a stack of three old books, each a slightly different colour and size, slumping a little off-true
  const bookColors = [0x6a3a3a, 0x3a5a6a, 0x4a6a3a];
  for (let i = 0; i < 3; i++) mesh(G.box(0.16 - i * 0.01, 0.035, 0.12 - i * 0.008), mat(bookColors[i], { roughness: 0.8 }), { x: -0.32, y: topY + 0.02 + 0.0175 + i * 0.035, z: -0.12, ry: (i - 1) * 0.08, parent: g });
  // a chipped teapot, lid slightly askew
  const pot = mat(0xcfc3a8, { roughness: 0.6 });
  mesh(G.sphere(0.07, 12, 8), pot, { x: 0.05, y: topY + 0.02 + 0.06, z: 0.1, sy: 0.82, parent: g });
  mesh(G.cyl(0.028, 0.024, 0.025, 10), pot, { x: 0.05, y: topY + 0.02 + 0.115, z: 0.1, ry: 0.3, parent: g });
  mesh(G.cyl(0.016, 0.01, 0.1, 8), pot, { x: 0.12, y: topY + 0.02 + 0.075, z: 0.08, rz: PI / 2.4, parent: g });   // spout
  noInk(mesh(G.torus(0.035, 0.009, 6, 10), pot, { x: -0.02, y: topY + 0.02 + 0.06, z: 0.1, ry: PI / 2, parent: g }));   // handle
  // a picture frame, propped up leaning against the far edge of the table
  mesh(G.box(0.22, 0.28, 0.018), mat(0x3a2a18, { roughness: 0.8 }), { x: 0.28, y: topY + 0.02 + 0.13, z: -0.26, rx: -0.3, parent: g });
  mesh(G.box(0.17, 0.22, 0.004), mat(0xdcd3bd, { roughness: 0.9 }), { x: 0.28, y: topY + 0.02 + 0.135, z: -0.249, rx: -0.3, parent: g });
  // the brass lamp, standing between the books and the teapot
  const lamp = makeOldLamp(); lamp.position.set(-0.1, topY + 0.02, -0.02); g.add(lamp);
  // a shallow wooden crate of odds and ends
  mesh(G.box(0.22, 0.1, 0.16), leg, { x: -0.1, y: topY + 0.02 + 0.05, z: 0.18, parent: g });
  for (const [cx, cz, c] of [[-0.04, 0.16, 0x8a3a3a], [-0.14, 0.2, 0x3a6a8a], [-0.1, 0.1, 0xd9c9a8]]) mesh(G.sphere(0.03, 6, 5), mat(c, { roughness: 0.7 }), { x: cx, y: topY + 0.02 + 0.105, z: cz, shadow: 'none', parent: g });
  // a cardboard box of further junk, left on the ground by the near-side leg
  const card = mat(0xc9a86a, { roughness: 0.95 });
  mesh(G.box(0.34, 0.26, 0.3), card, { x: -0.5, y: 0.13, z: 0.4, ry: -0.12, shadow: 'both', parent: g });
  mesh(G.box(0.34, 0.03, 0.3), mat(0xb08a52, { roughness: 0.95 }), { x: -0.5, y: 0.265, z: 0.4, ry: -0.12, shadow: 'none', parent: g });
  return g;
}
/** A small table-tennis table: a green top edged white with a centre line down its own length and a
 *  low net strung on two short posts across the middle, dividing it into two ends. Shrunk from the
 *  real rules' own footprint the same way every other table prop in this game already is, for
 *  readability rather than realism. Faces along z at rest — the two ends sit at z = ±halfLen — so `ry`
 *  turns the whole table, net included, together. No `update`: nothing on it moves on its own. */
function makePingPongTable() {
  const g = new THREE.Group(), topY = 0.76, halfLen = 0.8, halfWid = 0.46, netH = 0.16;
  const green = mat(0x1e6b4a, { roughness: 0.55 }), white = mat(0xf2f2f2, { roughness: 0.6 }),
    legM = mat(0x2a2a2a, { roughness: 0.7, metalness: 0.3 }), netM = mat(0x1a1a1a, { roughness: 0.9, transparent: true, opacity: 0.75 }), postM = mat(0xc9c9c9, { metalness: 0.5, roughness: 0.4 });
  mesh(G.box(halfWid * 2, 0.04, halfLen * 2), green, { y: topY, shadow: 'both', parent: g });
  mesh(G.box(0.025, 0.002, halfLen * 2 - 0.04), white, { y: topY + 0.021, shadow: 'none', parent: g });   // centre line, lengthwise
  for (const lx of [-halfWid + 0.025, halfWid - 0.025]) mesh(G.box(0.03, 0.002, halfLen * 2 - 0.04), white, { x: lx, y: topY + 0.021, shadow: 'none', parent: g });   // side lines
  for (const [lx, lz] of [[-halfWid + 0.06, -halfLen + 0.06], [halfWid - 0.06, -halfLen + 0.06], [-halfWid + 0.06, halfLen - 0.06], [halfWid - 0.06, halfLen - 0.06]]) mesh(G.cyl(0.025, 0.03, topY - 0.02, 8), legM, { x: lx, y: (topY - 0.02) / 2, z: lz, parent: g });
  for (const lx of [-halfWid, halfWid]) mesh(G.cyl(0.012, 0.012, netH + 0.04, 6), postM, { x: lx, y: topY + (netH + 0.04) / 2 - 0.02, shadow: 'none', parent: g });
  mesh(G.box(halfWid * 2 + 0.03, netH, 0.012), netM, { y: topY + netH / 2, shadow: 'none', parent: g });
  return g;
}
/** A glass jar of striped peppermints with a red lid, for a candy stall keeper to hold up. */
function makeCandyJar() {
  const g = new THREE.Group(), glass = mat(0xf0f8ff, { roughness: 0.15, transparent: true, opacity: 0.35 });
  mesh(G.cyl(0.09, 0.1, 0.2, 14), glass, { y: 0.1, parent: g });
  const drops = [[0xff3355, 0.03, 0.03, 0.05], [0xffffff, -0.04, 0.02, 0.08], [0xff8fab, 0.02, -0.045, 0.11], [0xffd54a, -0.02, 0.04, 0.06], [0xffffff, 0.045, -0.01, 0.09],
    [0xff3355, -0.045, -0.02, 0.13], [0xffd54a, 0.01, 0.05, 0.14], [0xff8fab, -0.01, -0.05, 0.16], [0xffffff, 0.04, 0.03, 0.15], [0xff3355, -0.03, -0.03, 0.10]];
  for (const [c, x, z, y] of drops) mesh(G.sphere(0.028, 8, 6), mat(c, { roughness: 0.5 }), { x, y, z, shadow: 'none', parent: g });
  mesh(G.cyl(0.1, 0.1, 0.03, 14), mat(0xd62839, { roughness: 0.5 }), { y: 0.215, parent: g });
  mesh(G.sphere(0.025, 8, 6), mat(0xd62839, { roughness: 0.5 }), { y: 0.25, shadow: 'none', parent: g });
  return g;
}
/** A wooden tray of toffee apples: glossy dark-red shells on pale sticks, for a market stall keeper to hold up. */
function makeToffeeApples() {
  const g = new THREE.Group(), wood = mat(0x8a5a32, { roughness: 0.9, map: TEX.planks(20, 14) }), toffee = mat(0x7a1710, { roughness: 0.25, metalness: 0.05 }), stick = mat(0xd9c9a8, { roughness: 0.85 });
  mesh(G.box(0.26, 0.02, 0.16), wood, { y: 0.01, parent: g });
  for (const [x, z] of [[-0.08, -0.03], [0.07, -0.025], [-0.015, 0.04], [0.065, 0.04]]) {
    mesh(G.sphere(0.055, 10, 8), toffee, { x, y: 0.075, z, shadow: 'none', parent: g });
    mesh(G.cyl(0.006, 0.006, 0.09, 6), stick, { x, y: 0.165, z, parent: g });
  }
  return g;
}
/** A wooden tray of three sample faces — flattened pink/peach/cream cheeks with triangle ears, dot eyes and thin whisker lines — for a face painter to hold up and show passers-by. */
function makeFacePaintBoard() {
  const g = new THREE.Group(), wood = mat(0x8a5a32, { roughness: 0.9, map: TEX.planks(20, 14) }), whisker = mat(0x2a2a2a, { roughness: 0.8 });
  mesh(G.box(0.3, 0.02, 0.17), wood, { y: 0.01, parent: g });
  for (const [x, skin] of [[-0.09, 0xffd9b3], [0, 0xffc9d6], [0.09, 0xfff0c2]]) {
    const cheek = mat(skin, { roughness: 0.6 });
    mesh(G.sphere(0.04, 10, 8), cheek, { x, y: 0.04, sy: 0.5, shadow: 'none', parent: g });
    for (const s of [-1, 1]) mesh(G.cone(0.016, 0.03, 6), cheek, { x: x + s * 0.03, y: 0.05, rz: s * 0.6, shadow: 'none', parent: g });
    for (const s of [-1, 1]) mesh(G.sphere(0.005, 6, 5), mat(0x1a1a1a), { x: x + s * 0.013, y: 0.044, z: 0.028, shadow: 'none', parent: g });
    mesh(G.sphere(0.006, 6, 5), mat(0xd62839, { roughness: 0.5 }), { x, y: 0.033, z: 0.032, shadow: 'none', parent: g });
    for (const s of [-1, 1]) for (const wy of [-0.012, 0, 0.012]) noInk(mesh(G.cyl(0.0025, 0.0025, 0.045, 4), whisker, { x: x + s * 0.045, y: 0.03 + wy, z: 0.03, ry: PI / 2, rz: s * 0.18, shadow: 'none', parent: g }));
  }
  return g;
}
/** A fortune teller's crystal ball: a glowing glass sphere cradled in a small brass ring on a turned base, for her to hold up in one hand. */
function makeCrystalBall() {
  const g = new THREE.Group(), brass = mat(0xc9a84a, { metalness: 0.6, roughness: 0.3 });
  mesh(G.cyl(0.075, 0.09, 0.025, 14), brass, { y: 0.0125, parent: g });                                                 // base
  noInk(mesh(G.torus(0.07, 0.01, 6, 16), brass, { y: 0.08, rx: PI / 2, parent: g }));                                   // ring cradle
  mesh(G.sphere(0.085, 16, 12), glowMat(0x9a5adf, 0.55, { transparent: true, opacity: 0.82 }), { y: 0.14, shadow: 'none', parent: g });
  return g;
}
/**
 * A small wooden sand timer: two turned caps joined by three struts, a glass bulb top and bottom
 * meeting at a narrow waist, with a cone of sand in each that the caller scales to show the level —
 * the top one shrinking toward its own fixed apex at the waist as it drains, the bottom one growing
 * up from its own fixed floor as it fills. Returns `{ group, topSand, botSand }`; `group` never moves
 * on its own, the caller scales `topSand`/`botSand` on the world clock.
 */
function makeHourglass() {
  const g = new THREE.Group(), wood = mat(0x8a5a32, { roughness: 0.8 });
  const glass = mat(0xeaf6ff, { roughness: 0.12, transparent: true, opacity: 0.32 });
  const sandM = mat(0xd9b36a, { roughness: 0.9 });
  const Hb = 0.105, Rb = 0.065;
  mesh(G.cyl(Rb + 0.015, Rb + 0.015, 0.02, 14), wood, { y: Hb + 0.01, parent: g });                  // top cap
  mesh(G.cyl(Rb + 0.015, Rb + 0.015, 0.02, 14), wood, { y: -Hb - 0.01, parent: g });                  // bottom cap
  for (let i = 0; i < 3; i++) { const a = i / 3 * TAU, sx = cos(a) * (Rb + 0.01), sz = sin(a) * (Rb + 0.01);
    mesh(G.cyl(0.011, 0.011, Hb * 2 + 0.02, 6), wood, { x: sx, z: sz, parent: g }); }                 // three corner struts
  noInk(mesh(G.torus(0.02, 0.008, 5, 10), wood, { rx: PI / 2, shadow: 'none', parent: g }));          // the waist collar
  mesh(G.cone(Rb, Hb, 14), glass, { y: Hb / 2, rx: PI, shadow: 'none', parent: g });                  // top glass bulb (apex at the waist)
  mesh(G.cone(Rb, Hb, 14), glass, { y: -Hb / 2, shadow: 'none', parent: g });                         // bottom glass bulb (apex at the waist)
  const topSand = group(0, 0, 0, g);                                                                  // pivot at the waist: shrinks toward it
  mesh(G.cone(Rb * 0.88, Hb, 10), sandM, { y: Hb / 2, rx: PI, shadow: 'none', parent: topSand });
  const botSand = group(0, -Hb, 0, g);                                                                // pivot at the floor: grows up from it
  mesh(G.cone(Rb * 0.88, Hb, 10), sandM, { y: Hb / 2, shadow: 'none', parent: botSand });
  return { group: g, topSand, botSand };
}
/**
 * A snow globe: a turned wood base and collar, a glass dome over a tiny snow-dusted pine on a round
 * floor, and a handful of loose snow flecks drifting inside. `g.userData.update` settles the flecks
 * down onto the floor over `SETTLE` seconds, then lifts them back into a drifting swirl the instant
 * the cycle wraps past `PERIOD` — the caller's own cue to give the globe a shake right as the flecks
 * lift, same clock, same wrap, so the two never need to pass state to each other. Returns
 * `{ group, PERIOD, SETTLE }`; the caller pushes nothing extra beyond `g.userData.update` itself (or
 * lets `place()` do it), the flecks already animate off the world clock `t` alone. `r` is drawn once,
 * for each fleck's own fixed resting spot — the same way `makeGumballMachine`'s own `r` scatters its
 * gumballs — never the shared `rnd()`.
 */
function makeSnowGlobe(r) {
  const g = new THREE.Group();
  const wood = mat(0x5a3a28, { roughness: 0.85 }), Rb = 0.075, Hb = 0.035, Rg = 0.08;
  mesh(G.cyl(Rb, Rb + 0.012, Hb, 16), wood, { y: Hb / 2, shadow: 'both', parent: g });                       // turned base
  mesh(G.cyl(Rb * 0.68, Rb * 0.68, 0.012, 16), mat(0x3a2418, { roughness: 0.8 }), { y: Hb + 0.006, shadow: 'none', parent: g }); // dark collar the glass sits in
  const scene = group(0, Hb, 0, g);                                                                          // the little scene inside — fixed to the base, never moves on its own
  mesh(G.cyl(Rg * 0.9, Rg * 0.9, 0.01, 16), mat(0xf4f8fb, { roughness: 0.9 }), { y: 0.005, shadow: 'none', parent: scene }); // snowy floor
  mesh(G.cyl(0.007, 0.009, 0.02, 8), mat(0x4a3323, { roughness: 1 }), { y: 0.02, shadow: 'none', parent: scene });           // tiny trunk
  mesh(G.cone(0.03, 0.045, 10), mat(0x1f5a2a, { roughness: 0.95 }), { y: 0.0525, shadow: 'none', parent: scene });           // tiny pine
  mesh(G.cone(0.017, 0.018, 10), mat(0xf4f7fb, { roughness: 0.9 }), { y: 0.069, shadow: 'none', parent: scene });            // its own dusting of snow
  const flecks = [];
  for (let i = 0; i < 9; i++) {
    const a = r() * TAU, cr = r.range(0.012, 0.03);
    const fl = mesh(G.sphere(0.006, 5, 4), mat(0xffffff, { roughness: 0.9 }), { x: cos(a) * cr, z: sin(a) * cr, shadow: 'none', parent: scene });
    flecks.push({ mesh: fl, x0: cos(a) * cr, z0: sin(a) * cr, restY: r.range(0.012, 0.02), lift: r.range(0.025, 0.045), swirl: r.range(0.006, 0.012), phase: r() * TAU });
  }
  mesh(G.sphere(Rg, 18, 14), mat(0xbfe3f5, { roughness: 0.1, transparent: true, opacity: 0.26 }), { y: Hb + Rg, shadow: 'none', parent: g });
  const PERIOD = 6, SETTLE = 4.2;
  g.userData.update = (dt, t) => {
    const ph = t % PERIOD, f = max(0, 1 - ph / SETTLE);
    for (const fl of flecks) {
      fl.mesh.position.y = fl.restY + fl.lift * f;
      fl.mesh.position.x = fl.x0 + cos(t * 1.4 + fl.phase) * fl.swirl * f;
      fl.mesh.position.z = fl.z0 + sin(t * 1.4 + fl.phase) * fl.swirl * f;
    }
  };
  return { group: g, PERIOD, SETTLE };
}
/** A single twisted balloon animal (a dog): a long glossy body, a head and ear-twists up front, four leg-twists and a curled tail-twist, all one colour, with a dark knot where it was tied off. Held up in a hand by whoever's showing it off. */
function makeBalloonAnimal(color) {
  const g = new THREE.Group(), m = mat(color, { roughness: 0.2, metalness: 0.05 });
  mesh(G.sphere(0.07, 12, 10), m, { y: 0.09, sx: 1.9, sz: 1.1, parent: g });                                            // the long twisted body
  mesh(G.sphere(0.045, 10, 8), m, { y: 0.1, z: 0.14, parent: g });                                                      // the head, twisted off the front
  mesh(G.sphere(0.018, 6, 5), m, { y: 0.14, z: 0.17, x: 0.03, parent: g });                                             // left ear-twist
  mesh(G.sphere(0.018, 6, 5), m, { y: 0.14, z: 0.17, x: -0.03, parent: g });                                            // right ear-twist
  for (const [lx, lz] of [[0.09, 0.08], [0.09, -0.08], [-0.09, 0.08], [-0.09, -0.08]])
    mesh(G.cyl(0.015, 0.02, 0.09, 6), m, { x: lx, y: 0.045, z: lz, parent: g });                                        // four leg-twists
  noInk(mesh(G.torus(0.035, 0.014, 5, 10), m, { y: 0.09, z: -0.14, rx: PI / 2, parent: g }));                           // the curled tail-twist
  mesh(G.sphere(0.02, 6, 5), mat(0x2a2a2a, { roughness: 0.7 }), { y: 0.06, z: -0.17, shadow: 'none', parent: g });      // the knot where it was tied off
  return g;
}
/** A free-standing coin-op gumball machine: a red cabinet, a glass globe packed with gumballs, a chrome collar and cap. */
function makeGumballMachine(r) {
  const g = new THREE.Group();
  const cabM = mat(0xd62839, { roughness: 0.55, metalness: 0.1 }), chromeM = mat(0xd8dde0, { metalness: 0.75, roughness: 0.25 }), glass = mat(0xeaf6ff, { roughness: 0.1, transparent: true, opacity: 0.3 });
  mesh(G.box(0.4, 0.5, 0.32), cabM, { y: 0.25, shadow: 'both', parent: g });                                  // the coin cabinet
  mesh(G.box(0.14, 0.09, 0.02), mat(0x1a1a1a, { roughness: 0.6 }), { y: 0.33, z: 0.16, parent: g });          // coin slot plate
  mesh(G.box(0.03, 0.02, 0.008), chromeM, { y: 0.335, z: 0.165, shadow: 'none', parent: g });                  // the slot itself
  mesh(G.cyl(0.035, 0.035, 0.05, 10), chromeM, { x: 0.22, y: 0.22, rz: PI / 2, parent: g });                   // crank boss
  mesh(G.cyl(0.015, 0.015, 0.14, 8), chromeM, { x: 0.26, y: 0.22, rz: PI / 2, parent: g });                    // crank handle
  mesh(G.box(0.16, 0.1, 0.03), mat(0x1a1a1a, { roughness: 0.7 }), { y: 0.07, z: 0.17, parent: g });            // the dark delivery tray
  mesh(G.cyl(0.3, 0.26, 0.07, 20), chromeM, { y: 0.535, parent: g });                                          // the collar the globe sits in
  const flavours = [0xff6fb5, 0x7fd7ff, 0xffd54a, 0x8bc34a, 0xff8a3d, 0xffffff];
  for (let i = 0; i < 46; i++) {
    const a = r() * TAU, cz = r.range(-1, 1) * 0.86, cr = sqrt(max(0, 1 - cz * cz)) * r.range(0.08, 0.95) * 0.27;
    mesh(G.sphere(0.052, 8, 6), mat(r.pick(flavours), { roughness: 0.4 }), { x: cos(a) * cr, y: 0.9 + cz * 0.27, z: sin(a) * cr, shadow: 'none', parent: g });
  }
  mesh(G.sphere(0.32, 20, 16), glass, { y: 0.9, shadow: 'none', parent: g });                                  // the glass globe, over the gumballs
  mesh(G.cyl(0.08, 0.1, 0.08, 14), chromeM, { y: 1.26, parent: g });                                           // the knob the globe twists off from
  mesh(G.sphere(0.055, 10, 8), chromeM, { y: 1.33, shadow: 'none', parent: g });
  return g;
}
/**
 * A saltwater-taffy puller: a candy-pink cabinet, a fixed hook on its left post and a motor-driven
 * crank arm on its right, a thick pastel strand looped between the two. The crank just spins in a full
 * circle on the world clock `t` — no scripted back-and-forth — so the loop stretches taut once a
 * revolution as the crank hook swings its farthest from the fixed one, then slackens into a fold as it
 * swings back close, the real machine's own pull-and-fold for free. `g.userData.update` turns the crank
 * and rebuilds the strand's own aim and length every frame from the two hook positions, both fixed in
 * this group's own local space — never off the shared `rnd()` or a world's own seeded `r()`, the same
 * caution every clock-driven prop in this file already takes.
 */
function makeTaffyMachine() {
  const g = new THREE.Group();
  const cab = mat(0xe879b0, { roughness: 0.55 });
  const deck = mat(0x8a94a0, { metalness: 0.5, roughness: 0.4 });
  const steel = mat(0x5a6470, { metalness: 0.6, roughness: 0.35 });
  const hookM = mat(0xc9ced4, { metalness: 0.65, roughness: 0.3 });
  const taffyM = mat(0xffd9ec, { roughness: 0.5 });
  mesh(G.box(0.7, 0.82, 0.34), cab, { y: 0.41, shadow: 'both', parent: g });
  mesh(G.box(0.76, 0.08, 0.4), deck, { y: 0.86, shadow: 'both', parent: g });

  const hy = 0.98, hx0 = -0.26, hz0 = 0, cx = 0.26, cz = 0, r = 0.16;
  mesh(G.cyl(0.03, 0.03, 0.2, 8), steel, { x: hx0, y: hy - 0.1, parent: g });                                  // fixed post, left
  mesh(G.torus(0.05, 0.016, 6, 12), hookM, { x: hx0, y: hy, rx: PI / 2, shadow: 'none', parent: g });          // its hook
  mesh(G.cyl(0.03, 0.03, 0.2, 8), steel, { x: cx, y: hy - 0.1, parent: g });                                   // motor post, right
  mesh(G.cyl(0.08, 0.08, 0.08, 10), steel, { x: cx, y: hy, rz: PI / 2, shadow: 'none', parent: g });           // motor housing

  const arm = group(cx, hy, cz, g);
  mesh(G.box(r + 0.03, 0.03, 0.03), steel, { x: r / 2, parent: arm });
  mesh(G.torus(0.045, 0.014, 6, 12), hookM, { x: r, rx: PI / 2, shadow: 'none', parent: arm });                // the crank's own hook

  const strandG = group(0, 0, 0, g);
  const strand = mesh(G.cyl(0.045, 0.045, 1, 10), taffyM, { rx: PI / 2, shadow: 'cast', parent: strandG });
  g.userData.update = (dt, t) => {
    const a = t * 2.1;
    arm.rotation.y = a;
    const tx = cx + cos(a) * r, tz = cz + sin(a) * r;
    strandG.position.set((tx + hx0) / 2, hy, (tz + hz0) / 2);
    strandG.lookAt(hx0, hy, hz0);
    strand.scale.y = max(Math.hypot(tx - hx0, tz - hz0), 0.05);
  };
  return g;
}
/**
 * A cookie tray: a low wooden board holding four plain round cookies, bare dough with no icing yet.
 * Used with `Icer` (55-npcs.js) — the controller flips each cookie's own dab of icing
 * (`userData.dabs`) visible one at a time as it works down the row, then hides all four at once to
 * start the next batch. Never baked with the rest of a world's static scenery (it is always added
 * straight to `game.world` from inside `Icer`'s own constructor, the same way `makeEasel()`'s own
 * daubs stay toggleable), so no `userData.keep` is needed on the dabs themselves.
 */
function makeCookieTray(n = 4) {
  const g = new THREE.Group();
  const legM = mat(0x6a4a2e, { roughness: 0.85 }), topM = mat(0x8a6038, { roughness: 0.82 });
  const boardM = mat(0xa87b48, { roughness: 0.85 });
  const doughM = mat(0xd9a66a, { roughness: 0.9 });
  const icingM = mat(0xfffdf7, { roughness: 0.35 });
  const counterH = 0.72, w = 0.16 + n * 0.22;
  for (const [lx, lz] of [[-w / 2 + 0.08, -0.1], [w / 2 - 0.08, -0.1], [-w / 2 + 0.08, 0.1], [w / 2 - 0.08, 0.1]])
    mesh(G.box(0.04, counterH, 0.04), legM, { x: lx, y: counterH / 2, z: lz, shadow: 'both', parent: g });
  mesh(G.box(w + 0.05, 0.04, 0.3), topM, { y: counterH, shadow: 'both', parent: g });   // the counter top
  mesh(G.box(w, 0.03, 0.26), boardM, { y: counterH + 0.035, shadow: 'both', parent: g });   // the tray itself, resting on the counter
  const dabs = [];
  for (let i = 0; i < n; i++) {
    const cx = -w / 2 + 0.16 + i * 0.22;
    mesh(G.cyl(0.09, 0.09, 0.025, 14), doughM, { x: cx, y: counterH + 0.065, shadow: 'none', parent: g });
    const dab = mesh(G.sphere(0.035, 8, 6), icingM, { x: cx, y: counterH + 0.085, sy: 0.4, shadow: 'none', parent: g });
    dab.visible = false;
    dabs.push(dab);
  }
  g.userData.dabs = dabs; g.userData.counterH = counterH; g.userData.w = w;
  return g;
}
/**
 * A butter churn: a tapered oak barrel banded in three iron hoops, a lid, and a plunger rod with a
 * T-handle that bobs up and down through the lid, over and over, on the world clock `t` alone — never
 * the shared `rnd()` or a world's own seeded `r()`, the same caution every clock-driven prop in this
 * file already takes. `g.userData.update` is the caller's to push into `U`.
 */
function makeButterChurn() {
  const g = new THREE.Group();
  const wood = mat(0x7a5230, { roughness: 0.82 });
  const hoop = mat(0x3a3a3e, { metalness: 0.5, roughness: 0.4 });
  const Rt = 0.15, Rb = 0.18, H = 0.52;
  mesh(G.cyl(Rt, Rb, H, 16), wood, { y: H / 2, shadow: 'both', parent: g });                                 // the barrel, narrower at the lid than the base
  mesh(G.cyl(Rt + 0.006, Rt + 0.006, 0.03, 16), wood, { y: H, shadow: 'both', parent: g });                  // the lid
  for (const hy of [0.08, H * 0.52, H - 0.05]) {
    const rr = Rb + (Rt - Rb) * (hy / H) + 0.008;
    noInk(mesh(G.torus(rr, 0.012, 6, 16), hoop, { y: hy, rx: PI / 2, parent: g }));                          // an iron hoop, sized to the barrel's own taper at that height
  }
  const restY = H + 0.2;
  const plunger = group(0, restY, 0, g);
  mesh(G.cyl(0.018, 0.018, 0.55, 8), wood, { y: -0.275, shadow: 'cast', parent: plunger });                  // the rod, reaching down through the lid into the cream
  mesh(G.box(0.26, 0.03, 0.03), wood, { shadow: 'cast', parent: plunger });                                  // the cross-handle
  mesh(G.sphere(0.025, 8, 6), wood, { x: 0.13, shadow: 'none', parent: plunger });
  mesh(G.sphere(0.025, 8, 6), wood, { x: -0.13, shadow: 'none', parent: plunger });
  g.userData.update = (dt, t) => { plunger.position.y = restY + sin(t * 2.3) * 0.075; };
  return g;
}
/**
 * A Newton's cradle: a steel-framed stand with five polished balls hanging in a row, touching at
 * rest. Only the two end balls ever swing — the middle three stay put and simply pass the knock
 * along, same as the real toy. The two support legs sit at x=±0.48 (`half`), well outside the swing
 * arc (`maxA` never pushes a ball past roughly ±0.37 m), so nothing clips as they go. Takes `game`
 * only to read `game.cat.group.position` for the occasional click; the click itself runs off the
 * world clock `t` on a fixed cycle, never the shared `rnd()` or a world's own seeded `r()`, the same
 * caution every clock-driven prop in this file already takes. `g.userData.update` is the caller's to
 * push into `U`.
 */
function makeNewtonsCradle(game, o = {}) {
  const g = new THREE.Group();
  const frameM = mat(o.frame ?? 0x3a3a40, { metalness: 0.5, roughness: 0.35 });
  const ballM = mat(o.ball ?? 0xd8dde0, { metalness: 0.88, roughness: 0.1 });
  const R = 0.055, half = 0.48, topY = 0.92, strLen = 0.3;
  mesh(G.box(half * 2 + 0.08, 0.03, 0.3), frameM, { y: 0.015, shadow: 'both', parent: g });                   // base plate
  const tube = (x1, y1, z1, x2, y2, z2, r = 0.022) => { const L = Math.hypot(x2 - x1, y2 - y1, z2 - z1), t = group((x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2, g); t.lookAt(x2, y2, z2); mesh(G.cyl(r, r, L, 8), frameM, { rx: PI / 2, parent: t }); };
  for (const s of [-1, 1]) tube(s * half, 0.03, 0, s * half, topY, 0);          // the two end legs, straight up outside the swing arc
  tube(-half, topY, 0, half, topY, 0);                                         // the top bar the strings hang from

  const pivots = [];
  for (let i = 0; i < 5; i++) {
    const bx = (i - 2) * (R * 2);
    const pivot = group(bx, topY, 0, g);
    mesh(G.cyl(0.006, 0.006, strLen, 4), frameM, { y: -strLen / 2, shadow: 'none', parent: pivot });
    mesh(G.sphere(R, 14, 10), ballM, { y: -strLen - R, shadow: 'both', parent: pivot });
    pivots.push(pivot);
  }

  const P = 0.85, maxA = 0.45;
  let lastHalf = -1;
  g.userData.update = (dt, t) => {
    const cyc = t % (2 * P), onLeft = cyc < P, phase = onLeft ? cyc : cyc - P;
    const swing = maxA * sin(PI * phase / P);
    pivots[0].rotation.z = onLeft ? -swing : 0;
    pivots[4].rotation.z = onLeft ? 0 : swing;
    const halfIdx = floor(t / P);
    if (halfIdx !== lastHalf) { lastHalf = halfIdx; const c = game.cat.group.position; if (dist2(g.position.x, g.position.z, c.x, c.z) < 64) SFX.click(); }
  };
  return g;
}
/**
 * A free-standing abacus on a single post, like a signpost: a dark wooden frame holds five rods, each
 * strung with five beads in its own colour. Four of each rod's beads sit touching in a stationary
 * cluster at the left; the fifth rides alone, sliding back and forth along the open stretch of the rod
 * — every row on its own phase, so the rows never move in lockstep. Driven by the world clock `t`
 * alone, never the shared `rnd()` or a world's own seeded `r()`, the same caution every clock-driven
 * prop in this file already takes. `g.userData.update` is the caller's to push into `U` (or let
 * `place()` do it).
 */
function makeAbacus() {
  const g = new THREE.Group();
  const post = mat(0x4a3324, { roughness: 0.82 });
  const standH = 0.78;
  mesh(G.box(0.16, 0.03, 0.16), post, { y: 0.015, shadow: 'receive', parent: g });                           // base plate
  mesh(G.box(0.07, standH, 0.07), post, { y: standH / 2, shadow: 'both', parent: g });                       // the post

  const W = 0.5, H = 0.4, rows = 5;
  const dark = mat(0x3a2a1a, { roughness: 0.75 });
  const frame = group(0, standH + 0.02, 0, g); frame.rotation.x = -0.15;                                     // tilts back slightly so the rows read from in front
  mesh(G.box(W + 0.07, H + 0.07, 0.025), dark, { shadow: 'both', parent: frame });                           // backboard
  mesh(G.box(W + 0.11, 0.035, 0.05), dark, { y: H / 2 + 0.03, shadow: 'both', parent: frame });               // top rail
  mesh(G.box(W + 0.11, 0.035, 0.05), dark, { y: -H / 2 - 0.03, shadow: 'both', parent: frame });              // bottom rail

  const rodM = mat(0x9aa0a8, { metalness: 0.4, roughness: 0.45 });
  const beadHues = [0xd62839, 0xf2c744, 0x3f6fd6, 0x5d9a44, 0xc08bf5];
  const R = 0.026, Whalf = W / 2 - 0.03, rowGap = (H - 0.1) / (rows - 1);
  const rods = [];
  for (let i = 0; i < rows; i++) {
    const ry = (H / 2 - 0.05) - i * rowGap;
    noInk(mesh(G.cyl(0.006, 0.006, W, 8), rodM, { y: ry, z: 0.02, rz: PI / 2, parent: frame }));
    const beadM = mat(beadHues[i], { roughness: 0.55 });
    for (let b = 0; b < 4; b++) mesh(G.sphere(R, 10, 8), beadM, { x: -Whalf + b * (R * 1.9), y: ry, z: 0.02, sy: 0.65, shadow: 'none', parent: frame });
    const active = mesh(G.sphere(R, 10, 8), beadM, { y: ry, z: 0.02, sy: 0.65, shadow: 'none', parent: frame });
    rods.push({ active, min: -Whalf + 4 * (R * 1.9) + R * 0.5, max: Whalf - R * 0.3, phase: i * 1.1 });
  }

  g.userData.update = (dt, t) => {
    for (const row of rods) {
      const k = (1 + sin(t * 0.8 + row.phase)) / 2;
      row.active.position.x = row.min + (row.max - row.min) * k;
    }
  };
  return g;
}
/**
 * A stone bird bath: a short pedestal flaring into a shallow round basin, a disc of water inset near
 * the rim. The water map is a *clone* of `TEX.water()` (the same `wmap` trick `makeLake()` already
 * uses in `62-props-nature.js`) rather than the shared cached instance the Victorian canal and every
 * pond in this game already drift via `.map.offset` — so this basin's own slow drift never nudges,
 * or gets nudged by, any other water surface sharing that one cached texture. `g.userData.rimY` and
 * `.rimR` hand the basin's own local top height and radius back to the caller, so anything perched
 * on the rim or sitting in the water can be placed without re-deriving the geometry by eye.
 */
function makeBirdBath(o = {}) {
  const g = new THREE.Group();
  const stone = mat(o.stone ?? 0x9a978c, { roughness: 0.92 });
  const baseH = 0.58, rimWallH = 0.1, rimR = 0.32;
  mesh(G.cyl(0.16, 0.19, 0.05, 14), stone, { y: 0.025, shadow: 'both', parent: g });                         // foot
  mesh(G.cyl(0.1, 0.13, baseH - 0.05, 12), stone, { y: baseH / 2 + 0.025, shadow: 'both', parent: g });      // pedestal
  mesh(G.cyl(rimR, 0.1, rimWallH, 16), stone, { y: baseH + rimWallH / 2, shadow: 'both', parent: g });       // the basin, flaring out from the post
  const rimY = baseH + rimWallH;
  noInk(mesh(G.torus(rimR - 0.018, 0.018, 6, 20), stone, { y: rimY, rx: PI / 2, parent: g }));               // the lip
  const wmap = TEX.water().clone(); wmap.needsUpdate = true; worldBag.track(wmap);
  const water = mat(0x3f8fac, { roughness: 0.18, metalness: 0.12, transparent: true, opacity: 0.88, emissive: 0x15404f, emissiveIntensity: 0.22, map: wmap });
  const wdisc = mesh(G.cyl(rimR - 0.05, rimR - 0.05, 0.02, 20), water, { y: rimY - 0.05, shadow: 'none', parent: g });
  g.userData.update = (dt) => { wdisc.material.map.offset.x += dt * 0.008; wdisc.material.map.offset.y += dt * 0.005; };
  g.userData.rimY = rimY; g.userData.rimR = rimR;
  return g;
}
/**
 * A wind-up metronome: a tapered wooden case (a four-sided frustum, the same `G.cyl(rt, rb, h, 4)`
 * trick `makeButterChurn()`'s own round barrel already uses, just with 4 sides instead of 16 so it
 * reads as a pyramid rather than a cone) with a thin pivoting arm sticking up out of its peak, a
 * fixed weight part-way up the arm. The arm rocks side to side on a plain cosine off the world clock
 * `t` alone — never the shared `rnd()` or a world's own seeded `r()`, the same caution every
 * clock-driven prop in this file already takes — and ticks once on every pass through each extreme
 * (a cosine's peaks land exactly on whole multiples of half its period, unlike `makeNewtonsCradle()`'s
 * own sine-based swing, so the half-period arithmetic there would have landed the click at the
 * *center* of the swing instead of the turn), gated by distance to the cat the same way
 * `makeNewtonsCradle()`'s own occasional click already is. Takes `game` only to read
 * `game.cat.group.position` for that gating. `g.userData.update` is the caller's to push into `U`
 * (or let `place()` do it).
 */
function makeMetronome(game, o = {}) {
  const g = new THREE.Group();
  const wood = mat(o.wood ?? 0x5a3a22, { roughness: 0.78 });
  const trim = mat(o.trim ?? 0xc9a24a, { metalness: 0.4, roughness: 0.4 });
  const H = 0.26, Rtop = 0.055, Rbot = 0.12;
  mesh(G.box(Rbot * 2 + 0.03, 0.02, Rbot * 2 + 0.03), wood, { y: 0.01, shadow: 'both', parent: g });          // plinth
  mesh(G.cyl(Rtop, Rbot, H, 4), wood, { y: 0.02 + H / 2, ry: PI / 4, shadow: 'both', parent: g });             // tapered case, 4 sides = a pyramid, not a cone
  noInk(mesh(G.torus(Rtop + 0.008, 0.006, 6, 4), trim, { y: 0.02 + H, ry: PI / 4, rx: PI / 2, parent: g }));   // brass trim ringing the slot the arm comes out of

  const pivot = group(0, 0.02 + H, 0, g);
  const armLen = 0.24;
  mesh(G.cyl(0.006, 0.01, armLen, 6), trim, { y: armLen / 2, shadow: 'cast', parent: pivot });                // the arm
  mesh(G.sphere(0.022, 10, 8), trim, { y: armLen * 0.6, shadow: 'none', parent: pivot });                     // the weight, fixed part-way up (real ones slide to change tempo; this one's set)
  mesh(G.sphere(0.009, 8, 6), wood, { y: armLen, shadow: 'none', parent: pivot });                             // a small dark tip at the top

  const P = o.period ?? 1.0, maxA = o.maxAngle ?? 0.32;
  let lastHalf = -1;
  g.userData.update = (dt, t) => {
    pivot.rotation.z = maxA * cos(t * TAU / P);
    const halfIdx = floor(t / (P / 2));
    if (halfIdx !== lastHalf) { lastHalf = halfIdx; const c = game.cat.group.position; if (dist2(g.position.x, g.position.z, c.x, c.z) < 64) SFX.click(); }
  };
  return g;
}
/**
 * A toy xylophone: six rainbow bars laid crosswise over two rubber rails on a wooden board, longest
 * (lowest-pitched) bar at one end, shortest at the other, same graduated scheme a real glockenspiel
 * uses. `g.userData.update` steps a short eight-note tune on a fixed cycle — whichever bar is "struck"
 * dips and tilts for an instant before springing back, and a soft chime plays each time the tune loops
 * back to its first note, gated by distance to the cat the same way `makeWindChime`'s own occasional
 * ring already is — driven by the world clock `t` alone, never the shared `rnd()` or a world's own
 * seeded `r()`, the same caution every clock-driven prop in this file already takes. `g.userData.update`
 * is the caller's to push into `U` (or let `place()` do it).
 */
function makeXylophone(game) {
  const g = new THREE.Group();
  const wood = mat(0x8a5a32, { roughness: 0.82 }), rail = mat(0xb9b2a6, { roughness: 0.9 });
  mesh(G.box(0.5, 0.025, 0.2), wood, { y: 0.0125, shadow: 'both', parent: g });
  for (const rz of [-0.07, 0.07]) noInk(mesh(G.cyl(0.012, 0.012, 0.48, 8), rail, { y: 0.025 + 0.012, z: rz, rz: PI / 2, parent: g }));
  const hues = [0xe0503c, 0xf2914a, 0xf2c744, 0x5d9a44, 0x3f6fd6, 0xc08bf5], N = hues.length, spacing = 0.082, baseY = 0.025 + 0.024;
  const bars = [];
  for (let i = 0; i < N; i++) {
    const bx = -(N - 1) / 2 * spacing + i * spacing, len = 0.23 - i * 0.02;
    const barM = mesh(G.box(0.05, 0.016, len), mat(hues[i], { roughness: 0.4 }), { x: bx, y: baseY, shadow: 'both', parent: g });
    bars.push(barM);
  }
  const PERIOD = 0.42, MELODY = [0, 2, 4, 5, 3, 1, 4, 2];
  let lastLoop = -1;
  g.userData.update = (dt, t) => {
    const noteIdx = floor(t / PERIOD), ph = (t - noteIdx * PERIOD) / PERIOD;
    const active = ((noteIdx % MELODY.length) + MELODY.length) % MELODY.length;
    const hitBar = MELODY[active], k = max(0, 1 - ph / 0.3);
    for (let i = 0; i < bars.length; i++) { const on = i === hitBar ? k : 0; bars[i].position.y = baseY - on * 0.012; bars[i].rotation.x = -on * 0.1; }
    const loop = floor(noteIdx / MELODY.length);
    if (loop !== lastLoop) { lastLoop = loop; const c = game.cat.group.position; if (dist2(g.position.x, g.position.z, c.x, c.z) < 100) SFX.musicbox(); }
  };
  return g;
}
/**
 * A dartboard: concentric coloured rings mounted on a waist-high post, built with the same stacked-
 * ring-of-short-cylinders trick the archery target's own straw boss (70-worlds.js) already uses — every
 * ring is a short cylinder standing on its rim rather than a flat plane, so it reads edge-on or face-on
 * from either side and there's no texture and no "which way does it face" to get wrong.
 * `g.userData.faceY` is the local height of the board's own face centre, there for anyone who wants it;
 * nobody currently reads it back — `DartsPlayer` (55-npcs.js) keeps its own target height off its
 * thrower's own rig instead, the same loose coupling `Archer` and its own straw boss already get away
 * with.
 */
function makeDartboard() {
  const g = new THREE.Group();
  const postH = 1.0;
  mesh(G.cyl(0.03, 0.035, postH, 8), mat(0x5b3d24, { roughness: 0.9 }), { y: postH / 2, shadow: 'both', parent: g });   // the post, planted in the ground
  const faceY = postH + 0.05;
  const ringSpecs = [[0.3, 0x2a1d12], [0.27, 0xf3ead6], [0.21, 0x2b2118], [0.16, 0x1e8a4a], [0.115, 0xc0392b], [0.07, 0x1e8a4a], [0.035, 0xc0392b]];
  ringSpecs.forEach(([rad, c], i) => mesh(G.cyl(rad, rad, 0.05 + i * 0.006, 20), mat(c, { roughness: i === 0 ? 0.9 : 0.6 }), { y: faceY, rx: PI / 2, shadow: i === 0 ? 'both' : 'none', parent: g }));
  g.userData.faceY = faceY;
  return g;
}
/**
 * A cornhole board: a slanted plywood ramp, flat at the low front edge (resting against a short lip)
 * and raised to about knee height at the back on two short legs, with a dark painted hole inset near
 * the raised end. The hole is a plain flat disc parented straight onto the board's own tilted face
 * mesh, so it inherits that tilt for free instead of needing its own trigonometry — the same trick
 * this file's own dartboard rings already get away with by standing on their post's own face rather
 * than a separately-computed one. The whole group is built centred on its own local origin (the lip
 * sits a little behind it, the raised back a little ahead), so one `place()` call and one matching
 * `game.physics.addBox()` at the same point cover it, same as the dartboard's post does. Nothing here
 * reads back `CornholeTosser`'s (55-npcs.js) own landing spots or vice versa — the usual loose
 * coupling `DartsPlayer` and its own board already get away with — so the two have to agree with
 * wherever this actually gets planted.
 */
function makeCornholeBoard() {
  const g = new THREE.Group();
  const W = 0.6, T = 0.045, L = 0.85, tilt = 0.4, shift = 0.39;
  const boardM = mat(0xc9a06a, { roughness: 0.75 }), legM = mat(0x8a6a42, { roughness: 0.82 }), holeM = mat(0x16110d, { roughness: 0.95 });
  mesh(G.box(W, 0.09, 0.03), boardM, { y: 0.045, z: -shift, shadow: 'both', parent: g });                                 // front lip, flush with the ground
  for (const sx of [-1, 1]) mesh(G.box(0.045, 0.46, 0.045), legM, { x: sx * (W / 2 - 0.06), y: 0.23, z: 0.33, shadow: 'both', parent: g });   // two back legs holding the raised end up
  const board = mesh(G.box(W, T, L), boardM, { y: 0.2762, z: -0.007, rx: -tilt, shadow: 'both', parent: g });
  mesh(G.cyl(0.085, 0.085, 0.01, 20), holeM, { y: T / 2 + 0.003, z: L / 2 - 0.2, shadow: 'none', parent: board });        // the hole, near the raised end
  return g;
}
/**
 * A practice golf hole: a shallow dark cup flush with the ground, a pale rim ring sitting right on
 * top of it (same "disc on the face it sits on" trick the cornhole board's own hole and the dartboard's
 * own rings already use for free tilt/levelling), and a thin flagstick rising from its centre with a
 * small triangular pennant. No physics box of its own — the cup is flush, and the stick is the usual
 * "thinner than it looks" case `noInk()` exists for, same as the swim flag's own pole; the caller adds
 * a small box around the stick itself the way the swim flag's own placement already does.
 */
function makeGolfHole(flagColor = 0xd62839) {
  const g = new THREE.Group();
  mesh(G.cyl(0.11, 0.11, 0.01, 16), mat(0x14130f, { roughness: 0.95 }), { y: 0.006, shadow: 'none', parent: g });         // the cup, flush with the sand
  mesh(G.torus(0.105, 0.012, 5, 16), mat(0xe8e4d8, { roughness: 0.6 }), { y: 0.012, rx: PI / 2, shadow: 'none', parent: g });   // its rim
  noInk(mesh(G.cyl(0.006, 0.006, 0.62, 5), mat(0xe8e4d8, { roughness: 0.6 }), { y: 0.31, shadow: 'none', parent: g }));   // the flagstick
  mesh(G.box(0.16, 0.1, 0.004), mat(flagColor, { roughness: 0.85 }), { x: 0.08, y: 0.55, shadow: 'none', parent: g });    // the pennant
  return g;
}
/**
 * A tabletop orrery: a short metal stand holding a glowing "sun" at the centre, with three arms of
 * different lengths swinging round it, closest arm fastest, same as the real thing. Each arm is a
 * fixed-length rod with one coloured planet on the end, and `g.userData.update` just adds that arm's
 * own fixed angular speed to its own pivot's `rotation.y` every frame, off `dt` alone — never the
 * shared `rnd()` or a world's own seeded `r()`, the same caution every clock-driven prop in this file
 * already takes, and the starting stagger between the three arms is a fixed third-of-a-turn apart
 * rather than a random draw for the same reason. `g.userData.update` is the caller's to push into `U`
 * (or let `place()` do it).
 */
function makeOrrery() {
  const g = new THREE.Group();
  const standM = mat(0x5a5a62, { metalness: 0.6, roughness: 0.35 });
  const armM = mat(0x8a929e, { metalness: 0.7, roughness: 0.3 });
  const standH = 0.82, hubY = standH + 0.07;
  mesh(G.cyl(0.16, 0.19, 0.03, 16), standM, { y: 0.015, shadow: 'both', parent: g });                       // base plate
  mesh(G.cyl(0.03, 0.035, standH, 10), standM, { y: standH / 2, shadow: 'both', parent: g });                // post
  mesh(G.sphere(0.07, 14, 10), glowMat(0xffcf4a, 0.9), { y: hubY, shadow: 'none', parent: g });              // the sun

  const planets = [
    { len: 0.22, hue: 0xc97a4a, r: 0.028, speed: 2.1 },
    { len: 0.34, hue: 0x4aa8d6, r: 0.036, speed: 1.3 },
    { len: 0.48, hue: 0xd8dde0, r: 0.044, speed: 0.8 },
  ];
  const arms = planets.map((p, i) => {
    const pivot = group(0, hubY, 0, g); pivot.rotation.y = i * (TAU / 3);
    mesh(G.cyl(0.01, 0.01, p.len, 8), armM, { x: p.len / 2, rz: PI / 2, shadow: 'none', parent: pivot });
    mesh(G.sphere(p.r, 12, 8), mat(p.hue, { roughness: 0.45 }), { x: p.len, shadow: 'both', parent: pivot });
    return { pivot, speed: p.speed };
  });
  g.userData.update = (dt) => { for (const a of arms) a.pivot.rotation.y += a.speed * dt; };
  return g;
}
/**
 * A small two-tone toy water gun — a boxy body, a round tank on top, a short barrel and a trigger
 * guard — sized to a child's fist, the same held-prop idiom `makeHourglass()` already set for a vendor
 * standing dead still with a prop built onto `hands[1]`. Returns `{ group, nozzle }`: `nozzle` is an
 * empty child group sitting right at the barrel's open end, local +x pointing the way the gun is
 * aimed, so a caller can hang a squirt of water off it without ever touching a world-space coordinate.
 */
function makeSquirtGun(bodyColor = 0x3dd6c4, tankColor = 0xffe066) {
  const g = new THREE.Group(), body = mat(bodyColor, { roughness: 0.35, metalness: 0.1 });
  const tank = mat(tankColor, { roughness: 0.2, metalness: 0.05, transparent: true, opacity: 0.85 });
  mesh(G.box(0.1, 0.07, 0.2), body, { parent: g });
  mesh(G.box(0.03, 0.1, 0.055), body, { y: -0.08, z: -0.05, rz: 0.12, shadow: 'none', parent: g });       // grip
  noInk(mesh(G.torus(0.028, 0.007, 5, 10), body, { y: -0.035, z: -0.01, shadow: 'none', parent: g }));    // trigger guard
  mesh(G.sphere(0.055, 10, 8), tank, { y: 0.02, z: -0.02, sy: 0.85, parent: g });                          // little water tank on top
  mesh(G.cyl(0.022, 0.025, 0.16, 8), body, { x: 0.14, rz: PI / 2, parent: g });                            // barrel
  const nozzle = group(0.22, 0, 0, g);
  return { group: g, nozzle };
}
/**
 * A small candy-striped carousel: a round floor, a striped canopy on a centre pole, and six gumdrop
 * seats on candy-cane poles round the rim. Returns { group, pivot } — `group` never moves, `pivot`
 * (the floor, pole, canopy and every seat, all one piece) is the caller's to spin on the world clock.
 */
function makeCarousel() {
  const g = new THREE.Group();
  const pivot = group(0, 0, 0, g);
  const stripe = mat(0xffffff, { roughness: 0.4, map: TEX.candyCane() });
  const poleMat = mat(0xc27b3a, { roughness: 0.85 }), trimMat = mat(0xd62839, { roughness: 0.5 });
  mesh(G.cyl(1.8, 1.8, 0.14, 24), stripe, { y: 0.07, shadow: 'both', parent: pivot });                       // the floor
  noInk(mesh(G.torus(1.8, 0.07, 6, 24), trimMat, { y: 0.14, parent: pivot }));                                // its rim
  mesh(G.cyl(0.09, 0.11, 2.4, 10), poleMat, { y: 1.34, shadow: 'both', parent: pivot });                      // the centre pole
  mesh(G.cone(1.5, 0.95, 16), stripe, { y: 2.54 + 0.475, shadow: 'both', parent: pivot });                    // the canopy
  noInk(mesh(G.torus(1.5, 0.05, 6, 16), trimMat, { y: 2.54, parent: pivot }));                                 // canopy base trim
  mesh(G.sphere(0.16, 10, 8), trimMat, { y: 2.54 + 0.95 + 0.1, shadow: 'none', parent: pivot });              // the finial
  const seatHues = [0xff6fb5, 0x7fd7ff, 0xffd54a, 0x8bc34a, 0xff8a3d, 0xc08bf5];
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * TAU, sx = cos(a) * 1.3, sz = sin(a) * 1.3;
    mesh(G.cyl(0.035, 0.035, 0.38, 8), stripe, { x: sx, y: 0.14 + 0.19, z: sz, shadow: 'none', parent: pivot });
    mesh(G.sphere(0.22, 12, 9), mat(seatHues[i], { roughness: 0.4 }), { x: sx, y: 0.14 + 0.38 + 0.12, z: sz, sy: 0.75, shadow: 'both', parent: pivot });
  }
  return { group: g, pivot };
}
/** A metal oil can with a spout and a handle, its cap glowing the same green as Robot City's CHARGE sign, for a street vendor to hold up. */
function makeOilCan() {
  const g = new THREE.Group(), tin = mat(0x3a4048, { metalness: 0.6, roughness: 0.4 });
  mesh(G.cyl(0.07, 0.075, 0.16, 12), tin, { y: 0.08, parent: g });
  mesh(G.cyl(0.05, 0.07, 0.03, 12), tin, { y: 0.175, parent: g });
  mesh(G.cyl(0.015, 0.022, 0.09, 8), tin, { x: 0.06, y: 0.21, z: 0.02, rz: -0.6, parent: g });
  mesh(G.torus(0.035, 0.008, 5, 10), tin, { x: -0.06, y: 0.13, ry: PI / 2, parent: g });
  mesh(G.cyl(0.06, 0.06, 0.005, 12), glowMat(0x4ade80, 1.2), { y: 0.192, shadow: 'none', parent: g });
  return g;
}
/** A paper cup of synth-coffee with a cyan sleeve band, steam wisps drifting off the brew, for a street vendor to hold up. */
function makeSynthCoffeeCup() {
  const g = new THREE.Group(), cup = mat(0xdfe6ec, { roughness: 0.6 }), band = mat(0x00e5ff, { metalness: 0.3, roughness: 0.4 }), brew = mat(0x2a1f18, { roughness: 0.6 });
  mesh(G.cyl(0.07, 0.055, 0.14, 12), cup, { y: 0.07, parent: g });
  mesh(G.cyl(0.072, 0.072, 0.02, 12), band, { y: 0.1, shadow: 'none', parent: g });
  mesh(G.cyl(0.06, 0.06, 0.015, 12), brew, { y: 0.145, shadow: 'none', parent: g });
  const wisps = [0.2, 0.28].map((y0) => { const s = glowSprite(0x00e5ff, 0.12, 0.3, g); s.position.set(0, y0, 0); return { s, y0, ph: rnd() * TAU }; });
  g.userData.update = (dt, t) => { for (const w of wisps) { const k = (sin(t * 0.6 + w.ph) + 1) / 2; w.s.position.set(sin(t * 0.9 + w.ph) * 0.02, w.y0 + k * 0.1, 0); w.s.material.opacity = 0.3 * (1 - k); } };
  return g;
}
/** A kick scooter: a low deck, two small wheels and a T-handlebar on a fork. Faces +z, standing in place. Each wheel is its own child group, not a direct mesh — same shape `makeBike()`'s own wheels use — so `userData.wheels` (two of them, rear then front) can be spun independently by whoever rides it, without disturbing the four existing "kid kneeling to fix it" call sites, which never look past the group `place()` already takes. */
function makeScooter(color = 0x2f6fd6) {
  const g = new THREE.Group(), frame = mat(color, { roughness: 0.4, metalness: 0.3 }), deckM = mat(0x2a2a2a, { roughness: 0.75 }), wheelM = mat(0x1e1a18, { roughness: 0.8 }), gripM = mat(0x3a3a3a, { roughness: 0.6 });
  mesh(G.box(0.16, 0.03, 0.56), deckM, { y: 0.1, z: -0.02, parent: g });
  const rearWheel = group(0, 0.065, -0.26, g); mesh(G.cyl(0.065, 0.065, 0.03, 12), wheelM, { rz: PI / 2, parent: rearWheel });
  const fork = group(0, 0, 0.26, g);
  const frontWheel = group(0, 0.065, 0, fork); mesh(G.cyl(0.065, 0.065, 0.03, 12), wheelM, { rz: PI / 2, parent: frontWheel });
  mesh(G.cyl(0.018, 0.018, 0.75, 6), frame, { y: 0.4, parent: fork });
  mesh(G.cyl(0.014, 0.014, 0.42, 6), frame, { y: 0.78, rz: PI / 2, parent: fork });
  for (const s of [-1, 1]) mesh(G.cyl(0.02, 0.02, 0.06, 8), gripM, { x: s * 0.2, y: 0.78, rz: PI / 2, parent: fork });
  g.userData.wheels = [rearWheel, frontWheel];
  return g;
}
/** A skateboard: a flat deck on two trucks of four wheels, lying on the ground. Faces +z. */
function makeSkateboard(color = 0xff6fb5) {
  const g = new THREE.Group(), deckM = mat(color, { roughness: 0.6 }), truckM = mat(0x8a8f96, { metalness: 0.6, roughness: 0.4 }), wheelM = mat(0xfff3b0, { roughness: 0.35 });
  mesh(G.box(0.19, 0.025, 0.74), deckM, { y: 0.145, parent: g });
  for (const z of [-0.26, 0.26]) {
    const truck = group(0, 0.065, z, g);
    mesh(G.box(0.2, 0.02, 0.04), truckM, { parent: truck });
    for (const x of [-0.095, 0.095]) mesh(G.cyl(0.045, 0.045, 0.03, 10), wheelM, { x, rz: PI / 2, parent: truck });
  }
  return g;
}
/** A stray tennis ball, dropped in the grass and left — the one that rolled under a hedge mid-fetch
 *  and nobody went back for. A felt-green sphere banded by two thin pale seam stripes (the same
 *  flattened-sphere-overlay trick the catch-game ball already uses for its own two panels), sat a
 *  little low as if settled into the lawn. Pure static scenery: no physics box, no `userData.update`,
 *  nothing to greet or look at — the same footing as a dropped wrench or a fallen pinecone, just
 *  something the cat walks past. Takes no random generator at all, so it costs no draw off either
 *  the shared global `rnd()` sequence or a world's own seeded `r()`. */
function makeTennisBall(color = 0xd6e94a) {
  const g = new THREE.Group(), rad = 0.1;
  mesh(G.sphere(rad, 14, 10), mat(color, { roughness: 1 }), { y: rad * 0.82, shadow: 'cast', parent: g });
  const seam = mat(0xf4f7ea, { roughness: 0.85 });
  mesh(G.sphere(rad * 1.01, 14, 8), seam, { y: rad * 0.82, sx: 0.22, shadow: 'none', parent: g });
  mesh(G.sphere(rad * 1.01, 14, 8), seam, { y: rad * 0.82, sz: 0.22, shadow: 'none', parent: g });
  return g;
}
/** A chimney sweep's besom: a long handle with a flared dark bristle head at one end, lying on the ground beside a small tied soot sack. Faces +z, bristle head at +z. */
function makeSweepBrush(color = 0x6b4a2e) {
  const g = new THREE.Group(), handleM = mat(color, { roughness: 0.75 }), bristleM = mat(0x241f1a, { roughness: 0.9 }), sackM = mat(0x3a3a3a, { roughness: 0.85 });
  mesh(G.cyl(0.022, 0.026, 0.92, 8), handleM, { y: 0.025, z: -0.14, rx: PI / 2, parent: g });
  mesh(G.cone(0.1, 0.3, 10), bristleM, { y: 0.07, z: 0.46, rx: -PI / 2, parent: g });
  mesh(G.sphere(0.12, 10, 8), sackM, { x: -0.3, y: 0.11, z: -0.32, parent: g });
  mesh(G.cyl(0.018, 0.018, 0.08, 8), sackM, { x: -0.3, y: 0.23, z: -0.32, parent: g });
  return g;
}
/** A shoeshine box: a low wooden crate with a cast-iron foot bracket on top, one boot left propped on the bracket, three polish tins lined along the side and a rag draped over the front edge. Faces +z, bracket and boot toward +z. */
function makeShoeshineBox(color = 0x5a4530) {
  const g = new THREE.Group();
  const woodM = mat(color, { roughness: 0.75 }), darkWoodM = mat(0x3a2c20, { roughness: 0.7 }), metalM = mat(0x2a2a2a, { roughness: 0.5, metalness: 0.35 });
  const leatherM = mat(0x241a14, { roughness: 0.6 }), soleM = mat(0x1a1410, { roughness: 0.8 });
  const tinA = mat(0x2a2018, { roughness: 0.55, metalness: 0.2 }), tinB = mat(0x7a3a1e, { roughness: 0.55, metalness: 0.2 });
  const ragM = mat(0xc9a86a, { roughness: 0.9, side: THREE.DoubleSide });
  mesh(G.box(0.42, 0.34, 0.32), woodM, { y: 0.17, shadow: 'both', parent: g });
  mesh(G.box(0.46, 0.04, 0.36), darkWoodM, { y: 0.36, shadow: 'both', parent: g });
  mesh(G.box(0.16, 0.05, 0.1), metalM, { y: 0.415, z: 0.1, shadow: 'both', parent: g });
  const boot = group(0, 0.415, 0.1, g); boot.rotation.y = 0.15;
  mesh(G.box(0.1, 0.09, 0.22), leatherM, { y: 0.085, z: 0.02, parent: boot });
  mesh(G.box(0.095, 0.11, 0.07), leatherM, { y: 0.14, z: -0.08, parent: boot });
  mesh(G.box(0.1, 0.02, 0.24), soleM, { y: 0.025, z: 0.02, parent: boot });
  mesh(G.cyl(0.035, 0.035, 0.05, 10), tinA, { x: -0.2, y: 0.395, z: -0.08, parent: g });
  mesh(G.cyl(0.035, 0.035, 0.05, 10), tinB, { x: -0.2, y: 0.395, z: 0, parent: g });
  mesh(G.cyl(0.035, 0.035, 0.05, 10), tinA, { x: -0.2, y: 0.395, z: 0.08, parent: g });
  mesh(G.box(0.14, 0.015, 0.1), ragM, { x: 0.12, y: 0.385, z: 0.16, ry: 0.3, parent: g });
  return g;
}
/** An apothecary's counter: a low wooden stand with a shallow stone mortar on top, filled with ground
    herb paste, flanked by two small corked bottles and a tied herb bundle. Free-standing, fully
    static. Faces +z. */
function makeApothecaryBench(color = 0x4a3526) {
  const g = new THREE.Group();
  const woodM = mat(color, { roughness: 0.8 }), topM = mat(0x5a4230, { roughness: 0.75 });
  const stoneM = mat(0x8a877e, { roughness: 0.75 }), pasteM = mat(0x5a6a3a, { roughness: 0.85 });
  const glassA = mat(0x6a8a5a, { roughness: 0.15, transparent: true, opacity: 0.55, metalness: 0.05 });
  const glassB = mat(0x8a6a4a, { roughness: 0.15, transparent: true, opacity: 0.55, metalness: 0.05 });
  const corkM = mat(0xc9a878, { roughness: 0.9 }), herbM = mat(0x6a7a48, { roughness: 0.9 });
  mesh(G.box(0.5, 0.32, 0.34), woodM, { y: 0.16, shadow: 'both', parent: g });
  mesh(G.box(0.54, 0.03, 0.38), topM, { y: 0.33, shadow: 'both', parent: g });
  mesh(G.cyl(0.1, 0.07, 0.1, 16), stoneM, { x: 0.02, y: 0.39, parent: g });
  mesh(G.cyl(0.085, 0.085, 0.015, 16), pasteM, { x: 0.02, y: 0.435, shadow: 'none', parent: g });
  for (const [bx, glassM] of [[-0.14, glassA], [-0.03, glassB]]) {
    const bottle = group(bx, 0.345, 0.1, g);
    mesh(G.cyl(0.025, 0.03, 0.09, 10), glassM, { y: 0.045, parent: bottle });
    mesh(G.cyl(0.013, 0.013, 0.025, 8), corkM, { y: 0.102, parent: bottle });
  }
  const bundle = group(0.2, 0.36, 0.09, g); bundle.rotation.set(1.3, 0, 0.2);
  mesh(G.cone(0.03, 0.14, 8), herbM, { y: 0.07, parent: bundle });
  mesh(G.cyl(0.004, 0.004, 0.05, 6), corkM, { y: 0, parent: bundle });
  return g;
}
/** A pole-mounted basketball hoop: a thin pole, a cantilevered arm, a backboard with a painted trim, an orange rim and a hanging net of straight cords. Faces +z (the rim projects toward the shooter). `userData.rim` gives the rim's own local [x,y,z], for a caller aiming a ball at it. */
function makeHoop(poleH = 2.55, rimY = 2.05) {
  const g = new THREE.Group(), rimR = 0.23;
  const poleM = mat(0x3a3a3a, { roughness: 0.6, metalness: 0.4 }), boardM = mat(0xf2f2ec, { roughness: 0.5 }), trimM = mat(0xd62839, { roughness: 0.6 }), rimM = mat(0xff6a00, { roughness: 0.5, metalness: 0.25 }), netM = mat(0xece7da, { roughness: 0.9, transparent: true, opacity: 0.8 });
  mesh(G.cyl(0.055, 0.065, poleH, 10), poleM, { y: poleH / 2, parent: g });
  mesh(G.box(0.07, 0.07, 0.42), poleM, { y: poleH - 0.15, z: 0.21, parent: g });   // arm cantilevering the board forward
  const board = group(0, poleH - 0.15, 0.42, g);
  mesh(G.box(0.85, 0.55, 0.035), boardM, { parent: board });
  for (const [bx, by, bw, bh] of [[0, 0.24, 0.85, 0.05], [0, -0.24, 0.85, 0.05], [-0.4, 0, 0.05, 0.55], [0.4, 0, 0.05, 0.55]]) mesh(G.box(bw, bh, 0.01), trimM, { x: bx, y: by, z: 0.023, shadow: 'none', parent: board });   // the shooter's square, painted on
  const cz = 0.42 + rimR;
  mesh(G.torus(rimR, 0.018, 6, 16), rimM, { y: rimY, z: cz, rx: PI / 2, shadow: 'none', parent: g });
  const netTopY = rimY - 0.02, netH = 0.32, netR = rimR * 0.9;
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; noInk(mesh(G.cyl(0.006, 0.006, netH, 4), netM, { x: cos(a) * netR, y: netTopY - netH / 2, z: cz + sin(a) * netR, shadow: 'none', parent: g })); }
  for (const yy of [netTopY, netTopY - netH * 0.5, netTopY - netH]) noInk(mesh(G.torus(netR, 0.006, 4, 14), netM, { y: yy, z: cz, rx: PI / 2, shadow: 'none', parent: g }));
  g.userData.rim = [0, rimY, cz];
  return g;
}
/** A little red wagon: a bed on four wheels with a steel tow handle resting on the ground. Faces +z. */
function makeWagon(color = 0xc1272d) {
  const g = new THREE.Group(), bedM = mat(color, { roughness: 0.55, metalness: 0.15 }), wheelM = mat(0x1e1a18, { roughness: 0.8 }), hubM = mat(0xc8ccd2, { metalness: 0.6, roughness: 0.4 }), steel = mat(0x8a8f96, { metalness: 0.6, roughness: 0.4 });
  const bedY = 0.2;
  mesh(G.box(0.46, 0.18, 0.78), bedM, { y: bedY, parent: g });
  for (const x of [-0.24, 0.24]) for (const z of [-0.33, 0.33]) {
    mesh(G.cyl(0.09, 0.09, 0.04, 14), wheelM, { x, y: 0.09, z, rz: PI / 2, parent: g });
    mesh(G.cyl(0.025, 0.025, 0.044, 10), hubM, { x, y: 0.09, z, rz: PI / 2, shadow: 'none', parent: g });
  }
  const tongue = group(0, bedY, 0.39, g); tongue.rotation.x = 1.7;
  mesh(G.cyl(0.018, 0.018, 0.62, 8), steel, { y: 0.31, parent: tongue });
  const grip = group(0, 0.62, 0, tongue);
  mesh(G.torus(0.06, 0.012, 6, 16), steel, { rx: PI / 2, shadow: 'none', parent: grip });
  return g;
}
/** A bicycle: two wheels, a frame, handlebars, a saddle and a crank. Faces +z; `wheels` and `crank` turn. */
function makeBike(color = 0xd62839) {
  const g = new THREE.Group(), frame = mat(color, { roughness: 0.4, metalness: 0.3 }), dark = mat(0x1e1a18, { roughness: 0.8 }), rim = mat(0xc8ccd2, { metalness: 0.6, roughness: 0.4 });
  const wheels = [];
  for (const z of [0.56, -0.56]) { const w = group(0, 0.34, z, g); mesh(G.torus(0.3, 0.045, 6, 22), dark, { ry: PI / 2, parent: w }); mesh(G.cyl(0.27, 0.27, 0.02, 12), rim, { rz: PI / 2, shadow: 'none', parent: w }); for (let i = 0; i < 3; i++) mesh(G.box(0.012, 0.54, 0.012), rim, { rx: i * PI / 3, shadow: 'none', parent: w }); wheels.push(w); }
  const tube = (x1, y1, z1, x2, y2, z2, r = 0.022) => { const L = Math.hypot(x2 - x1, y2 - y1, z2 - z1), t = group((x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2, g); t.lookAt(x2, y2, z2); mesh(G.cyl(r, r, L, 6), frame, { rx: PI / 2, parent: t }); };
  tube(0, 0.34, -0.56, 0, 0.98, -0.2);   // seat tube, from the back axle
  tube(0, 0.98, -0.2, 0, 0.92, 0.4);     // top tube
  tube(0, 0.36, -0.05, 0, 0.92, 0.4);    // down tube, from the crank
  tube(0, 0.36, -0.05, 0, 0.34, -0.56);  // chain stay
  tube(0, 0.36, -0.05, 0, 0.98, -0.2);   // back to the seat
  tube(0, 0.92, 0.4, 0, 0.34, 0.56);     // fork
  mesh(G.box(0.24, 0.05, 0.16), dark, { y: 1.0, z: -0.2, parent: g });                        // saddle
  mesh(G.cyl(0.018, 0.018, 0.5, 6), rim, { y: 1.02, z: 0.42, rz: PI / 2, parent: g });          // handlebars
  const crank = group(0, 0.36, -0.05, g); for (const s of [1, -1]) { mesh(G.box(0.03, 0.17, 0.03), rim, { x: s * 0.1, y: s * 0.07, parent: crank }); mesh(G.box(0.1, 0.03, 0.06), dark, { x: s * 0.16, y: s * 0.14, parent: crank }); }
  g.userData.crank = crank;
  return { group: g, wheels, crank };
}
/** A unicycle: a single wheel in a wishbone fork, cranked pedals mounted straight on its own hub, a short seat post up to the saddle — no handlebars, the rider's hands are free. Same wheel-plus-crank shape `makeBike()` already builds, just the one wheel and no frame to speak of. */
function makeUnicycle(color = 0xd62839) {
  const g = new THREE.Group(), frame = mat(color, { roughness: 0.4, metalness: 0.3 }), dark = mat(0x1e1a18, { roughness: 0.8 }), rim = mat(0xc8ccd2, { metalness: 0.6, roughness: 0.4 });
  const wheel = group(0, 0.32, 0, g), wheels = [wheel];
  mesh(G.torus(0.3, 0.05, 6, 22), dark, { ry: PI / 2, parent: wheel });
  mesh(G.cyl(0.27, 0.27, 0.02, 12), rim, { rz: PI / 2, shadow: 'none', parent: wheel });
  for (let i = 0; i < 3; i++) mesh(G.box(0.012, 0.54, 0.012), rim, { rx: i * PI / 3, shadow: 'none', parent: wheel });
  const tube = (x1, y1, z1, x2, y2, z2, r = 0.02) => { const L = Math.hypot(x2 - x1, y2 - y1, z2 - z1), t = group((x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2, g); t.lookAt(x2, y2, z2); mesh(G.cyl(r, r, L, 6), frame, { rx: PI / 2, parent: t }); };
  for (const s of [1, -1]) tube(s * 0.05, 0.32, 0, s * 0.03, 0.9, 0);   // the fork, wrapping the wheel on both sides, hub to seat
  mesh(G.cyl(0.02, 0.02, 0.12, 8), frame, { y: 0.95, parent: g });        // short seat post
  mesh(G.box(0.2, 0.05, 0.12), dark, { y: 1.02, parent: g });             // saddle
  const crank = group(0, 0.32, 0, g); for (const s of [1, -1]) { mesh(G.box(0.03, 0.17, 0.03), rim, { x: s * 0.1, y: s * 0.07, parent: crank }); mesh(G.box(0.1, 0.03, 0.06), dark, { x: s * 0.16, y: s * 0.14, parent: crank }); }
  g.userData.crank = crank;
  return { group: g, wheels, crank };
}
/**
 * A plain iron-wire hoop, the street toy a Victorian kid bowls along with a stick rather than rides:
 * one thin torus, stood up to face sideways with the same `ry: PI / 2` reorientation `makeUnicycle()`'s
 * own wheel just above already uses. `HoopTrundler` (55-npcs.js) does the rest: spinning the *same*
 * mesh's `rotation.x` every frame tumbles it end over end about the axis it had *before* that static
 * turn, which is exactly the axis a real hoop rolls about — a genuine rolling silhouette rather than a
 * wheel spun uselessly about its own symmetry axis. Returned bare (no wrapping group, no parent) since
 * the controller sets both its position and its heading (`rotation.y = PI / 2 + heading`) itself.
 */
function makeIronHoop(r = 0.32, color = 0x6a6a6a) {
  return mesh(G.torus(r, 0.016, 6, 20), mat(color, { roughness: 0.55, metalness: 0.3 }), { ry: PI / 2, shadow: 'both' });
}
/** A kettle barbecue: a domed bowl on three splayed legs, a grate with a couple of patties, coals glowing underneath, and its own lid lifted off and leaning against the bowl. `userData.update` flickers the coals and their light. */
function makeGrill() {
  const g = new THREE.Group(), body = mat(0x2e3a3e, { roughness: 0.45, metalness: 0.4 }), steel = mat(0x9aa3ad, { roughness: 0.35, metalness: 0.6 });
  const coalMat = glowMat(0xff6a2a, 2.0, { transparent: true, opacity: 0.92 });
  mesh(G.dome(0.32, 14, 8), body, { y: 0.56, parent: g });                                  // the bowl, open side up
  mesh(G.cyl(0.33, 0.33, 0.035, 16), body, { y: 0.565, shadow: 'none', parent: g });         // rim lip
  for (const a of [0.3, 2.4, 4.5]) mesh(G.cyl(0.013, 0.013, 0.56, 6), steel, { x: cos(a) * 0.22, y: 0.28, z: sin(a) * 0.22, rz: cos(a) * 0.22, rx: sin(a) * 0.22, parent: g });   // three splayed legs
  mesh(G.cyl(0.3, 0.3, 0.01, 16), coalMat, { y: 0.4, shadow: 'none', parent: g });           // the coal bed, low in the bowl
  for (let i = -3; i <= 3; i++) mesh(G.box(0.58, 0.012, 0.014), steel, { x: i * 0.045, y: 0.46, shadow: 'none', parent: g });   // grate bars
  for (const [px, pz, pc] of [[-0.09, 0.06, 0x6b4226], [0.08, -0.03, 0x7a4c2c], [-0.02, -0.1, 0x5e3a22]]) mesh(G.cyl(0.075, 0.075, 0.025, 10), mat(pc, { roughness: 0.85 }), { x: px, y: 0.475, z: pz, parent: g });   // patties on the grate
  mesh(G.dome(0.33, 12, 7), body, { x: 0.58, y: 0.335, ry: PI, rz: 1.2, parent: g });        // the lid, lifted off, leaning on the bowl
  mesh(G.cyl(0.012, 0.012, 0.16, 8), steel, { x: 0.58, y: 0.63, z: -0.07, rx: PI / 2 + 1.2, shadow: 'none', parent: g });   // the lid's own handle
  const light = pointLight(0xff8a3a, 7, 4, 0, 0.42, 0, g);
  g.userData.update = (dt, t) => { light.intensity = 6 + sin(t * 9) * 1.4 + sin(t * 23) * 0.7; coalMat.emissiveIntensity = 1.8 + sin(t * 11) * 0.3; };
  return g;
}
/** A chestnut roaster: an upright iron drum, a ring of glowing vents round its middle, and a flat griddle lid on top scattered with roasting chestnuts, each one scored with a cross-cut. `userData.update` flickers the vents and their light. */
function makeChestnutBrazier() {
  const g = new THREE.Group(), iron = mat(0x2a2420, { roughness: 0.6, metalness: 0.5 }), rust = mat(0x5a3a28, { roughness: 0.8, metalness: 0.25 }), cut = mat(0x1a1410, { roughness: 0.8 });
  const ventMat = glowMat(0xff7a2a, 1.6, { transparent: true, opacity: 0.92 });
  mesh(G.cyl(0.26, 0.28, 0.6, 16), iron, { y: 0.3, parent: g });                 // the drum
  mesh(G.cyl(0.29, 0.29, 0.04, 16), rust, { y: 0.02, parent: g });               // base rim
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; mesh(G.cyl(0.03, 0.03, 0.015, 8), ventMat, { x: cos(a) * 0.265, y: 0.32, z: sin(a) * 0.265, rz: PI / 2, ry: a, shadow: 'none', parent: g }); }   // a ring of glowing vent holes
  mesh(G.cyl(0.29, 0.29, 0.03, 16), iron, { y: 0.615, parent: g });              // the lid / griddle
  for (const [cx, cz] of [[-0.09, 0.04], [0.07, -0.05], [0.1, 0.07], [-0.03, -0.1], [0.01, 0.0]]) {
    mesh(G.sphere(0.035, 8, 6), rust, { x: cx, y: 0.65, z: cz, parent: g });
    mesh(G.box(0.03, 0.004, 0.006), cut, { x: cx, y: 0.672, z: cz, shadow: 'none', parent: g });
    mesh(G.box(0.006, 0.004, 0.03), cut, { x: cx, y: 0.672, z: cz, shadow: 'none', parent: g });
  }
  const light = pointLight(0xff7a2a, 9, 6, 0, 0.32, 0, g);
  g.userData.update = (dt, t) => { ventMat.emissiveIntensity = 1.4 + sin(t * 9) * 0.3 + sin(t * 23) * 0.15; light.intensity = 7 + sin(t * 9) * 1.6 + sin(t * 23) * 0.8; };
  return g;
}
/** A carriage as a rig for the road: body, roof, box seat, lanterns, shafts forward, and four wheels that turn. Faces +z. */
function makeCarriageRig() {
  const g = new THREE.Group(), wood = mat(0x2b1d14, { roughness: 0.7 }), red = mat(0x7a1f1f, { roughness: 0.6 }), iron = mat(0x1e2426, { metalness: 0.6, roughness: 0.5 }), gold = mat(0xd4af37, { metalness: 0.9, roughness: 0.3 });
  mesh(G.box(1.8, 1.4, 2.4), wood, { y: 1.55, parent: g }); mesh(G.box(1.9, 0.12, 2.5), red, { y: 2.3, parent: g });
  for (const sx of [-0.92, 0.92]) for (const z of [-0.5, 0.5]) mesh(G.box(0.02, 0.5, 0.6), glowMat(0xffe082, 0.35), { x: sx, y: 1.7, z, shadow: 'none', parent: g });   // windows
  mesh(G.box(1.6, 0.1, 0.7), wood, { y: 2.05, z: 1.35, parent: g }); mesh(G.box(1.6, 0.6, 0.08), wood, { y: 1.75, z: 1.72, rx: 0.25, parent: g });                    // box seat + footboard
  for (const sx of [-0.85, 0.85]) { mesh(G.box(0.14, 0.24, 0.14), gold, { x: sx, y: 2.0, z: 1.3, shadow: 'none', parent: g }); glowSprite(0xffb85a, 0.9, 0.3, g).position.set(sx, 2.0, 1.3); }   // lanterns
  for (const sx of [-0.38, 0.38]) mesh(G.cyl(0.03, 0.03, 2.2, 6), wood, { x: sx, y: 0.85, z: 2.3, rx: PI / 2, parent: g });   // shafts to the horse
  mesh(G.box(2.0, 0.08, 0.2), iron, { y: 0.5, z: 0.9, parent: g }); mesh(G.box(2.0, 0.08, 0.2), iron, { y: 0.5, z: -0.9, parent: g });   // axles
  const wheels = [];
  for (const sx of [-1.0, 1.0]) for (const z of [0.9, -0.9]) { const w = group(sx, 0.5, z, g); mesh(G.torus(0.44, 0.05, 6, 20), iron, { ry: PI / 2, parent: w }); for (let i = 0; i < 6; i++) mesh(G.box(0.03, 0.86, 0.03), wood, { rx: i * PI / 6, shadow: 'none', parent: w }); wheels.push(w); }
  return { group: g, wheels };
}
/** A kite: a diamond with a cross-spar and a tail of bows. Faces +z; hangs from its bottom corner at the origin. */
function makeKite(color = 0xd62839, color2 = 0xf2c744) {
  const g = new THREE.Group(), sail = mat(color, { roughness: 0.7, side: THREE.DoubleSide }), sail2 = mat(color2, { roughness: 0.7, side: THREE.DoubleSide }), spar = mat(0x8a6a3a, { roughness: 0.9 });
  const body = group(0, 0.75, 0, g); g.userData.body = body;
  mesh(G.box(0.7, 0.7, 0.02), sail, { rz: PI / 4, sy: 1.5, parent: body });        // the diamond: a square on its corner, taller than wide
  mesh(G.box(0.5, 0.5, 0.025), sail2, { rz: PI / 4, sy: 1.5, sx: 0.6, parent: body });
  mesh(G.box(0.98, 0.03, 0.03), spar, { y: 0.12, parent: body }); mesh(G.box(0.03, 1.5, 0.03), spar, { parent: body });
  const tail = group(0, -0.75, 0, body); g.userData.tail = tail;
  for (let i = 0; i < 4; i++) mesh(G.box(0.18, 0.06, 0.02), i % 2 ? sail : sail2, { y: -0.25 - i * 0.28, rz: (i % 2 ? 1 : -1) * 0.4, shadow: 'none', parent: tail });
  noInk(mesh(G.cyl(0.006, 0.006, 1.3, 4), spar, { y: -0.7, shadow: 'none', parent: tail }));
  return g;
}
/**
 * A toy quadcopter drone: a small pod with a cross-arm frame and four rotor hubs, each carrying one
 * thin spinning blade bar. `userData.rotors` are the four hub groups, for a caller to spin about their
 * own local Y each frame, and `userData.eye` is the nose light to blink. Built free-standing, not
 * parented or placed, so a caller can fly it anywhere in `game.world` frame by frame the same way
 * `KiteFlyer` already moves its own kite — no physics box or circle of its own, since it only ever
 * hovers well above the "knee-to-head" band real colliders are checked against.
 */
function makeToyDrone(color = 0xe0e0e0) {
  const g = new THREE.Group(), shell = mat(color, { metalness: 0.35, roughness: 0.4 }), dark = mat(0x26262c, { roughness: 0.55 });
  mesh(G.box(0.14, 0.05, 0.16), shell, { parent: g });
  const eye = mesh(G.sphere(0.018, 8, 6), glowMat(0x4ade80, 1.6), { y: -0.02, z: 0.09, shadow: 'none', parent: g });
  mesh(G.box(0.46, 0.015, 0.015), dark, { parent: g });   // cross-arm, spanning left/right
  mesh(G.box(0.015, 0.015, 0.46), dark, { parent: g });   // cross-arm, spanning front/back
  const rotors = [];
  for (const [x, z] of [[0.23, 0], [-0.23, 0], [0, 0.23], [0, -0.23]]) {
    const hub = group(x, 0.015, z, g);
    mesh(G.cyl(0.015, 0.015, 0.03, 6), dark, { parent: hub });
    mesh(G.box(0.18, 0.004, 0.02), dark, { parent: hub });   // the blade bar, re-spun every frame
    rotors.push(hub);
  }
  g.userData.rotors = rotors; g.userData.eye = eye;
  return g;
}
/**
 * A folded paper dart, planted at the origin and never still: `userData.update` swings its own child
 * group `orbit` through a tight banked loop, high enough above the plant point to clear a standing
 * child, so the whole thing can be dropped anywhere with `place()` and will just loop in place forever.
 * Runs off the clock `t` alone — no `rnd()`/`r()` draw, ever, so planting it costs nothing later.
 */
function makePaperPlane(color = 0xf7f3ec) {
  const g = new THREE.Group(), orbit = group(0, 1.6, 0, g); g.userData.orbit = orbit;
  const paper = mat(color, { roughness: 0.85, side: THREE.DoubleSide });
  mesh(G.box(0.012, 0.045, 0.24), paper, { y: 0.018, parent: orbit });                                                        // the centre fold, the only part standing up from flat
  for (const s of [-1, 1]) mesh(G.box(0.17, 0.004, 0.2), paper, { x: s * 0.09, y: 0.012, z: -0.03, ry: s * -0.22, rz: s * 0.12, parent: orbit });   // the two wings, swept back and tipped up
  orbit.rotation.order = 'YXZ';
  g.userData.update = (dt, t) => {
    const a = t * 0.8, R = 1.3, dx = -sin(a) * R, dz = cos(a) * R * 0.7;
    orbit.position.set(cos(a) * R, 0.45 * sin(a * 2), sin(a) * R * 0.7);
    orbit.rotation.y = atan2(dx, dz); orbit.rotation.z = -cos(a) * 0.55; orbit.rotation.x = -cos(a * 2) * 0.3;
  };
  return g;
}
/** A painter's easel with a canvas on it, facing +z. `userData.canvas` is the board, for daubing on. */
function makeEasel() {
  const g = new THREE.Group(), wood = mat(0x8a6a3a, { roughness: 0.9 });
  for (const sx of [-0.28, 0.28]) mesh(G.cyl(0.02, 0.025, 1.7, 6), wood, { x: sx, y: 0.85, z: 0.06, rz: -sx * 0.32, parent: g });
  mesh(G.cyl(0.02, 0.025, 1.6, 6), wood, { y: 0.8, z: -0.3, rx: 0.4, parent: g });
  mesh(G.box(0.62, 0.03, 0.08), wood, { y: 0.62, z: 0.1, parent: g });
  const canvas = mesh(G.box(0.56, 0.7, 0.02), mat(0xf7f3ec, { roughness: 1 }), { y: 1.0, z: 0.1, parent: g }); g.userData.canvas = canvas;
  // what is on it: a sky, a hill and a black cat, dabbed on as the painting progresses
  const daubs = [];
  for (const [x, y, w, h, c] of [[0, 0.16, 0.5, 0.26, 0x9ec9ff], [0, -0.14, 0.5, 0.3, 0x5d9a44], [-0.06, -0.08, 0.14, 0.1, 0x1a1a22], [0.05, -0.02, 0.07, 0.07, 0x1a1a22]]) { const d = mesh(G.box(w, h, 0.005), mat(c, { roughness: 1 }), { x, y: 1.0 + y, z: 0.125, shadow: 'none', parent: g }); d.visible = false; daubs.push(d); }
  g.userData.daubs = daubs;
  return g;
}
/** A "pin the tail" board on an easel-style stand, facing +z: a cream panel with a crude donkey
 * silhouette dabbed on in flat brown patches, the same "painted in flat boxes" trick `makeEasel()`'s
 * own daubs use, but static — nothing fills in here, the donkey's just missing its tail.
 * `userData.decal` is the paper tail a `PinTheTail` controller (55-npcs.js) moves and shows;
 * `userData.hit` is the one spot on the panel that counts as landing on the rump, `userData.misses`
 * a few more that don't, all in the panel face's own local (x, y), (0, 0) at its centre. */
function makeDonkeyBoard() {
  const g = new THREE.Group(), wood = mat(0x8a6a3a, { roughness: 0.9 });
  for (const sx of [-0.28, 0.28]) mesh(G.cyl(0.02, 0.025, 1.7, 6), wood, { x: sx, y: 0.85, z: 0.06, rz: -sx * 0.32, parent: g });
  mesh(G.cyl(0.02, 0.025, 1.6, 6), wood, { y: 0.8, z: -0.3, rx: 0.4, parent: g });
  mesh(G.box(0.62, 0.03, 0.08), wood, { y: 0.62, z: 0.1, parent: g });
  mesh(G.box(0.56, 0.7, 0.02), mat(0xf2ead8, { roughness: 1 }), { y: 1.0, z: 0.1, parent: g });   // the panel, the same size as the painter's own canvas
  const face = group(0, 1.0, 0.125, g);   // the panel's own front face, (0, 0) at its centre, for the donkey and the tail alike
  const hideM = mat(0x6b4a2e, { roughness: 0.9 });
  const part = (w, h, x, y, rz = 0) => mesh(G.box(w, h, 0.012), hideM, { x, y, rz, shadow: 'none', parent: face });
  part(0.3, 0.16, -0.02, 0.0);                 // body
  part(0.13, 0.14, 0.17, 0.1);                 // head
  part(0.06, 0.045, 0.24, 0.05);                // muzzle
  part(0.035, 0.1, 0.13, 0.2, -0.3);            // ear
  part(0.035, 0.1, 0.2, 0.2, 0.3);              // ear
  for (const lx of [-0.13, -0.05, 0.04, 0.11]) part(0.035, 0.17, lx, -0.13);   // four legs
  mesh(G.sphere(0.012, 6, 5), mat(0x1a1a1a, { roughness: 0.6 }), { x: 0.21, y: 0.12, z: 0.01, shadow: 'none', parent: face });   // eye
  const decal = group(0, 0, 0.012, face); decal.visible = false;
  mesh(G.cyl(0.006, 0.006, 0.05, 6), mat(0x8a8a8a, { metalness: 0.4, roughness: 0.4 }), { z: 0.025, rx: PI / 2, parent: decal });   // the pin
  mesh(G.cyl(0.015, 0.045, 0.1, 8), mat(0x5a3a22, { roughness: 0.85 }), { y: -0.06, parent: decal });   // the tail, hanging from it
  g.userData.decal = decal;
  g.userData.hit = { x: -0.21, y: 0.0 };
  g.userData.misses = [{ x: 0.2, y: 0.1, r: 0 }, { x: 0.07, y: -0.15, r: 0.4 }, { x: -0.24, y: 0.3, r: 1.6 }, { x: -0.06, y: 0.25, r: PI }];
  return g;
}
/** An old box camera on a tripod, lens facing +z (the subject); the dark focusing cloth drapes off the back (-z), where a photographer standing behind it ducks under to compose the shot. */
function makeOldCamera() {
  const g = new THREE.Group(), wood = mat(0x3f2a1a, { roughness: 0.85 }), brass = mat(0xc8a45c, { metalness: 0.6, roughness: 0.35 }), black = mat(0x1c1c1c, { roughness: 0.75 });
  const legH = 0.86;
  for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; mesh(G.cyl(0.02, 0.026, legH, 6), wood, { x: cos(a) * 0.26, y: legH / 2, z: sin(a) * 0.26, rx: sin(a) * 0.22, rz: -cos(a) * 0.22, parent: g }); }
  mesh(G.cyl(0.1, 0.1, 0.03, 10), wood, { y: legH, parent: g });
  const body = group(0, legH + 0.14, 0, g);
  mesh(G.box(0.34, 0.26, 0.4), wood, { parent: body });
  mesh(G.box(0.36, 0.04, 0.42), brass, { y: 0.15, parent: body });
  mesh(G.cyl(0.09, 0.1, 0.1, 14), black, { z: 0.22, parent: body });
  mesh(G.cyl(0.085, 0.085, 0.01, 14), mat(0x2a3a44, { roughness: 0.15, metalness: 0.4 }), { z: 0.275, parent: body });
  mesh(G.box(0.3, 0.22, 0.02), black, { z: -0.22, y: 0.02, ry: 0.05, parent: body });
  g.userData.lensY = legH + 0.14;
  return g;
}
/** A tripod telescope, its brass-trimmed tube tilted up at the sky; the eyepiece sits low at the near end (-z), where a stargazer bends down to look in. */
function makeTelescope() {
  const g = new THREE.Group(), wood = mat(0x4a3324, { roughness: 0.8 }), brass = mat(0x8a6a3a, { metalness: 0.4, roughness: 0.35 }), dark = mat(0x26262c, { metalness: 0.5, roughness: 0.4 });
  const legH = 0.95;
  for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; mesh(G.cyl(0.022, 0.03, legH, 6), wood, { x: cos(a) * 0.3, y: legH / 2, z: sin(a) * 0.3, rx: sin(a) * 0.24, rz: -cos(a) * 0.24, shadow: 'both', parent: g }); }
  mesh(G.cyl(0.09, 0.09, 0.04, 10), wood, { y: legH, shadow: 'both', parent: g });   // tripod hub
  const mount = group(0, legH + 0.04, 0, g); mount.rotation.x = -1.0;   // tilts the whole tube assembly up toward the sky
  const tubeLen = 1.0;
  mesh(G.cyl(0.055, 0.07, tubeLen, 14), dark, { z: tubeLen / 2, rx: PI / 2, shadow: 'both', parent: mount });            // main tube
  mesh(G.cyl(0.072, 0.072, 0.03, 14), brass, { z: tubeLen, rx: PI / 2, shadow: 'none', parent: mount });                 // objective-end ring
  mesh(G.cyl(0.02, 0.028, 0.16, 10), brass, { z: -0.08, rx: PI / 2, shadow: 'none', parent: mount });                    // eyepiece, past the near end
  return g;
}
/** A coin-operated mutoscope: a tall wooden viewing cabinet on a plinth, a hooded brass eyepiece and
    a painted marquee plate up top, and a crank on its own clock for a viewer to stand beside and
    wind. Free-standing — not held — so it gets its own `userData.update` rather than following a
    hand, the same split `makeBarrelOrgan()` above already uses. */
function makeMutoscope() {
  const g = new THREE.Group();
  const wood = mat(0x4a2f1c, { roughness: 0.75, map: TEX.planks(20, 28) }), trim = mat(0xc9a84a, { metalness: 0.55, roughness: 0.35 });
  const dark = mat(0x201812, { roughness: 0.8 }), lens = mat(0x14181c, { roughness: 0.2, metalness: 0.3 }), plateM = mat(0xe8dcc0, { roughness: 0.6 });
  const caseH = 1.1, caseW = 0.46, caseD = 0.4;
  mesh(G.box(caseW, caseH, caseD), wood, { y: caseH / 2 + 0.08, shadow: 'both', parent: g });                           // the cabinet
  mesh(G.box(caseW + 0.03, 0.03, caseD + 0.03), trim, { y: caseH + 0.08, shadow: 'none', parent: g });                  // top trim band
  mesh(G.box(caseW + 0.02, 0.16, caseD + 0.03), dark, { y: 0.08, parent: g });                                          // plinth base
  const hoodY = caseH + 0.08;
  const hood = group(0, hoodY, caseD / 2 - 0.02, g);
  mesh(G.cyl(0.1, 0.07, 0.18, 14), dark, { rx: PI / 2, shadow: 'both', parent: hood });                                 // the hood, flared toward the eye
  mesh(G.cyl(0.05, 0.05, 0.015, 12), lens, { z: 0.1, rx: PI / 2, shadow: 'none', parent: hood });                       // the lens itself
  mesh(G.box(caseW - 0.04, 0.16, 0.02), plateM, { y: hoodY + 0.22, z: caseD / 2 - 0.01, shadow: 'none', parent: g });   // the marquee plate
  mesh(G.cyl(0.018, 0.018, 0.14, 8), trim, { x: caseW / 2, y: 0.78, rz: PI / 2, shadow: 'none', parent: g });           // the axle stub, out from the cabinet's side
  const crank = group(caseW / 2 + 0.1, 0.78, 0, g);
  mesh(G.cyl(0.013, 0.013, 0.09, 8), trim, { z: 0.045, rx: PI / 2, shadow: 'none', parent: crank });                    // the crank arm, out from the axle
  mesh(G.cyl(0.022, 0.022, 0.05, 8), dark, { z: 0.09, rz: PI / 2, shadow: 'none', parent: crank });                     // the handle grip, parallel to the axle
  g.userData.update = (dt, t) => { crank.rotation.x = t * 3.4; };
  return g;
}
/**
 * A small Ferris wheel: two steel A-frame towers flanking a horizontal axle, a spoked wheel standing
 * upright on it, and `o.n` (default 8) gondolas hanging round the rim. Returns `{ group, pivot,
 * gondolas }` — `group` never moves (the towers, feet, braces and axle are static), `pivot` is the
 * wheel itself (hub, spokes, rim and every gondola's own bracket), the caller's to spin about local Z
 * on the world clock exactly as `makeCarousel()`'s own `pivot` spins about Y; `gondolas` is the array
 * of cabin nodes, one per spoke, that the caller counter-rotates by the negative of that same angle
 * every frame so each one hangs level throughout the turn, the way a real wheel's gravity-hung cars
 * do, rather than tumbling over with the rim they ride on.
 *
 * Every strut uses the same `tube(x1,y1,z1,x2,y2,z2,...)` idiom `makeScooter()`, `makeBike()` and the
 * balloon's own ropes already lean on (a group dropped at the midpoint and pointed at one end with
 * `lookAt`, with a plain Y-axis cylinder laid into it by a fixed `rx: PI/2`) rather than hand-derived
 * sines and cosines for each beam's own tilt — one formula, reused for the legs, the braces, the feet,
 * the axle, every spoke, every rim segment and every gondola's hanger alike, so there is only one place
 * a sign error could ever hide, and it is the one place already proven correct elsewhere in this file.
 */
function makeFerrisWheel(o = {}) {
  const g = new THREE.Group();
  const R = o.r ?? 2.1, N = o.n ?? 8, hubY = o.hubY ?? 3.6, towerZ = 0.9, legX = 1.5, hangDrop = 0.22;
  const steel = mat(o.frame ?? 0xd8dadd, { roughness: 0.5, metalness: 0.4 }), trim = mat(o.trim ?? 0xd62839, { roughness: 0.5, metalness: 0.2 }), dark = mat(0x33363a, { roughness: 0.6 });
  const tube = (x1, y1, z1, x2, y2, z2, r, m, parent) => {
    const L = Math.hypot(x2 - x1, y2 - y1, z2 - z1), tg = group((x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2, parent);
    tg.lookAt(x2, y2, z2); mesh(G.cyl(r, r, L, 8), m, { rx: PI / 2, shadow: 'both', parent: tg }); return tg;
  };
  for (const tz of [-towerZ, towerZ]) {
    tube(-legX, 0, tz, 0, hubY, tz, 0.06, steel, g);           // the two legs of this tower's own A-frame
    tube(legX, 0, tz, 0, hubY, tz, 0.06, steel, g);
    tube(-legX, 0.02, tz, legX, 0.02, tz, 0.05, steel, g);     // the foot bar closing the A off at the ground
    tube(-legX * 0.45, hubY * 0.42, tz, legX * 0.45, hubY * 0.42, tz, 0.045, steel, g);   // a waist brace partway up
  }
  tube(0, hubY, -towerZ, 0, hubY, towerZ, 0.1, trim, g);       // the hub axle, spanning both towers
  const pivot = group(0, hubY, 0, g);
  const dA = TAU / N;
  const hues = [0xff6fb5, 0x7fd7ff, 0xffd54a, 0x8bc34a, 0xff8a3d, 0xc08bf5, 0xff5252, 0x4fd1c5];
  const gondolas = [];
  for (let i = 0; i < N; i++) {
    const a = i * dA, nx = cos(a) * R, nz = sin(a) * R, na = (i + 1) * dA, nnx = cos(na) * R, nnz = sin(na) * R;
    tube(0, 0, 0, nx, nz, 0, 0.035, steel, pivot);              // spoke, hub to rim
    tube(nx, nz, 0, nnx, nnz, 0, 0.045, trim, pivot);           // rim segment to the next spoke round
    const bracket = group(nx, nz, 0, pivot);
    tube(0, 0, 0, 0, -hangDrop, 0, 0.02, dark, bracket);        // the short hanger linking rim to cabin
    const cabin = group(0, -hangDrop, 0, bracket);
    mesh(G.box(0.46, 0.4, 0.38), mat(hues[i % hues.length], { roughness: 0.45 }), { shadow: 'both', parent: cabin });
    mesh(G.box(0.5, 0.05, 0.42), mat(0xf7f3ec, { roughness: 0.5 }), { y: 0.22, shadow: 'none', parent: cabin });   // its roof trim
    gondolas.push(cabin);
  }
  return { group: g, pivot, gondolas };
}
/**
 * `o.rattle` gives just one mailbox (the cat's own, by the front path) a flag that flutters in the
 * breeze on a hinge and knocks softly against the box every so often — `game` and `game.cat` are only
 * needed for that distance check, same gate `makeWindChime` uses for its own occasional ring.
 */
function makeMailbox(color, o = {}) {
  const g = new THREE.Group();
  mesh(G.box(0.08, 1.1, 0.08), mat(0x5a3b22), { y: 0.55, parent: g });
  mesh(G.box(0.3, 0.3, 0.5), mat(color, { roughness: 0.5, metalness: 0.3 }), { y: 1.25, parent: g });
  mesh(G.cyl(0.15, 0.15, 0.5, 10), mat(color, { roughness: 0.5, metalness: 0.3 }), { y: 1.4, rx: PI / 2, parent: g });
  if (o.rattle) {
    const hinge = group(0.17, 1.35, 0.1, g);
    mesh(G.box(0.03, 0.2, 0.08), mat(0xd62839), { y: 0.1, shadow: 'none', parent: hinge });
    let lastKnock = 0;
    g.userData.update = (dt, t) => {
      hinge.rotation.x = sin(t * 2.1) * 0.22 + sin(t * 5.3) * 0.06;
      const cyc = floor(t / 11);
      if (cyc !== lastKnock) { lastKnock = cyc; const c = o.game.cat.group.position; if (dist2(g.position.x, g.position.z, c.x, c.z) < 225) SFX.clang(); }
    };
  } else {
    mesh(G.box(0.03, 0.2, 0.08), mat(0xd62839), { x: 0.17, y: 1.45, z: 0.1, shadow: 'none', parent: g });
  }
  return g;
}
/** A squat red fire hydrant: flanged base, domed cap with a bolt, two side nozzle caps and one facing front. */
function makeFireHydrant() {
  const g = new THREE.Group(), red = mat(0xc8222f, { roughness: 0.55, metalness: 0.1 }), chrome = mat(0xcfd4d8, { roughness: 0.3, metalness: 0.6 });
  mesh(G.cyl(0.17, 0.19, 0.06, 14), red, { y: 0.03, shadow: 'both', parent: g });
  mesh(G.cyl(0.13, 0.14, 0.5, 14), red, { y: 0.31, shadow: 'both', parent: g });
  mesh(G.cyl(0.145, 0.145, 0.04, 14), chrome, { y: 0.56, shadow: 'none', parent: g });   // collar
  mesh(G.sphere(0.145, 14, 10), red, { y: 0.66, sy: 0.6, parent: g });
  mesh(G.box(0.07, 0.09, 0.07), chrome, { y: 0.78, parent: g });   // the bolt on top
  for (const side of [-1, 1]) mesh(G.cyl(0.055, 0.055, 0.1, 10), chrome, { x: side * 0.155, y: 0.38, rz: PI / 2, shadow: 'none', parent: g });
  mesh(G.cyl(0.05, 0.05, 0.09, 10), chrome, { z: 0.155, y: 0.42, rx: PI / 2, shadow: 'none', parent: g });
  return g;
}
/** A hand-whittled birdhouse on its own post: a gable roof, a round entrance, a dowel perch, and one small bird sitting on the ridge. Purely static — no new keep-out radius beyond the post itself. */
function makeBirdhouse() {
  const g = new THREE.Group(), post = mat(0x6b5440, { roughness: 0.9 }), wood = mat(0x9a7a4a, { roughness: 0.85 }),
    roof = mat(0x5a4a38, { roughness: 0.8 }), hole = mat(0x2a2018, { roughness: 1 });
  const postH = 0.85, houseY = postH + 0.11, roofY = postH + 0.22;
  mesh(G.cyl(0.035, 0.04, postH, 8), post, { y: postH / 2, shadow: 'both', parent: g });
  mesh(G.box(0.26, 0.22, 0.22), wood, { y: houseY, parent: g });
  mesh(G.gable(0.3, 0.14, 0.26), roof, { y: roofY, parent: g });
  mesh(G.cyl(0.028, 0.028, 0.012, 10), hole, { y: houseY + 0.02, z: 0.111, rx: PI / 2, shadow: 'none', parent: g });
  noInk(mesh(G.cyl(0.008, 0.008, 0.09, 6), post, { y: houseY - 0.03, z: 0.15, rx: PI / 2, shadow: 'none', parent: g }));
  // the bird: a plump body, a small head, a cone beak, a wedge tail — perched off-centre on the ridge
  const feather = mat(0x6b5a46, { roughness: 0.9 }), belly = mat(0xe8dcc0, { roughness: 0.85 }), beak = mat(0x3a2a1a, { roughness: 0.6 });
  const bird = group(0.08, roofY + 0.07, -0.02, g); bird.rotation.y = -0.5;
  mesh(G.sphere(0.06, 10, 8), feather, { sy: 0.85, parent: bird });
  mesh(G.sphere(0.045, 10, 8), belly, { y: -0.02, z: 0.03, sy: 0.8, sz: 0.7, parent: bird });
  mesh(G.sphere(0.035, 8, 6), feather, { y: 0.045, z: 0.055, parent: bird });
  mesh(G.cone(0.015, 0.03, 6), beak, { y: 0.045, z: 0.09, rx: PI / 2, shadow: 'none', parent: bird });
  mesh(G.cone(0.03, 0.09, 6), feather, { y: 0.0, z: -0.075, rx: -PI / 2.3, sx: 0.5, shadow: 'none', parent: bird });
  return g;
}
/**
 * A backyard clothesline: two T-posts strung with a line, three items of washing pegged along it
 * (a shirt, a pair of trousers, a flat bedsheet) swaying gently as if a breeze keeps catching them.
 * `g.userData.update` rocks each item on its own peg — a fixed phase offset per item so they never
 * swing in lockstep — driven only by the world clock `t`, never the shared `rnd()` or a world's own
 * seeded `r`, so it costs no later draw anywhere else in this build.
 */
function makeClothesline() {
  const g = new THREE.Group(), postMat = mat(0x6b6b6b, { roughness: 0.7, metalness: 0.3 }), lineMat = mat(0xcfc6b0, { roughness: 0.85 });
  for (const side of [-1, 1]) {
    const post = group(side * 1.1, 0, 0, g);
    mesh(G.cyl(0.028, 0.034, 1.7, 8), postMat, { y: 0.85, shadow: 'both', parent: post });
    mesh(G.cyl(0.018, 0.018, 0.5, 6), postMat, { y: 1.62, rz: PI / 2, shadow: 'none', parent: post });   // crossbar
  }
  noInk(mesh(G.cyl(0.007, 0.007, 2.2, 5), lineMat, { y: 1.66, rz: PI / 2, parent: g }));
  const pegs = [];
  const peg = (relx, build) => { const pivot = group(relx, 1.66, 0, g); build(pivot); pegs.push(pivot); };
  peg(-0.72, (p) => {   // a shirt, pegged by the shoulders
    mesh(G.box(0.34, 0.4, 0.02), mat(0xe8e2d4, { roughness: 0.85 }), { y: -0.22, parent: p });
    for (const sx of [-1, 1]) mesh(G.box(0.12, 0.2, 0.02), mat(0xe8e2d4, { roughness: 0.85 }), { x: sx * 0.21, y: -0.08, rz: sx * 0.3, parent: p });
  });
  peg(0, (p) => {   // a flat bedsheet, the widest and heaviest-swaying of the three
    mesh(G.box(0.62, 0.52, 0.015), mat(0xf4f0e6, { roughness: 0.8 }), { y: -0.27, parent: p });
  });
  peg(0.72, (p) => {   // a pair of trousers, pegged at the waistband
    for (const lx of [-1, 1]) mesh(G.box(0.14, 0.46, 0.02), mat(0x3a4a6a, { roughness: 0.85 }), { x: lx * 0.085, y: -0.24, parent: p });
  });
  for (const p of pegs) mesh(G.sphere(0.018, 6, 5), mat(0x4a3a2a, { roughness: 0.9 }), { y: 0.005, shadow: 'none', parent: p });   // the peg itself
  g.userData.update = (dt, t) => { pegs.forEach((p, i) => { p.rotation.z = sin(t * 1.3 + i * 2.1) * 0.1; p.rotation.x = sin(t * 0.9 + i * 1.4) * 0.03; }); };
  return g;
}
/**
 * A "lost cat" notice stapled to a post: a dark frame behind a cream paper square, a crude cat
 * silhouette (one sphere head, two cone ears) near the top, and a row of tear-off phone-number tabs
 * along the bottom edge — one of them already gone.
 */
function makePosterNotice() {
  const g = new THREE.Group(), paper = mat(0xf2e8d0, { roughness: 0.9 }), dark = mat(0x1c1c22, { roughness: 0.7 });
  mesh(G.box(0.46, 0.58, 0.012), dark, { z: -0.005, shadow: 'none', parent: g });
  mesh(G.box(0.42, 0.54, 0.01), paper, { shadow: 'none', parent: g });
  mesh(G.sphere(0.055, 10, 8), dark, { y: 0.12, z: 0.016, shadow: 'none', parent: g });
  for (const sx of [-1, 1]) mesh(G.cone(0.026, 0.05, 6), dark, { x: sx * 0.042, y: 0.165, z: 0.016, rz: sx * 0.5, shadow: 'none', parent: g });
  for (let i = 0; i < 5; i++) { if (i === 2) continue; mesh(G.box(0.06, 0.09, 0.01), paper, { x: -0.16 + i * 0.08, y: -0.315, z: 0.006, shadow: 'none', parent: g }); }
  return g;
}
/**
 * A "missing unit" bulletin bolted to a wall: the same dark-frame-and-paper build as the lost-cat
 * notice, but with a robot-head silhouette (a box head, two antenna rods) standing in for the cat's
 * sphere-and-ears, and a strip of hazard tape along the bottom instead of tear-off phone tabs.
 */
function makeMissingUnitPoster() {
  const g = new THREE.Group(), paper = mat(0xc9d6de, { roughness: 0.85 }), dark = mat(0x1c1c22, { roughness: 0.6, metalness: 0.4 }), amber = mat(0xff9f43, { roughness: 0.6 });
  mesh(G.box(0.46, 0.58, 0.012), dark, { z: -0.005, shadow: 'none', parent: g });
  mesh(G.box(0.42, 0.54, 0.01), paper, { shadow: 'none', parent: g });
  mesh(G.box(0.1, 0.09, 0.012), dark, { y: 0.14, z: 0.016, shadow: 'none', parent: g });
  for (const sx of [-1, 1]) mesh(G.cyl(0.006, 0.006, 0.07, 6), dark, { x: sx * 0.03, y: 0.205, z: 0.016, shadow: 'none', parent: g });
  mesh(G.box(0.4, 0.05, 0.011), amber, { y: -0.26, z: 0.006, shadow: 'none', parent: g });
  for (let i = 0; i < 5; i++) mesh(G.box(0.07, 0.05, 0.013), dark, { x: -0.16 + i * 0.08, y: -0.26, z: 0.007, shadow: 'none', parent: g });
  return g;
}
/**
 * A "lost pocket watch" notice stapled to a lamp post: the same dark-frame-and-paper build as the
 * other two notices, aged to a deeper cream, with a brass watch case and a short loop of fob chain
 * standing in for the cat's silhouette and a single wax seal along the bottom instead of tear tabs or
 * hazard tape.
 */
function makeLostWatchNotice() {
  const g = new THREE.Group(), paper = mat(0xe8dcc0, { roughness: 0.9 }), dark = mat(0x2a1f14, { roughness: 0.7 }), brass = mat(0xc9a227, { roughness: 0.4, metalness: 0.6 }), wax = mat(0x8a1f1f, { roughness: 0.6 });
  mesh(G.box(0.46, 0.58, 0.012), dark, { z: -0.005, shadow: 'none', parent: g });
  mesh(G.box(0.42, 0.54, 0.01), paper, { shadow: 'none', parent: g });
  mesh(G.cyl(0.07, 0.07, 0.012, 16), brass, { y: 0.13, z: 0.016, rx: PI / 2, shadow: 'none', parent: g });
  mesh(G.cyl(0.012, 0.012, 0.03, 6), brass, { y: 0.21, z: 0.016, shadow: 'none', parent: g });
  for (let i = 0; i < 3; i++) mesh(G.sphere(0.012, 6, 5), brass, { x: -0.02 - i * 0.018, y: 0.225 + i * 0.012, z: 0.016, shadow: 'none', parent: g });
  mesh(G.cyl(0.045, 0.045, 0.012, 10), wax, { y: -0.26, z: 0.012, rx: PI / 2, shadow: 'none', parent: g });
  return g;
}
/**
 * A "lost acorn stash" notice nailed straight to a tree trunk: the same dark-frame-and-paper build as
 * the other three, with a weathered bark-plank backing standing in for the frame, a carved pinecone
 * for the cat's silhouette, the robot's head or the watch's case, and four iron nail heads along the
 * bottom instead of tear-off tabs, hazard tape or a wax seal.
 */
function makeForestNotice() {
  const g = new THREE.Group(), bark = mat(0x3a2a1a, { roughness: 0.95 }), paper = mat(0xd8c9a0, { roughness: 0.9 }), ink = mat(0x3a2e22, { roughness: 0.8 }), iron = mat(0x2a2a28, { roughness: 0.6, metalness: 0.4 });
  mesh(G.box(0.46, 0.58, 0.014), bark, { z: -0.007, shadow: 'none', parent: g });
  mesh(G.box(0.4, 0.52, 0.01), paper, { shadow: 'none', parent: g });
  mesh(G.cone(0.05, 0.1, 8), ink, { y: 0.17, z: 0.016, shadow: 'none', parent: g });
  mesh(G.sphere(0.06, 10, 8), ink, { y: 0.07, z: 0.016, sy: 1.25, shadow: 'none', parent: g });
  for (let i = 0; i < 4; i++) mesh(G.sphere(0.014, 6, 5), iron, { x: -0.16 + i * 0.1, y: -0.3, z: 0.013, shadow: 'none', parent: g });
  return g;
}
/**
 * A "lost bucket and spade" notice pinned to a swim-flag pole: the same dark-frame-and-paper build as
 * the other four, with a sun-bleached driftwood plank standing in for the frame, a flattened-sphere
 * crab body and two claw cones for the cat's silhouette, the robot's head, the watch's case or the
 * pinecone, and a row of beach pebbles along the bottom instead of tear-off tabs, hazard tape, a wax
 * seal or nail heads.
 */
function makeBeachNotice() {
  const g = new THREE.Group(), wood = mat(0xc9b89a, { roughness: 0.9 }), paper = mat(0xeee2c4, { roughness: 0.85 }), ink = mat(0x2a2a2a, { roughness: 0.75 }), pebble = mat(0x9a9284, { roughness: 0.95 });
  mesh(G.box(0.46, 0.58, 0.012), wood, { z: -0.005, shadow: 'none', parent: g });
  mesh(G.box(0.4, 0.52, 0.01), paper, { shadow: 'none', parent: g });
  mesh(G.sphere(0.07, 10, 8), ink, { y: 0.14, z: 0.016, sx: 1.3, sy: 0.55, shadow: 'none', parent: g });
  for (const sx of [-1, 1]) mesh(G.cone(0.022, 0.06, 6), ink, { x: sx * 0.09, y: 0.16, z: 0.016, rz: sx * -0.9, shadow: 'none', parent: g });
  for (let i = 0; i < 5; i++) mesh(G.sphere(0.022 + (i % 2) * 0.006, 7, 6), pebble, { x: -0.16 + i * 0.08, y: -0.28, z: 0.012 + (i % 2) * 0.004, shadow: 'none', parent: g });
  return g;
}
/**
 * A "lost mitten" notice nailed to a frost-pale log post: the same dark-frame-and-paper build as the
 * other five, with a weathered pine plank standing in for the dark frame, driftwood or bark, a
 * squashed-sphere mitten body and a stubby thumb cone standing in for the cat's silhouette, the robot's
 * head, the watch's case, the pinecone or the crab, and a row of small icicles hanging off the bottom
 * edge instead of tear-off tabs, hazard tape, a wax seal, nail heads or pebbles.
 */
function makeSnowNotice() {
  const g = new THREE.Group(), wood = mat(0x8a97a0, { roughness: 0.92 }), paper = mat(0xeef3f7, { roughness: 0.85 }), ink = mat(0x33404a, { roughness: 0.7 }), ice = mat(0xcdeeff, { roughness: 0.2, transparent: true, opacity: 0.85 });
  mesh(G.box(0.46, 0.58, 0.012), wood, { z: -0.005, shadow: 'none', parent: g });
  mesh(G.box(0.4, 0.52, 0.01), paper, { shadow: 'none', parent: g });
  mesh(G.sphere(0.065, 10, 8), ink, { y: 0.15, z: 0.016, sx: 1.15, sy: 0.85, shadow: 'none', parent: g });
  mesh(G.cone(0.026, 0.06, 6), ink, { x: 0.08, y: 0.2, z: 0.016, rz: -0.75, shadow: 'none', parent: g });
  for (let i = 0; i < 4; i++) mesh(G.cone(0.016, 0.05 + (i % 2) * 0.02, 5), ice, { x: -0.15 + i * 0.1, y: -0.27, z: 0.012, rx: PI, shadow: 'none', parent: g });
  return g;
}
/**
 * A "lost lollipop" notice stapled to a candy-cane post: the same dark-frame-and-paper build as the
 * other six, with a candy-cane-striped plank standing in for the dark frame, driftwood, bark, wood or
 * pine, a round sucker head on a short stick standing in for the cat's silhouette, the robot's head,
 * the watch's case, the pinecone, the crab or the mitten, and a row of small gumdrops along the
 * bottom instead of tear-off tabs, hazard tape, a wax seal, nail heads, pebbles or icicles.
 */
function makeCandyNotice() {
  const g = new THREE.Group(), stripe = mat(0xffffff, { roughness: 0.4, map: TEX.candyCane() }), paper = mat(0xfff6e0, { roughness: 0.85 }), ink = mat(0x3a2410, { roughness: 0.7 });
  mesh(G.box(0.46, 0.58, 0.012), stripe, { z: -0.005, shadow: 'none', parent: g });
  mesh(G.box(0.4, 0.52, 0.01), paper, { shadow: 'none', parent: g });
  mesh(G.sphere(0.065, 10, 8), ink, { y: 0.17, z: 0.016, shadow: 'none', parent: g });
  mesh(G.cyl(0.018, 0.018, 0.1, 6), ink, { y: 0.07, z: 0.016, shadow: 'none', parent: g });
  const gumHues = [0xff6fb5, 0x7fd7ff, 0xffd54a, 0x8bc34a, 0xffffff];
  for (let i = 0; i < 5; i++) mesh(G.sphere(0.024, 7, 6), mat(gumHues[i], { roughness: 0.5 }), { x: -0.15 + i * 0.075, y: -0.26, z: 0.012, shadow: 'none', parent: g });
  return g;
}
/** The lollipop from Candy Land's own "lost lollipop" notice, found at last: fallen on its side in the
 * grass, stick trailing flat along the ground and the swirl-faced disc tipped up onto its rim, half-
 * sunk in the blades as if it rolled there and stopped. Reuses the same striped side colour and
 * `TEX.lollipop()` swirl face every standing lollipop in this land already wears, just knocked over and
 * scaled down to something a cat-sized visitor could actually have been licking. Pure static scenery —
 * no physics box, no `userData.update` — small enough that the cat just walks over it. */
function makeDroppedLollipop(hue = 345) {
  const g = new THREE.Group(), stick = mat(0xfff8f0, { roughness: 0.6 }), side = mat(new THREE.Color().setHSL(hue / 360, 0.9, 0.55), { roughness: 0.3 }), face = mat(0xffffff, { roughness: 0.3, map: TEX.lollipop(hue) });
  mesh(G.cyl(0.014, 0.014, 0.3, 8), stick, { x: -0.1, y: 0.014, rz: PI / 2, parent: g });
  mesh(G.cyl(0.09, 0.09, 0.045, 24), [side, face, face], { x: 0.14, y: 0.05, rx: 1.35, ry: 0.4, parent: g });
  return g;
}
/**
 * A wind chime hung from an eave: a wooden disc with a handful of metal tubes dangling at different
 * lengths, a wind-catcher on a thread below them. `userData.update` sways the whole thing and, now and
 * then, rings a few soft notes if the cat is close enough to hear.
 */
function makeWindChime(game, o = {}) {
  const g = new THREE.Group();
  const wood = mat(o.wood ?? 0x8a5a32, { roughness: 0.85 }), metal = mat(o.metal ?? 0xcdd3d6, { roughness: 0.3, metalness: 0.7 });
  mesh(G.cyl(0.11, 0.11, 0.02, 16), wood, { shadow: 'both', parent: g });
  const hang = group(0, -0.02, 0, g);
  const N = 5, R = 0.08, tubes = [];
  for (let i = 0; i < N; i++) {
    const a = (i / N) * TAU, len = 0.3 + (i % 3) * 0.09, tx = cos(a) * R, tz = sin(a) * R;
    noInk(mesh(G.cyl(0.004, 0.004, 0.12, 4), metal, { x: tx, y: -0.06, z: tz, shadow: 'none', parent: hang }));
    const tube = mesh(G.cyl(0.012, 0.012, len, 8), metal, { x: tx, y: -0.12 - len / 2, z: tz, shadow: 'both', parent: hang });
    tubes.push({ m: tube, phase: i * 1.7 });
  }
  noInk(mesh(G.cyl(0.004, 0.004, 0.28, 4), metal, { y: -0.3, shadow: 'none', parent: hang }));
  mesh(G.cyl(0.055, 0.055, 0.014, 12), wood, { y: -0.44, shadow: 'both', parent: hang });
  let lastRing = 0;   // a fixed 16 s cycle, not the shared rnd() sequence: a draw here, even at runtime, would shift every other NPC's own idle-gesture roll off the shared stream they all share
  g.userData.update = (dt, t) => {
    hang.rotation.z = sin(t * 0.7) * 0.05; hang.rotation.x = sin(t * 0.55 + 1.3) * 0.04;
    for (const tb of tubes) { tb.m.rotation.x = sin(t * 1.3 + tb.phase) * 0.05; tb.m.rotation.z = cos(t * 1.1 + tb.phase) * 0.05; }
    const ring = floor(t / 16);
    if (ring !== lastRing) { lastRing = ring; const c = game.cat.group.position; if (dist2(g.position.x, g.position.z, c.x, c.z) < 225) SFX.twinkle(); }
  };
  return g;
}

// ---------------------------------------------------------------- portals & doors
/**
 * A floating marker that hangs high above the cat's own house so it can be found from anywhere in the
 * neighbourhood: a badge, a soft halo and a bobbing arrow pointing straight down at the roof.
 */
function makeHomeBeacon(game, x, z, y = 14, emoji = '\u{1F3E0}') {
  const g = group(x, y, z, game.world);
  const sm = new THREE.SpriteMaterial({ map: TEX.badge(emoji), transparent: true, depthWrite: false, sizeAttenuation: true });
  worldBag.track(sm);
  const badge = new THREE.Sprite(sm); badge.scale.set(3, 3, 1); g.add(badge);
  const halo = glowSprite(0xffd36a, 8, 0.4, g);
  // a soft column of light down to the roof, so the marker still reads from across the neighbourhood
  const beamM = basic(0xffd36a, { transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  mesh(G.cyl(0.5, 0.9, 16, 10), beamM, { y: -9, shadow: 'none', parent: g });
  const gold = glowMat(0xffd36a, 1.8, { roughness: 0.4, metalness: 0.2 });
  const arrow = mesh(G.cone(0.42, 0.95, 4), gold, { y: -1.9, rx: PI, ry: PI / 4, shadow: 'none', parent: g });
  const stem = mesh(G.cyl(0.09, 0.09, 0.9, 6), gold, { y: -1.1, shadow: 'none', parent: g });
  g.userData.update = (dt, t) => {
    g.position.y = y + sin(t * 1.5) * 0.35;
    arrow.position.y = -1.9 - 0.18 + sin(t * 3) * 0.18; stem.position.y = arrow.position.y + 0.8;
    halo.material.opacity = 0.3 + sin(t * 2) * 0.12;
    gold.emissiveIntensity = 1.5 + sin(t * 3) * 0.5;
  };
  g.userData.beaconHome = [x, z];
  return g;
}
/** How many gems the park portal shows — and therefore how many are hidden around the neighbourhood. */
const PORTAL_GEMS = 7;
function makeRingPortal(color, o = {}) {
  const g = new THREE.Group(), stone = mat(o.frame ?? 0x555a66, { roughness: 0.9, map: o.engrave ? TEX.stone(30) : null }), R = o.radius ?? 1.05, glow = o.glow ?? 0.5;
  for (const x of [-R - 0.25, R + 0.25]) mesh(G.box(0.4, 2.6, 0.5), stone, { x, y: 1.3, parent: g });
  mesh(G.torus(R + 0.25, 0.22, 8, 30, PI), stone, { y: 1.3, parent: g });
  // gem silhouettes cut into the pillars and the keystone: one per gem hidden in the world outside.
  // `engrave` is that count (true = PORTAL_GEMS); the pillars share the pairs, the arch carries the rest.
  if (o.engrave) {
    const n = o.engrave === true ? PORTAL_GEMS : o.engrave;
    const perPillar = floor(n / 2), onArch = n - perPillar * 2;
    const cut = mat(0x1e2026, { roughness: 1 }), rim = glowMat(color, 0.35, { transparent: true, opacity: 0.5 });
    const carve = (x, y, sx, sy) => { for (const z of [0.26, -0.26]) { mesh(G.gem(), rim, { x, y, z, sx, sy, sz: 0.02, shadow: 'none', parent: g }); mesh(G.gem(), cut, { x, y, z: z * 1.03, sx: sx * 0.75, sy: sy * 0.79, sz: 0.02, shadow: 'none', parent: g }); } };
    for (const s of [-1, 1]) for (let i = 0; i < perPillar; i++) carve(s * (R + 0.25), 0.55 + i * 0.75, 0.12, 0.19);
    for (let i = 0; i < onArch; i++) carve((i - (onArch - 1) / 2) * 0.62, R + 0.5, 0.16, 0.24);
  }
  const rings = [];
  for (let i = 0; i < 3; i++) { const r = mesh(G.torus(R * (0.85 - i * 0.22), 0.035, 8, 40), glowMat(color, 2.2), { y: 1.3, shadow: 'none', parent: g }); rings.push(r); }
  const core = mesh(G.cyl(R * 0.9, R * 0.9, 0.04, 40), basic(color, { transparent: true, opacity: 0.22, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }), { y: 1.3, rx: PI / 2, shadow: 'none', parent: g });
  glowSprite(color, 4.2, glow, g).position.y = 1.3;
  g.userData.light = pointLight(color, 10, 8, 0, 1.4, 0.6, g);
  g.userData.update = (dt, t) => { rings.forEach((r, i) => { r.rotation.y = t * (0.6 + i * 0.4) * (i % 2 ? -1 : 1); r.rotation.x = sin(t * 0.7 + i) * 0.5; }); core.material.opacity = 0.18 + sin(t * 3) * 0.06; };
  return g;
}
/** A tiny glowing gem: faceted, hovering a little, with a halo. */
function makeGem(color, s = 0.1) {
  const g = new THREE.Group();
  const m = mesh(G.gem(), glowMat(color, 1.5, { roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.92 }), { y: s * 1.4, sx: s * 0.7, sy: s, sz: s * 0.7, parent: g });
  glowSprite(color, s * 7, 0.45, g).position.y = s * 1.4;
  g.userData.gem = m; g.userData.s = s;
  return g;
}
/** A cluster of gems on the ground around (x,z) that bob and spin, with one shared point light. */
function makeGemCluster(game, U, x, z, n, colors, r = rnd, spread = 1.4) {
  const gems = [];
  for (let i = 0; i < n; i++) {
    const a = r() * TAU, d = sqrt(r()) * spread, gx = x + cos(a) * d, gz = z + sin(a) * d;
    const gem = makeGem(r.pick(colors), r.range(0.06, 0.13)); gem.position.set(gx, game.physics.ground0(gx, gz), gz); gem.rotation.y = r() * TAU; gem.userData.ph = r() * TAU;
    game.world.add(gem); gems.push(gem);
  }
  const light = pointLight(colors[0], 5, 6, x, game.physics.ground0(x, z) + 0.7, z, game.world);
  U.push((dt, t) => { for (const gem of gems) { gem.rotation.y += dt * 0.8; gem.userData.gem.position.y = gem.userData.s * 1.4 + sin(t * 2 + gem.userData.ph) * 0.03; } light.intensity = 4.5 + sin(t * 2.3) * 1.5; });
  return gems;
}
/** One gem per spot (no shared light) — used for the gems hidden around the neighbourhood. spots = [[x,z,color]] */
function makeGemTrail(game, U, spots, r = rnd) {
  const gems = [];
  for (const [x, z, color] of spots) {
    const gem = makeGem(color, 0.13);
    gem.position.set(x, game.physics.ground0(x, z) + 0.05, z); gem.rotation.y = r() * TAU; gem.userData.ph = r() * TAU;
    game.world.add(gem); gems.push(gem);
  }
  U.push((dt, t) => { for (const gem of gems) { gem.rotation.y += dt * 0.8; gem.userData.gem.position.y = gem.userData.s * 1.4 + sin(t * 2 + gem.userData.ph) * 0.05; } });
  return gems;
}
/** Oriented collider helper: a box rotated by ry (multiples of 90°) around (x,z). */
function addRotBox(game, x, y, z, w, h, d, ry, opts) { const s = abs(sin(ry)) > 0.5; return game.physics.addBox(x, y, z, s ? d : w, h, s ? w : d, opts); }

function makeSlidingDoor(game, x, z, ry, onEnter) {
  const g = group(x, 0, z, game.world); g.rotation.y = ry;
  const metal = mat(0x4a5260, { roughness: 0.3, metalness: 0.85 }), dark = mat(0x1e232b, { roughness: 0.5, metalness: 0.6 });
  mesh(G.box(2.4, 0.3, 0.5), metal, { y: 2.7, parent: g }); for (const px of [-1.15, 1.15]) mesh(G.box(0.3, 2.9, 0.5), metal, { x: px, y: 1.45, parent: g });
  const panels = [];
  for (const s of [-1, 1]) { const p = mesh(G.box(1.0, 2.55, 0.12), dark, { x: s * 0.5, y: 1.27, parent: g }); mesh(G.box(0.7, 1.4, 0.02), glowMat(0x14e0b8, 0.8), { x: -s * 0.1, y: 0.18, z: 0.07, shadow: 'none', parent: p }); panels.push(p); }
  const lamp = mesh(G.sphere(0.09, 10, 8), glowMat(0x23ff7a, 2.2), { y: 2.98, z: 0.2, shadow: 'none', parent: g });
  mesh(G.box(0.8, 0.4, 0.06), mat(0x0d1117, { emissive: 0x14e0b8, emissiveIntensity: 0.5 }), { x: 1.15, y: 1.6, z: 0.28, shadow: 'none', parent: g });
  glowSprite(0x23ff7a, 1.2, 0.5, g).position.set(0, 2.98, 0.25);
  const col = addRotBox(game, x, 1.3, z, 2.0, 2.6, 0.3, ry);
  const st = { open: false, t: 0 };
  g.userData.update = (dt, t) => {
    const cp = game.cat.group.position;
    const near = dist2(cp.x, cp.z, x, z) < 3.2 * 3.2;
    if (near && !st.open) { st.open = true; SFX.slide(); game.physics.removeBox(col); }
    st.t = damp(st.t, st.open ? 1 : 0, 6, dt);
    panels[0].position.x = -0.5 - st.t * 0.95; panels[1].position.x = 0.5 + st.t * 0.95;
    lamp.material.emissiveIntensity = st.open ? 2.5 : 1.2 + sin(t * 6) * 0.8;
  };
  game.addInteractable({ obj: g, radius: 2.6, label: () => 'Step through the airlock', onUse: onEnter });
  return g;
}
function makeWoodenDoor(game, x, z, ry, onEnter) {
  const g = group(x, 0, z, game.world); g.rotation.y = ry;
  const frame = mat(0x5a3a1f, { roughness: 0.9 }), wood = mat(0x8b5a2b, { roughness: 0.85, map: TEX.planks(25, 36) });
  for (const px of [-0.65, 0.65]) mesh(G.box(0.18, 2.3, 0.28), frame, { x: px, y: 1.15, parent: g }); mesh(G.box(1.5, 0.2, 0.28), frame, { y: 2.3, parent: g });
  mesh(G.box(1.5, 0.08, 0.6), frame, { y: 0.04, parent: g });
  const door = group(-0.56, 0, 0, g);
  mesh(G.box(1.1, 2.18, 0.08), wood, { x: 0.56, y: 1.1, parent: door });
  for (let i = 0; i < 2; i++) mesh(G.box(0.95, 0.06, 0.1), frame, { x: 0.56, y: 0.55 + i * 1.1, parent: door });
  mesh(G.sphere(0.045, 8, 6), mat(0xd4af37, { metalness: 0.9, roughness: 0.3 }), { x: 1.0, y: 1.05, z: 0.08, shadow: 'none', parent: door });
  mesh(G.box(0.5, 0.36, 0.05), mat(0xf5e6c8, { roughness: 0.8 }), { y: 2.65, parent: g });
  const sign = new THREE.Mesh(G.plane(0.5, 0.36), new THREE.MeshBasicMaterial({ map: TEX.neonText('?', '#c0392b'), transparent: true })); worldBag.track(sign.material); sign.position.set(0, 2.65, 0.03); g.add(sign);
  pointLight(0xfff1c0, 10, 7, 0, 2.6, 1.2, g);
  const col = addRotBox(game, x, 1.15, z, 1.4, 2.3, 0.3, ry);
  const st = { open: false };
  game.addInteractable({ obj: g, radius: 2.4, label: () => st.open ? 'Step through' : 'Open the wooden door', onUse: () => {
    if (!st.open) { st.open = true; SFX.door(); game.physics.removeBox(col); tween(0.8, (k) => { door.rotation.y = -1.9 * k; }, () => setTimeout(onEnter, 250)); }
    else onEnter();
  } });
  return g;
}
function makeTimeDoor(game, x, z, ry) {
  const g = group(x, 0, z, game.world); g.rotation.y = ry;
  const dark = mat(0x2a1544, { roughness: 0.6, emissive: 0x5a2d9a, emissiveIntensity: 0.25 }), gold = mat(0xd4af37, { metalness: 0.9, roughness: 0.3 });
  for (const px of [-1.05, 1.05]) { mesh(G.box(0.36, 3.2, 0.4), dark, { x: px, y: 1.6, parent: g }); mesh(G.box(0.5, 0.16, 0.5), gold, { x: px, y: 3.25, parent: g }); mesh(G.box(0.5, 0.16, 0.5), gold, { x: px, y: 0.08, parent: g }); }
  mesh(G.box(2.6, 0.4, 0.4), dark, { y: 3.45, parent: g }); mesh(G.cone(0.6, 0.7, 4), gold, { y: 3.95, ry: PI / 4, parent: g });
  const face = mesh(G.cyl(0.42, 0.42, 0.06, 32), mat(0xffffff, { map: TEX.clockFace(), roughness: 0.6 }), { y: 3.45, z: 0.22, rx: PI / 2, shadow: 'none', parent: g });
  const rings = [[0x00e5ff, 0.8], [0xff40ff, 0.58], [0xffe040, 0.36]].map(([c, r]) => mesh(G.torus(r, 0.04, 8, 40), glowMat(c, 0.5), { y: 1.6, shadow: 'none', parent: g }));
  const core = mesh(G.cyl(0.86, 0.86, 0.04, 40), basic(0x7a4dff, { transparent: true, opacity: 0.0, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }), { y: 1.6, rx: PI / 2, shadow: 'none', parent: g });
  const halo = glowSprite(0x9a6bff, 4.5, 0.0, g); halo.position.y = 1.6;
  const light = pointLight(0x9a6bff, 0, 9, 0, 1.7, 0.6, g);
  const c = cos(ry), s = sin(ry);
  for (const px of [-1.05, 1.05]) game.physics.addBox(x + px * c, 1.6, z - px * s, 0.6, 3.2, 0.6);
  const st = { active: false, k: 0 };
  g.userData.activate = () => { st.active = true; };
  g.userData.update = (dt, t) => {
    st.k = damp(st.k, st.active ? 1 : 0, 2, dt);
    rings.forEach((r, i) => { r.rotation.y = t * (0.4 + st.k * 1.4) * (i % 2 ? -1 : 1) * (1 + i * 0.5); r.rotation.x = sin(t * 0.9 + i) * (0.3 + st.k * 0.4); r.material.emissiveIntensity = 0.5 + st.k * 2.2 + (st.active ? sin(t * 4 + i) * 0.4 : 0); });
    core.material.opacity = st.k * (0.22 + sin(t * 3) * 0.06); halo.material.opacity = st.k * 0.55; light.intensity = st.k * 16;
    face.rotation.z = t * 0.3;
  };
  return g;
}

// ---------------------------------------------------------------- candy land
function makeCandyCane(h = 3) {
  const g = new THREE.Group(), stripe = mat(0xffffff, { roughness: 0.35, map: TEX.candyCane() });
  mesh(G.cyl(0.13, 0.13, h, 12), stripe, { y: h / 2, parent: g });
  mesh(G.torus(0.42, 0.13, 10, 20, PI), stripe, { x: 0.42, y: h, parent: g });
  g.userData.col = [0.5, h];
  return g;
}
function makeLollipop(size, hue, stickH) {
  const g = new THREE.Group(), side = mat(new THREE.Color().setHSL(hue / 360, 0.9, 0.55), { roughness: 0.3 }), face = mat(0xffffff, { roughness: 0.3, map: TEX.lollipop(hue) });
  mesh(G.cyl(0.05 * size, 0.05 * size, stickH, 8), mat(0xfff8f0, { roughness: 0.6 }), { y: stickH / 2, parent: g });
  mesh(G.cyl(size, size, 0.16 * size, 32), [side, face, face], { y: stickH + size * 0.9, rx: PI / 2, rz: 0.15, parent: g });
  return g;
}
/**
 * A giant jawbreaker on display: the same swirled lollipop-face texture (`TEX.lollipop(hue)`) every
 * ordinary lollipop already wears, blown up onto a squat barrel-sized disc with no stick at all,
 * standing upright on its own rim on a short wooden plinth. Static: nothing about it moves.
 */
function makeGiantJawbreaker(hue) {
  const g = new THREE.Group(), wood = mat(0x8a5a32, { roughness: 0.85 });
  mesh(G.cyl(0.46, 0.5, 0.26, 20), wood, { y: 0.13, shadow: 'both', parent: g });                                    // plinth
  const side = mat(new THREE.Color().setHSL(hue / 360, 0.9, 0.5), { roughness: 0.3 }), face = mat(0xffffff, { roughness: 0.3, map: TEX.lollipop(hue) });
  mesh(G.cyl(0.52, 0.52, 0.4, 36), [side, face, face], { y: 0.26 + 0.52, rx: PI / 2, shadow: 'both', parent: g });   // the jawbreaker itself, upright on the plinth
  return g;
}
function makeGumdrops(game, spots, r) {
  const pts = scatterPoints(game, spots, r, 0.5), total = pts.length;
  if (!total) return;
  const im = new THREE.InstancedMesh(G.cyl(0.45, 0.62, 0.9, 14), mat(0xffffff, { roughness: 0.35 }), total);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), Pv = new THREE.Vector3(), C = new THREE.Color();
  let i = 0;
  for (const [x, z] of pts) {
    const s = r.range(0.35, 0.8);
    M.compose(Pv.set(x, game.physics.ground0(x, z) + s * 0.45, z), Q, S.set(s, s, s)); im.setMatrixAt(i, M);
    im.setColorAt(i, C.setHSL(r.pick([0.0, 0.1, 0.16, 0.33, 0.55, 0.75, 0.9]), 0.85, 0.55));
    i++;
  }
  im.instanceColor.needsUpdate = true; im.castShadow = true; game.world.add(im); worldBag.track(im);
}
function makeCandyBridge(game, x, z, width, span) {
  const g = group(x, 0, z, game.world), wafer = mat(0xd9a066, { roughness: 0.9 }), choc = mat(0x5a2d12, { roughness: 0.7 });
  mesh(G.box(width, 0.3, span), wafer, { y: 0.15, shadow: 'both', parent: g }); game.physics.addBox(x, 0.15, z, width, 0.3, span, { cam: false });
  for (let i = 0; i < 5; i++) mesh(G.box(width, 0.04, 0.12), choc, { y: 0.32, z: -span / 2 + 0.3 + i * (span - 0.6) / 4, shadow: 'none', parent: g });
  for (const sx of [-1, 1]) { const rail = group(sx * (width / 2 - 0.15), 0.3, 0, g);
    for (let i = 0; i < 4; i++) { const c = makeCandyCane(0.9); c.position.z = -span / 2 + 0.4 + i * (span - 0.8) / 3; c.scale.setScalar(0.5); rail.add(c); }
    mesh(G.box(0.1, 0.1, span), mat(0xff4f9a, { roughness: 0.4 }), { y: 0.95, parent: rail }); }
  return g;
}
/** A star piñata: `G.star`'s own flat body turned point-up, a pom-pom at each of its five tips, and a
 * painted face on the front. Returned already facing +Z; hang it from a rope at its own top tip, local
 * (0, outer, 0). */
function makePinata(bodyColor, fringeColors) {
  const g = new THREE.Group(), outer = 0.4, inner = 0.18, depth = 0.26;
  mesh(G.star(outer, inner, depth), mat(bodyColor, { roughness: 0.75 }), { rz: PI, parent: g });
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + PI / 2;
    mesh(G.sphere(0.075, 8, 6), mat(fringeColors[i % fringeColors.length], { roughness: 0.85 }), { x: cos(a) * outer, y: sin(a) * outer, parent: g }); }
  const faceM = mat(0x1a1a1a, { roughness: 0.4 });
  mesh(G.sphere(0.035, 8, 6), faceM, { x: -0.07, y: 0.02, z: depth / 2 + 0.01, parent: g });
  mesh(G.sphere(0.035, 8, 6), faceM, { x: 0.07, y: 0.02, z: depth / 2 + 0.01, parent: g });
  mesh(G.torus(0.06, 0.013, 5, 10, PI), faceM, { y: -0.06, z: depth / 2 + 0.01, rz: PI, parent: g });
  mesh(G.torus(0.045, 0.011, 5, 10), mat(0xe8d9a0, { roughness: 0.9 }), { y: outer + 0.02, rx: PI / 2, parent: g });   // the rope's own loop, tied to the top tip
  return g;
}

/** The sweet-lands' horizon: pastel hills then ice-cream mountains, all outside `clear`. */
function makeCandyHills(parent, r, clear = 70) {
  const pastel = [0xffb6d9, 0xbfe3ff, 0xfff0b3, 0xc8f7c5, 0xe5d0ff, 0xffd1b3];
  for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + r.range(-0.1, 0.1), rad = r.range(16, 32), d = clear + rad * 0.95 + r.range(0, 18); mesh(G.sphere(1, 16, 10), mat(r.pick(pastel), { roughness: 0.9 }), { x: cos(a) * d, y: -3, z: sin(a) * d, sx: rad, sy: r.range(7, 16), sz: rad, shadow: 'none', parent }); }
  // ice-cream mountains: waffle cone + scoops
  for (let i = 0; i < 18; i++) { const a = i / 18 * TAU + r.range(-0.08, 0.08), d = clear * r.range(1.55, 2.1), x = cos(a) * d, z = sin(a) * d, h = r.range(34, 66), w = h * 0.45;
    mesh(G.cone(1, 1, 8), mat(0xd9a066, { roughness: 1 }), { x, y: h * 0.5 - 4, z, sx: w, sy: h, sz: w, shadow: 'none', parent });
    mesh(G.sphere(1, 12, 9), mat(r.pick(pastel), { roughness: 0.9 }), { x, y: h - 4, z, sx: w * 0.75, sy: w * 0.6, sz: w * 0.75, shadow: 'none', parent });
    mesh(G.sphere(1, 12, 9), mat(r.pick([0xffffff, 0xfff0b3, 0xffb6d9]), { roughness: 0.9 }), { x, y: h - 4 + w * 0.7, z, sx: w * 0.5, sy: w * 0.42, sz: w * 0.5, shadow: 'none', parent });
    mesh(G.sphere(1, 8, 6), mat(0xd62839, { roughness: 0.5 }), { x, y: h - 4 + w * 1.15, z, sx: w * 0.12, sy: w * 0.12, sz: w * 0.12, shadow: 'none', parent });
  }
}
function makeMarshmallowBush(r = rnd) {
  const g = new THREE.Group(), n = r.int(3, 5);
  for (let j = 0; j < n; j++) mesh(G.cyl(0.3, 0.32, 0.5, 12), mat(r.pick([0xffffff, 0xfff0f5, 0xffe4ec]), { roughness: 1 }), { x: r.range(-0.4, 0.4), y: 0.25 + (j % 2) * 0.4, z: r.range(-0.4, 0.4), ry: r() * TAU, parent: g });
  return g;
}
function makeDonut(color) {
  const g = new THREE.Group();
  mesh(G.torus(1.1, 0.45, 12, 28), mat(0xd9a066, { roughness: 0.9 }), { y: 1.55, parent: g });
  mesh(G.torus(1.1, 0.47, 12, 28, PI), mat(color, { roughness: 0.5 }), { y: 1.55, parent: g });
  for (let i = 0; i < 24; i++) { const a = r0(i), rr = 1.1 + (i % 3 - 1) * 0.25; mesh(G.box(0.08, 0.03, 0.18), mat(rnd.pick([0xffffff, 0xffd54a, 0x7fd7ff, 0xff6fb5]), { roughness: 0.6 }), { x: cos(a) * rr, y: 1.55 + sin(a) * rr, z: 0.48, rz: a + 0.3, shadow: 'none', parent: g }); }
  return g;
}
const r0 = (i) => PI * 0.05 + i / 24 * PI * 0.9;
/** A tiered chocolate fondue fountain: three stacked cone frustums over a wide basin, with four
 * strawberries on skewers planted round the rim. Static mesh only — no `userData.update` — any drip
 * particles are the caller's own `U.push` timer, same trick the castle's music box and the beehive's
 * smoker already use. */
function makeChocolateFountain() {
  const g = new THREE.Group();
  const choc = mat(0xffffff, { roughness: 0.3, metalness: 0.05, map: TEX.chocolate(), emissive: 0x3a1a08, emissiveIntensity: 0.35 });
  const rim = mat(0x5a2d12, { roughness: 0.7 });
  mesh(G.cyl(1.15, 1.25, 0.3, 20), rim, { y: 0.15, shadow: 'both', parent: g });
  mesh(G.cyl(1.02, 1.02, 0.04, 20), choc, { y: 0.32, shadow: 'none', parent: g });   // pooled chocolate, basin's own surface
  const tiers = [[0.75, 0.9], [0.5, 0.95], [0.3, 1.0]];
  let ty = 0.34;
  for (const [rr, h] of tiers) { mesh(G.cyl(rr * 0.55, rr, h, 16), choc, { y: ty + h / 2, shadow: 'both', parent: g }); ty += h; }
  mesh(G.sphere(0.12, 10, 7), choc, { y: ty + 0.05, shadow: 'none', parent: g });   // the trickling crown at the very top
  for (let i = 0; i < 4; i++) {
    const a = i / 4 * TAU + PI / 4, sx = cos(a) * 1.0, sz = sin(a) * 1.0;
    const sk = group(sx, 0.32, sz, g); sk.rotation.y = -a; sk.rotation.x = -0.35;
    mesh(G.cyl(0.012, 0.012, 0.3, 6), mat(0xc9a24a, { roughness: 0.6 }), { y: 0.15, parent: sk });
    mesh(G.sphere(0.09, 10, 8), mat(0xd62839, { roughness: 0.45 }), { y: 0.3, sy: 1.3, parent: sk });
    mesh(G.cone(0.04, 0.08, 6), mat(0x4a8a3a, { roughness: 0.8 }), { y: 0.42, parent: sk });
  }
  return g;
}

// ---------------------------------------------------------------- robot city
/** A dropped wrench, lying flat on open concrete where someone left it mid-shift: a flat handle, a
 * squared-off head and two stub jaws at the working end. Pure static scenery — no physics box, no
 * `userData.update` — small enough that the cat just walks over it, same footing as a scatter pebble. */
function makeWrench(color = 0x9aa0a8) {
  const g = new THREE.Group();
  const steel = mat(color, { metalness: 0.75, roughness: 0.35 });
  mesh(G.box(0.72, 0.05, 0.1), steel, { x: -0.1, y: 0.025, parent: g });
  mesh(G.box(0.22, 0.05, 0.3), steel, { x: 0.32, y: 0.025, parent: g });
  mesh(G.box(0.1, 0.05, 0.08), steel, { x: 0.38, y: 0.025, z: 0.09, parent: g });
  mesh(G.box(0.1, 0.05, 0.08), steel, { x: 0.38, y: 0.025, z: -0.09, parent: g });
  mesh(G.torus(0.05, 0.015, 6, 12), steel, { x: -0.44, y: 0.025, rx: PI / 2, shadow: 'none', parent: g });
  return g;
}
/** Unit 47, the palm-sized scout-bot named on this yard's own "MISSING" poster: tipped clean over on
 * its side, both wheels in the air, antenna snapped flat and its one LED gone dark. Built from the
 * same box-body-dome-head shape `makeScoutBot()` uses, minus the rig — this one's dead, not wandering
 * — plus a stray bolt a few centimetres out of reach, since the poster says that's what it was chasing
 * when it went missing. Pure static scenery, same footing as the dropped wrench above: no physics box,
 * no `userData.update`. */
function makeUnit47() {
  const g = new THREE.Group();
  const steel = mat(0x7a8a9a, { metalness: 0.65, roughness: 0.4 }), dark = mat(0x2e3238, { metalness: 0.5, roughness: 0.55 }), dead = mat(0x5a2020, { roughness: 0.65 });
  const bot = group(0, 0.11, 0, g);
  mesh(G.box(0.22, 0.17, 0.27), steel, { y: 0.1, parent: bot });
  for (const sx of [1, -1]) mesh(G.cyl(0.065, 0.065, 0.035, 12), dark, { x: sx * 0.13, y: 0.1, rz: PI / 2, parent: bot });
  const dome = group(0, 0.195, 0.05, bot);
  mesh(G.sphere(0.085, 14, 10), steel, { sy: 0.65, parent: dome });
  mesh(G.sphere(0.024, 8, 6), dead, { y: 0.01, z: 0.08, shadow: 'none', parent: dome });
  mesh(G.cyl(0.005, 0.005, 0.09, 6), dark, { y: 0.09, rz: 0.9, parent: dome });
  mesh(G.sphere(0.016, 8, 6), dead, { x: 0.065, y: 0.14, shadow: 'none', parent: dome });
  bot.rotation.z = PI / 2 * 0.98;
  mesh(G.cyl(0.018, 0.009, 0.02, 6), dark, { x: 0.22, y: 0.01, z: 0.05, parent: g });
  return g;
}
function makeSkyscraper(w, h, d, seed) {
  const g = new THREE.Group(), f = TEX.facade(seed % 6);
  const side = mat(0x161a24, { roughness: 0.6, metalness: 0.3, map: f.map, emissiveMap: f.emissive, emissive: 0xffffff, emissiveIntensity: 1.1 });
  side.map = f.map.clone(); side.emissiveMap = f.emissive.clone(); side.map.needsUpdate = side.emissiveMap.needsUpdate = true;
  side.map.repeat.set(max(1, Math.round(w / 5)), max(1, Math.round(h / 12))); side.emissiveMap.repeat.copy(side.map.repeat);
  worldBag.track(side.map); worldBag.track(side.emissiveMap);
  const top = mat(0x0f1118, { roughness: 0.8 });
  mesh(G.box(w, h, d), [side, side, top, top, side, side], { y: h / 2, shadow: 'both', parent: g });
  mesh(G.box(w * 0.4, 1, d * 0.4), top, { y: h + 0.5, parent: g });
  if (h > 24) { mesh(G.cyl(0.08, 0.12, 4, 6), top, { y: h + 3, parent: g }); const b = mesh(G.sphere(0.25, 8, 6), glowMat(0xff3030, 2.5), { y: h + 5.1, shadow: 'none', parent: g }); g.userData.beacon = b; }
  return g;
}
/**
 * A rooftop radar dish for one hand-placed skyscraper: a short mast, a yoke sweeping slow circles in
 * azimuth, and the dish itself nodding through a shallower elevation scan inside that turn. Driven only
 * by the world clock `t` passed into its own update tick, never `r()` or the shared `rnd()`, so it draws
 * nothing from either sequence and can't shift any later wardrobe pick in this build or any built after
 * it. Sets `g.userData.update` on the skyscraper group itself (the caller still has to push it to `U`),
 * the same pattern the furnace, drone and conveyor belts already use.
 */
function addRadarDish(g, h) {
  const steel = mat(0x5a6470, { metalness: 0.8, roughness: 0.3 }), dishM = mat(0xc9ced4, { metalness: 0.55, roughness: 0.35 });
  const mast = group(0, h, 0, g);
  mesh(G.cyl(0.07, 0.09, 0.9, 8), steel, { y: 0.45, parent: mast });
  const yoke = group(0, 0.9, 0, mast);
  const dish = group(0, 0, 0, yoke);
  mesh(G.cyl(0.5, 0.5, 0.05, 20), dishM, { rx: PI / 2, parent: dish });
  mesh(G.torus(0.5, 0.025, 6, 20), steel, { rx: PI / 2, shadow: 'none', parent: dish });
  mesh(G.cyl(0.025, 0.025, 0.38, 6), steel, { y: 0.03, z: 0.28, rx: -0.55, parent: dish });
  const blip = mesh(G.sphere(0.035, 8, 6), glowMat(0x7dd8ff, 1.6), { y: 0.03, z: 0.44, shadow: 'none', parent: dish });
  g.userData.update = (dt, t) => {
    yoke.rotation.y = t * 0.22;
    dish.rotation.x = -0.3 + sin(t * 0.35) * 0.22;
    blip.material.emissiveIntensity = 1.0 + max(0, sin(t * 2.6)) * 1.4;
  };
  return g;
}
function makeConveyor(game, x, z, len, dir = 1) {
  const g = group(x, 0, z, game.world), frame = mat(0x3a4048, { roughness: 0.5, metalness: 0.7 }), beltM = mat(0x1c1f24, { roughness: 0.9 });
  const belt = mesh(G.box(1.6, 0.16, len), beltM, { y: 0.62, parent: g });
  for (const sx of [-0.9, 0.9]) mesh(G.box(0.12, 0.3, len), frame, { x: sx, y: 0.65, parent: g });
  for (let i = 0; i < len / 1.5; i++) mesh(G.box(1.9, 0.5, 0.12), frame, { y: 0.25, z: -len / 2 + 0.6 + i * 1.5, parent: g });
  for (let i = 0; i < len / 0.6; i++) mesh(G.cyl(0.07, 0.07, 1.7, 8), mat(0x6b7480, { metalness: 0.8, roughness: 0.3 }), { y: 0.72, z: -len / 2 + 0.3 + i * 0.6, rz: PI / 2, shadow: 'none', parent: g });
  game.physics.addBox(x, 0.36, z, 1.9, 0.72, len, { cam: false });
  const crateM = mat(0x8a6a3a, { roughness: 0.9, map: TEX.planks(30, 34) }), stripeM = glowMat(0xffb300, 0.6);
  const crates = [];
  for (let i = 0; i < 3; i++) { const c = group(0, 1.06, -len / 2 + i * len / 3, g); mesh(G.box(0.7, 0.7, 0.7), crateM, { parent: c }); mesh(G.box(0.72, 0.1, 0.72), stripeM, { shadow: 'none', parent: c }); crates.push(c); }
  g.userData.update = (dt) => { for (const c of crates) { c.position.z += dir * 0.9 * dt; if (dir > 0 && c.position.z > len / 2 - 0.4) c.position.z = -len / 2 + 0.4; if (dir < 0 && c.position.z < -len / 2 + 0.4) c.position.z = len / 2 - 0.4; } };
  g.userData.crates = crates; g.userData.len = len; g.userData.dir = dir;   // for a Loader robot at the end
  return g;
}
function makeRobotArm(game, x, z) {
  const g = group(x, 0, z, game.world), m = mat(0xe0a020, { roughness: 0.4, metalness: 0.6 }), dark = mat(0x2b2f36, { metalness: 0.8, roughness: 0.3 });
  mesh(G.cyl(0.9, 1.1, 0.5, 16), dark, { y: 0.25, parent: g }); game.physics.addBox(x, 0.6, z, 2.2, 1.2, 2.2, { cam: false });
  const base = group(0, 0.5, 0, g); mesh(G.cyl(0.5, 0.6, 0.8, 12), m, { y: 0.4, parent: base });
  const j1 = group(0, 0.8, 0, base); mesh(G.box(0.5, 2.4, 0.5), m, { y: 1.2, parent: j1 });
  const j2 = group(0, 2.4, 0, j1); mesh(G.box(0.4, 0.4, 2.2), m, { z: 1.1, parent: j2 });
  const claw = group(0, 0, 2.2, j2); mesh(G.box(0.3, 0.3, 0.3), dark, { parent: claw });
  const c1 = mesh(G.box(0.08, 0.5, 0.3), dark, { x: 0.15, y: -0.35, parent: claw }), c2 = mesh(G.box(0.08, 0.5, 0.3), dark, { x: -0.15, y: -0.35, parent: claw });
  mesh(G.sphere(0.1, 8, 6), glowMat(0x00e5ff, 2), { y: 0.25, shadow: 'none', parent: claw });
  g.userData.update = (dt, t) => { base.rotation.y = sin(t * 0.5) * 1.2; j1.rotation.x = sin(t * 0.8) * 0.35 - 0.2; j2.rotation.x = 0.6 + sin(t * 0.8 + 1) * 0.5; claw.rotation.x = -j2.rotation.x - j1.rotation.x; const o = 0.12 + max(0, sin(t * 1.6)) * 0.14; c1.position.x = o; c2.position.x = -o; };
  return g;
}
function makeNeonSign(text, color, w, parent) {
  const g = new THREE.Group();
  mesh(G.box(w + 0.4, w * 0.25 + 0.4, 0.12), mat(0x0f1218, { roughness: 0.6 }), { z: -0.08, parent: g });
  const p = new THREE.Mesh(G.plane(w, w * 0.25), new THREE.MeshBasicMaterial({ map: TEX.neonText(text, color), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); worldBag.track(p.material); g.add(p);
  glowSprite(color, w * 0.9, 0.35, g);
  parent.add(g); return g;
}
function makeFurnace(game, x, z, ry) {
  const g = group(x, 0, z, game.world); g.rotation.y = ry;
  const brick = mat(0x3a2a24, { roughness: 1, map: TEX.brick(10) }), iron = mat(0x2b2f36, { metalness: 0.8, roughness: 0.4 });
  mesh(G.box(4, 3.2, 3), brick, { y: 1.6, shadow: 'both', parent: g }); mesh(G.cyl(0.4, 0.5, 3, 10), iron, { x: -1, y: 4.5, z: -0.5, parent: g });
  mesh(G.box(1.8, 1.4, 0.3), glowMat(0xff6a00, 3.5), { y: 1.1, z: 1.5, shadow: 'none', parent: g });
  mesh(G.box(2.2, 1.8, 0.2), iron, { y: 1.1, z: 1.45, shadow: 'none', parent: g }); for (let i = 0; i < 4; i++) mesh(G.box(2.2, 0.06, 0.24), iron, { y: 0.5 + i * 0.4, z: 1.55, shadow: 'none', parent: g });
  const l = pointLight(0xff7a20, 26, 12, 0, 1.2, 2.6, g);
  glowSprite(0xff7a20, 5, 0.5, g).position.set(0, 1.1, 1.7);
  const c = cos(ry), s = sin(ry), smokeX = x + -1 * c + -0.5 * s, smokeZ = z + 1 * s + -0.5 * c;
  g.userData.update = (dt, t) => { l.intensity = 22 + sin(t * 11) * 4 + sin(t * 23) * 2;
    if (rnd.chance(dt * 4)) game.fx.emit(smokeX, 6.1, smokeZ, { count: 1, color: 0x55585f, speed: 0.2, up: 1.1, life: 3, gravity: -0.15, spread: 0.25 }); };
  game.physics.addBox(x, 1.6, z, abs(c) * 4 + abs(s) * 3, 3.2, abs(s) * 4 + abs(c) * 3);
  return g;
}
/** A free-standing oil vending machine: a tall metal cabinet, a glass front over three rows of oil
 * cans, a coin slot and a little neon "OIL" plate on top. Pure static mesh, same as the gumball
 * machine — no `userData.update`, nothing for the world's `U` list. */
function makeOilVendingMachine(game, x, z, ry) {
  const g = group(x, 0, z, game.world); g.rotation.y = ry;
  const cab = mat(0x3a4048, { roughness: 0.5, metalness: 0.6 }), chrome = mat(0xc8ccd0, { metalness: 0.8, roughness: 0.25 }), dark = mat(0x1a1d22, { roughness: 0.7 });
  mesh(G.box(1.0, 2.1, 0.7), cab, { y: 1.05, shadow: 'both', parent: g });                                    // the cabinet
  mesh(G.box(1.04, 0.14, 0.74), chrome, { y: 2.12, parent: g });                                              // top cap
  const glass = mat(0xaee8ff, { roughness: 0.1, transparent: true, opacity: 0.35 });
  mesh(G.box(0.74, 1.3, 0.04), glass, { y: 1.35, z: 0.36, shadow: 'none', parent: g });                       // display window
  const canColors = [0xffb300, 0xff6a00, 0xe0a020, 0xffd54a];
  for (let row = 0; row < 3; row++) for (let col = 0; col < 3; col++) {
    mesh(G.cyl(0.075, 0.075, 0.22, 10), mat(canColors[(row * 3 + col) % canColors.length], { roughness: 0.4, metalness: 0.3 }), { x: -0.24 + col * 0.24, y: 0.85 + row * 0.33, z: 0.3, shadow: 'none', parent: g });
  }
  mesh(G.box(0.16, 0.1, 0.03), dark, { x: 0.32, y: 1.7, z: 0.36, parent: g });                                 // coin slot plate
  mesh(G.box(0.03, 0.02, 0.01), chrome, { x: 0.32, y: 1.7, z: 0.375, shadow: 'none', parent: g });
  const btnColors = [0xff4040, 0x4ade80, 0x4098ff];
  for (let i = 0; i < 3; i++) mesh(G.cyl(0.035, 0.035, 0.03, 10), glowMat(btnColors[i], 1.2), { x: 0.32, y: 0.55 - i * 0.12, z: 0.37, rx: PI / 2, shadow: 'none', parent: g });
  mesh(G.box(0.3, 0.12, 0.2), dark, { y: 0.16, z: 0.32, parent: g });                                          // dispensing tray
  const sign = makeNeonSign('OIL', '#ffb300', 0.6, g); sign.position.set(0, 2.5, 0);
  const c = cos(ry), s = sin(ry);
  game.physics.addBox(x, 1.05, z, abs(c) * 1.0 + abs(s) * 0.7, 2.1, abs(s) * 1.0 + abs(c) * 0.7);
  return g;
}
/** A jib crane swinging a magnet slowly over a scrap pile. `x,z,ry` are world-space; the scrap pile
 * sits along local +z from the mast, so `ry` should point that side at open ground. */
function makeScrapCrane(game, x, z, ry) {
  const g = group(x, 0, z, game.world); g.rotation.y = ry;
  const steel = mat(0x5a6470, { metalness: 0.75, roughness: 0.35 }), yellow = mat(0xe0a020, { roughness: 0.5, metalness: 0.4 }), dark = mat(0x2b2f36, { metalness: 0.8, roughness: 0.3 });
  const H = 7.2;
  mesh(G.cyl(0.9, 1.1, 0.6, 14), dark, { y: 0.3, parent: g });
  mesh(G.cyl(0.32, 0.4, H, 10), yellow, { y: H / 2 + 0.3, parent: g });
  const pivot = group(0, H + 0.3, 0, g);
  mesh(G.box(0.7, 0.5, 0.7), steel, { parent: pivot });
  const boom = group(0, 0, 0, pivot);
  mesh(G.box(0.4, 0.4, 4.6), yellow, { z: 2.5, parent: boom });
  mesh(G.box(0.4, 0.4, 2.0), yellow, { z: -1.1, parent: boom });
  mesh(G.box(0.8, 0.8, 0.8), dark, { z: -2.0, y: -0.1, parent: boom });
  const trolley = group(0, -0.1, 4.6, boom);
  mesh(G.box(0.5, 0.3, 0.5), dark, { parent: trolley });
  const cable = noInk(mesh(G.cyl(0.03, 0.03, 1, 6), steel, { parent: trolley }));
  const magnet = group(0, -1, 0, trolley);
  const magDisc = mesh(G.cyl(0.55, 0.55, 0.22, 16), glowMat(0xff6a00, 1.2), { parent: magnet });
  mesh(G.torus(0.55, 0.05, 6, 16), dark, { rx: PI / 2, shadow: 'none', parent: magnet });
  // a small pile of scrap sits under the magnet's swing, local +z from the mast
  const scrapM = [mat(0x6b5a4a, { roughness: 0.9 }), mat(0x4a4f58, { roughness: 0.85, metalness: 0.3 }), mat(0x7a6a3a, { roughness: 0.9, metalness: 0.2 })];
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, rr = 0.4 + (i % 3) * 0.35, sx = cos(a) * rr, sz = 4.4 + sin(a) * rr * 0.6;
    mesh(G.box(0.5 + (i % 3) * 0.15, 0.3 + (i % 2) * 0.15, 0.4 + (i % 4) * 0.1), scrapM[i % 3], { x: sx, y: 0.18, z: sz, ry: a * 2, shadow: 'both', parent: g }); }
  game.physics.addBox(x, 0.3, z, 2.2, 0.6, 2.2, { cam: false });
  g.userData.update = (dt, t) => {
    pivot.rotation.y = sin(t * 0.18) * 0.5;
    const bob = sin(t * 0.6) * 0.5 + 0.5, len = 2.0 + bob * (H - 2.0);
    cable.scale.y = len; cable.position.y = -len / 2;
    magnet.position.y = -len;
    magDisc.material.emissiveIntensity = bob < 0.15 ? 2.4 : 1.0;
  };
  return g;
}
// small unmanned forklift robot: chassis on four wheels, a mast with a pair of fork tines at the front
function makeForkliftBot(game) {
  const g = group(0, 0, 0, game.world);
  const body = mat(0xffc11e, { roughness: 0.5, metalness: 0.3 }), dark = mat(0x2b2f36, { metalness: 0.8, roughness: 0.3 }), steel = mat(0x8a939c, { metalness: 0.7, roughness: 0.35 });
  mesh(G.box(0.62, 0.42, 0.9), body, { y: 0.4, shadow: 'both', parent: g });
  mesh(G.box(0.5, 0.3, 0.3), dark, { y: 0.76, z: -0.12, parent: g });   // backrest, no driver — nothing's ever sat here
  const wheels = [];
  for (const [wx, wz] of [[-0.33, 0.28], [0.33, 0.28], [-0.33, -0.28], [0.33, -0.28]]) wheels.push(mesh(G.cyl(0.16, 0.16, 0.14, 12), dark, { x: wx, y: 0.16, z: wz, rz: PI / 2, shadow: 'none', parent: g }));
  const mast = group(0, 0, 0.5, g);
  for (const mx of [-0.18, 0.18]) mesh(G.box(0.06, 1.1, 0.06), steel, { x: mx, y: 0.55, parent: mast });
  const forks = group(0, 0.08, 0, mast);
  mesh(G.box(0.4, 0.24, 0.07), dark, { y: 0.14, parent: forks });
  for (const tx of [-0.14, 0.14]) mesh(G.box(0.07, 0.05, 0.55), dark, { x: tx, z: 0.3, parent: forks });
  const beacon = mesh(G.sphere(0.06, 8, 6), glowMat(0xffae00, 2), { y: 0.95, z: -0.12, shadow: 'none', parent: g });
  g.userData.wheels = wheels; g.userData.forks = forks; g.userData.beacon = beacon;
  return g;
}

// ---------------------------------------------------------------- victorian
function makeVicHouse(o, r = rnd) {
  const { w = 7, d = 7, h = 7.5 } = o, g = new THREE.Group();
  const brick = mat(0x7a4a3a, { roughness: 0.95, map: TEX.brick(o.hue ?? 12).clone() }); brick.map.needsUpdate = true; brick.map.repeat.set(w / 2, h / 2); worldBag.track(brick.map);
  const stone = mat(0x6b6660, { roughness: 0.9 }), slate = mat(0x2d3a42, { roughness: 0.8 }), dark = mat(0x1d1a17, { roughness: 0.8 });
  const glass = mat(0xffd27a, { roughness: 0.2, emissive: 0xffb347, emissiveIntensity: 0.9 });
  mesh(G.box(w, h, d), brick, { y: h / 2, shadow: 'both', parent: g });
  mesh(G.box(w + 0.3, 0.3, d + 0.3), stone, { y: h + 0.1, parent: g });
  mesh(G.gable(d + 0.6, 2.8, w + 0.6), slate, { y: h + 0.2, ry: PI / 2, parent: g });
  for (const cx of [-w * 0.3, w * 0.3]) mesh(G.box(0.7, 1.8, 0.7), mat(0x5a3a30, { roughness: 1, map: TEX.brick(8) }), { x: cx, y: h + 2.4, z: -d * 0.15, parent: g });
  // rows of windows on the front (+z)
  const rows = floor(h / 3), cols = max(2, floor(w / 2.4));
  for (let ry = 0; ry < rows; ry++) for (let c = 0; c < cols; c++) {
    const x = -w / 2 + (c + 0.5) * (w / cols), y = 1.8 + ry * 3, isDoor = ry === 0 && c === 0;
    mesh(G.box(1.2, isDoor ? 2.3 : 1.7, 0.16), stone, { x, y: isDoor ? 1.15 : y, z: d / 2 + 0.03, parent: g });
    if (isDoor) { mesh(G.box(0.95, 2.1, 0.14), mat(0x2f4f4f, { roughness: 0.7 }), { x, y: 1.05, z: d / 2 + 0.08, parent: g }); mesh(G.sphere(0.04, 8, 6), mat(0xd4af37, { metalness: 0.9, roughness: 0.3 }), { x: x + 0.3, y: 1.05, z: d / 2 + 0.17, shadow: 'none', parent: g });
      mesh(G.box(0.24, 0.3, 0.24), glass, { x: x + 0.9, y: 2.3, z: d / 2 + 0.2, shadow: 'none', parent: g }); glowSprite(0xffb060, 1.4, 0.4, g).position.set(x + 0.9, 2.3, d / 2 + 0.35); }
    else { mesh(G.box(0.95, 1.45, 0.14), glass, { x, y, z: d / 2 + 0.08, shadow: 'none', parent: g }); mesh(G.box(0.06, 1.45, 0.16), dark, { x, y, z: d / 2 + 0.1, shadow: 'none', parent: g }); mesh(G.box(0.95, 0.06, 0.16), dark, { x, y, z: d / 2 + 0.1, shadow: 'none', parent: g });
      if (ry === 0 && r.chance(0.5)) mesh(G.box(1.4, 0.12, 0.5), stone, { x, y: y - 0.85, z: d / 2 + 0.25, parent: g }); }
  }
  if (o.bay) { mesh(G.box(2.2, 3.4, 0.9), brick, { x: w * 0.25, y: 1.7, z: d / 2 + 0.4, parent: g }); mesh(G.box(1.6, 1.5, 0.14), glass, { x: w * 0.25, y: 2.0, z: d / 2 + 0.88, shadow: 'none', parent: g }); mesh(G.box(2.5, 0.2, 1.2), slate, { x: w * 0.25, y: 3.5, z: d / 2 + 0.4, parent: g }); }
  return g;
}
function makeIronFence(len) {
  const g = new THREE.Group(), iron = mat(0x1e2426, { roughness: 0.6, metalness: 0.5 }), n = floor(len / 0.35);
  for (let i = 0; i <= n; i++) { const x = -len / 2 + i * (len / n); mesh(G.cyl(0.02, 0.02, 1.2, 5), iron, { x, y: 0.6, shadow: 'none', parent: g }); mesh(G.cone(0.05, 0.14, 5), iron, { x, y: 1.27, shadow: 'none', parent: g }); }
  mesh(G.box(len, 0.05, 0.05), iron, { y: 1.0, parent: g }); mesh(G.box(len, 0.05, 0.05), iron, { y: 0.35, parent: g });
  for (let i = 0; i <= len / 3; i++) mesh(G.box(0.12, 1.35, 0.12), iron, { x: -len / 2 + i * 3, y: 0.68, parent: g });
  return g;
}
function makeClockTower(game, x, z, U) {
  const g = group(x, 0, z, game.world), stone = mat(0x8c8377, { roughness: 0.95, map: TEX.brick(30).clone() }); stone.map.needsUpdate = true; stone.map.repeat.set(3, 9); worldBag.track(stone.map);
  const slate = mat(0x2d3a42, { roughness: 0.8 }), gold = mat(0xd4af37, { metalness: 0.9, roughness: 0.3 });
  mesh(G.box(6, 18, 6), stone, { y: 9, shadow: 'both', parent: g }); mesh(G.box(7, 1, 7), slate, { y: 18.5, parent: g });
  mesh(G.box(5, 5, 5), mat(0xa39b8e, { roughness: 0.9 }), { y: 21.5, parent: g });
  const face = mat(0xffffff, { map: TEX.clockFace(), roughness: 0.5, emissive: 0xfff2c0, emissiveIntensity: 0.35 });
  for (let i = 0; i < 4; i++) { const a = i * PI / 2; mesh(G.cyl(1.8, 1.8, 0.1, 32), face, { x: sin(a) * 2.55, y: 21.5, z: cos(a) * 2.55, rx: PI / 2, ry: a, shadow: 'none', parent: g }); }
  mesh(G.cone(4.2, 5, 4), slate, { y: 26.5, ry: PI / 4, parent: g }); mesh(G.sphere(0.4, 8, 6), gold, { y: 29.2, parent: g });
  mesh(G.cyl(0.05, 0.05, 2, 6), gold, { y: 30.2, parent: g });
  // the spire's own gold rod stood bare since the tower was first built; a weathervane now caps it —
  // a fixed compass cross with a ball at each point, and an arrow that swings with the wind above it
  { const vy = 31.35, cross = group(0, vy, 0, g);
    for (let i = 0; i < 4; i++) { const a = i * PI / 2; mesh(G.box(0.05, 0.05, 0.56), gold, { ry: a, shadow: 'none', parent: cross });
      mesh(G.sphere(0.075, 8, 6), gold, { x: sin(a) * 0.3, z: cos(a) * 0.3, shadow: 'none', parent: cross }); }
    const arrow = group(0, vy + 0.12, 0, g);
    mesh(G.cone(0.16, 0.5, 4), gold, { z: 0.55, rx: PI / 2, ry: PI / 4, shadow: 'none', parent: arrow });
    mesh(G.box(0.05, 0.22, 0.95), gold, { shadow: 'none', parent: arrow });
    mesh(G.box(0.05, 0.3, 0.32), gold, { z: -0.56, shadow: 'none', parent: arrow });
    // a lazy, deterministic wander (two slow sines, never the shared rnd()) rather than a steady spin —
    // a weathervane settles and gusts, it doesn't turn like a pinwheel
    arrow.userData.update = (dt, t) => { arrow.rotation.y = 0.6 + sin(t * 0.17) * 0.9 + sin(t * 0.43) * 0.25; };
    if (U) U.push(arrow.userData.update); }
  mesh(G.box(7.5, 0.6, 7.5), stone, { y: 0.3, parent: g });
  game.physics.addBox(x, 9, z, 7.5, 18, 7.5);
  return g;
}
function makeCarriage(game, x, z, ry) {
  const g = group(x, 0, z, game.world); g.rotation.y = ry;
  const wood = mat(0x2b1d14, { roughness: 0.7 }), red = mat(0x7a1f1f, { roughness: 0.6 }), iron = mat(0x1e2426, { metalness: 0.6, roughness: 0.5 }), gold = mat(0xd4af37, { metalness: 0.9, roughness: 0.3 });
  mesh(G.box(1.8, 1.6, 2.6), wood, { y: 1.5, parent: g }); mesh(G.box(1.9, 0.12, 2.7), red, { y: 2.32, parent: g });
  mesh(G.box(1.4, 0.7, 0.05), mat(0xbfe7ff, { roughness: 0.1, transparent: true, opacity: 0.5 }), { y: 1.7, z: 1.31, shadow: 'none', parent: g });
  for (const s of [-1, 1]) mesh(G.box(0.05, 0.7, 1.0), mat(0xbfe7ff, { roughness: 0.1, transparent: true, opacity: 0.5 }), { x: s * 0.91, y: 1.7, z: 0.3, shadow: 'none', parent: g });
  mesh(G.box(1.6, 0.5, 0.8), wood, { y: 2.0, z: 1.9, parent: g });
  for (const [sx, sz, r] of [[1.0, 1.0, 0.7], [-1.0, 1.0, 0.7], [1.0, -1.0, 0.55], [-1.0, -1.0, 0.55]]) { mesh(G.torus(r, 0.06, 8, 22), iron, { x: sx, y: r, z: sz, ry: PI / 2, parent: g }); for (let i = 0; i < 6; i++) mesh(G.box(0.03, r * 2, 0.03), wood, { x: sx, y: r, z: sz, rx: i * PI / 6, shadow: 'none', parent: g }); }
  mesh(G.box(0.5, 0.3, 0.3), mat(0xffe6a8, { emissive: 0xffc46a, emissiveIntensity: 1.4 }), { x: 0.9, y: 2.2, z: 1.4, shadow: 'none', parent: g }); pointLight(0xffb060, 6, 6, 0.9, 2.2, 1.6, g);
  mesh(G.cyl(0.05, 0.05, 3, 6), wood, { y: 0.9, z: 3.3, rx: PI / 2, parent: g });
  const c = cos(ry), s = sin(ry); game.physics.addBox(x, 1.2, z, abs(c) * 2.2 + abs(s) * 5, 2.4, abs(s) * 2.2 + abs(c) * 5, { cam: false });
  return g;
}
/** A dropped pocket watch, lying open on the cobbles with its lid flipped back and the fob chain
 * spilled out beside it: the same brass case and chain loop as `makeLostWatchNotice()`'s own watch
 * icon, just full-sized, open and knocked over rather than framed on a wall. Pure static scenery —
 * no physics box, no `userData.update` — small enough that the cat just walks over it. */
function makeDroppedWatch() {
  const g = new THREE.Group();
  const brass = mat(0xc9a227, { roughness: 0.4, metalness: 0.6 }), face = mat(0xf4ecd8, { roughness: 0.5 }), ink = mat(0x2a1f14, { roughness: 0.7 });
  mesh(G.cyl(0.16, 0.16, 0.035, 20), brass, { parent: g });
  mesh(G.cyl(0.135, 0.135, 0.012, 20), face, { y: 0.023, parent: g });
  mesh(G.box(0.012, 0.01, 0.1), ink, { y: 0.03, ry: 0.3, parent: g });
  mesh(G.box(0.012, 0.01, 0.06), ink, { y: 0.03, ry: -1.1, parent: g });
  mesh(G.cyl(0.16, 0.16, 0.025, 20), brass, { x: 0.33, y: -0.005, parent: g });   // the lid, flipped open and lying flat alongside
  mesh(G.box(0.1, 0.02, 0.03), brass, { x: 0.165, y: 0.0, parent: g });            // the hinge between case and lid
  mesh(G.cyl(0.015, 0.015, 0.05, 8), brass, { x: -0.19, y: 0.01, rz: PI / 2, parent: g });   // the winding crown
  for (let i = 0; i < 6; i++) mesh(G.torus(0.022, 0.006, 5, 8), brass, { x: -0.25 - i * 0.032, y: 0.005, z: (i % 2 ? 0.022 : -0.022), rx: PI / 2, ry: i * 0.5, parent: g });   // the chain, trailing loose
  return g;
}
