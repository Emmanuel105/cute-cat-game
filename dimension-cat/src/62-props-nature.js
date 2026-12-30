// ============================================================================
// PROPS II — terrain, water, and the set pieces for the shore, peak and woods
// ============================================================================

// ---------------------------------------------------------------- terrain + water
/** Rolling ground: displaces a plane by fn(x,z) and registers fn as the physics ground. */
function makeTerrain(game, fn, material, size = 400, segs = 160) {
  const geo = new THREE.PlaneGeometry(size, size, segs, segs); worldBag.track(geo);
  geo.rotateX(-PI / 2);
  const pos = geo.attributes.position;
  if (pos && pos.array) {
    for (let i = 0; i < pos.count; i++) pos.array[i * 3 + 1] = fn(pos.array[i * 3], pos.array[i * 3 + 2]);
    pos.needsUpdate = true; geo.computeVertexNormals();
  }
  const m = new THREE.Mesh(geo, material); m.receiveShadow = true; m.castShadow = false; game.world.add(m);
  game.physics.terrain = fn;
  return m;
}
/** Smooth 2D value noise (deterministic, cheap) for terrain shaping. */
function bumps(x, z, s = 0.08) {
  return sin(x * s) * cos(z * s * 1.3) * 0.5 + sin(x * s * 2.1 + 1.7) * sin(z * s * 1.7 + 0.4) * 0.3 + cos((x + z) * s * 3.3) * 0.2;
}
/** Ground-following placement helpers. */
function placeT(game, U, obj, x, z, ry = 0, dy = 0) { return place(game, U, obj, x, z, ry, game.physics.ground0(x, z) + dy); }
function boxT(game, x, z, w, h, d, opts) { const y = game.physics.ground0(x, z); return game.physics.addBox(x, y + h / 2, z, w, h, d, opts); }

/** Animated sea: waves in the vertex shader, scrolling texture, foam edge. Returns { mesh, update }. */
function makeSea(game, { x = 0, z = 0, w = 400, d = 400, level = 0, color = 0x2f9fd6, deep = 0x1b6fa8, opacity = 0.86 } = {}) {
  const geo = new THREE.PlaneGeometry(w, d, 90, 90); worldBag.track(geo); geo.rotateX(-PI / 2);
  const wmap = TEX.water().clone(); wmap.needsUpdate = true; worldBag.track(wmap);
  const m = mat(color, { roughness: 0.18, metalness: 0.05, transparent: true, opacity, map: wmap, emissive: deep, emissiveIntensity: 0.18 });
  const uTime = { value: 0 };
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = uTime;
    sh.vertexShader = sh.vertexShader
      .replace('void main() {', 'uniform float uTime;\nfloat waveH(vec2 p){ return sin(p.x*0.35 + uTime*1.4)*0.11 + sin(p.y*0.5 - uTime*1.1)*0.08 + sin((p.x+p.y)*0.22 + uTime*0.7)*0.06; }\nvoid main() {')
      .replace('#include <beginnormal_vertex>', 'float _e = 0.5; vec2 _p = position.xz; float _h = waveH(_p);\nvec3 objectNormal = normalize(vec3(_h - waveH(_p + vec2(_e, 0.0)), _e, _h - waveH(_p + vec2(0.0, _e))));\n#ifdef USE_TANGENT\nvec3 objectTangent = vec3( tangent.xyz );\n#endif')
      .replace('#include <begin_vertex>', 'vec3 transformed = vec3(position); transformed.y += waveH(position.xz);');
  };
  const sea = new THREE.Mesh(geo, m); sea.position.set(x, level, z); sea.receiveShadow = true; game.world.add(sea);
  const update = (dt, t) => { uTime.value = t; m.map.offset.x = t * 0.012; m.map.offset.y = t * 0.008; };
  return { mesh: sea, update };
}

// ---------------------------------------------------------------- shore
function makePalm(r = rnd, h = 4.5) {
  const g = new THREE.Group(), trunk = mat(0x8a6a44, { roughness: 1, map: TEX.bark() }), frond = mat(0x2f8a3a, { roughness: 0.9, side: THREE.DoubleSide }), nut = mat(0x6b4a2a, { roughness: 1 });
  const lean = r.range(-0.18, 0.18), segs = 4;
  let x = 0, y = 0;
  for (let i = 0; i < segs; i++) { const sh = h / segs; mesh(G.cyl(0.13 - i * 0.012, 0.16 - i * 0.012, sh + 0.08, 8), trunk, { x, y: y + sh / 2, rz: lean, parent: g }); x -= sin(lean) * sh; y += cos(lean) * sh; }
  const crown = group(x, y, 0, g);
  const n = r.int(6, 7);
  for (let i = 0; i < n; i++) { const a = i / n * TAU; const f = group(0, 0, 0, crown); f.rotation.y = a; f.rotation.x = 0.35 + r.range(-0.1, 0.15);
    const leaf = mesh(G.box(0.5, 0.03, 2.4), frond, { z: 1.15, rx: 0.35, shadow: 'cast', parent: f }); leaf.userData.base = f.rotation.x; f.userData.leaf = f; }
  for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; mesh(G.sphere(0.14, 8, 6), nut, { x: cos(a) * 0.2, y: -0.15, z: sin(a) * 0.2, parent: crown }); }
  g.userData.crown = crown; g.userData.col = [0.5, h];
  g.userData.update = (dt, t) => { const s = sin(t * 1.1 + x * 3) * 0.06; crown.rotation.z = s; crown.rotation.x = cos(t * 0.9) * 0.04; };
  g.rotation.y = r() * TAU;
  return g;
}
function makeBeachHut(color = 0xff8a65, r = rnd) {
  const g = new THREE.Group(), wall = mat(color, { roughness: 0.9 }), trim = mat(0xfff5e6, { roughness: 0.8 }), roof = mat(0xfff5e6, { roughness: 0.9 }), stripe = mat(0x2f6fd6, { roughness: 0.9 });
  mesh(G.box(2.6, 2.4, 2.4), wall, { y: 1.3, shadow: 'both', parent: g });
  for (let i = 0; i < 3; i++) mesh(G.box(0.36, 2.4, 0.02), trim, { x: -0.9 + i * 0.9, y: 1.3, z: 1.21, shadow: 'none', parent: g });
  mesh(G.gable(2.8, 1.2, 3.0), roof, { y: 2.4, ry: PI / 2, parent: g });
  mesh(G.box(0.8, 1.6, 0.06), stripe, { y: 0.85, z: 1.24, parent: g });
  mesh(G.box(3.0, 0.14, 1.2), mat(0xd9b98a, { roughness: 1, map: TEX.planks(30, 50) }), { y: 0.07, z: 1.8, shadow: 'receive', parent: g });
  mesh(G.box(0.7, 0.5, 0.08), trim, { x: 0.8, y: 1.7, z: 1.23, shadow: 'none', parent: g });
  return g;
}
function makeLighthouse(game, x, z) {
  const g = group(x, 0, z, game.world), white = mat(0xf7f7f2, { roughness: 0.7 }), red = mat(0xd62839, { roughness: 0.6 }), dark = mat(0x2b2f36, { metalness: 0.5, roughness: 0.5 });
  for (let i = 0; i < 6; i++) mesh(G.cyl(1.35 - i * 0.12, 1.5 - i * 0.12, 1.6, 18), i % 2 ? red : white, { y: 0.8 + i * 1.6, shadow: 'both', parent: g });
  mesh(G.cyl(1.1, 0.9, 0.4, 18), dark, { y: 9.8, parent: g });
  mesh(G.cyl(0.7, 0.7, 1.1, 14), mat(0xffe8a0, { roughness: 0.1, transparent: true, opacity: 0.55, emissive: 0xffd77a, emissiveIntensity: 1.6 }), { y: 10.55, shadow: 'none', parent: g });
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; mesh(G.box(0.06, 1.1, 0.06), dark, { x: cos(a) * 0.72, y: 10.55, z: sin(a) * 0.72, shadow: 'none', parent: g }); }
  mesh(G.cone(0.95, 0.9, 14), red, { y: 11.55, parent: g }); mesh(G.sphere(0.12, 8, 6), mat(0xd4af37, { metalness: 0.9, roughness: 0.3 }), { y: 12.1, shadow: 'none', parent: g });
  const beamM = new THREE.MeshBasicMaterial({ color: 0xfff1b8, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }); worldBag.track(beamM);
  const pivot = group(0, 10.55, 0, g);
  const beamGeo = new THREE.ConeGeometry(2.2, 46, 12, 1, true); worldBag.track(beamGeo);
  const beam = mesh(beamGeo, beamM, { z: 23, rx: -PI / 2, shadow: 'none', parent: pivot });
  glowSprite(0xffe8a0, 5, 0.55, g).position.y = 10.6;
  const light = pointLight(0xffe8a0, 40, 40, 0, 10.6, 0, g);
  game.physics.addBox(x, 5, z, 3, 10, 3);
  g.userData.update = (dt, t) => { pivot.rotation.y = t * 0.6; light.intensity = 32 + sin(t * 3) * 6; beam.material.opacity = 0.12 + sin(t * 1.2) * 0.03; };
  return g;
}
function makePier(game, x, z, len, ry = 0) {
  const g = group(x, 0, z, game.world); g.rotation.y = ry;
  const wood = mat(0xb08a5a, { roughness: 0.95, map: TEX.planks(30, 44) }), post = mat(0x6b4a2a, { roughness: 1 });
  mesh(G.box(3.2, 0.2, len), wood, { y: 0.5, z: len / 2, shadow: 'both', parent: g });
  for (let i = 0; i <= len; i += 2.4) for (const s of [-1, 1]) { mesh(G.cyl(0.11, 0.13, 1.6, 8), post, { x: s * 1.45, y: 0.1, z: i, parent: g }); mesh(G.cyl(0.05, 0.05, 1.0, 6), post, { x: s * 1.45, y: 1.1, z: i, parent: g }); }
  for (const s of [-1, 1]) mesh(G.box(0.08, 0.08, len), post, { x: s * 1.45, y: 1.55, z: len / 2, shadow: 'none', parent: g });
  const c = cos(ry), s = sin(ry), cx = x + s * len / 2, cz = z + c * len / 2;
  game.physics.addBox(cx, 0.3, cz, abs(c) * 3.2 + abs(s) * len, 0.6, abs(s) * 3.2 + abs(c) * len, { cam: false });
  for (const sd of [-1, 1]) game.physics.addBox(cx + c * sd * 1.55, 1.1, cz - s * sd * 1.55, abs(c) * 0.2 + abs(s) * len, 1.0, abs(s) * 0.2 + abs(c) * len, { cam: false, walk: false });
  return g;
}
function makeUmbrella(hue = 0) {
  const g = new THREE.Group(), pole = mat(0xf0f0f0, { roughness: 0.5 }), canopyA = mat(new THREE.Color().setHSL(hue / 360, 0.85, 0.55), { roughness: 0.8, side: THREE.DoubleSide }), canopyB = mat(0xffffff, { roughness: 0.8, side: THREE.DoubleSide });
  mesh(G.cyl(0.03, 0.03, 2.2, 6), pole, { y: 1.1, rz: 0.12, parent: g });
  const top = group(-0.13, 2.15, 0, g); top.rotation.z = 0.12;
  for (let i = 0; i < 8; i++) { const wedge = new THREE.ConeGeometry(1.2, 0.5, 3, 1, true, i * PI / 4, PI / 4); worldBag.track(wedge); mesh(wedge, i % 2 ? canopyA : canopyB, { y: 0, parent: top }); }
  mesh(G.sphere(0.06, 8, 6), pole, { y: 0.28, shadow: 'none', parent: top });
  return g;
}
/** A raised wooden lifeguard chair: A-frame legs, a small platform, a seat and backrest, a ladder up the back, and a ring buoy hung on one leg. */
function makeLifeguardChair() {
  const g = new THREE.Group(), wood = mat(0xf3ede0, { roughness: 0.85, map: TEX.planks(24, 40) }), trim = mat(0xd62839, { roughness: 0.7 });
  const legH = 1.7;
  for (const [sx, sz] of [[-0.5, -0.45], [0.5, -0.45], [-0.5, 0.45], [0.5, 0.45]]) mesh(G.cyl(0.06, 0.085, legH, 8), wood, { x: sx * 1.05, y: legH / 2, z: sz * 1.05, rx: -sz * 0.16, rz: sx * 0.16, parent: g });
  for (const sz of [-0.45, 0.45]) mesh(G.box(1.9, 0.05, 0.05), wood, { y: legH * 0.55, z: sz * 0.99, parent: g });
  for (const sx of [-0.5, 0.5]) mesh(G.box(0.05, 0.05, 0.85), wood, { x: sx * 1.05, y: legH * 0.4, parent: g });
  mesh(G.box(1.3, 0.08, 1.0), wood, { y: legH + 0.04, shadow: 'both', parent: g });
  mesh(G.box(1.0, 0.06, 0.7), wood, { y: legH + 0.14, z: -0.1, parent: g });
  mesh(G.box(1.0, 0.55, 0.06), wood, { y: legH + 0.4, z: -0.44, rx: -0.12, parent: g });
  mesh(G.box(1.1, 0.06, 0.1), trim, { y: legH + 0.66, z: -0.48, rx: -0.12, parent: g });
  for (let i = 0; i < 5; i++) mesh(G.cyl(0.02, 0.02, 0.55, 6), wood, { y: 0.3 + i * 0.32, z: 0.62, rx: PI / 2, parent: g });
  for (const sx of [-0.24, 0.24]) mesh(G.cyl(0.025, 0.025, legH + 0.1, 6), wood, { x: sx, y: (legH + 0.1) / 2, z: 0.62, parent: g });
  mesh(G.torus(0.22, 0.045, 8, 16), trim, { x: -0.58, y: legH * 0.62, z: -0.5, ry: PI / 2, parent: g });
  return g;
}
/** A swim flag on a pole — a red-over-yellow patrol flag that flutters in the wind. `phase` staggers a pair so they don't flap in lockstep. */
function makeSwimFlag(phase = 0) {
  const g = new THREE.Group(), pole = mat(0xe8e2d4, { roughness: 0.6 });
  mesh(G.cyl(0.022, 0.028, 2.3, 6), pole, { y: 1.15, parent: g });
  const flag = group(0, 2.05, 0, g);
  mesh(G.box(0.44, 0.15, 0.02), mat(0xd62839, { roughness: 0.85 }), { x: 0.23, y: 0.08, parent: flag });
  mesh(G.box(0.44, 0.15, 0.02), mat(0xffd54a, { roughness: 0.85 }), { x: 0.23, y: -0.08, parent: flag });
  g.userData.update = (dt, t) => { flag.rotation.y = 0.45 + sin(t * 2.6 + phase) * 0.22; flag.rotation.z = sin(t * 1.9 + phase) * 0.05; };
  return g;
}
function makeTowel(color) { const g = new THREE.Group(); mesh(G.box(1.0, 0.03, 1.8), mat(color, { roughness: 1 }), { y: 0.015, shadow: 'receive', parent: g }); for (let i = 0; i < 4; i++) mesh(G.box(1.0, 0.032, 0.12), mat(0xffffff, { roughness: 1 }), { y: 0.016, z: -0.7 + i * 0.47, shadow: 'none', parent: g }); return g; }
function makeSandcastle() {
  const g = new THREE.Group(), sand = mat(0xdcbf85, { roughness: 1, map: TEX.sand().clone() }); sand.map.needsUpdate = true; sand.map.repeat.set(1, 1); worldBag.track(sand.map);
  mesh(G.box(1.6, 0.5, 1.6), sand, { y: 0.25, parent: g });
  for (const [x, z] of [[0.6, 0.6], [-0.6, 0.6], [0.6, -0.6], [-0.6, -0.6]]) { mesh(G.cyl(0.25, 0.28, 0.9, 10), sand, { x, y: 0.45, z, parent: g }); mesh(G.cone(0.3, 0.35, 10), sand, { x, y: 1.05, z, parent: g }); }
  mesh(G.cyl(0.3, 0.32, 1.1, 10), sand, { y: 0.55, parent: g }); mesh(G.cone(0.34, 0.4, 10), mat(0xd62839, { roughness: 0.9 }), { y: 1.3, parent: g });
  mesh(G.box(0.02, 0.2, 0.3), mat(0xffd54a), { x: 0.16, y: 1.6, parent: g }); mesh(G.cyl(0.012, 0.012, 0.5, 4), mat(0x3a2a1a), { y: 1.55, parent: g });
  return g;
}
/** An old wooden chest, lid thrown open, a heaped pile of gold coins spilling over its rim — a real find, for once, after every beach's own `Detectorist` has spent its whole career turning up bottle caps and buttons. Faces +z. */
function makeTreasureChest() {
  const g = new THREE.Group(), wood = mat(0x5a3a22, { roughness: 0.8 }), dark = mat(0x3a2415, { roughness: 0.85 });
  const iron = mat(0x2e2e2e, { metalness: 0.6, roughness: 0.5 }), gold = mat(0xd4af37, { metalness: 0.9, roughness: 0.3 });
  const baseH = 0.5;
  mesh(G.box(0.9, baseH, 0.6), wood, { y: baseH / 2, shadow: 'both', parent: g });                   // trunk
  for (const dx of [-0.2, 0, 0.2]) mesh(G.box(0.02, baseH, 0.61), dark, { x: dx, y: baseH / 2, shadow: 'none', parent: g });   // plank lines
  for (const by of [0.1, baseH - 0.1]) mesh(G.box(0.94, 0.05, 0.64), iron, { y: by, shadow: 'none', parent: g });              // bands
  for (const cx of [-0.44, 0.44]) for (const cz of [-0.29, 0.29]) mesh(G.box(0.05, baseH + 0.02, 0.05), iron, { x: cx, y: baseH / 2, z: cz, shadow: 'none', parent: g });   // corner posts
  const lid = group(0, baseH, -0.3, g); lid.rotation.x = -1.9;                                         // hinged at the back top edge, thrown open
  mesh(G.box(0.94, 0.1, 0.64), wood, { y: 0.05, z: 0.3, shadow: 'both', parent: lid });
  for (const dx of [-0.2, 0, 0.2]) mesh(G.box(0.02, 0.1, 0.65), dark, { x: dx, y: 0.05, z: 0.3, shadow: 'none', parent: lid });
  for (const px of [-0.3, 0.3]) mesh(G.cyl(0.03, 0.03, 0.1, 6), iron, { x: px, y: baseH, z: -0.3, rz: PI / 2, shadow: 'none', parent: g });   // hinge pins
  mesh(G.box(0.1, 0.1, 0.03), iron, { y: baseH - 0.08, z: 0.31, shadow: 'none', parent: g });           // hasp, hanging loose
  // a heaped pile of coins, fixed positions and tilts so this prop costs no draw from any RNG
  const coinSpots = [[0, 0, 0], [0.12, 0.03, 0.08], [-0.14, 0.02, -0.06], [0.05, 0.07, -0.12], [-0.08, 0.05, 0.14],
    [0.22, 0.01, -0.1], [-0.22, 0.015, 0.05], [0.0, 0.1, 0.0], [0.1, 0.13, 0.04], [-0.06, 0.12, -0.03]];
  for (let i = 0; i < coinSpots.length; i++) { const [cx, cy, cz] = coinSpots[i];
    mesh(G.cyl(0.09, 0.09, 0.025, 10), gold, { x: cx, y: baseH + cy, z: cz, rx: PI / 2 + (i % 3 - 1) * 0.3, ry: i * 0.7, shadow: 'none', parent: g }); }
  return g;
}
/** A long-handled shovel, stuck blade-down in the sand beside a fresh dig. */
function makeShovel() {
  const g = new THREE.Group(), wood = mat(0x8a6a44, { roughness: 0.7 }), steel = mat(0x9aa3ad, { metalness: 0.55, roughness: 0.4 });
  mesh(G.cyl(0.018, 0.018, 1.1, 6), wood, { y: 0.75, rx: 0.12, shadow: 'both', parent: g });
  mesh(G.box(0.03, 0.14, 0.03), wood, { y: 1.28, rx: 0.12, shadow: 'none', parent: g });                // D-handle stub
  mesh(G.box(0.22, 0.3, 0.015), steel, { y: 0.07, rx: 0.12, shadow: 'both', parent: g });                // blade, buried to its shoulder
  return g;
}
/** A dropped bucket and spade, lying together in the dry sand — bright red with a yellow rim, the
 *  same pair the swim-flag notice ("LOST: one bucket and spade, bright red...") has been describing
 *  since round ~462 with nothing to show for it. The bucket lies on its side, tipped most of the way
 *  over with a small mound of sand slumped out its open mouth; a toy-scaled spade (a bright handle and
 *  a pale little trowel blade, nothing like `makeShovel()`'s full-sized digging tool) lies flat beside
 *  it, half-buried. Pure static mesh, no physics box and no `userData.update` — a walk-past find, not
 *  a greet. Takes no random generator at all, so dropping it in draws from neither the shared global
 *  `rnd()` sequence nor a world's own seeded `r()` — it can go anywhere, in any build order, without
 *  nudging a single later draw. */
