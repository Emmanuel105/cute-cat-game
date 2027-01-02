// ============================================================================
// CREATURES — rigs (models with animate()) and controllers (AI)
// All rigs face +Z in local space; controllers set group.rotation.y = heading.
// ============================================================================
// ---------------------------------------------------------------- human rig
const SKIN_TONES = [0xf1c27d, 0xe0ac69, 0xc68642, 0x8d5524, 0xffdbac, 0x6b4423, 0xa9714b, 0xf6d5b8];
const HAIR_COLORS = [0x2b1b12, 0x5a3a1a, 0xd8b06a, 0x1a1a1a, 0xa0522d, 0x777777, 0x3a2418, 0xc97f3a, 0xe8d7a8, 0x4a2c2a];
const HAIR_STYLES = ['short', 'crop', 'bob', 'long', 'pony', 'bun', 'braids', 'curls'];
/** Hair that reads as feminine at a glance — used when picking a look for a woman. */
const LONG_STYLES = ['bob', 'long', 'pony', 'bun', 'braids', 'curls'];
/**
 * The wardrobe. Worlds draw from these through `bag()`, so a street full of people wears a street
 * full of different clothes instead of whatever an unlucky run of the dice hands out.
 */
const SHIRT_COLORS = [0x3f6fd6, 0xe0503c, 0x2e9e6e, 0xf2c744, 0x8a5acf, 0xf7f3ec, 0xff8fab, 0x35b4c4, 0xef7d2f, 0x6b7fd7, 0xb5485f, 0x4c6b3c, 0x9b6b3a, 0x5aa0d8, 0xd9b86a, 0x3a3a4a, 0xc86a8a, 0x7fb56a];
const PANTS_COLORS = [0x2c3140, 0x5a4634, 0x8899aa, 0x1e2a44, 0x6b5b4a, 0x3c4a5a, 0x7a6a58, 0x2f3b33];
const SHOE_COLORS = [0x1e1a18, 0x3a2a1e, 0x5a4030, 0xefe7d8, 0x8a2f2f, 0x27354a];
const MOUTH_SHAPES = ['smile', 'smile', 'smile', 'grin', 'small', 'open'];
/** Head radius for every human rig; every face and hat measurement is a multiple of it. */
const HEAD_R = 0.163;

/**
 * A cartoon face on a head group of radius R. Everything is a multiple of R, and the parts that vary
 * from person to person — eye size and spacing, brow angle, the mouth, glasses, freckles, a beard —
 * come in through `o`, because a crowd of identical faces is what makes NPCs read as clones.
 * Returns the parts the rig animates (blinking).
 */
function makeFace(head, R, skinM, hairM, o = {}) {
  const white = basic(0xffffff), iris = mat(o.eye ?? 0x2a1a12, { roughness: 0.3 }), spark = basic(0xffffff);
  const lipM = mat(o.lip ?? 0xc25b62, { roughness: 0.6 }), blushM = mat(skinM.color.clone().lerp(new THREE.Color(0xff8f9e), 0.5).getHex(), { roughness: 1 });
  const eyeR = R * (o.eyeSize ?? 0.25), gap = R * (o.eyeGap ?? 0.36), browTilt = o.brow ?? 0.16;
  const eyes = [];
  for (const side of [1, -1]) {
    const e = group(side * gap, -R * 0.05, R * 0.76, head);
    mesh(G.sphere(eyeR, 12, 10), white, { sz: 0.5, shadow: 'none', parent: e });
    mesh(G.sphere(eyeR * 0.54, 8, 7), iris, { z: eyeR * 0.4, sz: 0.55, shadow: 'none', parent: e });
    mesh(G.sphere(eyeR * 0.19, 6, 5), spark, { x: side * eyeR * 0.24, y: eyeR * 0.28, z: eyeR * 0.56, shadow: 'none', parent: e });
    eyes.push(e);
    mesh(G.box(R * 0.4, R * 0.075, R * 0.06), hairM, { x: side * gap, y: R * 0.24 + eyeR * 0.5, z: R * 0.86, rz: side * browTilt, shadow: 'none', parent: head });   // brow
    mesh(G.sphere(R * 0.2, 8, 6), blushM, { x: side * R * 0.62, y: -R * 0.3, z: R * 0.66, sz: 0.28, shadow: 'none', parent: head });                               // blush
    mesh(G.sphere(R * 0.17, 8, 7), skinM, { x: side * R * 0.93, y: -R * 0.04, sx: 0.5, sz: 0.85, shadow: 'none', parent: head });                                  // ear
  }
  mesh(G.sphere(R * 0.14, 8, 7), skinM, { y: -R * 0.18, z: R * 0.9, sz: 0.9, shadow: 'none', parent: head });                                                      // nose
  switch (o.mouth) {
    case 'grin':
      mesh(G.torus(R * 0.3, R * 0.055, 5, 14, PI), lipM, { y: -R * 0.32, z: R * 0.8, rz: PI, shadow: 'none', parent: head });
      mesh(G.box(R * 0.44, R * 0.08, R * 0.03), basic(0xfffdf8), { y: -R * 0.28, z: R * 0.87, shadow: 'none', parent: head });      // a line of teeth
      break;
    case 'small': mesh(G.sphere(R * 0.1, 8, 6), lipM, { y: -R * 0.37, z: R * 0.87, sz: 0.45, shadow: 'none', parent: head }); break;
    case 'open': mesh(G.sphere(R * 0.14, 10, 8), lipM, { y: -R * 0.37, z: R * 0.84, sy: 0.85, sz: 0.5, shadow: 'none', parent: head }); break;
    default: mesh(G.torus(R * 0.26, R * 0.05, 5, 14, PI), lipM, { y: -R * 0.36, z: R * 0.8, rz: PI, shadow: 'none', parent: head });
  }
  if (o.freckles) {
    const fk = mat(0xb5714a, { roughness: 1 });
    for (const side of [1, -1]) for (let i = 0; i < 3; i++) mesh(G.sphere(R * 0.036, 5, 4), fk, { x: side * (R * 0.42 + i * R * 0.15), y: -R * 0.14 + (i % 2) * R * 0.09, z: R * 0.79, shadow: 'none', parent: head });
  }
  if (o.beard) {
    mesh(G.torus(R * 0.8, R * 0.24, 6, 16, PI), hairM, { y: -R * 0.64, z: R * 0.02, rx: -PI / 2, sy: 0.85, shadow: 'none', parent: head });   // a band round the jaw, under the mouth
    mesh(G.sphere(R * 0.4, 8, 7), hairM, { y: -R * 0.86, z: R * 0.42, sz: 0.8, shadow: 'none', parent: head });                          // chin
    mesh(G.box(R * 0.46, R * 0.1, R * 0.08), hairM, { y: -R * 0.24, z: R * 0.88, shadow: 'none', parent: head });                    // moustache
  } else if (o.moustache) {
    mesh(G.box(R * 0.5, R * 0.11, R * 0.08), hairM, { y: -R * 0.25, z: R * 0.88, shadow: 'none', parent: head });
  }
  if (o.glasses) {
    const fr = mat(o.glassColor ?? 0x33302c, { roughness: 0.4 });
    for (const side of [1, -1]) mesh(G.torus(eyeR * 1.24, R * 0.032, 4, 14), fr, { x: side * gap, y: -R * 0.05, z: R * 0.84, shadow: 'none', parent: head });
    mesh(G.box(gap * 0.7, R * 0.028, R * 0.028), fr, { y: -R * 0.05, z: R * 0.87, shadow: 'none', parent: head });                   // bridge
    for (const side of [1, -1]) mesh(G.box(R * 0.03, R * 0.028, R * 0.4), fr, { x: side * R * 0.72, y: -R * 0.05, z: R * 0.66, shadow: 'none', parent: head });   // temples
  }
  return { eyes };
}

/**
 * Hair for a head of radius R. Everything but the skull cap sits behind z=0 so it can never cover the
 * face; the silhouette is what tells people apart at a distance.
 */
function makeHair(head, R, hairM, style) {
  if (style === 'bald') return;
  mesh(G.dome(R * 1.05, 16, 10), hairM, { y: R * 0.2, sy: 0.95, parent: head });    // skull cap, sits above the brows
  mesh(G.sphere(R * 0.85, 12, 10), hairM, { y: R * 0.1, z: -R * 0.42, sz: 0.85, parent: head });   // back of the head
  mesh(G.sphere(R * 0.62, 12, 9), hairM, { y: R * 0.42, z: R * 0.6, sx: 1.35, sy: 0.6, sz: 0.55, parent: head });   // a fringe, so the hairline is not a bare rim
  if (style === 'crop') return;
  const curtain = (len, drop) => { for (const side of [1, -1]) mesh(G.capsule(R * 0.3, len * R, 8), hairM, { x: side * R * 0.82, y: -drop * R, z: -R * 0.22, sx: 0.8, sz: 0.75, parent: head }); };
  if (style === 'short') { mesh(G.sphere(R * 0.62, 10, 8), hairM, { y: R * 0.32, z: -R * 0.55, parent: head }); return; }
  if (style === 'bob') { curtain(1.1, 0.7); mesh(G.sphere(R * 1.0, 14, 10), hairM, { y: -R * 0.35, z: -R * 0.5, sy: 0.9, sz: 0.8, parent: head }); return; }
  if (style === 'long') { curtain(1.8, 1.1); mesh(G.capsule(R * 0.85, R * 2.4, 12), hairM, { y: -R * 1.5, z: -R * 0.5, sx: 1.05, sz: 0.5, parent: head }); return; }
  if (style === 'pony') { mesh(G.capsule(R * 0.36, R * 1.9, 10), hairM, { y: -R * 0.75, z: -R * 1.15, rx: -0.4, parent: head }); mesh(G.torus(R * 0.3, R * 0.07, 6, 14), mat(0xff6fb5, { roughness: 0.8 }), { y: R * 0.22, z: -R * 0.85, rx: 0.5, shadow: 'none', parent: head }); return; }
  if (style === 'bun') { mesh(G.sphere(R * 0.55, 12, 10), hairM, { y: R * 0.75, z: -R * 0.62, parent: head }); return; }
  if (style === 'braids') { for (const side of [1, -1]) { mesh(G.capsule(R * 0.26, R * 1.4, 8), hairM, { x: side * R * 0.86, y: -R * 0.95, z: -R * 0.3, rz: side * 0.14, parent: head }); mesh(G.sphere(R * 0.2, 8, 6), mat(0xff6fb5, { roughness: 0.8 }), { x: side * R * 1.0, y: -R * 1.75, z: -R * 0.3, shadow: 'none', parent: head }); } return; }
  if (style === 'curls') { for (let i = 0; i < 10; i++) { const a = 0.5 + i / 10 * (TAU - 1.0); mesh(G.sphere(R * 0.4, 8, 7), hairM, { x: sin(a) * R * 0.88, y: R * 0.32 + sin(i * 2.1) * R * 0.22, z: -cos(a) * R * 0.88 - R * 0.06, parent: head }); } }
}

/**
 * A townsperson. Proportions come from `o.height` and `o.build` ('slim' | 'average' | 'stout');
 * anyone much shorter than an adult also gets a child's larger head and shorter limbs, so the
 * kids in a crowd read as kids rather than as small adults.
 *
 * Clothes are layered on the same body: `shirt` always, then optionally `jacket`, `dress`, `skirt`,
 * `shorts`, `apron`, `scarf`, `bag`. Hands are mittens with a thumb — an arm that ends in nothing
 * is what made the old rig look like a paper doll.
 */
function makeHuman(o = {}) {
  const g = new THREE.Group(), H = o.height ?? 1.75, k = H / 1.75, female = !!o.female;
  const skinM = mat(o.skin ?? 0xe0ac69, { roughness: 0.8 }), shirtM = mat(o.shirt ?? 0x3f6fd6), pantsM = mat(o.pants ?? 0x2c3140), shoeM = mat(o.shoes ?? 0x1e1a18);
  const hairM = mat(o.hair ?? 0x2b1b12), hatM = mat(o.hatColor ?? 0x111111, { roughness: 0.5 });
  const jacketM = o.jacket ? mat(o.jacket) : null;
  const rig = { group: g, legs: [], arms: [], hands: [], k, look: o };   // `look` is kept for the tests and QA line-ups
  const body = group(0, 0, 0, g); rig.body = body;
  body.scale.setScalar(k);
  // a child is not a scaled-down adult: the head keeps more of its size and the limbs lose some
  const childish = clamp((1.62 - H) / 0.5, 0, 1);
  const build = o.build ?? 'average', stout = build === 'stout' ? 1 : 0, slim = build === 'slim' ? 1 : 0;
  const girth = 1 + stout * 0.28 - slim * 0.12;
  const R = HEAD_R, hipW = (female ? 0.084 : 0.08) * (1 + stout * 0.2), shW = (female ? 0.2 : 0.225) * girth, bare = o.dress || o.skirt;
  // ---- legs: hip 0.90 → knee 0.50 → ankle 0.10, so the soles sit flat on the ground
  for (const side of [1, -1]) {
    const hip = group(side * (o.dress ? 0.075 : hipW), 0.9, 0, body);
    mesh(G.capsule(bare ? 0.068 : 0.088 * girth, 0.24), bare ? skinM : pantsM, { y: -0.2, parent: hip });
    const knee = group(0, -0.4, 0, hip);
    mesh(G.capsule(bare ? 0.057 : 0.072 * girth, 0.26), o.shorts || bare ? skinM : pantsM, { y: -0.2, parent: knee });
    const ankle = group(0, -0.4, 0, knee);
    if (!bare && !o.shorts) mesh(G.capsule(0.072 * girth, 0.03, 8), pantsM, { y: 0.06, sy: 0.9, parent: ankle });     // trouser cuff over the shoe
    mesh(G.box(0.1, 0.055, 0.2), shoeM, { y: -0.072, z: 0.042, parent: ankle });                                      // sole
    mesh(G.sphere(0.052, 10, 8), shoeM, { y: -0.052, z: 0.122, sy: 0.85, sz: 0.9, parent: ankle });                   // rounded toe
    mesh(G.box(0.094, 0.05, 0.075), shoeM, { y: -0.018, z: -0.008, parent: ankle });                                  // heel cup
    rig.legs.push({ hip, knee, ankle });
  }
  if (o.sack) {   // a sack race: both legs bound together from the ankles to the waist, narrower where it's tied, wider round the feet
    const sackM = mat(o.sack, { roughness: 0.95 });
    mesh(G.cyl(0.15 * girth, 0.24 * girth, 0.74, 10), sackM, { y: 0.52, parent: body });
    mesh(G.torus(0.165 * girth, 0.026, 6, 14), sackM, { y: 0.88, rx: PI / 2, shadow: 'none', parent: body });   // the drawstring, cinched at the waist
  }
  // ---- pelvis + torso: a chest that tapers to a waist, not a slab
  const spine = group(0, 0.9, 0, body); rig.spine = spine;   // the upper body pivots here: leaning, stooping, bowing
  mesh(G.capsule(0.13 * girth, 0.1, 12), o.skirt ? mat(o.skirt) : pantsM, { y: 0.97, sz: 0.62, rz: PI / 2, parent: body });
  if (o.dress) {
    mesh(G.cyl(0.23 * girth, 0.44, 0.92, 16), mat(o.dress), { y: 0.56, parent: body });
    mesh(G.cyl(0.455, 0.44, 0.06, 16), mat(o.dress, { roughness: 1 }), { y: 0.12, shadow: 'none', parent: body });      // hem
    if (o.sash) mesh(G.torus(0.2, 0.028, 6, 18), mat(o.sash), { y: 0.12, rx: PI / 2, sz: 0.66, shadow: 'none', parent: spine });
  } else if (o.skirt) mesh(G.cyl(0.18 * girth, 0.31, 0.36, 16), mat(o.skirt), { y: 0.9, parent: body });
  const torsoM = jacketM ?? shirtM;
  mesh(G.capsule(0.152 * girth, o.coat ? 0.34 : 0.2, 14), torsoM, { y: o.coat ? 0.24 : 0.3, sx: female ? 1.02 : 1.16, sz: 0.66, parent: spine });
  mesh(G.capsule(0.125 * girth, 0.1, 12), torsoM, { y: 0.5, sx: 1.55, sz: 0.68, rz: PI / 2, parent: spine });            // shoulder yoke
  if (jacketM) {   // an open jacket: two front panels with the shirt showing between them
    for (const side of [1, -1]) mesh(G.box(0.1, 0.4, 0.04), jacketM, { x: side * 0.1, y: 0.28, z: 0.115 * girth, rz: side * 0.04, parent: spine });
    mesh(G.capsule(0.08, 0.26, 10), shirtM, { y: 0.29, sx: 1.0, sz: 0.45, z: 0.09, shadow: 'none', parent: spine });
  }
  if (o.stripes) {   // a striped top: three bands round the chest
    const bandM = mat(o.stripes, { roughness: 0.9 });
    for (let i = 0; i < 3; i++) mesh(G.capsule(0.153 * girth, 0.028, 12), bandM, { y: 0.18 + i * 0.11, sx: female ? 1.02 : 1.16, sz: 0.665, shadow: 'none', parent: spine });
  }
  if (o.apron) {
    mesh(G.box(0.24, 0.42, 0.03), mat(o.apron), { y: 0.12, z: 0.11 * girth, parent: spine });
    mesh(G.box(0.3, 0.04, 0.03), mat(o.apron), { y: 0.32, z: 0.115 * girth, shadow: 'none', parent: spine });
  }
  if (o.belt) mesh(G.capsule(0.14 * girth, 0.09, 12), mat(o.belt, { roughness: 0.5 }), { y: 0.16, sx: 1.06, sz: 0.68, rz: PI / 2, shadow: 'none', parent: spine });
  if (o.buttons) { const bm = mat(o.buttons, { roughness: 0.4 }); for (let i = 0; i < 3; i++) mesh(G.sphere(0.017, 6, 5), bm, { y: 0.17 + i * 0.12, z: 0.108 * girth, sz: 0.5, shadow: 'none', parent: spine }); }
  // collar, so the shirt does not simply stop at the neck
  mesh(G.torus(0.07, 0.024, 5, 14), torsoM, { y: 0.6, rx: PI / 2, sz: 0.8, shadow: 'none', parent: spine });
  if (o.scarf) {
    const sc = mat(o.scarf, { roughness: 0.95 });
    mesh(G.torus(0.082, 0.04, 6, 16), sc, { y: 0.665, rx: PI / 2, sz: 0.85, parent: spine });
    mesh(G.box(0.07, 0.24, 0.035), sc, { x: 0.05, y: 0.48, z: 0.1, rz: 0.12, parent: spine });
  }
  if (o.bag) {   // a satchel on a strap across the chest
    const bg = mat(o.bag, { roughness: 0.85 });
    mesh(G.box(0.035, 0.4, 0.02), bg, { x: -0.03, y: 0.34, z: 0.1, rz: -0.42, shadow: 'none', parent: spine });
    mesh(G.box(0.2, 0.17, 0.09), bg, { x: 0.19, y: 0.14, z: 0.02, parent: spine });
  }
  if (o.backpack) { const bp = mat(o.backpack, { roughness: 0.9 }); mesh(G.box(0.26, 0.3, 0.14), bp, { y: 0.3, z: -0.15 * girth, parent: spine }); mesh(G.box(0.2, 0.04, 0.03), bp, { y: 0.38, z: -0.225 * girth, shadow: 'none', parent: spine }); }
  // ---- arms: sleeve, forearm, and a mitten hand with a thumb
  const sleeveM = o.dress && !o.coat ? mat(o.dress) : (jacketM ?? shirtM);
  for (const side of [1, -1]) {
    const sh = group(side * shW, 0.51, 0, spine);
    mesh(G.capsule(0.052 * girth, 0.2), sleeveM, { y: -0.14, parent: sh });
    const el = group(0, -0.29, 0, sh);
    mesh(G.capsule(0.046 * girth, 0.18), o.coat || o.sleeves ? sleeveM : skinM, { y: -0.12, parent: el });
    if (o.cuffs) mesh(G.capsule(0.05 * girth, 0.02, 8), mat(o.cuffs), { y: -0.21, shadow: 'none', parent: el });
    const hand = group(0, -0.28, 0, el);
    mesh(G.sphere(0.056, 10, 8), skinM, { sx: 0.82, sz: 0.66, parent: hand });
    mesh(G.capsule(0.019, 0.024, 6), skinM, { x: side * 0.04, y: 0.012, z: 0.016, rz: side * 0.8, shadow: 'none', parent: hand });   // thumb
    rig.hands.push(hand);
    if (o.cane && side === -1) mesh(G.cyl(0.013, 0.013, 0.86, 6), mat(0x3a2718), { y: -0.3, z: 0.08, parent: hand });
    if (o.axe && side === 1) { mesh(G.cyl(0.018, 0.022, 0.8, 6), mat(0x6a4a2a, { roughness: 0.9 }), { y: 0.3, z: 0.02, parent: hand }); mesh(G.box(0.05, 0.22, 0.14), mat(0x9aa3ad, { metalness: 0.7, roughness: 0.35 }), { y: 0.66, z: 0.06, parent: hand }); }   // a woodcutter's axe
    if (o.hammer && side === 1) { mesh(G.cyl(0.018, 0.022, 0.4, 6), mat(0x4a3523, { roughness: 0.88 }), { y: 0.22, z: 0.02, parent: hand }); mesh(G.box(0.1, 0.08, 0.17), mat(0x5a5a5e, { metalness: 0.65, roughness: 0.4 }), { y: 0.42, z: 0.04, parent: hand }); }   // a blacksmith's hammer
    if (o.pole && side === 1) { mesh(G.cyl(0.012, 0.014, 1.7, 6), mat(0x4a3a2a), { y: 0.55, z: 0.03, parent: hand }); mesh(G.sphere(0.035, 8, 6), glowMat(0xffb060, 1.4), { y: 1.42, z: 0.03, shadow: 'none', parent: hand }); }   // a lamplighter's pole, lit at the tip
    if (o.hoopStick && side === 1) mesh(G.cyl(0.013, 0.013, 0.58, 6), mat(0x6a4a2a, { roughness: 0.85 }), { y: 0.38, z: 0.14, rx: -1.0, parent: hand });   // a hoop-trundler's stick, tipped forward and down toward the hoop running ahead of her
    if (o.brush && side === 1) {   // a chimney sweep's rod, bristles splayed at the top
      mesh(G.cyl(0.013, 0.016, 1.6, 6), mat(0x3a2a1a, { roughness: 0.85 }), { y: 0.5, z: 0.04, parent: hand });
      const bristleM = mat(0x18181a, { roughness: 0.95 });
      for (let bi = 0; bi < 7; bi++) { const ba = bi / 7 * TAU; mesh(G.cyl(0.006, 0.011, 0.24, 4), bristleM, { x: cos(ba) * 0.045, y: 1.32, z: 0.04 + sin(ba) * 0.045, rx: sin(ba) * 0.3, rz: cos(ba) * 0.3, parent: hand }); }
    }
    if (o.racket && side === 1) {   // a badminton racket: handle, strung oval hoop, held up ready for a swing
      mesh(G.cyl(0.013, 0.016, 0.22, 8), mat(0x2a2420, { roughness: 0.7 }), { y: 0.26, z: 0.03, parent: hand });
      mesh(G.torus(0.1, 0.012, 6, 16), mat(0xd8d8d8, { metalness: 0.4, roughness: 0.4 }), { y: 0.48, z: 0.03, parent: hand });
      const stringM = mat(0xece6d8, { roughness: 0.6, transparent: true, opacity: 0.65 });
      for (let si = -2; si <= 2; si++) { noInk(mesh(G.cyl(0.004, 0.004, 0.19, 4), stringM, { x: si * 0.035, y: 0.48, z: 0.03, parent: hand })); noInk(mesh(G.cyl(0.004, 0.004, 0.19, 4), stringM, { x: 0, y: 0.48 + si * 0.035, z: 0.03, rz: PI / 2, parent: hand })); }
    }
    if (o.paddle && side === 1) {   // a table-tennis paddle: short handle, solid red-faced blade, no strings — unlike the badminton racket just above, nothing to see through
      mesh(G.cyl(0.013, 0.015, 0.1, 8), mat(0x5a4530, { roughness: 0.75 }), { y: 0.22, z: 0.03, parent: hand });
      mesh(G.cyl(0.085, 0.085, 0.016, 16), mat(0xd6263a, { roughness: 0.5 }), { y: 0.32, z: 0.034, rx: PI / 2, parent: hand });
      mesh(G.cyl(0.085, 0.085, 0.002, 16), mat(0x1a1a1a, { roughness: 0.6 }), { y: 0.32, z: 0.026, rx: PI / 2, parent: hand });   // the black back face, peeking just past the red one's own rim
    }
    if (o.bow && side === -1) {   // an archer's longbow: a grip and two tapering limbs, held upright at rest
      const bowM = mat(0x5a3c22, { roughness: 0.75 });
      mesh(G.cyl(0.02, 0.022, 0.16, 6), bowM, { y: 0.42, z: 0.02, parent: hand });
      for (const s of [1, -1]) mesh(G.cyl(0.016, 0.006, 0.42, 6), bowM, { y: 0.42 + s * 0.29, z: 0.02, rz: s * 0.09, parent: hand });
      noInk(mesh(G.cyl(0.003, 0.003, 0.84, 4), mat(0xece6d8, { roughness: 0.6 }), { y: 0.42, z: 0.02, parent: hand }));
    }
    rig.arms.push({ sh, el });
  }
  mesh(G.cyl(0.05, 0.058, 0.14, 8), skinM, { y: 0.63, parent: spine });            // neck: 5 cm of it shows between the collar and the chin
  const head = group(0, 0.835, 0, spine); rig.head = head;
  head.scale.setScalar(1 + childish * 0.2);
  mesh(G.sphere(R, 18, 14), skinM, { sy: 1.02, sz: 0.94, parent: head });
  rig.eyes = makeFace(head, R, skinM, hairM, {
    lip: female ? 0xd05a70 : 0xb5544f, eye: o.eyeColor, mouth: o.mouth, eyeSize: o.eyeSize ?? (0.25 + childish * 0.04),
    eyeGap: o.eyeGap, brow: o.brow, freckles: o.freckles, glasses: o.glasses, glassColor: o.glassColor,
    beard: o.beard, moustache: o.moustache,
  }).eyes;
  const style = o.hairStyle ?? (female ? 'long' : 'short');
  if (o.hat === 'bonnet') {
    makeHair(head, R, hairM, style === 'short' ? 'bob' : style);
    mesh(G.dome(R * 1.12, 14, 9), hatM, { y: R * 0.18, z: -R * 0.16, sy: 1.05, parent: head });
    mesh(G.torus(R * 1.16, R * 0.13, 6, 22, PI), hatM, { y: R * 0.14, z: R * 0.04, rx: -0.28, parent: head });
    mesh(G.cyl(R * 0.05, R * 0.05, R * 1.1, 6), hatM, { x: R * 0.92, y: -R * 0.5, rz: 0.26, shadow: 'none', parent: head });
  } else {
    makeHair(head, R, hairM, style);
    if (o.hat === 'top') { const hat = group(0, 0, 0, head); rig.hat = hat; mesh(G.cyl(R * 1.5, R * 1.5, R * 0.14, 16), hatM, { y: R * 0.72, parent: hat }); mesh(G.cyl(R * 0.95, R * 1.02, R * 1.6, 16), hatM, { y: R * 1.52, parent: hat }); mesh(G.torus(R * 0.98, R * 0.09, 6, 20), mat(o.hatBand ?? 0x8b1a1a), { y: R * 0.86, rx: PI / 2, shadow: 'none', parent: hat }); }
    if (o.hat === 'cap') { mesh(G.dome(R * 1.1, 14, 9), hatM, { y: R * 0.14, parent: head }); mesh(G.box(R * 1.2, R * 0.13, R * 0.75), hatM, { y: R * 0.28, z: R * 0.98, rx: -0.12, parent: head }); }
    if (o.hat === 'beanie') { mesh(G.dome(R * 1.12, 14, 9), hatM, { y: R * 0.02, sy: 1.15, parent: head }); mesh(G.torus(R * 1.08, R * 0.16, 6, 18), hatM, { y: R * 0.06, rx: PI / 2, shadow: 'none', parent: head }); mesh(G.sphere(R * 0.3, 8, 6), mat(0xffffff, { roughness: 1 }), { y: R * 1.2, shadow: 'none', parent: head }); }
    if (o.hat === 'sunhat') { mesh(G.dome(R * 1.12, 14, 9), hatM, { y: R * 0.14, parent: head }); mesh(G.cyl(R * 2.1, R * 2.1, R * 0.12, 18), hatM, { y: R * 0.2, parent: head }); mesh(G.torus(R * 1.05, R * 0.13, 6, 18), mat(0xd62839), { y: R * 0.34, rx: PI / 2, shadow: 'none', parent: head }); }
    if (o.hat === 'helmet') { mesh(G.dome(R * 1.1, 14, 10), hatM, { y: R * 0.1, sy: 1.75, parent: head }); mesh(G.torus(R * 1.12, R * 0.08, 6, 18), hatM, { y: R * 0.12, rx: PI / 2, shadow: 'none', parent: head }); mesh(G.sphere(R * 0.16, 8, 6), mat(0xd8d8d8, { roughness: 0.4 }), { y: R * 0.75, z: R * 1.02, shadow: 'none', parent: head }); mesh(G.sphere(R * 0.1, 8, 6), mat(0xd8d8d8, { roughness: 0.4 }), { y: R * 2.0, shadow: 'none', parent: head }); }   // a bobby's helmet: tall dome, badge, a knob on top
    if (o.hat === 'flatcap') { mesh(G.dome(R * 1.12, 14, 9), hatM, { y: R * 0.1, sy: 0.72, parent: head }); mesh(G.box(R * 1.15, R * 0.1, R * 0.62), hatM, { y: R * 0.2, z: R * 0.95, rx: -0.2, parent: head }); }
  }
  // ---- animation. Walk swings the limbs; standing still, people shift their weight, glance
  // around and occasionally wave, which is most of what stops a crowd looking like mannequins.
  const legSwing = (o.dress ? 0.32 : 1) * (o.cane ? 0.7 : 1);
  const restArm = 0.34;      // elbows are never locked straight
  const stoop = o.elder ? 0.17 : 0, skip = o.child ? 1 : 0;   // elders stoop from the hips; children bounce when they walk
  // `blinkT0`/`idleT0`/`sway0` let a caller fix these three directly instead of drawing them off the
  // shared global `rnd()` sequence — the same spare-the-sequence trick `Mime`'s own `t0`/`cryT0` uses,
  // needed by a frozen-idle watcher built in a world whose own tests read their timing off that same
  // sequence (see the Neighborhood build in 70-worlds.js): setting `rig.idleT`/`blinkT` only *after*
  // construction is too late, since these three draws already happened by then. That trick only
  // covers construction, though: every frame after that, blink resets and idle-gesture picks still
  // drew off the shared `rnd()` unconditionally, with no way for a caller to keep them off a
  // timing-sensitive world's own local `r()` either — the exact gap round 2020's own tic-tac-toe
  // attempt in the Neighborhood ran into and gave up on. `rig.animate`'s optional fifth argument,
  // `rand` (defaulting to the shared `rnd()`, so every existing call site is untouched), closes it:
  // a controller that already threads its own seeded `rand` through (`TicTacToe` and friends already
  // take one for their own clocks) can now hand that same generator to `rig.animate` too, so a
  // standing rig's blink and idle gestures draw from it instead and the shared sequence is left
  // completely alone for as long as that controller runs.
  rig.blinkT = o.blinkT0 ?? rnd.range(1, 5);
  rig.idleT = o.idleT0 ?? rnd.range(3, 11);
  rig.gesture = null; rig.gT = 0; rig.sway = o.sway0 ?? rnd.range(0, TAU);
  rig.animate = (ph, moving, dt, t = 0, rand = rnd) => {
    // pick something to do while standing around
    if (!moving) {
      rig.idleT -= dt;
      if (rig.idleT <= 0 && !rig.gesture) { rig.gesture = rand.pick(['wave', 'look', 'nod', 'shift', 'shift']); rig.gT = 0; rig.idleT = rand.range(5, 14); }
    } else if (rig.gesture !== 'wave') rig.gesture = null;
    let waveArm = 0, nod = 0, turn = 0, lean = 0, throwArm = null, chop = null;
    if (rig.gesture) {
      rig.gT += dt;
      const u = rig.gT / (rig.gesture === 'throw' ? 0.9 : rig.gesture === 'chop' ? 1.1 : 1.6);   // a throw or a chop is quick; every other gesture runs for 1.6s
      const swell = sin(clamp(u, 0, 1) * PI);       // eases in and back out
      if (rig.gesture === 'wave') { waveArm = swell; turn = swell * 0.18; }
      else if (rig.gesture === 'pose') { waveArm = min(1, rig.gT * 3); turn = 0; }   // for a photo: the hand up and held, no time-out
      else if (rig.gesture === 'throw') { throwArm = u < 0.3 ? 1.3 : u < 0.6 ? -2.6 : 0; lean = u < 0.3 ? -0.08 : u < 0.6 ? 0.1 : 0; }
      else if (rig.gesture === 'reach' || rig.gesture === 'post') { waveArm = swell; turn = 0; }
      else if (rig.gesture === 'chop') { chop = u; lean = u < 0.55 ? -0.12 : 0.28; }   // reach: the arm straight up and held there; post: out in front, into a letterbox
      else if (rig.gesture === 'look') turn = sin(rig.gT * 2.2) * swell * 0.7;
      else if (rig.gesture === 'nod') nod = sin(rig.gT * 5.5) * swell * 0.22;
      else if (rig.gesture === 'shift') lean = swell * 0.05;
      if (u >= 1 && rig.gesture !== 'pose') rig.gesture = null;
    }
    for (let i = 0; i < 2; i++) {
      const p = ph + i * PI, L = rig.legs[i], A = rig.arms[i];
      if (moving) {
        L.hip.rotation.x = -sin(p) * 0.5 * legSwing;
        L.knee.rotation.x = max(0, cos(p)) * 0.95 * legSwing;
        L.ankle.rotation.x = -L.knee.rotation.x * 0.45 + sin(p) * 0.12;      // the foot stays level as the knee bends
        if (throwArm !== null && i === 0) { A.sh.rotation.x = damp(A.sh.rotation.x, throwArm, 16, dt); A.el.rotation.x = damp(A.el.rotation.x, throwArm > 0 ? -1.6 : -0.3, 16, dt); }
        else if (o.cane && i === 1) { A.sh.rotation.x = damp(A.sh.rotation.x, -0.5 + sin(p) * 0.08, 10, dt); A.el.rotation.x = damp(A.el.rotation.x, -0.1, 10, dt); }   // the cane hand stays planted ahead
        else { A.sh.rotation.x = sin(p) * (0.42 + skip * 0.25); A.el.rotation.x = -restArm - max(0, sin(p)) * (0.25 + skip * 0.3); }
      } else if (chop !== null) {
        L.hip.rotation.x = damp(L.hip.rotation.x, 0, 8, dt); L.knee.rotation.x = damp(L.knee.rotation.x, 0, 8, dt); L.ankle.rotation.x = damp(L.ankle.rotation.x, 0, 8, dt);
        const up = chop < 0.55;   // both hands: slowly up over the head, then down hard
        A.sh.rotation.x = damp(A.sh.rotation.x, up ? -2.8 : -0.55, up ? 5 : 22, dt); A.el.rotation.x = damp(A.el.rotation.x, up ? -0.5 : -0.1, up ? 5 : 22, dt);
      } else if (throwArm !== null && i === 0) {
        L.hip.rotation.x = damp(L.hip.rotation.x, 0, 8, dt); L.knee.rotation.x = damp(L.knee.rotation.x, 0, 8, dt); L.ankle.rotation.x = damp(L.ankle.rotation.x, 0, 8, dt);
        A.sh.rotation.x = damp(A.sh.rotation.x, throwArm, 16, dt); A.el.rotation.x = damp(A.el.rotation.x, throwArm > 0 ? -1.6 : -0.3, 16, dt);
      } else {
        L.hip.rotation.x = damp(L.hip.rotation.x, 0, 8, dt);
        L.knee.rotation.x = damp(L.knee.rotation.x, 0, 8, dt);
        L.ankle.rotation.x = damp(L.ankle.rotation.x, 0, 8, dt);
        // the raised arm waves; the other one rests
        const waving = waveArm > 0 && i === 0, caning = o.cane && i === 1;
        const reaching = rig.gesture === 'reach', posting = rig.gesture === 'post', posing = rig.gesture === 'pose';
        A.sh.rotation.x = damp(A.sh.rotation.x, waving ? (reaching ? -2.9 : posting ? -1.15 : posing ? -2.2 : -2.5) * waveArm : caning ? -0.5 : 0, 8, dt);
        A.el.rotation.x = damp(A.el.rotation.x, waving ? (reaching ? -0.15 : posting ? -0.2 : posing ? -0.7 : -0.5 - sin(rig.gT * 11) * 0.35) : caning ? -0.1 : -restArm, 10, dt);
      }
      // arms hang a little away from the body, more so on a stouter build
      A.sh.rotation.z = chop !== null ? (i ? -1 : 1) * 0.1 : (i ? -1 : 1) * (0.19 + stout * 0.1 + (waveArm > 0 && i === 0 ? waveArm * (rig.gesture === 'reach' || rig.gesture === 'post' ? 0.05 : 0.5) : 0));
      A.el.rotation.z = (i ? 1 : -1) * 0.1;      // forearms angle back in toward the hips
    }
    // blink: both eyes squash flat for a moment, every few seconds
    rig.blinkT -= dt;
    const shut = rig.blinkT < 0 && rig.blinkT > -0.12 ? 0.08 : 1;
    if (rig.blinkT < -0.12) rig.blinkT = rand.range(1.8, 6);
    for (const e of rig.eyes) e.scale.y = damp(e.scale.y, shut, 30, dt);
    if (moving) {
      // the bob of a walk; a child's is a skip, with a hop on every step
      body.position.y = (abs(sin(ph)) * 0.035 + skip * abs(sin(ph)) ** 6 * 0.12) * k;
      body.rotation.z = damp(body.rotation.z, o.cane ? sin(ph) * 0.03 : 0, 8, dt);
      spine.rotation.z = damp(spine.rotation.z, 0, 8, dt);
      spine.rotation.x = damp(spine.rotation.x, stoop + (o.cane ? 0.06 : 0), 6, dt);
      head.rotation.y = damp(head.rotation.y, 0, 8, dt);
      head.rotation.x = damp(head.rotation.x, -stoop * 0.7, 8, dt);
      head.rotation.z = sin(ph) * 0.03;
    } else {
      // a slow breathing sway, so nobody is ever perfectly still
      rig.sway += dt * 0.7;
      body.position.y = damp(body.position.y, sin(rig.sway) * 0.006 * k, 6, dt);
      body.rotation.z = damp(body.rotation.z, 0, 6, dt);
      spine.rotation.z = damp(spine.rotation.z, chop !== null ? 0 : lean, 6, dt);
      spine.rotation.x = damp(spine.rotation.x, stoop + (rig.gesture === 'nod' ? nod * 0.3 : 0) + (chop !== null ? lean : 0), chop !== null && chop >= 0.55 ? 18 : 6, dt);
      head.rotation.y = damp(head.rotation.y, turn + sin(rig.sway * 0.35) * 0.3, 5, dt);
      head.rotation.x = damp(head.rotation.x, nod - stoop * 0.7, 12, dt);
      head.rotation.z = damp(head.rotation.z, lean * 0.5, 6, dt);
    }
  };
  bakeRig(g);   // 51 meshes → about 20: every joint's static parts become one vertex-coloured mesh
  return rig;
}

/**
 * A ready-made townsperson: a coherent set of looks, half of them women. `w` is an optional
 * wardrobe of `bag()` draws (see makeWardrobe) — pass one and a crowd is guaranteed to differ,
 * rather than relying on independent dice rolls that happily hand out five red shirts in a row.
 */
function randomPerson(r, o = {}) {
  const female = o.female ?? r.chance(0.5);
  const w = o.wardrobe;
  const child = o.child ?? false;
  const elder = o.elder ?? (!child && r.chance(0.16));   // grey, a little stooped, and more likely in glasses
  return {
    female, child, elder,
    skin: r.pick(SKIN_TONES), hair: elder ? r.pick([0x8a8a8a, 0xd8d8d8, 0xb5b5b5, 0xe8e8e8]) : r.pick(HAIR_COLORS),
    hairStyle: female ? r.pick(elder ? ['bun', 'bob', 'curls'] : LONG_STYLES) : r.pick(elder ? ['crop', 'bald', 'short'] : ['short', 'short', 'crop', 'curls', 'bun']),
    height: child ? r.range(1.05, 1.35) : (female ? r.range(1.58, 1.74) : r.range(1.66, 1.88)) - (elder ? 0.05 : 0),
    build: r.pick(['average', 'average', 'average', 'slim', 'stout']),
    shirt: w ? w.shirt() : r.pick(SHIRT_COLORS),
    pants: w ? w.pants() : r.pick(PANTS_COLORS),
    shoes: w ? w.shoes() : r.pick(SHOE_COLORS),
    mouth: r.pick(MOUTH_SHAPES),
    eyeGap: r.range(0.33, 0.4), eyeSize: r.range(0.23, 0.28), brow: r.range(0.08, 0.24),
    freckles: r.chance(0.22),
    glasses: r.chance(elder ? 0.6 : 0.2),
    beard: !female && !child && r.chance(elder ? 0.3 : 0.16),
    moustache: !female && !child && r.chance(0.12),
    ...o,
  };
}

/** A shuffled wardrobe for one world: consecutive people are guaranteed different clothes. */
function makeWardrobe(r, o = {}) {
  return {
    shirt: bag(r, o.shirts ?? SHIRT_COLORS),
    pants: bag(r, o.pants ?? PANTS_COLORS),
    shoes: bag(r, o.shoes ?? SHOE_COLORS),
  };
}

// ---------------------------------------------------------------- gingerbread rig: a flat cookie with piped icing outlines
function makeGingerbread() {
  const g = new THREE.Group(), rig = { group: g, legs: [], arms: [], cookie: true };
  const dough = mat(0xc27b3a, { roughness: 0.95 }), icing = mat(0xfffdf7, { roughness: 0.35 });
  const gum = (c) => glowMat(c, 0.45, { roughness: 0.3 });
  const body = group(0, 0, 0, g); rig.body = body;
  const TH = 0.48;    // cookie thickness (scale on z)
  // every dough part gets a slightly larger white copy set just behind it: from the front it reads as a piped icing outline
  const piped = (geo, o, parent) => { mesh(geo, dough, { ...o, sz: (o.sz ?? 1) * TH, parent }); mesh(geo, icing, { ...o, sx: (o.sx ?? 1) * 1.14, sy: (o.sy ?? 1) * 1.08, sz: (o.sz ?? 1) * TH * 0.92, z: (o.z ?? 0) - 0.012, shadow: 'none', parent }); };
  piped(G.capsule(0.21, 0.3, 12), { y: 0.66 }, body);
  for (const side of [1, -1]) {
    const leg = group(side * 0.1, 0.42, 0, body); piped(G.capsule(0.085, 0.24, 10), { x: side * 0.035, y: -0.17, rz: side * 0.22 }, leg);
    mesh(G.torus(0.09, 0.016, 6, 16), icing, { x: side * 0.07, y: -0.3, rx: PI / 2, rz: side * 0.22, shadow: 'none', parent: leg }); rig.legs.push(leg);
    const arm = group(side * 0.2, 0.8, 0, body); piped(G.capsule(0.07, 0.24, 10), { x: side * 0.13, y: -0.08, rz: side * 1.05 }, arm);
    mesh(G.torus(0.075, 0.015, 6, 16), icing, { x: side * 0.22, y: -0.19, rx: PI / 2, rz: side * 1.05, shadow: 'none', parent: arm }); rig.arms.push(arm);
  }
  const head = group(0, 1.08, 0, body); rig.head = head;
  piped(G.sphere(0.2, 16, 12), {}, head);
  for (const side of [1, -1]) {
    mesh(G.sphere(0.03, 8, 6), icing, { x: side * 0.07, y: 0.045, z: 0.09, shadow: 'none', parent: head });
    mesh(G.sphere(0.014, 6, 6), mat(0x1a1a1a), { x: side * 0.07, y: 0.045, z: 0.115, shadow: 'none', parent: head });
    mesh(G.sphere(0.035, 8, 6), mat(0xff8fab, { roughness: 0.9 }), { x: side * 0.13, y: -0.02, z: 0.08, sz: 0.4, shadow: 'none', parent: head });   // rosy cheeks
  }
  mesh(G.torus(0.075, 0.013, 6, 16, PI), icing, { y: -0.045, z: 0.095, rz: PI, shadow: 'none', parent: head });            // icing smile
  for (let i = 0; i < 3; i++) mesh(G.sphere(0.03, 8, 6), gum([0xff3355, 0x4ade80, 0x64b5f6][i]), { y: 0.8 - i * 0.15, z: 0.11, shadow: 'none', parent: body });   // gumdrop buttons
  for (const side of [1, -1]) mesh(G.cone(0.05, 0.09, 4), gum(0xff3355), { x: side * 0.06, y: 0.92, z: 0.1, rz: side * PI / 2, shadow: 'none', parent: body });   // bow tie
  mesh(G.sphere(0.022, 6, 6), gum(0xff3355), { y: 0.92, z: 0.11, shadow: 'none', parent: body });
  rig.animate = (ph, moving, dt) => {
    body.rotation.z = moving ? sin(ph) * 0.14 : damp(body.rotation.z, 0, 6, dt);
    body.position.y = moving ? abs(sin(ph)) * 0.05 : 0;
    for (let i = 0; i < 2; i++) { rig.legs[i].rotation.x = moving ? sin(ph + i * PI) * 0.45 : damp(rig.legs[i].rotation.x, 0, 8, dt); rig.arms[i].rotation.x = moving ? sin(ph + i * PI + PI) * 0.3 : damp(rig.arms[i].rotation.x, 0, 6, dt); }
    head.rotation.z = moving ? -sin(ph) * 0.08 : sin(ph * 0.2) * 0.1;
  };
  bakeRig(g);
  return rig;
}

// ---------------------------------------------------------------- robot rig
function makeRobot() {
  const g = new THREE.Group(), rig = { group: g, legs: [], arms: [], robot: true };
  const steel = mat(0x9aa3ad, { metalness: 0.85, roughness: 0.3 }), dark = mat(0x3a3f47, { metalness: 0.8, roughness: 0.4 }), cyan = glowMat(0x00e5ff, 1.6);
  const body = group(0, 0, 0, g); rig.body = body;
  for (const side of [1, -1]) {
    const hip = group(side * 0.14, 0.62, 0, body);
    mesh(G.box(0.14, 0.3, 0.16), dark, { y: -0.16, parent: hip });
    const knee = group(0, -0.32, 0, hip); mesh(G.box(0.12, 0.26, 0.14), steel, { y: -0.14, parent: knee }); mesh(G.box(0.18, 0.06, 0.26), dark, { y: -0.29, z: 0.04, parent: knee });
    rig.legs.push({ hip, knee });
  }
  mesh(G.box(0.5, 0.62, 0.34), steel, { y: 0.95, parent: body });
  mesh(G.box(0.3, 0.16, 0.02), mat(0x111418), { y: 1.02, z: 0.18, shadow: 'none', parent: body });
  rig.light = mesh(G.sphere(0.035, 8, 6), glowMat(0xff4d4d, 2), { x: 0.14, y: 1.15, z: 0.18, shadow: 'none', parent: body });
  for (let i = 0; i < 3; i++) mesh(G.box(0.05, 0.05, 0.02), i === 1 ? cyan : glowMat(0xfff176, 1.2), { x: -0.08 + i * 0.07, y: 1.02, z: 0.19, shadow: 'none', parent: body });
  for (const side of [1, -1]) {
    const sh = group(side * 0.33, 1.2, 0, body); mesh(G.sphere(0.08, 10, 8), dark, { parent: sh });
    mesh(G.box(0.12, 0.34, 0.12), steel, { y: -0.2, parent: sh });
    const el = group(0, -0.38, 0, sh); mesh(G.box(0.1, 0.3, 0.1), dark, { y: -0.15, parent: el });
    mesh(G.box(0.04, 0.12, 0.08), steel, { x: 0.04, y: -0.34, parent: el }); mesh(G.box(0.04, 0.12, 0.08), steel, { x: -0.04, y: -0.34, parent: el });
    rig.arms.push({ sh, el });
  }
  mesh(G.cyl(0.08, 0.1, 0.1, 10), dark, { y: 1.3, parent: body });
  const head = group(0, 1.48, 0, body); rig.head = head;
  mesh(G.cyl(0.2, 0.22, 0.28, 16), steel, { parent: head });
  mesh(G.box(0.3, 0.07, 0.04), cyan, { y: 0.02, z: 0.2, shadow: 'none', parent: head });
  mesh(G.cyl(0.012, 0.012, 0.22, 6), dark, { y: 0.24, parent: head });
  rig.antenna = mesh(G.sphere(0.035, 8, 6), glowMat(0xff4d4d, 2), { y: 0.36, shadow: 'none', parent: head });
  rig.animate = (ph, moving, dt, t = 0) => {
    for (let i = 0; i < 2; i++) { const p = ph + i * PI, L = rig.legs[i], A = rig.arms[i];
      L.hip.rotation.x = moving ? -sin(p) * 0.45 : damp(L.hip.rotation.x, 0, 8, dt); L.knee.rotation.x = moving ? max(0, cos(p)) * 0.7 : damp(L.knee.rotation.x, 0, 8, dt);
      A.sh.rotation.x = moving ? sin(p) * 0.4 : damp(A.sh.rotation.x, 0, 8, dt); A.el.rotation.x = -0.4; }
    body.position.y = moving ? abs(sin(ph)) * 0.05 : 0;
    const blink = (sin(t * 4 + ph * 0.3) > 0.6) ? 2.5 : 0.4;
    rig.antenna.material.emissiveIntensity = blink; rig.light.material.emissiveIntensity = 3 - blink;
    head.rotation.y = moving ? 0 : sin(ph * 0.11) * 0.7;
  };
  bakeRig(g);
  return rig;
}

// ---------------------------------------------------------------- sweeper-bot rig: a low disc that trundles the factory floor, brush roller always turning
function makeSweeperBot() {
  const g = new THREE.Group(), rig = { group: g, legs: [], arms: [] };
  const shell = mat(0x6a7078, { metalness: 0.55, roughness: 0.4 }), capM = mat(0x454b52, { metalness: 0.6, roughness: 0.35 }), bristle = mat(0x2a2d32, { roughness: 0.9 });
  const body = group(0, 0, 0, g); rig.body = body;
  mesh(G.cyl(0.27, 0.28, 0.1, 20), shell, { y: 0.07, parent: body });
  mesh(G.sphere(0.2, 16, 10), capM, { y: 0.14, sy: 0.5, parent: body });
  mesh(G.torus(0.27, 0.014, 6, 24), mat(0xdfe6ea, { metalness: 0.3, roughness: 0.4 }), { rx: PI / 2, y: 0.12, shadow: 'none', parent: body });
  const led = mesh(G.sphere(0.022, 8, 6), glowMat(0x4ade80, 1.2), { y: 0.19, z: 0.11, shadow: 'none', parent: body });
  const brush = group(0, 0.03, 0.26, body); rig.brush = brush;
  mesh(G.cyl(0.03, 0.03, 0.3, 10), bristle, { rz: PI / 2, parent: brush });
  for (let i = 0; i < 8; i++) { const fin = group(0, 0, 0, brush); fin.rotation.x = i / 8 * TAU; mesh(G.box(0.3, 0.07, 0.012), bristle, { y: 0.045, parent: fin }); }
  rig.animate = (ph, moving, dt, t = 0) => {
    brush.rotation.x += dt * (moving ? 10 : 3.5);
    led.material.emissiveIntensity = 0.7 + max(0, sin(t * 3.2)) * 1.3;
  };
  bakeRig(g);
  return rig;
}

// ---------------------------------------------------------------- scout-bot rig: a palm-sized drone that rolls along on two small wheels
function makeScoutBot() {
  const g = new THREE.Group(), rig = { group: g };
  const shell = mat(0x7a8a9a, { metalness: 0.7, roughness: 0.3 }), dark = mat(0x2e3238, { metalness: 0.55, roughness: 0.5 });
  const body = group(0, 0, 0, g); rig.body = body; rig.wheels = [];
  mesh(G.box(0.24, 0.16, 0.28), shell, { y: 0.1, parent: body });
  for (const side of [1, -1]) rig.wheels.push(mesh(G.cyl(0.07, 0.07, 0.04, 14), dark, { x: side * 0.15, y: 0.07, rz: PI / 2, parent: body }));
  const dome = group(0, 0.19, 0.04, body); rig.head = dome;
  mesh(G.sphere(0.09, 14, 10), shell, { sy: 0.65, parent: dome });
  const eye = mesh(G.sphere(0.028, 8, 6), glowMat(0x4ade80, 1.4), { y: 0.015, z: 0.08, shadow: 'none', parent: dome });
  mesh(G.cyl(0.005, 0.005, 0.1, 6), dark, { y: 0.1, parent: dome });
  const led = mesh(G.sphere(0.018, 8, 6), glowMat(0xffd54a, 1.6), { y: 0.16, shadow: 'none', parent: dome });
  rig.animate = (ph, moving, dt, t = 0) => {
    body.position.y = moving ? abs(sin(ph * 1.6)) * 0.02 : 0;
    for (const w of rig.wheels) w.rotation.x += dt * (moving ? 8 : 0);
    led.material.emissiveIntensity = 0.8 + max(0, sin(t * 3.4)) * 1.2;
    eye.material.emissiveIntensity = moving ? 1.9 : 1.1;
  };
  bakeRig(g);
  return rig;
}

// ---------------------------------------------------------------- robot dog rig
function makeRoboDog() {
  const g = new THREE.Group(), rig = { group: g, legs: [] };
  const steel = mat(0x7d8792, { metalness: 0.85, roughness: 0.3 }), dark = mat(0x2f343c, { metalness: 0.8, roughness: 0.4 }), red = glowMat(0xff2d2d, 2.2);
  const body = group(0, 0, 0, g); rig.body = body;
  mesh(G.box(0.5, 0.36, 1.0), steel, { y: 0.58, parent: body });
  mesh(G.box(0.36, 0.1, 0.7), dark, { y: 0.8, parent: body });
  const head = group(0, 0.78, 0.6, body); rig.head = head;
  mesh(G.box(0.4, 0.34, 0.42), steel, { parent: head });
  mesh(G.box(0.24, 0.16, 0.2), dark, { y: -0.06, z: 0.28, parent: head });
  for (const side of [1, -1]) { rig['eye' + side] = mesh(G.sphere(0.055, 10, 8), red, { x: side * 0.12, y: 0.05, z: 0.21, shadow: 'none', parent: head }); mesh(G.box(0.08, 0.16, 0.05), dark, { x: side * 0.15, y: 0.24, parent: head }); }
  mesh(G.cyl(0.012, 0.012, 0.35, 6), dark, { y: 0.32, z: -0.1, parent: head });
  rig.antenna = mesh(G.sphere(0.04, 8, 6), red, { y: 0.5, z: -0.1, shadow: 'none', parent: head });
  for (const [x, z] of [[0.19, 0.36], [-0.19, 0.36], [0.19, -0.36], [-0.19, -0.36]]) {
    const hip = group(x, 0.48, z, body); mesh(G.box(0.12, 0.26, 0.14), dark, { y: -0.12, parent: hip });
    const knee = group(0, -0.25, 0, hip); mesh(G.box(0.1, 0.24, 0.1), steel, { y: -0.12, parent: knee }); mesh(G.box(0.13, 0.05, 0.16), dark, { y: -0.25, parent: knee });
    rig.legs.push({ hip, knee, front: z > 0 });
  }
  mesh(G.box(0.06, 0.06, 0.4), dark, { y: 0.72, z: -0.6, rx: -0.6, parent: body });
  rig.animate = (ph, moving, dt) => {
    for (let i = 0; i < 4; i++) { const L = rig.legs[i], p = ph + ((i === 0 || i === 3) ? 0 : PI);
      L.hip.rotation.x = moving ? sin(p) * 0.55 : damp(L.hip.rotation.x, 0, 8, dt); L.knee.rotation.x = moving ? -max(0, cos(p)) * 0.6 : damp(L.knee.rotation.x, 0, 8, dt); }
    body.position.y = moving ? abs(sin(ph)) * 0.04 : 0;
    head.rotation.x = moving ? sin(ph * 2) * 0.04 : sin(ph * 0.3) * 0.08;
  };
  bakeRig(g);
  return rig;
}

// ---------------------------------------------------------------- squirrel rig (optional furColor/lightColor for a racer that isn't the named friend)
function makeSquirrel({ furColor = 0x8b5a2b, lightColor = 0xd9a066 } = {}) {
  const g = new THREE.Group(), rig = { group: g };
  const fur = mat(furColor, { roughness: 0.95 }), light = mat(lightColor, { roughness: 0.95 }), dark = mat(0x1a1a1a);
  const body = group(0, 0, 0, g); rig.body = body;
  mesh(G.bodySphere(14, 10), fur, { y: 0.16, z: -0.02, sx: 0.1, sy: 0.12, sz: 0.15, parent: body });
  mesh(G.bodySphere(14, 10), light, { y: 0.14, z: 0.03, sx: 0.075, sy: 0.09, sz: 0.11, shadow: 'none', parent: body });
  const head = group(0, 0.3, 0.1, body); rig.head = head;
  mesh(G.sphere(0.08, 14, 10), fur, { sz: 1.1, parent: head });
  mesh(G.sphere(0.04, 10, 8), light, { y: -0.03, z: 0.065, sx: 1.2, sy: 0.8, parent: head });
  mesh(G.sphere(0.015, 8, 6), mat(0x2a1a1a), { y: -0.012, z: 0.1, shadow: 'none', parent: head });
  for (const side of [1, -1]) {
    mesh(G.sphere(0.017, 8, 6), dark, { x: side * 0.04, y: 0.02, z: 0.065, shadow: 'none', parent: head });
    mesh(G.sphere(0.005, 6, 6), basic(0xffffff), { x: side * 0.045, y: 0.027, z: 0.078, shadow: 'none', parent: head });
    mesh(G.earCone(0.025, 0.06), fur, { x: side * 0.045, y: 0.085, z: -0.01, rz: side * -0.3, parent: head });
    mesh(G.capsule(0.014, 0.05, 6), fur, { x: side * 0.045, y: 0.16, z: 0.1, rx: -0.9, parent: body });   // arms held up
    mesh(G.sphere(0.045, 10, 8), fur, { x: side * 0.07, y: 0.09, z: -0.05, sy: 0.9, sz: 1.3, parent: body }); // haunches
    mesh(G.box(0.03, 0.02, 0.08), light, { x: side * 0.07, y: 0.015, z: 0.0, parent: body });
  }
  // fluffy tail: overlapping spheres along an S-curve
  const tail = group(0, 0.12, -0.13, body); rig.tail = tail;
  const curve = new THREE.CatmullRomCurve3([V3(0, 0, 0), V3(0.02, 0.1, -0.1), V3(-0.01, 0.26, -0.11), V3(0.02, 0.38, -0.03), V3(0, 0.42, 0.06)]);
  for (let i = 0; i <= 11; i++) { const p = curve.getPoint(i / 11), r = 0.03 + sin(i / 11 * PI) * 0.05; mesh(G.sphere(1, 10, 8), i % 2 ? light : fur, { x: p.x, y: p.y, z: p.z, sx: r, sy: r, sz: r * 0.9, parent: tail }); }
  rig.animate = (ph, moving, dt, t = 0) => {
    // nibble: quick head bobs in bursts; twitch: a tail flick now and then; otherwise a slow look-around
    const nibble = sin(t * 0.55) > 0.55 ? 1 : 0, flick = sin(t * 0.37 + 1) > 0.93 ? 1 : 0;
    tail.rotation.z = sin(t * 3.1) * 0.12 + flick * sin(t * 26) * 0.35; tail.rotation.x = moving ? -0.5 : sin(t * 2.3) * 0.08 - nibble * 0.15;
    head.rotation.x = moving ? 0.3 : nibble * (0.25 + sin(t * 14) * 0.12) + sin(t * 6) * 0.03;
    head.rotation.y = moving ? 0 : (nibble ? 0 : sin(t * 0.9) * 0.35);
    body.rotation.x = moving ? -0.35 : nibble * 0.12;
    body.scale.y = 1 + sin(t * 4.2) * 0.012;                       // breathing
  };
  bakeRig(g);
  return rig;
}

// ---------------------------------------------------------------- candy cat (boss) rig
function makeCandyCat() {
  const g = new THREE.Group(), rig = { group: g };
  const pink = mat(0xff2f92, { roughness: 0.45, map: TEX.fur('boss', 330, 90, 55, 'sprinkles') }), plain = mat(0xff2f92, { roughness: 0.45 }), lightPink = mat(0xffc1dc, { roughness: 0.6 });
  const gold = mat(0xffd54a, { metalness: 0.9, roughness: 0.2 }), red = glowMat(0xff1a1a, 1.6);
  const body = group(0, 0, 0, g); rig.body = body;
  rig.torso = mesh(G.bodySphere(), pink, { y: 1.15, sx: 0.85, sy: 0.8, sz: 1.35, parent: body });
  rig.torso.userData.keep = true;   // breathes by scale
  mesh(G.bodySphere(), lightPink, { y: 1.07, z: 0.05, sx: 0.79, sy: 0.74, sz: 1.31, shadow: 'none', parent: body });   // pale tummy, tucked inside the torso so it reads as fur, not a lump
  mesh(G.bodySphere(), pink, { y: 1.3, z: 1.05, sx: 0.5, sy: 0.45, sz: 0.5, parent: body });
  const head = group(0, 1.8, 1.4, body); rig.head = head;
  mesh(G.sphere(0.6, 20, 16), pink, { sy: 0.92, parent: head });
  mesh(G.sphere(0.3, 14, 10), lightPink, { y: -0.2, z: 0.48, sx: 1.2, sy: 0.75, shadow: 'none', parent: head });
  mesh(G.sphere(0.07, 10, 8), mat(0xc2185b), { y: -0.1, z: 0.76, sx: 1.2, sy: 0.8, shadow: 'none', parent: head });
  for (const side of [1, -1]) {
    mesh(G.sphere(0.13, 14, 10), basic(0xfff5f8), { x: side * 0.24, y: 0.12, z: 0.48, sz: 0.5, shadow: 'none', parent: head });
    rig['eye' + side] = mesh(G.sphere(0.075, 12, 10), red, { x: side * 0.24, y: 0.12, z: 0.53, sx: 0.5, shadow: 'none', parent: head });
    rig['brow' + side] = mesh(G.box(0.24, 0.05, 0.05), mat(0xb0005f), { x: side * 0.25, y: 0.3, z: 0.5, rz: side * 0.45, shadow: 'none', parent: head });
    mesh(G.earCone(0.2, 0.42), pink, { x: side * 0.35, y: 0.55, z: -0.05, rz: side * -0.35, parent: head });
    mesh(G.earCone(0.11, 0.26), lightPink, { x: side * 0.35, y: 0.5, z: 0.0, rz: side * -0.35, shadow: 'none', parent: head });
  }
  // tiara: a gold band that actually rests on the skull, five points with jewels, a heart in the middle
  const tiara = group(0, 0.4, 0.02, head);
  mesh(G.torus(0.36, 0.035, 8, 32), gold, { rx: PI / 2, parent: tiara });
  [-0.95, -0.48, 0, 0.48, 0.95].forEach((a, i) => {
    const h = i === 2 ? 0.34 : (i === 1 || i === 3 ? 0.24 : 0.16), x = sin(a) * 0.36, z = cos(a) * 0.36;
    mesh(G.cone(0.05, h, 4), gold, { x, y: h / 2, z, ry: PI / 4, parent: tiara });
    mesh(G.sphere(i === 2 ? 0.06 : 0.04, 8, 6), glowMat(i === 2 ? 0x64b5f6 : (i % 2 ? 0xff6fb5 : 0x9dff6a), 1.4), { x, y: h + 0.02, z, shadow: 'none', parent: tiara });
  });
  mesh(G.heart(0.16, 0.05), glowMat(0xff3d7a, 1.2), { y: 0.02, z: 0.38, shadow: 'none', parent: tiara });
  for (const [x, z] of [[0.45, 0.8], [-0.45, 0.8], [0.45, -0.8], [-0.45, -0.8]]) { mesh(G.capsule(0.17, 0.4, 10), plain, { x, y: 0.45, z, parent: body }); mesh(G.sphere(0.2, 10, 8), lightPink, { x, y: 0.12, z: z + 0.05, sy: 0.6, sz: 1.3, parent: body }); }
  let parent = body, base = V3(0, 1.3, -1.3); rig.tail = [];
  for (let i = 0; i < 6; i++) { const j = group(base.x, base.y, base.z, parent); mesh(G.capsule(0.12 - i * 0.012, 0.3, 8), i % 2 ? plain : lightPink, { z: -0.2, rx: PI / 2, parent: j }); rig.tail.push(j); parent = j; base = V3(0, 0, -0.38); }
  rig.animate = (ph, near, dt, t = 0) => {
    rig.torso.scale.y = 0.8 + sin(t * 1.6) * 0.015;
    for (let i = 0; i < 6; i++) { const j = rig.tail[i]; j.rotation.x = i === 0 ? 0.6 : 0.22; j.rotation.y = sin(t * (near ? 5 : 1.6) + i * 0.6) * 0.16; }
    const angry = near ? 0.75 : 0.45;
    rig.brow1.rotation.z = damp(rig.brow1.rotation.z, angry, 5, dt); rig['brow-1'].rotation.z = -rig.brow1.rotation.z;
    rig.eye1.material.emissiveIntensity = near ? 2.5 + sin(t * 8) : 1.6;
    head.rotation.y = damp(head.rotation.y, near ? 0 : sin(t * 0.5) * 0.3, 4, dt);
    head.rotation.x = near ? -0.12 : 0;
  };
  bakeRig(g);
  return rig;
}

// ---------------------------------------------------------------- wanderer controller
class Wanderer {
  constructor(game, rig, o) {
    this.game = game; this.rig = rig; this.x = o.x; this.z = o.z; this.hx = o.x; this.hz = o.z;
    this.speed = o.speed ?? 0.9; this.leash = o.leash ?? 10; this.r = o.r ?? 0.35; this.height = o.height ?? 1.8; this.step = o.step ?? 0.22;
    this.idleRange = o.idle ?? [1.5, 4]; this.walkRange = o.walk ?? [3, 8];
    this.avoid = o.avoid ?? null;      // (x, z) => true where this wanderer must not step (the road, say)
    this.cries = o.cries ?? null; this.cryIcon = o.cryIcon ?? '💬'; this.cryT = o.cryT ?? rnd.range(4, 9);   // lines called out now and then when the cat is within earshot
    // phase/timer/t/cryT above and angle below all fall back to the shared global rnd() sequence when not given,
    // same as always; passing them explicitly (as a world-0 watcher now does, to dodge rnd()-shift collisions
    // elsewhere on that street) draws nothing extra from it, so every pre-existing call site is untouched.
    this.angle = o.angle ?? rnd() * TAU; this.phase = o.phase ?? rnd() * TAU; this.state = 'idle'; this.timer = o.timer ?? rnd.range(0, 2); this.t = o.t ?? rnd() * 10;
    // fixed deck/stand height for a wanderer parked on a raised surface (a pier, say) rather than
    // terrain — ground0() samples the terrain under the deck, not the deck itself, so a watcher there
    // would otherwise sink to beach/sea-floor level. Same optional-override shape as IceFisher's seatY;
    // every existing call site leaves `o.y` unset and gets the old ground0() behaviour unchanged.
    this.fixedY = o.y ?? null;
    this.circle = game.physics.addCircle(this, o.x, o.z, this.r);
    rig.group.position.set(o.x, this.groundY(o.x, o.z), o.z); rig.group.rotation.y = this.angle;
    this.look = 0; this.lookW = 0; this.tipT = 0; this.tipped = false;
    greetable(game, this);
  }
  /** The y a wanderer's feet rest at here: the fixed deck height it was given, or the terrain under it. */
  groundY(x, z) { return this.fixedY ?? this.game.physics.ground0(x, z); }
  update(dt) {
    this.move(dt); this.lookAtCat(dt);
    if (this.rig.joy > 0) { this.rig.joy -= dt; this.rig.group.position.y = this.groundY(this.x, this.z) + sin(clamp(this.rig.joy / 0.8, 0, 1) * PI) * 0.35; }
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
  /** Turn the head toward the cat when it is close and roughly in front. Applied after animate() so it wins. */
  lookAtCat(dt) {
    const head = this.rig.head; if (!head) return;
    const cat = this.game.cat.group.position, dx = cat.x - this.x, dz = cat.z - this.z;
    let target = 0, w = 0;
    // photo mode: anyone within ten metres turns to the camera, stops, and holds a pose until it is over
    const rig = this.rig, cam = this.game.camera.position, posing = this.game.photo && rig.look && dist2(this.x, this.z, cat.x, cat.z) < 100;
    if (posing) {
      if (rig.gesture !== 'pose') { rig.gesture = 'pose'; rig.gT = 0; }
      if (this.state !== undefined && this.state === 'walk') { this.state = 'idle'; this.timer = 1; } if (this.state === 'idle' && this.timer !== undefined) this.timer = max(this.timer, 1);
      if (this.constructor === Wanderer || this.constructor === Patroller) rig.group.rotation.y = dampAngle(rig.group.rotation.y, atan2(cam.x - this.x, cam.z - this.z), 6, dt);
      const a = wrapAngle(atan2(cam.x - this.x, cam.z - this.z) - rig.group.rotation.y); this.lookW = damp(this.lookW, 1, 5, dt); this.look = damp(this.look, clamp(a, -1.2, 1.2), 6, dt); head.rotation.y = lerp(head.rotation.y, this.look, this.lookW); return;
    } else if (rig.gesture === 'pose') rig.gesture = null;
    if (dx * dx + dz * dz < 42) { const a = wrapAngle(atan2(dx, dz) - this.rig.group.rotation.y); if (abs(a) < 1.6) { target = a; w = 1; } }
    this.lookW = damp(this.lookW, w, 5, dt); this.look = damp(this.look, target, 6, dt);
    head.rotation.y = lerp(head.rotation.y, this.look, this.lookW);
    // people give the cat a wave the first time it comes up to them; gentlemen tip their hat instead
    if (this.rig.gesture !== undefined && !this.rig.hat) {
      const d2 = dx * dx + dz * dz;
      if (w && d2 < 12 && !this.waved && this.state === 'idle') { this.waved = true; this.rig.gesture = 'wave'; this.rig.gT = 0; this.timer = max(this.timer, 2); greet(this.game, this.rig); }
      if (d2 > 40) this.waved = false;
    }
    // gentlemen tip their top hat once per approach
    if (this.rig.hat) {
      const d2 = dx * dx + dz * dz;
      if (w && d2 < 14 && !this.tipped) { this.tipped = true; this.tipT = 1.3; }
      if (d2 > 40) this.tipped = false;
      if (this.tipT > 0) { this.tipT -= dt; const k = sin(clamp(1 - this.tipT / 1.3, 0, 1) * PI); this.rig.hat.position.y = k * 0.16; this.rig.hat.rotation.z = k * 0.45; this.rig.hat.position.x = k * 0.08;
        const A = this.rig.arms[0]; A.sh.rotation.x = lerp(A.sh.rotation.x, -2.6, k); A.sh.rotation.z = lerp(A.sh.rotation.z, 0.5, k); A.el.rotation.x = lerp(A.el.rotation.x, -1.4, k); }
    }
  }
  move(dt) {
    this.timer -= dt; this.t += dt;
    const cat = this.game.cat.group.position;
    if (this.state === 'idle') {
      if (this.timer <= 0) { this.state = 'walk'; this.timer = rnd.range(...this.walkRange); this.angle = wrapAngle(this.angle + rnd.range(-1.2, 1.2)); }
      this.rig.animate(this.phase, false, dt, this.t); return;
    }
    const nx = this.x + sin(this.angle) * this.speed * dt, nz = this.z + cos(this.angle) * this.speed * dt;
    const outside = dist2(nx, nz, this.hx, this.hz) > this.leash * this.leash;
    const nearCat = dist2(nx, nz, cat.x, cat.z) < (this.r + CAT_RADIUS + 0.15) ** 2;
    if (outside || nearCat || (this.avoid && this.avoid(nx, nz)) || this.game.physics.blocked(nx, nz, this.r, this, this.groundY(nx, nz), this.step, this.height)) {
      this.angle = outside ? wrapAngle(atan2(this.hx - this.x, this.hz - this.z) + rnd.range(-0.5, 0.5)) : wrapAngle(this.angle + rnd.range(PI * 0.5, PI * 1.5));
      this.state = 'idle'; this.timer = nearCat ? rnd.range(0.8, 2) : rnd.range(0.2, 0.6);
      this.rig.animate(this.phase, false, dt, this.t); return;
    }
    this.x = nx; this.z = nz; this.circle.x = nx; this.circle.z = nz; this.phase += dt * this.speed * 4.4;
    this.rig.group.position.set(nx, this.groundY(nx, nz), nz);
    this.rig.group.rotation.y = dampAngle(this.rig.group.rotation.y, this.angle, 7, dt);
    if (this.timer <= 0) { this.state = 'idle'; this.timer = rnd.range(...this.idleRange); }
    this.rig.animate(this.phase, true, dt, this.t);
  }
}

/** What people say when the cat comes up to them, by world. Children have their own lines everywhere. */
const GREETINGS = {
  neighborhood: ['Hello, kitty!', "Aww, who's a good cat?", 'Off on an adventure?', 'Lovely day for a wander!', 'Mind the road, puss!', 'Have you seen the squirrel? Cheeky thing.'],
  victorian: ['Good day to you, puss.', 'A cat about town! How very modern.', 'Mind the cobbles, little one.', 'Fine whiskers, sir.', 'Have you come far?'],
  beach: ["Careful, the sand's hot!", 'Fancy a paddle, kitty?', 'Watch out for the crabs!', 'Lovely day for it!', 'The turtles are out today.'],
  snow: ["Brr! Aren't you cold, kitty?", "Have you seen the yeti? He's lovely.", 'Careful on the ice!', 'Come and warm up by the fire!'],
  child: ['Kitty! Kitty!', 'Can we keep it?', 'Hi, cat!', 'Look, a cat!', 'Are you lost, kitty?'],
};
/** Let the cat greet this person on purpose (E): they wave, say their line, and hearts go up. */
function greetable(game, ctl) {
  const rig = ctl.rig; if (!rig || !(rig.look || rig.robot || rig.cookie)) return;
  // a stable id: people are made in the same order every time a world is built
  const id = WORLDS[game.worldIndex].key + ':' + (game.friendSeq++); game.friendTotal++;
  const first = rig.robot ? 'Beep hello' : rig.look && rig.look.child ? 'Say hi' : 'Say hello';
  game.addInteractable({ obj: rig.group, radius: 2.1, label: () => (game.state.friends.has(id) ? first + ' again' : first), onUse: () => {
    if (rig.look) {
      if (rig.hat && ctl.tipT !== undefined) { ctl.tipped = true; ctl.tipT = 1.3; } else { rig.gesture = 'wave'; rig.gT = 0; }
      game.lastGreet = -99; greet(game, rig);
    } else { rig.joy = 0.8; if (rig.robot) { SFX.beep(); game.toast('\ud83e\udd16 "BEEP BOOP. HELLO, SMALL CAT."', 2200); } else { SFX.tag(); game.toast('\ud83c\udf6a "Hee hee! Mind my icing!"', 2200); } }   // robots and cookies hop for joy
    if (ctl.timer !== undefined) ctl.timer = max(ctl.timer ?? 0, 2); if (ctl.state !== undefined) ctl.state = 'idle';
    const p = rig.group.position; game.hearts(p.x, 1.9 * (rig.k ?? 0.8), p.z, 2);
    game.befriend(id);
  } });
}
/** One line of greeting on the HUD, no more often than every few seconds however many people are about. */
function greet(game, rig) {
  if ((game.lastGreet ?? -99) > game.time - 6) return;
  const lines = rig.look?.child ? GREETINGS.child : GREETINGS[WORLDS[game.worldIndex]?.key];
  if (!lines) return;
  game.lastGreet = game.time; game.toast('💬 "' + rnd.pick(lines) + '"', 2600); SFX.talk();
}

// ---------------------------------------------------------------- sitter: parked on a bench, watching the world go by
class Sitter {
  /** `seat` is the bench's seat height; the rig is lowered so its hips land on it and its shins hang down in front.
   * `t0`/`cryT0` seed the phase and the first cry countdown from a caller-supplied value instead of the shared
   * global `rnd()` — the same escape hatch `Raker` already has, for a Sitter built into the first world
   * `test/run.mjs` settles (the Neighborhood), where an extra global draw shifts every timing-sensitive check
   * built after it in the same run. */
  constructor(game, rig, { x, z, ry, seat = 0.48, side = 0, cries = null, cryIcon = '💬', t0 = null, cryT0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.t = t0 ?? rnd() * 10; this.look = 0; this.lookW = 0; this.tipT = 0; this.tipped = false;
    this.state = 'idle'; this.timer = 0; this.side = side; this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    rig.group.position.set(x, game.physics.ground0(x, z) + seat - 0.9 * rig.k + 0.02, z); rig.group.rotation.y = ry;
    this.circle = game.physics.addCircle(this, x, z, 0.3);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig;
    rig.animate(0, false, dt, this.t);
    for (const L of rig.legs) { L.hip.rotation.x = -PI / 2 + 0.12; L.knee.rotation.x = PI / 2 - 0.2; L.ankle.rotation.x = 0.1; }
    if (!rig.gesture) for (const A of rig.arms) { A.sh.rotation.x = damp(A.sh.rotation.x, -0.45, 8, dt); A.el.rotation.x = damp(A.el.rotation.x, -1.0, 8, dt); }   // hands in the lap
    rig.body.position.y = 0; rig.spine.rotation.x = damp(rig.spine.rotation.x, -0.1 + (rig.look.elder ? 0.12 : 0), 6, dt);   // settled back into the bench
    // half-turned toward whoever is on the bench beside them
    if (this.side) rig.head.rotation.y += this.side * 0.35 * (1 - this.lookW);
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- playmates: two children playing tag on a lawn
class Playmates {
  constructor(game, rigA, rigB, { cx, cz, leash = 6, speed = 2.1 }) {
    this.game = game; this.cx = cx; this.cz = cz; this.leash = leash; this.speed = speed;
    this.kids = [rigA, rigB].map((rig, i) => {
      const x = cx + (i ? 2.5 : -2.5), z = cz + (i ? 1 : -1);
      rig.group.position.set(x, game.physics.ground0(x, z), z);
      return { rig, x, z, angle: rnd() * TAU, phase: rnd() * TAU, circle: game.physics.addCircle(this, x, z, 0.25), hop: 0 };
    });
    this.rig = rigA;      // the world's sanity checks look at npc.rig
    this.chaser = 0; this.swapT = 0; this.t = 0; this.pauseT = 0; this.headStart = 0;
  }
  update(dt) {
    this.t += dt; this.swapT += dt;
    const ch = this.kids[this.chaser], run = this.kids[1 - this.chaser], P = this.game.physics;
    if (this.pauseT > 0) { this.pauseT -= dt; for (const k of this.kids) k.rig.animate(k.phase, false, dt, this.t); this.hops(dt); return; }
    // caught: freeze for a beat, swap roles, and the one who was tagged hops off with a head start
    if (Math.hypot(run.x - ch.x, run.z - ch.z) < 0.8 && this.swapT > 3) { this.chaser = 1 - this.chaser; this.swapT = 0; this.pauseT = 0.45; this.headStart = 1.3; run.hop = 0.35; SFX.tag(); return; }
    this.headStart -= dt;
    for (const k of this.kids) {
      const other = k === ch ? run : ch;
      if (k === ch && this.headStart > 0) { k.rig.group.rotation.y = dampAngle(k.rig.group.rotation.y, atan2(other.x - k.x, other.z - k.z), 6, dt); k.rig.animate(k.phase, false, dt, this.t); continue; }   // "it" counts to three
      let want = k === ch ? atan2(other.x - k.x, other.z - k.z) : atan2(k.x - other.x, k.z - other.z) + sin(this.t * 1.7 + (k === ch ? 2 : 0)) * 0.9;
      // keep to the lawn: near the edge, bend the heading back toward the middle
      if (Math.hypot(k.x - this.cx, k.z - this.cz) > this.leash * 0.8) { const back = atan2(this.cx - k.x, this.cz - k.z); want = wrapAngle(back + wrapAngle(want - back) * 0.3); }
      k.angle = dampAngle(k.angle, want, k === ch ? 6 : 4, dt);
      const sp = this.speed * (k === ch ? 1.06 : 1), nx = k.x + sin(k.angle) * sp * dt, nz = k.z + cos(k.angle) * sp * dt;
      if (P.blocked(nx, nz, 0.25, this, P.ground0(nx, nz), 0.25, 1.3) || Math.hypot(nx - this.cx, nz - this.cz) > this.leash) k.angle = wrapAngle(k.angle + PI * 0.6);
      else { k.x = nx; k.z = nz; }
      k.circle.x = k.x; k.circle.z = k.z; k.phase += dt * sp * 4.4;
      k.rig.group.position.set(k.x, P.ground0(k.x, k.z), k.z); k.rig.group.rotation.y = dampAngle(k.rig.group.rotation.y, k.angle, 8, dt);
      k.rig.animate(k.phase, true, dt, this.t);
    }
    this.hops(dt);
  }
  hops(dt) { for (const k of this.kids) if (k.hop > 0) { k.hop = max(0, k.hop - dt); k.rig.group.position.y = this.game.physics.ground0(k.x, k.z) + sin(k.hop / 0.35 * PI) * 0.22; } }
}

// ---------------------------------------------------------------- snowball fight: two children pelting each other across the square
// (also doubles, via `color`/`splashColors`/`catIcon`/`catLine`, as the Neighborhood's own water balloon fight — same crouch-and-throw shape, just coloured balloons bursting into a splash of droplets instead of a puff of snow)
class SnowballFight {
  constructor(game, rigA, rigB, { cx, cz, gap = 5, color = 0xffffff, splashColors = [0xffffff, 0xeaf4ff], catIcon = '☃️', catLine = 'Got you, kitty!' }) {
    this.game = game; this.cx = cx; this.cz = cz; this.t = 0; this.thrower = 0; this.nextT = 1.1; this.throws = 0; this.catHit = false;
    this.splashColors = splashColors; this.catIcon = catIcon; this.catLine = catLine;
    this.kids = [rigA, rigB].map((rig, i) => {
      const x = cx + (i ? gap / 2 : -gap / 2), z = cz;
      rig.group.position.set(x, game.physics.ground0(x, z), z); rig.group.rotation.y = i ? -PI / 2 : PI / 2;   // facing each other along x
      return { rig, x, z, hz: z, circle: game.physics.addCircle(this, x, z, 0.25), flinch: 0, t: rnd() * 3 };
    });
    this.rig = rigA;
    this.balls = [];
    for (let i = 0; i < 3; i++) { const m = mesh(G.sphere(0.11, 8, 6), mat(color, { roughness: 1 }), { parent: game.world }); m.visible = false; this.balls.push({ m, t: -1, wait: 0, dur: 0.55, from: V3(), to: V3() }); }
  }
  throwAt(k, tx, ty, tz) {
    const b = this.balls.find((b) => b.t < 0); if (!b) return;
    k.rig.gesture = 'throw'; k.rig.gT = 0; this.throws++;
    b.t = 0; b.wait = 0.2; b.from.set(k.x, 0.7 * k.rig.k + 0.35, k.z); b.to.set(tx, ty, tz); b.m.position.copy(b.from); b.m.visible = true;
  }
  update(dt) {
    this.t += dt; this.nextT -= dt;
    const cat = this.game.cat.group.position, P = this.game.physics;
    for (const k of this.kids) {
      // a crouched scuffle, not a stroll: a quick side-hop dodge, squared up to the other one, packing snow between throws
      k.t += dt; const other = this.kids[k === this.kids[0] ? 1 : 0];
      const hop = max(0, sin(k.t * 3.1));
      k.z = k.hz + sin(k.t * 1.7) * 0.9; k.circle.z = k.z;
      k.rig.group.rotation.y = dampAngle(k.rig.group.rotation.y, atan2(other.x - k.x, other.z - k.z), 9, dt);
      k.rig.animate(0, false, dt, this.t);   // never a walking stride here \u2014 always crouched and squared up
      const crouching = k.rig.gesture !== 'throw';
      k.rig.group.position.set(k.x, P.ground0(k.x, k.z) - (crouching ? (0.22 + hop * 0.05) * k.rig.k : 0), k.z);
      if (crouching) {   // knees bent, hands low, scooping and packing snow while waiting for the next throw
        const pack = sin(k.t * 6) * 0.5 + 0.5;
        k.rig.spine.rotation.x = damp(k.rig.spine.rotation.x, 0.4, 12, dt);
        k.rig.arms[0].sh.rotation.x = damp(k.rig.arms[0].sh.rotation.x, -0.85 - pack * 0.2, 14, dt); k.rig.arms[0].el.rotation.x = damp(k.rig.arms[0].el.rotation.x, -1.3, 14, dt); k.rig.arms[0].sh.rotation.z = 0.22;
        k.rig.arms[1].sh.rotation.x = damp(k.rig.arms[1].sh.rotation.x, -0.85 + pack * 0.2, 14, dt); k.rig.arms[1].el.rotation.x = damp(k.rig.arms[1].el.rotation.x, -1.3, 14, dt); k.rig.arms[1].sh.rotation.z = -0.22;
        for (const L of k.rig.legs) { L.hip.rotation.x = damp(L.hip.rotation.x, -0.15, 12, dt); L.knee.rotation.x = damp(L.knee.rotation.x, 0.6, 12, dt); }
      }
      if (k.flinch > 0) { k.flinch -= dt; k.rig.body.rotation.z += sin(k.flinch * 14) * 0.14; k.rig.body.position.y -= 0.07 * k.rig.k * sin(clamp(k.flinch / 0.5, 0, 1) * PI); }
    }
    // take turns; a cat that comes too close gets one thrown at it (once per visit)
    if (this.nextT <= 0) {
      const k = this.kids[this.thrower], o = this.kids[1 - this.thrower];
      if (!this.catHit && dist2(k.x, k.z, cat.x, cat.z) < 20) { this.throwAt(k, cat.x, cat.y + 0.35, cat.z); this.catHit = true; }
      else this.throwAt(k, o.x, 0.55 * o.rig.k, o.z);
      this.thrower = 1 - this.thrower; this.nextT = rnd.range(1.0, 1.9);
    }
    if (this.catHit && this.kids.every((k) => dist2(k.x, k.z, cat.x, cat.z) > 60)) this.catHit = false;
    for (const b of this.balls) {
      if (b.t < 0) continue;
      if (b.wait > 0) { b.wait -= dt; continue; }             // the arm winds up first
      b.t += dt; const u = min(1, b.t / b.dur);
      b.m.position.copy(b.from).lerp(b.to, u); b.m.position.y += sin(u * PI) * 1.1;
      if (u >= 1) {
        b.t = -1; b.m.visible = false;
        this.game.fx.emit(b.to.x, b.to.y, b.to.z, { count: 14, colors: this.splashColors, speed: 1.6, up: 1.2, life: 0.6, gravity: 3 });
        const hit = this.kids.find((k) => dist2(k.x, k.z, b.to.x, b.to.z) < 1.5);
        if (hit) hit.flinch = 0.5;
        else if (dist2(cat.x, cat.z, b.to.x, b.to.z) < 2.5) { SFX.tag(); this.game.toast(this.catIcon + ' "' + this.catLine + '"'); }
      }
    }
  }
}

// ---------------------------------------------------------------- ball game: two people patting a beach ball back and forth
class BallGame {
  constructor(game, rigA, rigB, ball, { cx, cz, gap = 5.5 }) {
    this.game = game; this.ball = ball; this.t = 0; this.holder = 0; this.holdT = 0.8; this.flight = -1; this.dur = 1.1; this.passes = 0; this.boinged = false;
    this.players = [rigA, rigB].map((rig, i) => {
      const x = cx, z = cz + (i ? gap / 2 : -gap / 2);
      rig.group.position.set(x, game.physics.ground0(x, z), z); rig.group.rotation.y = i ? PI : 0;   // facing each other along z
      return { rig, x, z, hx: x, circle: game.physics.addCircle(this, x, z, 0.3), t: rnd() * 5, phase: 0 };
    });
    this.rig = rigA; this.from = V3(); this.to = V3();
  }
  hands(p, v) { return v.set(p.x, this.game.physics.ground0(p.x, p.z) + 0.95 * p.rig.k + 0.3, p.z); }
  update(dt) {
    this.t += dt; const P = this.game.physics, cat = this.game.cat.group.position;
    for (const p of this.players) {
      p.t += dt; const other = this.players[p === this.players[0] ? 1 : 0];
      p.x = p.hx + sin(p.t * 0.7) * 1.2; p.circle.x = p.x;
      p.rig.group.position.set(p.x, P.ground0(p.x, p.z), p.z);
      p.rig.group.rotation.y = dampAngle(p.rig.group.rotation.y, atan2(other.x - p.x, other.z - p.z), 6, dt);
      const stepping = abs(cos(p.t * 0.7)) > 0.4; if (stepping) p.phase += dt * 3.5;
      p.rig.animate(p.phase, stepping, dt, this.t);
    }
    const h = this.players[this.holder], o = this.players[1 - this.holder];
    if (this.flight < 0) {   // held for a moment, then sent over
      this.holdT -= dt; this.hands(h, this.ball.position); this.ball.position.z += (this.holder ? -1 : 1) * 0.3;
      if (this.holdT <= 0) { this.flight = 0; this.from.copy(this.ball.position); this.hands(o, this.to); this.dur = 1.1; h.rig.gesture = 'throw'; h.rig.gT = 0.22; this.passes++; this.boinged = false; }
      return;
    }
    this.flight += dt; const u = min(1, this.flight / this.dur);
    this.ball.position.copy(this.from).lerp(this.to, u); this.ball.position.y += sin(u * PI) * 2.2;
    this.ball.rotation.x += dt * 3; this.ball.rotation.z += dt * 1.5;
    // a cat standing under the end of its flight gets it off the head, and it hops on to the catcher
    if (!this.boinged && u > 0.5 && dist2(this.ball.position.x, this.ball.position.z, cat.x, cat.z) < 1.6 && this.ball.position.y < cat.y + 1.3) {
      this.boinged = true; SFX.bounce(); this.game.toast("\ud83c\udfd0 Boing! Off the cat's head!");
      this.from.copy(this.ball.position); this.from.y = cat.y + 0.9; this.flight = 0; this.dur = 0.9;
      return;
    }
    if (u >= 1) { this.flight = -1; this.holder = 1 - this.holder; this.holdT = rnd.range(0.5, 1.1); SFX.bounce(); }
  }
}

// ---------------------------------------------------------------- horseshoes: two players lob a horseshoe underhand past the other, same hand-to-flight-to-hand shape `BallGame` already uses, but the target is the dirt by the far stake rather than the other player's own hand, landing with a clang and a shower of sparks before it is lobbed back the other way
// `sound`/`landColor`/`tumble` let a reskin (a cloth bean bag, say) land with its own thud and dust instead of a
// metal clang and sparks, and `holdT0`/`cryT0` let a caller pin the opening hold/cry timers to a fixed number
// instead of drawing them off the shared `rnd()` at construction, the same escape hatch round 1431's crossing-
// guard watcher needed to stop a brand-new construction-time draw from tipping a fixed-frame timing check
// elsewhere in the Neighborhood — without touching the shape every existing caller already relies on; every
// default below matches the exact hardcoded values this class shipped with, so none of the four earlier callers
// changes at all.
class Horseshoes {
  constructor(game, rigA, rigB, shoe, { cx, cz, gap = 8, cries = null, cryIcon = '🧲', sound = 'clang', landColor = 0xcfd6dc, tumble = 9, holdT0 = null, cryT0 = null }) {
    this.game = game; this.shoe = shoe; this.t = 0; this.holder = 0; this.holdT = holdT0 ?? rnd.range(0.7, 1.3); this.flight = -1; this.dur = 1.25;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cryT0 ?? (cries ? rnd.range(5, 10) : 0);
    this.sound = sound; this.landColor = landColor; this.tumble = tumble;
    this.players = [rigA, rigB].map((rig, i) => {
      const x = cx, z = cz + (i ? gap / 2 : -gap / 2);
      rig.group.position.set(x, game.physics.ground0(x, z), z); rig.group.rotation.y = i ? PI : 0;   // facing each other across the pit
      return { rig, x, z, circle: game.physics.addCircle(this, x, z, 0.3) };
    });
    this.cx = cx; this.cz = cz; this.rig = rigA; this.from = V3(); this.to = V3();
  }
  hand(p, v) { return v.set(p.x, this.game.physics.ground0(p.x, p.z) + 0.95 * p.rig.k + 0.25, p.z); }
  update(dt) {
    this.t += dt; const cat = this.game.cat.group.position;
    for (const p of this.players) p.rig.animate(0, false, dt, this.t);
    const h = this.players[this.holder], o = this.players[1 - this.holder];
    if (this.flight < 0) {   // held a moment, then lobbed underhand
      this.holdT -= dt; this.hand(h, this.shoe.position);
      if (this.holdT <= 0) {
        this.flight = 0; this.from.copy(this.shoe.position);
        this.to.set(this.cx + rnd.range(-0.22, 0.22), this.game.physics.ground0(o.x, o.z) + 0.035, o.z);
        this.dur = 1.25; h.rig.gesture = 'throw'; h.rig.gT = 0.22;
      }
      return;
    }
    this.flight += dt; const u = min(1, this.flight / this.dur);
    this.shoe.position.copy(this.from).lerp(this.to, u); this.shoe.position.y += sin(u * PI) * 2.3;
    this.shoe.rotation.x += dt * this.tumble;   // tumbling end over end
    if (u >= 1) {
      this.flight = -1; this.holder = 1 - this.holder; this.holdT = rnd.range(1.1, 1.9);
      SFX[this.sound](); this.game.fx.emit(this.shoe.position.x, this.shoe.position.y + 0.04, this.shoe.position.z, { count: 5, color: this.landColor, speed: 0.4, up: 0.4, life: 0.5, gravity: 1.3, spread: 0.5 });
    }
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); if (dist2(this.cx, this.cz, cat.x, cat.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- conkers: two kids face off along the x-axis (the same either-side-of-centre shape SnowballFight/BallGame already use), a chestnut on a short string rigidly parented to each one's off hand so it swings with the arm for free, no runtime position tracking needed — the same trick PinataSwinger's stick already relies on. The striker's shoulder/elbow swing from a cocked wind-up to one fast downswing every `cyc` seconds (PinataSwinger's own up/down split, reused outright); the downswing lands a thunk and the two swap who is striking next. The non-striking kid's arm just holds its chestnut out, a fixed target for the swing.
// Deliberately no `game.fx.emit()` on the strike, unlike PinataSwinger's own confetti puff: `emit()`
// draws several times from the *shared* global `rnd()` per call, and every one of those draws, however
// far downstream, shifts exactly the kind of frame-exact timing check `test/run.mjs` runs on the
// Neighborhood's own Talkers pair and its own "say hello" prompts — caught by running the suite with a
// burst wired in, which failed two such checks outright, then again clean the moment the burst came
// back out. `SFX.thunk()` alone draws nothing, so the class can run anywhere without that risk.
class Conkers {
  constructor(game, rigA, rigB, { cx, cz, gap = 2.0, color = 0x7a4a2a, cries = null, cryIcon = '🌰', t0 = null, cryT0 = null }) {
    this.game = game; this.t = t0 ?? rnd() * 10; this.striker = 0; this.struck = false;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    this.cx = cx; this.cz = cz; this.rig = rigA;
    this.kids = [rigA, rigB].map((rig, i) => {
      const x = cx + (i ? gap / 2 : -gap / 2), z = cz, k = rig.k;
      rig.group.position.set(x, game.physics.ground0(x, z), z); rig.group.rotation.y = i ? -PI / 2 : PI / 2;   // facing each other along x
      const hand = rig.hands[1];
      noInk(mesh(G.cyl(0.006 * k, 0.006 * k, 0.24 * k, 4), mat(0x4a3a2a, { roughness: 1 }), { y: -0.12 * k, shadow: 'none', parent: hand }));
      mesh(G.sphere(0.045 * k, 10, 8), mat(color, { roughness: 0.55 }), { y: -0.24 * k, sy: 0.85, parent: hand });
      return { rig, x, z, circle: game.physics.addCircle(this, x, z, 0.3) };
    });
  }
  update(dt) {
    this.t += dt; const cat = this.game.cat.group.position;
    const cyc = 2.4, ph = (this.t % cyc) / cyc, winding = ph < 0.6;
    for (let i = 0; i < 2; i++) {
      const k = this.kids[i], rig = k.rig, isStriker = i === this.striker, A = rig.arms[1];
      rig.animate(0, false, dt, this.t);
      if (isStriker) { A.sh.rotation.x = damp(A.sh.rotation.x, winding ? -2.2 : -0.3, winding ? 5 : 20, dt); A.el.rotation.x = damp(A.el.rotation.x, winding ? -0.4 : -0.85, winding ? 5 : 20, dt); }
      else { A.sh.rotation.x = damp(A.sh.rotation.x, -1.0, 8, dt); A.el.rotation.x = damp(A.el.rotation.x, -0.7, 8, dt); }
    }
    if (!winding && !this.struck) { this.struck = true; SFX.thunk(); }
    else if (winding && this.struck) { this.struck = false; this.striker = 1 - this.striker; }
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); if (dist2(this.cx, this.cz, cat.x, cat.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- leapfrog: one kid stays put, bent double with hands braced on its own knees; the other arcs clean over the top and back again, over and over, turning on the spot at either end. No run-up, no walk-round and no state to track: the whole arc is one pure function of `t`, the same pendulum-over-a-fixed-point shape Tetherball's own ball already uses, just along a line instead of a circle, and the height is a plain function of the jumper's own offset from the frog rather than a separately tracked phase, so the two can never fall out of step with each other.
class Leapfrog {
  constructor(game, frogRig, jumperRig, { cx, cz, ry = 0, reach = 1.5, peak = 0.95, cries = null, cryIcon = '🐸', t0 = null, cryT0 = null }) {
    this.game = game; this.cx = cx; this.cz = cz; this.ry = ry; this.reach = reach; this.peak = peak;
    this.t = t0 ?? rnd() * 10; this.sx = sin(ry); this.sz = cos(ry);
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    this.frog = frogRig; this.jumper = jumperRig;
    frogRig.group.position.set(cx, game.physics.ground0(cx, cz), cz); frogRig.group.rotation.y = ry;
    jumperRig.group.rotation.y = ry;
    this.circle = game.physics.addCircle(this, cx, cz, 0.45);
    this.jCircle = game.physics.addCircle(this, cx + this.sx * reach, cz + this.sz * reach, 0.35);
    greetable(game, { rig: frogRig }); greetable(game, { rig: jumperRig });
    this.rig = frogRig;
  }
  update(dt) {
    this.t += dt; const cat = this.game.cat.group.position, frog = this.frog, jumper = this.jumper;
    // the frog: a fixed, bent-double brace, hands planted on its own knees, never straightening up
    frog.animate(0, false, dt, this.t); frog.body.position.y = damp(frog.body.position.y, -0.14, 8, dt);
    frog.spine.rotation.x = damp(frog.spine.rotation.x, 1.05, 8, dt); frog.head.rotation.x = damp(frog.head.rotation.x, -0.6, 8, dt);
    for (const L of frog.legs) { L.hip.rotation.x = damp(L.hip.rotation.x, -0.3, 8, dt); L.knee.rotation.x = damp(L.knee.rotation.x, 0.55, 8, dt); L.ankle.rotation.x = damp(L.ankle.rotation.x, 0.2, 8, dt); }
    if (!frog.gesture) for (const A of frog.arms) { A.sh.rotation.x = damp(A.sh.rotation.x, -0.95, 8, dt); A.el.rotation.x = damp(A.el.rotation.x, -1.2, 8, dt); A.sh.rotation.z = damp(A.sh.rotation.z, (A === frog.arms[0] ? 1 : -1) * 0.18, 8, dt); }
    // the jumper: a clean sine arc straddling the line through the frog, height a pure function of the
    // offset from it (zero at either grounded end, full `peak` dead overhead), so landing, turning and
    // launching again all fall out of the one curve with nothing extra to track
    const cyc = 2.8, ph = (this.t % cyc) / cyc, off = sin(ph * TAU), vel = cos(ph * TAU), spread = 1 - off * off;
    const jx = this.cx + this.sx * off * this.reach, jz = this.cz + this.sz * off * this.reach, gy = this.game.physics.ground0(jx, jz);
    jumper.group.position.set(jx, gy + spread * this.peak, jz);
    jumper.group.rotation.y = this.ry + (vel < 0 ? PI : 0);
    this.jCircle.x = jx; this.jCircle.z = jz;
    jumper.animate(0, false, dt, this.t); jumper.body.position.y = 0;
    for (let i = 0; i < 2; i++) { const L = jumper.legs[i], side = i ? 1 : -1;
      L.hip.rotation.x = damp(L.hip.rotation.x, -0.6 * spread, 10, dt); L.hip.rotation.z = damp(L.hip.rotation.z, side * 0.5 * spread, 10, dt);
      L.knee.rotation.x = damp(L.knee.rotation.x, 1.0 * spread, 10, dt); L.ankle.rotation.x = damp(L.ankle.rotation.x, 0.2 * spread, 10, dt); }
    if (!jumper.gesture) for (const A of jumper.arms) { A.sh.rotation.x = damp(A.sh.rotation.x, -1.3 * spread, 10, dt); A.el.rotation.x = damp(A.el.rotation.x, -0.35 * spread, 10, dt); }
    jumper.spine.rotation.x = damp(jumper.spine.rotation.x, 0.5 * spread, 10, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); if (dist2(this.cx, this.cz, cat.x, cat.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- tetherball: two kids either side of a pole, the ball on its rope circling steadily and reversing direction each time one of them "hits" it, same held-and-struck idea as Horseshoes but an endless rally instead of a back-and-forth lob
class Tetherball {
  constructor(game, rigA, rigB, { x, z, ry = 0, gap = 4, poleH = 2.3, cries = null, cryIcon = '🏐', t0, hitT0, cryT0 }) {
    this.game = game; this.rigs = [rigA, rigB]; this.x = x; this.z = z; this.poleH = poleH;
    this.t = t0 ?? rnd() * 10; this.ang = ry; this.dir = 1; this.hitT = hitT0 ?? rnd.range(1.4, 2.2); this.hitSide = 0; this.hitK = 0;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(5, 10)) : 0;
    const gy = game.physics.ground0(x, z);
    this.pole = mesh(G.cyl(0.045, 0.06, poleH, 8), mat(0x8a8f98, { metalness: 0.3, roughness: 0.55 }), { x, y: gy + poleH / 2, z, parent: game.world });
    mesh(G.cyl(0.09, 0.09, 0.05, 8), mat(0x5a5f68), { y: poleH / 2 - 0.02, parent: this.pole });   // cap
    this.ball = mesh(G.sphere(0.17, 10, 8), mat(0xe0503c), { x, y: gy + poleH * 0.42, z: z + 0.95, parent: game.world });
    this.rope = group(0, 0, 0, game.world); noInk(mesh(G.cyl(0.007, 0.007, 1, 4), mat(0xece6d8, { roughness: 1 }), { rx: PI / 2, shadow: 'none', parent: this.rope }));
    this.top = V3(x, gy + poleH - 0.04, z);
    this.ctls = this.rigs.map((rig, i) => {
      const side = i ? 1 : -1, px = x + sin(ry) * side * (gap / 2), pz = z + cos(ry) * side * (gap / 2);
      rig.group.position.set(px, game.physics.ground0(px, pz), pz); rig.group.rotation.y = ry + (i ? PI : 0);   // arranged either side of the pole, facing across it
      const ctl = { game, rig, x: px, z: pz, look: 0, lookW: 0, tipT: 0, tipped: false, circle: game.physics.addCircle(this, px, pz, 0.3) };
      greetable(game, ctl); return ctl;
    });
    this.rig = rigA; game.physics.addBox(x, poleH / 2, z, 0.18, poleH, 0.18, { cam: false });
  }
  update(dt) {
    this.t += dt; this.hitT -= dt; this.ang += dt * this.dir * 1.7;
    if (this.hitT <= 0) { this.dir *= -1; this.hitSide = this.dir > 0 ? 0 : 1; this.hitK = 1; this.hitT = rnd.range(1.6, 2.6); SFX.bounce(); }
    if (this.hitK > 0) this.hitK = max(0, this.hitK - dt * 2.2);
    const gy = this.game.physics.ground0(this.x, this.z), orbit = 0.95;
    this.ball.position.set(this.x + sin(this.ang) * orbit, gy + this.poleH * 0.42, this.z + cos(this.ang) * orbit);
    this.rope.position.copy(this.top).lerp(this.ball.position, 0.5); this.rope.lookAt(this.ball.position); this.rope.scale.set(1, 1, max(0.01, this.top.distanceTo(this.ball.position)));
    this.rigs.forEach((rig, i) => {
      rig.animate(0, false, dt, this.t);
      if (!rig.gesture) {
        const swing = this.hitSide === i ? this.hitK : 0;
        const A = rig.arms[i];
        A.sh.rotation.x = damp(A.sh.rotation.x, -0.5 - swing * 1.4, 10, dt); A.el.rotation.x = damp(A.el.rotation.x, -0.3 - swing * 0.7, 10, dt); A.sh.rotation.z = (i ? -1 : 1) * 0.1;
        rig.spine.rotation.y = damp(rig.spine.rotation.y, (i ? -1 : 1) * swing * 0.25, 8, dt);
      }
      Wanderer.prototype.lookAtCat.call(this.ctls[i], dt);
    });
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- swinger: a child on the park swing, legs kicking at the top of each arc
class Swinger {
  constructor(game, rig, swingSet, { x, z, ry = 0, t0 = null, cryT0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.t = t0 ?? rnd() * 3; this.cryT = cryT0 ?? rnd.range(4, 8);
    this.pivot = swingSet.userData.pivot; this.boost = 0;   // boost: pushed by the cat, fades over ten seconds or so
    // seated on the seat: hips at seat height, so the rig's origin goes 0.9 k below it
    rig.group.position.set(0, -(swingSet.userData.pivot.position.y - swingSet.userData.seatY) - 0.9 * rig.k + 0.04, 0.02);
    this.pivot.add(rig.group);
    this.circle = game.physics.addCircle(this, x, z, 0.4);
  }
  update(dt) {
    this.t += dt; const rig = this.rig, ph = this.t * 2.1;   // a three-second swing
    this.boost = max(0, this.boost - dt / 12);
    this.pivot.rotation.x = -sin(ph) * (0.62 + this.boost * 0.4);   // positive fwd is the way the child faces
    rig.animate(0, false, dt, this.t);
    const fwd = clamp(sin(ph), -1, 1);      // +1 at the front of the arc
    for (const L of rig.legs) { L.hip.rotation.x = -PI / 2 + 0.15; L.knee.rotation.x = clamp(1.35 - fwd * 1.3, 0.05, 2.6); L.ankle.rotation.x = 0.2; }   // legs kick out going forward, tuck coming back
    if (!rig.gesture) for (const A of rig.arms) { A.sh.rotation.x = damp(A.sh.rotation.x, -1.15, 8, dt); A.el.rotation.x = damp(A.el.rotation.x, -0.9, 8, dt); A.sh.rotation.z = (A === rig.arms[0] ? 1 : -1) * 0.32; }   // holding the ropes
    rig.spine.rotation.x = damp(rig.spine.rotation.x, -fwd * 0.18, 6, dt); rig.body.position.y = 0;
    rig.head.rotation.x = damp(rig.head.rotation.x, fwd * 0.1, 6, dt);
    // "Wheee!" now and then, when the cat is near enough to hear
    this.cryT -= dt; const c = this.game.cat.group.position;
    if (this.cryT <= 0) { this.cryT = rnd.range(7, 14); if (dist2(this.x, this.z, c.x, c.z) < 150) { this.game.toast('\ud83c\udfa0 "Wheee!"', 1800); SFX.talk(); } }
  }
}

// ---------------------------------------------------------------- seesaw: two children tipping a plank up and down, facing each other across the fulcrum
class Seesaw {
  constructor(game, rigA, rigB, seesaw, { x, z, ry = 0, t0, cryT0 }) {
    this.game = game; this.x = x; this.z = z; this.t = t0 ?? rnd() * 4; this.cryT = cryT0 ?? rnd.range(5, 10);
    this.pivot = seesaw.userData.pivot; this.arm = seesaw.userData.armLen; this.rig = rigA;   // sanity checks look at npc.rig
    const localY = seesaw.userData.seatY - this.pivot.position.y - 0.9 * rigA.k + 0.05;
    this.ctls = [rigA, rigB].map((rig, i) => {
      const side = i ? 1 : -1, px = x + sin(ry + PI / 2) * side * this.arm, pz = z + cos(ry + PI / 2) * side * this.arm;
      rig.group.position.set(side * this.arm, localY, 0); rig.group.rotation.y = i ? -PI / 2 : PI / 2;   // facing each other across the fulcrum
      this.pivot.add(rig.group);
      const ctl = { game, rig, x: px, z: pz, look: 0, lookW: 0, tipT: 0, tipped: false, state: 'idle', timer: 0, circle: game.physics.addCircle(this, px, pz, 0.3) };
      greetable(game, ctl); return ctl;
    });
  }
  update(dt) {
    this.t += dt; this.pivot.rotation.z = sin(this.t * 1.15) * 0.26;   // a slow, gentle tip
    for (const ctl of this.ctls) {
      const rig = ctl.rig;
      rig.animate(0, false, dt, this.t);
      for (const L of rig.legs) { L.hip.rotation.x = -PI / 2 + 0.1; L.knee.rotation.x = PI / 2 - 0.15; L.ankle.rotation.x = 0.15; }   // legs dangling off the end
      if (!rig.gesture) for (const A of rig.arms) { A.sh.rotation.x = damp(A.sh.rotation.x, -1.0, 8, dt); A.el.rotation.x = damp(A.el.rotation.x, -0.75, 8, dt); }   // gripping the handle
      rig.body.position.y = 0;
      // no lookAtCat here: the rig is a child of the tipping pivot, so its rotation.y is local to that
      // already-rotated frame rather than a world yaw — the same reason Swinger never calls it either.
    }
    this.cryT -= dt; const c = this.game.cat.group.position;
    if (this.cryT <= 0) { this.cryT = rnd.range(8, 15); if (dist2(this.x, this.z, c.x, c.z) < 150) { this.game.toast('\ud83c\udfa0 "Up... and down!"', 1800); SFX.talk(); } }
  }
}

// ---------------------------------------------------------------- bouncer: launches straight up off a trampoline mat on a fixed cycle, tucking at the peak and squashing down on landing. No `cries`/`cryIcon` of its own, unlike most of this file's standalone kids — see the Neighborhood's own trampoline for why.
class Bouncer {
  constructor(game, rig, trampoline, { x, z, ry = 0, height = 0.68, cycle = 1.05, t0 = 0 }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.height = height; this.cycle = cycle; this.t = t0;
    this.look = 0; this.lookW = 0;
    this.base = game.physics.ground0(x, z) + trampoline.userData.matY;
    rig.group.position.set(x, this.base, z); rig.group.rotation.y = ry;
    this.circle = game.physics.addCircle(this, x, z, 0.5);
    greetable(game, this);
  }
  update(dt) {
    this.t = (this.t + dt) % this.cycle; const rig = this.rig, ph = this.t / this.cycle;
    const k = sin(ph * PI);   // 0 at launch and landing, 1 at the top of the arc
    rig.group.position.y = this.base + k * this.height;
    const land = min(ph, 1 - ph), squat = land < 0.07 ? 1 - land / 0.07 : 0;   // a brief crouch right at touchdown
    rig.group.scale.y = 1 - squat * 0.16;
    rig.animate(0, false, dt, this.t);
    for (const L of rig.legs) { L.hip.rotation.x = -0.25 - k * 1.0 + squat * 0.35; L.knee.rotation.x = 0.1 + k * 1.75 + squat * 0.5; L.ankle.rotation.x = 0.15; }
    if (!rig.gesture) for (const A of rig.arms) { A.sh.rotation.x = damp(A.sh.rotation.x, -0.35 - k * 0.3, 8, dt); A.sh.rotation.z = damp(A.sh.rotation.z, (A === rig.arms[0] ? 1 : -1) * (0.75 + k * 0.3), 8, dt); A.el.rotation.x = damp(A.el.rotation.x, -0.3, 8, dt); }
    rig.spine.rotation.x = damp(rig.spine.rotation.x, -k * 0.1, 6, dt); rig.body.position.y = 0;
    Wanderer.prototype.lookAtCat.call(this, dt);
  }
}

// ---------------------------------------------------------------- ring dance: a circle of dancers going round, hand in hand
class RingDance {
  constructor(game, rigs, { cx, cz, r = 2.4, speed = 0.55, turnEvery = 9, cries = null, cryIcon = '💬', cryT0 }) {
    this.game = game; this.cx = cx; this.cz = cz; this.r = r; this.speed = speed; this.turnEvery = turnEvery; this.t = 0; this.dir = 1; this.turnT = turnEvery; this.a = 0;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    this.dancers = rigs.map((rig, i) => ({ rig, off: i / rigs.length * TAU, phase: rnd() * TAU, circle: game.physics.addCircle(this, cx, cz, 0.3) }));
    for (const d of this.dancers) greetable(game, d);
    this.rig = rigs[0]; this.place(0);
  }
  place(dt) {
    for (const d of this.dancers) {
      const a = this.a + d.off, x = this.cx + cos(a) * this.r, z = this.cz + sin(a) * this.r;
      d.circle.x = x; d.circle.z = z;
      d.rig.group.position.set(x, this.game.physics.ground0(x, z), z);
      // facing along the ring, the way they are going
      d.rig.group.rotation.y = atan2(-sin(a) * this.dir, cos(a) * this.dir);
      d.phase += dt * 3.6;
      d.rig.animate(d.phase, true, dt, this.t);
    }
  }
  update(dt) {
    this.t += dt; this.turnT -= dt;
    if (this.turnT <= 0) { this.dir = -this.dir; this.turnT = this.turnEvery; }
    this.a += this.dir * this.speed * dt;
    this.place(dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.cx, this.cz, c.x, c.z) < 200) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- patroller: walks a fixed route there and back, pausing at the ends
class Patroller {
  /** points, speed, pause, r, height, cries, cryIcon, pauseAll, loop, onArrive, plus t0/phase0/cryT0 \u2014 seed the
   * walk clock, animation phase and first cry countdown from a caller's own seeded `r()` instead of the shared
   * global `rnd()`, the same escape hatch `WindupRobot`/`Raker`/`Kneeler` already take. Unset, behaviour is
   * unchanged: all three still fall back to `rnd()`. StiltWalker, TightropeWalker and Lamplighter all pass
   * their own `o` straight through, so they pick this up for free. */
  constructor(game, rig, { points, speed = 0.9, pause = [1.5, 4], r = 0.32, height = 1.8, cries = null, cryIcon = '\ud83d\udcac', pauseAll = false, loop = false, onArrive = null, t0 = null, phase0 = null, cryT0 = null }) {
    this.game = game; this.rig = rig; this.points = points; this.speed = speed; this.pauseRange = pause; this.r = r; this.height = height;
    this.pauseAll = pauseAll; this.loop = loop; this.onArrive = onArrive;   // pauseAll: stop at every point, not just the ends; loop: go round rather than back
    this.i = 0; this.dir = 1; this.x = points[0][0]; this.z = points[0][1]; this.phase = phase0 ?? rnd() * TAU; this.t = t0 ?? rnd() * 10; this.wait = 0;
    this.look = 0; this.lookW = 0; this.tipT = 0; this.tipped = false; this.state = 'walk'; this.timer = 0;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cryT0 ?? rnd.range(5, 10);
    this.circle = game.physics.addCircle(this, this.x, this.z, r);
    rig.group.position.set(this.x, game.physics.ground0(this.x, this.z), this.z);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const P = this.game.physics;
    if (this.wait > 0) { this.wait -= dt; this.state = 'idle'; this.timer = this.wait; this.rig.animate(this.phase, false, dt, this.t); }
    else {
      this.state = 'walk';
      const n = this.points.length, next = this.loop ? (this.i + 1) % n : this.i + this.dir;
      const [tx, tz] = this.points[next], dx = tx - this.x, dz = tz - this.z, d = Math.hypot(dx, dz);
      if (d < 0.25) {
        this.i = next;
        const atEnd = !this.loop && (this.i === 0 || this.i === n - 1);
        if (atEnd) this.dir = -this.dir;
        if (atEnd || this.pauseAll) this.wait = rnd.range(...this.pauseRange);
        if (this.onArrive) this.onArrive(this.i, this);
      }
      else {
        const ang = atan2(dx, dz), step = min(d, this.speed * dt), nx = this.x + sin(ang) * step, nz = this.z + cos(ang) * step;
        const cat = this.game.cat.group.position;
        if (dist2(nx, nz, cat.x, cat.z) < (this.r + CAT_RADIUS + 0.2) ** 2) { this.rig.animate(this.phase, false, dt, this.t); }   // let the cat pass
        else { this.x = nx; this.z = nz; this.circle.x = nx; this.circle.z = nz; this.phase += dt * this.speed * 4.4; this.rig.group.rotation.y = dampAngle(this.rig.group.rotation.y, ang, 7, dt); this.rig.animate(this.phase, true, dt, this.t); }
        this.rig.group.position.set(this.x, P.ground0(this.x, this.z), this.z);
      }
    }
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- stilt walker: an ordinary Patroller, raised a fixed height off the ground it actually paces
class StiltWalker extends Patroller {
  constructor(game, rig, o) {
    super(game, rig, o);
    this.stiltH = o.stiltH ?? 0.8;
    rig.group.position.y += this.stiltH;
  }
  update(dt) {
    super.update(dt);
    this.rig.group.position.y += this.stiltH;
  }
}

// ---------------------------------------------------------------- tightrope walker: an ordinary Patroller, raised onto the wire strung between its own two poles, arms out wide for balance and tipping gently side to side with every step, same elevated-Patroller shape as `StiltWalker` just above
class TightropeWalker extends Patroller {
  constructor(game, rig, o) {
    super(game, rig, { ...o, speed: o.speed ?? 0.5, pause: o.pause ?? [1.2, 2.2], pauseAll: true, r: o.r ?? 0.3 });
    this.ropeH = o.ropeH ?? 1.9;
    rig.group.position.y += this.ropeH;
  }
  update(dt) {
    super.update(dt);
    this.rig.group.position.y += this.ropeH;
    const rig = this.rig, wobble = sin(this.t * 1.9);
    if (!rig.gesture) {
      for (const A of rig.arms) { A.sh.rotation.x = damp(A.sh.rotation.x, -0.05, 8, dt); A.sh.rotation.z = damp(A.sh.rotation.z, (A === rig.arms[0] ? 1 : -1) * (1.3 - wobble * 0.08), 8, dt); A.el.rotation.x = damp(A.el.rotation.x, -0.1, 8, dt); }
    }
    rig.group.rotation.z = wobble * 0.1;   // the whole balancing act — a gentle tip side to side on the wire
  }
}

// ---------------------------------------------------------------- ice skater: an ordinary Patroller given its own gait instead of the running stride every other Patroller borrows verbatim — legs pushed outward and barely bent rather than swung front to back, arms swept back for balance instead of pumping opposite the stride, and the walk's own double-bob-per-step flattened to one gentle rise per glide, same `!rig.gesture` guard every other gait override in this file already uses so a wave still wins. Frosty Peak's own bolder kid, gliding back and forth across the pond since this world was new while the other two still work up the nerve on the bank, has run rather than skated the whole time — its own build notes flagged the borrowed `Patroller` gait as a stand-in from day one.
class IceSkater extends Patroller {
  update(dt) {
    super.update(dt);
    const rig = this.rig, k = rig.k, moving = this.wait <= 0;
    if (rig.gesture) return;
    for (let i = 0; i < 2; i++) {
      const p = this.phase + i * PI, L = rig.legs[i], A = rig.arms[i], side = i ? 1 : -1, push = moving ? sin(p) : 0;
      L.hip.rotation.x = -push * 0.28; L.hip.rotation.z = max(0, -push) * 0.22 * side; L.knee.rotation.x = 0.1 + max(0, push) * 0.12; L.ankle.rotation.x = 0.04;
      A.sh.rotation.x = damp(A.sh.rotation.x, moving ? -0.3 : 0, 8, dt); A.sh.rotation.z = damp(A.sh.rotation.z, moving ? side * (0.5 + push * 0.1) : 0, 8, dt); A.el.rotation.x = damp(A.el.rotation.x, moving ? -0.3 : -0.34, 8, dt);
    }
    if (moving) rig.body.position.y = abs(sin(this.phase * 0.5)) * 0.015 * k;
    rig.spine.rotation.x = damp(rig.spine.rotation.x, moving ? -0.16 : 0, 6, dt);
    rig.group.rotation.z = damp(rig.group.rotation.z, moving ? sin(this.phase) * 0.07 : 0, 8, dt);
  }
}

// ---------------------------------------------------------------- loader: a robot at the end of a conveyor, lifting each crate off as it arrives
class Loader {
  constructor(game, rig, conveyor) {
    this.game = game; this.rig = rig; this.conv = conveyor; this.t = rnd() * 10; this.lift = 0; this.lifted = new Set();
    const d = conveyor.userData.dir, len = conveyor.userData.len;
    this.x = conveyor.position.x; this.z = conveyor.position.z + d * (len / 2 + 1.1);
    rig.group.position.set(this.x, game.physics.ground0(this.x, this.z), this.z); rig.group.rotation.y = d > 0 ? PI : 0;   // facing back up the belt
    this.circle = game.physics.addCircle(this, this.x, this.z, 0.4);
  }
  update(dt) {
    this.t += dt; const d = this.conv.userData.dir, end = d * this.conv.userData.len / 2;
    // the crate nearest the end of the belt, and how close it is
    let near = 9, nearest = null;
    for (const c of this.conv.userData.crates) { const gap = abs(end - c.position.z); if (gap < near) { near = gap; nearest = c; } }
    const arriving = near < 1.6;
    if (arriving && nearest && !this.lifted.has(nearest)) { this.lifted.add(nearest); SFX.beep(); }
    if (!arriving) this.lifted.clear();
    this.lift = damp(this.lift, arriving ? 1 : 0, 10, dt);
    this.rig.animate(0, false, dt, this.t);
    for (const A of this.rig.arms) { A.sh.rotation.x = -0.25 - this.lift * 1.35; A.el.rotation.x = -0.4 - this.lift * 0.6; }   // arms come up to take the crate
    this.rig.body.rotation.x = this.lift * 0.12;
    if (this.rig.head) this.rig.head.rotation.x = this.lift * 0.35 - 0.1;
  }
}

// ---------------------------------------------------------------- lamplighter: round the gas lamps with a pole, giving each a flare as he passes
class Lamplighter extends Patroller {
  constructor(game, rig, lamps, o = {}) {
    // stand a step in from each lamp, on the pavement side of it
    const pts = lamps.map((l) => [l.position.x + (l.position.z > 0 ? 0 : 0), l.position.z + (l.position.z > 0 ? -1.1 : 1.1)]);
    super(game, rig, { points: pts, speed: o.speed ?? 0.8, pause: [1.8, 2.4], pauseAll: true, loop: false, cries: o.cries ?? null, cryIcon: '\ud83d\udd6f\ufe0f',
      onArrive: (i) => { this.lit++; this.rig.gesture = 'reach'; this.rig.gT = 0; this.flare = lamps[i]; this.flareT = 1.6;
        this.flareBase = (this.flare.userData.light && this.flare.userData.light.intensity) || 42; } });
    this.lamps = lamps; this.lit = 0; this.flare = null; this.flareT = 0; this.flareBase = 42;
  }
  update(dt) {
    super.update(dt);
    if (this.flare) {
      this.flareT -= dt; const k = sin(clamp(1 - this.flareT / 1.6, 0, 1) * PI);   // up and back down over the pause
      const light = this.flare.userData.light; if (light) light.intensity = this.flareBase + k * 60;
      this.flare.traverse((o) => { if (o.material && o.material.emissiveIntensity !== undefined && o.material.emissive && o.material.emissive.getHex && o.material.emissive.getHex() === 0xffc46a) o.material.emissiveIntensity = 1.6 + k * 2.2; });
      if (this.flareT <= 0) { if (light) light.intensity = this.flareBase; this.flare = null; }
    }
  }
}

// ---------------------------------------------------------------- sunbather: flat on their back on a towel, hands behind the head
class Sunbather {
  constructor(game, rig, { x, z, ry = 0, cries = null, cryIcon = '💬', t0 = null, cryT0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.t = t0 ?? rnd() * 10;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    rig.group.rotation.order = 'YXZ'; rig.group.rotation.y = ry; rig.group.rotation.x = -PI / 2;   // lying face up, head away from the origin
    rig.group.position.set(x, game.physics.ground0(x, z) + 0.15, z);
    this.circle = game.physics.addCircle(this, x, z, 0.5);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig;
    rig.animate(0, false, dt, this.t);
    rig.head.rotation.y = 0; rig.head.rotation.x = damp(rig.head.rotation.x, 0.1, 6, dt); rig.spine.rotation.x = 0; rig.spine.rotation.z = 0; rig.body.position.y = 0; rig.body.rotation.z = 0;
    for (const L of rig.legs) { L.hip.rotation.x = damp(L.hip.rotation.x, 0.05, 6, dt); L.knee.rotation.x = damp(L.knee.rotation.x, 0.02, 6, dt); L.ankle.rotation.x = -0.4; }
    if (!rig.gesture) for (const A of rig.arms) { A.sh.rotation.x = damp(A.sh.rotation.x, -2.7, 6, dt); A.el.rotation.x = damp(A.el.rotation.x, -1.9, 6, dt); A.sh.rotation.z = (A === rig.arms[0] ? 1 : -1) * 0.45; }   // hands behind the head
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- kneeler: a child on their knees, patting a sandcastle (or packing snow)
class Kneeler {
  constructor(game, rig, { x, z, ry = 0, cries = null, cryIcon = '💬', t0 = null, cryT0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.t = t0 ?? rnd() * 10;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    rig.group.rotation.y = ry;
    rig.group.position.set(x, game.physics.ground0(x, z) - 0.4 * rig.k + 0.05, z);   // shins flat on the ground, hips a shin's length lower than standing
    this.circle = game.physics.addCircle(this, x, z, 0.35);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig;
    rig.animate(0, false, dt, this.t);
    for (const L of rig.legs) { L.hip.rotation.x = damp(L.hip.rotation.x, -0.05, 6, dt); L.knee.rotation.x = PI / 2 + 0.05; L.ankle.rotation.x = 0.9; }
    rig.spine.rotation.x = damp(rig.spine.rotation.x, 0.45, 6, dt); rig.body.position.y = 0;
    rig.head.rotation.x = damp(rig.head.rotation.x, 0.2, 6, dt);
    if (!rig.gesture) { const pat = max(0, sin(this.t * 4.2)); for (const A of rig.arms) { A.sh.rotation.x = damp(A.sh.rotation.x, -0.55 - pat * 0.35, 14, dt); A.el.rotation.x = damp(A.el.rotation.x, -0.9 + pat * 0.35, 14, dt); A.sh.rotation.z = (A === rig.arms[0] ? 1 : -1) * 0.22; } }   // patting the sand or snow
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- tai chi: a slow weight shift from foot to foot, arms sweeping a wide circle out in front, never rushed; no held prop, the rig's own pose does it all
class TaiChi {
  constructor(game, rig, { x, z, ry = 0, cries = null, cryIcon = '🧘', t0 = null, cryT0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.t = t0 ?? rnd() * 10;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    rig.group.position.set(x, game.physics.ground0(x, z), z); rig.group.rotation.y = ry;
    this.circle = game.physics.addCircle(this, x, z, 0.4);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig;
    rig.animate(0, false, dt, this.t);
    const cyc = 7.5, sweep = sin((this.t % cyc) / cyc * TAU);   // one full weight shift and arm sweep every 7.5s, never a sharp edge
    rig.spine.rotation.z = damp(rig.spine.rotation.z, sweep * 0.12, 4, dt);
    rig.spine.rotation.y = damp(rig.spine.rotation.y, sweep * 0.18, 4, dt);
    rig.body.position.y = 0;
    for (const L of rig.legs) {
      const side = L === rig.legs[0] ? 1 : -1, bend = max(0, side * sweep) * 0.3;
      L.hip.rotation.x = damp(L.hip.rotation.x, bend * 0.4, 4, dt);
      L.knee.rotation.x = damp(L.knee.rotation.x, bend * 0.9, 4, dt);
      L.ankle.rotation.x = damp(L.ankle.rotation.x, -bend * 0.3, 4, dt);
    }
    if (!rig.gesture) {
      const A0 = rig.arms[0], A1 = rig.arms[1];
      A0.sh.rotation.x = damp(A0.sh.rotation.x, -1.3 - sweep * 0.3, 4, dt); A0.sh.rotation.z = damp(A0.sh.rotation.z, 0.5 + sweep * 0.35, 4, dt); A0.el.rotation.x = damp(A0.el.rotation.x, -0.6, 4, dt);
      A1.sh.rotation.x = damp(A1.sh.rotation.x, -1.3 + sweep * 0.3, 4, dt); A1.sh.rotation.z = damp(A1.sh.rotation.z, -0.5 + sweep * 0.35, 4, dt); A1.el.rotation.x = damp(A1.el.rotation.x, -0.6, 4, dt);
    }
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- charger: stands put, plugged into something, its rig's own idle pose doing all the work
class Charger {
  constructor(game, rig, { x, z, ry = 0, cries = null, cryIcon = '🔌', t0 = null, cryT0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.t = t0 != null ? t0 : rnd() * 10;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 != null ? cryT0 : rnd.range(4, 9)) : 0;
    rig.group.position.set(x, game.physics.ground0(x, z), z); rig.group.rotation.y = ry;
    this.circle = game.physics.addCircle(this, x, z, 0.35);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; this.rig.animate(0, false, dt, this.t);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- yo-yoer: stands put, a disc on a string dropping from the hand and climbing back up, over and over
class YoYoer {
  constructor(game, rig, color, { x, z, ry = 0, cries = null, cryIcon = '🪀', t0 = null, cryT0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.t = t0 ?? rnd() * 10;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    this.look = 0; this.lookW = 0;
    rig.group.position.set(x, game.physics.ground0(x, z), z); rig.group.rotation.y = ry;
    const hand = rig.hands[1];
    this.string = mesh(G.cyl(0.004, 0.004, 1, 4), mat(0xe8e2d0, { roughness: 0.9 }), { parent: hand });
    this.yoyo = group(0, 0, 0, hand);
    mesh(G.cyl(0.05, 0.05, 0.03, 14), mat(color, { roughness: 0.4 }), { rz: PI / 2, parent: this.yoyo });
    mesh(G.cyl(0.051, 0.051, 0.006, 14), mat(0xf7f3ec, { roughness: 0.6 }), { rz: PI / 2, parent: this.yoyo });   // a pale band round the middle, so the spin reads even standing still
    mesh(G.cyl(0.013, 0.013, 0.034, 8), mat(0x3a3a3a, { roughness: 0.6, metalness: 0.3 }), { rz: PI / 2, parent: this.yoyo });
    this.circle = game.physics.addCircle(this, x, z, 0.35);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig;
    rig.animate(0, false, dt, this.t);
    // drop, a brief hover at the bottom (the catch), climb back — eased both ways so it never snaps
    const cyc = 1.25, hover = 0.08, ph = (this.t % cyc) / cyc;
    let k; if (ph < 0.42) k = ph / 0.42; else if (ph < 0.42 + hover) k = 1; else k = 1 - (ph - 0.42 - hover) / (1 - 0.42 - hover);
    k = k * k * (3 - 2 * k);
    const len = 0.06 + k * 0.4;
    this.yoyo.position.y = -len; this.string.position.y = -len / 2; this.string.scale.y = len;
    this.yoyo.rotation.x += dt * (4 + k * 10);
    if (!rig.gesture) { const A = rig.arms[1]; A.sh.rotation.x = damp(A.sh.rotation.x, -0.55 + k * 0.1, 9, dt); A.el.rotation.x = damp(A.el.rotation.x, -0.9, 9, dt); A.sh.rotation.z = -0.25; }
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- bubble blower: a wand (a short stick and a ring) held up near the mouth in one hand; a steady little
// stream of soap bubbles drifts up and away from the ring, swelling as they rise, then pops away to nothing right as the next one starts
class BubbleBlower {
  // t0/cryT0 seed the pose clock and first cry countdown from a caller-supplied value instead of the shared
  // global rnd() sequence, the same escape hatch every sibling controller in this file carries.
  constructor(game, rig, { x, z, ry = 0, ringColor = 0x7ec8e3, cries = null, cryIcon = '🫧', t0 = null, cryT0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.t = t0 ?? rnd() * 10;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    this.look = 0; this.lookW = 0;
    rig.group.position.set(x, game.physics.ground0(x, z), z); rig.group.rotation.y = ry;
    const hand = rig.hands[1];
    this.wand = group(0, 0, 0, hand);
    mesh(G.cyl(0.006, 0.006, 0.16, 6), mat(0xcf8a4a, { roughness: 0.6 }), { y: -0.08, parent: this.wand });            // the handle
    mesh(G.torus(0.05, 0.006, 6, 16), mat(ringColor, { metalness: 0.3, roughness: 0.3 }), { y: -0.16, parent: this.wand });   // the loop, hole facing forward
    const bubbleM = mat(0xeaf6ff, { pbr: true, metalness: 0.15, roughness: 0.05, transparent: true, opacity: 0.32 });
    this.cyc = 2.6; this.n = 3;
    this.bubbles = [0, 1, 2].map((i) => ({ m: mesh(G.sphere(0.07, 10, 8), bubbleM, { y: -0.16, shadow: 'none', parent: this.wand }), phase: i * this.cyc / this.n, size: 1 - i * 0.12 }));
    this.circle = game.physics.addCircle(this, x, z, 0.35);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig;
    rig.animate(0, false, dt, this.t);
    if (!rig.gesture) { const A = rig.arms[1]; A.sh.rotation.x = damp(A.sh.rotation.x, -2.0, 9, dt); A.el.rotation.x = damp(A.el.rotation.x, -1.5, 9, dt); A.sh.rotation.z = damp(A.sh.rotation.z, -0.25, 9, dt); }
    for (const b of this.bubbles) {
      const life = ((this.t + b.phase) % this.cyc) / this.cyc;
      let s; if (life < 0.15) s = life / 0.15; else if (life > 0.85) s = max(0, (1 - life) / 0.15); else s = 1;
      s = s * s * (3 - 2 * s) * b.size;
      b.m.scale.setScalar(s);
      b.m.position.set(sin(life * TAU + b.phase) * 0.05 * life, -0.16 + life * 0.5, life * 0.35);
    }
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- sign-spinner: one arm raised overhead, a thin pole in the hand twirling a small neon placard round and round — the sidewalk-promo spin, never seen in this game before
class SignSpinner {
  // t0/cryT0 seed the pose clock and first cry countdown from a caller-supplied value instead of the shared
  // global rnd() sequence, the same escape hatch every sibling controller in this file carries.
  constructor(game, rig, { x, z, ry = 0, text = 'SALE', color = '#ff4d6d', spin = 3.4, cries = null, cryIcon = '📣', t0 = null, cryT0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.t = t0 ?? rnd() * 10; this.spin = spin;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    rig.group.position.set(x, game.physics.ground0(x, z), z); rig.group.rotation.y = ry;
    const hand = rig.hands[1];
    this.pole = group(0, 0, 0, hand);
    mesh(G.cyl(0.012, 0.012, 0.9, 8), mat(0x3a3f47, { metalness: 0.5, roughness: 0.5 }), { y: 0.3, parent: this.pole });
    const sign = makeNeonSign(text, color, 0.46, this.pole);
    sign.position.set(0, 0.68, 0);
    this.circle = game.physics.addCircle(this, x, z, 0.35);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig;
    rig.animate(0, false, dt, this.t);
    this.pole.rotation.y += dt * this.spin;
    if (!rig.gesture) { const A = rig.arms[1]; A.sh.rotation.x = damp(A.sh.rotation.x, -2.6, 9, dt); A.el.rotation.x = damp(A.el.rotation.x, -0.35, 9, dt); A.sh.rotation.z = damp(A.sh.rotation.z, -0.1, 9, dt); }
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- limbo dancer: stands under a fixed bar, leaning back low and straightening up again, over and over
class LimboDancer {
  constructor(game, rig, { x, z, ry = 0, cycle = 3.4, cries = null, cryIcon = '\ud83d\udd7a', t0 = null, cryT0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.cycle = cycle; this.t = t0 ?? rnd() * cycle;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    rig.group.position.set(x, game.physics.ground0(x, z), z); rig.group.rotation.y = ry;
    this.circle = game.physics.addCircle(this, x, z, 0.4);
    greetable(game, this);
  }
  update(dt) {
    this.t = (this.t + dt) % this.cycle; const rig = this.rig, ph = this.t / this.cycle;
    const dip = max(0, sin(ph * TAU));   // flat for half the cycle, then one dip down and back up to the deepest lean-back and back
    rig.animate(0, false, dt, this.t);
    rig.group.scale.y = 1 - dip * 0.22;
    rig.spine.rotation.x = damp(rig.spine.rotation.x, -dip * 1.1, 8, dt);
    rig.head.rotation.x = damp(rig.head.rotation.x, -dip * 0.35, 8, dt);
    for (const L of rig.legs) { L.hip.rotation.x = damp(L.hip.rotation.x, dip * 0.5, 8, dt); L.knee.rotation.x = damp(L.knee.rotation.x, dip * 0.85, 8, dt); L.ankle.rotation.x = damp(L.ankle.rotation.x, -dip * 0.25, 8, dt); }
    if (!rig.gesture) for (const A of rig.arms) { A.sh.rotation.x = damp(A.sh.rotation.x, -0.25 - dip * 0.55, 8, dt); A.sh.rotation.z = damp(A.sh.rotation.z, (A === rig.arms[0] ? 1 : -1) * (0.35 + dip * 0.25), 8, dt); A.el.rotation.x = damp(A.el.rotation.x, -0.3, 8, dt); }
    rig.body.position.y = 0;
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- fiddler: a tiny violin tucked against the shoulder, one hand pinned to its neck, the other sawing a bow back and forth across the strings
class Fiddler {
  constructor(game, rig, { x, z, ry = 0, color = 0x6a4120, cries = null, cryIcon = '🎻', t0 = null, cryT0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.t = t0 ?? rnd() * 10;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    this.look = 0; this.lookW = 0;
    rig.group.position.set(x, game.physics.ground0(x, z), z); rig.group.rotation.y = ry;
    const woodM = mat(color, { roughness: 0.55 }), stringM = mat(0xe8e2d0, { roughness: 0.7 });
    this.violin = group(0.1, 0.63, 0.14, rig.spine);
    this.violin.rotation.set(-0.3, 0, 0.5);
    mesh(G.box(0.1, 0.24, 0.05), woodM, { parent: this.violin });                                       // the body, against the collar
    mesh(G.cyl(0.015, 0.016, 0.2, 6), woodM, { y: 0.21, parent: this.violin });                         // the neck, up toward the chin
    mesh(G.box(0.03, 0.03, 0.02), mat(0x1a1210), { y: 0.31, shadow: 'none', parent: this.violin });     // the scroll
    for (let i = -1; i <= 1; i += 2) noInk(mesh(G.cyl(0.0015, 0.0015, 0.26, 4), stringM, { x: i * 0.014, y: 0.1, z: 0.027, parent: this.violin }));
    this.bow = group(0, 0, 0, rig.hands[1]);
    mesh(G.cyl(0.007, 0.007, 0.46, 5), mat(0x3a2a1a, { roughness: 0.7 }), { y: 0.23, z: 0.02, parent: this.bow });
    noInk(mesh(G.cyl(0.0012, 0.0012, 0.44, 4), stringM, { y: 0.23, z: 0.04, parent: this.bow }));
    this.circle = game.physics.addCircle(this, x, z, 0.35);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig, saw = sin(this.t * 7.2);
    rig.animate(0, false, dt, this.t);
    if (!rig.gesture) {
      const L = rig.arms[0], R = rig.arms[1];
      L.sh.rotation.x = damp(L.sh.rotation.x, -1.5, 10, dt); L.el.rotation.x = damp(L.el.rotation.x, -1.3, 10, dt); L.sh.rotation.z = 0.35;        // pinned up at the violin's own neck
      R.sh.rotation.x = damp(R.sh.rotation.x, -1.0 + saw * 0.12, 10, dt); R.el.rotation.x = damp(R.el.rotation.x, -0.75 + saw * 0.22, 10, dt); R.sh.rotation.z = -0.3;   // the bow arm, sawing
      rig.spine.rotation.z = damp(rig.spine.rotation.z, saw * 0.03, 6, dt); rig.spine.rotation.x = damp(rig.spine.rotation.x, 0.06, 6, dt);
      rig.head.rotation.x = damp(rig.head.rotation.x, 0.16, 6, dt); rig.head.rotation.z = damp(rig.head.rotation.z, -0.2, 6, dt);
    }
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- harmonica player: a small reed box cupped in both hands at the mouth, swept gently side to side across an unheard tune
class Harmonica {
  constructor(game, rig, { x, z, ry = 0, color = 0xc9c9c9, cries = null, cryIcon = '🎵', t0 = null, cryT0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.t = t0 ?? rnd() * 10;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    this.look = 0; this.lookW = 0;
    rig.group.position.set(x, game.physics.ground0(x, z), z); rig.group.rotation.y = ry;
    const plateM = mat(color, { metalness: 0.5, roughness: 0.3 }), combM = mat(0x2a2420, { roughness: 0.85 });
    this.harp = group(0, 0.74, 0.1, rig.spine);
    mesh(G.box(0.1, 0.03, 0.032), plateM, { parent: this.harp });                                      // the reed-cover plate
    for (let i = -3; i <= 3; i++) noInk(mesh(G.box(0.006, 0.032, 0.034), combM, { x: i * 0.013, parent: this.harp }));   // the comb slats, striped across its own face
    this.circle = game.physics.addCircle(this, x, z, 0.35);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig, sway = sin(this.t * 2.6);
    rig.animate(0, false, dt, this.t);
    if (!rig.gesture) {
      for (const A of rig.arms) { A.sh.rotation.x = damp(A.sh.rotation.x, -2.15, 9, dt); A.el.rotation.x = damp(A.el.rotation.x, -1.7, 9, dt); A.sh.rotation.z = damp(A.sh.rotation.z, (A === rig.arms[0] ? 1 : -1) * 0.22, 9, dt); }
      rig.spine.rotation.x = damp(rig.spine.rotation.x, 0.1, 6, dt);
      rig.head.rotation.x = damp(rig.head.rotation.x, 0.08, 6, dt);
    }
    this.harp.rotation.y = sway * 0.16; this.harp.position.x = sway * 0.014;   // the whole harmonica sweeps a little across the lips, note to note
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- accordion: a bellows box squeezed between both hands, a treble end strapped to one and a bass end to the other, breathing wider and narrower on a slow cycle
class Accordion {
  constructor(game, rig, { x, z, ry = 0, color = 0x6a2a2a, keyColor = 0xe8e2d0, cries = null, cryIcon = '🪗', t0 = null, cryT0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.t = t0 ?? rnd() * 10;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    this.look = 0; this.lookW = 0;
    rig.group.position.set(x, game.physics.ground0(x, z), z); rig.group.rotation.y = ry;
    const bodyM = mat(color, { roughness: 0.5 }), keyM = mat(keyColor, { roughness: 0.6 }), foldM = mat(0x2a2420, { roughness: 0.8 });
    this.squeeze = group(0, 0.6, 0.14, rig.spine);
    this.squeeze.rotation.x = -0.1;
    this.left = group(-0.16, 0, 0, this.squeeze);
    mesh(G.box(0.07, 0.24, 0.15), bodyM, { parent: this.left });                                        // treble end, against the chest
    for (let i = -2; i <= 2; i++) noInk(mesh(G.box(0.012, 0.15, 0.01), keyM, { x: i * 0.013, z: 0.08, parent: this.left }));   // keyboard, striped across its own face
    this.right = group(0.16, 0, 0, this.squeeze);
    mesh(G.box(0.07, 0.24, 0.15), bodyM, { parent: this.right });                                       // bass end, against the other hand
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) noInk(mesh(G.cyl(0.008, 0.008, 0.008, 8), keyM, { x: i * 0.022, y: j * 0.05, z: 0.08, rx: PI / 2, parent: this.right }));   // button rows
    this.folds = [0, 1, 2, 3].map(() => mesh(G.box(0.024, 0.2, 0.14), foldM, { parent: this.squeeze }));   // the bellows, re-spaced every frame to fill the gap between the two ends
    this.circle = game.physics.addCircle(this, x, z, 0.35);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig, breath = sin(this.t * 2.1), open = 0.5 + breath * 0.5;
    rig.animate(0, false, dt, this.t);
    const spread = 0.16 + open * 0.07;
    this.left.position.x = -spread; this.right.position.x = spread;
    const gapHalf = spread - 0.035, n = this.folds.length;
    for (let i = 0; i < n; i++) { const k = (i + 0.5) / n * 2 - 1; this.folds[i].position.x = k * gapHalf; }
    if (!rig.gesture) {
      const L = rig.arms[0], R = rig.arms[1];
      L.sh.rotation.x = damp(L.sh.rotation.x, -1.25 - open * 0.1, 9, dt); L.el.rotation.x = damp(L.el.rotation.x, -1.05, 9, dt); L.sh.rotation.z = damp(L.sh.rotation.z, 0.45 + open * 0.08, 9, dt);
      R.sh.rotation.x = damp(R.sh.rotation.x, -1.25 - open * 0.1, 9, dt); R.el.rotation.x = damp(R.el.rotation.x, -1.05, 9, dt); R.sh.rotation.z = damp(R.sh.rotation.z, -0.45 - open * 0.08, 9, dt);
      rig.spine.rotation.x = damp(rig.spine.rotation.x, 0.1, 6, dt);
      rig.head.rotation.x = damp(rig.head.rotation.x, 0.08, 6, dt);
    }
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- bagpiper: a bladder-shaped bag clamped under one elbow, squeezed on a slow breathing cycle, three drones fanned up off a stock over the shoulder and a chanter held low in both hands below it
class Bagpiper {
  constructor(game, rig, { x, z, ry = 0, bagColor = 0x7a2432, trimColor = 0x3a2a1a, pipeColor = 0xd8cdb0, cries = null, cryIcon = '🪈', t0 = null, cryT0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.t = t0 ?? rnd() * 10;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    this.look = 0; this.lookW = 0;
    rig.group.position.set(x, game.physics.ground0(x, z), z); rig.group.rotation.y = ry;
    const bagM = mat(bagColor, { roughness: 0.65 }), trimM = mat(trimColor, { roughness: 0.7 }), pipeM = mat(pipeColor, { roughness: 0.4 });
    this.bag = group(-0.18, 0.56, 0.1, rig.spine);
    this.bag.rotation.set(0.08, 0, 0.1);
    this.bagMesh = mesh(G.sphere(0.145, 12, 10), bagM, { y: 0.1, sy: 1.3, sz: 0.85, parent: this.bag });
    const stock = group(0, 0.24, 0, this.bag);
    mesh(G.cyl(0.05, 0.06, 0.07, 10), trimM, { parent: stock });                                     // the wooden stock where everything gathers
    const drones = [[-0.09, 0.32, -0.02], [0, 0.42, 0.02], [0.09, 0.32, -0.02]];
    for (const [dx, h, dz] of drones) {
      const dr = group(dx, 0.02, dz, stock); dr.rotation.x = -0.2;
      mesh(G.cyl(0.014, 0.019, h, 6), pipeM, { y: h / 2, parent: dr });
      mesh(G.cyl(0.022, 0.018, 0.045, 6), trimM, { y: h * 0.62, parent: dr });                       // a tuning joint partway up each drone
    }
    this.blow = mesh(G.cyl(0.009, 0.011, 0.5, 6), pipeM, { parent: stock });
    this.blow.position.set(-0.07, 0.1, -0.03); this.blow.rotation.set(1.05, 0, 0.5);                 // the blowpipe, angled up toward the mouth
    this.chanter = group(0.02, -0.14, 0.12, this.bag);
    this.chanter.rotation.x = 1.55;
    mesh(G.cyl(0.012, 0.02, 0.38, 7), pipeM, { y: 0.19, parent: this.chanter });
    for (let i = 0; i < 4; i++) noInk(mesh(G.torus(0.0135, 0.003, 4, 8), mat(0x1a1a1a), { y: 0.08 + i * 0.07, parent: this.chanter }));   // finger holes, banded round the tube
    this.circle = game.physics.addCircle(this, x, z, 0.4);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig, squeeze = 0.5 + sin(this.t * 1.7) * 0.5;
    rig.animate(0, false, dt, this.t);
    this.bagMesh.scale.set(1 - squeeze * 0.16, 1.3 - squeeze * 0.14, 0.85 - squeeze * 0.08);
    if (!rig.gesture) {
      const L = rig.arms[0], R = rig.arms[1];
      L.sh.rotation.x = damp(L.sh.rotation.x, -0.45 - squeeze * 0.12, 9, dt); L.el.rotation.x = damp(L.el.rotation.x, -1.55, 9, dt); L.sh.rotation.z = damp(L.sh.rotation.z, 0.6, 9, dt);         // left elbow pinned against the bag, pressing it on the beat
      R.sh.rotation.x = damp(R.sh.rotation.x, -1.15, 9, dt); R.el.rotation.x = damp(R.el.rotation.x, -1.4, 9, dt); R.sh.rotation.z = damp(R.sh.rotation.z, -0.18, 9, dt);                        // right hand down on the chanter
      rig.spine.rotation.x = damp(rig.spine.rotation.x, 0.08, 6, dt); rig.spine.rotation.z = damp(rig.spine.rotation.z, 0.05, 6, dt);
      rig.head.rotation.x = damp(rig.head.rotation.x, 0.18, 6, dt); rig.head.rotation.z = damp(rig.head.rotation.z, -0.06, 6, dt);
    }
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- banjo picker: a round-rimmed drum and a long fretted neck held diagonally across the chest, one hand pinned to the neck, the other rolling fast at the head
class Banjo {
  constructor(game, rig, { x, z, ry = 0, color = 0xc9a35a, rimColor = 0xd8d8d8, cries = null, cryIcon = '🪕', t0 = null, cryT0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.t = t0 ?? rnd() * 10;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    this.look = 0; this.lookW = 0;
    rig.group.position.set(x, game.physics.ground0(x, z), z); rig.group.rotation.y = ry;
    const woodM = mat(color, { roughness: 0.6 }), rimM = mat(rimColor, { metalness: 0.5, roughness: 0.35 }), headM = mat(0xece4cf, { roughness: 0.5 }), stringM = mat(0xe8e2d0, { roughness: 0.7 });
    this.banjo = group(0.1, 0.5, 0.17, rig.spine);
    this.banjo.rotation.set(-0.1, 0.12, 0.95);
    mesh(G.cyl(0.14, 0.14, 0.035, 18), headM, { parent: this.banjo });                                     // the drum head, against the hip
    mesh(G.torus(0.14, 0.018, 6, 20), rimM, { parent: this.banjo });                                       // its rim
    mesh(G.cyl(0.014, 0.017, 0.56, 6), woodM, { y: 0.31, parent: this.banjo });                            // the neck, up toward the far shoulder
    mesh(G.box(0.055, 0.1, 0.022), mat(0x2a2018, { roughness: 0.8 }), { y: 0.6, parent: this.banjo });     // headstock
    for (let i = -1; i <= 1; i += 2) noInk(mesh(G.cyl(0.0015, 0.0015, 0.52, 4), stringM, { x: i * 0.012, y: 0.3, z: 0.02, parent: this.banjo }));
    this.circle = game.physics.addCircle(this, x, z, 0.35);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig, roll = sin(this.t * 13.5);
    rig.animate(0, false, dt, this.t);
    if (!rig.gesture) {
      const L = rig.arms[0], R = rig.arms[1];
      L.sh.rotation.x = damp(L.sh.rotation.x, -1.55, 10, dt); L.el.rotation.x = damp(L.el.rotation.x, -1.35, 10, dt); L.sh.rotation.z = damp(L.sh.rotation.z, 0.4, 10, dt);         // fretting hand, pinned up the neck
      R.sh.rotation.x = damp(R.sh.rotation.x, -0.85 + roll * 0.1, 10, dt); R.el.rotation.x = damp(R.el.rotation.x, -0.65 + roll * 0.35, 10, dt); R.sh.rotation.z = damp(R.sh.rotation.z, -0.3, 10, dt);   // picking hand, rolling fast at the drum head
      rig.spine.rotation.z = damp(rig.spine.rotation.z, roll * 0.02, 6, dt); rig.spine.rotation.x = damp(rig.spine.rotation.x, 0.08, 6, dt);
      rig.head.rotation.x = damp(rig.head.rotation.x, 0.1, 6, dt); rig.head.rotation.z = damp(rig.head.rotation.z, 0.12, 6, dt);
    }
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- tambourine player: a jingle-rimmed hoop held up in one hand, shaken in a short rhythmic burst every half-second, the other arm swinging loose with the beat
class Tambourine {
  constructor(game, rig, { x, z, ry = 0, color = 0xc9a35a, skinColor = 0xe8dcc0, cries = null, cryIcon = '🎶', t0 = null, cryT0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.t = t0 ?? rnd() * 10;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    this.look = 0; this.lookW = 0;
    rig.group.position.set(x, game.physics.ground0(x, z), z); rig.group.rotation.y = ry;
    const woodM = mat(color, { roughness: 0.6 }), skinM = mat(skinColor, { roughness: 0.6 }), jingleM = mat(0xd8d8d8, { metalness: 0.6, roughness: 0.3 });
    this.tamb = group(0, 0.04, 0.1, rig.hands[1]);
    this.tamb.rotation.x = -PI / 2 + 0.2;
    mesh(G.cyl(0.11, 0.11, 0.02, 16), skinM, { parent: this.tamb });                                       // the drum skin, facing up past the shaking hand
    mesh(G.torus(0.11, 0.012, 6, 16), woodM, { rx: PI / 2, parent: this.tamb });                           // the rim
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; noInk(mesh(G.cyl(0.016, 0.016, 0.006, 8), jingleM, { x: cos(a) * 0.11, z: sin(a) * 0.11, parent: this.tamb })); }   // jingles set into the rim
    this.circle = game.physics.addCircle(this, x, z, 0.35);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig;
    rig.animate(0, false, dt, this.t);
    const beat = 0.5, ph = (this.t % beat) / beat, shake = ph < 0.3 ? sin(ph / 0.3 * PI) : 0;
    this.tamb.rotation.z = shake * 0.5;
    if (!rig.gesture) {
      const R = rig.arms[1], L = rig.arms[0];
      R.sh.rotation.x = damp(R.sh.rotation.x, -1.2, 9, dt); R.el.rotation.x = damp(R.el.rotation.x, -1.0, 9, dt); R.sh.rotation.z = damp(R.sh.rotation.z, -0.3 - shake * 0.25, 9, dt);     // the shaking hand, held up
      L.sh.rotation.x = damp(L.sh.rotation.x, -0.3, 8, dt); L.el.rotation.x = damp(L.el.rotation.x, -0.5, 8, dt);                                                                          // the other arm, loose at the side
      rig.spine.rotation.z = damp(rig.spine.rotation.z, shake * 0.04, 6, dt); rig.spine.rotation.x = damp(rig.spine.rotation.x, 0.05, 6, dt);
      rig.head.rotation.x = damp(rig.head.rotation.x, 0.08, 6, dt);
    }
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- recorder: a slim wooden pipe held diagonally from the lips with both hands, three dark finger-holes down its face, the whole pipe tipping a touch with every breath
class Recorder {
  constructor(game, rig, { x, z, ry = 0, color = 0x8a5a32, t0 = null, cries = null, cryIcon = '🎵', cryT0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.t = t0 ?? rnd() * 10;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    this.look = 0; this.lookW = 0;
    rig.group.position.set(x, game.physics.ground0(x, z), z); rig.group.rotation.y = ry;
    const woodM = mat(color, { roughness: 0.65 }), capM = mat(0xe8dcc0, { roughness: 0.6 }), holeM = mat(0x1a1410, { roughness: 0.9 });
    this.pipe = group(0, 0.72, 0.1, rig.spine);
    this.pipe.rotation.x = -1.0; this.pipe.rotation.z = 0.32;                                               // tips down and out from the lips, the usual recorder angle
    mesh(G.cyl(0.021, 0.021, 0.42, 10), woodM, { y: -0.21, parent: this.pipe });                            // the body
    mesh(G.cyl(0.026, 0.021, 0.05, 10), capM, { y: -0.015, parent: this.pipe });                            // the beak, up at the lips
    mesh(G.cyl(0.024, 0.024, 0.03, 10), woodM, { y: -0.41, parent: this.pipe });                            // the flared foot joint
    for (let i = 0; i < 3; i++) noInk(mesh(G.cyl(0.006, 0.006, 0.01, 6), holeM, { y: -0.14 - i * 0.07, z: 0.02, rx: PI / 2, parent: this.pipe }));   // three finger-holes down the front
    this.circle = game.physics.addCircle(this, x, z, 0.35);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig, breath = sin(this.t * 2.4) * 0.05;
    rig.animate(0, false, dt, this.t);
    if (!rig.gesture) {
      const L = rig.arms[0], R = rig.arms[1];
      L.sh.rotation.x = damp(L.sh.rotation.x, -2.0, 9, dt); L.el.rotation.x = damp(L.el.rotation.x, -1.2, 9, dt); L.sh.rotation.z = damp(L.sh.rotation.z, 0.15, 9, dt);     // upper hand, near the beak
      R.sh.rotation.x = damp(R.sh.rotation.x, -1.3, 9, dt); R.el.rotation.x = damp(R.el.rotation.x, -1.6, 9, dt); R.sh.rotation.z = damp(R.sh.rotation.z, -0.35, 9, dt);    // lower hand, further down the pipe
      rig.spine.rotation.x = damp(rig.spine.rotation.x, 0.12, 6, dt);
      rig.head.rotation.x = damp(rig.head.rotation.x, 0.1, 6, dt);
    }
    this.pipe.rotation.x = -1.0 + breath;
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- kazoo: a short tapered horn held one-handed up to the lips, buzzing with the tiniest fast wobble instead of a clean held note
class Kazoo {
  constructor(game, rig, { x, z, ry = 0, color = 0xd4a017, cries = null, cryIcon = '🎶', t0 = null, cryT0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.t = t0 ?? rnd() * 10;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    this.look = 0; this.lookW = 0;
    rig.group.position.set(x, game.physics.ground0(x, z), z); rig.group.rotation.y = ry;
    const bodyM = mat(color, { roughness: 0.4, metalness: 0.3 }), bellM = mat(color, { roughness: 0.35, metalness: 0.35 });
    this.horn = group(0, 0.68, 0.12, rig.hands[1]);
    this.horn.rotation.x = -1.15; this.horn.rotation.z = -0.1;
    mesh(G.cyl(0.015, 0.015, 0.1, 10), bodyM, { y: -0.05, parent: this.horn });    // the straight mouthpiece end
    noInk(mesh(G.cyl(0.015, 0.04, 0.08, 10), bellM, { y: -0.14, parent: this.horn }));   // the flared bell, same thinness as the recorder's finger-holes
    this.circle = game.physics.addCircle(this, x, z, 0.35);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig;
    rig.animate(0, false, dt, this.t);
    const buzz = sin(this.t * 38) * 0.015;   // a fast tiny wobble that reads as a buzz rather than a clean recorder note
    if (!rig.gesture) {
      const R = rig.arms[1], L = rig.arms[0];
      R.sh.rotation.x = damp(R.sh.rotation.x, -1.9 + buzz, 10, dt); R.el.rotation.x = damp(R.el.rotation.x, -1.3, 10, dt); R.sh.rotation.z = damp(R.sh.rotation.z, -0.2, 9, dt);     // the hand holding the kazoo up to the lips
      L.sh.rotation.x = damp(L.sh.rotation.x, -0.3, 8, dt); L.el.rotation.x = damp(L.el.rotation.x, -0.2, 8, dt);                                                                     // the free hand, hanging loose at the side
      rig.head.rotation.x = damp(rig.head.rotation.x, 0.08 + buzz * 0.4, 6, dt);
      rig.spine.rotation.x = damp(rig.spine.rotation.x, 0.05, 6, dt);
    }
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- spoons: two tablespoons held bowl-to-bowl in the right hand, snapped rhythmically down against the open left palm
class Spoons {
  constructor(game, rig, { x, z, ry = 0, color = 0xd8d8d8, handle = 0x6a4a30, cries = null, cryIcon = '🥄', t0 = null, cryT0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.t = t0 ?? rnd() * 10;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    this.look = 0; this.lookW = 0;
    rig.group.position.set(x, game.physics.ground0(x, z), z); rig.group.rotation.y = ry;
    const bowlM = mat(color, { roughness: 0.3, metalness: 0.6 }), handleM = mat(handle, { roughness: 0.6 });
    this.spoons = group(0, 0.03, 0.08, rig.hands[1]);
    this.spoons.rotation.x = -PI / 2 + 0.1;
    for (const sx of [-0.016, 0.016]) {
      mesh(G.sphere(0.028, 10, 8), bowlM, { x: sx, y: 0.05, sy: 0.55, sz: 0.75, parent: this.spoons });     // the two bowls, held back to back
      noInk(mesh(G.cyl(0.011, 0.013, 0.12, 6), handleM, { x: sx, y: -0.04, parent: this.spoons }));          // their handles, gripped in the fist
    }
    this.circle = game.physics.addCircle(this, x, z, 0.35);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig;
    rig.animate(0, false, dt, this.t);
    const beat = 0.3, ph = (this.t % beat) / beat, snap = ph < 0.4 ? sin(ph / 0.4 * PI) : 0;
    this.spoons.rotation.z = -snap * 0.6;
    if (!rig.gesture) {
      const R = rig.arms[1], L = rig.arms[0];
      R.sh.rotation.x = damp(R.sh.rotation.x, -1.0 - snap * 0.35, 12, dt); R.el.rotation.x = damp(R.el.rotation.x, -1.3, 10, dt); R.sh.rotation.z = damp(R.sh.rotation.z, -0.25, 9, dt);     // the clacking hand, snapping down on the beat
      L.sh.rotation.x = damp(L.sh.rotation.x, -0.9, 9, dt); L.el.rotation.x = damp(L.el.rotation.x, -1.1, 9, dt); L.sh.rotation.z = damp(L.sh.rotation.z, 0.25, 9, dt);                      // the open palm, held up and steady to take the beat
      rig.spine.rotation.z = damp(rig.spine.rotation.z, snap * 0.05, 6, dt);
      rig.head.rotation.x = damp(rig.head.rotation.x, 0.06, 6, dt);
    }
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- drummer: a small two-headed drum slung on a strap at the hip, both hands striking it in turn with a stick
class Drummer {
  constructor(game, rig, { x, z, ry = 0, shellColor = 0xb5333a, skinColor = 0xe8dcc0, strapColor = 0x3a2a1a, cries = null, cryIcon = '🥁', t0 = null, cryT0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.t = t0 ?? rnd() * 10;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    this.look = 0; this.lookW = 0;
    rig.group.position.set(x, game.physics.ground0(x, z), z); rig.group.rotation.y = ry;
    const shellM = mat(shellColor, { roughness: 0.5 }), skinM = mat(skinColor, { roughness: 0.6 }), rimM = mat(0xd8d8d8, { metalness: 0.55, roughness: 0.35 }), strapM = mat(strapColor, { roughness: 0.75 }), stickM = mat(0xc89a5a, { roughness: 0.55 });
    this.drum = group(0, 0.42, 0.22, rig.spine);
    this.drum.rotation.x = -0.4;                                                                           // tips its skin up and out, so both sticks can reach it from above
    mesh(G.cyl(0.14, 0.14, 0.16, 16), shellM, { parent: this.drum });                                       // the shell
    mesh(G.cyl(0.14, 0.14, 0.012, 16), skinM, { y: 0.086, parent: this.drum });                             // the top skin, facing the sticks
    mesh(G.torus(0.14, 0.012, 6, 16), rimM, { y: 0.086, rx: PI / 2, parent: this.drum });                   // top rim
    mesh(G.torus(0.14, 0.012, 6, 16), rimM, { y: -0.086, rx: PI / 2, parent: this.drum });                  // bottom rim
    noInk(mesh(G.cyl(0.012, 0.012, 0.6, 6), strapM, { y: 0.34, z: -0.1, rx: -0.55, parent: this.drum }));   // the strap, running up over the shoulder
    this.stickR = group(0, 0, 0, rig.hands[1]); mesh(G.cyl(0.009, 0.009, 0.22, 6), stickM, { y: -0.11, parent: this.stickR });
    this.stickL = group(0, 0, 0, rig.hands[0]); mesh(G.cyl(0.009, 0.009, 0.22, 6), stickM, { y: -0.11, parent: this.stickL });
    this.circle = game.physics.addCircle(this, x, z, 0.35);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig;
    rig.animate(0, false, dt, this.t);
    const beat = 0.42, cyc = beat * 2, ph = this.t % cyc, rTurn = ph < beat, local = (rTurn ? ph : ph - beat) / beat;
    const strike = local < 0.45 ? sin(local / 0.45 * PI) : 0;
    const kR = rTurn ? strike : 0, kL = rTurn ? 0 : strike;
    if (!rig.gesture) {
      const R = rig.arms[1], L = rig.arms[0];
      R.sh.rotation.x = damp(R.sh.rotation.x, -1.1 - kR * 0.55, 14, dt); R.el.rotation.x = damp(R.el.rotation.x, -1.5 + kR * 0.3, 14, dt); R.sh.rotation.z = damp(R.sh.rotation.z, -0.3, 9, dt);   // right stick, striking down on its own beat
      L.sh.rotation.x = damp(L.sh.rotation.x, -1.1 - kL * 0.55, 14, dt); L.el.rotation.x = damp(L.el.rotation.x, -1.5 + kL * 0.3, 14, dt); L.sh.rotation.z = damp(L.sh.rotation.z, 0.3, 9, dt);     // left stick, striking on the alternate beat
      rig.spine.rotation.x = damp(rig.spine.rotation.x, 0.04 + (kR + kL) * 0.02, 6, dt);
      rig.head.rotation.x = damp(rig.head.rotation.x, 0.08, 6, dt);
    }
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- washboard: a corrugated frame strapped to the chest, both hands raking down across the ridges in a fast alternating scrub — the one folk rhythm section this file's long line of fiddlers, banjos, tambourines and kazoos never actually had
class Washboard {
  constructor(game, rig, { x, z, ry = 0, frameColor = 0x6a4a2e, ridgeColor = 0xb8bec4, cries = null, cryIcon = '🎶', t0 = null, cryT0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.t = t0 ?? rnd() * 10;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    this.look = 0; this.lookW = 0;
    rig.group.position.set(x, game.physics.ground0(x, z), z); rig.group.rotation.y = ry;
    const frameM = mat(frameColor, { roughness: 0.75 }), ridgeM = mat(ridgeColor, { roughness: 0.35, metalness: 0.6 });
    this.board = group(0, 0.42, 0.22, rig.spine); this.board.rotation.x = -0.22;                            // strapped to the chest, tipped up a little so both hands can rake down across it
    mesh(G.box(0.32, 0.5, 0.02), frameM, { parent: this.board });                                           // the wooden frame
    for (let i = 0; i < 7; i++) mesh(G.box(0.27, 0.035, 0.014), ridgeM, { y: -0.21 + i * 0.07, z: 0.015, parent: this.board });   // the corrugated ridges, proud of the frame face
    noInk(mesh(G.cyl(0.01, 0.01, 0.64, 6), frameM, { y: 0.34, z: -0.12, rx: -0.5, parent: this.board }));   // neck strap, running up and over the shoulder
    this.thimbleR = group(0, -0.03, 0, rig.hands[1]); mesh(G.torus(0.02, 0.009, 5, 8), ridgeM, { rx: PI / 2, parent: this.thimbleR });
    this.thimbleL = group(0, -0.03, 0, rig.hands[0]); mesh(G.torus(0.02, 0.009, 5, 8), ridgeM, { rx: PI / 2, parent: this.thimbleL });
    this.circle = game.physics.addCircle(this, x, z, 0.35);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig;
    rig.animate(0, false, dt, this.t);
    const beat = 0.22, cyc = beat * 2, ph = this.t % cyc, rTurn = ph < beat, local = (rTurn ? ph : ph - beat) / beat;
    const scrub = local < 0.6 ? sin(local / 0.6 * PI) : 0;
    const kR = rTurn ? scrub : 0, kL = rTurn ? 0 : scrub;
    if (!rig.gesture) {
      const R = rig.arms[1], L = rig.arms[0];
      R.sh.rotation.x = damp(R.sh.rotation.x, -1.3 + kR * 0.55, 15, dt); R.el.rotation.x = damp(R.el.rotation.x, -1.6, 12, dt); R.sh.rotation.z = damp(R.sh.rotation.z, -0.18, 9, dt);     // the scrubbing hand, raking down the ridges on its own beat
      L.sh.rotation.x = damp(L.sh.rotation.x, -1.3 + kL * 0.55, 15, dt); L.el.rotation.x = damp(L.el.rotation.x, -1.6, 12, dt); L.sh.rotation.z = damp(L.sh.rotation.z, 0.18, 9, dt);       // the other hand, raking on the alternate beat
      rig.spine.rotation.x = damp(rig.spine.rotation.x, 0.1 + (kR + kL) * 0.015, 6, dt);
      rig.head.rotation.x = damp(rig.head.rotation.x, 0.12, 6, dt);
    }
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- cat's cradle: a loop of string stretched between both raised hands, slowly bulging from a narrow "candles" figure into a wide diamond and back
class CatsCradle {
  // t0/cryT0 seed the sway clock and first cry countdown from a caller-supplied value instead of the shared
  // global rnd() sequence, the same escape hatch every sibling controller in this file carries.
  constructor(game, rig, { x, z, ry = 0, cries = null, cryIcon = '🧵', t0 = null, cryT0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.t = t0 ?? rnd() * 10; this.look = 0; this.lookW = 0;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    rig.group.position.set(x, game.physics.ground0(x, z), z); rig.group.rotation.y = ry;
    const stringM = mat(0xece4d0, { roughness: 0.75 });
    this.strands = [0, 1, 2, 3].map(() => { const g = group(0, 0, 0, game.world); noInk(mesh(G.cyl(0.0035, 0.0035, 1, 4), stringM, { rx: PI / 2, shadow: 'none', parent: g })); return g; });
    this.hL = V3(); this.hR = V3(); this.mid = V3(); this.top = V3(); this.bot = V3();
    this.circle = game.physics.addCircle(this, x, z, 0.35);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig, t = this.t;
    rig.animate(0, false, dt, t);
    if (!rig.gesture) for (const A of rig.arms) { A.sh.rotation.x = damp(A.sh.rotation.x, -1.3, 8, dt); A.el.rotation.x = damp(A.el.rotation.x, -1.25, 8, dt); A.sh.rotation.z = (A === rig.arms[0] ? 1 : -1) * 0.32; }   // both hands held up and apart, the loop stretched taut between them
    rig.hands[0].getWorldPosition(this.hL); rig.hands[1].getWorldPosition(this.hR);
    this.mid.copy(this.hL).lerp(this.hR, 0.5);
    const spread = sin(t * 0.35) * 0.5 + 0.5;   // 0..1, a slow reshape from a narrow "candles" figure into a wide diamond and back
    this.top.set(this.mid.x, this.mid.y + 0.04 + spread * 0.11, this.mid.z);
    this.bot.set(this.mid.x, this.mid.y - 0.04 - spread * 0.11, this.mid.z);
    const seg = (g, a, b) => { g.position.copy(a).lerp(b, 0.5); g.lookAt(b); g.scale.set(1, 1, max(0.01, a.distanceTo(b))); };
    seg(this.strands[0], this.hL, this.top); seg(this.strands[1], this.top, this.hR);
    seg(this.strands[2], this.hR, this.bot); seg(this.strands[3], this.bot, this.hL);
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- marionette: a cross-bar held overhead in both raised hands, two strings dropping to a small jointed wooden puppet that jigs below, legs kicking out in alternation and the whole little figure rocking side to side, never touching the ground. The puppet's own group origin sits exactly where the strings tie on (the shoulders), so rocking it never tugs the strings loose the way moving its feet would.
class Marionette {
  // t0/cryT0 seed the jig clock and first cry countdown from a caller-supplied value instead of the
  // shared global rnd() sequence, the same escape hatch every sibling controller in this file carries.
  constructor(game, rig, { x, z, ry = 0, puppetColor = 0xb5651d, hatColor = 0xc0392b, cries = null, cryIcon = '🎎', t0 = null, cryT0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.t = t0 ?? rnd() * 10; this.look = 0; this.lookW = 0;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    rig.group.position.set(x, game.physics.ground0(x, z), z); rig.group.rotation.y = ry;
    const barM = mat(0x3a2a1a, { roughness: 0.6 }), stringM = mat(0xdcd4bc, { roughness: 0.8 }), woodM = mat(puppetColor, { roughness: 0.6 }), hatM = mat(hatColor, { roughness: 0.55 });
    this.bar = group(0, 0.5, 0.22, rig.spine); this.bar.rotation.x = -0.25;
    mesh(G.cyl(0.012, 0.012, 0.38, 6), barM, { rz: PI / 2, parent: this.bar });                                 // the cross-bar, gripped at both ends
    const drop = 0.4, barX = 0.17, shX = 0.028;
    for (const s of [-1, 1]) {
      const dx = s * shX - s * barX, len = sqrt(dx * dx + drop * drop);
      const sg = group(s * (barX + shX) / 2, -drop / 2, 0, this.bar);
      sg.rotation.z = atan2(-dx, drop);   // leans from the wide bar end down to the puppet's own narrow shoulder
      noInk(mesh(G.cyl(0.0025, 0.0025, len, 4), stringM, { parent: sg }));
    }
    this.puppet = group(0, -drop, 0, this.bar);   // local origin = exactly where the strings tie on; everything below hangs from here
    mesh(G.capsule(0.032, 0.085, 8), woodM, { y: -0.06, parent: this.puppet });                                 // torso
    mesh(G.sphere(0.034, 8, 6), woodM, { y: 0.02, parent: this.puppet });                                       // head, right at the anchor
    mesh(G.cyl(0.036, 0.03, 0.02, 8), hatM, { y: 0.05, parent: this.puppet });                                  // a little painted hat
    this.legs = [-1, 1].map((s) => { const hip = group(s * 0.02, -0.13, 0, this.puppet); mesh(G.capsule(0.012, 0.085, 6), woodM, { y: -0.05, parent: hip }); return hip; });
    this.arms = [-1, 1].map((s) => { const sh = group(s * shX, -0.02, 0, this.puppet); mesh(G.capsule(0.01, 0.065, 6), woodM, { y: -0.035, parent: sh }); return sh; });
    this.circle = game.physics.addCircle(this, x, z, 0.4);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig, t = this.t;
    rig.animate(0, false, dt, t);
    if (!rig.gesture) for (const A of rig.arms) { A.sh.rotation.x = damp(A.sh.rotation.x, -1.55, 8, dt); A.el.rotation.x = damp(A.el.rotation.x, -0.25, 8, dt); A.sh.rotation.z = (A === rig.arms[0] ? 1 : -1) * 0.3; }   // both hands up, gripping the bar overhead
    for (let i = 0; i < 2; i++) { const s = i ? 1 : -1, kick = sin(t * 5.5 + i * PI); this.legs[i].rotation.x = max(0, kick) * 1.0; this.arms[i].rotation.z = s * (0.25 + max(0, -kick) * 0.4); }
    this.puppet.rotation.z = sin(t * 5.5) * 0.09;   // rocks around its own anchor, so the strings never need to stretch or slacken
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- jump-roper: a thin rod pivots through the hips like a propeller, hands loosely gripping its ends, and the whole body hops clear each time it sweeps underfoot
class JumpRoper {
  // t0/a0/cryT0 seed the hop clock, the rope's spin phase and the first cry countdown from a
  // caller-supplied value instead of the shared global rnd() sequence, the same escape hatch every
  // sibling controller in this file carries.
  constructor(game, rig, color, { x, z, ry = 0, speed = 3.2, cries = null, cryIcon = '➰', t0 = null, a0 = null, cryT0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.t = t0 ?? rnd() * 10; this.a = a0 ?? rnd() * PI; this.speed = speed;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    this.look = 0; this.lookW = 0;
    rig.group.position.set(x, game.physics.ground0(x, z), z); rig.group.rotation.y = ry;
    const k = rig.k, h = 0.85 * k;
    this.pivot = group(0, h, 0.14 * k, rig.group);
    mesh(G.cyl(0.012 * k, 0.012 * k, h * 2, 6), mat(color, { roughness: 0.6 }), { parent: this.pivot });
    for (const hand of rig.hands) mesh(G.cyl(0.03 * k, 0.03 * k, 0.1 * k, 6), mat(0x3a3a3a, { roughness: 0.7 }), { rz: PI / 2, parent: hand });   // a loose grip on the handles, held still rather than chasing the spinning rod
    this.circle = game.physics.addCircle(this, x, z, 0.35);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig;
    rig.animate(0, false, dt, this.t);
    this.a += dt * this.speed; this.pivot.rotation.x = this.a;
    // the rod is point-symmetric, so its "underfoot" pass repeats every half turn; hop clear right as it does
    const p = (this.a % PI) / PI, d = min(p, 1 - p), hop = smoothstep(0, 0.3, 0.3 - d);
    rig.group.position.y = this.game.physics.ground0(this.x, this.z) + hop * 0.22 * rig.k;
    if (!rig.gesture) for (const A of rig.arms) { A.sh.rotation.x = damp(A.sh.rotation.x, -0.5, 8, dt); A.el.rotation.x = damp(A.el.rotation.x, -0.9, 8, dt); A.sh.rotation.z = damp(A.sh.rotation.z, (A === rig.arms[0] ? 1 : -1) * 0.3, 8, dt); }
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- double dutch: two turners crank a pair of ropes egg-beater style (one rope half a turn behind the other, so they never clash), while a jumper stands between them and clears whichever rope is passing underfoot. Every solo `JumpRoper` in this file spins one self-held rod; this is the three-person schoolyard version nobody had built yet. The two ropes are each a bent two-segment line (hand -> a "belly" point that itself orbits a circle whose axis is the line between the two turners' hands, the same lerp/lookAt/scale trick `Tetherball`'s own rope and `KiteFlyer`'s own line already use, just done twice per rope) rather than one straight cylinder, so it genuinely bows down to the ground and arcs up overhead instead of just spinning in place. The hop timing reuses `JumpRoper`'s own point-symmetric formula unchanged: with the second rope's phase offset by exactly half a turn, "near the bottom of either rope's swing" collapses to the exact same `(a % PI) / PI` test `JumpRoper` already uses, so the jumper hops exactly as often as a double-dutch jumper actually must — twice as often as either turner's own arm completes a full crank.
class DoubleDutch {
  constructor(game, jumper, turnerA, turnerB, color, { x, z, ry = 0, gap = 2.6, speed = 2.6, cries = null, cryIcon = '🪢', t0 = null, a0 = null, cryT0 = null }) {
    this.game = game; this.x = x; this.z = z; this.t = t0 ?? rnd() * 10; this.a = a0 ?? rnd() * PI; this.speed = speed;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(5, 10)) : 0;
    const gy = game.physics.ground0(x, z);
    const side = [sin(ry), cos(ry)], fwd = [cos(ry), -sin(ry)];   // side: the axis between the two turners; fwd: the way the jumper faces, square across it
    this.rigs = [turnerA, turnerB];
    this.ctls = this.rigs.map((rig, i) => {
      const s = i ? 1 : -1, px = x + side[0] * s * (gap / 2), pz = z + side[1] * s * (gap / 2);
      rig.group.position.set(px, game.physics.ground0(px, pz), pz); rig.group.rotation.y = ry + (i ? PI : 0);   // the two turners face each other across the gap, same as Tetherball's pair
      const ctl = { game, rig, x: px, z: pz, look: 0, lookW: 0, circle: game.physics.addCircle(this, px, pz, 0.32) };
      greetable(game, ctl); return ctl;
    });
    this.jumper = jumper; jumper.group.position.set(x, gy, z); jumper.group.rotation.y = ry + PI / 2;   // square across the turner axis, the way a double-dutch jumper actually stands
    this.jctl = { game, rig: jumper, x, z, look: 0, lookW: 0, circle: game.physics.addCircle(this, x, z, 0.32) };
    greetable(game, this.jctl);
    this.rig = jumper;   // the one the scene-graph check walks; both turners were already `W.add()`-ed by the caller, same as every other multi-rig vignette in this file
    const avgK = (turnerA.k + turnerB.k) / 2;
    this.handH = 0.78 * avgK; this.fwd = fwd; this.R = this.handH * 0.92;
    // two fixed hand points per turner (one per rope, left handle and right handle never cross) — a deliberate cheat,
    // same one `Slinger`'s own pebble and `JumpRoper`'s own handles already lean on: nothing is actually tracked off
    // a hand bone, since the turners' own shoulders only crank through a small steady arc around this same spot anyway
    this.handPts = [0, 1].map((rk) => [0, 1].map((i) => {
      const s = i ? 1 : -1, lat = (rk ? 1 : -1) * 0.1 * avgK;
      return V3(x + side[0] * s * (gap / 2) + fwd[0] * lat, gy + this.handH, z + side[1] * s * (gap / 2) + fwd[1] * lat);
    }));
    this.belly = [V3(), V3()];
    this.ropes = [0, 1].map(() => ({ segA: group(0, 0, 0, game.world), segB: group(0, 0, 0, game.world) }));
    for (const { segA, segB } of this.ropes) { noInk(mesh(G.cyl(0.009, 0.009, 1, 4), mat(color, { roughness: 0.8 }), { rx: PI / 2, shadow: 'none', parent: segA })); noInk(mesh(G.cyl(0.009, 0.009, 1, 4), mat(color, { roughness: 0.8 }), { rx: PI / 2, shadow: 'none', parent: segB })); }
    for (const rig of [turnerA, turnerB]) for (const hand of rig.hands) mesh(G.cyl(0.025 * avgK, 0.025 * avgK, 0.07 * avgK, 6), mat(0x3a3a3a, { roughness: 0.7 }), { rz: PI / 2, parent: hand });   // a loose grip on each handle
  }
  update(dt) {
    this.t += dt; this.a += dt * this.speed;
    const gy = this.game.physics.ground0(this.x, this.z);
    this.rigs.forEach((rig, i) => {
      rig.animate(0, false, dt, this.t);
      if (!rig.gesture) for (let hi = 0; hi < rig.arms.length; hi++) {
        const A = rig.arms[hi], ph = this.a + hi * PI;   // each turner's two arms crank half a turn apart, same as the two ropes they drive
        A.sh.rotation.x = -0.85 + sin(ph) * 0.55; A.sh.rotation.z = (hi ? -1 : 1) * (0.22 + cos(ph) * 0.14); A.el.rotation.x = -0.4 - max(0, sin(ph)) * 0.45;
      }
      Wanderer.prototype.lookAtCat.call(this.ctls[i], dt);
    });
    const jumper = this.jumper; jumper.animate(0, false, dt, this.t);
    const p = (this.a % PI) / PI, d = min(p, 1 - p), hop = smoothstep(0, 0.32, 0.32 - d);   // JumpRoper's own point-symmetric hop test, unchanged
    jumper.group.position.y = gy + hop * 0.2 * jumper.k;
    if (!jumper.gesture) for (const A of jumper.arms) { A.sh.rotation.x = damp(A.sh.rotation.x, -0.25, 8, dt); A.el.rotation.x = damp(A.el.rotation.x, -0.5, 8, dt); }
    Wanderer.prototype.lookAtCat.call(this.jctl, dt);
    for (let rk = 0; rk < 2; rk++) {   // the second rope trails the first by half a turn, so a rope is always passing but never both at once
      const ang = this.a + rk * PI, up = cos(ang), out = sin(ang);
      const mid0 = this.handPts[rk][0], mid1 = this.handPts[rk][1];
      this.belly[rk].set((mid0.x + mid1.x) / 2 + this.fwd[0] * out * this.R, gy + this.handH + up * this.R, (mid0.z + mid1.z) / 2 + this.fwd[1] * out * this.R);
      const { segA, segB } = this.ropes[rk];
      segA.position.copy(mid0).lerp(this.belly[rk], 0.5); segA.lookAt(this.belly[rk]); segA.scale.set(1, 1, max(0.01, mid0.distanceTo(this.belly[rk])));
      segB.position.copy(this.belly[rk]).lerp(mid1, 0.5); segB.lookAt(mid1); segB.scale.set(1, 1, max(0.01, this.belly[rk].distanceTo(mid1)));
    }
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- hula-hooper: stands put, a ring circling the waist on a tilt that precesses, hips chasing it round
class HulaHooper {
  constructor(game, rig, color, { x, z, ry = 0, cries = null, cryIcon = '⭕', t0 = null, cryT0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.t = t0 ?? rnd() * 10;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    this.look = 0; this.lookW = 0;
    rig.group.position.set(x, game.physics.ground0(x, z), z); rig.group.rotation.y = ry;
    const k = rig.k;
    this.hoop = group(0, 0.92 * k, 0, rig.body);
    mesh(G.torus(0.27 * k, 0.017 * k, 8, 24), mat(color, { roughness: 0.4 }), { parent: this.hoop });
    this.circle = game.physics.addCircle(this, x, z, 0.35);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig;
    rig.animate(0, false, dt, this.t);
    // the ring stays tilted off the horizontal and that tilt swings round (a conical pendulum), while
    // the hips trace the same small circle a beat behind it, and the arms come out a little for balance
    const spin = this.t * 2.3;
    this.hoop.rotation.set(1.15 + sin(spin) * 0.22, spin, cos(spin) * 0.22);
    const k = rig.k;
    rig.body.position.x = sin(spin) * 0.03 * k; rig.body.position.z = (cos(spin) - 1) * 0.015 * k;
    if (!rig.gesture) for (const A of rig.arms) { A.sh.rotation.x = damp(A.sh.rotation.x, -0.15, 8, dt); A.el.rotation.x = damp(A.el.rotation.x, -0.3, 8, dt); A.sh.rotation.z = damp(A.sh.rotation.z, (A === rig.arms[0] ? 1 : -1) * 0.4, 8, dt); }
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- frisbee player: a flat disc leaves the palm, rises on a spin, hangs a beat at the top, then drops straight back into the hand
class FrisbeePlayer {
  constructor(game, rig, color, { x, z, ry = 0, cries = null, cryIcon = '🥏', t0 = null, cryT0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.t = t0 ?? rnd() * 10;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    this.look = 0; this.lookW = 0;
    rig.group.position.set(x, game.physics.ground0(x, z), z); rig.group.rotation.y = ry;
    const k = rig.k, hand = rig.hands[1];
    this.disc = group(0, 0, 0, hand);
    mesh(G.cyl(0.11 * k, 0.11 * k, 0.018 * k, 20), mat(color, { roughness: 0.4 }), { parent: this.disc });
    mesh(G.cyl(0.085 * k, 0.085 * k, 0.006 * k, 20), mat(0xf7f3ec, { roughness: 0.6 }), { y: 0.011 * k, parent: this.disc });   // a pale cap on top, so the spin reads even at the peak
    this.circle = game.physics.addCircle(this, x, z, 0.35);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig, k = rig.k;
    rig.animate(0, false, dt, this.t);
    // rise, a brief hang at the top (the float), drop back into the palm — eased both ways so it never snaps
    const cyc = 1.6, hover = 0.12, ph = (this.t % cyc) / cyc;
    let p; if (ph < 0.42) p = ph / 0.42; else if (ph < 0.42 + hover) p = 1; else p = 1 - (ph - 0.42 - hover) / (1 - 0.42 - hover);
    p = p * p * (3 - 2 * p);
    this.disc.position.y = p * 0.55 * k;
    this.disc.rotation.y += dt * (3 + p * 16);
    if (!rig.gesture) { const A = rig.arms[1]; A.sh.rotation.x = damp(A.sh.rotation.x, -0.7 + p * 0.55, 9, dt); A.el.rotation.x = damp(A.el.rotation.x, -0.5 - p * 0.3, 9, dt); A.sh.rotation.z = -0.2; }
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- stone skipper: a flat stone leaves the hand low and sidearm, skips the water three times at shrinking height and distance, then sinks — same `from`/`to`/lerp-with-a-sine-arc` ball idiom `SnowballFight` already uses, just one stone and one thrower instead of two kids trading volleys
class StoneSkipper {
  constructor(game, rig, { x, z, ry = 0, cries = null, cryIcon = '🪨', t0 = null, cryT0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.ry = ry; this.t = t0 ?? rnd() * 10;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    this.look = 0; this.lookW = 0;
    rig.group.position.set(x, game.physics.ground0(x, z), z); rig.group.rotation.y = ry;
    this.fx = sin(ry); this.fz = cos(ry);
    this.stone = mesh(G.cyl(0.07, 0.06, 0.02, 8), mat(0x8c8a7e, { roughness: 0.85 }));
    this.stone.scale.z = 1.3; this.stone.visible = false; this.stone.rotation.y = ry; game.world.add(this.stone);
    this.hop = -1; this.hopT = 0; this.hopDur = 0.3; this.hopHeight = 0; this.wait = rnd.range(1.5, 3);
    this.from = V3(); this.to = V3();
    this.circle = game.physics.addCircle(this, x, z, 0.4);
    greetable(game, this);
  }
  startHop(i) {
    const k = this.rig.k, dists = [2.6, 1.7, 1.1], heights = [0.5, 0.26, 0.12], durs = [0.42, 0.32, 0.24];
    let prevDist = 0.35; for (let j = 0; j < i; j++) prevDist += dists[j];
    const dist = prevDist + dists[i];
    this.from.set(this.x + this.fx * prevDist, i === 0 ? 0.92 * k : 0, this.z + this.fz * prevDist);
    this.to.set(this.x + this.fx * dist, 0, this.z + this.fz * dist);
    this.hopHeight = heights[i]; this.hopDur = durs[i]; this.hopT = 0; this.hop = i; this.stone.visible = true;
  }
  update(dt) {
    this.t += dt; const rig = this.rig;
    rig.animate(0, false, dt, this.t);
    if (this.hop < 0) {
      this.wait -= dt; const windup = this.wait < 0.6;
      if (!rig.gesture) { const A = rig.arms[1]; A.sh.rotation.x = damp(A.sh.rotation.x, windup ? -1.35 : -0.25, windup ? 6 : 10, dt); A.sh.rotation.z = damp(A.sh.rotation.z, windup ? 0.5 : 0.1, 8, dt); A.el.rotation.x = damp(A.el.rotation.x, windup ? -0.3 : -0.15, 8, dt); }
      if (this.wait <= 0) this.startHop(0);
    } else {
      this.hopT += dt; const u = min(1, this.hopT / this.hopDur);
      this.stone.position.copy(this.from).lerp(this.to, u); this.stone.position.y += sin(u * PI) * this.hopHeight;
      this.stone.rotation.x += dt * 10;
      if (!rig.gesture) { const A = rig.arms[1]; A.sh.rotation.x = damp(A.sh.rotation.x, 0.15, 20, dt); A.sh.rotation.z = damp(A.sh.rotation.z, -0.1, 14, dt); A.el.rotation.x = damp(A.el.rotation.x, -0.1, 14, dt); }
      if (u >= 1) {
        this.game.fx.emit(this.to.x, 0.03, this.to.z, { count: 7, colors: [0xdff3ff, 0xffffff], speed: 1.1, up: 0.7, life: 0.5, gravity: 4 });
        if (this.hop < 2) { SFX.bounce(); this.startHop(this.hop + 1); } else { SFX.click(); this.stone.visible = false; this.hop = -1; this.wait = rnd.range(2, 3.4); }
      }
    }
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- paper plane kid: folds and flings a paper dart on a sidearm throw, same `from`/`to`/lerp-with-a-sine-arc` idiom `StoneSkipper` already uses, just one long gliding arc instead of three shrinking hops, and landing on open grass rather than water — it tumbles to a stop and is folded away rather than sinking
class PaperPlaneKid {
  constructor(game, rig, { x, z, ry = 0, cries = null, cryIcon = '🛩️', t0 = null, cryT0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.ry = ry; this.t = t0 ?? rnd() * 10;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    this.look = 0; this.lookW = 0;
    rig.group.position.set(x, game.physics.ground0(x, z), z); rig.group.rotation.y = ry;
    this.fx = sin(ry); this.fz = cos(ry);
    const paperM = mat(0xf2ead6, { roughness: 0.85 });
    this.plane = mesh(G.cone(0.1, 0.018, 4), paperM);   // a tiny flattened 4-sided pyramid reads as a folded paper dart: a diamond in plan, stretched long nose-to-tail
    this.plane.scale.z = 3.1; this.plane.visible = false; this.plane.rotation.y = ry; game.world.add(this.plane);
    this.flying = false; this.flightT = 0; this.flightDur = 1.05; this.dist = 3.0; this.height = 1.15; this.wait = rnd.range(1.6, 3.2);
    this.from = V3(); this.to = V3();
    this.circle = game.physics.addCircle(this, x, z, 0.4);
    greetable(game, this);
  }
  throwPlane() {
    const k = this.rig.k;
    this.from.set(this.x + this.fx * 0.3, 0.9 * k, this.z + this.fz * 0.3);
    this.to.set(this.x + this.fx * this.dist, 0.05, this.z + this.fz * this.dist);
    this.flightT = 0; this.flying = true; this.plane.visible = true;
  }
  update(dt) {
    this.t += dt; const rig = this.rig;
    rig.animate(0, false, dt, this.t);
    if (!this.flying) {
      this.wait -= dt; const windup = this.wait < 0.6;
      if (!rig.gesture) { const A = rig.arms[1]; A.sh.rotation.x = damp(A.sh.rotation.x, windup ? -1.5 : -0.2, windup ? 6 : 10, dt); A.sh.rotation.z = damp(A.sh.rotation.z, windup ? 0.4 : 0.1, 8, dt); A.el.rotation.x = damp(A.el.rotation.x, windup ? -0.25 : -0.15, 8, dt); }
      if (this.wait <= 0) { SFX.rustle(); this.throwPlane(); }
    } else {
      this.flightT += dt; const u = min(1, this.flightT / this.flightDur);
      this.plane.position.copy(this.from).lerp(this.to, u); this.plane.position.y += sin(u * PI) * this.height;
      this.plane.rotation.z = sin(u * PI * 3 + this.t * 2) * 0.18;   // a gentle bank wobble on the glide
      this.plane.rotation.x = -0.25 + u * 0.4;   // nose up on the climb, levelling out toward landing
      if (!rig.gesture) { const A = rig.arms[1]; A.sh.rotation.x = damp(A.sh.rotation.x, 0.1, 20, dt); A.sh.rotation.z = damp(A.sh.rotation.z, -0.1, 14, dt); A.el.rotation.x = damp(A.el.rotation.x, -0.1, 14, dt); }
      if (u >= 1) {
        this.game.fx.emit(this.to.x, 0.04, this.to.z, { count: 6, colors: [0xf2ead6, 0xffffff], speed: 0.8, up: 0.5, life: 0.5, gravity: 3 });
        SFX.rustle(); this.plane.visible = false; this.flying = false; this.wait = rnd.range(2.2, 3.6);
      }
    }
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- card sharp: a loose fan of spare cards held flat in one hand, never touched again; the same overhand wind-up `StoneSkipper` and `PaperPlaneKid` already use, flicking a single card straight up off the other palm instead of out — it spins through the air and drops back into that same open hand, caught clean every time
class CardSharp {
  constructor(game, rig, { x, z, ry = 0, cries = null, cryIcon = '🃏', t0 = null, cryT0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.ry = ry; this.t = t0 ?? rnd() * 10;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    this.look = 0; this.lookW = 0;
    rig.group.position.set(x, game.physics.ground0(x, z), z); rig.group.rotation.y = ry;
    const backM = mat(0xb5243a, { roughness: 0.6 }), faceM = mat(0xf0e9d8, { roughness: 0.8 });
    const fan = rig.hands[0];   // the held fan: three spare cards, fixed flat in the off-hand for good
    for (let i = 0; i < 3; i++) mesh(G.box(0.085, 0.003, 0.125), i === 1 ? faceM : backM, { y: 0.02, z: 0.03, rz: -0.26 + i * 0.26, parent: fan });
    this.card = mesh(G.box(0.085, 0.003, 0.125), backM); game.world.add(this.card);   // the one card that actually flies
    this.state = 'hold'; this.tossT = 0; this.tossDur = 0.8; this.wait = rnd.range(1.6, 3.2);
    this.hand = V3(); this.from = V3(); this.spin = rnd.range(9, 14) * (rnd.chance(0.5) ? 1 : -1);
    this.circle = game.physics.addCircle(this, x, z, 0.35);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig;
    rig.animate(0, false, dt, this.t);
    rig.hands[1].getWorldPosition(this.hand);
    if (this.state === 'hold') {
      this.wait -= dt; const windup = this.wait < 0.45;
      if (!rig.gesture) { const A = rig.arms[1]; A.sh.rotation.x = damp(A.sh.rotation.x, windup ? -1.4 : -0.85, windup ? 7 : 9, dt); A.el.rotation.x = damp(A.el.rotation.x, -1.0, 9, dt); A.sh.rotation.z = damp(A.sh.rotation.z, -0.2, 8, dt); }
      this.card.position.copy(this.hand); this.card.position.y += 0.03;
      this.card.rotation.set(-PI / 2 + sin(this.t * 2) * 0.05, this.t * 0.4, 0);
      if (this.wait <= 0) { SFX.rustle(); this.state = 'toss'; this.tossT = 0; this.from.copy(this.hand); }
    } else {
      this.tossT += dt; const u = min(1, this.tossT / this.tossDur);
      this.card.position.set(this.from.x, this.from.y + sin(u * PI) * 1.05, this.from.z);
      this.card.rotation.x += dt * this.spin; this.card.rotation.z += dt * this.spin * 0.6;
      if (!rig.gesture) { const A = rig.arms[1]; A.sh.rotation.x = damp(A.sh.rotation.x, -0.5, 12, dt); A.el.rotation.x = damp(A.el.rotation.x, -0.5, 12, dt); A.sh.rotation.z = damp(A.sh.rotation.z, 0, 10, dt); }
      if (u >= 1) { SFX.click(); this.state = 'hold'; this.wait = rnd.range(2.6, 4.2); }
    }
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- top spinner: winds up with the same overhand pull `StoneSkipper` and `PaperPlaneKid` already use, then flings a wooden top straight down instead of forward — it spins fast underfoot, the wobble widening as it loses speed, until it keels over and lies still for a beat before the whole cycle starts again
class TopSpinner {
  // `rand` lets a caller hand in its own world-local seeded `r()` for the spin/wait clocks and the
  // standing rig's own idle gestures (passed on to `rig.animate` below), the same spare-the-sequence
  // trick `Boxer`/`PlateSpinner`/`BalloonTwister` already take — every existing call site (Candy Land,
  // Robot City, Victorian) that leaves it unset draws off the shared `rnd()` instead, unchanged.
  constructor(game, rig, { x, z, ry = 0, hues = [0xd62839, 0xf7f3ec], cries = null, cryIcon = '🌀', t0 = null, cryT0 = null, rand = rnd }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.ry = ry; this.rand = rand; this.t = t0 ?? rand() * 10;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rand.range(4, 9)) : 0;
    this.look = 0; this.lookW = 0;
    rig.group.position.set(x, game.physics.ground0(x, z), z); rig.group.rotation.y = ry;
    this.fx = sin(ry); this.fz = cos(ry);
    this.top = group(x + this.fx * 0.55, 0, z + this.fz * 0.55, game.world);
    mesh(G.cyl(0.095, 0.004, 0.16, 12), mat(hues[0], { roughness: 0.4 }), { y: 0.08, parent: this.top });   // the body, wide shoulder tapering to the point on the ground
    mesh(G.cyl(0.097, 0.097, 0.025, 12), mat(hues[1], { roughness: 0.5 }), { y: 0.148, parent: this.top });   // a pale band round the crown
    mesh(G.cyl(0.012, 0.012, 0.03, 6), mat(0x3a3a3a, { roughness: 0.6, metalness: 0.3 }), { y: 0.175, parent: this.top });   // the steel peg on top
    this.top.visible = false;
    this.spinning = false; this.spinT = 0; this.spinDur = rand.range(3.4, 4.2); this.toppled = 0; this.wait = rand.range(1.2, 2.2);
    this.circle = game.physics.addCircle(this, x, z, 0.35);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig, rand = this.rand;
    rig.animate(0, false, dt, this.t, rand);
    if (!this.spinning && this.toppled <= 0) {
      this.wait -= dt; const windup = this.wait < 0.7;
      if (!rig.gesture) { const A = rig.arms[1]; A.sh.rotation.x = damp(A.sh.rotation.x, windup ? -1.5 : -0.3, windup ? 7 : 10, dt); A.sh.rotation.z = damp(A.sh.rotation.z, windup ? 0.15 : 0.1, 8, dt); A.el.rotation.x = damp(A.el.rotation.x, windup ? -1.5 : -0.2, 8, dt); }
      if (this.wait <= 0) { SFX.click(); this.spinning = true; this.spinT = 0; this.top.visible = true; this.top.rotation.set(0, 0, 0); this.top.position.y = 0; }
    } else if (this.spinning) {
      this.spinT += dt; const u = min(1, this.spinT / this.spinDur);
      const speed = (1 - u) * (1 - u) * 46 + 1.2;   // fast at first, trailing off to a lazy wobble
      this.top.rotation.y += dt * speed;
      const lean = u * u * 0.5;   // the wobble widens as the spin loses speed
      this.top.rotation.x = sin(this.t * 9) * lean; this.top.rotation.z = cos(this.t * 9) * lean;
      this.top.position.y = sin(this.t * 18) * lean * 0.03;
      if (!rig.gesture) { const A = rig.arms[1]; A.sh.rotation.x = damp(A.sh.rotation.x, -0.1, 10, dt); A.sh.rotation.z = damp(A.sh.rotation.z, 0, 8, dt); A.el.rotation.x = damp(A.el.rotation.x, -0.15, 8, dt); }
      if (u >= 1) { SFX.thunk(); this.top.rotation.set(0, 0, PI / 2); this.top.position.y = 0.09; this.spinning = false; this.toppled = 1.3; }
    } else {
      this.toppled -= dt;
      if (this.toppled <= 0) { this.top.visible = false; this.wait = rand.range(1.6, 2.6); this.spinDur = rand.range(3.4, 4.2); }
    }
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rand.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rand.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- marble shooter: a kid kneeling behind a chalk ring scattered with marbles, knuckling down and flicking a taw at it on a cycle — aim (a held marble pinned under the thumb, low to the ground), a quick knuckle-snap, then the taw rolls into the ring, knocks and sits a moment before vanishing back into the waiting hand for the next shot. Same kneeling pose `Kneeler`/`Conkers`/`CatsCradle` already use (shins flat, hips low); the state machine (aim → flick → roll → settle → aim) is `TopSpinner`'s wind-up/release/wobble-out shape with a travelling payload instead of a spinning one, and the reset is the same vanish-and-reappear `WindupRobot` and `SnowballRoller` both use for theirs.
class MarbleShooter {
  constructor(game, rig, { x, z, ry = 0, ringR = 0.55, hues = [0x2a6fb0, 0x2e9e6e, 0xc23b3b, 0xd9b86a, 0xece4d0], cries = null, cryIcon = '🔵', t0 = null, cryT0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.ry = ry; this.t = t0 ?? rnd() * 10;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    rig.group.rotation.y = ry;
    rig.group.position.set(x, game.physics.ground0(x, z) - 0.4 * rig.k + 0.05, z);   // shins flat on the ground, same kneel as `Kneeler`
    const fx = sin(ry), fz = cos(ry);
    this.ringX = x + fx * (ringR + 0.35); this.ringZ = z + fz * (ringR + 0.35);   // the ring sits out in front, past the kid's own knees
    const y0 = game.physics.ground0(this.ringX, this.ringZ);
    noInk(mesh(G.torus(ringR, 0.012, 5, 28), mat(0xe8e4d8, { roughness: 0.9 }), { y: y0 + 0.004, rx: PI / 2, shadow: 'none', parent: game.world, x: this.ringX, z: this.ringZ }));   // the chalk circle
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU + rnd() * 0.6, rr = ringR * rnd.range(0.2, 0.75);
      mesh(G.sphere(0.028, 8, 7), mat(hues[i % hues.length], { roughness: 0.3, metalness: 0.1 }), { x: this.ringX + cos(a) * rr, y: y0 + 0.028, z: this.ringZ + sin(a) * rr, parent: game.world });
    }   // the ante: marbles already sitting in the ring, waiting to be knocked out
    const taw0 = mat(0xf7f3ec, { roughness: 0.2, metalness: 0.15 });
    this.held = mesh(G.sphere(0.03, 8, 7), taw0, { y: -0.02, z: 0.06, parent: rig.hands[1] });   // the taw, pinned under the thumb while aiming
    this.taw = group(this.ringX, y0 + 0.03, this.ringZ, game.world);
    mesh(G.sphere(0.03, 8, 7), taw0, { parent: this.taw });
    this.taw.visible = false;
    this.fromX = x + fx * 0.3; this.fromZ = z + fz * 0.3;   // where the taw's flick starts, just past the kneeling kid's own hand
    this.state = 'aim'; this.timer = rnd.range(1.0, 1.8); this.rollT = 0; this.rollDur = 0.5;
    this.circle = game.physics.addCircle(this, x, z, 0.35);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig;
    rig.animate(0, false, dt, this.t);
    for (const L of rig.legs) { L.hip.rotation.x = damp(L.hip.rotation.x, -0.05, 6, dt); L.knee.rotation.x = PI / 2 + 0.05; L.ankle.rotation.x = 0.9; }
    rig.spine.rotation.x = damp(rig.spine.rotation.x, 0.4, 6, dt); rig.body.position.y = 0;
    rig.head.rotation.x = damp(rig.head.rotation.x, 0.3, 6, dt);
    if (!rig.gesture) {
      const off = rig.arms[0], shoot = rig.arms[1];   // off-hand steadies low, the shooting hand does the work
      off.sh.rotation.x = damp(off.sh.rotation.x, -0.75, 10, dt); off.sh.rotation.z = 0.3; off.el.rotation.x = damp(off.el.rotation.x, -0.65, 10, dt);
      if (this.state === 'aim') {
        this.timer -= dt; const windup = this.timer < 0.5;
        shoot.sh.rotation.x = damp(shoot.sh.rotation.x, windup ? -0.95 : -0.75, windup ? 9 : 10, dt); shoot.sh.rotation.z = -0.3;
        shoot.el.rotation.x = damp(shoot.el.rotation.x, windup ? -0.35 : -0.6, 9, dt);
        if (this.timer <= 0) { SFX.click(); this.state = 'flick'; this.timer = 0.12; this.held.visible = false; this.taw.visible = true; this.taw.position.set(this.fromX, this.taw.position.y, this.fromZ); this.rollT = 0; }
      } else if (this.state === 'flick') {
        this.timer -= dt; shoot.sh.rotation.x = damp(shoot.sh.rotation.x, -0.4, 22, dt); shoot.el.rotation.x = damp(shoot.el.rotation.x, -0.2, 22, dt);
        if (this.timer <= 0) { this.state = 'roll'; this.rollT = 0; }
      } else if (this.state === 'roll') {
        this.rollT = min(this.rollDur, this.rollT + dt); const u = this.rollT / this.rollDur, e = 1 - (1 - u) * (1 - u);
        this.taw.position.x = lerp(this.fromX, this.ringX, e); this.taw.position.z = lerp(this.fromZ, this.ringZ, e);
        this.taw.rotation.x += dt * 14 * (1 - u);
        shoot.sh.rotation.x = damp(shoot.sh.rotation.x, -0.75, 6, dt); shoot.el.rotation.x = damp(shoot.el.rotation.x, -0.65, 6, dt);
        if (this.rollT >= this.rollDur) { SFX.thunk(); this.state = 'settle'; this.timer = rnd.range(0.9, 1.5); }
      } else {   // settle: the taw sits in the ring a moment, then vanishes back to the waiting hand for the next shot
        this.timer -= dt;
        if (this.timer <= 0) { this.taw.visible = false; this.held.visible = true; this.state = 'aim'; this.timer = rnd.range(1.4, 2.2); }
      }
    }
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- cup-and-ball: a little wooden cup on a stick handle, tethered by a string to a ball that sits in it at rest. One flick of the
// wrist sends the ball swinging up above the cup and back down; most times it drops straight back in (a bright clack, held a beat before the next flick), but every so often it swings past the
// rim and dangles below the hand for a moment, swaying itself out before trying again. Held in one hand like `YoYoer`/`BubbleBlower`, but the payload travels an up-and-over arc rather than a
// straight drop, and whether a given flick lands is decided once per cycle rather than animated from a fixed shape — the same per-attempt coin flip `MarbleShooter`'s own settle state doesn't need
// because it never misses.
class CupAndBall {
  constructor(game, rig, { x, z, ry = 0, cupColor = 0x8a5a2e, ballColor = 0xe3cf9c, cries = null, cryIcon = '🥤', t0 = null, cryT0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.t = t0 ?? rnd() * 10;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    this.look = 0; this.lookW = 0;
    rig.group.position.set(x, game.physics.ground0(x, z), z); rig.group.rotation.y = ry;
    const hand = rig.hands[1];
    this.toy = group(0, 0, 0, hand);
    mesh(G.cyl(0.007, 0.007, 0.14, 6), mat(0x6b4a2a, { roughness: 0.7 }), { y: -0.07, parent: this.toy });              // the handle, gripped in the fist
    mesh(G.cyl(0.05, 0.025, 0.08, 10), mat(cupColor, { roughness: 0.6 }), { y: 0.04, parent: this.toy });                // the cup, narrow base flaring to a wide open top
    this.string = mesh(G.cyl(0.003, 0.003, 1, 4), mat(0xe8e2d0, { roughness: 0.9 }), { parent: this.toy });
    this.ball = mesh(G.sphere(0.034, 8, 7), mat(ballColor, { roughness: 0.4 }), { y: 0.06, parent: this.toy });
    this.cyc = 1.5; this.cycleN = -1; this.hit = true; this.caught = false;
    this.circle = game.physics.addCircle(this, x, z, 0.35);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig;
    rig.animate(0, false, dt, this.t);
    const n = floor(this.t / this.cyc);
    if (n !== this.cycleN) { this.cycleN = n; this.hit = rnd() < 0.72; this.caught = false; }
    const ph = (this.t % this.cyc) / this.cyc;
    let y = 0.06, sway = 0;
    if (ph < 0.55) {
      const u = ph / 0.55;
      y = 0.06 + sin(u * PI) * 0.44;   // swings up above the cup and back down to meet the rim
      if (u >= 1 && this.hit && !this.caught) { this.caught = true; SFX.click(); }
    } else if (!this.hit) {
      const u = (ph - 0.55) / 0.45;
      y = 0.06 - sin(min(u, 1) * PI) * 0.16 * (1 - u * 0.5);   // swings on past the rim and dangles, dying away
      sway = sin(u * TAU * 2.1) * 0.045 * (1 - u);
    }
    this.ball.position.set(sway, y, 0);
    this.string.position.set(sway * 0.5, y * 0.5, 0); this.string.scale.y = max(0.02, abs(y));
    if (!rig.gesture) {
      const A = rig.arms[1], flick = ph < 0.55 ? sin(min(ph / 0.55, 1) * PI) : 0;
      A.sh.rotation.x = damp(A.sh.rotation.x, -0.5 - flick * 0.35, 9, dt); A.el.rotation.x = damp(A.el.rotation.x, -0.95 + flick * 0.3, 9, dt); A.sh.rotation.z = -0.2;
    }
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- jacks: kneeling on the ground with shins flat, the same kneel `MarbleShooter`/`Kneeler` already use, a kid bounces a small rubber
// ball up from one palm while the other hand darts down to snatch a jack off the ground in front of her knees before the ball falls back — six scattered jacks (`G.gem()`, the same faceted octahedron
// `60-props.js` already uses for a cut gem, scaled down small) vanish one at a time into a little pile at her side as the bounce-and-grab cycle repeats. Once the pile holds all six the whole lot
// teleports back out to the scatter for another go — the same vanish-and-reappear reset `WindupRobot`'s own spring-wound toy and `SnowballRoller`'s own ball already use, since a round of jacks here
// never actually finishes any more than a game of `ThumbWar` ever gets won.
class Jacks {
  /** `rand` lets a caller hand in its own world-local seeded `r()` instead of the shared global `rnd()` sequence
   * for the scatter, the shuffle and the pose/cry clocks — the same spare-the-sequence trick `SnowballRoller` and
   * `WindupRobot` already use for their own seeds, just covering every draw this controller makes rather than only
   * the first one, so planting it costs nothing on the shared sequence when a caller cares to pass one. Every
   * existing call site leaves it unset and keeps drawing from the shared `rnd()`, unchanged. */
  constructor(game, rig, { x, z, ry = 0, spread = 0.3, jackColor = 0xc7ccd2, ballColor = 0xd9342c, cries = null, cryIcon = '🔴', t0 = null, cryT0 = null, rand = rnd }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.rand = rand; this.t = t0 ?? rand() * 10;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rand.range(4, 9)) : 0;
    this.look = 0; this.lookW = 0;
    rig.group.rotation.y = ry;
    rig.group.position.set(x, game.physics.ground0(x, z) - 0.4 * rig.k + 0.05, z);   // shins flat on the ground, same kneel as `MarbleShooter`/`Kneeler`
    const fx = sin(ry), fz = cos(ry);
    this.scatterX = x + fx * 0.5; this.scatterZ = z + fz * 0.5;   // the jacks lie just past the kneeling kid's own knees
    this.pileX = x + fx * 0.18 + cos(ry) * 0.4; this.pileZ = z + fz * 0.18 - sin(ry) * 0.4;   // the won pile sits off to one side, closer in
    const y0 = game.physics.ground0(this.scatterX, this.scatterZ);
    const jackMat = mat(jackColor, { roughness: 0.3, metalness: 0.6 });
    this.jacks = []; this.order = [0, 1, 2, 3, 4, 5];
    for (let i = this.order.length - 1; i > 0; i--) { const j = floor(rand() * (i + 1)); [this.order[i], this.order[j]] = [this.order[j], this.order[i]]; }   // the pick-up order, shuffled once
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + rand() * 0.5, rr = spread * rand.range(0.35, 1);
      const sx = this.scatterX + cos(a) * rr, sz = this.scatterZ + sin(a) * rr;
      const m = mesh(G.gem(), jackMat, { x: sx, y: y0 + 0.025, z: sz, sx: 0.045, sy: 0.06, sz: 0.045, parent: game.world });
      this.jacks.push({ mesh: m, sx, sz, sy: y0 + 0.025 });
    }
    this.collected = 0;
    this.toy = group(0, 0, 0, rig.hands[1]);   // the ball, held at rest in the tossing hand
    this.ball = mesh(G.sphere(0.038, 8, 7), mat(ballColor, { roughness: 0.4 }), { y: 0.05, parent: this.toy });
    this.cyc = 1.3; this.cycleN = -1;
    this.circle = game.physics.addCircle(this, x, z, 0.45);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig;
    rig.animate(0, false, dt, this.t);
    for (const L of rig.legs) { L.hip.rotation.x = damp(L.hip.rotation.x, -0.05, 6, dt); L.knee.rotation.x = PI / 2 + 0.05; L.ankle.rotation.x = 0.9; }
    rig.spine.rotation.x = damp(rig.spine.rotation.x, 0.35, 6, dt); rig.body.position.y = 0;
    rig.head.rotation.x = damp(rig.head.rotation.x, 0.3, 6, dt);
    const n = floor(this.t / this.cyc);
    if (n !== this.cycleN) {
      this.cycleN = n;
      if (this.collected < 6) {
        const j = this.jacks[this.order[this.collected]], row = this.collected;
        j.mesh.position.set(this.pileX, j.sy + 0.05 + row * 0.045, this.pileZ);   // scooped up, stacked onto the growing pile
        this.collected++; SFX.click();
      } else {
        for (const j of this.jacks) j.mesh.position.set(j.sx, j.sy, j.sz);   // the pile's full: vanish-and-reappear back out to the scatter for another go
        this.collected = 0;
      }
    }
    const ph = (this.t % this.cyc) / this.cyc, arc = sin(min(ph, 1) * PI);
    this.ball.position.y = 0.05 + arc * 0.4;
    if (!rig.gesture) {
      const toss = rig.arms[1], sweep = rig.arms[0];
      toss.sh.rotation.x = damp(toss.sh.rotation.x, -0.6 - arc * 0.25, 10, dt); toss.el.rotation.x = damp(toss.el.rotation.x, -1.3 + arc * 0.2, 10, dt); toss.sh.rotation.z = 0.15;
      const grab = ph > 0.25 && ph < 0.55 ? sin((ph - 0.25) / 0.3 * PI) : 0;   // darts down toward the scatter while the ball's up, back before it lands
      sweep.sh.rotation.x = damp(sweep.sh.rotation.x, -0.3 - grab * 0.65, 14, dt); sweep.el.rotation.x = damp(sweep.el.rotation.x, -0.5 - grab * 0.5, 14, dt); sweep.sh.rotation.z = -0.25;
    }
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = this.rand.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + this.rand.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- windup robot: a kid stands still at the start of a short track, winding a key on a little tin robot's back; let go, and it marches off in stiff, two-beat clockwork steps — rocking hard side to side rather than striding — until the spring runs out partway along, where it rocks to a stop and keels over on its face. After a pause it pops back upright at the kid's feet for another wind — same build-release-run-down-reset shape as `TopSpinner`'s own spin, but travelling a straight line instead of staying put, and resetting with a vanish-and-reappear (the same trick `SnowballRoller` uses for its own ball) rather than a visible walk back.
class WindupRobot {
  constructor(game, rig, { x, z, ry = 0, dist = 1.6, hue = 0xc0392b, cries = null, cryIcon = '🤖', t0 = null, windT0 = null, cryT0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.ry = ry; this.t = t0 ?? rnd() * 10;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    this.look = 0; this.lookW = 0;
    rig.group.position.set(x, game.physics.ground0(x, z), z); rig.group.rotation.y = ry;
    this.fx = sin(ry); this.fz = cos(ry); this.dist = dist;
    this.tx = x + this.fx * 0.45; this.tz = z + this.fz * 0.45;   // the toy's own home spot, just in front of the kid's knee
    this.toy = group(this.tx, game.physics.ground0(this.tx, this.tz), this.tz, game.world);
    const bodyM = mat(hue, { roughness: 0.4, metalness: 0.55 }), trimM = mat(0xdbe1e6, { roughness: 0.4, metalness: 0.6 }), keyM = mat(0xc9a24a, { roughness: 0.4, metalness: 0.7 });
    mesh(G.box(0.1, 0.11, 0.07), bodyM, { y: 0.075, parent: this.toy });
    mesh(G.box(0.065, 0.06, 0.06), trimM, { y: 0.16, parent: this.toy });
    mesh(G.box(0.022, 0.065, 0.045), bodyM, { x: -0.07, y: 0.05, parent: this.toy });
    mesh(G.box(0.022, 0.065, 0.045), bodyM, { x: 0.07, y: 0.05, parent: this.toy });
    this.key = mesh(G.box(0.012, 0.012, 0.045), keyM, { y: 0.08, z: -0.058, parent: this.toy });   // sticks out the back, its long axis horizontal — wound by spinning round that axis (rotation.z)
    this.toy.rotation.y = ry;
    this.state = 'wind'; this.timer = windT0 ?? rnd.range(0.6, 1.1); this.prog = 0;
    this.circle = game.physics.addCircle(this, x, z, 0.35);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig, P = this.game.physics;
    rig.animate(0, false, dt, this.t);
    if (this.state === 'wind') {
      this.timer -= dt;
      if (!rig.gesture) { const A = rig.arms[1]; A.sh.rotation.x = damp(A.sh.rotation.x, -1.0, 9, dt); A.sh.rotation.z = damp(A.sh.rotation.z, 0.12, 8, dt); A.el.rotation.x = damp(A.el.rotation.x, -1.5, 8, dt); }
      this.key.rotation.z += dt * 16;
      if (this.timer <= 0) { SFX.click(); this.state = 'march'; this.prog = 0; }
    } else if (this.state === 'march') {
      if (!rig.gesture) { const A = rig.arms[1]; A.sh.rotation.x = damp(A.sh.rotation.x, -0.25, 8, dt); A.el.rotation.x = damp(A.el.rotation.x, -0.2, 8, dt); }
      this.prog = min(this.dist, this.prog + dt * 0.5);
      const px = this.tx + this.fx * this.prog, pz = this.tz + this.fz * this.prog, rock = (floor(this.t * 9) % 2) ? 1 : -1;
      this.toy.position.set(px, P.ground0(px, pz), pz); this.toy.rotation.set(0, this.ry, rock * 0.14);
      if (this.prog >= this.dist) { SFX.thunk(); this.state = 'rundown'; this.timer = 0.8; }
    } else if (this.state === 'rundown') {
      this.timer -= dt; const u = 1 - max(0, this.timer) / 0.8;
      this.toy.rotation.z = sin(this.t * (12 * (1 - u) + 1)) * (1 - u) * 0.16;
      if (this.timer <= 0) { this.toy.rotation.set(-PI / 2, this.ry, 0); this.state = 'fallen'; this.timer = 1.2; }
    } else {   // fallen: lying on its face at the far end, waiting before it pops back for another wind
      this.timer -= dt;
      if (this.timer <= 0) {
        SFX.poof(); this.game.fx.emit(this.toy.position.x, this.toy.position.y + 0.05, this.toy.position.z, { count: 6, colors: [0xdbe1e6, 0xc9a24a], speed: 0.6, up: 0.6, life: 0.5, gravity: 2 });
        this.toy.position.set(this.tx, P.ground0(this.tx, this.tz), this.tz); this.toy.rotation.set(0, this.ry, 0);
        this.state = 'wind'; this.timer = rnd.range(1.3, 2.0);
      }
    }
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- slinger: a kid stands put, taking aim with a slingshot at a pinecone balanced on a stump a short distance off — a quiet pause to nock it, a half-second draw pulling the pebble back along the aim line (the elastic, one stretched cylinder from the fork to wherever the pebble is, follows it the whole way, the same trick a kite's own line or a sled's own tow-rope already use), then the release: the pebble arcs over to the stump, the pinecone tips off and lies a moment, and both reset for another shot. No projectile ever actually leaves a hand bone position — same cheat the solo basketball shooter's own arc already uses — and no physics box of its own: the stump is small, static scenery exactly like the rest of this file's handheld-sized props.
class Slinger {
  constructor(game, rig, { x, z, ry = 0, dist = 1.3, cries = null, cryIcon = '🎯', t0 = null, timer0 = null, cryT0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.ry = ry; this.t = t0 ?? rnd() * 10;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    this.look = 0; this.lookW = 0;
    rig.group.position.set(x, game.physics.ground0(x, z), z); rig.group.rotation.y = ry;
    this.fx = sin(ry); this.fz = cos(ry);
    this.tx = x + this.fx * dist; this.tz = z + this.fz * dist;
    const tBase = game.physics.ground0(this.tx, this.tz);
    const stumpM = mat(0x6a4a2e, { roughness: 0.9 }), ringM = mat(0x8a6a44, { roughness: 0.9 });
    this.stump = group(this.tx, tBase, this.tz, game.world);
    mesh(G.cyl(0.14, 0.16, 0.3, 10), stumpM, { y: 0.15, parent: this.stump });
    mesh(G.cyl(0.145, 0.145, 0.015, 10), ringM, { y: 0.3, parent: this.stump });   // the cut top, a shade lighter
    this.cone = makePinecone(0.55); this.cone.rotation.z = 0; this.cone.position.set(0, 0.33, 0); this.stump.add(this.cone);   // stood upright, undoing the fallen prop's own tipped-on-its-side rotation
    const forkM = mat(0x5a4328, { roughness: 0.85 });
    const fork = group(0, 0, 0.08, rig.hands[0]); fork.rotation.x = -0.3;
    mesh(G.cyl(0.012, 0.012, 0.16, 6), forkM, { y: -0.08, parent: fork });
    mesh(G.cyl(0.009, 0.009, 0.1, 6), forkM, { x: -0.045, y: 0.05, rz: 0.5, parent: fork });
    mesh(G.cyl(0.009, 0.009, 0.1, 6), forkM, { x: 0.045, y: 0.05, rz: -0.5, parent: fork });
    this.tip = group(0, 0.1, 0, fork);   // where the two prongs meet — the elastic's near anchor
    this.band = group(0, 0, 0, game.world); noInk(mesh(G.cyl(0.004, 0.004, 1, 4), mat(0x3a3a3a, { roughness: 0.7 }), { rx: PI / 2, shadow: 'none', parent: this.band }));
    this.pebble = mesh(G.sphere(0.035, 8, 6), mat(0x8a8a8a, { roughness: 0.8 }), { shadow: 'none' }); game.world.add(this.pebble);
    this.tipWorld = V3(); this.from = V3(); this.to = V3();
    this.state = 'aim'; this.timer = timer0 ?? rnd.range(0.8, 1.3); this.drawT = 0; this.drawDur = 0.4; this.flight = 0; this.flyDur = 0.3; this.topple = 0; this.wait = 0;
    this.circle = game.physics.addCircle(this, x, z, 0.35);
    greetable(game, this);
  }
  band2(a, b) { this.band.position.copy(a).lerp(b, 0.5); this.band.lookAt(b); this.band.scale.set(1, 1, max(0.01, a.distanceTo(b))); }
  update(dt) {
    this.t += dt; const rig = this.rig, P = this.game.physics;
    rig.animate(0, false, dt, this.t);
    this.tip.getWorldPosition(this.tipWorld);
    if (this.state === 'aim') {
      if (!rig.gesture) for (const A of rig.arms) { A.sh.rotation.x = damp(A.sh.rotation.x, -1.1, 8, dt); A.el.rotation.x = damp(A.el.rotation.x, -1.0, 8, dt); A.sh.rotation.z = damp(A.sh.rotation.z, (A === rig.arms[0] ? 1 : -1) * 0.18, 8, dt); }
      this.pebble.position.copy(this.tipWorld);
      this.band.visible = true; this.band2(this.tipWorld, this.tipWorld);
      this.timer -= dt;
      if (this.timer <= 0) { this.state = 'draw'; this.drawT = 0; }
    } else if (this.state === 'draw') {
      this.drawT += dt; const u = min(1, this.drawT / this.drawDur);
      if (!rig.gesture) { const A = rig.arms[1]; A.sh.rotation.x = damp(A.sh.rotation.x, -0.5 - u * 0.5, 9, dt); A.sh.rotation.z = damp(A.sh.rotation.z, -0.18 - u * 0.25, 9, dt); A.el.rotation.x = damp(A.el.rotation.x, -1.3 - u * 0.4, 9, dt); }
      this.pebble.position.set(this.tipWorld.x - this.fx * 0.3 * u, this.tipWorld.y + 0.1 * u, this.tipWorld.z - this.fz * 0.3 * u);
      this.band.visible = true; this.band2(this.tipWorld, this.pebble.position);
      if (u >= 1) { SFX.click(); this.state = 'fly'; this.flight = 0; this.from.copy(this.pebble.position); this.to.set(this.tx, P.ground0(this.tx, this.tz) + 0.33 + 0.12, this.tz); this.band.visible = false; }
    } else if (this.state === 'fly') {
      this.flight += dt; const u = min(1, this.flight / this.flyDur);
      this.pebble.position.copy(this.from).lerp(this.to, u); this.pebble.position.y += sin(u * PI) * 0.15;
      this.pebble.rotation.x += dt * 10;
      if (!rig.gesture) { const A = rig.arms[1]; A.sh.rotation.x = damp(A.sh.rotation.x, -0.3, 10, dt); A.sh.rotation.z = damp(A.sh.rotation.z, 0.1, 10, dt); A.el.rotation.x = damp(A.el.rotation.x, -0.3, 10, dt); const B = rig.arms[0]; B.sh.rotation.x = damp(B.sh.rotation.x, -0.6, 8, dt); }
      if (u >= 1) { SFX.thunk(); this.pebble.visible = false; this.state = 'hit'; this.topple = 0; this.wait = rnd.range(1.3, 2.0); }
    } else if (this.state === 'hit') {   // the cone tips off the stump, lies a moment, then pops back upright for another shot
      this.topple = min(1, this.topple + dt / 0.3);
      this.cone.rotation.x = this.topple * (PI / 2.4); this.cone.position.z = this.topple * 0.12;
      if (this.topple >= 1) {
        this.wait -= dt;
        if (this.wait <= 0) {
          SFX.poof(); this.game.fx.emit(this.tx, P.ground0(this.tx, this.tz) + 0.35, this.tz, { count: 5, colors: [0x6b4a2e, 0x8a6a44], speed: 0.5, up: 0.5, life: 0.4, gravity: 3 });
          this.cone.rotation.x = 0; this.cone.position.z = 0; this.pebble.visible = true;
          this.state = 'aim'; this.timer = rnd.range(0.8, 1.3);
        }
      }
    } else {   // the 'idle' `greetable()` forces mid-cycle: normalize back to a safe resting pose rather than replaying whatever animation was interrupted
      this.cone.rotation.x = 0; this.cone.position.z = 0; this.pebble.visible = true; this.band.visible = true; this.band2(this.tipWorld, this.tipWorld);
      this.state = 'aim'; this.timer = rnd.range(0.8, 1.3); this.topple = 0; this.wait = 0;
    }
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- rock balancer: reaches down and stacks a rounded stone on the tower one at a time, pausing between each; once every stone (fixed at four) is up it stands back, the tower leaning a little further off true with every second it holds, until it finally overbalances and every stone drops away its own way, then rebuilds from bare ground — same build-wobble-topple-restart shape as `TopSpinner`, but the growth happens one discrete placement at a time rather than a continuous spin, and the topple scatters rather than keeling over as one piece
class RockBalancer {
  constructor(game, rig, { x, z, ry = 0, hues = [0x8a929c, 0x767d86, 0x9aa0a8, 0x6e7680], cries = null, cryIcon = '🪨', t0 = null, cryT0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.ry = ry; this.t = t0 ?? rnd() * 10;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    this.look = 0; this.lookW = 0;
    this.base = game.physics.ground0(x, z);
    rig.group.position.set(x, this.base, z); rig.group.rotation.y = ry;
    this.fx = sin(ry); this.fz = cos(ry);
    this.tx = x + this.fx * 0.5; this.tz = z + this.fz * 0.5;
    this.tower = group(this.tx, this.base, this.tz, game.world);
    this.n = 4; this.stones = []; this.rest = [];
    let y = 0;
    for (let i = 0; i < this.n; i++) {
      const rr = 0.115 - i * 0.016, flat = 0.46 + i * 0.02;
      const s = mesh(G.sphere(rr, 9, 7), mat(hues[i % hues.length], { roughness: 0.92, flatShading: true }), { y: y + rr * flat, ry: rnd() * TAU, sy: flat, parent: this.tower });
      this.rest.push({ y: s.position.y }); y += rr * flat * 1.85;
      s.visible = false; this.stones.push(s);
    }
    this.built = 0; this.state = 'waiting'; this.stateT = rnd.range(0.6, 1.3);
    this.balancedDur = 0; this.topDirs = null; this.toppleT = 0;
    this.circle = game.physics.addCircle(this, x, z, 0.3);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig, A = rig.arms[1];
    rig.animate(0, false, dt, this.t);
    if (this.state === 'waiting') {
      this.stateT -= dt;
      if (!rig.gesture) { A.sh.rotation.x = damp(A.sh.rotation.x, -0.25, 8, dt); A.sh.rotation.z = damp(A.sh.rotation.z, 0.08, 8, dt); A.el.rotation.x = damp(A.el.rotation.x, -0.15, 8, dt); }
      if (this.stateT <= 0) { this.state = 'reaching'; this.stateT = 0.55; }
    } else if (this.state === 'reaching') {
      this.stateT -= dt; const u = 1 - max(0, this.stateT) / 0.55;
      if (!rig.gesture) { A.sh.rotation.x = damp(A.sh.rotation.x, -1.5 + u * 0.4, 9, dt); A.sh.rotation.z = damp(A.sh.rotation.z, 0.2, 8, dt); A.el.rotation.x = damp(A.el.rotation.x, -1.7 + u * 0.6, 9, dt); }
      if (this.stateT <= 0) {
        SFX.click(); this.stones[this.built].visible = true; this.built++;
        if (this.built >= this.n) { this.state = 'balanced'; this.balancedDur = rnd.range(1.8, 2.8); this.stateT = this.balancedDur; }
        else { this.state = 'waiting'; this.stateT = rnd.range(0.45, 0.8); }
      }
    } else if (this.state === 'balanced') {
      this.stateT -= dt;
      if (!rig.gesture) { A.sh.rotation.x = damp(A.sh.rotation.x, -0.1, 8, dt); A.sh.rotation.z = damp(A.sh.rotation.z, 0, 8, dt); A.el.rotation.x = damp(A.el.rotation.x, -0.15, 8, dt); }
      const lean = (1 - max(0, this.stateT) / this.balancedDur) * 0.15;   // the sway widens the longer the tower holds
      this.tower.rotation.x = sin(this.t * 1.6) * lean; this.tower.rotation.z = cos(this.t * 1.3) * lean;
      if (this.stateT <= 0) {
        SFX.thunk();
        this.topDirs = this.stones.map(() => ({ a: rnd() * TAU, spin: rnd.range(-6, 6) }));
        this.toppleT = 0; this.state = 'toppling';
      }
    } else if (this.state === 'toppling') {
      this.toppleT += dt; const dur = 0.7, u = min(1, this.toppleT / dur);
      if (!rig.gesture) { A.sh.rotation.x = damp(A.sh.rotation.x, u < 0.3 ? -1.7 : -0.25, 10, dt); A.sh.rotation.z = damp(A.sh.rotation.z, 0, 8, dt); A.el.rotation.x = damp(A.el.rotation.x, -0.2, 9, dt); }
      for (let i = 0; i < this.n; i++) {
        const s = this.stones[i], d = this.topDirs[i], k = u * u;
        s.position.x = sin(d.a) * k * (0.3 + i * 0.12);
        s.position.z = cos(d.a) * k * (0.3 + i * 0.12);
        s.position.y = this.rest[i].y * (1 - k * 0.7);
        s.rotation.x = k * d.spin; s.rotation.z = k * d.spin * 0.7;
      }
      if (u >= 1) {
        for (const s of this.stones) s.visible = false;
        this.tower.rotation.set(0, 0, 0);
        this.built = 0; this.state = 'waiting'; this.stateT = rnd.range(1.3, 2.1);
      }
    }
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- pogo hopper: stands put over a spring-loaded stick, the whole rig arcing up and down with a brief crouch at the bottom of each bounce, same shape as `Bouncer`'s own trampoline arc but grounded — no separate prop to share, the pole is parented straight to the body and hops with it
class PogoHopper {
  constructor(game, rig, color, { x, z, ry = 0, height = 0.42, cycle = 0.72, cries = null, cryIcon = '🤸', t0 = null, cryT0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.height = height; this.cycle = cycle; this.t = t0 ?? rnd() * cycle;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    this.look = 0; this.lookW = 0;
    this.base = game.physics.ground0(x, z);
    rig.group.position.set(x, this.base, z); rig.group.rotation.y = ry;
    const k = rig.k, poleM = mat(color, { roughness: 0.4, metalness: 0.3 }), coilM = mat(0x9a9a9a, { metalness: 0.7, roughness: 0.4 });
    this.pogo = group(0, 0.78 * k, 0.1 * k, rig.body);
    mesh(G.cyl(0.024 * k, 0.03 * k, 0.56 * k, 8), poleM, { y: -0.14 * k, parent: this.pogo });
    mesh(G.box(0.26 * k, 0.05 * k, 0.1 * k), mat(0x2a2a2a, { roughness: 0.8 }), { y: 0.18 * k, parent: this.pogo });   // handlebar bar
    for (const sx of [-0.14, 0.14]) mesh(G.cyl(0.018 * k, 0.018 * k, 0.1 * k, 6), mat(0x2a2a2a), { x: sx * k, y: 0.18 * k, rz: PI / 2, parent: this.pogo });
    this.coil = group(0, -0.42 * k, 0, this.pogo);
    for (let i = 0; i < 5; i++) mesh(G.torus(0.045 * k, 0.01 * k, 6, 10), coilM, { y: i * 0.04 * k, shadow: 'none', parent: this.coil });
    mesh(G.cyl(0.07 * k, 0.05 * k, 0.03 * k, 10), mat(0x2a2a2a, { roughness: 0.8 }), { y: -0.22 * k, parent: this.pogo });   // ground tip
    this.circle = game.physics.addCircle(this, x, z, 0.4);
    greetable(game, this);
  }
  update(dt) {
    this.t = (this.t + dt) % this.cycle; const rig = this.rig, ph = this.t / this.cycle;
    const k = sin(ph * PI);
    rig.group.position.y = this.base + k * this.height;
    this.coil.scale.y = 0.45 + 0.55 * k;   // the spring squashes as the rig nears the ground, stretches at the top of the hop
    const land = min(ph, 1 - ph), squat = land < 0.08 ? 1 - land / 0.08 : 0;
    rig.group.scale.y = 1 - squat * 0.12;
    rig.animate(0, false, dt, this.t);
    for (const L of rig.legs) { L.hip.rotation.x = -0.2; L.knee.rotation.x = 0.6; L.ankle.rotation.x = 0.12; }   // a fixed crouch, feet planted on the footrests
    if (!rig.gesture) for (const A of rig.arms) { A.sh.rotation.x = damp(A.sh.rotation.x, -0.95, 8, dt); A.sh.rotation.z = damp(A.sh.rotation.z, (A === rig.arms[0] ? 1 : -1) * 0.18, 8, dt); A.el.rotation.x = damp(A.el.rotation.x, -1.15, 8, dt); }
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- piñata swinger: both hands raise a stick overhead, hold it there, then swing down hard and ease back up for another go — timed off `this.t` starting at zero rather than the usual `rnd()`-offset start, so a hanging piñata built in lockstep (its own sway driven by the same zero-based clock) always gets its kick at the exact instant the stick comes down, with no drift either way
class PinataSwinger {
  constructor(game, rig, stickColor, { x, z, ry = 0, cries = null, cryIcon = '🪅', cryT0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.t = 0;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0; this.struck = false;
    this.look = 0; this.lookW = 0;
    rig.group.position.set(x, game.physics.ground0(x, z), z); rig.group.rotation.y = ry;
    const k = rig.k, hand = rig.hands[1];
    mesh(G.cyl(0.02 * k, 0.026 * k, 0.72 * k, 8), mat(stickColor, { roughness: 0.6 }), { y: 0.36 * k, z: 0.03 * k, parent: hand });
    this.circle = game.physics.addCircle(this, x, z, 0.35);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig;
    // up and held for most of the cycle (the wind-up/nerve-losing part), then one fast downswing
    const cyc = 2.6, ph = (this.t % cyc) / cyc, up = ph < 0.65;
    if (!rig.gesture) for (const A of rig.arms) { A.sh.rotation.x = damp(A.sh.rotation.x, up ? -2.8 : -0.55, up ? 5 : 22, dt); A.el.rotation.x = damp(A.el.rotation.x, up ? -0.5 : -0.1, up ? 5 : 22, dt); A.sh.rotation.z = (A === rig.arms[0] ? 1 : -1) * 0.1; }
    rig.animate(0, false, dt, this.t);
    if (!up && !this.struck) {   // the stick comes down — a puff of confetti at head height, whether or not it was really going to land
      this.struck = true; SFX.thunk();
      const a = rig.group.rotation.y, p = rig.group.position;
      this.game.fx.emit(p.x + sin(a) * 0.7, p.y + 1.3 * rig.k, p.z + cos(a) * 0.7, { count: 9, colors: [0xff4fa0, 0xffd54a, 0x7fd7ff, 0xffffff], speed: 2, up: 1.4, life: 0.6, gravity: 5 });
    } else if (up) this.struck = false;
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- vendor: stands on their pitch holding something up in the left hand, and calls their wares
class Vendor {
  constructor(game, rig, held, { x, z, ry = 0, cries = null, cryIcon = '\ud83c\udf88', t0 = null, cryT0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.t = t0 != null ? t0 : rnd() * 10; this.look = 0; this.lookW = 0; this.tipT = 0; this.tipped = false;
    this.state = 'idle'; this.timer = 0; this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 != null ? cryT0 : rnd.range(3, 7)) : 0; this.held = held;
    rig.group.position.set(x, game.physics.ground0(x, z), z); rig.group.rotation.y = ry;
    rig.hands[1].add(held);
    this.circle = game.physics.addCircle(this, x, z, 0.35);   // no greetable(): the world gives the vendor its own prompt
  }
  update(dt) {
    this.t += dt; const rig = this.rig;
    rig.animate(0, false, dt, this.t);
    const A = rig.arms[1]; A.sh.rotation.x = damp(A.sh.rotation.x, -0.9, 8, dt); A.el.rotation.x = damp(A.el.rotation.x, -0.5, 8, dt);   // the bunch held up and out
    if (this.held.userData.update) this.held.userData.update(dt, this.t);
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- kite flyer: stands with both hands on the line while the kite swoops about overhead
class KiteFlyer {
  constructor(game, rig, kite, { x, z, wind = [0.6, 0.8], cries = null, t0 = null, cryT0 = null }) {
    this.game = game; this.rig = rig; this.kite = kite; this.x = x; this.z = z; this.t = t0 != null ? t0 : rnd() * 10; this.look = 0; this.lookW = 0; this.tipT = 0; this.tipped = false;
    this.state = 'idle'; this.timer = 0; this.cries = cries; this.cryIcon = '\ud83e\ude81'; this.cryT = cryT0 != null ? cryT0 : rnd.range(4, 9);
    const wl = Math.hypot(wind[0], wind[1]) || 1; this.wx = wind[0] / wl; this.wz = wind[1] / wl;
    rig.group.position.set(x, game.physics.ground0(x, z), z); rig.group.rotation.y = atan2(this.wx, this.wz);   // facing downwind, where the kite is
    game.world.add(kite);
    this.line = group(0, 0, 0, game.world); noInk(mesh(G.cyl(0.006, 0.006, 1, 4), mat(0xf0ece4, { roughness: 1 }), { rx: PI / 2, shadow: 'none', parent: this.line }));
    this.hand = V3(); this.circle = game.physics.addCircle(this, x, z, 0.35);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig, t = this.t;
    rig.animate(0, false, dt, t);
    if (!rig.gesture) for (const A of rig.arms) { A.sh.rotation.x = damp(A.sh.rotation.x, -1.5, 8, dt); A.el.rotation.x = damp(A.el.rotation.x, -0.5, 8, dt); A.sh.rotation.z = (A === rig.arms[0] ? 1 : -1) * 0.12; }   // both hands up on the line
    rig.head.rotation.x = damp(rig.head.rotation.x, -0.55, 6, dt);   // looking up at it
    // the kite swoops in a lazy figure of eight, high and downwind
    const g = this.game.physics.ground0(this.x, this.z), swing = sin(t * 0.7) * 3.2, lift = sin(t * 1.1) * 1.4 + cos(t * 0.45) * 0.8;
    const side = [-this.wz, this.wx];
    this.kite.position.set(this.x + this.wx * 6 + side[0] * swing, g + 7 + lift, this.z + this.wz * 6 + side[1] * swing);
    this.kite.rotation.set(-0.35 + sin(t * 1.1) * 0.15, atan2(this.wx, this.wz) + PI, sin(t * 0.7) * 0.45);
    this.kite.userData.tail.rotation.z = sin(t * 2.3) * 0.35; this.kite.userData.tail.rotation.x = cos(t * 1.7) * 0.25;
    rig.hands[0].getWorldPosition(this.hand);
    this.line.position.copy(this.hand).lerp(this.kite.position, 0.5); this.line.lookAt(this.kite.position); this.line.scale.set(1, 1, max(0.01, this.hand.distanceTo(this.kite.position)));
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- drone pilot: stands on the ground holding a small remote control up near the chest, watching a toy
// quadcopter drift in a slow loop a couple of metres out in front and above head height. The drone (`makeToyDrone()`, 60-props.js) carries no
// physics box or circle of its own — floating well clear of the "knee-to-head" collision band the same way `KiteFlyer`'s own kite already
// does — so it can hover anywhere that looks good without ever blocking a path on the ground below it.
class DronePilot {
  constructor(game, rig, drone, { x, z, ry = 0, side = 1, hover = 2.2, radius = 1.1, cries = null, cryIcon = '\ud83d\udee9\ufe0f', t0 = null, cryT0 = null }) {
    this.game = game; this.rig = rig; this.drone = drone; this.x = x; this.z = z; this.side = side; this.radius = radius;
    this.t = t0 != null ? t0 : rnd() * 10; this.look = 0; this.lookW = 0; this.tipT = 0; this.tipped = false;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 != null ? cryT0 : rnd.range(4, 9)) : 0;
    rig.group.position.set(x, game.physics.ground0(x, z), z); rig.group.rotation.y = ry;
    const mainHand = rig.hands[side > 0 ? 0 : 1];
    const remote = group(0, 0.02, 0.12, mainHand); remote.rotation.x = -0.5;   // the controller rides the steady hand, propped toward the face, same trick Knitter's needles and Stirrer's spoon already use
    const caseM = mat(0x2a2e36, { roughness: 0.55 }), stickM = mat(0x0c0c0c, { roughness: 0.6 });
    mesh(G.box(0.12, 0.05, 0.08), caseM, { parent: remote });
    for (const sx of [-0.03, 0.03]) { mesh(G.cyl(0.006, 0.006, 0.03, 6), stickM, { x: sx, y: 0.04, parent: remote }); mesh(G.sphere(0.012, 8, 6), stickM, { x: sx, y: 0.055, parent: remote }); }
    noInk(mesh(G.cyl(0.002, 0.002, 0.1, 4), stickM, { y: 0.06, z: -0.03, rx: -0.4, parent: remote }));   // antenna
    game.world.add(drone);
    const gy = game.physics.ground0(x, z);
    this.home = V3(x + sin(ry) * 2.2, gy + hover, z + cos(ry) * 2.2);
    this.circle = game.physics.addCircle(this, x, z, 0.32);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig, t = this.t;
    rig.animate(0, false, dt, t);
    if (!rig.gesture) {
      const A = rig.arms[this.side > 0 ? 0 : 1], B = rig.arms[this.side > 0 ? 1 : 0];
      A.sh.rotation.x = damp(A.sh.rotation.x, -1.1, 10, dt); A.el.rotation.x = damp(A.el.rotation.x, -1.5, 10, dt); A.sh.rotation.z = (this.side > 0 ? 1 : -1) * 0.16;
      B.sh.rotation.x = damp(B.sh.rotation.x, -1.05, 10, dt); B.el.rotation.x = damp(B.el.rotation.x, -1.45, 10, dt); B.sh.rotation.z = (this.side > 0 ? -1 : 1) * 0.2;
    }
    rig.head.rotation.x = damp(rig.head.rotation.x, -0.4, 6, dt);   // looking up at it
    const swing = sin(t * 0.55) * this.radius, sway = cos(t * 1.05) * this.radius * 0.5, bob = sin(t * 1.3) * 0.3 + cos(t * 0.8) * 0.15;
    this.drone.position.set(this.home.x + swing, this.home.y + bob, this.home.z + sway);
    this.drone.rotation.y += dt * 0.5; this.drone.rotation.z = sin(t * 0.55) * 0.18; this.drone.rotation.x = cos(t * 1.05) * 0.12;
    for (const hub of this.drone.userData.rotors) hub.rotation.y += dt * 38;
    this.drone.userData.eye.material.emissiveIntensity = 0.8 + max(0, sin(t * 3)) * 1.4;
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- sledder: down the slope on a sled, a moment at the bottom, then back up dragging it
class Sledder {
  constructor(game, rig, sled, { top, bottom, speed = 4.5, climb = 1.0 }) {
    this.game = game; this.rig = rig; this.sled = sled; this.top = top; this.bottom = bottom; this.speed = speed; this.climb = climb;
    this.state = 'ready'; this.k = 0; this.wait = 1; this.t = rnd() * 10; this.phase = 0; this.runs = 0;
    this.look = 0; this.lookW = 0; this.tipT = 0; this.tipped = false; this.timer = 0;
    game.world.add(sled); sled.rotation.order = 'YXZ'; rig.group.rotation.order = 'YXZ';
    this.rope = group(0, 0, 0, game.world); noInk(mesh(G.cyl(0.01, 0.01, 1, 4), mat(0x6a4a2a, { roughness: 1 }), { rx: PI / 2, shadow: 'none', parent: this.rope }));
    this.hand = V3(); this.x = top[0]; this.z = top[1]; this.circle = game.physics.addCircle(this, this.x, this.z, 0.4);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const P = this.game.physics, rig = this.rig, [tx, tz] = this.top, [bx, bz] = this.bottom, dx = bx - tx, dz = bz - tz, L = Math.hypot(dx, dz);
    if (this.state === 'ready') { this.wait -= dt; if (this.wait <= 0) { this.state = 'slide'; this.k = 0; SFX.slide(); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) this.game.toast('\ud83d\udef7 "Wheeeee!"', 1600); } }
    if (this.state === 'slide') { this.k += dt * (this.speed + this.k * 3) / L; if (this.k >= 1) { this.k = 1; this.state = 'stop'; this.wait = 1.2; this.runs++; this.game.fx.emit(this.x, P.ground0(this.x, this.z) + 0.3, this.z, { count: 16, colors: [0xffffff, 0xeaf4ff], speed: 1.8, up: 1.4, life: 0.7, gravity: 3 }); } }
    else if (this.state === 'stop') { this.wait -= dt; if (this.wait <= 0) this.state = 'climb'; }
    else if (this.state === 'climb') { this.k -= dt * this.climb / L; if (this.k <= 0) { this.k = 0; this.state = 'ready'; this.wait = rnd.range(1.5, 3); } }
    const x = tx + dx * this.k, z = tz + dz * this.k, y = P.ground0(x, z);
    this.x = x; this.z = z; this.circle.x = x; this.circle.z = z;
    const heading = this.state === 'climb' ? atan2(-dx, -dz) : atan2(dx, dz);
    if (this.state !== 'climb') {
      // on the sled: it follows the slope, the rider sits on it, arms up on the way down
      const ahead = P.ground0(x + dx / L * 0.8, z + dz / L * 0.8), behind = P.ground0(x - dx / L * 0.8, z - dz / L * 0.8), tilt = -atan2(ahead - behind, 1.6);
      this.sled.position.set(x, y + 0.02, z); this.sled.rotation.set(tilt, heading, 0);
      rig.group.position.set(x, y + 0.34 - 0.9 * rig.k + 0.04, z); rig.group.rotation.set(tilt, heading, 0);
      rig.animate(0, false, dt, this.t);
      for (const Lg of rig.legs) { Lg.hip.rotation.x = -1.25; Lg.knee.rotation.x = 0.95; Lg.ankle.rotation.x = 0.3; }
      if (!rig.gesture) for (const A of rig.arms) { A.sh.rotation.x = damp(A.sh.rotation.x, this.state === 'slide' ? -2.4 : -0.7, 8, dt); A.el.rotation.x = damp(A.el.rotation.x, -0.5, 8, dt); A.sh.rotation.z = (A === rig.arms[0] ? 1 : -1) * 0.35; }
      rig.spine.rotation.x = damp(rig.spine.rotation.x, this.state === 'slide' ? -0.15 : 0.15, 6, dt); rig.body.position.y = 0;
      this.rope.visible = false;
    } else {
      // walking back up, the sled dragged along behind on a rope
      this.phase += dt * this.climb * 4.4;
      rig.group.position.set(x, y, z); rig.group.rotation.set(0, dampAngle(rig.group.rotation.y, heading, 6, dt), 0);
      rig.animate(this.phase, true, dt, this.t);
      const sx = x + dx / L * 1.5, sz = z + dz / L * 1.5, sy = P.ground0(sx, sz);
      this.sled.position.set(sx, sy + 0.02, sz); this.sled.rotation.set(0, heading, 0);
      rig.hands[1].getWorldPosition(this.hand); this.rope.visible = true;
      this.rope.position.set((this.hand.x + sx) / 2, (this.hand.y + sy + 0.3) / 2, (this.hand.z + sz) / 2); this.rope.lookAt(sx, sy + 0.3, sz);
      this.rope.scale.set(1, 1, max(0.01, Math.hypot(this.hand.x - sx, this.hand.y - sy - 0.3, this.hand.z - sz)));
    }
    Wanderer.prototype.lookAtCat.call(this, dt);
  }
}

// ---------------------------------------------------------------- snowball roller: bends low behind a snowball and pushes it along a short stretch of snow, the ball swelling as it rolls; gives it a last pat at the far end, it bursts into a puff of flakes, and she turns round and walks back empty-handed to roll a fresh one from scratch
class SnowballRoller {
  /** t0/cryT0/wait0 seed the pose clock, the first cry countdown and the first ready-wait from a
   * caller-supplied value instead of the shared global `rnd()` sequence, the same spare-the-sequence
   * trick every other controller in this series already uses. */
  constructor(game, rig, { x, z, ry = 0, dist = 2.2, minR = 0.1, maxR = 0.4, pushSpeed = 1.0, returnSpeed = 1.3, cries = null, cryIcon = '⛄', t0 = null, cryT0 = null, wait0 = null }) {
    this.game = game; this.rig = rig; this.ax = x; this.az = z; this.x = x; this.z = z; this.ry = ry; this.t = t0 ?? rnd() * 10;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    this.look = 0; this.lookW = 0;
    this.fx = sin(ry); this.fz = cos(ry); this.dist = dist; this.minR = minR; this.maxR = maxR; this.pushSpeed = pushSpeed; this.returnSpeed = returnSpeed;
    rig.group.position.set(x, game.physics.ground0(x, z), z); rig.group.rotation.y = ry;
    this.ball = mesh(G.sphere(1, 12, 9), mat(0xf6f9fc, { roughness: 1 }), { shadow: 'both' }); this.ball.visible = false; game.world.add(this.ball);
    this.state = 'ready'; this.k = 0; this.wait = wait0 ?? rnd.range(0.4, 0.9); this.phase = 0;
    this.circle = game.physics.addCircle(this, x, z, 0.4);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig, P = this.game.physics, fx = this.fx, fz = this.fz;
    if (this.state === 'ready') {
      this.x = this.ax; this.z = this.az;
      rig.group.position.set(this.x, P.ground0(this.x, this.z), this.z); rig.group.rotation.y = dampAngle(rig.group.rotation.y, this.ry, 6, dt);
      rig.animate(this.phase, false, dt, this.t);
      if (!rig.gesture) { const A = rig.arms[0], B = rig.arms[1]; A.sh.rotation.x = damp(A.sh.rotation.x, -0.2, 8, dt); A.sh.rotation.z = damp(A.sh.rotation.z, 0, 8, dt); A.el.rotation.x = damp(A.el.rotation.x, -0.15, 8, dt); B.sh.rotation.x = damp(B.sh.rotation.x, -0.2, 8, dt); B.sh.rotation.z = damp(B.sh.rotation.z, 0, 8, dt); B.el.rotation.x = damp(B.el.rotation.x, -0.15, 8, dt); rig.spine.rotation.x = damp(rig.spine.rotation.x, 0, 8, dt); }
      this.wait -= dt;
      if (this.wait <= 0) { this.state = 'push'; this.k = 0; this.ball.visible = true; }
    } else if (this.state === 'push') {
      this.k = min(1, this.k + dt * this.pushSpeed / this.dist); const u = this.k;
      const rad = this.minR + (this.maxR - this.minR) * u, bd = this.dist * u;
      const bx = this.ax + fx * bd, bz = this.az + fz * bd, by = P.ground0(bx, bz);
      this.ball.position.set(bx, by + rad, bz); this.ball.scale.setScalar(rad); this.ball.rotation.x += dt * this.pushSpeed / max(0.06, rad);
      this.x = bx - fx * (rad + 0.26); this.z = bz - fz * (rad + 0.26);
      rig.group.position.set(this.x, P.ground0(this.x, this.z), this.z); rig.group.rotation.y = this.ry;
      this.phase += dt * this.pushSpeed * 4.4; rig.animate(this.phase, true, dt, this.t);
      if (!rig.gesture) { const A = rig.arms[0], B = rig.arms[1]; A.sh.rotation.x = damp(A.sh.rotation.x, -1.3, 10, dt); A.sh.rotation.z = damp(A.sh.rotation.z, 0.2, 10, dt); A.el.rotation.x = damp(A.el.rotation.x, -0.35, 10, dt); B.sh.rotation.x = damp(B.sh.rotation.x, -1.3, 10, dt); B.sh.rotation.z = damp(B.sh.rotation.z, -0.2, 10, dt); B.el.rotation.x = damp(B.el.rotation.x, -0.35, 10, dt); rig.spine.rotation.x = damp(rig.spine.rotation.x, 0.55, 10, dt); }
      if (u >= 1) { SFX.thunk(); this.state = 'pat'; this.wait = 0.6; }
    } else if (this.state === 'pat') {
      this.wait -= dt;
      rig.animate(this.phase, false, dt, this.t);
      if (!rig.gesture) { const A = rig.arms[0]; A.sh.rotation.x = damp(A.sh.rotation.x, -1.1 + sin(this.t * 10) * 0.15, 12, dt); A.el.rotation.x = damp(A.el.rotation.x, -0.9, 12, dt); rig.spine.rotation.x = damp(rig.spine.rotation.x, 0.3, 10, dt); }
      if (this.wait <= 0) {
        SFX.poof();
        this.game.fx.emit(this.ball.position.x, this.ball.position.y, this.ball.position.z, { count: 12, colors: [0xffffff, 0xeaf4ff], speed: 1.1, up: 1.0, life: 0.6, gravity: 2 });
        this.ball.visible = false; this.state = 'return'; this.k = 1;
      }
    } else { // return: walk back from the far end to the start, empty-handed, turning round to face the way home
      this.k = max(0, this.k - dt * this.returnSpeed / this.dist); const u = this.k;
      this.x = this.ax + fx * this.dist * u; this.z = this.az + fz * this.dist * u;
      rig.group.position.set(this.x, P.ground0(this.x, this.z), this.z); rig.group.rotation.y = dampAngle(rig.group.rotation.y, this.ry + PI, 6, dt);
      this.phase += dt * this.returnSpeed * 4.4; rig.animate(this.phase, true, dt, this.t);
      if (!rig.gesture) for (const A of rig.arms) { A.sh.rotation.x = damp(A.sh.rotation.x, -0.2, 8, dt); A.sh.rotation.z = damp(A.sh.rotation.z, 0, 8, dt); A.el.rotation.x = damp(A.el.rotation.x, -0.15, 8, dt); }
      rig.spine.rotation.x = damp(rig.spine.rotation.x, 0, 8, dt);
      if (u <= 0) { this.state = 'ready'; this.wait = rnd.range(1.0, 1.8); }
    }
    Wanderer.prototype.lookAtCat.call(this, dt);
    this.circle.x = this.x; this.circle.z = this.z;
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- fort builder: stacks a short wall of snow blocks one at a time, holds it, then puffs it away and starts over
class FortBuilder {
  /** t0/cryT0 seed the pose clock and the first cry countdown from a caller-supplied value instead
   * of the shared global `rnd()` sequence, the same spare-the-sequence trick every other controller
   * in this file already uses. */
  constructor(game, rig, { x, z, ry = 0, n = 5, blockColor = 0xf3f7fb, cries = null, cryIcon = '🧱', t0 = null, cryT0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.ry = ry; this.t = t0 ?? rnd() * 10;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    this.look = 0; this.lookW = 0;
    this.base = game.physics.ground0(x, z);
    rig.group.position.set(x, this.base, z); rig.group.rotation.y = ry;
    this.fx = sin(ry); this.fz = cos(ry);
    this.wx = x + this.fx * 0.75; this.wz = z + this.fz * 0.75;
    this.wall = group(this.wx, game.physics.ground0(this.wx, this.wz), this.wz, game.world); this.wall.rotation.y = ry;
    this.n = n; this.blocks = [];
    const bw = 0.5, bh = 0.32, bd = 0.32, m = mat(blockColor, { roughness: 0.85 });
    for (let i = 0; i < this.n; i++) {
      const b = mesh(G.box(bw, bh, bd), m, { x: (i - (this.n - 1) / 2) * (bw + 0.02), y: bh / 2, shadow: 'both', parent: this.wall });
      b.visible = false; this.blocks.push(b);
    }
    this.built = 0; this.state = 'waiting'; this.stateT = rnd.range(0.6, 1.3);
    this.finishedDur = 0;
    this.circle = game.physics.addCircle(this, x, z, 0.4);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig, A = rig.arms[1];
    rig.animate(0, false, dt, this.t);
    if (this.state === 'waiting') {
      this.stateT -= dt;
      if (!rig.gesture) { A.sh.rotation.x = damp(A.sh.rotation.x, -0.2, 8, dt); A.sh.rotation.z = damp(A.sh.rotation.z, 0.1, 8, dt); A.el.rotation.x = damp(A.el.rotation.x, -0.15, 8, dt); }
      if (this.stateT <= 0) { this.state = 'reaching'; this.stateT = 0.5; }
    } else if (this.state === 'reaching') {
      this.stateT -= dt; const u = 1 - max(0, this.stateT) / 0.5;
      if (!rig.gesture) { A.sh.rotation.x = damp(A.sh.rotation.x, -1.4 + u * 0.5, 9, dt); A.sh.rotation.z = damp(A.sh.rotation.z, 0.15, 8, dt); A.el.rotation.x = damp(A.el.rotation.x, -1.6 + u * 0.7, 9, dt); }
      if (this.stateT <= 0) {
        SFX.thunk(); this.blocks[this.built].visible = true; this.built++;
        if (this.built >= this.n) { this.state = 'finished'; this.finishedDur = rnd.range(2.2, 3.2); this.stateT = this.finishedDur; }
        else { this.state = 'waiting'; this.stateT = rnd.range(0.4, 0.7); }
      }
    } else if (this.state === 'finished') {
      this.stateT -= dt;
      if (!rig.gesture) { A.sh.rotation.x = damp(A.sh.rotation.x, -0.1, 8, dt); A.sh.rotation.z = damp(A.sh.rotation.z, -0.05, 8, dt); A.el.rotation.x = damp(A.el.rotation.x, -0.1, 8, dt); }
      if (this.stateT <= 0) {
        SFX.poof();
        this.game.fx.emit(this.wall.position.x, this.wall.position.y + 0.25, this.wall.position.z, { count: 14, colors: [0xffffff, 0xeaf4ff], speed: 1.1, up: 1.0, life: 0.6, gravity: 2 });
        for (const b of this.blocks) b.visible = false;
        this.built = 0; this.state = 'waiting'; this.stateT = rnd.range(0.6, 1.1);
      }
    }
    Wanderer.prototype.lookAtCat.call(this, dt);
    this.circle.x = this.x; this.circle.z = this.z;
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- snowman builder: packs three snowballs one at a time, each set down right on top of the last and smaller than it, until a bare three-tier snowman stands finished with coal eyes and a carrot nose — then a beat later it melts away in a puff and the whole thing starts again from nothing. Same waiting/reaching/finished state machine as `FortBuilder` just above, with growing spheres in place of stacked blocks.
class SnowmanBuilder {
  /** t0/cryT0 seed the pose clock and the first cry countdown from a caller-supplied value instead
   * of the shared global `rnd()` sequence, the same spare-the-sequence trick every other controller
   * in this file already uses. */
  constructor(game, rig, { x, z, ry = 0, cries = null, cryIcon = '⛄', t0 = null, cryT0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.ry = ry; this.t = t0 ?? rnd() * 10;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    this.look = 0; this.lookW = 0;
    rig.group.position.set(x, game.physics.ground0(x, z), z); rig.group.rotation.y = ry;
    this.fx = sin(ry); this.fz = cos(ry);
    this.sx = x + this.fx * 0.7; this.sz = z + this.fz * 0.7;
    this.snowman = group(this.sx, game.physics.ground0(this.sx, this.sz), this.sz, game.world); this.snowman.rotation.y = ry;
    const snow = mat(0xf6f9fc, { roughness: 1 }), coal = mat(0x111111), carrot = mat(0xff7b1a, { roughness: 0.6 });
    this.balls = [
      mesh(G.sphere(0.3, 12, 8), snow, { y: 0.3, shadow: 'both', parent: this.snowman }),
      mesh(G.sphere(0.22, 12, 8), snow, { y: 0.82, shadow: 'both', parent: this.snowman }),
      mesh(G.sphere(0.15, 10, 7), snow, { y: 1.19, shadow: 'both', parent: this.snowman }),
    ];
    for (const b of this.balls) b.visible = false;
    this.face = group(0, 1.19, 0, this.snowman); this.face.visible = false;
    for (const s of [-1, 1]) mesh(G.sphere(0.02, 6, 6), coal, { x: s * 0.06, y: 0.03, z: 0.14, shadow: 'none', parent: this.face });
    mesh(G.cone(0.03, 0.16, 6), carrot, { y: -0.01, z: 0.17, rx: PI / 2, shadow: 'none', parent: this.face });
    this.built = 0; this.state = 'waiting'; this.stateT = rnd.range(0.6, 1.3);
    this.finishedDur = 0;
    this.circle = game.physics.addCircle(this, x, z, 0.4);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig, A = rig.arms[1];
    rig.animate(0, false, dt, this.t);
    if (this.state === 'waiting') {
      this.stateT -= dt;
      if (!rig.gesture) { A.sh.rotation.x = damp(A.sh.rotation.x, -0.5, 8, dt); A.sh.rotation.z = damp(A.sh.rotation.z, 0.15, 8, dt); A.el.rotation.x = damp(A.el.rotation.x, -0.3, 8, dt); }
      if (this.stateT <= 0) { this.state = 'packing'; this.stateT = 0.55; }
    } else if (this.state === 'packing') {
      this.stateT -= dt; const u = 1 - max(0, this.stateT) / 0.55;
      if (!rig.gesture) { A.sh.rotation.x = damp(A.sh.rotation.x, -1.3 + u * 0.4, 9, dt); A.sh.rotation.z = damp(A.sh.rotation.z, 0.3 - u * 0.1, 8, dt); A.el.rotation.x = damp(A.el.rotation.x, -1.5 + u * 0.6, 9, dt); }
      if (this.stateT <= 0) {
        SFX.thunk(); this.balls[this.built].visible = true; this.built++;
        if (this.built >= this.balls.length) { this.face.visible = true; this.state = 'finished'; this.finishedDur = rnd.range(2.4, 3.4); this.stateT = this.finishedDur; }
        else { this.state = 'waiting'; this.stateT = rnd.range(0.5, 0.9); }
      }
    } else if (this.state === 'finished') {
      this.stateT -= dt;
      if (!rig.gesture) { A.sh.rotation.x = damp(A.sh.rotation.x, -0.1, 8, dt); A.sh.rotation.z = damp(A.sh.rotation.z, -0.05, 8, dt); A.el.rotation.x = damp(A.el.rotation.x, -0.1, 8, dt); }
      if (this.stateT <= 0) {
        SFX.poof();
        this.game.fx.emit(this.snowman.position.x, this.snowman.position.y + 0.5, this.snowman.position.z, { count: 16, colors: [0xffffff, 0xeaf4ff], speed: 1.2, up: 1.1, life: 0.6, gravity: 2 });
        for (const b of this.balls) b.visible = false;
        this.face.visible = false;
        this.built = 0; this.state = 'waiting'; this.stateT = rnd.range(0.6, 1.1);
      }
    }
    Wanderer.prototype.lookAtCat.call(this, dt);
    this.circle.x = this.x; this.circle.z = this.z;
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- chopper: stands over a log with an axe and splits it, again and again
class Chopper {
  /** t0/cryT0/chopT0 seed the animation clock, the first cry countdown and the first chop countdown
   * from a caller-supplied value instead of the shared global `rnd()` sequence, the same spare-the-sequence
   * trick every other controller in this series (WindupRobot, Flyer, Kneeler, Raker, Vendor, Charger,
   * Patroller, Hopper) already uses, so a future round can give a woodcutter a clock seeded off its own
   * world's seeded `r()` without shifting any other world's own `rnd()` draw count. */
  constructor(game, rig, { x, z, ry = 0, cries = null, sfx = () => SFX.thunk(), colors = [0xd9b27a, 0x8a5a32], cryIcon = '\ud83e\ude93', t0 = null, cryT0 = null, chopT0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.t = t0 ?? rnd() * 10; this.look = 0; this.lookW = 0; this.tipT = 0; this.tipped = false;
    this.state = 'idle'; this.timer = 0; this.cries = cries; this.cryIcon = cryIcon; this.cryT = cryT0 ?? rnd.range(4, 9); this.chopT = chopT0 ?? rnd.range(1, 2); this.chops = 0; this.struck = false;
    this.sfx = sfx; this.colors = colors;
    rig.group.position.set(x, game.physics.ground0(x, z), z); rig.group.rotation.y = ry;
    this.circle = game.physics.addCircle(this, x, z, 0.35);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig;
    if (!rig.gesture) { this.chopT -= dt; if (this.chopT <= 0) { rig.gesture = 'chop'; rig.gT = 0; this.struck = false; this.chopT = rnd.range(2.2, 3.6); } }
    if (rig.gesture === 'chop' && !this.struck && rig.gT / 1.1 >= 0.55) {   // the blade lands
      this.struck = true; this.chops++; this.sfx();
      const a = rig.group.rotation.y, p = rig.group.position;
      this.game.fx.emit(p.x + sin(a) * 0.7, p.y + 0.5, p.z + cos(a) * 0.7, { count: 7, colors: this.colors, speed: 1.6, up: 1.8, life: 0.7, gravity: 4 });
    }
    rig.animate(0, false, dt, this.t);
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- raker: works a long-handled rake over a drift of fallen leaves, a few more skittering up and tumbling back with every stroke
class Raker {
  constructor(game, rig, { x, z, ry = 0, colors = [0xc9742e, 0xd9a23a, 0x8a5a2e], cries = null, cryIcon = '🍂', t0 = null, rakeT0 = null, cryT0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.t = t0 ?? rnd() * 10; this.look = 0; this.lookW = 0; this.tipT = 0; this.tipped = false;
    this.state = 'idle'; this.timer = 0; this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0; this.rakeT = rakeT0 ?? rnd.range(1.4, 2.2); this.struck = false;
    this.colors = colors;
    rig.group.position.set(x, game.physics.ground0(x, z), z); rig.group.rotation.y = ry;
    const woodM = mat(0x8a5a32, { roughness: 0.8 }), metalM = mat(0x8a8a86, { metalness: 0.4, roughness: 0.5 });
    const handle = group(0, 0, 0, rig.hands[0]);
    mesh(G.cyl(0.018, 0.018, 0.9, 8), woodM, { y: 0.42, rx: -0.5, parent: handle });   // the shaft, reaching down and out past the hand
    const head = group(0, 0.84, -0.42, handle);
    mesh(G.box(0.26, 0.03, 0.03), metalM, { parent: head });   // the rake's crossbar
    for (let i = -3; i <= 3; i++) mesh(G.cyl(0.006, 0.006, 0.09, 5), metalM, { x: i * 0.035, y: -0.05, parent: head });   // seven tines
    this.circle = game.physics.addCircle(this, x, z, 0.4);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig;
    if (!rig.gesture) { this.rakeT -= dt; if (this.rakeT <= 0) { rig.gesture = 'chop'; rig.gT = 0; this.struck = false; this.rakeT = rnd.range(1.8, 2.8); } }
    if (rig.gesture === 'chop' && !this.struck && rig.gT / 1.1 >= 0.55) {   // the tines rake through the drift
      this.struck = true; SFX.noise({ dur: 0.16, vol: 0.1, filter: 2000, type: 'bandpass' });
      const a = rig.group.rotation.y, p = rig.group.position;
      this.game.fx.emit(p.x + sin(a) * 0.55, p.y + 0.12, p.z + cos(a) * 0.55, { count: 6, colors: this.colors, speed: 1.0, up: 0.7, life: 0.9, gravity: 3 });
    }
    rig.animate(0, false, dt, this.t);
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- putter: practises short putts on open sand, a club held in one hand — a 'chop' swing (the same short overhand gesture Raker's rake and Mechanic's wrench just below already reuse for an entirely different tool) taps the ball at the feet into a straight roll toward a practice cup a few metres off; it drops in with a puff and a plink, and a fresh ball is waiting at the feet the moment the swing resets
class Putter {
  constructor(game, rig, { x, z, ry = 0, holeX, holeZ, cries = null, cryIcon = '⛳', t0 = null, cryT0 = null, swingT0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.t = t0 ?? rnd() * 10; this.look = 0; this.lookW = 0; this.tipT = 0; this.tipped = false;
    this.state = 'idle'; this.timer = 0; this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    this.swingT = swingT0 ?? rnd.range(2.2, 3.4); this.struck = false; this.rolling = false; this.rollT = 0; this.rollDur = 0.85;
    rig.group.position.set(x, game.physics.ground0(x, z), z); rig.group.rotation.y = ry;
    const gy = game.physics.ground0(x, z);
    this.from = V3(x + sin(ry) * 0.3, gy + 0.025, z + cos(ry) * 0.3);
    this.to = V3(holeX, game.physics.ground0(holeX, holeZ) + 0.025, holeZ);
    const clubM = mat(0x3a2a1a, { roughness: 0.8 }), headM = mat(0xc8c8cc, { metalness: 0.6, roughness: 0.35 });
    const club = group(0, 0, 0, rig.hands[0]);
    mesh(G.cyl(0.012, 0.014, 0.82, 6), clubM, { y: 0.38, rx: -0.3, parent: club });
    mesh(G.box(0.05, 0.07, 0.03), headM, { y: -0.04, z: 0.02, parent: club });
    this.ball = mesh(G.sphere(0.035, 8, 6), mat(0xf4f4ec, { roughness: 0.5 }));
    this.ball.position.copy(this.from); game.world.add(this.ball);
    this.circle = game.physics.addCircle(this, x, z, 0.4);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig;
    rig.animate(0, false, dt, this.t);
    if (!rig.gesture) { this.swingT -= dt; if (this.swingT <= 0) { rig.gesture = 'chop'; rig.gT = 0; this.struck = false; this.swingT = rnd.range(2.6, 3.8); } }
    if (rig.gesture === 'chop' && !this.struck && rig.gT / 1.1 >= 0.55) {   // the clubhead meets the ball
      this.struck = true; this.rolling = true; this.rollT = 0; SFX.click();
      this.game.fx.emit(this.from.x, this.from.y + 0.02, this.from.z, { count: 4, colors: [0xe8e0c8, 0xffffff], speed: 0.5, up: 0.3, life: 0.35, gravity: 4 });
    }
    if (this.rolling) {
      this.rollT += dt; const u = min(1, this.rollT / this.rollDur);
      this.ball.position.copy(this.from).lerp(this.to, u);
      this.ball.rotation.x -= dt * 16;
      if (u >= 1) {   // sunk — a fresh ball is waiting at the feet for the next swing
        this.rolling = false; SFX.bounce();
        this.game.fx.emit(this.to.x, this.to.y, this.to.z, { count: 6, colors: [0xdfe8d8, 0xffffff], speed: 0.6, up: 0.6, life: 0.4, gravity: 5 });
        this.ball.position.copy(this.from);
      }
    }
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- mechanic: kneels by a wonky robot, wrench in hand — every bolt tightened sparks, and the robot perks upright and beeps before slumping again
class Mechanic {
  constructor(game, rig, robot, { x, z, ry = 0, cries = null, t0 = null, cryT0 = null }) {
    this.game = game; this.rig = rig; this.robot = robot; this.x = x; this.z = z; this.t = t0 ?? rnd() * 10; this.look = 0; this.lookW = 0; this.tipT = 0; this.tipped = false;
    this.state = 'idle'; this.timer = 0; this.cries = cries; this.cryIcon = '🔧'; this.cryT = cryT0 ?? rnd.range(4, 9); this.turnT = rnd.range(2.6, 4); this.struck = false; this.perk = 0;
    rig.group.rotation.y = ry;
    rig.group.position.set(x, game.physics.ground0(x, z) - 0.4 * rig.k + 0.05, z);   // kneeling: hips a shin's length lower than standing
    const steel = mat(0x9aa3ad, { metalness: 0.8, roughness: 0.3 });
    mesh(G.box(0.05, 0.05, 0.24), steel, { y: 0.14, z: 0.1, rx: 0.7, parent: rig.hands[0] });   // the wrench's handle
    mesh(G.box(0.11, 0.11, 0.04), steel, { y: 0.25, z: 0.14, rx: 0.7, parent: rig.hands[0] });   // its jaw
    const rx = x + sin(ry) * 0.85, rz = z + cos(ry) * 0.85;
    robot.group.position.set(rx, game.physics.ground0(rx, rz), rz); robot.group.rotation.y = ry + PI; game.world.add(robot.group);
    game.physics.addBox(rx, 0.7, rz, 0.6, 1.4, 0.6, { cam: false });
    this.circle = game.physics.addCircle(this, x, z, 0.4);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig, robot = this.robot;
    if (!rig.gesture) { this.turnT -= dt; if (this.turnT <= 0) { rig.gesture = 'chop'; rig.gT = 0; this.struck = false; this.turnT = rnd.range(3, 4.6); } }
    if (rig.gesture === 'chop' && !this.struck && rig.gT / 1.1 >= 0.55) {   // the wrench bites
      this.struck = true; this.perk = 1.4; SFX.clang();
      const a = rig.group.rotation.y, p = rig.group.position;
      this.game.fx.emit(p.x + sin(a) * 0.75, p.y + 0.55, p.z + cos(a) * 0.75, { count: 8, colors: [0xffe066, 0xffffff, 0x9fe8ff], speed: 2.4, up: 1.6, life: 0.35, gravity: 8 });
    }
    rig.animate(0, false, dt, this.t);
    for (const L of rig.legs) { L.hip.rotation.x = damp(L.hip.rotation.x, -0.05, 6, dt); L.knee.rotation.x = PI / 2 + 0.05; L.ankle.rotation.x = 0.9; }
    rig.body.position.y = 0;
    if (rig.gesture !== 'chop') {   // between strikes: leant over the work, wrench held to the joint
      rig.spine.rotation.x = damp(rig.spine.rotation.x, 0.45, 6, dt);
      const fid = max(0, sin(this.t * 2.1));
      rig.arms[0].sh.rotation.x = damp(rig.arms[0].sh.rotation.x, -0.55 - fid * 0.15, 10, dt); rig.arms[0].el.rotation.x = damp(rig.arms[0].el.rotation.x, -1.1, 10, dt); rig.arms[0].sh.rotation.z = 0.3;
      rig.arms[1].sh.rotation.x = damp(rig.arms[1].sh.rotation.x, -0.65, 10, dt); rig.arms[1].el.rotation.x = damp(rig.arms[1].el.rotation.x, -1.0, 10, dt); rig.arms[1].sh.rotation.z = -0.35;
    }
    robot.animate(0, false, dt, this.t);
    if (this.perk > 0) {
      const wasFresh = this.perk > 0.9; this.perk -= dt;
      robot.body.rotation.z = damp(robot.body.rotation.z, 0, 9, dt); robot.head.rotation.x = damp(robot.head.rotation.x, -0.12, 8, dt);
      if (wasFresh && this.perk <= 0.9) { SFX.beep(); const c = this.game.cat.group.position; if (dist2(robot.group.position.x, robot.group.position.z, c.x, c.z) < 100) this.game.toast('🤖 "SYSTEMS... NOMINAL?"', 1800); }
    } else { robot.body.rotation.z = damp(robot.body.rotation.z, 0.55, 2.2, dt); robot.head.rotation.x = damp(robot.head.rotation.x, 0.4, 3.5, dt); }
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- grinder: kneels at a foot-treadle grindstone, a blade pressed to the spinning wheel through short bursts of sparks, pausing now and then to check the edge
class Grinder {
  constructor(game, rig, { x, z, ry = 0, colors = [0xffd166, 0xffffff, 0x9fe8ff], cries = null, cryIcon = '🔥', t0 = null, cryT0 = null, phaseT0 = null, sparkT0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.t = t0 ?? rnd() * 10; this.look = 0; this.lookW = 0; this.tipT = 0; this.tipped = false;
    this.state = 'idle'; this.timer = 0; this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    this.colors = colors; this.phase = 'grind'; this.phaseT = phaseT0 ?? rnd.range(1.2, 2.0); this.sparkT = sparkT0 ?? rnd.range(0.15, 0.3);
    rig.group.rotation.y = ry;
    rig.group.position.set(x, game.physics.ground0(x, z) - 0.4 * rig.k + 0.05, z);   // kneeling: hips a shin's length lower than standing
    const wx = x + sin(ry) * 0.55, wz = z + cos(ry) * 0.55, wy0 = game.physics.ground0(wx, wz);
    const stand = group(wx, wy0, wz, game.world); stand.rotation.y = ry;
    const woodM = mat(0x5a3f28, { roughness: 0.85 }), ironM = mat(0x2a2a2a, { metalness: 0.6, roughness: 0.4 }), stoneM = mat(0x8a8782, { roughness: 0.9 });
    for (const sx of [-0.18, 0.18]) mesh(G.box(0.05, 0.42, 0.05), woodM, { x: sx, y: 0.21, rz: sx > 0 ? -0.1 : 0.1, parent: stand });
    mesh(G.cyl(0.015, 0.015, 0.4, 8), ironM, { y: 0.42, rz: PI / 2, parent: stand });
    mesh(G.box(0.32, 0.05, 0.42), woodM, { y: -0.28, z: 0.06, parent: stand });   // treadle board, underfoot
    const pivot = group(0, 0.42, 0, stand);
    mesh(G.cyl(0.19, 0.19, 0.06, 20), stoneM, { rx: PI / 2, parent: pivot });
    mesh(G.torus(0.19, 0.012, 6, 20), ironM, { rx: PI / 2, parent: pivot });   // iron rim band
    this.pivot = pivot; this.wx = wx; this.wy = wy0 + 0.42; this.wz = wz;
    this.circle = game.physics.addCircle(this, x, z, 0.45);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig, grinding = this.phase === 'grind';
    rig.animate(0, false, dt, this.t);
    for (const L of rig.legs) { L.hip.rotation.x = damp(L.hip.rotation.x, -0.05, 6, dt); L.knee.rotation.x = PI / 2 + 0.05; L.ankle.rotation.x = 0.9; }
    rig.spine.rotation.x = damp(rig.spine.rotation.x, 0.35, 6, dt); rig.body.position.y = 0;
    rig.head.rotation.x = damp(rig.head.rotation.x, 0.15, 6, dt);
    this.pivot.rotation.z += dt * (grinding ? 16 : 2);
    const tremble = grinding ? sin(this.t * 45) * 0.03 : 0;
    if (!rig.gesture) { for (const A of rig.arms) { A.sh.rotation.x = damp(A.sh.rotation.x, -0.95 + tremble, 12, dt); A.el.rotation.x = damp(A.el.rotation.x, -0.55, 12, dt); A.sh.rotation.z = (A === rig.arms[0] ? 1 : -1) * 0.18; } }
    this.phaseT -= dt;
    if (grinding) {
      this.sparkT -= dt;
      if (this.sparkT <= 0) { this.sparkT = rnd.range(0.15, 0.3); SFX.grind(); this.game.fx.emit(this.wx, this.wy, this.wz, { count: 5, colors: this.colors, speed: 1.4, up: 1.2, life: 0.3, gravity: 7 }); }
    }
    if (this.phaseT <= 0) { this.phase = grinding ? 'inspect' : 'grind'; this.phaseT = grinding ? rnd.range(0.6, 1.0) : rnd.range(1.2, 2.0); }
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- welder: kneels at a steel panel, torch held to a seam that flares in bright white-blue sparks and a flickering light while a dark visor stays down over the face the whole time; pauses now and then with the torch lowered and the seam dark before leaning back in
class Welder {
  /** t0/cryT0/sparkT0 seed the pose clock, the first cry countdown and the first spark interval from a
   * caller-supplied value instead of the shared global `rnd()` sequence, the same spare-the-sequence
   * trick `Grinder`/`Mechanic` already take, so a future round can give a welder its own clock without
   * shifting any other world's own `rnd()` draw count. */
  constructor(game, rig, { x, z, ry = 0, cries = null, cryIcon = '🔥', t0 = null, cryT0 = null, phaseT0 = null, sparkT0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.t = t0 ?? rnd() * 10; this.look = 0; this.lookW = 0; this.tipT = 0; this.tipped = false;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    this.phase = 'weld'; this.phaseT = phaseT0 ?? rnd.range(1.6, 2.6); this.sparkT = sparkT0 ?? rnd.range(0.04, 0.09);
    rig.group.rotation.y = ry;
    rig.group.position.set(x, game.physics.ground0(x, z) - 0.4 * rig.k + 0.05, z);   // kneeling: hips a shin's length lower than standing
    const steel = mat(0x8a929c, { metalness: 0.7, roughness: 0.35 }), darkM = mat(0x3a3f45, { metalness: 0.5, roughness: 0.5 });
    const px = x + sin(ry) * 0.7, pz = z + cos(ry) * 0.7, py0 = game.physics.ground0(px, pz);
    const panel = group(px, py0, pz, game.world); panel.rotation.y = ry;
    mesh(G.box(0.9, 1.1, 0.06), steel, { y: 0.75, shadow: 'both', parent: panel });
    this.seam = mesh(G.box(0.6, 0.03, 0.07), glowMat(0x9fe8ff, 0.2), { y: 0.75, parent: panel });
    this.wx = px; this.wy = py0 + 0.75; this.wz = pz;
    game.physics.addBox(px, py0 + 0.55, pz, 0.9, 1.1, 0.1, { cam: false });
    // the torch, held in the working hand, tip glowing, a real light riding along with it
    mesh(G.cyl(0.028, 0.034, 0.26, 8), darkM, { y: 0.17, z: 0.1, rx: 0.5, parent: rig.hands[0] });
    this.tip = mesh(G.cone(0.02, 0.06, 7), glowMat(0xdff6ff, 2.2), { y: 0.33, z: 0.18, rx: 0.5, shadow: 'none', parent: rig.hands[0] });
    this.light = pointLight(0x9fe8ff, 0, 5, 0, 0.33, 0.18, rig.hands[0]);
    // a dark visor, flipped down over the face for the whole job
    mesh(G.box(0.17, 0.09, 0.04), mat(0x1c1f24, { metalness: 0.4, roughness: 0.6 }), { y: 0.02, z: 0.12, parent: rig.head });
    this.circle = game.physics.addCircle(this, x, z, 0.4);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig, welding = this.phase === 'weld';
    rig.animate(0, false, dt, this.t);
    for (const L of rig.legs) { L.hip.rotation.x = damp(L.hip.rotation.x, -0.05, 6, dt); L.knee.rotation.x = PI / 2 + 0.05; L.ankle.rotation.x = 0.9; }
    rig.spine.rotation.x = damp(rig.spine.rotation.x, 0.4, 6, dt); rig.body.position.y = 0;
    rig.head.rotation.x = damp(rig.head.rotation.x, 0.1, 6, dt);
    if (!rig.gesture) {
      rig.arms[0].sh.rotation.x = damp(rig.arms[0].sh.rotation.x, welding ? -1.3 : -0.5, 9, dt); rig.arms[0].el.rotation.x = damp(rig.arms[0].el.rotation.x, -1.3, 9, dt); rig.arms[0].sh.rotation.z = 0.15;
      rig.arms[1].sh.rotation.x = damp(rig.arms[1].sh.rotation.x, -0.6, 9, dt); rig.arms[1].el.rotation.x = damp(rig.arms[1].el.rotation.x, -0.5, 9, dt); rig.arms[1].sh.rotation.z = -0.3;
    }
    this.phaseT -= dt;
    if (welding) {
      const flick = 0.5 + 0.5 * sin(this.t * 53) * sin(this.t * 17 + 1);
      this.tip.material.emissiveIntensity = 1.6 + flick * 1.4; this.light.intensity = 1.4 + flick * 1.6; this.seam.material.emissiveIntensity = 1.0 + flick * 1.2;
      this.sparkT -= dt;
      if (this.sparkT <= 0) { this.sparkT = rnd.range(0.04, 0.09); SFX.grind(); this.game.fx.emit(this.wx, this.wy, this.wz, { count: 3, colors: [0xdff6ff, 0xffffff, 0x9fe8ff], speed: 1.8, up: 1.0, life: 0.25, gravity: 9, spread: 0.08 }); }
    } else { this.tip.material.emissiveIntensity = 0.15; this.light.intensity = 0; this.seam.material.emissiveIntensity = 0.2; }
    if (this.phaseT <= 0) { this.phase = welding ? 'inspect' : 'weld'; this.phaseT = welding ? rnd.range(1.0, 1.6) : rnd.range(1.6, 2.6); }
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- organ grinder: a barrel organ on its own leg stands beside the player, one arm turning a crank in a steady circle while the other steadies the cabinet
class OrganGrinder {
  constructor(game, rig, organ, { x, z, ry = 0, side = 1, cries = null, cryIcon = '🎶', t0 = null, cryT0 = null }) {
    this.game = game; this.rig = rig; this.organ = organ; this.x = x; this.z = z; this.side = side; this.t = t0 ?? rnd() * 10;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    this.look = 0; this.lookW = 0;
    rig.group.position.set(x, game.physics.ground0(x, z), z); rig.group.rotation.y = ry;
    const ox = x + cos(ry) * 0.55 * side, oz = z - sin(ry) * 0.55 * side;
    organ.position.set(ox, game.physics.ground0(ox, oz), oz); organ.rotation.y = ry; game.world.add(organ);
    game.physics.addBox(ox, game.physics.ground0(ox, oz) + 0.68, oz, 0.85, 1.36, 0.85, { cam: false });
    this.circle = game.physics.addCircle(this, x, z, 0.4);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig, spin = this.t * 3.4;
    rig.animate(0, false, dt, this.t);
    if (!rig.gesture) {
      const crankArm = rig.arms[this.side > 0 ? 1 : 0], steadyArm = rig.arms[this.side > 0 ? 0 : 1];
      crankArm.sh.rotation.x = damp(crankArm.sh.rotation.x, -1.1 + sin(spin) * 0.3, 10, dt);
      crankArm.el.rotation.x = damp(crankArm.el.rotation.x, -1.0 + cos(spin) * 0.35, 10, dt);
      crankArm.sh.rotation.z = (this.side > 0 ? -1 : 1) * 0.3;
      steadyArm.sh.rotation.x = damp(steadyArm.sh.rotation.x, -0.3, 10, dt); steadyArm.el.rotation.x = damp(steadyArm.el.rotation.x, -0.35, 10, dt);
      steadyArm.sh.rotation.z = (this.side > 0 ? 1 : -1) * 0.25;
      rig.spine.rotation.x = damp(rig.spine.rotation.x, 0.06, 6, dt);
      rig.head.rotation.x = damp(rig.head.rotation.x, 0.1, 6, dt);
    }
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- stirrer: a cauldron of fudge stands beside the player, one arm turning a long spoon through it in a steady circle while the other steadies the rim
class Stirrer {
  constructor(game, rig, cauldron, { x, z, ry = 0, side = 1, cries = null, cryIcon = '🍫', dripColors = [0x6b3a1f, 0x8a5a32], toolColor = 0x6a4426, t0, cryT0, dripT0, rand = null }) {
    this.game = game; this.rig = rig; this.cauldron = cauldron; this.x = x; this.z = z; this.side = side; this.t = t0 ?? rnd() * 10;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    this.rand = rand;   // optional seeded generator for the drip burst's own re-draw, the same `rand` trick `Cobbler`'s hammer strike already takes — a stop built in the Neighborhood (the one world whose own tests read timing off the shared `rnd()` sequence) passes its own local `r` here so the drip every ~2s doesn't drain that sequence
    this.dripColors = dripColors;
    this.look = 0; this.lookW = 0; this.dripT = dripT0 ?? rnd.range(1.6, 2.6);
    rig.group.position.set(x, game.physics.ground0(x, z), z); rig.group.rotation.y = ry;
    const cx = x + cos(ry) * 0.55 * side, cz = z - sin(ry) * 0.55 * side;
    this.cx = cx; this.cz = cz; this.cy = game.physics.ground0(cx, cz);
    cauldron.position.set(cx, this.cy, cz); cauldron.rotation.y = ry; game.world.add(cauldron);
    game.physics.addBox(cx, this.cy + 0.35, cz, 0.7, 0.7, 0.7, { cam: false });
    const spoon = group(0, 0.08, 0.1, rig.hands[side > 0 ? 1 : 0]); spoon.rotation.x = -0.6;
    mesh(G.cyl(0.012, 0.012, 0.42, 6), mat(toolColor, { roughness: 0.85 }), { y: 0.21, parent: spoon });
    mesh(G.cyl(0.05, 0.03, 0.03, 10), mat(toolColor, { roughness: 0.85 }), { y: 0.42, parent: spoon });
    this.circle = game.physics.addCircle(this, x, z, 0.4);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig, stir = this.t * 2.0;
    rig.animate(0, false, dt, this.t);
    if (!rig.gesture) {
      const stirArm = rig.arms[this.side > 0 ? 1 : 0], steadyArm = rig.arms[this.side > 0 ? 0 : 1];
      stirArm.sh.rotation.x = damp(stirArm.sh.rotation.x, -1.0 + sin(stir) * 0.25, 8, dt);
      stirArm.el.rotation.x = damp(stirArm.el.rotation.x, -1.1 + cos(stir) * 0.3, 8, dt);
      stirArm.sh.rotation.z = (this.side > 0 ? -1 : 1) * (0.35 + sin(stir * 0.5) * 0.1);
      steadyArm.sh.rotation.x = damp(steadyArm.sh.rotation.x, -0.25, 10, dt); steadyArm.el.rotation.x = damp(steadyArm.el.rotation.x, -0.3, 10, dt);
      steadyArm.sh.rotation.z = (this.side > 0 ? 1 : -1) * 0.2;
      rig.spine.rotation.x = damp(rig.spine.rotation.x, 0.3, 6, dt);
      rig.head.rotation.x = damp(rig.head.rotation.x, 0.3, 6, dt);
    }
    this.dripT -= dt;
    if (this.dripT <= 0) { this.dripT = this.rand ? this.rand.range(1.8, 2.8) : rnd.range(1.8, 2.8); this.game.fx.emit(this.cx, this.cy + 0.45, this.cz, { count: 4, colors: this.dripColors, speed: 0.6, up: 0.6, life: 0.5, gravity: 4, rand: this.rand }); }
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- taffy puller: standing with both arms working together, a candy-cane-striped rope
// stretches taut between the two hands as the elbows straighten, then slackens into a loose fold as
// they draw back in — the real pull-and-fold rhythm of hand-pulled taffy, not a loop, a spin or a toss
// like every other use of `TEX.candyCane()` already scattered through this file. A small puff of sugar
// dust marks the fold, the same soft-landing trick the sack race's own stakes already use instead of sparks.
class TaffyPuller {
  constructor(game, rig, { x, z, ry = 0, cries = null, cryIcon = '🍬', t0 = null, cryT0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.t = t0 ?? rnd() * 10; this.look = 0; this.lookW = 0;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    rig.group.position.set(x, game.physics.ground0(x, z), z); rig.group.rotation.y = ry;
    const stripeM = mat(0xffffff, { roughness: 0.4, map: TEX.candyCane() });
    this.taffy = group(0, 0, 0, game.world); noInk(mesh(G.cyl(0.028, 0.028, 1, 6), stripeM, { rx: PI / 2, shadow: 'none', parent: this.taffy }));
    this.hL = V3(); this.hR = V3(); this.folded = false;
    this.circle = game.physics.addCircle(this, x, z, 0.4);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig, t = this.t;
    rig.animate(0, false, dt, t);
    const pull = sin(t * 1.1) * 0.5 + 0.5;   // 0 = folded in close to the chest, 1 = arms out and the rope stretched taut
    if (!rig.gesture) for (const A of rig.arms) {
      A.sh.rotation.x = damp(A.sh.rotation.x, -1.1, 8, dt);
      A.sh.rotation.z = (A === rig.arms[0] ? 1 : -1) * (0.3 + pull * 0.25);
      A.el.rotation.x = damp(A.el.rotation.x, -1.8 + pull * 1.5, 8, dt);
    }
    rig.hands[0].getWorldPosition(this.hL); rig.hands[1].getWorldPosition(this.hR);
    const len = max(0.05, this.hL.distanceTo(this.hR));
    this.taffy.position.copy(this.hL).lerp(this.hR, 0.5); this.taffy.lookAt(this.hR); this.taffy.scale.set(1, 1, len);
    const folded = pull < 0.1;
    if (folded && !this.folded) this.game.fx.emit(this.taffy.position.x, this.taffy.position.y, this.taffy.position.z, { count: 5, colors: [0xffffff, 0xffe9f4], speed: 0.5, up: 0.4, life: 0.4, gravity: 3 });
    this.folded = folded;
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- icer: stands over a tray of bare cookies (makeCookieTray(), 60-props.js), a piping bag in the working hand; a firm squeeze lands a fresh dab of icing on the next cookie in the row, one at a time, until the whole tray's decorated — then one more empty squeeze wipes it clean with a puff and the next batch starts from bare dough again
class Icer {
  constructor(game, rig, tray, { x, z, ry = 0, cries = null, cryIcon = '🍪', t0 = null, cryT0 = null, cyc = 1.6 }) {
    this.game = game; this.rig = rig; this.tray = tray; this.x = x; this.z = z; this.t = t0 ?? rnd() * 10; this.look = 0; this.lookW = 0;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    this.cyc = cyc; this.n = tray.userData.dabs.length; this.done = 0; this.squeezed = false; this.p = V3();
    rig.group.position.set(x, game.physics.ground0(x, z), z); rig.group.rotation.y = ry;
    const tx = x + sin(ry) * 0.5, tz = z + cos(ry) * 0.5, gy = game.physics.ground0(tx, tz);
    tray.position.set(tx, gy, tz); tray.rotation.y = ry; game.world.add(tray);
    const bagM = mat(0xfff8ef, { roughness: 0.5 }), tipM = mat(0xd9c9a8, { roughness: 0.6 });
    this.bag = group(0, -0.03, 0.06, rig.hands[1]);
    mesh(G.cone(0.05, 0.14, 8), bagM, { y: 0.08, rx: PI, parent: this.bag });   // the piping bag, point down
    mesh(G.cyl(0.012, 0.012, 0.03, 6), tipM, { y: -0.01, parent: this.bag });   // its nozzle tip
    game.physics.addBox(tx, gy + tray.userData.counterH / 2, tz, tray.userData.w + 0.05, tray.userData.counterH, 0.3, { cam: false });
    this.circle = game.physics.addCircle(this, x, z, 0.4);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig;
    rig.animate(0, false, dt, this.t);
    for (const L of rig.legs) { L.hip.rotation.x = damp(L.hip.rotation.x, -0.05, 6, dt); L.knee.rotation.x = damp(L.knee.rotation.x, 0.08, 6, dt); L.ankle.rotation.x = 0; }
    const ph = (this.t % this.cyc) / this.cyc;
    if (ph < 0.08) this.squeezed = false;
    const squeeze = ph < 0.35 ? sin(ph / 0.35 * PI) : 0;   // one firm push partway through the cycle, then a rest
    if (!rig.gesture) {
      const A = rig.arms[1], B = rig.arms[0];
      A.sh.rotation.x = damp(A.sh.rotation.x, -1.3 - squeeze * 0.15, 12, dt); A.el.rotation.x = damp(A.el.rotation.x, -1.6 + squeeze * 0.3, 12, dt); A.sh.rotation.z = -0.15;
      B.sh.rotation.x = damp(B.sh.rotation.x, -0.9, 9, dt); B.el.rotation.x = damp(B.el.rotation.x, -1.1, 9, dt); B.sh.rotation.z = 0.3;   // the other hand, steadying the tray
    }
    rig.spine.rotation.x = damp(rig.spine.rotation.x, 0.3, 6, dt); rig.head.rotation.x = damp(rig.head.rotation.x, 0.3, 6, dt); rig.body.position.y = 0;
    if (!this.squeezed && ph >= 0.3) {
      this.squeezed = true;
      if (this.done >= this.n) {   // the tray's full: wipe every dab and start the next batch from bare dough
        for (const d of this.tray.userData.dabs) d.visible = false;
        SFX.poof(); this.tray.getWorldPosition(this.p);
        this.game.fx.emit(this.p.x, this.p.y + 0.06, this.p.z, { count: 6, colors: [0xffffff, 0xfff0d8], speed: 0.6, up: 0.6, life: 0.4, gravity: 5 });
        this.done = 0;
      } else {
        const dab = this.tray.userData.dabs[this.done]; dab.visible = true; SFX.click();
        dab.getWorldPosition(this.p);
        this.game.fx.emit(this.p.x, this.p.y, this.p.z, { count: 4, colors: [0xffffff, 0xfff0d8], speed: 0.5, up: 0.5, life: 0.3, gravity: 6 });
        this.done++;
      }
    }
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- knitter: seated, two needles tucked in one hand click back and forth, and the knitted strip between them actually grows row by row — until it's long enough, when it's cast off (a little puff of fluff, a fresh colour) and the next one starts from nothing
class Knitter {
  constructor(game, rig, { x, z, ry = 0, seat = 0.72, side = 1, stripes = [0xff6fb5, 0x7fd7ff, 0xffd54a], cries = null, cryIcon = '🧶', t0 = null, cryT0 = null, rowT0 = null, period0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.side = side; this.t = t0 ?? rnd() * 10;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    this.look = 0; this.lookW = 0; this.tipT = 0; this.tipped = false;
    this.stripes = stripes; this.rowT = rowT0 ?? rnd() * 6; this.period = period0 ?? rnd.range(14, 19); this.maxLen = 0.42;
    rig.group.position.set(x, game.physics.ground0(x, z) + seat - 0.9 * rig.k + 0.02, z); rig.group.rotation.y = ry;
    const needleM = mat(0xd9a066, { roughness: 0.75 });
    const work = group(0, 0.03, 0.12, rig.hands[side > 0 ? 1 : 0]); work.rotation.x = -0.8;   // the needle pair rides the working hand, same trick Stirrer's spoon already uses
    for (const sx of [-0.045, 0.045]) mesh(G.cyl(0.009, 0.009, 0.3, 6), needleM, { x: sx, y: 0.15, parent: work });
    this.scarfMat = mat(stripes[0], { roughness: 0.92 });
    this.scarf = mesh(G.box(0.14, 1, 0.014), this.scarfMat, { y: 0.1, parent: work });   // unit-height box, scaled/repositioned every frame so the top edge stays pinned under the needles while the bottom grows down
    this.scarf.scale.y = 0.05;
    this.circle = game.physics.addCircle(this, x, z, 0.3);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig, click = this.t * 6.5;
    rig.animate(0, false, dt, this.t);
    for (const L of rig.legs) { L.hip.rotation.x = -PI / 2 + 0.12; L.knee.rotation.x = PI / 2 - 0.2; L.ankle.rotation.x = 0.1; }
    if (!rig.gesture) {
      const workArm = rig.arms[this.side > 0 ? 1 : 0], steadyArm = rig.arms[this.side > 0 ? 0 : 1];
      workArm.sh.rotation.x = damp(workArm.sh.rotation.x, -0.5 + sin(click) * 0.08, 10, dt); workArm.el.rotation.x = damp(workArm.el.rotation.x, -1.15 + cos(click) * 0.12, 10, dt);
      workArm.sh.rotation.z = (this.side > 0 ? -1 : 1) * 0.22;
      steadyArm.sh.rotation.x = damp(steadyArm.sh.rotation.x, -0.5 + sin(click + PI) * 0.08, 10, dt); steadyArm.el.rotation.x = damp(steadyArm.el.rotation.x, -1.15 + cos(click + PI) * 0.12, 10, dt);
      steadyArm.sh.rotation.z = (this.side > 0 ? 1 : -1) * 0.18;
    }
    rig.body.position.y = 0; rig.spine.rotation.x = damp(rig.spine.rotation.x, -0.08, 6, dt);
    this.rowT += dt;
    if (this.rowT >= this.period) {   // cast off: a fresh colour, a puff of fluff, and the strip starts again from nothing
      this.rowT -= this.period; this.scarfMat.color.setHex(rnd.pick(this.stripes)); SFX.poof();
      const a = rig.group.rotation.y, p = rig.group.position;
      this.game.fx.emit(p.x + sin(a) * 0.3, p.y + 0.75, p.z + cos(a) * 0.3, { count: 5, colors: [0xffffff, 0xe8d9c0], speed: 0.5, up: 0.4, life: 0.6, gravity: 2 });
    }
    const len = max(0.05, (this.rowT / this.period) * this.maxLen);
    this.scarf.scale.y = len; this.scarf.position.y = 0.1 - len / 2;
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- ventriloquist: seated, a dummy perched upright on the near knee braced in the steady hand the same way Whittler's wood block and Knitter's needles already ride a hand — its hinged lower jaw claps away in a steady comic patter off the world clock alone, no speaking flag to track
class Ventriloquist {
  constructor(game, rig, { x, z, ry = 0, seat = 0.48, side = 1, suitColor = 0x2a3a5a, hairColor = 0x2a2018, bowColor = 0xc82838, cries = null, cryIcon = '\ud83c\udfad', t0 = null, cryT0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.side = side; this.t = t0 ?? rnd() * 10; this.look = 0; this.lookW = 0; this.tipT = 0; this.tipped = false;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    rig.group.position.set(x, game.physics.ground0(x, z) + seat - 0.9 * rig.k + 0.02, z); rig.group.rotation.y = ry;
    const holdHand = rig.hands[side > 0 ? 1 : 0];
    const hold = group(0, 0.02, 0.06, holdHand); hold.rotation.x = -0.5;   // braces the dummy upright against the near knee, same trick Whittler's own wood block already uses
    const skin = mat(0xe8b894, { roughness: 0.6 }), suit = mat(suitColor, { roughness: 0.6 }), hairM = mat(hairColor, { roughness: 0.75 }), bowM = mat(bowColor, { roughness: 0.4 });
    mesh(G.capsule(0.05, 0.1, 8), suit, { y: 0.09, parent: hold });                                                    // the dummy's stubby torso
    mesh(G.box(0.05, 0.02, 0.014), bowM, { y: 0.15, z: 0.048, parent: hold });                                         // its painted bow tie
    const head = group(0, 0.19, 0, hold);
    mesh(G.sphere(0.055, 12, 10), skin, { parent: head });
    mesh(G.sphere(0.056, 10, 8), hairM, { y: 0.02, sy: 0.6, parent: head });                                           // painted-on hair cap
    for (const s of [-1, 1]) mesh(G.sphere(0.009, 6, 5), mat(0x1a1a1a, { roughness: 0.3 }), { x: s * 0.022, y: 0.01, z: 0.048, parent: head });   // button eyes
    mesh(G.cone(0.014, 0.02, 8), skin, { y: -0.01, z: 0.052, rx: PI / 2, parent: head });                              // little painted nose
    this.jaw = group(0, -0.025, 0.03, head);
    mesh(G.box(0.044, 0.022, 0.04), skin, { y: -0.008, z: 0.006, parent: this.jaw });                                  // the hinged lower jaw
    this.circle = game.physics.addCircle(this, x, z, 0.3);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig;
    rig.animate(0, false, dt, this.t);
    for (const L of rig.legs) { L.hip.rotation.x = -PI / 2 + 0.12; L.knee.rotation.x = PI / 2 - 0.2; L.ankle.rotation.x = 0.1; }
    if (!rig.gesture) {
      const holdArm = rig.arms[this.side > 0 ? 1 : 0], freeArm = rig.arms[this.side > 0 ? 0 : 1];
      holdArm.sh.rotation.x = damp(holdArm.sh.rotation.x, -0.6, 8, dt); holdArm.el.rotation.x = damp(holdArm.el.rotation.x, -1.3, 8, dt);
      holdArm.sh.rotation.z = (this.side > 0 ? -1 : 1) * 0.25;
      freeArm.sh.rotation.x = damp(freeArm.sh.rotation.x, -0.45, 8, dt); freeArm.el.rotation.x = damp(freeArm.el.rotation.x, -1.0, 8, dt);
    }
    rig.body.position.y = 0; rig.spine.rotation.x = damp(rig.spine.rotation.x, -0.08, 6, dt);
    this.jaw.rotation.x = 0.1 + max(0, sin(this.t * 7)) * 0.32;
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- crossword solver: seated, a folded puzzle pad rides the steady hand propped toward the face while a pencil in the other taps away above it — the grid's white squares darken into graphite marks one at a time in reading order until the whole thing's filled in, then a puff of eraser dust, the page turns, and a fresh blank grid starts
class Crossworder {
  constructor(game, rig, { x, z, ry = 0, seat = 0.72, side = 1, markColor = 0x3a3a3a, cries = null, cryIcon = '\u270f\ufe0f', t0 = null, cryT0 = null, fillT0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.side = side; this.t = t0 ?? rnd() * 10;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    this.look = 0; this.lookW = 0; this.tipT = 0; this.tipped = false;
    rig.group.position.set(x, game.physics.ground0(x, z) + seat - 0.9 * rig.k + 0.02, z); rig.group.rotation.y = ry;
    const padHand = rig.hands[side > 0 ? 0 : 1], penHand = rig.hands[side > 0 ? 1 : 0];
    const pad = group(0, 0.04, 0.14, padHand); pad.rotation.x = -1.0;   // the pad rides the steady hand, propped up toward the face, same trick Knitter's needles and Stirrer's spoon already use
    const paperM = mat(0xe8e2d0, { roughness: 0.95 }), lineM = mat(0x8a8072, { roughness: 0.85 }), blackM = mat(0x242424, { roughness: 0.8 });
    mesh(G.box(0.26, 0.22, 0.012), paperM, { parent: pad });
    const n = 5, cell = 0.044, half = n * cell / 2;
    for (let i = 1; i < n; i++) { const o = -half + i * cell;
      noInk(mesh(G.box(0.006, half * 2, 0.008), lineM, { x: o, z: 0.008, parent: pad }));
      noInk(mesh(G.box(half * 2, 0.006, 0.008), lineM, { y: o, z: 0.008, parent: pad })); }
    const pattern = ['W', 'W', 'W', 'W', 'B', 'W', 'B', 'B', 'B', 'W', 'W', 'W', 'W', 'W', 'W', 'W', 'B', 'B', 'B', 'W', 'B', 'W', 'W', 'W', 'W'];   // 180°-symmetric 5x5 mini grid, reading order top-left to bottom-right
    this.marks = pattern.map((c, i) => {
      const row = (i / n) | 0, col = i % n, cx = -half + cell * (col + 0.5), cy = half - cell * (row + 0.5);
      if (c === 'B') { noInk(mesh(G.box(cell - 0.004, cell - 0.004, 0.01), blackM, { x: cx, y: cy, z: 0.009, parent: pad })); return null; }
      const node = noInk(mesh(G.box(cell * 0.46, cell * 0.46, 0.01), mat(markColor, { roughness: 0.8 }), { x: cx, y: cy, z: 0.011, parent: pad }));
      node.visible = false; return node;
    }).filter(Boolean);
    const pencil = group(0, 0.02, 0.1, penHand); pencil.rotation.x = -0.75;   // the pencil rides the writing hand, same trick Stirrer's spoon already uses
    mesh(G.cyl(0.009, 0.009, 0.16, 6), mat(0xd9a056, { roughness: 0.8 }), { y: 0.08, parent: pencil });
    mesh(G.cone(0.009, 0.025, 6), mat(0x3a2a1a, { roughness: 0.6 }), { y: 0.175, parent: pencil });
    this.fillPeriod = 1.15; this.holdDur = 3.2; this.total = this.marks.length * this.fillPeriod + this.holdDur;
    this.fillT = fillT0 ?? rnd() * this.total;
    this.circle = game.physics.addCircle(this, x, z, 0.3);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig, tap = this.t * 5.5;
    rig.animate(0, false, dt, this.t);
    for (const L of rig.legs) { L.hip.rotation.x = -PI / 2 + 0.12; L.knee.rotation.x = PI / 2 - 0.2; L.ankle.rotation.x = 0.1; }
    if (!rig.gesture) {
      const penArm = rig.arms[this.side > 0 ? 1 : 0], padArm = rig.arms[this.side > 0 ? 0 : 1];
      penArm.sh.rotation.x = damp(penArm.sh.rotation.x, -0.85 + sin(tap) * 0.1, 10, dt); penArm.el.rotation.x = damp(penArm.el.rotation.x, -1.2 + cos(tap) * 0.12, 10, dt);
      penArm.sh.rotation.z = (this.side > 0 ? -1 : 1) * 0.2;
      padArm.sh.rotation.x = damp(padArm.sh.rotation.x, -0.95, 10, dt); padArm.el.rotation.x = damp(padArm.el.rotation.x, -1.3, 10, dt);
      padArm.sh.rotation.z = (this.side > 0 ? 1 : -1) * 0.22;
    }
    rig.body.position.y = 0; rig.spine.rotation.x = damp(rig.spine.rotation.x, 0.22, 6, dt); rig.head.rotation.x = damp(rig.head.rotation.x, 0.28, 6, dt);
    this.fillT += dt;
    if (this.fillT >= this.total) {   // the puzzle's finished: a puff of eraser dust, the page turns, and a fresh blank grid starts
      this.fillT -= this.total; for (const m of this.marks) m.visible = false; SFX.poof();
      const a = rig.group.rotation.y, p = rig.group.position;
      this.game.fx.emit(p.x + sin(a) * 0.3, p.y + 0.7, p.z + cos(a) * 0.3, { count: 4, colors: [0xe8e2d0, 0xffffff], speed: 0.4, up: 0.4, life: 0.5, gravity: 3 });
    } else {
      const shown = min(this.marks.length, floor(this.fillT / this.fillPeriod));
      for (let i = 0; i < this.marks.length; i++) this.marks[i].visible = i < shown;
    }
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- cube solver: a small twisty puzzle cube held up in both hands, two of its faces picked out sticker by sticker (nine apiece) until each is a single solid colour, the same "reveal one piece at a time, then pop and start over" clock Crossworder's own grid and Potter's own rising pot already use, just colouring in squares instead of filling them in or growing something taller
class CubeSolver {
  // `side` picks which hand does the main holding, the same left/right choice `Crossworder`'s own pad
  // hand already takes. `cycleT0`/`cryT0` seed the solve clock and first cry countdown from a
  // caller-supplied value instead of the shared global `rnd()` sequence, the same escape hatch every
  // sibling controller in this file carries.
  constructor(game, rig, { x, z, ry = 0, side = 1, cries = null, cryIcon = '\ud83e\udde9', t0 = null, cryT0 = null, cycleT0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.side = side; this.t = t0 ?? rnd() * 10;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    this.look = 0; this.lookW = 0; this.tipT = 0; this.tipped = false;
    rig.group.position.set(x, game.physics.ground0(x, z), z); rig.group.rotation.y = ry;
    const mainHand = rig.hands[side > 0 ? 0 : 1];
    const cube = group(0, 0.05, 0.1, mainHand); cube.rotation.x = -0.55; cube.rotation.y = (side > 0 ? 1 : -1) * 0.15;   // tilted back so both the front and top faces read, the same prop-toward-the-face trick Crossworder's own pad already uses
    const PALETTE = [0xf7f3ec, 0xffd54a, 0xd62839, 0xff8c2b, 0x2e9e6e, 0x3f6fd6];   // white, yellow, red, orange, green, blue — the six classic cube colours
    const cs = 0.095;
    mesh(G.box(cs, cs, cs), mat(0x1a1a1a, { roughness: 0.5 }), { parent: cube });
    const cell = 0.028, half = cell * 1.5, off = cs / 2 + 0.002;
    const cellXY = (i) => { const row = (i / 3) | 0, col = i % 3; return [-half + cell * (col + 0.5), half - cell * (row + 0.5)]; };
    const stickers = [];
    for (let i = 0; i < 9; i++) { const [sx, sy] = cellXY(i); stickers.push(mesh(G.box(cell - 0.004, cell - 0.004, 0.006), mat(PALETTE[0], { roughness: 0.7 }), { x: sx, y: sy, z: off, parent: cube })); }
    for (let i = 0; i < 9; i++) { const [sx, sz] = cellXY(i); stickers.push(mesh(G.box(cell - 0.004, 0.006, cell - 0.004), mat(PALETTE[0], { roughness: 0.7 }), { x: sx, y: off, z: sz, parent: cube })); }
    this.stickers = stickers; this.PALETTE = PALETTE;
    this.lockPeriod = 0.5; this.holdDur = 2.2; this.total = 18 * this.lockPeriod + this.holdDur;
    this.reshuffle();
    this.cycleT = cycleT0 ?? rnd() * this.total;
    this.circle = game.physics.addCircle(this, x, z, 0.32);
    greetable(game, this);
  }
  /** Picks a fresh pair of target colours, a fresh scramble and a fresh reveal order for the next cycle. */
  reshuffle() {
    this.frontColor = rnd.pick(this.PALETTE); this.topColor = rnd.pick(this.PALETTE.filter((c) => c !== this.frontColor));
    this.scrambleColors = this.stickers.map(() => rnd.pick(this.PALETTE));
    const order = [...Array(18).keys()];
    for (let i = order.length - 1; i > 0; i--) { const j = floor(rnd() * (i + 1)); const tmp = order[i]; order[i] = order[j]; order[j] = tmp; }
    this.rank = new Array(18); order.forEach((idx, k) => { this.rank[idx] = k; });
  }
  update(dt) {
    this.t += dt; const rig = this.rig;
    rig.animate(0, false, dt, this.t);
    if (!rig.gesture) {
      const mainArm = rig.arms[this.side > 0 ? 0 : 1], offArm = rig.arms[this.side > 0 ? 1 : 0];
      mainArm.sh.rotation.x = damp(mainArm.sh.rotation.x, -1.05, 10, dt); mainArm.el.rotation.x = damp(mainArm.el.rotation.x, -1.35, 10, dt); mainArm.sh.rotation.z = (this.side > 0 ? 1 : -1) * 0.18;
      offArm.sh.rotation.x = damp(offArm.sh.rotation.x, -1.0, 10, dt); offArm.el.rotation.x = damp(offArm.el.rotation.x, -1.3, 10, dt); offArm.sh.rotation.z = (this.side > 0 ? -1 : 1) * 0.22;
    }
    rig.head.rotation.x = damp(rig.head.rotation.x, 0.3, 6, dt); rig.spine.rotation.x = damp(rig.spine.rotation.x, 0.12, 6, dt);
    this.cycleT += dt;
    if (this.cycleT >= this.total) {   // solved and held a moment: a puff of dust in both finished colours, then a fresh scramble
      this.cycleT -= this.total; SFX.poof();
      const a = rig.group.rotation.y, p = rig.group.position;
      this.game.fx.emit(p.x + sin(a) * 0.3, p.y + 1.1, p.z + cos(a) * 0.3, { count: 6, colors: [this.frontColor, this.topColor], speed: 0.6, up: 0.6, life: 0.5, gravity: 4 });
      this.reshuffle();
    }
    const lockedCount = min(18, floor(this.cycleT / this.lockPeriod));
    for (let i = 0; i < 18; i++) {
      const locked = this.rank[i] < lockedCount, color = locked ? (i < 9 ? this.frontColor : this.topColor) : this.scrambleColors[i];
      this.stickers[i].material.color.setHex(color);
    }
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- domino toppler: a kid kneels behind a short row of standing
// domino tiles (built straight into the class, no prop factory needed, the same free-standing-group trick
// `SnowmanBuilder`'s own snowman already uses), reaches out to flick the lead tile, and watches the row topple
// one by one in a wave down the line; once the last one is down and the row's held flat a moment, a puff of
// dust and they all pop back upright for another go.
class DominoToppler {
  // `t0`/`cryT0`/`cycleT0` seed the pose clock, the first cry countdown and the fall-cycle clock from a
  // caller-supplied value instead of the shared global `rnd()` sequence, the same spare-the-sequence escape
  // hatch every sibling controller in this file already carries.
  constructor(game, rig, { x, z, ry = 0, n = 7, side = 1, tileColor = 0xf3ead8, pipColor = 0x1a1a1a, cries = null, cryIcon = '▪️', t0 = null, cryT0 = null, cycleT0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.side = side; this.t = t0 ?? rnd() * 10;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    this.look = 0; this.lookW = 0; this.tipT = 0; this.tipped = false;
    rig.group.rotation.y = ry;
    rig.group.position.set(x, game.physics.ground0(x, z) - 0.4 * rig.k + 0.05, z);   // shins flat on the ground, same kneel as `Jacks`/`MarbleShooter`
    const [rowX, rowZ] = localXZ(x, z, 0, 0.42, ry); this.rowX = rowX; this.rowZ = rowZ;   // the row sits just past the kid's own knees, straight ahead
    const tileW = 0.05, tileH = 0.16, tileD = 0.028, gap = 0.1;
    const tm = mat(tileColor, { roughness: 0.4 }), pm = mat(pipColor, { roughness: 0.6 });
    this.n = n; this.tiles = [];
    const y0 = game.physics.ground0(rowX, rowZ);
    for (let i = 0; i < n; i++) {
      const ox = (i - (n - 1) / 2) * gap, [tx, tz] = localXZ(x, z, ox, 0.42, ry);
      const g = group(tx, y0, tz, game.world); g.rotation.y = ry;
      mesh(G.box(tileW, tileH, tileD), tm, { y: tileH / 2, parent: g });
      for (const py of [tileH * 0.68, tileH * 0.32]) mesh(G.sphere(0.008, 6, 5), pm, { y: py, z: tileD / 2 + 0.002, shadow: 'none', parent: g });   // a pip or two on the face toward the kid
      this.tiles.push(g);
    }
    this.fallDur = 0.3; this.stagger = 0.22; this.holdDur = 1.6;
    this.total = (n - 1) * this.stagger + this.fallDur + this.holdDur;
    this.cycleT = cycleT0 ?? rnd() * this.total;
    this.circle = game.physics.addCircle(this, x, z, 0.55);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig;
    rig.animate(0, false, dt, this.t);
    for (const L of rig.legs) { L.hip.rotation.x = damp(L.hip.rotation.x, -0.05, 6, dt); L.knee.rotation.x = PI / 2 + 0.05; L.ankle.rotation.x = 0.9; }
    rig.spine.rotation.x = damp(rig.spine.rotation.x, 0.32, 6, dt); rig.body.position.y = 0; rig.head.rotation.x = damp(rig.head.rotation.x, 0.3, 6, dt);
    this.cycleT += dt;
    if (this.cycleT >= this.total) {   // the last tile's held flat a moment: a puff of dust, and the whole row pops back upright
      this.cycleT -= this.total; SFX.poof();
      this.game.fx.emit(this.rowX, rig.group.position.y + 0.3, this.rowZ, { count: 5, colors: [0xf3ead8, 0xd8cdb8], speed: 0.5, up: 0.5, life: 0.5, gravity: 4 });
    }
    for (let i = 0; i < this.n; i++) {
      const start = i * this.stagger, u = min(1, max(0, (this.cycleT - start) / this.fallDur));
      this.tiles[i].rotation.x = -u * (PI / 2 - 0.08);
    }
    if (!rig.gesture) {
      const mainArm = rig.arms[this.side > 0 ? 0 : 1], offArm = rig.arms[this.side > 0 ? 1 : 0];
      const flicking = this.cycleT < this.stagger + this.fallDur;   // reaches for the lead tile right at the start of every cycle
      mainArm.sh.rotation.x = damp(mainArm.sh.rotation.x, flicking ? -0.9 : -0.3, 10, dt); mainArm.el.rotation.x = damp(mainArm.el.rotation.x, flicking ? -1.1 : -0.5, 10, dt); mainArm.sh.rotation.z = (this.side > 0 ? 1 : -1) * 0.3;
      offArm.sh.rotation.x = damp(offArm.sh.rotation.x, -0.25, 8, dt); offArm.el.rotation.x = damp(offArm.el.rotation.x, -0.4, 8, dt); offArm.sh.rotation.z = (this.side > 0 ? -1 : 1) * 0.15;
    }
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- jigsaw puzzler: a kid kneels behind a small
// 3x3 picture frame laid flat on the ground (sky over a sun over grass), with the nine loose pieces scattered in
// a little pile off to one side; one by one a piece lifts, hops across and settles into its own slot, turning
// right-side up as it lands, until the whole picture's assembled and held a moment — then a puff of dust and
// every piece scatters back to the pile, reshuffled, for another go. Same "reveal one piece at a time, then pop
// and reset" clock `Crossworder`'s own grid and `CubeSolver`'s own stickers already use, just moving pieces
// through space instead of only changing what's drawn on them, the same pile-to-placed hop `Jacks`'s own scooped-
// up jacks already use for the opposite trip.
class JigsawPuzzler {
  // `side` picks which side of the kid the scatter pile sits on; the main (placing) hand is the one on that
  // side, the same left/right choice every sibling controller in this file already takes. `t0`/`cryT0`/`cycleT0`
  // seed the pose clock, the first cry countdown and the solve clock from a caller-supplied value instead of the
  // shared global `rnd()` sequence, the same spare-the-sequence escape hatch every sibling controller carries.
  constructor(game, rig, { x, z, ry = 0, side = 1, cries = null, cryIcon = '\ud83e\udde9', t0 = null, cryT0 = null, cycleT0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.side = side; this.t = t0 ?? rnd() * 10;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    this.look = 0; this.lookW = 0; this.tipT = 0; this.tipped = false;
    rig.group.rotation.y = ry;
    rig.group.position.set(x, game.physics.ground0(x, z) - 0.4 * rig.k + 0.05, z);   // shins flat on the ground, same kneel as `Jacks`/`DominoToppler`
    const n = 3, cell = 0.095, half = n * cell / 2, pieceT = 0.012;
    const [boardX, boardZ] = localXZ(x, z, 0, 0.42, ry); this.boardX = boardX; this.boardZ = boardZ;
    const [pileX, pileZ] = localXZ(x, z, side * 0.34, 0.46, ry); this.pileX = pileX; this.pileZ = pileZ;   // the scatter pile sits off to the placing-hand side, clear of the frame's own footprint
    const y0 = game.physics.ground0(boardX, boardZ);
    const frameM = mat(0x6b4a30, { roughness: 0.75 });
    for (const [fx, fz, fw, fd] of [[0, half + 0.01, n * cell + 0.03, 0.02], [0, -half - 0.01, n * cell + 0.03, 0.02], [half + 0.01, 0, 0.02, n * cell + 0.03], [-half - 0.01, 0, 0.02, n * cell + 0.03]]) {
      const [tx, tz] = localXZ(boardX, boardZ, fx, fz, ry);
      mesh(G.box(fw, 0.03, fd), frameM, { x: tx, y: y0 + 0.015, z: tz, ry, parent: game.world });
    }
    const PICTURE = [0x7ec8e3, 0x7ec8e3, 0x7ec8e3, 0x7ec8e3, 0xffcf40, 0x7ec8e3, 0x4e8c3f, 0x4e8c3f, 0x4e8c3f];   // sky over a sun over grass, read row by row, farthest row first
    this.pieces = PICTURE.map((color, i) => {
      const row = (i / n) | 0, col = i % n;
      const slotLx = -half + cell * (col + 0.5), slotLz = half - cell * (row + 0.5);
      const [slotX, slotZ] = localXZ(boardX, boardZ, slotLx, slotLz, ry);
      const jitterA = rnd() * TAU, jitterR = rnd.range(0.02, 0.09);
      const [pileSx, pileSz] = [pileX + cos(jitterA) * jitterR, pileZ + sin(jitterA) * jitterR];
      const m = mesh(G.box(cell - 0.006, pieceT, cell - 0.006), mat(color, { roughness: 0.6 }), { x: pileSx, y: y0 + pieceT / 2 + 0.002, z: pileSz, parent: game.world });
      return { mesh: m, slotX, slotZ, pileX: pileSx, pileZ: pileSz, twist: rnd.range(-0.7, 0.7), y0 };
    });
    this.order = [...Array(n * n).keys()];
    for (let i = this.order.length - 1; i > 0; i--) { const j = floor(rnd() * (i + 1)); [this.order[i], this.order[j]] = [this.order[j], this.order[i]]; }
    this.lockPeriod = 0.6; this.moveDur = 0.35; this.holdDur = 1.8; this.total = this.pieces.length * this.lockPeriod + this.holdDur;
    this.cycleT = cycleT0 ?? rnd() * this.total;
    this.circle = game.physics.addCircle(this, x, z, 0.55);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig;
    rig.animate(0, false, dt, this.t);
    for (const L of rig.legs) { L.hip.rotation.x = damp(L.hip.rotation.x, -0.05, 6, dt); L.knee.rotation.x = PI / 2 + 0.05; L.ankle.rotation.x = 0.9; }
    rig.spine.rotation.x = damp(rig.spine.rotation.x, 0.32, 6, dt); rig.body.position.y = 0; rig.head.rotation.x = damp(rig.head.rotation.x, 0.3, 6, dt);
    this.cycleT += dt;
    let placing = false;
    if (this.cycleT >= this.total) {   // the picture's held complete a moment: a puff of dust, every piece scatters back to the pile, reshuffled
      this.cycleT -= this.total; SFX.poof();
      this.game.fx.emit(this.boardX, this.pieces[0].y0 + 0.3, this.boardZ, { count: 5, colors: [0x7ec8e3, 0xffcf40, 0x4e8c3f], speed: 0.5, up: 0.5, life: 0.5, gravity: 4 });
      for (let i = this.order.length - 1; i > 0; i--) { const j = floor(rnd() * (i + 1)); [this.order[i], this.order[j]] = [this.order[j], this.order[i]]; }
      for (const p of this.pieces) p.twist = rnd.range(-0.7, 0.7);
    }
    for (let k = 0; k < this.pieces.length; k++) {
      const p = this.pieces[this.order[k]], start = k * this.lockPeriod, u = min(1, max(0, (this.cycleT - start) / this.moveDur));
      if (u > 0 && u < 1) placing = true;
      const hop = sin(min(u, 1) * PI) * 0.05;
      p.mesh.position.set(lerp(p.pileX, p.slotX, u), p.y0 + 0.008 + hop, lerp(p.pileZ, p.slotZ, u));
      p.mesh.rotation.y = lerp(p.twist, 0, u);
    }
    if (!rig.gesture) {
      const mainArm = rig.arms[this.side > 0 ? 0 : 1], offArm = rig.arms[this.side > 0 ? 1 : 0];
      mainArm.sh.rotation.x = damp(mainArm.sh.rotation.x, placing ? -1.0 : -0.5, 10, dt); mainArm.el.rotation.x = damp(mainArm.el.rotation.x, placing ? -1.25 : -0.7, 10, dt); mainArm.sh.rotation.z = (this.side > 0 ? 1 : -1) * 0.25;
      offArm.sh.rotation.x = damp(offArm.sh.rotation.x, -0.4, 8, dt); offArm.el.rotation.x = damp(offArm.el.rotation.x, -0.55, 8, dt); offArm.sh.rotation.z = (this.side > 0 ? -1 : 1) * 0.18;
    }
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- plate spinner: a thin stick held straight up in one hand, a painted plate balanced flat on its tip and spinning hard — as the spin winds down the plate tips further and further off level, right up to the edge of toppling, until a quick flick of the wrist snaps it back flat and spinning fast again, over and over, never once actually dropping it
class PlateSpinner {
  // t0/cryT0 seed the pose clock and first cry countdown, spinT0 the plate's own starting spin speed;
  // `rand` lets a caller hand in its own world-local seeded `r()` for all three plus the standing
  // rig's own idle gestures (passed on to `rig.animate` below), the same spare-the-sequence trick
  // `TicTacToe`/`HandClapGame`/`Checkers` already take — every existing call site leaves it unset and
  // draws off the shared `rnd()`, unchanged.
  constructor(game, rig, { x, z, ry = 0, plateColor = 0xff6fb5, dotColor = 0xffe066, cries = null, cryIcon = '🍽️', t0 = null, cryT0 = null, spinT0 = null, rand = rnd }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.rand = rand; this.t = t0 ?? rand() * 10;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rand.range(4, 9)) : 0;
    this.maxSpin = 11; this.minSpin = 1.8; this.decay = 1.7; this.catchDur = 0.42;   // ~5.4s of winding down, then a snap back to full speed
    this.spin = spinT0 ?? rand.range(this.minSpin, this.maxSpin); this.catching = false; this.catchT = 0;
    rig.group.position.set(x, game.physics.ground0(x, z), z); rig.group.rotation.y = ry;
    const hand = rig.hands[1];
    this.stick = group(0, 0, 0, hand);
    mesh(G.cyl(0.01, 0.01, 0.62, 8), mat(0x6b4a30, { roughness: 0.7 }), { y: 0.31, parent: this.stick });
    this.plate = group(0, 0.62, 0, this.stick);
    mesh(G.cyl(0.11, 0.11, 0.015, 18), mat(plateColor, { roughness: 0.45 }), { parent: this.plate });
    mesh(G.cyl(0.02, 0.02, 0.016, 10), mat(dotColor, { roughness: 0.5 }), { x: 0.07, parent: this.plate });   // off-centre dot, so the spin (and the slowing of it) reads even from the side
    this.circle = game.physics.addCircle(this, x, z, 0.35);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig;
    rig.animate(0, false, dt, this.t, this.rand);
    if (this.catching) {
      this.catchT += dt; const u = min(1, this.catchT / this.catchDur);
      this.plate.rotation.x = damp(this.plate.rotation.x, 0, 16, dt); this.plate.rotation.z = damp(this.plate.rotation.z, 0, 16, dt);
      if (!rig.gesture) { const A = rig.arms[1]; A.sh.rotation.x = damp(A.sh.rotation.x, -2.5 - sin(u * PI) * 0.35, 18, dt); A.el.rotation.x = damp(A.el.rotation.x, -0.1 - sin(u * PI) * 0.3, 18, dt); A.sh.rotation.z = -0.1; }
      if (u >= 1) { this.catching = false; this.spin = this.maxSpin; }
    } else {
      this.spin = max(0, this.spin - this.decay * dt);
      this.plate.rotation.y += dt * this.spin * 1.6;
      const wobble = 1 - this.spin / this.maxSpin;   // 0 while it's spinning fast, climbing to 1 as it slows toward the catch
      this.plate.rotation.x = sin(this.t * 9.1) * wobble * 0.55; this.plate.rotation.z = cos(this.t * 7.3) * wobble * 0.5;
      if (!rig.gesture) { const A = rig.arms[1]; A.sh.rotation.x = damp(A.sh.rotation.x, -2.5, 9, dt); A.el.rotation.x = damp(A.el.rotation.x, -0.1, 9, dt); A.sh.rotation.z = -0.1; }
      if (this.spin <= this.minSpin) { this.catching = true; this.catchT = 0; SFX.click(); }
    }
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = this.rand.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + this.rand.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- balloon twister: a long balloon held up in one hand grows out of nothing as it's "blown up" — straight at first — then the other hand reaches up and bends it at the midpoint into a dog-leg loop, holds the finished shape up for a beat, then the whole thing shrinks back to nothing and the next one starts in a different colour, forever
class BalloonTwister {
  // t0/cryT0 seed the pose clock and first cry countdown; `rand` lets a caller hand in its own
  // world-local seeded `r()` for both plus the standing rig's own idle gestures (passed on to
  // `rig.animate` below), the same spare-the-sequence trick PlateSpinner/TicTacToe/HandClapGame/
  // Checkers already take — every existing call site that leaves it unset draws off the shared
  // `rnd()` instead, unchanged.
  constructor(game, rig, { x, z, ry = 0, colors = [0xff6f6f, 0xffd166, 0x6fcf97, 0x6fa8dc, 0xc38fe0], cries = null, cryIcon = '🎈', t0 = null, cryT0 = null, rand = rnd }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.rand = rand; this.t = t0 ?? rand() * 10;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rand.range(4, 9)) : 0;
    this.colors = colors; this.colorI = 0;
    this.inflateDur = 1.5; this.twistDur = 0.9; this.holdDur = 2.1; this.shrinkDur = 0.5; this.state = 'inflate'; this.stateT = 0;
    rig.group.position.set(x, game.physics.ground0(x, z), z); rig.group.rotation.y = ry;
    const hand = rig.hands[1];
    this.balloon = group(0, 0, 0, hand);
    this.balMat = mat(colors[0], { roughness: 0.35 });
    mesh(G.sphere(0.03, 8, 6), this.balMat, { parent: this.balloon });   // the knot, pinched in the hand
    this.seg1 = mesh(G.cyl(0.04, 0.045, 0.26, 10), this.balMat, { y: 0.13, parent: this.balloon });
    this.joint = group(0, 0.26, 0, this.balloon);
    this.seg2 = mesh(G.cyl(0.045, 0.035, 0.24, 10), this.balMat, { y: 0.12, parent: this.joint });
    this.tip = mesh(G.sphere(0.035, 8, 6), this.balMat, { y: 0.24, parent: this.joint });
    this.circle = game.physics.addCircle(this, x, z, 0.35);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig, A = rig.arms[1], A2 = rig.arms[0];
    rig.animate(0, false, dt, this.t, this.rand);
    this.stateT += dt;
    if (this.state === 'inflate') {
      const u = min(1, this.stateT / this.inflateDur);
      this.balloon.scale.setScalar(0.1 + u * 0.9); this.joint.rotation.z = 0;
      if (!rig.gesture) { A.sh.rotation.x = damp(A.sh.rotation.x, -1.9, 9, dt); A.el.rotation.x = damp(A.el.rotation.x, -0.3, 9, dt); A2.sh.rotation.x = damp(A2.sh.rotation.x, -0.5 - abs(sin(this.t * 11)) * 0.15, 9, dt); A2.el.rotation.x = damp(A2.el.rotation.x, -0.2, 9, dt); }
      if (u >= 1) { this.state = 'twist'; this.stateT = 0; SFX.click(); }
    } else if (this.state === 'twist') {
      const u = min(1, this.stateT / this.twistDur);
      this.joint.rotation.z = u * 2.3;
      if (!rig.gesture) { A.sh.rotation.x = damp(A.sh.rotation.x, -1.6, 10, dt); A2.sh.rotation.x = damp(A2.sh.rotation.x, -1.5 - u * 0.3, 10, dt); A2.el.rotation.x = damp(A2.el.rotation.x, -1.1, 10, dt); A2.sh.rotation.z = damp(A2.sh.rotation.z, 0.3, 10, dt); }
      if (u >= 1) { this.state = 'hold'; this.stateT = 0; }
    } else if (this.state === 'hold') {
      this.balloon.position.y = sin(this.t * 2.4) * 0.025;
      if (!rig.gesture) { A.sh.rotation.x = damp(A.sh.rotation.x, -2.1, 8, dt); A2.sh.rotation.x = damp(A2.sh.rotation.x, -0.3, 8, dt); A2.el.rotation.x = damp(A2.el.rotation.x, -0.2, 8, dt); A2.sh.rotation.z = damp(A2.sh.rotation.z, 0, 8, dt); }
      if (this.stateT >= this.holdDur) { this.state = 'shrink'; this.stateT = 0; }
    } else {   // shrink
      const u = min(1, this.stateT / this.shrinkDur);
      this.balloon.scale.setScalar(max(0.1, 1 - u)); this.balloon.position.y = damp(this.balloon.position.y, 0, 14, dt);
      if (u >= 1) {
        this.state = 'inflate'; this.stateT = 0; this.joint.rotation.z = 0;
        this.colorI = (this.colorI + 1) % this.colors.length; this.balMat.color.setHex(this.colors[this.colorI]);
      }
    }
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = this.rand.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + this.rand.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- boxer: shadow-boxing on the spot — a bouncing guard, rocking from foot to foot, throwing a jab-cross combo every couple of seconds that snaps an arm straight out and back before settling back on guard, forever
class Boxer {
  // t0/cryT0 seed the pose clock and first cry countdown, punchT0 the first combo's own countdown;
  // `rand` lets a caller hand in its own world-local seeded `r()` for all three plus the standing
  // rig's own idle gestures (passed on to `rig.animate` below), the same spare-the-sequence trick
  // PlateSpinner/BalloonTwister/TicTacToe already take — every existing call site that leaves it
  // unset draws off the shared `rnd()` instead, unchanged.
  constructor(game, rig, { x, z, ry = 0, cries = null, cryIcon = '🥊', t0 = null, cryT0 = null, punchT0 = null, rand = rnd }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.rand = rand; this.t = t0 ?? rand() * 10;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rand.range(4, 9)) : 0;
    this.punchDur = 0.32; this.punch = 0; this.arm = 0; this.punchT = punchT0 ?? rand.range(0.8, 2.2);
    rig.group.position.set(x, game.physics.ground0(x, z), z); rig.group.rotation.y = ry;
    const gloveM = mat(0xcc2a2a, { roughness: 0.55 });   // a pair of padded fists, the only thing that marks this out from anyone else's idle stance
    for (const h of rig.hands) mesh(G.sphere(0.09, 10, 8), gloveM, { parent: h });
    this.circle = game.physics.addCircle(this, x, z, 0.4);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig;
    rig.animate(0, false, dt, this.t, this.rand);
    const bounce = abs(sin(this.t * 3.6));
    rig.body.position.y = bounce * 0.035; rig.spine.rotation.z = sin(this.t * 1.7) * 0.08;
    for (const L of rig.legs) { L.hip.rotation.x = -0.2 - bounce * 0.1; L.knee.rotation.x = 0.4 + bounce * 0.18; L.ankle.rotation.x = 0.08; }
    this.punch -= dt;
    if (!rig.gesture) for (let i = 0; i < 2; i++) {
      const A = rig.arms[i], guardZ = (i ? 1 : -1) * 0.35;
      let shx = -1.15, shz = guardZ, elx = -1.85;
      if (this.punch > 0 && this.arm === i) {
        const u = sin(min(1, 1 - this.punch / this.punchDur) * PI);   // straight out and back on a sine, quick
        shx = -1.15 - u * 0.8; shz = guardZ * (1 - u); elx = -1.85 + u * 1.75;
      }
      A.sh.rotation.x = damp(A.sh.rotation.x, shx, 16, dt); A.sh.rotation.z = damp(A.sh.rotation.z, shz, 12, dt); A.el.rotation.x = damp(A.el.rotation.x, elx, 16, dt);
    }
    this.punchT -= dt;
    if (this.punchT <= 0) { SFX.thunk(); this.punch = this.punchDur; this.arm = this.arm === 0 ? 1 : 0; this.punchT = this.rand.range(0.7, 2.0); }
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = this.rand.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + this.rand.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- darts: close-range overhand throw at a round board on a post (makeDartboard(), 60-props.js) planted a couple of metres out in front — the same wind-up/flight/stuck-pause shape Archer's own bow draw already uses, just one throwing arm instead of two, and the payload is a small dart lobbed overhand rather than a nocked arrow. Builds its own dart, the way StoneSkipper/BottleTosser build their own stone/bottle, rather than taking one as a parameter the way Archer takes its arrow.
class DartsPlayer {
  constructor(game, rig, { x, z, ry = 0, dist = 1.9, dur = 0.3, arc = 0.15, cries = null, cryIcon = '🎯', t0 = null, timer0 = null, cryT0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.ry = ry; this.dur = dur; this.arc = arc;
    this.t = t0 ?? rnd() * 10; this.state = 'wind'; this.timer = timer0 ?? rnd.range(0.6, 1.4); this.flight = 0;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(5, 10)) : 0;
    this.look = 0; this.lookW = 0;
    rig.group.position.set(x, game.physics.ground0(x, z), z); rig.group.rotation.y = ry;
    this.target = V3(x + sin(ry) * dist, game.physics.ground0(x, z) + 0.95 * rig.k + 0.3, z + cos(ry) * dist);
    this.dart = group(0, 0, 0);
    mesh(G.cyl(0.006, 0.007, 0.1, 6), mat(0x2a2a2a, { roughness: 0.6 }), { rx: PI / 2, parent: this.dart });                                   // barrel
    mesh(G.cone(0.012, 0.03, 6), mat(0xb8bcc2, { metalness: 0.55, roughness: 0.35 }), { z: -0.065, rx: -PI / 2, parent: this.dart });           // point, at local -Z so lookAt() faces it forward
    const finM = mat(0xcc2a2a, { roughness: 0.75 });
    for (let fi = 0; fi < 3; fi++) mesh(G.box(0.05, 0.001, 0.028), finM, { z: 0.045, rz: fi / 3 * TAU, shadow: 'none', parent: this.dart });     // flight
    this.dart.visible = false; this.dart.rotation.y = ry; game.world.add(this.dart);
    this.from = V3(); this.to = V3();
    this.circle = game.physics.addCircle(this, x, z, 0.35);
    greetable(game, this);
  }
  hand(v) { const k = this.rig.k; return v.set(this.x + sin(this.ry) * 0.1, this.game.physics.ground0(this.x, this.z) + 0.95 * k + 0.3, this.z + cos(this.ry) * 0.1); }
  update(dt) {
    this.t += dt; const rig = this.rig;
    rig.animate(0, false, dt, this.t);
    if (!rig.gesture) {   // one throwing arm: up near the ear while winding up, extended on release, relaxed while the dart sits stuck in the board
      const A = rig.arms[1];
      const [shx, shz, elx] = this.state === 'wind' ? [-1.95, 0.25, -1.85] : this.state === 'flight' ? [-0.25, -0.1, -0.1] : [-0.15, 0.05, -0.15];
      A.sh.rotation.x = damp(A.sh.rotation.x, shx, 10, dt); A.sh.rotation.z = damp(A.sh.rotation.z, shz, 8, dt); A.el.rotation.x = damp(A.el.rotation.x, elx, 10, dt);
    }
    if (this.state === 'wind') {
      this.timer -= dt; this.hand(this.dart.position); this.dart.visible = true; this.dart.lookAt(this.target);
      if (this.timer <= 0) { this.state = 'flight'; this.flight = 0; this.from.copy(this.dart.position); this.to.copy(this.target); SFX.bounce(); }
    } else if (this.state === 'flight') {
      this.flight += dt; const u = min(1, this.flight / this.dur);
      this.dart.position.copy(this.from).lerp(this.to, u); this.dart.position.y += sin(u * PI) * this.arc; this.dart.lookAt(this.to);
      if (u >= 1) {
        this.state = 'stuck'; this.timer = rnd.range(1.8, 3.0); SFX.thunk();
        this.game.fx.emit(this.to.x, this.to.y, this.to.z, { count: 4, colors: [0xd9c9a0, 0xffffff], speed: 0.5, up: 0.3, life: 0.35, gravity: 2.5, spread: 0.5 });
      }
    } else {   // stuck: a pause with the dart left standing in the board before the next one is drawn
      this.timer -= dt; if (this.timer <= 0) { this.state = 'wind'; this.dart.visible = false; this.timer = rnd.range(0.7, 1.6); }
    }
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- skittler: a kid rolls a wooden ball along the ground at a short row of garden skittles (English lawn skittles, not the ten-pin kind) planted a little way ahead — the same wind-up/travel/pause shape `DartsPlayer`'s own throw already uses, just along the ground instead of lobbed, and the payload knocks pins over instead of sticking in a board. The pins themselves build and topple exactly like `DominoToppler`'s own tiles — rotate flat, hold, a puff of dust, stand back up — just struck by a rolled ball instead of a flicking hand, and only a run of two or three goes down each time rather than the whole row at once, so it never looks like the same strike twice in a row.
class Skittler {
  constructor(game, rig, { x, z, ry = 0, dist = 2.4, n = 5, cries = null, cryIcon = '🎳', t0 = null, timer0 = null, cryT0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.ry = ry; this.dist = dist;
    this.t = t0 ?? rnd() * 10; this.state = 'wind'; this.timer = timer0 ?? rnd.range(0.7, 1.5); this.roll = 0; this.rollDur = 0.55;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    this.look = 0; this.lookW = 0;
    rig.group.position.set(x, game.physics.ground0(x, z), z); rig.group.rotation.y = ry;
    const [rowX, rowZ] = localXZ(x, z, 0, dist, ry); this.rowX = rowX; this.rowZ = rowZ;
    const pinM = mat(0xe8dcc0, { roughness: 0.55 }), stripeM = mat(0xc0392b, { roughness: 0.6 });
    const gap = 0.22, y0 = game.physics.ground0(rowX, rowZ);
    this.n = n; this.pins = [];
    for (let i = 0; i < n; i++) {
      const ox = (i - (n - 1) / 2) * gap, [px, pz] = localXZ(x, z, ox, dist, ry);
      const g = group(px, y0, pz, game.world); g.rotation.y = ry;
      mesh(G.cyl(0.028, 0.04, 0.22, 8), pinM, { y: 0.11, parent: g });
      mesh(G.cyl(0.032, 0.032, 0.025, 8), stripeM, { y: 0.16, parent: g });
      this.pins.push({ g, down: false });
    }
    this.ball = mesh(G.sphere(0.05, 10, 8), mat(0x4a3322, { roughness: 0.5 }));
    this.ball.visible = false; game.world.add(this.ball);
    this.from = V3(); this.to = V3();
    this.holdDur = 1.7; this.hitStart = 0; this.hitCount = 1;
    this.circle = game.physics.addCircle(this, x, z, 0.4);
    greetable(game, this);
  }
  hand(v) { const k = this.rig.k; return v.set(this.x + sin(this.ry) * 0.12, this.game.physics.ground0(this.x, this.z) + 0.35 * k, this.z + cos(this.ry) * 0.12); }
  update(dt) {
    this.t += dt; const rig = this.rig;
    rig.animate(0, false, dt, this.t);
    if (!rig.gesture) {   // one bowling arm: drawn back and low while winding up, swung forward on the release, relaxed once the ball is away
      const A = rig.arms[1];
      const [shx, shz, elx] = this.state === 'wind' ? [-0.9, 0.35, -0.5] : this.state === 'roll' ? [0.3, -0.1, -0.1] : [-0.15, 0.1, -0.15];
      A.sh.rotation.x = damp(A.sh.rotation.x, shx, 10, dt); A.sh.rotation.z = damp(A.sh.rotation.z, shz, 8, dt); A.el.rotation.x = damp(A.el.rotation.x, elx, 10, dt);
    }
    if (this.state === 'wind') {
      this.timer -= dt; this.hand(this.ball.position); this.ball.visible = true; this.ball.rotation.set(0, 0, 0);
      if (this.timer <= 0) {
        this.state = 'roll'; this.roll = 0; this.from.copy(this.ball.position); this.to.set(this.rowX, this.from.y, this.rowZ); SFX.bounce();
        this.hitStart = (rnd() * this.n) | 0; this.hitCount = 1 + ((rnd() * 2) | 0);
      }
    } else if (this.state === 'roll') {
      this.roll += dt; const u = min(1, this.roll / this.rollDur);
      this.ball.position.copy(this.from).lerp(this.to, u); this.ball.rotation.x -= dt * 16;
      if (u >= 1) {
        this.state = 'down'; this.timer = this.holdDur; SFX.thunk();
        for (let i = 0; i < this.hitCount; i++) this.pins[(this.hitStart + i) % this.n].down = true;
        this.game.fx.emit(this.rowX, 0.15, this.rowZ, { count: 5, colors: [0xe8dcc0, 0xffffff], speed: 0.8, up: 0.5, life: 0.4, gravity: 3 });
      }
    } else {   // down: the fallen pins stay a beat before standing back up for another go
      this.timer -= dt;
      if (this.timer <= 0) { this.state = 'wind'; this.timer = rnd.range(0.8, 1.8); this.ball.visible = false; SFX.poof(); for (const p of this.pins) p.down = false; }
    }
    for (const p of this.pins) p.g.rotation.x = damp(p.g.rotation.x, p.down ? -(PI / 2 - 0.1) : 0, 14, dt);
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- potter: seated at a kick-wheel (makePotterWheel(), 60-props.js) that spins on its own clock; both hands reach down to the clay riding on top and work it taller, row by row, the same growing trick Knitter's scarf already uses — until it's tall enough to be a finished pot, when it's lifted clear in a puff of dust and a fresh lump drops to start again
class Potter {
  constructor(game, rig, wheel, { x, z, ry = 0, seat = 0.48, cries = null, cryIcon = '🏺', clayColors = [0xb5693a, 0xa85c30, 0xc17a46], t0 = null, cryT0 = null, growT0 = null, period0 = null }) {
    this.game = game; this.rig = rig; this.wheel = wheel; this.x = x; this.z = z; this.t = t0 ?? rnd() * 10;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    this.look = 0; this.lookW = 0; this.tipT = 0; this.tipped = false;
    this.clayColors = clayColors; this.growT = growT0 ?? rnd() * 6; this.period = period0 ?? rnd.range(13, 18); this.maxH = 0.3;
    rig.group.position.set(x, game.physics.ground0(x, z) + seat - 0.9 * rig.k + 0.02, z); rig.group.rotation.y = ry;
    const wx = x + sin(ry) * 0.52, wz = z + cos(ry) * 0.52, wy = game.physics.ground0(wx, wz);   // the wheel sits out in front, the forward offset IceFisher's hole already uses
    wheel.position.set(wx, wy, wz); wheel.rotation.y = ry; game.world.add(wheel);
    this.clay = wheel.userData.clay; this.clayBaseY = wheel.userData.clayBaseY; this.clayMat = this.clay.material;
    game.physics.addBox(wx, wy + 0.25, wz, 0.56, 0.56, 0.56, { cam: false });
    this.circle = game.physics.addCircle(this, x, z, 0.4);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig, work = this.t * 2.2;
    rig.animate(0, false, dt, this.t);
    for (const L of rig.legs) { L.hip.rotation.x = -PI / 2 + 0.1; L.knee.rotation.x = PI / 2 - 0.15; L.ankle.rotation.x = 0.08; }
    if (!rig.gesture) {
      for (const s of [0, 1]) {
        const arm = rig.arms[s], dir = s > 0 ? -1 : 1;
        arm.sh.rotation.x = damp(arm.sh.rotation.x, -1.05 + sin(work + s * PI) * 0.05, 9, dt); arm.el.rotation.x = damp(arm.el.rotation.x, -1.3 + cos(work + s * PI) * 0.07, 9, dt);
        arm.sh.rotation.z = damp(arm.sh.rotation.z, dir * 0.26, 9, dt);
      }
      rig.spine.rotation.x = damp(rig.spine.rotation.x, 0.3, 6, dt); rig.head.rotation.x = damp(rig.head.rotation.x, 0.26, 6, dt);
    }
    rig.body.position.y = 0;
    this.growT += dt;
    if (this.growT >= this.period) {   // the pot is finished: a puff of dust, a fresh clay tone, and a new lump starts again from nothing
      this.growT -= this.period; this.clayMat.color.setHex(rnd.pick(this.clayColors)); SFX.poof();
      this.game.fx.emit(this.wheel.position.x, this.wheel.position.y + 0.5, this.wheel.position.z, { count: 5, colors: [0xcf8f5c, 0xb5693a], speed: 0.5, up: 0.5, life: 0.55, gravity: 4 });
    }
    const h = max(0.05, (this.growT / this.period) * this.maxH);
    this.clay.scale.y = h; this.clay.position.y = this.clayBaseY + h / 2;
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- chandler: stands at a dipping frame (makeChandlerFrame(), 60-props.js), both hands on the crossbar rocking it down into the vat of melted wax and back up — the three hanging wicks swelling a little fatter with every dip until they're finished candles, then a puff of smoke and a fresh thin batch starts again
class Chandler {
  constructor(game, rig, frame, { x, z, ry = 0, cries = null, cryIcon = '🕯️', waxColors = [0xd9b35c, 0xe8c978, 0xc89a4a], t0 = null, cryT0 = null, growT0 = null, period0 = null }) {
    this.game = game; this.rig = rig; this.frame = frame; this.x = x; this.z = z; this.t = t0 ?? rnd() * 10;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    this.look = 0; this.lookW = 0; this.tipT = 0; this.tipped = false;
    this.waxColors = waxColors; this.growT = growT0 ?? rnd() * 7; this.period = period0 ?? rnd.range(14, 19); this.maxR = 0.9;
    rig.group.position.set(x, game.physics.ground0(x, z), z); rig.group.rotation.y = ry;
    const fx = x + sin(ry) * 0.6, fz = z + cos(ry) * 0.6, fy = game.physics.ground0(fx, fz);   // the frame sits out in front, the same forward offset Potter's own wheel already uses
    frame.position.set(fx, fy, fz); frame.rotation.y = ry; game.world.add(frame);
    this.rod = frame.userData.rod; this.tapers = frame.userData.taperMeshes; this.barY = frame.userData.barY; this.taperMat = this.tapers[0].material;
    game.physics.addBox(fx, fy + 0.5, fz, 0.7, 1.0, 0.45, { cam: false });
    this.circle = game.physics.addCircle(this, x, z, 0.42);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig;
    rig.animate(0, false, dt, this.t);
    for (const L of rig.legs) { L.hip.rotation.x = -0.03; L.knee.rotation.x = 0.08; L.ankle.rotation.x = 0; }
    const dip = 0.5 - 0.5 * cos(this.t * 1.9);   // 0 (up) .. 1 (dunked) .. 0, a continuous back-and-forth rather than Potter's steady spin
    if (!rig.gesture) {
      for (const s of [0, 1]) {
        const arm = rig.arms[s], dir = s > 0 ? -1 : 1;
        arm.sh.rotation.x = damp(arm.sh.rotation.x, -0.75 - dip * 0.35, 10, dt); arm.el.rotation.x = damp(arm.el.rotation.x, -1.15 - dip * 0.15, 10, dt);
        arm.sh.rotation.z = damp(arm.sh.rotation.z, dir * 0.22, 10, dt);
      }
      rig.spine.rotation.x = damp(rig.spine.rotation.x, 0.08 + dip * 0.12, 6, dt); rig.head.rotation.x = damp(rig.head.rotation.x, 0.1, 6, dt);
    }
    rig.body.position.y = 0;
    this.rod.position.y = this.barY - dip * 0.2;
    this.growT += dt;
    if (this.growT >= this.period) {   // a finished batch: a puff of smoke, a fresh wax tone, and a new thin wick starts again
      this.growT -= this.period; this.taperMat.color.setHex(rnd.pick(this.waxColors)); SFX.poof();
      this.game.fx.emit(this.frame.position.x, this.frame.position.y + 0.3, this.frame.position.z, { count: 4, colors: [0xe8c978, 0xd9b35c], speed: 0.4, up: 0.4, life: 0.5, gravity: 4 });
    }
    const rScale = 1 + (this.growT / this.period) * this.maxR;
    for (const taper of this.tapers) taper.scale.set(rScale, 1, rScale);
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- glassblower: stands at a pipe rest (makeGlassblowStand(), 60-props.js), both hands out along the rod as it rocks gently end to end — the bare gather on its tip swelling fatter and brighter with every turn until it's a finished piece, then a puff of ash and a fresh bare bead starts again, same grow-then-reset shape Potter's clay and Chandler's tapers already use
class Glassblower {
  constructor(game, rig, stand, { x, z, ry = 0, cries = null, cryIcon = '\ud83e\udee7', glassColors = [0xff8a3a, 0x3ad0e0, 0x7ae05a, 0xd85ad0], t0 = null, cryT0 = null, growT0 = null, period0 = null }) {
    this.game = game; this.rig = rig; this.stand = stand; this.x = x; this.z = z; this.t = t0 ?? rnd() * 10;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    this.look = 0; this.lookW = 0; this.tipT = 0; this.tipped = false;
    this.glassColors = glassColors; this.growT = growT0 ?? rnd() * 8; this.period = period0 ?? rnd.range(15, 20); this.minR = 0.02; this.maxR = 0.13;
    rig.group.position.set(x, game.physics.ground0(x, z), z); rig.group.rotation.y = ry;
    const sx = x + sin(ry) * 0.45, sz = z + cos(ry) * 0.45, sy = game.physics.ground0(sx, sz);   // the stand sits out in front, the same forward offset Potter's own wheel already uses
    stand.position.set(sx, sy, sz); stand.rotation.y = ry; game.world.add(stand);
    this.pipe = stand.userData.pipe; this.bulb = stand.userData.bulb; this.bulbMat = this.bulb.material; this.emberMat = stand.userData.emberMat;
    game.physics.addBox(sx, sy + 0.45, sz, 0.35, 0.9, 0.3, { cam: false });
    this.circle = game.physics.addCircle(this, x, z, 0.42);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig;
    rig.animate(0, false, dt, this.t);
    if (!rig.gesture) {
      for (const s of [0, 1]) {
        const arm = rig.arms[s], dir = s > 0 ? -1 : 1;
        arm.sh.rotation.x = damp(arm.sh.rotation.x, -1.0, 9, dt); arm.el.rotation.x = damp(arm.el.rotation.x, -1.2, 9, dt);
        arm.sh.rotation.z = damp(arm.sh.rotation.z, dir * 0.18, 9, dt);
      }
      rig.spine.rotation.x = damp(rig.spine.rotation.x, 0.14, 6, dt); rig.head.rotation.x = damp(rig.head.rotation.x, 0.2, 6, dt);
    }
    rig.body.position.y = 0;
    this.pipe.rotation.x = sin(this.t * 1.6) * 0.06;   // a slow turning rock, keeping the gather from drooping — the same continuous, un-paused shape Chandler's own dip already uses
    this.emberMat.emissiveIntensity = 0.85 + sin(this.t * 4) * 0.2;
    this.growT += dt;
    if (this.growT >= this.period) {   // a finished piece: a puff of ash, a fresh glass tone, and a new bare gather starts again
      this.growT -= this.period; this.bulbMat.color.setHex(rnd.pick(this.glassColors)); SFX.poof();
      this.game.fx.emit(this.stand.position.x, this.stand.position.y + 0.5, this.stand.position.z, { count: 5, colors: [0xffb347, 0xff6a1a], speed: 0.5, up: 0.5, life: 0.55, gravity: 4 });
    }
    const r = this.minR + (this.growT / this.period) * this.maxR;
    this.bulb.scale.setScalar(r);
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- clockmaker: seated beside a tall case clock (makeGrandfatherClock(), 60-props.js) whose own pendulum swings on its own clock, ticking off `userData.update` the same way `makePotterWheel()`'s own disc spins regardless of what the controller parked beside it is doing. A pocket watch rides the steady hand up near the face while the other turns a small winding key in a short back-and-forth twist — never a full spin, since a real winding key stops dead against its own ratchet well before one turn, unlike every other hand-held tool in this file that spins or strikes instead
class Clockmaker {
  constructor(game, rig, clock, { x, z, ry = 0, seat = 0.62, side = 1, cries = null, cryIcon = '🕰️', t0 = null, cryT0 = null }) {
    this.game = game; this.rig = rig; this.clock = clock; this.x = x; this.z = z; this.side = side; this.t = t0 ?? rnd() * 10;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    this.look = 0; this.lookW = 0; this.tipT = 0; this.tipped = false;
    rig.group.position.set(x, game.physics.ground0(x, z) + seat - 0.9 * rig.k + 0.02, z); rig.group.rotation.y = ry;
    const cx = x + cos(ry) * 0.85 * side, cz = z - sin(ry) * 0.85 * side, cy = game.physics.ground0(cx, cz);   // the clock case stands to one side (perpendicular to the way she faces), not out in front where the cat would want to walk
    clock.position.set(cx, cy, cz); clock.rotation.y = ry + (side > 0 ? -0.5 : 0.5); game.world.add(clock);
    game.physics.addBox(cx, cy + 0.95, cz, 0.55, 1.9, 0.4, { cam: false });
    const steadyHand = rig.hands[side > 0 ? 0 : 1], workHand = rig.hands[side > 0 ? 1 : 0];
    const caseM = mat(0xc9a227, { metalness: 0.6, roughness: 0.3 });
    const watch = group(0, 0.06, 0.1, steadyHand); watch.rotation.x = -0.4;
    mesh(G.cyl(0.055, 0.055, 0.025, 16), caseM, { rx: PI / 2, parent: watch });
    const key = group(0, 0.03, 0.12, workHand); key.rotation.x = -0.3;
    mesh(G.cyl(0.01, 0.01, 0.16, 6), mat(0x6a4a2e, { roughness: 0.8 }), { y: 0.08, parent: key });
    mesh(G.cyl(0.03, 0.03, 0.02, 10), caseM, { y: 0.16, parent: key });
    this.key = key; this.watch = watch;
    this.circle = game.physics.addCircle(this, x, z, 0.4);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig, wind = this.t * 3.2;
    rig.animate(0, false, dt, this.t);
    for (const L of rig.legs) { L.hip.rotation.x = -PI / 2 + 0.12; L.knee.rotation.x = PI / 2 - 0.2; L.ankle.rotation.x = 0.1; }
    if (!rig.gesture) {
      const workArm = rig.arms[this.side > 0 ? 1 : 0], steadyArm = rig.arms[this.side > 0 ? 0 : 1];
      workArm.sh.rotation.x = damp(workArm.sh.rotation.x, -0.9, 10, dt); workArm.el.rotation.x = damp(workArm.el.rotation.x, -1.3, 10, dt);
      workArm.sh.rotation.z = (this.side > 0 ? -1 : 1) * 0.15;
      this.key.rotation.z = sin(wind) * 0.5;
      steadyArm.sh.rotation.x = damp(steadyArm.sh.rotation.x, -0.95, 10, dt); steadyArm.el.rotation.x = damp(steadyArm.el.rotation.x, -1.5, 10, dt);
      steadyArm.sh.rotation.z = (this.side > 0 ? 1 : -1) * 0.1;
    }
    rig.body.position.y = 0; rig.spine.rotation.x = damp(rig.spine.rotation.x, 0.22, 6, dt);
    rig.head.rotation.x = damp(rig.head.rotation.x, 0.3, 6, dt);
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- cobbler: kneels at a low bench with a shoe fitted over an iron last, one hand gripping the toe steady while the other brings a small hammer down again and again — a bright tack-glint and a knock on every strike, same discrete-event shape Chopper and Grinder already use, just a lighter tool and a slower beat
class Cobbler {
  constructor(game, rig, { x, z, ry = 0, cries = null, cryIcon = '🔨', t0 = null, cryT0 = null, hitT0 = null, rand = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.t = t0 ?? rnd() * 10;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    this.rand = rand;   // optional seeded generator for the hammer's own tack-glint burst, the same `rand` trick `rig.animate` already takes — a controller built in the Neighborhood (the one world whose own tests read timing off the shared `rnd()` sequence) passes its own local `r` here so the burst every 0.8s cycle doesn't drain that sequence
    this.look = 0; this.lookW = 0; this.struck = false; this.cyc = 0.8;
    rig.group.rotation.y = ry;
    rig.group.position.set(x, game.physics.ground0(x, z) - 0.4 * rig.k + 0.05, z);   // kneeling: hips a shin's length lower than standing, same as Grinder
    const bx = x + sin(ry) * 0.5, bz = z + cos(ry) * 0.5, by0 = game.physics.ground0(bx, bz);
    const bench = group(bx, by0, bz, game.world); bench.rotation.y = ry;
    const woodM = mat(0x5a3f28, { roughness: 0.85 }), ironM = mat(0x3a3a3a, { metalness: 0.5, roughness: 0.45 }), leatherM = mat(0x2e2016, { roughness: 0.65 }), soleM = mat(0x1a1410, { roughness: 0.8 });
    mesh(G.box(0.3, 0.26, 0.24), woodM, { y: 0.13, shadow: 'both', parent: bench });     // the low bench block, stool height
    const last = group(0, 0.26, 0.02, bench);
    mesh(G.cyl(0.035, 0.05, 0.3, 8), ironM, { rz: PI / 2, y: 0.03, parent: last });       // the iron last, lying on its side
    mesh(G.box(0.1, 0.07, 0.2), leatherM, { x: 0.12, y: 0.07, parent: last });            // the boot's upper, fitted over the toe end
    mesh(G.box(0.1, 0.02, 0.22), soleM, { x: 0.12, y: 0.02, parent: last });              // the sole getting its tacks
    this.hx = bx + sin(ry) * 0.12; this.hy = by0 + 0.33; this.hz = bz + cos(ry) * 0.12;   // where the hammer lands, for the tack-glint burst
    const handM = mat(0x6a4a2e, { roughness: 0.8 }), headM = mat(0x8a8a86, { metalness: 0.5, roughness: 0.4 });
    this.hammer = group(0, -0.03, 0.02, rig.hands[1]);
    mesh(G.cyl(0.012, 0.014, 0.26, 7), handM, { y: -0.1, rx: 0.15, parent: this.hammer });
    mesh(G.box(0.05, 0.035, 0.07), headM, { y: -0.22, parent: this.hammer });
    this.circle = game.physics.addCircle(this, x, z, 0.4);
    game.physics.addBox(bx, by0 + 0.2, bz, 0.22, 0.4, 0.18, { cam: false });
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig;
    rig.animate(0, false, dt, this.t);
    for (const L of rig.legs) { L.hip.rotation.x = damp(L.hip.rotation.x, -0.05, 6, dt); L.knee.rotation.x = PI / 2 + 0.05; L.ankle.rotation.x = 0.9; }
    rig.spine.rotation.x = damp(rig.spine.rotation.x, 0.42, 6, dt); rig.body.position.y = 0;
    rig.head.rotation.x = damp(rig.head.rotation.x, 0.22, 6, dt);
    const ph = (this.t % this.cyc) / this.cyc;
    if (ph < 0.05) this.struck = false;
    let k;   // 0 (down, at the last) .. 1 (raised, ready) .. 0 (the strike) .. rests at 0 till the next cycle
    if (ph < 0.5) k = ph / 0.5; else if (ph < 0.64) k = 1 - (ph - 0.5) / 0.14; else k = 0;
    if (!rig.gesture) {
      const R = rig.arms[1], L = rig.arms[0];
      R.sh.rotation.x = damp(R.sh.rotation.x, -0.6 - k * 1.5, 18, dt); R.el.rotation.x = damp(R.el.rotation.x, -0.3 - k * 1.1, 18, dt); R.sh.rotation.z = damp(R.sh.rotation.z, -0.1, 10, dt);
      L.sh.rotation.x = damp(L.sh.rotation.x, -0.85, 10, dt); L.el.rotation.x = damp(L.el.rotation.x, -1.3, 10, dt); L.sh.rotation.z = damp(L.sh.rotation.z, 0.28, 10, dt);   // the other hand, holding the boot steady against the last
    }
    if (!this.struck && ph >= 0.6) {
      this.struck = true; SFX.click();
      this.game.fx.emit(this.hx, this.hy, this.hz, { count: 3, colors: [0xe8dcc0, 0xffe49a], speed: 0.9, up: 0.8, life: 0.3, gravity: 9, rand: this.rand });
    }
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- postie: stands beside one of the street's own mailboxes (60-props.js, standing since round 1; the Neighborhood's own "Check the mailbox" toast has joked about "the postie" running behind for rounds without her ever actually existing) — one hand lifts a letter up to the flap height, pauses, and a soft paper-flutter marks the drop, then the hand comes back down for the next one. Same discrete-event shape Cobbler's hammer strike already uses, just aimed up at a flap instead of down at a last, and the target point (`tx,ty,tz`) is handed in rather than derived from `x,z,ry`, since it has to land on a mailbox built somewhere else in the file, not on anything of her own
class Postie {
  constructor(game, rig, { x, z, ry = 0, tx, ty, tz, cries = null, cryIcon = '✉️', t0 = null, cryT0 = null, rand = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.t = t0 ?? rnd() * 10;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    this.rand = rand;   // optional seeded generator for the letter-post flutter, the same trick Cobbler's own tack-glint already takes
    this.look = 0; this.lookW = 0; this.tipT = 0; this.tipped = false; this.posted = false; this.cyc = 2.3;
    this.tx = tx; this.ty = ty; this.tz = tz;
    rig.group.position.set(x, game.physics.ground0(x, z), z); rig.group.rotation.y = ry;
    this.letter = group(0, -0.02, 0.05, rig.hands[1]);
    mesh(G.box(0.07, 0.05, 0.004), mat(0xf3ede0, { roughness: 0.6 }), { parent: this.letter, shadow: 'none' });
    this.circle = game.physics.addCircle(this, x, z, 0.38);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig;
    rig.animate(0, false, dt, this.t);
    for (const L of rig.legs) { L.hip.rotation.x = damp(L.hip.rotation.x, 0, 6, dt); L.knee.rotation.x = damp(L.knee.rotation.x, 0.05, 6, dt); L.ankle.rotation.x = damp(L.ankle.rotation.x, 0, 6, dt); }
    const ph = (this.t % this.cyc) / this.cyc;
    if (ph < 0.05) this.posted = false;
    let k;   // 0 (satchel, at rest) .. 1 (up at the flap) .. 0 (hand drops back) .. rests till the next cycle
    if (ph < 0.42) k = ph / 0.42; else if (ph < 0.58) k = 1; else if (ph < 0.72) k = 1 - (ph - 0.58) / 0.14; else k = 0;
    if (!rig.gesture) {
      const R = rig.arms[1], L = rig.arms[0];
      R.sh.rotation.x = damp(R.sh.rotation.x, -0.25 - k * 1.1, 11, dt); R.el.rotation.x = damp(R.el.rotation.x, -0.15 - k * 1.25, 11, dt); R.sh.rotation.z = damp(R.sh.rotation.z, -0.2 + k * 0.15, 9, dt);
      L.sh.rotation.x = damp(L.sh.rotation.x, -0.15, 8, dt); L.el.rotation.x = damp(L.el.rotation.x, -0.3, 8, dt);
    }
    rig.spine.rotation.x = damp(rig.spine.rotation.x, 0.04 + k * 0.12, 6, dt); rig.head.rotation.x = damp(rig.head.rotation.x, 0.08 + k * 0.18, 6, dt); rig.body.position.y = 0;
    this.letter.visible = k < 0.9;
    if (!this.posted && ph >= 0.56) {
      this.posted = true; SFX.click();
      this.game.fx.emit(this.tx, this.ty, this.tz, { count: 3, colors: [0xf3ede0, 0xe3d9c4], speed: 0.55, up: 0.5, life: 0.35, gravity: 5, rand: this.rand });
    }
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- whittler: seated, a knife pares away at a block of wood held in the other hand — the block actually shrinks, sliver by sliver, down to a stub, then a puff of shavings and a fresh block starts again
class Whittler {
  constructor(game, rig, { x, z, ry = 0, seat = 0.72, side = 1, woods = [0x8a6a46, 0x9a7a52, 0x7a5a38], cries = null, cryIcon = '🔪', t0 = null, cryT0 = null, cutT0 = null, period0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.side = side; this.t = t0 ?? rnd() * 10;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    this.look = 0; this.lookW = 0; this.tipT = 0; this.tipped = false;
    this.woods = woods; this.cutT = cutT0 ?? rnd() * 6; this.period = period0 ?? rnd.range(16, 22); this.fullLen = 0.22; this.stub = 0.05;
    rig.group.position.set(x, game.physics.ground0(x, z) + seat - 0.9 * rig.k + 0.02, z); rig.group.rotation.y = ry;
    const knife = group(0, 0.05, 0.1, rig.hands[side > 0 ? 1 : 0]); knife.rotation.x = -0.7;   // the knife rides the working hand, same trick Stirrer's spoon and Knitter's needles already use
    mesh(G.cyl(0.015, 0.015, 0.1, 6), mat(0x5a3c28, { roughness: 0.8 }), { y: 0.05, parent: knife });
    mesh(G.box(0.03, 0.01, 0.1), mat(0xc8ccd0, { roughness: 0.3, metalness: 0.6 }), { y: 0.15, parent: knife });
    this.blockMat = mat(woods[0], { roughness: 0.9 });
    const hold = group(0, 0.03, 0.12, rig.hands[side > 0 ? 0 : 1]); hold.rotation.x = -0.7;
    this.block = mesh(G.box(0.09, 1, 0.09), this.blockMat, { y: 0.1, parent: hold });   // unit-height block, scaled/positioned exactly like Knitter's scarf so the hand-end stays put while the far end shrinks away
    this.circle = game.physics.addCircle(this, x, z, 0.3);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig, pare = this.t * 5;
    rig.animate(0, false, dt, this.t);
    for (const L of rig.legs) { L.hip.rotation.x = -PI / 2 + 0.12; L.knee.rotation.x = PI / 2 - 0.2; L.ankle.rotation.x = 0.1; }
    if (!rig.gesture) {
      const workArm = rig.arms[this.side > 0 ? 1 : 0], steadyArm = rig.arms[this.side > 0 ? 0 : 1];
      workArm.sh.rotation.x = damp(workArm.sh.rotation.x, -0.55 + sin(pare) * 0.16, 10, dt); workArm.el.rotation.x = damp(workArm.el.rotation.x, -1.2 + cos(pare) * 0.2, 10, dt);
      workArm.sh.rotation.z = (this.side > 0 ? -1 : 1) * 0.2;
      steadyArm.sh.rotation.x = damp(steadyArm.sh.rotation.x, -0.5, 10, dt); steadyArm.el.rotation.x = damp(steadyArm.el.rotation.x, -1.15, 10, dt);
      steadyArm.sh.rotation.z = (this.side > 0 ? 1 : -1) * 0.18;
    }
    rig.body.position.y = 0; rig.spine.rotation.x = damp(rig.spine.rotation.x, -0.08, 6, dt);
    this.cutT += dt;
    if (this.cutT >= this.period) {   // the stub is finished: a puff of shavings, a fresh wood tone, and the block starts again at full length
      this.cutT -= this.period; this.blockMat.color.setHex(rnd.pick(this.woods)); SFX.poof();
      const a = rig.group.rotation.y, p = rig.group.position;
      this.game.fx.emit(p.x + sin(a) * 0.3, p.y + 0.75, p.z + cos(a) * 0.3, { count: 5, colors: [0xd9b27a, 0xc8a165], speed: 0.5, up: 0.4, life: 0.6, gravity: 3 });
    }
    const len = max(this.stub, this.fullLen - (this.cutT / this.period) * (this.fullLen - this.stub));
    this.block.scale.y = len; this.block.position.y = 0.1 - len / 2;
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- daisy chainer: seated, one hand reaches down for a fresh daisy every couple of seconds and threads it onto the chain held in the other — until she loses count, when it scatters in a puff of petals and starts again from nothing
class DaisyChainer {
  constructor(game, rig, { x, z, ry = 0, seat = 0.72, side = 1, hues = [0.0, 0.58, 0.9, 0.95], cries = null, cryIcon = '🌼', t0 = null, cryT0 = null, pickT0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.side = side; this.t = t0 ?? rnd() * 10;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    this.look = 0; this.lookW = 0; this.tipT = 0; this.tipped = false;
    this.hues = hues; this.count = 0; this.max = 5; this.pickT = pickT0 ?? rnd.range(1.6, 2.6); this.reach = 0; this.picked = false;
    rig.group.position.set(x, game.physics.ground0(x, z) + seat - 0.9 * rig.k + 0.02, z); rig.group.rotation.y = ry;
    const chain = group(0, 0.03, 0.12, rig.hands[side > 0 ? 0 : 1]); chain.rotation.x = -0.9;   // the chain drapes from the steady hand, same trick Knitter's needles ride the working one
    this.flowers = [];
    for (let i = 0; i < this.max; i++) {
      const petalM = mat(0xffffff, { roughness: 0.75, side: THREE.DoubleSide });
      const head = mesh(G.rosette(5, 0.035, 0.014), petalM, { x: i * 0.045, parent: chain }); head.visible = false;
      const centre = mesh(G.sphere(0.011, 6, 5), mat(0xffd54a, { roughness: 0.6, emissive: 0xffb300, emissiveIntensity: 0.2 }), { x: i * 0.045, y: 0.006, parent: chain }); centre.visible = false;
      this.flowers.push({ head, centre, petalM });
    }
    this.circle = game.physics.addCircle(this, x, z, 0.3);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig;
    rig.animate(0, false, dt, this.t);
    for (const L of rig.legs) { L.hip.rotation.x = -PI / 2 + 0.12; L.knee.rotation.x = PI / 2 - 0.2; L.ankle.rotation.x = 0.1; }
    if (!rig.gesture) {
      const pickArm = rig.arms[this.side > 0 ? 1 : 0], steadyArm = rig.arms[this.side > 0 ? 0 : 1];
      const down = this.pickT < 0.5;
      this.reach = damp(this.reach, down ? 1 : 0, 10, dt);   // reaches down to the lap for the next daisy, same beat Forager's own pick uses
      pickArm.sh.rotation.x = damp(pickArm.sh.rotation.x, -0.3 - this.reach * 0.9, 12, dt); pickArm.el.rotation.x = damp(pickArm.el.rotation.x, -0.5 - this.reach * 0.8, 12, dt);
      pickArm.sh.rotation.z = (this.side > 0 ? -1 : 1) * 0.2;
      steadyArm.sh.rotation.x = damp(steadyArm.sh.rotation.x, -0.55, 10, dt); steadyArm.el.rotation.x = damp(steadyArm.el.rotation.x, -1.1, 10, dt);
      steadyArm.sh.rotation.z = (this.side > 0 ? 1 : -1) * 0.2;
    }
    rig.body.position.y = 0; rig.spine.rotation.x = damp(rig.spine.rotation.x, 0.12, 6, dt);
    this.pickT -= dt;
    if (this.pickT < 0.18 && !this.picked) {   // the reach bottoms out: either the chain gains a flower, or she loses count and it scatters
      this.picked = true;
      if (this.count < this.max) {
        const f = this.flowers[this.count]; f.petalM.color.setHSL(rnd.pick(this.hues), 0.75, 0.68); f.head.visible = f.centre.visible = true; this.count++;
      } else {
        SFX.poof();
        const a = rig.group.rotation.y, p = rig.group.position;
        this.game.fx.emit(p.x + sin(a) * 0.3, p.y + 0.6, p.z + cos(a) * 0.3, { count: 5, colors: [0xffffff, 0xffd54a], speed: 0.7, up: 0.5, life: 0.6, gravity: 3 });
        for (const f of this.flowers) f.head.visible = f.centre.visible = false;
        this.count = 0;
      }
    }
    if (this.pickT <= 0) { this.pickT = rnd.range(1.6, 2.6); this.picked = false; }
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- tailor: seated, a needle pecks steadily in the working hand while a patchwork square held in the steady hand fills in one grey patch at a time — six patches stitched and the whole square comes apart in a puff of thread snips, then a fresh grey square starts again
class Tailor {
  constructor(game, rig, { x, z, ry = 0, seat = 0.68, side = 1, patches = [0x7a8a4a, 0xaa5a4a, 0x4a6a9a, 0xd9a066, 0x8a5a8a, 0x4a9a8a], cries = null, cryIcon = '🧵', t0 = null, cryT0 = null, stitchT0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.side = side; this.t = t0 ?? rnd() * 10;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    this.look = 0; this.lookW = 0; this.tipT = 0; this.tipped = false;
    this.patches = patches; this.cols = 3; this.rows = 2; this.max = this.cols * this.rows;
    this.count = 0; this.stitchT = stitchT0 ?? rnd.range(1.4, 2.2);
    rig.group.position.set(x, game.physics.ground0(x, z) + seat - 0.9 * rig.k + 0.02, z); rig.group.rotation.y = ry;
    const needleM = mat(0xd9ccb0, { roughness: 0.4, metalness: 0.5 });
    const work = group(0, 0.04, 0.1, rig.hands[side > 0 ? 1 : 0]); work.rotation.x = -0.9;   // the needle rides the working hand, same trick Knitter's own needles and Whittler's knife already use
    mesh(G.cyl(0.006, 0.006, 0.16, 6), needleM, { y: 0.08, parent: work });
    const cloth = group(0, 0.04, 0.12, rig.hands[side > 0 ? 0 : 1]); cloth.rotation.x = -0.85;   // the patchwork square rides the steady hand, same trick DaisyChainer's own chain already uses
    this.sq = []; const szx = 0.055, szy = 0.05;
    for (let i = 0; i < this.max; i++) {
      const cx = (i % this.cols - 1) * szx * 1.1, cy = (floor(i / this.cols) - 0.5) * szy * 1.1;
      const m = mat(0x8a8a82, { roughness: 0.95 });
      const sqm = mesh(G.box(szx, szy, 0.008), m, { x: cx, y: cy, parent: cloth });
      this.sq.push(m);
    }
    this.circle = game.physics.addCircle(this, x, z, 0.3);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig, peck = this.t * 7.5;
    rig.animate(0, false, dt, this.t);
    for (const L of rig.legs) { L.hip.rotation.x = -PI / 2 + 0.12; L.knee.rotation.x = PI / 2 - 0.2; L.ankle.rotation.x = 0.1; }
    if (!rig.gesture) {
      const workArm = rig.arms[this.side > 0 ? 1 : 0], steadyArm = rig.arms[this.side > 0 ? 0 : 1];
      workArm.sh.rotation.x = damp(workArm.sh.rotation.x, -0.55 + sin(peck) * 0.18, 11, dt); workArm.el.rotation.x = damp(workArm.el.rotation.x, -1.1 + cos(peck) * 0.22, 11, dt);
      workArm.sh.rotation.z = (this.side > 0 ? -1 : 1) * 0.2;
      steadyArm.sh.rotation.x = damp(steadyArm.sh.rotation.x, -0.5, 10, dt); steadyArm.el.rotation.x = damp(steadyArm.el.rotation.x, -1.15, 10, dt);
      steadyArm.sh.rotation.z = (this.side > 0 ? 1 : -1) * 0.18;
    }
    rig.body.position.y = 0; rig.spine.rotation.x = damp(rig.spine.rotation.x, -0.08, 6, dt);
    this.stitchT -= dt;
    if (this.stitchT <= 0) {   // either the next patch gets stitched in, or (on the last one) the whole square comes apart and a fresh grey square starts again
      this.stitchT = rnd.range(1.4, 2.2);
      if (this.count < this.max) { this.sq[this.count].color.setHex(rnd.pick(this.patches)); this.count++; }
      else {
        SFX.poof();
        const a = rig.group.rotation.y, p = rig.group.position;
        this.game.fx.emit(p.x + sin(a) * 0.3, p.y + 0.7, p.z + cos(a) * 0.3, { count: 5, colors: [0xf7f3ec, 0xd9ccb0], speed: 0.5, up: 0.4, life: 0.55, gravity: 3 });
        for (const m of this.sq) m.color.setHex(0x8a8a82);
        this.count = 0;
      }
    }
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- friendship bracelet maker: seated cross-legged, a short woven strip pinned to a little clip in front of the knees — unlike Tailor's own patchwork square, the bands run in a single line, not a grid, and the clip is fixed in front of the body rather than riding a hand, so the hands can cross back and forth past it instead of holding it. Bands fill in left to right one at a time; once the last one goes in a tiny knot bead caps the end and, a moment later, the whole thing scatters in a puff of colour and a fresh blank strip starts again
class Braider {
  constructor(game, rig, { x, z, ry = 0, seat = 0.1, bands = [0xff6f91, 0xffc75f, 0x4fd9c4, 0x6a89cc, 0xb388eb], cries = null, cryIcon = '🎀', t0 = null, cryT0 = null, bandT0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.t = t0 ?? rnd() * 10;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    this.look = 0; this.lookW = 0; this.tipT = 0; this.tipped = false;
    this.bands = bands; this.max = bands.length; this.count = 0; this.bandT = bandT0 ?? rnd.range(1.1, 1.7);
    rig.group.position.set(x, game.physics.ground0(x, z) + seat - 0.9 * rig.k + 0.02, z); rig.group.rotation.y = ry;
    const clip = group(0, 0.26, 0.17, rig.group); clip.rotation.x = -1.2;   // fixed in front of the crossed knees, not riding a hand — the one thing this craft needed that none of Tailor's, Knitter's or Origami's hand-held props do
    mesh(G.box(0.03, 0.03, 0.014), mat(0x8a6a44, { roughness: 0.85 }), { z: -0.018, parent: clip });   // the little wooden clip itself
    this.strip = []; const segW = 0.026;
    for (let i = 0; i < this.max; i++) {
      const m = mat(0xe8e2d4, { roughness: 0.9 });
      mesh(G.box(segW, 0.011, 0.02), m, { x: (i - (this.max - 1) / 2) * segW * 1.08, y: 0.011, parent: clip });
      this.strip.push(m);
    }
    this.knot = mesh(G.sphere(0.013, 8, 6), mat(0xf7f3ec, { roughness: 0.8 }), { x: ((this.max - 1) / 2 + 0.9) * segW * 1.08, y: 0.011, parent: clip });
    this.knot.visible = false;
    this.circle = game.physics.addCircle(this, x, z, 0.3);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig, weave = this.t * 3.2;
    rig.animate(0, false, dt, this.t);
    for (const L of rig.legs) { L.hip.rotation.x = -PI / 2 + 0.32; L.knee.rotation.x = PI / 2 + 0.32; L.ankle.rotation.x = 0.2; }
    rig.legs[0].hip.rotation.z = -0.2; rig.legs[1].hip.rotation.z = 0.2;   // crossed-leg sit, same bent-double fold Origami's own legs already take, just splayed a touch wider either side of the clip
    if (!rig.gesture) {
      const A = rig.arms[0], B = rig.arms[1];
      A.sh.rotation.x = damp(A.sh.rotation.x, -0.95 + sin(weave) * 0.14, 10, dt); A.el.rotation.x = damp(A.el.rotation.x, -1.5, 10, dt); A.sh.rotation.z = -0.08 + sin(weave) * 0.1;
      B.sh.rotation.x = damp(B.sh.rotation.x, -0.95 + sin(weave + PI) * 0.14, 10, dt); B.el.rotation.x = damp(B.el.rotation.x, -1.5, 10, dt); B.sh.rotation.z = 0.08 + sin(weave + PI) * 0.1;
    }
    rig.body.position.y = 0; rig.spine.rotation.x = damp(rig.spine.rotation.x, -0.26, 6, dt);
    this.bandT -= dt;
    if (this.bandT <= 0) {   // either the next band gets threaded in, or (on the last one) a knot caps it, a beat later the whole strip scatters and a fresh blank one starts
      this.bandT = rnd.range(1.1, 1.7);
      if (this.count < this.max) { this.strip[this.count].color.setHex(this.bands[this.count]); this.count++; if (this.count === this.max) { this.knot.visible = true; SFX.click(); } }
      else {
        SFX.chime();
        const a = rig.group.rotation.y, p = rig.group.position;
        this.game.fx.emit(p.x + sin(a) * 0.3, p.y + 0.5, p.z + cos(a) * 0.3, { count: 6, colors: this.bands, speed: 0.55, up: 0.45, life: 0.6, gravity: 2.6 });
        for (const m of this.strip) m.color.setHex(0xe8e2d4);
        this.knot.visible = false; this.count = 0;
      }
    }
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- chalk artist: kneels on the ground, same shin-flat kneel `Kneeler` already uses, and colours in a five-tile chalk flower laid flat on the pavement itself, one petal at a time — once the whole flower is down a beat passes, a puff of chalk dust marks a forearm sweeping it away, and a fresh blank flower starts
class ChalkArtist {
  constructor(game, rig, { x, z, ry = 0, colors = [0xff6f91, 0xffc75f, 0x4fd9c4, 0x6a89cc, 0xb388eb], cries = null, cryIcon = '🖍️', t0 = null, cryT0 = null, petalT0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.t = t0 ?? rnd() * 10;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    this.look = 0; this.lookW = 0; this.tipT = 0; this.tipped = false;
    this.colors = colors; this.max = colors.length; this.count = 0; this.petalT = petalT0 ?? rnd.range(1.2, 1.8);
    rig.group.position.set(x, game.physics.ground0(x, z) - 0.4 * rig.k + 0.05, z); rig.group.rotation.y = ry;   // shins flat on the ground, the same drop `Kneeler` already uses
    const blankM = () => mat(0xd8d2c0, { roughness: 0.95 });
    this.mural = group(0, 0.4 * rig.k - 0.044, 0.42, rig.group);   // undoes the kneel drop above so the flower sits flush with the real ground, not the knees, a petal-length in front of them
    this.centre = mesh(G.box(0.1, 0.006, 0.1), blankM(), { parent: this.mural });
    this.petals = [];
    for (const [px, pz] of [[0, 0.17], [0, -0.17], [0.17, 0], [-0.17, 0], [0.12, 0.12]]) {
      const m = blankM();
      mesh(G.box(0.1, 0.006, 0.1), m, { x: px, z: pz, parent: this.mural });
      this.petals.push(m);
    }
    this.chalk = mesh(G.cyl(0.012, 0.012, 0.07, 6), mat(0xf7f3ec, { roughness: 0.9 }), { rx: -1.1, parent: rig.hands[0] });
    this.circle = game.physics.addCircle(this, x, z, 0.35);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig, reach = this.t * 2.4;
    rig.animate(0, false, dt, this.t);
    for (const L of rig.legs) { L.hip.rotation.x = -PI / 2 + 0.08; L.knee.rotation.x = PI / 2 + 0.1; L.ankle.rotation.x = 0.85; }
    rig.spine.rotation.x = damp(rig.spine.rotation.x, 0.42, 6, dt); rig.body.position.y = 0;
    rig.head.rotation.x = damp(rig.head.rotation.x, 0.3, 6, dt);
    if (!rig.gesture) {
      const A = rig.arms[0], B = rig.arms[1];
      A.sh.rotation.x = damp(A.sh.rotation.x, -0.75 + sin(reach) * 0.3, 10, dt); A.el.rotation.x = damp(A.el.rotation.x, -0.95, 10, dt); A.sh.rotation.z = -0.1;
      B.sh.rotation.x = damp(B.sh.rotation.x, -0.5, 8, dt); B.el.rotation.x = damp(B.el.rotation.x, -0.6, 8, dt); B.sh.rotation.z = 0.15;
    }
    this.petalT -= dt;
    if (this.petalT <= 0) {   // either the next petal gets coloured in, or (on the last one) a beat later the whole flower dusts away and a fresh blank one starts
      this.petalT = rnd.range(1.2, 1.8);
      if (this.count < this.max) { this.petals[this.count].color.setHex(this.colors[this.count]); this.count++; if (this.count === 1) this.centre.material.color.setHex(this.colors[0]); if (this.count === this.max) SFX.click(); }
      else {
        SFX.rustle();
        const a = rig.group.rotation.y, p = rig.group.position;
        this.game.fx.emit(p.x + sin(a) * 0.42, p.y + 0.1, p.z + cos(a) * 0.42, { count: 5, colors: [0xd8d2c0, 0xece6d8], speed: 0.4, up: 0.3, life: 0.5, gravity: 2 });
        for (const m of this.petals) m.color.setHex(0xd8d2c0); this.centre.material.color.setHex(0xd8d2c0); this.count = 0;
      }
    }
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- origami: seated, both hands crease a paper square smaller every couple of seconds — four creases and it's a tiny paper crane, held up a moment, then it comes apart in a puff and a fresh square starts again
class Origami {
  constructor(game, rig, { x, z, ry = 0, seat = 0.1, papers = [0xffe3e8, 0xfff3c2, 0xc8ecff, 0xd8f5d0], cries = null, cryIcon = '🕊️', t0 = null, cryT0 = null, foldT0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.t = t0 ?? rnd() * 10;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    this.look = 0; this.lookW = 0; this.tipT = 0; this.tipped = false;
    this.papers = papers; this.folds = 0; this.maxFolds = 4; this.foldT = foldT0 ?? rnd.range(1.4, 2.2); this.showT = 0; this.done = false;
    rig.group.position.set(x, game.physics.ground0(x, z) + seat - 0.9 * rig.k + 0.02, z); rig.group.rotation.y = ry;
    const work = group(0, 0.05, 0.14, rig.hands[0]); work.rotation.x = -0.9;   // the paper rides the left hand, same trick Stirrer's spoon and Knitter's needles ride theirs
    this.paperM = mat(papers[0], { roughness: 0.85, side: THREE.DoubleSide });
    this.flat = mesh(G.box(0.1, 0.002, 0.1), this.paperM, { parent: work });   // the plain creased square, shrinking a notch with every fold
    this.crane = group(0, 0, 0, work); this.crane.visible = false;   // swapped in once folding is done: a crude little bird, swapped straight back out again after its moment
    mesh(G.box(0.05, 0.016, 0.03), this.paperM, { rz: 0.5, parent: this.crane });
    for (const s of [-1, 1]) mesh(G.box(0.045, 0.002, 0.022), this.paperM, { x: s * 0.028, y: 0.012, ry: s * 0.3, rz: s * 0.45, parent: this.crane });
    mesh(G.cone(0.008, 0.03, 4), this.paperM, { x: -0.035, y: -0.006, rz: PI / 2 + 0.3, parent: this.crane });
    this.work = work;
    this.circle = game.physics.addCircle(this, x, z, 0.3);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig, fold = this.t * 4;
    rig.animate(0, false, dt, this.t);
    for (const L of rig.legs) { L.hip.rotation.x = -PI / 2 + 0.12; L.knee.rotation.x = PI / 2 - 0.2; L.ankle.rotation.x = 0.1; }
    if (!rig.gesture) {
      const A = rig.arms[0], B = rig.arms[1];
      A.sh.rotation.x = damp(A.sh.rotation.x, -0.6 + sin(fold) * 0.1, 10, dt); A.el.rotation.x = damp(A.el.rotation.x, -1.2, 10, dt); A.sh.rotation.z = -0.15;
      B.sh.rotation.x = damp(B.sh.rotation.x, -0.6 + sin(fold + PI) * 0.1, 10, dt); B.el.rotation.x = damp(B.el.rotation.x, -1.2, 10, dt); B.sh.rotation.z = 0.15;
    }
    rig.body.position.y = 0; rig.spine.rotation.x = damp(rig.spine.rotation.x, -0.1, 6, dt);
    if (!this.done) {
      this.foldT -= dt;
      if (this.foldT <= 0) {
        this.folds++; SFX.rustle(); this.foldT = rnd.range(1.3, 1.9);
        const s = 1 - this.folds * 0.18; this.flat.scale.set(max(0.2, s), 1, max(0.2, s));
        if (this.folds >= this.maxFolds) { this.done = true; this.showT = 1.6; this.flat.visible = false; this.crane.visible = true; }
      }
    } else {
      this.showT -= dt; this.work.position.y = 0.05 + sin(this.t * 3) * 0.015;   // a little proud bob while it's held up
      if (this.showT <= 0) {
        SFX.poof(); const a = rig.group.rotation.y, p = rig.group.position;
        this.game.fx.emit(p.x + sin(a) * 0.3, p.y + 0.8, p.z + cos(a) * 0.3, { count: 5, colors: [0xffffff, this.papers[0]], speed: 0.6, up: 0.5, life: 0.6, gravity: 3 });
        this.paperM.color.setHex(rnd.pick(this.papers)); this.folds = 0; this.done = false; this.work.position.y = 0.05;
        this.flat.scale.set(1, 1, 1); this.flat.visible = true; this.crane.visible = false; this.foldT = rnd.range(1.4, 2.2);
      }
    }
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- marshmallow toaster: seated, a stick held out toward the fire slowly browns the marshmallow on its end — cream to gold to char, glowing hotter the closer it gets — until it catches, a puff of grey smoke, and a fresh white one starts again
class MarshmallowToaster {
  constructor(game, rig, { x, z, ry = 0, seat = 0.3, side = 1, cries = null, cryIcon = '🔥', t0 = null, cryT0 = null, toastT0 = null, period0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.side = side; this.t = t0 ?? rnd() * 10;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    this.look = 0; this.lookW = 0; this.tipT = 0; this.tipped = false;
    this.toastT = toastT0 ?? rnd() * 6; this.period = period0 ?? rnd.range(10, 15);
    this.col0 = new THREE.Color(0xfff6ea); this.col1 = new THREE.Color(0xd9a558); this.col2 = new THREE.Color(0x2a1810);
    rig.group.position.set(x, game.physics.ground0(x, z) + seat - 0.9 * rig.k + 0.02, z); rig.group.rotation.y = ry;
    const stick = group(0, 0.1, 0.08, rig.hands[side > 0 ? 1 : 0]); stick.rotation.x = -1.15;   // held out toward the fire, same trick Stirrer's spoon already uses
    mesh(G.cyl(0.011, 0.011, 0.5, 6), mat(0x6a4426, { roughness: 0.85 }), { y: 0.25, parent: stick });
    this.mallowMat = mat(this.col0.getHex(), { roughness: 0.85, emissive: 0x3a0f00, emissiveIntensity: 0 });
    this.mallow = mesh(G.sphere(0.045, 10, 8), this.mallowMat, { y: 0.52, parent: stick });
    this.circle = game.physics.addCircle(this, x, z, 0.3);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig, turn = this.t * 0.8;
    rig.animate(0, false, dt, this.t);
    for (const L of rig.legs) { L.hip.rotation.x = -PI / 2 + 0.12; L.knee.rotation.x = PI / 2 - 0.2; L.ankle.rotation.x = 0.1; }
    if (!rig.gesture) {
      const workArm = rig.arms[this.side > 0 ? 1 : 0], steadyArm = rig.arms[this.side > 0 ? 0 : 1];
      workArm.sh.rotation.x = damp(workArm.sh.rotation.x, -1.0, 10, dt); workArm.el.rotation.x = damp(workArm.el.rotation.x, -0.55 + sin(turn) * 0.08, 10, dt);
      workArm.sh.rotation.z = (this.side > 0 ? -1 : 1) * 0.12;
      steadyArm.sh.rotation.x = damp(steadyArm.sh.rotation.x, -0.3, 10, dt); steadyArm.el.rotation.x = damp(steadyArm.el.rotation.x, -0.5, 10, dt);
      steadyArm.sh.rotation.z = (this.side > 0 ? 1 : -1) * 0.18;
    }
    rig.body.position.y = 0; rig.spine.rotation.x = damp(rig.spine.rotation.x, 0.1, 6, dt);
    this.toastT += dt;
    const k = clamp(this.toastT / this.period, 0, 1);
    if (k < 0.65) this.mallowMat.color.copy(this.col0).lerp(this.col1, k / 0.65);
    else this.mallowMat.color.copy(this.col1).lerp(this.col2, (k - 0.65) / 0.35);
    this.mallowMat.emissiveIntensity = max(0, k - 0.75) / 0.25 * 0.8;   // a faint glow as it gets close to catching, backing up "about to catch"
    if (this.toastT >= this.period) {   // it catches: a puff of smoke, and a fresh white marshmallow starts again
      this.toastT -= this.period; this.mallowMat.color.copy(this.col0); this.mallowMat.emissiveIntensity = 0; SFX.poof();
      const a = rig.group.rotation.y, p = rig.group.position;
      this.game.fx.emit(p.x + sin(a) * 0.3, p.y + 0.9, p.z + cos(a) * 0.3, { count: 5, colors: [0x8a8a8a, 0xb8b8b8], speed: 0.4, up: 0.9, life: 0.8, gravity: -0.3 });
    }
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- rope coiler: seated, one hand reaches out every couple of seconds and feeds a fresh loop onto the coil held in the other — until the coil's full, when it drops away in a puff of frayed fibre and starts again from a single loop
class RopeCoiler {
  // `t0`/`cryT0`/`loopT0` seed the pose clock, first cry countdown and first loop timer from a caller's own
  // seeded `r()` instead of the shared global `rnd()`, the same escape hatch this series has given Forager,
  // Birder and the rest. No current call site uses them.
  constructor(game, rig, { x, z, ry = 0, seat = 0.3, side = 1, cries = null, cryIcon = '🪢', color = 0xc9a96a, flecks = [0xc9a96a, 0xe8d9b0], t0 = null, cryT0 = null, loopT0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.side = side; this.t = t0 ?? rnd() * 10;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    this.look = 0; this.lookW = 0; this.tipT = 0; this.tipped = false;
    this.count = 0; this.max = 5; this.loopT = loopT0 ?? rnd.range(1.8, 2.8); this.reach = 0; this.looped = false;
    this.flecks = flecks;
    rig.group.position.set(x, game.physics.ground0(x, z) + seat - 0.9 * rig.k + 0.02, z); rig.group.rotation.y = ry;
    const coil = group(0, 0.02, 0.1, rig.hands[side > 0 ? 0 : 1]); coil.rotation.x = -0.8;   // the coil rides the steady hand, same trick DaisyChainer's chain already uses
    const ropeM = mat(color, { roughness: 0.95 });
    this.rings = [];
    for (let i = 0; i < this.max; i++) {
      const ring = mesh(G.torus(0.09 - i * 0.004, 0.018, 6, 12), ropeM, { y: 0.02 + i * 0.012, rx: PI / 2, parent: coil });
      ring.visible = i === 0; this.rings.push(ring);
    }
    this.circle = game.physics.addCircle(this, x, z, 0.3);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig;
    rig.animate(0, false, dt, this.t);
    for (const L of rig.legs) { L.hip.rotation.x = -PI / 2 + 0.12; L.knee.rotation.x = PI / 2 - 0.2; L.ankle.rotation.x = 0.1; }
    if (!rig.gesture) {
      const feedArm = rig.arms[this.side > 0 ? 1 : 0], steadyArm = rig.arms[this.side > 0 ? 0 : 1];
      const out = this.loopT < 0.5;
      this.reach = damp(this.reach, out ? 1 : 0, 10, dt);   // reaches out to gather the slack before looping it onto the coil
      feedArm.sh.rotation.x = damp(feedArm.sh.rotation.x, -0.3 - this.reach * 0.7, 12, dt); feedArm.el.rotation.x = damp(feedArm.el.rotation.x, -0.6 - this.reach * 0.6, 12, dt);
      feedArm.sh.rotation.z = (this.side > 0 ? -1 : 1) * 0.25;
      steadyArm.sh.rotation.x = damp(steadyArm.sh.rotation.x, -0.5, 10, dt); steadyArm.el.rotation.x = damp(steadyArm.el.rotation.x, -1.1, 10, dt);
      steadyArm.sh.rotation.z = (this.side > 0 ? 1 : -1) * 0.2;
    }
    rig.body.position.y = 0; rig.spine.rotation.x = damp(rig.spine.rotation.x, 0.1, 6, dt);
    this.loopT -= dt;
    if (this.loopT < 0.18 && !this.looped) {   // the reach bottoms out: either the coil gains a loop, or it's full and drops away
      this.looped = true;
      if (this.count < this.max - 1) { this.count++; this.rings[this.count].visible = true; }
      else {
        SFX.poof();
        const a = rig.group.rotation.y, p = rig.group.position;
        this.game.fx.emit(p.x + sin(a) * 0.3, p.y + 0.6, p.z + cos(a) * 0.3, { count: 5, colors: this.flecks, speed: 0.6, up: 0.4, life: 0.6, gravity: 3 });
        for (let i = 1; i < this.rings.length; i++) this.rings[i].visible = false;
        this.count = 0;
      }
    }
    if (this.loopT <= 0) { this.loopT = rnd.range(1.8, 2.8); this.looped = false; }
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- pin the tail: blindfolded, spins in place a few turns (arms out for balance) then staggers to a stop
// facing the board and gropes forward with the spare tail, wobbling side to side as the search sweeps, before pinning it somewhere on the donkey
// — the rump if the attempt lands well, anywhere else (the head, a leg, upside down on the back) if it doesn't — holds it up a beat either way,
// peels it back off, and spins again for the next go.
class PinTheTail {
  // t0/cryT0/spinT0 seed the pose clock, first cry countdown and first spin length from a caller's own
  // seeded `r()` instead of the shared global `rnd()`, the same escape hatch this series has given
  // every other controller in this file. No current call site uses them.
  constructor(game, rig, board, { x, z, ry = 0, side = 1, hitChance = 0.3, cries = null, cryIcon = '🙈', t0 = null, cryT0 = null, spinT0 = null }) {
    this.game = game; this.rig = rig; this.board = board; this.x = x; this.z = z; this.ry = ry; this.side = side; this.hitChance = hitChance;
    this.t = t0 ?? rnd() * 10;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    this.state = 'spin'; this.timer = spinT0 ?? rnd.range(2.2, 3.0); this.spinA = ry; this.hit = false;
    this.pWorld = V3();
    rig.group.position.set(x, game.physics.ground0(x, z), z); rig.group.rotation.y = ry;
    mesh(G.box(HEAD_R * 1.7, HEAD_R * 0.34, HEAD_R * 0.1), mat(0x2a2a2a, { roughness: 0.85 }), { y: -HEAD_R * 0.05, z: HEAD_R * 0.86, shadow: 'none', parent: rig.head });   // the blindfold, a dark strip across the eyes, the same depth and height glasses already sit at
    const hand = rig.hands[side > 0 ? 1 : 0];
    const tail = group(0, -0.02, 0.08, hand); tail.rotation.x = -1.1;   // the spare tail, held ready, the same "prop rides the hand" trick Origami's own paper and Knitter's own needles use
    mesh(G.cyl(0.006, 0.006, 0.1, 6), mat(0x8a8a8a, { metalness: 0.4, roughness: 0.4 }), { z: 0.05, parent: tail });
    mesh(G.cyl(0.015, 0.045, 0.1, 8), mat(0x5a3a22, { roughness: 0.85 }), { z: 0.13, rx: PI / 2, parent: tail });
    this.circle = game.physics.addCircle(this, x, z, 0.35);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig;
    rig.animate(0, false, dt, this.t);
    this.timer -= dt;
    if (this.state === 'spin') {   // disorientated by the blindfold alone, not literal dizziness — arms out for balance while the body keeps turning
      this.spinA += dt * 5.5; rig.group.rotation.y = this.spinA;
      if (!rig.gesture) { for (const s of [0, 1]) { const A = rig.arms[s]; A.sh.rotation.x = damp(A.sh.rotation.x, -0.1, 9, dt); A.sh.rotation.z = damp(A.sh.rotation.z, (s ? -1 : 1) * 1.05, 9, dt); A.el.rotation.x = damp(A.el.rotation.x, -0.2, 9, dt); } }
      if (this.timer <= 0) { this.state = 'aim'; this.timer = rnd.range(1.3, 1.9); }
    } else if (this.state === 'aim') {   // eases back to face the board and gropes forward, wobbling blind
      rig.group.rotation.y = damp(rig.group.rotation.y, this.ry, 5, dt);
      if (!rig.gesture) {
        const A = rig.arms[this.side > 0 ? 1 : 0], B = rig.arms[this.side > 0 ? 0 : 1];
        A.sh.rotation.x = damp(A.sh.rotation.x, -1.3, 10, dt); A.sh.rotation.z = -0.1 + sin(this.t * 6) * 0.3; A.el.rotation.x = damp(A.el.rotation.x, -0.15, 10, dt);
        B.sh.rotation.x = damp(B.sh.rotation.x, -0.3, 9, dt); B.sh.rotation.z = damp(B.sh.rotation.z, (this.side > 0 ? 1 : -1) * 0.6, 9, dt); B.el.rotation.x = damp(B.el.rotation.x, -0.6, 9, dt);
      }
      if (this.timer <= 0) {   // the reach bottoms out: the tail gets pinned, on the rump if this attempt landed, somewhere comic if it didn't
        this.hit = rnd() < this.hitChance;
        const spot = this.hit ? this.board.hit : rnd.pick(this.board.misses);
        this.board.decal.position.set(spot.x, spot.y, 0); this.board.decal.rotation.z = spot.r ?? 0; this.board.decal.visible = true;
        this.board.decal.getWorldPosition(this.pWorld);
        if (this.hit) { SFX.chime(); this.game.fx.emit(this.pWorld.x, this.pWorld.y, this.pWorld.z, { count: 6, colors: [0xffd54a, 0xffffff], speed: 0.6, up: 0.6, life: 0.5, gravity: 2 }); }
        else SFX.poof();
        this.state = 'show'; this.timer = rnd.range(1.0, 1.6);
      }
    } else if (this.timer <= 0) { this.board.decal.visible = false; this.state = 'spin'; this.timer = rnd.range(2.2, 3.0); }   // show: holds the pose a beat, then peels the tail back off and spins again
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- forager: kneels by the mushroom patch, reaching down to pick and lifting each one up before tucking it away
class Forager {
  /** `t0`/`cryT0` seed the animation clock and first cry countdown from a caller's own seeded `r()` instead of
   * the shared global `rnd()`, the same escape hatch `Chopper`/`Hopper`/`Follower`/`Washer`/`OrganGrinder` already
   * take. Unset, behaviour is unchanged: both still fall back to `rnd()`. */
  constructor(game, rig, { x, z, ry = 0, cries = null, cryIcon = '🍄', t0 = null, cryT0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.t = t0 ?? rnd() * 10; this.look = 0; this.lookW = 0; this.tipT = 0; this.tipped = false;
    this.state = 'idle'; this.timer = 0; this.cries = cries; this.cryIcon = cryIcon; this.cryT = cryT0 ?? rnd.range(4, 9); this.pickT = rnd.range(1.4, 2.2); this.picked = false; this.reach = 0;
    rig.group.rotation.y = ry;
    rig.group.position.set(x, game.physics.ground0(x, z) - 0.4 * rig.k + 0.05, z);   // kneeling: hips a shin's length lower than standing
    this.circle = game.physics.addCircle(this, x, z, 0.35);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig;
    rig.animate(0, false, dt, this.t);
    for (const L of rig.legs) { L.hip.rotation.x = damp(L.hip.rotation.x, -0.05, 6, dt); L.knee.rotation.x = PI / 2 + 0.05; L.ankle.rotation.x = 0.9; }
    rig.spine.rotation.x = damp(rig.spine.rotation.x, 0.4, 6, dt); rig.body.position.y = 0;
    rig.head.rotation.x = damp(rig.head.rotation.x, 0.25, 6, dt);
    if (!rig.gesture) {
      this.pickT -= dt; const down = this.pickT < 0.5;
      this.reach = damp(this.reach, down ? 1 : 0, 10, dt);
      for (const A of rig.arms) { A.sh.rotation.x = damp(A.sh.rotation.x, -0.25 - this.reach * 1.15, 14, dt); A.el.rotation.x = damp(A.el.rotation.x, -0.35 - this.reach * 1.35, 14, dt); A.sh.rotation.z = (A === rig.arms[0] ? 1 : -1) * 0.22; }
      if (down && this.pickT < 0.18 && !this.picked) {   // the mushroom comes free
        this.picked = true; SFX.tag();
        const p = rig.group.position; this.game.fx.emit(p.x, p.y + 0.35, p.z, { count: 6, colors: [0xd9b27a, 0xfff3a0], speed: 1.0, up: 1.2, life: 0.6, gravity: 3 });
      }
      if (this.pickT <= 0) { this.pickT = rnd.range(1.6, 2.6); this.picked = false; }
    }
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- birder: binoculars in hand, watching the trees, glasses raised every so often
class Birder {
  // `t0`/`cryT0`/`raiseT0` seed the pose clock, first cry and first binocular-raise from a caller-supplied
  // value instead of the shared global `rnd()` sequence, the same escape hatch this series has given
  // Tetherball, Mechanic, Vendor, KiteFlyer, Magician, Swinger and Seesaw. No current call site uses them.
  constructor(game, rig, { x, z, ry = 0, cries = null, t0 = null, cryT0 = null, raiseT0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.t = t0 ?? rnd() * 10; this.look = 0; this.lookW = 0; this.tipT = 0; this.tipped = false;
    this.state = 'idle'; this.timer = 0; this.cries = cries; this.cryIcon = '🦉'; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0; this.raised = false; this.raiseT = raiseT0 ?? rnd.range(3, 6); this.reach = 0;
    rig.group.position.set(x, game.physics.ground0(x, z), z); rig.group.rotation.y = ry;
    const black = mat(0x2a2a2a, { roughness: 0.6 });
    const bino = group(0, 0.16, 0.1, rig.hands[0]); bino.rotation.x = -0.3;
    mesh(G.cyl(0.045, 0.05, 0.13, 10), black, { x: -0.06, rz: PI / 2, parent: bino });
    mesh(G.cyl(0.045, 0.05, 0.13, 10), black, { x: 0.06, rz: PI / 2, parent: bino });
    mesh(G.box(0.12, 0.03, 0.03), black, { parent: bino });
    this.circle = game.physics.addCircle(this, x, z, 0.35);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig;
    rig.animate(0, false, dt, this.t);
    this.raiseT -= dt;
    if (this.raiseT <= 0) { this.raised = !this.raised; this.raiseT = this.raised ? rnd.range(2.4, 3.6) : rnd.range(4, 8); }
    this.reach = damp(this.reach, this.raised ? 1 : 0, 8, dt);
    if (!rig.gesture) for (const A of rig.arms) { A.sh.rotation.x = damp(A.sh.rotation.x, -0.3 - this.reach * 1.55, 14, dt); A.el.rotation.x = damp(A.el.rotation.x, -0.2 - this.reach * 1.7, 14, dt); A.sh.rotation.z = (A === rig.arms[0] ? 1 : -1) * (0.25 - this.reach * 0.1); }
    rig.head.rotation.x = damp(rig.head.rotation.x, this.raised ? -0.5 : 0.05, 6, dt);
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- crossing guard: a lollipop sign lifted overhead every few seconds to halt traffic, then lowered again
class CrossingGuard {
  // `t0`/`cryT0`/`raiseT0` seed the pose clock, first cry and first stop-sign raise from a caller-supplied
  // value instead of the shared global `rnd()` sequence, the same escape hatch this series has given
  // Tetherball, Mechanic, Vendor, KiteFlyer, Magician, Swinger, Seesaw and Birder. No current call site uses them.
  constructor(game, rig, { x, z, ry = 0, cries = null, t0 = null, cryT0 = null, raiseT0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.t = t0 ?? rnd() * 10; this.look = 0; this.lookW = 0; this.tipT = 0; this.tipped = false;
    this.state = 'idle'; this.timer = 0; this.cries = cries; this.cryIcon = '🛑'; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0; this.raised = false; this.raiseT = raiseT0 ?? rnd.range(4, 7); this.reach = 0;
    rig.group.position.set(x, game.physics.ground0(x, z), z); rig.group.rotation.y = ry;
    const poleM = mat(0x2a2a2a, { roughness: 0.6, metalness: 0.3 }), discM = mat(0xd62839, { roughness: 0.6 }), rimM = mat(0xf7f3ec, { roughness: 0.6 });
    const sign = group(0, 0.14, 0.06, rig.hands[0]); sign.rotation.x = -0.25;
    mesh(G.cyl(0.015, 0.018, 0.5, 6), poleM, { y: 0.25, parent: sign });
    mesh(G.cyl(0.15, 0.15, 0.025, 8), discM, { y: 0.52, rx: PI / 2, parent: sign });
    noInk(mesh(G.torus(0.15, 0.015, 5, 8), rimM, { y: 0.52, rx: PI / 2, shadow: 'none', parent: sign }));
    this.circle = game.physics.addCircle(this, x, z, 0.35);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig;
    rig.animate(0, false, dt, this.t);
    this.raiseT -= dt;
    if (this.raiseT <= 0) { this.raised = !this.raised; this.raiseT = this.raised ? rnd.range(3, 5) : rnd.range(5, 9); }
    this.reach = damp(this.reach, this.raised ? 1 : 0, 7, dt);
    if (!rig.gesture) for (const A of rig.arms) { A.sh.rotation.x = damp(A.sh.rotation.x, -0.5 - this.reach * 2.1, 10, dt); A.el.rotation.x = damp(A.el.rotation.x, -0.3 - this.reach * 0.9, 10, dt); A.sh.rotation.z = (A === rig.arms[0] ? 1 : -1) * (0.3 - this.reach * 0.15); }
    rig.head.rotation.x = damp(rig.head.rotation.x, this.raised ? -0.15 : 0.05, 6, dt);
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- ice fisher: sits by the hole, rod dipping, and strikes every so often
// (also used for a pier fisherman over open water — pass `seatY` when the seat isn't at ground0)
class IceFisher {
  constructor(game, rig, stool, { x, z, ry = 0, seatY, holeX, holeZ, holeY, cries = null, cryIcon = '🎣', t0, cryT0 }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.t = t0 ?? rnd() * 10; this.look = 0; this.lookW = 0; this.tipT = 0; this.tipped = false;
    this.state = 'idle'; this.timer = 0; this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(5, 10)) : 0;
    this.holeX = holeX; this.holeZ = holeZ; this.biteT = rnd.range(6, 11); this.bite = 0; this.caught = 0;
    const groundY = seatY ?? game.physics.ground0(x, z);
    stool.position.set(x, groundY, z); stool.rotation.y = ry; game.world.add(stool);
    rig.group.position.set(x, groundY + 0.3 - 0.9 * rig.k + 0.02, z); rig.group.rotation.y = ry;
    const rodPivot = group(0, 0.02, 0.03, rig.hands[0]); rodPivot.rotation.x = -1.15;
    mesh(G.cyl(0.014, 0.022, 1.1, 6), mat(0x5a3a22, { roughness: 0.9 }), { y: 0.55, parent: rodPivot });
    this.tip = group(0, 1.08, 0, rodPivot); this.tipWorld = V3();
    this.holeWorld = V3(holeX, holeY ?? game.physics.ground0(holeX, holeZ) + 0.06, holeZ);
    this.line = group(0, 0, 0, game.world); noInk(mesh(G.cyl(0.005, 0.005, 1, 4), mat(0xe8eef4, { roughness: 1 }), { rx: PI / 2, shadow: 'none', parent: this.line }));
    this.circle = game.physics.addCircle(this, x, z, 0.4);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig;
    rig.animate(0, false, dt, this.t);
    for (const L of rig.legs) { L.hip.rotation.x = -PI / 2 + 0.15; L.knee.rotation.x = PI / 2 - 0.15; L.ankle.rotation.x = 0.15; }
    rig.body.position.y = 0; rig.spine.rotation.x = damp(rig.spine.rotation.x, -0.04, 6, dt);
    this.bite -= dt; const bite = this.bite > 0.35 ? 1 : this.bite > 0 ? this.bite / 0.35 : 0;
    if (!rig.gesture) {
      const A = rig.arms[0], B = rig.arms[1];
      A.sh.rotation.x = damp(A.sh.rotation.x, -0.85 - bite * 0.7 + sin(this.t * 1.3) * 0.04, 10, dt); A.el.rotation.x = damp(A.el.rotation.x, -0.55 + bite * 0.55, 10, dt); A.sh.rotation.z = 0.12;
      B.sh.rotation.x = damp(B.sh.rotation.x, -0.55, 8, dt); B.el.rotation.x = damp(B.el.rotation.x, -1.15, 8, dt); B.sh.rotation.z = -0.1;
    }
    this.biteT -= dt;
    if (this.biteT <= 0 && this.bite <= 0) {
      this.bite = 0.55; this.biteT = rnd.range(7, 13); this.caught++; SFX.tag();
      this.game.fx.emit(this.holeWorld.x, this.holeWorld.y, this.holeWorld.z, { count: 8, colors: [0xcfe9f8, 0xffffff], speed: 1.1, up: 1.2, life: 0.6, gravity: 3 });
      const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) this.game.toast('🎣 "Got one!"', 1800);
    }
    this.tip.getWorldPosition(this.tipWorld);
    this.line.position.copy(this.tipWorld).lerp(this.holeWorld, 0.5); this.line.lookAt(this.holeWorld); this.line.scale.set(1, 1, max(0.01, this.tipWorld.distanceTo(this.holeWorld)));
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- crab catcher: kneels at the tideline, a baited string dropped a few metres out into the shallows, and hauls a small crab (`makeCrab()`, 56-npcs-wild.js) up clinging to the end every so often before lowering it back in. Modelled closely on `IceFisher` just above (same rod-tip/line/bite-timer shape, water in place of an ice hole), but no world, in 2220 rounds, had ever actually gone crabbing rather than digging or angling for it.
class CrabCatcher {
  constructor(game, rig, crabRig, { x, z, ry = 0, waterX, waterZ, waterY, cries = null, cryIcon = '🦀', t0, cryT0 }) {
    this.game = game; this.rig = rig; this.crabRig = crabRig; this.x = x; this.z = z; this.t = t0 ?? rnd() * 10; this.look = 0; this.lookW = 0;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(5, 10)) : 0;
    this.haulT = rnd.range(6, 11); this.haul = 0; this.caught = 0;
    rig.group.rotation.y = ry;
    rig.group.position.set(x, game.physics.ground0(x, z) - 0.4 * rig.k + 0.05, z);   // kneeling, same shins-flat offset `Kneeler` already uses
    const linePivot = group(0, 0.02, 0.03, rig.hands[0]); linePivot.rotation.x = -0.9;
    this.tip = group(0, -0.35, 0, linePivot); this.tipWorld = V3();
    this.waterWorld = V3(waterX, waterY ?? game.physics.ground0(waterX, waterZ) + 0.03, waterZ);
    this.line = group(0, 0, 0, game.world); noInk(mesh(G.cyl(0.004, 0.004, 1, 4), mat(0x3a3a3a, { roughness: 1 }), { rx: PI / 2, shadow: 'none', parent: this.line }));
    crabRig.group.scale.setScalar(0.5); crabRig.group.position.copy(this.waterWorld); crabRig.group.visible = false;
    game.world.add(crabRig.group);
    this.circle = game.physics.addCircle(this, x, z, 0.35);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig;
    rig.animate(0, false, dt, this.t);
    for (const L of rig.legs) { L.hip.rotation.x = damp(L.hip.rotation.x, -0.05, 6, dt); L.knee.rotation.x = PI / 2 + 0.05; L.ankle.rotation.x = 0.9; }
    rig.spine.rotation.x = damp(rig.spine.rotation.x, 0.4, 6, dt); rig.body.position.y = 0;
    this.haul -= dt; const haul = this.haul > 0.5 ? 1 : this.haul > 0 ? this.haul / 0.5 : 0;
    if (!rig.gesture) {
      const A = rig.arms[0], B = rig.arms[1];
      A.sh.rotation.x = damp(A.sh.rotation.x, -0.65 - haul * 0.5, 8, dt); A.el.rotation.x = damp(A.el.rotation.x, -0.55 + haul * 0.3, 8, dt); A.sh.rotation.z = 0.18;
      B.sh.rotation.x = damp(B.sh.rotation.x, -0.3, 8, dt); B.el.rotation.x = damp(B.el.rotation.x, -0.5, 8, dt); B.sh.rotation.z = -0.12;
    }
    this.haulT -= dt;
    if (this.haulT <= 0 && this.haul <= 0) {
      this.haul = 1.3; this.haulT = rnd.range(7, 13); this.caught++; SFX.tag();
      this.game.fx.emit(this.waterWorld.x, this.waterWorld.y + 0.1, this.waterWorld.z, { count: 8, colors: [0xbfe8ff, 0xffffff], speed: 0.9, up: 1.0, life: 0.5, gravity: 2 });
      const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) this.game.toast('🦀 "Got one!"', 1800);
    }
    this.crabRig.group.visible = haul > 0;
    if (haul > 0) { this.crabRig.group.position.y = this.waterWorld.y + 0.03 + haul * 0.08; this.crabRig.group.rotation.y = sin(this.t * 3) * 0.3; this.crabRig.animate(0, false, dt, this.t); }
    this.tip.getWorldPosition(this.tipWorld);
    this.line.position.copy(this.tipWorld).lerp(this.waterWorld, 0.5); this.line.lookAt(this.waterWorld); this.line.scale.set(1, 1, max(0.01, this.tipWorld.distanceTo(this.waterWorld)));
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- marchers: a column following a leader, all in step
class Marchers {
  constructor(game, rigs, o) {
    this.game = game; this.rigs = rigs; this.gap = o.gap ?? 1.2;
    this.lead = new Patroller(game, rigs[0], o); this.rig = rigs[0];
    this.circles = rigs.slice(1).map((rig) => game.physics.addCircle(this, this.lead.x, this.lead.z, o.r ?? 0.32));
    this.update(0);
  }
  get x() { return this.lead.x; } get z() { return this.lead.z; }
  update(dt) {
    this.lead.update(dt);
    const L = this.lead, a = L.rig.group.rotation.y, moving = L.state === 'walk', P = this.game.physics;
    this.rigs.slice(1).forEach((rig, i) => {
      const d = (i + 1) * this.gap, x = L.x - sin(a) * d, z = L.z - cos(a) * d;
      rig.group.position.set(x, P.ground0(x, z), z); rig.group.rotation.y = a;
      this.circles[i].x = x; this.circles[i].z = z;
      rig.animate(L.phase, moving, dt, L.t);
    });
  }
}

// ---------------------------------------------------------------- talkers: two people stood chatting, taking turns, hands going
class Talkers {
  constructor(game, rigA, rigB, { x, z, ry = 0, lines = null, t0 = null, turnT0 = null, cryT0 = null }) {
    this.game = game; this.rigs = [rigA, rigB]; this.x = x; this.z = z; this.t = t0 ?? rnd() * 10; this.speaker = 0; this.turnT = turnT0 ?? rnd.range(2, 5); this.lines = lines; this.cryT = cryT0 ?? rnd.range(3, 8);
    this.ctls = this.rigs.map((rig, i) => {
      const side = i ? 1 : -1, px = x + sin(ry + PI / 2) * side * 0.65, pz = z + cos(ry + PI / 2) * side * 0.65;
      rig.group.position.set(px, game.physics.ground0(px, pz), pz); rig.group.rotation.y = atan2(x - px, z - pz);   // facing each other
      const ctl = { game, rig, x: px, z: pz, look: 0, lookW: 0, tipT: 0, tipped: false, state: 'idle', timer: 0, circle: game.physics.addCircle(this, px, pz, 0.3) };
      greetable(game, ctl); return ctl;
    });
    this.rig = rigA;
  }
  update(dt) {
    this.t += dt; this.turnT -= dt;
    if (this.turnT <= 0) { this.speaker = 1 - this.speaker; this.turnT = rnd.range(2.5, 6); }
    this.rigs.forEach((rig, i) => {
      rig.animate(0, false, dt, this.t);
      const talking = i === this.speaker && !rig.gesture;
      if (talking) {   // hands up and going, a nod now and then
        const A = rig.arms[0], B = rig.arms[1], k = sin(this.t * 3.1 + i) * 0.5 + 0.5;
        A.sh.rotation.x = damp(A.sh.rotation.x, -0.9 - k * 0.5, 10, dt); A.el.rotation.x = damp(A.el.rotation.x, -1.3 + k * 0.5, 10, dt); A.sh.rotation.z = 0.35;
        B.sh.rotation.x = damp(B.sh.rotation.x, -0.5 - (1 - k) * 0.3, 10, dt); B.el.rotation.x = damp(B.el.rotation.x, -1.1, 10, dt); B.sh.rotation.z = -0.3;
        rig.head.rotation.x = sin(this.t * 4.7) * 0.06;
      } else if (!rig.gesture) { rig.head.rotation.x = damp(rig.head.rotation.x, sin(this.t * 1.3 + i * 2) > 0.7 ? 0.15 : 0, 8, dt); }   // the listener nods along
      Wanderer.prototype.lookAtCat.call(this.ctls[i], dt);
    });
    if (this.lines) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(8, 14); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 64) { this.game.toast('\ud83d\udcac "' + rnd.pick(this.lines) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- tug of war: two players dig in and heave on a rope between them, in time with each other rather than taking turns, never quite settling who's ahead. `tension` (-1..1, a slow drift that never nears either end) is the only thing the caller needs to read back, to slide its own rope's own flag or marker \u2014 the rope itself is just scenery, built by whoever calls this, same as `BallGame`'s own ball or `Horseshoes`' own shoe.
class TugOfWar {
  constructor(game, rigA, rigB, { x, z, ry = 0, gap = 2.6, cries = null, cryIcon = '\ud83e\udea2', t0 = null, cryT0 = null }) {
    this.game = game; this.rigs = [rigA, rigB]; this.x = x; this.z = z; this.t = t0 ?? rnd() * 10; this.tension = 0;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(5, 10)) : 0;
    this.ctls = this.rigs.map((rig, i) => {
      const side = i ? 1 : -1, px = x + sin(ry) * side * (gap / 2), pz = z + cos(ry) * side * (gap / 2);
      rig.group.position.set(px, game.physics.ground0(px, pz), pz); rig.group.rotation.y = ry + (i ? PI : 0);   // arranged along the rope, facing each other down its length
      const ctl = { game, rig, x: px, z: pz, look: 0, lookW: 0, tipT: 0, tipped: false, circle: game.physics.addCircle(this, px, pz, 0.3) };
      greetable(game, ctl); return ctl;
    });
    this.rig = rigA;
  }
  update(dt) {
    this.t += dt;
    // both heave together, not in turn \u2014 that's the point of the game \u2014 while the rope's own "who's
    // winning" drifts on a much slower, unrelated beat, bounded well short of either end so nobody ever
    // actually wins
    const heave = sin(this.t * 2.1) * 0.5 + 0.5;
    this.tension = sin(this.t * 0.23) * 0.6 + sin(this.t * 0.071 + 1.7) * 0.3;
    this.rigs.forEach((rig, i) => {
      rig.animate(0, false, dt, this.t);
      if (!rig.gesture) {
        const lean = -0.55 - heave * 0.35, elbow = -1.0 - heave * 0.2;
        const A = rig.arms[0], B = rig.arms[1];
        A.sh.rotation.x = damp(A.sh.rotation.x, lean, 9, dt); A.el.rotation.x = damp(A.el.rotation.x, elbow, 9, dt); A.sh.rotation.z = 0.12;
        B.sh.rotation.x = damp(B.sh.rotation.x, lean, 9, dt); B.el.rotation.x = damp(B.el.rotation.x, elbow, 9, dt); B.sh.rotation.z = -0.12;
        rig.head.rotation.x = damp(rig.head.rotation.x, -heave * 0.12, 8, dt);
      }
      Wanderer.prototype.lookAtCat.call(this.ctls[i], dt);
    });
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- arm wrestle: two seated players lock forearms across a low table and strain, neither ever quite winning — the same "nobody wins" trick `TugOfWar` already uses for its rope, just side to side instead of back and forth, and seated instead of standing. The table and seats are built by whoever calls this, same as `TugOfWar`'s own rope.
class ArmWrestlers {
  constructor(game, rigA, rigB, { x, z, ry = 0, gap = 1.0, seat = 0.3, cries = null, cryIcon = '\ud83d\udcaa', t0 = null, cryT0 = null }) {
    this.game = game; this.rigs = [rigA, rigB]; this.x = x; this.z = z; this.t = t0 ?? rnd() * 10;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(5, 10)) : 0;
    this.ctls = this.rigs.map((rig, i) => {
      const side = i ? 1 : -1, px = x + sin(ry) * side * (gap / 2), pz = z + cos(ry) * side * (gap / 2);
      rig.group.position.set(px, game.physics.ground0(px, pz) + seat - 0.9 * rig.k + 0.02, pz); rig.group.rotation.y = ry + (i ? PI : 0);   // seated opposite each other across the table
      const ctl = { game, rig, x: px, z: pz, look: 0, lookW: 0, tipT: 0, tipped: false, circle: game.physics.addCircle(this, px, pz, 0.3) };
      greetable(game, ctl); return ctl;
    });
    this.rig = rigA;
  }
  update(dt) {
    this.t += dt;
    // the locked hands rock side to side on a slow, unrelated beat, bounded well short of either
    // player's own table edge so the match never actually resolves \u2014 `TugOfWar`'s own trick, sideways
    const sway = sin(this.t * 0.37) * 0.5 + sin(this.t * 0.11 + 0.8) * 0.3;
    const strain = sin(this.t * 2.4) * 0.5 + 0.5;
    this.rigs.forEach((rig, i) => {
      rig.animate(0, false, dt, this.t);
      for (const L of rig.legs) { L.hip.rotation.x = -PI / 2 + 0.12; L.knee.rotation.x = PI / 2 - 0.2; L.ankle.rotation.x = 0.1; }
      if (!rig.gesture) {
        const [grip, brace] = rig.arms;
        grip.sh.rotation.x = damp(grip.sh.rotation.x, -1.3, 9, dt); grip.el.rotation.x = damp(grip.el.rotation.x, -1.75 - strain * 0.1, 9, dt);
        grip.sh.rotation.z = damp(grip.sh.rotation.z, (i ? -1 : 1) * (0.25 + sway * 0.3), 9, dt);
        brace.sh.rotation.x = damp(brace.sh.rotation.x, -0.5, 8, dt); brace.el.rotation.x = damp(brace.el.rotation.x, -1.1, 8, dt);
        rig.head.rotation.x = damp(rig.head.rotation.x, -0.15 - strain * 0.08, 8, dt); rig.head.rotation.y = damp(rig.head.rotation.y, 0, 8, dt);
        rig.spine.rotation.x = damp(rig.spine.rotation.x, -0.2 - strain * 0.1, 8, dt);
      }
      Wanderer.prototype.lookAtCat.call(this.ctls[i], dt);
    });
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- thumb war: two kids stand close and clasp one hand each at chest height, rocking through a four-beat count-off ("one, two, three, four, I declare a thumb war") before circling their thumbs against each other for a few seconds, bounded well short of an actual pin so the match never resolves — `TugOfWar`'s own "nobody wins" trick, with a single clasped grip in place of a rope and no table needed, so both players just stand. Only the clasping arm (`arms[0]`) is ever touched; the other hangs at the idle rest pose `rig.animate()` already gives it, the same one-arm restraint `YoYoer`'s string hand and `Slinger`'s sling hand both already use.
class ThumbWar {
  constructor(game, rigA, rigB, { x, z, ry = 0, gap = 0.72, cries = null, cryIcon = '\ud83d\udc4d', t0 = null, cryT0 = null }) {
    this.game = game; this.rigs = [rigA, rigB]; this.x = x; this.z = z; this.t = t0 ?? rnd() * 10;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(5, 10)) : 0;
    this.ctls = this.rigs.map((rig, i) => {
      const side = i ? 1 : -1, px = x + sin(ry) * side * (gap / 2), pz = z + cos(ry) * side * (gap / 2);
      rig.group.position.set(px, game.physics.ground0(px, pz), pz); rig.group.rotation.y = ry + (i ? PI : 0);   // facing each other across the clasped grip
      const ctl = { game, rig, x: px, z: pz, look: 0, lookW: 0, tipT: 0, tipped: false, circle: game.physics.addCircle(this, px, pz, 0.3) };
      greetable(game, ctl); return ctl;
    });
    this.rig = rigA;
  }
  update(dt) {
    this.t += dt;
    // a six-second cycle: a 2.2s count-off of four short downward pumps, then circling thumbs for the
    // rest, the circle kept small and the pump short of a real downstroke so the clasp never actually
    // breaks apart or pins flat
    const cyc = this.t % 6.0, counting = cyc < 2.2;
    const pump = counting ? sin(cyc * (PI / 0.55)) * 0.5 + 0.5 : 0, swirl = this.t * 2.6;
    this.rigs.forEach((rig, i) => {
      rig.animate(0, false, dt, this.t);
      if (!rig.gesture) {
        const fist = rig.arms[0];
        fist.sh.rotation.x = damp(fist.sh.rotation.x, -1.2 - pump * 0.2, 10, dt); fist.el.rotation.x = damp(fist.el.rotation.x, -1.3, 10, dt);
        fist.sh.rotation.z = (i ? -1 : 1) * (0.3 + (counting ? 0 : cos(swirl) * 0.12));
        fist.sh.rotation.y = counting ? 0 : sin(swirl) * 0.1;
        rig.head.rotation.x = damp(rig.head.rotation.x, -0.12, 8, dt);
      }
      Wanderer.prototype.lookAtCat.call(this.ctls[i], dt);
    });
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- rock, paper, scissors: two kids face off a half-step apart and pump a raised fist in lockstep through three beats ("rock... paper... scissors...") before both thrust the same arm straight out for a beat on the fourth ("...shoot!") and reset — held as a plain fist the whole time, since the rig's own mitten hand can't shape a flat palm or a pair of scissor fingers any better than `ThumbWar`'s own clasped grip can show a thumb circling, so the dialogue leans on that limitation instead of fighting it. Reuses `ThumbWar`'s "nobody wins" trick outright: the throw is never resolved, so no round ever needs a winner.
class RockPaperScissors {
  constructor(game, rigA, rigB, { x, z, ry = 0, gap = 1.1, cries = null, cryIcon = '\u270a', t0 = null, cryT0 = null }) {
    this.game = game; this.rigs = [rigA, rigB]; this.x = x; this.z = z; this.t = t0 ?? rnd() * 10;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(5, 10)) : 0;
    this.ctls = this.rigs.map((rig, i) => {
      const side = i ? 1 : -1, px = x + sin(ry) * side * (gap / 2), pz = z + cos(ry) * side * (gap / 2);
      rig.group.position.set(px, game.physics.ground0(px, pz), pz); rig.group.rotation.y = ry + (i ? PI : 0);   // facing each other across the gap, same as `ThumbWar`
      const ctl = { game, rig, x: px, z: pz, look: 0, lookW: 0, tipT: 0, tipped: false, circle: game.physics.addCircle(this, px, pz, 0.3) };
      greetable(game, ctl); return ctl;
    });
    this.rig = rigA;
  }
  update(dt) {
    this.t += dt;
    // a 5.2s cycle: three 1.2s pumps of the fist up toward chest height and back down, in lockstep
    // between both kids ("rock... paper... scissors..."), then the same raised pose held flat out for
    // the last 1.6s ("...shoot!") before the cycle resets straight back into the next count
    const cyc = this.t % 5.2, pumping = cyc < 3.6;
    const pump = pumping ? sin((cyc % 1.2) * (PI / 1.2)) : 1;
    this.rigs.forEach((rig, i) => {
      rig.animate(0, false, dt, this.t);
      if (!rig.gesture) {
        const fist = rig.arms[0];
        fist.sh.rotation.x = damp(fist.sh.rotation.x, -0.5 - pump * 0.85, 10, dt); fist.el.rotation.x = damp(fist.el.rotation.x, -1.5 + pump * 0.15, 10, dt);
        fist.sh.rotation.z = (i ? -1 : 1) * 0.12;
        rig.head.rotation.x = damp(rig.head.rotation.x, -0.1, 8, dt);
      }
      Wanderer.prototype.lookAtCat.call(this.ctls[i], dt);
    });
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- tic-tac-toe: two kids kneel either side of a board scratched into the dirt, the same kneel `Jacks`/`MarbleShooter` already use, each reach bringing a held twig down to scratch the next mark into its square. Borrows `ThumbWar`/`RockPaperScissors`'s own "nobody wins" trick outright: the nine moves are a single fixed, already-played-out draw — worked out by hand and checked line by line so no three marks are ever in a row, in any direction, at any point along the way — so the board fills in the same order every time, both lean back to look it over, and after a pause it wipes itself clean for another game. No win logic anywhere, same reason `ThumbWar`'s clasp never actually resolves.
class TicTacToe {
  /** `rand` lets a caller hand in its own world-local seeded `r()` for the clocks, same spare-the-sequence trick `Jacks` already takes; every existing call site leaves it unset and draws off the shared `rnd()`, unchanged. */
  constructor(game, rigA, rigB, { x, z, ry = 0, gap = 0.86, cries = null, cryIcon = '\u270f\ufe0f', t0 = null, cryT0 = null, rand = rnd }) {
    this.game = game; this.rigs = [rigA, rigB]; this.x = x; this.z = z; this.rand = rand; this.t = t0 ?? rand() * 10;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rand.range(6, 11)) : 0;
    this.rig = rigA;
    const y0 = game.physics.ground0(x, z);
    this.board = group(x, y0, z, game.world); this.board.rotation.y = ry;
    const dirtM = mat(0x8a6a46, { roughness: 0.9 }), lineM = mat(0x3a2a1a, { roughness: 0.85 });
    mesh(G.box(0.6, 0.02, 0.6), dirtM, { y: 0.01, parent: this.board });
    for (const lx of [-0.09, 0.09]) noInk(mesh(G.box(0.012, 0.01, 0.54), lineM, { x: lx, y: 0.026, parent: this.board }));
    for (const lz of [-0.09, 0.09]) noInk(mesh(G.box(0.54, 0.01, 0.012), lineM, { z: lz, y: 0.026, parent: this.board }));
    // the finished board, fixed and already a draw, row-major 0..8: O X O / O X X / X O X — scratched in
    // centre, then corners, then edges (the `order` below), exactly the moves a careful real game lands on.
    const markColor = [0x2a5aa8, 0xc0392b];   // X blue, O red — checked against every `shirts:`/`shirt:` literal already on this street, no exact clash
    const cellMark = ['O', 'X', 'O', 'O', 'X', 'X', 'X', 'O', 'X'];
    const order = [4, 0, 8, 2, 1, 7, 5, 3, 6];
    this.marks = cellMark.map((type, i) => {
      const row = (i / 3) | 0, col = i % 3, cx = (col - 1) * 0.18, cz = (row - 1) * 0.18;
      let node;
      if (type === 'X') {
        node = group(cx, 0.033, cz, this.board);
        noInk(mesh(G.box(0.1, 0.012, 0.018), mat(markColor[0], { roughness: 0.4 }), { ry: PI / 4, parent: node }));
        noInk(mesh(G.box(0.1, 0.012, 0.018), mat(markColor[0], { roughness: 0.4 }), { ry: -PI / 4, parent: node }));
      } else {
        node = noInk(mesh(G.torus(0.055, 0.012, 6, 16), mat(markColor[1], { roughness: 0.4 }), { x: cx, y: 0.033, z: cz, rx: PI / 2, parent: this.board }));
      }
      node.visible = false;
      return { node, order: order.indexOf(i) };
    });
    this.ctls = this.rigs.map((rig, i) => {
      const side = i ? 1 : -1, px = x + sin(ry) * side * (gap / 2), pz = z + cos(ry) * side * (gap / 2);
      rig.group.position.set(px, game.physics.ground0(px, pz) - 0.4 * rig.k + 0.05, pz); rig.group.rotation.y = ry + (i ? PI : 0);   // facing each other across the board, same as `ThumbWar`
      noInk(mesh(G.cyl(0.006 * rig.k, 0.009 * rig.k, 0.22 * rig.k, 5), mat(0x7a5a3a, { roughness: 0.9 }), { y: -0.12 * rig.k, rz: 0.3, shadow: 'none', parent: rig.hands[0] }));   // the drawing twig
      const ctl = { game, rig, x: px, z: pz, look: 0, lookW: 0, circle: game.physics.addCircle(this, px, pz, 0.32) };
      greetable(game, ctl); return ctl;
    });
    this.moveDur = 1.05; this.drawPhase = this.moveDur * 0.55; this.holdDur = 2.6; this.gapDur = 0.9;
    this.drawEnd = 9 * this.moveDur; this.holdEnd = this.drawEnd + this.holdDur; this.total = this.holdEnd + this.gapDur;
  }
  update(dt) {
    this.t += dt;
    const cyc = this.t % this.total;
    let activeRig = -1, reachAmt = 0, revealCount;
    if (cyc < this.drawEnd) {
      const activeMove = floor(cyc / this.moveDur), within = cyc - activeMove * this.moveDur;
      if (within < this.drawPhase) { reachAmt = sin(within / this.drawPhase * PI); activeRig = activeMove % 2; revealCount = activeMove; }
      else revealCount = activeMove + 1;
    } else revealCount = cyc < this.holdEnd ? 9 : 0;
    for (const mk of this.marks) mk.node.visible = mk.order < revealCount;
    this.rigs.forEach((rig, i) => {
      rig.animate(0, false, dt, this.t, this.rand);
      for (const L of rig.legs) { L.hip.rotation.x = damp(L.hip.rotation.x, -0.05, 6, dt); L.knee.rotation.x = PI / 2 + 0.05; L.ankle.rotation.x = 0.9; }   // shins flat, same kneel as `Jacks`
      const active = i === activeRig;
      rig.spine.rotation.x = damp(rig.spine.rotation.x, active ? 0.55 : 0.3, 6, dt); rig.body.position.y = 0;
      rig.head.rotation.x = damp(rig.head.rotation.x, active ? 0.45 : 0.25, 6, dt);
      if (!rig.gesture) {
        const reach = rig.arms[0], rest = rig.arms[1], own = active ? reachAmt : 0;
        reach.sh.rotation.x = damp(reach.sh.rotation.x, -0.3 - own * 0.9, 10, dt); reach.el.rotation.x = damp(reach.el.rotation.x, -0.3 - own * 1.1, 10, dt);
        reach.sh.rotation.z = (i ? -1 : 1) * 0.15; reach.sh.rotation.y = own > 0 ? sin(this.t * 20) * 0.08 * own : 0;
        rest.sh.rotation.x = damp(rest.sh.rotation.x, -0.25, 8, dt); rest.el.rotation.x = damp(rest.el.rotation.x, -0.3, 8, dt); rest.sh.rotation.z = (i ? 1 : -1) * 0.15;
      }
      Wanderer.prototype.lookAtCat.call(this.ctls[i], dt);
    });
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = this.rand.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + this.rand.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- hand-clapping rhyme: two kids stand close, facing each other, and clap through an endless beat — both arms swing forward together to "clap" and back to rest, in lockstep, the same "nobody wins, nothing resolves" shape every sit-down game in this file already uses, just standing up and without a board. The rig's mitten hands can't actually meet palm to palm any better than `ThumbWar`'s own hand can show a thumb circling, so this leans on the same trick those do: the motion reads as a beat, the dialogue carries the rest.
class HandClapGame {
  /** `rand` lets a caller hand in its own world-local seeded `r()` for the clocks, the same spare-the-sequence trick `TicTacToe` already takes; every existing call site leaves it unset and draws off the shared `rnd()`, unchanged. */
  constructor(game, rigA, rigB, { x, z, ry = 0, gap = 0.62, cries = null, cryIcon = '\ud83d\udc4f', t0 = null, cryT0 = null, rand = rnd }) {
    this.game = game; this.rigs = [rigA, rigB]; this.x = x; this.z = z; this.rand = rand; this.t = t0 ?? rand() * 10;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rand.range(6, 11)) : 0;
    this.rig = rigA;
    this.ctls = this.rigs.map((rig, i) => {
      const side = i ? 1 : -1, px = x + sin(ry) * side * (gap / 2), pz = z + cos(ry) * side * (gap / 2);
      rig.group.position.set(px, game.physics.ground0(px, pz), pz); rig.group.rotation.y = ry + (i ? PI : 0);   // close enough to nearly touch hands, facing each other same as `ThumbWar`
      const ctl = { game, rig, x: px, z: pz, look: 0, lookW: 0, circle: game.physics.addCircle(this, px, pz, 0.3) };
      greetable(game, ctl); return ctl;
    });
  }
  update(dt) {
    this.t += dt;
    // a 1.3s beat: both hands swing out toward the middle together ("clap!") and back to the chest to
    // rest, in lockstep between both kids, with no pause and no round to ever resolve
    const reach = max(0, sin(this.t * (TAU / 1.3)));
    this.rigs.forEach((rig, i) => {
      rig.animate(0, false, dt, this.t, this.rand);
      if (!rig.gesture) {
        for (const arm of rig.arms) { arm.sh.rotation.x = damp(arm.sh.rotation.x, -1.0 - reach * 0.4, 12, dt); arm.el.rotation.x = damp(arm.el.rotation.x, -1.2 + reach * 0.8, 12, dt); }
        rig.arms[0].sh.rotation.z = -0.2; rig.arms[1].sh.rotation.z = 0.2;
        rig.head.rotation.x = damp(rig.head.rotation.x, -0.08, 8, dt);
      }
      Wanderer.prototype.lookAtCat.call(this.ctls[i], dt);
    });
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = this.rand.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + this.rand.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- checkers: two kids kneel either side of a small chequered board, each nosing their own piece one diagonal step in toward the middle and back, in turn, forever — the same "nobody wins" trick `TicTacToe`'s own fixed draw and `ArmWrestlers`'/`TugOfWar`'s own stand-off both already lean on, just with a real piece that slides instead of a mark that gets scratched in. Only two pieces ever move (one each, never touching), so there is no capture to fake and no legality to fake-check: `TicTacToe`'s own hand-worked nine-move draw had to be checked row, column and both diagonals at every step for an accidental three-in-a-row; this has nothing of the kind to get wrong.
class Checkers {
  /** `rand` lets a caller hand in its own world-local seeded `r()` for the clocks, the same spare-the-sequence trick `TicTacToe`/`HandClapGame` already take; every existing call site leaves it unset and draws off the shared `rnd()`, unchanged. */
  constructor(game, rigA, rigB, { x, z, ry = 0, gap = 0.86, cries = null, cryIcon = '\u26ab', t0 = null, cryT0 = null, rand = rnd }) {
    this.game = game; this.rigs = [rigA, rigB]; this.x = x; this.z = z; this.rand = rand; this.t = t0 ?? rand() * 10;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rand.range(6, 11)) : 0;
    this.rig = rigA;
    const y0 = game.physics.ground0(x, z);
    this.board = group(x, y0, z, game.world); this.board.rotation.y = ry;
    const lightM = mat(0xd8c8a0, { roughness: 0.9 }), darkM = mat(0x5a3a22, { roughness: 0.9 }), n = 4, cell = 0.145, half = n * cell / 2;
    for (let row = 0; row < n; row++) for (let col = 0; col < n; col++)
      mesh(G.box(cell * 0.96, 0.02, cell * 0.96), (row + col) % 2 ? darkM : lightM, { x: col * cell - half + cell / 2, y: 0.01, z: row * cell - half + cell / 2, parent: this.board });
    const cellPos = (row, col) => ({ x: col * cell - half + cell / 2, z: row * cell - half + cell / 2 });
    this.home = [cellPos(0, 1), cellPos(n - 1, n - 2)]; this.fwd = [cellPos(1, 2), cellPos(n - 2, n - 3)];
    const pieceColor = [0xc0392b, 0x2a2a2a];   // red, black
    this.pieces = [0, 1].map((i) => noInk(mesh(G.cyl(cell * 0.33, cell * 0.33, 0.026, 10), mat(pieceColor[i], { roughness: 0.5 }), { x: this.home[i].x, y: 0.03, z: this.home[i].z, parent: this.board })));
    this.ctls = this.rigs.map((rig, i) => {
      const side = i ? 1 : -1, px = x + sin(ry) * side * (gap / 2), pz = z + cos(ry) * side * (gap / 2);
      rig.group.position.set(px, game.physics.ground0(px, pz) - 0.4 * rig.k + 0.05, pz); rig.group.rotation.y = ry + (i ? PI : 0);   // facing each other across the board, same kneel as `TicTacToe`
      const ctl = { game, rig, x: px, z: pz, look: 0, lookW: 0, circle: game.physics.addCircle(this, px, pz, 0.32) };
      greetable(game, ctl); return ctl;
    });
    this.beat = 1.9;   // seconds per quarter-cycle: own piece in, other's piece in, own piece out, other's piece out
  }
  update(dt) {
    this.t += dt;
    const cyc = this.t % (this.beat * 4), phase = min(3, floor(cyc / this.beat)), within = cyc - phase * this.beat, u = within / this.beat, ease = u * u * (3 - 2 * u);
    const activeRig = phase % 2;
    for (let i = 0; i < 2; i++) {
      let pu;
      if (phase === i) pu = ease; else if (phase === i + 2) pu = 1 - ease; else pu = (phase > i && phase < i + 2) ? 1 : 0;
      const p = this.pieces[i], home = this.home[i], fwd = this.fwd[i];
      p.position.x = home.x + (fwd.x - home.x) * pu; p.position.z = home.z + (fwd.z - home.z) * pu;
      p.position.y = 0.03 + (phase === i || phase === i + 2 ? sin(ease * PI) * 0.04 : 0);   // a small lift mid-slide so the piece reads as picked up, not dragged
    }
    const reach = sin(ease * PI);
    this.rigs.forEach((rig, i) => {
      rig.animate(0, false, dt, this.t, this.rand);
      for (const L of rig.legs) { L.hip.rotation.x = damp(L.hip.rotation.x, -0.05, 6, dt); L.knee.rotation.x = PI / 2 + 0.05; L.ankle.rotation.x = 0.9; }   // shins flat, same kneel as `TicTacToe`
      const active = i === activeRig, own = active ? reach : 0;
      rig.spine.rotation.x = damp(rig.spine.rotation.x, active ? 0.5 : 0.3, 6, dt);
      rig.head.rotation.x = damp(rig.head.rotation.x, active ? 0.4 : 0.22, 6, dt);
      if (!rig.gesture) {
        const [push, rest] = rig.arms;
        push.sh.rotation.x = damp(push.sh.rotation.x, -0.3 - own * 0.95, 10, dt); push.el.rotation.x = damp(push.el.rotation.x, -0.3 - own * 1.0, 10, dt);
        push.sh.rotation.z = (i ? -1 : 1) * 0.15;
        rest.sh.rotation.x = damp(rest.sh.rotation.x, -0.25, 8, dt); rest.el.rotation.x = damp(rest.el.rotation.x, -0.3, 8, dt); rest.sh.rotation.z = (i ? 1 : -1) * 0.15;
      }
      Wanderer.prototype.lookAtCat.call(this.ctls[i], dt);
    });
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = this.rand.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + this.rand.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- seeker: stands face to a tree with both hands pressed over its eyes, counting aloud for hide-and-seek. The same static-pose shape `Mime`/`Washer`/`Detectorist` already use, just with both arms raised to the face instead of out front — and no `lookAtCat` call at all, since eyes covered means it never turns to track the cat going by, unlike every other NPC in this file.
class Seeker {
  constructor(game, rig, { x, z, ry = 0, cries = null, cryIcon = '🙈', t0 = null, cryT0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.t = t0 ?? rnd() * 10;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    rig.group.position.set(x, game.physics.ground0(x, z), z); rig.group.rotation.y = ry;
    rig.idleT = 1e6; rig.blinkT = 1e6;   // eyes stay covered: no idle fidget or blink to re-roll off the shared `rnd()` sequence
    this.circle = game.physics.addCircle(this, x, z, 0.35);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig;
    rig.animate(0, false, dt, this.t);
    if (!rig.gesture) {
      const A = rig.arms[0], B = rig.arms[1];
      A.sh.rotation.x = damp(A.sh.rotation.x, -1.85, 10, dt); A.el.rotation.x = damp(A.el.rotation.x, -1.95, 10, dt); A.sh.rotation.z = damp(A.sh.rotation.z, -0.3, 10, dt);
      B.sh.rotation.x = damp(B.sh.rotation.x, -1.85, 10, dt); B.el.rotation.x = damp(B.el.rotation.x, -1.95, 10, dt); B.sh.rotation.z = damp(B.sh.rotation.z, 0.3, 10, dt);
      rig.head.rotation.x = damp(rig.head.rotation.x, 0.15, 8, dt);
      rig.spine.rotation.x = damp(rig.spine.rotation.x, sin(this.t * 2.6) * 0.03, 6, dt);   // a small sway, counting under its breath
    }
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- duck duck goose: a ring of kids sitting on the ground, with one going round tapping heads. Round 2041's own hide-and-seek answered half of round 2020's "still missing" list — this is the other half, and it was left for later specifically because it "needs an actual chase with a swap at the end", unlike the counting-trick every other ring game in this file gets away with. This one gives it a real chase: `itRig` genuinely walks the ring, tapping every seat (`Kneeler`, same as everywhere else — the caller builds those, same as `Seeker`'s hiders) it passes, and the moment it reaches `gooseIdx`'s own seat, `gooseRig` genuinely stands and both genuinely run one full lap of the same ring before the goose sits back down and "it" wanders on to the next seat. No tag is ever thrown — the goose always makes it home, which is the comedic shape every other losing-side vignette in this file already settles for (`Playmates`'s own tag is the one exception, and that one swaps who's "it"; this one never does, so the same kid keeps circling forever, same as `Seeker` never stops counting).
class DuckDuckGoose {
  /** cx/cz/radius/n describe the ring the caller has already seated `n-1` kids around with `Kneeler`,
   * at angles `i/n*TAU` for i in 0..n-1 — gooseIdx is which of those n seats is this goose's own; the
   * caller leaves that one seat for `gooseRig` instead. `itRig` never sits: it starts one seat past
   * the goose's own and walks the ring at `outset` metres further out than the seated ring itself, so
   * it never stands where a seated kid already is, tapping every seat it reaches ('nod') until it
   * reaches the goose's own, calls out, and both genuinely run the lap together before the goose
   * settles back down and "it" carries on to the next seat. speed/chaseSpeed are ground speeds in
   * the usual metres/second, same unit as every other controller's own `speed`. `phase0`/`gPhase0`
   * let a caller fix the two walk/run clocks directly off its own seeded `r()` instead of the shared
   * global `rnd()` — the same spare-the-sequence trick `Patroller`'s own `phase0` already takes. */
  constructor(game, itRig, gooseRig, { cx, cz, radius = 1.9, outset = 0.5, n = 4, gooseIdx = 0, speed = 1.0, chaseSpeed = 2.8, tap = [1.3, 1.9], call = 0.6, cries = null, cryIcon = '🦆', gooseLine = '😱 "Not me!"', t0 = null, cryT0 = null, phase0 = null, gPhase0 = null }) {
    this.game = game; this.rig = itRig; this.itRig = itRig; this.gooseRig = gooseRig;
    this.cx = cx; this.cz = cz; this.radius = radius; this.outset = outset; this.outR = radius + outset; this.n = n; this.gooseIdx = gooseIdx;
    this.speed = speed; this.chaseSpeed = chaseSpeed; this.tapRange = tap; this.callWait = call; this.gooseLine = gooseLine;
    this.unit = TAU / n;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    this.t = t0 ?? rnd() * 10;
    // starts one seat past the goose's own, so the first lap round is a full n-1 taps before it reaches the goose again
    this.curIdx = (gooseIdx + 1) % n; this.ang = this.curIdx * this.unit; this.target = this.ang + this.unit;
    this.state = 'walk'; this.wait = 0; this.phase = phase0 ?? rnd() * TAU;
    this.gAng = gooseIdx * this.unit; this.gTarget = this.gAng; this.gPhase = gPhase0 ?? rnd() * TAU; this.gSquat = 1; this.gState = 'sit';
    const [ix, iz] = this.pt(this.ang, this.outR); this.x = ix; this.z = iz;
    itRig.group.position.set(ix, game.physics.ground0(ix, iz), iz);
    const [gx, gz] = this.pt(this.gAng, this.radius); this.gx = gx; this.gz = gz;
    gooseRig.group.position.set(gx, game.physics.ground0(gx, gz) - 0.4 * gooseRig.k + 0.05, gz);
    this.circle = game.physics.addCircle(this, ix, iz, 0.32);
    this.gCircle = game.physics.addCircle(this, gx, gz, 0.32);
    greetable(game, this);
    this.gCtl = { rig: gooseRig };
    greetable(game, this.gCtl);
  }
  pt(ang, rad) { return [this.cx + sin(ang) * rad, this.cz + cos(ang) * rad]; }
  update(dt) {
    this.t += dt; const P = this.game.physics, cat = this.game.cat.group.position;
    const moving = this.state === 'walk' || this.state === 'chase';
    if (moving) {
      const spd = this.state === 'chase' ? this.chaseSpeed : this.speed;
      const near = dist2(this.x, this.z, cat.x, cat.z) < (0.32 + CAT_RADIUS + 0.2) ** 2;   // let the cat pass rather than walk through it, same courtesy `Patroller` gives
      if (near) this.itRig.animate(this.phase, false, dt, this.t);
      else {
        const step = min(spd * dt / this.outR, this.target - this.ang);
        this.ang += step; const [nx, nz] = this.pt(this.ang, this.outR);
        const heading = atan2(nx - this.x, nz - this.z);
        this.x = nx; this.z = nz; this.circle.x = nx; this.circle.z = nz;
        this.itRig.group.position.set(nx, P.ground0(nx, nz), nz);
        this.itRig.group.rotation.y = dampAngle(this.itRig.group.rotation.y, heading, 7, dt);
        this.phase += dt * spd * 4.4; this.itRig.animate(this.phase, true, dt, this.t);
        if (this.ang >= this.target - 1e-4) this.arrive();
      }
    } else {
      this.wait -= dt; this.itRig.animate(this.phase, false, dt, this.t);
      if (this.wait <= 0) {
        if (this.state === 'tap') { this.state = 'walk'; this.target = this.ang + this.unit; }
        else if (this.state === 'call') this.startChase();
      }
    }
    // the goose itself: sits until tapped, stands, sprints one lap alongside "it", then sits back down
    if (this.gState === 'run') {
      const gStep = min(dt * this.chaseSpeed / this.outR, this.gTarget - this.gAng);
      this.gAng += gStep; const [gx, gz] = this.pt(this.gAng, this.outR);
      const ghead = atan2(gx - this.gx, gz - this.gz);
      this.gooseRig.group.rotation.y = dampAngle(this.gooseRig.group.rotation.y, ghead, 7, dt);
      this.gx = gx; this.gz = gz;
      this.gooseRig.group.position.set(gx, P.ground0(gx, gz), gz);
      this.gCircle.x = gx; this.gCircle.z = gz;
      this.gPhase += dt * this.chaseSpeed * 4.4; this.gooseRig.animate(this.gPhase, true, dt, this.t);
      this.gSquat = damp(this.gSquat, 0, 10, dt);
      if (this.gAng >= this.gTarget - 1e-4) { this.gAng = this.gTarget; this.gState = 'sit'; this.gSquat = 1; }
    } else {
      this.gooseRig.animate(0, false, dt, this.t);
      const rig = this.gooseRig, sq = this.gSquat, rad = this.radius + this.outset * (1 - sq);
      for (const L of rig.legs) { L.hip.rotation.x = damp(L.hip.rotation.x, -0.05 * sq, 8, dt); L.knee.rotation.x = damp(L.knee.rotation.x, (PI / 2 + 0.05) * sq, 8, dt); L.ankle.rotation.x = damp(L.ankle.rotation.x, 0.9 * sq, 8, dt); }
      if (!rig.gesture) for (const A of rig.arms) { A.sh.rotation.x = damp(A.sh.rotation.x, -0.45 * sq, 8, dt); A.el.rotation.x = damp(A.el.rotation.x, -1.0 * sq, 8, dt); }
      rig.spine.rotation.x = damp(rig.spine.rotation.x, 0.3 * sq, 6, dt);
      const [gx, gz] = this.pt(this.gAng, rad);
      rig.group.position.set(gx, P.ground0(gx, gz) - 0.4 * rig.k * sq + 0.05 * sq, gz);
      this.gx = gx; this.gz = gz; this.gCircle.x = gx; this.gCircle.z = gz;
      if (this.gState === 'rising') { this.gSquat = damp(this.gSquat, 0, 8, dt); if (this.gSquat < 0.08) this.gState = 'run'; }
    }
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); if (dist2(this.x, this.z, cat.x, cat.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
  arrive() {
    this.ang = this.target;
    if (this.state === 'chase') { this.curIdx = (this.curIdx + 1) % this.n; this.state = 'walk'; this.target = this.ang + this.unit; return; }
    this.curIdx = (this.curIdx + 1) % this.n;
    if (this.curIdx === this.gooseIdx) { this.state = 'call'; this.wait = this.callWait; this.gState = 'rising'; }
    else { this.state = 'tap'; this.wait = rnd.range(...this.tapRange); this.itRig.gesture = 'nod'; this.itRig.gT = 0; }
  }
  startChase() {
    this.target = this.ang + TAU; this.gTarget = this.gAng + TAU; this.state = 'chase';
    SFX.tag(); this.game.toast(this.gooseLine, 2000);
  }
}

// ---------------------------------------------------------------- freeze dancer: a bouncy, knee-driven
// dance that snaps dead still on a fixed, lopsided pose and holds it for a stretch before the beat
// picks back up — musical statues with an invisible caller. Everything is one pure function of `t`,
// the same shape `Leapfrog`'s own arc already is: a single "frozen" factor `f`, 0 through the dance and
// 1 through the freeze, blends every joint between its dance target and its freeze target, so the held
// pose never depends on anything but how far into the cycle this dancer has got.
class FreezeDancer {
  /** t0/cryT0 let a caller fix the dance clock and first-cry countdown directly instead of drawing
   * them off the shared global `rnd()` sequence, the same spare-the-sequence trick most solo
   * performers in this file already take. `cyc` is the whole dance-then-freeze loop in seconds,
   * `freezeFrac` how much of that loop is spent frozen at the end of it. */
  constructor(game, rig, { x, z, ry = 0, cyc = 6.5, freezeFrac = 0.34, cries = null, cryIcon = '🧊', t0 = null, cryT0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.t = t0 ?? rnd() * 10; this.look = 0; this.lookW = 0;
    this.cyc = cyc; this.danceEnd = cyc * (1 - freezeFrac); this.ramp = 0.18; this.frozen = false;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    rig.group.position.set(x, game.physics.ground0(x, z), z); rig.group.rotation.y = ry;
    rig.idleT = 1e6; rig.blinkT = 1e6;   // a mid-dance fidget or a blink caught at the wrong instant would both give the "freeze" away
    this.circle = game.physics.addCircle(this, x, z, 0.4);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig;
    rig.animate(0, false, dt, this.t);
    const tc = this.t % this.cyc;
    // 0 through the dance, ramps to 1 right as the beat "stops", holds, and eases back to 0 just
    // before the cycle wraps — so motion always resumes exactly as the next dance phase begins
    const f = smoothstep(this.danceEnd, this.danceEnd + this.ramp, tc) - smoothstep(this.cyc - this.ramp, this.cyc, tc);
    const wasFrozen = this.frozen; this.frozen = f > 0.5;
    if (this.frozen && !wasFrozen) SFX.beep();
    const d2f = (dance, freeze) => dance * (1 - f) + freeze * f;
    const bob = abs(sin(this.t * 5.4)), swing = sin(this.t * 2.7), bop = sin(this.t * 3.1);
    rig.body.position.y = bob * 0.09 * (1 - f);
    rig.spine.rotation.z = damp(rig.spine.rotation.z, d2f(swing * 0.22, 0.18), 14, dt);
    rig.spine.rotation.y = damp(rig.spine.rotation.y, d2f(sin(this.t * 1.9) * 0.3, 0.55), 14, dt);
    rig.head.rotation.z = damp(rig.head.rotation.z, d2f(bop * 0.22, -0.32), 14, dt);
    for (const L of rig.legs) {
      const side = L === rig.legs[0] ? 1 : -1, danceBend = max(0, side * swing) * 0.6;
      const freezeHip = side === 1 ? -0.65 : 0.05, freezeKnee = side === 1 ? 1.35 : 0.08, freezeAnkle = side === 1 ? -0.35 : 0;
      L.hip.rotation.x = damp(L.hip.rotation.x, d2f(danceBend * 0.5, freezeHip), 14, dt);
      L.knee.rotation.x = damp(L.knee.rotation.x, d2f(danceBend * 0.9, freezeKnee), 14, dt);
      L.ankle.rotation.x = damp(L.ankle.rotation.x, d2f(-danceBend * 0.25, freezeAnkle), 14, dt);
    }
    if (!rig.gesture) {
      const A0 = rig.arms[0], A1 = rig.arms[1];
      A0.sh.rotation.x = damp(A0.sh.rotation.x, d2f(-0.7 - bob * 0.9, -2.3), 14, dt);
      A0.sh.rotation.z = damp(A0.sh.rotation.z, d2f(0.3 + swing * 0.3, 0.85), 14, dt);
      A0.el.rotation.x = damp(A0.el.rotation.x, d2f(-0.7, -0.35), 14, dt);
      A1.sh.rotation.x = damp(A1.sh.rotation.x, d2f(-0.4 + bob * 0.6, -0.25), 14, dt);
      A1.sh.rotation.z = damp(A1.sh.rotation.z, d2f(-0.3 - swing * 0.3, -1.15), 14, dt);
      A1.el.rotation.x = damp(A1.el.rotation.x, d2f(-0.3, -1.1), 14, dt);
    }
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- badminton: a continuous rally over a low net — the shuttlecock never pauses in anyone's hand the way `BallGame`'s and `Horseshoes`' own catch-then-throw cycle does, it reverses the instant it reaches a racket and is straight back on its way, both players swinging to the beat the shuttle sets rather than taking turns holding it. The net and racket-bearing rigs are built by whoever calls this, same as `BallGame`'s own ball or `Horseshoes`' own shoe; the shuttlecock (`shuttle`) is passed in the same way.
class Badminton {
  constructor(game, rigA, rigB, shuttle, { cx, cz, gap = 6, arc = 1.3, cries = null, cryIcon = '🏸', cryT0 = null }) {
    this.game = game; this.shuttle = shuttle; this.cx = cx; this.cz = cz; this.t = 0; this.flight = 0; this.dur = 0.85; this.arc = arc; this.fromIdx = 0; this.rallies = 0;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(5, 10)) : 0;
    this.players = [rigA, rigB].map((rig, i) => {
      const x = cx, z = cz + (i ? gap / 2 : -gap / 2);
      rig.group.position.set(x, game.physics.ground0(x, z), z); rig.group.rotation.y = i ? PI : 0;   // facing each other across the net
      const ctl = { game, rig, x, z, look: 0, lookW: 0, tipT: 0, tipped: false, circle: game.physics.addCircle(this, x, z, 0.3) };
      greetable(game, ctl); return ctl;
    });
    this.from = V3(); this.to = V3(); this.rig = rigA;
    this.hand(this.players[0], this.from); this.hand(this.players[1], this.to);
    this.players[0].rig.gesture = 'throw'; this.players[0].rig.gT = 0.22;   // the serve
  }
  hand(p, v) { return v.set(p.x, this.game.physics.ground0(p.x, p.z) + 0.95 * p.rig.k + 0.3, p.z); }
  update(dt) {
    this.t += dt;
    for (const p of this.players) { p.rig.animate(0, false, dt, this.t); Wanderer.prototype.lookAtCat.call(p, dt); }
    this.flight += dt; const u = min(1, this.flight / this.dur);
    this.shuttle.position.copy(this.from).lerp(this.to, u); this.shuttle.position.y += sin(u * PI) * this.arc;
    this.shuttle.rotation.z = sin(this.t * 7) * 0.12; this.shuttle.rotation.x = sin(this.t * 5 + 1) * 0.08;   // a gentle flutter, nose staying roughly down the whole flight, same as a real shuttlecock's own drag-stabilised fall
    if (u >= 1) {
      this.fromIdx = 1 - this.fromIdx;
      const hitter = this.players[this.fromIdx], other = this.players[1 - this.fromIdx];
      this.from.copy(this.to); this.hand(other, this.to); this.flight = 0; this.rallies++;
      hitter.rig.gesture = 'throw'; hitter.rig.gT = 0.22; SFX.bounce();
    }
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.cx, this.cz, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- archer: at the firing line, drawing and loosing a longbow at a straw target downrange — one shot at a time, never held mid-flight, the arrow always nocked, flying or stuck
class Archer {
  /** t0/timer0/cryT0 seed the pose clock, the first draw-to-release countdown and the first cry
   * countdown from a caller-supplied value instead of the shared global `rnd()` sequence, the same
   * spare-the-sequence trick other controllers already take, so a future round can give an archer its
   * own clock without shifting any other world's own `rnd()` draw count. */
  constructor(game, rig, arrow, { x, z, ry = 0, dist = 10, dur = 0.5, arc = 0.3, cries = null, cryIcon = '🏹', t0 = null, timer0 = null, cryT0 = null }) {
    this.game = game; this.rig = rig; this.arrow = arrow; this.x = x; this.z = z; this.ry = ry; this.dur = dur; this.arc = arc;
    this.t = t0 ?? rnd() * 10; this.state = 'draw'; this.timer = timer0 ?? rnd.range(0.6, 1.6); this.flight = 0; this.shots = 0;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(5, 10)) : 0;
    this.look = 0; this.lookW = 0;
    rig.group.position.set(x, game.physics.ground0(x, z), z); rig.group.rotation.y = ry;
    this.target = V3(x + sin(ry) * dist, game.physics.ground0(x, z) + 0.95 * rig.k + 0.15, z + cos(ry) * dist);
    this.from = V3(); this.to = V3();
    this.circle = game.physics.addCircle(this, x, z, 0.35);
    greetable(game, this);
  }
  hand(v) { return v.set(this.x + sin(this.ry) * 0.16, this.game.physics.ground0(this.x, this.z) + 0.95 * this.rig.k + 0.22, this.z + cos(this.ry) * 0.16); }
  update(dt) {
    this.t += dt; const rig = this.rig;
    rig.animate(0, false, dt, this.t);
    if (!rig.gesture) {   // the bow arm stays out straight; the string arm holds the nock back, near the cheek
      const bow = rig.arms[1], string = rig.arms[0];
      bow.sh.rotation.x = damp(bow.sh.rotation.x, -1.25, 10, dt); bow.sh.rotation.z = damp(bow.sh.rotation.z, -0.1, 10, dt); bow.el.rotation.x = damp(bow.el.rotation.x, -0.1, 10, dt);
      string.sh.rotation.x = damp(string.sh.rotation.x, -0.95, 10, dt); string.sh.rotation.z = damp(string.sh.rotation.z, 0.15, 10, dt); string.el.rotation.x = damp(string.el.rotation.x, -1.6, 10, dt);
    }
    if (this.state === 'draw') {
      this.timer -= dt; this.hand(this.arrow.position); this.arrow.lookAt(this.target);
      if (this.timer <= 0) { this.state = 'flight'; this.flight = 0; this.from.copy(this.arrow.position); this.to.copy(this.target); rig.gesture = 'throw'; rig.gT = 0.22; SFX.bounce(); }
    } else if (this.state === 'flight') {
      this.flight += dt; const u = min(1, this.flight / this.dur);
      this.arrow.position.copy(this.from).lerp(this.to, u); this.arrow.position.y += sin(u * PI) * this.arc; this.arrow.lookAt(this.to);
      if (u >= 1) {
        this.state = 'stuck'; this.timer = rnd.range(2.2, 3.4); this.shots++; SFX.thunk();
        this.game.fx.emit(this.to.x, this.to.y, this.to.z, { count: 5, colors: [0xd9c9a0, 0xffffff], speed: 0.6, up: 0.4, life: 0.4, gravity: 2.5, spread: 0.6 });
      }
    } else {   // stuck: a pause at the target before the next arrow is drawn
      this.timer -= dt; if (this.timer <= 0) { this.state = 'draw'; this.timer = rnd.range(0.8, 1.8); }
    }
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- sack race: two racers hop down a short straight track, both legs bound together in a sack (`makeHuman`'s own `o.sack`) so there's no scissor-stride — the legs kick in step, not in a walk's alternating phase. Each hops back and forth between the two ends of the track independently, like `Patroller` but hopping instead of walking, at its own pace drawn once at construction, so the lead keeps changing hands but nobody ever actually crosses a line to win.
// `gait: 'walk'` (round 1439) swaps the hop for a careful walk — a shorter cycle, almost no vertical
// bounce and a gentle side-to-side sway instead, for a race where nothing should actually bounce (the
// egg-and-spoon race). `holdArm` (0 or 1) freezes that arm in a fixed outstretched carrying pose instead
// of swinging it, for whatever's balanced in that hand. Both default to the exact old hop behaviour, so
// every existing `SackRace` call site (four sack races) is untouched.
class SackRace {
  /** t0/cryT0 seed the animation clock and the first cry countdown from a caller-supplied value instead
   * of the shared global `rnd()` sequence, the same spare-the-sequence trick `Chopper`/`Washer`/
   * `OrganGrinder`/`Follower` already take, so a future round can give a sack race its own clock without
   * shifting any other world's own `rnd()` draw count. */
  constructor(game, rigA, rigB, { x, z, ry = 0, length = 5, gap = 1.1, cries = null, cryIcon = '🛍️', gait = 'hop', holdArm = null, t0 = null, cryT0 = null }) {
    this.game = game; this.x = x; this.z = z; this.length = length; this.t = t0 ?? rnd() * 10; this.gait = gait; this.holdArm = holdArm;
    this.fx = sin(ry); this.fz = cos(ry); this.ry = ry;
    const sx = cos(ry), sz = -sin(ry);
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(5, 10)) : 0;
    this.racers = [rigA, rigB].map((rig, i) => {
      const side = i ? 1 : -1, bx = x + side * (gap / 2) * sx, bz = z + side * (gap / 2) * sz;
      const ctl = { game, rig, bx, bz, x: bx, z: bz, look: 0, lookW: 0, prog: rnd.range(0, length), dir: rnd.chance(0.5) ? 1 : -1, hop: rnd() * 0.5, speed: rnd.range(0.82, 1.18), circle: game.physics.addCircle(this, bx, bz, 0.32) };
      greetable(game, ctl); return ctl;
    });
    this.rig = rigA;
  }
  update(dt) {
    this.t += dt;
    const walking = this.gait === 'walk';
    for (const rc of this.racers) {
      const rig = rc.rig, cyc = (walking ? 0.46 : 0.58) / rc.speed, prev = rc.hop;
      rc.hop = (rc.hop + dt) % cyc; const ph = rc.hop / cyc;
      if (rc.hop < prev) {   // a hop (or stride) landed: step along the track, turning round at either end
        rc.prog += rc.dir * (walking ? 0.3 : 0.4) * rc.speed;
        if (rc.prog > this.length) { rc.prog = this.length; rc.dir = -1; } else if (rc.prog < 0) { rc.prog = 0; rc.dir = 1; }
      }
      const k = sin(ph * PI);   // 0 at landing and launch, 1 at the top of the hop
      const px = rc.bx + this.fx * rc.prog, pz = rc.bz + this.fz * rc.prog;
      rig.group.position.set(px, this.game.physics.ground0(px, pz) + k * (walking ? 0.015 : 0.2), pz);
      rig.group.rotation.y = this.ry + (rc.dir < 0 ? PI : 0);
      rc.circle.x = px; rc.circle.z = pz; rc.x = px; rc.z = pz;
      rig.animate(0, false, dt, this.t);
      for (const L of rig.legs) { L.hip.rotation.x = -0.1 - k * (walking ? 0.22 : 0.35); L.knee.rotation.x = 0.1 + k * (walking ? 0.3 : 0.6); L.ankle.rotation.x = 0.05; }
      if (!rig.gesture) rig.arms.forEach((A, ai) => {
        if (this.holdArm === ai) { A.sh.rotation.x = damp(A.sh.rotation.x, -1.15, 10, dt); A.sh.rotation.z = damp(A.sh.rotation.z, (ai ? -1 : 1) * 0.12, 10, dt); A.el.rotation.x = damp(A.el.rotation.x, -0.35, 10, dt); }
        else { A.sh.rotation.x = damp(A.sh.rotation.x, -0.3 - k * 0.25, 10, dt); A.el.rotation.x = damp(A.el.rotation.x, -1.3, 10, dt); }
      });
      rig.spine.rotation.x = damp(rig.spine.rotation.x, -k * (walking ? 0.04 : 0.1), 7, dt);
      if (walking) rig.spine.rotation.z = damp(rig.spine.rotation.z, sin(this.t * 2.3 + rc.bx) * 0.05, 6, dt);   // a careful balancing sway, egg-and-spoon only
      Wanderer.prototype.lookAtCat.call(rc, dt);
    }
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- hopscotch player: hops down a chalked line of squares on a single foot at a time, swapping which foot lands every square, then turns round at either end and hops straight back — every world's own hopscotch grid (`Kneeler`, above) has sat there chalked since round 141 with nobody ever actually playing it, chalker and watcher alike just kneeling or standing by. Takes the same squares array the caller already built for the chalker, so the two never disagree about where the grid is.
class HopscotchPlayer {
  constructor(game, rig, { squares, cries = null, cryIcon = '🤸', t0 = null, cryT0 = null }) {
    this.game = game; this.rig = rig; this.squares = squares; this.i = 0; this.dir = 1; this.cyc = 0.6;
    this.t = t0 ?? rnd() * 10; this.hop = this.t % this.cyc; this.look = 0; this.lookW = 0;
    this.ry = atan2(squares[squares.length - 1][0] - squares[0][0], squares[squares.length - 1][1] - squares[0][1]);
    this.from = squares[0]; this.to = squares[0];
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(5, 10)) : 0;
    const [px, pz] = squares[0];
    rig.group.position.set(px, game.physics.ground0(px, pz), pz); rig.group.rotation.y = this.ry;
    this.circle = game.physics.addCircle(this, px, pz, 0.3); this.x = px; this.z = pz;
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig, prev = this.hop;
    this.hop = (this.hop + dt) % this.cyc; const ph = this.hop / this.cyc;
    if (this.hop < prev) {   // landed: pick the next square, turning round at either end of the line rather than running off it
      this.from = this.to;
      let ni = this.i + this.dir;
      if (ni >= this.squares.length) { ni = this.squares.length - 1; this.dir = -1; } else if (ni < 0) { ni = 0; this.dir = 1; }
      this.i = ni; this.to = this.squares[ni];
    }
    const k = sin(ph * PI);   // 0 at landing and launch, 1 at the peak of the hop between squares
    const px = lerp(this.from[0], this.to[0], ph), pz = lerp(this.from[1], this.to[1], ph);
    rig.group.position.set(px, this.game.physics.ground0(px, pz) + k * 0.22, pz);
    rig.group.rotation.y = this.ry + (this.dir < 0 ? PI : 0);
    this.circle.x = px; this.circle.z = pz; this.x = px; this.z = pz;
    rig.animate(0, false, dt, this.t);
    const single = this.i % 2 === 0;   // alternates which one foot takes the landing, the real game's own tell — every other kneeling pavement game in this file plants both feet or none at all
    rig.legs.forEach((L, li) => { const down = (li === 0) === single;
      L.hip.rotation.x = -0.1 - k * (down ? 0.35 : 0.85); L.knee.rotation.x = 0.1 + k * (down ? 0.5 : 1.1); L.ankle.rotation.x = 0.05; });
    if (!rig.gesture) rig.arms.forEach((A, ai) => { A.sh.rotation.x = damp(A.sh.rotation.x, -0.5 - k * 0.45, 10, dt); A.sh.rotation.z = (ai ? -1 : 1) * (0.35 + k * 0.2); A.el.rotation.x = damp(A.el.rotation.x, -1.05, 10, dt); });   // arms out for balance, same shape every hop
    rig.spine.rotation.x = damp(rig.spine.rotation.x, -k * 0.12, 7, dt);
    rig.spine.rotation.z = damp(rig.spine.rotation.z, (single ? 1 : -1) * 0.1 * k, 6, dt);
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- painter: at an easel, brush in one hand, palette in the other, the picture filling in as the cat watches
class Painter {
  constructor(game, rig, easel, { x, z, ry = 0, cries = null, t0 = null, cryT0 = null }) {
    this.game = game; this.rig = rig; this.easel = easel; this.x = x; this.z = z; this.t = t0 ?? rnd() * 10; this.look = 0; this.lookW = 0; this.tipT = 0; this.tipped = false; this.state = 'idle'; this.timer = 0;
    this.cries = cries; this.cryIcon = '\ud83c\udfa8'; this.cryT = cryT0 ?? rnd.range(4, 9); this.progress = 0; this.done = 0;
    easel.position.set(x + sin(ry) * 0.9, game.physics.ground0(x + sin(ry) * 0.9, z + cos(ry) * 0.9), z + cos(ry) * 0.9); easel.rotation.y = ry + PI; game.world.add(easel);
    rig.group.position.set(x, game.physics.ground0(x, z), z); rig.group.rotation.y = ry;
    mesh(G.cyl(0.012, 0.012, 0.3, 5), mat(0x5a3a1a), { y: 0.1, z: 0.04, rx: 0.5, parent: rig.hands[0] });                    // the brush
    mesh(G.cyl(0.14, 0.14, 0.015, 12), mat(0xd9c9a8, { roughness: 1 }), { y: -0.02, z: 0.02, rx: PI / 2 - 0.5, parent: rig.hands[1] });   // the palette
    for (const [i, c] of [0xd62839, 0xf2c744, 0x2f6fd6, 0x5d9a44].entries()) mesh(G.sphere(0.02, 6, 5), mat(c), { x: cos(i * 1.3) * 0.08, y: 0, z: 0.02 + sin(i * 1.3) * 0.08, sy: 0.4, shadow: 'none', parent: rig.hands[1] });
    this.circle = game.physics.addCircle(this, x, z, 0.35); game.physics.addBox(easel.position.x, 0.8, easel.position.z, 0.7, 1.6, 0.5, { cam: false });
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig, dab = max(0, sin(this.t * 2.6)), stepBack = sin(this.t * 0.35) > 0.85;
    rig.animate(0, false, dt, this.t);
    if (!rig.gesture) {
      const A = rig.arms[0], B = rig.arms[1];
      A.sh.rotation.x = damp(A.sh.rotation.x, stepBack ? -0.6 : -1.35 - dab * 0.15, 12, dt); A.el.rotation.x = damp(A.el.rotation.x, stepBack ? -0.9 : -0.25 + dab * 0.2, 12, dt); A.sh.rotation.z = 0.25;
      B.sh.rotation.x = damp(B.sh.rotation.x, -0.9, 8, dt); B.el.rotation.x = damp(B.el.rotation.x, -1.5, 8, dt); B.sh.rotation.z = -0.45;
      rig.spine.rotation.x = damp(rig.spine.rotation.x, stepBack ? -0.08 : 0.06, 6, dt);
      rig.head.rotation.x = damp(rig.head.rotation.x, stepBack ? -0.1 : 0.12, 6, dt);
    }
    // the painting fills in, one daub every twenty seconds, then starts over
    this.progress += dt; const daubs = this.easel.userData.daubs, n = min(daubs.length, floor(this.progress / 20));
    daubs.forEach((d, i) => { d.visible = i < n; }); if (this.progress > 20 * (daubs.length + 1)) { this.progress = 0; this.done++; }
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- photographer: stands behind a box camera on a tripod, every so often ducking under the cloth to compose, then springing straight for the flash
class Photographer {
  /** `t0`/`cryT0` seed the animation clock and first cry countdown from a caller's own seeded `r()` instead of
   * the shared global `rnd()`, same escape hatch every other controller in this file carries. `cryT` itself
   * only drew from `rnd()` when a caller actually passes `cries` now too: Robot City's own camera-toting
   * visitor (70-worlds.js) builds a `Photographer` with no `cries` at all, rolling its own `camCryT` by hand
   * right after — the class's internal `cryT` was still drawing an `rnd()` value every time regardless, one
   * wasted tick off the shared sequence per Photographer built without lines, same latent bug this series has
   * already closed in `Birder`, `CrossingGuard` and `IceFisher`. */
  constructor(game, rig, camera, { x, z, ry = 0, cries = null, t0 = null, cryT0 = null }) {
    this.game = game; this.rig = rig; this.camera = camera; this.x = x; this.z = z; this.t = t0 ?? rnd() * 10; this.look = 0; this.lookW = 0; this.tipT = 0; this.tipped = false;
    this.state = 'idle'; this.timer = 0; this.cries = cries; this.cryIcon = '📷'; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    this.gapT = rnd.range(3, 6); this.bendT = -1; this.flashed = false; this.shots = 0;
    const cx = x + sin(ry) * 0.8, cz = z + cos(ry) * 0.8, gy = game.physics.ground0(cx, cz);
    camera.position.set(cx, gy, cz); camera.rotation.y = ry; game.world.add(camera);
    this.lensPos = { x: cx + sin(ry) * 0.26, y: gy + camera.userData.lensY, z: cz + cos(ry) * 0.26 };
    rig.group.position.set(x, game.physics.ground0(x, z), z); rig.group.rotation.y = ry;
    this.circle = game.physics.addCircle(this, x, z, 0.35);
    game.physics.addBox(cx, 0.55, cz, 0.46, 1.1, 0.46, { cam: false });
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig;
    rig.animate(0, false, dt, this.t);
    if (this.bendT < 0) {
      this.gapT -= dt;
      if (this.gapT <= 0) { this.bendT = 0; this.flashed = false; }
    } else {
      this.bendT += dt;
      const DOWN = 0.7, HOLD = 1.3, UP = 0.5; let bend;
      if (this.bendT < DOWN) bend = this.bendT / DOWN;
      else if (this.bendT < DOWN + HOLD) bend = 1;
      else if (this.bendT < DOWN + HOLD + UP) bend = 1 - (this.bendT - DOWN - HOLD) / UP;
      else { this.bendT = -1; this.gapT = rnd.range(6, 10); bend = 0; }
      if (!this.flashed && this.bendT >= DOWN + HOLD * 0.6) {   // the exposure, while still bent under the cloth composing the shot
        this.flashed = true; this.shots++; SFX.shutter();
        this.game.fx.emit(this.lensPos.x, this.lensPos.y, this.lensPos.z, { count: 9, colors: [0xffffff, 0xfff3c4], speed: 2.2, up: 2.4, life: 0.3, gravity: -1.2 });
      }
      if (!rig.gesture) {
        rig.spine.rotation.x = bend * 0.6; rig.head.rotation.x = bend * 0.32;
        const A = rig.arms[0], B = rig.arms[1];
        A.sh.rotation.x = lerp(-0.25, -1.05, bend); A.el.rotation.x = lerp(-0.2, -1.3, bend); A.sh.rotation.z = 0.2;
        B.sh.rotation.x = lerp(-0.25, -0.95, bend); B.el.rotation.x = lerp(-0.2, -1.2, bend); B.sh.rotation.z = -0.2;
      }
    }
    if (this.bendT < 0) Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- washer: stands beside the parked car, sponge in hand, working a slow side-to-side scrub
class Washer {
  /** `t0`/`cryT0` seed the animation clock and first cry countdown from a caller's own seeded `r()` instead of
   * the shared global `rnd()`, the same escape hatch `Chopper`/`Hopper`/`Follower` already take. Unset,
   * behaviour is unchanged: both still fall back to `rnd()`. */
  constructor(game, rig, { x, z, ry = 0, cries = null, t0 = null, cryT0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.t = t0 ?? rnd() * 10; this.look = 0; this.lookW = 0; this.tipT = 0; this.tipped = false; this.state = 'idle'; this.timer = 0;
    this.cries = cries; this.cryIcon = '🧽'; this.cryT = cryT0 ?? rnd.range(4, 9);
    rig.group.position.set(x, game.physics.ground0(x, z), z); rig.group.rotation.y = ry;
    mesh(G.box(0.1, 0.07, 0.1), mat(0xf2c744, { roughness: 0.9 }), { y: 0.05, z: 0.07, parent: rig.hands[0] });   // the sponge
    this.circle = game.physics.addCircle(this, x, z, 0.35);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig, swipe = sin(this.t * 2.0);
    rig.animate(0, false, dt, this.t);
    if (!rig.gesture) {
      const A = rig.arms[0], B = rig.arms[1];
      A.sh.rotation.x = damp(A.sh.rotation.x, -0.95, 10, dt); A.sh.rotation.z = damp(A.sh.rotation.z, 0.15 + swipe * 0.35, 10, dt); A.el.rotation.x = damp(A.el.rotation.x, -0.55, 10, dt);
      B.sh.rotation.x = damp(B.sh.rotation.x, -0.25, 8, dt); B.el.rotation.x = damp(B.el.rotation.x, -1.05, 8, dt);
      rig.spine.rotation.x = damp(rig.spine.rotation.x, 0.14, 8, dt);
    }
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- detectorist: sweeps a metal detector over the sand, and it beeps onto something every so often
class Detectorist {
  constructor(game, rig, { x, z, ry = 0, cries = null, t0, cryT0, findT0 }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.t = t0 ?? rnd() * 10; this.look = 0; this.lookW = 0; this.tipT = 0; this.tipped = false; this.state = 'idle'; this.timer = 0;
    this.cries = cries; this.cryIcon = '🔍'; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0; this.findT = findT0 ?? rnd.range(9, 15);
    rig.group.position.set(x, game.physics.ground0(x, z), z); rig.group.rotation.y = ry;
    const shaft = group(0, 0.02, 0.1, rig.hands[0]); shaft.rotation.x = -1.15;
    mesh(G.cyl(0.016, 0.02, 0.8, 6), mat(0x8a8a8a, { metalness: 0.7, roughness: 0.35 }), { y: 0.4, parent: shaft });
    mesh(G.torus(0.1, 0.018, 6, 14), mat(0x2a2a2a, { roughness: 0.6 }), { y: 0.8, rx: PI / 2, parent: shaft });
    this.head = group(0, 0.8, 0, shaft); this.headWorld = V3();
    this.circle = game.physics.addCircle(this, x, z, 0.35);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig, sweep = sin(this.t * 1.1) * 0.55;
    rig.animate(0, false, dt, this.t);
    if (!rig.gesture) {
      const A = rig.arms[0], B = rig.arms[1];
      A.sh.rotation.x = damp(A.sh.rotation.x, -0.85, 10, dt); A.sh.rotation.z = damp(A.sh.rotation.z, 0.35 + sweep, 10, dt); A.el.rotation.x = damp(A.el.rotation.x, -0.35, 10, dt);
      B.sh.rotation.x = damp(B.sh.rotation.x, -0.15, 8, dt); B.el.rotation.x = damp(B.el.rotation.x, -0.2, 8, dt);
      rig.spine.rotation.x = damp(rig.spine.rotation.x, 0.12, 6, dt); rig.head.rotation.x = damp(rig.head.rotation.x, 0.3, 6, dt);
    }
    this.findT -= dt;
    if (this.findT <= 0) { this.findT = rnd.range(11, 18); SFX.beep(); this.head.getWorldPosition(this.headWorld);
      this.game.fx.emit(this.headWorld.x, this.headWorld.y, this.headWorld.z, { count: 8, colors: [0xffd54a, 0xfff3a0], speed: 1.0, up: 1.4, life: 0.7, gravity: 3 }); }
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- magician: a wand sweeps over the other hand, and the coin cupped there blinks out and back with a sparkle every couple of seconds
class Magician {
  constructor(game, rig, { x, z, ry = 0, cries = null, cryIcon = '🎩', t0, cryT0, vanishT0 }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.t = t0 ?? rnd() * 10; this.look = 0; this.lookW = 0; this.tipT = 0; this.tipped = false; this.state = 'idle'; this.timer = 0;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    this.vanishT = vanishT0 ?? rnd.range(1.5, 3); this.vanished = false;
    rig.group.position.set(x, game.physics.ground0(x, z), z); rig.group.rotation.y = ry;
    const wand = group(0, 0.02, 0.06, rig.hands[0]); wand.rotation.x = -0.4;
    mesh(G.cyl(0.012, 0.012, 0.5, 6), mat(0x1a1a22, { roughness: 0.4 }), { y: 0.25, parent: wand });
    mesh(G.sphere(0.022, 8, 6), mat(0xf7f3ec, { roughness: 0.3 }), { y: 0.5, parent: wand });
    this.coin = group(0, 0.06, 0, rig.hands[1]); this.coinWorld = V3();
    mesh(G.cyl(0.045, 0.045, 0.01, 12), mat(0xffd54a, { metalness: 0.6, roughness: 0.3 }), { rx: PI / 2, parent: this.coin });
    this.circle = game.physics.addCircle(this, x, z, 0.4);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig, sweep = sin(this.t * 1.4) * 0.4;
    rig.animate(0, false, dt, this.t);
    if (!rig.gesture) {
      const A = rig.arms[0], B = rig.arms[1];
      A.sh.rotation.x = damp(A.sh.rotation.x, -1.1 + sweep * 0.3, 10, dt); A.sh.rotation.z = damp(A.sh.rotation.z, 0.3, 10, dt); A.el.rotation.x = damp(A.el.rotation.x, -0.6, 10, dt);
      B.sh.rotation.x = damp(B.sh.rotation.x, -0.9, 10, dt); B.el.rotation.x = damp(B.el.rotation.x, -1.0, 10, dt); B.sh.rotation.z = damp(B.sh.rotation.z, -0.35, 10, dt);
      rig.spine.rotation.x = damp(rig.spine.rotation.x, 0.08, 6, dt); rig.head.rotation.x = damp(rig.head.rotation.x, 0.2, 6, dt);
    }
    this.vanishT -= dt;
    if (this.vanishT <= 0) {
      this.vanished = !this.vanished; this.coin.visible = !this.vanished;
      this.vanishT = this.vanished ? rnd.range(1, 1.8) : rnd.range(1.8, 3);
      SFX.twinkle(); this.coin.getWorldPosition(this.coinWorld);
      this.game.fx.emit(this.coinWorld.x, this.coinWorld.y, this.coinWorld.z, { count: 7, colors: [0xffd54a, 0xfff3a0, 0xffffff], speed: 1.0, up: 1.1, life: 0.5, gravity: 3 });
    }
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- coin flipper: stands on the spot, flicking a coin off the thumb, catching it, and tipping a look down at the face before flicking it again
class CoinFlipper {
  constructor(game, rig, { x, z, ry = 0, cries = null, cryIcon = '🪙', t0 = null, cryT0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.t = t0 ?? rnd() * 10; this.look = 0; this.lookW = 0;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    rig.group.position.set(x, game.physics.ground0(x, z), z); rig.group.rotation.y = ry;
    this.coin = group(0, 0.03, 0, rig.hands[1]);
    mesh(G.cyl(0.028, 0.028, 0.006, 12), mat(0xd4af37, { metalness: 0.6, roughness: 0.3 }), { rx: PI / 2, parent: this.coin });
    this.cyc = 1.9; this.cycleN = -1; this.heads = true; this.caught = true;
    this.circle = game.physics.addCircle(this, x, z, 0.35);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig;
    rig.animate(0, false, dt, this.t);
    const n = floor(this.t / this.cyc);
    if (n !== this.cycleN) { this.cycleN = n; this.heads = rnd() < 0.5; this.caught = false; }
    const ph = (this.t % this.cyc) / this.cyc;
    let y = 0.03, flick = 0;
    if (ph < 0.55) {   // flicked up, spinning, and falling back toward the palm
      const u = ph / 0.55;
      y = 0.03 + sin(u * PI) * 0.46; flick = sin(u * PI);
      this.coin.rotation.y += dt * 26;
      if (u >= 1 && !this.caught) { this.caught = true; SFX.click(); }
    } else this.coin.rotation.y = this.heads ? 0 : PI;   // settled flat in the palm, showing its face
    this.coin.position.y = y;
    if (!rig.gesture) {
      const A = rig.arms[1];
      A.sh.rotation.x = damp(A.sh.rotation.x, -0.55 - flick * 0.3, 9, dt); A.el.rotation.x = damp(A.el.rotation.x, -0.9 + flick * 0.25, 9, dt); A.sh.rotation.z = -0.18;
      rig.head.rotation.x = damp(rig.head.rotation.x, ph >= 0.55 ? 0.25 : 0, 7, dt);
    }
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- cornhole tosser: stands a short way back from a raised, slanted board with a hole near its high end (`makeCornholeBoard()`, 60-props.js) and underhand-lobs a bean bag at it on a repeating cycle — the same wind-up/flight/stuck-pause shape `DartsPlayer`'s own throw already uses, just along a higher arc and landing one of two ways instead of always the same way: most throws land flat on the board and sit there through the pause, roughly one in three instead flies clean through the hole with a puff and a satisfying click. No board read back from the scene to find either landing spot — same loose coupling `DartsPlayer`'s own board already gets away with — so `boardDist`/`boardY` and the hole's offset from them (worked out once by hand off `makeCornholeBoard()`'s own geometry: about 0.21 m further out and 0.09 m higher, since the hole sits inboard of the raised, far edge) have to agree with wherever the board actually gets planted.
class CornholeTosser {
  constructor(game, rig, { x, z, ry = 0, boardDist = 2.08, boardY = 0.30, holeOffset = 0.21, holeRise = 0.09, arc = 0.8, dur = 0.65, inChance = 0.32, cries = null, cryIcon = '\ud83c\udf3d', t0 = null, timer0 = null, cryT0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.ry = ry; this.arc = arc; this.dur = dur; this.inChance = inChance;
    this.t = t0 ?? rnd() * 10; this.state = 'wind'; this.timer = timer0 ?? rnd.range(0.8, 1.6); this.flight = 0; this.inHole = false;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(5, 10)) : 0;
    this.look = 0; this.lookW = 0;
    rig.group.position.set(x, game.physics.ground0(x, z), z); rig.group.rotation.y = ry;
    const y0 = game.physics.ground0(x, z);
    this.boardSpot = V3(x + sin(ry) * boardDist, y0 + boardY, z + cos(ry) * boardDist);
    this.holeSpot = V3(x + sin(ry) * (boardDist + holeOffset), y0 + boardY + holeRise, z + cos(ry) * (boardDist + holeOffset));
    this.bag = mesh(G.box(0.14, 0.05, 0.1), mat(0xcc9a3a, { roughness: 0.9 }), {});
    this.bag.visible = false; game.world.add(this.bag);
    this.from = V3(); this.to = V3();
    this.circle = game.physics.addCircle(this, x, z, 0.35);
    greetable(game, this);
  }
  hand(v) { const k = this.rig.k; return v.set(this.x + sin(this.ry) * 0.08, this.game.physics.ground0(this.x, this.z) + 0.55 * k, this.z + cos(this.ry) * 0.08); }
  update(dt) {
    this.t += dt; const rig = this.rig;
    rig.animate(0, false, dt, this.t);
    if (!rig.gesture) {   // one underhand tossing arm: cocked back and low while winding up, swung forward and up on release, relaxed during the pause
      const A = rig.arms[1];
      const [shx, elx] = this.state === 'wind' ? [1.3, -0.3] : this.state === 'flight' ? [-0.6, -0.1] : [-0.1, -0.1];
      A.sh.rotation.x = damp(A.sh.rotation.x, shx, 9, dt); A.el.rotation.x = damp(A.el.rotation.x, elx, 9, dt); A.sh.rotation.z = -0.12;
    }
    if (this.state === 'wind') {
      this.timer -= dt; this.hand(this.bag.position); this.bag.rotation.set(0, 0, 0); this.bag.visible = true;
      if (this.timer <= 0) {
        this.state = 'flight'; this.flight = 0; this.from.copy(this.bag.position);
        this.inHole = rnd() < this.inChance; this.to.copy(this.inHole ? this.holeSpot : this.boardSpot);
        SFX.bounce();
      }
    } else if (this.state === 'flight') {
      this.flight += dt; const u = min(1, this.flight / this.dur);
      this.bag.position.copy(this.from).lerp(this.to, u); this.bag.position.y += sin(u * PI) * this.arc;
      this.bag.rotation.x += dt * 10;
      if (u >= 1) {
        this.state = 'stuck'; this.timer = rnd.range(1.6, 2.6);
        if (this.inHole) { this.bag.visible = false; SFX.click(); this.game.fx.emit(this.to.x, this.to.y, this.to.z, { count: 6, colors: [0xcc9a3a, 0xffffff], speed: 0.5, up: 0.4, life: 0.4, gravity: 1.8, spread: 0.6 }); }
        else { this.bag.rotation.set(0, rnd() * TAU, 0); SFX.thunk(); this.game.fx.emit(this.to.x, this.to.y, this.to.z, { count: 4, color: 0xd9c9a0, speed: 0.4, up: 0.3, life: 0.35, gravity: 2.2, spread: 0.5 }); }
      }
    } else {   // stuck: a pause before the next bag is drawn, whichever way the last one landed
      this.timer -= dt; if (this.timer <= 0) { this.state = 'wind'; this.bag.visible = false; this.timer = rnd.range(0.8, 1.7); }
    }
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- juggler: stands on the spot, three balls looping hand to hand, never dropped
class Juggler {
  // `t0`/`cryT0` let a caller fix the animation phase and first-cry countdown directly instead of
  // drawing them off the shared global `rnd()` sequence — needed in a world whose own tests read their
  // timing off that same sequence (see the Neighborhood build in 70-worlds.js).
  constructor(game, rig, colors, { x, z, ry = 0, cries = null, cryIcon = '🤹', t0 = null, cryT0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.t = t0 != null ? t0 : rnd() * 10; this.look = 0; this.lookW = 0; this.tipT = 0; this.tipped = false; this.state = 'idle'; this.timer = 0;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 != null ? cryT0 : rnd.range(4, 9)) : 0;
    rig.group.position.set(x, game.physics.ground0(x, z), z); rig.group.rotation.y = ry;
    // the balls fly free of the hands, so they are their own meshes, not children of the rig
    this.balls = colors.map((c) => { const b = mesh(G.sphere(0.09, 10, 8), mat(c, { roughness: 0.5 })); game.world.add(b); return b; });
    this.circle = game.physics.addCircle(this, x, z, 0.4);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig, P = this.game.physics, ry = rig.group.rotation.y;
    rig.animate(0, false, dt, this.t);
    // a smooth continuous loop, not a real cascade: each ball sweeps hand to hand, arcing up at the midpoint,
    // the three offset by a third of a turn so one is always near the peak
    const rx = cos(ry), rz = -sin(ry), fx = sin(ry) * 0.16, fz = cos(ry) * 0.16, W = TAU / 0.8, baseY = P.ground0(this.x, this.z) + 0.95 * rig.k;
    this.balls.forEach((ball, i) => {
      const phase = this.t * W + i * TAU / 3, s = sin(phase), arc = cos(phase);
      ball.position.set(this.x + fx + rx * s * 0.26, baseY + arc * arc * 0.6, this.z + fz + rz * s * 0.26);
      ball.rotation.x += dt * 4;
    });
    if (!rig.gesture) {
      const lift = 0.1 * sin(this.t * W * 1.5);
      for (const A of rig.arms) { A.sh.rotation.x = damp(A.sh.rotation.x, -1.1 - lift, 10, dt); A.el.rotation.x = damp(A.el.rotation.x, -0.7, 10, dt); A.sh.rotation.z = (A === rig.arms[0] ? 1 : -1) * 0.4; }
    }
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- mime: stands on the spot, both palms pressed flat against a wall nobody else can see, pushing and leaning into it on a slow four-beat loop that never finds an edge. The only talker in the whole game whose "cries" land with no SFX.talk() under them at all — the joke is that it never actually makes a sound
class Mime {
  // `t0`/`cryT0` let a caller fix the animation phase and first-cry countdown directly instead of
  // drawing them off the shared global `rnd()` sequence — needed in a world whose own tests read their
  // timing off that same sequence (see the Neighborhood build in 70-worlds.js).
  constructor(game, rig, { x, z, ry = 0, cries = null, cryIcon = '🤐', t0 = null, cryT0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.t = t0 != null ? t0 : rnd() * 10; this.look = 0; this.lookW = 0;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 != null ? cryT0 : rnd.range(4, 9)) : 0;
    rig.group.position.set(x, game.physics.ground0(x, z), z); rig.group.rotation.y = ry;
    this.circle = game.physics.addCircle(this, x, z, 0.35);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig;
    rig.animate(0, false, dt, this.t);
    // push, hold, recoil, reset — eased both ways so the "wall" never gets hit on a snap
    const cyc = 5.0, ph = (this.t % cyc) / cyc;
    let push; if (ph < 0.3) push = ph / 0.3; else if (ph < 0.55) push = 1; else if (ph < 0.75) push = 1 - (ph - 0.55) / 0.2; else push = 0;
    push = push * push * (3 - 2 * push);
    if (!rig.gesture) {
      for (const A of rig.arms) { A.sh.rotation.x = damp(A.sh.rotation.x, -1.3 - push * 0.35, 9, dt); A.el.rotation.x = damp(A.el.rotation.x, -1.5 + push * 0.2, 9, dt); A.sh.rotation.z = damp(A.sh.rotation.z, (A === rig.arms[0] ? 1 : -1) * 0.5, 9, dt); }
      rig.spine.rotation.x = damp(rig.spine.rotation.x, push * 0.1, 7, dt); rig.spine.rotation.z = damp(rig.spine.rotation.z, sin(this.t * 0.6) * 0.05, 7, dt);
      rig.head.rotation.z = damp(rig.head.rotation.z, sin(this.t * 0.6) * 0.08, 6, dt);
    }
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) this.game.toast(this.cryIcon + ' *' + rnd.pick(this.cries) + '*', 2400); } }
  }
}

// ---------------------------------------------------------------- solo basketball shooter: dribbles in place by a hoop (ball bouncing free of the hand, same cheat `Juggler`'s balls use), then lofts a shot in a quick up-and-back arc that peaks at the rim before dropping back into the waiting hand to resume dribbling
class Baller {
  constructor(game, rig, ball, { x, z, ry = 0, hoopX, hoopY, hoopZ, cries = null, cryIcon = '🏀', t0 = null, cryT0 = null }) {
    this.game = game; this.rig = rig; this.ball = ball; this.x = x; this.z = z;
    this.hoopX = hoopX; this.hoopY = hoopY; this.hoopZ = hoopZ;
    this.t = t0 ?? rnd() * 10; this.look = 0; this.lookW = 0;
    this.phase = 'dribble'; this.dribbleCycle = 3.2; this.dribbleT = this.dribbleCycle; this.bounceT = 0;
    this.flight = 0; this.dur = 0.55; this.from = V3(); this.to = V3();
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    this.state = 'idle';
    rig.group.position.set(x, game.physics.ground0(x, z), z); rig.group.rotation.y = ry;
    rig.idleT = 1e6; rig.blinkT = 1e6;   // too absorbed in the game to fidget or blink: keeps `rig.animate()`'s own idle-gesture pick and blink-reset (both shared `rnd()` draws) from ever firing and shifting anything timed off that same sequence
    this.circle = game.physics.addCircle(this, x, z, 0.4);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig, P = this.game.physics, baseY = P.ground0(this.x, this.z), ry = rig.group.rotation.y;
    rig.animate(0, false, dt, this.t);
    const fx = sin(ry) * 0.2, fz = cos(ry) * 0.2, handY = baseY + 0.62 * rig.k, lowY = baseY + 0.1;
    if (this.phase === 'dribble') {
      this.bounceT += dt * 4.4; const b = abs(sin(this.bounceT));
      this.ball.position.set(this.x + fx, lowY + b * (handY - lowY), this.z + fz);
      this.ball.rotation.x += dt * 5;
      if (!rig.gesture) { const A = rig.arms[0]; A.sh.rotation.x = damp(A.sh.rotation.x, -0.3 - (1 - b) * 0.5, 10, dt); A.el.rotation.x = damp(A.el.rotation.x, -0.6 - (1 - b) * 0.6, 10, dt); A.sh.rotation.z = damp(A.sh.rotation.z, 0.35, 10, dt); }
      this.dribbleT -= dt;
      if (this.dribbleT <= 0) {
        this.phase = 'rise'; this.flight = 0; this.dur = 0.55;
        this.from.set(this.x + fx, handY, this.z + fz); this.to.set(this.hoopX, this.hoopY, this.hoopZ);
        rig.gesture = 'throw'; rig.gT = 0;
      }
    } else {   // 'rise': arcs up to the rim; 'fall': the same arc in reverse, back down into the waiting hand
      this.flight += dt; const u = min(1, this.flight / this.dur);
      this.ball.position.copy(this.from).lerp(this.to, u);
      this.ball.position.y += sin(u * PI) * (this.phase === 'rise' ? 1.1 : 0.4);
      this.ball.rotation.x += dt * 6;
      if (u >= 1) {
        if (this.phase === 'rise') {
          SFX.bounce();   // no `game.fx.emit()` burst here: it draws a handful of values per particle off the *shared* `rnd()` sequence every cycle, the same hazard `cries` already is for this one world
          this.phase = 'fall'; this.flight = 0; this.dur = 0.5;
          this.from.copy(this.to); this.to.set(this.x + fx, handY, this.z + fz);
        } else { this.phase = 'dribble'; this.dribbleT = this.dribbleCycle; this.bounceT = 0; }
      }
    }
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- hacky-sacker: stands put, a footbag arcing up off one knee and back down, the knee flicking up to meet it each time
class HackySacker {
  constructor(game, rig, bag, { x, z, ry = 0, period = 1.05, amp = 0.5, t0 = 0, cries = null, cryIcon = '🥎', cryT0 = null }) {
    this.game = game; this.rig = rig; this.bag = bag; this.x = x; this.z = z;
    this.period = period; this.amp = amp; this.t = t0; this.kicked = false;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    this.look = 0; this.lookW = 0;
    rig.group.position.set(x, game.physics.ground0(x, z), z); rig.group.rotation.y = ry;
    this.circle = game.physics.addCircle(this, x, z, 0.35);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig, ry = rig.group.rotation.y, P = this.game.physics;
    rig.animate(0, false, dt, this.t);
    const fx = sin(ry) * 0.16, fz = cos(ry) * 0.16, footY = P.ground0(this.x, this.z) + 0.08;
    const ph = (this.t % this.period) / this.period;             // 0 → 1: the sack leaves the foot and comes back to the very same low point
    const lift = sin(ph * PI);                                    // 0 at the low point, up to 1 at the peak, back to 0
    this.bag.position.set(this.x + fx, footY + lift * this.amp, this.z + fz);
    this.bag.rotation.x += dt * 3; this.bag.rotation.z += dt * 2.2;
    // the kicking leg (and its own foot) flicks up right as the sack leaves and lands — the same instant,
    // since this one keeps a single footbag going without ever letting it touch the ground — and eases
    // back down through the rest of the arc
    const kick = max(0, cos(ph * TAU)) ** 3, L = rig.legs[0];
    if (!rig.gesture) {
      L.hip.rotation.x = damp(L.hip.rotation.x, -kick * 0.85, 20, dt); L.knee.rotation.x = damp(L.knee.rotation.x, kick * 1.25, 20, dt); L.ankle.rotation.x = damp(L.ankle.rotation.x, -kick * 0.3, 20, dt);
      for (const A of rig.arms) { A.sh.rotation.x = damp(A.sh.rotation.x, -0.15, 8, dt); A.sh.rotation.z = damp(A.sh.rotation.z, (A === rig.arms[0] ? 1 : -1) * (0.55 + kick * 0.15), 8, dt); A.el.rotation.x = damp(A.el.rotation.x, -0.35, 8, dt); }
    }
    if (ph < 0.03) { if (!this.kicked) { SFX.bounce(); this.kicked = true; } } else this.kicked = false;
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- bug-catcher: a kid with a long-handled net, taking a hopeful overhand swipe at the air every few seconds and never once catching anything — the net itself is built right here (handle, hoop, gauzy bag), nothing held needs its own makeX()
class BugCatcher {
  constructor(game, rig, { x, z, ry = 0, color = 0x8ad98a, cries = null, cryIcon = '🦋', t0 = null, swingT0 = null, cryT0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z;
    this.t = t0 ?? rnd() * 10; this.swingT = swingT0 ?? rnd.range(2, 4);
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(5, 10)) : 0;
    this.look = 0; this.lookW = 0;
    rig.group.position.set(x, game.physics.ground0(x, z), z); rig.group.rotation.y = ry;
    const hand = rig.hands[1];
    this.net = group(0, 0, 0, hand);
    mesh(G.cyl(0.018, 0.022, 0.6, 6), mat(0x6a4a2e, { roughness: 0.85 }), { y: 0.3, parent: this.net });        // handle
    noInk(mesh(G.torus(0.15, 0.012, 6, 16), mat(0x9a9aa0, { roughness: 0.5, metalness: 0.4 }), { y: 0.6, rx: PI / 2, parent: this.net }));   // hoop
    noInk(mesh(G.cone(0.14, 0.2, 10), mat(color, { roughness: 0.8, transparent: true, opacity: 0.55 }), { y: 0.5, rx: PI, parent: this.net }));   // the net bag itself, open rim up at the hoop, tapering to a point below
    this.circle = game.physics.addCircle(this, x, z, 0.35);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig;
    rig.animate(0, false, dt, this.t);
    if (!rig.gesture) { this.swingT -= dt; if (this.swingT <= 0) { rig.gesture = 'throw'; rig.gT = 0; this.swingT = rnd.range(2.5, 4.5); SFX.bounce(); } }
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- squirrel controller: stays on its spot, fidgets, watches the cat
class Squirrel {
  constructor(game, x, z, id) {
    this.game = game; this.id = id; this.rig = makeSquirrel(); this.x = x; this.z = z;
    this.t = rnd() * 10; this.heading = rnd() * TAU; this.restHeading = this.heading; this.petT = 0;
    this.climb = 0; this.climbState = 'down'; this.perchT = 0; this.chatterT = 0;
    this.circle = game.physics.addCircle(this, x, z, 0.18);
    this.rig.group.position.set(x, game.physics.ground0(x, z), z); this.rig.group.rotation.y = this.heading;
    game.world.add(this.rig.group);
    game.addInteractable({ obj: this.rig.group, radius: 2.2, label: () => 'Pet the squirrel', onUse: () => this.pet() });
  }
  pet() {
    const g = this.game;
    g.hearts(this.x, 0.45, this.z, 4); SFX.chitter(); g.toast(rnd.pick(['🐿️ *happy chitter*', '🐿️ The squirrel nuzzles your paw.', '🐿️ *offers you an acorn*']));
    this.petT = 1.6;
    if (this.climbState === 'down') { this.climbState = 'up'; this.perchT = rnd.range(3, 5); this.chatterT = rnd.range(0.5, 1); }   // scampers up the nearest tree to chatter about it
  }
  // a meow within earshot gets a chitter back — no hearts, no friend credit, no tree-climbing, just the
  // same little bob `update()` already gives `petT` on the ground, reused here for a free-standing reaction
  chirp() { SFX.chitter(); this.petT = max(this.petT, 0.5); }
  update(dt) {
    this.t += dt; this.petT = max(0, this.petT - dt);
    const cat = this.game.cat.group.position, d2 = dist2(this.x, this.z, cat.x, cat.z);
    if (this.climbState === 'up') { this.climb = min(1, this.climb + dt / 0.9); if (this.climb >= 1) this.climbState = 'perch'; }
    else if (this.climbState === 'perch') {
      this.perchT -= dt; this.chatterT -= dt;
      if (this.chatterT <= 0) { this.chatterT = rnd.range(1, 2); SFX.chitter(); }
      if (this.perchT <= 0) this.climbState = 'down';
    } else if (this.climbState === 'down') this.climb = max(0, this.climb - dt / 1.4);
    // face the cat when it comes close — including from up the tree, chattering down at it — otherwise drift back to the resting heading
    this.heading = d2 < 16 ? atan2(cat.x - this.x, cat.z - this.z) : this.restHeading;
    const climbY = this.climb * 2.4;
    this.rig.group.position.set(this.x, this.game.physics.ground0(this.x, this.z) + climbY + (this.petT > 0 && this.climbState === 'down' ? abs(sin(this.petT * 12)) * 0.08 : 0), this.z);
    this.rig.animate(0, false, dt, this.t);
    this.rig.group.rotation.y = dampAngle(this.rig.group.rotation.y, this.heading, 6, dt);
  }
}

// ---------------------------------------------------------------- robot dog controller
class RoboDog {
  constructor(game, path, { cryT0 = null } = {}) {
    this.game = game; this.rig = makeRoboDog(); this.path = path; this.i = 0; this.x = path[0][0]; this.z = path[0][1];
    this.mode = 'patrol'; this.chaseT = 0; this.barkT = 0; this.phase = 0; this.heading = 0; this.t = 0;
    this.friend = false; this.friendId = game.namedFriend('robodog'); this.cryT = cryT0 ?? rnd.range(9, 16);
    this.circle = game.physics.addCircle(this, this.x, this.z, 0.5);
    this.rig.group.position.set(this.x, 0, this.z); game.world.add(this.rig.group);
    // corner it, or just walk up — either way, a toy mouse buys its loyalty for good
    game.addInteractable({ obj: this.rig.group, radius: 2.6, label: () => (this.friend ? 'Good boy' : 'Offer a toy mouse'), onUse: () => {
      if (this.friend) { game.hearts(this.x, 0.7, this.z, 2); SFX.beep(); return; }
      this.friend = true; this.mode = 'patrol'; this.chaseT = 0; this.barkT = 0;
      game.befriend(this.friendId); SFX.beep(); SFX.woof();
      game.hearts(this.x, 0.7, this.z, 3); game.toast('🤖🐕 *drops the chase, sniffs the toy mouse* WOOF-BEEP! Friend detected!');
    } });
  }
  update(dt) {
    this.t += dt; const cat = this.game.cat.group.position, d2 = dist2(this.x, this.z, cat.x, cat.z);
    let tx, tz, speed;
    if (this.mode === 'patrol') {
      if (!this.friend && d2 < 49 && this.game.cat.onGround) { this.mode = 'chase'; this.chaseT = 7; this.barkT = 0; this.game.toast('🤖🐕 WOOF-BEEP! Intruder detected!'); }
      [tx, tz] = this.path[this.i]; speed = 1.6;
      if (dist2(this.x, this.z, tx, tz) < 0.3) this.i = (this.i + 1) % this.path.length;
    } else {
      this.chaseT -= dt; this.barkT -= dt;
      if (this.barkT <= 0) { SFX.bark(); this.barkT = 1.4; }
      if (this.chaseT <= 0 || d2 > 400) { this.mode = 'patrol'; }
      tx = cat.x; tz = cat.z; speed = 3.4;
      if (d2 < 1.1) { speed = 0; if (this.barkT < 1.2) { this.game.toast('🤖🐕 *boop* "Halt, feline!"'); this.barkT = 1.6; } }
    }
    const ang = atan2(tx - this.x, tz - this.z);
    this.heading = dampAngle(this.heading, ang, 5, dt);
    const nx = this.x + sin(this.heading) * speed * dt, nz = this.z + cos(this.heading) * speed * dt;
    const moving = speed > 0 && !this.game.physics.blocked(nx, nz, 0.5, this, 0, 0.3, 1.2);
    if (moving) { this.x = nx; this.z = nz; this.phase += dt * speed * 3.5; } else if (this.mode === 'patrol' && speed > 0) this.i = (this.i + 1) % this.path.length;
    this.circle.x = this.x; this.circle.z = this.z;
    this.rig.group.position.set(this.x, 0, this.z); this.rig.group.rotation.y = this.heading;
    this.rig.animate(this.phase, moving, dt);
    const pulse = this.mode === 'chase' ? 2 + sin(this.t * 14) * 1.5 : 1.2 + sin(this.t * 3) * 0.6;
    this.rig.antenna.material.emissiveIntensity = pulse; this.rig.eye1.material.emissiveIntensity = pulse;
    if (this.friend) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(10, 18); if (dist2(this.x, this.z, cat.x, cat.z) < 100) { SFX.woof(); this.game.toast('🤖🐕 *happy beeping*', 1800); } } }
  }
}

// ---------------------------------------------------------------- vehicle controller (cars on a straight road)
class Vehicle {
  constructor(game, rig, { z, dir, speed, x, length = 4, limit = 78, horn = null, laneW = 1.7 }) {
    this.game = game; this.rig = rig; this.z = z; this.dir = dir; this.speed = speed; this.x = x; this.limit = limit; this.length = length; this.laneW = laneW;   // laneW: how far either side of the lane counts as "in the way"
    this.stopped = false; this.honkT = 0; this.v = speed; this.horn = horn ?? (() => SFX.honk());
    this.cf = game.physics.addCircle(this, x, z, 1.0); this.cb = game.physics.addCircle(this, x, z, 1.0);
    rig.group.rotation.y = dir > 0 ? PI / 2 : -PI / 2;
  }
  update(dt) {
    const cat = this.game.cat.group.position;
    let mustStop = false;
    const inLane = (x, z) => { const ahead = (x - this.x) * this.dir; return abs(z - this.z) < this.laneW && ahead > 0 && ahead < 6; };
    if (inLane(cat.x, cat.z)) mustStop = true;
    else for (const c of this.game.physics.circles) { if (c.ref !== this && !c.off && inLane(c.x, c.z)) { mustStop = true; break; } }
    this.honkT -= dt;
    if (mustStop && !this.stopped && this.honkT <= 0) { this.horn(); this.honkT = 3; }
    this.stopped = mustStop;
    this.v = damp(this.v, mustStop ? 0 : this.speed, 3, dt);
    this.x += this.dir * this.v * dt;
    if (this.x * this.dir > this.limit) this.x = -this.dir * this.limit;
    this.rig.group.position.x = this.x; this.rig.group.position.z = this.z;
    this.cf.x = this.x + this.dir * this.length * 0.28; this.cf.z = this.z; this.cb.x = this.x - this.dir * this.length * 0.28; this.cb.z = this.z;
    for (const w of this.rig.wheels) w.rotation.x += this.v * dt * 2.2;
  }
}

// ---------------------------------------------------------------- horse and carriage: clip-clopping along the street, a driver on the box with the reins
class HorseCarriage extends Vehicle {
  constructor(game, driver, o) {
    const carriage = makeCarriageRig(), horse = makeHorse();
    const g = new THREE.Group(); g.add(carriage.group); horse.group.position.set(0, 0, 3.4); g.add(horse.group); game.world.add(g);
    super(game, { group: g, wheels: carriage.wheels }, { ...o, length: 8.5, horn: () => SFX.clop() });
    this.horse = horse; this.driver = driver; this.phase = rnd() * TAU; this.t = rnd() * 10; this.clopT = 0;
    driver.group.position.set(0, 2.05 - 0.9 * driver.k + 0.02, 1.25); g.add(driver.group);
    this.cf.r = 1.2; this.cb.r = 1.1;
  }
  update(dt) {
    super.update(dt);
    this.t += dt; const moving = this.v > 0.3;
    if (moving) { this.phase += dt * this.v * 2.0; this.clopT -= dt * this.v; if (this.clopT <= 0) { SFX.clop(); this.clopT = 0.9; } }
    this.horse.animate(this.phase, moving, dt, this.t);
    const rig = this.driver; rig.animate(0, false, dt, this.t);
    for (const L of rig.legs) { L.hip.rotation.x = -PI / 2 + 0.2; L.knee.rotation.x = PI / 2 - 0.3; L.ankle.rotation.x = 0.2; }
    if (!rig.gesture) for (const A of rig.arms) { A.sh.rotation.x = damp(A.sh.rotation.x, -0.85, 8, dt); A.el.rotation.x = damp(A.el.rotation.x, -0.55, 8, dt); A.sh.rotation.z = (A === rig.arms[0] ? 1 : -1) * 0.2; }   // holding the reins
    rig.spine.rotation.x = damp(rig.spine.rotation.x, 0.1, 6, dt); rig.body.position.y = 0;
  }
}

// ---------------------------------------------------------------- cyclist: a rider on a bike, pedalling along a lane like the cars, ringing a bell for the cat
class Cyclist extends Vehicle {
  constructor(game, rider, bike, o) {
    super(game, bike, { ...o, length: 1.6, horn: () => SFX.bell() });
    this.rider = rider; this.bike = bike; this.t = o.t0 ?? rnd() * 10;
    this.cries = o.cries ?? null; this.cryIcon = o.cryIcon ?? '💬'; this.cryT = this.cries ? (o.cryT0 ?? rnd.range(4, 9)) : 0;
    // seated: hips on the saddle, leaning forward to the bars
    rider.group.position.set(0, 1.0 - 0.9 * rider.k, -0.2); bike.group.add(rider.group);
    this.cf.r = 0.5; this.cb.r = 0.5;
  }
  update(dt) {
    super.update(dt);
    this.t += dt; const rig = this.rider, ph = this.bike.wheels[0].rotation.x * 1.15;   // the pedals turn with the wheels
    this.bike.crank.rotation.x = ph;
    rig.animate(0, false, dt, this.t);
    rig.legs.forEach((L, i) => { const p = ph + i * PI; L.hip.rotation.x = -1.0 + sin(p) * 0.45; L.knee.rotation.x = 1.0 + cos(p) * 0.5; L.ankle.rotation.x = 0.3; });
    if (!rig.gesture) for (const A of rig.arms) { A.sh.rotation.x = damp(A.sh.rotation.x, -1.05, 8, dt); A.el.rotation.x = damp(A.el.rotation.x, -0.3, 8, dt); A.sh.rotation.z = (A === rig.arms[0] ? 1 : -1) * 0.25; }
    rig.spine.rotation.x = damp(rig.spine.rotation.x, 0.32, 6, dt); rig.head.rotation.x = damp(rig.head.rotation.x, -0.25, 6, dt); rig.body.position.y = 0;
    this.rig.group.rotation.z = damp(this.rig.group.rotation.z, this.v > 0.5 ? sin(ph * 0.5) * 0.02 : 0, 6, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- unicyclist: rides a short strip and back, pedals turning the one wheel beneath, arms out for balance
class Unicyclist {
  constructor(game, rig, uni, { a, b, speed = 1.6, seat = 0.95, pause = [1, 2.2], t0 = null, cries = null, cryIcon = '🎪', cryT0 = null }) {
    this.game = game; this.rig = rig; this.uni = uni; this.a = a; this.b = b; this.speed = speed; this.pauseRange = pause;
    this.k = 0; this.dir = 1; this.wait = rnd.range(...pause); this.t = t0 ?? rnd() * 10;
    this.look = 0; this.lookW = 0; this.tipT = 0; this.tipped = false; this.state = 'idle'; this.timer = 0;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    game.world.add(uni.group);
    rig.group.position.set(0, seat - 0.9 * rig.k, 0); uni.group.add(rig.group);
    this.x = a[0]; this.z = a[1]; this.circle = game.physics.addCircle(this, this.x, this.z, 0.35);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const [ax, az] = this.a, [bx, bz] = this.b, dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz), heading = atan2(dx, dz);
    if (this.wait > 0) this.wait -= dt;
    else {
      this.k += this.dir * this.speed * dt / L;
      if (this.k >= 1) { this.k = 1; this.dir = -1; this.wait = rnd.range(...this.pauseRange); }
      else if (this.k <= 0) { this.k = 0; this.dir = 1; this.wait = rnd.range(...this.pauseRange); }
    }
    const x = ax + dx * this.k, z = az + dz * this.k, y = this.game.physics.ground0(x, z);
    this.x = x; this.z = z; this.circle.x = x; this.circle.z = z;
    this.uni.group.position.set(x, y, z); this.uni.group.rotation.y = this.dir >= 0 ? heading : heading + PI;
    const roll = this.wait > 0 ? 0 : this.speed * 2.6;
    for (const w of this.uni.wheels) w.rotation.x += this.dir * roll * dt;
    this.uni.crank.rotation.x += this.dir * roll * dt;
    const rig = this.rig, ph = this.uni.wheels[0].rotation.x;
    rig.animate(0, false, dt, this.t);
    rig.legs.forEach((L, i) => { const p = ph + i * PI; L.hip.rotation.x = -1.0 + sin(p) * 0.5; L.knee.rotation.x = 1.0 + cos(p) * 0.55; L.ankle.rotation.x = 0.25; });
    if (!rig.gesture) for (const A of rig.arms) { A.sh.rotation.x = damp(A.sh.rotation.x, -0.15, 8, dt); A.sh.rotation.z = damp(A.sh.rotation.z, (A === rig.arms[0] ? 1 : -1) * (1.05 + sin(this.t * 1.3 + (A === rig.arms[0] ? 0 : PI)) * 0.18), 8, dt); A.el.rotation.x = damp(A.el.rotation.x, -0.12, 8, dt); }
    rig.group.rotation.z = sin(this.t * 1.7) * 0.05;   // a small side-to-side wobble, balancing on the one wheel
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- rocking horse: a toddler astride a wooden ride-on horse, tipping back and forth on its own curved rockers in one place, same shape as `Cyclist`/`Unicyclist` parenting a rider onto a moving prop rather than `Sitter`'s own world-space placement, since here the whole horse (and the child on it) has to tip together
class RockingHorseKid {
  constructor(game, rig, horse, { x, z, ry = 0, seat = 0.7, amp = 0.2, speed = 2.2, cries = null, cryIcon = '🐴', t0 = null, cryT0 = null }) {
    this.game = game; this.rig = rig; this.horse = horse; this.x = x; this.z = z; this.amp = amp; this.speed = speed; this.t = t0 ?? rnd() * 10;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    this.look = 0; this.lookW = 0;
    horse.position.set(x, game.physics.ground0(x, z), z); horse.rotation.y = ry; game.world.add(horse);
    rig.group.position.set(0, seat - 0.9 * rig.k, 0); horse.add(rig.group);
    rig.legs[0].hip.rotation.z = 0.5; rig.legs[1].hip.rotation.z = -0.5;   // astride the barrel, set once — `animate()` never touches a leg's own rotation.z, so this never needs redoing
    this.circle = game.physics.addCircle(this, x, z, 0.45);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig;
    this.horse.rotation.x = sin(this.t * this.speed) * this.amp;
    rig.animate(0, false, dt, this.t);
    for (const L of rig.legs) { L.hip.rotation.x = -0.35; L.knee.rotation.x = 0.6; L.ankle.rotation.x = 0.15; }
    if (!rig.gesture) for (const A of rig.arms) { A.sh.rotation.x = damp(A.sh.rotation.x, -1.0, 8, dt); A.el.rotation.x = damp(A.el.rotation.x, -0.35, 8, dt); }   // hands low and forward, holding the horse's neck
    rig.spine.rotation.x = damp(rig.spine.rotation.x, -0.08, 6, dt); rig.body.position.y = 0;
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- scooterer: a kid kick-scooting a short strip and back — one foot planted on the deck, the other kicking off the ground in a steady push-glide cycle — the scooter's own two wheels (`makeScooter()`'s `userData.wheels`) spinning with it. Same back-and-forth shape as `Unicyclist`, but a kick rather than a pedal: nothing here is cranked in a circle, the push leg just swings back and forward.
class Scooterer {
  constructor(game, rig, scoot, { a, b, speed = 2.4, pause = [1, 2.2], t0 = null, cries = null, cryIcon = '🛴', cryT0 = null }) {
    this.game = game; this.rig = rig; this.scoot = scoot; this.a = a; this.b = b; this.speed = speed; this.pauseRange = pause;
    this.k = 0; this.dir = 1; this.wait = rnd.range(...pause); this.t = t0 ?? rnd() * 10;
    this.look = 0; this.lookW = 0;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    game.world.add(scoot);
    rig.group.position.set(0.015, 0.1 - 0.9 * rig.k, 0.02); scoot.add(rig.group);
    this.x = a[0]; this.z = a[1]; this.circle = game.physics.addCircle(this, this.x, this.z, 0.35);
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const [ax, az] = this.a, [bx, bz] = this.b, dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz), heading = atan2(dx, dz);
    if (this.wait > 0) this.wait -= dt;
    else {
      this.k += this.dir * this.speed * dt / L;
      if (this.k >= 1) { this.k = 1; this.dir = -1; this.wait = rnd.range(...this.pauseRange); }
      else if (this.k <= 0) { this.k = 0; this.dir = 1; this.wait = rnd.range(...this.pauseRange); }
    }
    const x = ax + dx * this.k, z = az + dz * this.k, y = this.game.physics.ground0(x, z);
    this.x = x; this.z = z; this.circle.x = x; this.circle.z = z;
    this.scoot.position.set(x, y, z); this.scoot.rotation.y = this.dir >= 0 ? heading : heading + PI;
    const rolling = this.wait > 0 ? 0 : this.speed * 2.2;
    for (const w of this.scoot.userData.wheels) w.rotation.x += this.dir * rolling * dt;
    const rig = this.rig, kickPh = this.wait > 0 ? -PI / 2 : (this.t * 4.2) % (PI * 2), kick = this.wait > 0 ? 0 : max(0, sin(kickPh));
    rig.animate(0, false, dt, this.t);
    rig.legs[0].hip.rotation.x = -0.3; rig.legs[0].knee.rotation.x = 0.4; rig.legs[0].ankle.rotation.x = -0.1;          // front foot, planted on the deck
    rig.legs[1].hip.rotation.x = -0.1 - kick * 0.75; rig.legs[1].knee.rotation.x = 0.2 + kick * 0.95; rig.legs[1].ankle.rotation.x = 0.1 + kick * 0.2;   // back foot, sweeping from under the deck to a push behind it
    if (!rig.gesture) for (const A of rig.arms) { A.sh.rotation.x = damp(A.sh.rotation.x, -0.95, 8, dt); A.el.rotation.x = damp(A.el.rotation.x, -0.3, 8, dt); A.sh.rotation.z = (A === rig.arms[0] ? 1 : -1) * 0.2; }
    rig.spine.rotation.x = damp(rig.spine.rotation.x, 0.14, 6, dt); rig.body.position.y = 0;
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- bottle tosser: the same overhand wind-up and lerped from/to arc `StoneSkipper` and `PaperPlaneKid` already use, but the payload is a corked bottle lobbed into the sea rather than a stone skipped across it or a paper dart glided over grass — on landing it doesn't sink or tumble to a stop straight away, it bobs in place a while (a small sine heave, slowly carried a little further out by its own drift) before the tide finally takes it under for good
class BottleTosser {
  constructor(game, rig, { x, z, ry = 0, cries = null, cryIcon = '🍾', t0 = null, cryT0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.ry = ry; this.t = t0 ?? rnd() * 10;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    this.look = 0; this.lookW = 0;
    rig.group.position.set(x, game.physics.ground0(x, z), z); rig.group.rotation.y = ry;
    this.fx = sin(ry); this.fz = cos(ry);
    this.bottle = group(0, 0, 0);
    const glassM = mat(0x2e7d5b, { roughness: 0.3, transparent: true, opacity: 0.75 });
    mesh(G.cyl(0.035, 0.045, 0.14, 8), glassM, { y: 0.07, parent: this.bottle });
    mesh(G.cyl(0.016, 0.02, 0.05, 8), glassM, { y: 0.165, parent: this.bottle });
    mesh(G.cyl(0.017, 0.017, 0.022, 8), mat(0xc9a66b, { roughness: 0.9 }), { y: 0.2, parent: this.bottle });   // the cork
    this.bottle.visible = false; this.bottle.rotation.y = ry; game.world.add(this.bottle);
    this.flying = false; this.flightT = 0; this.flightDur = 0.95; this.dist = 3.0; this.height = 1.3;
    this.bobbing = false; this.bobT = 0; this.bobDur = rnd.range(2.6, 3.6); this.bobX = 0; this.bobZ = 0;
    this.wait = rnd.range(1.8, 3.4);
    this.from = V3(); this.to = V3();
    this.circle = game.physics.addCircle(this, x, z, 0.4);
    greetable(game, this);
  }
  throwBottle() {
    const k = this.rig.k;
    this.from.set(this.x + this.fx * 0.3, 0.85 * k, this.z + this.fz * 0.3);
    this.to.set(this.x + this.fx * this.dist, 0, this.z + this.fz * this.dist);
    this.bobX = this.to.x; this.bobZ = this.to.z;
    this.flightT = 0; this.flying = true; this.bottle.visible = true;
  }
  update(dt) {
    this.t += dt; const rig = this.rig;
    rig.animate(0, false, dt, this.t);
    if (this.flying) {
      this.flightT += dt; const u = min(1, this.flightT / this.flightDur);
      this.bottle.position.copy(this.from).lerp(this.to, u); this.bottle.position.y += sin(u * PI) * this.height;
      this.bottle.rotation.x += dt * 7; this.bottle.rotation.z += dt * 4;
      if (!rig.gesture) { const A = rig.arms[1]; A.sh.rotation.x = damp(A.sh.rotation.x, 0.15, 20, dt); A.sh.rotation.z = damp(A.sh.rotation.z, -0.1, 14, dt); A.el.rotation.x = damp(A.el.rotation.x, -0.1, 14, dt); }
      if (u >= 1) {
        this.game.fx.emit(this.to.x, 0.03, this.to.z, { count: 9, colors: [0xdff3ff, 0xffffff], speed: 1.2, up: 0.8, life: 0.5, gravity: 4 });
        SFX.bounce(); this.flying = false; this.bobbing = true; this.bobT = 0; this.bottle.rotation.z = 0.35;
      }
    } else if (this.bobbing) {
      this.bobT += dt; this.bobX += this.fx * dt * 0.06; this.bobZ += this.fz * dt * 0.06;   // the current easing it a little further out while it bobs
      this.bottle.position.set(this.bobX, sin(this.bobT * 2.6) * 0.03, this.bobZ);
      this.bottle.rotation.x = sin(this.bobT * 1.7) * 0.12; this.bottle.rotation.z = 0.35 + sin(this.bobT * 2.1) * 0.1;
      if (this.bobT >= this.bobDur) { this.bottle.visible = false; this.bobbing = false; this.wait = rnd.range(2.6, 4); }
    } else {
      this.wait -= dt; const windup = this.wait < 0.6;
      if (!rig.gesture) { const A = rig.arms[1]; A.sh.rotation.x = damp(A.sh.rotation.x, windup ? -1.4 : -0.2, windup ? 6 : 10, dt); A.sh.rotation.z = damp(A.sh.rotation.z, windup ? 0.45 : 0.1, 8, dt); A.el.rotation.x = damp(A.el.rotation.x, windup ? -0.3 : -0.15, 8, dt); }
      if (this.wait <= 0) { SFX.click(); this.throwBottle(); }
    }
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- boomerang thrower: stands put, winds up and sends a two-armed V spinning out on a curved outbound-and-return loop that comes right back to the throwing hand — the loop is two matched sine lobes (forward never goes negative, so the path stays in front of the thrower the whole time and can't clip back through the rig), rather than the straight from/to lerp every other thrown prop in this file (StoneSkipper, BottleTosser, PaperPlaneKid, Slinger) uses, since those all fly one way and this one has to curve itself home. No new prop file entry: the boomerang is built directly here, two thin flat arms in local XY meeting near the origin, spinning about local Z the whole flight for the classic whirl.
class BoomerangThrower {
  constructor(game, rig, { x, z, ry = 0, reach = 2.6, swing = 1.1, height = 1.5, cries = null, cryIcon = '🪃', t0 = null, cryT0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.ry = ry; this.t = t0 ?? rnd() * 10;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    this.look = 0; this.lookW = 0;
    rig.group.position.set(x, game.physics.ground0(x, z), z); rig.group.rotation.y = ry;
    this.fx = sin(ry); this.fz = cos(ry); this.sx = this.fz; this.sz = -this.fx;   // sx/sz: the sideways unit the loop bows out along, perpendicular to facing
    this.reach = reach; this.swing = swing; this.height = height;
    const boomM = mat(0xff8a3d, { roughness: 0.7 }), tipM = mat(0xf5f0e4, { roughness: 0.6 });
    this.boomerang = group(0, 0, 0);
    mesh(G.box(0.2, 0.045, 0.012), boomM, { x: 0.08, rz: 0.4, parent: this.boomerang });
    mesh(G.box(0.2, 0.045, 0.012), boomM, { x: -0.08, rz: -0.4, parent: this.boomerang });
    mesh(G.box(0.04, 0.045, 0.014), tipM, { x: 0.165, rz: 0.4, parent: this.boomerang });   // a pale tip on one arm so the spin actually reads
    this.boomerang.visible = false; this.boomerang.rotation.y = ry; game.world.add(this.boomerang);
    this.flying = false; this.flightT = 0; this.flightDur = 1.7;
    this.wait = rnd.range(1.6, 3);
    this.hand = V3();
    this.circle = game.physics.addCircle(this, x, z, 0.4);
    greetable(game, this);
  }
  throwBoomerang() {
    const k = this.rig.k;
    this.hand.set(this.x + this.fx * 0.3, 0.9 * k, this.z + this.fz * 0.3);
    this.flightT = 0; this.flying = true; this.boomerang.visible = true;
  }
  update(dt) {
    this.t += dt; const rig = this.rig;
    rig.animate(0, false, dt, this.t);
    if (this.flying) {
      this.flightT += dt; const u = min(1, this.flightT / this.flightDur);
      const forward = this.reach * sin(u * PI), side = this.swing * sin(u * TAU);
      this.boomerang.position.set(this.hand.x + this.fx * forward + this.sx * side, this.hand.y + this.height * sin(u * PI), this.hand.z + this.fz * forward + this.sz * side);
      this.boomerang.rotation.z += dt * 16;
      if (!rig.gesture) { const A = rig.arms[1]; const reaching = u > 0.82; A.sh.rotation.x = damp(A.sh.rotation.x, reaching ? -1.25 : 0.1, reaching ? 9 : 10, dt); A.sh.rotation.z = damp(A.sh.rotation.z, reaching ? 0.3 : -0.1, 9, dt); A.el.rotation.x = damp(A.el.rotation.x, reaching ? -0.25 : -0.1, 9, dt); }
      if (u >= 1) {
        this.game.fx.emit(this.hand.x, this.hand.y, this.hand.z, { count: 6, colors: [0xff8a3d, 0xf5f0e4], speed: 0.9, up: 0.6, life: 0.4, gravity: 3 });
        SFX.bounce(); this.flying = false; this.boomerang.visible = false; this.wait = rnd.range(2.2, 3.6);
      }
    } else {
      this.wait -= dt; const windup = this.wait < 0.6;
      if (!rig.gesture) { const A = rig.arms[1]; A.sh.rotation.x = damp(A.sh.rotation.x, windup ? -1.3 : -0.2, windup ? 6 : 10, dt); A.sh.rotation.z = damp(A.sh.rotation.z, windup ? -0.45 : 0.1, 8, dt); A.el.rotation.x = damp(A.el.rotation.x, windup ? -0.3 : -0.15, 8, dt); }
      if (this.wait <= 0) { SFX.click(); this.throwBoomerang(); }
    }
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- hoop trundler: an ordinary Patroller, running her own short beat with an iron hoop (`makeIronHoop()`, 60-props.js) bowled along in front by the stick her `hoopStick`-handed makeHuman() already holds. The hoop's own spin is tied to distance actually covered (arc length over radius) rather than to time, so it never slides against the ground, and — see `makeIronHoop()`'s own comment — it genuinely tumbles end over end rather than spinning uselessly about its own axle.
class HoopTrundler extends Patroller {
  constructor(game, rig, hoop, o) {
    super(game, rig, { ...o, speed: o.speed ?? 2.0, pause: o.pause ?? [0.5, 1.2] });
    this.hoop = hoop; this.hoopR = o.hoopR ?? 0.32; this.hoopGap = o.hoopGap ?? 0.8;
    this.spin = o.spin0 ?? rnd() * TAU;
    game.world.add(hoop);
  }
  update(dt) {
    const px = this.x, pz = this.z;
    super.update(dt);
    const moved = Math.hypot(this.x - px, this.z - pz);
    if (moved > 0) this.spin += moved / this.hoopR;
    const ang = this.rig.group.rotation.y, hx = this.x + sin(ang) * this.hoopGap, hz = this.z + cos(ang) * this.hoopGap;
    this.hoop.position.set(hx, this.game.physics.ground0(hx, hz) + this.hoopR, hz);
    this.hoop.rotation.set(this.spin, PI / 2 + ang, 0);
    if (!this.rig.gesture) {
      const A = this.rig.arms[0];   // the stick-holding hand (`hoopStick` is a side===1 item, so arms[0])
      A.sh.rotation.x = damp(A.sh.rotation.x, -1.0, 10, dt); A.sh.rotation.z = damp(A.sh.rotation.z, -0.05, 10, dt);
      A.el.rotation.x = damp(A.el.rotation.x, -0.55, 10, dt);
    }
  }
}

// ---------------------------------------------------------------- basket weaver: sits cross-legged on the ground, the same bent-double fold `Braider`'s own legs already take, a half-built basket on the ground between her knees — nine upright cane spokes ringing a flat base, a woven wall climbing them row by row. One hand holds a loose coil of spare reed against her lap, the other carries a flat strip through a steady side-to-side twist at the rim — the same small-amplitude shape `Knitter`'s own needles already use, just wider, since it's a flat strip threading in and out rather than a needle pair clicking. The wall itself is a unit-height cylinder scaled and repositioned every frame, the same trick `Potter`'s own clay and `Knitter`'s own scarf already use: pinned to the base, climbing until the rim is reached, then a puff of chaff, a fresh reed tone, and a new base starts again. Every trade and craft this file already has — potter, glassblower, clockmaker, tailor, cobbler, chandler, whittler — works cloth, clay, glass, metal or wood; none of them had ever worked cane.
class BasketWeaver {
  constructor(game, rig, { x, z, ry = 0, seat = 0.1, side = 1, reedColors = [0xd9b96a, 0xb5884a, 0x8a6a3a], cries = null, cryIcon = '🧺', t0 = null, cryT0 = null, growT0 = null, period0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.side = side; this.t = t0 ?? rnd() * 10;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    this.look = 0; this.lookW = 0; this.tipT = 0; this.tipped = false;
    this.reedColors = reedColors; this.growT = growT0 ?? rnd() * 6; this.period = period0 ?? rnd.range(15, 20); this.maxH = 0.22;
    rig.group.position.set(x, game.physics.ground0(x, z) + seat - 0.9 * rig.k + 0.02, z); rig.group.rotation.y = ry;
    const bx = x + sin(ry) * 0.45, bz = z + cos(ry) * 0.45, by0 = game.physics.ground0(bx, bz);   // the basket rests on the ground between her knees, closer in than `Potter`'s own wheel since nothing here is waist-high
    const basket = group(bx, by0, bz, game.world); basket.rotation.y = ry;
    const caneM = mat(0x9a7a4a, { roughness: 0.88 });   // the base, rim and spokes: fixed natural cane, never recoloured — only the growing wall below changes tone
    mesh(G.cyl(0.16, 0.18, 0.03, 16), caneM, { y: 0.015, parent: basket });
    const spokeCount = 10, spokeH = 0.22, spokeR = 0.145;
    for (let i = 0; i < spokeCount; i++) { const a = i / spokeCount * TAU; mesh(G.cyl(0.006, 0.006, spokeH, 5), caneM, { x: cos(a) * spokeR, z: sin(a) * spokeR, y: spokeH / 2 + 0.02, parent: basket }); }
    this.wallMat = mat(reedColors[0], { roughness: 0.85 });
    this.wallBaseY = 0.02; this.wall = mesh(G.cyl(spokeR - 0.01, spokeR - 0.005, 1, 20), this.wallMat, { y: this.wallBaseY, parent: basket });   // unit-height cylinder, scaled/repositioned every frame so the base stays pinned between the spokes while the top climbs
    this.wall.scale.y = 0.02;
    this.basket = basket;
    game.physics.addBox(bx, by0 + 0.15, bz, 0.22, 0.3, 0.22, { cam: false });
    this.circle = game.physics.addCircle(this, x, z, 0.5);
    const workHand = rig.hands[side > 0 ? 1 : 0], steadyHand = rig.hands[side > 0 ? 0 : 1];
    const strip = group(0, 0.02, 0.1, workHand); strip.rotation.x = -0.6;
    mesh(G.box(0.16, 0.006, 0.022), mat(0xcaa866, { roughness: 0.8 }), { parent: strip });
    this.strip = strip;
    const coil = group(0, 0.03, 0.08, steadyHand); coil.rotation.x = -0.5;
    mesh(G.torus(0.045, 0.012, 6, 12), mat(0xb08a52, { roughness: 0.85 }), { parent: coil });
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig, weave = this.t * 4.2;
    rig.animate(0, false, dt, this.t);
    for (const L of rig.legs) { L.hip.rotation.x = -PI / 2 + 0.32; L.knee.rotation.x = PI / 2 + 0.32; L.ankle.rotation.x = 0.2; }
    rig.legs[0].hip.rotation.z = -0.2; rig.legs[1].hip.rotation.z = 0.2;   // crossed-leg sit, same fold `Braider`'s own legs already take
    if (!rig.gesture) {
      const workArm = rig.arms[this.side > 0 ? 1 : 0], steadyArm = rig.arms[this.side > 0 ? 0 : 1];
      workArm.sh.rotation.x = damp(workArm.sh.rotation.x, -0.75 + sin(weave) * 0.22, 11, dt); workArm.el.rotation.x = damp(workArm.el.rotation.x, -1.2 + cos(weave) * 0.18, 11, dt);
      workArm.sh.rotation.z = (this.side > 0 ? -1 : 1) * 0.18 + sin(weave) * 0.08;
      this.strip.rotation.z = sin(weave) * 0.5;
      steadyArm.sh.rotation.x = damp(steadyArm.sh.rotation.x, -0.6, 10, dt); steadyArm.el.rotation.x = damp(steadyArm.el.rotation.x, -1.3, 10, dt); steadyArm.sh.rotation.z = (this.side > 0 ? 1 : -1) * 0.15;
    }
    rig.body.position.y = 0; rig.spine.rotation.x = damp(rig.spine.rotation.x, 0.32, 6, dt); rig.head.rotation.x = damp(rig.head.rotation.x, 0.22, 6, dt);
    this.growT += dt;
    if (this.growT >= this.period) {   // the basket is finished: a puff of chaff, a fresh reed tone, and a new base starts again
      this.growT -= this.period; this.wallMat.color.setHex(rnd.pick(this.reedColors)); SFX.poof();
      this.game.fx.emit(this.basket.position.x, this.basket.position.y + 0.2, this.basket.position.z, { count: 5, colors: [0xe8d9a0, 0xcaa866], speed: 0.5, up: 0.4, life: 0.5, gravity: 4 });
    }
    const h = max(0.02, (this.growT / this.period) * this.maxH);
    this.wall.scale.y = h; this.wall.position.y = this.wallBaseY + h / 2;
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- bookbinder: sits at a low bench, a folded paper signature held flat in the steady hand while a curved needle stitches through its spine in small back-and-forth pulls, the same small-amplitude click Knitter's needles already use; a stack of bound books on the bench grows taller, book by book, until a puff of dust and a fresh cover colour starts a new stack from nothing, the same grow-then-reset shape Potter's clay, Chandler's tapers and BasketWeaver's wall already use
class Bookbinder {
  constructor(game, rig, { x, z, ry = 0, seat = 0.1, side = 1, coverColors = [0x6a3a2a, 0x2a4a3a, 0x3a2a5a, 0x7a1a1a], cries = null, cryIcon = '📖', t0 = null, cryT0 = null, growT0 = null, period0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.side = side; this.t = t0 ?? rnd() * 10;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    this.look = 0; this.lookW = 0; this.tipT = 0; this.tipped = false;
    this.coverColors = coverColors; this.growT = growT0 ?? rnd() * 7; this.period = period0 ?? rnd.range(14, 19); this.maxH = 0.26;
    rig.group.position.set(x, game.physics.ground0(x, z) + seat - 0.9 * rig.k + 0.02, z); rig.group.rotation.y = ry;
    const bx = x + sin(ry) * 0.5, bz = z + cos(ry) * 0.5, by0 = game.physics.ground0(bx, bz);   // the bench sits out in front, the same forward offset Potter's own wheel already uses
    const bench = group(bx, by0, bz, game.world); bench.rotation.y = ry;
    const woodM = mat(0x6a4a30, { roughness: 0.85 });
    mesh(G.box(0.5, 0.42, 0.34), woodM, { y: 0.21, parent: bench });
    this.stackMat = mat(coverColors[0], { roughness: 0.6 });
    this.stackBaseY = 0.42; this.stack = mesh(G.box(0.22, 1, 0.16), this.stackMat, { y: this.stackBaseY, parent: bench });   // unit-height box, scaled/repositioned every frame so the base stays pinned on the bench while the top grows
    this.stack.scale.y = 0.02;
    this.bench = bench;
    game.physics.addBox(bx, by0 + 0.3, bz, 0.5, 0.6, 0.34, { cam: false });
    this.circle = game.physics.addCircle(this, x, z, 0.5);
    const workHand = rig.hands[side > 0 ? 1 : 0], steadyHand = rig.hands[side > 0 ? 0 : 1];
    const needleGrp = group(0, 0.02, 0.1, workHand); needleGrp.rotation.x = -0.7;
    noInk(mesh(G.torus(0.04, 0.006, 6, 10, PI), mat(0xd9d2c0, { roughness: 0.6 }), { parent: needleGrp }));   // curved needle, half a torus
    this.needle = needleGrp;
    const sigGrp = group(0, 0.02, 0.08, steadyHand); sigGrp.rotation.x = -0.55;
    mesh(G.box(0.16, 0.16, 0.012), mat(0xe8dfc8, { roughness: 0.9 }), { parent: sigGrp });   // a single folded paper signature, held flat
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig, stitch = this.t * 5.5;
    rig.animate(0, false, dt, this.t);
    for (const L of rig.legs) { L.hip.rotation.x = -PI / 2 + 0.28; L.knee.rotation.x = PI / 2 + 0.28; L.ankle.rotation.x = 0.15; }
    rig.legs[0].hip.rotation.z = -0.14; rig.legs[1].hip.rotation.z = 0.14;   // crossed-leg sit, same fold BasketWeaver's own legs already take
    if (!rig.gesture) {
      const workArm = rig.arms[this.side > 0 ? 1 : 0], steadyArm = rig.arms[this.side > 0 ? 0 : 1];
      workArm.sh.rotation.x = damp(workArm.sh.rotation.x, -0.7 + sin(stitch) * 0.1, 11, dt); workArm.el.rotation.x = damp(workArm.el.rotation.x, -1.25 + cos(stitch) * 0.14, 11, dt);
      workArm.sh.rotation.z = (this.side > 0 ? -1 : 1) * 0.16;
      this.needle.rotation.z = sin(stitch) * 0.45;
      steadyArm.sh.rotation.x = damp(steadyArm.sh.rotation.x, -0.55, 10, dt); steadyArm.el.rotation.x = damp(steadyArm.el.rotation.x, -1.3, 10, dt); steadyArm.sh.rotation.z = (this.side > 0 ? 1 : -1) * 0.14;
    }
    rig.body.position.y = 0; rig.spine.rotation.x = damp(rig.spine.rotation.x, 0.28, 6, dt); rig.head.rotation.x = damp(rig.head.rotation.x, 0.2, 6, dt);
    this.growT += dt;
    if (this.growT >= this.period) {   // a finished stack: a puff of dust, a fresh cover tone, and a new stack starts again from nothing
      this.growT -= this.period; this.stackMat.color.setHex(rnd.pick(this.coverColors)); SFX.poof();
      this.game.fx.emit(this.bench.position.x, this.bench.position.y + 0.45, this.bench.position.z, { count: 5, colors: [0xe8dfc8, 0xc9bfa0], speed: 0.4, up: 0.4, life: 0.5, gravity: 4 });
    }
    const h = max(0.02, (this.growT / this.period) * this.maxH);
    this.stack.scale.y = h; this.stack.position.y = this.stackBaseY + h / 2;
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

// ---------------------------------------------------------------- locksmith: kneels at a low bench (the same stool-height block and kneeling fold Cobbler's own last and Grinder's own wheel already use), a key blank pinched in a small iron vice, both hands working a flat file back and forth across it in short strokes — the same small-amplitude back-and-forth Bookbinder's needle and Knitter's needles already use, just a straight slide instead of a stitch, with Grinder's own rasp (SFX.grind()) and a scatter of pale filing dust standing in for its sparks. A tin cup beside the vice fills with finished keys, one more standing up out of it every cycle, until a puff of dust and a fresh metal tone start a new cup from nothing — the same grow-then-reset shape Potter's clay, Chandler's tapers, BasketWeaver's wall and Bookbinder's own stack already use. Every trade this file already has — potter, glassblower, clockmaker, tailor, cobbler, chandler, whittler, basket weaver, bookbinder — shapes clay, glass, brass, cloth, leather, wax, wood, cane or paper; none of them had ever cut a key.
class Locksmith {
  constructor(game, rig, { x, z, ry = 0, side = 1, keyColors = [0xc9a227, 0xb8b8b8, 0x8a6a3a], cries = null, cryIcon = '🔑', t0 = null, cryT0 = null, growT0 = null, period0 = null, strokeT0 = null }) {
    this.game = game; this.rig = rig; this.x = x; this.z = z; this.side = side; this.t = t0 ?? rnd() * 10;
    this.cries = cries; this.cryIcon = cryIcon; this.cryT = cries ? (cryT0 ?? rnd.range(4, 9)) : 0;
    this.look = 0; this.lookW = 0; this.tipT = 0; this.tipped = false;
    this.keyColors = keyColors; this.growT = growT0 ?? rnd() * 6; this.period = period0 ?? rnd.range(12, 17); this.maxH = 0.16;
    this.strokeT = strokeT0 ?? rnd.range(0.3, 0.5);
    rig.group.rotation.y = ry;
    rig.group.position.set(x, game.physics.ground0(x, z) - 0.4 * rig.k + 0.05, z);   // kneeling, same as Cobbler/Grinder
    const bx = x + sin(ry) * 0.5, bz = z + cos(ry) * 0.5, by0 = game.physics.ground0(bx, bz);
    const bench = group(bx, by0, bz, game.world); bench.rotation.y = ry;
    const woodM = mat(0x5a3f28, { roughness: 0.85 }), ironM = mat(0x3a3a3a, { metalness: 0.55, roughness: 0.4 }), brassM = mat(0xc9a227, { metalness: 0.6, roughness: 0.35 });
    mesh(G.box(0.34, 0.28, 0.26), woodM, { y: 0.14, shadow: 'both', parent: bench });   // the low bench block, stool height
    const vice = group(0, 0.28, 0.04, bench);
    mesh(G.box(0.1, 0.06, 0.1), ironM, { parent: vice });
    mesh(G.box(0.02, 0.09, 0.03), brassM, { y: 0.06, parent: vice });   // key blank sticking up from the jaws
    this.viceX = bx; this.viceY = by0 + 0.34; this.viceZ = bz + 0.04;
    this.cupMat = mat(keyColors[0], { metalness: 0.55, roughness: 0.35 });
    this.cupBaseY = 0.28; this.cup = mesh(G.box(0.02, 1, 0.09), this.cupMat, { x: 0.15, y: this.cupBaseY, parent: bench });   // unit-height sliver of "keys", scaled/repositioned every frame so the base stays pinned by the tin cup while the top grows
    this.cup.scale.y = 0.02;
    mesh(G.cyl(0.05, 0.06, 0.05, 10), ironM, { x: 0.15, y: 0.16, parent: bench });   // the tin cup itself, fixed
    this.bench = bench;
    game.physics.addBox(bx, by0 + 0.2, bz, 0.3, 0.4, 0.22, { cam: false });
    this.circle = game.physics.addCircle(this, x, z, 0.4);
    const fileGrp = group(0, -0.02, 0.1, rig.hands[side > 0 ? 1 : 0]); fileGrp.rotation.x = -0.6;
    mesh(G.box(0.18, 0.022, 0.03), mat(0x8a8a86, { metalness: 0.4, roughness: 0.5 }), { parent: fileGrp });   // flat file
    this.file = fileGrp;
    greetable(game, this);
  }
  update(dt) {
    this.t += dt; const rig = this.rig;
    rig.animate(0, false, dt, this.t);
    for (const L of rig.legs) { L.hip.rotation.x = damp(L.hip.rotation.x, -0.05, 6, dt); L.knee.rotation.x = PI / 2 + 0.05; L.ankle.rotation.x = 0.9; }
    rig.spine.rotation.x = damp(rig.spine.rotation.x, 0.4, 6, dt); rig.body.position.y = 0;
    rig.head.rotation.x = damp(rig.head.rotation.x, 0.24, 6, dt);
    const stroke = this.t * 7;
    if (!rig.gesture) {
      const workArm = rig.arms[this.side > 0 ? 1 : 0], steadyArm = rig.arms[this.side > 0 ? 0 : 1];
      workArm.sh.rotation.x = damp(workArm.sh.rotation.x, -0.9, 14, dt); workArm.el.rotation.x = damp(workArm.el.rotation.x, -1.1, 14, dt);
      workArm.sh.rotation.z = (this.side > 0 ? -1 : 1) * 0.16;
      this.file.position.x = sin(stroke) * 0.05;
      steadyArm.sh.rotation.x = damp(steadyArm.sh.rotation.x, -0.85, 12, dt); steadyArm.el.rotation.x = damp(steadyArm.el.rotation.x, -1.15, 12, dt); steadyArm.sh.rotation.z = (this.side > 0 ? 1 : -1) * 0.14;
    }
    this.strokeT -= dt;
    if (this.strokeT <= 0) { this.strokeT = rnd.range(0.3, 0.5); SFX.grind(); this.game.fx.emit(this.viceX, this.viceY, this.viceZ, { count: 3, colors: [0xd8d2b8, 0xb8b8b4], speed: 0.8, up: 0.6, life: 0.25, gravity: 9 }); }
    this.growT += dt;
    if (this.growT >= this.period) {   // a finished cup of keys: a puff of dust, a fresh metal tone, and a new cup starts again from nothing
      this.growT -= this.period; this.cupMat.color.setHex(rnd.pick(this.keyColors)); SFX.poof();
      this.game.fx.emit(this.bench.position.x + 0.15, this.bench.position.y + 0.3, this.bench.position.z, { count: 5, colors: [0xe8dfc8, 0xc9a227], speed: 0.4, up: 0.4, life: 0.5, gravity: 4 });
    }
    const h = max(0.02, (this.growT / this.period) * this.maxH);
    this.cup.scale.y = h; this.cup.position.y = this.cupBaseY + h / 2;
    Wanderer.prototype.lookAtCat.call(this, dt);
    if (this.cries) { this.cryT -= dt; if (this.cryT <= 0) { this.cryT = rnd.range(9, 16); const c = this.game.cat.group.position; if (dist2(this.x, this.z, c.x, c.z) < 400) { this.game.toast(this.cryIcon + ' "' + rnd.pick(this.cries) + '"', 2400); SFX.talk(); } } }
  }
}