function makeDroppedBucketAndSpade() {
  const g = new THREE.Group();
  const bucketM = mat(0xd62839, { roughness: 0.6 }), rimM = mat(0xffd54a, { roughness: 0.6 }), sandM = mat(0xdcbf85, { roughness: 1 });
  const bucket = group(0, 0.13, 0, g); bucket.rotation.z = PI / 2 - 0.12; bucket.rotation.x = 0.08;
  mesh(G.cyl(0.16, 0.13, 0.26, 10), bucketM, { shadow: 'cast', parent: bucket });
  mesh(G.torus(0.16, 0.012, 5, 12), rimM, { y: 0.13, rx: PI / 2, shadow: 'none', parent: bucket });
  mesh(G.sphere(0.13, 10, 6), sandM, { x: -0.22, y: 0.02, sy: 0.4, shadow: 'none', parent: g });    // sand slumped out the open mouth
  mesh(G.sphere(0.08, 8, 6), sandM, { x: -0.33, y: 0.012, z: 0.05, sy: 0.3, shadow: 'none', parent: g });
  const spadeM = mat(0xffd54a, { roughness: 0.7 }), bladeM = mat(0xf7f3ec, { roughness: 0.6 });
  const spade = group(0.28, 0.015, -0.2, g); spade.rotation.y = 0.5;
  mesh(G.cyl(0.015, 0.015, 0.38, 6), spadeM, { rz: PI / 2, shadow: 'none', parent: spade });
  mesh(G.box(0.1, 0.012, 0.14), bladeM, { x: -0.25, shadow: 'none', parent: spade });                 // flat trowel blade, half-buried
  return g;
}
/** A life-size sand sculpture of a turtle: a domed shell with raised scutes, a head poking out the front, four flipper nubs and a stub of a tail — a quieter, more patient cousin of the sandcastle. */
function makeSandTurtle() {
  const g = new THREE.Group(), sand = mat(0xdcbf85, { roughness: 1, map: TEX.sand().clone() }); sand.map.needsUpdate = true; sand.map.repeat.set(1, 1); worldBag.track(sand.map);
  const ridge = mat(0xc9a86a, { roughness: 1 });
  mesh(G.sphere(0.95, 16, 10), sand, { y: 0.52, sy: 0.56, parent: g });               // the shell
  for (const [sx, sz] of [[0, 0.3], [0, -0.05], [0, -0.42], [0.42, 0.1], [-0.42, 0.1], [0.4, -0.28], [-0.4, -0.28]])
    mesh(G.sphere(0.22, 10, 8), ridge, { x: sx, y: 0.95, z: sz, sy: 0.32, parent: g });   // scutes
  mesh(G.sphere(0.26, 10, 8), sand, { y: 0.42, z: 0.95, sy: 0.85, sz: 0.9, parent: g });  // head
  for (const ex of [-0.1, 0.1]) mesh(G.sphere(0.03, 6, 5), mat(0x2a2018), { x: ex, y: 0.52, z: 1.16, shadow: 'none', parent: g }); // eyes
  for (const [fx, fz] of [[0.72, 0.55], [-0.72, 0.55], [0.72, -0.55], [-0.72, -0.55]])
    mesh(G.sphere(0.22, 8, 6), sand, { x: fx, y: 0.22, z: fz, sy: 0.45, sx: 1.25, parent: g });   // flippers
  mesh(G.cone(0.14, 0.3, 8), sand, { y: 0.28, z: -1.04, rx: PI / 2, parent: g });     // tail
  return g;
}
/** A surfboard stood nose-down in the sand:the same flattened capsule and racing stripe the boardwalk arch already wears, life-sized and on its own, with a single fin. */
function makeSurfboard(color) {
  const g = new THREE.Group();
  mesh(G.capsule(0.28, 1.2, 10), mat(color, { roughness: 0.4 }), { y: 0.7, sz: 0.22, parent: g });
  mesh(G.box(0.07, 1.5, 0.03), mat(0xffffff, { roughness: 0.6 }), { y: 0.7, z: 0.065, shadow: 'none', parent: g });
  mesh(G.cone(0.09, 0.16, 8), mat(0x1e1e1e, { roughness: 0.7 }), { y: 0.05, z: -0.09, rx: -PI / 2, shadow: 'none', parent: g });
  return g;
}
/** A volleyball net strung between two posts along local X, with a white top tape and a loose cord mesh. Half-width `halfW`, so the whole thing spans `halfW * 2`. `postH`/`netH` default to volleyball's own proportions but can be overridden — badminton's own net (round 522) reuses this same rig at a lower, shallower size instead of a second near-identical function. */
function makeVolleyballNet(halfW = 1.9, poleColor = 0xe8e2d4, { postH = 1.35, netH = 0.85 } = {}) {
  const g = new THREE.Group(), poleM = mat(poleColor, { roughness: 0.6, metalness: 0.4 });
  const netTop = postH - 0.08;
  for (const sx of [-halfW, halfW]) mesh(G.cyl(0.035, 0.045, postH, 8), poleM, { x: sx, y: postH / 2, parent: g });
  mesh(G.box(halfW * 2 + 0.08, 0.05, 0.02), mat(0xffffff, { roughness: 0.8 }), { y: postH - 0.03, shadow: 'none', parent: g });
  const cordM = mat(0x2a2a2a, { roughness: 0.9, transparent: true, opacity: 0.6 });
  for (let i = 0; i < 6; i++) noInk(mesh(G.cyl(0.006, 0.006, halfW * 2, 6), cordM, { y: netTop - (i / 5) * netH, rz: PI / 2, shadow: 'none', parent: g }));
  for (let j = -3; j <= 3; j++) noInk(mesh(G.cyl(0.004, 0.004, netH, 6), cordM, { x: j / 3 * halfW, y: netTop - netH / 2, shadow: 'none', parent: g }));
  return g;
}
/** A ukulele sized for one hand: a waisted body (a small bout above a bigger one), a thin neck, a headstock and four strings. Faces +z (soundboard toward the cat). */
function makeUkulele(color = 0xd9a15a) {
  const g = new THREE.Group(), wood = mat(color, { roughness: 0.55 }), dark = mat(0x2a1c12, { roughness: 0.8 }), string = mat(0xe8e0d0, { roughness: 0.5 });
  mesh(G.cyl(0.1, 0.105, 0.045, 16), wood, { rx: PI / 2, parent: g });                 // lower bout
  mesh(G.cyl(0.065, 0.07, 0.045, 14), wood, { y: 0.15, rx: PI / 2, parent: g });       // upper bout, waisted
  mesh(G.cyl(0.028, 0.028, 0.01, 10), dark, { y: -0.01, z: 0.028, rx: PI / 2, shadow: 'none', parent: g });   // sound hole
  mesh(G.box(0.03, 0.015, 0.06), dark, { y: -0.05, z: 0.028, parent: g });             // bridge
  mesh(G.cyl(0.014, 0.017, 0.42, 8), wood, { y: 0.42, parent: g });                    // neck
  const head = mesh(G.box(0.09, 0.13, 0.025), wood, { y: 0.68, parent: g });           // headstock
  for (const [sx, sy] of [[-0.05, 0.04], [0.05, 0.04], [-0.05, -0.04], [0.05, -0.04]]) mesh(G.cyl(0.007, 0.007, 0.05, 6), dark, { x: sx, y: sy, rz: PI / 2, shadow: 'none', parent: head });
  for (const sx of [-0.012, -0.004, 0.004, 0.012]) noInk(mesh(G.cyl(0.0025, 0.0025, 0.72, 4), string, { x: sx, y: 0.33, z: 0.03, shadow: 'none', parent: g }));
  return g;
}
function makeBuoy(color = 0xd62839) {
  const g = new THREE.Group();
  mesh(G.cyl(0.35, 0.45, 0.5, 12), mat(color, { roughness: 0.5 }), { y: 0.2, parent: g }); mesh(G.cyl(0.45, 0.45, 0.1, 12), mat(0xffffff, { roughness: 0.5 }), { y: 0.5, parent: g });
  mesh(G.cyl(0.06, 0.06, 0.8, 6), mat(0x2b2f36), { y: 0.9, parent: g }); mesh(G.sphere(0.1, 8, 6), glowMat(0xffd54a, 1.5), { y: 1.35, shadow: 'none', parent: g });
  g.userData.update = (dt, t) => { g.position.y = g.userData.y0 + sin(t * 1.4 + g.position.x) * 0.12; g.rotation.x = sin(t * 1.1) * 0.08; g.rotation.z = cos(t * 0.9) * 0.08; };
  return g;
}
/** A woven crab trap: a tapered wicker basket standing on the sand, slats lashed round two hoops,
 *  a narrow funnel neck on top a crab can wander into but never quite work out how to leave by, and a
 *  short coil of rope left trailing off the rim, as if just hauled up and dropped. Faces no particular
 *  way — it sits flat, so `ry` only turns the coil. */
function makeCrabTrap() {
  const g = new THREE.Group(), wood = mat(0x9a7a52, { roughness: 0.85 }), dark = mat(0x5a4030, { roughness: 0.8 }), rope = mat(0xc9a96a, { roughness: 0.95 });
  const R = 0.3, H = 0.42;
  mesh(G.cyl(R, R * 0.74, H, 10), wood, { y: H / 2, parent: g });
  for (const hy of [0.05, H - 0.06]) mesh(G.torus(hy < H / 2 ? R * 1.02 : R * 0.76, 0.02, 5, 14), dark, { y: hy, rx: PI / 2, parent: g });
  const n = 10;
  for (let i = 0; i < n; i++) { const a = i / n * TAU; mesh(G.box(0.025, H * 0.86, 0.025), dark, { x: cos(a) * R * 0.95, z: sin(a) * R * 0.95, y: H / 2, parent: g }); }
  mesh(G.cyl(R * 0.46, R * 0.18, 0.16, 8), dark, { y: H + 0.05, parent: g });   // the funnel neck
  for (let i = 0; i < 3; i++) noInk(mesh(G.torus(0.12 - i * 0.02, 0.016, 5, 10), rope, { x: R + 0.1 + i * 0.03, y: 0.02, rx: PI / 2, ry: i * 0.6, parent: g }));
  return g;
}
function makeBoat(color = 0x3f6fd6) {
  const g = new THREE.Group(), hull = mat(color, { roughness: 0.6 }), wood = mat(0xd9b98a, { roughness: 0.9, map: TEX.planks(30, 50) });
  mesh(G.bodySphere(16, 8), hull, { y: 0.2, sx: 0.8, sy: 0.45, sz: 1.9, parent: g });
  mesh(G.bodySphere(16, 8), wood, { y: 0.3, sx: 0.62, sy: 0.3, sz: 1.7, shadow: 'none', parent: g });
  for (let i = 0; i < 3; i++) mesh(G.box(1.2, 0.06, 0.2), wood, { y: 0.5, z: -0.9 + i * 0.9, parent: g });
  mesh(G.cyl(0.04, 0.04, 2.6, 6), wood, { y: 1.5, parent: g });
  const sail = mesh(G.plane(1.3, 1.8), mat(0xfff8e6, { roughness: 0.9, side: THREE.DoubleSide }), { x: 0.66, y: 1.8, shadow: 'cast', parent: g });
  g.userData.update = (dt, t) => { g.position.y = g.userData.y0 + sin(t * 1.2) * 0.08; g.rotation.z = sin(t * 0.9) * 0.06; g.rotation.x = cos(t * 0.7) * 0.03; sail.rotation.y = sin(t * 0.6) * 0.12; };
  return g;
}
/**
 * A wooden mill wheel bolted to a bank wall, a short axle carrying it out over the water: a
 * through-spoked hub and eight rim boards that dip into the surface as the whole wheel turns on
 * the world clock `t` alone, same deterministic trick the garden pinwheel and the weathervane
 * already use. Faces +z (the axle runs along local z, so the disc itself turns in the x-y plane,
 * the way a real wheel mounted flush to a wall would, rather than lying flat like a pinwheel).
 */
function makeWaterWheel() {
  const g = new THREE.Group(), wood = mat(0x5a3f28, { roughness: 0.85 }), postM = mat(0x3f2c1c, { roughness: 0.9 }), iron = mat(0x26231f, { metalness: 0.55, roughness: 0.55 });
  const R = 0.9, axleY = 0.55, postH = axleY + 0.25;
  mesh(G.box(0.14, postH, 0.14), postM, { y: postH / 2, parent: g });
  mesh(G.box(0.14, 0.14, 0.4), postM, { y: axleY, z: 0.2, parent: g });
  mesh(G.cyl(0.06, 0.06, 0.7, 10), iron, { y: axleY, z: 0.35, rx: PI / 2, parent: g });
  const pivot = group(0, axleY, 0.35, g);
  mesh(G.cyl(0.15, 0.15, 0.5, 10), wood, { rx: PI / 2, parent: pivot });
  for (let i = 0; i < 4; i++) mesh(G.box(R * 1.3, 0.07, 0.07), wood, { rz: i * PI / 4, parent: pivot });
  const n = 8, padLen = 0.3, d = R + padLen / 2;
  for (let i = 0; i < n; i++) { const a = i / n * TAU;
    mesh(G.box(padLen, 0.05, 0.5), wood, { x: cos(a) * d, y: sin(a) * d, rz: a, parent: pivot }); }
  g.userData.update = (dt, t) => { pivot.rotation.z = t * 0.65; };
  return g;
}
function makeRock(r = rnd, color = 0x7d7a72, s = 1) {
  const g = new THREE.Group(), m = mat(color, { roughness: 1, flatShading: true });
  const n = r.int(2, 4); for (let i = 0; i < n; i++) mesh(G.sphere(1, 7, 5), m, { x: r.range(-0.4, 0.4) * s, y: r.range(0.1, 0.4) * s, z: r.range(-0.4, 0.4) * s, sx: r.range(0.5, 0.9) * s, sy: r.range(0.35, 0.7) * s, sz: r.range(0.5, 0.9) * s, ry: r() * TAU, parent: g });
  return g;
}
/** A big conch, standing on its flared lip in the sand: a spiral of shrinking whorls rising to a
 *  point, with a flared outer lip and a pink mouth low on the front — life-sized, big enough to press
 *  an ear to. Reuses the snail's own torus-band trick for the whorls, just taller and wound more times. */
function makeConch() {
  const g = new THREE.Group(), outer = mat(0xe4d2ab, { roughness: 0.55 }), band = mat(0xc49a6a, { roughness: 0.6 }), inner = mat(0xf2a6ab, { roughness: 0.4 });
  const whorls = 4;
  for (let i = 0; i < whorls; i++) mesh(G.torus(0.26 - i * 0.055, (0.26 - i * 0.055) * 0.42, 8, 16), i % 2 ? band : outer, { y: 0.1 + i * 0.1, sy: 0.75, rx: PI / 2, parent: g });
  mesh(G.cone(0.08, 0.16, 10), outer, { y: 0.1 + whorls * 0.1, parent: g });                           // the pointed spire
  mesh(G.torus(0.3, 0.1, 8, 20, PI * 1.3), band, { y: 0.06, z: 0.08, rx: PI / 2, ry: 0.3, parent: g }); // the flared outer lip
  mesh(G.sphere(0.2, 12, 8), inner, { y: 0.08, z: 0.18, sy: 0.4, sz: 0.55, shadow: 'none', parent: g }); // the pink mouth
  return g;
}
/** A shallow tide pool scooped into the sand: a ring of weathered rocks round a shallow water disc,
 *  a beached starfish (flat, `G.star` laid in the XZ plane like the rosette flower-head trick) and a
 *  scatter of small shells, with a sea anemone standing at its centre. The anemone's own crown of
 *  tentacles sits on hinges exactly like the Whisper Woods flower's petals, but returned separately
 *  (`tentacles`) so a world can curl them shut as the cat gets close — the opposite reaction to that
 *  flower's bloom, same as a real anemone recoiling from a prodding finger rather than opening for one. */
function makeTidePool(r = rnd, rad = 0.9) {
  const g = new THREE.Group();
  const water = mat(0x2e9ec8, { roughness: 0.12, metalness: 0.1, transparent: true, opacity: 0.75, map: TEX.water() });
  mesh(G.cyl(rad, rad, 0.05, 24), water, { y: 0.02, shadow: 'receive', parent: g });
  const rockM = mat(0x8a857a, { roughness: 1, flatShading: true });
  for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + r.range(-0.08, 0.08), d = rad + r.range(0.12, 0.3);
    mesh(G.sphere(1, 7, 5), rockM, { x: cos(a) * d, y: r.range(0.03, 0.1), z: sin(a) * d, sx: r.range(0.18, 0.32), sy: r.range(0.1, 0.2), sz: r.range(0.18, 0.32), ry: r() * TAU, parent: g }); }
  // the starfish, half-sunk on the pool floor
  const starM = mat(0xff8f3c, { roughness: 0.6 });
  const star = group(r.range(-0.3, 0.1), 0.017, r.range(-0.25, 0.15), g); star.rotation.y = r() * TAU;
  mesh(G.star(0.16, 0.055, 0.03), starM, { rx: -PI / 2, parent: star });
  // a couple of small shells, half-buried round the rim
  const shellM = mat(0xf0e4c8, { roughness: 0.6 });
  for (let i = 0; i < 3; i++) { const a = r() * TAU, d = r.range(0.35, rad - 0.1); mesh(G.sphere(0.045, 7, 5), shellM, { x: cos(a) * d, y: 0.015, z: sin(a) * d, sy: 0.55, ry: r() * TAU, parent: g }); }
  // the anemone: a short stalk and a crown of tentacles splayed open by default
  const stalkM = mat(0xc77fd6, { roughness: 0.5 }), tentM = mat(0xff8fd6, { roughness: 0.4 });
  const anemone = group(0.3, 0.02, -0.15, g);
  mesh(G.cyl(0.055, 0.07, 0.1, 10), stalkM, { y: 0.05, parent: anemone });
  const tentacles = [];
  const n = 10;
  for (let i = 0; i < n; i++) { const a = i / n * TAU;
    const hinge = group(sin(a) * 0.04, 0.1, cos(a) * 0.04, anemone); hinge.rotation.y = a; hinge.rotation.x = 1.0;
    noInk(mesh(G.cone(0.016, 0.16, 6), tentM, { y: 0.08, parent: hinge }));
    tentacles.push(hinge); }
  return { group: g, water, anemone, tentacles };
}
/** A sensitive plant (real-life Mimosa pudica): a low clump of ferny fronds that stand up and splayed
 *  open normally, each on its own yaw hinge exactly like the Whisper Woods flower's petals, but this
 *  one droops — the whole frond tips down and in toward the stem rather than folding shut in place —
 *  the way a real one collapses when brushed, not the anemone's curl or the flower's bloom. Returns
 *  `fronds` (the hinges) so a world can drive the droop itself; a small puffball flower rides the tip
 *  of frond 0. */
function makeSensitivePlant(r = rnd) {
  const g = new THREE.Group();
  const stemM = mat(0x4a7a3a, { roughness: 0.85 }), leafA = mat(0x6fae4a, { roughness: 0.8, side: THREE.DoubleSide }), leafB = mat(0x8ac96a, { roughness: 0.8, side: THREE.DoubleSide });
  mesh(G.cyl(0.028, 0.045, 0.16, 7), stemM, { y: 0.08, parent: g });
  const n = 4, fronds = [];
  for (let i = 0; i < n; i++) {
    const ang = i / n * TAU + r.range(-0.15, 0.15);
    const hinge = group(0, 0.15, 0, g); hinge.rotation.y = ang;
    const len = r.range(0.3, 0.4);
    mesh(G.cyl(0.011, 0.017, len, 5), stemM, { y: len / 2, parent: hinge });
    for (let p = 0; p < 4; p++) { const py = (p + 0.5) / 4 * len;
      for (const side of [1, -1]) noInk(mesh(G.sphere(0.034, 6, 5), p % 2 ? leafB : leafA, { x: side * 0.05, y: py, sx: 1.5, sy: 0.3, sz: 0.65, parent: hinge })); }
    fronds.push({ hinge, spread: r.range(0.95, 1.2), len });
  }
  const flowerM = mat(0xff8fc8, { roughness: 0.6 }), tip = fronds[0];
  const puff = group(0, tip.len, 0, tip.hinge); mesh(G.sphere(0.025, 8, 6), mat(0x7a9a5a, { roughness: 0.8 }), { parent: puff });
  for (let i = 0; i < 7; i++) { const a = i / 7 * TAU;
    const spike = group(0, 0, 0, puff); spike.rotation.y = a; spike.rotation.x = 1.15;
    noInk(mesh(G.cone(0.012, 0.09, 5), flowerM, { y: 0.045, parent: spike })); }
  return { group: g, fronds };
}
/** Instanced shells / pebbles scattered on the ground. spots = [[x,z,radius,count]] */
function makeScatter(game, spots, geo, colors, r, scale = [0.6, 1.2], yOff = 0.02) {
  const pts = scatterPoints(game, spots, r, 0.3), total = pts.length;
  if (!total) return null;
  const im = new THREE.InstancedMesh(geo, mat(0xffffff, { roughness: 0.7, side: THREE.DoubleSide }), total);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), Pv = new THREE.Vector3(), C = new THREE.Color(), E = new THREE.Euler();
  let i = 0;
  for (const [x, z] of pts) {
    const s = r.range(...scale);
    Q.setFromEuler(E.set(0, r() * TAU, 0));
    M.compose(Pv.set(x, game.physics.ground0(x, z) + yOff * s, z), Q, S.set(s, s, s)); im.setMatrixAt(i, M);
    im.setColorAt(i, C.set(r.pick(colors)));
    i++;
  }
  im.instanceColor.needsUpdate = true; im.castShadow = false; im.receiveShadow = true; game.world.add(im); worldBag.track(im);
  return im;
}

// ---------------------------------------------------------------- hub portals (neighborhood → new worlds) + signpost
/** Signpost at (x,z). entries = [[text, targetX, targetZ]]: every arm is rotated to point at its target. */
function makeSignpost(entries, x = 0, z = 0) {
  const g = new THREE.Group(), wood = mat(0x8a5a32, { roughness: 0.9, map: TEX.planks(28, 32) }), dark = mat(0x5a3a1f, { roughness: 1 });
  mesh(G.cyl(0.07, 0.09, 2.6, 8), dark, { y: 1.3, parent: g });
  mesh(G.cyl(0.11, 0.11, 0.06, 8), dark, { y: 2.62, parent: g }); mesh(G.sphere(0.07, 8, 6), mat(0xd4af37, { metalness: 0.9, roughness: 0.3 }), { y: 2.7, parent: g });
  entries.forEach(([text, tx, tz], i) => {
    const arm = group(0, 2.3 - i * 0.42, 0, g); arm.rotation.y = atan2(-(tz - z), tx - x);   // local +x → world (cos ry, -sin ry)
    mesh(G.box(1.4, 0.3, 0.06), wood, { x: 0.6, parent: arm }); mesh(G.cone(0.15, 0.2, 4), wood, { x: 1.4, ry: PI / 4, rz: -PI / 2, shadow: 'none', parent: arm });
    const label = new THREE.Mesh(G.plane(1.3, 0.3), new THREE.MeshBasicMaterial({ map: TEX.signText(text), transparent: true })); worldBag.track(label.material); label.position.set(0.6, 0, 0.035); arm.add(label);
    const label2 = new THREE.Mesh(G.plane(1.3, 0.3), new THREE.MeshBasicMaterial({ map: TEX.signText(text), transparent: true })); worldBag.track(label2.material); label2.position.set(0.6, 0, -0.035); label2.rotation.y = PI; arm.add(label2);
  });
  return g;
}
/** Local (lx,lz) of a group at (x,z) rotated by ry → world (x,z). */
function localXZ(x, z, lx, lz, ry) { return [x + lx * cos(ry) + lz * sin(ry), z - lx * sin(ry) + lz * cos(ry)]; }
function hubPrompt(game, g, x, z, label, onEnter, color, r = 2.6) {
  game.addInteractable({ obj: g, radius: r, label: () => label, onUse: onEnter });
  g.userData.light = pointLight(color, 10, 8, 0, 1.6, 0, g);
}
/** Boardwalk arch with surfboards and a "SUNNY SHORE" sign. */
function makeBeachGate(game, x, z, ry, onEnter) {
  const g = group(x, 0, z, game.world); g.rotation.y = ry;
  const wood = mat(0xd9b98a, { roughness: 0.9, map: TEX.planks(30, 50) }), post = mat(0x8a6a44, { roughness: 1 });
  for (const s of [-1, 1]) mesh(G.cyl(0.14, 0.16, 3.4, 8), post, { x: s * 1.6, y: 1.7, parent: g });
  mesh(G.box(4.0, 0.5, 0.2), wood, { y: 3.3, parent: g });
  const label = new THREE.Mesh(G.plane(3.6, 0.4), new THREE.MeshBasicMaterial({ map: TEX.signText('SUNNY SHORE  →', '#1d5a7a'), transparent: true })); worldBag.track(label.material); label.position.set(0, 3.3, 0.11); g.add(label);
  const label2 = label.clone(); label2.position.z = -0.11; label2.rotation.y = PI; g.add(label2);
  for (const [s, hue] of [[-1, 190], [1, 45]]) { const b = mesh(G.capsule(0.28, 1.4, 10), mat(new THREE.Color().setHSL(hue / 360, 0.8, 0.6), { roughness: 0.4 }), { x: s * 2.0, y: 1.05, z: 0.1, sz: 0.25, rz: s * 0.2, parent: g }); mesh(G.box(0.08, 1.6, 0.03), mat(0xffffff), { z: 0.07, shadow: 'none', parent: b }); }
  mesh(G.box(3.2, 0.12, 2.4), wood, { y: 0.06, shadow: 'receive', parent: g });
  const swirl = mesh(G.torus(1.05, 0.05, 8, 40), glowMat(0x4fd0ff, 1.8), { y: 1.7, shadow: 'none', parent: g });
  const core = mesh(G.cyl(1.0, 1.0, 0.04, 40), basic(0x7fe0ff, { transparent: true, opacity: 0.2, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }), { y: 1.7, rx: PI / 2, shadow: 'none', parent: g });
  glowSprite(0x7fe0ff, 3.6, 0.4, g).position.y = 1.7;
  for (const s of [-1, 1]) { const [px, pz] = localXZ(x, z, s * 1.6, 0, ry); game.physics.addBox(px, 1.7, pz, 0.5, 3.4, 0.5); }
  g.userData.update = (dt, t) => { swirl.rotation.x = sin(t * 0.8) * 0.4; swirl.rotation.y = t * 0.7; core.material.opacity = 0.16 + sin(t * 2.5) * 0.06; };
  hubPrompt(game, g, x, z, 'Walk to the Sunny Shore', onEnter, 0x7fe0ff);
  return g;
}
/** Gondola station: a stone platform with steps, a timber-and-steel shelter, lanterns and bunting, a cable up into the sky with cabins travelling both ways, and the waiting cabin you board. */
function makeGondolaStation(game, x, z, ry, onEnter, prompt = 'Ride the gondola to Frosty Peak', sign = 'FROSTY PEAK  ↑') {
  const g = group(x, 0, z, game.world); g.rotation.y = ry;
  const steel = mat(0x5a6470, { metalness: 0.8, roughness: 0.4 }), red = mat(0xd62839, { roughness: 0.5, metalness: 0.2 }), glass = mat(0xbfe7ff, { roughness: 0.1, metalness: 0.3, transparent: true, opacity: 0.5 });
  const stone = mat(0x8e8b84, { roughness: 1, map: TEX.stone(30) }), timber = mat(0x6b4a2a, { roughness: 0.95, map: TEX.planks(26, 30) });
  mesh(G.box(6.4, 0.5, 4.6), stone, { y: 0.25, shadow: 'both', parent: g });
  for (let i = 0; i < 3; i++) mesh(G.box(3.0, 0.16, 0.5), stone, { y: 0.08 + i * 0.16, z: 2.3 + (2 - i) * 0.5 + 0.25, shadow: 'receive', parent: g });    // steps down the front
  for (const [sx, sz] of [[-2.6, -1.8], [2.6, -1.8], [-2.6, 1.8], [2.6, 1.8]]) { mesh(G.cyl(0.11, 0.13, 4.4, 8), timber, { x: sx, y: 2.7, z: sz, parent: g }); mesh(G.box(0.5, 0.2, 0.5), stone, { x: sx, y: 0.6, z: sz, parent: g }); }
  mesh(G.box(6.8, 0.22, 5.0), timber, { y: 4.9, parent: g }); mesh(G.gable(5.4, 1.4, 7.2), red, { y: 5.0, ry: PI / 2, parent: g }); mesh(G.gable(5.5, 1.45, 7.3), mat(0xf4f7fb, { roughness: 0.95 }), { y: 5.12, ry: PI / 2, shadow: 'none', parent: g });
  for (const sx of [-2.6, 2.6]) { const lamp = mesh(G.box(0.3, 0.4, 0.3), mat(0xffe6a8, { emissive: 0xffc46a, emissiveIntensity: 1.6 }), { x: sx, y: 3.4, z: 1.8, shadow: 'none', parent: g }); glowSprite(0xffb85a, 1.6, 0.4, lamp); pointLight(0xffb060, 8, 8, sx, 3.4, 2.2, g); }
  for (let i = 0; i < 12; i++) mesh(G.cone(0.14, 0.3, 3), mat([0xd62839, 0x2f6fd6, 0xffd54a, 0x2e9e6e][i % 4], { roughness: 0.9, side: THREE.DoubleSide }), { x: -2.4 + i * 0.44, y: 4.55, z: 1.85, rx: PI, shadow: 'none', parent: g });   // bunting
  mesh(G.box(1.6, 0.06, 0.5), timber, { x: -1.6, y: 0.95, z: -1.4, parent: g }); for (const bx of [-2.3, -0.9]) mesh(G.box(0.08, 0.45, 0.45), steel, { x: bx, y: 0.72, z: -1.4, parent: g });   // bench
  mesh(G.cyl(0.14, 0.14, 3.0, 8), steel, { y: 4.0, z: -0.8, rx: PI / 2, parent: g }); mesh(G.cyl(0.6, 0.6, 0.24, 18), steel, { y: 4.0, z: -0.8, rz: PI / 2, parent: g });   // drive wheel
  // cable up into the sky with two cabins riding it — short and steep, so it climbs clear of the ground and fades into the sky
  // well short of the decorative mountain ring (those start at 1.35x the world's "clear" radius: keep this cable's reach inside that)
  const cableLen = 42, pitch = 0.85;
  const cableG = group(0, 4.0, -0.8, g); cableG.rotation.x = pitch;   // positive: the far end climbs into the sky, not down through the ground
  for (const sx of [-0.35, 0.35]) noInk(mesh(G.cyl(0.028, 0.028, cableLen, 5), mat(0x2b2f36, { metalness: 0.7, roughness: 0.5 }), { x: sx, z: -cableLen / 2, rx: PI / 2, parent: cableG }));
  const riders = [0.18, 0.62].map((k, i) => { const c = group(0, 0, 0, cableG); mesh(G.cyl(0.03, 0.03, 1.0, 6), steel, { y: -0.5, parent: c }); mesh(G.box(1.3, 1.2, 1.3), i ? mat(0x2f6fd6, { roughness: 0.5, metalness: 0.2 }) : red, { y: -1.6, parent: c }); mesh(G.box(1.32, 0.5, 1.32), glass, { y: -1.45, shadow: 'none', parent: c }); c.userData.k = k; c.userData.dir = i ? -1 : 1; return c; });
  // waiting cabin
  const cabin = group(0, 2.4, 0.4, g);
  mesh(G.box(1.6, 1.5, 1.6), red, { y: 0.75, parent: cabin }); mesh(G.box(1.62, 0.64, 1.62), glass, { y: 0.9, shadow: 'none', parent: cabin });
  mesh(G.cyl(0.04, 0.04, 1.2, 6), steel, { y: 1.9, parent: cabin }); mesh(G.box(0.4, 0.2, 0.3), steel, { y: 2.5, parent: cabin });
  mesh(G.box(0.3, 0.8, 0.02), mat(0xd4af37, { metalness: 0.8, roughness: 0.3 }), { x: 0.3, y: 0.7, z: 0.81, shadow: 'none', parent: cabin });
  const label = new THREE.Mesh(G.plane(3.4, 0.4), new THREE.MeshBasicMaterial({ map: TEX.signText(sign, '#ffffff'), transparent: true })); worldBag.track(label.material); label.position.set(0, 5.45, 2.6); g.add(label);
  const label2 = label.clone(); label2.position.z = -2.6; label2.rotation.y = PI; g.add(label2);
  const swirl = mesh(G.torus(0.6, 0.04, 8, 32), glowMat(0x9fe8ff, 1.8), { y: 0.75, z: 0.82, shadow: 'none', parent: cabin });
  glowSprite(0xbfe8ff, 3.0, 0.4, cabin).position.y = 0.75;
  for (const s of [-1, 1]) for (const t of [-1, 1]) { const [px, pz] = localXZ(x, z, s * 2.6, t * 1.8, ry); game.physics.addBox(px, 2.4, pz, 0.35, 4.8, 0.35, { cam: false }); }
  const [bx, bz] = localXZ(x, z, -1.6, -1.4, ry); game.physics.addBox(bx, 0.7, bz, abs(cos(ry)) * 1.6 + abs(sin(ry)) * 0.5, 0.5, abs(sin(ry)) * 1.6 + abs(cos(ry)) * 0.5, { cam: false });
  // the two gondola stations built from this one shared function have had bunting and a dispatch bell
  // for a while now, but neither one has ever actually shown which way the wind up here is blowing —
  // the one instrument a real cable-car station always keeps for its own operators. A windsock now
  // flies from a short mast at the true roof ridge: the two `gable()` meshes above peak at local
  // (0, 6.57, 0) once their own `ry: PI/2` rotation is accounted for (their width axis becomes world
  // z, their depth/ridge axis becomes world x, so the ridge line itself runs along x at z=0) — clear
  // of both sign labels at the gable ends (z=±2.6), the bunting line (z=1.85, y=4.55) and the drive
  // wheel and cable mount below (z=-0.8, y≤4.6). No physics box: nothing below head height can reach
  // this high.
  const white = mat(0xf4f7fb, { roughness: 0.9 });
  const sockMast = group(0, 6.57, 0, g);
  noInk(mesh(G.cyl(0.03, 0.04, 0.9, 8), steel, { y: 0.45, shadow: 'none', parent: sockMast }));
  const sockYoke = group(0, 0.9, 0, sockMast);
  noInk(mesh(G.cyl(0.016, 0.016, 0.2, 6), steel, { x: 0.1, rz: PI / 2, shadow: 'none', parent: sockYoke }));
  const sockLen = 0.5, sockSegs = 4;
  for (let i = 0; i < sockSegs; i++) {
    const r0 = lerp(0.085, 0.022, i / sockSegs), r1 = lerp(0.085, 0.022, (i + 1) / sockSegs);
    mesh(G.cyl(r0, r1, sockLen / sockSegs, 10), i % 2 === 0 ? red : white, { x: 0.2 + (i + 0.5) * (sockLen / sockSegs), rz: PI / 2, shadow: 'none', parent: sockYoke });
  }
  noInk(mesh(G.torus(0.085, 0.01, 6, 14), steel, { x: 0.2, ry: PI / 2, shadow: 'none', parent: sockYoke }));
  const sockLines = ['💨 "Points downhill more often than not. The gondola runs anyway."', '🧭 "Nobody up here has ever agreed on which way it\'s actually blowing."', '😼 Puss watches it swing a while, decides the wind isn\'t chaseable, and gives up.'];
  game.addInteractable({ obj: sockMast, radius: 3.0, label: () => 'Look up at the windsock', onUse: () => { SFX.click(); game.toast(rnd.pick(sockLines), 3000); } });
  // every other landmark worth lingering by now keeps some ambient sound of its own (the Victorian bell,
  // Robot City's whistle, Sunny Shore's foghorn, Candy Land's music box, Whisper Woods' owl) but the
  // gondola stations at both ends of this ride — built from this one shared function — never sounded a
  // thing beyond the cabins' own silent swing. A low brass dispatch bell now rings here on a loop, as if
  // marking a cabin letting go of the cable. The interval is drawn from the shared `rnd()` sequence only
  // inside this `g.userData.update` tick, which the game calls once per frame after the whole world is
  // already built, so it can't shift a single construction-time pick anywhere in either world.
  let bellT = rnd.range(40, 70);
  g.userData.update = (dt, t) => {
    cabin.rotation.z = sin(t * 0.9) * 0.04; cabin.position.y = 2.4 + sin(t * 1.3) * 0.04; swirl.rotation.y = t * 0.8; swirl.rotation.x = sin(t) * 0.3;
    for (const rd of riders) { rd.userData.k = (rd.userData.k + rd.userData.dir * dt * 0.022 + 1) % 1; rd.position.z = -4 - rd.userData.k * (cableLen - 8); rd.rotation.z = sin(t * 0.7 + rd.userData.k * 9) * 0.04; }
    bellT -= dt; if (bellT <= 0) { SFX.gondolaBell(); bellT = rnd.range(85, 125); }
    sockYoke.rotation.y = 0.3 + sin(t * 1.1) * 0.35; sockYoke.rotation.z = sin(t * 2.4) * 0.07;
  };
  hubPrompt(game, g, x, z, prompt, onEnter, 0x9fe8ff, 3.4);
  return g;
}
/** Two log posts, a beam, a carved sign, icicles and lanterns: the welcome gate at the top of the gondola. */
function makeWelcomeArch(game, x, z, ry, text = 'WELCOME TO FROSTY PEAK') {
  const y0 = game.physics.ground0(x, z), g = group(x, y0, z, game.world); g.rotation.y = ry;
  const log = mat(0x6b4a2a, { roughness: 1, map: TEX.bark() }), snow = mat(0xf4f7fb, { roughness: 0.95 }), ice = glowMat(0xbfe8ff, 0.4, { transparent: true, opacity: 0.8, roughness: 0.1 });
  for (const s of [-1, 1]) { mesh(G.cyl(0.16, 0.2, 3.8, 9), log, { x: s * 2.2, y: 1.9, parent: g }); mesh(G.sphere(0.28, 8, 6), snow, { x: s * 2.2, y: 3.85, sy: 0.5, shadow: 'none', parent: g }); const lamp = mesh(G.box(0.28, 0.36, 0.28), mat(0xffe6a8, { emissive: 0xffc46a, emissiveIntensity: 1.6 }), { x: s * 2.2, y: 2.6, z: 0.3, shadow: 'none', parent: g }); glowSprite(0xffb85a, 1.5, 0.4, lamp); pointLight(0xffb060, 7, 7, s * 2.2, 2.6, 0.6, g); const [px, pz] = localXZ(x, z, s * 2.2, 0, ry); game.physics.addBox(px, 1.9, pz, 0.45, 3.8, 0.45, { cam: false }); }
  mesh(G.cyl(0.14, 0.14, 4.9, 9), log, { y: 3.55, rz: PI / 2, parent: g }); mesh(G.box(4.6, 0.12, 0.5), snow, { y: 3.72, shadow: 'none', parent: g });
  mesh(G.box(3.6, 0.6, 0.1), mat(0x8a5a32, { roughness: 0.9, map: TEX.planks(28, 32) }), { y: 2.9, parent: g });
  for (const zz of [0.06, -0.06]) { const l = new THREE.Mesh(G.plane(3.4, 0.5), new THREE.MeshBasicMaterial({ map: TEX.signText(text, '#f4f7fb'), transparent: true })); worldBag.track(l.material); l.position.set(0, 2.9, zz); if (zz < 0) l.rotation.y = PI; g.add(l); }
  for (let i = 0; i < 9; i++) mesh(G.cone(0.05, 0.15 + (i % 3) * 0.12, 5), ice, { x: -2 + i * 0.5, y: 3.35 - (0.075 + (i % 3) * 0.06), rx: PI, shadow: 'none', parent: g });
  return g;
}
/** A row of lantern posts between two points (every other post carries a real light). Returns the lamp meshes, each lit one carrying its own `userData.light`, for anyone who wants to patrol the row (e.g. `Lamplighter`). */
function makeLanternPath(game, ax, az, bx, bz, n = 6) {
  const wood = mat(0x5a3a1f, { roughness: 1 }), lamps = [];
  for (let i = 0; i < n; i++) { const k = (i + 0.5) / n, x = lerp(ax, bx, k), z = lerp(az, bz, k), y = game.physics.ground0(x, z), side = i % 2 ? 1 : -1, dx = -(bz - az), dz = bx - ax, L = Math.hypot(dx, dz) || 1;
    const px = x + dx / L * side * 1.6, pz = z + dz / L * side * 1.6, py = game.physics.ground0(px, pz);
    mesh(G.cyl(0.05, 0.06, 1.3, 6), wood, { x: px, y: py + 0.65, z: pz, parent: game.world });
    const lamp = mesh(G.box(0.22, 0.28, 0.22), mat(0xffe6a8, { emissive: 0xffc46a, emissiveIntensity: 1.5 }), { x: px, y: py + 1.4, z: pz, shadow: 'none', parent: game.world }); glowSprite(0xffb85a, 1.2, 0.4, lamp);
    if (i % 2 === 0) lamp.userData.light = pointLight(0xffb060, 6, 6, px, py + 1.5, pz, game.world);
    game.physics.addBox(px, py + 0.65, pz, 0.2, 1.3, 0.2, { cam: false });
    lamps.push(lamp);
  }
  return lamps;
}
/**
 * A long cave running north (−z) from (x,z0) for `len` metres into the hillside: rock walls, arched ribs, a stone floor,
 * ice crystals and glowing gems along the way, and a wider den at the far end. The world flattens the terrain along it.
 */
function makeCave(game, U, x, z0, len, r = rnd) {
  const P = game.physics, y0 = P.ground0(x, z0), W = 2.4, Hh = 2.7;
  const rock = mat(0x5a5f66, { roughness: 1, map: TEX.stone(220).clone() }); rock.map.needsUpdate = true; rock.map.repeat.set(6, 1.5); worldBag.track(rock.map);
  const dark = mat(0x2a2d33, { roughness: 1 }), floorM = mat(0x6a6e74, { roughness: 1, map: TEX.stone(220) });
  const zEnd = z0 - len, denW = 4.2, denZ = zEnd + 3.5;
  // floor strip + den floor
  mesh(G.box(W * 2 + 1, 0.1, len + 1), floorM, { x, y: y0 - 0.02, z: z0 - len / 2, shadow: 'receive', parent: game.world });
  // walls (two long boxes), ceiling, back wall; the den is wider so the last stretch of wall steps out
  for (const s of [-1, 1]) {
    mesh(G.box(1.6, Hh + 1.2, len - 7), rock, { x: x + s * (W + 0.8), y: y0 + (Hh + 1.2) / 2 - 0.3, z: z0 - (len - 7) / 2, shadow: 'both', parent: game.world }); P.addBox(x + s * (W + 0.8), y0 + Hh / 2, z0 - (len - 7) / 2, 1.6, Hh + 1, len - 7);
    mesh(G.box(1.6, Hh + 1.4, 7.4), rock, { x: x + s * (denW + 0.8), y: y0 + (Hh + 1.4) / 2 - 0.3, z: denZ, shadow: 'both', parent: game.world }); P.addBox(x + s * (denW + 0.8), y0 + Hh / 2, denZ, 1.6, Hh + 1.2, 7.4);
    mesh(G.box(denW - W + 0.2, Hh + 1.2, 1.4), rock, { x: x + s * (W + (denW - W) / 2 + 0.3), y: y0 + (Hh + 1.2) / 2 - 0.3, z: denZ + 3.7, parent: game.world }); P.addBox(x + s * (W + (denW - W) / 2 + 0.3), y0 + Hh / 2, denZ + 3.7, denW - W + 0.2, Hh + 1, 1.4);
  }
  mesh(G.box((denW + 1.6) * 2 + 0.4, 1.4, len + 2), rock, { x, y: y0 + Hh + 0.7, z: z0 - len / 2, shadow: 'both', parent: game.world }); P.addBox(x, y0 + Hh + 0.7, z0 - len / 2, (denW + 1.6) * 2, 1.4, len + 2, { walk: false });
  mesh(G.box((denW + 1.6) * 2, Hh + 2, 1.6), rock, { x, y: y0 + Hh / 2 + 0.6, z: zEnd - 0.8, parent: game.world }); P.addBox(x, y0 + Hh / 2, zEnd - 0.8, (denW + 1.6) * 2, Hh + 2, 1.6);
  // ribs (arches) every few metres, the mouth a little bigger, plus boulders around the entrance
  for (let zz = z0 - 1; zz > denZ + 4.5; zz -= 3.2) mesh(G.torus(W + 0.3, 0.42, 7, 16, PI), dark, { x, y: y0 + 0.9, z: zz, parent: game.world });
  const mouthArch = mesh(G.torus(W + 0.9, 0.6, 8, 18, PI), rock, { x, y: y0 + 0.7, z: z0 + 0.4, parent: game.world });
  for (let i = 0; i < 10; i++) { const a = r.range(-0.4, 0.4) + (i % 2 ? 0 : PI), d = r.range(3.2, 5.5), bx = x + sin(a) * d, bz = z0 + cos(a) * 1.5 + r.range(-1, 2); placeT(game, U, makeRock(r, 0x6b6f76, r.range(1.0, 2.2)), bx, bz, 0); }
  mesh(G.box(20, 8, 8), rock, { x, y: y0 + Hh + 4.5, z: zEnd - 2, shadow: 'both', parent: game.world });   // the hill the cave burrows into
  // inside: crystals, gems, a few lights, moss
  for (let i = 0; i < 6; i++) { const zz = z0 - 3 - i * ((len - 10) / 6), s = i % 2 ? 1 : -1; const c = makeIceCrystal(r, r.pick([0x9fe8ff, 0xbfa8ff, 0xa8ffe8])); c.position.set(x + s * (W - 0.4), y0, zz); c.rotation.y = r() * TAU; game.world.add(c); U.push(c.userData.update); }
  for (let i = 0; i < 4; i++) { const zz = z0 - 5 - i * ((len - 12) / 4); makeGemCluster(game, U, x + (i % 2 ? 1.2 : -1.2), zz, 4, [0x7fe0ff, 0xff6fb5, 0xa8ff9a, 0xffd54a], r, 0.9); }
  makeGemCluster(game, U, x, denZ - 1, 9, [0xffd54a, 0x7fe0ff, 0xff6fb5, 0xa8ff9a, 0xc8a2ff], r, 2.2);
  for (let i = 0; i < 3; i++) { const zz = z0 - 6 - i * ((len - 12) / 3); pointLight(0x9fd8ff, 8, 9, x, y0 + Hh - 0.4, zz, game.world); }
  pointLight(0xffd9a0, 12, 10, x, y0 + Hh - 0.5, denZ, game.world);
  for (let i = 0; i < 12; i++) mesh(G.sphere(1, 7, 5), mat(0x5f9a3a, { roughness: 1 }), { x: x + r.range(-W + 0.3, W - 0.3), y: y0 + 0.02, z: z0 - r.range(1, len - 3), sx: r.range(0.2, 0.5), sy: 0.06, sz: r.range(0.2, 0.5), shadow: 'none', parent: game.world });   // moss
  return { den: [x, denZ], mouth: [x, z0], mouthArch };
}
/** A huge hollow oak whose hollow glows: the way into Whisper Woods. */
function makeHollowOak(game, x, z, ry, onEnter, prompt = 'Crawl into the hollow oak') {
  const g = group(x, 0, z, game.world); g.rotation.y = ry;
  const bark = mat(0x5b3d24, { roughness: 1, map: TEX.bark().clone() }); bark.map.needsUpdate = true; bark.map.repeat.set(4, 2); worldBag.track(bark.map);
  const leaf = mat(0x2f7a2f, { roughness: 1 }), inner = mat(0x2a1a0e, { roughness: 1 });
  mesh(G.cyl(1.4, 1.9, 4.4, 14), bark, { y: 2.2, shadow: 'both', parent: g });
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + 0.4; mesh(G.cyl(0.25, 0.4, 2.6, 7), bark, { x: cos(a) * 1.2, y: 4.8, z: sin(a) * 1.2, rz: -cos(a) * 0.6, rx: sin(a) * 0.6, parent: g }); }
  for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; mesh(G.sphere(1, 12, 9), leaf, { x: cos(a) * 1.9, y: 6.4 + (i % 2) * 0.6, z: sin(a) * 1.9, sx: 1.7, sy: 1.4, sz: 1.7, parent: g }); }
  mesh(G.sphere(2.4, 12, 9), leaf, { y: 7.2, parent: g });
  // hollow: an arched dark opening with a glowing green core
  mesh(G.box(1.5, 2.4, 1.0), inner, { y: 1.2, z: 1.5, shadow: 'none', parent: g });
  const arch = new THREE.CylinderGeometry(0.75, 0.75, 1.0, 16, 1, false, 0, PI); worldBag.track(arch);
  mesh(arch, inner, { y: 2.4, z: 1.5, rz: PI / 2, shadow: 'none', parent: g });
  const core = mesh(G.cyl(0.6, 0.6, 0.04, 32), basic(0x9dff6a, { transparent: true, opacity: 0.25, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }), { y: 1.5, z: 1.7, rx: PI / 2, shadow: 'none', parent: g });
  const ring = mesh(G.torus(0.7, 0.04, 8, 32), glowMat(0x9dff6a, 1.6), { y: 1.5, z: 1.72, shadow: 'none', parent: g });
  glowSprite(0x9dff6a, 3.2, 0.45, g).position.set(0, 1.6, 1.9);
  for (let i = 0; i < 6; i++) mesh(G.cyl(0.08, 0.1, 0.6, 5), mat(0xff5252, { roughness: 0.6, map: TEX.mushroom(0) }), { x: cos(i) * 2.1, y: 0.3, z: sin(i) * 2.1, parent: g });
  game.physics.addBox(x, 2.2, z, 3.2, 4.4, 3.2);
  g.userData.update = (dt, t) => { ring.rotation.z = t * 0.5; ring.scale.setScalar(1 + sin(t * 2) * 0.04); core.material.opacity = 0.2 + sin(t * 3) * 0.07; };
  hubPrompt(game, g, x, z, prompt, onEnter, 0x9dff6a, 3.2);
  return g;
}

// ---------------------------------------------------------------- snow village
function makeSnowPine(r = rnd) {
  const g = new THREE.Group(), trunk = mat(0x4a3323, { roughness: 1 }), leaf = mat(0x1f5a2a, { roughness: 1 }), snow = mat(0xf4f7fb, { roughness: 0.95 });
  mesh(G.cyl(0.12, 0.2, 3, 8), trunk, { y: 1.5, parent: g });
  for (let j = 0; j < 4; j++) { mesh(G.cone(1.5 - j * 0.3, 1.6, 9), leaf, { y: 2.2 + j * 0.85, parent: g }); mesh(G.cone(1.5 - j * 0.3 + 0.05, 0.5, 9), snow, { y: 2.2 + j * 0.85 + 0.55, shadow: 'none', parent: g }); }
  g.userData.col = [1.4, 5.5]; g.rotation.y = r() * TAU; g.scale.setScalar(r.range(0.8, 1.3));
  return g;
}
function makeCabin(o = {}, r = rnd) {
  const g = new THREE.Group(), log = mat(o.wall ?? 0x8a5a32, { roughness: 1, map: TEX.planks(26, 32) }), roof = mat(o.roof ?? 0x4a3a30, { roughness: 0.9 }), snow = mat(0xf4f7fb, { roughness: 0.95 }), glass = mat(0xffd27a, { roughness: 0.2, emissive: 0xffb347, emissiveIntensity: 1.0 });
  const w = o.w ?? 5, d = o.d ?? 4.5, h = o.h ?? 2.8;
  for (let i = 0; i < h / 0.35; i++) for (const s of [-1, 1]) mesh(G.cyl(0.18, 0.18, w + 0.4, 8), log, { y: 0.18 + i * 0.35, z: s * (d / 2 - 0.1), rz: PI / 2, parent: g });
  for (let i = 0; i < h / 0.35; i++) for (const s of [-1, 1]) mesh(G.cyl(0.18, 0.18, d + 0.4, 8), log, { x: s * (w / 2 - 0.1), y: 0.18 + i * 0.35, rx: PI / 2, parent: g });
  mesh(G.box(w - 0.4, h, d - 0.4), log, { y: h / 2, shadow: 'both', parent: g });
  mesh(G.gable(d + 1.0, 1.8, w + 1.0), roof, { y: h - 0.1, ry: PI / 2, parent: g });
  mesh(G.gable(d + 1.1, 1.85, w + 1.1), snow, { y: h + 0.05, ry: PI / 2, shadow: 'none', parent: g });
  mesh(G.box(0.6, 1.4, 0.6), mat(0x6b6660, { roughness: 1, map: TEX.stone(20) }), { x: w * 0.3, y: h + 1.4, z: -d * 0.15, parent: g });
  mesh(G.box(0.9, 1.9, 0.12), mat(0x3a2a1a, { roughness: 0.9 }), { y: 0.95, z: d / 2 + 0.05, parent: g });
  for (const wx of [-w * 0.3, w * 0.3]) { mesh(G.box(0.9, 0.9, 0.12), glass, { x: wx, y: 1.5, z: d / 2 + 0.05, shadow: 'none', parent: g }); mesh(G.box(1.0, 0.08, 0.16), mat(0xf4f7fb), { x: wx, y: 1.0, z: d / 2 + 0.1, shadow: 'none', parent: g }); }
  mesh(G.sphere(0.08, 8, 6), glowMat(0xffe3a0, 1.5), { y: 2.2, z: d / 2 + 0.15, shadow: 'none', parent: g }); g.userData.light = pointLight(0xffc78a, 10, 8, 0, 2, d / 2 + 0.8, g);
  g.userData.chimney = [w * 0.3, h + 2.1, -d * 0.15]; g.userData.size = [w + 0.4, h + 1.8, d + 0.4];
  return g;
}
function makeIgloo() {
  const g = new THREE.Group(), ice = mat(0xe8f4ff, { roughness: 0.6, map: TEX.stone(200) });
  mesh(G.dome(1.8, 18, 10), ice, { shadow: 'both', parent: g });
  const tunnel = new THREE.CylinderGeometry(0.75, 0.75, 1.4, 12, 1, false, 0, PI); worldBag.track(tunnel);
  mesh(tunnel, ice, { y: 0, z: 1.6, rz: PI / 2, parent: g });
  mesh(G.cyl(0.55, 0.55, 0.1, 12), mat(0x1a2230), { y: 0.1, z: 2.3, rx: PI / 2, shadow: 'none', parent: g });
  g.userData.light = pointLight(0x9fe8ff, 4, 5, 0, 0.6, 1.4, g);
  // a breath of steam curling out of the tunnel mouth — the same drifting-sprite trick makeCocoaMug()
  // uses, driven by the world clock `t` alone (never `rnd()`, so building a second igloo never shifts
  // any later draw), with each sprite's own fixed phase offset so the two don't rise in lockstep.
  const wisps = [-0.12, 0.12].map((x0, i) => ({ s: glowSprite(0xdfeffc, 0.16, 0.4, g), x0, ph: i * 0.9 }));
  for (const w of wisps) w.s.position.set(w.x0, 0.35, 2.4);
  g.userData.update = (dt, t) => { for (const w of wisps) {
    const k = (sin(t * 0.5 + w.ph) + 1) / 2;
    w.s.position.set(w.x0 + sin(t * 0.8 + w.ph) * 0.02, 0.35 + k * 0.4, 2.4 + k * 0.1);
    w.s.material.opacity = 0.4 * (1 - k);
  } };
  return g;
}
function makeSnowman(r = rnd) {
  const g = new THREE.Group(), snow = mat(0xf6f9fc, { roughness: 1 }), coal = mat(0x111111), carrot = mat(0xff7b1a, { roughness: 0.6 }), stick = mat(0x4a3323, { roughness: 1 });
  mesh(G.sphere(0.55, 14, 10), snow, { y: 0.5, parent: g }); mesh(G.sphere(0.42, 14, 10), snow, { y: 1.25, parent: g }); const head = group(0, 1.9, 0, g); mesh(G.sphere(0.3, 14, 10), snow, { parent: head });
  for (const s of [1, -1]) mesh(G.sphere(0.035, 6, 6), coal, { x: s * 0.1, y: 0.06, z: 0.27, shadow: 'none', parent: head });
  mesh(G.cone(0.05, 0.3, 6), carrot, { z: 0.38, rx: PI / 2, shadow: 'none', parent: head });
  for (let i = 0; i < 3; i++) mesh(G.sphere(0.035, 6, 6), coal, { y: 1.15 + i * 0.16, z: 0.4, shadow: 'none', parent: g });
  for (const s of [1, -1]) mesh(G.cyl(0.02, 0.03, 0.8, 5), stick, { x: s * 0.6, y: 1.5, rz: s * -1.0, parent: g });
  mesh(G.cyl(0.32, 0.32, 0.04, 16), coal, { y: 0.25, parent: head }); mesh(G.cyl(0.2, 0.22, 0.32, 16), coal, { y: 0.42, parent: head });
  mesh(G.torus(0.3, 0.06, 6, 16), mat(r.pick([0xd62839, 0x2f6fd6, 0x2e9e6e]), { roughness: 1 }), { y: 1.62, rx: PI / 2, shadow: 'none', parent: g });
  g.userData.head = head; g.userData.update = (dt, t) => { head.rotation.y = sin(t * 0.7) * 0.25; };
  return g;
}
function makeCampfire(game, x, z) {
  const y0 = game.physics.ground0(x, z), g = group(x, y0, z, game.world), stone = mat(0x6b6660, { roughness: 1 }), log = mat(0x4a3323, { roughness: 1 });
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; mesh(G.sphere(0.16, 7, 5), stone, { x: cos(a) * 0.8, y: 0.08, z: sin(a) * 0.8, sy: 0.7, parent: g }); }
  for (let i = 0; i < 3; i++) mesh(G.cyl(0.08, 0.08, 1.0, 6), log, { y: 0.12, ry: i * PI / 3, rz: PI / 2, parent: g });
  const flame = mesh(G.cone(0.3, 0.9, 8), glowMat(0xff8a2a, 2.5, { transparent: true, opacity: 0.85 }), { y: 0.55, shadow: 'none', parent: g });
  const flame2 = mesh(G.cone(0.18, 0.6, 8), glowMat(0xfff176, 2.5, { transparent: true, opacity: 0.9 }), { y: 0.5, shadow: 'none', parent: g });
  const light = pointLight(0xff9a3a, 22, 12, 0, 0.9, 0, g); glowSprite(0xff9a3a, 2.6, 0.5, g).position.y = 0.6;
  for (const a of [0.4, 2.5, 4.4]) { mesh(G.cyl(0.14, 0.14, 1.2, 8), log, { x: cos(a) * 1.7, y: 0.14, z: sin(a) * 1.7, ry: a + PI / 2, rz: PI / 2, parent: g }); game.physics.addBox(x + cos(a) * 1.7, y0 + 0.14, z + sin(a) * 1.7, 0.6, 0.3, 0.6, { cam: false }); }
  game.physics.addBox(x, y0 + 0.3, z, 1.2, 0.6, 1.2, { cam: false });
  g.userData.update = (dt, t) => { flame.scale.set(1 + sin(t * 12) * 0.12, 1 + sin(t * 9) * 0.2, 1 + cos(t * 11) * 0.12); flame2.scale.y = 1 + sin(t * 15) * 0.25; flame.rotation.y = t * 2; light.intensity = 20 + sin(t * 13) * 4 + sin(t * 29) * 2;
    if (rnd.chance(dt * 12)) game.fx.emit(x, y0 + 0.8, z, { count: 1, colors: [0xffb066, 0xff7a2a], speed: 0.3, up: 1.6, life: 1.2, gravity: -0.4, spread: 0.15 }); };
  return g;
}
function makeIcePond(game, x, z, rad, r = rnd) {
  const y0 = game.physics.ground0(x, z), g = group(x, y0, z, game.world);
  mesh(G.cyl(rad, rad, 0.08, 28), mat(0xcfe9f8, { roughness: 0.1, metalness: 0.2, map: TEX.ice(), emissive: 0x6ab0e0, emissiveIntensity: 0.15 }), { y: 0.04, shadow: 'receive', parent: g });
  mesh(G.cyl(rad + 0.5, rad + 0.7, 0.1, 28), mat(0xf4f7fb, { roughness: 1 }), { y: 0.0, shadow: 'receive', parent: g });
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; mesh(G.sphere(1, 7, 5), mat(0xdfe8f0, { roughness: 1 }), { x: cos(a) * (rad + 0.4), y: 0.05, z: sin(a) * (rad + 0.4), sx: r.range(0.2, 0.35), sy: r.range(0.15, 0.25), sz: r.range(0.2, 0.35), parent: g }); }
  return g;
}
/** A geothermal hot spring: open, steaming water the mountain's own cold never quite reaches, built
    on `makeIcePond()`'s own shape but with the ice swapped for a teal-glowing, slowly scrolling
    surface (the current trick `makeGlowPond()` already uses), the snow-chunk ring swapped for bare,
    rain-dark volcanic rock (meltwater keeps the snow off it the same few feet out that keeps it off
    the water itself), and a handful of steam wisps drifting up off the surface and fading before they
    rise far — the same drifting-sprite trick `makeCocoaMug()`'s own steam already uses, just taller
    and slower. No physics box, same as every other pond in the game: the cat already walks on open
    water everywhere else, so this one is no different. */
function makeHotSpring(game, x, z, rad, r = rnd) {
  const y0 = game.physics.ground0(x, z), g = group(x, y0, z, game.world);
  const water = mat(0x2a7a7a, { roughness: 0.15, metalness: 0.15, transparent: true, opacity: 0.88, emissive: 0x4fd0c8, emissiveIntensity: 0.45, map: TEX.water() });
  mesh(G.cyl(rad, rad, 0.06, 28), water, { y: 0.02, shadow: 'receive', parent: g });
  mesh(G.cyl(rad + 0.5, rad + 0.65, 0.14, 28), mat(0x4a443e, { roughness: 1 }), { y: -0.01, shadow: 'receive', parent: g });   // bare wet rock, melted clear of snow
  for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; mesh(G.sphere(1, 7, 5), mat(0x3f3a34, { roughness: 1 }), { x: cos(a) * (rad + 0.4), y: 0.08, z: sin(a) * (rad + 0.4), sx: r.range(0.25, 0.45), sy: r.range(0.2, 0.35), sz: r.range(0.25, 0.45), parent: g }); }   // volcanic rocks ringing it, in place of the ice pond's snow chunks
  const wisps = []; for (let i = 0; i < 5; i++) { const a = r() * TAU, d = r() * rad * 0.7; wisps.push({ s: glowSprite(0xeaf6f6, 0.5, 0.4, g), x0: cos(a) * d, z0: sin(a) * d, ph: r() * TAU }); }
  g.userData.light = pointLight(0x4fd0c8, 9, 10, 0, 0.6, 0, g);
  g.userData.update = (dt, t) => {
    water.map.offset.x = t * 0.006; g.userData.light.intensity = 7 + sin(t * 1.1) * 2;
    for (const w of wisps) { const k = (t * 0.28 + w.ph / TAU) % 1; w.s.position.set(w.x0, 0.15 + k * 1.3, w.z0); w.s.material.opacity = 0.4 * (1 - k); w.s.scale.setScalar(0.4 + k * 0.7); }
  };
  return g;
}
/** A low three-legged stool, just tall enough to sit a fisherman beside an ice hole. */
function makeIceStool() {
  const g = new THREE.Group(), wood = mat(0x5a3a22, { roughness: 0.9, map: TEX.planks(24, 20) });
  mesh(G.cyl(0.22, 0.22, 0.05, 10), wood, { y: 0.3, parent: g });
  for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; mesh(G.cyl(0.02, 0.02, 0.3, 5), wood, { x: cos(a) * 0.16, y: 0.15, z: sin(a) * 0.16, rx: sin(a) * 0.25, rz: -cos(a) * 0.25, parent: g }); }
  return g;
}
/** A steaming mug of cocoa for a vendor to hold up, small and close to the hand it sits in. Two wisps of steam drift and fade. */
function makeCocoaMug() {
  const g = new THREE.Group(), china = mat(0xf7f3ec, { roughness: 0.5 }), cocoa = mat(0x4a2c1a, { roughness: 0.6 });
  mesh(G.cyl(0.09, 0.08, 0.14, 12), china, { y: 0.07, parent: g });
  mesh(G.torus(0.05, 0.016, 6, 10), china, { x: 0.1, y: 0.06, ry: PI / 2, parent: g });
  mesh(G.cyl(0.075, 0.075, 0.02, 12), cocoa, { y: 0.15, shadow: 'none', parent: g });
  for (const [sx, sz] of [[-0.02, 0.01], [0.025, -0.015]]) mesh(G.sphere(0.018, 6, 5), mat(0xfff8ea, { roughness: 0.8 }), { x: sx, y: 0.165, z: sz, shadow: 'none', parent: g });
  const wisps = [0.2, 0.28].map((y0) => { const s = glowSprite(0xeef4fa, 0.14, 0.35, g); s.position.set(0, y0, 0); return { s, y0, ph: rnd() * TAU }; });
  g.userData.update = (dt, t) => { for (const w of wisps) { const k = (sin(t * 0.6 + w.ph) + 1) / 2; w.s.position.set(sin(t * 0.9 + w.ph) * 0.02, w.y0 + k * 0.1, 0); w.s.material.opacity = 0.35 * (1 - k); } };
  return g;
}
/** A two-scoop ice cream cone for a vendor to hold up: waffle cone, two scoops, a cherry on top. */
function makeIceCreamCone() {
  const g = new THREE.Group(), waffle = mat(0xd9a366, { roughness: 0.9 });
  mesh(G.cone(0.09, 0.22, 8), waffle, { y: 0.11, rx: PI, parent: g });
  mesh(G.sphere(0.1, 10, 8), mat(0xfff3d6, { roughness: 0.7 }), { y: 0.3, parent: g });
  mesh(G.sphere(0.085, 10, 8), mat(0xf49ac2, { roughness: 0.7 }), { y: 0.42, parent: g });
  mesh(G.sphere(0.022, 6, 5), mat(0xd62839, { roughness: 0.5 }), { y: 0.525, shadow: 'none', parent: g });
  return g;
}
/** A squeeze bottle of sunscreen for someone to hold and dab onto their own arm: a tapered body, a printed label band and a flip-top cap. */
function makeSunscreenBottle() {
  const g = new THREE.Group(), body = mat(0xfff6e0, { roughness: 0.4 }), cap = mat(0xff7043, { roughness: 0.5 }), label = mat(0x2f9ccf, { roughness: 0.6 });
  mesh(G.cyl(0.026, 0.032, 0.11, 10), body, { y: 0.055, parent: g });
  mesh(G.cyl(0.029, 0.029, 0.03, 10), label, { y: 0.06, shadow: 'none', parent: g });
  mesh(G.cyl(0.013, 0.017, 0.028, 8), cap, { y: 0.125, parent: g });
  mesh(G.box(0.018, 0.01, 0.009), cap, { y: 0.13, z: 0.016, rx: -0.3, shadow: 'none', parent: g });
  return g;
}
/** A paper cone of chips for a vendor to hold up: four chips poking out at staggered angles. */
function makeChipsCone() {
  const g = new THREE.Group(), chip = mat(0xe8b649, { roughness: 0.85 });
  mesh(G.cone(0.1, 0.22, 8), mat(0xf5ead0, { roughness: 0.9 }), { y: 0.11, rx: PI, parent: g });
  for (const [cx, cz, cry, h] of [[0, 0, 0, 0.11], [0.03, 0.02, 0.5, 0.095], [-0.025, -0.015, -0.4, 0.1], [0.01, -0.03, 1.1, 0.09]]) {
    mesh(G.box(0.025, h, 0.025), chip, { x: cx, y: 0.2 + h / 2, z: cz, rx: 0.15, ry: cry, shadow: 'none', parent: g });
  }
  return g;
}
/** A striped paper box of popcorn for a vendor to hold up: red candy-stripe sides, kernels piled over the rim. */
function makePopcornBox() {
  const g = new THREE.Group(), paper = mat(0xfff8ea, { roughness: 0.85 }), stripe = mat(0xd62839, { roughness: 0.7 });
  mesh(G.box(0.16, 0.22, 0.12), paper, { y: 0.11, parent: g });
  for (const sx of [-0.05, 0.05]) mesh(G.box(0.028, 0.22, 0.122), stripe, { x: sx, y: 0.11, shadow: 'none', parent: g });
  const kernel = mat(0xfff3d6, { roughness: 0.9 });
  for (const [kx, ky, kz] of [[0, 0.225, 0], [0.04, 0.2, 0.03], [-0.045, 0.21, -0.02], [0.02, 0.23, -0.04], [-0.02, 0.2, 0.045], [0.05, 0.19, -0.03]]) {
    mesh(G.sphere(0.028, 6, 5), kernel, { x: kx, y: ky, z: kz, shadow: 'none', parent: g });
  }
  return g;
}
/** A twist of brown paper full of roasted chestnuts, for a vendor to hold up — each one scored with a little cross-cut. */
function makeChestnutCone() {
  const g = new THREE.Group(), paper = mat(0x8a6a4a, { roughness: 0.9 }), nut = mat(0x5a3a22, { roughness: 0.75 }), cut = mat(0xd9a15a, { roughness: 0.6 });
  mesh(G.cone(0.1, 0.22, 8), paper, { y: 0.11, rx: PI, parent: g });
  for (const [cx, cz, cry] of [[0, 0.01, 0], [0.035, -0.02, 0.6], [-0.03, -0.015, -0.5], [0.01, 0.03, 1.1], [-0.025, 0.025, 2.0]]) {
    mesh(G.sphere(0.032, 8, 6), nut, { x: cx, y: 0.21, z: cz, parent: g });
    mesh(G.box(0.028, 0.004, 0.006), cut, { x: cx, y: 0.236, z: cz, ry: cry, shadow: 'none', parent: g });
    mesh(G.box(0.006, 0.004, 0.028), cut, { x: cx, y: 0.236, z: cz, ry: cry, shadow: 'none', parent: g });
  }
  return g;
}
/** A halved coconut with a straw and a tiny paper umbrella, for a vendor to hold up. */
function makeCoconutDrink() {
  const g = new THREE.Group(), shell = mat(0x5a3a22, { roughness: 0.95 });
  mesh(G.sphere(0.12, 10, 8), shell, { y: 0.1, sy: 0.85, parent: g });
  mesh(G.cyl(0.095, 0.095, 0.015, 10), mat(0xf7f3ec, { roughness: 0.8 }), { y: 0.195, parent: g });   // the cut top, pale flesh
  mesh(G.cyl(0.012, 0.012, 0.3, 6), mat(0xff6fb5, { roughness: 0.5 }), { x: 0.03, y: 0.32, z: 0.02, rx: 0.3, rz: 0.3, shadow: 'none', parent: g });   // the straw
  const um = group(0.065, 0.24, 0, g);
  mesh(G.cone(0.045, 0.012, 8), mat(0xffd54a, { roughness: 0.6 }), { shadow: 'none', parent: um });
  mesh(G.cyl(0.004, 0.004, 0.09, 4), mat(0xf7f3ec, { roughness: 0.7 }), { y: -0.05, shadow: 'none', parent: um });   // the umbrella's stick
  return g;
}
/** A hot dog in a split bun with a zigzag of mustard across the top, for a vendor to hold up. */
function makeHotDog() {
  const g = new THREE.Group(), bun = mat(0xe8b870, { roughness: 0.85 }), sausage = mat(0xa8452f, { roughness: 0.55 }), mustard = mat(0xf0c419, { roughness: 0.5 });
  mesh(G.capsule(0.055, 0.14, 8), bun, { y: 0.08, rz: PI / 2, parent: g });
  mesh(G.capsule(0.035, 0.16, 8), sausage, { y: 0.135, rz: PI / 2, parent: g });
  for (const [zx, zy] of [[-0.08, 0.17], [-0.04, 0.15], [0, 0.17], [0.04, 0.15], [0.08, 0.17]]) mesh(G.box(0.014, 0.012, 0.03), mustard, { x: zx, y: zy, shadow: 'none', parent: g });
  return g;
}
function makeIceCrystal(r = rnd, color = 0x9fe8ff) {
  const g = new THREE.Group(), m = glowMat(color, 0.8, { transparent: true, opacity: 0.85, roughness: 0.1 });
  const n = r.int(3, 5); for (let i = 0; i < n; i++) { const a = r() * TAU; mesh(G.cone(0.18, r.range(0.8, 1.8), 6), m, { x: cos(a) * 0.25, y: 0.4, z: sin(a) * 0.25, rx: r.range(-0.3, 0.3), rz: r.range(-0.3, 0.3), ry: a, shadow: 'none', parent: g }); }
  g.userData.light = pointLight(color, 3, 5, 0, 0.8, 0, g);
  g.userData.update = (dt, t) => { g.userData.light.intensity = 2.5 + sin(t * 2 + g.position.x) * 1.2; };
  return g;
}
/** Aurora: three translucent curtains high in the sky that shimmer and drift. */
function makeAurora(parent, r = rnd) {
  const g = new THREE.Group(); parent.add(g);
  const u = { time: { value: 0 } };
  const m = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false,
    vertexShader: `varying vec2 vUv; uniform float time; void main(){ vUv = uv; vec3 p = position; p.y += sin(uv.x * 9.0 + time * 0.8) * 3.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`,
    fragmentShader: `varying vec2 vUv; uniform float time; void main(){ float b = sin(vUv.x * 14.0 + time * 1.3) * 0.5 + 0.5; float c = sin(vUv.x * 5.0 - time * 0.6) * 0.5 + 0.5; float v = smoothstep(0.0, 0.25, vUv.y) * (1.0 - smoothstep(0.55, 1.0, vUv.y)); float e = 1.0 - abs(vUv.x - 0.5) * 2.0; vec3 col = mix(vec3(0.2, 1.0, 0.6), vec3(0.6, 0.3, 1.0), c); gl_FragColor = vec4(col, v * e * (0.25 + b * 0.35)); }` });
  worldBag.track(m);
  for (let i = 0; i < 3; i++) { const p = mesh(G.plane(420, 46, 40, 1), m, { x: r.range(-60, 60), y: 70 + i * 14, z: -230 - i * 40, ry: r.range(-0.25, 0.25), rx: 0.2, shadow: 'none', parent: g }); p.frustumCulled = false; }
  g.userData.update = (dt, t) => { u.time.value = t; };
  return g;
}
/** Rainbow: seven concentric half-torus colour bands, a static backdrop far beyond the walkable limit. */
function makeRainbowArc(parent, o = {}) {
  const g = new THREE.Group(); g.position.set(o.x ?? 0, o.y ?? 0, o.z ?? 0); parent.add(g);
  const colors = [0xe53935, 0xfb8c00, 0xfdd835, 0x66bb6a, 0x42a5f5, 0x5c6bc0, 0x8e24aa];
  const R = o.r ?? 90, band = o.band ?? 3.4, tube = band * 0.48;
  for (let i = 0; i < colors.length; i++) {
    const m = glowMat(colors[i], 0.3, { transparent: true, opacity: 0.5, side: THREE.DoubleSide, fog: false });
    const t = mesh(G.torus(R + i * band, tube, 5, 48, PI), m, { shadow: 'none', parent: g });
    t.frustumCulled = false;
  }
  return g;
}
function makeSled(color = 0xd62839) {
  const g = new THREE.Group(), wood = mat(0x8a5a32, { roughness: 0.9, map: TEX.planks(28, 32) }), rail = mat(color, { metalness: 0.5, roughness: 0.4 });
  for (const s of [-1, 1]) { mesh(G.box(0.06, 0.06, 1.6), rail, { x: s * 0.35, y: 0.05, parent: g }); mesh(G.torus(0.2, 0.03, 6, 12, PI), rail, { x: s * 0.35, y: 0.25, z: 0.8, ry: PI / 2, rx: -PI / 2, shadow: 'none', parent: g }); }
  for (let i = 0; i < 5; i++) mesh(G.box(0.9, 0.04, 0.18), wood, { y: 0.3, z: -0.6 + i * 0.3, parent: g });
  for (const [x, z] of [[-0.35, -0.5], [0.35, -0.5], [-0.35, 0.5], [0.35, 0.5]]) mesh(G.box(0.05, 0.25, 0.05), wood, { x, y: 0.16, z, parent: g });
  return g;
}
/** A granite curling stone: a squat polished disc with a red handle on top, for sliding down the ice. */
function makeCurlingStone() {
  const g = new THREE.Group(), granite = mat(0x3a3a42, { roughness: 0.3, metalness: 0.15 }), handleMat = mat(0x8a1f1f, { roughness: 0.45, metalness: 0.25 });
  mesh(G.cyl(0.14, 0.16, 0.1, 20), granite, { y: 0.05, parent: g });
  mesh(G.cyl(0.165, 0.165, 0.015, 20), mat(0xd9d9dc, { roughness: 0.35 }), { y: 0.1, shadow: 'none', parent: g });
  noInk(mesh(G.torus(0.045, 0.012, 6, 10), handleMat, { y: 0.19, rx: PI / 2, parent: g }));
  noInk(mesh(G.cyl(0.012, 0.012, 0.08, 6), handleMat, { y: 0.145, parent: g }));
  return g;
}
/** A curling broom for a sweeper to hold: a long carbon-look shaft and a flat synthetic head. */
function makeBroom() {
  const g = new THREE.Group(), shaft = mat(0x2a2a2a, { metalness: 0.4, roughness: 0.4 }), head = mat(0x2a6a8a, { roughness: 0.75 });
  noInk(mesh(G.cyl(0.014, 0.014, 0.75, 8), shaft, { y: 0.4, parent: g }));
  mesh(G.box(0.22, 0.05, 0.1), head, { y: 0.02, parent: g });
  mesh(G.box(0.23, 0.015, 0.11), mat(0xeceff2, { roughness: 0.9 }), { y: 0.045, parent: g });
  return g;
}

// ---------------------------------------------------------------- whisper woods
function makeBigTree(r = rnd, o = {}) {
  const g = new THREE.Group(), bark = mat(0x5b3d24, { roughness: 1, map: TEX.bark().clone() }); bark.map.needsUpdate = true; bark.map.repeat.set(3, 2); worldBag.track(bark.map);
  const leaf = mat(o.leaf ?? r.pick([0x2f7a2f, 0x1f6a3a, 0x3a8a3a, 0x2a6a4a]), { roughness: 1 });
  const h = o.h ?? r.range(7, 10), R = o.r ?? r.range(0.7, 1.0);
  mesh(G.cyl(R * 0.55, R, h, 10), bark, { y: h / 2, shadow: 'both', parent: g });
  if (!o.simple) for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + r() * 0.5; mesh(G.cyl(R * 0.3, R * 0.55, 1.6, 6), bark, { x: cos(a) * R * 0.9, y: 0.6, z: sin(a) * R * 0.9, rx: sin(a) * 0.5, rz: -cos(a) * 0.5, parent: g }); }   // root flare
  if (!o.simple) for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + 0.6; mesh(G.cyl(0.18, 0.3, 3.2, 6), bark, { x: cos(a) * 1.3, y: h - 1.2, z: sin(a) * 1.3, rz: -cos(a) * 0.9, rx: sin(a) * 0.9, parent: g }); }
  const n = o.simple ? 3 : r.int(6, 8); for (let i = 0; i < n; i++) { const a = i / n * TAU; mesh(G.sphere(1, 12, 9), leaf, { x: cos(a) * 2.4, y: h + r.range(-0.3, 1.0), z: sin(a) * 2.4, sx: r.range(1.8, 2.4), sy: r.range(1.4, 1.9), sz: r.range(1.8, 2.4), parent: g }); }
  mesh(G.sphere(2.8, 12, 9), leaf, { y: h + 1.4, parent: g });
  if (o.lanterns) for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + 0.3; const l = mesh(G.sphere(0.14, 8, 6), glowMat(r.pick([0xffd54a, 0xff8a65, 0x9dff6a]), 1.8), { x: cos(a) * 2.2, y: h - 0.4, z: sin(a) * 2.2, shadow: 'none', parent: g }); mesh(G.cyl(0.01, 0.01, 0.8, 4), mat(0x2b2b2b), { x: cos(a) * 2.2, y: h, z: sin(a) * 2.2, shadow: 'none', parent: g }); }
  g.userData.col = [R * 2.2, h]; g.rotation.y = r() * TAU;
  return g;
}
/** A tiny arched door set flush into a tree's own trunk — a fairy door, no bigger than the cat's own head. */
function makeFairyDoor(r = rnd) {
  const g = new THREE.Group(), wood = mat(r.pick([0x6b4226, 0x5a3a22, 0x7a4a2a]), { roughness: 0.9 }), trim = mat(0x3a2414, { roughness: 0.85 }),
    knob = mat(0xc9a227, { roughness: 0.35, metalness: 0.6 }), glass = mat(0x9fe8ff, { roughness: 0.2, metalness: 0.1, transparent: true, opacity: 0.8 });
  mesh(G.box(0.34, 0.4, 0.045), wood, { y: 0.2, shadow: 'none', parent: g });
  mesh(G.dome(0.17, 10, 6), wood, { y: 0.4, sz: 0.045 / 0.17, shadow: 'none', parent: g });
  mesh(G.box(0.4, 0.03, 0.05), trim, { y: 0.005, shadow: 'none', parent: g });
  for (const side of [-1, 1]) mesh(G.box(0.03, 0.4, 0.05), trim, { x: side * 0.175, y: 0.2, shadow: 'none', parent: g });
  mesh(G.cyl(0.07, 0.07, 0.01, 10), glass, { y: 0.3, z: 0.024, rx: PI / 2, shadow: 'none', parent: g });
  mesh(G.sphere(0.018, 8, 6), knob, { x: 0.1, y: 0.17, z: 0.03, shadow: 'none', parent: g });
  return g;
}
/**
 * A small hoop dreamcatcher tied to a branch: a bent-twig ring, three crossed threads meeting at a
 * centre bead, and three feather strands hanging off its lower rim that sway gently on the world
 * clock. Self-contained, with its own `userData.update` — the caller parents it wherever it likes and
 * pushes that update into the world's own `U` list by hand, the same two-step every other
 * child-of-a-tree decoration in this file already uses.
 */
function makeDreamcatcher(r = rnd) {
  const g = new THREE.Group();
  const wood = mat(r.pick([0x6b4a2a, 0x5a3a1f, 0x7a5a32]), { roughness: 0.9 }), thread = mat(0xe8dcc0, { roughness: 0.85 });
  noInk(mesh(G.cyl(0.006, 0.006, 0.14, 4), thread, { y: -0.07, shadow: 'none', parent: g }));   // the loop tying it to the branch above
  const ring = group(0, -0.34, 0, g);
  mesh(G.torus(0.22, 0.015, 6, 20), wood, { shadow: 'none', parent: ring });
  for (let i = 0; i < 3; i++) noInk(mesh(G.cyl(0.0035, 0.0035, 0.42, 4), thread, { rz: i / 3 * TAU, shadow: 'none', parent: ring }));
  mesh(G.sphere(0.018, 6, 5), mat(0x5ac8e0, { roughness: 0.4 }), { shadow: 'none', parent: ring });   // the bead where the threads cross
  const colors = [0xa8ff9a, 0xffd1ff, 0x9fe8ff], feathers = [];
  for (let i = 0; i < 3; i++) {
    const a = PI * (1.15 + i * 0.35), ax = cos(a) * 0.2, ay = sin(a) * 0.2;
    const strand = group(ax, ay, 0, ring);
    noInk(mesh(G.cyl(0.003, 0.003, 0.16, 4), thread, { y: -0.08, shadow: 'none', parent: strand }));
    mesh(G.sphere(0.014, 6, 5), mat(colors[i], { roughness: 0.4 }), { y: -0.17, shadow: 'none', parent: strand });
    mesh(G.cone(0.035, 0.14, 6), mat(colors[i], { roughness: 0.85 }), { y: -0.28, sx: 0.45, sz: 1.2, shadow: 'none', parent: strand });
    feathers.push({ g: strand, ph: i * 1.9 });
  }
  g.userData.update = (dt, t) => {
    ring.rotation.z = sin(t * 0.6) * 0.07; ring.rotation.x = sin(t * 0.5 + 1.2) * 0.05;
    for (const f of feathers) { f.g.rotation.x = sin(t * 0.9 + f.ph) * 0.14; f.g.rotation.z = cos(t * 0.75 + f.ph) * 0.1; }
  };
  return g;
}
/**
 * A kids' height chart scored into a tree trunk: a weathered plank with a row of notches cut at
 * rising heights and a small carved mark beside the tallest one. Static — no `userData.update`, unlike
 * the fairy door's neighbour decorations above, since nothing on it needs to move.
 */
function makeHeightChart(r = rnd) {
  const g = new THREE.Group();
  const wood = mat(0x5a3a22, { roughness: 0.95 }), notch = mat(0x2a1c10, { roughness: 0.85 }), mark = mat(0xd8c060, { roughness: 0.55 });
  mesh(G.box(0.28, 0.9, 0.016), wood, { shadow: 'none', parent: g });
  const heights = [-0.36, -0.2, -0.02, 0.16, 0.34];
  for (let i = 0; i < heights.length; i++) mesh(G.box(0.22 - i * 0.018, 0.012, 0.02), notch, { y: heights[i], z: 0.01, shadow: 'none', parent: g });
  const topY = heights[heights.length - 1];
  for (const rot of [0, PI / 2]) mesh(G.box(0.07, 0.012, 0.012), mark, { x: 0.13, y: topY + 0.1, z: 0.011, rz: rot, shadow: 'none', parent: g });
  return g;
}
/**
 * A pair of owl eyes peering out of a dark knothole carved into a tree trunk: a shallow hollow disc,
 * two amber eyes with dark pupils, and a pair of small ear-tuft notches above them. Fully static — no
 * `userData.update` — since nothing about a knothole needs to move; the eyes just watch.
 */
function makeOwlKnot(r = rnd) {
  const g = new THREE.Group();
  const hole = mat(0x120c08, { roughness: 1 }), tuft = mat(0x1e140c, { roughness: 0.95 });
  const eyeM = mat(0xe8b23d, { roughness: 0.5, emissive: 0x3a2000, emissiveIntensity: 0.25 }), pupilM = mat(0x0c0804, { roughness: 0.6 });
  mesh(G.cyl(0.17, 0.19, 0.05, 14), hole, { z: -0.01, rx: PI / 2, shadow: 'none', parent: g });
  for (const s of [-1, 1]) {
    mesh(G.sphere(0.045, 8, 6), eyeM, { x: s * 0.06, y: 0.02, z: 0.015, shadow: 'none', parent: g });
    mesh(G.sphere(0.018, 6, 5), pupilM, { x: s * 0.06, y: 0.02, z: 0.05, shadow: 'none', parent: g });
    mesh(G.cone(0.05, 0.1, 6), tuft, { x: s * 0.09, y: 0.11, rz: s * 0.5, shadow: 'none', parent: g });
  }
  return g;
}
/**
 * A heart carved into a tree trunk with an arrow struck through it — no initials, whoever cut it
 * never signed their work. A single dark groove shape (`G.heart()`, already used for the friend-meeting
 * particle burst, reused here as a carving rather than a sprite) plus a shaft, cone head and two
 * fletching vanes in the same tone, rotated diagonally so it runs clear past the heart's own outline on
 * both ends — the part that actually reads as an arrow rather than a stray scratch. Fully static, no
 * `userData.update`, same as the notice, the fairy door and the height chart.
 */
function makeCarvedHeart(r = rnd) {
  const g = new THREE.Group();
  const grooveM = mat(0x241810, { roughness: 0.92 });
  mesh(G.heart(0.42, 0.022), grooveM, { z: -0.006, shadow: 'none', parent: g });
  const arrow = group(0, 0, 0.01, g); arrow.rotation.z = -0.55;
  mesh(G.box(0.028, 0.64, 0.018), grooveM, { shadow: 'none', parent: arrow });                         // the shaft
  mesh(G.cone(0.05, 0.13, 5), grooveM, { y: 0.39, shadow: 'none', parent: arrow });                     // the head
  for (const s of [-1, 1]) mesh(G.box(0.018, 0.1, 0.01), grooveM, { y: -0.33, x: s * 0.028, rz: s * 0.55, shadow: 'none', parent: arrow });   // fletching
  return g;
}
/**
 * An old tire swing tied to a trunk, hanging by a single rope down to a tire lying flat with a knot
 * showing through its hole. Self-contained with its own `userData.update`, swaying gently on the world
 * clock the same way `makeDreamcatcher()` above does — the rope and tire both live under one `pivot`
 * group so the whole rig swings from the tied-off point at local origin rather than from the tire
 * itself. `ropeLen` sets how far the tire hangs below that point; the caller works out both from
 * whichever tree it is mounting to, the same way `makeKite()`'s own caller does.
 */
function makeTireSwing(ropeLen, r = rnd) {
  const g = new THREE.Group(), pivot = group(0, 0, 0, g);
  const ropeM = mat(0xcfc6a8, { roughness: 0.9 }), tireM = mat(0x161616, { roughness: 0.95 }), treadM = mat(0x0c0c0c, { roughness: 1 });
  noInk(mesh(G.cyl(0.018, 0.018, ropeLen, 6), ropeM, { y: -ropeLen / 2, shadow: 'none', parent: pivot }));
  const tire = group(0, -ropeLen, 0, pivot);
  mesh(G.torus(0.34, 0.12, 8, 16), tireM, { rx: PI / 2, shadow: 'both', parent: tire });
  for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; mesh(G.box(0.05, 0.1, 0.03), treadM, { x: cos(a) * 0.34, z: sin(a) * 0.34, ry: a, shadow: 'none', parent: tire }); }
  mesh(G.sphere(0.045, 8, 6), ropeM, { y: -0.02, shadow: 'none', parent: tire });   // the knot, showing through the tire's own hole
  g.userData.update = (dt, t) => { pivot.rotation.z = sin(t * 0.45 + ropeLen) * 0.06; pivot.rotation.x = sin(t * 0.35 + ropeLen * 1.7) * 0.035; };
  return g;
}
/**
 * A shelf of bracket fungi growing straight out of the bark, stepping up the trunk at slightly
 * different heights, widths and tilts — three squashed hemispheres (`G.dome()`, the same cap
 * `makeMushroom()` below already uses, flattened into a shallow fan instead of a full mushroom dome)
 * in two alternating toadstool-brown tones, since a real cluster never grows perfectly even or
 * perfectly matched. Fully static, no `userData.update`.
 */
function makeFungusShelf(r = rnd) {
  const g = new THREE.Group();
  const toneA = mat(0x8a5a32, { roughness: 0.95 }), toneB = mat(0x6e4526, { roughness: 0.95 });
  const shelves = [[-0.24, 0.16, -0.05, toneA], [0, 0.2, 0.06, toneB], [0.28, 0.14, -0.03, toneA]];
  for (const [y, rad, x, m] of shelves) mesh(G.dome(rad, 10, 6), m, { x, y, rx: PI / 2, ry: r.range(-0.25, 0.25), sx: 1.35, sy: 0.55, sz: 0.75, shadow: 'none', parent: g });
  return g;
}
/**
 * A sprig of mistletoe tied to the bark with a ribbon: three pairs of flattened, slightly twisted
 * leaves along a short woody stem, three pale berries clustered at the tip, and a ribbon loop with a
 * small bow holding it to the trunk. Fully static, no `userData.update`, same as the notice, the
 * height chart and the fungus shelf above.
 */
function makeMistletoe(r = rnd) {
  const g = new THREE.Group();
  const stemM = mat(0x5a4530, { roughness: 0.9 }), leafM = mat(r.pick([0x5a7a3a, 0x4e6f34, 0x6a8a46]), { roughness: 0.85 });
  const berryM = mat(0xe8e4d0, { roughness: 0.4 }), ribbonM = mat(0xb43030, { roughness: 0.6 });
  mesh(G.cyl(0.012, 0.016, 0.22, 5), stemM, { y: -0.02, shadow: 'none', parent: g });
  const pairs = [[-0.09, 0], [-0.01, 0.015], [0.07, -0.01]];
  for (const [y, xOff] of pairs) for (const s of [-1, 1]) mesh(G.sphere(0.055, 7, 6), leafM, { x: s * (0.07 + xOff), y, sx: 0.5, sy: 1.5, sz: 0.22, ry: s * 0.3, rz: s * 0.15, shadow: 'none', parent: g });
  for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; mesh(G.sphere(0.028, 7, 6), berryM, { x: cos(a) * 0.045, y: 0.13, z: sin(a) * 0.045, shadow: 'none', parent: g }); }
  noInk(mesh(G.torus(0.05, 0.012, 5, 10), ribbonM, { y: 0.19, rx: PI / 2, shadow: 'none', parent: g }));
  for (const s of [-1, 1]) mesh(G.box(0.06, 0.05, 0.012), ribbonM, { x: s * 0.035, y: 0.19, rz: s * 0.6, shadow: 'none', parent: g });
  return g;
}
/**
 * A short row of wooden rungs nailed straight into the bark, each one a scrap of batten pinned at both
 * ends with a dark nail head, climbing in slightly uneven steps the way a hand-nailed ladder always
 * does — whoever wanted up this tree couldn't be bothered with rope, or didn't have any to spare. Four
 * short cylinders (`G.cyl()`), each with a sphere nail head at either end, their length and tilt rolled
 * per rung so no two sit quite level. Fully static, no `userData.update`, same as the notice, the
 * height chart and the fungus shelf above.
 */
function makeTrunkLadder(r = rnd) {
  const g = new THREE.Group();
  const rungM = mat(0x4a3420, { roughness: 0.92 }), nailM = mat(0x232323, { roughness: 0.4, metalness: 0.25 });
  let y = 0.1;
  for (let i = 0; i < 4; i++) {
    const len = r.range(0.26, 0.32), tilt = r.range(-0.08, 0.08);
    mesh(G.cyl(0.022, 0.025, len, 7), rungM, { y, rz: PI / 2 + tilt, shadow: 'none', parent: g });
    for (const s of [-1, 1]) mesh(G.sphere(0.02, 6, 5), nailM, { x: s * len / 2, y, z: 0.022, shadow: 'none', parent: g });
    y += r.range(0.3, 0.38);
  }
  return g;
}
/**
 * A woven stick nest wedged against the bark: a flattened torus for the bulk of it, a shaggy ring of
 * loose twig ends poking out around the rim so it doesn't read as a smooth donut, a dark sunken hollow
 * in the middle and two small pale eggs resting in it. Fully static, no `userData.update`, same as the
 * notice, the height chart, the owl knot, the fungus shelf, the mistletoe and the trunk ladder above.
 */
function makeNest(r = rnd) {
  const g = new THREE.Group();
  const twigA = mat(0x6e5636, { roughness: 0.92 }), twigB = mat(0x5a4428, { roughness: 0.92 }), eggM = mat(0xe8dfc2, { roughness: 0.5 });
  mesh(G.torus(0.26, 0.09, 7, 16), twigA, { sy: 0.55, shadow: 'none', parent: g });
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + r.range(-0.1, 0.1), rad = r.range(0.22, 0.32), tilt = r.range(-0.3, 0.3);
    mesh(G.cyl(0.012, 0.016, r.range(0.14, 0.22), 5), i % 2 ? twigA : twigB, { x: cos(a) * rad, y: r.range(-0.02, 0.05), z: sin(a) * rad, rx: PI / 2 + tilt, ry: a, shadow: 'none', parent: g }); }
  mesh(G.cyl(0.16, 0.19, 0.05, 10), mat(0x2a2015, { roughness: 1 }), { y: 0.01, shadow: 'none', parent: g });
  for (const [x, z] of [[-0.05, 0.03], [0.05, -0.02]]) mesh(G.sphere(0.045, 8, 6), eggM, { x, y: 0.05, z, sy: 0.85, shadow: 'none', parent: g });
  return g;
}
function makeMushroom(size = 1, hue = 0, r = rnd, glow = false) {
  const g = new THREE.Group(), stem = mat(0xf3e9d8, { roughness: 0.9 }), cap = glow ? glowMat(new THREE.Color().setHSL(hue / 360, 0.8, 0.55), 0.6, { map: TEX.mushroom(hue), roughness: 0.5 }) : mat(0xffffff, { roughness: 0.55, map: TEX.mushroom(hue) });
  const h = size * 1.3;
  mesh(G.cyl(0.22 * size, 0.3 * size, h, 10), stem, { y: h / 2, parent: g });
  mesh(G.dome(0.8 * size, 16, 8), cap, { y: h - 0.1 * size, sy: 0.75, parent: g });
  mesh(G.cyl(0.8 * size, 0.6 * size, 0.12 * size, 16), mat(0xe8d8c0, { roughness: 1 }), { y: h - 0.13 * size, shadow: 'none', parent: g });
  if (glow) { g.userData.light = pointLight(new THREE.Color().setHSL(hue / 360, 0.8, 0.6), 4 * size, 6 * size, 0, h, 0, g); g.userData.update = (dt, t) => { g.userData.light.intensity = (3 + sin(t * 1.5 + g.position.x) * 1.2) * size; }; }
  g.userData.col = [0.6 * size, h + 0.5 * size]; g.rotation.y = r() * TAU;
  return g;
}
function makeFerns(game, spots, r) {
  const pts = scatterPoints(game, spots, r, 0.4), total = pts.length;
  if (!total) return null;
  const im = new THREE.InstancedMesh(G.cone(0.055, 0.6, 3), mat(0x3f8a3a, { roughness: 1, side: THREE.DoubleSide }), total * 5);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), Pv = new THREE.Vector3(), E = new THREE.Euler(), C = new THREE.Color();
  let i = 0;
  for (const [x, z] of pts) {
    const y = game.physics.ground0(x, z);
    for (let f = 0; f < 5; f++, i++) { const fa = f / 5 * TAU + r() * 0.5; Q.setFromEuler(E.set(0.9 + r() * 0.3, fa, 0)); M.compose(Pv.set(x, y + 0.15, z), Q, S.set(r.range(3, 5), r.range(0.8, 1.3), 1)); im.setMatrixAt(i, M); im.setColorAt(i, C.setHSL(r.range(0.25, 0.36), 0.5, r.range(0.36, 0.52))); }
  }
  im.instanceColor.needsUpdate = true; im.castShadow = false; game.world.add(im); worldBag.track(im);
  return im;
}
function makeTreehouse(game, x, z, r = rnd) {
  const y0 = game.physics.ground0(x, z), g = group(x, y0, z, game.world);
  const tree = makeBigTree(r, { h: 9, r: 1.1, leaf: 0x2f7a2f }); g.add(tree);
  const wood = mat(0x8a5a32, { roughness: 0.9, map: TEX.planks(28, 34) }), dark = mat(0x5a3a1f, { roughness: 1 });
  mesh(G.box(4.6, 0.2, 4.6), wood, { y: 4.4, shadow: 'both', parent: g });
  mesh(G.box(3.0, 2.2, 3.0), wood, { y: 5.6, z: -0.4, shadow: 'both', parent: g });
  mesh(G.gable(3.6, 1.2, 3.6), dark, { y: 6.7, z: -0.4, ry: PI / 2, parent: g });
  mesh(G.box(0.8, 0.8, 0.1), mat(0xffd27a, { emissive: 0xffb347, emissiveIntensity: 1.2 }), { y: 5.8, z: 1.12, shadow: 'none', parent: g }); pointLight(0xffc78a, 8, 8, 0, 5.8, 1.6, g);
  for (let i = 0; i <= 4; i++) for (const s of [-1, 1]) mesh(G.box(0.08, 0.9, 0.08), dark, { x: s * 2.25, y: 4.95, z: -2.2 + i * 1.1, shadow: 'none', parent: g });
  for (const s of [-1, 1]) mesh(G.box(4.6, 0.06, 0.06), dark, { x: s * 2.25, y: 5.4, shadow: 'none', parent: g });
  for (let i = 0; i < 8; i++) mesh(G.box(0.5, 0.05, 0.14), wood, { x: 1.1, y: 0.6 + i * 0.5, z: 1.2, parent: g });                      // rope ladder rungs
  for (const s of [-1, 1]) mesh(G.cyl(0.02, 0.02, 4.2, 4), mat(0xc9a86a), { x: 1.1 + s * 0.25, y: 2.4, z: 1.2, shadow: 'none', parent: g });
  game.physics.addBox(x, y0 + 4.5, z, 3.2, 9, 3.2);
  return g;
}
/** A fallen hollow log: tapered bark trunk, sawn ends showing growth rings around a dark hollow, moss, a stub branch and a few mushrooms. */
function makeHollowLog(r = rnd) {
  const g = new THREE.Group(), bark = mat(0x5b3d24, { roughness: 1, map: TEX.bark().clone() }); bark.map.needsUpdate = true; bark.map.repeat.set(3, 1.2); worldBag.track(bark.map);
  const inner = mat(0x1e1208, { roughness: 1 }), ring = mat(0xc9a86a, { roughness: 1 }), ringD = mat(0x9a7a4a, { roughness: 1 }), moss = mat(0x5f9a3a, { roughness: 1 });
  const L = 3.4, R = 0.62;
  const outer = new THREE.CylinderGeometry(R * 0.9, R, L, 14, 1, true); worldBag.track(outer);
  mesh(outer, bark, { y: R, rz: PI / 2, parent: g });
  for (const s of [-1, 1]) {
    const rr = s > 0 ? R * 0.9 : R;
    mesh(G.cyl(rr, rr, 0.08, 14), ring, { x: s * L / 2, y: R, rz: PI / 2, parent: g });
    for (let i = 1; i < 4; i++) mesh(G.torus(rr * (0.45 + i * 0.14), 0.012, 4, 20), ringD, { x: s * (L / 2 + 0.045), y: R, ry: PI / 2, shadow: 'none', parent: g });
    mesh(G.cyl(rr * 0.6, rr * 0.6, 0.06, 14), inner, { x: s * (L / 2 + 0.03), y: R, rz: PI / 2, shadow: 'none', parent: g });
  }
  for (let i = 0; i < 5; i++) mesh(G.sphere(1, 8, 6), moss, { x: r.range(-1.3, 1.3), y: R * 1.85, z: r.range(-0.25, 0.25), sx: r.range(0.18, 0.4), sy: 0.08, sz: r.range(0.14, 0.3), shadow: 'none', parent: g });
  mesh(G.cyl(0.05, 0.1, 0.5, 6), bark, { x: r.range(-0.8, 0.8), y: R * 1.9, z: 0.1, rx: -0.5, parent: g });   // stub branch
  for (let i = 0; i < 3; i++) { const m = makeMushroom(r.range(0.14, 0.24), r.pick([0, 30, 40]), r, false); m.position.set(r.range(-1.2, 1.2), R * 1.4, R * 0.75 + 0.05); m.rotation.x = -0.9; g.add(m); }
  return g;
}
/** A heaped pile of fallen leaves: a squashed mound for bulk, scattered chunky leaf blades over and around it in a mixed autumn palette. No animation of its own — a bakeable static prop, same as the sandcastle and the treasure chest. */
function makeLeafPile(r = rnd) {
  const g = new THREE.Group(), moundM = mat(0xa0602e, { roughness: 1 });
  for (const [dx, dz, s] of [[0, 0, 1], [0.32, 0.16, 0.62], [-0.3, 0.2, 0.55], [0.08, -0.34, 0.5]]) {
    mesh(G.sphere(0.5 * s, 8, 6), moundM, { x: dx, y: 0.1 * s, z: dz, sy: 0.4, shadow: 'both', parent: g });
  }
  const hues = [0xd2691e, 0xff8c3a, 0xe0a62e, 0xb5451f, 0x9c6b1f, 0xc9502a];
  for (let i = 0; i < 22; i++) {
    const a = r() * TAU, d = r.range(0, 0.78), h = r.range(0.08, 0.3);
    mesh(G.box(0.16, 0.03, 0.2), mat(r.pick(hues), { roughness: 0.9 }), { x: cos(a) * d, y: h, z: sin(a) * d, ry: r() * TAU, rx: r.range(-0.3, 0.3), shadow: 'none', parent: g });
  }
  return g;
}
/** A zipline: a tall start platform, a cable to a low landing post, and a trolley that whizzes down again and again — with a squirrel hanging on. */
function makeZipline(game, U, ax, az, bx, bz, r = rnd) {
  const P = game.physics, wood = mat(0x6b4a2a, { roughness: 0.95, map: TEX.planks(26, 30) }), dark = mat(0x5a3a1f, { roughness: 1 }), steel = mat(0x4a5058, { metalness: 0.8, roughness: 0.4 });
  const ay = P.ground0(ax, az) + 4.6, by = P.ground0(bx, bz) + 1.6;
  // start tower: four posts, a deck, rails and a ladder
  const tower = group(ax, P.ground0(ax, az), az, game.world);
  for (const [sx, sz] of [[-0.9, -0.9], [0.9, -0.9], [-0.9, 0.9], [0.9, 0.9]]) mesh(G.cyl(0.09, 0.11, 4.6, 7), dark, { x: sx, y: 2.3, z: sz, parent: tower });
  mesh(G.box(2.4, 0.16, 2.4), wood, { y: 4.4, shadow: 'both', parent: tower });
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) mesh(G.box(0.06, 0.8, 0.06), dark, { x: s * 1.15, y: 4.9, z: -1.1 + i * 0.72, shadow: 'none', parent: tower });
  for (let i = 0; i < 8; i++) mesh(G.box(0.5, 0.05, 0.1), wood, { x: -0.95, y: 0.5 + i * 0.5, z: 1.1, parent: tower });
  mesh(G.cyl(0.09, 0.09, 1.2, 7), dark, { y: 5.0, parent: tower });
  // a windsock at the mast-head — the bare flag pole never had one, and it's the first thing anyone
  // sizing up a jump off this tower actually wants to see. Swings on two slow sines added together,
  // driven only by `t`, same trick as the Victorian clock tower's own weathervane (round 219) — no
  // draw from the shared `rnd()` sequence, so no other NPC's idle-gesture timing shifts. `tower`
  // already takes no physics box above the 4.6 m of its posts, and the sock sits higher still at
  // 5.6 m, so it needs none either. Shared by both worlds that call `makeZipline` (Frosty Peak and
  // Whisper Woods), so one change gives each tower its own sock.
  { const sockMat = mat(0xe0503c, { roughness: 0.85 }), stripeMat = mat(0xf7f3ec, { roughness: 0.85 }), ringMat = mat(0x4a5058, { metalness: 0.6, roughness: 0.4 });
    const sockPivot = group(0, 5.58, 0, tower);
    mesh(G.torus(0.095, 0.012, 6, 12), ringMat, { ry: PI / 2, shadow: 'none', parent: sockPivot });
    [[0.095, 0.075, sockMat], [0.075, 0.055, stripeMat], [0.055, 0.035, sockMat], [0.035, 0.015, stripeMat]].forEach(([r0, r1, m], i) =>
      mesh(G.cyl(r0, r1, 0.2, 8), m, { x: 0.01 + 0.2 * (i + 0.5), rz: PI / 2, shadow: 'none', parent: sockPivot }));
    // the sock has swung on its own two sines since round 219 but never made a sound of its own —
    // a soft fabric rustle now plays every few seconds while the cat is within 20 m of the tower's
    // own base (`dist2(ax, az, ...) < 400`, the same radius and `SFX.rustle()` the leaf litter already
    // uses), timed off this zipline's own seeded `r` rather than the shared `rnd()` sequence, so no
    // other NPC's idle-gesture timing shifts and the two towers (Frosty Peak and Whisper Woods) rustle
    // on their own independent clocks.
    let sockFlapT = r.range(3, 7);
    sockPivot.userData.update = (dt, t) => {
      sockPivot.rotation.y = 0.4 + sin(t * 0.21) * 0.3 + sin(t * 0.52) * 0.12; sockPivot.rotation.x = sin(t * 1.3) * 0.035;
      sockFlapT -= dt; if (sockFlapT <= 0) { sockFlapT = r.range(5, 9); const c = game.cat.group.position; if (dist2(ax, az, c.x, c.z) < 400) SFX.rustle(); }
    };
    U.push(sockPivot.userData.update); }
  P.addBox(ax, P.ground0(ax, az) + 2.3, az, 2.0, 4.6, 2.0);
  // landing post with a pile of leaves
  const post = group(bx, P.ground0(bx, bz), bz, game.world);
  mesh(G.cyl(0.1, 0.12, 1.9, 7), dark, { y: 0.95, parent: post }); mesh(G.box(0.5, 0.1, 0.5), wood, { y: 1.9, parent: post });
  for (let i = 0; i < 7; i++) mesh(G.sphere(1, 7, 5), mat(r.pick([0xc97a2a, 0xe8a03a, 0x8a5a2a]), { roughness: 1 }), { x: r.range(-0.9, 0.9), y: 0.15, z: r.range(-0.9, 0.9), sx: r.range(0.3, 0.6), sy: 0.18, sz: r.range(0.3, 0.6), shadow: 'none', parent: post });
  P.addBox(bx, P.ground0(bx, bz) + 0.95, bz, 0.3, 1.9, 0.3, { cam: false });
  // cable: a thin cylinder from A to B
  const A = V3(ax, ay + 1.0, az), B = V3(bx, by, bz), Lc = A.distanceTo(B), mid = A.clone().add(B).multiplyScalar(0.5);
  const cableG = group(mid.x, mid.y, mid.z, game.world); cableG.lookAt(B);
  noInk(mesh(G.cyl(0.025, 0.025, Lc, 5), steel, { rx: PI / 2, parent: cableG }));
  // trolley + rider
  const trolley = group(0, 0, 0, game.world);
  mesh(G.cyl(0.12, 0.12, 0.08, 12), steel, { rz: PI / 2, parent: trolley }); mesh(G.box(0.12, 0.6, 0.06), steel, { y: -0.3, parent: trolley }); mesh(G.cyl(0.03, 0.03, 0.7, 6), dark, { y: -0.6, rz: PI / 2, parent: trolley });
  const rider = makeSquirrel(); rider.group.position.set(0, -1.05, 0); rider.group.scale.setScalar(1.1); trolley.add(rider.group);
  let k = 0.2, tt = r() * 10;
  U.push((dt, t) => {
    tt += dt; k += dt * 0.11; if (k > 1.25) { k = -0.35; }
    const kk = clamp(k, 0, 1), ease = kk * kk * (3 - 2 * kk);
    trolley.position.lerpVectors ? trolley.position.lerpVectors(A, B, ease) : trolley.position.set(lerp(A.x, B.x, ease), lerp(A.y, B.y, ease), lerp(A.z, B.z, ease));
    trolley.visible = k >= 0 && k <= 1;
    trolley.rotation.y = atan2(B.x - A.x, B.z - A.z); trolley.rotation.z = sin(tt * 4) * 0.08 * (kk > 0 && kk < 1 ? 1 : 0);
    rider.animate(0, true, dt, tt); rider.group.rotation.x = -0.3;
  });
  return { tower, post };
}
function makeGlowPond(game, x, z, rad, r = rnd) {
  const y0 = game.physics.ground0(x, z), g = group(x, y0, z, game.world);
  const water = mat(0x1f6f9a, { roughness: 0.1, metalness: 0.2, transparent: true, opacity: 0.85, emissive: 0x1aa0b0, emissiveIntensity: 0.4, map: TEX.water() });
  mesh(G.cyl(rad, rad, 0.06, 28), water, { y: 0.02, shadow: 'receive', parent: g });
  mesh(G.cyl(rad + 0.5, rad + 0.7, 0.14, 28), mat(0x4a3a28, { roughness: 1 }), { y: -0.01, shadow: 'receive', parent: g });
  for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; mesh(G.sphere(1, 7, 5), mat(0x6b7a6a, { roughness: 1 }), { x: cos(a) * (rad + 0.35), y: 0.06, z: sin(a) * (rad + 0.35), sx: r.range(0.2, 0.4), sy: r.range(0.12, 0.22), sz: r.range(0.2, 0.4), parent: g }); }
  for (let i = 0; i < 6; i++) { const a = r() * TAU, d = r() * rad * 0.7; mesh(G.cyl(0.32, 0.32, 0.02, 12), mat(0x3f9a3a, { roughness: 0.6 }), { x: cos(a) * d, y: 0.06, z: sin(a) * d, shadow: 'none', parent: g }); }
  for (let i = 0; i < 10; i++) { const a = r() * TAU, d = rad + r.range(0.5, 1.2); mesh(G.cyl(0.02, 0.03, r.range(0.8, 1.4), 5), mat(0x5b8f3a, { roughness: 1 }), { x: cos(a) * d, y: 0.5, z: sin(a) * d, shadow: 'none', parent: g }); mesh(G.cyl(0.05, 0.05, 0.25, 6), mat(0x6b4a2a), { x: cos(a) * d, y: 1.2, z: sin(a) * d, shadow: 'none', parent: g }); }
  g.userData.light = pointLight(0x2ad0d0, 12, 12, 0, 0.6, 0, g);
  g.userData.update = (dt, t) => { water.map.offset.x = t * 0.01; g.userData.light.intensity = 10 + sin(t * 1.3) * 3; };
  return g;
}
function makeStump(r = rnd) {
  const g = new THREE.Group(), bark = mat(0x5b3d24, { roughness: 1, map: TEX.bark() });
  mesh(G.cyl(0.5, 0.6, 0.7, 12), bark, { y: 0.35, parent: g }); mesh(G.cyl(0.48, 0.48, 0.04, 12), mat(0xc9a86a, { roughness: 1 }), { y: 0.72, shadow: 'none', parent: g });
  for (let i = 0; i < 4; i++) mesh(G.torus(0.12 + i * 0.09, 0.008, 4, 16), mat(0x8a6a44), { y: 0.745, rx: PI / 2, shadow: 'none', parent: g });
  return g;
}
/** A low wooden crate-table beside the beehive, three lidded jars of honey standing on top and a
 * wooden dipper leant across the front with a last amber drop caught on its tip, plus a small dried
 * drip stain on the ground where an earlier one got away. Pure static mesh — no `userData.update` —
 * any drip particles are the caller's own `U.push` timer, same trick the beehive's own smoker and
 * the chocolate fountain already use. */
function makeHoneyJarStand() {
  const g = new THREE.Group();
  const wood = mat(0x6b4a28, { roughness: 0.9 });
  const honey = mat(0xd9960f, { roughness: 0.25, metalness: 0.05, emissive: 0x7a4a05, emissiveIntensity: 0.3 });
  const lid = mat(0xc9a24a, { roughness: 0.6 });
  mesh(G.box(0.68, 0.42, 0.44), wood, { y: 0.21, shadow: 'both', parent: g });
  mesh(G.box(0.74, 0.03, 0.5), wood, { y: 0.435, shadow: 'both', parent: g });   // tabletop lip
  for (let i = 0; i < 3; i++) {
    const jar = group(-0.2 + i * 0.2, 0.45, 0, g);
    mesh(G.cyl(0.09, 0.1, 0.2, 10), honey, { y: 0.1, shadow: 'none', parent: jar });
    mesh(G.cyl(0.1, 0.1, 0.025, 10), lid, { y: 0.21, parent: jar });
  }
  const dip = group(0, 0.46, 0.14, g); dip.rotation.z = 0.55; dip.rotation.x = -0.1;
  mesh(G.cyl(0.013, 0.013, 0.34, 6), wood, { y: 0.17, parent: dip });
  mesh(G.sphere(0.032, 8, 6), honey, { y: 0.34, shadow: 'none', parent: dip });   // the drop caught on the dipper's tip
  mesh(G.cyl(0.06, 0.06, 0.01, 10), honey, { y: 0.006, z: 0.32, shadow: 'none', parent: g });   // a drip that reached the ground
  return g;
}
/** A small hand-tied bundle of dried herbs — sage, lavender and a few sprigs with rosehip berries
 * still on — bound at the stems with a wrap of twine, for a forest herbalist to hold up. */
function makeHerbBundle() {
  const g = new THREE.Group(), twine = mat(0x8a7148, { roughness: 0.9 });
  mesh(G.cyl(0.03, 0.045, 0.14, 8), twine, { y: 0.07, parent: g });
  mesh(G.torus(0.04, 0.008, 5, 12), mat(0x6b5a3a, { roughness: 0.8 }), { y: 0.11, rx: PI / 2, shadow: 'none', parent: g });
  const sprig = (hue, sat, light, x, z, h, lean) => {
    const stem = group(x, 0.14, z, g); stem.rotation.x = lean;
    mesh(G.cyl(0.006, 0.01, h, 5), twine, { y: h / 2, parent: stem });
    const leafM = mat(new THREE.Color().setHSL(hue, sat, light), { roughness: 0.75 });
    for (let i = 0; i < 5; i++) mesh(G.sphere(0.018, 6, 5), leafM, { y: h * 0.4 + i * h * 0.12, x: (i % 2 ? 1 : -1) * 0.025, shadow: 'none', parent: stem });
  };
  sprig(0.28, 0.35, 0.42, -0.04, 0.02, 0.26, -0.08);   // sage
  sprig(0.28, 0.3, 0.38, 0.03, -0.02, 0.24, 0.1);       // sage, a touch darker
  sprig(0.75, 0.3, 0.55, 0.0, 0.03, 0.22, -0.15);       // lavender
  sprig(0.08, 0.4, 0.35, -0.025, -0.03, 0.2, 0.18);     // dried gold
  for (const [x, z] of [[0.02, 0.015], [-0.015, -0.02], [0.03, -0.01]]) mesh(G.sphere(0.012, 6, 5), mat(0xb5342f, { roughness: 0.6 }), { x, y: 0.26, z, shadow: 'none', parent: g });   // rosehip berries
  return g;
}
/** A pair of knitted mittens on a short wooden dowel, one red and one blue, each with a cream cuff
 * stripe and a stitched-on thumb, hung by a twine loop for a winter-market vendor to hold up. */
function makeMittenPair() {
  const g = new THREE.Group(), wood = mat(0x8a5a32, { roughness: 0.9 });
  noInk(mesh(G.cyl(0.015, 0.015, 0.3, 8), wood, { y: 0.32, rz: PI / 2, parent: g }));
  const mitten = (x, hue, cuffHue) => {
    const m = group(x, 0, 0, g);
    const body = mat(hue, { roughness: 0.85 }), cuff = mat(cuffHue, { roughness: 0.85 });
    noInk(mesh(G.cyl(0.006, 0.006, 0.2, 4), wood, { y: 0.22, parent: m }));
    mesh(G.box(0.1, 0.14, 0.055), body, { y: 0.1, shadow: 'none', parent: m });
    mesh(G.box(0.045, 0.065, 0.045), body, { x: -0.065, y: 0.11, rz: 0.3, shadow: 'none', parent: m });   // thumb
    mesh(G.box(0.104, 0.03, 0.06), cuff, { y: 0.17, shadow: 'none', parent: m });   // cuff stripe
  };
  mitten(-0.13, 0xd62839, 0xf7f3ec);
  mitten(0.13, 0x2f6fd6, 0xf7f3ec);
  return g;
}
/**
 * A knee-high orb web slung between two twig stakes: eight silk spokes and three concentric rings
 * (full toruses — the web's own local plane is XY, which is exactly how a torus already sits, so the
 * rings need no rotation at all), a handful of dew beads that glint on a slow pulse, and a small
 * spider sitting dead centre with its legs fanned out. The whole slung disc sways a little on its own
 * silk, independent of the two fixed stakes it hangs from. `place()`'s own `ry` then spins the pair to
 * face whichever way looks best — the web's local Z is its face normal, same convention a picture frame
 * or sign would use. Every spoke and ring is thin enough to need `noInk()`, same as a wind chime's own
 * tubes or a zipline's cable. No physics box: thin twigs at ground level, same call the wind chime and
 * the scattered mushrooms already make for anything this slight.
 */
function makeSpiderweb(r = rnd) {
  const g = new THREE.Group(), twig = mat(0x4a3a28, { roughness: 0.9 }), stakeH = 0.62;
  for (const sx of [-0.32, 0.32]) mesh(G.cyl(0.012, 0.018, stakeH, 5), twig, { x: sx, y: stakeH / 2, shadow: 'none', parent: g });
  const web = group(0, stakeH - 0.03, 0, g);
  const silk = mat(0xeaf0ee, { roughness: 0.3, transparent: true, opacity: 0.5 });
  // a thin cylinder (its own axis along Y) rotated around Z so its length runs from the origin to (dx, dy)
  const strand = (dx, dy, rad = 0.0022) => { const len = sqrt(dx * dx + dy * dy); if (len < 1e-4) return;
    noInk(mesh(G.cyl(rad, rad, len, 4), silk, { x: dx / 2, y: dy / 2, rz: atan2(-dx, dy), shadow: 'none', parent: web })); };
  const N = 8, R = 0.3, rim = []; for (let i = 0; i < N; i++) { const a = i / N * TAU; rim.push([cos(a) * R, sin(a) * R]); }
  for (const [x, y] of rim) strand(x, y);
  for (const frac of [0.38, 0.66, 0.94]) noInk(mesh(G.torus(R * frac, 0.0018, 4, 20), silk, { shadow: 'none', parent: web }));
  // a few dew beads caught on the silk, each with its own pulse phase so they don't glint in lockstep
  const dewSpots = [rim[0].map((v) => v * 0.66), rim[2].map((v) => v * 0.94), rim[4].map((v) => v * 0.38), rim[6].map((v) => v * 0.94)];
  const dew = dewSpots.map(([x, y]) => { const s = glowSprite(0xdff7ff, 0.05, 0.7, web); s.position.set(x, y, 0.004); return { s, phase: r.range(0, TAU) }; });
  // the spider: a flattened body and six thin legs fanned out, sitting just in front of the silk
  const spider = group(0, 0, 0.006, web), bodyMat = mat(0x3a2e24, { roughness: 0.8 });
  mesh(G.sphere(0.018, 8, 6), bodyMat, { sz: 0.6, parent: spider }); mesh(G.sphere(0.013, 8, 6), bodyMat, { x: 0.016, sz: 0.6, parent: spider });
  const legs = [];
  for (let i = 0; i < 6; i++) { const a = -0.9 + i * 0.36, lx = cos(a) * 0.045, ly = sin(a) * 0.045;
    const leg = mesh(G.cyl(0.0035, 0.0035, 0.045, 4), bodyMat, { x: lx / 2, y: ly / 2, rz: atan2(-lx, ly), shadow: 'none', parent: spider });
    legs.push({ leg, phase: i * 1.1 }); }
  g.userData.update = (dt, t) => {
    web.rotation.z = sin(t * 0.6) * 0.02; web.rotation.x = sin(t * 0.45 + 1.1) * 0.015;
    for (const { s, phase } of dew) { const g2 = 0.55 + 0.45 * sin(t * 1.6 + phase); s.material.opacity = 0.3 + 0.5 * g2; s.scale.setScalar(0.04 + 0.02 * g2); }
    for (const { leg, phase } of legs) leg.scale.y = 1 + sin(t * 2.2 + phase) * 0.04;
  };
  return g;
}
function makeLanternString(game, ax, az, bx, bz, n = 7, y = 3.2) {
  const W = game.world, ya = game.physics.ground0(ax, az) + y, yb = game.physics.ground0(bx, bz) + y;
  const pts = []; for (let i = 0; i <= 12; i++) { const k = i / 12; pts.push(V3(lerp(ax, bx, k), lerp(ya, yb, k) - sin(k * PI) * 0.6, lerp(az, bz, k))); }
  const rope = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, 0.015, 4, false); worldBag.track(rope);
  W.add(noInk(new THREE.Mesh(rope, mat(0x3a2a1a))));
  const lanterns = [], cap = mat(0x2b2b2b, { roughness: 0.8 });
  for (let i = 1; i < n; i++) { const k = i / n, x = lerp(ax, bx, k), z = lerp(az, bz, k), yy = lerp(ya, yb, k) - sin(k * PI) * 0.6 - 0.32; const c = rnd.pick([0xffd54a, 0xff8a65, 0xff6fb5, 0x9dff6a, 0x7fd7ff]);
    const l = group(x, yy, z, W);                                                                                  // paper lantern: string, capped cylinder, glow
    mesh(G.cyl(0.006, 0.006, 0.2, 3), cap, { y: 0.24, shadow: 'none', parent: l });
    const body = mesh(G.cyl(0.12, 0.12, 0.26, 10), glowMat(c, 1.5, { roughness: 0.7 }), { shadow: 'none', parent: l }); body.scale.set(1, 1, 1);
    mesh(G.cyl(0.08, 0.08, 0.03, 8), cap, { y: 0.145, shadow: 'none', parent: l }); mesh(G.cyl(0.08, 0.08, 0.03, 8), cap, { y: -0.145, shadow: 'none', parent: l });
    glowSprite(c, 1.0, 0.4, l); l.userData.m = body.material; l.userData.ph = rnd() * TAU; lanterns.push(l); }
  return { update: (dt, t) => { lanterns.forEach((l, i) => { l.rotation.z = sin(t * 1.1 + l.userData.ph) * 0.08; l.rotation.x = cos(t * 0.9 + l.userData.ph) * 0.06; l.userData.m.emissiveIntensity = 1.3 + sin(t * 2 + i) * 0.35; }); } };
}
/** A fallen pinecone, tipped on its side in the leaf litter as if it rolled off the branch overhead
 *  and stopped there: a tapered woody core (two stacked cones) wrapped in six spiralling rows of
 *  small flat scales, each row darker than the last toward the tip, with a short snapped stem at the
 *  wide end. Pure static mesh, no physics box and no `userData.update` — the forest floor's own
 *  answer to the beach's loose shell or the mountain's ice crystal: something to just walk past
 *  rather than interact with. Takes no random generator at all, so placing it draws from neither the
 *  shared global `rnd()` sequence nor a world's own seeded `r()` — it can go anywhere, in any build
 *  order, without nudging a single later draw. */
function makePinecone(scale = 1) {
  const g = new THREE.Group();
  const core = mat(0x6b4a2e, { roughness: 1, flatShading: true });
  const h = 0.55, baseR = 0.17;
  mesh(G.cone(baseR, h * 0.8, 10), core, { y: h * 0.4, shadow: 'cast', parent: g });
  mesh(G.cone(baseR * 0.3, h * 0.25, 8), core, { y: h * 0.8 + h * 0.12, shadow: 'none', parent: g }); // tapered tip
  const rowColors = [0x6b4a2e, 0x61422a, 0x573a25, 0x4d3220, 0x432b1b, 0x392416];
  const rows = rowColors.length;
  for (let row = 0; row < rows; row++) {
    const t = row / (rows - 1), y = t * h * 0.95, ringR = baseR * (1 - t * 0.82) + 0.02;
    const n = Math.max(4, 8 - row);
    const shade = mat(rowColors[row], { roughness: 1, flatShading: true });
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + (row % 2 ? PI / n : 0);
      mesh(G.box(0.1, 0.07, 0.02), shade, { x: cos(a) * ringR, y, z: sin(a) * ringR, ry: -a, rx: 0.5, shadow: 'none', parent: g });
    }
  }
  mesh(G.cyl(0.03, 0.045, 0.1, 6), mat(0x4a3220, { roughness: 1 }), { y: -0.04, shadow: 'none', parent: g }); // snapped stem
  g.rotation.z = PI / 2.15; // tipped on its side, as dropped
  if (scale !== 1) g.scale.setScalar(scale);
  return g;
}
/** A single dropped mitten, lying flattened and half-splayed in the snow — red with a cream cuff
 *  stripe, same colours as the "LOST: one mitten... left hand only" notice pinned to the welcome
 *  arch post, built from the same flattened-box palm, cuff stripe and stitched-on thumb as
 *  `makeMittenPair()`'s hung pair, just knocked over onto its back instead of hanging from a dowel.
 *  Pure static mesh, no physics box and no `userData.update` — a walk-past find, not a greet or a
 *  "look" prompt. Takes no random generator at all, so dropping it in draws from neither the shared
 *  global `rnd()` sequence nor a world's own seeded `r()` — it can go anywhere, in any build order,
 *  without nudging a single later draw. */
function makeDroppedMitten(bodyHue = 0xd62839, cuffHue = 0xf7f3ec) {
  const g = new THREE.Group();
  const body = mat(bodyHue, { roughness: 0.85 }), cuff = mat(cuffHue, { roughness: 0.85 });
  mesh(G.box(0.13, 0.035, 0.19), body, { y: 0.018, z: 0.02, shadow: 'cast', parent: g });
  mesh(G.box(0.06, 0.03, 0.085), body, { x: 0.09, y: 0.016, z: -0.01, ry: 0.5, shadow: 'none', parent: g });   // thumb, splayed to one side
  mesh(G.box(0.135, 0.038, 0.055), cuff, { y: 0.019, z: -0.085, shadow: 'none', parent: g });   // cuff stripe at the wrist end
  g.rotation.x = -0.14; g.rotation.z = 0.1; // knocked over onto its back, not lying dead flat
  return g;
}
/** A small forgotten stash of acorns, spilled into the leaf litter rather than tucked into a hollow —
 *  the thing the "LOST: one entire winter's stash of acorns" notice nailed to the inner-ring tree is
 *  presumably about, though nothing on site says so. Six acorns (the same tapered-sphere body and
 *  short conical cap the draughts table's own playing pieces already use) in a loose cluster, a couple
 *  tipped on their sides. Pure static mesh, no physics box and no `userData.update` — a walk-past find,
 *  not a greet or a "look" prompt. Takes no random generator at all, so dropping it in draws from
 *  neither the shared global `rnd()` sequence nor a world's own seeded `r()` — it can go anywhere, in
 *  any build order, without nudging a single later draw. */
function makeAcornStash() {
  const g = new THREE.Group();
  const bodyM = mat(0xcfa15a, { roughness: 0.6 }), capM = mat(0x5a3a20, { roughness: 0.8 });
  const offsets = [[0, 0, 0, 0.3], [0.05, 0.1, 0.15, -0.5], [-0.07, 0.45, 0.04, 1.1], [0.08, 1.0, -0.08, 2.4], [-0.05, 1.55, -0.12, -1.6], [0.02, 2.0, 0.1, 0.8]];
  for (const [dx, a, dz, tip] of offsets) {
    const r = 0.12, x = cos(a) * r + dx, z = sin(a) * r + dz;
    const acorn = group(x, 0, z, g);
    acorn.rotation.z = tip; acorn.rotation.x = cos(a) * 0.25;
    mesh(G.sphere(0.034, 8, 6), bodyM, { y: 0.03, sy: 0.9, shadow: 'cast', parent: acorn });
    mesh(G.cyl(0.038, 0.03, 0.026, 8), capM, { y: 0.054, shadow: 'none', parent: acorn });
  }
  return g;
}
/** A chrysalis hanging by a silk thread from a planted twig: a ribbed, tapered casing swaying gently
 *  on the world clock, with an occasional sharper twitch thrown in. `g.userData.update` (driven by
 *  `place`/`placeT`) only ever rotates `hang`, the pivot sitting at the thread's own attachment point
 *  on the twig's tip — the twig itself (`twigPivot`, planted and leaning once at construction) never
 *  moves, same as `makeLampBasket()`'s swinging flower basket keeps its iron bracket fixed and only
 *  swings the basket below it. Costs no `rnd()` or seeded `r()` draw at all: the twitch timing comes
 *  from the world clock `t` alone (`t % 6.2`), so it can go in any build order without nudging a later
 *  random pick. */
function makeChrysalis(hue = 0x7a8f4a) {
  const g = new THREE.Group();
  const bark = mat(0x4a3a28, { roughness: 0.95 });
  const twigPivot = group(0, 0, 0, g); twigPivot.rotation.x = -0.35; twigPivot.rotation.z = 0.18;
  mesh(G.cyl(0.009, 0.017, 0.4, 6), bark, { y: 0.2, parent: twigPivot });
  const hang = group(0, 0.4, 0, twigPivot);
  noInk(mesh(G.cyl(0.003, 0.003, 0.07, 4), mat(0xe8e2c8, { roughness: 0.6 }), { y: -0.035, shadow: 'none', parent: hang }));
  const shell = mat(hue, { roughness: 0.55 });
  const casing = group(0, -0.07, 0, hang);
  mesh(G.sphere(0.045, 10, 8), shell, { y: -0.02, sy: 1.5, shadow: 'cast', parent: casing });
  for (let i = 0; i < 4; i++) mesh(G.torus(0.028 + i * 0.004, 0.006, 4, 10), shell, { y: -0.01 - i * 0.022, rx: PI / 2, shadow: 'none', parent: casing });
  noInk(mesh(G.cyl(0.006, 0.006, 0.02, 4), mat(0xe8e2c8, { roughness: 0.6 }), { y: 0.02, shadow: 'none', parent: casing }));
  g.userData.update = (dt, t) => {
    const cyc = t % 6.2, twitch = cyc < 0.3 ? sin(cyc / 0.3 * PI) * 0.1 : 0;
    hang.rotation.z = sin(t * 0.8 + g.position.x) * 0.03 + twitch;
    hang.rotation.x = sin(t * 0.55 + g.position.z) * 0.02;
  };
  return g;
}
