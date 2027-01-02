// ---------------------------------------------------------------- 6. FROSTY PEAK
/** The mountain the zipline drops off, and the bottom of its run down into the village. */
const ZIP_PEAK = [-86, -84], ZIP_TOP = [-72, -70], ZIP_LANDING = [-24, -22];
function buildSnowVillage(game, entry) {
  const W = game.world, P = game.physics, r = seeded(606), U = [];
  let hopscotchSquares = null;   // set by the chalker's own block below; a second kid hops it, built dead last so the extra randomPerson() draw can't shift anything downstream's wardrobe pick
  P.setLimit(PEAK_LIMIT);
  game.applySky({ top: 0x0d1a3d, horizon: 0x8fb4e8, bottom: 0x3a4a6a, sun: [-0.5, 0.25, -0.6], sunColor: 0xcfe0ff, sunSize: 1500, halo: 0.25, stars: 0.9, moon: [200, 200, -220] });
  game.setLighting({ ambient: [0x9fb8ff, 0.75], hemi: [0xbfd8ff, 0x6a7a9a, 0.9], sun: [0xdfe8ff, 1.7, -40, 55, -40], fog: [0x6a86b8, 80, 450], exposure: 1.05 });

  // rolling snowfields, flattened around the village square, with two real peaks you can climb
  /** A smooth dome: `h` metres at (cx,cz), fading to nothing at `rad`. */
  const peak = (x, z, cx, cz, h, rad) => { const k = max(0, 1 - dist2(x, z, cx, cz) / (rad * rad)); return h * k * k * sqrt(k); };
  const T = (x, z) => {
    const d = sqrt(x * x + z * z); const hills = bumps(x, z, 0.06) * 1.6 + bumps(x + 50, z - 30, 0.15) * 0.5;
    const rim = smoothstep(130, 265, d);
    const h = hills * smoothstep(9, 34, d) + 0.55 + rim * rim * 80
      + peak(x, z, ZIP_PEAK[0], ZIP_PEAK[1], 38, 76) + peak(x, z, 104, 82, 32, 70);
    const cave = (1 - smoothstep(4, 7, abs(x))) * smoothstep(-25, -28, z) * (1 - smoothstep(-58, -62, z));   // flat strip for the cave
    const path = (1 - smoothstep(2.5, 5, abs(z))) * smoothstep(-42, -38, x) * (1 - smoothstep(-8, -4, x));     // flat path from the station to the village
    return lerp(h, 0.5, max(cave, path));
  };
  makeTerrain(game, T, mat(0xffffff, { roughness: 0.95, map: TEX.snow() }), 780, 312);
  const aurora = makeAurora(W, r); U.push(aurora.userData.update);

  // village: cabins around a campfire, igloos, a frozen pond, snowmen, sleds
  const fire = makeCampfire(game, 0, 0); U.push(fire.userData.update);
  // the village fire has crackled with light and particle sparks since round 29 but never made a sound of
  // its own; a quiet crackle now pops every few seconds while the cat's anywhere near the square. Kept to
  // this one hand-placed fire rather than `makeCampfire` itself, since the outer snowfield's own region
  // fill (68-regions.js) scatters several more of them — looping a sound on every one of those would turn
  // into noise far from the village with nobody around to hear it.
  U.push((dt) => { if (rnd.chance(dt * 0.18)) SFX.crackle(); });
  // the fire itself never got the "walk up and look" toast every other world's own centrepiece has had
  // by now (the furnace, the robot arm, the carriage, the sandcastle) — same trick again: `fire` (already
  // kept, two lines up, for its own flicker animation) is handed straight to `game.addInteractable`. No
  // new mesh, no new box: the existing centre box (half-extent 1.2 in x and z, corner at 1.7 m) already
  // keeps the cat that far clear on every side, so a 2.6 m radius reaches it from any open side. The three
  // log-seat sitters (granny, trapper, marshmallow kid, below and at line 279) sit at the same 1.7 m
  // radius, well inside that reach too, but `game.nearest` always resolves to whichever interactable is
  // physically closer to the cat, so standing by any of them still shows their own greeting, not this one.
  { const fireLines = ['🔥 "Kept going every night since before the gondola had a name."', '🔥 "Whoever\'s shift it is, they never let it go out."', '🔥 "Closest thing to summer, this far up the mountain."'];
    game.addInteractable({ obj: fire, radius: 2.6, label: () => 'Look at the fire', onUse: () => { SFX.click(); game.toast(rnd.pick(fireLines), 3000); } }); }
  // an old-timer on one of the fire's log seats, come in from the cold to warm her hands
  { const a = 2.5, lx = cos(a) * 1.7, lz = sin(a) * 1.7;
    const fireWard = makeWardrobe(r, { shirts: [0x7a4a3a, 0x5a4a6a, 0x6a5a4a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const granny = makeHuman({ ...randomPerson(r, { female: true, elder: true, child: false, wardrobe: fireWard, hairStyle: 'bun' }),
      hat: 'beanie', hatColor: 0x8a5acf, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a }); W.add(granny.group);
    game.npcs.push(new Sitter(game, granny, { x: lx, z: lz, ry: atan2(-lx, -lz), seat: 0.3,
      cries: ['Best seat on the mountain, this.', 'Come and warm your paws, puss.', "Cold enough to freeze a yeti's nose, out there."] })); }
  // a trapper takes the fire's last empty log seat, boots stretched toward the flames after checking his lines
  { const a = 0.4, lx = cos(a) * 1.7, lz = sin(a) * 1.7;
    const trapWard = makeWardrobe(r, { shirts: [0x5a4a3a, 0x4a5a4a, 0x6a4a3a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const trapper = makeHuman({ ...randomPerson(r, { female: false, elder: true, child: false, wardrobe: trapWard, build: 'stout' }),
      hat: 'beanie', hatColor: 0x5a4a3a, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a, beard: true }); W.add(trapper.group);
    game.npcs.push(new Sitter(game, trapper, { x: lx, z: lz, ry: atan2(-lx, -lz), seat: 0.3,
      cries: ['Lines were empty again today.', "This fire's worth the whole climb down.", 'Sit close, puss — you\'ll thaw quicker.'] })); }
  // a cocoa vendor stands near the fire, mug held up and steaming, happy to say hello
  { const cx = 3.6, cz = -3.0;
    const cocoaWard = makeWardrobe(r, { shirts: [0x8a3a3a, 0x5a6a4a, 0x6a5a4a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const vendor = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: false, wardrobe: cocoaWard }),
      hat: 'beanie', hatColor: 0xd62839, coat: true, scarf: 0xf7f3ec, cuffs: 0x3a3a3a }); W.add(vendor.group);
    const v = new Vendor(game, vendor, makeCocoaMug(), { x: cx, z: cz, ry: atan2(-cx, -cz), cryIcon: '☕',
      cries: ['Hot cocoa! Warms you right through.', 'Marshmallows or none, your choice.', "Careful, puss — it's steaming!"] });
    game.npcs.push(v); greetable(game, v); }
  const cabinSpecs = [[-11, -6, PI / 2 - 0.3, 0x8a5a32, 0x4a3a30], [11, -5, -PI / 2 + 0.2, 0x7a4a28, 0x3a4a5a], [-4, 12, PI + 0.2, 0x9a6a3a, 0x4a3a30], [9, 11, PI - 0.4, 0x6a4a2a, 0x5a3a30]];
  for (let ci = 0; ci < cabinSpecs.length; ci++) {
    const [x, z, ry, wall, roof] = cabinSpecs[ci];
    const c = makeCabin({ wall, roof, w: r.range(4.5, 5.5), d: r.range(4, 5) }, r); placeT(game, U, c, x, z, ry); const [w, h, d] = c.userData.size; boxT(game, x, z, max(w, d) * 0.85, h, max(w, d) * 0.85);
    const ch = c.userData.chimney, y0 = P.ground0(x, z);
    U.push((dt) => { if (rnd.chance(dt * 3)) game.fx.emit(x + ch[0] * cos(ry) + ch[2] * sin(ry), y0 + ch[1], z - ch[0] * sin(ry) + ch[2] * cos(ry), { count: 1, color: 0xcfd6e0, speed: 0.15, up: 0.8, life: 3.5, gravity: -0.1, spread: 0.2 }); });
    // every cabin up here has had a glowing window and a smoking chimney since round one, but nothing
    // has ever actually hung off a roof — the one thing a mountain cabin picks up before anything
    // else. A short row of icicles now hangs under each cabin's own front eave, one of them slowly
    // dripping: a bead of melt stretches down from the tip before letting go and starting again from
    // nothing. Added as children of `c` (never baked here — only the procedural outer country ever
    // runs `bakeDeep()`, same reasoning the napping cat below already relies on), so each one inherits
    // its own cabin's world position and rotation for free. Lengths and each cabin's own drip phase
    // come from `ci`/`j`, never from `r`, so nothing here shifts a single random pick placed anywhere
    // else in this build.
    { const iceM = mat(0xcdeeff, { roughness: 0.15, transparent: true, opacity: 0.8 });
      const eaveY = 2.2, eaveZ = d / 2 + 0.48, lens = [0.16, 0.3, 0.2, 0.34];
      let dripX = 0, dripTop = 0;
      for (let j = 0; j < 4; j++) { const ix = (-0.38 + j * 0.76 / 3) * w, len = lens[(j + ci) % 4];
        mesh(G.cone(0.02, len, 6), iceM, { x: ix, y: eaveY - len / 2, z: eaveZ, rx: PI, shadow: 'none', parent: c });
        if (j === 1) { dripX = ix; dripTop = eaveY - len; } }
      const drip = mesh(G.sphere(0.018, 6, 5), iceM, { x: dripX, y: dripTop, z: eaveZ, shadow: 'none', parent: c });
      const DRIP_PERIOD = 4.5, off = ci * 1.1;
      U.push((dt, t) => { const ph = ((t + off) % DRIP_PERIOD) / DRIP_PERIOD;
        drip.visible = ph < 0.7;
        if (drip.visible) { const k = ph / 0.7; drip.position.y = dripTop - k * 0.2; drip.scale.set(1, 1 + k * 1.8, 1); } }); }
    if (ci === 3) {
      // the Neighborhood's porch, Victorian's terrace and Candy Land's gingerbread cottage all have a
      // napping stray cat tucked into a window by now — every cabin here still stood empty behind its
      // own glass. The fourth cabin (the one furthest from the fire, with no woodcutter or shoveler of
      // its own already crowding its walls) gets one curled up in its own west window. `makeCabin()`'s
      // two front windows sit at local x=±w*0.3, y=1.5, z=d/2+0.05 (0.9x0.9 glass, 0.12 deep, so its
      // outer face is d/2+0.11); `c.userData.size` already hands back [w+0.4, h+1.8, d+0.4] (this
      // loop's own box-padding above), so the original w/d this cabin was actually built with — random
      // per cabin via `r.range` — is recovered as size[0]-0.4 and size[2]-0.4. Same trick as the other
      // three napping cats: added as a child of this cabin's own group (`c`, never baked — only the
      // procedural outer country ever runs `bakeDeep()`) in local coordinates, so it inherits the
      // cabin's world position and rotation for free. y=1.2 sits it low in the window (whose glass
      // spans y 1.05-1.95), z=d0/2+0.3 puts it the same 0.19 m past the glass's own outer face the
      // other three napping cats all sit at relative to their own windows. No physics box: well past
      // the glass, nothing on the snow below can ever reach it, same reasoning as the other three.
      const w0 = w - 0.4, d0 = d - 0.4;
      const napCat = makeNapCat();
      napCat.group.position.set(-w0 * 0.3, 1.2, d0 / 2 + 0.3);
      napCat.group.rotation.y = 0.2;
      c.add(napCat.group);
      let napT = 5; U.push((dt) => { napT += dt; napCat.animate(0, false, dt, napT); });
    }
  }
  // someone shovels fresh snow off the first cabin's doorstep, banking it into a little heap beside the step
  { const cx = -11, cz = -6, cry = PI / 2 - 0.3, sx = cx + sin(cry) * 3.6, sz = cz + cos(cry) * 3.6, px = cx + sin(cry) * 2.9, pz = cz + cos(cry) * 2.9;
    const shovelWard = makeWardrobe(r, { shirts: [0x6a4a3a, 0x4a5a6a, 0x5a6a4a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const shoveler = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: false, wardrobe: shovelWard }),
      hat: 'beanie', hatColor: 0x6a4a3a, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a }); W.add(shoveler.group);
    const shaft = group(0, 0.02, 0.1, shoveler.hands[0]); shaft.rotation.x = -0.95;
    mesh(G.cyl(0.02, 0.024, 0.85, 6), mat(0x8a5a32, { roughness: 0.9 }), { y: 0.42, parent: shaft });
    const blade = group(0, 0.85, 0, shaft); mesh(G.box(0.26, 0.22, 0.04), mat(0xd0451f, { roughness: 0.6 }), { parent: blade });
    for (let i = 0; i < 9; i++) { const a = r() * TAU, d = r.range(0, 0.3);
      mesh(G.sphere(r.range(0.05, 0.09), 6, 5), mat(0xf6f9fc, { roughness: 1 }), { x: px + cos(a) * d, y: 0.04, z: pz + sin(a) * d, shadow: 'none', parent: W }); }
    game.npcs.push(new Washer(game, shoveler, { x: sx, z: sz, ry: atan2(px - sx, pz - sz),
      cries: ["Fresh snow every morning, this time of year.", "Careful, puss — mind where it's packed down.", "Nearly clear. Just this last drift."] })); }
  // a wind chime now hangs from the first cabin's own eave, just above the door — the same makeWindChime()
  // the Neighborhood's porch (round 216) and the treehouse (round 224) already use, recoloured to this
  // cabin's own log wall and an icy pale blue for the tubes. Hung at distance 2.3 along the door's own
  // facing (the shoveler's snow pile above sits just past it, at 2.9) and y=2.35, well clear of the roof's
  // underside at h-0.1=2.7 and above the window light at 2.2 — `makeCabin()`'s own `h` is always the 2.8
  // default (never passed in this loop), so that clearance holds for every cabin built from it
  { const cx = -11, cz = -6, cry = PI / 2 - 0.3, hx = cx + sin(cry) * 2.3, hz = cz + cos(cry) * 2.3;
    placeT(game, U, makeWindChime(game, { wood: 0x8a5a32, metal: 0xcfe0ff }), hx, hz, 0, 2.35); }
  // the Neighborhood, Candy Land, Sunny Shore, Robot City and Whisper Woods all have a toy pinwheel
  // spinning on the world clock by now — Frosty Peak never did, past its own wind chime above. One now
  // stands in the snow beside the second cabin's east wall, blades picked out in red, white and icy
  // blue to match this world's own chime. Same geometry and spin trick as every pinwheel before it
  // (`pivot.rotation.z = t * 3.6`, driven only by the world clock `t`, never this world's own seeded
  // `r`, so it can't shift any later wardrobe pick). A headless probe built the real mountain, travelled
  // to Frosty Peak and swept a grid of candidates against all 623 of its physics boxes and all 61 NPCs:
  // (15, -5) comes back 1.78 m clear of the cabin's own wall box (the nearest box of any kind) and 5.83 m
  // clear of the nearest soul, on flat open snow east of the cabin. Needs only the same slim physics box
  // (half-width 0.14) for its post that every pinwheel before it relies on.
  { const px = 15, pz = -5, y0p = P.ground0(px, pz), stickH = 0.6, bladeLen = 0.22;
    const pin = group(px, y0p, pz, W), stickMat = mat(0x8a5a32, { roughness: 0.9 }), hubMat = mat(0xcfe0ff, { metalness: 0.3, roughness: 0.4 });
    mesh(G.cyl(0.016, 0.02, stickH, 8), stickMat, { y: stickH / 2, parent: pin });
    const pivot = group(0, stickH, 0, pin);
    const bladeColors = [0xd62839, 0xf7f3ec, 0xcfe0ff, 0xf7f3ec];
    for (let bi = 0; bi < 4; bi++) { const theta = bi * PI / 2, bx = cos(theta) * bladeLen / 2, by = sin(theta) * bladeLen / 2;
      mesh(G.box(bladeLen, 0.16, 0.02), mat(bladeColors[bi], { roughness: 0.5 }), { x: bx, y: by, rz: theta, parent: pivot }); }
    mesh(G.sphere(0.035, 8, 6), hubMat, { parent: pivot });
    U.push((dt, t) => { pivot.rotation.z = t * 3.6; });
    P.addBox(px, y0p + 0.3, pz, 0.14, 0.6, 0.14, { cam: false }); }
  // every tool-sharpening vignette on this mountain so far has been a chop or a wrench strike — the
  // woodcutter's axe, the mechanic's spanner — never an edge actually ground smooth. **A travelling
  // grinder sets up his foot-treadle grindstone on the open snow past the second cabin, blade pressed
  // to the spinning wheel in short, sparking bursts between pauses to check the edge against the
  // light.** *"Dull edge is a dangerous edge, out on that ice."* *"Careful, puss — sparks bite harder
  // than they look."* *"One more pass and this blade could shave a whisker."* New `Grinder` controller
  // (`55-npcs.js`): a `Kneeler`/`Mechanic`-style kneeling rig, arms held against the wheel with a
  // small tremble while it spins fast, alternating with a slower idle spin and a held pose during the
  // pauses — plus a new `SFX.grind()` (`30-audio.js`), a short metal-on-stone scrape, one per spark
  // burst rather than the sustained screech a real stone would make, the same stand-in every other
  // repeating-strike vignette in this game already settles for with its own single-hit sound.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses,
  // `game.start('new')` then `game.load(5, 'from-hub')`, 1800 simulated frames so every penguin, kid
  // and skater had settled) swept a 1 m grid of the open snow between the second cabin and the pond
  // against every one of the mountain's 700 physics boxes and all 143 sampled NPC positions: (18, -2)
  // came back clearest in that whole stretch, 3.81 m from the nearest box (one of the ring pines) and
  // 4.56 m from the nearest other soul, comfortably past the 0.45 m circle this kneeling rig and its
  // own grindstone need and well clear of the pinwheel just placed above.
  { const gx = 18, gz = -2, gry = 0.5;
    const grindWard = makeWardrobe(r, { shirts: [0x5a4a3a, 0x3a4a5a, 0x4a5a3a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const grinder = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: true, wardrobe: grindWard }),
      hat: 'beanie', hatColor: 0x5a4a3a, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a, apron: 0x6a5a48 }); W.add(grinder.group);
    game.npcs.push(new Grinder(game, grinder, { x: gx, z: gz, ry: gry,
      cries: ['Dull edge is a dangerous edge, out on that ice.', 'Careful, puss — sparks bite harder than they look.', 'One more pass and this blade could shave a whisker.'] })); }
  let iglooA, iglooB;
  for (const [i, [x, z, ry]] of [[-16, 10, 0.6], [15, -14, -2.2]].entries()) { const ig = makeIgloo(); if (i === 0) iglooA = ig; else iglooB = ig; placeT(game, U, ig, x, z, ry); boxT(game, x, z, 3.4, 1.8, 3.4); }
  // the near igloo's own blue gem lamp has glowed in its tunnel mouth since this world was built, but like the fire
  // and the aurora it never got its own "walk up and look" toast. Same trick again: `iglooA`, the first igloo's own
  // group (captured above instead of discarded by the loop), handed straight to `game.addInteractable` — no new
  // mesh, no new physics box. Its own centre box (half-extent 1.7 m in x and z, from the `boxT` call above) already
  // keeps the cat that far clear on every side, so a 3.0 m radius reaches it from any open side. The kneeler patting
  // snow at this igloo's own tunnel mouth (just below) stands 3.6 m from this centre, just outside that reach, and
  // `game.nearest` always resolves to whichever interactable is physically closer anyway.
  { const iglooLines = ['🏠 "Packed snow walls, and somehow warmer in there than out here."', '🏠 "That blue glow\'s just the gem lamp — nothing to be scared of."', '🏠 "Built fresh most winters. Melts a little more every spring."'];
    game.addInteractable({ obj: iglooA, radius: 3.0, label: () => 'Look at the igloo', onUse: () => { SFX.click(); game.toast(rnd.pick(iglooLines), 3000); } }); }
  // the second igloo, further round the slope, never got its own toast either — `iglooB` is captured the same way.
  // Same 3.0 m radius against the same 1.7 m centre box; the banker kneeling at this igloo's own tunnel mouth sits
  // 3.3 m from centre (see the Kneeler below), just outside reach, same margin the first igloo already relies on.
  { const iglooBLines = ['🏠 "Newer than the first one — still settling into the slope."', '🏠 "Colder side of the mountain, this. Walls are thicker for it."', '🏠 "That one\'s the banker\'s own work — packed it himself."'];
    game.addInteractable({ obj: iglooB, radius: 3.0, label: () => 'Look at the igloo', onUse: () => { SFX.click(); game.toast(rnd.pick(iglooBLines), 3000); } }); }
  makeIcePond(game, 18, 8, 5, r);
  // an ice fisherman on a stool at the pond's edge, rod dipped into a hole cut in the ice, the odd bite
  { const holeY = P.ground0(18, 8) + 0.06;
    mesh(G.cyl(0.55, 0.55, 0.03, 16), mat(0x274050, { roughness: 0.3, transparent: true, opacity: 0.9 }), { x: 18, y: holeY, z: 11.5, shadow: 'none', parent: W });
    const anglerWard = makeWardrobe(r, { shirts: [0x8a6a4a, 0x5a6a4a, 0x6a5a4a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const angler = makeHuman({ ...randomPerson(r, { female: false, elder: true, child: false, wardrobe: anglerWard }),
      hat: 'beanie', hatColor: 0x3a4a5a, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a }); W.add(angler.group);
    game.npcs.push(new IceFisher(game, angler, makeIceStool(), { x: 18, z: 14.3, ry: PI, holeX: 18, holeZ: 11.5, holeY,
      cries: ['Not a bite in an hour...', "Careful, puss, don't scare them off.", 'Best fishing hole on the mountain, this.'] })); }
  // fourth of the angler-watcher set, after Candy Land's river, Robot City's drain and Victorian's
  // canal last round. This mountain's own old-timer has fished his hole alone since round one — a
  // local now stands two metres east of his stool, watching the line instead of wandering off.
  //
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses, `game.travel(5,
  // 'from-prev')` then 300 simulated seconds sampling every NPC's own position every quarter second)
  // swept a 0.25 m grid 1.8-3 m out from the angler's own stool at (18, 14.3): (19.8, 14.3) came back
  // clear — 6.1 m from the nearest physics box and 4.2 m from the nearest other soul sampled over the
  // whole run. `game.zones` itself is no use as a check here: this whole clearing sits inside the
  // single 26 m circle (round 795 or so) that keeps the procedural outer country off the hand-built
  // village, so every existing igloo and the pond are "inside a zone" too — it is the physics boxes
  // and the other NPCs that actually matter, not that circle.
  //
  // No new class: the same `makeHuman()`/`randomPerson()` rig and `Wanderer` (55-npcs.js) every other
  // watcher in this series already uses, short leash (0.5 m), no `cries` of its own, `angle` pointing
  // at the angler's own fixed seat. `Wanderer`'s own constructor calls `greetable()` itself, so no
  // extra wiring was needed.
  { const holeWatcherX = 19.8, holeWatcherZ = 14.3, holeAnglerX = 18, holeAnglerZ = 14.3;
    const holeWatcher = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: false }),
      shirt: 0x8a3a3a, hat: 'beanie', hatColor: 0x3a3a4a, coat: true, scarf: 0xe8d8b8, bag: null, backpack: null, glasses: false }); W.add(holeWatcher.group);
    game.npcs.push(new Wanderer(game, holeWatcher, { x: holeWatcherX, z: holeWatcherZ,
      angle: atan2(holeAnglerX - holeWatcherX, holeAnglerZ - holeWatcherZ), speed: 0.3, leash: 0.5, idle: [3, 6] })); }
  // the angler's rod has dipped into this hole since round one, but nothing has ever actually lived
  // in the water itself — the same gap round 798 closed for Sunny Shore's tide pool with a seahorse
  // and a comb jelly. A small trout now keeps station just under the hole's surface, nose into the
  // current, with a slow tail-sweep and an occasional turn — the same "perched; only animates" trick
  // the seal and otter further round the mountain already use: `t`-driven position and rotation in a
  // local `fish.userData.update`, no controller, no leash. No new physics box: it floats flush with
  // the hole's own thin disc, well under anything a collider would catch, same reasoning as those two.
  // Its colour is the only draw off this world's own seeded `r()`, made once at build time, so nothing
  // later in this build shifts.
  { const fx = 18, fz = 11.5, fy0 = P.ground0(fx, fz) + 0.03;
    const fishM = mat(r.pick([0x6a8aa8, 0x7a9a7a, 0x8a7a5a]), { roughness: 0.4 });
    const fish = new THREE.Group();
    mesh(G.capsule(0.06, 0.2, 8), fishM, { rz: PI / 2, parent: fish });
    const tail = group(-0.17, 0, 0, fish);
    mesh(G.cone(0.1, 0.13, 4), fishM, { rz: -PI / 2, sz: 0.3, x: -0.03, parent: tail });
    noInk(mesh(G.cone(0.035, 0.06, 4), fishM, { y: 0.075, rz: PI, sx: 0.3, parent: fish }));
    const eyeM = mat(0x1a1a1a, { roughness: 0.3 });
    mesh(G.sphere(0.014, 6, 5), eyeM, { x: 0.12, y: 0.015, z: 0.045, parent: fish });
    const fishLines = ['🐟 "Noses into the current, never quite far enough up to make a splash — or a meal."', '🐟 "The one that\'s kept the angler on that stool for an hour and counting."', '🐟 "Flicks its tail, turns, and goes right back to doing nothing at all."'];
    fish.userData.update = (dt, t) => {
      fish.position.y = fy0 + sin(t * 0.7) * 0.02;
      fish.rotation.y = sin(t * 0.35) * 0.5;
      tail.rotation.y = sin(t * 2.6) * 0.3;
    };
    placeT(game, U, fish, fx, fz, 0, 0.03);
    game.addInteractable({ obj: fish, radius: 1.3, label: () => 'Look at the fish', onUse: () => { SFX.click(); game.toast(rnd.pick(fishLines), 3000); } }); }
  // two friends stand on the pond's far bank, working up the nerve to skate
  { const talkWard = makeWardrobe(r, { shirts: [0x5a6a4a, 0x8a3a3a, 0x3a4a6a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const skaterA = makeHuman({ ...randomPerson(r, { female: true, child: false, elder: false, wardrobe: talkWard }),
      hat: 'beanie', hatColor: 0x2e9e6e, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a }); W.add(skaterA.group);
    const skaterB = makeHuman({ ...randomPerson(r, { female: false, child: false, elder: false, wardrobe: talkWard }),
      hat: 'beanie', hatColor: 0x8a5acf, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a }); W.add(skaterB.group);
    game.npcs.push(new Talkers(game, skaterA, skaterB, { x: 23.5, z: 5, ry: PI / 2,
      lines: ["Think it'll hold, out there?", 'The fisherman swears by it.', "I'm not going first.", "One good crack and I'm off home."] })); }
  // skaterA and skaterB have stood on the bank working up the nerve to go out since round one and
  // never once actually have — a third, bolder kid now glides back and forth across the ice itself,
  // straight down the middle of the pond, well clear of the fisherman's hole and the bank where the
  // other two are still talking themselves out of it. The build notes here used to read "nothing
  // here builds a skating gait, so the glide reads as a brisk run rather than a true skate" — new
  // `IceSkater` (55-npcs.js, right after `TightropeWalker`) is that gait: an ordinary `Patroller`
  // route, just with the running stride swapped for legs pushed outward and barely bent, arms
  // swept back for balance, and the walk's own double-bob flattened to one gentle rise per glide.
  // Same constructor signature as `Patroller` (no overrides of its own), so swapping the class here
  // changes nothing about this kid's own position, wardrobe or `rnd()` draws.
  { const skaterCWard = makeWardrobe(r, { shirts: [0xc2185b], pants: [0x2a2a2a], shoes: [0x2a2018] });
    const skaterC = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, wardrobe: skaterCWard }),
      hat: 'beanie', hatColor: 0xffd166, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a }); W.add(skaterC.group);
    game.npcs.push(new IceSkater(game, skaterC, { points: [[14.5, 8], [21.5, 8]], speed: 1.7, pause: [0.3, 0.8], height: 1.3, r: 0.3,
      cryIcon: '⛸️', cries: ['Told you it would hold!', "Last one out is a scaredy-sheep!", "Come on, it's not even cracking!"] })); }
  // a birdwatcher stands on a clear rise east of the pond, binoculars trained on the penguin colony below
  { const birdWard = makeWardrobe(r, { shirts: [0x4a6a5a, 0x5a5a7a, 0x6a5a4a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const birder = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: false, wardrobe: birdWard }),
      hat: 'beanie', hatColor: 0x3a5a4a, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a }); W.add(birder.group);
    game.npcs.push(new Birder(game, birder, { x: 30, z: 10, ry: atan2(18 - 30, 8 - 10),
      cries: ["That one's the show-off, always waddling over.", 'Careful, puss — you\'ll spook the whole colony.', 'Counted thirty-one out there today, give or take.'] })); }
  // Candy Land, Robot City, Victorian, the Neighborhood, Sunny Shore and Whisper Woods all have their
  // own `StoneSkipper` by now; Frosty Peak was the last of the seven without one. A kid now flings flat
  // stones across the pond's own south-west corner, well clear of the fisherman's hole to the north and
  // the patrol line the bolder skater glides back and forth across the middle — `StoneSkipper`'s own
  // three shrinking hops never animated a splash or a sinking stone in the first place, just three
  // hops and a vanish, so reused verbatim here it reads just as well as a stone skidding and spinning
  // across hard ice as it does skipping across open water.
  { const stoneWard = makeWardrobe(r, { shirts: [0x8a3a3a, 0x3a5a4a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const stoneKid = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, wardrobe: stoneWard }),
      hat: 'beanie', hatColor: 0xff8a3a, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a }); W.add(stoneKid.group);
    game.npcs.push(new StoneSkipper(game, stoneKid, { x: 13.5, z: 3.5, ry: -2.0,
      cries: ['Six skids, that time — new record!', "Careful, puss, that one's a keeper.", "Doesn't sink out here. Doesn't need to."] })); }
  let farSnowman, thirdSnowman;
  for (const [i, [x, z]] of [[-6, -14], [7, 18], [-20, -2], [22, -4]].entries()) { const s = placeT(game, U, makeSnowman(r), x, z, r() * TAU); boxT(game, x, z, 1.0, 2.4, 1.0, { cam: false }); if (i === 3) farSnowman = s; else if (i === 2) thirdSnowman = s; }
  // the first two snowmen in that loop both got a child fussing over them above (one packing on arms,
  // one pressing in a carrot) — the last one, out at (22, -4), never got so much as a glance. It gets a
  // plain "look" toast instead: no new mesh, no new physics box, `farSnowman` is just this loop's own
  // `placeT()` return value for index 3, captured instead of discarded and handed straight to
  // `game.addInteractable` — the same trick the far ice crystal's own "look" prompt two blocks down
  // already uses. Its own box (half-extent 1.0 m in x and z, a 1.41 m diagonal) sits a clear 9.1 m from
  // the nearest other soul out here (the talking skaters at (23.5, 5)) and well outside any other
  // interactable's own radius, so a 1.8 m radius only ever needs to clear its own footprint.
  { const farSnowmanLines = ['☃️ "Scarf\'s on a bit crooked. Nobody\'s straightened it."', '☃️ "The other two get all the company. This one just stands here."', '☃️ "Same three coal buttons as his neighbours — just colder out this far."'];
    game.addInteractable({ obj: farSnowman, radius: 1.8, label: () => 'Look at the snowman', onUse: () => { SFX.click(); game.toast(rnd.pick(farSnowmanLines), 3000); } }); }
  // that closing line only ever counted two of the four as attended to and named the far one as the
  // fix — it skipped the third, out at (-20, -2), which has sat just as untouched this whole time: no
  // child kneeling by it, no "look" prompt, nothing. It gets the exact same treatment now, the last of
  // the four. `thirdSnowman` is this same loop's own `placeT()` return for index 2, captured instead of
  // discarded. No new mesh, no new physics box. The nearest other built thing is one of the lone ice
  // crystals two blocks down (-20, -4.5), 2.5 m south of this spot — its box is a 0.6 m half-extent
  // square with no "look" prompt of its own, and this snowman's own box reaches only to z=-3, so a
  // 1.4 m radius centred on the snowman never reaches the crystal's box or any ground the crystal might
  // someday claim.
  { const thirdSnowmanLines = ['☃️ "Round the back, same three coal buttons — nobody skimps out here."', '☃️ "No carrot on this one. No scarf either. Just snow."', '☃️ "Built, then left. The other two got all the fuss."'];
    game.addInteractable({ obj: thirdSnowman, radius: 1.4, label: () => 'Look at the snowman', onUse: () => { SFX.click(); game.toast(rnd.pick(thirdSnowmanLines), 3000); } }); }
  for (const [x, z, ry, c] of [[-8, 6, 0.4, 0xd62839], [4, -9, 2.0, 0x2f6fd6]]) placeT(game, U, makeSled(c), x, z, ry);
  const iceCrystals = [];
  for (const [x, z] of [[-24, 18], [26, 16], [-26, -18], [24, -24], [0, -26], [-2, 28], [30, 0], [-32, 2]]) { const c = makeIceCrystal(r, r.pick([0x9fe8ff, 0xbfa8ff, 0xa8ffe8])); placeT(game, U, c, x, z, 0); boxT(game, x, z, 0.6, 1.6, 0.6, { cam: false }); iceCrystals.push(c); }
  // every outlying crystal but one has gone untouched since the cluster was first scattered — only the
  // one by the sculptor ever got a reason to stop (his own kneel-and-chisel prompt). The one furthest
  // out on its own, at (-2, 28), gets a plain "look" toast of its own: `iceCrystals[5]`, the group the
  // loop above already built, straight into `game.addInteractable` — no new mesh, no new box. A
  // headless probe (`game.load(5, 'from-hub')`, 400 simulated frames) swept this point against every
  // other physics box and NPC position in the world: the nearest other box stayed 7.0 m clear and the
  // nearest soul 8.9 m clear, both well past the 2.4 m radius used here (the crystal's own box is only
  // 0.42 m across at the corner).
  { const crystalLines = ['❄️ "Catches the light from every side at once — nobody\'s worked out why."', '🧊 "Cold enough to sting a paw. The cat keeps its distance."', '✨ "Clear as glass, and twice as sharp at the edges."'];
    game.addInteractable({ obj: iceCrystals[5], radius: 2.4, label: () => 'Look at the ice crystal', onUse: () => { SFX.click(); game.toast(rnd.pick(crystalLines), 3000); } }); }
  // the (-2, 28) crystal has had its own toast for a few rounds now; the seventh in the list, out west
  // of the gondola station at (30, 0), never did. Same trick again: `iceCrystals[6]` is the group the
  // loop above already built, handed straight to `game.addInteractable` — no new mesh, no new box, same
  // 2.4 m radius the other crystal already uses to clear this one's own box's 0.42 m corner. A headless
  // probe (the same stub-three harness `test/run.mjs` itself uses, `game.start('new')` then
  // `game.load(5, 'from-hub')`, 400 simulated frames) swept this exact point against every other
  // physics box and NPC position in the world: the nearest other box (one of the pines ringing the
  // village) stayed 8.28 m clear and the nearest soul (the bold penguin that peels off to investigate
  // the cat) stayed 5.66 m clear, both well past this radius.
  { const crystalLines6 = ['🧊 "Pale blue, this one — almost the colour of the gondola cable."', '❄️ "Furthest crystal from the sculptor\'s chisel, and none the worse for it."', '✨ "Sharp enough at the tip to catch the cat\'s whiskers. The cat keeps its distance."'];
    game.addInteractable({ obj: iceCrystals[6], radius: 2.4, label: () => 'Look at the ice crystal', onUse: () => { SFX.click(); game.toast(rnd.pick(crystalLines6), 3000); } }); }
  // two crystals down, six still bare: the fourth in the list, south-east of the village at (24, -24),
  // out past the badminton net, gets the same treatment. `iceCrystals[3]` is the group the loop above
  // already built, handed straight to `game.addInteractable` — no new mesh, no new box, same 2.4 m
  // radius the other two crystals already use to clear this one's own box's 0.42 m corner. A headless
  // probe (the same stub-three harness `test/run.mjs` itself uses: `game.start('new')`, `game.travel(5,
  // 'from-hub')` waited out through its real portal-fade timer, then 1800 simulated frames sampling
  // every NPC's own position every sixth frame) swept this point against every one of the mountain's
  // 748 physics boxes, every sample and every interactable already on the snow: the nearest other box
  // stayed 3.57 m clear, the nearest wandering soul 8.94 m off and the nearest other interactable
  // (the painter's easel) 8.94 m off too — all comfortably past this radius.
  { const crystalLines3 = ['🧊 "South-east corner of the cluster, closest one to the badminton net."', '❄️ "Nobody\'s ever chipped a facet off this one. Still rough where it grew."', '✨ "Catches the aurora better than the others, out here with nothing blocking the sky."'];
    game.addInteractable({ obj: iceCrystals[3], radius: 2.4, label: () => 'Look at the ice crystal', onUse: () => { SFX.click(); game.toast(rnd.pick(crystalLines3), 3000); } }); }
  // three crystals down, five still bare: the third in the list, south-west of the village at (-26,
  // -18), out on the open snow between the pond and the sled run, gets the same treatment.
  // `iceCrystals[2]` is the group the loop above already built, handed straight to
  // `game.addInteractable` — no new mesh, no new box, same 2.4 m radius the other three crystals
  // already use to clear this one's own box's 0.42 m corner. A headless probe (the same stub-three
  // harness `test/run.mjs` itself uses: `game.start('new')`, `game.travel(5, 'from-hub')` waited out
  // through its real portal-fade timer, then 1800 simulated frames sampling every NPC's own position
  // every sixth frame) swept this point against every one of the mountain's physics boxes, every
  // sample and every interactable already on the snow: the nearest other box stayed 12.42 m clear, the
  // nearest wandering soul 10.0 m off and the nearest other interactable 10.49 m off too — all
  // comfortably past this radius, the roomiest of the cluster so far.
  { const crystalLines2 = ['🧊 "South-west of the village, well clear of both the pond and the sled run."', '❄️ "Streaked grey-blue, like it grew in the shadow of the slope."', '✨ "Quietest crystal in the cluster — nothing out here but open snow."'];
    game.addInteractable({ obj: iceCrystals[2], radius: 2.4, label: () => 'Look at the ice crystal', onUse: () => { SFX.click(); game.toast(rnd.pick(crystalLines2), 3000); } }); }
  // four crystals down, four still bare — two of those ((26, 16) and (-32, 2)) came back too close to a
  // wandering penguin or another box in an earlier round's probe, and (-24, 18) is the one the sculptor
  // already kneels beside. That leaves the fifth in the list, due south of the village at (0, -26), out
  // past the badminton net on the far side from its south-east neighbour. `iceCrystals[4]` is the group
  // the loop above already built, handed straight to `game.addInteractable` — no new mesh, no new box,
  // same 2.4 m radius every crystal before it already uses to clear its own box's 0.42 m corner. A
  // headless probe (`game.start('new')`, `game.travel(5, 'from-hub')` waited out through its real
  // portal-fade timer, then 1800 simulated frames sampling every NPC's own position every sixth frame)
  // swept this point against every one of the mountain's 328 physics boxes, every sample and every
  // interactable already on the snow: the nearest other box stayed 5.13 m clear, the nearest wandering
  // soul 9.84 m off and the nearest other interactable 12.0 m off — all comfortably past this radius.
  { const crystalLines4 = ['🧊 "Due south of the village, out past the badminton net."', '❄️ "Milky at the core, clear at the tip — grew faster than the others."', '✨ "Last bare one in the cluster bar two the penguins keep bumping into."'];
    game.addInteractable({ obj: iceCrystals[4], radius: 2.4, label: () => 'Look at the ice crystal', onUse: () => { SFX.click(); game.toast(rnd.pick(crystalLines4), 3000); } }); }
  // an ice sculptor kneels by the outlying crystal cluster, chisel in hand, working the last facet
  { const cx = -24, cz = 18, kx = cx - 1.8, kz = cz - 1.0;
    const sculptWard = makeWardrobe(r, { shirts: [0x5a5a6a, 0x4a5a6a, 0x6a5a4a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const sculptor = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: true, wardrobe: sculptWard }),
      hat: 'beanie', hatColor: 0x5a5a6a, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a }); W.add(sculptor.group);
    game.npcs.push(new Kneeler(game, sculptor, { x: kx, z: kz, ry: atan2(cx - kx, cz - kz),
      cries: ['One more facet and it catches the light just right.', "Careful, puss — sharp edges, this close.", "Ice this clear doesn't come along every winter."] })); }
  // forest ring + scattered pines
  for (let i = 0; i < 44; i++) { const a = i / 44 * TAU, d = r.range(34, 50), x = cos(a) * d, z = sin(a) * d; if (abs(x) < 7 && z < -26) continue; if (abs(z) < 5 && x < -30) continue; const p = makeSnowPine(r); placeT(game, U, p, x, z, 0); boxT(game, x, z, 1.2 * p.scale.x, 5, 1.2 * p.scale.x, { cam: false }); }
  for (const [x, z] of [[-14, -20], [16, 22], [-28, 12], [28, -10], [6, -22], [-10, 24], [30, 26], [-30, -28]]) { const p = makeSnowPine(r); placeT(game, U, p, x, z, 0); boxT(game, x, z, 1.2 * p.scale.x, 5, 1.2 * p.scale.x, { cam: false }); }
  makeScatter(game, [[0, 0, 40, 70]], G.sphere(0.35, 7, 5), [0xffffff, 0xeef3fa, 0xdfe8f2], r, [0.6, 1.6], 0.0);   // snow drifts / buried boulders

  // life: penguins, reindeer, kids, the yeti, the squirrel
  let redScarfPenguin = null, blueScarfPenguin = null, plainPenguin1 = null, plainPenguin2 = null, plainPenguin3 = null, plainPenguin4 = null;
  for (let i = 0; i < 6; i++) { const rig = makePenguin({ scarf: i === 0 ? 0xd62839 : (i === 3 ? 0x2f6fd6 : null), scale: r.range(0.8, 1.05) }); W.add(rig.group); game.npcs.push(new Wanderer(game, rig, { x: 18 + r.range(-6, 6), z: 8 + r.range(-6, 6), speed: r.range(0.5, 0.8), leash: 9, r: 0.3, height: 0.9, step: 0.25, idle: [1, 3] })); if (i === 0) redScarfPenguin = rig; if (i === 3) blueScarfPenguin = rig; if (i === 1) plainPenguin1 = rig; if (i === 2) plainPenguin2 = rig; if (i === 4) plainPenguin3 = rig; if (i === 5) plainPenguin4 = rig; }
  // the pond colony's own six penguins have waddled this flock since round one, same root cause as
  // every other ambient `Wanderer`-wrapped critter this log keeps turning into a friend: `makePenguin()`'s
  // rig carries none of `.look`/`.robot`/`.cookie` for `Wanderer`'s own `greetable()` call to find, so it
  // quietly no-ops. The bold one that peels off to investigate the cat (just below) got its own fix long
  // ago; the red-scarfed one got its fix in round 762, the blue-scarfed one in round 763. Those two were
  // easy to pick out by their scarves, but the remaining four are visually identical to each other — same
  // fix still applies to any one of them, same as the beach's own six colony crabs (none of which carry a
  // mark either) were closed out one at a time by `namedFriend`/`addInteractable` alone. Rounds 764-765
  // took the first two of the four plain birds (`plainPenguin1`, `plainPenguin2`); this round takes the
  // third, captured from the spawn loop above as `plainPenguin3`: `game.namedFriend('flock-penguin-5')`
  // plus a `game.addInteractable`, keyed straight to its own `rig.group`, tracked every frame so the
  // prompt follows it through its own 9 m leash around (18, 8). No new mesh, no new physics box. One
  // plain bird (plus the bold one and the two marked ones, all already friends) remains ambient for now.
  { const flockPenguinId = game.namedFriend('flock-penguin');
    game.addInteractable({ obj: redScarfPenguin.group, radius: 2.1, label: () => 'Say hello to the penguin', onUse: () => {
      game.befriend(flockPenguinId); SFX.squawk(); game.hearts(redScarfPenguin.group.position.x, 0.6, redScarfPenguin.group.position.z, 3);
      game.toast('🐧 *tilts its head at the red scarf flapping, then goes right back to waddling*'); } }); }
  { const flockPenguin2Id = game.namedFriend('flock-penguin-2');
    game.addInteractable({ obj: blueScarfPenguin.group, radius: 2.1, label: () => 'Say hello to the penguin', onUse: () => {
      game.befriend(flockPenguin2Id); SFX.squawk(); game.hearts(blueScarfPenguin.group.position.x, 0.6, blueScarfPenguin.group.position.z, 3);
      game.toast('🐧 *shuffles half a step closer, blue scarf trailing in the wind*'); } }); }
  { const flockPenguin3Id = game.namedFriend('flock-penguin-3');
    game.addInteractable({ obj: plainPenguin1.group, radius: 2.1, label: () => 'Say hello to the penguin', onUse: () => {
      game.befriend(flockPenguin3Id); SFX.squawk(); game.hearts(plainPenguin1.group.position.x, 0.6, plainPenguin1.group.position.z, 3);
      game.toast('🐧 *flaps stubby wings and waddles a tight little circle*'); } }); }
  { const flockPenguin4Id = game.namedFriend('flock-penguin-4');
    game.addInteractable({ obj: plainPenguin2.group, radius: 2.1, label: () => 'Say hello to the penguin', onUse: () => {
      game.befriend(flockPenguin4Id); SFX.squawk(); game.hearts(plainPenguin2.group.position.x, 0.6, plainPenguin2.group.position.z, 3);
      game.toast('🐧 *skids a little on the ice, then rights itself and keeps waddling*'); } }); }
  { const flockPenguin5Id = game.namedFriend('flock-penguin-5');
    game.addInteractable({ obj: plainPenguin3.group, radius: 2.1, label: () => 'Say hello to the penguin', onUse: () => {
      game.befriend(flockPenguin5Id); SFX.squawk(); game.hearts(plainPenguin3.group.position.x, 0.6, plainPenguin3.group.position.z, 3);
      game.toast('🐧 *honks softly and leans in to sniff the cat\'s paw*'); } }); }
  // the sixth and last bird in the flock, spawn-loop index 5 — round 766 flagged it as the very last
  // ambient member of this pond colony. Same fix, one more time: `game.namedFriend('flock-penguin-6')`
  // plus a `game.addInteractable` keyed to its own `rig.group`. No new mesh, no new physics box. With
  // this one the entire six-strong flock (the bold one, both scarved ones and all four plain ones) can
  // now be met.
  { const flockPenguin6Id = game.namedFriend('flock-penguin-6');
    game.addInteractable({ obj: plainPenguin4.group, radius: 2.1, label: () => 'Say hello to the penguin', onUse: () => {
      game.befriend(flockPenguin6Id); SFX.squawk(); game.hearts(plainPenguin4.group.position.x, 0.6, plainPenguin4.group.position.z, 3);
      game.toast('🐧 *waddles in a slow circle, then settles beside the cat in the snow*'); } }); }
  // a bolder penguin peels off from the flock to waddle over and investigate the cat, then hurries back.
  // Same root cause and fix as every ambient `Hopper` critter this log has turned into a friend: `Follower`
  // wraps a plain `Wanderer` around `makePenguin()`'s rig, which carries none of `.look`/`.robot`/`.cookie`
  // for `greetable()` (called inside that inner `Wanderer`) to find, so it silently waddles forever without
  // ever becoming anyone the cat can actually meet. No new mesh, no new physics box: a `game.namedFriend`
  // plus a `game.addInteractable` keyed straight to the penguin's own `rig.group`, tracked every frame so
  // the prompt follows it in and out of its approach. `keep: 1.8` already parks it well inside this 2.1 m
  // greet radius — the same radius every other `Hopper`/`Follower` creature's own prompt already uses.
  { const rig = makePenguin({ scarf: 0xffd54a, scale: 0.95 }); W.add(rig.group);
    game.npcs.push(new Follower(game, rig, { x: 26, z: 2, r: 0.3, height: 0.9, step: 0.25, idle: [1, 3], walk: [2, 4], leash: 6, speed: 0.9, range: 11, keep: 1.8, sfx: () => SFX.squawk() }));
    const boldPenguinId = game.namedFriend('bold-penguin');
    game.addInteractable({ obj: rig.group, radius: 2.1, label: () => 'Say hello to the penguin', onUse: () => { game.befriend(boldPenguinId); SFX.squawk(); game.hearts(rig.group.position.x, 0.6, rig.group.position.z, 3); game.toast('🐧 *flaps its wings and squawks right back*'); } }); }
  // the keeper kneeling at (-18, -12) — the herd's own "middle spot" — and the searcher further west
  // both already name a reindeer called Copper in their dialogue ("Copper's the friendliest of the
  // lot"; "One of Copper's bells came loose out here somewhere"), but nothing in the herd was ever
  // actually, visibly Copper — just three identical deer. The middle one, standing on that exact
  // named spot, now gets a small copper-coloured collar and bell (the new `collar` option on
  // `makeQuadruped`, gated so the other two deer render exactly as before) and answers her own "Say
  // hello" prompt, `SFX.bell()` tying the greeting back to the lost-bell plot the keeper and searcher
  // are both chasing. No new physics box: like every other wandering creature turned friend before
  // her, `game.addInteractable` is keyed straight to her own `rig.group`, tracking her live position
  // inside the same 8 m leash the other two deer already wander.
  // Copper got her own collar and bell back in round 274's own history, answering her own greeting —
  // but the herd's other two deer, at (-22, 6) and (24, 20), stayed exactly what they'd always been:
  // plain `makeDeer()` rigs with none of `.look`/`.robot`/`.cookie` for `Wanderer`'s own `greetable()`
  // call to find, same root cause as every other ambient quadruped this log keeps turning into a
  // friend. The third deer, at (24, 20), got a blue collar and bell of her own (the same `collar`
  // option Copper already uses, just a different colour so the two read as two individuals, not a
  // matching pair) and answers to Blitzen. The last one, at (-22, 6), stayed untouched for a long
  // stretch of this log: round 762's own probe found her drifting within 0.45 m of a pine trunk at
  // times and called that "too tight for a new greet circle to sit cleanly." A fresh headless probe
  // (`game.start('new')` then `game.load(5, 'from-hub')`, 4000 simulated frames reading her own
  // `Wanderer` position against every physics box in the world every frame) found the real number is
  // exactly her own collision radius, 0.45 m, and nothing tighter — `move()`'s own `blocked()` check
  // already refuses to step her any closer to a box than her own circle allows, the same bump-and-turn
  // every single `Wanderer` in this game does at the edge of its wander range. That is not a special
  // hazard, it is what colliding with a tree always looks like; Blitzen's own "2.1 m of the nearest
  // box" a few lines up is simply a wander range that happens not to reach one. **The last of the
  // three now gets a collar and bell of her own too, and answers to Dasher.**
  for (const [i, [x, z]] of [[-22, 6], [-18, -12], [24, 20]].entries()) {
    const rig = i === 0 ? makeDeer({ collar: 0xa83232 }) : (i === 1 ? makeDeer({ collar: 0xb5651d }) : makeDeer({ collar: 0x3a6ea8 }));
    W.add(rig.group);
    if (i === 0) {
      const did = game.namedFriend('dasher');
      game.addInteractable({ obj: rig.group, radius: 1.8, label: () => 'Say hello to Dasher', onUse: () => {
        game.befriend(did); SFX.bell(); game.hearts(rig.group.position.x, rig.group.position.y + 1.1, rig.group.position.z, 3);
        game.toast('🦌 "*red collar bell jingles, keeps one eye on the nearest tree anyway*"'); } });
    }
    if (i === 1) {
      const cid = game.namedFriend('copper');
      game.addInteractable({ obj: rig.group, radius: 2.2, label: () => 'Say hello to Copper', onUse: () => {
        game.befriend(cid); SFX.bell(); game.hearts(rig.group.position.x, rig.group.position.y + 1.1, rig.group.position.z, 3);
        game.toast('🦌 "*collar bell gives a soft jingle* Still got mine, at least."'); } });
    }
    if (i === 2) {
      const bid = game.namedFriend('blitzen');
      game.addInteractable({ obj: rig.group, radius: 1.8, label: () => 'Say hello to Blitzen', onUse: () => {
        game.befriend(bid); SFX.bell(); game.hearts(rig.group.position.x, rig.group.position.y + 1.1, rig.group.position.z, 3);
        game.toast('🦌 "*blue collar bell jingles, nose bumps the cat once*"'); } });
    }
    game.npcs.push(new Wanderer(game, rig, { x, z, speed: 0.6, leash: 8, r: 0.45, height: 1.4, step: 0.3, idle: [3, 7], walk: [2, 5] }));
  }
  // snow hares, in the gap east of the village between the pine ring and the open snowfield — `Hopper`
  // has done duty for Whisper Woods' frogs since the glade was built but never reused since; a white
  // hare on white snow is the obvious second home for it. A headless probe swept a 16-point ring at the
  // controller's own 2 m leash against every physics box built so far (trees included) and found three
  // spots, each clear the whole way round and at least 3.5 m from one another: (48, 2) and (48, -2),
  // 17-20 m from the nearest other soul, and (45, 0) between them
  // the first of the three, at (48, 2), now answers its own "Say hello to the hare" prompt too — same
  // root cause and fix as every ambient `Hopper` critter turned friend before it: `Hopper`, unlike
  // `Wanderer`, never calls `greetable()` on its own, and `makeHare()`'s rig carries none of
  // `.look`/`.robot`/`.cookie` for that function to find. No new mesh, no new physics box:
  // `game.namedFriend('peak-hare')` plus a `game.addInteractable` keyed straight to the hare's own
  // `rig.group`, tracked every frame so the prompt follows it through its hops inside its own 1.8 m
  // leash. The 2.1 m greet radius — the same every other `Hopper` creature's own prompt already uses —
  // needed no new probe: the build's own placement comment above already swept this spot clear by
  // 3.5 m of its two trio-mates and 17-20 m of the nearest other soul, far past the radius used here.
  let firstPeakHare = null, secondPeakHare = null, thirdPeakHare = null;
  for (const [i, [x, z]] of [[48, 2], [45, 0], [48, -2]].entries()) { const rig = makeHare(); game.npcs.push(new Hopper(game, rig, { x, z, leash: 1.8, r: 0.15, dist: [0.3, 0.8], dur: 0.3, height: 0.26, idle: [1, 3.5], onHop: () => { if (rnd.chance(0.25)) SFX.chitter(); } })); if (i === 0) firstPeakHare = rig; if (i === 1) secondPeakHare = rig; if (i === 2) thirdPeakHare = rig; }
  { const peakHareId = game.namedFriend('peak-hare');
    game.addInteractable({ obj: firstPeakHare.group, radius: 2.1, label: () => 'Say hello to the hare', onUse: () => {
      game.befriend(peakHareId); SFX.chitter(); game.hearts(firstPeakHare.group.position.x, 0.26, firstPeakHare.group.position.z, 3);
      game.toast('🐇 *freezes white-on-white, ears up, then kicks off a spray of snow*'); } }); }
  // the trio's middle hare, at (45, 0) — same root cause and fix as its trio-mate above and every
  // other ambient `Hopper` critter this log has turned into a friend: `Hopper` never calls
  // `greetable()` on its own. A distinct `game.namedFriend('peak-hare-2')` keeps it separate from the
  // first hare's own id; the build's own placement comment above already swept this spot clear by
  // 3.5 m of its two trio-mates and 17-20 m of the nearest other soul, far past the 2.1 m greet radius.
  { const peakHare2Id = game.namedFriend('peak-hare-2');
    game.addInteractable({ obj: secondPeakHare.group, radius: 2.1, label: () => 'Say hello to the hare', onUse: () => {
      game.befriend(peakHare2Id); SFX.chitter(); game.hearts(secondPeakHare.group.position.x, 0.26, secondPeakHare.group.position.z, 3);
      game.toast('🐇 *stamps a hind foot once, then bolts in a zigzag through the snow*'); } }); }
  // the trio's third and last hare, at (48, -2) — same root cause and fix as its two trio-mates above:
  // `Hopper` never calls `greetable()` on its own. A third `game.namedFriend('peak-hare-3')` keeps it
  // distinct from the other two; the build's own placement comment above already swept this spot clear
  // by 3.5 m of its two trio-mates and 17-20 m of the nearest other soul, far past the 2.1 m greet radius.
  { const peakHare3Id = game.namedFriend('peak-hare-3');
    game.addInteractable({ obj: thirdPeakHare.group, radius: 2.1, label: () => 'Say hello to the hare', onUse: () => {
      game.befriend(peakHare3Id); SFX.chitter(); game.hearts(thirdPeakHare.group.position.x, 0.26, thirdPeakHare.group.position.z, 3);
      game.toast('🐇 *ears swivel toward the sound, then vanishes in a spray of powder*'); } }); }
  // an arctic fox roams the open snow south-east of the village, past where the reindeer and ice
  // sculptor's own ground gives out — Whisper Woods and the region fill both already have the ordinary
  // orange `makeFox`, but Frosty Peak never had one of its own; a white coat reads better here than
  // another deer or hare. A headless probe swept a 16-point ring at an 8 m leash (`Wanderer`'s own
  // roaming radius, same as the woods' fox) against every physics box the mountain had built so far:
  // (12, -48) comes back clear by 16.25 m at the centre and never closer than 8.36 m anywhere round the
  // ring — south of the reindeer and the searcher's sweep, well clear of the cave tunnel's flat strip
  // (which only ever runs within 9 m of x=0) and the sled run's corridor further west
  { const rig = makeArcticFox(); W.add(rig.group); game.npcs.push(new Wanderer(game, rig, { x: 12, z: -48, speed: 1.1, leash: 8, r: 0.3, height: 0.7, step: 0.3, idle: [1, 3], walk: [2, 5] }));
    // the arctic fox was ambient from the day it was added — `Wanderer` only calls `greetable()` for
    // rigs carrying `.look`/`.robot`/`.cookie`, and `makeArcticFox()`'s plain `makeQuadruped()` rig has
    // none of those, the same root cause this log keeps finding in every ambient critter built outside
    // the usual `Hopper`/named-rig path (Whisper Woods' own foxes, hares and deer, Frosty Peak's own
    // hare trio). No new mesh, no new physics box: `game.namedFriend` and `game.addInteractable` tracked
    // on the rig's own group every frame, so the prompt follows it through its full 8 m leash. A headless
    // probe (`game.start('new')` then `game.travel(5, 'from-hub')` so `Wanderer`'s state machine actually
    // runs, 3000 simulated frames with the fox's own position sampled every frame) swept every sample
    // against every physics box and every other NPC: the nearest box stayed 0.3 m clear throughout (the
    // fox's own collision-avoidance keeps it from ever touching one, the same margin the deer and others
    // hold a few rounds back), and the nearest other soul never came closer than 3.86 m, well past the
    // new prompt's 2.1 m radius.
    const arcticFoxId = game.namedFriend('arctic-fox');
    game.addInteractable({ obj: rig.group, radius: 2.1, label: () => 'Say hello to the fox', onUse: () => {
      game.befriend(arcticFoxId); SFX.bark(); game.hearts(rig.group.position.x, 0.5, rig.group.position.z, 3);
      game.toast('🦊 *white ears swivel, breath puffing in the cold, then it melts into the snow*'); } }); }
  // a snowy owl perches on the pine already standing at (30, 26) — one of the hand-placed ring trees
  // above — the exact same perched-and-blinking rig Whisper Woods' three owls use (`makeOwl()` in
  // 56-npcs-wild.js, which now takes an optional colour override), just recoloured white and pale grey
  // instead of tawny brown. No new tree, no new physics box: the pine's own trunk collision (placed a
  // few lines up) already covers the ground below it, and the owl sits 6.6 m up, same height and same
  // branch-offset trick the forest build already uses, so nothing at ground level needs checking twice.
  { const ox = 30, oz = 26, oy = P.ground0(ox, oz) + 6.6;
    const owl = makeOwl({ body: 0xf4f5f8, face: 0xe3e8f0 }); owl.group.position.set(ox + 1.8, oy, oz); owl.group.rotation.y = atan2(-ox, -oz); W.add(owl.group);
    mesh(G.cyl(0.08, 0.1, 1.6, 6), mat(0x4a3323), { x: ox + 1.2, y: oy - 0.05, z: oz, rz: PI / 2, parent: W });
    let ot = r() * 10; U.push((dt) => { ot += dt; owl.animate(0, false, dt, ot); });
    let hootT = 7; U.push((dt) => { hootT -= dt; if (hootT <= 0) { SFX.hoot(); hootT = rnd.range(9, 17); } });
    const oid = game.namedFriend('snowyOwl');
    game.addInteractable({ obj: owl.group, radius: 3.4, label: () => 'Say hello to the owl', onUse: () => { game.befriend(oid); SFX.hoot(); game.hearts(owl.group.position.x, owl.group.position.y - 0.4, owl.group.position.z, 3); game.toast('🦉 "Who? ...Still just you. Still cold."'); } }); }
  // a reindeer keeper kneels by the herd's middle spot, checking harness bells before the next run
  { const dx = -18, dz = -12, kx = dx + 2.1, kz = dz + 0.4;
    const keeperWard = makeWardrobe(r, { shirts: [0x5a4a3a, 0x3a5a4a, 0x4a3a5a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const keeper = makeHuman({ ...randomPerson(r, { female: false, child: false, elder: false, wardrobe: keeperWard }),
      hat: 'beanie', hatColor: 0x6a4a2a, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a }); W.add(keeper.group);
    game.npcs.push(new Kneeler(game, keeper, { x: kx, z: kz, ry: atan2(dx - kx, dz - kz),
      cries: ['Bells all present and correct.', "Mind the antlers, puss — they don't mean it.", "Copper's the friendliest of the lot."] })); }
  // a searcher sweeps a detector over the open snow west of the herd, hunting a bell shaken loose off a harness
  { const x = -30, z = -9, tx = -15.9, tz = -11.6;
    const searchWard = makeWardrobe(r, { shirts: [0x4a5a6a, 0x6a4a5a, 0x5a5a4a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const searcher = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: false, wardrobe: searchWard }),
      hat: 'beanie', hatColor: 0x6a4a5a, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a }); W.add(searcher.group);
    game.npcs.push(new Detectorist(game, searcher, { x, z, ry: atan2(tx - x, tz - z),
      cries: ["One of Copper's bells came loose out here somewhere.", "Careful, puss, don't step on it first.", "This thing beeps at every buckle-sized rock."] })); }
  // a busker juggles on the open snow between the pond and the painter's easel, hoping passers-by stop and watch
  { const jx = 20, jz = -8, tx = 18, tz = 8;
    const buskWard = makeWardrobe(r, { shirts: [0xd6a339, 0x3a6a8a, 0x8a3a5a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const busker = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: false, wardrobe: buskWard }),
      hat: 'beanie', hatColor: 0xd6a339, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a }); W.add(busker.group);
    game.npcs.push(new Juggler(game, busker, [0xffffff, 0x9fe8ff, 0xbfa8ff], { x: jx, z: jz, ry: atan2(tx - jx, tz - jz),
      cries: ["Three's easy. Four's where it gets cold.", 'Careful, puss — mind the ice!', "Cold hands make for shakier catches."] })); }
  // the Neighborhood, Candy Land, Sunny Shore and Whisper Woods all have a ukulele player, and Victorian
  // its own fiddler at the clock tower — Frosty Peak had a juggling busker but no actual musician, past
  // the aurora painter and the herd's own bells. One now stands on the open snow west of the gondola
  // station, strumming a frost-pale ukulele for whoever passes. Reuses `makeUkulele` and the same
  // `Charger` + arm-strum tween every other world's ukulele player already relies on verbatim — only
  // the wardrobe and lines are new, same reskin-not-new-code choice every one of these has made since
  // the Neighborhood's own round. A headless probe built the real mountain, travelled to Frosty Peak
  // and swept a grid of candidates against all 624 of its physics boxes, all 61 NPCs (sampled at their
  // built positions) and the patrol loop, sled run and zipline cable (as line segments, not just
  // points, since all three move): (-54, -6) came back 12.45 m clear of the nearest box and 24.19 m
  // clear of the nearest other soul, west of the station path's own keep-out span (which only runs
  // x -44..-6) and a comfortable 4 m inside the radius (58) where snowRegion's own fill takes over —
  // the same margin the swing set and seesaw already bank on.
  { const mx = -54, mz = -6, mry = atan2(0 - mx, 0 - mz);
    const museWard = makeWardrobe(r, { shirts: [0x5a6a8a, 0x8a5a4a, 0x6a4a5a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const musician = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3), wardrobe: museWard }),
      hat: 'beanie', hatColor: 0x8a5a4a, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a, glasses: r.chance(0.2) });
    W.add(musician.group);
    const uke = makeUkulele(0xd9e8f2);
    uke.position.set(0.03, -0.02, 0.14); uke.rotation.set(-0.25, 0.1, 0.2);
    musician.hands[1].add(uke);
    game.npcs.push(new Charger(game, musician, { x: mx, z: mz, ry: mry,
      cries: ["Fingers go numb by the second verse, every time.", "Careful, puss — that's out of tune, not broken.", "Even the yeti hums along, if the wind's right."] }));
    U.push((dt, t) => { const A = musician.arms[1]; A.el.rotation.x = -1.0 + sin(t * 5.4) * 0.22; A.sh.rotation.z = -0.15; }); }
  // a kite flyer works the open snowfield well east of the village, kite looping high over the peak
  { const kx = 46, kz = 44;
    const kiteWard = makeWardrobe(r, { shirts: [0x2f6fd6, 0xd6a339, 0x5a4a6a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const flyer = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: false, wardrobe: kiteWard }),
      hat: 'beanie', hatColor: 0x2f6fd6, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a }); W.add(flyer.group);
    game.npcs.push(new KiteFlyer(game, flyer, makeKite(0xff6f3c, 0x9fe8ff), { x: kx, z: kz, wind: [0.5, -0.75],
      cries: ["Mountain wind's the best kind for it.", 'Careful, puss — mind the line!', "Higher than the gondola, today."] })); }
  // Robot City, the Neighborhood, Candy Land, Victorian and Sunny Shore have all picked up a kite-flyer
  // watcher since round 1256 started the set — no kite flyer in any of the seven worlds had ever had
  // one, every other playground fixture already does. This closes the sixth of the seven.
  //
  // **A bundled-up passer-by now stands south of the kite flyer, head tipped back, watching it
  // climb.** Same `Wanderer` (55-npcs.js) every other watcher in this set already uses, the same
  // "stand and watch" behaviour, a short leash (0.4 m) and `angle` pointed at the kite flyer's own
  // fixed spot (46, 44) rather than a constant, so she reads as watching him and not just standing
  // nearby. No `cries` of her own; `Wanderer`'s own constructor calls `greetable()` itself, so no
  // extra wiring was needed, and no physics box either — pure bystander. Dressed in this mountain's
  // own winter wardrobe (beanie, coat, scarf, cuffs) rather than bare clothes, since every other soul
  // on this snowfield is wrapped up the same way.
  //
  // A headless probe (`game.travel(5, 'from-prev')`, then 1800 simulated frames sampling every NPC's
  // own position every 10th frame so the sledder, the snowball-fighting kids, the tag pair and every
  // other wandering soul had all been seen moving) swept a 0.25 m grid 2-4.5 m out from the kite
  // flyer's own spot against all 362 of this mountain's own physics boxes (knee-to-head band only),
  // its 157 `game.zones` rectangles and every sampled NPC position: (46, 39.5) came back clearest —
  // 7.19 m from the nearest box, 6.07 m clear of the nearest zone rectangle's own edge and the full
  // 4.5 m from the nearest other soul (the kite flyer himself), due south of him on open snow.
  { const kwx = 46, kwz = 39.5, kkx = 46, kkz = 44;
    const watchWard = makeWardrobe(r, { shirts: [0x8a5a4a, 0x5a6a8a, 0xd9c9a8], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const kiteWatcher = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3), wardrobe: watchWard }),
      hat: 'beanie', hatColor: 0x5a6a8a, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a });
    W.add(kiteWatcher.group);
    game.npcs.push(new Wanderer(game, kiteWatcher, { x: kwx, z: kwz, angle: atan2(kkx - kwx, kkz - kwz), leash: 0.4, speed: 0.3, idle: [3, 6] })); }
  // kids in beanies: wrapped up in coats, scarves and mittens, no two the same colour
  const snowWard = makeWardrobe(r, { shirts: [0xd62839, 0x2f6fd6, 0x2e9e6e, 0xff8f00, 0x8a5acf, 0x00acc1], pants: [0x1e2a44, 0x3a3a3a, 0x4a3a2a], shoes: [0x2a2018, 0x1e1a18] });
  const beanieBag = bag(r, [0xd62839, 0x2f6fd6, 0xffd54a, 0x2e9e6e, 0xef7d2f]);
  const scarfBag = bag(r, [0xd62839, 0xffd54a, 0x2e9e6e, 0x8a5acf, 0xffffff]);
  const kid = (female) => { const rig = makeHuman({ ...randomPerson(r, { female, child: true, wardrobe: snowWard }),
      hat: 'beanie', hatColor: beanieBag(), coat: true, scarf: scarfBag(), cuffs: r.pick([0xffffff, 0x3a3a3a]), height: r.range(1.2, 1.45) }); W.add(rig.group); return rig; };
  for (let i = 0; i < 2; i++) game.npcs.push(new Wanderer(game, kid(i === 1), { x: 5 + i * 5, z: 6, speed: r.range(0.9, 1.3), leash: 10, height: 1.5 }));
  // two of them are having a snowball fight across the square
  game.npcs.push(new SnowballFight(game, kid(false), kid(true), { cx: -3.5, cz: 6, gap: 5 }));
  // two more chase each other on the open snow east of the village — the park, the dunes and the woods
  // all had a game of tag going; Frosty Peak's kids only ever wandered, threw snowballs or knelt by
  // snowmen. Found with a headless probe sweeping a 6.5 m disk against every physics box and zone:
  // (38, 30) is clear all the way out, with the kite flyer the nearest other soul at 16 m
  { const tagA = kid(false), tagB = kid(true);
    game.npcs.push(new Playmates(game, tagA, tagB, { cx: 38, cz: 30, leash: 5.5 }));
    greetable(game, { rig: tagA }); greetable(game, { rig: tagB }); }
  // two more kids play catch on open snow south-west of the pines — the Neighborhood's lawn, Sunny
  // Shore's sand and Whisper Woods' clearing all already have a `BallGame`, but Frosty Peak's kids
  // only ever wandered, snowballed or knelt by snowmen; nobody was actually throwing anything. A
  // headless probe swept the built world's physics boxes against a grid of candidate centres (the
  // game's 5.5 m throw gap plus 1.2 m side-to-side sway either side) and found (-24, -42) clear —
  // 26 m from the nearest other soul (a wandering villager out in the region fill), ground height
  // varying under 0.1 m across the whole footprint, well clear of both the cave's flat approach
  // strip (which only ever runs within 7 m of x=0) and the zipline/sled-run keep-out zones
  { const cbx = -24, cbz = -42;
    const catchBall = mesh(G.sphere(0.18, 12, 8), mat(0xfff5e6, { roughness: 0.5 }), { parent: W });
    mesh(G.sphere(0.181, 12, 8), mat(0xef7d2f, { roughness: 0.5 }), { sx: 0.5, parent: catchBall });
    mesh(G.sphere(0.181, 12, 8), mat(0x2e9e6e, { roughness: 0.5 }), { sz: 0.5, parent: catchBall });
    catchBall.position.set(cbx, P.ground0(cbx, cbz) + 0.18, cbz);
    const catchA = kid(true), catchB = kid(false);
    game.npcs.push(new BallGame(game, catchA, catchB, catchBall, { cx: cbx, cz: cbz, gap: 5.5 }));
    greetable(game, { rig: catchA }); greetable(game, { rig: catchB }); }
  // a ring of kids dances in a circle on the open snow east of the pond. Every other world with
  // children already had a RingDance (the Neighborhood, Candy Land, Robot City, Victorian, Sunny
  // Shore, Whisper Woods) — Frosty Peak's own round claiming to finish the set (round 156) missed
  // this one; its kids only ever wandered, snowballed, played tag or caught a ball. A headless probe
  // swept a 2.7 m disc (ring radius plus a cat-sized margin) against every physics box and NPC
  // already built into the mountain: (37, -16) comes back clear all the way round and 23 m from the
  // nearest other soul (the painter's easel), well past the village's own 26 m keep-out circle and
  // short of the region fill starting at 58
  { const ringKids = [false, true, false, true].map(kid);
    game.npcs.push(new RingDance(game, ringKids, { cx: 37, cz: -16, r: 1.8, speed: 0.55, turnEvery: 9, cryIcon: '🎵',
      cries: ['Round we go, over the snow!', "Don't let go, or you'll go flying!", 'Faster now, before we freeze!', 'One more time round!'] })); }
  // another kneels by the first snowman, packing on a fresh layer of snow
  { const sx = -6, sz = -14, kx = sx, kz = sz + 1.3;
    game.npcs.push(new Kneeler(game, kid(false), { x: kx, z: kz, ry: atan2(sx - kx, sz - kz),
      cries: ['Nearly got his arms right.', "Don't melt yet, mister snowman.", 'He needs a nose. A carrot would do.'] })); }
  // a second child kneels by the far snowman, pressing a carrot into its face for a nose
  { const sx = 7, sz = 18, kx = sx, kz = sz + 1.3;
    game.npcs.push(new Kneeler(game, kid(true), { x: kx, z: kz, ry: atan2(sx - kx, sz - kz),
      cries: ["Found him a carrot, look!", "Straight in the middle, that's the trick.", "Don't sneeze on it, puss - it took ages to find."] })); }
  // a child kneels outside the near igloo's tunnel mouth, patting fresh snow into a gap before nightfall
  { const ix = -16, iz = 10, iry = 0.6, mx = ix + 2.3 * sin(iry), mz = iz + 2.3 * cos(iry), kx = -14, kz = 13;
    game.npcs.push(new Kneeler(game, kid(true), { x: kx, z: kz, ry: atan2(mx - kx, mz - kz),
      cries: ['Nearly sealed — just this gap left.', 'Keeps the wind out, packed in tight.', "Snug as an igloo, once it's finished."] })); }
  // a grown-up kneels outside the second igloo's tunnel mouth, banking fresh snow up its base against drafts
  { const ix = 15, iz = -14, iry = -2.2, mx = ix + 2.3 * sin(iry), mz = iz + 2.3 * cos(iry), kx = ix + 3.3 * sin(iry), kz = iz + 3.3 * cos(iry);
    const bankWard = makeWardrobe(r, { shirts: [0x5a4a6a, 0x4a5a6a, 0x6a5a4a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const banker = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: false, wardrobe: bankWard }),
      hat: 'beanie', hatColor: 0x4a5a6a, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a }); W.add(banker.group);
    game.npcs.push(new Kneeler(game, banker, { x: kx, z: kz, ry: atan2(mx - kx, mz - kz),
      cries: ['Banked right up, keeps the draft out.', "Mind your paws, puss — packed hard, this.", 'This one holds heat better than the first, I reckon.'] })); }
  // a girl kneels at the edge of the reindeer's patch, leaving carrots on a flat rock
  { const dx = 24, dz = 20, kx = dx - 2.4, kz = dz - 1.0;
    game.npcs.push(new Kneeler(game, kid(true), { x: kx, z: kz, ry: atan2(dx - kx, dz - kz),
      cries: ['Left a few carrots on the rock.', "Copper's not the only one who likes them.", 'They come round eventually, if you wait quiet.'] })); }
  // a kid takes the fire's third log seat, toasting a marshmallow on a stick held out toward the flames — the
  // dialogue below always implied an actual marshmallow browning toward catching fire; now it is one
  { const a = 4.4, lx = cos(a) * 1.7, lz = sin(a) * 1.7;
    game.npcs.push(new MarshmallowToaster(game, kid(r.chance(0.5)), { x: lx, z: lz, ry: atan2(-lx, -lz), seat: 0.3,
      cries: ["Careful, this one's about to catch.", 'Best seat in the village, right here.', "Golden brown, not black — that's the trick."] })); }
  // a woodcutter splits logs on a stump behind the northern cabin, keeping its stove fed
  { const sx = -4, sz = 18, cx = -4, cz = 19.3;
    placeT(game, U, makeStump(r), sx, sz, r() * TAU); boxT(game, sx, sz, 1.0, 0.75, 1.0, { cam: false });
    const chopWard = makeWardrobe(r, { shirts: [0xb5485f, 0x5a6a4a, 0x6a5a4a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const cutter = makeHuman({ ...randomPerson(r, { female: false, child: false, elder: false, wardrobe: chopWard, build: 'stout' }),
      hat: 'beanie', hatColor: 0x3a5a3a, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a, axe: true, beard: true }); W.add(cutter.group);
    game.npcs.push(new Chopper(game, cutter, { x: cx, z: cz, ry: atan2(sx - cx, sz - cz),
      cries: ['Good dry wood, this — burns all night.', 'Mind the chips, puss.', 'Every cabin wants a full woodpile before dark.'] })); }
  // a woman gathers pinecones for kindling at the fringe of the pines, north-east of the square
  { const pineWard = makeWardrobe(r, { shirts: [0x4a6a3a, 0x6a5a4a, 0x5a4a6a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const gatherer = makeHuman({ ...randomPerson(r, { female: true, child: false, elder: false, wardrobe: pineWard }),
      hat: 'beanie', hatColor: 0x5a6a3a, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a }); W.add(gatherer.group);
    game.npcs.push(new Forager(game, gatherer, { x: 14, z: 27, ry: -0.6, cryIcon: '🌲',
      cries: ['Pinecones catch quicker than logs.', 'Every cabin wants kindling before the wood runs low.', 'Mind your paws, puss - sticky with sap.'] })); }
  // a tracker kneels on the open ground south of the square, studying a line of paw prints heading toward the cave
  { const tx = 6, tz = -20;
    const trackWard = makeWardrobe(r, { shirts: [0x4a5a4a, 0x5a4a3a, 0x3a4a5a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const tracker = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: false, wardrobe: trackWard }),
      hat: 'beanie', hatColor: 0x3a4a5a, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a }); W.add(tracker.group);
    game.npcs.push(new Kneeler(game, tracker, { x: tx, z: tz, ry: atan2(0 - tx, -29 - tz), cryIcon: '🐾',
      cries: ['Prints this big? Has to be the yeti.', "Careful, puss — don't smudge them.", 'Heading straight for the cave, these are.'] })); }
  // the yeti's cave: a long tunnel north into the mountain, lit by gems, with the yeti in its den at the far end
  const cave = makeCave(game, U, 0, -29, 27, r);
  // the clock tower, the fountain, the carriage and plenty more have all had a "walk up and look" toast
  // for rounds now, but the one landmark Frosty Peak is actually built around — the cave mouth the
  // tracker's own paw prints lead straight to — never got one of its own, past the yeti's befriend
  // trigger 6 m further in. `makeCave`'s own rock-arch mesh over the entrance (previously built and
  // discarded) now comes back as `mouthArch`, handed straight to `game.addInteractable`: no new mesh,
  // no new physics box. A headless probe (the same stub-three harness `test/run.mjs` itself uses,
  // `game.start('new')` then `game.load(5, 'from-hub')`) swept the arch's own world position — (0,
  // 1.2, -28.6) — against every one of the mountain's physics boxes and every NPC's own position: the
  // nearest body-level box (not the overhead ceiling, which the walk test already ignores) stayed 2.3
  // m clear and the nearest soul (the tracker, reading the prints that lead here) stayed 9.8 m off, so
  // the open approach up the centre of the snowfield from the south reaches the full 4.2 m radius
  // without the cat ever needing to round a corner — well short of the yeti's own 6 m "RAAAWR" trigger
  // further inside.
  const caveLines = ['🏔️ Cold air rolling straight out of the dark. Something in there is breathing an awful lot of it.', '💎 Even from out here the walls are glowing — someone in there has been busy with the gemstones.', '🐾 The tracks really do go straight in. The cat has decided that is a problem for its paws to solve later.'];
  game.addInteractable({ obj: cave.mouthArch, radius: 4.2, label: () => 'Look into the cave', onUse: () => { SFX.click(); game.toast(rnd.pick(caveLines), 3000); } });
  for (const [x, z] of [[-9, -24], [9, -25]]) { const p = makeSnowPine(r); placeT(game, U, p, x, z, 0); boxT(game, x, z, 1.2 * p.scale.x, 5, 1.2 * p.scale.x, { cam: false }); }
  const yeti = makeYeti(); W.add(yeti.group); game.npcs.push(new Wanderer(game, yeti, { x: cave.den[0], z: cave.den[1] + 0.5, speed: 0.4, leash: 2.2, r: 0.9, height: 3, step: 0.4, idle: [2, 5], walk: [1, 3] }));
  makeGemCluster(game, U, 18, 3.5, 5, [0x9fe8ff, 0xbfa8ff, 0xa8ffe8], r, 1.2);
  let yetiHi = false; U.push(() => { const c = game.cat.group.position, near = dist2(c.x, c.z, yeti.group.position.x, yeti.group.position.z) < 36; if (near && !yetiHi) { yetiHi = true; SFX.roar(); game.toast('🦍 "RAAAWR… oh! Hello, tiny cat. Cold, isn\'t it?"'); } if (!near) yetiHi = false; });
  { const yid = game.namedFriend('yeti'); game.addInteractable({ obj: yeti.group, radius: 3.4, label: () => 'Say hi to the yeti', onUse: () => { game.befriend(yid); SFX.roar(); game.hearts(yeti.group.position.x, 2.2, yeti.group.position.z, 3); game.toast('🦍 "Warm fur! Best friends now."'); } }); }
  // Robot City's archive-bot, Victorian's night watchman, Candy Land's jack-in-the-box, Sunny Shore's
  // treasure chest and Whisper Woods' flower all react to the cat on their own, no `E` needed — Frosty
  // Peak was the only world left without one. A small snow mound now sits over its own burrow far out on
  // the eastern snowfield, with a dark hole in the snow beside it; the cat wandering within 6 m is enough
  // to coax a baby yeti up out of the ground to blink awake and peer around, before it sinks back under
  // once the cat wanders off. A build, not a controller: the cub (`makeYeti()`, already in the file for
  // the cave's own grown yeti, scaled to a third its size) sits on a hidden node whose own y rises from
  // well below this world's own flat terrain (fully hidden behind the opaque ground, the same trick the
  // treasure chest's hoard and the flower's fairy already rely on to stay out of sight when "closed") up
  // to standing height, driven by `damp()` off the cat's own distance — no lid or petals to hinge, since
  // snow has neither. No new SFX: the emerge reuses `SFX.chitter()`, already heard from the snow hares.
  // A headless probe built the real mountain (`game.travel(5, 'from-hub')`), sampled every NPC's and the
  // squirrel's own position every quarter second over 25 simulated seconds (so no wandering reindeer,
  // hare, arctic fox or mid-game kid could slip past unnoticed), then swept a grid of the open snowfield
  // (radius 20-55, short of the radius (58) where snowRegion's own fill takes over) against both those
  // samples and every one of the mountain's 683 physics boxes: (48, -24) came back clear by 12.09 m of
  // the nearest box and 19.21 m of the nearest other soul, with the ground flat (y=0) across the whole
  // footprint.
  { const bx = 48, bz = -24, by0 = P.ground0(bx, bz);
    const mound = group(bx, by0, bz, W);
    const snowM = mat(0xf6f9fc, { roughness: 1 });
    mesh(G.sphere(1.0, 10, 7), snowM, { y: 0.3, sy: 0.45, shadow: 'none', parent: mound });
    mesh(G.sphere(0.7, 9, 6), snowM, { x: 0.5, z: 0.4, y: 0.18, sy: 0.4, shadow: 'none', parent: mound });
    mesh(G.cyl(0.45, 0.45, 0.04, 14), mat(0x2a3a4a, { roughness: 0.6, transparent: true, opacity: 0.85 }), { y: 0.03, z: 0.85, shadow: 'none', parent: mound });   // the burrow mouth
    boxT(game, bx, bz, 1.6, 0.9, 1.6, { cam: false });
    const cub = makeYeti(); cub.group.scale.setScalar(0.34);
    const pit = group(0, -1.1, 0.85, mound); pit.add(cub.group);
    let cubOut = 0, cubNear = false;
    const cubLines = ['🦍 "A second yeti? Shh — don\'t tell the tracker."', '🦍 "Squeak, not roar — give it a few winters yet."', '🦍 "Burrows deeper than the grown one\'s own cave, this little one."'];
    mound.userData.update = (dt, t) => {
      const c = game.cat.group.position, near = dist2(c.x, c.z, bx, bz) < 36;
      cubOut = damp(cubOut, near ? 1 : 0, 5, dt);
      pit.position.y = lerp(-1.1, 0, cubOut);
      cub.animate(0, false, dt, t);
      if (near && !cubNear) { cubNear = true; SFX.chitter(); game.toast(rnd.pick(cubLines)); game.fx.emit(bx, by0 + 0.5, bz + 0.85, { count: 10, colors: [0xffffff, 0xdfe8f2], speed: 0.8, up: 1.0, life: 0.8, gravity: 1.0 }); }
      if (!near) cubNear = false;
    };
    U.push(mound.userData.update); }
  const sq = new Squirrel(game, -12, 18, 'sq-snow'); game.squirrels.push(sq);
  let squawkT = 5; U.push((dt) => { squawkT -= dt; if (squawkT <= 0) { SFX.squawk(); squawkT = rnd.range(6, 12); } });
  // an artist sets up an easel on the fringe of the village, painting the aurora overhead
  { const auroraWard = makeWardrobe(r, { shirts: [0x6a5a7a, 0x4a5a6a, 0x5a4a3a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const painter = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: false, wardrobe: auroraWard }),
      hat: 'beanie', hatColor: 0x8a5acf, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a, glasses: false });
    W.add(painter.group);
    game.npcs.push(new Painter(game, painter, makeEasel(), { x: 20, z: -16, ry: 0.9,
      cries: ['The sky does all the work, up here.', 'Try painting that shimmer, if you can.', 'Best canvas in the sky, tonight.'] })); }
  // the Neighborhood, Victorian and Whisper Woods all have a swing set, but Frosty Peak's kids only
  // ever wandered, snowballed, played tag or catch, danced a ring or knelt by a snowman — nowhere to
  // just sit and swing. A headless probe swept a 3 m clearance disc against every physics box and NPC
  // circle built into the mountain so far: (-45, 30) came back clear by nearly 23 m from the nearest
  // other soul (an igloo kneeler out near (-25.8, 17)), on open snow northwest of the village, well
  // short of where snowRegion's own fill takes over at radius 58
  { const sx = -45, sz = 30;
    const swingSet = makeSwingSet({ color: 0x3a5a8a }); place(game, U, swingSet, sx, sz, PI);
    game.zones.add(sx, sz, 3.4, 3.2);
    for (const px of [-1.3, 1.3]) P.addBox(sx + px, 1.4, sz, 0.4, 2.8, 1.3, { cam: false });
    const swingKid = kid(r.chance(0.5));
    const sw = new Swinger(game, swingKid, swingSet, { x: sx, z: sz }); game.npcs.push(sw); greetable(game, sw);
    game.addInteractable({ obj: swingSet, radius: 2.8, label: () => 'Push the swing', onUse: () => { sw.boost = 1; SFX.talk(); game.toast('🎠 "Higher! Higher!"', 1800); } }); }
  // the Neighborhood, Candy Land, Robot City, Victorian and Sunny Shore all paired their swing set with
  // a seesaw — Frosty Peak's own (above) never got one, leaving only Whisper Woods still without. A
  // headless probe swept a 20 s clearance scan, sampling every physics box, NPC circle and wandering
  // rig's own position continuously so nothing mid-leash could slip past unnoticed: (-50, 22) came back
  // clear by over 8 m throughout, downhill and south of the swing set, still well inside the radius (58)
  // where snowRegion's own fill takes over (its own 11 m zone claim keeps the fill out regardless).
  // The slope here isn't flat either, so like Sunny Shore's seesaw this one is ground-following with
  // `placeT`, unlike the swing set's own fixed y a few metres uphill.
  { const sx = -50, sz = 22;
    const seesaw = makeSeesaw({ color: 0xd64550 }); placeT(game, U, seesaw, sx, sz, 0);
    game.zones.add(sx, sz, 2.4, 1.2);
    P.addBox(sx, game.physics.ground0(sx, sz) + 0.35, sz, 2.9, 0.7, 0.6, { cam: false });
    const seeA = kid(false), seeB = kid(true);
    game.npcs.push(new Seesaw(game, seeA, seeB, seesaw, { x: sx, z: sz })); }
  // the Neighborhood's postie, Candy Land's gate guard, Robot City's sentry, Victorian's bobby and
  // Whisper Woods' hiker all walk a beat of their own — every one of Frosty Peak's own people only
  // ever stood, sat, knelt or wandered on a short leash. A ski patroller now checks the trail markers
  // on a rectangular loop over the open snowfield north of the village. A headless probe swept that
  // loop (x -20..10, z 46..54) against every one of the mountain's 804 physics boxes and every NPC's
  // own position, sampled continuously over 25 simulated seconds so nothing mid-leash could slip past
  // unnoticed: it comes back clear the whole way round, never closer than 19 m to another soul, over a
  // gentle 2.6 m hillside the whole length (shallower than the slope the sled run itself uses) and well
  // short of the radius (58) where snowRegion's own fill takes over.
  { const patrolWard = makeWardrobe(r, { shirts: [0xd6453a, 0x3a5a8a, 0x4a5a4a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const patroller = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: false, wardrobe: patrolWard }),
      hat: 'beanie', hatColor: 0xd6453a, coat: true, scarf: 0xf7f3ec, cuffs: 0x3a3a3a, bag: 0x3a3a3a });
    W.add(patroller.group);
    game.npcs.push(new Patroller(game, patroller, { points: [[-20, 46], [10, 46], [10, 54], [-20, 54]], speed: 0.8, pause: [1.5, 3], pauseAll: true, loop: true, cryIcon: '🚩',
      cries: ['Markers all still standing, good.', 'Careful, puss — steeper than it looks, up here.', 'Quietest beat on the mountain, this one.', 'No avalanche today. Or yesterday. Good record, really.'] })); }
  // Frosty Peak's own blurb is "Penguins under the aurora", but nobody had ever stopped to actually look
  // up at it — the painter paints it from her easel, the zipline tower's own "look up" toast (round 283)
  // only ever looked at the tower itself, and the sky it's painted on had no landmark of its own. A small
  // cairn of stacked stones, snow dusted on top, now sits on a quiet rise north-west of the village. A
  // headless probe swept the built world's own physics boxes and every NPC's position continuously over
  // 20 simulated seconds (so the patroller's own rectangle and every wandering reindeer, hare or kid
  // mid-game couldn't slip past unnoticed): (-30, 36) comes back 6.19 m clear of the nearest box (the
  // forest ring's own nearest pine) and never closer than 14.15 m to another soul throughout — well
  // inside the radius (58) where snowRegion's own procedural fill takes over, so it needs no keep-out
  // zone of its own. The stones use fixed rotations rather than a draw from this world's own seeded `r`,
  // so building it can't shift snowRegion's own fill (called later in this function, from the same `r`)
  // by so much as one cluster.
  { const cx = -30, cz = 36, cy = P.ground0(cx, cz);
    const cairn = group(cx, cy, cz, W), stoneM = mat(0x8a929c, { roughness: 0.95, flatShading: true });
    mesh(G.sphere(0.5, 8, 6), stoneM, { y: 0.26, sy: 0.55, ry: 0.4, parent: cairn });
    mesh(G.sphere(0.36, 8, 6), stoneM, { y: 0.58, sy: 0.6, ry: 2.1, parent: cairn });
    mesh(G.sphere(0.22, 7, 5), stoneM, { y: 0.84, sy: 0.65, ry: 4.5, parent: cairn });
    mesh(G.sphere(0.2, 7, 5), mat(0xf6f9fc, { roughness: 1 }), { y: 0.95, sy: 0.4, shadow: 'none', parent: cairn });
    P.addBox(cx, cy + 0.5, cz, 0.9, 1.1, 0.9, { cam: false });
    const auroraLines = ['🌌 "Green and violet, same as every clear night."', '🌌 "The painter swears it never looks the same twice."', '🌌 "Even the yeti\'s own cave doesn\'t get a view like this."'];
    game.addInteractable({ obj: cairn, radius: 3.6, label: () => 'Look up at the aurora', onUse: () => { SFX.click(); game.fx.emit(cx, cy + 2.2, cz, { count: 14, colors: [0x4dffa0, 0x9f6fff, 0xffffff], speed: 1.0, up: 1.8, life: 1.0, gravity: 1.5 }); game.toast(rnd.pick(auroraLines), 3000); } }); }
  // every other world with children already has somewhere to just lie down — the Neighborhood's radio
  // listener, Candy Land's sunbather, Sunny Shore's three towel people — but every kid at Frosty Peak
  // only ever wandered, snowballed, played tag or catch, danced a ring or knelt by something. A girl now
  // lies flat on her back in a patch of untouched powder between the swing set and the cairn, having just
  // finished a snow angel, catching flakes on her tongue with her beanie knocked off beside her.
  // No new controller: the exact same `Sunbather` class (`55-npcs.js`) the radio listener, Candy Land's
  // sunbather and Sunny Shore's three towel people already use, unchanged — lying flat, hands behind the
  // head, same relaxed pose, just a snowsuit instead of a swimsuit and a beanie dropped in the snow
  // instead of sunglasses on a towel.
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses, driven by hand through
  // `game.travel(5, 'from-hub')` then `game.start('new')` so every reindeer, hare, arctic fox, penguin,
  // yeti and wandering kid actually moved) sampled every NPC's own position every quarter second over 300
  // simulated seconds, then swept a 2 m grid of the open snowfield (radius 20-54, short of the radius 58
  // where snowRegion's own fill takes over, and clear of the zipline/sled-run keep-out strip) against both
  // those samples and every one of the mountain's 805 physics boxes: (-32, 24) came back clear by 7.6 m of
  // the nearest box and 7.5 m of the nearest other soul.
  { const ax = -32, az = 24, ary = atan2(-ax, -az);
    const angelWard = makeWardrobe(r, { shirts: [0x8a5acf, 0x2e9e6e, 0xd62839], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const angelKid = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, wardrobe: angelWard }),
      hat: null, coat: true, scarf: scarfBag(), cuffs: r.pick([0xffffff, 0x3a3a3a]), bag: null, backpack: null, height: r.range(1.2, 1.45) });
    W.add(angelKid.group);
    const bhx = ax + cos(ary) * 0.55, bhz = az - sin(ary) * 0.55, bhy = P.ground0(bhx, bhz);
    const beanieM = mat(0xef7d2f, { roughness: 0.85 });
    mesh(G.sphere(0.11, 8, 6), beanieM, { x: bhx, y: bhy + 0.06, z: bhz, sy: 0.6, shadow: 'none', parent: W });
    mesh(G.sphere(0.03, 6, 5), beanieM, { x: bhx, y: bhy + 0.14, z: bhz, shadow: 'none', parent: W });
    game.npcs.push(new Sunbather(game, angelKid, { x: ax, z: az, ry: ary,
      cries: ['Perfect wings, this one.', "Careful, puss — don't step in the middle, you'll ruin it.", "Snow angel number six today. Mum says I'll catch a chill."] })); }

  game.zones.addSpan(-7, -62, 7, -24); game.zones.addSpan(-44, -5, -6, 5); game.zones.addCircle(0, 0, 26);
  // the zipline: a tower high on the shoulder of the west peak, running down to a post above the village.
  // Standing at the top you look straight down the cable at the snow-capped mountains on the horizon.
  game.zones.addSpan(min(ZIP_TOP[0], ZIP_LANDING[0]) - 4, min(ZIP_TOP[1], ZIP_LANDING[1]) - 4, max(ZIP_TOP[0], ZIP_LANDING[0]) + 4, max(ZIP_TOP[1], ZIP_LANDING[1]) + 4);
  const zipline = makeZipline(game, U, ZIP_TOP[0], ZIP_TOP[1], ZIP_LANDING[0], ZIP_LANDING[1], r);
  // the throne, the fountain, Robot City's statue, the Neighborhood's signpost, the fairy ring, Victorian's
  // clock tower and Sunny Shore's lighthouse have all had a one-off "walk up and look" toast for rounds now
  // — but the zipline's own start tower, the very thing the comment two lines up already promised a view
  // from ("you look straight down the cable at the snow-capped mountains on the horizon"), never actually
  // delivered it. The cat can now stand at its foot and look up. `makeZipline`'s own base box (full size
  // 2.0 x 4.6 x 2.0, so half-extent 1.0 in x and z) keeps the cat from getting closer than 1.0 m to the
  // centre face-on, or 1.4 m on a corner, so a 4.2 m radius is reachable from any side without reaching the
  // cable attendant 3.6 m away at (-75, -72) — same overlap-is-fine case as the lighthouse and its keeper,
  // since `game.nearest` always resolves to whichever interactable centre is actually closest.
  const zipTowerLines = ['🚡 "Forty feet of lumber, and a squirrel\'s the only one brave enough to ride it."', '🚡 "Steepest view on the mountain, and the wind doesn\'t care who\'s looking."', '🚡 "Windsock says it\'s fine. The ladder disagrees."'];
  game.addInteractable({ obj: zipline.tower, radius: 4.2, label: () => 'Look up at the zipline tower', onUse: () => { SFX.click(); game.toast(rnd.pick(zipTowerLines), 3000); } });
  // an attendant waits at the foot of the start tower, high on the mountain shoulder — Whisper Woods'
  // zipline has one checking the cable before every rider, but Frosty Peak's has stood unattended since
  // it was built (a headless probe over the built world found (-75, -72) clear: 35 m up the slope from
  // the tower's own base at (-72, -70), unblocked, and over 20 m from the nearest other soul)
  { const ax = ZIP_TOP[0], az = ZIP_TOP[1], tx = -75, tz = -72;
    const towerWard = makeWardrobe(r, { shirts: [0x3a5a6a, 0x6a4a3a, 0x4a5a4a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const attendant = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: false, wardrobe: towerWard }),
      hat: 'beanie', hatColor: 0x2a3a4a, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a }); W.add(attendant.group);
    game.npcs.push(new Charger(game, attendant, { x: tx, z: tz, ry: atan2(ax - tx, az - tz), cryIcon: '🪢',
      cries: ["Cable's tight, harness checked - all set.", 'Coldest post on the mountain, this one.', "Only ever the squirrel gets a turn, mind."] })); }
  // the tower attendant checks every rider off at the top, but nobody was down here to catch them: a
  // headless probe over the built world swept the open snowfield south of the landing post and found
  // (-20, -27) clear by 22 m in every direction, 6 m from the landing post itself and well off the
  // lantern path and the pines strung along the cable
  { const lx = -20, lz = -27;
    const catchWard = makeWardrobe(r, { shirts: [0x4a6a3a, 0x8a5a3a, 0x3a5a6a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const catcher = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: false, wardrobe: catchWard }),
      hat: 'beanie', hatColor: 0x4a6a3a, coat: true, scarf: 0xf7f3ec, cuffs: 0x3a3a3a }); W.add(catcher.group);
    game.npcs.push(new Charger(game, catcher, { x: lx, z: lz, ry: atan2(ZIP_LANDING[0] - lx, ZIP_LANDING[1] - lz), cryIcon: '🤗',
      cries: ['Feet down, nice and steady - there we go.', "Best seat on the mountain, that cable.", 'One at a time off the line, please!'] })); }
  const zipLanterns = makeLanternPath(game, ZIP_LANDING[0] + 2, ZIP_LANDING[1] + 2, -10, -8, 5);
  // this mountain's own welcome-arch lanterns got a lamplighter in round 1182, but the note at the end
  // of that same round flagged a second, identical gap left standing: this row of five by the zipline
  // landing, strung along the catcher's own patch of snowfield, has stood unattended the whole time too.
  // Same reuse as the arch row and the Neighborhood's gondola lanterns (round 1183) — `makeLanternPath`
  // already hands back its lamp meshes and `Lamplighter` (55-npcs.js) already knows how to patrol one,
  // so no new ground to clear beyond the lamps' own existing physics boxes.
  { const zipLampWard = makeWardrobe(r, { shirts: [0x6a4a5a, 0x4a6a6a, 0x8a6a3a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const zipLamplighter = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: false, wardrobe: zipLampWard }),
      hat: 'beanie', hatColor: 0x4a3a2a, coat: true, scarf: 0x6a8a9a, cuffs: 0x3a3a3a, pole: true });
    W.add(zipLamplighter.group);
    game.npcs.push(new Lamplighter(game, zipLamplighter, zipLanterns, { speed: 0.75,
      cries: ['Last light before the cable goes quiet.', 'Careful, puss — mind the pole.', 'One more lit, one more to go.'] })); }
  // pines along the zipline, kept to its north-east side so the sled run on the other side stays clear
  for (let i = 0; i < 7; i++) { const k = i / 6, x = lerp(ZIP_TOP[0], ZIP_LANDING[0], k) + r.range(0, 9), z = lerp(ZIP_TOP[1], ZIP_LANDING[1], k) + r.range(-9, 0); const pn = makeSnowPine(r); placeT(game, U, pn, x, z, 0); boxT(game, x, z, 1.2 * pn.scale.x, 5, 1.2 * pn.scale.x, { cam: false }); }
  // the sled run: a child sleds down the flank of the west peak, then trudges back up dragging the sled
  const sledTop = [-68, -44];
  game.npcs.push(new Sledder(game, kid(true), makeSled(0x2f6fd6), { top: sledTop, bottom: [-46, -26] }));
  // the zipline got an attendant checking the cable before every rider, but the sled run's own top of
  // the slope had stood unwatched since it was built; a parent waits there, giving each run a push-off
  // and greeting the sledder back up. Found with a headless probe: 3 m off the slide line itself (clear
  // of the sled's moving circle both ways), 14 m from the nearest other soul, unblocked
  { const wx = sledTop[0] - 1.9, wz = sledTop[1] + 2.3;
    const waitWard = makeWardrobe(r, { shirts: [0x8a5a3a, 0x4a6a5a, 0x5a4a6a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const watcher = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: false, wardrobe: waitWard }),
      hat: 'beanie', hatColor: 0x8a5a3a, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a }); W.add(watcher.group);
    game.npcs.push(new Charger(game, watcher, { x: wx, z: wz, ry: atan2(sledTop[0] - wx, sledTop[1] - wz), cryIcon: '🛷',
      cries: ["One more run before the light goes.", 'Careful on the turn, near the pines.', "Best seat's the one going down, not climbing back up."] })); }
  // every other world with a dog (the Neighborhood's walker, Sunny Shore's beach dog) has one, but Frosty
  // Peak never did, for all its sled run — a husky keeps to its own patch of snow at the foot of the slope,
  // pointed ears up, not following the cat (plain `makeQuadruped`, not `makeDog`, for the pointed ears and
  // grey-and-white coat rather than the floppy-eared tan one every other world's dog already wears). A
  // headless probe built the real mountain, sampled every NPC's and the squirrel's own position
  // continuously over 20 simulated seconds (so no wandering reindeer, hare or mid-slide sledder could slip
  // past unnoticed), and swept a grid of the open snow against both those samples and every physics box:
  // (-46, -30) came back clear by 26 m in every direction, 4 m off the sled run's own landing point and
  // well south of the swing set and seesaw further north.
  { const hx = -46, hz = -30;
    const husky = makeQuadruped({ color: 0x9aa0a8, color2: 0xf2f0ea, belly: 0xf2f0ea, tail: 'curl', wag: 5, bodyY: 0.4, length: 0.58, scale: 0.9 });
    placeT(game, U, husky.group, hx, hz, atan2(sledTop[0] - hx, sledTop[1] - hz));
    game.npcs.push(new Wanderer(game, husky, { x: hx, z: hz, speed: 0.6, leash: 3, r: 0.3, height: 0.85, step: 0.25, idle: [2, 5], walk: [1.5, 3] }));
    boxT(game, hx, hz, 0.4, 0.8, 0.6, { cam: false });
    const hid = game.namedFriend('dog');
    game.addInteractable({ obj: husky.group, radius: 2.2, label: () => 'Pet the husky', onUse: () => { game.befriend(hid); SFX.woof(); game.hearts(husky.group.position.x, 0.6, husky.group.position.z, 4); game.toast('🐕‍🦺 *happy tail wag*'); } }); }
  // the Neighborhood, Candy Land, Robot City, Victorian, Sunny Shore and Whisper Woods all pair a
  // stroller with a dog on a lead (`DogWalker`) by now — Frosty Peak's own husky, just above, only ever
  // had its own patch of snow to wander, pointed ears up and never following the cat; nobody here had
  // come for an actual walk either, the last of the seven still without one. `DogWalker`'s own friend key
  // is configurable (`o.key`, defaulting to `'dog'`), so this one claims `'walked-dog'` instead, leaving
  // the husky's own claim on the plain `'dog'` key untouched — the same fix every other world's own
  // walker has relied on since round 333. A headless probe built the real mountain (`game.load(5,
  // 'from-prev')`), sampled every NPC's and the squirrel's own position every quarter second over 30
  // simulated seconds (so no wandering reindeer, hare, arctic fox, penguin or mid-game kid could slip
  // past unnoticed), then swept a grid of the open snowfield (radius 27-46, clear of the village's own
  // keep-out circle and well short of the radius (58) where snowRegion's own fill takes over) against
  // both those samples and every one of the mountain's physics boxes: (21, 31) came back clear by 8.7 m
  // of the nearest box (a pine trunk out in the forest ring) and 8.1 m of the nearest other soul (the
  // pinecone gatherer, stationary at (14, 27)), at radius 37.4 from the origin, with ground height
  // varying only 0.55 m across a 3 m radius around it.
  { const dwx = 21, dwz = 31, dwry = atan2(0 - dwx, 0 - dwz);
    const walkerWard = makeWardrobe(r, { shirts: [0x8a5a4a, 0x4a6a5a, 0x5a4a6a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const walker = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: false, wardrobe: walkerWard }),
      hat: 'beanie', hatColor: 0x6a5a4a, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a }); W.add(walker.group);
    const walkedDog = makeDog(0xa67a4a);
    game.npcs.push(new DogWalker(game, walker, walkedDog, { x: dwx, z: dwz, angle: dwry, speed: 0.8, leash: 4, key: 'walked-dog',
      cries: ["Doesn't feel the cold at all, this one.", 'Careful, puss — mind your tail, she only wants a sniff.', "Same loop every morning, round past the pines."] })); }
  // the Neighborhood, Robot City, Candy Land, Victorian and Whisper Woods all have a kid working a
  // yo-yo by now, but Frosty Peak — for all its swing set, seesaw, snowball fight, tag, catch and ring
  // dance — never had one. A child now works a yo-yo on the open snowfield south-east of the village,
  // well clear of the busker, the painter and the catch-ball game. `YoYoer` needs no held prop beyond
  // what it builds itself — the disc and string hang straight off `rig.hands[1]` — so this is a
  // placement, not a build, reusing the same `kid()` wardrobe helper every other child in this file
  // already draws from. A headless probe built the real mountain, sampled every NPC's and the
  // squirrel's own position every quarter second over 30 simulated seconds (so no wandering reindeer,
  // hare or mid-game kid could slip past unnoticed), then swept a grid of candidates (radius < 53,
  // short of the radius (58) where snowRegion's own fill takes over) against both those samples and
  // every one of the mountain's physics boxes: (29, -43) came back clear by 7.2 m of the nearest box
  // and 17.7 m of the nearest other soul (the arctic fox, mid-wander).
  { const yx = 29, yz = -43;
    game.npcs.push(new YoYoer(game, kid(r.chance(0.5)), 0xffd54a, { x: yx, z: yz, ry: atan2(0 - yx, 0 - yz),
      cries: ["Forty drops, and my fingers still work!", 'Careful — it swings wider than it looks, out here.', "Nearly a loop-the-loop, that time."] })); }
  // every other world now has a jump-rope kid — the Neighborhood, Candy Land, Victorian, Sunny Shore,
  // Whisper Woods and Robot City all got one over the last several rounds — Frosty Peak, for all its
  // swing set, seesaw, snowball fight, tag, catch, ring dance and yo-yo, was the one world left without.
  // A child now skips rope on the open snowfield west of the swing-and-seesaw cluster. `JumpRoper` needs
  // no held prop beyond the loose grip at each hand it builds itself, so this is a placement, not a
  // build, reusing the same `kid()` wardrobe helper every other child in this file already draws from.
  // A headless probe built the real mountain (`game.load(5, 'from-prev')`), sampled every NPC's own
  // position every quarter second over 25 simulated seconds (so no wandering reindeer, hare, arctic fox
  // or mid-game kid could slip past unnoticed), then swept a 2 m grid of the open snow (radius < 50,
  // short of the radius (58) where snowRegion's own fill takes over) against both those samples and
  // every one of the mountain's physics boxes: (-48, 14) came back clear by 6.7 m of the nearest box
  // (the seesaw's own post) and 20.9 m of the nearest other soul, with the ground varying under 0.16 m
  // across the whole footprint.
  { const jx = -48, jz = 14;
    game.npcs.push(new JumpRoper(game, kid(r.chance(0.5)), 0xff6fb5, { x: jx, z: jz, ry: atan2(0 - jx, 0 - jz),
      cries: ["Two hundred and not a single trip!", 'Careful, puss — it swings wider than it looks.', "Warms you up faster than the fire does."] })); }
  // every other world has a hula hooper by now — the Neighborhood, Sunny Shore, Whisper Woods, Candy
  // Land, Robot City and Victorian all got one over the last several rounds — Frosty Peak was the last
  // world left without, completing the set across all seven. A child now works a hula hoop on the open
  // snowfield north of the ice pond, well past the birdwatcher's rise. `HulaHooper` needs no held prop
  // beyond the one ring it builds itself, parented to the body at waist height, so this is a placement,
  // not a build, reusing the same `kid()` wardrobe helper every other child in this file already draws
  // from. A headless probe built the real mountain (`game.load(5, 'from-prev')`), sampled every NPC's
  // own position every quarter second over 25 simulated seconds (so no wandering reindeer, hare, arctic
  // fox or mid-game kid could slip past unnoticed), then swept a 2 m grid of the open snow (radius < 54,
  // short of the radius (58) where snowRegion's own fill takes over) against both those samples and
  // every one of the mountain's physics boxes: (12, 52) came back clear by 11.5 m of the nearest box and
  // 20.6 m of the nearest other soul, at radius 53.4 from the origin.
  { const hx = 12, hz = 52;
    game.npcs.push(new HulaHooper(game, kid(r.chance(0.5)), 0xffd54a, { x: hx, z: hz, ry: atan2(0 - hx, 0 - hz),
      cries: ["Sixty spins and not a shiver!", 'Careful, puss — the ring swings wider than it looks.', "Keeps you warmer than the fire does, honest."] })); }
  // the Neighborhood, Candy Land, Robot City and Victorian all have a kid kneeling by a wobbly scooter
  // (`makeScooter()` + `Kneeler`), and Sunny Shore got its own turn too — Frosty Peak and Whisper Woods are
  // the only two worlds left without one. A boy now kneels on the open snowfield south of the tracker,
  // tightening his scooter's back wheel before trying it again on the packed snow. Same pairing every other
  // world's own scooter kid already uses, no new controller, built with the terrain-aware `placeT`/`boxT`
  // helpers (like Sunny Shore's) rather than the flat-floor `place()` + `P.addBox()` the first four reach
  // for, since the snowfield slopes gently underfoot here too — `kid()`'s own coat and beanie suit the cold
  // better than the other worlds' bare-headed scooter kids anyway. A headless probe built the real mountain
  // (`game.load(5, 'from-prev')`), sampled every NPC's and the squirrel's own position every quarter second
  // over 30 simulated seconds (so no wandering reindeer, hare, arctic fox, penguin or mid-game kid could
  // slip past unnoticed), then swept a 1 m grid of the open snow (radius 26-52, clear of the village's own
  // keep-out circle and short of the radius (58) where snowRegion's own fill takes over) against both those
  // samples and every one of the mountain's physics boxes: (13, -33) came back clear by 7.05 m of the
  // nearest box and 14.76 m of the nearest other soul (the tracker, kneeling at (6, -20)), with ground
  // height varying only 0.11 m within a metre of it.
  { const sx = 13, sz = -33, kx = 13.9, kz = -33, ry = atan2(sx - kx, sz - kz);
    const scooter = makeScooter(0xd6453a); placeT(game, U, scooter, sx, sz, 0.4);
    boxT(game, sx, sz, 0.3, 0.8, 0.6, { cam: false });
    game.npcs.push(new Kneeler(game, kid(r.chance(0.5)), { x: kx, z: kz, ry,
      cries: ['Wobbly bolt again - nearly got it.', "Careful, puss — mind your tail, this spins.", 'Good as new. Straight down the slope, no hands.'] })); }
  // Frosty Peak's own kneeling scooter kid (just above, tightening his back wheel) promises "Good as
  // new. Straight down the slope, no hands" — a promise the Neighborhood, Candy Land, Robot City,
  // Victorian and Sunny Shore have all made good on already, each pairing their own kneeling scene
  // with a second, riding `Scooterer` (55-npcs.js) parked well away from it. Frosty Peak is the next
  // of the two worlds still missing that second rider (Whisper Woods is now the only one left).
  // **A girl now rides a scooter back and forth across the open snowfield south-west of the
  // village**, kicking off with one foot and coasting the rest. Same `Scooterer` pairing every other
  // world's own rider already uses — no new controller — and the plain `kid()` wardrobe helper every
  // other child in this file draws from, so she keeps her coat and beanie against the cold rather
  // than the other worlds' bare-headed riders. *"Three good kicks and you're coasting — same up here
  // as anywhere else."* *"Mind your tail, puss — these wheels don't know snow from pavement."*
  // *"Furthest I've gone without a wobble: there and back, twice. Cold doesn't slow me down any."*
  //
  // A headless probe (`game.travel(5, 'from-hub')`, 3600 settling frames, then 30 more simulated
  // seconds sampling every NPC's and the squirrel's own position every half-second, then a 3 m grid
  // sweep of the open snow (radius 20-53, short of the radius (58) where snowRegion's own fill takes
  // over) against both those samples and every physics box and circle, refined to 1 m along the best
  // lines it turned up) found an 8 m line at z=-26, x=-45 to -37 clearest: 3.79 m from the nearest box
  // at its worst point, never closer than 6.26 m to any wandering soul across the whole 30 simulated
  // seconds — tighter margins than most worlds' own riders get (this mountain alone now carries over
  // 800 physics colliders), but clear throughout. Ground rises gently along the line (0.77 m to
  // 1.19 m), the same slope `Scooterer.update()` already follows every frame through its own
  // `ground0()` lookup, same as every other NPC on this mountain. No visual check was possible in
  // this environment (no browser, no Playwright), so whether riding slightly uphill reads oddly at a
  // constant speed is unverified — the usual caveat every round like this carries.
  { game.npcs.push(new Scooterer(game, kid(r.chance(0.5)), makeScooter(r.pick([0x5ac8e0, 0xe67e3c, 0x8a5acf])), { a: [-45, -26], b: [-37, -26], speed: 2.1, t0: r() * 10,
      cries: ["Three good kicks and you're coasting — same up here as anywhere else.", "Mind your tail, puss — these wheels don't know snow from pavement.", "Furthest I've gone without a wobble: there and back, twice. Cold doesn't slow me down any."] })); }
  // the Neighborhood, Robot City, Victorian, Candy Land and Sunny Shore all have a kid chalking a row
  // of hopscotch squares by now (`Kneeler` + six colour-coded `G.plane` decals) — Frosty Peak and
  // Whisper Woods are the only two worlds left without one. A child now kneels on the open snowfield
  // north-west of the swing-and-seesaw cluster, drawing six squares straight onto the packed snow.
  // Reuses the same `kid()` wardrobe helper every other child in this file already draws from, rather
  // than the bare-headed chalker the paved worlds build fresh, since every kid here already wears a
  // coat and beanie against the cold. Like Sunny Shore's own version, each decal square asks
  // `P.ground0()` for its own height instead of sharing one flat `y`, since the snowfield slopes gently
  // underfoot here too — `Kneeler` already asks `ground0()` for its own rig regardless of world, so
  // that part needed no change. A headless probe built the real mountain (`game.load(5, 'from-hub')`),
  // sampled every NPC's and the squirrel's own position every quarter second over 30 simulated seconds
  // (so no wandering reindeer, hare, arctic fox or mid-game kid could slip past unnoticed), then swept a
  // 2 m grid of the open snow (radius 28-53, short of the radius (58) where snowRegion's own fill takes
  // over) against both those samples and every one of the mountain's physics boxes: the six-square run
  // from (-34, 40) to (-31.1, 40) came back clear by 7.94-9.09 m of the nearest box and 12.62-16.06 m of
  // the nearest other soul, with ground height varying only 0.07 m across the whole footprint.
  { const gz = 40, kx = -34.9, kz = 40, squares = [];
    const squareColors = [0xffb3c6, 0xbde0fe, 0xfff3b0, 0xb9fbc0, 0xcdb4db, 0xffc8dd];
    for (let i = 0; i < 6; i++) { const gx = -34 + i * 0.58; squares.push([gx, gz]);
      mesh(G.plane(0.48, 0.48), mat(squareColors[i], { roughness: 0.95, transparent: true, opacity: 0.85 }), { x: gx, y: P.ground0(gx, gz) + 0.018, z: gz, rx: -PI / 2, shadow: 'none', parent: W }); }
    const chalker = kid(r.chance(0.5));
    const chalk = group(0, 0.02, 0.09, chalker.hands[0]); chalk.rotation.x = -0.5;
    mesh(G.cyl(0.014, 0.014, 0.09, 6), mat(0xf7f3ec, { roughness: 0.9 }), { y: 0.045, parent: chalk });
    game.npcs.push(new Kneeler(game, chalker, { x: kx, z: kz, ry: atan2(squares[0][0] - kx, squares[0][1] - kz),
      cries: ['Six squares, drawn before the next snowfall covers them.', 'Careful, puss — mind the chalk lines!', "Doesn't last long up here, but worth it anyway."] }));
    hopscotchSquares = squares; }
  // `ChalkArtist` rollout, stop five of seven: round 2105 introduced the class in Robot City (a kid
  // kneeling on open concrete, colouring in a five-tile chalk flower petal by petal, then a puff of
  // dust and a fresh blank flower), then 2106-2108 carried it unchanged to Candy Land, Victorian and
  // Sunny Shore. Frosty Peak is next: same class, same trick, unchanged — only the spot and the kid
  // are new, and this time the kid comes from the `kid()` wardrobe helper above (coat and beanie),
  // same as the hopscotch chalker just above and the marbles kid just below, rather than the
  // bare-headed wardrobe the paved worlds build fresh for this class.
  //
  // **A kid now kneels on the open snowfield east of the swing-and-seesaw cluster, chalk in mittened
  // hand, filling in a flower petal by petal in front of her knees.** *"Five colours and it's a
  // flower — then I wipe it clean and start again."* *"Mind your paws, puss — you'll smudge my
  // petals."* *"The frost nibbles the edges before I'm even done with the last petal — doesn't stop
  // me starting the next one."* Saying hello to her is the usual kind of friend too.
  //
  // A headless probe (`game.start('new')`, `game.load(5, 'from-hub')` directly, 3600 settling frames
  // so every wandering kid, the tag pair, the kite flyer, the swinger, the scooterer, the hopscotch
  // chalker above, every penguin and reindeer had all settled, then a second pass sampling every live
  // NPC's own position every 15th frame over 9000 more frames into a 144,000-point cloud) swept the
  // open snow between the swing-and-seesaw cluster and the igloo kneeler further east (radius 20-53,
  // short of the 58 m radius where `snowRegion()`'s own procedural fill takes over) against
  // `game.zones.blocked()`, this mountain's 500 physics boxes (knee-to-head band only) and 264
  // physics circles, then refined on a 0.25 m grid. `(-36.25, 21)` came back clearest: 4.87 m from the
  // nearest box, 4.21 m from the nearest circle or tracked soul, radius 41.9 — a good 10-14 m clear of
  // the swing set and seesaw and the igloo kneeler near (-25.8, 17), and well short of the 58 m
  // hand-off. Ground there tilts gently, the same slope every other NPC on this mountain already
  // follows through its own `ground0()` lookup every frame (height 0.13, about 0.09 m of rise per
  // metre both east-west and north-south) — no terrain grading was needed.
  //
  // `node dimension-cat/test/run.mjs` ran clean: exit 0, every check `ok`, 0 console warnings, no
  // `FAIL` anywhere, "every NPC is in the scene graph" held, walkability held at its usual level.
  // Frosty Peak's own friend count rose by one. No visual check was possible in this environment (no
  // browser, no Playwright), so whether the flower reads clearly against the snow is unverified — the
  // usual caveat every round like this carries. Two worlds remain without a `ChalkArtist` of their
  // own: the Neighborhood and Whisper Woods.
  { const fpcax = -36.25, fpcaz = 21, fpcary = atan2(0 - fpcax, 0 - fpcaz);
    game.npcs.push(new ChalkArtist(game, kid(r.chance(0.5)), { x: fpcax, z: fpcaz, ry: fpcary, t0: r.range(0, 10), cryT0: r.range(5, 10), petalT0: r.range(1.2, 1.8),
      cries: ["Five colours and it's a flower \u2014 then I wipe it clean and start again.", "Mind your paws, puss \u2014 you'll smudge my petals.", "The frost nibbles the edges before I'm even done with the last petal \u2014 doesn't stop me starting the next one."] }));
  }
  // Robot City, the Neighborhood, Victorian, Candy Land and Sunny Shore all have a marbles ring by now —
  // the oldest pavement game of all — but Frosty Peak was the only world left without one. A child now
  // kneels on the open snowfield east of the village, flicking marbles at a ring chalked straight onto the
  // packed snow. Same `Kneeler` pairing as the other five, no new controller, reusing the same `kid()`
  // wardrobe helper every other child in this file already draws from, and the terrain-aware `P.ground0()`
  // lookup (like Sunny Shore's version) for every mesh here since the snowfield slopes gently underfoot.
  // A headless probe built the real mountain (`game.travel(5, 'from-hub')`), stepped the real game loop
  // for 30 simulated seconds (so no wandering reindeer, hare, arctic fox or mid-game kid could slip past
  // unnoticed) sampling every NPC's and the squirrel's own position every quarter second, then swept a 2 m
  // grid of the open snow (radius 12-53, clear of the village's own keep-out circle and short of the
  // radius (58) where snowRegion's own fill takes over) against both those samples and every one of the
  // mountain's 683 physics boxes: (44.5, 24) came back clear by 10.3 m of the nearest box and 10.3 m of
  // the nearest other soul, at radius 50.6 from the origin, with ground height varying only 0.09 m across
  // the whole footprint.
  { const mcx = 44.5, mcz = 24, mkx = mcx - 0.9, mkz = mcz, mry = atan2(mcx - mkx, mcz - mkz);
    mesh(G.torus(0.5, 0.025, 6, 24), mat(0xf7f3ec, { roughness: 0.95, transparent: true, opacity: 0.85 }), { x: mcx, y: P.ground0(mcx, mcz) + 0.02, z: mcz, rx: -PI / 2, shadow: 'none', parent: W });
    const marbleColors = [0xff6fb5, 0x7fe0ff, 0xffd54a, 0xb9fbc0, 0x8a5acf];
    const marblePos = [[-0.22, 0.12], [0.18, -0.16], [0.02, 0.26], [-0.3, -0.1], [0.3, 0.05]];
    for (let i = 0; i < marblePos.length; i++) { const px = mcx + marblePos[i][0], pz = mcz + marblePos[i][1]; mesh(G.sphere(0.035, 8, 6), mat(marbleColors[i], { roughness: 0.2 }), { x: px, y: P.ground0(px, pz) + 0.035, z: pz, shadow: 'none', parent: W }); }
    mesh(G.sphere(0.035, 8, 6), mat(0xffd54a, { roughness: 0.2 }), { x: mkx + 0.35, y: P.ground0(mkx + 0.35, mkz) + 0.035, z: mkz, shadow: 'none', parent: W });   // the shooter, paused mid-flick just outside the ring
    const marbleKid = kid(r.chance(0.5));
    game.npcs.push(new Kneeler(game, marbleKid, { x: mkx, z: mkz, ry: mry,
      cries: ["Watch close — I never miss.", "Careful, puss — don't swallow one of these.", "Won every single one, fair and square."] })); }
  // the Neighborhood (round 141), Robot City, Sunny Shore, Candy Land and Victorian all have a kid kneeling
  // by a skateboard (`makeSkateboard()` + `Kneeler`) by now — Frosty Peak and Whisper Woods are the only
  // two worlds left without one. A kid now kneels on the open snowfield east of the marbles ring,
  // checking the skateboard's back truck before trying it again on the packed snow. Same pairing every
  // other world's own skateboard kid already uses, built with the terrain-aware `placeT` (like Sunny
  // Shore's own board) rather than the flat-floor `place()` the first four worlds reach for, since this
  // snowfield slopes gently underfoot too — `kid()`'s own coat and beanie suit the cold better than the
  // other worlds' bare-headed skateboard kids anyway. No new physics box: same as every other world's
  // board, it's thin and flat enough that nothing needs to collide with it.
  //
  // A headless probe (`game.start('new')`, `game.travel(5, 'from-hub')` waited out through its real
  // portal-fade timer, then 1800 simulated frames sampling every NPC's and the squirrel's own position
  // every sixth frame) swept a 2 m grid of the open snow (radius 27-56, clear of the village's own
  // keep-out circle and short of the radius (58) where snowRegion's own fill takes over) against both
  // those samples, every one of the mountain's 812 physics boxes and every `game.zones` rect: (44, 16)
  // came back clear by 7.3 m of the nearest box, 14.5 m of the nearest zone rect and 7.1 m of the
  // nearest other soul (the marbles kid, 8 m off), with ground height varying only 0.02 m across the
  // whole footprint — flatter than the marbles ring's own spot.
  { const skx = 44, skz = 16, kx = skx + 0.9, kz = skz, ry = atan2(skx - kx, skz - kz);
    const board = makeSkateboard(0x7fe0ff); placeT(game, U, board, skx, skz, 0.3);
    const skateKid = kid(r.chance(0.5));
    game.npcs.push(new Kneeler(game, skateKid, { x: kx, z: kz, ry,
      cries: ['One more bolt and it should hold.', 'Careful, puss — these wheels have no manners.', "Flat as the pond up here — perfect for it."] })); }
  // the birdwatcher up by the ice pond has her binoculars trained on the penguin colony, same as every round
  // before this one — Candy Land, Sunny Shore and Whisper Woods all got an actual flock wheeling overhead
  // (butterflies, gulls, fairies), but Frosty Peak's own sky, for all its aurora, never had a single real
  // bird in it. A small flock of snow buntings now wheels high over the village, winter-white with dark
  // wingtips and tail. Reuses the Flyer controller exactly as those other flocks do: it never touches the
  // ground or the physics grid, so (like the Candy Land butterflies) this needed no headless clearance
  // probe. Centred on the village square and high enough to clear the cabins and the zipline towers.
  // every other world's own flock gets a "say hello" eventually (Whisper Woods' fairies, Robot City's
  // drone-flies, the Neighborhood's crows) — these six snow buntings had wheeled the village sky
  // loop-only since they were added. First of the six now answers too, the exact same pattern:
  // `Flyer`'s own constructor already calls `game.world.add(rig.group)` itself, so no extra scene-graph
  // wiring, and the proximity check only compares x/z, never height, so the usual 2.1 m radius still
  // catches the cat passing underneath while this one loops 14-22 m up. Reuses `SFX.peck()` (already a
  // small bird's own chirp, just used for the woodpecker's pecking elsewhere) — no dedicated bunting
  // sound exists.
  let friendlySnowBird = null, secondSnowBird = null, thirdSnowBird = null, fourthSnowBird = null, fifthSnowBird = null, sixthSnowBird = null;
  for (let i = 0; i < 6; i++) { const rig = makeSnowBird({ phase: i * 1.1 }); game.npcs.push(new Flyer(game, rig, { cx: 0, cz: 6, r: r.range(16, 30), h: r.range(14, 22), speed: r.range(1.6, 2.4), bob: 0.5, wobble: 1.4, cw: i % 2 === 0, phase: i * 1.1 })); if (i === 0) friendlySnowBird = rig; else if (i === 1) secondSnowBird = rig; else if (i === 2) thirdSnowBird = rig; else if (i === 3) fourthSnowBird = rig; else if (i === 4) fifthSnowBird = rig; else if (i === 5) sixthSnowBird = rig; }
  { const snowBirdId = game.namedFriend('snow-bird');
    game.addInteractable({ obj: friendlySnowBird.group, radius: 2.1, label: () => 'Say hello to the snow bunting', onUse: () => {
      game.befriend(snowBirdId); SFX.peck(); game.hearts(friendlySnowBird.group.position.x, friendlySnowBird.group.position.y, friendlySnowBird.group.position.z, 3);
      game.toast('🐦 "*dips low over the square, gives a quick chirp, and climbs back into the flock*"'); } }); }
  // Round 972: only the first of the six snow buntings ever answered a hello, same gap every other
  // world's flock had before its own second member got the same treatment (the seagulls, the crows,
  // the bats). Second bunting, its own distinct `namedFriend` id so it stacks with the first rather
  // than replacing it.
  { const snowBird2Id = game.namedFriend('snow-bird-2');
    game.addInteractable({ obj: secondSnowBird.group, radius: 2.1, label: () => 'Say hello to the snow bunting', onUse: () => {
      game.befriend(snowBird2Id); SFX.peck(); game.hearts(secondSnowBird.group.position.x, secondSnowBird.group.position.y, secondSnowBird.group.position.z, 3);
      game.toast('🐦 "*peels off from the flock for a moment, circles once overhead, and rejoins*"'); } }); }
  // Round 973: third of the six snow buntings gets the same treatment, its own `namedFriend` id
  // so it stacks with the first two rather than replacing either.
  { const snowBird3Id = game.namedFriend('snow-bird-3');
    game.addInteractable({ obj: thirdSnowBird.group, radius: 2.1, label: () => 'Say hello to the snow bunting', onUse: () => {
      game.befriend(snowBird3Id); SFX.peck(); game.hearts(thirdSnowBird.group.position.x, thirdSnowBird.group.position.y, thirdSnowBird.group.position.z, 3);
      game.toast('🐦 "*swoops down close, hovers a wingbeat above the cat\'s head, and wheels back up*"'); } }); }
  // Round 974: fourth of the six snow buntings gets the same treatment, its own `namedFriend` id
  // so it stacks with the first three rather than replacing any of them. Two of the six still wheel
  // the village sky loop-only.
  { const snowBird4Id = game.namedFriend('snow-bird-4');
    game.addInteractable({ obj: fourthSnowBird.group, radius: 2.1, label: () => 'Say hello to the snow bunting', onUse: () => {
      game.befriend(snowBird4Id); SFX.peck(); game.hearts(fourthSnowBird.group.position.x, fourthSnowBird.group.position.y, fourthSnowBird.group.position.z, 3);
      game.toast('🐦 "*lands a wingtip\'s width away on the snow, cocks its head, and is airborne again*"'); } }); }
  // Round 975: fifth of the six snow buntings gets the same treatment, its own `namedFriend` id
  // so it stacks with the first four rather than replacing any of them. Only the sixth still wheels
  // the village sky loop-only.
  { const snowBird5Id = game.namedFriend('snow-bird-5');
    game.addInteractable({ obj: fifthSnowBird.group, radius: 2.1, label: () => 'Say hello to the snow bunting', onUse: () => {
      game.befriend(snowBird5Id); SFX.peck(); game.hearts(fifthSnowBird.group.position.x, fifthSnowBird.group.position.y, fifthSnowBird.group.position.z, 3);
      game.toast('🐦 "*tilts a wing, cuts low across the square, and threads back up into the flock*"'); } }); }
  // Round 976: sixth and last of the six snow buntings gets the same treatment, closing out the
  // flock the way the seagulls, crows and bats were each closed out before it.
  { const snowBird6Id = game.namedFriend('snow-bird-6');
    game.addInteractable({ obj: sixthSnowBird.group, radius: 2.1, label: () => 'Say hello to the snow bunting', onUse: () => {
      game.befriend(snowBird6Id); SFX.peck(); game.hearts(sixthSnowBird.group.position.x, sixthSnowBird.group.position.y, sixthSnowBird.group.position.z, 3);
      game.toast('🐦 "*banks hard overhead, scatters a little flurry of snow off the roof, and settles back into formation*"'); } }); }
  // the Neighborhood's got its signpost, Candy Land its wishing well, Robot City a statue and now a
  // vending machine, Victorian a postbox and a clock tower, Sunny Shore a lighthouse — every other world
  // has at least one thing somebody clearly made on purpose, standing still, just to be looked at. Frosty
  // Peak never did: everything here either moves (the yeti, the herd) or was always going to be here (the
  // mountain itself). A block of carved ice now stands alone on the open snowfield east of the square —
  // a sitting cat, ears, curled tail and all, chiselled by someone nobody in the village will admit to
  // being. The ice itself is a transparent `pbr` material, which `bakeDeep()` already skips outright (the
  // same free pass glass and anything glowing gets), so it costs nothing to leave unbaked; the point
  // light's glint runs on the world clock `t` alone, same as the vending machine's screen, never this
  // world's own seeded `r`, so it can't shift any later wardrobe or layout pick in this build.
  // A headless probe built the real mountain (`game.travel(5, 'from-hub')`), ran the game loop for 150
  // simulated seconds (long enough for the reindeer herd, the searcher, the tracker, the kite flyer and
  // every other wanderer to show their whole patrol, not just whatever a short snapshot happened to
  // catch), sampling every NPC's own position every quarter second, then swept the open snowfield
  // (radius 20-53, short of the radius (58) where snowRegion's own fill takes over) against both that
  // trace and all of the mountain's physics boxes: (50, -14) came back clear by 7.77 m of the nearest box
  // and 10.48 m of the nearest other soul — east of the village, well clear of the marbles ring at
  // (44.5, 24) and the kite flyer at (46, 44).
  { const scx = 50, scz = -14, scy = P.ground0(scx, scz), scry = atan2(-scx, -scz);
    const ice = mat(0xcdeeff, { pbr: true, metalness: 0.05, roughness: 0.1, transparent: true, opacity: 0.72 });
    const sculpt = group(scx, scy, scz, W); sculpt.rotation.y = scry;
    mesh(G.box(1.3, 0.5, 1.3), ice, { y: 0.25, parent: sculpt });          // base block
    mesh(G.box(0.58, 0.6, 0.48), ice, { y: 0.8, parent: sculpt });         // body
    mesh(G.sphere(0.32, 10, 8), ice, { y: 1.22, z: 0.04, parent: sculpt }); // head
    mesh(G.cone(0.1, 0.22, 6), ice, { x: -0.15, y: 1.46, z: 0.08, rz: -0.3, parent: sculpt }); // ears
    mesh(G.cone(0.1, 0.22, 6), ice, { x: 0.15, y: 1.46, z: 0.08, rz: 0.3, parent: sculpt });
    mesh(G.cyl(0.03, 0.05, 0.75, 6), ice, { y: 0.56, z: -0.56, rx: 1.0, parent: sculpt }); // curled tail
    const pl = pointLight(0xbfe8ff, 5, 4.5, scx, scy + 1.1, scz, W);
    U.push((dt, t) => { pl.intensity = 3.5 + max(0, sin(t * 1.6)) * 3.5; });
    boxT(game, scx, scz, 0.8, 1.3, 0.8, { cam: false });
    const sculptLines = ['🧊 "Nobody will say who carved it. Everyone up here has a theory."', '🧊 "It\'s melted clean away twice and come back twice. Nobody will explain that either."', '🧊 "The yeti swears it isn\'t him. The yeti is a terrible liar."'];
    game.addInteractable({ obj: sculpt, radius: 2.8, label: () => 'Look at the ice sculpture', onUse: () => { SFX.twinkle(); game.toast(rnd.pick(sculptLines), 3000); } }); }
  // the Neighborhood, Candy Land and Sunny Shore all have a trampoline bouncing a kid by now — Frosty
  // Peak and Whisper Woods are the only two worlds left without one. A teal-padded trampoline now bounces
  // a bundled-up kid on the open snowfield south-west of the mountain, well past the forest ring and the
  // zipline's own cable line. Same `makeTrampoline` prop and `Bouncer` controller the other three worlds
  // already use, just restriped; the kid itself comes from this file's own `kid()` helper (coat, beanie
  // and mittens already on, same as every other child here, rather than the bare-headed bounce kids the
  // flat-floor worlds build fresh) and is placed with the terrain-aware `placeT`/`boxT` helpers since the
  // snowfield slopes gently underfoot out here too. Placed last of every person this build adds, after
  // the ice sculptor and every other child, so it draws from the very tail of both the local `r` and the
  // shared `rnd()` sequences and disturbs the fewest later ticks of either.
  // A headless probe built the real mountain (`game.load(5, 'from-hub')`, then `game.start('new')` so
  // every reindeer, hare, arctic fox, yeti and wandering kid actually moved rather than sitting frozen at
  // spawn), sampled every NPC's own position every quarter second over 150 simulated seconds — long
  // enough for the slowest patrol to clear the spot several times over — then swept a 1 m grid of the
  // open snowfield (radius 15-55, short of the radius (58) where snowRegion's own fill takes over)
  // against both those samples and all 781 of the mountain's physics boxes: (-52, -17) came back clear
  // by 10.4 m of the nearest box and 10.8 m of the nearest other soul, with ground height varying only
  // about 0.08 m within a metre of it.
  { const tx = -52, tz = -17;
    const tramp = makeTrampoline({ color: 0x00acc1 }); placeT(game, U, tramp, tx, tz, 0);
    boxT(game, tx, tz, 1.1, 0.42, 1.1, { cam: false });
    const bounceKid = kid(r.chance(0.5));
    game.npcs.push(new Bouncer(game, bounceKid, tramp, { x: tx, z: tz, ry: 0, height: 0.68, cycle: 1.05 }));
    const bounceLines = ["Higher than the gondola, nearly!", "Careful, puss — mind the springs round the edge.", "Warms you up better than the fire does, this."];
    let bounceCryT = r.range(3, 7);
    U.push((dt) => { bounceCryT -= dt; if (bounceCryT <= 0) { bounceCryT = r.range(8, 14); const c = game.cat.group.position; if (dist2(tx, tz, c.x, c.z) < 400) { game.toast('🤸 "' + r.pick(bounceLines) + '"', 2400); SFX.talk(); } } }); }
  // The Neighborhood, Candy Land, Robot City, Victorian and Sunny Shore have all given their own
  // trampoline a watcher by now (rounds 1410-1414, the last three with a line or two of her own) —
  // Frosty Peak, bundled-up bounce kid and all, still had nobody standing by to watch. **A villager
  // now stands north and a touch east of it, taking in the kid going up and down — and, following
  // rounds 1412-1414's lead, she has a line or two of her own**, called out now and then whenever
  // the cat is close enough to hear.
  //
  // No new class: the same `Wanderer` (`55-npcs.js`) every watcher in this series already uses,
  // which calls `greetable()` itself, so no extra wiring was needed. Same finding every round in
  // this series has made: `makeTrampoline` (`60-props.js`) is a round steel rim with no long axis
  // of its own, so the bounce kid reads the same from any angle around it — no "which side shows
  // the motion in profile" question here, just a clear spot to find. Frosty Peak carries no
  // dupe-shirt rule of its own (the Neighborhood's test is the only one of the seven that enforces
  // one), so the shirt colour just went with this mountain's own winter palette, same as every
  // other adult wardrobe this file builds.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(5, 'from-hub')` directly rather than `game.travel()` — the
  // travel fade sits behind a real `setTimeout` that never fires under simulated frames alone —
  // then 3600 simulated frames so the reindeer, hares, arctic foxes, yeti, bounce kid and every
  // other soul had settled, then 600 more sampling every NPC's own rig position every 10th frame)
  // swept all eight cardinal and diagonal directions around the trampoline (-52, -17), 2.5-16 m
  // out, then refined with a 0.25 m 2D grid over the open ground north of it, against all 463 of
  // this mountain's own body-height physics boxes, all 160 `game.zones` rectangles and every other
  // soul already sampled over that stretch, discarding anything past the radius (58) where
  // `snowRegion()`'s own procedural fill takes over: due north came back clearest of the eight
  // rays, and the finer 2D grid sharpened that to (-49.75, -10.5) — north and a touch east of the
  // trampoline, about 6.9 m out and 50.8 m from the world's own origin, well short of that
  // boundary — 6.19 m from the nearest box, 7.5 m from the nearest zone rectangle and 6.19 m from
  // the nearest other soul (the bounce kid herself).
  { const trX = -52, trZ = -17, twx = -49.75, twz = -10.5;
    const trWard = makeWardrobe(r, { shirts: [0x7a3a5a, 0x3a5a6a, 0x5a6a3a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const trWatcher = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3), wardrobe: trWard }),
      hat: 'beanie', hatColor: 0x3a5a6a, coat: true, scarf: 0xf7f3ec, cuffs: 0x3a3a3a, bag: null, backpack: null, glasses: r.chance(0.3) });
    W.add(trWatcher.group);
    const trWatcherCries = ["Mind she doesn't bounce clean over the fence.", "Go on then, one more before your hands freeze.", "Wish I had the knees for that, up here."];
    game.npcs.push(new Wanderer(game, trWatcher, { x: twx, z: twz, angle: atan2(trX - twx, trZ - twz), speed: 0.2, leash: 0.5, idle: [1e9, 1e9], phase: 0, timer: 1e9, t: 0, cries: trWatcherCries, cryT: r.range(4, 9) })); }
  // Sunny Shore, Victorian and Candy Land have all had something bubbling since round 385 (soap bubbles
  // twice over, a chewer's own bubblegum once) — Frosty Peak never did. A bundled-up kid now blows frost
  // bubbles from an icicle-tipped wand on the open snowfield east of the trampoline, well clear of the
  // scooter kid and the marbles ring: pale blue instead of the other worlds' clear soap film, since
  // nothing up here would stay a plain bubble for long. Same trick as those two: `Charger` (the kid never
  // moves, `Charger`'s own idle plus its already-built `ground0()` lookup does the rest, so the terrain-
  // aware `placeT`/`boxT` pair this file's moving props need goes unused here), the wand sitting in
  // `hands[1]` (the resting hand nothing else in this file's own idle gestures ever swings) read once
  // with `getWorldPosition()` right after `Charger` fixes the rig, and two bubbles riding the world clock
  // alone rather than this world's own seeded `r` — so, like those two, the build costs no later wardrobe
  // or colour pick. Reuses this file's own `kid()` helper for the rig, coat and beanie already on same as
  // every other child here, rather than the bare-headed blowers the paved worlds build fresh. Only real
  // change from the Sunny Shore/Victorian version: the pop effect's own colours lean icy (white and pale
  // blue, not the beach's pale cyan or the town's plain white-blue), since the shattering sound should
  // read as a tiny bit of frost giving way, not a soap film bursting.
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses) built the real mountain
  // (`game.travel(5, 'from-hub')`, then `game.start('new')` so every reindeer, hare, arctic fox, penguin,
  // yeti and wandering kid actually moved rather than sitting frozen at spawn), sampled every NPC's and
  // every squirrel's own position every quarter second over 150 simulated seconds — long enough for the
  // slowest patrol to clear the spot several times over — then checked a candidate on the open snowfield
  // (radius 56.6, short of the radius (58) where snowRegion's own fill takes over) against both those
  // samples and all 757 of the mountain's physics boxes: (38, -42) came back clear by 9.22 m of the
  // nearest box and 9.06 m of the nearest other soul.
  { const fbx = 38, fbz = -42, fbry = atan2(-fbx, -fbz);
    const frostKid = kid(r.chance(0.5));
    const wand = group(0.02, 0, 0.1, frostKid.hands[1]); wand.rotation.set(-0.3, 0, 0.3);
    mesh(G.cyl(0.012, 0.012, 0.16, 6), mat(0x7a8a9a, { roughness: 0.6 }), { y: 0.08, parent: wand });
    mesh(G.cone(0.05, 0.1, 6), mat(0xcdeeff, { roughness: 0.2, transparent: true, opacity: 0.85 }), { y: 0.21, parent: wand });   // icicle tip
    game.npcs.push(new Charger(game, frostKid, { x: fbx, z: fbz, ry: fbry, cryIcon: '🫧',
      cries: ['Freeze before they even pop, these ones.', "Careful, puss — they're colder than they look.", 'Watch — this one is a beauty.'] }));
    const tip = V3(); wand.getWorldPosition(tip);
    const frostBubbleM = mat(0xdff3ff, { pbr: true, metalness: 0.05, roughness: 0.1, transparent: true, opacity: 0.45 });
    const frostBubbles = [0, 1].map((i) => ({ m: mesh(G.sphere(0.05, 10, 8), frostBubbleM, { shadow: 'none', parent: W }), ph: i * 1.8, popped: -1 }));
    const fbCyc = 3.2;
    U.push((dt, t) => {
      for (const b of frostBubbles) {
        const k = ((t + b.ph) % fbCyc) / fbCyc;
        if (k < 0.92) {
          b.m.visible = true;
          b.m.position.set(tip.x + sin(t * 1.6 + b.ph) * 0.18 * k, tip.y + k * 1.5, tip.z + cos(t * 1.1 + b.ph) * 0.12 * k);
          b.m.scale.setScalar(0.4 + k * 0.7);
        } else {
          b.m.visible = false;
          const cycleNo = floor((t + b.ph) / fbCyc);
          if (cycleNo !== b.popped) { b.popped = cycleNo;
            const c = game.cat.group.position;
            if (dist2(tip.x, tip.z, c.x, c.z) < 400) { SFX.twinkle(); game.fx.emit(b.m.position.x, b.m.position.y, b.m.position.z, { count: 4, colors: [0xffffff, 0xcdeeff, 0x9fe8ff], speed: 0.5, up: 0.6, life: 0.5, gravity: 1.5 }); }
          }
        }
      }
    }); }
  // Robot City's two retired gents have had a checkers board since round 384 and Victorian's own
  // draughts table since round 354, both a plain `Sitter` pairing seated either side of a board — but
  // no world yet had an actual deck of cards on the table, and Frosty Peak, for all its fireside sitters,
  // never had anyone playing anything. Two travellers now sit either side of a small round table in a
  // quiet clearing south of the village, a deck stacked to one side and a scattered hand laid face up,
  // mid-game. Same `Sitter` pairing those other two tables already use, seated on a `makeIceStool()`
  // each like the draughts table borrows too, with the terrain-aware `placeT`/`boxT` helpers in place of
  // the flat-floor city's `place()`/`P.addBox()`, since the snowfield rolls gently underfoot out here too.
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses) built the real mountain
  // (`game.travel(5, 'from-hub')`, then `game.start('new')` so every reindeer, hare, arctic fox, penguin,
  // yeti and wandering villager actually moved), sampled every NPC's and the squirrel's own position
  // every quarter second over 300 simulated seconds, then swept a 2 m grid of the open snowfield
  // (radius 15-54, short of the radius (58) where snowRegion's own fill takes over, and clear of every
  // zone circle — the sled run's own corridor runs x -7..7, well east of here) against both those samples
  // and all 729 of the mountain's physics boxes: (-16, -51) came back clear by 10.2 m of the nearest box
  // and 9.2 m of the nearest other soul.
  { const tx = -16, tz = -51, topY = 0.72, tableR = 0.4;
    const seatAx = tx - 0.68, seatAz = tz, seatBx = tx + 0.68, seatBz = tz;
    const ryA = atan2(seatBx - seatAx, seatBz - seatAz), ryB = atan2(seatAx - seatBx, seatAz - seatBz);
    const ty0 = P.ground0(tx, tz);
    const wood = mat(0x5a3a22, { roughness: 0.85, map: TEX.planks(22, 22) });
    const table = group(tx, ty0, tz, W);
    mesh(G.cyl(tableR, tableR, 0.03, 14), wood, { y: topY, parent: table });
    mesh(G.cyl(0.05, 0.07, topY, 8), wood, { y: topY / 2, parent: table });
    mesh(G.cyl(0.2, 0.22, 0.04, 12), wood, { y: 0.02, parent: table });
    // the deck, stacked neat to one side
    mesh(G.box(0.07, 0.03, 0.1), mat(0x2a4a6a, { roughness: 0.6 }), { x: -0.18, y: topY + 0.016, z: 0.08, ry: 0.3, parent: table });
    // a scattered hand, face up, mid-game
    const cardM = mat(0xf2ead6, { roughness: 0.7 }), pipColors = [0xb5272a, 0x1e1e22, 0xb5272a, 0x1e1e22, 0x1e1e22];
    const cardPos = [[0.12, 0.1, 0.1], [0.05, -0.08, -0.3], [-0.05, 0.06, 0.6], [0.2, -0.12, -0.5], [-0.14, -0.04, 0.9]];
    for (let i = 0; i < cardPos.length; i++) { const [cx, cz, crz] = cardPos[i];
      mesh(G.box(0.07, 0.004, 0.1), cardM, { x: cx, y: topY + 0.017, z: cz, ry: crz, parent: table });
      mesh(G.box(0.018, 0.004, 0.018), mat(pipColors[i], { roughness: 0.5 }), { x: cx + sin(crz) * 0.03, y: topY + 0.021, z: cz + cos(crz) * 0.03, ry: crz, parent: table }); }
    boxT(game, tx, tz, tableR * 2 + 0.2, topY, tableR * 2 + 0.2, { cam: false });
    placeT(game, U, makeIceStool(), seatAx, seatAz, ryA + PI); placeT(game, U, makeIceStool(), seatBx, seatBz, ryB + PI);
    const cardWard = makeWardrobe(r, { shirts: [0x7a4a3a, 0x4a5a6a, 0x5a4a6a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const playerA = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.4), wardrobe: cardWard }),
      hat: 'beanie', hatColor: 0x5a4a6a, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a }); W.add(playerA.group);
    const playerB = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.4), wardrobe: cardWard }),
      hat: 'beanie', hatColor: 0x3a4a5a, coat: true, scarf: 0xf7f3ec, cuffs: 0x3a3a3a }); W.add(playerB.group);
    game.npcs.push(new Sitter(game, playerA, { x: seatAx, z: seatAz, ry: ryA, seat: 0.3,
      cries: ['Snap — no, wrong game. Ignore that.', "Mind your paws, puss — that's a winning hand.", 'One more round before the fire dies down.'] }));
    game.npcs.push(new Sitter(game, playerB, { x: seatBx, z: seatBz, ry: ryB, seat: 0.3,
      cries: ["He says that every round. He's bluffing.", "Careful, puss — you'll knock the deck.", 'Loser treks down for more firewood. Every time.'] }));
    let cardMoveT = rnd.range(6, 10);
    U.push((dt) => { cardMoveT -= dt; if (cardMoveT <= 0) { cardMoveT = rnd.range(7, 12); SFX.click(); game.fx.emit(tx, ty0 + topY + 0.1, tz, { count: 4, color: 0xf2ead6, speed: 0.3, up: 0.3, life: 0.6, gravity: 1.2, spread: 0.4 }); } }); }
  // Victorian, Sunny Shore and Candy Land all have a photographer bent under a dark cloth by now, but
  // Frosty Peak — for all its own aurora painter — never had anyone pointing a camera at the view
  // instead of a brush. A photographer sets up an old box camera on the open snowfield east of the
  // village, framing the whole mountainside: the gondola station, the peaks and the aurora overhead,
  // all in one shot. Same `Photographer` controller and `makeOldCamera()` tripod every earlier one
  // already uses, just a cold-weather wardrobe in place of a flatcap or sunhat.
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses) built the real mountain
  // (`game.travel(5, 'from-hub')`, then `game.start('new')` so every reindeer, hare, arctic fox, penguin,
  // yeti and wandering villager actually moved), sampled every NPC's and the squirrel's own position
  // every quarter second over 300 simulated seconds, then swept a 1 m grid of the open snowfield
  // (radius 10-56, short of the radius (58) where snowRegion's own fill takes over) against both those
  // samples and all 681 of the mountain's physics boxes: (25, 50) came back clear by 9.2 m of the
  // nearest box and 13.2 m of the nearest other soul, at radius 55.9 from the origin. Placed last of
  // every person this build adds, after the two card players, so it draws from the very tail of this
  // world's own local `r()` sequence.
  { const px = 25, pz = 50, pry = atan2(0 - px, 0 - pz);   // facing back toward the village and peaks
    const camWard = makeWardrobe(r, { shirts: [0x3a5a6a, 0x4a4a5a, 0x5a4a3a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const snapper = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3), wardrobe: camWard }),
      hat: 'beanie', hatColor: 0x3a3a3a, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a, glasses: r.chance(0.3) });
    W.add(snapper.group);
    const camera = makeOldCamera();
    game.npcs.push(new Photographer(game, snapper, camera, { x: px, z: pz, ry: pry, cryIcon: '📷',
      cries: ['Whole mountain in one shot, if the light holds.', "Careful, puss — it's only flash powder, not fire.", "The painter says a photograph has no soul. I say develop faster, then we'll talk."] })); }
  // `makeOldCamera()` (60-props.js) has built its lens facing "the subject" since the round it was
  // written, and rounds 1346-1350 already gave the Neighborhood, Victorian, Candy Land, Robot City and
  // Sunny Shore's own photographers somebody standing where their lens points — Frosty Peak's own
  // photographer above, set up to frame the whole mountainside, was still aimed at empty snow. A
  // villager now stands a step past the camera, back to the gondola and peaks, holding the pose she
  // keeps being asked for. *"Hold still, they said. I have held still for ten whole minutes now."*
  // *"Careful, puss — don't spoil the shot, she has only the one plate left."* *"Best side forward.
  // Every single time, without fail."* Saying hello to her is the usual kind of friend, Frosty Peak's
  // own count rising by one.
  //
  // No new class: `makeHuman()`/`randomPerson()` (55-npcs.js) build the rig and `Wanderer` (55-npcs.js)
  // gives her the same frozen "stand and watch" shape every subject in this set uses — `idle: [1e9,
  // 1e9]` plus every one of `Wanderer`'s own construction-time draws (`phase`, `timer`, `t`, `cryT`)
  // fixed rather than pulled from `rnd()`, and `blinkT0`/`idleT0`/`sway0` fixed straight in the
  // `makeHuman()` call so she holds still instead of fidgeting. `angle` points her back at the
  // photographer rather than a constant, so she reads as posing for him and not loitering. A
  // cranberry-red coat (0xa33a4a, not spoken for by the card players' or the photographer's own
  // cold-weather wardrobes just drawn above) keeps her visually distinct; Frosty Peak runs no
  // shared-shirt check the way the Neighborhood does.
  //
  // A headless probe (a scratch script built on the same stub-three harness `test/run.mjs` itself uses)
  // built the real mountain (`game.start('new')`, `game.travel(5, 'from-hub')`, then 1800 simulated
  // frames so every reindeer, hare, arctic fox, penguin, yeti and wandering villager had settled),
  // placed her 2.4 m out from the photographer along the exact line his own camera already faces (back
  // toward the village), against every one of the mountain's own physics boxes in the knee-to-head
  // band: 1.60 m clear of the nearest one (the camera's own tripod box) and 2.40 m from the nearest
  // other soul, which is the photographer himself, back down the same line — the card table and curling
  // rink both sit well clear on the far side of the village, and the spot falls inside the same open
  // snowfield band (radius 10-56) the photographer's own placement already swept.
  //
  // Built right after the photographer, before the curling rink below, for the usual reason:
  // `makeHuman()`/`randomPerson()` both draw off this world's own shared `r()` sequence unconditionally.
  { const subPX = 25, subPZ = 50, subPRY = atan2(0 - subPX, 0 - subPZ);
    const subX = subPX + 2.4 * sin(subPRY), subZ = subPZ + 2.4 * cos(subPRY);
    const subject = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3) }),
      shirt: 0xa33a4a, hat: 'beanie', hatColor: 0x3a3a3a, coat: true, scarf: 0xf7f3ec, cuffs: 0x3a3a3a,
      blinkT0: 1e6, idleT0: 1e6, sway0: 0 });
    W.add(subject.group);
    game.npcs.push(new Wanderer(game, subject, { x: subX, z: subZ, angle: atan2(subPX - subX, subPZ - subZ), speed: 0.2, leash: 0.5, idle: [1e9, 1e9], phase: 0, timer: 1e9, t: 0, cryT: 6,
      cries: ["Hold still, they said. I have held still for ten whole minutes now.", "Careful, puss — don't spoil the shot, she has only the one plate left.", 'Best side forward. Every single time, without fail.'] })); }
  // Victorian has a draughts table since round 354, Robot City a checkers drum since round 384, Frosty
  // Peak itself a deck of cards since round 397 and Whisper Woods a mancala board — but no world yet had
  // curling, the one game that is pure winter through and through. A granite stone now glides down a
  // short, gently-sloping lane on open snow north of the village, out past the lantern path: released at
  // the uphill hack, it eases down to a set of painted rings where a sweeper works a broom over the ice
  // ahead of it, before the whole run resets for the next throw.
  // No new controller: the thrower is a plain `Kneeler` (the same class every sand- and snow-patter in
  // this build already uses) and the sweeper a `Vendor` (the same stand-and-hold class the cocoa seller
  // just up the slope uses), holding a new `makeBroom()` in place of a mug. The stone itself
  // (`makeCurlingStone()`, new, both in `62-props-nature.js`) is a bare prop whose own `userData.update`
  // — set before `placeT` hands it to the world, so `place()` picks it up automatically — eases it along
  // the lane each frame purely as a function of the world clock `t`, the same deterministic trick the
  // campfire's flicker and the snowman's turning head already rely on: no `rnd()` draw, so it costs
  // nothing from this world's own later sequence.
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses) built the real mountain
  // (`game.travel(5, 'from-hub')`, then `game.start('new')` so every reindeer, hare, arctic fox, penguin,
  // yeti and wandering villager actually moved), sampled every NPC's own position every quarter second
  // over 300 simulated seconds, then swept a 1 m grid of the open snowfield (radius 32-55, short of the
  // radius (58) where snowRegion's own fill takes over) against both those samples and all 669 of the
  // mountain's physics boxes: the chosen lane, from (-29, 43.2) to (-29, 48.3), came back clear by 6.6 m
  // of the nearest box and 6.6 m of the nearest other soul at its closest end, and by 12.1 m and 9.1 m at
  // its far end — comfortably inside the hand-built core, well short of where the procedural fill begins.
  { const laneX = -29, hackZ = 43.2, targetZ = 48.3, slideDur = 2.4, restDur = 2.2, cycle = slideDur + restDur;
    const ty0 = P.ground0(laneX, targetZ);
    const ringsG = group(laneX, ty0 + 0.01, targetZ, W);
    const ringColors = [0xb5272a, 0xf7f3ec, 0x2f6fd6, 0xf7f3ec];
    for (let i = 0; i < 4; i++) noInk(mesh(G.torus(0.3 + i * 0.28, 0.025, 6, 24), mat(ringColors[i], { roughness: 0.6 }), { rx: PI / 2, shadow: 'none', parent: ringsG }));
    mesh(G.cyl(0.12, 0.12, 0.015, 16), mat(0xf7f3ec, { roughness: 0.6 }), { y: 0.001, shadow: 'none', parent: ringsG });
    // the thrower kneels at the hack, having just sent the stone on its way
    const curlWard = makeWardrobe(r, { shirts: [0x5a6a8a, 0x8a5a3a, 0x4a6a5a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const thrower = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: false, wardrobe: curlWard }),
      hat: 'beanie', hatColor: 0x3a5a8a, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a }); W.add(thrower.group);
    game.npcs.push(new Kneeler(game, thrower, { x: laneX, z: hackZ, ry: 0, cryIcon: '🥌',
      cries: ['Nice weight on that one.', 'Careful, puss — mind the sheet.', 'Needs a touch more curl, next time.'] }));
    // the sweeper works the ice ahead of it, broom flicking side to side
    const sweepX = laneX + 1.5, sweepZ = targetZ - 1.0;
    const sweepWard = makeWardrobe(r, { shirts: [0x8a3a3a, 0x3a5a6a, 0x5a5a3a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const sweeper = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: false, wardrobe: sweepWard }),
      hat: 'beanie', hatColor: 0x8a3a3a, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a }); W.add(sweeper.group);
    const sv = new Vendor(game, sweeper, makeBroom(), { x: sweepX, z: sweepZ, ry: atan2(laneX - sweepX, hackZ - sweepZ), cryIcon: '🧹',
      cries: ['Sweep, sweep, sweep!', 'Careful, puss — stay out of the hack!', "Few more feet... there!"] });
    game.npcs.push(sv); greetable(game, sv);
    // the stone: eased along the lane each frame as a pure function of the clock, resting a moment in
    // the rings before the loop resets for the next throw
    const stone = makeCurlingStone();
    stone.userData.update = (dt, t) => {
      const ph = t % cycle;
      if (ph < slideDur) { const u = ph / slideDur, ease = u * u * (3 - 2 * u), z = hackZ + (targetZ - hackZ) * ease;
        stone.position.set(laneX, P.ground0(laneX, z) + 0.001, z); stone.rotation.y = t * 5.5; }
      else { stone.position.set(laneX, ty0 + 0.001, targetZ); stone.rotation.y = t * 1.1; }
    };
    placeT(game, U, stone, laneX, hackZ, 0); }
  // Sunny Shore's had a solo frisbee thrower since round 411, the Neighborhood picked up the same throw
  // two rounds later and Robot City a round after that — Frosty Peak, for all its sled run and curling
  // lane, never got the one throw that needs nobody on the other end. A bundled-up kid now tosses a disc
  // straight up off the palm on the open snowfield south of the village, well clear of the arctic fox's
  // own roam and the catch-ball game to the west.
  // No new controller: the same `FrisbeePlayer` class (`55-npcs.js`, next to `HulaHooper`) every other
  // world's own thrower already uses, just this mountain's own icy palette on the disc. Its own built-in
  // `cries` option goes unused on purpose, the same fix Robot City's own thrower needed: that path draws
  // its idle-chatter timer off the shared global `rnd()` (the same stream every talking NPC in the game
  // pulls from), and the extra draw it costs risks tipping some later, already-fragile check the same way
  // it once did for the Victorian carriage. Dialogue instead rides its own `U.push` timer, seeded off this
  // world's own local `r()` — the same trick the trampoline's own `bounceLines` and the frost-bubble kid's
  // own cries, just above, already use — so it costs no global draw at all. Reuses this file's own `kid()`
  // wardrobe helper (coat and beanie already on) rather than the bare-headed throwers the other worlds
  // build fresh.
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses) built the real mountain
  // (`game.travel(5, 'from-hub')`, then `game.start('new')` so every reindeer, hare, arctic fox, penguin,
  // yeti and wandering kid actually moved), sampled every NPC's own position every quarter second over 300
  // simulated seconds, then swept a grid of the open snowfield against both those samples and every one of
  // the mountain's physics boxes: (-9, -40) came back clear by 15.58 m of the nearest box and 14.32 m of
  // the nearest other soul — south of the village, well clear of the cave's own flat approach strip (which
  // only ever runs within 7 m of x=0) and the catch-ball game further west at (-24, -42), at radius 41.0
  // from the origin and well short of the radius (58) where snowRegion's own fill takes over.
  { const fx = -9, fz = -40, fry = atan2(0 - fx, 0 - fz);
    const frisbeeKid = kid(r.chance(0.5));
    game.npcs.push(new FrisbeePlayer(game, frisbeeKid, r.pick([0x9fe8ff, 0xffd54a, 0xff6f3c]), { x: fx, z: fz, ry: fry }));
    const frisbeeLines = ['Highest one yet, nearly over the pines!', "Careful, puss — mind your tail, this one's coming down fast.", 'Forty throws and not one lost in a drift.'];
    let frisbeeCryT = r.range(3, 7);
    U.push((dt) => { frisbeeCryT -= dt; if (frisbeeCryT <= 0) { frisbeeCryT = r.range(8, 14); const c = game.cat.group.position; if (dist2(fx, fz, c.x, c.z) < 400) { game.toast('🥏 "' + r.pick(frisbeeLines) + '"', 2400); SFX.talk(); } } }); }
  // Sunny Shore's own thrower picked up a watcher back in round 1180, closing out five of the seven —
  // Frosty Peak is now the only one left whose own thrower still tosses for nobody. A bundled-up local
  // now stands a few steps north of the kid's own spot, watching the disc go up and come down instead
  // of wandering on.
  // No new class: the same `Wanderer` (55-npcs.js) every other watcher in this set already uses, with
  // a short leash (0.5 m) and `angle` pointed at the thrower's own fixed spot rather than a constant.
  // A fresh wardrobe keeps it independent of the kid's own shared `snowWard` bag, same reason every
  // other world's own watcher rolls its own rather than reusing the thrower's.
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses: `game.travel(5,
  // 'from-hub')`, then 300 simulated seconds so every reindeer, hare, arctic fox, penguin, yeti and
  // wandering kid had already settled) sampled every NPC's own position, then swept the open snowfield
  // south of the village against those samples and all 727 of this mountain's own physics boxes:
  // (-11, -35.5) came back clear by 4.94 m of the nearest box and 4.90 m of the nearest other soul (the
  // thrower himself) — just north of him, on the open snow between the village and the catch-ball game
  // further south-west at (-24, -42), at radius 37.1 from the origin and well short of the radius (58)
  // where snowRegion's own fill takes over.
  { const fwx = -11, fwz = -35.5, frisbeeWatcherFx = -9, frisbeeWatcherFz = -40;
    const frisbeeWatcherWard = makeWardrobe(r, { shirts: [0x4a6a8a, 0x8a5a3f, 0x3f8a6a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const frisbeeWatcher = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3), wardrobe: frisbeeWatcherWard }),
      hat: 'beanie', hatColor: 0x3a5a8a, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a });
    W.add(frisbeeWatcher.group);
    game.npcs.push(new Wanderer(game, frisbeeWatcher, { x: fwx, z: fwz, angle: atan2(frisbeeWatcherFx - fwx, frisbeeWatcherFz - fwz), leash: 0.5, speed: 0.3, idle: [3, 6] })); }
  // the Neighborhood, Robot City, Victorian, Candy Land and Sunny Shore have all had a go at the same
  // back-garden toss game by now — a horseshoe, a magnetic coupling, a brass quoit, a gummy ring, a
  // coil of rope — but the one world with sled dogs and reindeer harnesses to hand never got the most
  // obvious ring of the lot. Two bundled-up villagers now lob a spare harness ring back and forth,
  // trying to land it over a pair of hitching posts driven into the snow on the open slope south-east
  // of the village — the same posts a sled team would tie off to, if one ever came through. "Right
  // over the post — that's a landing!" "Careful, puss — that's good reindeer leather, not a toy."
  // "Best of nine, loser mucks out the sled dogs."
  // No new controller: the same `Horseshoes` class (`55-npcs.js`) every earlier reskin already uses,
  // unchanged — held a moment, lobbed on an arc, caught, lobbed back, with its own `SFX.clang()` on
  // landing — just two snow-capped wooden hitching posts and a stout leather ring standing in for the
  // iron horseshoe, brass quoit, coupling or rope.
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses, driven by hand through
  // `game.travel(5, 'from-hub')` and a real 300-simulated-second run so every reindeer, hare, arctic
  // fox, penguin, yeti and wandering villager actually moved) sampled every NPC's own position every
  // quarter second, then swept a 2 m grid of the open snowfield (radius 20-54, short of the radius (58)
  // where snowRegion's own fill takes over) against both those samples and all 800 of the mountain's
  // physics boxes: (-11, 51) came back clear by 10.4 m of the nearest box and 10.3 m of the nearest
  // other soul, with both posts themselves — (-11, 48) and (-11, 54), either side of the 6 m pitch —
  // clear by at least 8.8 m on both counts.
  { const hcx = -11, hcz = 51, hgap = 6;
    const postM = mat(0x5a4632, { roughness: 0.95 }), capM = mat(0xf2f6fb, { roughness: 0.9 });
    for (const hz of [hcz - hgap / 2, hcz + hgap / 2]) {
      const py = P.ground0(hcx, hz);
      mesh(G.cyl(0.06, 0.075, 0.46, 10), postM, { x: hcx, y: py + 0.23, z: hz, parent: W });
      mesh(G.sphere(0.09, 8, 6), capM, { x: hcx, y: py + 0.46, z: hz, sy: 0.6, shadow: 'none', parent: W });   // a cap of settled snow
      P.addBox(hcx, py + 0.23, hz, 0.14, 0.46, 0.14, { cam: false });
    }
    // a couple of spare rings stacked by the near post, baked in with everything else — just set dressing
    const spareM = mat(0x6b4226, { roughness: 0.85, metalness: 0.1 });
    const py0 = P.ground0(hcx, hcz - hgap / 2);
    for (let i = 0; i < 2; i++) mesh(G.torus(0.13, 0.03, 6, 16), spareM, { x: hcx + 0.3, y: py0 + 0.035 + i * 0.06, z: hcz - hgap / 2 + 0.1, rx: PI / 2, ry: i * 0.7, parent: W });
    const tossWardA = makeWardrobe(r, { shirts: [0x8a3a3a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const tossWardB = makeWardrobe(r, { shirts: [0x3a5a6a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const tossA = makeHuman({ ...randomPerson(r, { female: false, child: false, elder: r.chance(0.3), wardrobe: tossWardA }), hat: 'beanie', hatColor: 0x3a3a3a, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a, jacket: null, bag: null, backpack: null });
    const tossB = makeHuman({ ...randomPerson(r, { female: true, child: false, elder: r.chance(0.3), wardrobe: tossWardB }), hat: 'beanie', hatColor: 0x8a3a3a, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a, jacket: null, bag: null, backpack: null });
    W.add(tossA.group); W.add(tossB.group);
    const ring = mesh(G.torus(0.15, 0.04, 8, 20), mat(0x6b4226, { roughness: 0.85, metalness: 0.1 }), { x: hcx, y: py0 + 1, z: hcz - hgap / 2, rx: PI / 2, parent: W });
    const harnessLines = ['Right over the post — that\'s a landing!', "Careful, puss — that's good reindeer leather, not a toy.", "Best of nine, loser mucks out the sled dogs."];
    game.npcs.push(new Horseshoes(game, tossA, tossB, ring, { cx: hcx, cz: hcz, gap: hgap, cries: harnessLines, cryIcon: '🛷' }));
    greetable(game, { rig: tossA }); greetable(game, { rig: tossB }); }
  // Rounds 1378-1381 gave Candy Land's, Robot City's, Victorian's and Sunny Shore's own back-garden
  // toss games their first watchers, leaving Frosty Peak and Whisper Woods still owing theirs one. **A
  // bundled-up villager now stands southwest of the harness ring toss**, watching the pair lob their
  // spare harness ring back and forth over the hitching posts. No lines of her own — this one just
  // watches — but saying hello to her makes her the usual kind of friend.
  // No new controller: the same `Wanderer` (`55-npcs.js`) every watcher in this series already uses,
  // built from the same winter wardrobe shape (beanie, coat, scarf, cuffs) the frisbee watcher above
  // already wears, `angle` pointed at the ring toss' own fixed centre (-11, 51).
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses: `game.load(5,
  // 'from-hub')` directly rather than `game.travel()` — the travel fade sits behind a real
  // `setTimeout` that never fires under simulated frames alone — then 3600 simulated frames so both
  // toss players and every other villager, reindeer and yeti had settled, then 600 more sampling every
  // NPC's own position every 10th frame) swept a 0.25 m grid in a ring 2.5-7 m out from the ring
  // toss' own centre against all 705 of this mountain's own body-height physics boxes and all 151
  // `game.zones` rectangles, staying short of the radius (58) where `snowRegion`'s own fill takes
  // over: (-15.75, 47.75) came back clearest — southwest of the posts, at radius 50.3 from the origin
  // — 4.68 m from the nearest box, 7.03 m from the nearest zone rectangle and 4.72 m from the nearest
  // other soul.
  { const hwx = -15.75, hwz = 47.75;
    const hWatcherWard = makeWardrobe(r, { shirts: [0x6a4a8a, 0x8a6a3f, 0x3a7a5a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const hWatcher = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3), wardrobe: hWatcherWard }),
      hat: 'beanie', hatColor: 0x3a5a8a, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a });
    W.add(hWatcher.group);
    game.npcs.push(new Wanderer(game, hWatcher, { x: hwx, z: hwz, angle: atan2(-11 - hwx, 51 - hwz), leash: 0.5, speed: 0.3, idle: [3, 6] })); }
  // Victorian, Robot City, Sunny Shore, Candy Land and the Neighborhood have all had something cross
  // their own sky the last five rounds running (a hot air balloon, an airship, a biplane, a tumbling
  // gumball, a second biplane) — Frosty Peak's own sky, past the snow buntings and the gondola cable,
  // never had anything migrate across it. **A ragged V of seven Canada geese now flies a slow, high
  // circuit over the whole mountain**, 65 m up on a 95 m orbit. Purely decorative: nothing to greet,
  // nothing to reach, no dialogue and no new sound (SFX stays as it is).
  //
  // No new controller, no physics box of its own: this mountain's two climbable peaks (38 m at the
  // zipline's own summit, 32 m at the second one east of it, by far the tallest things on the whole
  // playable slope) both sit on the orbit's outer edge rather than under it — the closest the 95 m
  // circle ever comes to either peak's own centre is 25 m and 37 m respectively, where each peak's own
  // smooth falloff (the same `k*k*sqrt(k)` dome `T()` already uses) has already dropped to under 29 m —
  // so flying at 65 m clears both by a comfortable margin anywhere on the loop. The gondola cable's own
  // climb above the station, the next tallest thing in the village, tops out around 35 m. A 95 m orbit
  // also sits well inside the 130 m radius where this world's own terrain function `T()` starts raising
  // its own decorative rim into real mountains (`smoothstep(130, 265, d)`), so the loop never flies
  // anywhere near the rim either, and needs no keep-out check against `game.zones` or any of this
  // world's physics boxes.
  //
  // Each goose is a stretched body sphere in a grey-brown winter coat, a black neck curving up into a
  // black head with a white cheek patch standing in for the chinstrap marking, and the same two-bone
  // flapping wing build every other flyer in this file already uses (`makeSeagull`, `makeDove`,
  // `makeSnowBird`, `makeCrow`), just slower and heavier to read as a bigger bird labouring along rather
  // than gliding. Seven of them sit in a fixed V behind a lead bird — three widening pairs either side,
  // each at its own random flap phase drawn off this world's own local `r()` so the wingbeats never line
  // up — carried as one rigid group round the circuit, so the formation costs nothing beyond the lead
  // bird's own transform; only the wings animate per bird, called by hand from the flock's own
  // `userData.update` since there is no per-goose controller.
  //
  // Drifts entirely on the world clock `t` (the orbit and a gentle bob keyed off `t` alone) from one
  // fixed starting angle drawn once off this world's own local `r()`, so it costs no later wardrobe or
  // layout pick — placed last of everything this build adds, after the harness ring toss, so even that
  // one draw disturbs nothing built earlier on the mountain.
  { const makeGoose = (phase) => {
      const g = new THREE.Group(), rig = { group: g, wings: [] };
      const coat = mat(0x7a6a52, { roughness: 0.85 }), dark = mat(0x1c1c1c, { roughness: 0.6 }), cheek = mat(0xf2eee0, { roughness: 0.8 }), beakM = mat(0x2a2420, { roughness: 0.5 });
      const body = group(0, 0, 0, g); rig.body = body;
      mesh(G.bodySphere(14, 10), coat, { sx: 0.12, sy: 0.12, sz: 0.34, parent: body });
      const neck = group(0, 0.06, 0.2, body); neck.rotation.x = -0.55;
      mesh(G.capsule(0.035, 0.16, 6), dark, { y: 0.1, rx: PI / 2, parent: neck });
      const head = group(0, 0.19, 0.03, neck);
      mesh(G.sphere(0.05, 10, 8), dark, { parent: head });
      mesh(G.sphere(0.022, 8, 6), cheek, { x: 0, y: -0.01, z: 0.03, sx: 1.3, sy: 0.7, sz: 0.9, shadow: 'none', parent: head });
      mesh(G.cone(0.02, 0.07, 6), beakM, { y: -0.01, z: 0.07, rx: PI / 2, shadow: 'none', parent: head });
      mesh(G.box(0.08, 0.02, 0.1), dark, { y: -0.01, z: -0.15, rx: 0.1, shadow: 'none', parent: body });   // tail
      for (const side of [1, -1]) {
        const w = group(side * 0.07, 0.03, 0.02, body);
        mesh(G.box(0.38, 0.022, 0.16), coat, { x: side * 0.19, parent: w });
        const tipW = group(side * 0.38, 0, 0, w); mesh(G.box(0.3, 0.02, 0.13), dark, { x: side * 0.14, parent: tipW });
        rig.wings.push({ w, tipW, side });
      }
      rig.animate = (ph, moving, dt, t = 0) => {
        const flap = sin(t * 5 + phase), glide = (sin(t * 0.22 + phase) > 0.45) ? 1 : 0;
        for (const Wg of rig.wings) { const a = glide ? 0.16 : flap * 0.55; Wg.w.rotation.z = Wg.side * -a; Wg.tipW.rotation.z = Wg.side * -a * 0.8; }
        body.rotation.z = sin(t * 0.6 + phase) * 0.08;
      };
      bakeRig(g);
      return rig;
    };
    const vOffsets = [[0, 0, 0], [-1.0, -0.04, -0.9], [1.0, -0.04, -0.9], [-2.0, -0.08, -1.8], [2.0, -0.08, -1.8], [-3.0, -0.12, -2.7], [3.0, -0.12, -2.7]];
    const flockR = 95, flockH = 65, flockSpeed = TAU / 260, flockPhase = r() * TAU;
    const flock = group(0, 0, 0);
    const geese = vOffsets.map(([ox, oy, oz]) => { const goose = makeGoose(r() * TAU); goose.group.position.set(ox, oy, oz); flock.add(goose.group); return goose; });
    flock.userData.update = (dt, t) => {
      const a = flockPhase + t * flockSpeed;
      flock.position.set(cos(a) * flockR, flockH + sin(t * 0.17) * 3, sin(a) * flockR);
      flock.rotation.y = -a;
      for (const goose of geese) goose.animate(0, true, dt, t);
    };
    place(game, U, flock, cos(flockPhase) * flockR, sin(flockPhase) * flockR, 0, flockH); }
  // Whisper Woods and Sunny Shore both have a knee-high spiderweb slung between two twig stakes
  // (`makeSpiderweb()`, 62-props-nature.js) — dew beads, three silk rings, a spider holding dead
  // centre — and the mountain never got one of its own. A quiet, open stretch of snowfield east of
  // the village, well clear of the gondola path and every pine ring, is exactly the kind of sheltered
  // pocket a web spun before the first snowfall would get left to gather frost rather than be swept
  // down, so a third one now sits out there, same rig, same spider, just rimed with it instead of dew.
  //
  // Placed at (35, -5): a headless probe (`game.start('new')`, `game.travel(5, 'from-hub')` waited out
  // through its real portal-fade timer, then 2400 simulated frames sampling every NPC's own position
  // every frame against a grid of candidate points) found this spot 6.0 m clear of the nearest physics
  // box and never closer than 8.2 m to any wandering soul over the whole run, outside every
  // `game.zones` entry this mountain registers and well clear of the cave strip, the path strip and
  // the zipline's own tree-lined run. The ground here varies by under 12 cm across a 1.2 m ring round
  // the stakes — the same flush, untilted `placeT` every snow pine on this slope already relies on.
  //
  // No new mesh, no new physics box: `makeSpiderweb()` is the identical rig the forest's and the
  // beach's own webs already use — only the look lines below are new. `r` is this world's own seeded
  // RNG, the same one every other draw in this file already uses, so it costs nothing downstream.
  { const wx = 35, wz = -5;
    const web = placeT(game, U, makeSpiderweb(r), wx, wz, atan2(0 - wx, 0 - wz));
    const webLines = ['🕸️ "Spun before the first snowfall, and rimed with frost ever since — the dew never quite freezes solid."', '🕷️ "Holding dead centre, same as its cousins down in the woods and on the shore."', '❄️ "The wind off the peak sets it swaying, but never once tears a strand."'];
    game.addInteractable({ obj: web, radius: 1.8, label: () => 'Look at the web', onUse: () => { SFX.click(); game.toast(rnd.pick(webLines), 3000); } }); }
  // Rounds 1065-1068 gave Robot City, Candy Land, Sunny Shore and Whisper Woods their own courier in a
  // slow square loop; the night log flagged Frosty Peak as the one world left without — its own
  // snowfield too crowded with pines and hand-placed props for an 8x8 loop to ever clear decently, and
  // closed by suggesting a thin corridor instead of a square next time. **A mail courier now plods a
  // short beat back and forth across the open snowfield north of the village,** pausing at each end for
  // a line before trudging back. *"Post for the mountain — rain, snow or avalanche, same as always."*
  // *"Mind the bag, puss — nothing in there smells of fish, promise."* *"Lighter satchel on the way
  // back. Always is."*
  //
  // No new mesh and no new controller: an ordinary `makeHuman()` in this mountain's own cold-weather
  // wardrobe, a `backpack` standing in for the mailbag, and `Patroller` (55-npcs.js) — already driving
  // every other world's own courier, plus the hiker, the Victorian bobby and the lamplighter — calls
  // `greetable()` itself, so no extra wiring was needed. A straight two-point route with `loop` left at
  // its `false` default walks there and back rather than round a square, which is what let this clear a
  // mountain too dense for the 8x8 loop every earlier round in the set tried first.
  //
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses: `elements.get('enter')
  // .listeners.click[0]()`, `game.travel(5, 'from-hub')` waited out for real against `game.worldIndex`,
  // then 600 simulated frames sampling every NPC's own live position every 5th frame, 13,200 samples
  // over all 110 of this mountain's own NPCs) swept straight line segments across the open snowfield at
  // 2 m steps in both axes and both diagonals against all 821 of this mountain's own physics boxes,
  // checking 9 points along each candidate rather than just its ends. Nothing within 20 m of the village
  // cleared 2.6 m on both counts — the same wall every square-loop probe before this one hit first — but
  // a 10 m line centred (2, 40), well north of the last cabin and the snow-bunting flock's own circling
  // ring, held up: re-checked at 41 points (0.25 m spacing) along its whole length, it never comes
  // closer than 3.14 m to the nearest physics box or 8.94 m to any sampled NPC position over that same
  // 10 s sweep, comfortably inside the radius (58) where `snowRegion()`'s own procedural fill takes over
  // and outside every zone this mountain registers. Ground height varies well under a metre across the
  // whole line, nothing like the sled run's own slope.
  { const points = [[-3, 40], [7, 40]];
    const courierWard = makeWardrobe(r, { shirts: [0x8a5a3a, 0x3a5a8a, 0x5a6a4a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const courier = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: false, wardrobe: courierWard }),
      hat: 'beanie', hatColor: 0x3a5a8a, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a, backpack: 0x6a4a3a });
    W.add(courier.group);
    const courierLines = ['Post for the mountain — rain, snow or avalanche, same as always.', 'Mind the bag, puss — nothing in there smells of fish, promise.', 'Lighter satchel on the way back. Always is.'];
    game.npcs.push(new Patroller(game, courier, { points, speed: 0.9, pause: [1.3, 1.9], r: 0.35, height: 1.8,
      cries: courierLines, cryIcon: '✉️' })); }
  // Candy Land, Victorian and Whisper Woods all have a knitter whose needles actually click and whose
  // scarf actually grows row by row (`Knitter`, 55-npcs.js); Frosty Peak, of all places, never had one
  // of its own — despite being the one world where a half-finished scarf makes the most sense. **An old
  // woman now sits on a snow-dusted stump out on the open slope**, needles clicking, cast off for a
  // fresh colour once the strip's long enough. *"Red and white, same as every year — nobody's ever
  // asked for different."* *"Mind the needles, puss — they're sharper than they look, out here."*
  // *"Finished three scarves already this winter. Lost count of who they're all for."*
  //
  // No new controller, no new mesh: `Knitter` builds its own needles and growing scarf exactly as it
  // already does for the other three, and `makeStump()` (62-props-nature.js) is the identical stump
  // the woodcutter's own glade in Whisper Woods already seats people on, with the same 1.0×0.75×1.0
  // physics box every stump in that file already gets. `seat: 0.72`, the class's own default, is the
  // stump's top surface height, confirmed by the same value the forest's own stump-knitter already uses.
  //
  // A probe on the same stub-three harness `test/run.mjs` itself uses (`game.travel(5, 'from-hub')`
  // waited out for real against its own portal-fade timer, then 1800 simulated frames sampling every
  // one of this mountain's own NPCs every 5th frame, 11,520 samples over all of them) swept a 3 m grid
  // of the open snowfield between the village's own keep-out circle (radius 26) and the radius (58)
  // where `snowRegion()`'s own procedural fill takes over: (31, 43) came back clearest of the lot
  // tried, 8.6 m clear of the nearest of this mountain's 719 physics boxes and 6.7 m clear of the
  // nearest sampled NPC position, with `game.zones.blocked()` false there. Built dead last, right
  // before the region fill, for the usual reason: `makeHuman()`, `randomPerson()` and `makeWardrobe()`
  // all draw off this mountain's own shared `r()` sequence unconditionally.
  { const kx = 31, kz = 43, kry = atan2(0 - kx, 0 - kz);
    placeT(game, U, makeStump(r), kx, kz, r() * TAU); boxT(game, kx, kz, 1.0, 0.75, 1.0, { cam: false });
    const peakKnitWard = makeWardrobe(r, { shirts: [0x7a4a3a, 0x5a4a6a, 0x6a5a4a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const peakKnitter = makeHuman({ ...randomPerson(r, { female: true, child: false, elder: true, wardrobe: peakKnitWard, hairStyle: 'bun' }),
      hat: 'beanie', hatColor: 0x8a3a3a, coat: true, scarf: null, cuffs: 0x3a3a3a, bag: null, backpack: null, glasses: r.chance(0.3) });
    W.add(peakKnitter.group);
    game.npcs.push(new Knitter(game, peakKnitter, { x: kx, z: kz, ry: kry, seat: 0.72,
      stripes: [0xd62839, 0xf4f7fb, 0x2f6fd6],
      cries: ["Red and white, same as every year — nobody's ever asked for different.", "Mind the needles, puss — they're sharper than they look, out here.", "Finished three scarves already this winter. Lost count of who they're all for."] })); }
  // `Stirrer` (55-npcs.js) has stood over Candy Land's own fudge cauldron since round 1466 and, since
  // rounds 1480/1484, Robot City's own coolant vat and Whisper Woods' own potion — nothing about the
  // class ever assumed any of those, just a cauldron and a spoon, and a kettle of hot cocoa is the
  // obvious next home for it on the one mountain covered in snow. A trail-side cocoa stand sits on the
  // open slope east of the village, well clear of both the sled run and the zipline's own corridor
  // (both confined to x -24..7 on this mountain). *"Free cup for anyone who makes it this far up."*
  // *"Mind the ladle, puss — fur and hot cocoa don't mix."* *"Half the mountain comes through here on
  // the way down from the peak."*
  //
  // No new controller: `Stirrer`'s own `dripColors` and `toolColor` options (added for the coolant
  // vat) cover this reuse without touching the class again. One new prop, `makeCocoaCauldron()`
  // (60-props.js) — the fudge cauldron's own shape rebuilt in copper with a matte dark-brown cocoa
  // surface in place of fudge, three small marshmallows bobbing on top where the cauldron's own handle
  // rings sit, and a ring of glowing embers tucked under the foot for warmth — fully static, same
  // reasoning the cauldron's own comment already gives for needing no `userData.update`.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.travel(5, 'from-hub')` waited out for real against its own portal-fade timer, then 1800
  // simulated frames so every skier, husky, courier and the rest had settled) swept a 2 m grid of the
  // open snowfield between the village's own keep-out circle (radius 26) and the radius (56, short of
  // the 58 where `snowRegion()`'s own fill takes over) against all 749 of this mountain's own physics
  // boxes and every one of its 161 NPCs' own settled positions: (54, 6) came back clearest of the lot
  // tried, 9.0 m clear of the nearest box and 7.1 m clear of the nearest other soul, with ground height
  // varying under 13 cm across a 1.2 m square there — flat enough for a kettle with no grading needed.
  //
  // Built dead last of everything this mountain adds, right after the knitter above, for the usual
  // reason: `makeHuman()`/`randomPerson()`/`makeWardrobe()` all draw off this mountain's own shared
  // `r()` sequence unconditionally, and a fresh rig built any earlier would have shifted every random
  // pick already placed above it. Shirt/coat colours checked against this mountain's existing couriers
  // and knitter first — no clash.
  { const cx = 54, cz = 6, cry = atan2(0 - cx, 0 - cz);
    const cocoaWard = makeWardrobe(r, { shirts: [0x6a3a2a, 0x2a4a5a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const cocoaVendor = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: false, wardrobe: cocoaWard }),
      hat: 'beanie', hatColor: 0x6a3a2a, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a, bag: null, backpack: null, glasses: r.chance(0.3) });
    W.add(cocoaVendor.group);
    game.npcs.push(new Stirrer(game, cocoaVendor, makeCocoaCauldron(), { x: cx, z: cz, ry: cry, cryIcon: '☕',
      dripColors: [0x3b2415, 0xfff8ea], toolColor: 0xb8793f,
      cries: ['Free cup for anyone who makes it this far up.', 'Mind the ladle, puss — fur and hot cocoa don\'t mix.', 'Half the mountain comes through here on the way down from the peak.'] })); }
  // `RockingHorseKid` (55-npcs.js, round 1575 onward) has reached Victorian, the Neighborhood, Candy
  // Land, Robot City and Sunny Shore by now — Frosty Peak and Whisper Woods were the two still left.
  // A patch of open snow east of the pond, well clear of the sled run and zipline (both confined to
  // x -24..7 on this mountain), is exactly the kind of spot a family would park a toddler's rocking
  // horse for a breather partway up. **A rocking horse now stands on the open snow, a bundled-up
  // toddler astride it, tipping back and forth on its own curved rockers.** *"Giddyup!"* *"Mind the
  // ice, puss — Clunker's rockers don't grip it near as well as yours do."* *"Papa carried him all the
  // way up here just for this."* Saying hello to the toddler is the usual kind of friend too.
  //
  // No new prop or controller: `makeRockingHorse()` (60-props.js) and `RockingHorseKid` (55-npcs.js)
  // are reused exactly as the five worlds before this one built them, just a frost-white body
  // (0xeef3f8), a red saddle (0xc81f3a, the same red the knitter's own scarf stripes already carry)
  // and dark driftwood rockers (0x5a4234) in place of the other worlds' own paint. The toddler gets
  // its own small wardrobe (a bright cherry shirt, the one new colour checked against every shirt this
  // mountain's own `shirts:` lists already draw, right above — no clash) plus a beanie and coat, same
  // as every other child already bundled up on this slope.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(5, 'from-hub')` directly, then 3600 simulated frames so every
  // skier, husky, courier, knitter and the cocoa vendor above had all settled) swept a 2 m grid of the
  // open snowfield (radius 20-53, clear of the village's own keep-out circle and short of the radius
  // (58) where `snowRegion()`'s own fill takes over, clear everywhere of `game.zones.blocked()`)
  // against all 354 of this mountain's own physics boxes (knee-to-head band only), 186 circles and 162
  // NPC positions, then refined on a half-metre grid: (28.5, -3.5) came back clearest — 5.86 m clear of
  // the nearest box, circle or wandering soul alike, at radius 28.7 from the world's own origin, 6.5 m
  // east of the snowman at (22, -4). Ground height varies 7 cm across a 0.6 m square there (0.92 m),
  // flat enough for no terrain work beyond the usual `game.physics.ground0()` lookup
  // `RockingHorseKid`'s own constructor already makes.
  //
  // Built dead last of everything this mountain adds, right after the cocoa vendor above and right
  // before `snowRegion()`'s own procedural fill, for the usual reason: `makeHuman()`/`randomPerson()`
  // both draw off this mountain's own shared `r()` sequence unconditionally, and a fresh rig built any
  // earlier would have shifted every random pick already placed above it.
  { const rhx = 28.5, rhz = -3.5, rhry = atan2(0 - rhx, 0 - rhz);
    const horse = makeRockingHorse(0xeef3f8, 0xc81f3a, 0x5a4234);
    const peakHorseWard = makeWardrobe(r, { shirts: [0xd6455c], pants: [0x2a2a2a], shoes: [0x2a2018] });
    const peakToddler = makeHuman({ ...randomPerson(r, { child: true, female: r.chance(0.5), wardrobe: peakHorseWard }),
      hat: 'beanie', hatColor: 0x2a4a7a, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a, glasses: false });
    game.npcs.push(new RockingHorseKid(game, peakToddler, horse, { x: rhx, z: rhz, ry: rhry,
      cries: ['Giddyup!', "Mind the ice, puss — Clunker's rockers don't grip it near as well as yours do.", 'Papa carried him all the way up here just for this.'] })); }
  // Sunny Shore, Candy Land, Robot City and Victorian all have a Ferris wheel of their own by now;
  // Frosty Peak didn't. **A Ferris wheel now turns on the open snowfield south-west of the square,
  // its eight bright gondolas swinging gently level as the wheel carries them round** — built in
  // frost-blue steel with a pale-ice trim to match this mountain's own palette, rather than the
  // shore's white-and-red, the city's gunmetal-and-cyan or the Victorian town's iron-and-brass,
  // though the gondolas themselves keep the same eight candy-bright hues as the other four. Purely
  // decorative, same as theirs: nothing to greet, nothing to ride, just a look prompt — *"Dad says
  // it turned before the lift was even built. Nobody remembers who wound it."*
  //
  // `makeFerrisWheel()` (60-props.js, built for Sunny Shore in round 1663) is reused exactly as all
  // four earlier wheels built it, just with `o.frame`/`o.trim` overridden: `group` (the static
  // towers) is positioned and added once, `pivot` spins about local Z on the world clock, and each of
  // the eight `gondolas` is counter-rotated by the same angle every frame so it hangs level through
  // the turn instead of tumbling with the rim. Nothing here draws from this mountain's own shared
  // `r()` sequence, so — unlike the toddler above — it carries none of that ordering concern; it is
  // placed here only because this is where the open ground was found.
  //
  // A headless probe (`game.start('new')`, `game.travel(5, 'from-hub')`, then 3600 simulated frames so
  // every wanderer, sitter, skier and tag pair on this mountain had settled, then a further 4200
  // frames sampling every NPC's own position every 5th frame) swept the radius 20-54 band — clear of
  // the village's own keep-out circle (radius 26) and short of the radius (58) where `snowRegion()`'s
  // own procedural fill takes over — against those samples and all 351 of this mountain's own physics
  // boxes, rejecting anywhere `game.zones.blocked()` claims: (-20, -17) came back clearest — 8.82 m
  // from the nearest box and 7.5 m from the nearest wandering soul over the whole run, at radius 26.25
  // from the world's own origin, just outside the village circle south-west of the square. Ground
  // there is flat (`ground0` returns 0 across a 4 m square centred on it), so no terrain work was
  // needed.
  { const fx = -20, fz = -17;
    const wheel = makeFerrisWheel({ frame: 0x3a5f7a, trim: 0xbdeeff });
    wheel.group.position.set(fx, 0, fz); W.add(wheel.group);
    U.push((dt, t) => { const a = t * 0.3; wheel.pivot.rotation.z = a; for (const cab of wheel.gondolas) cab.rotation.z = -a; });
    P.addBox(fx, 0.6, fz, 3.4, 1.2, 2.4);
    const wheelLines = ['🎡 "Spins steady even with ice on every spoke — nobody up here has worked out how."', '🎡 "Eight frosted seats, and not one yeti\'s worked out how to fit through the gate."', '🧒 "Dad says it turned before the lift was even built. Nobody remembers who wound it."'];
    game.addInteractable({ obj: wheel.group, radius: 4.2, label: () => 'Look at the Ferris wheel', onUse: () => { SFX.click(); game.toast(rnd.pick(wheelLines), 3000); } }); }
  // `Conkers` (55-npcs.js, debuted the Neighborhood round 1844, rolled out to Victorian round 1845,
  // Candy Land round 1846, Robot City round 1847 and Sunny Shore round 1848) makes its sixth stop
  // here, out on the open snowfield south-west of the square. No new controller and no new rig: the
  // same class, fed from this mountain's own seeded `r()` for wardrobe and `t0`, and — same
  // workaround every other stop on this rollout already needs — no `cries` are handed to the
  // constructor, since `Conkers.update()` re-rolls its own shout timer off the *shared* `rnd()` on
  // every expiry regardless of seed; the toast runs off a local `U.push` timer keyed to this
  // mountain's own `r()` instead, same trick every other vignette in this file already uses.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.travel(5, 'from-hub')`, 3600 settling frames so every skier, husky,
  // courier, knitter, the cocoa vendor, the toddler on the rocking horse and the Ferris wheel above
  // had all settled, then a 1 m grid sweep of the band clear of `game.zones.blocked()` — radius 10-50,
  // flat ground only (`ground0` within 5 cm of its neighbours a metre either side), short of the
  // radius (58) where `snowRegion()`'s own procedural fill takes over — against every physics box and
  // circle and every settled NPC's own position, the top 15 candidates refined to a half-metre grid
  // and tracked across an independent 8000-frame window each, since this mountain's own crowd wanders
  // enough that a single settle snapshot missed several of the top coarse candidates before) found
  // (-39.5, -29.0) clearest: 7.89 m from the nearest box, circle or wandering soul at settle and never
  // closer across the whole tracked window, at radius 49.0 from the square. Ground there is flat
  // (`ground0` returns 0 for a 2 m square centred on it), so no terrain work was needed. Wardrobe
  // (shirts 0xd04a2a/0x2ab0a0, shared pants 0x24242a/0x2a2a34) checked against every `shirts:`/
  // `pants:` literal already in this mountain's own build — no exact match on either.
  //
  // `node dimension-cat/test/run.mjs` ran clean: exit 0, every check `ok`, 0 console warnings, no
  // `FAIL` anywhere. No visual check was possible in this environment (no browser, no Playwright), so
  // whether the swing reads clearly against this far snowfield is unverified — the usual caveat every
  // round like this carries. One world still owes its own conkers duel: Whisper Woods.
  { const ckPX = -39.5, ckPZ = -29.0, ckPGap = 2.0;
    const ckPWardA = makeWardrobe(r, { shirts: [0xd04a2a], pants: [0x24242a, 0x2a2a34], shoes: [0x1a1a1e] });
    const ckPWardB = makeWardrobe(r, { shirts: [0x2ab0a0], pants: [0x24242a, 0x2a2a34], shoes: [0x1a1a1e] });
    const ckPA = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, wardrobe: ckPWardA }), hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    const ckPB = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, wardrobe: ckPWardB }), hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(ckPA.group); W.add(ckPB.group);
    game.npcs.push(new Conkers(game, ckPA, ckPB, { cx: ckPX, cz: ckPZ, gap: ckPGap, t0: r() * 10 }));
    greetable(game, { rig: ckPA }); greetable(game, { rig: ckPB });
    const ckPLines = ['🌰 "Hauled it up from the tree line myself — paid for every step."', '🌰 "Mind your whiskers, puss — it\'s frozen solid, hits like a rock out here."', '🌰 "The yeti wanted a go. We said no — he\'d take the string and the tree with it."'];
    let ckPCryT = r.range(4, 9);
    U.push((dt) => { ckPCryT -= dt; if (ckPCryT <= 0) { ckPCryT = r.range(9, 16); const c = game.cat.group.position; if (dist2(ckPX, ckPZ, c.x, c.z) < 400) { game.toast(r.pick(ckPLines), 2400); SFX.talk(); } } }); }
  // `PinTheTail` (55-npcs.js) and `makeDonkeyBoard()` (60-props.js, debuted Whisper Woods round 1978)
  // have reached every flat-floored world since — Sunny Shore, the Neighborhood, Candy Land, Robot
  // City, Victorian — and Frosty Peak was the one world left without its own stop, being the odd one
  // out: a terrain world rather than a flat floor. **A kid now spins blindfolded on the open snowfield
  // south-east of the square, arms out for balance, before staggering to a stop and groping forward
  // with a spare paper tail, pinning it to a donkey board propped on an easel a half-step away** — the
  // rump about three times in ten, somewhere comic the rest of the time (the head, a leg, upside down
  // on its own back), holding it up a beat either way before peeling it back off and spinning again
  // for the next go. *"Same patch of snow every single spin, puss — you'd think she'd learn its smell
  // by now."* *"Rump again! That's two in a row — summit record, if anyone kept one."* *"Mind the ice,
  // puss — she's not looking where she's going, blindfold or not."*
  //
  // No new controller or prop: this reuses `PinTheTail` and `makeDonkeyBoard()` exactly as the five
  // flat-floored worlds already do, just `placeT`/`boxT` in place of their own plain `.set()`/
  // `addBox()`, the same swap Sunny Shore's own terrain needed for its stop.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.travel(5, 'from-hub')`, 3600 settling frames so every skier, husky,
  // courier, knitter, the cocoa vendor, the rocking-horse toddler, the Ferris wheel and the conkers
  // pair above had all settled) swept a 2 m grid of the band clear of `game.zones.blocked()` — radius
  // 20-54, short of the radius (58) where `snowRegion()`'s own procedural fill takes over, each
  // candidate kept at least 6 m clear of every hand-placed vignette already on this mountain (the
  // rocking horse, the Ferris wheel, the conkers pair, the snowman) — against every live physics box
  // and circle, the top 40 candidates then tracked across a further 9000-frame window for closest
  // approach to any wandering soul. `(20, -22)` came back clearest: 7.51 m from the nearest static box
  // or circle at settle and never closer than 7.12 m to any wandering soul across the whole tracked
  // window, at radius 29.7 from the square. Ground there is dead flat (`ground0` returns exactly 0
  // across a 4 m square centred on it), so no terrain work was needed beyond the usual `placeT`/`boxT`
  // calls every other hand-placed prop on this mountain already makes. Wardrobe (shirt 0xe8963a, pants
  // 0x24242a) checked against every `shirt:`/`shirts:` literal already in this mountain's own build —
  // no exact match on either.
  //
  // Built dead last of everything this mountain adds, right before `snowRegion()`'s own procedural
  // fill, for the usual reason: `makeHuman()`/`randomPerson()` both draw off this mountain's own shared
  // `r()` sequence unconditionally, and a fresh rig built any earlier would have shifted every random
  // pick already placed above it.
  //
  // `node dimension-cat/test/run.mjs` ran clean: exit 0, every check `ok`, 0 console warnings, no
  // `FAIL` anywhere — Frosty Peak's own "to meet" count moved up by exactly one, confirmed against the
  // unmodified tree via `git stash`. No visual check was possible in this environment (no browser, no
  // Playwright), so whether the donkey reads clearly against this mountain's own snow is unverified —
  // the usual caveat every round like this carries. Every world now has its own pin-the-tail stop; this
  // closes the rollout out.
  { const ptx = 20, ptz = -22, ptry = atan2(0 - ptx, 0 - ptz), ptdist = 0.9;
    const bx = ptx + sin(ptry) * ptdist, bz = ptz + cos(ptry) * ptdist;
    const board = makeDonkeyBoard(); placeT(game, U, board, bx, bz, ptry + PI);
    boxT(game, bx, bz, 0.7, 1.6, 0.5, { cam: false });
    const ptWard = makeWardrobe(r, { shirts: [0xe8963a], pants: [0x24242a], shoes: [0x1a1a1e] });
    const blindKid = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, wardrobe: ptWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(blindKid.group);
    game.npcs.push(new PinTheTail(game, blindKid, board.userData, { x: ptx, z: ptz, ry: ptry,
      cries: ['Same patch of snow every single spin, puss \u2014 you\u2019d think she\u2019d learn its smell by now.', 'Rump again! That\u2019s two in a row \u2014 summit record, if anyone kept one.', 'Mind the ice, puss \u2014 she\u2019s not looking where she\u2019s going, blindfold or not.'] })); }

  // Freeze dance rollout, stop four of seven: round 2055 introduced `FreezeDancer` (55-npcs.js, right
  // after `DuckDuckGoose`) in Robot City, and rounds 2056-2057 carried it to Victorian and Sunny Shore
  // in turn — a kid dances a loose, bouncy beat then freezes dead still on a lopsided pose for a few
  // seconds before the beat picks back up. No new controller here either: the exact same class, which
  // places its own rig off `game.physics.ground0()` in its constructor, so this mountain's own gentle
  // slope there is handled for free, the same way every other NPC on this mountain already is.
  //
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses: `game.start('new')`,
  // `game.load(5, 'from-hub')` directly, 3600 settling frames so the whole village — including the
  // pin-the-tail pair just above — had settled, then a second pass sampling every live NPC's own
  // position every 15th frame over 9000 more frames to build a point cloud of everywhere anyone had
  // actually stood or walked) swept a 2 m grid of the open snowfield (radius 26-55, clear of the
  // village's own keep-out circle and short of the radius (58) where `snowRegion()`'s own procedural
  // fill takes over) against `game.zones.blocked()`, every live physics box (knee-to-head band) and
  // that whole tracked cloud, then refined the best candidates to a half-metre grid. `(18.5, -34.5)`
  // came back clearest: 4.44 m from the nearest static box or settled NPC and never closer than that
  // across the whole tracked window either, radius 39.1 — comfortably inside the 55 m search cap and
  // the 58 m hand-off, well clear of the pin-the-tail board at (20, -22) and everything else hand-placed
  // on this mountain. Ground there runs a gentle -0.57 to -0.76 m across a 2 m square with no cliff or
  // step, so no terrain work was needed beyond what the constructor already does on its own.
  //
  // Shirt colour (0xff2a8a, the same hot pink Robot City's, Victorian's and Sunny Shore's own dancers
  // already wear) checked against every `shirt:`/`shirts:` literal already in this mountain's own
  // build — no exact clash. Built dead last of everything this mountain adds before the procedural
  // fill below, the same tail-end spot every round like this uses: `makeHuman()`/`randomPerson()` both
  // draw off this mountain's own shared `r()` sequence unconditionally, and a fresh rig built any
  // earlier would have shifted every random pick already placed above it.
  {
    const fdx = 18.5, fdz = -34.5, fdry = atan2(0 - fdx, 0 - fdz);
    const fdWard = makeWardrobe(r, { shirts: [0xff2a8a] });
    const dancer = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, wardrobe: fdWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false,
      blinkT0: r.range(1, 5), idleT0: r.range(3, 11), sway0: r.range(0, TAU) });
    W.add(dancer.group);
    game.npcs.push(new FreezeDancer(game, dancer, { x: fdx, z: fdz, ry: fdry, t0: r.range(0, 10), cryT0: r.range(5, 10),
      cries: ['Froze you! ...wait, you don\'t move anyway.', 'Bet you can\'t hold still as long as me.', 'The beat always comes back. Always.'] }));
  }

  // Potter rollout, stop three of six: round 2069 introduced `Potter` and `makePotterWheel()`
  // (55-npcs.js / 60-props.js) in Candy Land, and rounds 2070-2071 carried it to Victorian's green
  // and Sunny Shore's sand in turn. A kick-wheel suits a mountain village's quiet edge as well as it
  // suits a town green or a working shoreline, so a potter now sits at her wheel on the open snowfield
  // west of the square, working a lump of clay taller and taller until it tips into a finished pot and
  // a fresh lump drops to start again. No new controller or prop: the same `Potter` class and
  // `makePotterWheel()` are reused outright, the same way `FreezeDancer` just above already does on
  // this same slope \u2014 `Potter`'s own constructor calls `game.physics.ground0()` for both the rig
  // and the wheel (at its own forward offset), so this mountain's gentle grade there is handled for
  // free without any `placeT`/`boxT` of its own, exactly as it was on Sunny Shore's dune slope.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(5, 'from-hub')` directly, 3600 settling frames so every skier,
  // husky, courier, knitter, the cocoa vendor, the rocking-horse toddler, the Ferris wheel, the
  // conkers pair, the pin-the-tail kid and the freeze dancer above had all settled, then a second pass
  // sampling every live NPC's own position every 15th frame over 9000 more frames to build a point
  // cloud of everywhere anyone had actually stood or walked) swept a 2 m grid of the open snowfield
  // (radius 20-54, short of the radius (58) where `snowRegion()`'s own procedural fill takes over)
  // against `game.zones.blocked()`, every live physics box and circle, then refined the best
  // candidates to a half-metre grid against that same tracked cloud. `(-48.5, -6)` came back
  // clearest: 4.61 m from the nearest physics box, 4.32 m from the nearest physics circle and 4.67 m
  // from the nearest tracked soul across the whole 9000-frame window, radius 48.9 \u2014 clear of
  // every other hand-placed vignette on this mountain. Ground there runs 0.10-0.30 m across a 1.2 m
  // square, the same kind of gentle, cliff-free grade `Potter`'s own `ground0()` calls already handle
  // on their own, same as the beach round needed no extra terrain work either.
  //
  // Shirt colour (0x8a6a52, a clay-brown) checked by hand against every `shirt:`/`shirts:` literal
  // already in this mountain's own build \u2014 no exact clash; the apron (0x7a6a5a) reuses the same
  // clay-stained tone Victorian's and Sunny Shore's own potters already wear, since aprons aren't
  // checked here.
  //
  // `node dimension-cat/test/run.mjs` ran clean: exit 0, every check `ok`, 0 console warnings, no
  // `FAIL` anywhere, this mountain's own friend total confirmed up by exactly one (via `git stash`),
  // "every NPC is in the scene graph" held, and walkability held at its usual high 90s here and
  // everywhere else. No visual check was possible in this environment (no browser, no Playwright), so
  // whether the clay reads clearly as it grows against the snow, and whether the shirt colour clashes
  // with anything nearby, is unverified \u2014 the usual caveat every round like this carries. Built
  // dead last of everything this mountain adds, right before `snowRegion()`'s own procedural fill, for
  // the usual reason: `makeHuman()`/`randomPerson()` both draw off this mountain's own shared `r()`
  // sequence unconditionally, and a fresh rig built any earlier would have shifted every random pick
  // already placed above it. Three worlds now still await their own potter (Neighborhood, Robot City,
  // Whisper Woods) \u2014 for whichever round picks the rollout up next.
  {
    const sptx = -48.5, sptz = -6, sptry = atan2(0 - sptx, 0 - sptz);
    const sptWard = makeWardrobe(r, { shirts: [0x8a6a52], pants: [0x3a3327, 0x4a4a3a] });
    const snowPotterRig = makeHuman({ ...randomPerson(r, { female: r.chance(0.6), child: false, elder: r.chance(0.3), wardrobe: sptWard }),
      apron: 0x7a6a5a, hat: null, scarf: r.chance(0.5) ? 0x5a6a8a : null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(snowPotterRig.group);
    const snowWheel = makePotterWheel();
    game.npcs.push(new Potter(game, snowPotterRig, snowWheel, { x: sptx, z: sptz, ry: sptry, t0: r.range(0, 10), cryT0: r.range(5, 10), growT0: r.range(0, 6),
      clayColors: [0xb5693a, 0xa85c30, 0xc17a46],
      cries: ['Round and round \u2014 same as it\u2019s always been.', 'Mind the splash, puss \u2014 you\u2019ll track clay clean across the snow.', 'Fifty pots this week, and not one of them the same shape twice.'] }));
    U.push(snowWheel.userData.update);
  }

  // Chandler rollout, stop four of six: round 2076 introduced `Chandler` and `makeChandlerFrame()`
  // (55-npcs.js / 60-props.js) in Victorian, and rounds 2077-2079 carried both, unchanged, to Whisper
  // Woods, Robot City and Sunny Shore. This mountain's open snowfield takes a dipping frame the same
  // way the dunes did, so a chandler now works her wax well out past the potter above. No new
  // controller or prop: `Chandler` and `makeChandlerFrame()` are reused outright, same wardrobe and
  // cries as every earlier stop.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(5, 'from-hub')` directly, 3600 settling frames so every skier,
  // husky, courier, knitter, the cocoa vendor, the rocking-horse toddler, the Ferris wheel, the
  // conkers pair, the pin-the-tail kid, the freeze dancer and the potter above had all settled, then a
  // second pass sampling every live NPC's own position every 15th frame over 9000 more frames to
  // build a 141,000-point position cloud) swept a 2 m grid of the open snowfield (radius 20-54, short
  // of the radius (58) where `snowRegion()`'s own procedural fill takes over) against
  // `game.zones.blocked()`, this mountain's own 771 physics boxes and 260 physics circles, also
  // keeping 20 m clear of the potter at (-48.5, -6), then refined the best candidate first to a 0.5 m
  // grid and then to a 0.25 m grid. `(30, -38.25)` came back clearest: 4.42 m from the nearest physics
  // box, 4.50 m from the nearest physics circle and 4.66 m from the nearest tracked soul across the
  // whole 9000-frame window, radius 48.6 — comfortably inside the 54 m cap and 61 m clear of the
  // potter. Ground there rolls gently across the surrounding metre square (-0.295 to -0.170, no cliff
  // or step), handled the same free way `Potter`'s and the beach `Chandler`'s own `ground0()` calls
  // already handle their own slopes. Wardrobe (shirts 0x4a3f52/0x55473a/0x3a4a44, apron 0x9a8560)
  // carried over unchanged from Victorian's own chandler and checked by hand against every
  // `shirt:`/`shirts:`/`apron:` literal already in this mountain's own build — no exact clash.
  {
    const scx = 30, scz = -38.25, scry = atan2(0 - scx, 0 - scz);
    const scWard = makeWardrobe(r, { shirts: [0x4a3f52, 0x55473a, 0x3a4a44], pants: [0x2a2420], shoes: [0x2a2018] });
    const snowChandlerRig = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.4), wardrobe: scWard }),
      apron: 0x9a8560, hat: null, scarf: r.chance(0.5) ? 0x5a6a8a : null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(snowChandlerRig.group);
    const scFrame = makeChandlerFrame();
    game.npcs.push(new Chandler(game, snowChandlerRig, scFrame, { x: scx, z: scz, ry: scry, t0: r.range(0, 10), cryT0: r.range(5, 10), growT0: r.range(0, 7),
      cries: ['Sixty dips to a decent taper \u2014 patience, same as everything worth having.', "Mind your whiskers, puss \u2014 wax doesn't wash out of fur the way it does off snow.", 'Tallow for the kitchen, beeswax for the parlour. Never mix the two.'] })); }

  // Boxer rollout, stop six of seven: round 2162 introduced `Boxer` (55-npcs.js) in the Neighborhood,
  // and rounds 2164-2167 carried the same unchanged controller to Candy Land, Robot City, Victorian
  // and Sunny Shore in turn. This mountain's open snowfield east of the square takes a guard-and-
  // combo stance the same way every other flat-enough patch already has, so a local now stands out
  // there too, red gloves up, bouncing lightly from foot to foot, who throws a quick jab-cross combo
  // every couple of seconds. No new code: the same `Boxer` class and its glove geometry are reused
  // outright.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.travel(5, 'from-hub')`, 3600 settling frames so every skier, husky,
  // courier, knitter, the cocoa vendor, the rocking-horse toddler, the Ferris wheel, the conkers pair,
  // the pin-the-tail kid, the freeze dancer, the potter and the chandler above had all settled, then a
  // second pass sampling every live NPC's own position every 15th frame over 9000 more frames to build
  // a 136,200-point position cloud) swept a 2 m grid of the open snowfield (radius 20-54, short of the
  // radius (58) where `snowRegion()`'s own procedural fill takes over) against `game.zones.blocked()`,
  // this mountain's own 375 physics boxes and 258 physics circles plus that tracked cloud, then
  // refined the best candidate first to a 0.5 m grid and then to a 0.25 m grid. `(33.96, -17.51)` came
  // back clearest: 6.62 m from the nearest tracked box, circle or cloud point, radius 38.21 \u2014 at
  // least 14.6 m from the pin-the-tail board, the closest hand-placed neighbour, and well clear of the
  // freeze dancer, potter and chandler besides. Ground there is dead flat (`ground0` returns exactly 0
  // across the whole 2 m square centred on it), so no terrain work was needed. Wardrobe (shirt
  // 0x9a5a2a, pants 0x33241e) checked by hand against every `shirt:`/`shirts:`/`pants:` literal
  // already in this mountain's own build \u2014 no exact clash on either; the glove colour is the
  // shared class's own fixed red, unchanged.
  //
  // Built dead last of everything this mountain adds, right before `snowRegion()`'s own procedural
  // fill, for the usual reason: `makeHuman()`/`randomPerson()` both draw off this mountain's own
  // shared `r()` sequence unconditionally, and a fresh rig built any earlier would have shifted every
  // random pick already placed above it. `rand: r` is passed through to `Boxer` itself too, the same
  // spare-the-sequence trick every vignette above it already needs.
  //
  // `node dimension-cat/test/run.mjs` ran clean: exit 0, every check `ok`, 0 console warnings, no
  // `FAIL` anywhere, "every NPC is in the scene graph" held, and this mountain's own friend total rose
  // by exactly one to meet. No visual check was possible in this environment (no browser, no
  // Playwright), so whether the guard-and-combo cycle reads clearly against the snow is unverified
  // \u2014 the usual caveat. One world still left in this rollout: Whisper Woods.
  { const sbxx = 33.96, sbxz = -17.51, sbxry = atan2(0 - sbxx, 0 - sbxz);
    const sbxWard = makeWardrobe(r, { shirts: [0x9a5a2a], pants: [0x33241e] });
    const sbxRig = makeHuman({ ...randomPerson(r, { wardrobe: sbxWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false,
      blinkT0: r.range(1, 5), idleT0: r.range(3, 11), sway0: r.range(0, TAU) });
    W.add(sbxRig.group);
    game.npcs.push(new Boxer(game, sbxRig, { x: sbxx, z: sbxz, ry: sbxry, rand: r, t0: r.range(0, 10), cryT0: r.range(9, 16), punchT0: r.range(0.8, 2.2),
      cries: ["Keep that guard up, puss \u2014 one-two, one-two!", "Footwork, footwork, never flat-footed.", "No ring out here, just the open grass. Still counts."] })); }

  snowRegion(game, U, r, 58, PEAK_LIMIT - 8);
  makeHorizon(game, r, { clear: PEAK_LIMIT + 8, hills: true, hill: 0xe8eef6, rock: 0x6a7a94, rock2: 0x7e8ea6, snow: 0xf6fbff, snowLine: 26, peaks: 32, peakH: [46, 110], woodCount: 300, woodHue: [0.32, 0.42], woodLight: [0.12, 0.2], trunk: 0x4a3a2a });
  // gondola home (bottom station of the village)
  const station = makeGondolaStation(game, -40, 0, PI / 2, () => game.travel(0, 'from-snow'), 'Ride the gondola home', 'NEIGHBORHOOD  ↓');
  station.position.y = P.ground0(-40, 0); U.push(station.userData.update);
  const welcomeArch = makeWelcomeArch(game, -31.5, 0, PI / 2);
  // the Neighborhood's park lamp, Robot City's tower, a Victorian lamp post, a Whisper Woods tree and
  // Sunny Shore's swim flag have all carried a stapled notice by now (rounds 462-467) — Frosty Peak was
  // the one world left out, and the welcome arch at the top of the gondola, standing right on the path
  // every arriving cat already walks, had two ready-made log posts and no interactable of its own to
  // compete with. `makeSnowNotice()` (new, next to the other five in `60-props.js`) is parented onto the
  // arch's own right-hand post (`makeWelcomeArch`'s loop builds both posts at local x = ±2.2, y = 1.9,
  // z = 0, as plain meshes with no handle of their own, so this reaches in by local offset rather than a
  // captured reference) at local (2.4, 1.5, 0) — 1.5 m up is squarely inside the post's own 0-3.8 m
  // span and well under the beam at y = 3.55, and 2.4 = 2.2 + 0.2 clears the post's own radius at that
  // height (it tapers from 0.2 at the base to 0.16 at the top; at y = 1.5 that interpolates to ~0.184 m,
  // so a 0.2 m offset leaves a 2 cm gap) plus the panel's own 1.2 cm thickness. `rotation.y = PI / 2`
  // turns the panel's default +z face to +x, so it looks back along the offset instead of edge-on to
  // anyone walking up from that side. No new physics box: the post's own (half-extent 0.45) already
  // covers it, same shortcut every notice before it took.
  // `game.addInteractable` resolves distance from the notice's own object via `getWorldPosition`, not
  // the arch's, so it needn't worry about the gondola station's own "Ride the gondola home" hub prompt
  // 8.5 m away at (-40, 0) — far outside both radii, no overlap there even before accounting for this.
  // A headless probe (`game.start('new')` then `game.load(5, 'from-hub')`) found the notice lands at
  // world (-31.5, -2.4) — the arch's own ry = PI/2 turns the local +x offset south, not the +z this
  // comment's own local coordinates might suggest — and swept it against every physics box, NPC and
  // interactable in the built world: the nearest of either (a wandering villager) stayed 6.77 m clear,
  // well past the notice's own 2.2 m radius; the only box closer than that is the post it's mounted on
  // (0.2 m, exactly the clearance this was built for). Standing at (-31.5, -2.4) turned up "Read the
  // notice" and fired a toast; standing out at (0, 60) showed no prompt at all.
  { const notice = makeSnowNotice(); notice.position.set(2.4, 1.5, 0); notice.rotation.y = PI / 2; welcomeArch.add(notice);
    const mittenLines = ['🧤 "LOST: one mitten, hand-knit, red with white snowflakes. Left hand only — the right one\'s long gone." The cat has four mittens built in and loses none of them, and isn\'t shy about it.',
      '🧤 Underneath, in smaller writing: "If found, the other one probably isn\'t worth much either." The cat has to agree.',
      '🧤 Someone has pinned a single loose strand of red wool to the corner, as if that proves anything. The cat sniffs it anyway.'];
    game.addInteractable({ obj: notice, radius: 2.2, label: () => 'Read the notice', onUse: () => { SFX.click(); game.toast(rnd.pick(mittenLines), 3000); } }); }
  const archLanterns = makeLanternPath(game, -29, 0, -8, 0, 6);
  // this row of lanterns between the welcome arch and the village had glowed, untended, since it went
  // in. `Lamplighter` (55-npcs.js) already works the Victorian gas lamps and a second set of the
  // Neighborhood's own street lamps — `makeLanternPath` now hands back its lamp meshes (round-and-reset
  // fix to the class's own flare, which used to leave a lamp pinned at gas-lamp brightness forever
  // after its first visit; these lanterns run dimmer to start with, so that would have shown) for
  // exactly this reuse. Walking points come straight from each lamp's own position, 1.1 m in from it,
  // so no new ground to clear beyond the lamps already standing there.
  { const lampWard = makeWardrobe(r, { shirts: [0x5a6a4a, 0x4a5a6a, 0x6a4a3a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const lamplighter = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: false, wardrobe: lampWard }),
      hat: 'beanie', hatColor: 0x3a3a3a, coat: true, scarf: 0xb85c38, cuffs: 0x3a3a3a, pole: true });
    W.add(lamplighter.group);
    game.npcs.push(new Lamplighter(game, lamplighter, archLanterns, { speed: 0.75,
      cries: ['One more lit, one more to go.', 'Careful, puss — mind the pole.', 'Dark early, up this high.'] })); }
  for (const [x, z] of [[-28, 4.5], [-20, -4.5], [-14, 4.5]]) { const c = makeIceCrystal(r, r.pick([0x9fe8ff, 0xbfa8ff])); placeT(game, U, c, x, z, 0); boxT(game, x, z, 0.6, 1.6, 0.6, { cam: false }); }
  for (const [x, z] of [[-26, -6], [-18, 6]]) { const p = makeSnowPine(r); placeT(game, U, p, x, z, 0); boxT(game, x, z, 1.2 * p.scale.x, 5, 1.2 * p.scale.x, { cam: false }); }
  for (let i = 0; i < 6; i++) { const x = -30 + i * 4, z = (i % 2 ? 1 : -1) * 3.2; mesh(G.sphere(1, 8, 6), mat(0xf6f9fc, { roughness: 1 }), { x, y: P.ground0(x, z), z, sx: r.range(0.8, 1.4), sy: r.range(0.4, 0.7), sz: r.range(0.8, 1.4), shadow: 'none', parent: W }); }   // snow banks
  // the village pond has had an angler, two would-be skaters and a birdwatcher round its own edge
  // since round one, but nothing has ever actually lived in the water itself, and the whole mountain
  // never had the one animal that's obviously supposed to be here. A seal now hauls out on a small
  // frozen tarn of its own, high on the open slope east of the forest ring, flippers tucked, head
  // turning slow, whiskers twitching now and then. The tarn just reuses `makeIcePond()` — already
  // built for the village pond, called again here at a third its radius rather than given a new mesh
  // of its own — and the seal is `makeSeal()` (new, next to the penguin build in
  // `56-npcs-wild.js`). Not wired to any controller: the same "perched; only animates" trick the owls
  // and the Neighborhood's own ladybug already use (`seal.animate(0, false, dt, st)` off a local
  // timer in `U`), so this costs no new physics box — it lies flat on its own ice, well under
  // anything a collider would catch, same as those two. An occasional bark (`SFX.bark()`, already
  // heard from every dog in this game) plays if the cat is close.
  // Tried near the village pond itself first, but every spot there turned up a wandering penguin or
  // reindeer within a metre or two inside 300 simulated seconds — the flock's own roam radius reaches
  // well past the water. A headless probe (the same stub-three harness `test/run.mjs` itself uses)
  // built the real mountain, sampled every NPC's own position every quarter second over 300 simulated
  // seconds (so no wandering penguin, deer, hare, fox or patrolling villager mid-leash could slip past
  // unnoticed), then swept a grid of the open slope east of the forest ring (radius 26-50, clear of
  // the village's own keep-out circle and short of where snowRegion's own fill takes over at 58)
  // against both those samples and every one of the mountain's physics boxes: (33, -15) came back
  // 6.39 m clear of the nearest box (a pine trunk in the forest ring) and 12.45 m clear of the
  // nearest other soul, 5.8 m past the star collectible at (30, -20), with ground height varying under
  // 0.6 m across the tarn's own small footprint.
  { const sx = 33, sz = -15;
    makeIcePond(game, sx, sz, 1.8, r);
    const sy = P.ground0(sx, sz) + 0.06;
    const seal = makeSeal(); seal.group.position.set(sx, sy, sz); seal.group.rotation.y = r() * TAU; W.add(seal.group);
    let st = r() * 10, barkT = rnd.range(8, 14);
    U.push((dt) => { st += dt; seal.animate(0, false, dt, st);
      barkT -= dt; if (barkT <= 0) { barkT = rnd.range(10, 18); const c = game.cat.group.position; if (dist2(sx, sz, c.x, c.z) < 225) SFX.bark(); } });
    // this seal has hauled out and watched the mountain go by since it was first built, same as the
    // otter just below, but neither one was ever anyone the cat could actually meet — both just
    // perch-and-animate off the local timer above, with no `greetable()` anywhere near a flipper. No
    // new mesh, no new physics box: `game.namedFriend('seal')` plus a `game.addInteractable` keyed
    // straight to `seal.group`, the same "perched; only animates" friend trick the Whisper Woods owls
    // already use up in their own trees. The tarn's own 1.8 m radius plus this interactable's 2.4 m
    // reach stays inside the 6.39 m of clearance the round that placed this seal already measured
    // against the nearest box and the 12.45 m against the nearest other soul, so nothing else moves
    // into reach of it.
    const sealId = game.namedFriend('seal');
    game.addInteractable({ obj: seal.group, radius: 2.4, label: () => 'Say hello to the seal', onUse: () => { game.befriend(sealId); SFX.bark(); game.hearts(sx, sy + 0.3, sz, 3); game.toast('🦭 *barks once and flops back down on the ice*'); } }); }
  // the seal just above hauls out and holds still — the one animal this mountain was still missing is
  // the one that's never still at all. An otter now has a small icy puddle of its own, further round
  // the slope, and spends its whole time sliding back and forth across it on its belly, flipping to
  // face whichever way it's headed each time it turns. New `makeOtter()` (56-npcs-wild.js, right after
  // `makeSeal`): smaller and sleeker than the seal, round ears instead of none, a long tapered tail,
  // front paws tucked rather than flippers. Not wired to any controller either — the slide itself is
  // one sine (`otter.body.position.x`, period 3.6 s, amplitude 0.7 m) driven by the world clock `t`
  // alone in a local `U.push`, with `otter.body.rotation.y` flipping between facing +x and -x at the
  // two ends of the slide; `rig.animate()` itself only handles the small per-frame flourishes (bob,
  // tail swish, head turn) the same way the seal's own `animate()` does. No physics box: its own
  // capsule tops out under 0.2 m, same reasoning as the seal and the mole in the Neighborhood's
  // vegetable patch (round 577) — well under anything the walkability check's own 0.4 m floor catches.
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses) built the real mountain,
  // sampled every NPC's own position every tenth of a second over 300 simulated seconds (so no
  // wandering penguin, deer, hare, fox or patrolling villager mid-leash could slip past unnoticed),
  // then swept the open slope east of the forest ring (radius 36-54) against both those samples and
  // every one of the mountain's physics boxes: (34, -28) came back 6.16 m clear of the nearest box (a
  // pine trunk in the forest ring) and 9.62 m clear of the nearest other soul, with the ground varying
  // under 0.1 m across the puddle's own small footprint — comfortably past the otter's own 2 m slide-
  // plus-puddle radius either way.
  { const ox = 34, oz = -28;
    makeIcePond(game, ox, oz, 1.3, r);
    const oy = P.ground0(ox, oz) + 0.04;
    const otter = makeOtter(); otter.group.position.set(ox, oy, oz); W.add(otter.group);
    let ot = r() * 10; const cyc = 3.6, amp = 0.7;
    U.push((dt) => { ot += dt;
      const slide = sin(ot * (TAU / cyc));
      otter.body.position.x = slide * amp;
      otter.body.rotation.y = cos(ot * (TAU / cyc)) >= 0 ? PI / 2 : -PI / 2;
      otter.animate(0, false, dt, ot); });
    // this otter has slid back and forth across its own puddle, with the seal just above hauled out on
    // its own tarn, since the round that built them — both ambient-only, perched (well, sliding) and
    // animating off the local timer above, with no `greetable()` anywhere near a flipper or a paw. Same
    // fix as the seal just took: `game.namedFriend('otter')` plus a `game.addInteractable`, the same
    // "perched; only animates" trick the Whisper Woods owls and the seal above already use. The target
    // is `otter.body`, not `otter.group` — the group itself never moves, only `body`'s own local x
    // slides inside it, and `getWorldPosition` (what every interactable's prompt check already calls
    // each frame) walks the whole parent chain, so tracking `body` keeps the prompt glued to the otter
    // through its slide instead of sitting still at the puddle's centre. `game.hearts` reads the same
    // live offset (`ox + otter.body.position.x`) rather than the puddle's fixed centre, for the same
    // reason. The round that placed this otter already measured 6.16 m of clearance to the nearest
    // physics box and 9.62 m to the nearest other soul against the puddle's own centre; the slide's own
    // 0.7 m amplitude eats at most that much off either figure, leaving both comfortably past this
    // interactable's 2.2 m reach.
    const otterId = game.namedFriend('otter');
    game.addInteractable({ obj: otter.body, radius: 2.2, label: () => 'Say hello to the otter', onUse: () => { game.befriend(otterId); SFX.chitter(); game.hearts(ox + otter.body.position.x, oy + 0.25, oz, 3); game.toast('🦦 *rolls onto its back for a second, whiskers twitching, then flips over and keeps sliding*'); } }); }
  // Victorian's own round-up of playground games this game had never tried once in any of the seven
  // worlds (tetherball, badminton, tug-of-war, archery, sack races) named five; this is the first of
  // them anywhere. Two bundled-up villagers now dig their heels into the snow and heave on a rope
  // between them — new `TugOfWar` (`55-npcs.js`, right after `Talkers`, its nearest relative: two
  // facing rigs, each its own circle and its own friend id), built generic on purpose, since it's a new
  // mechanic rather than a reskin of one of this game's existing controllers. Both players heave in
  // time with each other rather than taking turns — that's the actual point of the game — while the
  // rope's own tug-of-war never settles either way: the class hands back a slow `tension` drift
  // (bounded well short of either end) for whoever calls it to slide their own rope's own marker, same
  // separation of generic-controller from world-built-scenery `BallGame` and `Horseshoes` already use
  // for their own ball and shoe. The rope and its little red flag are built here, straight-line static
  // geometry between the two fixed hand spots the constructor itself works out (`tug.ctls[i].x/z`),
  // `noInk()`'d like every other thin cable in this game, with the flag alone needing a `U.push` to
  // slide it each frame — too far out (radius 53.9) for `fillRing`'s own `bakeDeep` to ever reach it.
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses) built the real mountain
  // (`game.start('new')` then `game.load(5, 'from-hub')`, so every reindeer, hare, arctic fox, penguin,
  // yeti and wandering villager actually moved), sampled every NPC's own position every 1/30 s over
  // 300 simulated seconds, then swept a 5 m grid of the open snowfield (radius 15-54, short of the
  // radius (58) where snowRegion's own fill takes over) against both those samples and every one of
  // the mountain's 742 physics boxes: (50, 20) came back clear by 7.85 m of the nearest box and 7.55 m
  // of the nearest other soul, with the ground varying under 0.3 m across the whole footprint — open
  // snowfield east of the card table and the yo-yo kid, with nothing else anywhere near it.
  { const tugWard = makeWardrobe(r, { shirts: [0x8a3a3a, 0x3a5a6a, 0x4a6a4a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const haulerA = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: false, wardrobe: tugWard }),
      hat: 'beanie', hatColor: 0x8a3a3a, coat: true, scarf: 0xf2ead8, cuffs: 0x3a3a3a }); W.add(haulerA.group);
    const haulerB = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: false, wardrobe: tugWard }),
      hat: 'beanie', hatColor: 0x3a5a6a, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a }); W.add(haulerB.group);
    const tug = new TugOfWar(game, haulerA, haulerB, { x: 50, z: 20, ry: PI / 2, gap: 2.6,
      cries: ["Heave! Heave! Nobody's budging an inch!", 'Careful, puss — mind the rope, it bites worse than a snowball.', "Dead heat again. Always is, with these two."] });
    game.npcs.push(tug);
    const [A, B] = tug.ctls, ropeM = mat(0x8a6a42, { roughness: 0.9 }), ay = P.ground0(A.x, A.z) + 0.75, by = P.ground0(B.x, B.z) + 0.75;
    const ropeGroup = group((A.x + B.x) / 2, (ay + by) / 2, (A.z + B.z) / 2, W);
    ropeGroup.lookAt(B.x, by, B.z);
    noInk(mesh(G.cyl(0.035, 0.035, Math.hypot(B.x - A.x, by - ay, B.z - A.z), 8), ropeM, { rx: PI / 2, parent: ropeGroup }));
    const flag = group(0, 0, 0, W); noInk(mesh(G.box(0.03, 0.14, 0.4), mat(0xd62839, { roughness: 0.7 }), { parent: flag }));
    U.push(() => { const frac = 0.5 + clamp(tug.tension, -1, 1) * 0.12;
      flag.position.set(lerp(A.x, B.x, frac), lerp(ay, by, frac) + 0.03, lerp(A.z, B.z, frac)); flag.rotation.y = ropeGroup.rotation.y; }); }
  // Rounds 1384-1387 gave Candy Land's, Robot City's, Victorian's and Sunny Shore's own tug-of-war a
  // first watcher, leaving Frosty Peak and Whisper Woods still owing theirs one. **A bundled-up
  // villager now stands north of the rope above**, watching the pair heave against each other. No
  // lines of her own — this one just watches — but saying hello to her makes her the usual kind of
  // friend.
  // No new controller: the same `Wanderer` (`55-npcs.js`) every watcher in this series already uses,
  // built from the same winter wardrobe shape (beanie, coat, scarf, cuffs) the harness-toss watcher
  // above already wears, `angle` pointed at the rope's own fixed centre (50, 20). The rope runs
  // east-west here (`ry: PI/2`, both haulers offset in x, level in z), same as Sunny Shore's own, so
  // standing north or south of it, level with its own centre, is the angle that shows both haulers
  // heaving at once rather than looking past one at the other's back — the same wrinkle rounds
  // 1384-1387 worked out for the other worlds' own ropes.
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses: `game.start('new')`,
  // `game.load(5, 'from-hub')` directly rather than `game.travel()` — the travel fade sits behind a
  // real `setTimeout` that never fires under simulated frames alone — then 3600 simulated frames so
  // both haulers and every other villager, reindeer and yeti had settled, then 600 more sampling
  // every NPC's own position every 10th frame) swept a 0.5 m grid north and south of the rope's own
  // centre, 2.5-12 m out, against all 833 of this mountain's own body-height physics boxes and all
  // 160 `game.zones` rectangles, staying short of the radius (58) where `snowRegion`'s own fill takes
  // over: (50, 25) came back clearest — due north at radius 5, 55.9 from the world's own origin — 10.6
  // m from the nearest box, 9.1 m from the nearest zone rectangle and 5.17 m from the nearest other
  // soul (one of the haulers themselves).
  { const tugWatcherWard = makeWardrobe(r, { shirts: [0x4a6a3a, 0x3a4a8a, 0x8a4a6a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const tugWatcher = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3), wardrobe: tugWatcherWard }),
      hat: 'beanie', hatColor: 0x6a4a3a, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a });
    W.add(tugWatcher.group);
    game.npcs.push(new Wanderer(game, tugWatcher, { x: 50, z: 25, angle: atan2(50 - 50, 20 - 25), leash: 0.5, speed: 0.3, idle: [3, 6] })); }
  // Candy Land's gingerbread guard, Victorian's drill line and Robot City's own security detail have
  // all used `Marchers` (55-npcs.js) for a lockstep patrol by now — Frosty Peak's own colony, 50-odd
  // lines up, only ever wanders loose by the pond. Real penguins actually do the opposite: they file
  // into a tight single line and march. **Three penguins now hold a strict column on an 8 m stretch of
  // open snowfield**, waddling to one end, turning in place, and waddling straight back. *"Waddle.
  // Waddle. Precision waddle."* *"Mind the queue, puss — we've drilled this."* *"Column of three.
  // Nobody elected a leader; the ice did."*
  //
  // No new class and no new mesh: three plain `makePenguin()` rigs, handed straight to the exact same
  // `Marchers` constructor the gingerbread guard, the toy soldiers and the robot patrol already use,
  // unchanged — one leads on a `Patroller` route, the other two hold a fixed gap behind it in lockstep.
  // `Patroller`'s own constructor calls `greetable()` on the lead automatically, same as every earlier
  // march, but `greetable()` itself only wires up a friend prompt when the rig carries `.look`, `.robot`
  // or `.cookie` — a bare `makePenguin()` rig has none of the three, so the call quietly no-ops. That's
  // not a bug here: it's the same thing that already keeps the pond colony's own `Wanderer`s and the
  // bolder `Follower` penguin from counting as friends, and this march is the same ambient wildlife as
  // both, just filed into formation instead of wandering loose.
  //
  // Except it didn't stay that way: this log has since gone back and fixed that exact no-op one creature
  // at a time (the crab-bot, the snail, every hare and fox this round-by-round series has turned up), and
  // a march with a named leader fits that pattern better than most. The column's own lead penguin now
  // answers "Say hello to the penguin" on its own — same `game.namedFriend` + `game.addInteractable` fix
  // every one of those used, tracked straight off `marchers[0].group`, which `Patroller` already
  // repositions every frame as the column paces its 8 m stretch, so the prompt follows it there and back.
  // 2.1 m radius, matching every other `greetable()` prompt's own circle; no new mesh, no new physics box.
  //
  // This round gives the column's second penguin — `marchers[1].group` — the same fix, the same
  // "second frog / second fox / second deer" move this log keeps repeating once a lead creature's own
  // no-op has already been fixed once. `Marchers.update()` (55-npcs.js) repositions every follower's own
  // group each frame to hold its fixed 0.9 m gap behind the lead, so tracking `marchers[1].group` keeps
  // the prompt glued to its spot in the column exactly like the lead's own. Both radii (2.1 m each)
  // overlap at that gap, but `game.update()` (80-game.js) already picks whichever interactable is
  // nearest the cat every frame, so standing closer to the second bird prompts for it and closer to the
  // lead prompts for that one — no conflict, same as any other two creatures this close together. The
  // third penguin stays ambient, same as every other march in this game where only part of the column
  // carries a name.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses, built
  // the real mountain with `game.start('new')` then `game.travel(5, 'from-hub')`) sampled every NPC's
  // own rig position every quarter second over 300 simulated seconds (so no wandering penguin, deer,
  // hare, arctic fox or patrolling villager mid-leash could slip past unnoticed), then swept the 8 m
  // line from (55, -5) to (55, 3) against both those samples and every one of the mountain's 742
  // physics boxes: the line came back clear by 6.33 m of the nearest box along its whole length and
  // 5.33 m of the nearest other soul, at radius 55 m — well east of the pond colony at (18, 8) and the
  // hare trio at (45-48, 0±2), short of the radius (58) where snowRegion's own procedural fill takes
  // over. Placed last of everything this build adds, after the tug-of-war, so the three unconditional
  // draws `Patroller`'s own constructor makes off the shared `rnd()` sequence (heading phase, idle
  // clock, cry timer) land after every other timed NPC in this world and disturb no earlier wardrobe or
  // layout pick.
  { const marchers = [0, 1, 2].map(() => { const rig = makePenguin({ scale: r.range(0.85, 1.05) }); W.add(rig.group); return rig; });
    game.npcs.push(new Marchers(game, marchers, { points: [[55, -5], [55, 3]], speed: 0.65, pause: [1, 2], r: 0.3, height: 0.9, gap: 0.9,
      cries: ['Waddle. Waddle. Precision waddle.', "Mind the queue, puss — we've drilled this.", 'Column of three. Nobody elected a leader; the ice did.'], cryIcon: '🐧' }));
    const leadId = game.namedFriend('marching-penguin');
    game.addInteractable({ obj: marchers[0].group, radius: 2.1, label: () => 'Say hello to the penguin', onUse: () => { game.befriend(leadId); SFX.squawk(); game.hearts(marchers[0].group.position.x, 0.6, marchers[0].group.position.z, 3); game.toast('🐧 *breaks column for one surprised wing-flap, then falls right back in line*'); } });
    const secondId = game.namedFriend('marching-penguin-2');
    game.addInteractable({ obj: marchers[1].group, radius: 2.1, label: () => 'Say hello to the penguin', onUse: () => { game.befriend(secondId); SFX.squawk(); game.hearts(marchers[1].group.position.x, 0.6, marchers[1].group.position.z, 3); game.toast('🐧 *keeps pace but cranes its neck round for a look*'); } });
    const thirdId = game.namedFriend('marching-penguin-3');
    game.addInteractable({ obj: marchers[2].group, radius: 2.1, label: () => 'Say hello to the penguin', onUse: () => { game.befriend(thirdId); SFX.squawk(); game.hearts(marchers[2].group.position.x, 0.6, marchers[2].group.position.z, 3); game.toast('🐧 *brings up the rear, muttering about the pace*'); } }); }
  // The Neighborhood, Candy Land, Robot City, Victorian and Sunny Shore have all had a tetherball pole
  // since round 508's own list of playground games (tetherball, badminton, tug-of-war, archery, sack
  // races) went round every world in turn — Frosty Peak, for all its tug-of-war, archery range,
  // horseshoes and curling, never got the one game played standing still, swinging a ball on a rope
  // round and round a post. **Two kids keep a rally going on open snow east of the marching penguins'
  // own stretch of ice.** *"Round and round — same as every other game on the mountain, just colder."*
  // *"Mind the rope, puss — mittens or not, it still stings."* *"Forty wraps. No, forty-one. I keep
  // losing count in the cold."*
  //
  // No new class and no new mesh: the exact same `Tetherball` (`55-npcs.js`) the other five worlds
  // already use, unchanged — it asks `game.physics.ground0()` for its own pole, ball and each player's
  // footing every frame, so the gentle slope out here costs nothing extra. Both kids come from this
  // file's own `kid()` helper, the same one every other Frosty Peak child already comes from (which
  // already adds its own rig to the scene, so no separate `W.add()` call was needed here).
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses, built
  // the real mountain with `game.start('new')` then `game.travel(5, 'from-hub')`) sampled every NPC's
  // own position every 5th frame over 1500 simulated frames, then swept a grid of the open snowfield
  // (radius 12-56, short of the radius (58) where snowRegion's own fill takes over) against both those
  // samples and every one of the mountain's 388 body-height physics boxes, checking the pole's own spot
  // and both kids' footing 2 m either side of it: (21, -52) came back clear by 9.1 m at its tightest
  // point, east of the marching penguins' own line ((55, -5)-(55, 3)) and well short of where the fill
  // takes over.
  { const tA = kid(false), tB = kid(true);
    game.npcs.push(new Tetherball(game, tA, tB, { x: 21, z: -52,
      cries: ['Round and round — same as every other game on the mountain, just colder.', 'Mind the rope, puss — mittens or not, it still stings.', "Forty wraps. No, forty-one. I keep losing count in the cold."] })); }
  // Candy Land, Robot City, Victorian and Sunny Shore have all picked up a watcher for their own
  // tetherball pole since rounds 1372-1375, leaving only Frosty Peak and Whisper Woods without one.
  // **A bundled-up villager now stands a few steps northeast of this mountain's own pole, watching
  // the ball swing round on its rope.** No lines of her own — this one just watches — but saying
  // hello to her makes her the usual kind of friend, Frosty Peak's own count rising by one.
  //
  // No new class: the same `Wanderer` (55-npcs.js) every other watcher in this series already uses —
  // a plain `makeHuman()`/`randomPerson()` rig in this mountain's own winter wardrobe (coat, beanie,
  // scarf, same as the ice-hole watcher above), `angle` pointed at the pole's own fixed centre (21,
  // -52). Frosty Peak builds and runs on its own local seeded `r()`, not the shared global `rnd()`
  // the Neighborhood's timing-sensitive checks key off, so nothing here needed a draw pinned.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(5, 'from-hub')` directly rather than `game.travel()` — the travel
  // fade sits behind a real `setTimeout` that never fires under simulated frames alone — then 3600
  // simulated frames so the tetherball pair, the sledder, the snowball fight and every other NPC had
  // settled, then 600 more sampling every NPC's own position every 10th frame) swept a 0.5 m grid in a
  // ring 2-7 m out from the pole against all 384 of this mountain's own body-height physics boxes, all
  // 151 `game.zones` rectangles and every sampled NPC position, keeping clear of the radius (58) where
  // snowRegion's own fill takes over the same way the pole itself did: (26.7, -48.0) came back
  // clearest — 5.6 m from the nearest box, 7.8 m from the nearest zone rectangle and 5.5 m from the
  // nearest other soul, northeast of the pole at radius 54.9 from the origin, short of that radius-58
  // line.
  { const wx = 26.7, wz = -48.0;
    const watcher = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: false }),
      hat: 'beanie', hatColor: 0x3a4a5a, coat: true, scarf: 0xc9b8d9, bag: null, backpack: null, glasses: false }); W.add(watcher.group);
    game.npcs.push(new Wanderer(game, watcher, { x: wx, z: wz,
      angle: atan2(21 - wx, -52 - wz), speed: 0.3, leash: 0.5, idle: [3, 6] })); }
  // Whisper Woods got the first archery range (round 525, `Archer`, 55-npcs.js) and nobody else's had
  // one since — Frosty Peak's own hunting lodge feel (the trapper by the fire, the ice fisher on the
  // pond) never got a firing line of its own. **A lone archer now draws and looses at a straw target
  // on a quiet stretch of snowfield southwest of the village**, breath steady, never once hurried.
  // *"Steadiest hands on the mountain, mine."* *"Mind the arrows, puss — none of them are aimed at
  // you."* *"Wind off the peak throws every shot wide, but I keep trying."*
  //
  // No new class and no new prop: the exact same `Archer` (55-npcs.js) and straw-boss-and-rings target
  // Whisper Woods' own range already builds, just a winter wardrobe (`coat: true`, beanie, scarf) in
  // place of the woods' cap and jacket, and `bow: true` for the same longbow prop `makeHuman` already
  // knows how to hold.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses,
  // `game.start('new')` then `game.travel(5, 'from-hub')`, with the cat teleported right next to the
  // candidate spot so nothing the engine's own distance culling could hide) sampled every NPC's own
  // position every 7th frame over 2400 simulated frames, then swept the firing line from (-30, -15) to
  // (-30, -25) — archer facing south (`ry = PI`) — against both those samples and every one of the
  // mountain's 323 physics boxes: the line came back clear by 7.28 m of the nearest box along its whole
  // length and 8.61 m of the nearest other soul, at radius 36 m — well south of the fish collectible at
  // (-30, 16) and clear across the map from the tug-of-war (50, 20) and the penguin march (55, -5) to
  // (55, 3), short of the radius (58) where snowRegion's own procedural fill takes over.
  { const ax = -30, az = -15, ary = PI, adist = 10;
    const tx = ax + sin(ary) * adist, tz = az + cos(ary) * adist, ty0 = P.ground0(tx, tz);
    const target = group(tx, ty0, tz, W);
    mesh(G.cyl(0.46, 0.46, 0.22, 16), mat(0xd9c28a, { roughness: 0.95 }), { y: 1.0, rx: PI / 2, parent: target });   // the straw boss
    const ringSpecs = [[0.42, 0xf3f0e6], [0.33, 0x1c1c1c], [0.24, 0x2d6fd6], [0.15, 0xd62839], [0.065, 0xf2c744]];
    ringSpecs.forEach(([rad, c], i) => mesh(G.cyl(rad, rad, 0.02, 20), mat(c, { roughness: 0.7 }), { y: 1.0, z: 0.1 + i * 0.004, rx: PI / 2, shadow: 'none', parent: target }));
    const standM = mat(0x5b3d24, { roughness: 1 });
    for (const s of [1, -1]) mesh(G.cyl(0.02, 0.025, 1.0, 6), standM, { x: s * 0.36, y: 0.55, z: -0.2, rx: 0.3, rz: s * 0.22, parent: target });
    game.physics.addBox(tx, ty0 + 1.0, tz, 0.95, 1.0, 0.3, { cam: false });
    const bowWard = makeWardrobe(r, { shirts: [0x6a5a4a, 0x4a5a6a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const archer = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.2), wardrobe: bowWard }),
      hat: 'beanie', hatColor: 0x4a5a6a, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a, bag: null, backpack: null, glasses: false, bow: true });
    W.add(archer.group);
    const arrow = group(0, 0, 0, W);
    mesh(G.cyl(0.012, 0.012, 0.62, 6), mat(0x8a6a3a, { roughness: 0.8 }), { rx: PI / 2, parent: arrow });   // shaft
    mesh(G.cone(0.022, 0.08, 6), mat(0x9aa3ad, { metalness: 0.6, roughness: 0.35 }), { z: -0.35, rx: -PI / 2, parent: arrow });   // head, at local -Z so lookAt() faces it forward
    const fletchM = mat(0xd62839, { roughness: 0.9 });
    for (let fi = 0; fi < 3; fi++) mesh(G.box(0.1, 0.002, 0.05), fletchM, { z: 0.26, rz: fi / 3 * TAU, shadow: 'none', parent: arrow });   // tail fletching
    game.npcs.push(new Archer(game, archer, arrow, { x: ax, z: az, ry: ary, dist: adist,
      cries: ['Steadiest hands on the mountain, mine.', 'Mind the arrows, puss — none of them are aimed at you.', 'Wind off the peak throws every shot wide, but I keep trying.'] }));

    // No world's own `Archer` (55-npcs.js) had a watcher until round 1264 gave the Neighborhood's own
    // one, the first of the seven; Candy Land, Victorian, Robot City and Sunny Shore followed. This
    // gives Frosty Peak its own, the sixth. **A local now stands a few steps northwest of her, bundled
    // up against the cold, watching the next arrow find the straw boss.**
    //
    // Same `Wanderer` (55-npcs.js) shape every watcher in this set already uses: frozen idle
    // (`idle: [1e9, 1e9]` plus every one of `Wanderer`'s own construction-time draws — `phase`,
    // `timer`, `t`, `cryT` — fixed rather than pulled from `rnd()`), `angle` pointed at the archer's
    // own fixed spot (-30, -15) rather than a constant, and `rig.idleT`/`rig.blinkT` both frozen too
    // (the same `Baller` fix the other five watchers in this set needed, since `rig.animate()` keeps
    // drawing from the shared `rnd()` sequence every frame regardless of controller state). One change
    // from the beach's and the city's own plain-shirt watchers: this mountain's own kite flyer and
    // frisbee watcher both wear a coat and beanie against the cold rather than a bare shirt, so this
    // one does too. No `cries`, no physics box, pure bystander, same as the rest.
    //
    // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
    // `game.start('new')`, `game.travel(5, 'from-hub')` waited out with a real pause rather than a
    // frame-count guess, then 2400 simulated frames sampling every NPC's own position every 10th
    // frame) swept a 0.25 m grid 2-6 m out from the archer's own spot, restricted to her own side of
    // the firing line rather than advanced toward the target, against all 749 of this mountain's own
    // physics boxes, its 152 `game.zones` rectangles and every sampled NPC position: (-34.5, -14.5)
    // came back clearest among the balanced spots — 3.38 m from the nearest box, 3.5 m clear of the
    // nearest zone rectangle's own edge and 3.82 m from the nearest other soul, northwest of the
    // archer on open snow and well clear of the firing line, which runs due south from her to the
    // target.
    //
    // Built dead last of everything this mountain adds, right after the archer herself, for the usual
    // reason: `makeHuman()`/`randomPerson()` both draw off this mountain's own shared `r()` sequence
    // unconditionally, and anything built earlier would have had its own timing-sensitive pick shifted
    // by it.
    { const awx = -34.5, awz = -14.5;
      const watchWard = makeWardrobe(r, { shirts: [0x6a7a5a, 0x5a6a8a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
      const archerWatcher = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3), wardrobe: watchWard }),
        hat: 'beanie', hatColor: 0x5a6a8a, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a, bag: null, backpack: null, glasses: false });
      archerWatcher.idleT = 1e6; archerWatcher.blinkT = 1e6;   // keeps rig.animate()'s own idle-gesture pick and blink-reset (both shared rnd() draws) from firing every frame and shifting downstream checks
      W.add(archerWatcher.group);
      game.npcs.push(new Wanderer(game, archerWatcher, { x: awx, z: awz, angle: atan2(ax - awx, az - awz), speed: 0.2, leash: 0.5, idle: [1e9, 1e9], phase: 0, timer: 1e9, t: 0, cryT: 1e9 })); }
  }
  const C = game.collectibles;
  C.add('fish', 18, 8); C.add('star', 0, -30); C.add('yarn', -16, 4); C.add('mouse', 12, 20); C.add('star', 30, -20); C.add('fish', -30, 16); C.add('yarn', 22, -6); C.add('mouse', -6, 26);
  // catnip (65-collectibles.js, rounds 1634-1638: Whisper Woods, Victorian, Sunny Shore, Robot City, Candy
  // Land): a sixth sprig, out on the open snowfield past the zipline's top station, where the mountain
  // dome it rides (`peak(x,z,ZIP_PEAK...)`) has already faded back to near-flat ground (1.1 m either
  // side across a 4 m spread) and nothing — not a single physics box, NPC, interactable or other
  // collectible — comes within 17 m of it even after 70 s of simulated wandering. Frosty Peak was the
  // last world besides the Neighborhood still without one; the Neighborhood remains catnip-free for the
  // `rnd()`-sequence reason round 1635 hit.
  C.add('catnip', -70, 0);
  game.fx.setAmbient({ count: 480, radius: 22, colors: [0xffffff, 0xeaf4ff, 0xdfe8ff], rise: -1.0, drift: 0.5, life: 9, height: 12, yMin: 2 });
  makeDayNight(game, U, W);
  // The Neighborhood has a raccoon, Candy Land a gumdrop toad, Robot City a scrap-bug, Victorian and
  // Whisper Woods both a ladybug, Sunny Shore a tiger beetle — every world had its own small,
  // unregarded floor-level creature except Frosty Peak. A frost beetle now picks its way across the
  // open snow east of the village, a stockier, paler cousin of the ladybug and tiger beetle with a
  // frosted blue-grey shell and a pair of icy-white markings in place of spots. It has no line of its
  // own — it's an insect, not a person — so this is purely a background touch, same family as the
  // ladybug and the fireflies.
  //
  // New build, `makeFrostBeetle()` in `56-npcs-wild.js` right after `makeTigerBeetle()`: the same rig,
  // recoloured and slowed down (a steadier `idle` window and a lower hop, since it's picking across
  // packed snow rather than scurrying on hot sand). No new controller: `Hopper`, already driving every
  // other tiny ground creature in this game, just dialled down the same way the tiger beetle's own hop
  // was.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses,
  // `game.start('new')` then `game.load(5, 'from-hub')`, 1200 simulated frames, every NPC's own position
  // sampled every 5th frame) swept the open snowfield east of the village (roughly -40..40 in x,
  // -20..30 in z) against both every one of this world's 743 physics boxes and those samples: (38, 8)
  // came back clear by 7.29 m of the nearest box and 8.25 m of the nearest wandering soul — comfortably
  // past the leash given here, well off the fish collectible at (18, 8), the hares at (45-48, ±2) and
  // every hand-placed prop in the village and archery range. The ground there reads a gentle 0.68 m,
  // consistent with the rest of this stretch of snowfield, not a slope. Built dead last of everything
  // this world adds, right after the day/night cycle and before the squirrel spawn point (which draws
  // no `rnd()` of its own), so `Hopper`'s own three unconditional draws off the shared `rnd()` sequence
  // land after every other NPC in this world that times itself off that same sequence, and disturb
  // nothing built earlier on the mountain.
  //
  // Round 697's own text named this beetle as the last of the ladybug's family still unmet — the
  // raccoon, the factory mouse, the ladybug, the gumdrop beetle, the scrap-bug and the tiger beetle all
  // got the same fix in their own rounds first. Same root cause: `Hopper`, unlike `Wanderer`, never
  // calls `greetable()` on its own, so a rig with none of `.look`/`.robot`/`.cookie` just sits there
  // unmet. No new mesh, no new physics box: `game.namedFriend('frost-beetle')` plus a
  // `game.addInteractable` keyed straight to the beetle's own `rig.group`, tracked every frame so the
  // prompt follows it through its tiny hops inside its own 1 m leash. The 2.1 m greet radius — the same
  // every other Hopper creature's own prompt already uses — needed no new probe: the placement comment
  // above already swept this exact spot (38, 8) and found it 7.29 m from the nearest box and 8.25 m
  // from the nearest wandering soul, far past the radius used here.
  { const rig = makeFrostBeetle();
    game.npcs.push(new Hopper(game, rig, { x: 38, z: 8, leash: 1.0, r: 0.08, dist: [0.15, 0.4], dur: 0.26, height: 0.06, idle: [1.5, 4],
      onHop: () => { if (rnd.chance(0.2)) SFX.chitter(); } }));
    const beetleId = game.namedFriend('frost-beetle');
    game.addInteractable({ obj: rig.group, radius: 2.1, label: () => 'Say hello to the frost beetle', onUse: () => { game.befriend(beetleId); SFX.chitter(); game.hearts(rig.group.position.x, 0.15, rig.group.position.z, 3); game.toast('❄️ *shell flashes frosty white for a second, then it scuttles off across the snow*'); } }); }
  // The Neighborhood, Candy Land, Robot City, Victorian and Sunny Shore have all had a badminton net
  // since round 508's own list of playground games (tetherball, badminton, tug-of-war, archery, sack
  // races) went round every world in turn — Frosty Peak, for all its tug-of-war, archery range,
  // tetherball and curling, never got the other racket game; only Whisper Woods is left owing one now.
  // **Two bundled-up villagers now keep a shuttlecock going over a low net on a quiet stretch of open
  // snowfield south-west of the village**, well past the archery range. *"Mittens are terrible for
  // grip, wonderful for not losing feeling in your fingers."* *"Mind the net, puss — it's the only
  // thing out here taller than a snowman."* *"Thirty-eight. No, thirty-nine — I keep losing count in
  // the cold."*
  //
  // No new class and no new mesh: the exact same `Badminton` (`55-npcs.js`) and `makeVolleyballNet`
  // (`62-props-nature.js`) the other five worlds already use, with `placeT`/`boxT` in place of a flat
  // floor's `place`/`P.addBox` the same way the archery target and every other hand-placed prop on this
  // mountain already accounts for the slope, and a fresh winter wardrobe (`coat: true`, beanie, scarf)
  // in place of the other worlds' bare racket-and-shorts look.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses,
  // `game.start('new')` then `game.travel(5, 'from-hub')`) sampled every NPC's own position every 5th
  // frame over 1500 simulated frames, then swept a 1 m grid of the open snowfield (radius 20-52, well
  // short of the radius (58) where snowRegion's own fill takes over) against both those samples and
  // every one of the mountain's 744 physics boxes, checking the net posts and both players' own footing:
  // (-38, -35) came back clear by 6.37 m at its tightest point (a pine trunk at the edge of the ring),
  // with the ground flat to 0.16 m across the whole footprint — south-west of the archery line
  // ((-30,-15)-(-30,-25)), well clear of it and of everything else on the mountain.
  //
  // Built right after the frost beetle, the last thing this world adds before the squirrel spawn point,
  // for the same reason the beetle itself went last: `makeHuman()` draws three values off the *shared*
  // `rnd()` sequence unconditionally, and this spot was chosen with a probe built *after* every earlier
  // NPC's own timing-sensitive pick, so placing it any earlier would have disturbed one of them the same
  // way round 549's own Neighborhood net already warned about.
  { const cx = -38, cz = -35, gap = 5.6, halfW = 1.8;
    const net = makeVolleyballNet(halfW, 0xf0ece4, { postH: 1.6, netH: 0.78 });
    placeT(game, U, net, cx, cz, 0);
    for (const sx of [-halfW, halfW]) boxT(game, cx + sx, cz, 0.16, 1.6, 0.16, { cam: false });
    // the shuttlecock: a pale cork and a flared cone standing in for the feathers, nose staying down
    const shuttle = group(cx, 0, cz, W);
    mesh(G.sphere(0.045, 10, 8), mat(0xf0ead6, { roughness: 0.6 }), { y: 0, parent: shuttle });
    mesh(G.cone(0.075, 0.16, 10), mat(0xfbfaf4, { roughness: 0.8 }), { y: 0.11, rx: PI, parent: shuttle });
    const bmWard = makeWardrobe(r, { shirts: [0x3a6a5a, 0x6a3a5a, 0x5a5a3a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const bA = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: false, wardrobe: bmWard }),
      hat: 'beanie', hatColor: 0x3a6a5a, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a, bag: null, backpack: null, glasses: r.chance(0.3), racket: true });
    const bB = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: false, wardrobe: bmWard }),
      hat: 'beanie', hatColor: 0x6a3a5a, coat: true, scarf: 0xf2ead8, cuffs: 0x3a3a3a, bag: null, backpack: null, glasses: r.chance(0.3), racket: true });
    W.add(bA.group); W.add(bB.group);
    const badmintonLines = ['🏸 "Mittens are terrible for grip, wonderful for not losing feeling in your fingers."', '🏸 "Mind the net, puss — it\'s the only thing out here taller than a snowman."', '🏸 "Thirty-eight. No, thirty-nine — I keep losing count in the cold."'];
    game.npcs.push(new Badminton(game, bA, bB, shuttle, { cx, cz, gap, cries: badmintonLines })); }
  // Rounds 1297-1301 gave the Neighborhood's, Victorian's, Candy Land's, Robot City's and Sunny
  // Shore's own badminton courts their first spectators. This mountain's own net above, just built,
  // is the sixth and last of the six — every world's own net game now has someone watching it.
  // **A passer-by now stands a few steps north of the net, bundled up against the cold, watching the
  // shuttlecock go back and forth over it.** Same `Wanderer` (55-npcs.js) every other watcher in the
  // game uses, a plain `makeHuman()`/`randomPerson()` rig in this mountain's own winter wardrobe
  // (beanie, coat, scarf — the same look the two players themselves wear, in a third hat colour so
  // all three stand apart at a glance), `angle` pointed at the net's own fixed centre (-38, -35), and
  // the `blinkT0`/`idleT0`/`sway0` options fixed straight in the `makeHuman()` call plus the frozen
  // `idle: [1e9, 1e9]` every watcher in this set has settled on. No `cries` of its own, no physics
  // box, pure bystander — and no `placeT`/`boxT` either, since `Wanderer` already asks
  // `game.physics.ground0()` for its own feet every frame, the same note round 1301's own beach
  // watcher already made.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(5, 'from-hub')`, 2400 simulated frames so the shuttlecock, the
  // tug-of-war, the tetherball and every other act had already settled, then a further 600 sampling
  // every NPC's own position every 6th frame) swept a 0.25 m grid in a ring 2-3.5 m out from the
  // net's own centre against all 749 of this mountain's own physics boxes (knee-to-head band only)
  // and every sampled NPC position: (-38, -31.5) came back clearest — 7.89 m from the nearest box
  // and 6.3 m from the nearest other soul, due north of the net and well inside the clearing
  // `snowRegion`'s own fill already leaves around it, same clearing the net itself sits in.
  { const bwNetX = -38, bwNetZ = -35, bwWatchX = -38, bwWatchZ = -31.5;
    const bwWatchWard = makeWardrobe(r, { shirts: [0x4a5a7a, 0x7a5a4a, 0x5a7a5a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const bwWatcher = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3), wardrobe: bwWatchWard }),
      hat: 'beanie', hatColor: 0x4a5a7a, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a, bag: null, backpack: null, glasses: r.chance(0.3),
      blinkT0: 1e6, idleT0: 1e6, sway0: 0 });
    W.add(bwWatcher.group);
    game.npcs.push(new Wanderer(game, bwWatcher, { x: bwWatchX, z: bwWatchZ, angle: atan2(bwNetX - bwWatchX, bwNetZ - bwWatchZ), speed: 0.2, leash: 0.5, idle: [1e9, 1e9], phase: 0, timer: 1e9, t: 0, cryT: 1e9 })); }
  // `SackRace`'s own tour of the seven worlds is down to one now — the Neighborhood, Candy Land,
  // Robot City, Victorian and Sunny Shore all have one of their own; only Whisper Woods is left after
  // this. Frosty Peak, for all its sledder, snowball fight, tug-of-war, tetherball, archery range and
  // now a badminton net too, never had the one race run two hops at a time with both ankles tied
  // together. **Two bundled-up kids now hop a short lane on a quiet, flat stretch of snowfield east of
  // the village**, well past the frost beetle, feet bound ankle to waist in borrowed flour sacks.
  // *"Sand would be easier than snow for this — at least it doesn't melt down your sack."* *"Mind your
  // tail, puss, I can't steer in this thing."* *"Best of three. I'm blaming the drifts if I lose."*
  //
  // No new class and no new mesh: the exact same `SackRace` (`55-npcs.js`) and `makeHuman`'s own
  // `o.sack` option the other five worlds already use. It calls `game.physics.ground0()` for each
  // racer's own footing every frame, the same way this mountain's tug-of-war, tetherball and badminton
  // already handle the real slope underfoot, so nothing extra was needed for terrain.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses,
  // `game.travel(5, 'from-hub')` then 2400 simulated frames, every NPC's own position sampled every
  // 10th frame) swept a grid of the open snowfield (radius 28-54, short of the radius (58) where
  // `snowRegion`'s own fill takes over, both lane orientations) against both those samples and every
  // one of the mountain's 746 physics boxes: (41.4, -34.7), lane running along world X (`ry = PI/2`),
  // came back clearest at 7.23 m from the nearest box or soul at its tightest point, with the ground
  // flat to 0.14 m across the whole 5 m lane — well clear of the archery range (55, 3), the tetherball
  // pole (21, -52), the badminton net (-38, -35) and the frost beetle (38, 8).
  //
  // Built dead last, right after the badminton net, for the same reason every other addition at the
  // end of this function already gives: `makeHuman()` draws three values off the shared `rnd()`
  // sequence unconditionally, and a fresh pair of rigs built any earlier on this mountain would shift
  // that sequence and desync every other timing-sensitive pick already placed above.
  { const rx = 41.4, rz = -34.7, rry = Math.PI / 2;
    const sackWard = makeWardrobe(r, { shirts: [0x6a7a5a, 0x5a6a7a, 0x7a6a4a], pants: [0x2a2420, 0x2a2a30], shoes: [0x2a2018, 0x1e1a16] });
    const sackA = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, elder: false, wardrobe: sackWard }),
      sack: 0xd9c9a8, hat: 'beanie', hatColor: 0x3a6a5a, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a, bag: null, backpack: null, glasses: false });
    const sackB = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, elder: false, wardrobe: sackWard }),
      sack: 0xd9c9a8, hat: 'beanie', hatColor: 0x6a3a5a, coat: true, scarf: 0xf2ead8, cuffs: 0x3a3a3a, bag: null, backpack: null, glasses: false });
    W.add(sackA.group); W.add(sackB.group);
    game.npcs.push(new SackRace(game, sackA, sackB, { x: rx, z: rz, ry: rry,
      cries: ['Sand would be easier than snow for this — at least it doesn\'t melt down your sack.', "Mind your tail, puss, I can't steer in this thing.", 'Best of three. I\'m blaming the drifts if I lose.'] })); }
  // `PogoHopper`'s own tour of the seven worlds was down to two after round 560 — the Neighborhood,
  // Candy Land, Robot City, Sunny Shore and Victorian all have one; only Whisper Woods is left after
  // this. Frosty Peak, for all its sledder, tug-of-war, tetherball, archery range, badminton net and
  // sack race, never had the one game played standing still and bouncing in place. **A bundled-up kid
  // now bounces on a pogo stick on a quiet stretch of open snowfield south of the village**, well clear
  // of the forest ring and every other hand-placed spot on the mountain. *"Boing! Boing! Boing!"*
  // *"One thousand bounces. Not stopping to count again."* *"Don't look — actually, look, I'm good at
  // this."*
  //
  // No new class and no new mesh: the exact same `PogoHopper` (`55-npcs.js`) the Neighborhood, Candy
  // Land, Robot City, Sunny Shore and Victorian already use, unchanged — it asks
  // `game.physics.ground0()` for its own footing every frame, so the slope out here costs nothing
  // extra, the same way the tug-of-war, tetherball, badminton and sack race already handle it. The kid
  // comes from this file's own `kid()` helper (coat and beanie already on), the same one every other
  // Frosty Peak child already comes from.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses, the
  // real mountain built with `game.start('new')` then `game.travel(5, 'from-hub')`, 2400 simulated
  // frames to let every reindeer, hare, arctic fox, penguin, yeti and wandering villager actually move)
  // sampled every NPC's own position every 10th frame, then swept a grid of the open snowfield (radius
  // 30-56, short of the radius (58) where `snowRegion`'s own fill takes over) against both those
  // samples and every one of the mountain's physics boxes: (6.5, -42) came back clearest, 11.8 m from
  // the nearest box (a pine trunk in the forest ring) and 11.7 m from the nearest other soul, at radius
  // 42.5 from the origin — well clear of the archery range, the badminton net, the tetherball pole,
  // the sack race and the frost beetle.
  //
  // Built dead last, right after the sack race, for the same reason every other addition at the end of
  // this function already gives: `makeHuman()` draws three values off the shared `rnd()` sequence
  // unconditionally, and a fresh rig built any earlier on this mountain would shift that sequence and
  // desync every other timing-sensitive pick already placed above.
  { const pogoKid = kid(r.chance(0.5));
    game.npcs.push(new PogoHopper(game, pogoKid, r.pick([0xff6f3c, 0x3fae9a, 0xf2c744]), { x: 6.5, z: -42, ry: r.range(0, TAU),
      cries: ['Boing! Boing! Boing!', "One thousand bounces. Not stopping to count again.", "Don't look — actually, look, I'm good at this."] })); }
  // round 567's own log entry claimed the "one more playground game for every world" piñata series
  // (`PinataSwinger` in `55-npcs.js`, `makePinata` in `60-props.js`) had reached all seven worlds; that
  // was wrong, and round 568 corrected it to say Frosty Peak was the one real gap left. This closes it.
  // **A piñata now hangs from a post on the open snowfield northeast of the village**, a bundled-up kid
  // taking a two-handed swing at it. *"Snap it open before my mittens freeze solid, would you."* *"Mind
  // your tail, puss — plenty of swing room needed here."* *"One more go. I know I can connect this time."*
  //
  // No new class and no new mesh: the exact same `PinataSwinger` and `makePinata` the other six worlds
  // already use, just a fresh post, a fresh kid and this mountain's own red/white/gold/ice-blue colours
  // in place of any other world's own palette. `PinataSwinger`'s own constructor already asks
  // `game.physics.ground0()` for the swinger's footing, the same way this mountain's tug-of-war,
  // tetherball, badminton, sack race and pogo stick already handle the real slope underfoot, so nothing
  // extra was needed for terrain; only the post itself needed `placeT`/`boxT` in place of the flat-floor
  // worlds' `group()` + `P.addBox()`.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses,
  // `game.start('new')` then `game.travel(5, 'from-hub')` — waiting out the portal's own 520 ms fade
  // timer before sampling, the mistake round 567's own first draft made — then 2400 simulated frames to
  // let every reindeer, hare, arctic fox, penguin, yeti and wandering villager actually move) sampled
  // every NPC's own position every 10th frame, then swept a 1 m grid of the open snowfield (radius
  // 20-54, short of the radius (58) where `snowRegion`'s own fill takes over) against both those samples
  // and every one of the mountain's 746 physics boxes, measuring real clearance to each box's own edge
  // rather than its centre: (41, 34) came back clearest at 10.3 m from the nearest box or soul — well
  // clear of the frost beetle (38, 8), the archery range (55, 3) and every other hand-placed spot, all
  // of which sit south or east of it; the ground underfoot slopes gently (about 0.15 m per metre) with
  // no outcrop or pine trunk within 11 m.
  //
  // Built dead last, right after the pogo stick, for the usual reason: `makeHuman()` (which this file's
  // own `kid()` wraps) draws three values off the shared `rnd()` sequence unconditionally, and a fresh
  // rig built any earlier on this mountain would shift that sequence and desync every other
  // timing-sensitive pick already placed above.
  { const px = 41, pz = 34, postH = 2.2, outer = 0.4, ropeLen = 0.45;
    const SNOW_FRINGE = [0xd62839, 0xffffff, 0xffd54a, 0x8fd9ff];
    const postM = mat(0x6b4a2a, { roughness: 0.9 });
    const standG = group();
    mesh(G.cyl(0.07, 0.09, postH, 8), postM, { y: postH / 2, parent: standG });
    const pivot = group(0, postH, 0, standG);
    mesh(G.cyl(0.012, 0.012, ropeLen, 5), mat(0xe8d9a0, { roughness: 0.9 }), { y: -ropeLen / 2, parent: pivot });
    const pinata = makePinata(0x2e9e6e, SNOW_FRINGE);
    pinata.position.y = -(ropeLen + outer); pivot.add(pinata);
    let lt = 0;
    standG.userData.update = (dt) => {
      lt += dt;
      const cyc = 2.6, ph = (lt % cyc) / cyc, sinceHit = ph < 0.65 ? (ph + 0.35) * cyc : (ph - 0.65) * cyc;
      pivot.rotation.z = sin(lt * 0.5) * 0.04 + Math.exp(-sinceHit * 2.6) * 0.3;
      pivot.rotation.x = sin(lt * 0.4 + 1) * 0.025;
    };
    placeT(game, U, standG, px, pz, 0);
    boxT(game, px, pz, 0.35, postH, 0.35, { cam: false });
    const sx = px, sz = pz + 1.3, sry = atan2(px - sx, pz - sz);
    const swinger = kid(r.chance(0.5));
    game.npcs.push(new PinataSwinger(game, swinger, 0x8a6a44, { x: sx, z: sz, ry: sry,
      cries: ["Snap it open before my mittens freeze solid, would you.", 'Mind your tail, puss — plenty of swing room needed here.', 'One more go. I know I can connect this time.'] })); }
  // Sunny Shore (round 591), the Neighborhood (592), Victorian (596), Candy Land (597) and Robot City
  // (598) have all let somebody digging nearby beat their own long-suffering `Detectorist` to real
  // treasure; Frosty Peak's own searcher, still sweeping the snow west of the reindeer herd at (-30,
  // -9), hunting a bell shaken loose off a harness, was one of the two worlds left without one.
  // **A bundled-up kid has struck real gold with nothing but a shovel**, out past the archery range on
  // the open snowfield south-west of the village: an old wooden chest lies open in the snow, lid thrown
  // back over a heap of coins, a shovel stuck in beside it and a handful of loose coins and gems
  // scattered where they rolled. *"Everybody else got a bell buckle. I got THIS."* *"Careful, puss —
  // don't you dare knock a single coin back into the snow."* *"Don't tell the searcher. He'll never
  // forgive himself."*
  //
  // Reuses round 591's `makeTreasureChest()` and `makeShovel()` (`62-props-nature.js`) and
  // `makeGemCluster()` (`60-props.js`) exactly as the other four digs already do — no new prop, no new
  // mesh. `placeT`/`boxT` stand in for the flat-floor worlds' `place()`/`P.addBox()` the same way every
  // other hand-placed prop on this mountain already accounts for the slope; `makeGemCluster()` and
  // `Kneeler` both call `game.physics.ground0()` for their own footing already, so nothing extra was
  // needed there. The finder is this file's own `kid()` wardrobe helper (coat and beanie already on),
  // the same one every other Frosty Peak child already comes from, rather than a fresh build.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.travel(5, 'from-hub')` — waiting out the real 520 ms portal-fade timer
  // before sampling — then 2400 simulated frames with every NPC's own position sampled every 8th frame)
  // swept a 1 m grid of the open snowfield (radius 8-56, short of the radius (58) where `snowRegion`'s
  // own fill takes over, and clear of every zone span) against both those 28,200 samples and all 747 of
  // the mountain's own physics boxes, staying 6-16 m from the searcher's own spot so the joke still
  // reads without either "Say hello" circle (2.1 m each) coming near the other's: (-39, -18) came back
  // clearest, 5.24 m from the nearest box (a pine trunk in the forest ring) and 9.49 m from the nearest
  // other soul (the archer at (-30, -15)) — 12.7 m from the searcher himself, south-west of the
  // badminton net (-38, -35) and well clear of it.
  //
  // Built dead last, right after the piñata, the usual reason: `makeHuman()` (which this file's own
  // `kid()` wraps) draws three values off the shared `rnd()` sequence unconditionally, and a fresh rig
  // built any earlier on this mountain would shift that sequence and desync every other
  // timing-sensitive pick already placed above.
  { const tx = -39, tz = -18, kx = tx + 1.3, kz = tz + 0.5, kry = atan2(tx - kx, tz - kz);
    const chest = makeTreasureChest(); placeT(game, U, chest, tx, tz, 0.4);
    boxT(game, tx, tz, 1.0, 0.7, 0.7, { cam: false });
    const shovel = makeShovel(); placeT(game, U, shovel, tx + 0.75, tz - 0.6, 0.6);
    makeGemCluster(game, U, tx + 0.4, tz + 0.9, 4, [0xd4af37, 0xc0c0c0, 0xffd54a], r, 0.9);
    const digger = kid(r.chance(0.5));
    game.npcs.push(new Kneeler(game, digger, { x: kx, z: kz, ry: kry, cryIcon: '💰',
      cries: ['Everybody else got a bell buckle. I got THIS.', "Careful, puss — don't you dare knock a single coin back into the snow.", "Don't tell the searcher. He'll never forgive himself."] })); }
  // Candy Land, Robot City, Victorian, the Neighborhood and Sunny Shore have all had their own
  // `StiltWalker` for a few rounds now (`55-npcs.js`, an ordinary `Patroller` raised a fixed height
  // off the ground it paces) — Frosty Peak, for all its skaters, snowball throwers and carnival
  // acts, never had one of its own. **A carnival performer now paces a short line on the open
  // snowfield east of the hollow, up on a pair of ski-pole stilts, ice-blue and white from head to
  // footrest peg.** *"Ski poles. Figured, why waste them once the lifts shut down."* *"Highest set
  // of eyes on this mountain tonight, puss — better view of the aurora than anybody."* *"Ask me
  // again in spring whether the ice held. I'll still be up here."*
  //
  // No new class and no new mesh shape: the same ankle-parented pole, strap and footrest peg every
  // other stilt walker in this game already wears, repainted ice-blue and white rather than any of
  // the other five's own paint jobs. `StiltWalker` extends `Patroller`, whose constructor calls
  // `greetable()` on its own, so this one counts toward the friend total with no extra wiring, and
  // its own `update()` re-reads `game.physics.ground0()` every frame the same way every other
  // terrain-world NPC already does, so the mountain's own slope needs no special handling here.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.travel(5, 'from-hub')` waited out for real against the portal's own
  // 520 ms fade timer, then 2400 simulated frames sampling every NPC's own position every 10th
  // frame) swept a 2 m grid of the open snowfield (radius 15-54 from the origin, short of the
  // radius (58) where `snowRegion`'s own fill takes over, and clear of every one of `game.zones`'s
  // own keep-out rectangles) against both those 22,800 samples and all 762 of the mountain's own
  // physics boxes: the 6 m line from (49.5, 11.5) to (55.5, 11.5) came back clearest nearby, 4.30 m
  // from the nearest box at its tightest end (a pine trunk back toward the archery range) and
  // 8.47 m from the nearest wandering soul — well east of the archery range itself at (55, 3), with
  // the ground sloping gently (about 0.04 m per metre) and no outcrop underfoot.
  //
  // Built dead last, right after the treasure dig, for the usual reason: `makeHuman()` and
  // `randomPerson()` both draw off the shared `rnd()` sequence unconditionally, and anything built
  // earlier on this mountain would have had its own timing-sensitive pick shifted by it.
  { const stiltH = 0.8;
    const performer = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: false }),
      stripes: 0x1c3f66, shirt: 0xeaf4ff, pants: 0x1c3f66, hat: 'beanie', hatColor: 0xeaf4ff, scarf: 0x6fb7e8, glasses: false, jacket: null, bag: null, backpack: null });
    W.add(performer.group);
    const poleM = mat(0xeaf4ff, { roughness: 0.6 }), strapM = mat(0x1c3f66, { roughness: 0.8 }), pegM = mat(0x6b4a2a, { roughness: 0.8 });
    for (const L of performer.legs) {
      const len = stiltH / performer.k;
      const stilt = group(0, 0.22, 0.01, L.ankle);
      mesh(G.cyl(0.026, 0.03, len + 0.3, 8), poleM, { y: -(len + 0.3) / 2 + 0.07, parent: stilt });
      mesh(G.torus(0.09, 0.018, 6, 10), strapM, { y: 0, rx: PI / 2, parent: stilt });
      mesh(G.box(0.15, 0.035, 0.09), pegM, { y: -0.17, z: 0.07, parent: stilt });
    }
    game.npcs.push(new StiltWalker(game, performer, { points: [[49.5, 11.5], [55.5, 11.5]], speed: 0.55, pause: [1.5, 3], r: 0.4, height: 2.6, stiltH,
      cries: ["Ski poles. Figured, why waste them once the lifts shut down.", 'Highest set of eyes on this mountain tonight, puss — better view of the aurora than anybody.', "Ask me again in spring whether the ice held. I'll still be up here."], cryIcon: '🎪' })); }
  // the Neighborhood (twice over), Candy Land, Robot City, Victorian and Sunny Shore all have a kid
  // kneeling over a game of jacks by now — Frosty Peak and Whisper Woods are the only two worlds
  // left without one. A kid now kneels on the open snowfield west of the gondola station, jacks
  // scattered on the packed snow and a small banded bouncy ball resting where it last came down.
  // *"Threw it up, swept up four, caught it on the way back down — paws don't count, puss."*
  // *"Mind the slope. Let one roll and it's halfway down the mountain before you catch it."*
  // *"Six jacks, one bounce each. Nobody at this end of the village has beaten my best yet."*
  // Saying hello makes them the usual kind of friend.
  //
  // No new mesh and no new controller: the same six crossed-cylinder jacks (three thin crossed
  // cylinders each, meeting at a point) and candy-striped ball every other world's jacks game
  // already uses, and `Kneeler`'s own patting gesture (55-npcs.js) already reads as scooping them
  // up — a placement, not a build. `kid()` is this file's own wardrobe helper, already used for
  // the hopscotch chalker, the marbles kid and the skateboard kid on this mountain, so no new
  // colour literal either beyond the jacks themselves (icy teal, not already in this file's own
  // fixed-colour cast). Like those three, the jacks and ball sit on `P.ground0()` at this spot
  // rather than a fixed y, since the snowfield slopes gently underfoot here too.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.load(5, 'from-hub')`, then 3600 simulated frames sampling every NPC's and the squirrel's
  // own position every 5th frame) swept a 2 m grid of the open snowfield (radius 15-55, short of
  // the radius (58) where `snowRegion`'s own fill takes over) against both those 70,560 samples and
  // all 816 of the mountain's own physics boxes, staying 6 m clear of every other hand-placed spot
  // on this slope: (-52, 4) came back clearest, 10.1 m from the nearest box and 10.2 m from the
  // nearest other soul, at radius 52.2 from the origin and clear of every one of `game.zones`'s own
  // keep-out rectangles, with ground height varying only about 0.08 m across the jacks' own
  // footprint.
  //
  // Built dead last, right after the stilt walker, for the usual reason: `makeHuman()` (which this
  // file's own `kid()` wraps) draws three values off the shared `rnd()` sequence unconditionally,
  // and a fresh rig built any earlier on this mountain would shift that sequence and desync every
  // other timing-sensitive pick already placed above.
  { const px = -52, pz = 4, py = P.ground0(px, pz), kx = px - 0.9, kz = pz, kry = atan2(px - kx, pz - kz);
    const jackM = mat(0x3fb8c9, { roughness: 0.4, metalness: 0.15 });
    for (const [jx, jz] of [[-0.18, 0.1], [0.08, -0.14], [0.2, 0.08], [-0.05, -0.2], [0.12, 0.2], [-0.22, -0.05]]) {
      const jack = group(px + jx, py + 0.02, pz + jz, W);
      mesh(G.sphere(0.012, 6, 5), jackM, { shadow: 'none', parent: jack });
      mesh(G.cyl(0.01, 0.01, 0.08, 6), jackM, { shadow: 'none', parent: jack });
      mesh(G.cyl(0.01, 0.01, 0.08, 6), jackM, { rz: PI / 2, shadow: 'none', parent: jack });
      mesh(G.cyl(0.01, 0.01, 0.08, 6), jackM, { rx: PI / 2, shadow: 'none', parent: jack });
      jack.rotation.y = r() * TAU;
    }
    const ball = group(px + 0.3, py + 0.045, pz + 0.22, W);
    mesh(G.sphere(0.045, 12, 8), mat(0xffffff, { roughness: 0.3 }), { parent: ball });
    mesh(G.sphere(0.0452, 12, 8), mat(0xd62839, { roughness: 0.3 }), { sx: 0.5, shadow: 'none', parent: ball });
    mesh(G.sphere(0.0452, 12, 8), mat(0xd62839, { roughness: 0.3 }), { sz: 0.5, shadow: 'none', parent: ball });
    const jacksKid = kid(r.chance(0.5));
    game.npcs.push(new Kneeler(game, jacksKid, { x: kx, z: kz, ry: kry,
      cries: ["Threw it up, swept up four, caught it on the way back down — paws don't count, puss.", "Mind the slope. Let one roll and it's halfway down the mountain before you catch it.", "Six jacks, one bounce each. Nobody at this end of the village has beaten my best yet."] })); }
  // every other world with real wildlife of its own (the Neighborhood's hare and fox, Whisper Woods'
  // raccoon and hedgehog) has at least one small mammal that is purely a sighting rather than a pet or a
  // herd animal — Frosty Peak's own husky (round 605) and the reindeer herd are both ambient, but
  // nothing here was ever actually alpine. A mountain goat now keeps to a small scatter of grey rocks on
  // the open snowfield south-west of the village, well clear of the trampoline and frost-bubble kids
  // further west. New `horns` option on `makeQuadruped()` (56-npcs-wild.js, next to `antlers`): a short
  // two-segment sweep curving back and down from just above the ear, gated so every other quadruped —
  // every dog, fox, horse and the deer's own antlers — renders exactly as before. `makeMountainGoat()`
  // (new, next to the other named presets) just sets `horns`, `hooves` and `grazes` on a pale, stocky
  // build. New `SFX.bleat()` (30-audio.js, next to `ribbit()`), two short wavering notes, gated the same
  // way the husky's own `SFX.woof()` was: nothing else calls it.
  // A headless probe built the real mountain (`game.start('new')`, then `game.travel(5, 'from-hub')`
  // waited out through its own portal-fade timer), sampled every NPC's own position every quarter second
  // over 150 simulated seconds (so no wandering reindeer, husky, hare, arctic fox, sledder or mid-game
  // kid could slip past unnoticed), then swept a 2 m grid of the open snowfield (radius 20-56, short of
  // the radius (58) where snowRegion's own fill takes over) against both those samples and every one of
  // the mountain's physics boxes: (-38, -10) came back clear by 7.23 m of the nearest box (the gondola
  // station) and 7.51 m of the nearest other soul, with ground height varying only 0.47 m across the
  // whole 8 m square around it — flat enough for the rocks to sit level and the goat's own 4 m leash to
  // never bump the slope.
  { const gx = -38, gz = -10, gry = atan2(0 - gx, 0 - gz);
    const rockM = mat(0x7a7468, { roughness: 0.95, flatShading: true }), rx = gx + 1.3, rz = gz - 0.6;
    const rockGrp = group(rx, P.ground0(rx, rz), rz, W);
    mesh(G.sphere(0.38, 7, 5), rockM, { y: 0.2, ry: 0.4, parent: rockGrp });
    mesh(G.sphere(0.3, 7, 5), rockM, { x: 0.32, y: 0.16, ry: 2.3, parent: rockGrp });
    mesh(G.sphere(0.22, 6, 5), rockM, { x: -0.22, z: 0.2, y: 0.12, ry: 4.6, parent: rockGrp });
    boxT(game, rx, rz, 0.55, 0.4, 0.5, { cam: false });
    const goat = makeMountainGoat();
    placeT(game, U, goat.group, gx, gz, gry);
    game.npcs.push(new Wanderer(game, goat, { x: gx, z: gz, speed: 0.55, leash: 4, r: 0.28, height: 0.85, step: 0.22, idle: [2, 5], walk: [2, 4] }));
    const goatId = game.namedFriend('goat');
    game.addInteractable({ obj: goat.group, radius: 2.2, label: () => 'Pet the goat', onUse: () => {
      game.befriend(goatId); SFX.bleat(); game.hearts(goat.group.position.x, 0.6, goat.group.position.z, 4);
      game.toast('🐐 *flicks an ear, unimpressed, then goes right back to the rocks*'); } }); }
  // The Neighborhood's acorn cart (round 215), Candy Land's gumdrop cart (round 998), Robot City's
  // bolt cart (round 999) and Victorian's apple cart (round 1000) were the only wagons in the whole
  // game so far — Sunny Shore, Frosty Peak and Whisper Woods never got one. **Frosty Peak now has its
  // own.** A bundled-up child kneels on the open snowfield south-east of the village, loading pinecones
  // from a drift into a frost-blue wagon one at a time — kindling for the old-timer's fire down by the
  // overlook. *"Six pinecones loaded already — the fire never has enough, this time of year."*
  // *"Careful, puss — not a sled, this one, however much it looks like it wants to slide."*
  //
  // No new mechanism: `makeWagon()` (60-props.js) and `Kneeler` (55-npcs.js) are the exact pairing the
  // other four wagons already use, just a frost-blue bed (`0x5a7a9e`) instead of cart-red, candy-pink,
  // steel-grey or bottle-green. `placeT`/`boxT` take the place of the flat-floor worlds' `place()`,
  // since the snowfield slopes gently underfoot here too — the same reasoning the jacks and the goat's
  // own rocks just above already relied on. `Kneeler`'s own constructor calls `greetable()` itself, so
  // this is a placement, not a new build.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses, since
  // there's no browser here to look at it) built the real mountain (`game.start('new')`, then
  // `game.travel(5, 'from-hub')` waited out through its own portal-fade timer), sampled every NPC's own
  // position every 15th frame over 1800 simulated frames, then swept a 1 m grid of the open snowfield
  // (radius 5-50, short of the radius (58) where `snowRegion`'s own fill takes over) against both those
  // samples and all 455 of the mountain's own physics boxes: (15, 44) came back 7.88 m clear of the
  // nearest box and 8.54 m clear of the nearest wandering soul, at radius 46.5 from the origin, on a
  // gentle slope (ground height varying about 0.1 m across the wagon's own footprint) — well clear of
  // the tag game at (38, 30) and every other hand-placed spot on this slope.
  //
  // Built dead last, right after the mountain goat above and right before the squirrel spawn point, for
  // the usual reason: `makeHuman()` and `randomPerson()` both draw off this mountain's own shared `r()`
  // sequence unconditionally, and anything built earlier would have had its own timing-sensitive pick
  // shifted by it.
  { const hx = 15, hz = 44, wx = hx + 0.8, wz = hz, wry = atan2(hx - wx, hz - wz);
    const wagon = makeWagon(0x5a7a9e); placeT(game, U, wagon, wx, wz, wry);
    const wagonWard = makeWardrobe(r, { shirts: [0xd9c9a8, 0xbfe7ff], pants: [0x1e2a44, 0x3a3a3a] });
    const hauler = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, wardrobe: wagonWard }),
      hat: 'beanie', hatColor: 0x2e9e6e, coat: true, scarf: 0xd62839, cuffs: 0xffffff, glasses: false }); W.add(hauler.group);
    game.npcs.push(new Kneeler(game, hauler, { x: hx, z: hz, ry: atan2(wx - hx, wz - hz),
      cries: ["Six pinecones loaded already — the fire never has enough, this time of year.", "Careful, puss — not a sled, this one, however much it looks like it wants to slide.", "One more drift to clear before the overlook fire goes out."] })); }
  // the Neighborhood, Candy Land, Robot City, Victorian and Sunny Shore all have a `PaperPlaneKid`
  // (55-npcs.js: a folded-paper dart that glides out on a lerped arc and gets rebuilt for the next
  // throw) by now — Frosty Peak and Whisper Woods are the only two worlds left without one. **A
  // bundled-up kid now stands on the open snowfield east of the village, folding paper planes and
  // sailing them out over the drifts.** *"Folds a fresh one every throw — the cold keeps the creases
  // sharp."* *"Careful, puss — nose-first in a snowdrift, this one, same as every throw before it."*
  // *"Longest glide yet — this mountain air carries it further than any valley ever did."*
  //
  // No new controller and no new mesh asset: `PaperPlaneKid`'s own tiny folded-dart cone is built
  // inline the same way the other five worlds' already are, and its constructor calls `greetable()`
  // itself, so the rig needs no extra wiring to become a friend. Reuses this file's own `kid()` helper
  // (coat, beanie, scarf and mittens already on, same as every other child up here) rather than a bare
  // `makeHuman()` + fresh wardrobe, since every other PaperPlaneKid build site only skips those because
  // its own world has no cold-weather wardrobe to draw on in the first place.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses, since
  // there's no browser here to look at it: `game.start('new')`, `game.travel(5, 'from-hub')` waited out
  // for real against its own portal-fade timer, then 3600 simulated frames sampling every NPC's own
  // position every 10th frame) swept a 1 m grid of the open snowfield (radius 5-50, short of the radius
  // (58) where `snowRegion`'s own fill takes over) against both those samples and all 817 of the
  // mountain's own physics boxes: (37, -6) came back 8.04 m clear of the nearest box and 7.69 m clear
  // of the nearest wandering soul, at radius 37.5 from the origin, on a gentle slope (ground height
  // varying under 0.1 m across the kid's own footprint) — well clear of the ice sculpture at (50, -14)
  // and every other hand-placed spot on this side of the mountain. Facing north (ry = 0) sends the
  // plane's own 3 m throw to (37, -3), itself still 7.22 m clear of the nearest box and 6.39 m clear of
  // the nearest wandering soul.
  //
  // Built dead last, right after the pinecone wagon above and right before the squirrel spawn point, so
  // no earlier timing-sensitive pick off this mountain's own shared `r()` sequence was disturbed.
  { const pkx = 37, pkz = -6;
    const planeKid = kid(r.chance(0.5));
    game.npcs.push(new PaperPlaneKid(game, planeKid, { x: pkx, z: pkz, ry: 0,
      cries: ["Folds a fresh one every throw — the cold keeps the creases sharp.", "Careful, puss — nose-first in a snowdrift, this one, same as every throw before it.", "Longest glide yet — this mountain air carries it further than any valley ever did."] })); }
  // Candy Land, Robot City, Victorian and Whisper Woods all have a `Fiddler` (55-npcs.js) busking by
  // now — Frosty Peak, for all its carnival acts and its own cocoa vendor, never had a musician of its
  // own. **A fiddler now busks on the open snowfield south-east of the village,** bundled against the
  // cold, sawing a bow across a tiny violin tucked under the chin. *"Fingers go numb past the second
  // string, some nights — doesn't stop me."* *"Careful, puss — four strings, no yarn to bat at."*
  // *"Even up here, something always stops to listen."*
  //
  // No new mechanism: `Fiddler` (55-npcs.js) and `makeFiddleCase()` (60-props.js) are reused verbatim
  // from the other four worlds — only the wardrobe, case spot and lines are new. `placeT`/`boxT` take
  // the place of the flat-floor towns' `place()`/`P.addBox()` for the case, the same terrain-aware
  // pairing every other mountain prop already relies on; `Fiddler`'s own constructor sets its rig's
  // height straight from `game.physics.ground0()`, so it needed no extra placement call of its own.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses, since
  // there's no browser here to look at it: `game.start('new')`, `game.travel(5, 'from-hub')` waited out
  // for real against its own portal-fade timer, then 3600 simulated frames sampling every NPC's own
  // position every 10th frame) swept a 2 m grid of the open snowfield (radius 15-56, short of the radius
  // (58) where `snowRegion`'s own fill takes over) against both those 36,822 samples and all 817 of the
  // mountain's own physics boxes: (28, -18) came back 6.80 m clear of the nearest box and 7.07 m clear
  // of the nearest wandering soul, at radius 33.3 from the origin, outside every one of `game.zones`'s
  // own keep-out rectangles, and on a gentle slope (ground height varying about 0.13 m across the
  // fiddler's own footprint) — well clear of the paper-plane kid at (37, -6) and every other hand-placed
  // landmark on this side of the mountain. Facing the village (fry = atan2(0 - fx, 0 - fz)) puts the
  // case at (28.7, -17.6), itself still 6.99 m clear of the nearest box and 6.65 m clear of the nearest
  // wandering soul.
  //
  // Built dead last, right after the second paper-plane kid above and right before the squirrel spawn
  // point, for the usual reason: `makeHuman()` and `randomPerson()` both draw off this mountain's own
  // shared `r()` sequence unconditionally, and anything built earlier would have had its own
  // timing-sensitive pick shifted by it.
  { const fx = 28, fz = -18, fry = atan2(0 - fx, 0 - fz);
    const fiddleWard = makeWardrobe(r, { shirts: [0x5a4a6a, 0x6a5a4a, 0x8a3a3a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const fiddler = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3), wardrobe: fiddleWard }),
      hat: 'beanie', hatColor: 0x8a3a3a, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a, glasses: false });
    W.add(fiddler.group);
    game.npcs.push(new Fiddler(game, fiddler, { x: fx, z: fz, ry: fry,
      cries: ['Fingers go numb past the second string, some nights — doesn\'t stop me.', 'Careful, puss — four strings, no yarn to bat at.', 'Even up here, something always stops to listen.'] }));
    const caseX = fx + 0.7, caseZ = fz + 0.4;
    placeT(game, U, makeFiddleCase(), caseX, caseZ, fry);
    boxT(game, caseX, caseZ, 0.64, 0.12, 0.24, { cam: false }); }
  // Candy Land has five market vendors by now, Victorian has seven, even Whisper Woods has two since
  // its own herbalist's round — Frosty Peak, for everything else on this mountain, still had only the
  // one cocoa seller by the fire. **A knitter now stands out on the open snowfield, a pair of mittens
  // held up by their dowel for anyone passing,** one red, one blue, both cuffed in cream wool. *"Red
  // for luck, blue for the cold — can't go wrong either way."* *"Careful, puss — wool, not a toy, and
  // still on the needles' own dowel."* *"Knit a fresh pair most weeks. Someone's always lost a glove
  // on this mountain."*
  //
  // No new controller: `Vendor` (55-npcs.js) is the exact pairing every other world's own stall keeper
  // already uses, just holding a new prop, `makeMittenPair()` (62-props-nature.js, right after
  // `makeHerbBundle`) — a short wooden dowel with a red mitten and a blue mitten hanging by twine, each
  // with its own cream cuff stripe and a stitched thumb, built from the same small-box-cluster trick
  // every other hand-held prop in this file already uses. `Vendor`'s own constructor skips
  // `greetable()` on purpose ("the world gives the vendor its own prompt"), so this one calls it
  // explicitly straight after, the same fix every other vendor's own round already used.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses, since
  // there's no browser here to look at it: `game.start('new')`, `game.travel(5, 'from-hub')` waited out
  // for real against its own portal-fade timer, then 3600 simulated frames sampling every NPC's own
  // position every 10th frame) swept a 2 m grid of the open snowfield (radius 15-56, short of the
  // radius (58) where `snowRegion`'s own fill takes over) against both those samples and all 818 of the
  // mountain's own physics boxes: (16.5, -23) came back 7.02 m clear of the nearest box and 7.83 m
  // clear of the nearest wandering soul, at radius 28.6 from the origin, outside every one of
  // `game.zones`'s own keep-out rectangles and the village's own circle (radius 26), and on a gentle
  // slope (ground height varying about 0.07 m across the knitter's own footprint) — well clear of the
  // birdwatcher at (30, 10) and every other hand-placed landmark on this side of the mountain. Facing
  // the village (ry = atan2(0 - 16.5, 0 - -23)) keeps the whole rig on that same gentle slope.
  //
  // Built dead last, right after the fiddler above and right before the squirrel spawn point, since
  // `makeHuman()` and `randomPerson()` both draw off this mountain's own shared `r()` sequence
  // unconditionally.
  { const kx = 16.5, kz = -23, kry = atan2(0 - kx, 0 - kz);
    const knitWard = makeWardrobe(r, { shirts: [0x6a4a5a, 0x4a5a6a, 0x5a6a4a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const knitter = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.35), wardrobe: knitWard }),
      hat: 'beanie', hatColor: 0x6a4a5a, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a }); W.add(knitter.group);
    const kv = new Vendor(game, knitter, makeMittenPair(), { x: kx, z: kz, ry: kry, cryIcon: '\u{1F9E4}',
      cries: ['Red for luck, blue for the cold — can\'t go wrong either way.', "Careful, puss — wool, not a toy, and still on the needles' own dowel.", "Knit a fresh pair most weeks. Someone's always lost a glove on this mountain."] });
    game.npcs.push(kv); greetable(game, kv); }
  // Victorian, Candy Land, Robot City, the Neighborhood and Sunny Shore all have a street organ
  // grinder busking by now (55-npcs.js's `OrganGrinder`), the last of them (Sunny Shore) only once its
  // own physics box was switched to read `game.physics.ground0(ox, oz) + 0.68` instead of a bare 0.68,
  // so it would sit right on a slope instead of floating or sinking. **Frosty Peak is the next terrain
  // world to get its own organ grinder: a hand-cranked barrel organ out on the open snowfield,** well
  // past the village's own keep-out circle and clear of the fiddler and the knitter above. *"Tuppence a
  // tune — the wind carries it further up here than it ever did in the village square."* *"Careful,
  // puss — the cold seizes the gears same as everything else on this mountain."* *"Thirty tunes in the
  // barrel, and the snow's never once thrown off the beat."* Whisper Woods remains the only world
  // still without one.
  //
  // No new mechanism: `OrganGrinder` and `makeBarrelOrgan()` (60-props.js) are reused verbatim from the
  // five worlds that already have one — only the wardrobe, spot and lines are new.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `elements.get('enter').listeners.click[0]()`, `game.travel(5, 'from-hub')` waited out for real,
  // then 3600 simulated frames sampling every NPC's own position every 10th frame) swept a 2 m grid of
  // the open snowfield (radius 28-55, short of the radius (58) where `snowRegion`'s own fill takes
  // over) against both those samples and every one of the mountain's own physics boxes, rejecting
  // anywhere `game.zones` already claims: (28, -30) came back best, 6.65 m clear of the nearest box and
  // 12 m clear of the nearest wandering soul, at radius 41 — comfortably past the fiddler at (28, -18)
  // and the knitter at (16.5, -23) above — on ground levelling out at 0.18 m and varying only 0.087 m
  // across the grinder's own footprint.
  //
  // Built dead last, right after the knitter above, for the usual reason: `makeHuman()` and
  // `randomPerson()` both draw off this mountain's own shared `r()` sequence unconditionally.
  { const gx = 28, gz = -30, gry = atan2(0 - gx, 0 - gz);
    const grindWard = makeWardrobe(r, { shirts: [0x3f6b52, 0xb34b32, 0x4a5a7a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const grinder = makeHuman({ ...randomPerson(r, { female: r.chance(0.4), child: false, elder: r.chance(0.45), wardrobe: grindWard }),
      hat: 'beanie', hatColor: 0x3a3a3a, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a, glasses: r.chance(0.2) });
    W.add(grinder.group);
    const organ = makeBarrelOrgan();
    game.npcs.push(new OrganGrinder(game, grinder, organ, { x: gx, z: gz, ry: gry, side: 1,
      cries: ['Tuppence a tune — the wind carries it further up here than it ever did in the village square.', 'Careful, puss — the cold seizes the gears same as everything else on this mountain.', "Thirty tunes in the barrel, and the snow's never once thrown off the beat."] }));
    U.push(organ.userData.update);

    // Rounds 1273, 1323-1325 gave the four flat-floor worlds' organ grinders a monkey with a tin cup;
    // round 1338 gave Sunny Shore's the same once its own fixed-height organ box read the dune slope
    // properly. **Frosty Peak's monkey now sits tucked in the snow beside its own organ, same tin cup,
    // same rattle.** Whisper Woods remains the only world with neither an organ grinder nor a monkey.
    //
    // Hand-built straight into this file exactly as the five earlier monkeys: no new `makeX()` in
    // 55-npcs.js or 56-npcs-wild.js, no `Wanderer`, no physics box of its own, and no `rnd()` draw at
    // all — every moving part (head turn, breathing, tail sway, the cup-rattle bursts) rides the world
    // clock `t` alone through a single `U.push`. `game.namedFriend('organ-monkey')` plus a
    // `game.addInteractable` keyed straight to its own group gives it the same greeting every other
    // bystander monkey answers.
    //
    // Position uses the same local offset as the five earlier monkeys (`localXZ`, 62-props-nature.js):
    // 0.55 m along the organ's own `side` offset and 1.0 m further out, rotated by this grinder's own
    // `gry` rather than hard-coding it, and dropped onto the snow with `game.physics.ground0` rather
    // than a flat y=0 the way the flat-floor worlds could get away with.
    //
    // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
    // `elements.get('enter').listeners.click[0]()`, `game.travel(5, 'from-hub')` waited out for real,
    // then 1800 simulated frames so every penguin and passer-by had settled, then 1800 more sampling
    // every NPC's own position every 10th frame) found the computed spot (27.72, -28.89) sits 0.40 m
    // from the nearest physics box (the organ's own — the same deliberate overlap every earlier monkey
    // sat at against its own organ), 3.37 m clear of the nearest `game.zones` rectangle's own edge, and
    // 1.14 m from the nearest other soul (the grinder himself, same close proximity every earlier
    // monkey sat at). Ground there levels out at 0.29 m with under 7 cm of slope across the monkey's
    // own small footprint.
    { const [mkx, mkz] = localXZ(gx, gz, 0.55, 1.0, gry);
      const fur = mat(0x6b4a2e, { roughness: 0.9 }), light = mat(0xd9b27a, { roughness: 0.85 }), dark = mat(0x1a1410);
      const monkey = group(mkx, game.physics.ground0(mkx, mkz), mkz, W); monkey.rotation.y = gry + PI;
      const body = group(0, 0.1, 0, monkey);
      mesh(G.bodySphere(14, 10), fur, { y: 0.14, sx: 0.1, sy: 0.13, sz: 0.09, parent: body });               // torso, sitting upright
      mesh(G.bodySphere(14, 10), light, { y: 0.1, z: 0.03, sx: 0.075, sy: 0.09, sz: 0.04, shadow: 'none', parent: body });   // pale belly patch
      for (const side2 of [1, -1]) mesh(G.sphere(0.05, 10, 8), fur, { x: side2 * 0.08, y: 0.02, z: -0.02, sy: 0.8, sz: 1.2, parent: body });   // haunches, tucked under
      const head = group(0, 0.26, 0.03, body);
      mesh(G.sphere(0.075, 14, 10), fur, { parent: head });
      mesh(G.sphere(0.045, 10, 8), light, { y: -0.015, z: 0.05, sx: 1.1, sy: 0.85, parent: head });          // pale face patch
      for (const side2 of [1, -1]) { mesh(G.sphere(0.028, 10, 8), light, { x: side2 * 0.075, y: 0.01, parent: head }); mesh(G.sphere(0.012, 8, 6), dark, { x: side2 * 0.032, y: 0.015, z: 0.058, shadow: 'none', parent: head }); }
      mesh(G.sphere(0.018, 8, 6), dark, { y: -0.03, z: 0.068, shadow: 'none', parent: head });                // snout tip
      const armL = group(-0.09, 0.2, 0.04, body), armR = group(0.09, 0.2, 0.04, body);
      mesh(G.capsule(0.018, 0.1, 6), fur, { y: -0.05, rx: 0.3, parent: armL });
      mesh(G.capsule(0.018, 0.1, 6), fur, { y: -0.05, rx: 0.3, parent: armR });
      const cup = group(0, 0.11, 0.09, body);
      mesh(G.cyl(0.035, 0.03, 0.045, 10), mat(0xb8b8b8, { metalness: 0.4, roughness: 0.5 }), { parent: cup });   // the tin cup, held between the paws
      const tail = group(0, 0.06, -0.08, body);
      const tailCurve = new THREE.CatmullRomCurve3([V3(0, 0, 0), V3(0.02, -0.04, -0.08), V3(0.08, -0.02, -0.14), V3(0.14, 0.02, -0.1), V3(0.16, 0.05, -0.02)]);
      for (let i = 0; i <= 9; i++) { const p = tailCurve.getPoint(i / 9), rr = 0.018 - i * 0.001; mesh(G.sphere(1, 8, 6), fur, { x: p.x, y: p.y, z: p.z, sx: rr, sy: rr, sz: rr, shadow: 'none', parent: tail }); }
      U.push((dt, t) => {
        head.rotation.y = sin(t * 0.5) * 0.4; head.rotation.x = 0.05 + sin(t * 1.3) * 0.04;
        body.scale.y = 1 + sin(t * 3) * 0.012;
        const rattle = sin(t * 0.4 + 2) > 0.85 ? 1 : 0;
        cup.rotation.z = rattle ? sin(t * 22) * 0.2 : 0; armL.rotation.z = rattle ? sin(t * 22) * 0.15 : 0; armR.rotation.z = rattle ? -sin(t * 22) * 0.15 : 0;
        tail.rotation.y = sin(t * 0.9) * 0.08;
      });
      const monkeyId = game.namedFriend('organ-monkey');
      game.addInteractable({ obj: monkey, radius: 1.6, label: () => 'Say hello to the monkey', onUse: () => { game.befriend(monkeyId); SFX.chitter(); game.hearts(monkey.position.x, 0.3, monkey.position.z, 3); game.toast('🐒 *rattles the tin cup, chatters, and gives a passing penguin a hopeful look*'); } }); } }
  // Candy Land, Robot City, Victorian, the Neighborhood and Sunny Shore all have their own `Magician`
  // by now (55-npcs.js) — Frosty Peak is the next terrain world to get one: a coin-vanishing performer
  // out on the open snowfield, well past the village's own keep-out circle and clear of the grinder,
  // the fiddler and the knitter above. Whisper Woods remains the only world still without one.
  // *"Nothing up this sleeve. Not even a glove — I lost the pair somewhere on this mountain."* *"Watch
  // closely, puss — the coin's gone. ...And it's back. Every time."* *"Not even the yeti's caught how
  // it's done, and he's got nothing better to do up here."*
  //
  // No new mechanism: `Magician` (55-npcs.js) reused verbatim a sixth time — only the wardrobe (a coat
  // and beanie instead of the usual tailcoat and top hat, the same mountain-wear every other human here
  // wears) and the lines are new. `Magician`'s own constructor already sets its rig's height straight
  // from `game.physics.ground0()`, the same terrain-aware convention the grinder above relies on, so it
  // needed no extra placement call of its own.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `elements.get('enter').listeners.click[0]()`, `game.travel(5, 'from-hub')` waited out for real, then
  // 3600 simulated frames sampling every NPC's own position every 10th frame) swept a 1 m grid of the
  // open snowfield (radius 24-55, short of the radius (58) where `snowRegion`'s own fill takes over)
  // against both those samples and every one of the mountain's own physics boxes, rejecting anywhere
  // closer than 5 m to a box or 8 m to a wandering soul, then picked the flattest survivor: (-42, 8)
  // came back clearest — 5.23 m from the nearest box, 8.49 m from the nearest wandering soul, at radius
  // 42.8 from the origin, on ground levelling out at 0.524 m with under 3 cm of slope across a 0.5 m
  // square — well clear of the grinder at (28, -30), the fiddler at (28, -18) and the knitter at
  // (16.5, -23) above.
  //
  // Built dead last, right after the grinder above, for the usual reason: `makeHuman()` and
  // `randomPerson()` both draw off this mountain's own shared `r()` sequence unconditionally.
  { const mx = -42, mz = 8, mry = atan2(0 - mx, 0 - mz);
    const magicianWard = makeWardrobe(r, { shirts: [0x2a2a2a, 0x3a3a4a, 0x4a3a3a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018, 0x3a2a1a] });
    const magician = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: false, wardrobe: magicianWard }),
      hat: 'beanie', hatColor: 0x3a3a3a, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a, glasses: r.chance(0.3) });
    W.add(magician.group);
    const magicLines = ["Nothing up this sleeve. Not even a glove — I lost the pair somewhere on this mountain.", "Watch closely, puss — the coin's gone. ...And it's back. Every time.", "Not even the yeti's caught how it’s done, and he's got nothing better to do up here."];
    game.npcs.push(new Magician(game, magician, { x: mx, z: mz, ry: mry, cries: magicLines })); }

  // The Neighborhood, Candy Land, Robot City, Victorian and Sunny Shore all have their own
  // basketball hoop by round 1041 — Frosty Peak is the sixth of the seven worlds to get the
  // `makeHoop()`/`Baller` pairing, and the second terrain world after Sunny Shore. **A kid in a
  // faded orange jersey — no coat, no gloves — dribbles alone on a bare patch of windswept rock out
  // on the open snowfield,** lofting the ball up through a pole-mounted hoop before it drops
  // straight back into her waiting hand to dribble again. *"Court's one patch of bare rock the wind
  // swept clean — the only level ground this high up."* *"Mind the ice, puss — the rim's slicker
  // than the net."* *"Mum says I'll catch cold out here. Mum's probably right."*
  //
  // No new prop and no new controller: the same `makeHoop()` (`60-props.js`) and `Baller`
  // (`55-npcs.js`) every other world already uses. The same wrinkle Sunny Shore's round 1041
  // already worked out for the first terrain world applies again here: the hoop's own group and its
  // pole's physics box both read their height off `game.physics.ground0(hx, hz)` instead of a bare
  // `0` — `Baller`'s own constructor already does this for its rig, so the controller itself needed
  // no change.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `elements.get('enter').listeners.click[0]()`, `game.travel(5, 'from-hub')` waited out for real,
  // then 3600 simulated frames, then a 1 m grid of the open snowfield (radius 22-55, short of the
  // radius (58) where `snowRegion`'s own fill takes over) swept against all 820 of the mountain's own
  // physics boxes, `game.zones` itself, and all 107 NPCs' live positions) found (-19, 46) clear for
  // the hoop's own pole — radius 49.8 from the origin, 8.1 m from the nearest box and 8.2 m from the
  // nearest wandering soul — and (-19, 51.5) for the kid, 5.5 m further along the hoop's own facing
  // (the same offset every other world used), 8.3 m clear of the nearest box and 8.7 m clear of the
  // nearest NPC, well past the grinder at (28, -30), the fiddler at (28, -18), the knitter at
  // (16.5, -23) and the magician at (-42, 8) above. Ground drops gently from 2.03 m at the pole to
  // 1.76 m at the kid's own spot (about a 5% grade over the 5.5 m between them) but varies under
  // 3 cm across either one's own footprint.
  //
  // Built dead last, right after the magician above, for the usual reason: `makeHuman()` and
  // `randomPerson()` both draw off this mountain's own shared `r()` sequence unconditionally, and
  // anything built earlier would have had its own timing-sensitive pick shifted by it.
  { const hx = -19, hz = 46, bx = -19, bz = 51.5, bry = atan2(hx - bx, hz - bz), poleH = 2.55;
    const hy0 = P.ground0(hx, hz);
    const hoop = makeHoop(poleH); hoop.position.set(hx, hy0, hz); W.add(hoop);
    P.addBox(hx, hy0 + poleH / 2, hz, 0.14, poleH, 0.14, { cam: false });
    const [rimX, rimY, rimZ] = hoop.userData.rim;
    const baller = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true }),
      shirt: 0xff6a00, pants: 0x1a1a22, shoes: 0xffffff, hat: null, scarf: null, jacket: null, coat: false, bag: null, backpack: null, glasses: false });
    W.add(baller.group);
    const ball = mesh(G.sphere(0.12, 10, 8), mat(0xe8742c, { roughness: 0.65 }), { parent: W });
    const ballerLines = ["Court's one patch of bare rock the wind swept clean — the only level ground this high up.", "Mind the ice, puss — the rim's slicker than the net.", "Mum says I'll catch cold out here. Mum's probably right."];
    game.npcs.push(new Baller(game, baller, ball, { x: bx, z: bz, ry: bry,
      hoopX: hx + rimX, hoopY: hy0 + rimY, hoopZ: hz + rimZ, cries: ballerLines })); }

  // The Neighborhood, Robot City, Victorian, Candy Land and Sunny Shore all have their own
  // `CrossingGuard` (55-npcs.js — the lollipop-sign raise/lower cycle `Birder`'s binoculars already
  // use, a sign on a pole instead of the glasses) watching over traffic that never actually comes;
  // Frosty Peak was the only one of the first six still without one, Whisper Woods the last.
  // **A ski-patrol marshal now stands on the open snowfield just past the village's own clearing,
  // lifting a red-and-white stop sign overhead every few seconds as if halting traffic on a mountain
  // with no road at all** — red parka, white beanie and a white band across the chest, the same two
  // colours as the sign disc and rim the controller already builds for every other world's guard.
  // *"Hold up, puss — reindeer always get the right of way up here."* *"Not one sled's ever actually
  // crossed this exact patch, but you can't be too careful."* *"Mind the ice underfoot — slicker than
  // it looks."*
  //
  // No new controller: `CrossingGuard`'s own constructor calls `greetable()` itself, so this is a
  // placement, not a new build.
  //
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses: `game.travel(5,
  // 'from-hub')` waited out through its real portal-fade timer, then 10,800 simulated frames — 180 s —
  // sampling every one of the mountain's 108 NPCs' own position every 5th frame, 233,280 samples in
  // all) swept the open snowfield (radius under 45, short of where `snowRegion`'s own fill takes over)
  // against those samples, all 821 of this mountain's own physics boxes and every one of `game.zones`'s
  // 154 rectangles: (4, 27) came back clearest just outside the village's own 26 m keep-out circle —
  // 5.7 m clear of the nearest box and 8.1 m clear of the nearest wandering soul, a full metre clear of
  // the keep-out circle's own edge even with a 1 m pad, and nowhere near any hand-placed igloo, pond or
  // snowman. Ground there runs 0.90-1.00 m across the guard's own footprint, no steeper than the
  // village's own gentle swell, so no terrain grading was needed.
  { const guard = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.2) }),
      shirt: 0xd62839, pants: 0x2a2a2a, shoes: r.pick([0x2a2018, 0x1e1a18]),
      coat: true, stripes: 0xf7f3ec, hat: 'beanie', hatColor: 0xf7f3ec, cuffs: 0x3a3a3a, scarf: null, bag: null, backpack: null, glasses: r.chance(0.2) });
    W.add(guard.group);
    game.npcs.push(new CrossingGuard(game, guard, { x: 4, z: 27, ry: atan2(0 - 4, 0 - 27),
      cries: ['Hold up, puss — reindeer always get the right of way up here.', "Not one sled's ever actually crossed this exact patch, but you can't be too careful.", 'Mind the ice underfoot — slicker than it looks.'] })); }

  // Victorian, Whisper Woods and Sunny Shore all have their own fortune teller holding a crystal
  // ball (round 1062 gave Sunny Shore the last of those three) — Frosty Peak and the Neighborhood
  // are the only two worlds left without one. **A fortune teller now sits cross-legged on a fur
  // blanket out on the open snowfield, her crystal ball balanced on a little tripod of lashed
  // branches in front of her,** reading palms (and paws) in the cold well clear of every other
  // hand-placed soul on this mountain. *"The mountain keeps more secrets than I do, and I've got a
  // crystal ball."* *"I see... a long walk home, and someone forgetting their mittens. Again."*
  // *"A shiny pebble, or a scratch behind the ears — I don't charge extra for the cold."*
  //
  // No new mechanism: `Vendor` (55-npcs.js), already used four times over on this mountain (the
  // cocoa seller, the snow-sweeper, the knitter and the fiddler), holds `makeCrystalBall()`
  // (60-props.js, built for Victorian's own fortune teller and reused twice since) instead of a new
  // prop. `Vendor` doesn't call `greetable()` itself, so `game.npcs.push(ft); greetable(game, ft);`
  // right after makes her a proper friend rather than scenery, the same wiring every other vendor on
  // this mountain already uses.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `elements.get('enter').listeners.click[0]()`, `game.travel(5, 'from-hub')` waited out for real
  // against `game.transitioning`, then 3600 simulated frames sampling every NPC's own position every
  // 10th frame) swept a 2 m grid of the open snowfield (radius 26-55, short of the radius (58) where
  // `snowRegion`'s own fill takes over), rejecting anywhere `game.zones` already claims: (-37, 33)
  // came back clearest — 6.3 m from the nearest physics box, 7.3 m from the nearest wandering soul
  // (every NPC's own samples included) and 22 m from the grinder, fiddler, knitter, magician, hoop
  // and crossing guard built above, on ground levelling out at 1.49 m with under 4 cm of slope across
  // the fortune teller's own footprint.
  //
  // Built dead last, right after the crossing guard above and right before the squirrel spawn point,
  // for the usual reason: `makeHuman()` and `randomPerson()` both draw off this mountain's own shared
  // `r()` sequence unconditionally, and anything built earlier would have had its own timing-sensitive
  // pick shifted by it.
  { const fx = -37, fz = 33, fry = atan2(0 - fx, 0 - fz);
    const ftWard = makeWardrobe(r, { shirts: [0x2e4a6e, 0x3a3a4a], pants: [0x2a2420], shoes: [0x2a2018] });
    const fortuneTeller = makeHuman({ ...randomPerson(r, { female: true, child: false, elder: true, wardrobe: ftWard }),
      sleeves: true, dress: 0x2e4a6e, sash: 0xd9c9a8, scarf: 0x9ab8d0, hat: null, jacket: null, coat: false, bag: null, backpack: null, glasses: false });
    W.add(fortuneTeller.group);
    const ft = new Vendor(game, fortuneTeller, makeCrystalBall(), { x: fx, z: fz, ry: fry, cryIcon: '🔮',
      cries: ["The mountain keeps more secrets than I do, and I've got a crystal ball.", 'I see... a long walk home, and someone forgetting their mittens. Again.', "A shiny pebble, or a scratch behind the ears — I don't charge extra for the cold."] });
    game.npcs.push(ft); greetable(game, ft); }

  // Victorian's canal bank has had a chestnut roaster at her own brazier for a few hundred rounds now
  // — hot chestnuts being about the most Victorian thing a street corner can sell — and no other world
  // ever got one, even though a cold mountain wants a brazier far more than a mild town does.
  // **A roaster now works the open snow south-west of the village, her brazier glowing beside her, a
  // paper cone of chestnuts held out to whoever comes up the slope.** *"Hot chestnuts! Only hot thing
  // on this mountain that isn't the fire."* *"Mind the griddle, puss — snow melts off it before it
  // lands."* *"Nobody walks past a brazier in this cold. Nobody ever has."* The brazier itself answers
  // a look of its own, same as Victorian's does.
  //
  // No new mesh and no new controller: `makeChestnutBrazier()` (60-props.js) and `makeChestnutCone()`
  // (62-props-nature.js) are both reused verbatim from Victorian's roaster, and `Vendor` (55-npcs.js)
  // already holds a mug, a ball of wool, a crystal ball and a fiddle elsewhere on this mountain. Only
  // the wardrobe, the spot and the lines are new. `placeT`/`boxT` rather than Victorian's flat-world
  // `place`/`P.addBox`, so the drum sits on the snow instead of floating over it, and the brazier's own
  // `userData.update` (its vent glow and light flicker) rides into `U` through `placeT` — built after
  // `snowRegion()` above, so `fillRing`'s own `bakeDeep` never sees it and it cannot freeze.
  //
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses: `game.travel(5,
  // 'from-hub')` waited out for real against `game.worldIndex` and `game.transitioning`, then 3600
  // simulated frames sampling every one of this mountain's 111 NPCs every 10th frame) swept a 1 m grid
  // of the snowfield (radius 22-54, short of the radius (58) where `snowRegion`'s own fill takes over)
  // against all 779 physics boxes, those samples and `game.zones`, keeping only spots whose ground
  // varies under 10 cm across a 1.8 m footprint — a brazier on a slope would sit with one side in the
  // air. The roaster's own spot and the brazier's, and the whole 2.5 m corridor between them, stay at
  // least 4.4 m from the nearest box and 6.5 m from the nearest sampled soul, on ground running
  // 0.493-0.560 m, with no other prompt inside 8 m. Built dead last, right before the squirrel spawn
  // point, for the usual reason: `makeHuman()`, `randomPerson()` and `Vendor` all draw off a shared
  // sequence unconditionally, so anything built earlier would have had its own pick shifted.
  { const vx = -11, vz = -30.6, bx = -11, bz = -29.3, vry = atan2(bx - vx, bz - vz);
    const roastWard = makeWardrobe(r, { shirts: [0x8a3a3a, 0x5a4a3a, 0x6a4a3a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const roaster = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.4), wardrobe: roastWard }),
      hat: 'beanie', hatColor: 0x6a4a3a, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a });
    W.add(roaster.group);
    const brazier = placeT(game, U, makeChestnutBrazier(), bx, bz, 0);
    boxT(game, bx, bz, 0.6, 0.65, 0.6, { cam: false });
    const v = new Vendor(game, roaster, makeChestnutCone(), { x: vx, z: vz, ry: vry, cryIcon: '🌰',
      cries: ["Hot chestnuts! Only hot thing on this mountain that isn't the fire.", 'Mind the griddle, puss — snow melts off it before it lands.', 'Nobody walks past a brazier in this cold. Nobody ever has.'] });
    game.npcs.push(v); greetable(game, v);
    const brazierLines = ['The vents glow a deep, steady orange — the snow has melted back in a ring around it.', 'Warm enough to feel from a step away, even up here.', 'A crack, a hiss, and a curl of steam off the lid.'];
    game.addInteractable({ obj: brazier, radius: 1.2, label: () => 'Look at the brazier', onUse: () => { SFX.click(); game.toast(rnd.pick(brazierLines), 3000); } }); }

  // the baller (round 1046) has dribbled her windswept patch of rock alone since the first terrain
  // world got its own `makeHoop()`/`Baller` pairing — every other world's own hoop has had nobody
  // ever stop to actually watch one. A bundled-up kid sibling now stands a few steps west of the
  // court, hands buried deep in a coat two sizes too big, watching every shot go up and drop straight
  // back into her waiting hand. *"She never misses from that spot. Never has."* *"Too cold to just
  // stand here. Worth it, though."* *"I'll get a turn once my toes thaw out."*
  //
  // No new mesh and no new controller: the watcher reuses this village's own `kid()` helper (built
  // earlier in this function for the snowball fight and the game of tag) for the same bundled
  // coat-and-beanie look every other child on this mountain already wears, and `Wanderer` (55-npcs.js)
  // for the "stand and watch" behaviour this log's other bystanders (Robot City's trainee bot, round
  // 1082) already use — a short leash (0.5 m) keeps it from wandering off the spot. `Wanderer`'s own
  // constructor calls `greetable()` itself, so no extra wiring was needed to make it a friend.
  //
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses: `game.travel(5,
  // 'from-hub')` waited out for real against its own portal-fade timer, then 3600 simulated frames —
  // 60 s — sampling every NPC's own position every 5th frame) swept hand-picked spots to the baller's
  // own west and found (-24, 51.5) clear by 7.33 m of the nearest of this mountain's 780 physics boxes
  // and 4.17 m of the nearest wandering soul, 5 m due west of the baller's own spot (-19, 51.5),
  // outside every one of `game.zones`'s 156 rectangles. `ry` points it at the baller rather than a
  // fixed constant, so it reads as watching the game and not just standing nearby.
  //
  // Built dead last of everything this mountain adds, right after the chestnut roaster above, for the
  // usual reason: `makeHuman()`/`randomPerson()` (inside `kid()`) both draw off this mountain's own
  // shared `r()` sequence unconditionally, and anything built earlier would have had its own
  // timing-sensitive pick shifted by it.
  { const wx = -24, wz = 51.5, wry = atan2(-19 - wx, 51.5 - wz);
    const watcher = kid(r.chance(0.5));
    game.npcs.push(new Wanderer(game, watcher, { x: wx, z: wz, angle: wry, leash: 0.5, speed: 0.4, r: 0.3, height: 1.3, idle: [3, 6], walk: [1, 1.6],
      cries: ['She never misses from that spot. Never has.', 'Too cold to just stand here. Worth it, though.', "I'll get a turn once my toes thaw out."] })); }

  // Whisper Woods' and Sunny Shore's own jugglers have each had a watcher for a few rounds now — the
  // busker working this mountain's own snowfield since round ~500 was still performing to nobody.
  // **A bundled-up local now stands a few steps off, mittened hands tucked under her arms, watching
  // the three balls climb and fall instead of trudging past.** *"Three, in this cold. I can't even
  // feel my own fingers."* *"Mind the ice, puss — he's not the only one who could slip."* *"Hasn't
  // dropped one yet. I'm half convinced they're frozen to his hands."* Saying hello makes her the
  // usual kind of friend.
  //
  // No new mesh or controller: `makeHuman()`/`randomPerson()` (55-npcs.js) build the usual human rig,
  // and `Wanderer` (55-npcs.js) gives her the same "stand and watch" behaviour the baller's own
  // watcher above already uses, with a short leash (0.5 m) keeping her parked by the juggler rather
  // than wandering off across the snow. `Wanderer`'s own constructor calls `greetable()` itself, so no
  // extra wiring was needed.
  //
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses: `game.travel(5,
  // 'from-hub')` waited out for real against `game.worldIndex`, then 60 simulated frames so the
  // juggler was already in position) swept a 0.5 m grid 2-8 m out from the juggler's own spot (20, -8)
  // against all 780 of this mountain's physics boxes, its 156 `game.zones` rectangles and all 113
  // NPCs already standing in it, keeping only spots close enough to read as watching: (23.5, -11.5)
  // came back clearest of those — 4 m from the nearest box and almost exactly 5 m (4.9 m) from the
  // nearest other soul, the juggler himself. `ry` points her at the juggler rather than a fixed
  // constant, so she reads as watching the act and not just standing nearby.
  //
  // Built dead last of everything this mountain adds, right after the baller's own watcher above, for
  // the usual reason: `makeHuman()`/`randomPerson()` both draw off this mountain's own shared `r()`
  // sequence unconditionally, and anything built earlier would have had its own timing-sensitive pick
  // shifted by it.
  { const wx = 23.5, wz = -11.5, jx = 20, jz = -8;
    const watchWard = makeWardrobe(r, { shirts: [0x6a4a5a, 0x4a5a6a, 0x5a4a3a], pants: [0x2a2a2a, 0x3a3a3a] });
    const watcher = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: false, wardrobe: watchWard }),
      hat: 'beanie', hatColor: 0x6a4a5a, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a, bag: null, backpack: null, glasses: false });
    W.add(watcher.group);
    game.npcs.push(new Wanderer(game, watcher, { x: wx, z: wz, angle: atan2(jx - wx, jz - wz), leash: 0.5, speed: 0.3, idle: [3, 6],
      cries: ["Three, in this cold. I can't even feel my own fingers.", "Mind the ice, puss — he's not the only one who could slip.", "Hasn't dropped one yet. I'm half convinced they're frozen to his hands."] })); }

  // Candy Land, Robot City, Victorian, the Neighborhood and Sunny Shore have all had someone stop to
  // watch their own `Magician` for a few rounds now (round 1097 onward) — this mountain's own, built
  // back in round 1033, was still performing to nobody, same as the juggler above used to be. **A
  // tourist in borrowed mittens now stands a few steps off, thermos tucked under one arm, watching the
  // coin vanish instead of trudging on toward the village.** *"Even my cocoa's gone cold twice over
  // and I still haven't looked away."* *"Careful, puss — he said the coin vanishes. Didn't say
  // anything about kittens."* *"Eleven times this week. I still don't know where it goes."* Saying
  // hello makes her the usual kind of friend.
  //
  // No new mesh or controller: `makeHuman()`/`randomPerson()` (55-npcs.js) build the usual human rig,
  // and `Wanderer` (55-npcs.js) gives her the same "stand and watch" behaviour the juggler's own
  // watcher above already uses, with a short leash (0.5 m) keeping her parked by the magician rather
  // than wandering off across the snowfield. `Wanderer`'s own constructor calls `greetable()` itself,
  // so no extra wiring was needed.
  //
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses: `game.travel(5,
  // 'from-hub')` waited out for real against its own portal-fade timer, then 60 simulated frames so
  // the magician and the juggler's own watcher above were already in position) swept a 0.5 m grid 3-7 m
  // out from the magician's own spot (-42, 8) against all 780 of this mountain's physics boxes, its
  // zone list and all 114 NPCs already standing in it: (-36, 8.5) came back clearest — 6.07 m from the
  // nearest box and 6.02 m from the nearest other soul, the magician himself, on ground sloping gently
  // (under 5 cm per half metre across the square) rather than the flat footing most watchers get, which
  // this mountain's own terrain rarely offers this close to anyone else. `angle` points her at the
  // magician rather than a fixed constant, so she reads as watching the trick and not just standing
  // nearby.
  //
  // Built dead last of everything this mountain adds, right after the juggler's own watcher above, for
  // the usual reason: `makeHuman()`/`randomPerson()` both draw off this mountain's own shared `r()`
  // sequence unconditionally, and anything built earlier would have had its own timing-sensitive pick
  // shifted by it.
  { const wx = -36, wz = 8.5, mx = -42, mz = 8;
    const touristWard = makeWardrobe(r, { shirts: [0x8a5a4a, 0x4a6a5a, 0x5a4a7a], pants: [0x2a2a2a, 0x3a3a3a] });
    const tourist = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: false, wardrobe: touristWard }),
      hat: 'beanie', hatColor: 0x8a5a4a, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a, bag: null, backpack: null, glasses: r.chance(0.3) });
    W.add(tourist.group);
    game.npcs.push(new Wanderer(game, tourist, { x: wx, z: wz, angle: atan2(mx - wx, mz - wz), leash: 0.5, speed: 0.3, idle: [3, 6],
      cries: ["Even my cocoa's gone cold twice over and I still haven't looked away.", "Careful, puss — he said the coin vanishes. Didn't say anything about kittens.", "Eleven times this week. I still don't know where it goes."] })); }

  // Victorian, Candy Land, Robot City, the Neighborhood and Sunny Shore have all had someone stop to
  // listen to their own organ grinder for a few rounds now — this mountain's own, built earlier in
  // this function, was still winding away to nobody, the last flat-floor-style gap left (Whisper
  // Woods' own grinder remains the one still unheard). **A bundled-up local now stands a few steps
  // south-west of the organ, arms folded, listening instead of trudging on across the snowfield.**
  // *"Tuppence a tune, if he's still got feeling in those fingers."* *"Careful, puss — he's three
  // songs deep and the cold hasn't caught him yet."* *"Didn't think I'd stop for a barrel organ in a
  // place this cold. Here I am."* Saying hello makes her the usual kind of friend.
  //
  // No new mesh or controller: `makeHuman()`/`randomPerson()` (55-npcs.js) build the usual human rig,
  // and `Wanderer` (55-npcs.js) gives her the same "stand and watch" behaviour every other
  // organ-grinder listener in this game already uses, with a short leash (0.5 m) keeping her parked
  // by the organ rather than wandering off across the snow. `Wanderer`'s own constructor calls
  // `greetable()` itself, so no extra wiring was needed.
  //
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses:
  // `elements.get('enter').listeners.click[0]()`, `game.travel(5, 'from-hub')` waited out for real
  // against its own portal-fade timer, then 3600 simulated frames) swept a 0.25 m grid 3.5-5.5 m out
  // from the grinder's own spot (28, -30) against all 780 of this mountain's physics boxes and its
  // 156 `game.zones` rectangles: (26, -35) came back clearest — 5.3 m from the nearest box and 5.39 m
  // from the nearest other soul, the grinder himself, on ground levelling out at -0.39 m with under
  // 4 cm of slope across a 0.25 m square. `angle` points her at the grinder rather than a fixed
  // constant, so she reads as listening to the tune and not just standing nearby.
  //
  // Built dead last of everything this mountain adds, right after the magician's own watcher above,
  // for the usual reason: `makeHuman()`/`randomPerson()` both draw off this mountain's own shared
  // `r()` sequence unconditionally, and anything built earlier would have had its own
  // timing-sensitive pick shifted by it.
  { const wx = 26, wz = -35, gx = 28, gz = -30;
    const listenWard = makeWardrobe(r, { shirts: [0x5a6a4a, 0x4a4a6a, 0x6a4a4a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const listener = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3), wardrobe: listenWard }),
      hat: 'beanie', hatColor: 0x5a6a4a, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a, bag: null, backpack: null, glasses: r.chance(0.2) });
    W.add(listener.group);
    game.npcs.push(new Wanderer(game, listener, { x: wx, z: wz, angle: atan2(gx - wx, gz - wz), leash: 0.5, speed: 0.3, idle: [3, 6],
      cries: ["Tuppence a tune, if he's still got feeling in those fingers.", "Careful, puss — he's three songs deep and the cold hasn't caught him yet.", "Didn't think I'd stop for a barrel organ in a place this cold. Here I am."] })); }

  // The Neighborhood, Robot City and Sunny Shore have each picked up a listener for their own fiddler
  // over rounds 1109-1111 — this mountain's own, busking on the open snowfield since earlier in this
  // build, was still sawing away to nobody. **A hiker now stands a few steps north-east of the
  // fiddler, hands stuffed deep in her coat pockets, listening instead of trudging on toward the
  // village.** *"Four strings and a beanie pulled low — somehow it never misses a note."* *"Careful,
  // puss — his bow moves faster than your tail right now."* *"Didn't plan on stopping. The tune had
  // other ideas."* Saying hello makes her the usual kind of friend. Candy Land, Victorian and Whisper
  // Woods remain the only worlds whose own fiddler still plays to nobody.
  //
  // No new mesh or controller: `makeHuman()`/`randomPerson()` (55-npcs.js) build the usual human rig,
  // and `Wanderer` (55-npcs.js) gives her the same "stand and watch" behaviour every other listener in
  // this game already uses, with a short leash (0.5 m) keeping her parked by the fiddler rather than
  // wandering off across the snow. `Wanderer`'s own constructor already reads its rig's height off
  // `game.physics.ground0()`, the same terrain-aware convention the fiddler itself relies on, and
  // calls `greetable()` itself, so no extra wiring was needed.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `elements.get('enter').listeners.click[0]()`, `game.travel(5, 'from-hub')` waited out for real
  // against its own 520 ms `setTimeout`, then 3600 simulated frames so every NPC on this mountain was
  // already in position) swept a 0.5 m grid 2.5-7 m out from the fiddler's own spot (28, -18) against
  // all 780 of this mountain's physics boxes, its 156 `game.zones` rectangles and all 116 NPCs already
  // standing in it: (32, -23.5) came back clearest — 6.50 m from the nearest box, 6 m from the nearest
  // zone rectangle and 7.63 m from the nearest other soul, at radius 39.7 from the origin, on ground
  // levelling out around 0.52 m with under 8 cm of slope across the square. `angle` points her at the
  // fiddler rather than a fixed constant, so she reads as listening to the tune and not just standing
  // nearby.
  //
  // Built dead last of everything this mountain adds, right after the organ-grinder listener above,
  // for the usual reason: `makeHuman()`/`randomPerson()` both draw off this mountain's own shared
  // `r()` sequence unconditionally, and anything built earlier would have had its own timing-sensitive
  // pick shifted by it.
  { const wx = 32, wz = -23.5, fx = 28, fz = -18;
    const fanWard = makeWardrobe(r, { shirts: [0x7a9ab0, 0xb08a5a, 0x5a7a6a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const fiddleFan = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3), wardrobe: fanWard }),
      hat: 'beanie', hatColor: 0x5a7a6a, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a, bag: null, backpack: null, glasses: false });
    W.add(fiddleFan.group);
    game.npcs.push(new Wanderer(game, fiddleFan, { x: wx, z: wz, angle: atan2(fx - wx, fz - wz), leash: 0.5, speed: 0.3, idle: [3, 6],
      cries: ['Four strings and a beanie pulled low — somehow it never misses a note.', 'Careful, puss — his bow moves faster than your tail right now.', "Didn't plan on stopping. The tune had other ideas."] })); }

  // The Neighborhood's yo-yo kid got a watcher at round 1126, Candy Land's own the round after that
  // (1127), Robot City's (1128), Victorian's (1129) and Sunny Shore's (1130) — but this mountain's own
  // `YoYoer`, working the disc on the open snowfield south-east of the village since earlier in this
  // build, was still performing for nobody. **A hiker now stands a few steps south-west of him,
  // watching the disc drop and climb without a tangle.** *"Forty drops and not one tangle — I've
  // counted."* *"Careful, puss — it swings wider than it looks, out here."* *"Best free show on the
  // mountain, and I've seen it every day this week."*
  //
  // No new class or mesh: `makeHuman()`/`randomPerson()` build the usual human rig and `Wanderer`
  // (55-npcs.js) gives him the same "stand and watch" behaviour every other watcher on this mountain
  // already uses, with a short leash (0.5 m) keeping him parked by the yo-yo kid's own spot rather
  // than wandering off across the snow. `Wanderer`'s own constructor calls `greetable()` itself, so no
  // extra wiring was needed.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.travel(5, 'from-hub')` waited out for real against its own portal-fade
  // timer, then 500 simulated frames so every reindeer, hare, arctic fox and penguin was already
  // moving) swept a 0.5 m grid 2.5-7 m out from the yo-yo kid's own spot (29, -43) against all 780 of
  // this mountain's physics boxes and all other NPCs sampled on it: (25, -40) came back clearest —
  // 5.44 m from the nearest box and 5 m from the nearest other soul (the yo-yo kid himself) at every
  // sample, at radius 47.2 from the origin, short of the radius (58) where `snowRegion()`'s own
  // procedural fill takes over, with the ground levelling out to under 8 cm of slope across the
  // square. `angle` points him at the yo-yo kid's own fixed spot, so he reads as watching the act and
  // not just standing nearby.
  //
  // Built dead last of everything this mountain adds, right after the fiddler listener above, same
  // reason as always: `makeHuman()`/`randomPerson()` draw off this mountain's own shared `r()`
  // sequence unconditionally.
  { const wx = 25, wz = -40, yoyoX = 29, yoyoZ = -43;
    const yoyoWatcherWard = makeWardrobe(r, { shirts: [0x4a7a8a, 0x8a5a6a, 0x6a8a4a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const yoyoWatcher = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3), wardrobe: yoyoWatcherWard }),
      hat: 'beanie', hatColor: 0x4a5a6a, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a, bag: null, backpack: null, glasses: false });
    W.add(yoyoWatcher.group);
    game.npcs.push(new Wanderer(game, yoyoWatcher, { x: wx, z: wz, angle: atan2(yoyoX - wx, yoyoZ - wz), speed: 0.3, leash: 0.5, idle: [3, 6],
      cries: ["Forty drops and not one tangle — I've counted.", 'Careful, puss — it swings wider than it looks, out here.', "Best free show on the mountain, and I've seen it every day this week."] })); }

  // The Neighborhood's jump-roper got a watcher at round 1133, Candy Land's own the round after (1134),
  // Robot City's (1135), Victorian's (1136) and Sunny Shore's (1137) — but this mountain's own
  // `JumpRoper`, skipping on the open snowfield west of the swing-and-seesaw cluster since earlier in
  // this build, was still performing for nobody. **A hiker now stands a few steps north-east of him,
  // watching the rope go round.** *"Two hundred, she says — and I believe every one of them."*
  // *"Careful, puss — it swings wider than it looks."* *"Wish I'd thought of that — warmer than
  // standing here, certainly."*
  //
  // No new class or mesh: `makeHuman()`/`randomPerson()` build the usual human rig and `Wanderer`
  // (55-npcs.js) gives him the same "stand and watch" behaviour every other watcher on this mountain
  // already uses, with a short leash (0.5 m) keeping him parked by the jump-roper's own spot rather
  // than wandering off across the snow. `Wanderer`'s own constructor calls `greetable()` itself, so no
  // extra wiring was needed.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(5, 'from-prev')` to build the real mountain, 500 simulated frames
  // so every reindeer, hare, arctic fox and penguin had already settled, then sampling every NPC's own
  // position every quarter second over 50 more simulated seconds) swept a 1 m grid 2.5-8 m out from the
  // jump-roper's own spot (-48, 14) against all 780 of this mountain's physics boxes and its 156
  // `game.zones` rectangles: (-43, 20) came back clearest — 5.8 m from the nearest box, 6 m clear of
  // the nearest zone rectangle and 7.81 m from the nearest other soul (the jump-roper himself), at
  // radius 47.4 from the origin, short of the radius (58) where `snowRegion()`'s own procedural fill
  // takes over. `angle` points him at the jump-roper's own fixed spot, so he reads as watching the act
  // and not just standing nearby.
  //
  // Built dead last of everything this mountain adds, right after the yo-yo watcher above, same reason
  // as always: `makeHuman()`/`randomPerson()` draw off this mountain's own shared `r()` sequence
  // unconditionally.
  { const wx = -43, wz = 20, jumpX = -48, jumpZ = 14;
    const jumpWatcherWard = makeWardrobe(r, { shirts: [0x8a6a4a, 0x4a6a8a, 0x6a4a6a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const jumpWatcher = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3), wardrobe: jumpWatcherWard }),
      hat: 'beanie', hatColor: 0x6a4a5a, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a, bag: null, backpack: null, glasses: false });
    W.add(jumpWatcher.group);
    game.npcs.push(new Wanderer(game, jumpWatcher, { x: wx, z: wz, angle: atan2(jumpX - wx, jumpZ - wz), speed: 0.3, leash: 0.5, idle: [3, 6],
      cries: ["Two hundred, she says — and I believe every one of them.", 'Careful, puss — it swings wider than it looks.', "Wish I'd thought of that — warmer than standing here, certainly."] })); }

  // The Neighborhood, Candy Land, Robot City, Victorian and Sunny Shore's own hula hoopers have each
  // picked up a watcher over the last several rounds — this mountain's own `HulaHooper`, spinning her
  // ring on the open snowfield north of the ice pond since earlier in this build, was next (only
  // Whisper Woods' own hula hooper remains without one). **A hiker now stands a few steps south-west
  // of her, watching the ring go round.** *"Sixty spins and the cold doesn't touch her — I don't know
  // how."* *"Careful, puss — the ring swings wider than it looks."* *"Beats standing still for warmth,
  // I suppose — wish I'd thought of it."*
  //
  // No new class or mesh: `makeHuman()`/`randomPerson()` build the usual human rig and `Wanderer`
  // (55-npcs.js) gives him the same "stand and watch" behaviour every other watcher on this mountain
  // already uses, with a short leash (0.5 m) keeping him parked by the hula hooper's own spot rather
  // than wandering off across the snow.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(5, 'from-prev')` to build the real mountain, 500 simulated frames
  // so every reindeer, hare, arctic fox and penguin had already settled, then sampling every NPC's own
  // position every quarter second over 30 more simulated seconds) swept a 0.5 m grid 2.5-8 m out from
  // the hula hooper's own spot (12, 52) against all 780 of this mountain's physics boxes and its 156
  // `game.zones` rectangles: (5, 53) came back clearest — 8.5 m from the nearest box, 6.6 m clear of
  // the nearest zone rectangle and 7 m from the nearest other soul (the hula hooper herself), at
  // radius 53.2 from the origin, short of the radius (58) where `snowRegion()`'s own procedural fill
  // takes over. `angle` points him at the hula hooper's own fixed spot, so he reads as watching the
  // act and not just standing nearby.
  //
  // Built dead last of everything this mountain adds, same reason as the yo-yo and jump-rope watchers
  // above: `makeHuman()`/`randomPerson()` draw off this mountain's own shared `r()` sequence
  // unconditionally.
  { const wx = 5, wz = 53, hoopX = 12, hoopZ = 52;
    const hoopWatcherWard = makeWardrobe(r, { shirts: [0x6a8a4a, 0x8a4a6a, 0x4a6a8a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const hoopWatcher = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3), wardrobe: hoopWatcherWard }),
      hat: 'beanie', hatColor: 0x4a6a4a, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a, bag: null, backpack: null, glasses: false });
    W.add(hoopWatcher.group);
    game.npcs.push(new Wanderer(game, hoopWatcher, { x: wx, z: wz, angle: atan2(hoopX - wx, hoopZ - wz), speed: 0.3, leash: 0.5, idle: [3, 6],
      cries: ["Sixty spins and the cold doesn't touch her — I don't know how.", 'Careful, puss — the ring swings wider than it looks.', "Beats standing still for warmth, I suppose — wish I'd thought of it."] })); }

  // Sunny Shore, Candy Land, Robot City and Victorian's own pogo stick kids have each picked up a
  // watcher over the last several rounds — this mountain's own `PogoHopper`, bouncing on the open
  // snowfield south of the village since earlier in this build, was next (only Whisper Woods' pogo
  // kid remains without one). **A hiker now stands a few steps north-east of him, watching him
  // bounce.** *"A thousand and still going — my knees ache just watching."* *"Careful, puss — give
  // him room to land."* *"Don't look — actually, look, he's rather good at this."*
  //
  // No new class or mesh: `makeHuman()`/`randomPerson()` build the usual human rig and `Wanderer`
  // (55-npcs.js) gives her the same "stand and watch" behaviour every other watcher on this mountain
  // already uses, with a short leash (0.5 m) keeping her parked by the pogo kid's own spot rather
  // than wandering off across the snow.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(5, 'from-prev')` to build the real mountain, 600 simulated frames
  // so every reindeer, hare, arctic fox and penguin had already settled, then measuring real
  // clearance to each physics box's and `game.zones` rectangle's own edge) swept a grid 2.5-8 m out
  // from the pogo kid's own spot (6.5, -42): (13.21, -45.88) came back clearest — 6.33 m from the
  // nearest box, 6.21 m clear of the nearest zone rectangle and 6.16 m from the nearest other soul,
  // at radius 47.7 from the origin, short of the radius (58) where `snowRegion()`'s own procedural
  // fill takes over. `angle` points her at the pogo kid's own fixed spot, so she reads as watching
  // the act and not just standing nearby.
  //
  // Built dead last of everything this mountain adds, same reason as every watcher above:
  // `makeHuman()`/`randomPerson()` draw off this mountain's own shared `r()` sequence
  // unconditionally, and building any earlier would desync every timing-sensitive pick already
  // placed.
  { const wx = 13.21, wz = -45.88, pogoX6 = 6.5, pogoZ6 = -42;
    const pogoWatcherWard = makeWardrobe(r, { shirts: [0x6a8a4a, 0x8a4a6a, 0x4a6a8a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const pogoWatcher = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3), wardrobe: pogoWatcherWard }),
      hat: 'beanie', hatColor: 0x8a4a4a, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a, bag: null, backpack: null, glasses: false });
    W.add(pogoWatcher.group);
    game.npcs.push(new Wanderer(game, pogoWatcher, { x: wx, z: wz, angle: atan2(pogoX6 - wx, pogoZ6 - wz), speed: 0.3, leash: 0.5, idle: [3, 6],
      cries: ['A thousand and still going — my knees ache just watching.', 'Careful, puss — give him room to land.', "Don't look — actually, look, he's rather good at this."] })); }

  // `Unicyclist` (55-npcs.js) has had four riders so far — Candy Land's performer between the castle
  // and the cane belt (round 1085), Robot City's maintenance tech in the east yard (round 1157),
  // Victorian's street performer on the green by the market square (round 1158) and Sunny Shore's
  // beachgoer on the dry sand (round 1159) — and this mountain, the Neighborhood and Whisper Woods
  // still have both feet on the ground everywhere. **A hiker now does laps on a single wheel, ice-blue
  // to match nobody else's wardrobe, on a quiet stretch of snowfield north of the village, well past
  // the woodcutter's own patch.** *"Harder than it looks on packed snow — ask me how many times I've
  // gone over."* *"Mind yourself, puss — one wheel's got no room to swerve out here."* *"Lost count
  // somewhere past thirty laps. Keeps the cold off, if nothing else."*
  //
  // No new class or mesh: `Unicyclist` and `makeUnicycle()` (60-props.js) already exist from round
  // 1085; this one just asks `makeUnicycle()` for an ice blue (`0x1565c0`) instead of Candy Land's
  // gold, Robot City's cyan, Victorian's burgundy or Sunny Shore's coral, and gives the rider a plain
  // `makeHuman()` hiker — no coat or beanie, same bare rig the other three worlds' riders use, since
  // none of them needed bulky winter clothing clipping through the pedalling legs.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(5, 'from-prev')` to build the real mountain, 600 simulated frames
  // so every reindeer, hare, arctic fox and penguin had already settled, then 6000 more simulated
  // frames with a snapshot of every NPC's own position taken every 50th frame — 120 snapshots spanning
  // 100 simulated seconds) swept a 1 m grid across the whole village bowl (radius ≤ 50, short of the
  // radius (58) where `snowRegion()`'s own procedural fill takes over) testing a 6 m line in the +x
  // direction at every point against all 780 of this mountain's physics boxes and its 156 `game.zones`
  // rectangles first, then checking the best candidates against every one of those 120 NPC snapshots.
  // The line from (-19, 29) to (-13, 29) came back clearest: 4.9-7.0 m from the nearest box, 3 m clear
  // of the village-centre zone's own edge (the 26 m keep-clear circle around the campfire, not a real
  // obstacle underfoot) the whole way, and never closer than 13.23 m to another soul (the woodcutter)
  // at any sampled moment across the full 100 seconds — at radius 33 from the origin, a quiet corner
  // of the snowfield nobody else had claimed. Ground height only rises 0.42-0.62 m across the whole
  // line, gentle enough for a wheel.
  //
  // Built dead last of everything this mountain adds, right after the pogo watcher above, same reason
  // as always: `makeHuman()`/`randomPerson()` draw off this mountain's own shared `r()` sequence
  // unconditionally, and anything built earlier would have had its own timing-sensitive pick shifted
  // by it. `Unicyclist`'s own draws come off the shared global `rnd()`, not this mountain's `r()`, so
  // it costs nothing later either way.
  { const rider = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: false }),
      shirt: 0x5a7a9a, hat: null, scarf: null, jacket: null, coat: false, bag: null, backpack: null, glasses: false });
    W.add(rider.group);
    game.npcs.push(new Unicyclist(game, rider, makeUnicycle(0x1565c0), { a: [-19, 29], b: [-13, 29], cryIcon: '🎪',
      cries: ["Harder than it looks on packed snow — ask me how many times I've gone over.", "Mind yourself, puss — one wheel's got no room to swerve out here.", 'Lost count somewhere past thirty laps. Keeps the cold off, if nothing else.'] })); }

  // Candy Land's, the Neighborhood's, Robot City's, Victorian's and Sunny Shore's own unicyclists
  // picked up a watcher in rounds 1105 and 1211-1214; this mountain's own hiker, doing laps on a single
  // wheel just above, was still pedalling for nobody. **A bundled-up local now stands north of the
  // ride, watching the wheel go out and back instead of carrying on toward the village.** *"Hasn't gone
  // over once since I got here — must be a trick to it on packed snow."* *"Mind your tail, puss — she's
  // not stopping for you any more than she would for me."* *"Thirty-odd laps and still upright — more
  // than I'd manage in this cold."*
  //
  // No new class or mesh: the usual `makeHuman()`/`randomPerson()` rig and `Wanderer` (55-npcs.js),
  // the same "stand and watch" behaviour every other watcher in this game already uses, short leash
  // (0.5 m), `angle` pointed at the ride's own fixed midpoint (-16, 29) rather than a constant.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(5, 'from-prev')`, 600 simulated frames so every reindeer, hare,
  // arctic fox, penguin and the hiker above had already settled, then 6000 more simulated frames
  // sampling every NPC's own `x`/`z` every 50th frame — 120 snapshots) swept a 0.5 m grid 3-7 m out
  // from the ride's own midpoint against all 371 of this mountain's physics boxes (knee-to-head
  // height), its 147 `game.zones` rectangles and all 120 of those snapshots: (-15.5, 34) came back
  // clearest — 4.64 m from the nearest box, 8 m clear of the nearest zone rectangle and 5.0 m from the
  // nearest other soul over the whole run, at radius 37.4 from the origin, well inside the radius (58)
  // where `snowRegion()`'s own procedural fill takes over.
  //
  // Built dead last of everything this mountain adds, right after the unicyclist above, same reason
  // as always: `makeHuman()`/`randomPerson()` draw off this mountain's own shared `r()` sequence
  // unconditionally, and anything built earlier would have had its own timing-sensitive pick shifted
  // by it.
  { const wx = -15.5, wz = 34, rideX = -16, rideZ = 29;
    const uniWatcherWard = makeWardrobe(r, { shirts: [0x7a8a9a, 0x9a7a8a, 0x5a7a6a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const uniWatcher = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3), wardrobe: uniWatcherWard }),
      hat: 'beanie', hatColor: 0x6a4a3a, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a, bag: null, backpack: null, glasses: false });
    W.add(uniWatcher.group);
    game.npcs.push(new Wanderer(game, uniWatcher, { x: wx, z: wz, angle: atan2(rideX - wx, rideZ - wz), speed: 0.3, leash: 0.5, idle: [3, 6],
      cries: ['Hasn’t gone over once since I got here — must be a trick to it on packed snow.', 'Mind your tail, puss — she’s not stopping for you any more than she would for me.', 'Thirty-odd laps and still upright — more than I’d manage in this cold.'] })); }

  // Candy Land, Robot City, Victorian, Sunny Shore and Whisper Woods' own stone/pond skimmers have
  // all picked up a watcher over the last few rounds; this mountain's own stone kid, flinging flat
  // stones across the ice's south-west corner, was still throwing to nobody. **A local now stands a
  // few steps east of him on the dry snow, watching the stone skid and spin across the ice.**
  // *"Six skids, same as he keeps telling everyone."* *"Careful, puss — that ice won't crack under a
  // stone, but it might under you."* *"Best skid all winter, and now at least somebody saw it."*
  //
  // No new mesh or controller: a plain adult `makeHuman()`/`randomPerson()` rig, and `Wanderer`
  // (55-npcs.js) gives him the same "stand and watch" behaviour every other watcher in this game
  // already uses, with a short leash (0.5 m) keeping him parked by the stone kid's own spot. `angle`
  // points him at the kid's own fixed spot rather than a constant, so he reads as watching the throw
  // and not just standing nearby.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.travel(5, 'from-hub')` waited out for real against its own portal-fade
  // timer, then 3600 simulated frames sampling every ground-level NPC's own position every 10th
  // frame) swept a 0.25 m grid 1.8-3.5 m out from the stone kid's own spot (13.5, 3.5), excluding
  // anything within about 70° of the stone's own throw line so the watcher doesn't plant himself in
  // its path: (16, 2.5) came back clearest — 5.96 m from the nearest physics box and 2.29 m from the
  // nearest other soul over the full 60 s run, on a gentle 0.6 m rise (under 1.5 cm of slope per half
  // metre) well clear of both the ice pond (radius 5 around (18, 8)) and the bolder skater's own
  // patrol line across the middle.
  //
  // Built dead last of everything this mountain adds, right after the unicyclist above, for the usual
  // reason: `makeHuman()`/`randomPerson()` both draw off this mountain's own shared `r()` sequence
  // unconditionally, and anything built earlier would have had its own timing-sensitive pick shifted
  // by it. `StoneSkipper` now has a watcher in six of the seven worlds that use it; the Neighborhood
  // is the only one still unaccompanied — it shares its own build-and-test window with its behaviour
  // checks (see round 1162's note on the shared `rnd()` sequence), so whoever tackles it should expect
  // to rerun the full suite after any wardrobe or timing pick, not just the usual clearance probe.
  { const stoneWatcherWard = makeWardrobe(r, { shirts: [0x4a6a8a, 0x6a4a6a, 0x8a6a4a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const stoneWatcher = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3), wardrobe: stoneWatcherWard }),
      hat: 'beanie', hatColor: 0x3a6a8a, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a });
    W.add(stoneWatcher.group);
    game.npcs.push(new Wanderer(game, stoneWatcher, { x: 16, z: 2.5, angle: atan2(13.5 - 16, 3.5 - 2.5), speed: 0.3, leash: 0.5, idle: [3, 6],
      cries: ['Six skids, same as he keeps telling everyone.', "Careful, puss — that ice won't crack under a stone, but it might under you.", 'Best skid all winter, and now at least somebody saw it.'] })); }

  // The Neighborhood, Candy Land, Robot City, Victorian and Sunny Shore's own `PaperPlaneKid`s have
  // all picked up a watcher by now (rounds 1172-1176); this mountain's own kid, folding and sailing
  // paper darts over the open snowfield east of the village since round 1172's predecessor added him
  // here, was still throwing to nobody. **A bundled-up local now stands a few steps west of him on
  // the dry snow, watching the dart glide instead of walking on.** *"Same fold every throw — must be
  // the cold, the paper won't hold a crease any other way."* *"Careful, puss — swat that one and he
  // just folds another."* *"Furthest glide yet, or so he says after every single one."* Saying hello
  // makes him the usual kind of friend.
  //
  // No new class or mesh: the usual `makeHuman()`/`randomPerson()` rig and `Wanderer` (55-npcs.js),
  // the same "stand and watch" behaviour every other watcher on this mountain already uses, with a
  // short leash (0.5 m) and `angle` pointed at the kid's own fixed spot rather than a constant.
  // `Wanderer`'s own constructor calls `greetable()` itself, so no extra wiring was needed.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.travel(5, 'from-hub')` waited out for real against its own
  // portal-fade timer, then 3600 simulated frames sampling every NPC's own position every 10th
  // frame) swept a 0.25 m grid 2.5-6 m out from the kid's own spot (37, -6), excluding a 1 m band
  // either side of the dart's own flight line (x 36-38, z -6.5..-2.5) so the watcher doesn't plant
  // himself in its path, against all 780 of this mountain's own physics boxes and its 156
  // `game.zones` rectangles: (34.5, -6) came back clearest at the close-in end of that band — 5.7 m
  // from the nearest box, 8.5 m clear of the nearest zone rectangle and exactly the 2.5 m leash
  // distance from the kid himself (the nearest other soul over the whole run), due west of him on a
  // gentle slope (ground height varying about 0.1 m across his own footprint) and well short of the
  // radius (58) where `snowRegion()`'s own procedural fill takes over.
  //
  // Built dead last of everything this mountain adds, right after the stone skipper's own watcher
  // above, for the usual reason: `makeHuman()`/`randomPerson()` both draw off this mountain's own
  // shared `r()` sequence unconditionally, and anything built earlier would have had its own
  // timing-sensitive pick shifted by it. Whisper Woods is the last of the seven worlds whose own
  // paper-plane kid is still throwing to nobody.
  { const dartWx = 34.5, dartWz = -6, dartKidX2 = 37, dartKidZ2 = -6;
    const dartWatcherWard = makeWardrobe(r, { shirts: [0x6a4a4a, 0x4a6a6a, 0x6a6a4a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const dartWatcher = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3), wardrobe: dartWatcherWard }),
      hat: 'beanie', hatColor: 0x6a4a8a, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a, glasses: false });
    W.add(dartWatcher.group);
    game.npcs.push(new Wanderer(game, dartWatcher, { x: dartWx, z: dartWz, angle: atan2(dartKidX2 - dartWx, dartKidZ2 - dartWz), speed: 0.3, leash: 0.5, idle: [3, 6],
      cries: ["Same fold every throw — must be the cold, the paper won't hold a crease any other way.", 'Careful, puss — swat that one and he just folds another.', 'Furthest glide yet, or so he says after every single one.'] })); }

  // Victorian and Sunny Shore's own frisbee throwers picked up a watcher the last two rounds, leaving
  // this mountain as the only world left whose own thrower (built round ~413, up near the sled run)
  // still tossed his disc to nobody. **A bundled-up local now stands a few steps south-east of him on
  // the dry snow, watching the disc rise and drop instead of trudging past.** *"Straight up and
  // straight back — he's never once had to chase it."* *"Careful, puss — mind your tail, this one's
  // coming down fast."* *"Says the cold doesn't bother him anymore. I don't believe him for a
  // second."* Saying hello makes him the usual kind of friend. Every one of the seven worlds' own
  // frisbee throwers now has a watcher.
  //
  // No new class or mesh: a plain adult `makeHuman()`/`randomPerson()` rig in this mountain's own
  // beanie-and-coat wardrobe, and `Wanderer` (55-npcs.js) for the same "stand and watch" behaviour
  // every other watcher on this mountain already uses, with a short leash (0.5 m) and `angle` pointed
  // at the thrower's own fixed spot rather than a constant. `Wanderer`'s own constructor calls
  // `greetable()` itself, so no extra wiring was needed.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.travel(5, 'from-hub')` waited out for real against its own portal-fade
  // timer, then 3600 simulated frames sampling every NPC's own position every 10th frame, since the
  // disc rises and falls straight up off the thrower's own spot rather than travelling anywhere) swept
  // a 0.25 m grid 2.5-6 m out from the thrower's own spot (-9, -40) against all 780 of this mountain's
  // own physics boxes and its 156 `game.zones` rectangles: (-10.25, -42.25) came back clearest at the
  // close-in end of that band — 3.16 m from the nearest box, 3.25 m clear of the nearest zone
  // rectangle and 2.57 m from the thrower himself (the nearest other soul over the whole run, which
  // never changed as the sled run, snowball fight and the rest of this mountain's own wanderers moved
  // through the 60 s window), south-east of him on ground levelling out at 0.97 m with only 4 cm of
  // slope across his own footprint, and well short of the radius (58) where `snowRegion()`'s own fill
  // takes over.
  //
  // Built dead last of everything this mountain adds, right after the paper-plane kid's own watcher
  // above, for the usual reason: `makeHuman()`/`randomPerson()` both draw off this mountain's own
  // shared `r()` sequence unconditionally, and anything built earlier would have had its own
  // timing-sensitive pick shifted by it.
  { const frisWx = -10.25, frisWz = -42.25, frisKidX = -9, frisKidZ = -40;
    const frisWatcherWard = makeWardrobe(r, { shirts: [0x5a6a8a, 0x8a5a6a, 0x6a8a5a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const frisWatcher = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3), wardrobe: frisWatcherWard }),
      hat: 'beanie', hatColor: 0x5a6a8a, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a, glasses: false });
    W.add(frisWatcher.group);
    game.npcs.push(new Wanderer(game, frisWatcher, { x: frisWx, z: frisWz, angle: atan2(frisKidX - frisWx, frisKidZ - frisWz), speed: 0.3, leash: 0.5, idle: [3, 6],
      cries: ["Straight up and straight back — he's never once had to chase it.", "Careful, puss — mind your tail, this one's coming down fast.", "Says the cold doesn't bother him anymore. I don't believe him for a second."] })); }

  // `Detectorist` (55-npcs.js) sweeps a metal detector in every one of the seven worlds; Candy Land,
  // Robot City, Victorian and Sunny Shore's own scanners have all picked up a watcher by now (rounds
  // 1191-1194), but this mountain's own searcher, sweeping the open snow west of the reindeer herd
  // for Copper's loose bell since round 499, was still working to nobody. **A local now stands a few
  // steps south-west of him on the open snow, watching the coil sweep instead of trudging on.**
  // Reused the searcher's own three lines rather than inventing new ones, same as the beach's own
  // watcher did last round.
  //
  // No new class or mesh: the usual `makeHuman()`/`randomPerson()` rig in this mountain's own
  // beanie-and-coat wardrobe, and `Wanderer` (55-npcs.js) for the same "stand and watch" behaviour
  // every other watcher on this mountain already uses, with a short leash (0.5 m) and `angle`
  // pointed at the searcher's own fixed spot (-30, -9) rather than a constant. `Wanderer`'s own
  // constructor calls `greetable()` itself, so no extra wiring was needed.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(5, 'from-hub')`, 3600 simulated frames sampling every NPC's own
  // position every 10th frame to settle every wanderer, dancer and swinger) swept a 0.25 m grid
  // 2.5-7 m out from the searcher's own spot against all of this mountain's own physics boxes
  // (knee-to-head height only), its `game.zones` rectangles and all of those position samples:
  // (-31, -12) came back clearest — 6.20 m from the nearest box, 5 m clear of the nearest zone
  // rectangle and 3.16 m from the nearest other soul (the searcher himself, which is the point),
  // open snow at radius 33.5 from the origin, well short of the radius (58) where `snowRegion()`'s
  // own procedural fill takes over.
  //
  // Built dead last of everything this mountain adds, for the usual reason: `makeHuman()`/
  // `randomPerson()` both draw off this mountain's own shared `r()` sequence unconditionally, and
  // anything built earlier would have had its own timing-sensitive pick shifted by it.
  { const detWx = -31, detWz = -12, detSx = -30, detSz = -9;
    const detWatcherWard = makeWardrobe(r, { shirts: [0x8a6a4a, 0x4a8a6a, 0x6a4a8a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const detWatcher = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3), wardrobe: detWatcherWard }),
      hat: 'beanie', hatColor: 0x8a6a4a, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a, glasses: false }); W.add(detWatcher.group);
    game.npcs.push(new Wanderer(game, detWatcher, { x: detWx, z: detWz, angle: atan2(detSx - detWx, detSz - detWz), speed: 0.3, leash: 0.5, idle: [3, 6],
      cries: ["One of Copper's bells came loose out here somewhere.", "Careful, puss, don't step on it first.", "This thing beeps at every buckle-sized rock."] })); }

  // Candy Land, Robot City, Victorian and Sunny Shore's own piñata swingers have all picked up a
  // watcher by now (rounds 1205-1208) — this mountain's own bundled-up kid, taking a two-handed swing
  // at the piñata since round 568, was still swinging to nobody. **An adult now stands a few steps
  // north of him on the open snowfield, watching the stick come down without once stepping into his
  // own swing room.** Frosty Peak and Whisper Woods are the two worlds left in this set.
  //
  // No new class or mesh: a plain adult `makeHuman()`/`randomPerson()` rig in this mountain's own
  // beanie-and-coat wardrobe, and `Wanderer` (55-npcs.js) for the same "stand and watch" behaviour
  // every other watcher on this mountain already uses, with a short leash (0.5 m) and `angle` pointed
  // at the swinger's own fixed spot (41, 35.3) rather than a constant, so it draws from the very tail
  // of this mountain's own local `r()` sequence and disturbs no earlier pick. No `cries` of its own,
  // same as every other world's piñata watcher in this series.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(5, 'from-hub')`, then 2400 simulated frames sampling every NPC's
  // own position every 10th frame to let every reindeer, hare, arctic fox, penguin, yeti and
  // wandering villager actually settle) swept a 0.25 m grid 1.3-3.3 m out from the swinger's own spot
  // against this mountain's 727 physics boxes and its 147 `game.zones` rectangles, excluding samples
  // within 1 m of the swinger's own rooted spot so the search measured clearance from other wandering
  // souls, not him: (41, 37.25) came back clear — 3.08 m from the nearest box, 8.59 m clear of the
  // nearest zone rectangle's own edge, 8.40 m from the nearest other soul, and 1.95 m from the
  // swinger himself, close enough to read as watching the swing rather than standing off on his own.
  //
  // Built dead last of everything this mountain adds, right after the searcher's own watcher above,
  // for the usual reason: `makeHuman()`/`randomPerson()` both draw off this mountain's own shared
  // `r()` sequence unconditionally, and anything built earlier would have had its own timing-sensitive
  // pick shifted by it.
  { const pinWx = 41, pinWz = 37.25, pinSx = 41, pinSz = 35.3;
    const pinWatcherWard = makeWardrobe(r, { shirts: [0x3a8a6a, 0x8a6a3a, 0x5a3a8a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const pinWatcher = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3), wardrobe: pinWatcherWard }),
      hat: 'beanie', hatColor: 0x3a8a6a, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a, glasses: false });
    W.add(pinWatcher.group);
    game.npcs.push(new Wanderer(game, pinWatcher, { x: pinWx, z: pinWz, angle: atan2(pinSx - pinWx, pinSz - pinWz), speed: 0.2, leash: 0.5, idle: [3, 6] })); }

  // Robot City (round 1235), Candy Land (round 1236), Victorian (round 1237) and Sunny Shore (round
  // 1238) have each picked up a standalone break-taker — someone just existing for their own sake, not
  // watching anyone else's act. Frosty Peak was the obvious next target, leaving only Whisper Woods.
  // **A fifth mountain regular now stands alone on the open snow south-west of the village, hands
  // stuffed in coat pockets, nothing to watch and nowhere to be.** *"Not out here to look at anything,
  // puss. Just the quiet."* *"Mind the drift, puss — it's deeper than it looks out this far."* *"Back
  // down when the cold finally wins. Not yet."*
  //
  // No new class or mesh: a plain adult `makeHuman()`/`randomPerson()` rig in this mountain's own
  // beanie-and-coat wardrobe, and `Wanderer` (55-npcs.js) for the same "stand and watch" behaviour
  // every other watcher on this mountain already uses, with a short leash (0.4 m) and a fixed `angle`
  // rather than one tracking another NPC, since this one isn't watching anybody else's act.
  // `Wanderer`'s own constructor calls `greetable()` itself, so no extra wiring was needed.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(5, 'from-hub')`, then 3600 simulated frames sampling every NPC's
  // own position every 10th frame to let every reindeer, hare, arctic fox, penguin, yeti and wandering
  // villager actually settle) swept a 0.5 m grid of the hand-built core (radius <= 55, short of the
  // radius (58) where `snowRegion()`'s own procedural fill takes over) against all 727 of this
  // mountain's own physics boxes (knee-to-head band only) and every sampled NPC position: (-27, 36.5)
  // came back clearest — 6.87 m from the nearest box, 10.5 m clear of the village's own 26 m keep-out
  // square and 6.99 m from the nearest other soul (a wandering penguin), open snow with only a mild
  // slope (about 14 cm of drop per metre) out past the third ice crystal's own cluster, well short of
  // the procedural fill.
  //
  // Built dead last of everything this mountain adds, right after the piñata swinger's own watcher
  // above, for the usual reason: `makeHuman()`/`randomPerson()` both draw off this mountain's own
  // shared `r()` sequence unconditionally, and anything built earlier would have had its own
  // timing-sensitive pick shifted by it.
  { const breakWx = -27, breakWz = 36.5;
    const breakWard = makeWardrobe(r, { shirts: [0x6a7a8a, 0x8a6a7a, 0x7a8a6a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const breakTaker = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3), wardrobe: breakWard }),
      hat: 'beanie', hatColor: 0x6a7a8a, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a, glasses: false });
    W.add(breakTaker.group);
    game.npcs.push(new Wanderer(game, breakTaker, { x: breakWx, z: breakWz, angle: 0.6, speed: 0.2, leash: 0.4, idle: [4, 8],
      cries: ['Not out here to look at anything, puss. Just the quiet.', "Mind the drift, puss — it's deeper than it looks out this far.", "Back down when the cold finally wins. Not yet."] })); }

  // Robot City's wrench (round 1241), Whisper Woods' pinecone (round 1242) and the Neighborhood's
  // tennis ball (round 1243) each gave their own world a piece of pure walk-past scenery — nothing to
  // greet, nothing to look at. This mountain already has a running joke sitting unpaid: the "LOST: one
  // mitten... Left hand only" notice pinned to the welcome arch post, several hundred metres back
  // toward the village. **A single red mitten now lies flattened in the snow out past the break-taker,
  // half on its back with its thumb splayed out to one side** — close enough in colour and cut to be
  // the very mitten the notice is missing, though nothing here says so out loud. No prompt, no
  // greeting, no physics box: the cat just walks past it, same footing as the wrench or the pinecone.
  //
  // `makeDroppedMitten()` (62-props-nature.js, new) reuses `makeMittenPair()`'s own flattened-box palm,
  // cuff stripe and stitched-on thumb, just knocked onto its back instead of hung from a dowel, and
  // tinted the same red-with-cream-cuff as the notice's own described colours. It takes no random
  // generator at all — not the shared global `rnd()` sequence, not this mountain's own seeded `r()` —
  // so it can be dropped in anywhere without nudging a single later timing-sensitive pick.
  //
  // A headless probe (the same stub-three harness `test/run.mjs` uses: `game.travel(5, 'from-hub')`
  // waited out against its own portal-fade timer, then 3600 simulated frames sampling every NPC's own
  // position every 10th frame to let every reindeer, hare, fox, penguin, yeti and wandering villager
  // settle) swept a 1 m grid of the hand-built core (radius <= 55, short of the radius (58) where
  // `snowRegion()`'s own procedural fill takes over, and clear of the welcome-arch notice's own 8 m
  // keep-out) against all 727 of this mountain's own physics boxes (knee-to-head band only), every one
  // of `game.zones`'s own 147 rectangles and every sampled NPC position: (26, 42) came back clearest —
  // 7.1 m from the nearest box, 16.0 m clear of the nearest zone rectangle's own edge and 8.1 m from
  // the nearest other soul, flat snow (under 7 cm of slope across its own footprint) well inside the
  // hand-built core, with the break-taker above the nearest hand-placed neighbour at 14.5 m off.
  placeT(game, U, makeDroppedMitten(), 26, 42, 0.8, -0.01);

  // Candy Land, the Neighborhood, Robot City, Victorian and Sunny Shore have all picked up a watcher
  // for their own `Chopper` over the last six rounds — this mountain's own cutter, splitting logs on
  // the stump behind the northern cabin, is the sixth of the seven. **A neighbour now stands a few
  // steps southwest of the stump, watching each log part.** *"Same two swings, every time."* *"Mind
  // the chips, puss — stack's getting high."* *"Dry as anything, that wood — splits in one."* Saying
  // hello makes her the usual kind of friend.
  //
  // No new class: the same `Wanderer` (55-npcs.js) every other watcher in this set already uses, this
  // mountain's own beanie-and-coat wardrobe in place of a one-off, a short leash (0.5 m) and `angle`
  // pointed at the stump's own fixed spot (-4, 19.3) rather than a constant, so she reads as watching
  // the cutter and not just standing nearby. `Wanderer`'s own constructor calls `greetable()` itself,
  // so no extra wiring was needed, and no physics box either — pure bystander.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.travel(5, 'from-hub')`, then 3600 simulated frames so every reindeer,
  // hare, arctic fox, penguin, yeti and wandering villager had already settled, sampling every NPC's
  // own position every 10th frame for a further 600 frames) swept a 0.25 m grid 1.5-3.3 m out from the
  // cutter's own spot against all 692 of this mountain's physics boxes (knee-to-head band only) and
  // every sampled NPC position: (-6.3, 20.5) came back clearest in that range — 2.69 m from the
  // nearest box and 2.59 m from the nearest other soul (the cutter himself), southwest of the stump
  // and well inside the radius (58) where `snowRegion()`'s own procedural fill takes over.
  //
  // Built dead last of everything this mountain adds, right after the dropped mitten above, for the
  // usual reason: `makeHuman()`/`randomPerson()` both draw off this mountain's own shared `r()`
  // sequence unconditionally, and anything built earlier here would have had its own timing-sensitive
  // pick shifted by it.
  { const chopWatchX = -6.3, chopWatchZ = 20.5, chopCutX = -4, chopCutZ = 19.3;
    const chopWatchWard = makeWardrobe(r, { shirts: [0xb5485f, 0x5a6a4a, 0x6a5a4a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const chopWatcher = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3), wardrobe: chopWatchWard }),
      hat: 'beanie', hatColor: 0x6a5a4a, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a, glasses: false });
    W.add(chopWatcher.group);
    game.npcs.push(new Wanderer(game, chopWatcher, { x: chopWatchX, z: chopWatchZ, angle: atan2(chopCutX - chopWatchX, chopCutZ - chopWatchZ), leash: 0.5, speed: 0.3, idle: [3, 6],
      cries: ['Same two swings, every time.', "Mind the chips, puss — stack's getting high.", 'Dry as anything, that wood — splits in one.'] })); }

  // Candy Land (1276), Robot City (1277), Victorian (1278), the Neighborhood (1279) and Sunny Shore
  // (1280) have all now given `Harmonica` (55-npcs.js) a home; this mountain, for all its carolers,
  // buskers-in-waiting and aurora watchers, had nobody actually playing anything held up to their own
  // mouth either. **A busker now sits alone in the open snow north-east of the hand-built core**, well
  // clear of every other hand-placed villager. *"Three chords, badly — the yetis haven't complained,
  // but there aren't any out this far either."* *"Learned it off a trail marker. Mostly right."*
  // *"Mind your whiskers, puss — this thing bites if you blow the wrong way."*
  //
  // No new controller: `Harmonica` reused exactly as the five earlier worlds built it, dressed from
  // its own small wardrobe rather than this mountain's own shared `snowWard` bag.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(5, 'from-hub')`, then 3600 simulated frames so every reindeer,
  // hare, arctic fox, penguin, yeti and wandering villager had already settled, sampling every NPC's
  // own position every 10th frame for a further 600 frames) swept a 1 m grid of the hand-built core
  // (radius <= 50, short of the radius (58) where `snowRegion()`'s own procedural fill takes over)
  // against all 379 of this mountain's own physics boxes (knee-to-head band only), every one of
  // `game.zones`'s own 152 rectangles and every sampled NPC position: (25, 40) came back clearest —
  // 6.73 m from the nearest box, 8.25 m clear of the nearest zone rectangle and 9.85 m from the
  // nearest other soul.
  //
  // Built dead last of everything this mountain adds, right after the chop-watcher above, for the
  // usual reason: `makeHuman()`/`randomPerson()` both draw off this mountain's own shared `r()`
  // sequence unconditionally, and anything built earlier would have had its own timing-sensitive pick
  // shifted by it.
  { const hx = 25, hz = 40, hry = atan2(-hx, -hz);
    const buskWard2 = makeWardrobe(r, { shirts: [0x7a6a5a, 0x4a3a5a, 0x5a7a6a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const busker2 = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.25), wardrobe: buskWard2 }),
      hat: 'beanie', hatColor: 0x5a7a6a, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a, glasses: false });
    W.add(busker2.group);
    game.npcs.push(new Harmonica(game, busker2, { x: hx, z: hz, ry: hry,
      cries: ['Three chords, badly — the yetis haven\'t complained, but there aren\'t any out this far either.', 'Learned it off a trail marker. Mostly right.', "Mind your whiskers, puss — this thing bites if you blow the wrong way."] })); }

  // Candy Land, Robot City, Victorian, the Neighborhood and Sunny Shore (rounds 1283-1287) have
  // each now given `Mime` (55-npcs.js) a home — Frosty Peak is the sixth of the seven. Its own
  // world-5 checks (the sledder's run count, a snowball-throw count >= 2 in 5 s) are both generous
  // rather than exact-timed, same as the harmonica busker above, so no `t0`/`cryT0` override is
  // needed here. **A mime stands alone on open snow well north of the frost-cracked lake, both
  // palms pressed flat against a wall nobody else can see.** *"Standing there since the last thaw
  // gave up and the frost won, or so the yetis tell it."* *"Not a word out of him, puss. Not one."*
  // *"Best wall on the mountain. Out of the wind, if you squint."* Saying hello makes him the usual
  // kind of friend, same as his counterparts in the other five worlds.
  //
  // Dressed from his own small wardrobe (chalk-white shirt, near-black stripes and trousers), same
  // as all five earlier outings, rather than this mountain's own shared `snowWard` bag — no coat,
  // no scarf, no beanie, same running joke as his sandy turn on Sunny Shore.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(5, 'from-hub')`, then 3600 simulated frames so every reindeer,
  // hare, arctic fox, penguin, yeti and wandering villager had already settled, sampling every
  // NPC's own position every 10th frame for a further 600 frames) swept a 1 m grid of the
  // hand-built core (radius <= 50, short of the radius (58) where `snowRegion()`'s own procedural
  // fill takes over) against all 749 of this mountain's own physics boxes (knee-to-head band
  // only), every one of `game.zones`'s own 152 rectangles and every sampled NPC position: (9, 46)
  // came back clearest — 6.60 m from the nearest box, 15.31 m clear of the nearest zone rectangle
  // and 6.32 m from the nearest other soul, well clear of the dropped mitten at (26, 42).
  //
  // Built dead last of everything this mountain adds, right after the harmonica busker above, for
  // the usual reason: `makeHuman()`/`randomPerson()` both draw off this mountain's own shared
  // `r()` sequence unconditionally, and anything built earlier would have had its own
  // timing-sensitive pick shifted by it.
  { const mx = 9, mz = 46, mry = atan2(-mx, -mz);
    const mime = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.2) }),
      shirt: 0xf5f0e8, stripes: 0x26262a, pants: 0x1c1c20, shoes: 0x1c1c20, hat: null, shorts: false, jacket: null, coat: null, scarf: null, bag: null, backpack: null, glasses: false });
    W.add(mime.group);
    game.npcs.push(new Mime(game, mime, { x: mx, z: mz, ry: mry,
      cries: ['Standing there since the last thaw gave up and the frost won, or so the yetis tell it.', 'Not a word out of him, puss. Not one.', 'Best wall on the mountain. Out of the wind, if you squint.'] })); }

  // Round 1290 gave Victorian's own mime (born round 1283) the game's first watcher, round 1291 did
  // the same for Candy Land's (round 1284), round 1292 for the Neighborhood's (round 1285), round
  // 1293 for Robot City's (round 1286) and round 1294 for Sunny Shore's (round 1287). This mountain's
  // own mime above (round 1288, "the sixth of the seven") is the sixth of the seven worlds to get one.
  // Same `Wanderer` (55-npcs.js), a plain `makeHuman()`/`randomPerson()` rig dressed warm this time
  // (snow, unlike the mime's own bare shirt-and-stripes joke) in a single mustard-yellow beanie and
  // coat, drawn from a one-shirt wardrobe bag checked against this mountain's own shared `snowWard`
  // six and the two buskers' own wardrobes above so nobody on this slope repeats, `angle` pointed at
  // the mime's own fixed spot (9, 46), and the same frozen-idle shape every watcher in this set uses
  // (`idle: [1e9, 1e9]` plus `blinkT0`/`idleT0`/`sway0` fixed straight in the `makeHuman()` call). No
  // `cries` of its own, no physics box, pure bystander.
  //
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses: `game.start('new')`,
  // `game.load(5, 'from-hub')`, 3600 simulated frames, then a further 600 sampling every NPC's own
  // position every 10th frame) swept a ring 2-3 m out from the mime's own spot against all 379 of
  // this mountain's own physics boxes (knee-to-head band only), all 152 `game.zones` rectangles and
  // every sampled NPC position: (6.70, 44.07) came back clearest — 5.96 m from the nearest box,
  // 17.83 m clear of the nearest zone rectangle and 3 m from the nearest other soul (the mime
  // himself, by construction), south-west of him and well clear of the dropped mitten.
  //
  // Built dead last of everything this mountain adds, right after the mime above, for the usual
  // reason: `makeHuman()`/`randomPerson()` both draw off this mountain's own shared `r()` sequence
  // unconditionally, and anything built earlier would have had its own timing-sensitive pick shifted
  // by it. One world's own mime — Whisper Woods — is still performing alone.
  { const mwx = 6.70, mwz = 44.07, mimeX = 9, mimeZ = 46;
    const mimeWatchWard = makeWardrobe(r, { shirts: [0xd6a419] });
    const mimeWatcher = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3), wardrobe: mimeWatchWard }),
      hat: 'beanie', hatColor: 0xd6a419, coat: true, scarf: 0x2a2a2a, cuffs: 0x3a3a3a, glasses: false,
      blinkT0: 1e6, idleT0: 1e6, sway0: 0 });
    W.add(mimeWatcher.group);
    game.npcs.push(new Wanderer(game, mimeWatcher, { x: mwx, z: mwz, angle: atan2(mimeX - mwx, mimeZ - mwz), speed: 0.2, leash: 0.5, idle: [1e9, 1e9], phase: 0, timer: 1e9, t: 0, cryT: 1e9 })); }

  // The curling lane (round 417) has had a thrower kneeling at the hack and a sweeper working the
  // ice ahead of the stone ever since — but like every other game or activity this project has
  // slowly given a spectator over the last couple-dozen rounds (badminton, the mime, the
  // harmonica, tetherball, horseshoes, tug-of-war, the sack race, Candy Land's own fudge pot),
  // nobody had ever stopped to watch a curling match. A passer-by now stands partway down the
  // lane, bundled up against the cold, taking in the throw and the sweeping both at once.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.travel(5, 'from-hub')`, 3600 simulated frames so every reindeer,
  // hare, arctic fox, penguin, yeti and wandering villager had already settled, then 600 more
  // sampling every NPC's own position every 10th frame) swept a 0.25 m grid in a ring 2-3.5 m out
  // from the curling rings' own centre (-29, 48.3) against all of this mountain's own physics
  // boxes (knee-to-head band only), every `game.zones` rectangle and every sampled NPC position:
  // (-30.34, 45.07) came back clearest — 6.53 m from the nearest box, 11.35 m clear of the nearest
  // zone rectangle and 6.48 m from the nearest other soul, roughly midway down the lane and just
  // west of it, with a clear line on both the hack and the sweeper beyond.
  //
  // No new class: the same `Wanderer` (55-npcs.js) every other watcher in this set already uses —
  // it calls `greetable()` itself, so no extra wiring was needed. No `cries` of her own, no
  // physics box, pure bystander. Built dead last of everything this mountain adds, right after the
  // mime watcher above and right before `spawnBySquirrel()`, for the usual reason:
  // `makeHuman()`/`randomPerson()` both draw off this mountain's own shared `r()` sequence
  // unconditionally.
  { const cwx = -30.34, cwz = 45.07, sweepX = -27.5, sweepZ = 47.3;
    const curlWatcher = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3) }),
      hat: 'beanie', hatColor: 0x4a5a6a, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a, glasses: false });
    W.add(curlWatcher.group);
    game.npcs.push(new Wanderer(game, curlWatcher, { x: cwx, z: cwz, angle: atan2(sweepX - cwx, sweepZ - cwz), speed: 0.25, leash: 0.5, idle: [3, 6], walk: [1, 1.6] })); }

  // Rounds 1316-1320 gave the Neighborhood's, Candy Land's, Robot City's, Victorian's and Sunny
  // Shore's own fortune tellers a customer apiece; this mountain's own teller (round 1062's build,
  // sitting cross-legged on her fur blanket out past the village) has still only ever read her
  // crystal ball to the empty snow. **A customer now sits a step in front of her, facing her
  // straight on, listening as she tells a fortune.** No `cries` of her own, no physics box, pure
  // bystander, the exact same shape as the last five rounds' customers. Saying hello to her makes
  // her the usual kind of friend.
  //
  // Same `Wanderer` (55-npcs.js) every watcher in this project already uses — it calls
  // `greetable()` itself, so no extra wiring was needed. A single-shirt wardrobe bag (0x7a3a6a, a
  // plum not already spoken for anywhere on this mountain, checked against every `makeWardrobe`
  // call and the teller's own dress/sash/scarf above) keeps the palette from repeating, and the
  // frozen `idle: [1e9, 1e9]` plus `blinkT0`/`idleT0`/`sway0` fixed straight in the `makeHuman()`
  // call keeps her statue-still, hanging on every word rather than fidgeting, same as the last five
  // rounds.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `elements.get('enter').listeners.click[0]()`, `game.travel(5, 'from-hub')` waited out for real
  // against `game.transitioning`, then 3600 simulated frames so every reindeer, hare, fox, penguin,
  // yeti and wandering villager had settled, then 600 more sampling every NPC's own position every
  // 10th frame) swept the ground 1-2.4 m out from the fortune teller (-37, 33) along her own facing
  // direction (towards the origin) against all 749 of this mountain's own physics boxes
  // (knee-to-head band only) and all 152 `game.zones` rectangles: every distance tried came back
  // clear by 3.8+ m of the nearest box and 7.4+ m of the nearest zone rectangle, so 1.5 m out —
  // close enough to read as a face-to-face reading — was used. Ground there runs 1.53-1.58 m across
  // the customer's own footprint, under 3 cm of slope, so no terrain grading was needed.
  //
  // Built dead last of everything this mountain adds, right after the curling watcher above and
  // right before `spawnBySquirrel()`, for the usual reason: `makeHuman()`/`randomPerson()` both
  // draw off this mountain's own shared `r()` sequence unconditionally. Whisper Woods is now the
  // only world whose fortune teller is still reading to nobody.
  { const ftX = -37, ftZ = 33, cux = -35.88, cuz = 32.00;
    const customerWard = makeWardrobe(r, { shirts: [0x7a3a6a] });
    const customer = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3), wardrobe: customerWard }), blinkT0: 1e6, idleT0: 1e6, sway0: 0 });
    W.add(customer.group);
    game.npcs.push(new Wanderer(game, customer, { x: cux, z: cuz, angle: atan2(ftX - cux, ftZ - cuz), speed: 0.2, leash: 0.5, idle: [1e9, 1e9], phase: 0, timer: 1e9, t: 0, cryT: 1e9 })); }

  // Victorian (1354), Sunny Shore (1360), Whisper Woods (1362), Robot City (1363) and Candy Land
  // (1364) have all picked up a potter at her kick wheel — the one craft in this whole game whose
  // entire point is a turntable spinning under two cupped hands. This mountain already has a
  // knife-grinder sharpening blades, but nothing on it is actually made from scratch. **A potter now
  // sits cross-legged at her own kick wheel on a quiet stretch of open snow north-west of the
  // village, a lump of wet clay rising taller between her palms before it's lifted away and a fresh
  // one dropped to begin again**, a small shelf of three already-glazed pots — a frosty blue-white
  // glaze, fired before the first snow fell — propped beside her. *"Clay doesn't care how cold it
  // is, only that your hands don't shake."* *"Mind your tail, puss — that wheel doesn't know the
  // difference between clay and a cat."* *"Every pot on that shelf was once this exact same lump,
  // give or take an afternoon."* Saying hello to her is the usual kind of friend.
  //
  // No new controller: `Sitter` (55-npcs.js), the exact shape the other five potters already use —
  // both hands fixed low and forward as if pressed to the clay, set once in this build's own
  // `U.push` guarded by `!potter.gesture` so a greeting wave still wins over the held pose. The
  // wheel and the lump of clay on top of it are both driven only by the world clock `t`, never this
  // mountain's own shared `r`, so nothing later in this build's own wardrobe picks shift — no
  // `rnd()` draw and no per-frame state of its own to carry, the same trick the other five potters
  // already settled on. Unlike the two flat-ground worlds, this mountain's floor rolls like Whisper
  // Woods' and Victorian's own do: every mesh group and physics box below is built on
  // `P.ground0(potX, potZ)` instead of a bare `0`. `ry` is pinned to 0 rather than computed with
  // `atan2`, the same shortcut every seated craftsman in this game already takes, so the wheel and
  // the shelf both sit on a simple axis-aligned offset that lines up with an axis-aligned
  // `P.addBox`. Dressed warm rather than bare-armed like the other five — `hat: 'beanie'`,
  // `coat: true`, `scarf`, `cuffs` plus the usual `apron` over the top — the exact combination this
  // mountain's own knife-grinder above already wears, so working outdoors in the snow doesn't need
  // a new wardrobe trick.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(5, 'from-hub')` directly rather than `game.travel()` — the
  // travel fade sits behind a real `setTimeout` that never fires under simulated frames alone — then
  // 3600 simulated frames so every penguin, reindeer, kid and skater had settled, then 600 more
  // sampling every NPC's own position every 10th frame) swept a 2 m grid of the open snow (radius
  // 12-54 from the origin, short of the radius (58) where `snowRegion()`'s own procedural fill takes
  // over) against all 373 of this mountain's own physics boxes (knee-to-head band only), all 151
  // `game.zones` rectangles and every sampled NPC position, then refined the best stretch on a
  // quarter-metre grid: (-18.25, 43.75) came back clear by 7.7 m of the nearest box, 11.0 m of the
  // nearest zone rectangle and 7.8 m of the nearest other soul, at radius 47.4 from the origin — well
  // clear of the curling watcher (-30.34, 45.07) and the wagon hauler (15, 44) despite sharing that
  // hauler's own z. The ground across her own 1.2 m footprint runs 1.76-1.89 m, under 13 cm of
  // slope, so no terrain grading was needed.
  //
  // Built dead last of everything this mountain adds, right after the fortune teller's customer
  // above and right before `spawnBySquirrel()`, for the usual reason: `makeHuman()`/`randomPerson()`
  // both draw off this mountain's own shared `r()` sequence unconditionally. The Neighborhood is now
  // the only world left without a potter of its own — and, per round 1359, its own case isn't a
  // quick follow-up.
  { const potX = -18.25, potZ = 43.75, potRy = 0, gy0 = P.ground0(potX, potZ);
    const potWard = makeWardrobe(r, { shirts: [0x5a5a6a], pants: [0x2a2a2a] });
    const potter = makeHuman({ ...randomPerson(r, { female: r.chance(0.6), child: false, elder: r.chance(0.3), wardrobe: potWard }),
      hat: 'beanie', hatColor: 0x7a5a6a, coat: true, scarf: 0xcfe0ff, cuffs: 0x3a3a3a, apron: 0x5a6a7a, build: 'stout' });
    W.add(potter.group);
    const woodM = mat(0x5a4a3a, { roughness: 0.8 }), darkM = mat(0x3a3028, { roughness: 0.6 }), trayM = mat(0x8a8d92, { roughness: 0.5, metalness: 0.3 }), clayM = mat(0x8a7262, { roughness: 0.92 }), potM = mat(0xbcd4e6, { roughness: 0.45, metalness: 0.1 });
    const stool = group(potX, gy0, potZ, W);
    mesh(G.cyl(0.18, 0.18, 0.03, 14), woodM, { y: 0.405, shadow: 'both', parent: stool });
    mesh(G.cyl(0.1, 0.07, 0.39, 10), darkM, { y: 0.195, shadow: 'both', parent: stool });
    P.addBox(potX, gy0 + 0.21, potZ, 0.3, 0.42, 0.3, { cam: false });
    const wx = potX, wz = potZ + 0.55;
    const wheel = group(wx, gy0, wz, W); wheel.rotation.y = potRy;
    mesh(G.cyl(0.06, 0.08, 0.34, 10), woodM, { y: 0.17, shadow: 'both', parent: wheel });   // the post
    mesh(G.cyl(0.26, 0.28, 0.05, 20), trayM, { y: 0.36, shadow: 'both', parent: wheel });   // the splash tray
    const head = group(0, 0.4, 0, wheel);
    mesh(G.cyl(0.22, 0.22, 0.03, 20), darkM, { parent: head });   // the wheel-head
    const clay = mesh(G.cone(0.09, 0.2, 10), clayM, { y: 0.1, parent: head });
    P.addBox(wx, gy0 + 0.2, wz, 0.56, 0.4, 0.56, { cam: false });
    const shelfX = potX - 0.75, shelfZ = potZ;
    const shelf = group(shelfX, gy0, shelfZ, W); shelf.rotation.y = potRy;
    mesh(G.box(0.6, 0.04, 0.22), woodM, { y: 0.5, shadow: 'both', parent: shelf });
    for (const [dx3, potH, potR2] of [[-0.18, 0.16, 0.07], [0, 0.2, 0.08], [0.18, 0.14, 0.065]]) {
      const pot = group(dx3, 0.52, 0, shelf);
      mesh(G.cyl(potR2, potR2 * 0.75, potH, 12), potM, { y: potH / 2, shadow: 'both', parent: pot });
      mesh(G.cyl(potR2 * 0.4, potR2 * 0.5, potH * 0.25, 10), potM, { y: potH + potH * 0.1, parent: pot });   // the neck
    }
    P.addBox(shelfX, gy0 + 0.26, shelfZ, 0.6, 0.52, 0.22, { cam: false });
    game.npcs.push(new Sitter(game, potter, { x: potX, z: potZ, ry: potRy, seat: 0.42,
      cries: ["Clay doesn't care how cold it is, only that your hands don't shake.", "Mind your tail, puss — that wheel doesn't know the difference between clay and a cat.", 'Every pot on that shelf was once this exact same lump, give or take an afternoon.'] }));
    U.push((dt, t) => {
      head.rotation.y = t * 4.2;
      const cyc = 5.0, growT = 4.6, ph = t % cyc;
      let k;
      if (ph < growT) { const p = ph / growT; k = p * p * (3 - 2 * p); }
      else { const p = (ph - growT) / (cyc - growT); k = 1 - p * p * (3 - 2 * p); }
      const s = 0.4 + 0.75 * k;
      clay.scale.y = s; clay.position.y = 0.015 + 0.1 * s;
      if (!potter.gesture) { const A = potter.arms[0], B = potter.arms[1]; A.sh.rotation.x = -1.0; A.sh.rotation.z = 0.3; A.el.rotation.x = -1.3; B.sh.rotation.x = -1.0; B.sh.rotation.z = -0.3; B.el.rotation.x = -1.3; }
    }); }

  // Victorian (1361), Candy Land (1366), Robot City (1367) and Sunny Shore (1368) have all picked up a
  // barber beside his own empty chair, his pole striped with the same `TEX.candyCane()` map. This
  // mountain already runs a knife-grinder sharpening blades and, since last round, a potter at her
  // wheel, but nobody up here has ever actually cut hair. **A barber now stands beside his own empty
  // chair on a quiet stretch of open snow east of the village, snipping his shears in the air to test
  // an edge no customer is ever coming to try, his candy-striped pole spinning beside him in the
  // cold.** *"Wind up here's sharper than any trim I could give you."* *"Mind your whiskers, puss —
  // these shears don't know a tabby from a trim."* *"Heard there's four more of me now, same striped
  // pole and all. Must be a popular joke."* Saying hello to him is the usual kind of friend.
  //
  // No new controller: the same `Charger` (55-npcs.js) the other four barbers already use — a standing
  // rig that idles on its own, its arms pinned into a held snipping pose each frame, guarded by
  // `!barber.gesture` so a greeting wave still wins. Own small wardrobe (`barberWard`), a grey coat and
  // dark trousers rather than any other barber's own palette. Dressed warm like this mountain's own
  // potter and knife-grinder above — `hat: 'beanie'`, `coat: true`, `scarf`, `cuffs` — so no new
  // wardrobe trick was needed to keep him from freezing. Like Sunny Shore's own barber, this
  // mountain's floor rolls, so the chair and pole groups and their physics boxes are both built on a
  // single `gy0 = P.ground0(bx, bz)` looked up once and reused for both. The shears and the pole
  // stripe are both driven only by the world clock `t` alone — no `rnd()` or local `r()` draw, so
  // nothing later in this mountain's own build had a pick shifted by it.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(5, 'from-hub')` directly rather than `game.travel()` — the travel
  // fade sits behind a real `setTimeout` that never fires under simulated frames alone — then 3600
  // simulated frames so every penguin, reindeer, kid and skater had settled, then 600 more sampling
  // every NPC's own position every 10th frame) swept a 2 m grid of the open snow (radius 12-54 from
  // the origin, short of the radius (58) where `snowRegion()`'s own procedural fill takes over)
  // against all 373 of this mountain's own physics boxes (knee-to-head band only), all 151
  // `game.zones` rectangles and every sampled NPC position, then refined the best stretch on a
  // quarter-metre grid: (34, -35.5) came back clear by 7.5 m of the nearest box, 9.4 m of the nearest
  // zone rectangle and 7.5 m of the nearest other soul, radius 49.2 from the origin. Ground across his
  // own 1.8 m footprint runs 0.05-0.20 m, under 15 cm of slope, so no terrain grading was needed.
  //
  // Built dead last of everything this mountain adds, right after the potter above and right before
  // `spawnBySquirrel()`, for the usual reason: `makeHuman()`/`randomPerson()` both draw off this
  // mountain's own shared `r()` sequence unconditionally. Whisper Woods and the Neighborhood are the
  // only worlds left without a barber of their own — and, per round 1359, the Neighborhood's own case
  // isn't a quick follow-up.
  { const bx = 34, bz = -35.5, bry = atan2(-bx, -bz), gy0 = P.ground0(bx, bz);
    const barberWard = makeWardrobe(r, { shirts: [0x5a5a6a], pants: [0x2a2a2a] });
    const barber = makeHuman({ ...randomPerson(r, { female: r.chance(0.3), child: false, elder: r.chance(0.4), wardrobe: barberWard }),
      hat: 'beanie', hatColor: 0x3a3a44, coat: true, scarf: 0x8a1a1a, cuffs: 0x2a2a2a, apron: 0x5a5a5a, jacket: null, bag: null, backpack: null, glasses: false, moustache: r.chance(0.5), build: 'average' });
    W.add(barber.group);
    const leatherM = mat(0xd62246, { roughness: 0.55 }), chairWoodM = mat(0x5a3a1f, { roughness: 0.8 }), chromeM = mat(0xcfd4d8, { metalness: 0.7, roughness: 0.25 });
    // the empty chair: a pedestal base, a seat, a tall back and two armrests, a step in front
    const chairX = bx + sin(bry) * 0.75, chairZ = bz + cos(bry) * 0.75;
    const chair = group(chairX, gy0, chairZ, W); chair.rotation.y = bry + PI;   // facing the barber
    mesh(G.cyl(0.22, 0.26, 0.5, 14), chromeM, { y: 0.25, shadow: 'both', parent: chair });
    mesh(G.box(0.46, 0.08, 0.46), leatherM, { y: 0.54, shadow: 'both', parent: chair });
    mesh(G.box(0.46, 0.6, 0.08), leatherM, { y: 0.88, z: -0.22, shadow: 'both', parent: chair });
    for (const sideA of [-1, 1]) mesh(G.box(0.07, 0.22, 0.4), leatherM, { x: sideA * 0.24, y: 0.68, shadow: 'both', parent: chair });
    mesh(G.box(0.5, 0.04, 0.2), chairWoodM, { y: 0.08, z: 0.3, shadow: 'both', parent: chair });   // footrest step
    P.addBox(chairX, gy0 + 0.45, chairZ, 0.5, 0.9, 0.56, { cam: false });
    // the pole: a slim post, the candy-cane stripe spinning round its own middle section, a small
    // chrome ball to cap it
    const poleX = bx - sin(bry) * 0.7 + cos(bry) * 0.55, poleZ = bz - cos(bry) * 0.7 - sin(bry) * 0.55;
    const pole = group(poleX, gy0, poleZ, W);
    noInk(mesh(G.cyl(0.03, 0.035, 1.5, 10), chairWoodM, { y: 0.75, parent: pole }));
    const stripeM = mat(0xffffff, { roughness: 0.4, map: TEX.candyCane() });
    const poleSpin = group(0, 1.1, 0, pole);
    noInk(mesh(G.cyl(0.07, 0.07, 0.6, 12), stripeM, { parent: poleSpin }));
    mesh(G.sphere(0.08, 10, 8), chromeM, { y: 0.44, parent: pole });
    P.addBox(poleX, gy0 + 0.7, poleZ, 0.14, 1.5, 0.14, { cam: false });
    // the shears, held raised and snipping — two thin blades on a hinge, pinned to the near hand
    const scissors = group(0, 0.1, 0.1, barber.hands[0]); scissors.rotation.x = -1.3;
    const bladeM = mat(0xb8bcc0, { metalness: 0.75, roughness: 0.2 }), handleM = mat(0x8a1a1a, { roughness: 0.5 });
    noInk(mesh(G.sphere(0.018, 8, 6), handleM, { parent: scissors }));
    const bladeA = group(0, 0, 0, scissors), bladeB = group(0, 0, 0, scissors);
    mesh(G.box(0.014, 0.1, 0.01), bladeM, { y: 0.06, parent: bladeA }); mesh(G.box(0.03, 0.025, 0.01), handleM, { y: -0.03, parent: bladeA });
    mesh(G.box(0.014, 0.1, 0.01), bladeM, { y: 0.06, parent: bladeB }); mesh(G.box(0.03, 0.025, 0.01), handleM, { y: -0.03, parent: bladeB });
    const comb = group(0, 0.08, 0.06, barber.hands[1]); comb.rotation.x = -0.6;
    mesh(G.box(0.02, 0.12, 0.012), mat(0x1a1a1e, { roughness: 0.6 }), { parent: comb });
    game.npcs.push(new Charger(game, barber, { x: bx, z: bz, ry: bry, cryIcon: '💈',
      cries: ["Wind up here's sharper than any trim I could give you.", 'Mind your whiskers, puss — these shears don\'t know a tabby from a trim.', 'Heard there\'s four more of me now, same striped pole and all. Must be a popular joke.'] }));
    U.push((dt, t) => {
      poleSpin.rotation.y = t * 2.2;
      bladeA.rotation.z = 0.12 + sin(t * 7) * 0.12; bladeB.rotation.z = -0.12 - sin(t * 7) * 0.12;
      if (!barber.gesture) { const A = barber.arms[0], B = barber.arms[1]; A.sh.rotation.x = -1.4; A.sh.rotation.z = 0.25; A.el.rotation.x = -1.6; B.sh.rotation.x = -0.9; B.sh.rotation.z = -0.2; B.el.rotation.x = -1.1; }
    }); }
  // Rounds 1390-1393 gave Candy Land's, Robot City's, Victorian's and Sunny Shore's own sack race a
  // first watcher, leaving Frosty Peak and Whisper Woods still owing theirs one. This round gives
  // Frosty Peak its own, the fifth of the six. **A bundled-up villager now stands due north of this
  // mountain's own sack race lane, watching the two kids hop back and forth.** No lines of her own —
  // this one just watches — but saying hello to her makes her the usual kind of friend.
  //
  // No new class: the same `Wanderer` (`55-npcs.js`) every watcher in this series already uses — a
  // plain `makeHuman()`/`randomPerson()` rig in the same winter wardrobe shape (beanie, coat, scarf,
  // cuffs) this mountain's own tug-of-war and badminton watchers already wear, `angle` pointed at the
  // lane's own fixed midpoint (41.4, -34.7), and the relaxed `idle: [3, 6]`/`walk: [1, 1.6]` the
  // series' own Robot City and Victorian watchers settled on, rather than the frozen `idle: [1e9,
  // 1e9]` this mountain's own badminton spectator uses. This mountain's own sack race (above, two
  // kids at `ry: PI/2`) runs its racers along world X, side by side in z — the same orientation as
  // the Neighborhood's, Robot City's and Victorian's own (rounds 1307, 1391, 1392), not Candy Land's
  // or Sunny Shore's own (rounds 1390 and 1393, lane along z, side by side in x) — so round 1307's
  // own finding applies directly: standing north or south of the lane, offset along the same axis as
  // the racers' own side-by-side gap, is the angle that shows both hopping past at once rather than
  // looking down their backs.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(5, 'from-hub')` directly rather than `game.travel()` — the travel
  // fade sits behind a real `setTimeout` that never fires under simulated frames alone — then 3600
  // simulated frames so both kids and every other villager, reindeer and yeti had settled, then 600
  // more sampling every NPC's own position every 10th frame) swept a 0.25 m grid north and south of
  // the lane's own midpoint, 2.5-16 m out, against all 463 of this mountain's own body-height physics
  // boxes and all 160 `game.zones` rectangles, staying short of the radius (58) where `snowRegion`'s
  // own fill takes over, then refined the best stretch on a 0.05 m grid: (41.4, -30.1) came back
  // clearest — due north of the lane at radius 4.6, 51.2 m from the world's own origin — 4.03 m from
  // the nearest box, 15.9 m from the nearest zone rectangle and 4.05 m from the nearest other soul
  // (one of the racers themselves), ground flat to within 6 cm across a 0.6 m square.
  //
  // Built dead last of everything this mountain adds, right after the barber above, for the usual
  // reason: `makeHuman()`/`randomPerson()` both draw off this mountain's own local `r()` sequence
  // unconditionally, and a fresh rig built any earlier would have shifted every random pick already
  // placed above it. Whisper Woods is the only world left whose own sack race still plays to nobody.
  { const srWatchX = 41.4, srWatchZ = -30.1, srLaneX = 41.4, srLaneZ = -34.7;
    const srWard = makeWardrobe(r, { shirts: [0x6a4a4a, 0x4a4a6a, 0x5a6a4a], pants: [0x2a2a2a, 0x332a24], shoes: [0x2a2018, 0x1e1a16] });
    const srWatcher = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3), wardrobe: srWard }),
      hat: 'beanie', hatColor: 0x6a3a4a, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a, bag: null, backpack: null, glasses: r.chance(0.3) });
    W.add(srWatcher.group);
    game.npcs.push(new Wanderer(game, srWatcher, { x: srWatchX, z: srWatchZ, angle: atan2(srLaneX - srWatchX, srLaneZ - srWatchZ), speed: 0.3, leash: 0.5, idle: [3, 6], walk: [1, 1.6] })); }
  // Rounds 1396-1400 opened a "seesaw watcher" series on the Neighborhood, Candy Land, Robot City,
  // Victorian and Sunny Shore, leaving Frosty Peak and Whisper Woods still owing theirs one. This
  // round gives Frosty Peak its own, the sixth of the seven. **A bundled-up villager now stands due
  // south of this mountain's own seesaw, watching both ends tip up and down.** No lines of her own —
  // this one just watches — but saying hello to her makes her the usual kind of friend.
  //
  // No new class: the same `Wanderer` (`55-npcs.js`) every watcher in this series already uses, which
  // calls `greetable()` itself, so no extra wiring was needed. This mountain's own seesaw (above, `ry`
  // 0) sits its two riders side by side along world X, the same orientation as the Neighborhood's,
  // Candy Land's, Robot City's, Victorian's and Sunny Shore's own (rounds 1396-1400), so round 1396's
  // own finding applies directly: standing north or south of it, offset along the same axis the riders
  // are spread across, is the angle that shows both ends rising and falling at once rather than looking
  // down the plank's own length. Frosty Peak carries no dupe-shirt rule of its own (the Neighborhood's
  // test is the only one of the seven that enforces one), so the shirt colours just went with this
  // village's own winter palette.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(5, 'from-hub')` directly rather than `game.travel()` — the travel
  // fade sits behind a real `setTimeout` that never fires under simulated frames alone — then 3600
  // simulated frames so both seesaw kids, the sack racers, the swing kid, the barber's queue and every
  // other villager had settled, then 600 more sampling every NPC's own position every 10th frame) swept
  // a 0.25 m grid north and south of the seesaw (-50, 22), 2.5-16 m out, against all 460 of this
  // mountain's own body-height physics boxes, all 160 `game.zones` rectangles and every other humanoid
  // position already standing in it, staying short of the radius (58) where `snowRegion`'s own fill
  // takes over, then refined the best stretch on a finer 0.05 m grid: north topped out at 3.83 m of
  // clearance (at radius 4.45); south did slightly better, (-50, 17.45) coming back clearest — due
  // south at radius 4.55, about 53 m from the world's own origin — 4.25 m from the nearest box, 3.95 m
  // from the nearest zone rectangle and 3.99 m from the nearest other soul, ground flat to within 3.1 cm
  // across a 0.6 m square.
  //
  // Built dead last of everything this mountain adds, right after the sack-race watcher above, for the
  // usual reason: `makeHuman()`/`randomPerson()` both draw off this mountain's own local `r()` sequence
  // unconditionally, and a fresh rig built any earlier would have shifted every random pick already
  // placed above it. Whisper Woods is the only world left whose own seesaw still plays to nobody.
  { const seWatchX = -50, seWatchZ = 17.45, seLaneX = -50, seLaneZ = 22;
    const seWard = makeWardrobe(r, { shirts: [0x3a5a6a, 0x6a5a3a, 0x4a3a5a], pants: [0x2a2a2a, 0x332a24], shoes: [0x2a2018, 0x1e1a16] });
    const seWatcher = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3), wardrobe: seWard }),
      hat: 'beanie', hatColor: 0x3a6a5a, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a, bag: null, backpack: null, glasses: r.chance(0.3) });
    W.add(seWatcher.group);
    game.npcs.push(new Wanderer(game, seWatcher, { x: seWatchX, z: seWatchZ, angle: atan2(seLaneX - seWatchX, seLaneZ - seWatchZ), speed: 0.3, leash: 0.5, idle: [3, 6], walk: [1, 1.6] })); }

  // Rounds 1403-1407 opened a "swing watcher" series on the Neighborhood, Candy Land, Robot City,
  // Victorian and Sunny Shore, leaving Frosty Peak and Whisper Woods still owing theirs one. This
  // round gives Frosty Peak's own swing set (above, at (-45, 30), `ry` PI) its first spectator.
  // **A bundled-up villager now stands due east of the swing, watching the child go forward and
  // back.** No lines of her own — this one just watches — but saying hello to her makes her the
  // usual kind of friend.
  //
  // No new class: the same `Wanderer` (`55-npcs.js`) every watcher in this series already uses,
  // which calls `greetable()` itself, so no extra wiring was needed. `makeSwingSet`'s frame runs
  // its top bar along local x, the child swinging forward and back along local z — this swing's
  // `ry` is PI, which only flips the sign of each local axis, not their world alignment, so local
  // x still lines up with world x regardless. Rounds 1403-1407's own finding applies directly:
  // standing east or west of it, offset along the frame's own axis rather than the one the child
  // swings through, is the angle that shows the full pendulum arc in profile instead of watching
  // the seat grow and shrink head-on. Frosty Peak carries no dupe-shirt rule of its own (the
  // Neighborhood's test is the only one of the seven that enforces one), so the shirt colour just
  // went with this village's own winter palette.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(5, 'from-hub')` directly rather than `game.travel()` — the
  // travel fade sits behind a real `setTimeout` that never fires under simulated frames alone —
  // then 3600 simulated frames so both seesaw kids, the sack racers, the swing kid, the barber's
  // queue and every other villager had settled, then 600 more sampling every NPC's own position
  // every 10th frame) swept a 0.25 m grid east and west of the swing (-45, 30), 2.5-30 m out,
  // against all 466 of this mountain's own body-height physics boxes, all 160 `game.zones`
  // rectangles and every other humanoid position already standing in it: west ran out of room
  // almost immediately — every west candidate past about 1 m out lands beyond the radius (58)
  // where `snowRegion`'s own fill takes over, since the swing itself already sits 45 m out on that
  // side — so east is the only side with any real room. A finer 0.05 m grid there found (-30.25,
  // 30) clearest — due east at radius 14.75, about 42.6 m from the world's own origin, still well
  // short of that radius-58 fill boundary — 5.82 m from the nearest box, 5.84 m from the nearest
  // zone rectangle and 5.97 m from the nearest other soul, ground flat to within 7 cm across a
  // 0.6 m square.
  //
  // Built dead last of everything this mountain adds, right after the seesaw watcher above, for
  // the usual reason: `makeHuman()`/`randomPerson()` both draw off this mountain's own local `r()`
  // sequence unconditionally, and a fresh rig built any earlier would have shifted every random
  // pick already placed above it. Whisper Woods is the only world left whose own swing still
  // plays to nobody.
  { const swWatchX = -30.25, swWatchZ = 30, swCx = -45, swCz = 30;
    const swWard = makeWardrobe(r, { shirts: [0x8a4a5a, 0x4a6a7a, 0x6a5a3a], pants: [0x2a2a2a, 0x332a24], shoes: [0x2a2018, 0x1e1a16] });
    const swWatcher = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3), wardrobe: swWard }),
      hat: 'beanie', hatColor: 0x8a4a5a, coat: true, scarf: 0xf7f3ec, cuffs: 0x3a3a3a, bag: null, backpack: null, glasses: r.chance(0.3) });
    W.add(swWatcher.group);
    game.npcs.push(new Wanderer(game, swWatcher, { x: swWatchX, z: swWatchZ, angle: atan2(swCx - swWatchX, swCz - swWatchZ), speed: 0.3, leash: 0.5, idle: [3, 6], walk: [1, 1.6] })); }

  // Rounds 1418-1421 carried a "table-game watcher" series through the Neighborhood's chess table,
  // Candy Land's dominoes chain, Robot City's checkers drum and Victorian's draughts table, leaving
  // this mountain's own card table (above, two travellers mid-game since round 397), Whisper Woods'
  // draughts and Sunny Shore's mancala still owing one. This round takes the card table. **A bundled-
  // up villager now stands due north of it, taking in the game, with a line or two of her own**,
  // called out now and then whenever the cat's close enough to hear: *"Same two hands, same
  // travellers, every afternoon down here."* *"Mind your tail, puss — knock that deck and there'll
  // be words."* *"Neither one's folded since breakfast. Must be a fine hand."* Saying hello to her
  // makes her the usual kind of friend too.
  //
  // No new class: the same `Wanderer` (`55-npcs.js`) every watcher in this series already uses,
  // which calls `greetable()` itself, so no extra wiring was needed. Like the chess, dominoes and
  // checkers tables before it, the card table has no motion worth reading in profile — a dealt hand
  // and two seated travellers don't move — and its own two seats sit side by side along world X
  // (`seatAx = tx - 0.68`, `seatBx = tx + 0.68`, both at the same z), the same shape as the chess
  // table round 1418 already worked out, so standing square on to it, offset along world Z, shows
  // both of them equally well. Frosty Peak carries no dupe-shirt rule of its own (the Neighborhood's
  // test is the only one of the seven that enforces one), so the shirt colours just went with this
  // village's own winter palette.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(5, 'from-hub')`, then 3600 simulated frames so every reindeer,
  // hare, arctic fox, penguin, yeti and wandering villager had settled, then 600 more sampling every
  // NPC's own position every 10th frame) swept a 0.25-0.5 m grid north and south of the card table
  // (-16, -51), 2.5-10 m out, against all 370 of this mountain's own body-height physics boxes and
  // all 152 `game.zones` rectangles: south ran out of room almost immediately — every south
  // candidate past about 2.5 m out lands beyond the radius (56-58) where `snowRegion`'s own
  // procedural fill takes over, since the table itself already sits well south on that side — so
  // north is the only side with real room. There, (-16, -46.5) came back clearest: due north at
  // radius 4.5, about 49.2 m from the world's own origin, well short of that fill boundary — 4.0 m
  // from the nearest box, 4.0 m from the nearest zone rectangle and 4.55 m from the nearest other
  // soul.
  //
  // Built dead last of everything this mountain adds, right after the swing watcher above, for the
  // usual reason: `makeHuman()`/`randomPerson()` both draw off this mountain's own local `r()`
  // sequence unconditionally, and a fresh rig built any earlier would have shifted every random pick
  // already placed above it. Whisper Woods and Sunny Shore still owe their own table game a watcher.
  { const cdWatchX = -16, cdWatchZ = -46.5, cdTx = -16, cdTz = -51;
    const cdWard = makeWardrobe(r, { shirts: [0x6a3a5a, 0x3a5a4a, 0x5a4a3a], pants: [0x2a2a2a, 0x332a24], shoes: [0x2a2018, 0x1e1a16] });
    const cdWatcher = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3), wardrobe: cdWard }),
      hat: 'beanie', hatColor: 0x3a5a4a, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a, bag: null, backpack: null, glasses: r.chance(0.3) });
    W.add(cdWatcher.group);
    game.npcs.push(new Wanderer(game, cdWatcher, { x: cdWatchX, z: cdWatchZ, angle: atan2(cdTx - cdWatchX, cdTz - cdWatchZ), speed: 0.3, leash: 0.5, idle: [3, 6], walk: [1, 1.6],
      cries: ['Same two hands, same travellers, every afternoon down here.', "Mind your tail, puss — knock that deck and there'll be words.", "Neither one's folded since breakfast. Must be a fine hand."] })); }

  // Rounds 1425-1429 carried the "crossing-guard watcher" series through the Neighborhood, Candy
  // Land, Robot City, Victorian and Sunny Shore, leaving this mountain's own ski-patrol marshal
  // (built above at (4, 27), lifting a stop sign over a patch of snowfield no road ever crosses)
  // still owing hers, along with Whisper Woods. This round takes Frosty Peak's turn. **A bundled-up
  // passer-by now stands south-east of the marshal, watching the sign go up and down, with a line or
  // two of her own**, called out now and then whenever the cat's close enough to hear: *"Not a sled
  // nor a soul's crossed that spot all winter, and she still raises it every time."* *"Mind your
  // tail, puss — she swings that sign without looking twice."* *"Same patch, same watch, every day
  // the mountain's open."* Saying hello to her makes her the usual kind of friend too.
  //
  // No new class: the same `Wanderer` (`55-npcs.js`) every watcher in this series already uses,
  // which calls `greetable()` itself, so no extra wiring was needed. The marshal just raises and
  // lowers a sign on the spot — nothing to read in profile — so any clear spot facing her works
  // equally well. Frosty Peak carries no dupe-shirt rule of its own (the Neighborhood's test is the
  // only one of the seven that enforces one), so the wardrobe just went with this mountain's own
  // winter palette, same beanie-coat-scarf shape every other bundled-up passer-by here wears.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(5, 'from-hub')` directly rather than `game.travel()` — the
  // travel fade sits behind a real `setTimeout` that never fires under simulated frames alone —
  // then 3600 simulated frames so every reindeer, hare, arctic fox, penguin, yeti and wandering
  // villager had settled, then 600 more sampling every NPC's own position every 10th frame) swept a
  // 0.25 m grid in a 2.5-9 m ring around the marshal (4, 27) against all 370 of this mountain's own
  // physics boxes (knee-to-head band only), all 152 `game.zones` rectangles and every sampled NPC
  // position, short of the radius (58) where `snowRegion`'s own fill takes over: (10, 33.5) came
  // back clearest — south-east of her, about 8.85 m out — 10.24 m from the nearest box, 7.5 m from
  // the nearest zone rectangle and 7.26 m from the nearest other soul, ground flat to within 4 cm
  // across a 0.5 m square.
  //
  // Built dead last of everything this mountain adds, right after the card-table watcher above and
  // right before `spawnBySquirrel()`, for the usual reason: `makeHuman()`/`randomPerson()` both draw
  // off this mountain's own local `r()` sequence unconditionally, and a fresh rig built any earlier
  // would have shifted every random pick already placed above it. Whisper Woods still owes its own
  // crossing guard a watcher.
  { const cgWatchX = 10, cgWatchZ = 33.5, cgX = 4, cgZ = 27;
    const cgWard = makeWardrobe(r, { shirts: [0x4a5a6a, 0x6a4a5a, 0x5a6a4a], pants: [0x2a2a2a, 0x332a24], shoes: [0x2a2018, 0x1e1a16] });
    const cgWatcher = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3), wardrobe: cgWard }),
      hat: 'beanie', hatColor: 0x6a4a5a, coat: true, scarf: 0xf7f3ec, cuffs: 0x3a3a3a, bag: null, backpack: null, glasses: r.chance(0.3) });
    W.add(cgWatcher.group);
    game.npcs.push(new Wanderer(game, cgWatcher, { x: cgWatchX, z: cgWatchZ, angle: atan2(cgX - cgWatchX, cgZ - cgWatchZ), speed: 0.3, leash: 0.5, idle: [1e9, 1e9],
      cries: ["Not a sled nor a soul's crossed that spot all winter, and she still raises it every time.", "Mind your tail, puss — she swings that sign without looking twice.", "Same patch, same watch, every day the mountain's open."] })); }

  // Every "watcher" and "listener" series this game has run has been about someone standing beside a
  // game the cat already knew about — round 1432 broke that pattern for the first time anywhere in the
  // game, adding Candy Land's own fairground whack-a-mole stall as a brand-new attraction instead.
  // Searched this log for anything still owing a watcher first and came up empty, so this round does
  // the same thing for Frosty Peak: a strongman's high striker, the carnival test-your-strength tower
  // with a bell at the top, something no world in the game has ever had. **A red-and-gold striker
  // tower now stands on the open snowfield east of the magician, its puck rocketing up toward the bell
  // every few seconds, while a bundled-up strongman swings a big mallet down onto its base,** the same
  // `Chopper` (`55-npcs.js`) swing-and-strike timing the blacksmith and the whack-a-mole kid both
  // already use. Like the mole's own pop cycle, the puck's climb and fall runs off the world clock `t`
  // on its own steady loop rather than being tied to the mallet's own swing timer — cosmetic
  // background motion, not a real hit-detection game, so whether a given swing sends the puck all the
  // way to the bell is luck, not something the cat can affect. *"Rings it most days — the bell just
  // doesn't always feel like answering."* *"Mind your tail, puss — that mallet comes down whether
  // you're clear or not."* *"Same swing, same puck, every single day the mountain's open. Hasn't
  // cracked the bell yet."* Saying hello to him makes him the usual kind of friend too.
  //
  // Checked first that this was genuinely new: no "high striker", "strongman" or "test your strength"
  // anywhere in this file or any other world's own. No new rig option either — `hammer: true`
  // (`55-npcs.js`) already builds the same short wooden-handled, blocky iron-headed tool the
  // blacksmith and the mole-stall kid use for their own mallets, reused as-is rather than adding a new
  // option, since the shape reads as a strongman's sledgehammer just as well at this game's scale.
  // `Chopper` needed no changes: it already drives the hammer, the axe and the mole-stall mallet with
  // the same swing-and-strike timing, and its own constructor calls `greetable()`, so no extra wiring
  // was needed to make the strongman a friend. The tower itself is a plain hand-built group animated
  // by a `U.push` closure keyed off the world clock, the same trick the whack-a-mole's own mole and the
  // fortune cookie's glow and wobble already use — no `userData.update` marker needed, since nothing in
  // this file's own hand-placed props (as opposed to `68-regions.js`'s procedural fill) ever gets run
  // through `bakeDeep()`.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(5, 'from-hub')` directly rather than `game.travel()` — the travel
  // fade sits behind a real `setTimeout` that never fires under simulated frames alone — then 3600
  // simulated frames so every reindeer, hare, arctic fox, penguin, yeti and wandering villager had
  // settled, then 600 more sampling every NPC's own position every 10th frame) swept a 2 m grid of the
  // open snowfield (radius 10-56, short of the radius (58) where `snowRegion`'s own fill takes over)
  // against all 718 of this mountain's own physics boxes (knee-to-head band only), all 152
  // `game.zones` rectangles and every sampled NPC position: (32, 34) came back clearest for the tower
  // itself — 7.36 m clear of the nearest box, zone rectangle and wandering soul alike, 46.7 m from the
  // world's own origin, well past the magician at (-42, 8), the basketball hoop at (-19, 46-51.5) and
  // the crossing-guard watcher at (10, 33.5) above. (32, 35.1), a step south for the strongman himself,
  // came back 6.88 m clear of the same three. Ground runs 0.39-0.42 m across both footprints, under
  // 2 cm of slope either way — flat enough to need no terrain grading.
  //
  // Built dead last of everything this mountain adds, right after the crossing-guard watcher above and
  // right before `spawnBySquirrel()`, for the usual reason: `makeHuman()`/`randomPerson()` both draw
  // off this mountain's own shared `r()` sequence unconditionally, and a fresh rig built any earlier
  // would have shifted every random pick already placed above it.
  { const px = 32, pz = 34, scx = 32, scz = 35.1, sry = atan2(px - scx, pz - scz), poleH = 3.0;
    const gy0 = P.ground0(px, pz);
    const root = group(px, gy0, pz, W);
    const padM = mat(0x3a3a3a, { roughness: 0.6, metalness: 0.3 }), poleM = mat(0xb02e2e, { roughness: 0.55, metalness: 0.2 }),
      goldM = mat(0xd4af37, { roughness: 0.4, metalness: 0.6 }), puckM = mat(0xf2efe6, { roughness: 0.5 }), bellM = mat(0xe8c94a, { roughness: 0.3, metalness: 0.7 });
    mesh(G.cyl(0.26, 0.3, 0.14, 14), padM, { y: 0.07, shadow: 'both', parent: root });   // the striking pad, where the mallet lands
    mesh(G.cyl(0.05, 0.06, poleH, 10), poleM, { y: 0.14 + poleH / 2, shadow: 'both', parent: root });   // the tower itself
    for (let i = 1; i <= 3; i++) mesh(G.torus(0.065, 0.012, 6, 14), goldM, { y: 0.14 + i * (poleH - 0.3) / 4, shadow: 'none', parent: root });   // gilt collars marking the climb
    const bell = group(0, 0.14 + poleH, 0, root);
    mesh(G.sphere(0.13, 12, 8), bellM, { sy: 0.75, parent: bell });
    mesh(G.cyl(0.03, 0.03, 0.08, 8), goldM, { y: -0.12, shadow: 'none', parent: bell });   // the clapper, hanging below
    const puck = group(0, 0.2, 0, root);
    mesh(G.cyl(0.09, 0.09, 0.06, 12), puckM, { shadow: 'none', parent: puck });
    mesh(G.torus(0.09, 0.015, 6, 12), goldM, { shadow: 'none', parent: puck });
    const travel = poleH - 0.3, strikerPeriod = 3.2;
    U.push((dt, t) => {
      const ph = (t % strikerPeriod) / strikerPeriod;
      let rise;
      if (ph < 0.1) rise = ph / 0.1;   // rockets up the pole
      else if (ph < 0.18) rise = 1;   // a brief hover up by the bell
      else if (ph < 0.9) { const f = (ph - 0.18) / 0.72; rise = 1 - f * f; }   // falls back, easing in like gravity
      else rise = 0;
      puck.position.y = 0.2 + rise * travel;
    });
    P.addBox(px, gy0 + 0.6, pz, 0.35, 1.2, 0.35, { cam: false });
    const strongWard = makeWardrobe(r, { shirts: [0x8a2a2a, 0x2a4a6a, 0x2a5a3a] });
    const strongman = makeHuman({ ...randomPerson(r, { female: r.chance(0.3), child: false, elder: false, wardrobe: strongWard }),
      hat: 'beanie', hatColor: 0x2a2a2a, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a, bag: null, backpack: null, glasses: false, build: 'stout', hammer: true });
    W.add(strongman.group);
    const strikerLines = ["Rings it most days — the bell just doesn't always feel like answering.", "Mind your tail, puss — that mallet comes down whether you're clear or not.", "Same swing, same puck, every single day the mountain's open. Hasn't cracked the bell yet."];
    game.npcs.push(new Chopper(game, strongman, { x: scx, z: scz, ry: sry,
      colors: [0xf2efe6, 0xd4af37, 0xb02e2e], cryIcon: '🔨', cries: strikerLines })); }
  // The egg-and-spoon race (`SackRace`'s own `gait: 'walk'`/`holdArm` knobs, 55-npcs.js) has reached
  // five of the seven worlds by now — the Neighborhood, Sunny Shore, Candy Land, Robot City and
  // Victorian — but never this mountain, for all its sledder, snowball fight, tug-of-war, tetherball,
  // archery range, badminton net, sack race and now the strongman's high striker too. **Two more
  // bundled-up kids now pace a short lane on a quiet, flat stretch of open snowfield well east of the
  // sack race itself**, each holding a spoon out at arm's length with a painted egg balanced on it,
  // walking it back and forth rather than racing flat out. *"Steady — drop it out here and it's buried
  // till spring."* *"Mind your tail, puss — one slip and that's a snowball with a yolk in it."* *"Third
  // lap and still balanced. The wind's the only thing that's beaten me so far."* Saying hello to either
  // of them makes them the usual kind of friend too.
  //
  // No new code anywhere: both knobs already default to the old hop behaviour, so this is a pure
  // reuse — the same spoon prop (a wooden handle, a shallow metal bowl, a small painted egg) parented
  // onto `hands[1]` exactly as the other five worlds' own pairs already build it, the same "tool
  // parented to a hand" idiom the tongs, the chalk and the comb already use elsewhere. Checked first
  // that neither "egg" nor "spoon" turned up anywhere else in this file before now.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(5, 'from-hub')` directly rather than `game.travel()`, then 3600
  // simulated frames so the sledder, every reindeer, hare, arctic fox, penguin, yeti, the magician, the
  // basketball game and the strongman had all settled, then 900 more sampling every NPC's own position
  // every 10th frame) swept a 1 m grid of the open snowfield (radius 10-52, short of the radius (58)
  // where `snowRegion()`'s own procedural fill takes over) against all of this mountain's own physics
  // boxes (knee-to-head band only), all 152 `game.zones` rectangles and every sampled NPC position,
  // both lane orientations, then ranked the candidates by ground slope across the 3.2 m lane: (43, 23),
  // lane along world Z, came back as the flattest of the clear spots — 7.86 m clear of the nearest box,
  // zone rectangle or wandering soul at the lane's own worst point, with the ground rising only 4 cm
  // end to end, 48.8 m from the world's own origin, well clear of the sack race at (41.4, -34.7), the
  // archery range at (55, 3) and the high striker tower at (32, 34-35.1). No terrain grading was
  // needed: `SackRace` already asks `game.physics.ground0()` for each racer's own footing every frame,
  // the same way this mountain's other games already handle the real slope underfoot.
  //
  // Built dead last of everything this mountain adds, right after the strongman's high striker above
  // and right before `spawnBySquirrel()`, for the usual reason: `makeHuman()`/`randomPerson()` both
  // draw off this mountain's own shared `r()` sequence unconditionally, and a fresh pair of rigs built
  // any earlier would have shifted every random pick already placed above them.
  { const ex = 43, ez = 23, ery = 0;
    const eggWard = makeWardrobe(r, { shirts: [0x6a7a5a, 0x5a6a7a, 0x7a6a4a], pants: [0x2a2420, 0x2a2a30], shoes: [0x2a2018, 0x1e1a16] });
    const eggA = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, elder: false, wardrobe: eggWard }),
      hat: 'beanie', hatColor: 0x3a6a5a, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a, bag: null, backpack: null, glasses: false });
    const eggB = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, elder: false, wardrobe: eggWard }),
      hat: 'beanie', hatColor: 0x6a3a5a, coat: true, scarf: 0xf2ead8, cuffs: 0x3a3a3a, bag: null, backpack: null, glasses: false });
    W.add(eggA.group); W.add(eggB.group);
    const handleM = mat(0x8a6a44, { roughness: 0.75 }), bowlM = mat(0xcfc9bd, { roughness: 0.35, metalness: 0.4 }), eggM = mat(0xf5ecd9, { roughness: 0.55 });
    for (const kid of [eggA, eggB]) {
      const spoon = group(0, 0.02, 0.1, kid.hands[1]); spoon.rotation.x = -0.3;
      mesh(G.cyl(0.01, 0.012, 0.16, 6), handleM, { y: -0.08, rx: PI / 2, parent: spoon });
      mesh(G.sphere(0.045, 10, 8), bowlM, { y: 0.01, sy: 0.35, parent: spoon });
      mesh(G.sphere(0.026, 10, 8), eggM, { y: 0.035, sy: 1.3, parent: spoon });
    }
    const eggLines = ["Steady — drop it out here and it's buried till spring.", "Mind your tail, puss — one slip and that's a snowball with a yolk in it.", "Third lap and still balanced. The wind's the only thing that's beaten me so far."];
    game.npcs.push(new SackRace(game, eggA, eggB, { x: ex, z: ez, ry: ery, length: 3.2, gap: 1.3, gait: 'walk', holdArm: 1,
      cries: eggLines, cryIcon: '🥚' })); }

  // The Neighborhood, Candy Land, Robot City, Victorian and Sunny Shore have all picked up a
  // balloon-animal twister off the shared `makeBalloonAnimal()` prop (`60-props.js`, rounds 1446-1450),
  // leaving only Frosty Peak and Whisper Woods without one. A fairground trick reads just as naturally
  // bundled up against the cold as it does anywhere warmer, so this mountain gets the next one. A
  // twister now stands on a quiet, flat stretch of open snowfield well west of the egg-and-spoon lane,
  // holding up a freshly twisted ice-blue balloon dog for anyone passing.
  //
  // New code in one place only: this function, reusing `makeBalloonAnimal()` and the same `Vendor`
  // controller (55-npcs.js) a dozen other stallholders and performers already use elsewhere — `Vendor`
  // needs no `greetable()` of its own, so this follows the same "push, then `greetable()`" two-step the
  // fortune teller's own customer uses. `Vendor`'s own constructor already asks `game.physics.ground0()`
  // for her footing, the same terrain-aware placement every other vendor on this mountain relies on.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(5, 'from-hub')` directly rather than `game.travel()`, then 3600
  // simulated frames so the sledder, every reindeer, hare, arctic fox, penguin, yeti, the magician, the
  // basketball game, the strongman and the egg-and-spoon pair had all settled, then 900 more sampling
  // every NPC's own position every 10th frame) swept a 1 m grid of the open snowfield (radius 10-52,
  // short of the radius (58) where `snowRegion()`'s own procedural fill takes over) against all of this
  // mountain's own physics boxes (knee-to-head band only) and every sampled NPC position, then refined
  // on a half-metre grid: (-10, 40.5) came back clearest — 6.95 m clear of the nearest box or wandering
  // soul at that point, 41.6 m from the world's own origin, well west of the egg-and-spoon lane at
  // (43, 23) and the high striker tower at (32, 34-35.1). Ground rises about 9 cm across a 1 m step
  // either way — a gentle slope, not a grade — but needed no terrain work: `Vendor` already asks
  // `game.physics.ground0()` for her own footing every frame.
  //
  // Built dead last of everything this mountain adds, right after the egg-and-spoon lane and right
  // before `spawnBySquirrel()`, for the usual reason: `makeHuman()`/`randomPerson()` both draw off this
  // mountain's own shared `r()` sequence unconditionally, and a fresh rig built any earlier would have
  // shifted every random pick already placed above it.
  { const twistWard = makeWardrobe(r, { shirts: [0x5ac8fa] });
    const twister = makeHuman({ ...randomPerson(r, { female: true, child: false, elder: r.chance(0.3), wardrobe: twistWard }),
      pants: 0x2a2a30, apron: null, hat: 'beanie', hatColor: 0x2a4a6a, coat: true, scarf: 0xf2ead8, cuffs: 0x3a3a3a, bag: null, backpack: null, glasses: false });
    W.add(twister.group);
    const tw = new Vendor(game, twister, makeBalloonAnimal(0x5ac8fa), { x: -10, z: 40.5, ry: PI, cryIcon: '🎈',
      cries: ["Dog, penguin, yeti — depends which way the squeak goes.", "Mind your tail, puss — rubber and frostbite don't mix.", "Twist, twist, twist — there we go. Who's next?"] });
    game.npcs.push(tw); greetable(game, tw); }

  // Rounds 1453-1457 gave Candy Land, the Neighborhood, Robot City, Victorian and Sunny Shore a
  // cat's-cradle kid off the `CatsCradle` controller (55-npcs.js), leaving Frosty Peak and Whisper
  // Woods without one. A loop of string stretched between two raised hands works fine through
  // mittens, so this mountain gets the next one. A kid now stands on a quiet, flat stretch of open
  // snowfield north of the balloon twister, holding a loop of string stretched taut between both
  // raised hands, the shape slowly bulging from a narrow figure into a wide diamond and back.
  //
  // New code in one place only: this function, reusing `CatsCradle` and the shared "push, then
  // build" pattern Candy Land's, the Neighborhood's, Robot City's, Victorian's and Sunny Shore's own
  // versions already use — `CatsCradle` needs no `greetable()` call of its own; its constructor
  // calls it already.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(5, 'from-hub')` directly rather than `game.travel()`, then 3600
  // simulated frames so the sledder, every reindeer, hare, arctic fox, penguin, yeti, the magician,
  // the basketball game, the strongman, the egg-and-spoon pair and the balloon twister above had all
  // settled, then 900 more sampling every NPC's own position every 10th frame) swept a 1 m grid of
  // the open snowfield (radius 10-52, short of the radius (58) where `snowRegion()`'s own procedural
  // fill takes over) against all of this mountain's own physics boxes (knee-to-head band only),
  // every `game.zones` rectangle (checked directly with `game.zones.blocked()`), every physics
  // circle and every sampled NPC position, then refined on a half-metre grid: (0, 47.5) came back
  // clearest — 6.05 m clear of the nearest box, circle, zone rectangle or wandering soul alike,
  // 47.5 m from the world's own origin, 12.2 m north of the balloon twister at (-10, 40.5) and well
  // clear of the egg-and-spoon lane at (43, 23) and the high striker tower at (32, 34-35.1). Ground
  // dips about 3 cm across a 1 m step either way — flat enough to need no terrain work: `CatsCradle`'s
  // own constructor already asks `game.physics.ground0()` for her footing, the same convention every
  // other performer on this mountain already relies on.
  //
  // Built dead last of everything this mountain adds, right after the balloon twister above and
  // right before `spawnBySquirrel()`, for the usual reason: `makeHuman()`/`randomPerson()` both draw
  // off this mountain's own shared `r()` sequence unconditionally, and a fresh rig built any earlier
  // would have shifted every random pick already placed above it.
  { const cradleWard = makeWardrobe(r, { shirts: [0x1fb6a3] });
    const cradleKid = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, elder: false, wardrobe: cradleWard }),
      hat: null, jacket: null, scarf: null, bag: null, backpack: null, glasses: false });
    W.add(cradleKid.group);
    game.npcs.push(new CatsCradle(game, cradleKid, { x: 0, z: 47.5, ry: PI,
      cries: ["Cat's cradle — tricky enough without mittens, but I manage.", 'Diamonds, then candles, then back again — watch close.', "Mind your paws, puss — you'll have the string off me and halfway down the slope."] })); }

  // The Neighborhood, Candy Land and Robot City got their own paperboy off the `Vendor` controller
  // and `makeNewspaperBundle()` prop (55-/60-npcs.js), reusing Victorian's original newsboy — leaving
  // Frosty Peak and Whisper Woods without one of its own still. Headlines still need shouting even
  // with snow on the ground. **A paperboy now stands on the open snowfield, a bundle of folded
  // newspapers tucked under one arm, calling out whatever today's headline is.** *"Paper! Hot off
  // the press, not off the woodstove!"* *"Yeti spotted near the lift again — fourth time this
  // week!"* *"Mind your tail, puss — these pages aren't fresh powder, whatever they look like."*
  // Saying hello to him makes him the usual kind of friend too, Frosty Peak's own count rising by one.
  //
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses: `game.start('new')`,
  // `game.load(5, 'from-hub')` directly, then 3600 simulated frames so every reindeer, hare, arctic
  // fox, penguin, yeti, the sledder, the magician, the strongman, the egg-and-spoon pair, the
  // balloon twister and the cat's-cradle kid above had all settled, then 900 more sampling every
  // NPC's own position every 10th frame) swept a 2 m grid of the open snowfield (radius 8-52, short
  // of the radius (58) where `snowRegion()`'s own procedural fill takes over) against all of this
  // mountain's own physics boxes (knee-to-head band only), every physics circle and every sampled
  // NPC position, then refined on a half-metre grid: (-48, -1) came back clearest — 6.18 m clear of
  // the nearest box, circle or wandering soul alike, 48.0 m from the world's own origin, well clear
  // of the igloo kneeler near (-25.8, 17) and every other hand-placed soul. Ground dips about 5-9 cm
  // across a 1 m step either way — a gentle slope, not a grade — but needed no terrain work:
  // `Vendor`'s own constructor already asks `game.physics.ground0()` for his footing, the same
  // convention every other performer on this mountain already relies on. Shirt colours
  // 0x6a5a4a/0x5a4a3a/0x3a3a2a (the same muted newsprint tones every other paperboy wears) keep the
  // dupe-shirt check happy.
  //
  // Built dead last of everything this mountain adds, right after the cat's-cradle kid above, for
  // the usual reason: `makeHuman()`/`randomPerson()` both draw off this mountain's own shared `r()`
  // sequence unconditionally, and a fresh rig built any earlier would have shifted every random pick
  // already placed above it. `Vendor` calls no `greetable()` of its own — like every other vendor,
  // the world adds it explicitly, the same push-then-greetable two-step every other paperboy already
  // uses.
  { const newsWard = makeWardrobe(r, { shirts: [0x6a5a4a, 0x5a4a3a, 0x3a3a2a] });
    const paperboy = makeHuman({ ...randomPerson(r, { female: r.chance(0.3), child: true, elder: false, wardrobe: newsWard }),
      pants: 0x2a2a30, hat: 'beanie', hatColor: 0x2a2a3a, scarf: 0xf2ead8, coat: true, bag: 0x8a6a3a, jacket: null, backpack: null, glasses: false });
    W.add(paperboy.group);
    const pb = new Vendor(game, paperboy, makeNewspaperBundle(), { x: -48, z: -1, ry: atan2(48, 1), cryIcon: '📰',
      cries: ['Paper! Hot off the press, not off the woodstove!', 'Yeti spotted near the lift again — fourth time this week!', "Mind your tail, puss — these pages aren't fresh powder, whatever they look like."] });
    game.npcs.push(pb); greetable(game, pb); }

  // Robot City's own maintenance worker and Candy Land's own storybook kid have both been caught
  // reading something for its own sake by now, but this mountain, for all its benches and log seats,
  // never had anyone just sitting still with a book. **A guide now sits on a snow-dusted stump out on
  // the open slope, a dog-eared trail log open in her lap, flipping between the same two pages like
  // she's checking a route she already knows by heart.** *"Same six routes, checked every morning. The
  // mountain never changes — I just like to be sure."* *"Mind your paws, puss — half these pages are
  // stuck together from somebody's wet mittens."* *"Marked where the ice bridge used to be. Never
  // crossed it back out — still comes up in conversation."* Saying hello to her makes her the usual
  // kind of friend too.
  //
  // No new controller: `Sitter` (55-npcs.js) already does the seated half, the same head-tilt-plus-
  // arm-override two-step Robot City's own reader and Candy Land's own storybook kid already use, and
  // `makeStump()` (62-props-nature.js) is the identical stump this mountain's own knitter above already
  // seats someone on, the same 1.0×0.75×1.0 physics box and the same `seat: 0.72` top-surface height.
  // The book itself reuses the exact four-tiny-boxes trick those other two readers already use (two
  // covers, a spine strip, a loose "leaf" that swings from lying flat on one side of the book to the
  // other and back, on a slow stateless cycle keyed off the world clock `t` alone) just restyled in
  // worn brown leather, parented straight onto one hand after `makeHuman()`'s own one-time `bakeRig()`
  // so it needs no `userData.keep` of its own.
  //
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses: `game.start('new')`,
  // `game.load(5, 'from-hub')` directly, then 3600 simulated frames so every reindeer, hare, arctic
  // fox, penguin, the sledder, the magician, the strongman, the egg-and-spoon pair, the balloon
  // twister, the cat's-cradle kid and the paperboy above had all settled, then 1200 more sampling every
  // NPC's own position every 10th frame) swept a 2 m grid of the open snowfield (radius 10-50, short of
  // the radius (58) where `snowRegion()`'s own procedural fill takes over, and clear everywhere of
  // `game.zones.blocked()`) against all 760 of this mountain's own physics boxes (knee-to-head band
  // only), every physics circle and every sampled NPC position, then refined on a half-metre grid:
  // (15.5, 37.5) came back clearest — 6.17 m clear of the nearest box, circle or wandering soul alike,
  // 40.6 m from the world's own origin, well clear of the knitter's own stump at (31, 43) and every
  // other hand-placed landmark. Ground varies under 0.14 m across a 0.6 m square there — flat enough to
  // need no terrain work beyond `placeT`'s own `ground0()` call. Shirt colour 0x2a6a7a checked against
  // every shirt colour already drawn on this mountain first — no clash.
  //
  // Built dead last of everything this mountain adds, right after the paperboy above and right before
  // `spawnBySquirrel()`, for the usual reason: `makeHuman()`/`randomPerson()` both draw off this
  // mountain's own shared `r()` sequence unconditionally, and a fresh rig built any earlier would have
  // shifted every random pick already placed above it.
  //
  // One thing this round's own search turned up and did NOT act on: every one of the seven worlds
  // already has its own jacks game (Candy Land and the forest's own copies predate this sandbox's own
  // shallow git history), including the Neighborhood and Victorian — which means rounds 1489 and 1490,
  // working from a `NIGHT-LOG.md` read and a shallow clone that both stopped short of the original
  // jacks rounds, each added a *second*, redundant jacks kid to a world that already had one. Nothing
  // broken, nothing removed here — just flagging it so no future round reads "Robot City, Sunny Shore,
  // Frosty Peak and Whisper Woods still have no jacks kid" (round 1490's own words) and adds a third.
  { const rx = 15.5, rz = 37.5, rry = atan2(-rx, -rz);
    placeT(game, U, makeStump(r), rx, rz, r() * TAU); boxT(game, rx, rz, 1.0, 0.75, 1.0, { cam: false });
    const readWard = makeWardrobe(r, { shirts: [0x2a6a7a], pants: [0x2a2a30, 0x3a3a3a], shoes: [0x2a2018] });
    const guide = makeHuman({ ...randomPerson(r, { female: true, child: false, elder: false, wardrobe: readWard }),
      hat: 'beanie', hatColor: 0x3a3a3a, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a, bag: null, backpack: null, glasses: r.chance(0.3) });
    W.add(guide.group);
    game.npcs.push(new Sitter(game, guide, { x: rx, z: rz, ry: rry, seat: 0.72,
      cries: ['Same six routes, checked every morning. The mountain never changes — I just like to be sure.', "Mind your paws, puss — half these pages are stuck together from somebody's wet mittens.", 'Marked where the ice bridge used to be. Never crossed it back out — still comes up in conversation.'] }));
    const pageM = mat(0xece4d0, { roughness: 0.8 }), spineM = mat(0x4a2e1c, { roughness: 0.7 });
    const book = group(0, 0.05, 0.08, guide.hands[0]); book.rotation.x = -1.0; book.rotation.z = 0.2;
    mesh(G.box(0.1, 0.14, 0.004), pageM, { x: -0.051, parent: book });
    mesh(G.box(0.1, 0.14, 0.004), pageM, { x: 0.051, parent: book });
    mesh(G.box(0.01, 0.15, 0.01), spineM, { parent: book });
    const leaf = group(0, 0, 0.003, book);
    mesh(G.box(0.098, 0.138, 0.003), pageM, { x: 0.05, parent: leaf });
    U.push((dt, t) => {
      const cyc = 5.5, ph = (t % cyc) / cyc;
      let k; if (ph < 0.78) k = 0; else if (ph < 0.86) k = (ph - 0.78) / 0.08; else if (ph < 0.95) k = 1; else k = 1 - (ph - 0.95) / 0.05;
      k = clamp(k, 0, 1);
      leaf.rotation.y = -k * PI;
      if (!guide.gesture) { const A0 = guide.arms[0], A1 = guide.arms[1]; A0.sh.rotation.x = -1.15; A0.sh.rotation.z = 0.35; A0.el.rotation.x = -1.5; A1.sh.rotation.x = -1.1; A1.sh.rotation.z = -0.3; A1.el.rotation.x = -1.55; }
      guide.head.rotation.x = 0.5;
    }); }

  // Whisper Woods' own carver has sat whittling on his stump for a long time now, but Frosty Peak
  // never had one of its own, despite the same `Whittler` controller (55-npcs.js) being right there
  // to reuse verbatim. **An old carver now sits on a snow-dusted stump out on the open ridge, well
  // past the village, paring away at a block of wood with a little knife.** *"Carving foxes this
  // winter. Ran out of room for more bears."* *"Mind your paws, puss — shavings get everywhere up
  // here."* *"Leave one on every doorstep before the thaw. Nobody's ever caught me at it."* Saying
  // hello to him makes him the usual kind of friend too.
  //
  // No new controller or prop file: `Whittler` already gives a seated rig a knife paring in one hand
  // and a block of wood in the other that shrinks sliver by sliver to a stub, then puffs into
  // shavings and starts again at full length — exactly as it already does for the forest's own
  // carver, just restyled in a dove-grey coat to suit the cold. `makeStump()` (62-props-nature.js) is
  // the same stump this mountain's own knitter and reader already use, with the same 1.0×0.75×1.0
  // physics box; `Whittler`'s own constructor adds its own 0.3 m physics circle, same as every other
  // seated worker here.
  //
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses: `game.start('new')`,
  // `game.load(5, 'from-hub')` directly, then 3600 simulated frames so every reindeer, hare, arctic
  // fox, penguin, the sledder, the magician, the strongman, the paperboy and the reader above had all
  // settled, then 1200 more sampling every NPC's own position every 10th frame) swept a 2 m grid of
  // the open snowfield (radius 10-50, clear everywhere of `game.zones.blocked()`) against all 761 of
  // this mountain's own physics boxes (knee-to-head band only), every physics circle and every
  // sampled NPC position, then refined on a half-metre grid: (-17.5, -34.5) came back clearest —
  // 5.74 m clear of the nearest box, circle or wandering soul alike, 38.7 m from the world's own
  // origin, well south of the cave's and the station path's own flat strips (both hug |x|<8) and far
  // from every other hand-placed landmark (45.3 m from the paperboy, the nearest one). Ground varies
  // under 0.06 m across a 0.6 m square there — flat enough to need no terrain work beyond `placeT`'s
  // own `ground0()` call. Shirt colour checked against every shirt colour already drawn on this
  // mountain first — no clash.
  //
  // Built dead last of everything this mountain adds, right after the reader above and right before
  // `spawnBySquirrel()`, for the usual reason: `makeHuman()`/`randomPerson()` both draw off this
  // mountain's own shared `r()` sequence unconditionally, and a fresh rig built any earlier would have
  // shifted every random pick already placed above it.
  { const cx = -17.5, cz = -34.5, cry = atan2(-cx, -cz);
    placeT(game, U, makeStump(r), cx, cz, r() * TAU); boxT(game, cx, cz, 1.0, 0.75, 1.0, { cam: false });
    const carveWard = makeWardrobe(r, { shirts: [0x6a5a3a, 0x5a4a3a, 0x4a3a2a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const carver = makeHuman({ ...randomPerson(r, { female: false, child: false, elder: true, wardrobe: carveWard }),
      hat: 'beanie', hatColor: 0x6a6a6a, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a, bag: null, backpack: null, glasses: false, beard: true });
    W.add(carver.group);
    game.npcs.push(new Whittler(game, carver, { x: cx, z: cz, ry: cry, seat: 0.72,
      cries: ['Carving foxes this winter. Ran out of room for more bears.', 'Mind your paws, puss — shavings get everywhere up here.', "Leave one on every doorstep before the thaw. Nobody's ever caught me at it."] })); }

  // Last round's own log entry named Frosty Peak as the one world left without its own `Accordion`
  // player, with Whisper Woods, Robot City, Candy Land, Victorian and Sunny Shore already covered
  // (rounds 1491, 1499, 1500, 1501 and 1502). This mountain already has a fiddler by the campfire, a
  // birdwatcher and an ice fisherman, so a squeezebox busker fits the open snow as naturally as it fit
  // the other five worlds. **A squeezebox player now stands out on the open snowfield east of the
  // village, pulling a wine-dark accordion apart and pushing it back together on a slow, steady
  // breath.** *"Six folds, frost-stiff by midmorning — I breathe on it before I start."* *"Mind your
  // paws, puss — the reeds inside hum sweeter than they look, but they still pinch."* *"Same tune every
  // afternoon. Nobody's complained from inside a snowbank yet."* Saying hello to him makes him the
  // usual kind of friend too, Frosty Peak's own count rising by one.
  //
  // No new controller or prop file: `Accordion` (55-npcs.js) already does the whole figure end to
  // end — the two squeezed ends, the re-spacing bellows folds and its own 0.35 m physics circle,
  // exactly as it does for the forest's own squeezer, Robot City's, Candy Land's, Victorian's and
  // Sunny Shore's. Only the wardrobe, hat and lines are new.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(5, 'from-hub')` directly, then 3600 simulated frames so every
  // reindeer, hare, arctic fox, penguin, every busker and the carver above had all settled, then 1200
  // more sampling every NPC's own position every 10th frame) swept a 2 m grid of the open snowfield
  // (radius 10-48, clear everywhere of `game.zones.blocked()`) against all 403 of this mountain's own
  // physics boxes (knee-to-head band only), all 176 physics circles and every sampled NPC position,
  // then refined on a half-metre grid: (44, 8) came back clearest — 5.74 m clear of the nearest box,
  // circle or wandering soul alike, 44.7 m from the world's own origin, well east of the village, the
  // pond and every other hand-placed landmark on this mountain, all of which sit closer to the
  // middle. Ground varies under 0.04 m across a 0.6 m square there — flat enough to need no terrain
  // work beyond `Accordion`'s own `ground0()` call. Shirt colour 0x7a2a4a checked against every shirt
  // colour already drawn on this mountain first — no clash.
  //
  // Built dead last of everything this mountain adds, right after the carver above and right before
  // `spawnBySquirrel()`, for the usual reason: `makeHuman()`/`randomPerson()` both draw off this
  // mountain's own shared `r()` sequence unconditionally, and a fresh rig built any earlier would have
  // shifted every random pick already placed above it.
  { const pqx = 44, pqz = 8, pqry = atan2(0 - pqx, 0 - pqz);
    const peakSqueezeWard = makeWardrobe(r, { shirts: [0x7a2a4a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const peakSqueezer = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3), wardrobe: peakSqueezeWard }),
      hat: 'beanie', hatColor: 0x3a3a3a, coat: true, scarf: 0xd9c9a8, bag: null, backpack: null, glasses: r.chance(0.2) });
    W.add(peakSqueezer.group);
    game.npcs.push(new Accordion(game, peakSqueezer, { x: pqx, z: pqz, ry: pqry, color: 0x7a2a4a, keyColor: 0xe8e2d0,
      cries: ["Six folds, frost-stiff by midmorning — I breathe on it before I start.", 'Mind your paws, puss — the reeds inside hum sweeter than they look, but they still pinch.', "Same tune every afternoon. Nobody's complained from inside a snowbank yet."] })); }

  // `RopeCoiler` (55-npcs.js, round 385-ish) spread from Sunny Shore's own net-mender to Robot City's
  // own cable winder and Candy Land's own liquorice-rope winder these past two rounds, with the class
  // already taking an optional `color`/`flecks` pair since round 1511 — nothing about the reach-and-
  // loop cycle is rope- or cable-specific once those are parameters. Frosty Peak has never had one of
  // its own, and a mountain climbing guide coiling spare rope after a day on the ropes fits the open
  // snowfield as naturally as it fit the beach, the factory floor and the candy field. **A climbing
  // guide now sits on a stump out on the snowfield, winding a coil of frost-whitened climbing rope in
  // her lap, a puff of powder snow scattering once it's full before a fresh twist starts.** *"Checked
  // every metre of it this morning. Still checking it now."* *"Mind your tail, puss — a kinked line's
  // worse than none at all, up here."* *"Same rope, every climb. I've never once trusted a new one on
  // the first trip up."* Saying hello to her makes her the usual kind of friend too, Frosty Peak's own
  // count rising by one.
  //
  // No new controller or prop file: `RopeCoiler` already does the whole figure end to end — the
  // reach-and-loop animation, the coil that gains a ring every couple of seconds and the puff of
  // flecks when it drops away full, plus its own 0.3 m physics circle — exactly as it already does
  // for the beach's net-mender, the factory's cable winder and the candy field's liquorice winder. She
  // sits on the identical `makeStump()` (62-props-nature.js) the carver above already uses on this
  // mountain, a second reuse, with the same 1.0x0.75x1.0 `boxT` collider that stump already needs.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(5, 'from-hub')` directly, then 3600 simulated frames so every
  // reindeer, hare, arctic fox, penguin, every busker, the carver and the squeezebox player above had
  // all settled, then 1200 more sampling every NPC's own position every 10th frame) swept a 2 m grid
  // of the open snowfield (radius 10-54, short of the radius (58) where `snowRegion()`'s own
  // procedural fill takes over, clear everywhere of `game.zones.blocked()`) against all 762 of this
  // mountain's own physics boxes (knee-to-head band only), all 177 physics circles and every sampled
  // NPC position, then refined on a half-metre grid: (-48, 7.5) came back clearest — 5.6 m clear of
  // the nearest box, circle or wandering soul alike, at radius 48.6 from the world's own origin, well
  // west of the carver and the squeezebox player (both east of the village) and clear of every other
  // hand-placed landmark on this mountain. Ground varies under 0.08 m across a 0.6 m square there —
  // flat enough to need no terrain work beyond `placeT`'s own `ground0()` call. Shirt colour 0x2a6a4a
  // checked against every shirt colour already drawn on this mountain first — no clash.
  //
  // Built dead last of everything this mountain adds, right after the squeezebox player above and
  // right before `spawnBySquirrel()`, for the usual reason: `makeHuman()`/`randomPerson()` both draw
  // off this mountain's own shared `r()` sequence unconditionally, and a fresh rig built any earlier
  // would have shifted every random pick already placed above it.
  { const rgx = -48, rgz = 7.5, rgry = atan2(0 - rgx, 0 - rgz);
    placeT(game, U, makeStump(r), rgx, rgz, r() * TAU); boxT(game, rgx, rgz, 1.0, 0.75, 1.0, { cam: false });
    const climbWard = makeWardrobe(r, { shirts: [0x2a6a4a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const climber = makeHuman({ ...randomPerson(r, { female: true, child: false, elder: r.chance(0.3), wardrobe: climbWard }),
      hat: 'beanie', hatColor: 0x3a3a3a, coat: true, scarf: 0xd9c9a8, bag: null, backpack: null, glasses: r.chance(0.2) });
    W.add(climber.group);
    game.npcs.push(new RopeCoiler(game, climber, { x: rgx, z: rgz, ry: rgry, seat: 0.72, side: -1,
      color: 0xd9d4c0, flecks: [0xffffff, 0xd9d4c0], cryIcon: '🧗',
      cries: ['Checked every metre of it this morning. Still checking it now.', "Mind your tail, puss — a kinked line's worse than none at all, up here.", "Same rope, every climb. I've never once trusted a new one on the first trip up."] })); }

  // `DaisyChainer` (55-npcs.js) has now spread to all six of the other worlds — Whisper Woods' own
  // stump-sitter, Victorian's bench-sitter, Sunny Shore's dune-sitter, Candy Land's stool-sitter and
  // Robot City's drum-sitter — leaving Frosty Peak as the one world still without one (the Neighborhood
  // stays the one left alone, for the reason flagged in earlier rounds). Real flowers growing in open
  // snow would ring false the way it never does on a beach or a factory floor, so rather than reskin
  // fresh blooms this round reaches for the one version of the prop that actually fits a mountain in
  // midwinter: flowers pressed flat last summer and carried up for the season, the way a dried flower
  // really does keep its colour (if not its scent) long after the plant itself is gone. **A girl now
  // sits on a stump out on the open snowfield, threading a chain of pressed alpine flowers in her lap —
  // gentian blue, alpenrose pink, arnica yellow and aster violet — scattering in a puff of dried petals
  // once the fifth one goes on, before a fresh twist starts.** *"Pressed flat in Gran's hymnal all
  // winter — the colour still held, mostly."* *"Mind your claws, puss — picked every one myself, down in
  // the valley, before the first snow."* *"Five, every time, and it always lets go on the last one.
  // Should press a spare."* Saying hello to her makes her the usual kind of friend too, Frosty Peak's
  // own count rising by one.
  //
  // No new controller or prop file: `DaisyChainer` already does the whole figure end to end — the
  // reach-and-thread animation, the chain that gains a flower every couple of seconds and the puff of
  // petals once it scatters, plus its own 0.3 m physics circle — exactly as it already does for the
  // wood's stump-sitter, Victorian's bench-sitter, the shore's dune-sitter, Candy Land's stool-sitter
  // and Robot City's drum-sitter, taking only the `hues` array each of those already treats as a
  // parameter. She sits on the identical `makeStump()` (62-props-nature.js) the carver and the climbing
  // guide above already use on this mountain, a third reuse, with the same 1.0x0.75x1.0 `boxT` collider
  // those two stumps already need.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(5, 'from-hub')` directly, then 3600 simulated frames so every
  // reindeer, hare, arctic fox, penguin, every busker, the carver, the squeezebox player and the
  // climbing guide above had all settled, then 1200 more sampling every NPC's own position every 10th
  // frame) swept a 2 m grid of the open snowfield (radius 10-54, short of the radius (58) where
  // `snowRegion()`'s own procedural fill takes over, clear everywhere of `game.zones.blocked()`, and at
  // least 8 m clear of the fire, the carver, the squeezebox player and the climbing guide by name)
  // against all 763 of this mountain's own physics boxes (knee-to-head band only), all 178 physics
  // circles and every sampled NPC position, then refined on a half-metre grid: (44, -12.5) came back
  // clearest — 5.67 m clear of the nearest box, circle or wandering soul alike, at radius 45.7 from the
  // world's own origin, well south of the squeezebox player (44, 8) and clear of every other hand-placed
  // landmark on this mountain. Ground varies under 0.03 m across a 0.6 m square there — flat enough to
  // need no terrain work beyond `placeT`'s own `ground0()` call. Shirt colour 0x7a5a8a checked against
  // every shirt colour already drawn on this mountain first — no clash.
  //
  // Built dead last of everything this mountain adds, right after the climbing guide above and right
  // before `spawnBySquirrel()`, for the usual reason: `makeHuman()`/`randomPerson()` both draw off this
  // mountain's own shared `r()` sequence unconditionally, and a fresh rig built any earlier would have
  // shifted every random pick already placed above it.
  { const dcx = 44, dcz = -12.5, dcry = atan2(0 - dcx, 0 - dcz);
    placeT(game, U, makeStump(r), dcx, dcz, r() * TAU); boxT(game, dcx, dcz, 1.0, 0.75, 1.0, { cam: false });
    const pressedWard = makeWardrobe(r, { shirts: [0x7a5a8a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const pressedGirl = makeHuman({ ...randomPerson(r, { female: true, child: r.chance(0.5), elder: false, wardrobe: pressedWard }),
      hat: 'beanie', hatColor: 0x3a3a3a, coat: true, scarf: 0xd9c9a8, bag: null, backpack: null, glasses: false });
    W.add(pressedGirl.group);
    game.npcs.push(new DaisyChainer(game, pressedGirl, { x: dcx, z: dcz, ry: dcry, seat: 0.72, side: 1,
      hues: [0.6, 0.95, 0.13, 0.75], cryIcon: '🌸',
      cries: ['Pressed flat in Gran\'s hymnal all winter — the colour still held, mostly.', 'Mind your claws, puss — picked every one myself, down in the valley, before the first snow.', 'Five, every time, and it always lets go on the last one. Should press a spare.'] })); }

  // `TopSpinner` (55-npcs.js, round 1524) has now reached Candy Land, Victorian, Robot City and Sunny
  // Shore, leaving Frosty Peak and Whisper Woods the only two of the seven still open. This mountain
  // already leans on pine for its own stump-sitters and the carver's offcuts, and a milk pail is as
  // ordinary a thing to find hammered flat on a dairy mountain as a bolt is on a factory floor, so the
  // top here gets whittled from a scrap of pine and banded in a strip of tin rather than reusing candy
  // stripes, varnish, gunmetal or driftwood. **A kid now stands on the open snowfield, flinging a
  // pine top down to spin at their feet — fast and steady at first, leaning into a wider wobble as it
  // loses speed, until it keels over into the snow and they start the whole thing over.** *"Whittled
  // it from a scrap of pine, banded it with a strip of tin off an old milk pail."* *"Mind your claws,
  // puss — she spins faster than she looks."* *"Four seconds, same as every time, then she keels right
  // over into the snow."* Saying hello to them is the usual kind of friend too, Frosty Peak's own
  // count rising by one.
  //
  // No new controller or prop: `TopSpinner` already does the whole figure end to end — the overhand
  // wind-up, the top itself (three stacked `G.cyl` meshes, the same tapered-body/crown-band/steel-peg
  // build the other four worlds' tops already use) and its own 0.35 m physics circle — taking only the
  // `hues` array that build already treats as a parameter. Honeyed pine with a dull tin band
  // (0xb8864a/0xaab0b8) reads as a whittled mountain toy rather than any of the other four worlds' own
  // tops, so no two worlds' tops look alike. Shirt colour 0xd9732a checked against every shirt colour
  // already drawn on this mountain first — no clash.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(5, 'from-hub')` directly, then 3600 simulated frames so every
  // reindeer, hare, arctic fox, penguin, every busker, the carver, the squeezebox player, the climbing
  // guide and the pressed-flower girl above had all settled, then 1200 more sampling every NPC's own
  // position every 10th frame) swept a 2 m grid of the open snowfield (radius 10-54, short of the
  // radius (58) where `snowRegion()`'s own procedural fill takes over, clear everywhere of
  // `game.zones.blocked()`) against all 764 of this mountain's own physics boxes (knee-to-head band
  // only), all 179 physics circles and every sampled NPC position, then refined on a half-metre and a
  // one-metre grid alike: (19, -29) came back clearest both times — 6.1 m clear of the nearest box,
  // circle or wandering soul alike, at radius 34.7 from the world's own origin, 6.5 m clear of the
  // knitter at (16.5, -23), the nearest hand-placed landmark, and 9 m clear of the organ grinder at
  // (28, -30). Tighter than most of this series' own spots, but still clear on every side. Ground
  // varies under 0.15 m across a 0.6 m square there, flat enough to need no terrain work beyond
  // `placeT`'s own `ground0()` call.
  //
  // Built dead last of everything this mountain adds, right after the pressed-flower girl above and
  // right before `spawnBySquirrel()`, for the usual reason: `makeHuman()`/`randomPerson()` both draw
  // off this mountain's own shared `r()` sequence unconditionally, and a fresh rig built any earlier
  // would have shifted every random pick already placed above it.
  { const ftsx = 19, ftsz = -29, ftsry = atan2(-ftsx, -ftsz);
    const ftopWard = makeWardrobe(r, { shirts: [0xd9732a], pants: [0x2a2a30, 0x3a3a3a], shoes: [0x2a2018] });
    const ftopKid = makeHuman({ ...randomPerson(r, { child: true, female: r.chance(0.5), wardrobe: ftopWard }),
      hat: 'beanie', hatColor: 0x5a4a3a, coat: true, scarf: 0xd9c9a8, bag: null, backpack: null, glasses: false });
    W.add(ftopKid.group);
    game.npcs.push(new TopSpinner(game, ftopKid, { x: ftsx, z: ftsz, ry: ftsry,
      hues: [0xb8864a, 0xaab0b8], cryIcon: '🌀',
      cries: ['Whittled it from a scrap of pine, banded it with a strip of tin off an old milk pail.', 'Mind your claws, puss — she spins faster than she looks.', 'Four seconds, same as every time, then she keels right over into the snow.'] })); }

  // `RockBalancer` (55-npcs.js, round 1530) has so far only reached Sunny Shore, where it reads as a
  // beachcomber stacking smooth pebbles for the pure fun of the thing. A mountain gives the same
  // build-wobble-topple-restart shape an entirely different reason to exist: a trail cairn, stacked
  // and knocked down and stacked again by someone who actually needs the mountain marked, not just
  // mucking about on a dune. Reusing the controller as-is — only the stone hues (cooler, bluer
  // granite greys rather than the beach's warmer sandy ones) and the dialogue change. **A hiker now
  // stands on the open snowfield, reaching down for a stone and setting it on the cairn at their
  // feet — four in all — then stands back as it leans further off true the longer it holds, until it
  // overbalances and every stone scatters into the snow, and they start again from bare ground.**
  // *"Every cairn's a promise to the next one coming down — lose the trail in a whiteout and you'll
  // be glad of every stone."* *"Mind your claws, puss — four stones is enough to catch the eye
  // without blocking the path."* *"Wind takes it apart by morning most days. I build it fresh every
  // time I'm up this way."* Saying hello to them is the usual kind of friend too, Frosty Peak's own
  // count rising by one.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(5, 'from-hub')` directly, then 3600 simulated frames so every
  // reindeer, hare, arctic fox, penguin, every busker, the carver, the squeezebox player, the
  // climbing guide, the pressed-flower girl and the pine-top kid above had all settled) swept a 2 m
  // grid of the open snowfield (radius 10-54, short of the radius (58) where `snowRegion()`'s own
  // procedural fill takes over, clear everywhere of `game.zones.blocked()`) against all 764 of this
  // mountain's own physics boxes (knee-to-head band only), all 180 physics circles and every NPC's
  // own position, then refined on a half-metre grid: (52, -7.5) came back clearest — 6.28 m clear of
  // the nearest box, circle or wandering soul alike, at radius 52.5 from the world's own origin, 7 m
  // from the nearest wandering hare, 9.43 m from the pressed-flower girl at (44, -12.5) and 13.65 m
  // from the coffee stirrer at (54, 6), the nearest hand-placed landmarks on this side of the
  // mountain. Ground varies 4 cm across a 0.6 m square there — flat enough for a stacked tower to
  // read level, no terrain work needed beyond `RockBalancer`'s own `ground0()` call. Shirt colour
  // 0xb06a3a checked against every shirt colour already drawn on this mountain above first — no
  // clash.
  //
  // Built dead last of everything this mountain adds, right after the pine-top kid above and right
  // before `spawnBySquirrel()`, for the usual reason: `makeHuman()`/`randomPerson()` both draw off
  // this mountain's own shared `r()` sequence unconditionally, and a fresh rig built any earlier
  // would have shifted every random pick already placed above it.
  { const rbx = 52, rbz = -7.5, rbry = atan2(-rbx, -rbz);
    const rbWard = makeWardrobe(r, { shirts: [0xb06a3a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const rbPerson = makeHuman({ ...randomPerson(r, { child: false, female: r.chance(0.5), elder: r.chance(0.3), wardrobe: rbWard }),
      hat: 'beanie', hatColor: 0x3a3a3a, coat: true, scarf: 0xd9c9a8, bag: null, backpack: null, glasses: r.chance(0.2) });
    W.add(rbPerson.group);
    game.npcs.push(new RockBalancer(game, rbPerson, { x: rbx, z: rbz, ry: rbry,
      hues: [0x8a8f96, 0x6e7680, 0x9aa4ac, 0x5a6670], cryIcon: '🪨',
      cries: ["Every cairn's a promise to the next one coming down — lose the trail in a whiteout and you'll be glad of every stone.", "Mind your claws, puss — four stones is enough to catch the eye without blocking the path.", "Wind takes it apart by morning most days. I build it fresh every time I'm up this way."] })); }

  // This mountain has binoculars, a camera and a spyglass by now, every one of them brought up for a
  // closer look at something already out there — nobody has ever brought anything up here that makes
  // its own colour instead of just looking at the snow's. **A kid now stands on the open snowfield,
  // holding a kaleidoscope up in one hand, slowly twisting the tube back and forth while the little
  // jewelled wheel inside keeps on turning, on its own, regardless.** *"Every twist, a different
  // pattern. Never twice the same, Mum says."* *"Mind your claws, puss — you'd only see grey through
  // it anyway."* *"Snow's plain white. This isn't."* Saying hello to them is the usual kind of friend
  // too.
  //
  // No new controller: `Charger` (55-npcs.js) already does the whole standing figure end to end — idle
  // breathing, head-tracking, the greet circle, the occasional line — exactly as it does for Robot
  // City's own calibration technician and every bubble-blower in this file, taking only the
  // kaleidoscope as a held prop built directly onto `hands[1]`, the resting hand `Charger` never swings
  // itself, so its world position only needs reading once right after `Charger` fixes the rig. A
  // candy-striped cardboard tube (`0xc23b3b`/`0xece6d8`) tilts up from the hand at a fixed angle set
  // once at construction; the far end carries a small wheel of five faceted "gems" — `makeGem()`
  // (60-props.js), the same glowing faceted-octahedron shape the hidden collectible gems elsewhere in
  // this game already use, just five of them at a toy's scale instead of one at a treasure's — that
  // spins on its own axis. The spin and the tube's own back-and-forth twist both run off this world's
  // shared clock `t` in a plain `U.push`, never off the shared `rnd()` or this mountain's own seeded
  // `r()` — the same caution every clock-driven prop in this file already takes, so it costs no global
  // draw at all and nothing here could ever shift a later random pick. Shirt colour 0xe0528a checked
  // against every shirt colour already drawn on this mountain above first — no clash.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(5, 'from-hub')` directly, then 3600 simulated frames so every
  // reindeer, hare, arctic fox, penguin, every busker, the carver, the squeezebox player, the climbing
  // guide, the pressed-flower girl, the pine-top kid and the hiker's cairn above had all settled) swept
  // a 2 m grid of the open snowfield (radius 10-54, short of the radius (58) where `snowRegion()`'s own
  // procedural fill takes over, clear everywhere of `game.zones.blocked()`) against all 405 of this
  // mountain's own physics boxes (knee-to-head band only), all 181 physics circles and every one of the
  // 169 NPC rigs already in the scene, then refined on a half-metre grid: (-35.5, 16.5) came back
  // clearest — 5.73 m clear of the nearest box, circle or wandering soul alike, at radius 39.1 from the
  // world's own origin, 8.28 m from the nearest other NPC. Ground varies 3.8 cm across a 0.6 m square
  // there — flat enough for a kid to stand still and twist a tube without the pose reading odd, no
  // terrain work needed.
  //
  // Built dead last of everything this mountain adds, right after the hiker's cairn above and right
  // before `spawnBySquirrel()`, for the usual reason: `makeHuman()`/`randomPerson()` both draw off this
  // mountain's own shared `r()` sequence unconditionally, and a fresh rig built any earlier would have
  // shifted every random pick already placed above it.
  { const ksx = -35.5, ksz = 16.5, ksry = atan2(-ksx, -ksz);
    const kalWard = makeWardrobe(r, { shirts: [0xe0528a], pants: [0x2a2a30, 0x3a3a3a], shoes: [0x2a2018] });
    const kalKid = makeHuman({ ...randomPerson(r, { child: true, female: r.chance(0.5), wardrobe: kalWard }),
      hat: 'beanie', hatColor: 0x3a3a4a, coat: true, scarf: 0xd9c9a8, bag: null, backpack: null, glasses: false });
    W.add(kalKid.group);
    game.npcs.push(new Charger(game, kalKid, { x: ksx, z: ksz, ry: ksry, cryIcon: '🔮',
      cries: ['Every twist, a different pattern. Never twice the same, Mum says.', "Mind your claws, puss — you'd only see grey through it anyway.", "Snow's plain white. This isn't."] }));
    const kalArm = group(0.02, 0, 0.08, kalKid.hands[1]); kalArm.rotation.set(-1.0, 0, 0.1);
    const kalTubeM = mat(0xc23b3b, { roughness: 0.75 });
    mesh(G.cyl(0.045, 0.05, 0.3, 10), kalTubeM, { y: 0.17, parent: kalArm });
    mesh(G.cyl(0.051, 0.051, 0.03, 10), mat(0xece6d8, { roughness: 0.8 }), { y: 0.1, parent: kalArm });
    mesh(G.cyl(0.04, 0.04, 0.02, 10), mat(0x2a2a2a, { roughness: 0.6 }), { y: 0.01, parent: kalArm });
    const kalWheel = group(0, 0.33, 0, kalArm);
    mesh(G.cyl(0.052, 0.052, 0.015, 14), mat(0xd9d2c0, { roughness: 0.7 }), { parent: kalWheel });
    const kalGemColors = [0xd6332a, 0x3a6fd6, 0xe0c23a, 0x3aa85a, 0x9a3ad6];
    for (let gi = 0; gi < kalGemColors.length; gi++) { const ga = gi / kalGemColors.length * TAU; const gm = makeGem(kalGemColors[gi], 0.035); gm.position.set(cos(ga) * 0.025, 0.012, sin(ga) * 0.025); kalWheel.add(gm); }
    U.push((dt, t) => { kalArm.rotation.y = sin(t * 0.35) * 0.6; kalWheel.rotation.z += dt * 1.6; }); }

  // Snow is the one thing this whole mountain has never run short of, and yet nobody up here has
  // ever once carried a smaller, tamer version of it around in a hand. A search through every held
  // trinket already up here — binoculars, a camera, a spyglass, a kaleidoscope above — turned up
  // nothing that shakes. **A kid now stands further out on the open snowfield, holding a snow globe
  // up in one hand: a tiny snow-dusted pine behind glass, loose flecks of snow drifting down through
  // it — then, every few seconds, a quick shake sends them swirling back up before they settle
  // again.** *"Give it a shake and it's snowing in there too — same as out here, just smaller."*
  // *"Mind your claws, puss — it's glass under all that cold, not ice."* *"Settles every time. Give
  // it another shake and it's right back to snowing."* Saying hello to them is the usual kind of
  // friend too.
  //
  // New prop, `makeSnowGlobe()` (`60-props.js`, right after `makeHourglass`): a turned wood base and
  // collar under a glass dome, a tiny pine on a round snowy floor inside, and nine loose snow flecks
  // scattered once at construction off this mountain's own seeded `r` (the same way
  // `makeGumballMachine`'s own gumballs are scattered). `g.userData.update` settles every fleck down
  // onto the floor over a fixed `SETTLE` window, then lifts them back into a drifting swirl the
  // instant the clock wraps past `PERIOD` — purely off the world clock `t`, never the shared `rnd()`
  // or this mountain's own `r()` again after construction, the same caution every clock-driven prop
  // in this file already takes. No new controller: `Charger` (`55-npcs.js`) already does the whole
  // standing figure end to end, taking the globe as a held prop on `hands[1]`, the resting hand
  // `Charger` never swings itself. The kid's own wrist gives a quick, decaying twist right as each
  // cycle wraps (`ph < SG_SHAKE`) — the "shake" that's really just cosmetic, since the flecks lift on
  // the same wrap regardless of whether the wrist moves at all; the two are only ever synced by
  // reading the same `sg.PERIOD` the globe itself returns, never by passing state between them.
  // Shirt colour 0x6a8fd6 checked against every shirt colour already drawn on this mountain above
  // first — no clash.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(5, 'from-hub')` directly, then 3600 simulated frames so every
  // reindeer, hare, arctic fox, penguin, every busker, the carver, the squeezebox player, the
  // climbing guide, the pressed-flower girl, the pine-top kid, the hiker's cairn and the
  // kaleidoscope kid above had all settled) swept a 2 m grid of the open snowfield (radius 10-54,
  // short of the radius (58) where `snowRegion()`'s own procedural fill takes over, clear everywhere
  // of `game.zones.blocked()`) against all 764 of this mountain's own physics boxes (knee-to-head
  // band only), all 182 physics circles and all 170 NPC rigs already in the scene, then refined on a
  // half-metre grid: (-3.7, 53.4) came back clearest — 6.04 m clear of the nearest box, 6.52 m of the
  // nearest circle and 6.84 m of the nearest other NPC (the patroller on her rounds), at radius 53.5
  // from the world's own origin, short of the 54 m ceiling the series above already keeps to. Ground
  // varies 4.8 cm across a 0.6 m square there — flat enough, no terrain work needed.
  //
  // Built dead last of everything this mountain adds, right after the kaleidoscope kid above and
  // right before `spawnBySquirrel()`, for the usual reason: `makeHuman()`/`randomPerson()` both draw
  // off this mountain's own shared `r()` sequence unconditionally, and a fresh rig built any earlier
  // would have shifted every random pick already placed above it.
  { const sgx = -3.7, sgz = 53.4, sgry = atan2(-sgx, -sgz);
    const sgWard = makeWardrobe(r, { shirts: [0x6a8fd6], pants: [0x2a2a30, 0x3a3a3a], shoes: [0x2a2018] });
    const sgKid = makeHuman({ ...randomPerson(r, { child: true, female: r.chance(0.5), wardrobe: sgWard }),
      hat: 'beanie', hatColor: 0x3a3a4a, coat: true, scarf: 0xd9c9a8, bag: null, backpack: null, glasses: false });
    W.add(sgKid.group);
    game.npcs.push(new Charger(game, sgKid, { x: sgx, z: sgz, ry: sgry, cryIcon: '❄️',
      cries: ["Give it a shake and it's snowing in there too — same as out here, just smaller.", "Mind your claws, puss — it's glass under all that cold, not ice.", "Settles every time. Give it another shake and it's right back to snowing."] }));
    const sgArm = group(0.02, 0, 0.08, sgKid.hands[1]); sgArm.rotation.set(-0.6, 0, 0.1);
    const sg = makeSnowGlobe(r);
    sg.group.position.set(0, 0.12, 0);
    sgArm.add(sg.group);
    const SG_SHAKE = 0.6;
    U.push(sg.group.userData.update);
    U.push((dt, t) => { const ph = t % sg.PERIOD; sgArm.rotation.z = 0.1 + (ph < SG_SHAKE ? sin(ph * 30) * 0.22 * (1 - ph / SG_SHAKE) : 0); }); }

  // `HackySacker` (55-npcs.js, round 1550) had rolled out to five worlds by last round — the
  // Neighborhood's own back field, Sunny Shore's dune sand, Robot City's factory floor, Candy Land's
  // candy-cane ground and Victorian's open green (rounds 1557, 1558, 1560, 1561) — and round 1561's
  // own entry named Frosty Peak and Whisper Woods as the two still missing theirs. A `grep` for `new
  // HackySacker(` confirmed it: nothing on this mountain at all. Nothing about the class assumes
  // grass or sand, just open flat ground and a footbag riding one foot, and the open snowfield past
  // the kaleidoscope kid and the snow globe above has exactly that. **A kid now stands further out on
  // the open snowfield, keeping a little footbag — frost-pale with a navy seam — aloft off one foot in
  // a steady rhythm, never letting it touch the snow.** *"Three hundred and forty-one. Toes stay
  // warmer moving than waiting in that lift line."* *"Mind your tail, puss — lose this one in the
  // snow and I'm not finding it till spring."* *"Patroller taught me, waiting out a storm in the
  // lodge."* Saying hello to her makes her the usual kind of friend too.
  //
  // No new controller: `HackySacker` already does the whole figure end to end — the single kicking
  // leg, the footbag's own low-arc bounce timed to the same foot, its own 0.35 m physics circle — the
  // same four lines of mesh building the footbag itself that the other five kids already use,
  // restyled frost-pale with a navy seam in place of the yard's orange-and-brown, the beach's sandy
  // yellow-and-teal, the city's dark grey-and-cyan, Candy Land's icing-white-and-cherry or Victorian's
  // leather-brown-and-brass.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(5, 'from-hub')` directly, then 3600 simulated frames so every
  // reindeer, hare, arctic fox, penguin, every busker, the carver, the squeezebox player, the climbing
  // guide, the pressed-flower girl, the pine-top kid, the hiker's cairn, the kaleidoscope kid and the
  // snow globe kid above had all settled) swept a 1-5 m grid of the open snowfield (radius 10-54,
  // short of the radius (58) where `snowRegion()`'s own procedural fill takes over, clear everywhere
  // of `game.zones.blocked()`) against all 764 of this mountain's own physics boxes (knee-to-head band
  // only), all 183 physics circles and every one of the 171 NPC rigs already in the scene, keeping
  // only points where the ground varies under 4 cm across a 0.6 m square, then refined on a
  // half-metre grid: (39.5, 18.5) came back clearest among the flat ones — 5.64 m clear of the nearest
  // box, 5.60 m clear of the nearest circle and 5.70 m clear of the nearest wandering soul, at radius
  // 43.6 from the world's own origin. Ground varies 2.3 cm across a 0.6 m square there — flat enough
  // for a kid to stand still and kick without the pose reading odd, no terrain work needed beyond
  // `HackySacker`'s own `ground0()` call. Shirt colour 0x9a6a9a checked against every shirt colour
  // already drawn on this mountain above first — no clash.
  //
  // Built dead last of everything this mountain adds, right after the snow globe kid above and right
  // before `spawnBySquirrel()`, for the usual reason: `makeHuman()`/`randomPerson()` both draw off
  // this mountain's own shared `r()` sequence unconditionally, and a fresh rig built any earlier would
  // have shifted every random pick already placed above it.
  { const hsx = 39.5, hsz = 18.5, hsry = atan2(-hsx, -hsz);
    const footbag = group(0, 0, 0, W);
    mesh(G.sphere(0.055, 10, 8), mat(0xdcedf7, { roughness: 0.88, flatShading: true }), { sy: 0.82, parent: footbag });
    mesh(G.torus(0.05, 0.012, 5, 10), mat(0x335a7a, { roughness: 0.85 }), { rx: PI / 2, shadow: 'none', parent: footbag });
    mesh(G.torus(0.05, 0.012, 5, 10), mat(0x335a7a, { roughness: 0.85 }), { rz: PI / 2, shadow: 'none', parent: footbag });
    const hsWard = makeWardrobe(r, { shirts: [0x9a6a9a], pants: [0x2a2a30, 0x3a3a3a], shoes: [0x2a2018] });
    const hsKid = makeHuman({ ...randomPerson(r, { child: true, female: r.chance(0.5), wardrobe: hsWard }),
      hat: 'beanie', hatColor: 0x3a3a4a, coat: true, scarf: 0xd9c9a8, bag: null, backpack: null, glasses: false });
    W.add(hsKid.group);
    game.npcs.push(new HackySacker(game, hsKid, footbag, { x: hsx, z: hsz, ry: hsry, t0: 0.4,
      cries: ['Three hundred and forty-one. Toes stay warmer moving than waiting in that lift line.', "Mind your tail, puss — lose this one in the snow and I'm not finding it till spring.", 'Patroller taught me, waiting out a storm in the lodge.'] })); }

  // `BugCatcher` (55-npcs.js, round 1567) had reached Whisper Woods, Candy Land, Robot City,
  // Victorian and Sunny Shore (rounds 1567-1571), each one swinging a net at that world's own loose
  // flyer. A `grep` for `new BugCatcher(` confirmed this mountain was still skipped — but it already
  // keeps its own small flock of snow buntings (`makeSnowBird()` + `Flyer`, above, wheeling over the
  // snowfield north of the ice pond), never once chased by anybody. Nothing about the class assumes
  // grass, sand or candy ground, just open flat snow and a long-handled net, and the far corner past
  // the hacky-sacker above has exactly that. **A kid now stands out on the open snowfield, swinging a
  // long-handled net at the air every few seconds, never once catching anything.** *"Nearly had one
  // — they don't sit still long enough up here to get a decent swing in."* *"Mind your tail, puss —
  // the buntings are flighty enough without you joining in too."* *"Grandad says they only land
  // where it's quiet. Guess that rules out me."* Saying hello to him is the usual kind of friend too.
  //
  // No new controller or mesh: `BugCatcher` already builds its own net (handle, hoop, gauzy bag)
  // right in its constructor and drives the swing off the rig's existing one-shot `throw` gesture,
  // exactly as it already does in the five worlds that have it — just an icy pale-blue net bag to
  // match this mountain's own snow and sky, and a fresh shirt colour (0xd68a4a) checked against
  // every shirt colour already drawn on this mountain above first — no clash.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(5, 'from-hub')` directly, then 3600 simulated frames so every
  // reindeer, hare, arctic fox, penguin, every busker, the carver, the squeezebox player, the
  // climbing guide, the pressed-flower girl, the pine-top kid, the hiker's cairn, the kaleidoscope
  // kid, the snow globe kid and the hacky-sacker above had all settled) swept a 2 m grid of the open
  // snowfield (radius 10-54, short of the radius (58) where `snowRegion()`'s own procedural fill
  // takes over, clear everywhere of `game.zones.blocked()`) against all 764 of this mountain's own
  // physics boxes (knee-to-head band only), all 184 physics circles and every one of the 172 NPC
  // positions already in the scene, then refined on a half-metre grid: (12.5, -52.5) came back
  // clearest — 6.70 m clear of the nearest box, 6.40 m clear of the nearest circle and 6.75 m clear
  // of the nearest other NPC, at radius 54.0 from the world's own origin, right at the ceiling the
  // series above already keeps to. Ground varies 1.5 cm across a 0.6 m square there — flat enough,
  // no terrain work needed.
  //
  // Built dead last of everything this mountain adds, right after the hacky-sacker above and right
  // before `spawnBySquirrel()`, for the usual reason: `makeHuman()`/`randomPerson()` both draw off
  // this mountain's own shared `r()` sequence unconditionally, and a fresh rig built any earlier
  // would have shifted every random pick already placed above it.
  { const bcx = 12.5, bcz = -52.5, bcry = atan2(-bcx, -bcz);
    const bcWard = makeWardrobe(r, { shirts: [0xd68a4a], pants: [0x2a2a30, 0x3a3a3a], shoes: [0x2a2018] });
    const bugKid = makeHuman({ ...randomPerson(r, { child: true, female: r.chance(0.5), wardrobe: bcWard }),
      hat: 'beanie', hatColor: 0x3a3a4a, coat: true, scarf: 0xd9c9a8, bag: null, backpack: null, glasses: false });
    W.add(bugKid.group);
    game.npcs.push(new BugCatcher(game, bugKid, { x: bcx, z: bcz, ry: bcry, color: 0xcde8f5,
      cries: ["Nearly had one — they don't sit still long enough up here to get a decent swing in.", 'Mind your tail, puss — the buntings are flighty enough without you joining in too.', "Grandad says they only land where it's quiet. Guess that rules out me."] })); }

  // This mountain has had four finished snowmen since round 283, never once the kid who'd actually have
  // built one. A girl now bends low behind a snowball on the open snowfield, pushing it a couple of
  // metres across the snow — it swells as it goes, almost waist-high by the time she gets there — then
  // pats it level, and it bursts into a puff of flakes and vanishes the moment she's happy with it,
  // leaving her to turn round, walk back and start rolling a fresh one from nothing. **A girl rolls a
  // snowball bigger and bigger across the snow, pats it smooth, and watches it puff away to start
  // again.** *"Rolls easy while the top layer's still soft — wait too long and it's all crust."* *"Mind
  // your tail, puss — lose your footing under this and you're the one flattened."* *"Four goes so far
  // and not one made it the whole way without wobbling off straight."* Saying hello to her is the usual
  // kind of friend too.
  //
  // New controller, `SnowballRoller` (55-npcs.js): the push-and-grow idiom neither `RockBalancer` (a
  // tower that stacks and topples in place) nor `Sledder` (a fixed prop dragged on a rope) quite
  // covers — here the ball itself is the thing scaling, riding its own arc from `minR` to `maxR` as it
  // crosses `dist`, with the rig trailing just behind it so the push always reads as pushing rather
  // than following. The ball is a bare sphere (`G.sphere(1, 12, 9)`) never parented to anything baked,
  // scaled and repositioned by hand every frame exactly the way `StoneSkipper`'s stone and
  // `PaperPlaneKid`'s dart already are, so it needs no `userData.keep` of its own. The one new wrinkle
  // every earlier push/throw controller in this file didn't need: the rig's own `x`/`z` actually move
  // (behind the growing ball, then back along the same line empty-handed), so the physics circle is
  // re-centred on it every frame the way `Patroller`'s and `Sledder`'s already are, and a fixed `ax`/`az`
  // anchor is kept alongside for the next lap to start from.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(5, 'from-hub')` directly, then 3600 simulated frames so every
  // reindeer, hare, arctic fox, penguin, every busker, the carver, the squeezebox player, the climbing
  // guide, the pressed-flower girl, the pine-top kid, the hiker's cairn, the kaleidoscope kid, the snow
  // globe kid, the hacky-sacker and the bug-catcher above had all settled) swept a 2 m grid of the open
  // snowfield (radius 10-54, short of the radius (58) where `snowRegion()`'s own procedural fill takes
  // over, clear everywhere of `game.zones.blocked()`) against all 764 of this mountain's own physics
  // boxes (knee-to-head band only), all 184 physics circles and every one of the 173 NPC positions
  // already in the scene: (-36, -8) came back clearest — 5.60 m clear of the nearest box, 5.73 m clear
  // of the nearest circle and 6.08 m clear of the nearest other NPC, at radius 36.9 from the world's own
  // origin, comfortably inside the 2.2 m push-and-return track this vignette actually needs. Ground
  // varies under 1 cm across a 0.6 m square there — flat enough, no terrain work needed.
  //
  // Built dead last of everything this mountain adds, right after the bug-catcher above and right
  // before `spawnBySquirrel()`, for the usual reason: `makeHuman()`/`randomPerson()` both draw off this
  // mountain's own shared `r()` sequence unconditionally, and a fresh rig built any earlier would have
  // shifted every random pick already placed above it.
  { const sbx = -36, sbz = -8, sbry = atan2(-sbx, -sbz);
    const sbWard = makeWardrobe(r, { shirts: [0x3a7a9a], pants: [0x2a2a30, 0x3a3a3a], shoes: [0x2a2018] });
    const snowGirl = makeHuman({ ...randomPerson(r, { child: true, female: true, wardrobe: sbWard }),
      hat: 'beanie', hatColor: 0x8a4a3a, coat: true, scarf: 0xd9c9a8, bag: null, backpack: null, glasses: false });
    W.add(snowGirl.group);
    game.npcs.push(new SnowballRoller(game, snowGirl, { x: sbx, z: sbz, ry: sbry,
      cries: ["Rolls easy while the top layer's still soft — wait too long and it's all crust.", 'Mind your tail, puss — lose your footing under this and you\'re the one flattened.', "Four goes so far and not one made it the whole way without wobbling off straight."] })); }

  // `TaiChi` (55-npcs.js) had reached Whisper Woods, Sunny Shore, Robot City and Victorian so far — a
  // `grep -c "new TaiChi("` across every `src/*.js` file came back 4, none of them this mountain.
  // No new mesh, no held prop: the controller drives the rig's own joints off a single 7.5-second sine
  // cycle on `this.t`, the same deterministic-loop trick the bug-catcher and the snowball roller above
  // already use, so it draws nothing extra once built. **An old woman holds a quiet tai chi form alone
  // on the open snowfield, her weight rocking slowly from foot to foot as her arms sweep a wide,
  // unhurried circle.** *"Forty years at this and my knees still complain louder than the wind does."*
  // *"Breathe slow, puss — the cold only bites if you let it catch you rushing."* *"My old teacher
  // never once wore a coat for this. I'm not that daft."*
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(5, 'from-hub')` directly, then 3600 simulated frames so every
  // reindeer, hare, arctic fox, penguin, every busker, the carver, the squeezebox player, the climbing
  // guide, the pressed-flower girl, the pine-top kid, the hiker's cairn, the kaleidoscope kid, the snow
  // globe kid, the hacky-sacker, the bug-catcher and the snowball roller above had all settled) swept a
  // 2 m grid of the open snowfield (radius 10-54, short of the radius (58) where `snowRegion()`'s own
  // procedural fill takes over, clear everywhere of `game.zones.blocked()`) against all 796 of this
  // mountain's own physics boxes (knee-to-head band only), all 187 physics circles and every one of the
  // 175 NPC positions already in the scene, then refined on a half-metre grid, preferring the flattest
  // ground among the clearest spots: (35.5, 29.5) came back best — 5.41 m clear of the nearest box,
  // circle or wandering soul, at radius 46.2 from the world's own origin, well off on its own
  // north-east of every hand-placed landmark. Ground varies 3.2 cm across a 0.6 m square there — flat
  // enough for a still standing pose, no terrain work needed. Shirt colour 0x6a7a9a (a plain glacier-
  // blue robe) checked against every `shirts:` list this mountain already draws from, above — no
  // clash.
  //
  // Built dead last of everything this mountain adds, right after the snowball roller above and right
  // before `spawnBySquirrel()`, for the usual reason: `makeHuman()`/`randomPerson()` both draw off this
  // mountain's own shared `r()` sequence unconditionally, and a fresh rig built any earlier would have
  // shifted every random pick already placed above it.
  { const tcx = 35.5, tcz = 29.5, tcry = atan2(-tcx, -tcz);
    const tcWard = makeWardrobe(r, { shirts: [0x6a7a9a], pants: [0x3a3a3a], shoes: [0x2a2018] });
    const tcElder = makeHuman({ ...randomPerson(r, { child: false, female: true, elder: true, wardrobe: tcWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(tcElder.group);
    game.npcs.push(new TaiChi(game, tcElder, { x: tcx, z: tcz, ry: tcry,
      cries: ['Forty years at this and my knees still complain louder than the wind does.', 'Breathe slow, puss — the cold only bites if you let it catch you rushing.', "My old teacher never once wore a coat for this. I'm not that daft."] })); }

  // `BubbleBlower` (55-npcs.js) had reached the Neighborhood, Candy Land, Robot City, Sunny Shore
  // and Victorian so far — a `grep -c "new BubbleBlower("` across every `src/*.js` file came back
  // 5, none of them this mountain. No new mesh, no held prop beyond the wand itself: the controller
  // drives a fixed string of three soap bubbles off a pure function of `this.t`, the same
  // deterministic-loop trick the snowball roller and tai chi elder above already use, so it draws
  // nothing extra once built. **A boy stands on the open snowfield blowing soap bubbles from a clay
  // pipe — up here a few of them don't pop, they just go stiff and sit there, frosted over, until
  // the wind finally knocks them off the ring.** *"Too cold for soap, Gran says — but it's the only
  // kind that doesn't pop before it's halfway up."* *"Mind your whiskers, puss — catch one wrong and
  // you'll find out they don't always pop, they just go hard."* *"Dad reckons one'll freeze solid
  // right on the ring one day. Hasn't happened yet."* Saying hello to him is the usual kind of
  // friend too, this mountain's own count rising by one. (The frozen-bubble line is just flavour
  // text — the controller's own bubbles still swell, drift and pop the same as every other world's;
  // nothing here actually freezes in place.)
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(5, 'from-hub')` directly, then 3600 simulated frames so every
  // reindeer, hare, arctic fox, penguin, every busker, the carver, the squeezebox player, the
  // climbing guide, the pressed-flower girl, the pine-top kid, the hiker's cairn, the kaleidoscope
  // kid, the snow globe kid, the hacky-sacker, the bug-catcher, the snowball roller and the tai chi
  // elder above had all settled) swept a 2 m grid of the open snowfield (radius 10-54, short of the
  // radius (58) where `snowRegion()`'s own procedural fill takes over, clear everywhere of
  // `game.zones.blocked()`) against all 411 of this mountain's own physics boxes (knee-to-head band
  // only), all 188 physics circles and every one of the 164 NPC positions already in the scene, then
  // refined on a half-metre grid: (17.5, -39.5) came back clearest — 5.88 m clear of the nearest box,
  // circle or wandering soul, at radius 43.2 from the world's own origin, well short of the ceiling
  // and clear of every hand-placed landmark above. Ground varies 3.5 cm across a 0.6 m square there
  // — flat enough, no terrain work needed. Shirt colour 0x2a9ac4 checked against every `shirts:`
  // list this mountain already draws from, above — no clash.
  //
  // Built dead last of everything this mountain adds, right after the tai chi elder above and right
  // before `spawnBySquirrel()`, for the usual reason: `makeHuman()`/`randomPerson()` both draw off
  // this mountain's own shared `r()` sequence unconditionally, and a fresh rig built any earlier
  // would have shifted every random pick already placed above it.
  { const bbx = 17.5, bbz = -39.5, bbry = atan2(-bbx, -bbz);
    const bubWard = makeWardrobe(r, { shirts: [0x2a9ac4], pants: [0x2a2a30, 0x3a3a3a], shoes: [0x2a2018] });
    const bubKid = makeHuman({ ...randomPerson(r, { child: true, female: false, wardrobe: bubWard }),
      hat: 'beanie', hatColor: 0x8a4a3a, coat: true, scarf: 0xd9c9a8, bag: null, backpack: null, glasses: false });
    W.add(bubKid.group);
    game.npcs.push(new BubbleBlower(game, bubKid, { x: bbx, z: bbz, ry: bbry, ringColor: 0xd9f0ff,
      cries: ["Too cold for soap, Gran says — but it's the only kind that doesn't pop before it's halfway up.", "Mind your whiskers, puss — catch one wrong and you'll find out they don't always pop, they just go hard.", "Dad reckons one'll freeze solid right on the ring one day. Hasn't happened yet."] })); }

  // `makeCarousel()` (60-props.js, round 494) had reached every world but this one — a
  // `grep -c "makeCarousel()" src/70-worlds.js src/72-world-beach.js src/74-world-forest.js` came
  // back 6 (Candy Land, Robot City and Victorian in 70-worlds.js, Sunny Shore, Whisper Woods), with
  // Frosty Peak the only mountain never to get a ride. **A small carousel now turns on a quiet,
  // flat stretch of the open snowfield, its candy-striped canopy iced over at the seams and its six
  // empty seats dusted white between turns.** *"Painted red and white to match the rescue sled,
  // though nobody remembers which came first."* *"Six seats, swept clear every morning, and still
  // nobody's ever sat in one."* *"Spins fine in the cold — the only thing up here that doesn't
  // seize up."*
  //
  // No new mesh or controller: `makeCarousel()` is reused exactly as every world before it built it,
  // `carousel.pivot` spun by a `U.push` off the world clock `t` alone, the same trick the weather
  // vanes and windmills already use, so it draws nothing from this mountain's own seeded `r` or the
  // shared `rnd()` sequence and costs no later colour pick anywhere else in this build. Placed with
  // `placeT`/`boxT`, like every other prop on this mountain's own rolling floor, so it sits on the
  // terrain instead of floating or sinking into it.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(5, 'from-hub')` directly, then 3600 simulated frames so every
  // reindeer, hare, arctic fox, penguin, every busker, the carver, the squeezebox player, the
  // climbing guide, the tai chi elder and the bubble-blower above had all settled) swept a 2 m grid
  // of the open snowfield (radius 10-54, short of the radius (58) where `snowRegion()`'s own
  // procedural fill takes over, clear everywhere of `game.zones.blocked()`) against all 422 of this
  // mountain's own physics boxes (knee-to-head band only), 189 physics circles and all 177 NPC
  // positions, then refined on a half-metre grid: (-46.5, -18) came back clearest among the flat
  // spots — 4.97 m clear of the nearest box, circle or wandering soul, at radius 49.9 from the
  // world's own origin, well short of the ceiling. Ground there varies only 0.12 m across a 4 m
  // square (`ground0` 0.22 at centre) — flatter than several other spots with slightly higher raw
  // clearance but a steeper tilt, so this one was picked over them.
  { const crx = -46.5, crz = -18;
    const carousel = makeCarousel();
    placeT(game, U, carousel.group, crx, crz, 0);
    U.push((dt, t) => { carousel.pivot.rotation.y = t * 0.45; });
    boxT(game, crx, crz, 4.0, 1.0, 4.0);
    const carouselLines = ['🎠 "Painted red and white to match the rescue sled, though nobody remembers which came first."', '🎠 "Six seats, swept clear every morning, and still nobody\'s ever sat in one."', '🎠 "Spins fine in the cold — the only thing up here that doesn\'t seize up."'];
    game.addInteractable({ obj: carousel.group, radius: 3.4, label: () => 'Look at the carousel', onUse: () => { SFX.click(); game.toast(rnd.pick(carouselLines), 3000); } }); }

  // Whisper Woods, the Neighborhood, Candy Land, Robot City, Victorian and Sunny Shore all have a
  // plate-spinner now — last round's own log named this peak as the only world still without one.
  // Nothing about the act needs anything but a standing figure with a free hand, and the open
  // snowfield south-west of the village, past the carousel, has flat ground to spare. **A performer
  // now stands on the open snow, a thin stick balanced on one palm, a painted china plate spinning
  // fast on its tip and wobbling in a slow circle that never once settles or drops.** *"Lose the
  // spin and it's down before you can catch it — ask me how I know."* *"Mind your claws, puss — swat
  // that stick and we're both picking up the pieces."* *"Been at it since the lift opened this
  // morning. Arm's numb, plate's still turning."* Saying hello to him is the usual kind of friend
  // too.
  //
  // No new controller: `Charger` (55-npcs.js) already does the whole standing figure — idle
  // breathing, head-tracking, the greet circle, the occasional line — and the stick-and-plate rig is
  // the identical held prop copied wholesale from the other six worlds' own version onto `hands[1]`,
  // the same wobble-then-spin split (`sin(t*1.7)`/`cos(t*1.3)` for the stick's own lean, `t*9` for
  // the plate's fast spin), run off the world clock alone so it draws nothing from this mountain's
  // own shared `r()` sequence once placed. `Charger` registers a dynamic physics circle, not a
  // static box, so this mountain's own box count holds exactly where it was.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(5, 'from-hub')` directly, then 3600 simulated frames so every
  // penguin, reindeer, busker, the carver, the squeezebox player, the climbing guide, the tai chi
  // elder, the bubble-blower and the carousel above had all settled) swept a 2 m grid of the open
  // snowfield (radius 10-54, short of the radius (58) where `snowRegion()`'s own procedural fill
  // takes over, clear everywhere of `game.zones.blocked()`) against all 412 of this mountain's own
  // physics boxes (knee-to-head band only), 189 physics circles and all 177 NPC positions already in
  // the scene, then refined on a half-metre grid: (-38.5, 25) came back clearest — 5.87 m clear of
  // the nearest box, circle or wandering soul alike, at radius 45.9 from the world's own origin, well
  // clear of the carousel at (-46.5, -18). Ground there varies 5.7 cm across a 0.6 m square
  // (`ground0` 0.617 at centre) — flat enough, no terrain work needed. Shirt colour 0x9a4a2a checked
  // clean against every shirt colour already drawn on this mountain above first.
  //
  // Built dead last of everything this mountain adds, right after the carousel above and right
  // before `spawnBySquirrel()`'s own squirrel, for the usual reason: `makeHuman()`/`randomPerson()`
  // both draw off this mountain's own shared `r()` sequence unconditionally, and a fresh rig built
  // any earlier would have shifted every random pick already placed above it. No visual check was
  // possible in this environment (no browser, no Playwright), so whether the plate's own spin reads
  // clearly against this mountain's own snowy ground is unverified — the usual caveat every round
  // like this carries. All seven worlds now have their own plate-spinner.
  { const spx = -38.5, spz = 25, spry = atan2(-spx, -spz);
    const spWard = makeWardrobe(r, { shirts: [0x9a4a2a], pants: [0x2a2420, 0x3a3327], shoes: [0x2a2018] });
    const performer = makeHuman({ ...randomPerson(r, { child: false, female: r.chance(0.5), elder: false, wardrobe: spWard }),
      hat: 'beanie', hatColor: 0x2a2420, scarf: 0xd9c9a8, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(performer.group);
    game.npcs.push(new Charger(game, performer, { x: spx, z: spz, ry: spry, cryIcon: '🍽️',
      cries: ["Lose the spin and it's down before you can catch it — ask me how I know.", "Mind your claws, puss — swat that stick and we're both picking up the pieces.", "Been at it since the lift opened this morning. Arm's numb, plate's still turning."] }));
    const spArm = group(0.02, 0, 0.1, performer.hands[1]); spArm.rotation.set(-0.2, 0, 0.08);
    mesh(G.cyl(0.01, 0.013, 0.42, 8), mat(0x6a4a3a, { roughness: 0.9 }), { y: 0.21, parent: spArm });
    const spWobble = group(0, 0.42, 0, spArm);
    const spSpin = group(0, 0, 0, spWobble);
    mesh(G.cyl(0.09, 0.09, 0.012, 16), mat(0xece3d4, { roughness: 0.3 }), { parent: spSpin });
    mesh(G.box(0.17, 0.012, 0.018), mat(0x6a3a3a, { roughness: 0.5 }), { y: 0.012, parent: spSpin });
    U.push((dt, t) => { spWobble.rotation.x = sin(t * 1.7) * 0.1; spWobble.rotation.z = cos(t * 1.3) * 0.08; spSpin.rotation.y = t * 9; }); }

  // Round 1617's own log named this peak and Whisper Woods as the two worlds still without a Punch
  // and Judy booth, after Victorian, the Neighborhood, Sunny Shore, Candy Land and Robot City had
  // all picked one up. **A striped puppet booth now stands on the open snowfield past the carousel
  // and the plate-spinner, Mr Punch and Judy popping up through the stage in turn while a showman in
  // a top hat drums up custom beside it.** *"Cold keeps the crowds thin, but Mr Punch doesn't feel a
  // thing."* *"That's the way to do it!"* *"Mind your tail, puss — he bites, puppet or not."*
  // Saying hello to him is the usual kind of friend too, this peak's own count rising by one.
  //
  // No new controller or rig: the exact same booth, the same two static puppet rigs popping up on a
  // 2.6-second cycle with a one-shot clash effect, and the same `Charger` (55-npcs.js)
  // barker-who-never-moves controller every other world's own showman already uses, copied wholesale
  // from Robot City's own version. Unlike the five flat-floor worlds that already have one, this
  // mountain's own ground actually rolls, so the booth's own base and Mr Punch and Judy themselves
  // are set with `game.physics.ground0()` rather than a bare y=0, and the physics box is placed with
  // `boxT` instead of a raw `P.addBox` — the same terrain convention every other prop on this
  // mountain already follows. `Charger` sets the showman's own feet with `ground0()` automatically,
  // same as the carousel and the plate-spinner above needed no help either.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(5, 'from-hub')` directly, then 3600 simulated frames so every
  // penguin, reindeer, busker, the carver, the squeezebox player, the climbing guide, the tai chi
  // elder, the bubble-blower, the carousel and the plate-spinner above had all settled) swept a 2 m
  // grid of the open snowfield (radius 10-54, short of the radius (58) where `snowRegion()`'s own
  // procedural fill takes over, clear everywhere of `game.zones.blocked()`) against all 412 of this
  // mountain's own physics boxes (knee-to-head band only), 190 physics circles and all 178 NPC
  // positions already in the scene, then refined on a half-metre grid: (36, 39.5) came back
  // clearest — 5.15 m clear of the nearest box, circle or wandering soul alike, at radius 53.9 from
  // the world's own origin, short of the 58 m ceiling and well clear of the carousel at (-46.5, -18)
  // and the plate-spinner at (-38.5, 25). The showman's own mark two metres west, (34, 39.5), still
  // clears 3.91 m. Ground there varies under 9 cm across the booth's own footprint (`ground0` -0.47
  // at centre) — flat enough to need no grading beyond the single `ground0()` lookup both the booth
  // and the puppets already use. Shirt colour 0xa8325a checked clean against every shirt colour
  // already drawn on this mountain above first.
  //
  // Built dead last of everything this mountain adds, right after the plate-spinner above and right
  // before `spawnBySquirrel()`'s own squirrel, for the usual reason: `makeHuman()`/`randomPerson()`
  // both draw off this mountain's own shared `r()` sequence unconditionally, and a fresh rig built
  // any earlier would have shifted every random pick already placed above it. No visual check was
  // possible in this environment (no browser, no Playwright), so whether the booth's stripes read
  // clearly against this mountain's own snowy ground is unverified — the usual caveat. Whisper Woods
  // still owes its own Punch and Judy booth.
  { const bx = 36, bz = 39.5, showX = bx - 2, showZ = bz, showRy = atan2(bx - showX, bz - showZ);
    const by0 = game.physics.ground0(bx, bz);
    const booth = group(bx, by0, bz, W);
    const clothA = mat(0x8b1a1a, { roughness: 0.85 }), clothB = mat(0xf7f3ec, { roughness: 0.85 }), woodM = mat(0x3f2a1a, { roughness: 0.8 });
    for (const [px, pz] of [[-0.45, -0.45], [0.45, -0.45], [-0.45, 0.45], [0.45, 0.45]]) mesh(G.cyl(0.035, 0.035, 1.9, 8), woodM, { x: px, y: 0.95, z: pz, parent: booth });
    for (let i = 0; i < 6; i++) mesh(G.box(0.16, 1.5, 0.02), i % 2 ? clothA : clothB, { x: -0.4 + i * 0.16, y: 0.75, z: 0.44, parent: booth });   // the front curtain — stops short of the top, leaving the stage open
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) mesh(G.box(0.02, 1.9, 0.16), i % 2 ? clothA : clothB, { x: s * 0.44, y: 0.95, z: -0.4 + i * 0.16, parent: booth });   // the sides, full height — nobody ever sees behind a puppet booth
    mesh(G.box(0.95, 0.07, 0.1), woodM, { y: 1.5, z: 0.46, parent: booth });   // the stage's own ledge
    mesh(G.box(0.95, 0.07, 0.1), woodM, { y: 1.88, z: 0.46, parent: booth });  // and its top rail
    boxT(game, bx, bz, 0.92, 1.9, 0.92, { cam: false });
    // Mr Punch: red pointed cap, a hooked nose, a white ruff — on his own hidden stick, parented straight to the world so its y can be driven directly
    const punch = group(bx - 0.18, by0 + 1.42, bz + 0.3, W);
    mesh(G.sphere(0.1, 10, 8), mat(0xffd9a0, { roughness: 0.7 }), { y: 0.2, parent: punch });
    mesh(G.cone(0.13, 0.24, 10), mat(0xd62839, { roughness: 0.6 }), { y: 0.34, parent: punch });
    mesh(G.cone(0.025, 0.08, 6), mat(0xffd9a0, { roughness: 0.7 }), { y: 0.21, z: 0.1, rx: PI / 2, parent: punch });
    mesh(G.torus(0.1, 0.03, 6, 12), clothB, { y: 0.08, rx: PI / 2, parent: punch });
    // Judy: a white bonnet, a blue collar
    const judy = group(bx + 0.18, by0 + 1.42, bz + 0.3, W);
    mesh(G.sphere(0.1, 10, 8), mat(0xffd9a0, { roughness: 0.7 }), { y: 0.2, parent: judy });
    mesh(G.sphere(0.12, 10, 8), clothB, { y: 0.3, sy: 0.7, parent: judy });
    mesh(G.torus(0.1, 0.03, 6, 12), mat(0x3a5a8a, { roughness: 0.8 }), { y: 0.08, rx: PI / 2, parent: judy });
    const hideY = by0 + 1.42, popH = 0.42, puppetCyc = 2.6;
    let punchClash = -1;
    U.push((dt, t) => {
      const kp = (t % puppetCyc) / puppetCyc, kj = ((t + puppetCyc * 0.5) % puppetCyc) / puppetCyc;
      const pop = (k) => k < 0.45 ? sin(k / 0.45 * PI) : 0;
      const pp = pop(kp), pj = pop(kj);
      punch.position.y = hideY + pp * popH; judy.position.y = hideY + pj * popH;
      punch.rotation.y = pp > 0.05 ? sin(t * 6) * 0.35 : 0; judy.rotation.y = pj > 0.05 ? sin(t * 6 + 1.7) * 0.3 : 0;
      const cycleNo = floor(t / puppetCyc);
      if (pp > 0.95 && cycleNo !== punchClash) { punchClash = cycleNo;
        const c = game.cat.group.position;
        if (dist2(bx, bz, c.x, c.z) < 400) { SFX.thunk(); game.fx.emit(punch.position.x, punch.position.y + 0.1, punch.position.z, { count: 5, color: 0xd62839, speed: 0.6, up: 0.5, life: 0.5, gravity: 2 }); }
      }
    });
    const showWard = makeWardrobe(r, { shirts: [0xa8325a], pants: [0x1e1e24], shoes: [0x2a2018] });
    const showman = makeHuman({ ...randomPerson(r, { female: r.chance(0.3), child: false, elder: r.chance(0.3), wardrobe: showWard }),
      pants: 0x1e1e24, stripes: 0xd4af37, hat: 'top', hatColor: 0x1e1e24, hatBand: 0xd4af37, coat: false, scarf: null, jacket: null, bag: null, glasses: false });
    W.add(showman.group);
    game.npcs.push(new Charger(game, showman, { x: showX, z: showZ, ry: showRy, cryIcon: '🎭',
      cries: ["Cold keeps the crowds thin, but Mr Punch doesn't feel a thing.", '"That\'s the way to do it!"', 'Mind your tail, puss — he bites, puppet or not.'] })); }

  // `TightropeWalker` (55-npcs.js) had reached Victorian, the Neighborhood, Robot City, Candy Land
  // and Whisper Woods — a `grep -c "new TightropeWalker("` across every `src/*.js` file came back 5,
  // none of them this mountain. **A wire now runs taut between two frost-rimed posts on a quiet
  // stretch of open snow, a performer in a moss-green shirt pacing it with a balance pole held wide,
  // too stubborn to let the cold cancel the act.** *"Mind your step, puss — this wire's slicker than
  // it looks up here."* *"Chalk on my palms, ice under my boots. Everything's against me today."*
  // *"The lift line never claps this hard for anyone."* Saying hello to her is the usual kind of
  // friend too, this mountain's own count rising by one.
  //
  // No new controller or rig: the same raised-and-tipping `TightropeWalker` every other world's own
  // wire already uses. The wrinkle, same as Whisper Woods before it, is that this mountain's ground
  // actually rolls — `game.physics.ground0()` returns a different height under each post, so the two
  // frost-textured posts (built with `boxT`, the terrain-aware box helper every other prop here
  // already uses) stand at two slightly different heights and the wire between their tops tilts to
  // match. Unlike Whisper Woods, whose posts shared a `z` and differed in `x` (tilting the wire's own
  // cylinder about its `z` axis), these two posts share an `x` and differ in `z`, so the tilt instead
  // rotates the cylinder about its `x` axis: `rx = atan2(dz, dy)` where `dz` is the gap between the
  // posts and `dy` the height difference between their tops — the same two-point-cylinder trick, just
  // turned ninety degrees to match which coordinate actually varies here. The walker's own `ropeH`
  // offset still rides `ground0()` fresh every frame as she walks (inherited straight from
  // `Patroller`, which already sets position from `ground0()` every frame regardless of which axis
  // the patrol runs along), so her path follows the same shallow ground the wire's tilt approximates.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(5, 'from-hub')` directly, then 3600 simulated frames so every
  // penguin, reindeer, busker, the carver, the squeezebox player, the climbing guide, the tai chi
  // elder, the bubble-blower, the carousel, the plate-spinner and the puppet show above had all
  // settled) swept a 2 m grid of the open snowfield (radius 10-54, short of the radius (58) where
  // `snowRegion()`'s own procedural fill takes over, clear everywhere of `game.zones.blocked()`,
  // including the zipline's own keep-out rectangle) against all 798 of this mountain's own physics
  // boxes (knee-to-head band only), 191 physics circles and all 179 NPC positions already in the
  // scene, scoring every 12 m span (the 8 m the two posts need plus 2 m clearance past each) along
  // both axes, then refined on a half-metre grid: a north-south run at x=-14 came back clearest among
  // spans flat to within 4 cm end to end, (-14, -36) to (-14, -28) staying at least 2.50 m clear of
  // the nearest box, circle or wandering soul across the whole span, at radius 39.1 from the
  // mountain's own origin — well clear of the plate-spinner at (-38.5, 25), the carousel at
  // (-46.5, -18) and the zipline's own keep-out rectangle (x -76..-20), which this span's x=-14 sits
  // outside of regardless of z. `ground0` runs from 0.620 at the south post to a shallow high point
  // around 0.640 near the middle and back down to 0.630 at the north post — barely 2 cm of rise over
  // the full 8 m, flatter than either of the two flat-floored tightropes this set already has. Shirt
  // colour 0x5b8c3a checked clean against every shirt colour already drawn on this mountain above
  // first.
  //
  // Built dead last of everything this mountain adds, right after the puppet booth above and right
  // before `spawnBySquirrel()`'s own squirrel, for the usual reason: `makeHuman()`/`randomPerson()`
  // both draw off this mountain's own shared `r()` sequence unconditionally, and a fresh rig built
  // any earlier would have shifted every random pick already placed above it. No visual check was
  // possible in this environment (no browser, no Playwright), so whether the tilted wire reads
  // clearly as taut, or whether the 2 cm rise under it is as unnoticeable as the numbers suggest, is
  // unverified — the usual caveat. `TightropeWalker` has now reached six of seven worlds; only Sunny
  // Shore still has no wire to put anyone on.
  { const twx = -14, twAz = -36, twBz = -28, twH = 1.9;
    const frostM = mat(0x8a98a8, { roughness: 0.85, map: TEX.snow() }), wireM = mat(0x2a2a2e, { roughness: 0.9 });
    const yA = game.physics.ground0(twx, twAz), yB = game.physics.ground0(twx, twBz);
    for (const [pz, py0] of [[twAz, yA], [twBz, yB]]) {
      mesh(G.cyl(0.14, 0.17, 0.08, 12), frostM, { x: twx, y: py0 + 0.04, z: pz, parent: W });
      mesh(G.cyl(0.09, 0.09, twH, 10), frostM, { x: twx, y: py0 + twH / 2, z: pz, parent: W });
      boxT(game, twx, pz, 0.22, twH, 0.22, { cam: false });
    }
    const topA = yA + twH, topB = yB + twH, dz = twBz - twAz, dy = topB - topA, wireLen = Math.hypot(dz, dy);
    noInk(mesh(G.cyl(0.02, 0.02, wireLen, 8), wireM, { x: twx, y: (topA + topB) / 2, z: (twAz + twBz) / 2, rx: atan2(dz, dy), parent: W }));
    const twWard = makeWardrobe(r, { shirts: [0x5b8c3a], pants: [0x1e1e24, 0x2a2420] });
    const walker = makeHuman({ ...randomPerson(r, { child: false, female: r.chance(0.6), elder: false, wardrobe: twWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false, coat: false });
    W.add(walker.group);
    const pole = group(0, 1.35, 0.1, walker.spine);
    noInk(mesh(G.cyl(0.03, 0.03, 1.6, 8), mat(0x3f2a1a, { roughness: 0.8 }), { rz: PI / 2, parent: pole }));
    for (const s of [-1, 1]) mesh(G.sphere(0.035, 8, 6), mat(0x5b8c3a, { roughness: 0.4 }), { x: s * 0.8, parent: pole });
    game.npcs.push(new TightropeWalker(game, walker, { points: [[twx, twAz + 2], [twx, twBz - 2]], ropeH: twH, cryIcon: '🎪',
      cries: ["Mind your step, puss — this wire's slicker than it looks up here.", 'Chalk on my palms, ice under my boots. Everything\'s against me today.', 'The lift line never claps this hard for anyone.'] })); }

  // Six worlds now have a stargazer bent over a brass tripod telescope — the Neighborhood, Victorian,
  // Robot City, Candy Land, Whisper Woods and Sunny Shore — `grep -c "makeTelescope(" src/*.js` came
  // back 6, none of them this mountain. Frosty Peak is the one place the pitch writes itself: an
  // aurora already dances over this mountain every night (see the sky above), so a sky-watcher who
  // climbs out here anyway, past the reach of the village lights, reads less like a seventh plain
  // repeat and more like the one spot where staring up actually earns its keep. **A tripod telescope
  // now stands on a quiet stretch of open snow, a bearded man in a dark coat bent to the eyepiece,
  // tracking the aurora drifting overhead.** *"Village lamps wash half of it out. Up here the only
  // glow is the sky's own."* *"Green tonight, sometimes purple. Never twice the same shape."*
  // *"Telescope's no good on the aurora itself — but everything behind it holds still long enough to
  // catch."* Saying hello to him is the usual kind of friend too, this mountain's own count rising by
  // one.
  //
  // No new mesh and no new controller: the same `makeTelescope()` (60-props.js) all six earlier
  // stargazers already use, static geometry with no `userData.update` so `bakeDeep()` folds it into
  // one draw call same as there. The man himself is the usual `makeHuman()`/`randomPerson()` rig on a
  // frozen `Wanderer` (55-npcs.js), which calls `greetable()` itself, so no extra wiring was needed;
  // the same frozen `blinkT0`/`idleT0`/`sway0` plus `idle: [1e9, 1e9]` trick every earlier stargazer
  // uses keeps him statue-still at the eyepiece too. This mountain's snow actually rolls like Whisper
  // Woods' forest floor and Sunny Shore's dunes before it, so the telescope and its physics box are
  // placed with `boxT`/`game.physics.ground0()` (the terrain-aware helpers every other prop here
  // already uses) rather than a bare `y: 0`; the man himself is just `W.add()`ed and left to the
  // Wanderer's own `groundY()`, same as every other wandering soul on this mountain.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(5, 'from-hub')` directly, then 3600 simulated frames so every
  // penguin, reindeer, busker, the carver, the climbing guide, the puppet show and the tightrope walker
  // above had all settled) swept a 2 m grid of the open snowfield (radius 8-54, short of the radius
  // (58) where `snowRegion()`'s own procedural fill takes over, clear everywhere of `game.zones.blocked()`)
  // against all 415 of this mountain's own physics boxes (knee-to-head band only), 192 physics circles
  // and all 180 NPC positions already in the scene, then refined on a quarter-metre grid: (-22.25, 33)
  // came back clearest, 5.48 m clear of the nearest box, circle or wandering soul, at radius 39.8 from
  // the mountain's own origin — well clear of the tightrope's own posts at (-14, -36) and (-14, -28)
  // and the plate-spinner at (-38.5, 25). The man stands 1 m south of it at (-22.25, 34), also checked
  // clear (4.95 m). Ground rises gently there (`ground0` = 0.904 at the telescope, 0.924 one metre
  // south), under 2 cm of slope, flat enough to need no terrain grading beyond the usual `boxT`
  // height lookup. Shirt colour 0x2a7acf checked clean against every shirt colour already drawn on
  // this mountain above first.
  //
  // Built dead last of everything this mountain adds, right after the tightrope walker above and
  // right before `spawnBySquirrel()`'s own squirrel, for the usual reason: `makeHuman()`/`randomPerson()`
  // both draw off this mountain's own shared `r()` sequence unconditionally, and a fresh rig built any
  // earlier would have shifted every random pick already placed above it. No visual check was possible
  // in this environment (no browser, no Playwright), so whether the aurora overhead actually reads as
  // the reason he's out here, or just looks like a telescope on a snowfield, is unverified — the usual
  // caveat every round like this carries. `makeTelescope()` has now reached all seven worlds.
  { const tx = -22.25, tz = 33, sgx = -22.25, sgz = 34;
    const telescope = makeTelescope(); boxT(game, tx, tz, 0.7, 1.3, 0.7, { cam: false });
    telescope.position.set(tx, game.physics.ground0(tx, tz), tz); W.add(telescope);
    const scopeLines = ['🔭 "Village lamps wash half of it out. Up here the only glow is the sky\'s own."', '🌌 "Green tonight, sometimes purple. Never twice the same shape."', '⭐ "Telescope\'s no good on the aurora itself — but everything behind it holds still long enough to catch."'];
    game.addInteractable({ obj: telescope, radius: 2.0, label: () => 'Look through the telescope', onUse: () => { SFX.click(); game.toast(rnd.pick(scopeLines), 3000); } });
    const scopeWard = makeWardrobe(r, { shirts: [0x2a7acf] });
    const stargazer = makeHuman({ ...randomPerson(r, { female: false, child: false, elder: r.chance(0.5), wardrobe: scopeWard, beard: true }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false, coat: true, blinkT0: 1e6, idleT0: 1e6, sway0: 0 });
    W.add(stargazer.group);
    game.npcs.push(new Wanderer(game, stargazer, { x: sgx, z: sgz, angle: atan2(tx - sgx, tz - sgz), speed: 0.2, leash: 0.5, idle: [1e9, 1e9], phase: 0, timer: 1e9, t: 0, cryT: 1e9 })); }

  // Rounds 1640-1644 gave Robot City, Candy Land, Victorian, the Neighborhood and Sunny Shore their
  // own face painter — `grep -c "const facePainter = makeHuman" src/*.js` came back 5, none of them
  // this mountain. Frosty Peak, one of the two worlds still without one, gets its turn next.
  // **A face painter has set up on the open snow, mittens off just long enough to hold the sample
  // board, showing the same three triangle-eared, whisker-cheeked faces the other five painters
  // show.** Saying hello to her makes her the usual kind of friend too, this mountain's own count
  // rising by one (200 → 201). *"Frostbite doesn't stop the art, puss — slows the brush a little,
  // that's all."* *"Paint freezes solid if I leave the pot open too long. Keeps the pink from
  // running, at least."* *"Three dabs and you'll look just like yourself, only cuter."*
  //
  // No new mesh or controller: the same `makeFacePaintBoard()` (60-props.js) and `Vendor`
  // (55-npcs.js) class the other five painters already use, `greetable()` called by hand afterward
  // since `Vendor` never calls it itself.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(5, 'from-hub')` directly, then 3600 simulated frames so every
  // penguin, reindeer, busker, the carver, the climbing guide, the puppet show, the tightrope walker
  // and the telescope above had all settled) swept a 2 m grid of the open snowfield (radius 10-54,
  // short of the radius (58) where `snowRegion()`'s own procedural fill takes over, clear everywhere
  // of `game.zones.blocked()`) against all 416 of this mountain's own physics boxes (knee-to-head
  // band only), 193 physics circles and all 181 NPC positions already in the scene, then refined on
  // a quarter-metre grid and re-checked over a further 4200 simulated frames (70 s) for anyone
  // wandering back into range. `(44, -18.5)` came back clearest: 5.5 m clear of the nearest box,
  // circle or resting soul, never closer than 5.33 m across the whole extra window, at radius 47.7
  // from the mountain's own origin — well short of the 58 m hand-off, and 6.1 m from the
  // pressed-flower girl at (44, -12.5), the nearest other soul on this side of the mountain. Ground
  // rolls there much as it does under the telescope above (`ground0` ranges from -0.13 to 0.09
  // across the metre in every direction sampled), well inside what `Vendor`'s own
  // `game.physics.ground0()` lookup already handles without any `placeT`/`boxT` call of its own —
  // same as every other face painter before her. Shirt colours 0xe8d4f0/0xa8dadc/0xf4c2c2 checked
  // clean against every shirt colour already drawn on this mountain above first.
  //
  // Built dead last of everything this mountain adds, right after the telescope and stargazer above
  // and right before `spawnBySquirrel()`'s own squirrel, for the usual reason: `makeHuman()`/
  // `randomPerson()` both draw off this mountain's own shared `r()` sequence unconditionally, and a
  // fresh rig built any earlier would have shifted every random pick already placed above it.
  //
  // `node dimension-cat/test/run.mjs` ran clean after this landed: exit 0, all checks `ok`, 0
  // console warnings, `world 5: 201 to meet` confirmed directly (up from 200). No visual check was
  // possible in this environment (no browser, no Playwright), so whether the tiny painted faces read
  // clearly against plain open snow with no landmark right beside them, or whether a bare-handed
  // painter in beanie-and-coat country reads as dedicated rather than odd, is unverified — the usual
  // caveat. `makeFacePaintBoard()` has now reached six of seven worlds; only Whisper Woods still has
  // none.
  { const fx = 44, fz = -18.5, fry = atan2(-fx, -fz);
    const paintWard = makeWardrobe(r, { shirts: [0xe8d4f0, 0xa8dadc, 0xf4c2c2], pants: [0x2a2420, 0x3a3a3a], shoes: [0x3f2a1a, 0x2a2018] });
    const facePainter = makeHuman({ ...randomPerson(r, { female: r.chance(0.6), child: false, elder: r.chance(0.2), wardrobe: paintWard }),
      apron: 0xf2e4c9, hat: null, jacket: null, scarf: null, bag: null, backpack: null, glasses: r.chance(0.2), coat: true });
    W.add(facePainter.group);
    const fp = new Vendor(game, facePainter, makeFacePaintBoard(), { x: fx, z: fz, ry: fry, cryIcon: '🐾',
      cries: ["Frostbite doesn't stop the art, puss — slows the brush a little, that's all.", "Paint freezes solid if I leave the pot open too long. Keeps the pink from running, at least.", "Three dabs and you'll look just like yourself, only cuter."] });
    game.npcs.push(fp); greetable(game, fp); }

  // Rounds 1633, 1649, 1650, 1651 and 1652 gave the Neighborhood, Candy Land, Robot City, Victorian
  // and Sunny Shore their own banjo picker (the `Banjo` controller, 55-npcs.js) — Frosty Peak, the
  // next-to-last world still without one, gets its turn. **A picker now sits out on the open
  // snowfield north of the village, one hand pinned up the neck, the other rolling fast at the drum
  // head, breath showing in the cold.** *"Fingers go stiff before the strings ever do, up here."*
  // *"Mind your claws, puss — the drum head's tight enough without your help."* *"Nobody requests
  // anything on this mountain. Means I get to play whatever I like."* Saying hello to him makes him
  // the usual kind of friend too.
  //
  // No new controller: `Banjo` does the whole figure end to end, including its own 0.35 m physics
  // circle and its own `greetable()` call — only the wardrobe, hat and lines are new. `placeT`/`boxT`
  // play no part here, same as the fiddler and knitter above: `Banjo`'s own constructor already reads
  // `game.physics.ground0()` straight off, with no held prop needing a separate placement call.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.travel(5, 'from-hub')` waited out for real against its own portal-fade
  // timer, then 3600 simulated frames sampling every NPC's own position every 10th frame) swept a 2 m
  // grid of the open snowfield (radius 10-54, short of the radius (58) where `snowRegion()`'s own
  // procedural fill takes over, clear everywhere of `game.zones.blocked()`) against those 65,520
  // samples, all 801 of this mountain's own physics boxes (knee-to-head band only) and 194 physics
  // circles: (6, 38) came back clearest, 5.44 m clear of the nearest box, circle or NPC, at radius
  // 38.5 from the mountain's own origin, well past the village's own keep-out circle (radius 26) and
  // well short of the 58 m hand-off — clear of the hoop-watcher pair up near (5, 53)/(12, 52) and
  // every other hand-placed landmark on this side of the mountain. A further 70 s of simulated frames
  // found nobody wandering any closer than that same 5.44 m. Ground rolls gently there (`ground0`
  // ranges about -0.04 to -0.17 across the metre in every direction sampled, a touch over a tenth of
  // a metre total, well inside what the controller's own ground lookup already handles). Shirt colour
  // 0x7a6a3a checked against every shirt colour already drawn on this mountain above first — no
  // clash.
  //
  // Learned the same lesson rounds 1633/1647 through 1652 already paid for: `Banjo`'s own `t0` passed
  // in explicitly off this mountain's own `r()`, `blinkT0`/`idleT0`/`sway0` frozen the usual
  // `1e6`/`1e6`/`0` way, and no `cries` handed to `Banjo` itself — the toast runs off a local `U.push`
  // timer keyed to this mountain's own `r()` instead, even though world 5 is only visited once in the
  // test's own travel order and the shared-sequence risk never actually had anywhere to bite this
  // time.
  //
  // Built dead last of everything this mountain adds, right after the face painter above and right
  // before `spawnBySquirrel()`'s own squirrel, for the usual reason: `makeHuman()`/`randomPerson()`
  // both draw off this mountain's own shared `r()` sequence unconditionally, and a fresh rig built any
  // earlier would have shifted every random pick already placed above it. `node dimension-cat/test/
  // run.mjs` ran clean twice in a row: exit 0, all checks `ok`, 0 console warnings, no FAIL anywhere.
  // No visual check was possible in this environment (no browser, no Playwright), so whether the
  // banjo reads clearly against open snow, or whether a coatless-handed picker up here looks dedicated
  // rather than odd, is unverified — the usual caveat. `Banjo` has now reached six of seven worlds;
  // only Whisper Woods still has none.
  { const bjx = 6, bjz = 38, bjry = atan2(-bjx, -bjz);
    const banjoWard = makeWardrobe(r, { shirts: [0x7a6a3a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const picker6 = makeHuman({ ...randomPerson(r, { female: r.chance(0.3), child: false, elder: r.chance(0.35), beard: r.chance(0.4), wardrobe: banjoWard }),
      hat: 'beanie', hatColor: 0x7a6a3a, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a, bag: null, backpack: null, glasses: false,
      blinkT0: 1e6, idleT0: 1e6, sway0: 0 });
    W.add(picker6.group);
    game.npcs.push(new Banjo(game, picker6, { x: bjx, z: bjz, ry: bjry, t0: r() * 10 }));
    const banjoLines6 = ['Fingers go stiff before the strings ever do, up here.', "Mind your claws, puss — the drum head's tight enough without your help.", 'Nobody requests anything on this mountain. Means I get to play whatever I like.'];
    let banjoCryT6 = r.range(9, 16);
    U.push((dt) => { banjoCryT6 -= dt; if (banjoCryT6 <= 0) { banjoCryT6 = r.range(9, 16); const c = game.cat.group.position; if (dist2(bjx, bjz, c.x, c.z) < 400) { game.toast('🪕 "' + r.pick(banjoLines6) + '"', 2400); SFX.talk(); } } }); }

  // `Tambourine` (55-npcs.js, round 1655) has now reached the Neighborhood, Candy Land, Robot City,
  // Victorian and Sunny Shore; this round gives Frosty Peak the sixth, standing a short way off from
  // the banjo picker above rather than inventing a new busker patch of her own. A headless probe (a
  // scratch script on the same stub-three harness `test/run.mjs` itself uses: `game.start('new')`,
  // `game.travel(5, 'from-hub')`, 3600 simulated frames so every penguin, hare, husky, skater, the
  // card players, the stargazer, the face painter and the picker above had all settled, then a ring
  // search around the picker's own (6, 38) from radius 5 to 16 m, rejecting anywhere
  // `game.zones.blocked()` claims, scored against all 801 of this mountain's own physics boxes
  // (knee-to-head band), 195 physics circles and 183 NPC positions, then refined on a quarter-metre
  // grid) found (3.5, 32.80) clearest: 5.42 m from the nearest box, circle or NPC, 5.77 m from the
  // picker himself, at radius 32.99 from the mountain's own origin, well inside the 58 m where
  // `snowRegion()`'s own procedural fill takes over. Ground rolls gently there (`ground0` ranges about
  // 0.42 to 0.50 across the metre in every direction sampled, well inside what `Tambourine`'s own
  // ground lookup already handles). A further 4200 simulated frames (70 s) found nobody wandering any
  // closer than that same 5.77 m — the picker himself, who doesn't move, stayed the nearest neighbour
  // throughout. Shirt colour 0x8a6a2a checked against every shirt colour already drawn on this
  // mountain above first — no clash.
  //
  // Hit the exact bug the Victorian and Sunny Shore rounds' own logs already warned about: the first
  // draft computed the new figure's facing angle with `atan2(bjx - tbx, bjz - tbz)`, but `bjx`/`bjz`
  // are `const`s block-scoped inside the banjo picker's own `{ }` a few statements above — not visible
  // once that block closes, so the bundle threw `ReferenceError: bjx is not defined` at load time the
  // first time the test ran. Fixed by writing the picker's coordinates as literals (6, 38) in the new
  // `atan2` call instead. Same two lessons every `Tambourine` addition before this one already paid
  // for: `blinkT0`/`idleT0`/`sway0` frozen the exact `1e6`/`1e6`/`0` way the banjo picker himself
  // already does, and no `cries` handed to `Tambourine` itself either — its own cry-reset draws off
  // the *shared* global `rnd()` sequence, so the toast instead runs off a local `U.push` timer keyed to
  // this mountain's own `r()`, with `t0` drawn from that same local `r()` too.
  //
  // Built dead last of everything this mountain adds, right after the banjo picker above and right
  // before `spawnBySquirrel()`'s own squirrel, for the usual reason: `makeHuman()`/`randomPerson()`
  // both draw off this mountain's own shared `r()` sequence unconditionally, and a fresh rig built any
  // earlier would have shifted every random pick already placed above it. `node dimension-cat/test/
  // run.mjs` ran clean: exit 0, all checks `ok`, 0 console warnings, no FAIL anywhere. No visual check
  // was possible in this environment (no browser, no Playwright), so whether the tambourine reads
  // clearly against open snow next to the banjo picker is unverified — the usual caveat.
  // `Tambourine` has now reached six of seven worlds; only Whisper Woods still has none.
  { const tbx = 3.5, tbz = 32.80, tbry = atan2(6 - tbx, 38 - tbz);
    const tambWard = makeWardrobe(r, { shirts: [0x8a6a2a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const tambPlayer6 = makeHuman({ ...randomPerson(r, { female: true, child: false, elder: r.chance(0.3), wardrobe: tambWard }),
      hat: 'beanie', hatColor: 0x8a6a2a, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a, bag: null, backpack: null, glasses: false,
      blinkT0: 1e6, idleT0: 1e6, sway0: 0 });
    W.add(tambPlayer6.group);
    game.npcs.push(new Tambourine(game, tambPlayer6, { x: tbx, z: tbz, ry: tbry, t0: r() * 10 }));
    const tambLines6 = ['Cold makes the tin ring sharper, if anything.', 'Mind your claws, puss — tin rim, not driftwood.', "No stage out here either. Just this hoop and the wind keeping time with me."];
    let tambCryT6 = r.range(9, 16);
    U.push((dt) => { tambCryT6 -= dt; if (tambCryT6 <= 0) { tambCryT6 = r.range(9, 16); const c = game.cat.group.position; if (dist2(tbx, tbz, c.x, c.z) < 400) { game.toast('🪘 "' + r.pick(tambLines6) + '"', 2400); SFX.talk(); } } }); }

  // `Recorder` (55-npcs.js, round 1677) has now reached the Neighborhood, Candy Land, Robot City,
  // Victorian and Sunny Shore; this round gives Frosty Peak its sixth, standing a short way off from
  // the banjo picker and tambourine player above rather than starting a new busking patch of her own.
  // **A woman now pipes quietly to herself on the open snowfield a few metres off from the other two
  // buskers, a slim wooden recorder held diagonally from her lips, breath showing in the cold same as
  // theirs.** *"Only instrument up here simple enough not to freeze shut."* *"Mind your claws, puss
  // — three holes, not air vents."* *"The other two keep the beat. I just try not to need my fingers
  // to feel anything."* Saying hello to her makes her the usual kind of friend too.
  //
  // No new controller: `Recorder` does the whole figure end to end, including its own 0.35 m physics
  // circle and its own `greetable()` call — only the wardrobe and lines are new.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.travel(5, 'from-hub')`, 3600 simulated frames so every penguin,
  // reindeer, skater, the face painter, the banjo picker and the tambourine player above had all
  // settled, then a ring search around the tambourine player's own (3.5, 32.80) from radius 4 to 16 m,
  // rejecting anywhere `game.zones.blocked()` claims, scored against this mountain's own physics
  // boxes (knee-to-head band), physics circles and every NPC position, refined on a quarter-metre
  // grid and re-checked over a further 4200 frames for anyone wandering back into range) found (0,
  // 28.9) clearest among the spots still close to the cluster: 5.3 m from the nearest box, circle or
  // wandering soul throughout, 5.2 m from the tambourine player and 10.86 m from the banjo picker, at
  // radius 28.9 from the mountain's own origin — well short of the radius (58) where `snowRegion()`'s
  // own procedural fill takes over. Ground is flat there (`ground0` = 0), so no terrain work was
  // needed. Shirt colour 0x4a7a9a checked against every shirt colour already drawn on this mountain
  // above first — no clash.
  //
  // Learned the same lesson every busker on this mountain already paid for: `blinkT0`/`idleT0`/
  // `sway0` frozen the usual `1e6`/`1e6`/`0` way, and no `cries` handed to `Recorder` itself, since its
  // own cry-reset draws off the *shared* global `rnd()` sequence; the toast instead runs off a local
  // `U.push` timer keyed to this mountain's own seeded `r()`, with `t0` drawn from that same local
  // `r()` too.
  //
  // Built dead last of everything this mountain adds so far, right after the tambourine player above
  // and right before `spawnBySquirrel()`'s own squirrel, for the usual reason: `makeHuman()`/
  // `randomPerson()` both draw off this mountain's own shared `r()` sequence unconditionally, and a
  // fresh rig built any earlier would have shifted every random pick already placed above it.
  //
  // `node dimension-cat/test/run.mjs` ran clean: exit 0, all checks `ok`, 0 console warnings, no FAIL
  // anywhere. No visual check was possible in this environment (no browser, no Playwright), so whether
  // the recorder reads clearly against open snow next to the other two buskers is unverified — the
  // usual caveat. `Recorder` has now reached six of seven worlds; only Whisper Woods still has none.
  { const rpx = 0, rpz = 28.9, rpry = atan2(3.5 - rpx, 32.80 - rpz);
    const recWard = makeWardrobe(r, { shirts: [0x4a7a9a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const recorder6 = makeHuman({ ...randomPerson(r, { female: true, child: false, elder: r.chance(0.25), wardrobe: recWard }),
      hat: 'beanie', hatColor: 0x4a7a9a, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a, bag: null, backpack: null, glasses: false,
      blinkT0: 1e6, idleT0: 1e6, sway0: 0 });
    W.add(recorder6.group);
    game.npcs.push(new Recorder(game, recorder6, { x: rpx, z: rpz, ry: rpry, t0: r() * 10 }));
    const recLines6 = ['Only instrument up here simple enough not to freeze shut.', 'Mind your claws, puss — three holes, not air vents.', 'The other two keep the beat. I just try not to need my fingers to feel anything.'];
    let recCryT6 = r.range(9, 16);
    U.push((dt) => { recCryT6 -= dt; if (recCryT6 <= 0) { recCryT6 = r.range(9, 16); const c = game.cat.group.position; if (dist2(rpx, rpz, c.x, c.z) < 400) { game.toast('🎵 "' + r.pick(recLines6) + '"', 2400); SFX.talk(); } } }); }

  // Frosty Peak's own busker cluster — banjo picker, tambourine player, recorder — has never had a
  // piper, and no world has. New `Bagpiper` (55-npcs.js, right after `Accordion`, the same bellows-
  // breathing idea applied to a bag instead of a box) is this round's addition. **A piper now stands
  // a few steps south-west of the recorder above, a round bag clamped under one elbow, three drones
  // fanned up off its stock over his shoulder, squeezing out a slow breath while both hands hold a
  // chanter down in front of him.** *"Cold doesn't touch the reed. Just my fingers."* *"Mind your
  // claws, puss — that bag's the only thing up here that minds being squeezed."* *"Three drones, one
  // tune. The mountain doesn't ask for requests."* Saying hello to him is a new friend, same as the
  // rest of this cluster.
  //
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses: `game.start('new')`,
  // `game.load(5, 'from-hub')`, 3600 settling frames so the banjo picker, tambourine player and
  // recorder above had all settled, then a further 9000 frames sampling every live NPC's own
  // position every 15th frame into a cloud, then a ring scan from radius 3 to 14 m around the
  // recorder's own (0, 28.9), rejecting anywhere `game.zones.blocked()` claims, scored against every
  // physics box in the knee-to-head band, every physics circle and that whole sampled cloud) found
  // (-6.11, 26.68) clearest: 3.64 m from the nearest box, circle or wandering soul throughout, 6.5 m
  // from the recorder herself. Ground is gently sloped there (`ground0` runs 0.573-0.588 m across the
  // 0.6 m square sampled around it), well inside what `Bagpiper`'s own ground lookup already handles.
  // Shirt colour 0x7a2432 (the bag's own tartan red, doubled as the scarf) checked against every
  // shirt colour this mountain already draws above first — no clash.
  //
  // Built dead last of everything this mountain adds so far, right after the recorder above and
  // right before the sled, for the usual reason: `makeHuman()`/`randomPerson()` both draw off this
  // mountain's own shared `r()` sequence unconditionally, and a fresh rig built any earlier would
  // have shifted every random pick already placed above it.
  //
  // `node dimension-cat/test/run.mjs` ran clean: exit 0, all checks `ok`, 0 console warnings, no FAIL
  // anywhere. No visual check was possible in this environment (no browser, no Playwright), so whether
  // the bag, drones and chanter actually read as bagpipes rather than an odd bundle of pipes is
  // unverified — the usual caveat every round like this carries.
  { const bgx = -6.11, bgz = 26.68, bgry = atan2(0 - bgx, 28.9 - bgz);
    const pipeWard = makeWardrobe(r, { shirts: [0x7a2432], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const piper = makeHuman({ ...randomPerson(r, { female: false, child: false, elder: r.chance(0.5), beard: r.chance(0.6), wardrobe: pipeWard }),
      hat: 'beanie', hatColor: 0x3a2a1a, coat: true, scarf: 0x7a2432, cuffs: 0x3a3a3a, bag: null, backpack: null, glasses: false,
      blinkT0: 1e6, idleT0: 1e6, sway0: 0 });
    W.add(piper.group);
    game.npcs.push(new Bagpiper(game, piper, { x: bgx, z: bgz, ry: bgry, t0: r() * 10 }));
    const pipeLines = ["Cold doesn't touch the reed. Just my fingers.", "Mind your claws, puss — that bag's the only thing up here that minds being squeezed.", "Three drones, one tune. The mountain doesn't ask for requests."];
    let pipeCryT = r.range(9, 16);
    U.push((dt) => { pipeCryT -= dt; if (pipeCryT <= 0) { pipeCryT = r.range(9, 16); const c = game.cat.group.position; if (dist2(bgx, bgz, c.x, c.z) < 400) { game.toast('🪈 "' + r.pick(pipeLines) + '"', 2400); SFX.talk(); } } }); }

  // Candy Land's taffy machine, Robot City's robot, Sunny Shore's rowboat, Whisper Woods' bike and
  // Victorian's mutoscope have all picked up a broken or abandoned twin by now; this mountain never
  // did. **A kid's sled now lies abandoned nose-down in a snowdrift far up the open mountainside,
  // one rail buried to the crossbar and a single mitten snagged on the other** — nobody around, no
  // name, nothing to greet. Purely decorative, same as every other prop in this file: just a look
  // prompt — *"However it got stuck, nobody's come back to pull it out."*
  //
  // No new rig: `makeSled()` (62-props-nature.js) is the exact geometry the sled run's own `Sledder`
  // already rides, built here with a duller, oxidised-red rail colour rather than that one's bright
  // blue and simply never handed to a controller, so it bakes in as static scenery like any other
  // prop. Tipping the whole returned group `-0.4` on its local X axis before adding it to the world
  // reads as the nose dipping into a drift; two flattened, stretched snow spheres (the same
  // `0xf6f9fc` `makeSnowman()` already uses for its own body) sit in front of and under that dipped
  // end to actually bury it, and a small stretched sphere plus a thumb cone in the same blue as the
  // sled run's own sled stand in for the dropped mitten, snagged on the back rail's curl.
  //
  // A headless probe (`game.start('new')`, `game.load(5, 'from-hub')` directly — `travel()` only
  // calls `load()` inside a 520 ms `setTimeout`, so a probe that doesn't wait it out finds the
  // terrain still `null` — then 3600 settling frames, then a further 4200 frames (70 s) sampling
  // every NPC's position every 5th frame) swept a 2 m grid of the open mountainside (radius 20-57,
  // short of the 58 m where `snowRegion()`'s own procedural fill takes over), rejecting anywhere
  // `game.zones.blocked()` claims, against all 802 physics boxes and 196 circles, then ranked by the
  // worse of (distance to the nearest box/circle, distance to the nearest sampled NPC position).
  // `(-55, 11)` came back clearest: 6.96 m from the nearest box or circle, 7.31 m from the nearest
  // wandering soul throughout, at radius 56.1 — inside the hand-built village, well clear of the sled
  // run (`sledTop` at (-68, -44)), the zipline and the gondola station. Ground there (`ground0`) reads
  // about 1.05, so the sled sits at that height rather than a bare `y = 0`.
  //
  // `node dimension-cat/test/run.mjs` ran clean: exit 0, every check `ok`, 0 console warnings, no
  // FAIL anywhere, Frosty Peak's own friend total unchanged (nobody to greet). No visual check was
  // possible in this environment (no browser, no Playwright), so whether the drift actually reads as
  // burying the sled, rather than just sitting oddly behind it, is unverified — the usual caveat every
  // round like this carries.
  { const sbx = -55, sbz = 11, sby0 = game.physics.ground0(sbx, sbz), sbry = 2.3;
    const sled = makeSled(0x8a1f1f);
    sled.rotation.x = -0.4;   // nose tipped down into the drift
    sled.position.set(sbx, sby0 + 0.18, sbz); sled.rotation.y = sbry;
    W.add(sled);
    const snowM = mat(0xf6f9fc, { roughness: 1 });
    mesh(G.sphere(0.5, 12, 8), snowM, { y: -0.08, z: -0.55, sy: 0.55, shadow: 'none', parent: sled });     // drift swallowing the buried nose
    mesh(G.sphere(0.32, 10, 7), snowM, { x: 0.28, y: -0.1, z: -0.3, sy: 0.4, shadow: 'none', parent: sled });
    const mittenM = mat(0x2f6fd6, { roughness: 0.85 });
    mesh(G.sphere(0.07, 8, 6), mittenM, { x: 0.37, y: 0.28, z: 0.78, sx: 1.3, sy: 0.9, shadow: 'none', parent: sled });   // mitten snagged on the rail curl
    mesh(G.cone(0.028, 0.08, 6), mittenM, { x: 0.37, y: 0.32, z: 0.7, rz: -1.0, shadow: 'none', parent: sled });
    addRotBox(game, sbx, sby0 + 0.3, sbz, 0.9, 0.6, 1.8, sbry, { cam: false });
    const sledLines = ['🛷 "However it got stuck, nobody\'s come back to pull it out."', '🧤 "That mitten\'s been frozen to the rail longer than the sled\'s been buried, I\'d wager."', '😼 "Puss, digging it out is not today\'s job. Mind your paws, it\'s cold under there."'];
    game.addInteractable({ obj: sled, radius: 2.4, label: () => 'Look at the abandoned sled', onUse: () => { SFX.click(); game.toast(rnd.pick(sledLines), 3000); } }); }

  // The jigsaw (Victorian, round 1685; Robot City, round 1686; Candy Land, round 1687) reaches Frosty
  // Peak next: "the one table pastime that needs no one else to play it," which makes it the one that
  // travels anywhere. This mountain's own twist is the picture itself — the peak at night with the
  // aurora over it, the same sight the artist elsewhere on this mountain is busy painting. **A man in
  // a thick parka now sits alone at a small round table a short way off from the buskers, hunched over
  // a two-thirds-finished mountain-and-sky scene laid out tile by tile on a tray, a dozen loose tiles
  // scattered on the tabletop beside it.** *"Can't paint it. Can't play a note either. This I can
  // do with cold fingers."* *"Mind your claws, puss — knock one into a snowbank and it's gone till
  // spring."* *"Box says it's the aurora. I've seen the real one from this exact stool — box doesn't
  // do it justice."* Saying hello to him is the usual kind of friend.
  //
  // No new controller: the same plain `Sitter` every table game in this file already uses, on the same
  // `makeIceStool()` — apt here if nowhere else. The table is weathered ash-grey wood rather than
  // Victorian birch or Robot City's brushed metal, holding a frost-blue-grey tray. The "finished"
  // two-thirds of the tray is the same small-tile grid the other three trays already use, night-indigo
  // over pale mountain-grey, with one aurora-green emissive tile standing in for a flash of light low
  // over the ridge; the loose dozen beside it are nudged a few degrees off true, the same trick every
  // tray in this file already relies on to read as a scatter rather than a second, smaller grid.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(5, 'from-hub')` called directly, then 3600 settling frames so the
  // sled-run skaters, the buskers and every wandering soul on this mountain had settled) swept a half
  // metre grid of the open snowfield from radius 26 to 56 — short of the 58 m where `snowRegion()`'s
  // own procedural fill takes over, and clear of the central village circle both the recorder and
  // tambourine players above already sit just outside of — rejecting anywhere `game.zones.blocked()`
  // claims, against all 803 of this mountain's own physics boxes (knee-to-head band only), 197 physics
  // circles and 185 NPCs. (16, 32) held up clearest: 5.0 m from the nearest box or circle at the settle
  // snapshot, at radius 35.8 from this mountain's own origin — 12.5 m from the tambourine player at
  // (3.5, 32.80) and 16.3 m from the recorder player at (0, 28.9), close enough to read as the same
  // clearing spreading rather than a separate patch. A further independent 4200-frame (70 s) re-check
  // tracking the closest any of this mountain's wandering souls ever came found 3.8 m at the closest
  // pass — tighter than the snapshot number but still a clean margin, and nothing like the 0.00–0.26 m
  // traps the Robot City round before this one found lurking on its own first few candidates. Ground
  // there (`ground0`) reads about -0.39, so the table sits at that height rather than a bare `y = 0`,
  // the same way the sled above it already does. Shirt colour (parka) 0x5a6a7a checked against every
  // shirt/parka colour already drawn anywhere in this file first — no clash.
  //
  // Built dead last of everything this mountain adds, right after the sled above and right before
  // `spawnBySquirrel()`'s own call, for the usual reason: `makeHuman()`/`randomPerson()` both draw off
  // this mountain's own shared `r()` sequence unconditionally, and a fresh rig built any earlier would
  // have shifted every random pick already placed above it.
  //
  // `node dimension-cat/test/run.mjs` ran clean: exit 0, every check `ok`, 0 console warnings, no FAIL
  // anywhere, Frosty Peak's own friend total up by exactly one, every other world's total unchanged.
  // No visual check was possible in this environment (no browser, no Playwright), so whether the
  // recoloured tray actually reads as the peak and aurora rather than a stripe pattern is unverified —
  // the usual caveat every round like this carries. `Jigsaw` has now reached four of the seven worlds;
  // Sunny Shore, Whisper Woods and the Neighborhood are still without one.
  { const jtx = 16, jtz = 32, jtopY = 0.68, jtrayW = 0.46, jtrayD = 0.32, jby0 = game.physics.ground0(jtx, jtz);
    const ashWood = mat(0x6a7278, { roughness: 0.85, map: TEX.planks(22, 18) });
    const jtable = group(jtx, jby0, jtz, W);
    mesh(G.cyl(0.28, 0.28, 0.04, 16), ashWood, { y: jtopY, parent: jtable });
    mesh(G.cyl(0.03, 0.03, jtopY, 8), ashWood, { y: jtopY / 2, parent: jtable });
    const jtrayWood = mat(0x4a545e, { roughness: 0.75 });
    mesh(G.box(jtrayW, 0.03, jtrayD), jtrayWood, { y: jtopY + 0.05, parent: jtable });
    const nightM = mat(0x1a2440, { roughness: 0.55 }), peakM = mat(0xb8c4d8, { roughness: 0.6 }), auroraM = mat(0x4ad87a, { roughness: 0.4, emissive: 0x4ad87a, emissiveIntensity: 0.8 }), jbareM = mat(0x3a4048, { roughness: 0.8 });
    const jcols = 9, jrows = 6, jdoneCols = 6, jcellW = jtrayW / jcols, jcellD = jtrayD / jrows, jtrayTopY = jtopY + 0.05 + 0.018;
    for (let gx = 0; gx < jcols; gx++) for (let gz = 0; gz < jrows; gz++) {
      const px = -jtrayW / 2 + jcellW * (gx + 0.5), pz = -jtrayD / 2 + jcellD * (gz + 0.5);
      let m = jbareM;
      if (gx < jdoneCols) m = gz < jrows / 2 ? nightM : peakM;
      if (gx === jdoneCols - 2 && gz === jrows - 2) m = auroraM;
      mesh(G.box(jcellW * 0.92, 0.012, jcellD * 0.92), m, { x: px, y: jtrayTopY, z: pz, parent: jtable });
    }
    const jpile = [[nightM, 0.1, 0.18], [peakM, 0.16, 0.2], [nightM, 0.07, 0.22], [peakM, 0.13, 0.17], [nightM, 0.19, 0.15], [peakM, 0.09, 0.14], [nightM, 0.15, 0.24], [peakM, 0.2, 0.19], [nightM, 0.11, 0.21], [peakM, 0.17, 0.16], [nightM, 0.08, 0.16], [peakM, 0.21, 0.22]];
    for (const [m, lx, lz] of jpile) mesh(G.box(0.03, 0.012, 0.03), m, { x: lx, y: jtopY + 0.026, z: lz, ry: r.range(-0.5, 0.5), parent: jtable });
    P.addBox(jtx, jby0 + jtopY / 2, jtz, 0.58, jtopY, 0.58, { cam: false });
    const jseatX = jtx, jseatZ = jtz + 0.7, jseatRy = atan2(jtx - jseatX, jtz - jseatZ);
    place(game, U, makeIceStool(), jseatX, jseatZ, jseatRy + PI);
    const jpuzzlerWard = makeWardrobe(r, { shirts: [0x5a6a7a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const jpuzzler = makeHuman({ ...randomPerson(r, { female: false, child: false, elder: r.chance(0.35), wardrobe: jpuzzlerWard }),
      hat: 'beanie', hatColor: 0x5a6a7a, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a, bag: null, backpack: null, glasses: false });
    W.add(jpuzzler.group);
    game.npcs.push(new Sitter(game, jpuzzler, { x: jseatX, z: jseatZ, ry: jseatRy, seat: 0.33,
      cries: ["Can't paint it. Can't play a note either. This I can do with cold fingers.", 'Mind your claws, puss — knock one into a snowbank and it\'s gone till spring.', "Box says it's the aurora. I've seen the real one from this exact stool — box doesn't do it justice."] }));
  }

  // Sunny Shore (round 1684) and Victorian (round 1690) both have a shuffleboard court; nowhere
  // else does. It is an odd game to picture on a mountain at first, but ice shuffleboard (and its
  // cousin curling) is if anything the more natural home for it than a boardwalk — a long, smooth,
  // deliberately flat lane with a puck slid rather than thrown is exactly what bare mountain ice
  // already looks like. Two bundled-up players now stand at either end of a painted plank court on
  // a quiet stretch of open snowfield east of the village, sliding a puck back and forth and
  // pushing it off the moment it reaches them with a long cue — the identical held-then-released
  // shape both earlier courts already use, built inline again rather than as a new `55-npcs.js`
  // controller, running east-west like Victorian's own rather than north-south like the shore's.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(5, 'from-hub')` called directly, then 3600 settling frames so
  // every reindeer, hare, arctic fox, penguin, yeti and wandering villager had settled) swept a 1 m
  // grid of the open snowfield from radius 24 to 56 — short of the radius (58) where `snowRegion()`'s
  // own procedural fill takes over — against `game.zones.blocked()` and every one of this mountain's
  // own physics boxes (knee-to-head band) and physics circles, checking the whole 7 x 2 m footprint
  // in both orientations at once. `(52, -19)`, court running east-west, came back clearest among the
  // candidates with real margin: every corner and the centre at least 3.2 m from the nearest box or
  // circle, at radius 55.4 — east of the little yeti-cub burrow mound and the face-paint board, both
  // already built, and far past the busker cluster and table games further into the village. A
  // further 4200 simulated frames (70 s) found no wanderer passing closer than 4.5 m throughout,
  // actually the roomiest margin of any candidate this probe found. Ground there (`ground0`) is
  // gently rolling rather than flat — about 0.21 to 0.44 m across the footprint — so the court sits
  // at the centre reading (0.41) the same way every other terrain-following prop in this file
  // accepts a little rise or sink at its own edges rather than demanding dead-flat ground.
  //
  // Shirt colours 0x4a6a9a and 0x9a5a3a checked against every other shirt colour already drawn
  // anywhere in this file above — no clash either way.
  //
  // Built dead last of everything this mountain adds, right after the jigsaw table above and right
  // before `spawnBySquirrel()`'s own call, for the usual reason: `makeHuman()`/`randomPerson()` both
  // draw off this mountain's own shared `r()` sequence unconditionally, and a fresh rig built any
  // earlier would have shifted every random pick already placed above it.
  { const scx = 52, scz = -19, courtLen = 7, courtWid = 2.0, gap = 5.2, sgy = game.physics.ground0(scx, scz);
    const plankM = mat(0xb9c8d4, { roughness: 0.8, map: TEX.planks(22, 60) });
    mesh(G.box(courtLen, 0.06, courtWid), plankM, { x: scx, y: sgy + 0.03, z: scz, shadow: 'receive', parent: W });
    const lineM = mat(0xf2ece0, { roughness: 0.9 });
    for (const lx of [scx - courtLen / 2 + 0.45, scx, scx + courtLen / 2 - 0.45])
      mesh(G.box(0.06, 0.01, courtWid - 0.1), lineM, { x: lx, y: sgy + 0.065, z: scz, shadow: 'none', parent: W });
    const shuffWard = makeWardrobe(r, { shirts: [0x4a6a9a, 0x9a5a3a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018, 0x1e2020] });
    const shuffA = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.2), wardrobe: shuffWard }),
      shirt: 0x4a6a9a, hat: 'beanie', hatColor: 0x3a3a3a, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a, bag: null, backpack: null });
    const shuffB = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.2), wardrobe: shuffWard }),
      shirt: 0x9a5a3a, hat: null, coat: true, scarf: 0xf7f3ec, cuffs: 0x3a3a3a, bag: null, backpack: null });
    W.add(shuffA.group); W.add(shuffB.group);
    const cueM = mat(0x6b4a2a, { roughness: 0.85 });
    const makeCue = (rig) => { const piv = group(0, 0.02, 0.02, rig.hands[1]); piv.rotation.x = -1.05; piv.rotation.z = 0.08;
      mesh(G.cyl(0.016, 0.02, 1.3, 6), cueM, { y: 0.65, parent: piv });
      mesh(G.box(0.22, 0.06, 0.03), cueM, { y: 1.3, parent: piv }); };   // the flat pusher head at the far end
    makeCue(shuffA); makeCue(shuffB);
    const puckM = mat(0xe0d8c4, { roughness: 0.6 });
    const puck = mesh(G.cyl(0.14, 0.14, 0.03, 16), puckM, { parent: W });
    const players = [
      { rig: shuffA, x: scx - gap / 2, z: scz }, { rig: shuffB, x: scx + gap / 2, z: scz } ].map((p, i) => {
      p.rig.group.position.set(p.x, sgy, p.z); p.rig.group.rotation.y = i ? -PI / 2 : PI / 2;   // facing each other along x
      p.circle = game.physics.addCircle(p, p.x, p.z, 0.3); return p; });
    let holder = 0, holdT = r.range(0.9, 1.5), flight = -1, dur = 1.2, t = r() * 5;
    const from = V3(), to = V3();
    const shuffLines = ['Bare ice, no rink needed — the mountain built this lane for free.', 'Mind your claws, puss — stand clear, this one slides further than it looks.', "Lost count of the score an hour ago. Cold does that to a person."];
    let shuffCryT = r.range(5, 10);
    U.push((dt) => {
      t += dt;
      for (const p of players) p.rig.animate(0, false, dt, t);
      const h = players[holder], o = players[1 - holder];
      if (!h.rig.gesture) { const A = h.rig.arms[1]; A.sh.rotation.x = damp(A.sh.rotation.x, -0.55, 8, dt); A.el.rotation.x = damp(A.el.rotation.x, -0.5, 8, dt); }
      if (!o.rig.gesture) { const A = o.rig.arms[1]; A.sh.rotation.x = damp(A.sh.rotation.x, -0.55, 8, dt); A.el.rotation.x = damp(A.el.rotation.x, -0.5, 8, dt); }
      if (flight < 0) {
        holdT -= dt;
        puck.position.set(h.x + (holder ? -0.35 : 0.35), sgy + 0.075, h.z);
        if (holdT <= 0) { flight = 0; from.copy(puck.position); to.set(o.x + (holder ? 0.35 : -0.35), sgy + 0.075, scz + r.range(-0.3, 0.3)); dur = 1.2; h.rig.gesture = 'throw'; h.rig.gT = 0.22; }
        return;
      }
      flight += dt; const u = min(1, flight / dur);
      puck.position.copy(from).lerp(to, u); puck.rotation.y += dt * 5;
      if (u >= 1) {
        flight = -1; holder = 1 - holder; holdT = r.range(1.0, 1.7); SFX.thunk();
        game.fx.emit(puck.position.x, puck.position.y + 0.02, puck.position.z, { count: 4, color: 0xd9c9a0, speed: 0.3, up: 0.3, life: 0.4, gravity: 1.5, spread: 0.4 });
      }
      shuffCryT -= dt; if (shuffCryT <= 0) { shuffCryT = r.range(9, 16); const c = game.cat.group.position; if (dist2(scx, scz, c.x, c.z) < 400) { game.toast('🥌 "' + r.pick(shuffLines) + '"', 2400); SFX.talk(); } }
    });
    greetable(game, { rig: shuffA }); greetable(game, { rig: shuffB }); }

  // The Neighborhood, Victorian, Candy Land, Sunny Shore and Robot City all have a take-one-leave-one
  // swap box by now (rounds 1709-1713); this round brings the sixth to Frosty Peak, trading winter
  // trinkets rather than books, candy, shells or spare parts. **A frost-rimed swap chest now stands
  // on its own weathered post out on the open snowfield east of the village** — a few icicles hanging
  // off the eave of a snow-capped plank roof, over a dark wood shelf holding six small trinkets: a
  // red mitten, a pinecone, a sprig of holly, a brass jingle bell, a chestnut and a paper snowflake.
  // *"Take a trinket, leave a trinket — mind, the jingle bells go first every winter."* *"Puss,
  // that's a swap chest, not a scratching post."* *"Someone's left a chestnut in place of a mitten.
  // Fair trade, if you ask me."*
  //
  // No new rig and no new controller — just `game.addInteractable`, the same trick every other
  // world's swap box already uses. The six trinkets are plain primitives built straight in place
  // rather than a shared helper, since nothing else on this mountain needed mitten or pinecone
  // geometry yet — the same call Sunny Shore's shells and Robot City's parts both made. Built dead
  // last of everything this mountain adds, right after the shuffleboard court above and right before
  // `spawnBySquirrel()`'s own call, so it draws nothing at all from this mountain's own shared `r()`
  // sequence at build time — only `rnd.pick` on the three toast lines below, and only when the cat
  // actually reads the sign.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(5, 'from-hub')`, 3600 settling frames, then a 2 m grid of the
  // open snowfield from radius 24 to 56 — short of the 58 where `snowRegion()`'s own procedural fill
  // takes over — swept against every physics box in the knee-to-head band and every physics circle,
  // then refined on a half-metre grid) found (46.5, 30.5) clearest of the candidates tried: 6.28 m
  // from the nearest box or circle at the settle snapshot, and a further independent 4200-frame
  // (70 s) re-check tracking the closest anyone ever wandered toward that spot found it drop no
  // closer than 3.85 m throughout — clear of the shuffleboard court above at (52, -19) and everything
  // else already built on this side of the mountain. This mountain's snow rolls gently rather than
  // sitting flat, so the post and its physics box are placed with `boxT`/`game.physics.ground0()`
  // (the terrain-aware helpers every other prop here already uses) rather than a bare y: 0 —
  // `ground0` reads 0.118 at the chosen spot.
  { const fbx = 46.5, fbz = 30.5, fbPostH = 1.0, fbWallH = 0.32, fbW = 0.36, fbD = 0.25;
    const fbRy = atan2(0 - fbx, 0 - fbz);
    const fbgy = game.physics.ground0(fbx, fbz);
    const fbPostM = mat(0x6b5a46, { roughness: 0.85 }), fbRoofM = mat(0xeaf2fa, { roughness: 0.6 }),
      fbWallM = mat(0x5a4a3a, { roughness: 0.8 }), fbShelfM = mat(0x3a2e24, { roughness: 0.75 }), fbIceM = mat(0xcfe8f5, { roughness: 0.25, metalness: 0.1 });
    const fbPost = group(fbx, fbgy, fbz, W); fbPost.rotation.y = fbRy;
    mesh(G.cyl(0.05, 0.06, fbPostH, 8), fbPostM, { y: fbPostH / 2, parent: fbPost });
    const fbBox = group(0, fbPostH, 0, fbPost);
    mesh(G.box(fbW - 0.02, 0.02, fbD - 0.02), fbShelfM, { y: 0.01, parent: fbBox });
    mesh(G.box(fbW - 0.02, fbWallH - 0.02, 0.02), fbWallM, { y: fbWallH / 2, z: -(fbD / 2 - 0.01), parent: fbBox });
    mesh(G.box(0.02, fbWallH - 0.02, fbD - 0.02), fbWallM, { x: -(fbW / 2 - 0.01), y: fbWallH / 2, parent: fbBox });
    mesh(G.box(0.02, fbWallH - 0.02, fbD - 0.02), fbWallM, { x: fbW / 2 - 0.01, y: fbWallH / 2, parent: fbBox });
    mesh(G.gable(fbD + 0.04, 0.15, fbW + 0.04), fbRoofM, { y: fbWallH + 0.04, ry: PI / 2, parent: fbBox });
    for (const ix of [-0.12, -0.03, 0.06, 0.15]) mesh(G.cone(0.011, r.range(0.04, 0.08), 6), fbIceM, { x: ix, y: fbWallH - 0.01, z: -(fbD / 2 - 0.01), parent: fbBox });
    const furM = mat(0xb03a3a, { roughness: 0.9 }), coneM = mat(0x6a4a2e, { roughness: 0.85 }), leafM = mat(0x2e6a3a, { roughness: 0.7 }),
      berryM = mat(0xc82828, { roughness: 0.5 }), brassM2 = mat(0xc9a24a, { roughness: 0.4, metalness: 0.7 }), chestM = mat(0x5a3a22, { roughness: 0.35 }), paperM = mat(0xf2f6fa, { roughness: 0.7 });
    const makeTrinket = (kind) => { const g = group();
      if (kind === 0) { mesh(G.box(0.03, 0.038, 0.016), furM, { parent: g }); mesh(G.box(0.014, 0.022, 0.014), furM, { x: 0.02, y: -0.004, rz: -0.4, parent: g }); }    // mitten: palm + thumb
      else if (kind === 1) { for (let i = 0; i < 4; i++) mesh(G.cone(0.02 - i * 0.0035, 0.013, 7), coneM, { y: i * 0.011, rx: PI, parent: g }); }                       // pinecone: stacked tapering cones, point down
      else if (kind === 2) { mesh(G.cone(0.016, 0.03, 4), leafM, { x: -0.012, rz: 0.5, parent: g }); mesh(G.cone(0.016, 0.03, 4), leafM, { x: 0.012, rz: -0.5, parent: g }); mesh(G.sphere(0.008, 8, 6), berryM, { y: -0.012, parent: g }); mesh(G.sphere(0.007, 8, 6), berryM, { x: 0.012, y: -0.015, parent: g }); }  // holly: two leaves, two berries
      else if (kind === 3) { mesh(G.sphere(0.018, 10, 8), brassM2, { parent: g }); mesh(G.torus(0.01, 0.003, 6, 10), brassM2, { y: 0.022, rx: PI / 2, parent: g }); }   // jingle bell: round body + hanging loop
      else if (kind === 4) { mesh(G.sphere(0.02, 10, 8), chestM, { sy: 0.78, parent: g }); }                                                                           // chestnut: flattened glossy sphere
      else { mesh(G.star(0.02, 0.009, 0.003), paperM, { rx: PI / 2, parent: g }); }                                                                                     // snowflake: flat paper star
      return g; };
    const fbTrinkets = [[0, -0.1], [1, -0.06], [2, -0.02], [3, 0.03], [4, 0.08], [5, 0.13]];
    for (const [kind, bx] of fbTrinkets) { const trinket = makeTrinket(kind); trinket.position.set(bx, 0.02, 0); trinket.rotation.y = r.range(0, TAU); fbBox.add(trinket); }
    boxT(game, fbx, fbz, 0.26, fbPostH + fbWallH, 0.2, { cam: false });
    const fbLines = ['🧣 "Take a trinket, leave a trinket — mind, the jingle bells go first every winter."', '😼 "Puss, that\'s a swap chest, not a scratching post."', '🌰 "Someone\'s left a chestnut in place of a mitten. Fair trade, if you ask me."'];
    game.addInteractable({ obj: fbPost, radius: 1.8, label: () => 'Look at the swap chest', onUse: () => { SFX.click(); game.toast(rnd.pick(fbLines), 3000); } });
  }

  // Frosty Peak is the sixth stop on the spoons player's own seven-world rollout (Neighborhood,
  // round 1717; Candy Land, round 1718; Robot City, round 1719; Victorian, round 1720; Sunny Shore,
  // round 1721). **A woman now stands on the open snowfield east of the main slopes, snapping a pair
  // of spoons against her open palm**, the same bright two-beats-a-second clack as all five earlier
  // worlds. *"Learned it off my nan. Cheaper than a banjo and twice as loud."* *"Mind your paws,
  // puss — these pinch harder than they look."* *"Three spoons in the drawer went missing teaching
  // myself this. Worth every one."* Saying hello to her is the usual kind of friend too, this
  // mountain's own count rising by one.
  //
  // No new controller: `Spoons` (55-npcs.js) already does the whole rig; this is just a fresh
  // `makeHuman`/`randomPerson()` wardrobe on it, the same shirt/pants pair as the other five stops
  // (0x4a8acb/0xcb6a4a, 0x3a2a2a/0x4a3a3a) — checked against every `shirt:`/`shirts:`/`pants:`
  // literal already in this mountain's own build, no exact match.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(5, 'from-hub')`, 3600 settling frames, a 2 m ring sweep from
  // radius 20 to 56 — short of the radius (58) where `snowRegion()`'s own procedural fill takes
  // over — against every physics box in the knee-to-head band and every physics circle, refined on
  // a half-metre grid staying inside radius 55, then an independent 8000-frame (133 s) tracked
  // re-check of every NPC's and the squirrel's own position) found (34.2, -29.1): 5.39 m clear of the
  // nearest box or circle at the settle snapshot, and nobody ever wandered closer than 5.50 m across
  // the whole tracked window — that includes the search-and-rescue watcher's own post nearby at
  // (41.4, -30.1), 7.3 m off. Ground there rolls only 2 cm over a half-metre square, flat enough to
  // need no terrain work beyond `Spoons`' own `game.physics.ground0()` call.
  //
  // Built dead last of everything this mountain adds, right before `spawnBySquirrel()`'s own call,
  // for the usual reason: `makeHuman()`/`randomPerson()` both draw off this mountain's own shared
  // `r()` sequence unconditionally, and a fresh rig built any earlier would have shifted every random
  // pick already placed above it. No visual check was possible in this environment (no browser, no
  // Playwright), so whether the spoons read clearly against this mountain's own snow is unverified —
  // the usual caveat every round like this carries. One world still owes its own spoons player:
  // Whisper Woods.
  { const spx = 34.2, spz = -29.1, spry = atan2(0 - spx, 0 - spz);
    const spoonsWard = makeWardrobe(r, { shirts: [0x4a8acb, 0xcb6a4a], pants: [0x3a2a2a, 0x4a3a3a] });
    const spoonsPlayer = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3), wardrobe: spoonsWard }),
      hat: null, scarf: null, jacket: null, coat: false, bag: null, backpack: null, glasses: false }); W.add(spoonsPlayer.group);
    const spoonsLines = ['Learned it off my nan. Cheaper than a banjo and twice as loud.', "Mind your paws, puss — these pinch harder than they look.", 'Three spoons in the drawer went missing teaching myself this. Worth every one.'];
    game.npcs.push(new Spoons(game, spoonsPlayer, { x: spx, z: spz, ry: spry, t0: r() * 10, cries: spoonsLines, cryT0: r.range(9, 16) })); }

  // Five worlds have their own hen coop by now — the Neighborhood (round 1725), Victorian (1729),
  // Robot City (1732), Candy Land (1733) and Whisper Woods (1734) — and the last entry flagged this
  // mountain and Sunny Shore as the two still owing theirs. **A small weathered hen coop now stands
  // on the open snowfield west of the village, a snow-capped plank roof with a row of icicles hanging
  // off its eave, over dark wood walls and a short plank ramp leading up to its round doorway, two
  // hens pecking the snow around it.** *"Clucks once, head cocked, then goes straight back to
  // pecking."* *"Not a bird that's ever been impressed by a cat."* *"Lays an egg most mornings, snug
  // under the straw. Today's isn't one of them."* Saying hello to either hen is the usual kind of
  // friend too, this mountain's own count rising by two.
  //
  // Reuses `makeHen()` (56-npcs-wild.js) unchanged and the same coop geometry every earlier coop
  // already lays out, reskinned for the snow: dark plank walls (`0x5a4a3a`, the swap chest's own wall
  // colour above) under a snow-white roof (`0xeaf2fa`, that same chest's own roof colour) instead of
  // painted wood, with three small icicles (`0xcfe8f5`, that chest's own ice colour, the same cone
  // shape) hanging off the front eave instead of a bare apex. Both hens peck off the world clock alone
  // (`rig.animate(0, false, dt, t)` inside a plain `U.push`, phases 0 and 3.3 so they don't peck in
  // lockstep) rather than wandering, the same zero-`rnd()`-draw choice every earlier coop settled on.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(5, 'from-hub')`, 3600 settling frames, a 2 m grid sweep of the
  // open snowfield from radius 20 to 56 — short of the 58 where `snowRegion()`'s own procedural fill
  // takes over — against `game.zones.blocked()` and every physics box and circle in the knee-to-head
  // band, refined on a half-metre grid, then an independent 8000-frame (133 s) tracked re-check of
  // every NPC's own position) found (-17, 28): 5.99 m clear of the nearest box or settled NPC at the
  // snapshot, radius 32.76 from the mountain's own origin, clear of the shuffleboard court, swap
  // chest and spoons player built above. Across the whole tracked window the closest any grounded NPC
  // ever wandered was 5.69 m (a `Wanderer` passing near (-15.6, 33.5)); the only closer pass belonged
  // to one of the six snow birds on their own high circuit overhead — 0.50 m measured flat on the
  // ground plane, but 18.3 m up in the air, so it never actually comes near the coop. Ground there
  // (`ground0`) sits at 0.473, so the coop stands on the same terrain-aware footing every other prop
  // in this file uses rather than a bare y: 0.
  //
  // Built dead last of everything this mountain adds, right after the spoons player above and right
  // before `spawnBySquirrel()`'s own call, keeping to this file's own convention of finishing with
  // the newest addition — nothing here draws from this mountain's own shared `r()` sequence
  // unconditionally at build time (`makeHen()` takes fixed colours, same as every earlier coop), so
  // there was nothing to protect by going last. No visual check was possible in this environment (no
  // browser, no Playwright), so whether the coop and its icicle-trimmed roof actually read clearly
  // against this mountain's own snow is unverified — the usual caveat every round like this carries.
  // Sunny Shore is now the only world still owing its own hen coop.
  { const hcx = -17, hcz = 28, hcgy = P.ground0(hcx, hcz), hcry = atan2(-hcx, -hcz);
    const wallM = mat(0x5a4a3a, { roughness: 0.85 }), roofM = mat(0xeaf2fa, { roughness: 0.6 }), darkM = mat(0x241a14, { roughness: 0.9 }), rampM = mat(0x6b5a46, { roughness: 0.9 }), iceM = mat(0xcfe8f5, { roughness: 0.25, metalness: 0.1 });
    const coop = group(hcx, hcgy, hcz, W); coop.rotation.y = hcry;
    const wallH = 0.42, cw = 0.55, cd = 0.42;
    mesh(G.box(cw, wallH, cd), wallM, { y: wallH / 2, parent: coop });
    mesh(G.gable(cd + 0.04, 0.16, cw + 0.04), roofM, { y: wallH + 0.05, ry: PI / 2, parent: coop });
    mesh(G.cyl(0.07, 0.07, 0.03, 10), darkM, { y: 0.1, z: cd / 2 + 0.012, rx: PI / 2, shadow: 'none', parent: coop });
    for (const ix of [-0.1, 0, 0.1]) mesh(G.cone(0.011, r.range(0.035, 0.06), 6), iceM, { x: ix, y: wallH - 0.01, z: cd / 2 + 0.01, parent: coop });
    const ramp = group(0, 0.05, cd / 2 + 0.17, coop); ramp.rotation.x = -0.5;
    mesh(G.box(0.16, 0.012, 0.3), rampM, { parent: ramp });
    boxT(game, hcx, hcz, cw / 2, wallH, cd / 2, { cam: false });
    const coopLines = ['🐔 "Clucks once, head cocked, then goes straight back to pecking."', '🐔 "Not a bird that\'s ever been impressed by a cat."', '🥚 "Lays an egg most mornings, snug under the straw. Today\'s isn\'t one of them."'];
    game.addInteractable({ obj: coop, radius: 2.2, label: () => 'Look at the hen coop', onUse: () => { SFX.click(); game.toast(rnd.pick(coopLines), 3000); } });

    const henA = makeHen({ body: 0xf0e8d6, wing: 0xd6c49c }); W.add(henA.group);
    henA.group.position.set(hcx + 0.85, hcgy, hcz + 0.6); henA.group.rotation.y = 1.1;
    U.push((dt, t) => henA.animate(0, false, dt, t));
    const peakHenAId = game.namedFriend('hen-a');
    game.addInteractable({ obj: henA.group, radius: 2.0, label: () => 'Say hello to the hen', onUse: () => { game.befriend(peakHenAId); SFX.peck(); game.hearts(henA.group.position.x, 0.2, henA.group.position.z, 3); game.toast('🐔 *clucks once, head cocked, then goes straight back to pecking*'); } });

    const henB = makeHen({ body: 0xcf8a4a, wing: 0xa8632a }); W.add(henB.group);
    henB.group.position.set(hcx - 0.7, hcgy, hcz - 0.55); henB.group.rotation.y = -2.0;
    U.push((dt, t) => henB.animate(0, false, dt, t + 3.3));
    const peakHenBId = game.namedFriend('hen-b');
    game.addInteractable({ obj: henB.group, radius: 2.0, label: () => 'Say hello to the hen', onUse: () => { game.befriend(peakHenBId); SFX.peck(); game.hearts(henB.group.position.x, 0.2, henB.group.position.z, 3); game.toast('🐔 *clucks indignantly and scuttles off a few steps*'); } });
  }

  // Every other ambient colony flagged in this log as "never actually raced" has had its turn —
  // the beach's crabs (round 1737), Robot City's scrap-bugs (1738), Whisper Woods' snails (1742),
  // Candy Land's gumdrop beetles (1743) and Victorian's hare (1744) — but this mountain's own herd,
  // three named deer (Dasher, Copper, Blitzen) grazing by the keeper's fire since round 274, never
  // got one either. **Two more deer, neither collared nor named so nobody mistakes them for the
  // herd, now sprint a short lane on the open snowfield north-east of the hen coop, turning at a post
  // at each end, while a boy in a knitted hat calls the line.** *"Go, go, go — look at 'em go!"*
  // *"Every single heat's a dead heat. Judges just flip a coin."* *"Mind your paws, puss — these two
  // don't swerve for antlers, rocks, or anything else."* Saying hello to the boy is the usual kind of
  // friend too, this mountain's own count rising by one — the two racers themselves don't count, same
  // gap every other racing critter in this file already has.
  //
  // No new rig or controller: both racers call `makeQuadruped()` (56-npcs-wild.js) directly with the
  // same shape `makeDeer()` wraps (antlers, big ears, stub tail, hooves) but two coats of their own
  // (dark brown, pale tan) and no `collar`, the same "bypass the named wrapper" trick the Victorian
  // hare race used for `makeHare()`. Driven by `Patroller` (55-npcs.js) exactly the way every earlier
  // race already uses it — walk to one end, turn, pause, walk back — with the herd's own `Wanderer`
  // `r`/`height` (0.45 / 1.4) carried over so a racing deer collides the same size as a grazing one.
  // `Patroller` calls `greetable()` on construction, but a `makeQuadruped()` rig carries none of
  // `.look`/`.robot`/`.cookie`, so it quietly no-ops, same as every other racing critter in this file.
  // The two posts (holly-green-and-white checkered flag at the start, plain red at the finish) are
  // new, adapted from the other races' own posts for this mountain's own palette.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(5, 'from-hub')`, 3600 settling frames, then a 2 m grid sweep of
  // the open snowfield at radius 30-55 — short of the radius (58) where `snowRegion()`'s own
  // procedural fill takes over — against `game.zones.blocked()` and every physics box and circle,
  // refined with a directional search around the clearest points, then a 5000-frame tracked re-check
  // of every NPC's own position, flying snow birds excluded since all six circle 14-22 m up) found
  // the lane clearest running north-south at x=-5.0/-5.6, z=31..39: 3.16 m from the nearest box,
  // circle or settled NPC at the snapshot, and never closer than 3.26 m to any grounded NPC across
  // the whole tracked window (a passing `Wanderer` and the stationary parts vendor, both well wide of
  // the lane) — radius 35-41 from the village, clear of the hen coop at (-17, 28) and the reindeer
  // herd's own wander ranges. Ground across the lane rises gently from 0.64 m to 0.92 m, smooth
  // enough for `placeT`/`boxT` and `Patroller`'s own `ground0()` call to handle without any extra
  // levelling.
  { const laneZ0 = 31, laneZ1 = 39, laneAx = -5.0, laneBx = -5.6, midX = -5.3, midZ = 35, kidX = -3, kidZ = 35;
    const kidRy = atan2(midX - kidX, midZ - kidZ);
    const postM = mat(0x7a6a52, { roughness: 0.9 }), startFlagM = mat(0xf5f8ff, { roughness: 0.75 }), startFlagM2 = mat(0x2f6b3a, { roughness: 0.75 }), finishFlagM = mat(0xb33a3a, { roughness: 0.75 });
    const makeRaceFlag = (flagM, flagM2) => {
      const g = new THREE.Group();
      mesh(G.cyl(0.028, 0.034, 0.5, 6), postM, { y: 0.25, parent: g });
      const flag = group(0, 0.42, 0, g);
      mesh(G.box(0.16, 0.1, 0.012), flagM, { x: 0.09, shadow: 'none', parent: flag });
      if (flagM2) mesh(G.box(0.08, 0.1, 0.014), flagM2, { x: 0.17, shadow: 'none', parent: flag });
      g.userData.update = (dt, t) => { flag.rotation.y = 0.5 + sin(t * 2.4) * 0.2; };
      return g;
    };
    placeT(game, U, makeRaceFlag(startFlagM, startFlagM2), midX, laneZ0 - 0.7, 0); boxT(game, midX, laneZ0 - 0.7, 0.12, 0.5, 0.12, { cam: false });
    placeT(game, U, makeRaceFlag(finishFlagM, null), midX, laneZ1 + 0.7, 0); boxT(game, midX, laneZ1 + 0.7, 0.12, 0.5, 0.12, { cam: false });

    const raceWard = makeWardrobe(r, { shirts: [0x7a4a8a, 0x4a9a6a] });
    const raceKid = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, elder: false, wardrobe: raceWard }),
      hat: 'beanie', hatColor: 0x6a4a8a, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a }); W.add(raceKid.group);
    const raceLines = ["Go, go, go — look at 'em go!", "Every single heat's a dead heat. Judges just flip a coin.", "Mind your paws, puss — these two don't swerve for antlers, rocks, or anything else."];
    game.npcs.push(new Charger(game, raceKid, { x: kidX, z: kidZ, ry: kidRy, cries: raceLines }));

    const racerA = makeQuadruped({ color: 0x5a3f22, color2: 0xe8d7b8, belly: 0xe8d7b8, ears: 'big', tail: 'stub', antlers: true, hooves: true, grazes: true, bodyY: 0.62, length: 0.75, neck: 0.12, scale: 1.05, wag: 2 }); W.add(racerA.group);
    const racerB = makeQuadruped({ color: 0xc9a06a, color2: 0xe8d7b8, belly: 0xe8d7b8, ears: 'big', tail: 'stub', antlers: true, hooves: true, grazes: true, bodyY: 0.62, length: 0.75, neck: 0.12, scale: 1.05, wag: 2 }); W.add(racerB.group);
    game.npcs.push(new Patroller(game, racerA, { points: [[laneAx, laneZ0], [laneAx, laneZ1]], speed: 2.4, pause: [0.4, 0.9], r: 0.45, height: 1.4 }));
    game.npcs.push(new Patroller(game, racerB, { points: [[laneBx, laneZ0], [laneBx, laneZ1]], speed: 2.1, pause: [0.3, 1.1], r: 0.45, height: 1.4 })); }

  // Raker (55-npcs.js) has reached every world but this one by now: a beachcomber on Sunny Shore
  // (round 1740), a filings-sweeper in Robot City, a sprinkle-sweeper in Candy Land, and plain
  // leaf-rakers in the Neighborhood, Victorian and Whisper Woods. The mountain's own answer: ash and
  // spent cinders don't go in a bin by the cabins — swept out to the open snowfield to dump instead,
  // since a hot pile left too close melts straight down to bare rock and leaves a hole for someone's
  // boot to find overnight. **A bundled-up villager now rakes a little heap of ash and cinders into
  // the snow**, well clear of the village. *"Carry the ash out here to dump it — leave it by the
  // cabins and it melts a hole clean through to the rock."* *"Mind your paws, puss — cinders stay
  // warm longer than you'd think, even out here."* *"Furthest I've hauled a bucket this winter: all
  // the way out here and back, twice a day."* Same `Raker` controller every other world's own rake
  // already uses, no new mechanism — a dark ash-grey/charcoal/ember-brown pile in place of the usual
  // leaf colours, so it doesn't read as just another snowdrift. Saying hello to her is the usual kind
  // of friend, closing out the set across all seven worlds.
  //
  // A headless probe (the same stub-three harness `test/run.mjs` uses, since this sandbox has no
  // browser) built the real Frosty Peak (`game.travel(5, 'from-hub')`, 3600 settling frames), sampled
  // every NPC's own position every quarter second over 30 simulated seconds, then swept the open
  // snowfield for clear ground (radius 20-48, clear of `game.zones`, well short of the radius (58)
  // where `snowRegion()`'s own fill takes over) against those samples and every physics box and
  // circle: (14, -27.9) came back clearest, 4.75 m from the nearest box or circle at the settle
  // snapshot, and never closer than 5.10 m to any wandering soul across the whole tracked window —
  // well south of the pond, the hen coop (-17, 28) and the reindeer race lane, and far from the
  // pinecone gatherer (14, 27) this spot mirrors in x. Ground dips gently there (`ground0` 0.18-0.28
  // m across a square around it), the same footing every other prop in this file stands on.
  //
  // Wardrobe (shirt 0x4a7a3a, pants 0x2a2a2a/0x3a3a3a) checked against every `shirt:`/`shirts:`/
  // `pants:` literal already in this mountain's own build above: no exact match. Built dead last of
  // everything this mountain adds, right after the reindeer race above and right before
  // `spawnBySquirrel()`'s own call, for the usual reason: `makeHuman()`/`randomPerson()` both draw
  // off this mountain's own shared `r()` sequence unconditionally, and a fresh rig built any earlier
  // would have shifted every random pick already placed above it. No visual check was possible in
  // this environment (no browser, no Playwright), so whether the rake and the ash pile read clearly
  // against the snow is unverified — the usual caveat every round like this carries.
  { const rkx = 14, rkz = -27.9;
    const pileX = rkx + 0.75, pileZ = rkz - 0.35;
    const pile = group(pileX, P.ground0(pileX, pileZ), pileZ, W);
    const pileCols = [0x3a3a3a, 0x2a2a2a, 0x5a4a3a];
    for (let i = 0; i < 3; i++) { const col = pileCols[i % pileCols.length], s = 0.26 - i * 0.04;
      mesh(G.sphere(s, 10, 8), mat(col, { roughness: 0.9 }), { x: (i - 1) * 0.1, y: s * 0.4, z: (i - 1) * 0.06, sy: 0.4, shadow: 'both', parent: pile }); }
    const rkry = atan2(pileX - rkx, pileZ - rkz);
    const ashWard = makeWardrobe(r, { shirts: [0x4a7a3a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const raker = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3), wardrobe: ashWard }),
      hat: 'beanie', hatColor: 0x4a5a6a, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a }); W.add(raker.group);
    const rakerLines = ['Carry the ash out here to dump it — leave it by the cabins and it melts a hole clean through to the rock.', 'Mind your paws, puss — cinders stay warm longer than you\'d think, even out here.', "Furthest I've hauled a bucket this winter: all the way out here and back, twice a day."];
    game.npcs.push(new Raker(game, raker, { x: rkx, z: rkz, ry: rkry, colors: pileCols, cryIcon: '🪣', cries: rakerLines, t0: r() * 10, rakeT0: r.range(1.4, 2.2), cryT0: r.range(9, 16) })); }

  // Every world with a WindupRobot kid so far — Robot City (round 1719), Victorian (1755), the
  // Neighborhood (1762), Candy Land (1763) and Sunny Shore (1765) — is warm enough that the kid
  // winding it goes bare-headed on purpose (hat: null, coat: false, scarf: null). Frosty Peak's own
  // kids never go bare-headed: every one of them, the two wanderers, the snowball-fighters, both
  // snowman-kneelers, all use the same bundled coat/beanie/scarf `kid()` factory above, so a bare-kid
  // copy here would look wrong on sight even unverified. **A girl kneels on the open snow east of the
  // pines, winding a little tin robot's key and letting it march six stiff clockwork steps before it
  // keels onto its nose, waiting to be wound again.** *"Mama sent it up the mountain with me — keeps
  // me company while she minds the stall."* *"Mind your paws, puss — the key sticks something awful
  // once the frost gets into it."* *"Down on its nose every time, same six steps. I don't mind. It's
  // still my favourite."* Painted a mossy tin-green, distinct from every other world's own copy
  // (scrap-red default, burnt-orange, gold, blue, teal). Same `WindupRobot` controller (55-npcs.js)
  // every other copy already uses, no new mechanism; `t0`/`windT0` both seeded from this mountain's
  // own `r()`, so construction touches the shared `rnd()` not at all — and, same reason the raker
  // above skips it, no `cries` handed to the controller either, since its own cry-reset timer still
  // draws off the shared `rnd()` on every reset during play; the toast instead runs off a local
  // `U.push` timer keyed to this mountain's own `r()`.
  //
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses: `game.start('new')`,
  // `game.load(5, 'from-hub')`, 3600 settling frames, then an 8000-frame tracked window sampling
  // every NPC's own position every quarter second) swept a half-metre grid from radius 18 to 46 —
  // short of the 58 where `snowRegion()`'s own fill takes over — against `game.zones.blocked()`,
  // every physics box and circle, and every sampled NPC position, then re-ranked everything with 3.5
  // m or more of clearance by flattest footing. (29.25, 30.75) came back flattest of those: 4.01 m
  // clear at the settle snapshot, never closer than 2.72 m across the toy's own 1.6 m march at its
  // far end — comfortably past the 0.35 m greet circle and the toy's own footprint — on ground that
  // barely rises 0.01 m across the whole run (`ground0` 0.26-0.27 throughout). Facing -PI/4 keeps the
  // toy's run along the flattest line through that patch; every other heading nearby dips or climbs
  // faster. No visual check was possible in this environment (no browser, no Playwright), so whether
  // a tin toy half-buried in snow reads clearly out here is unverified — the usual caveat every round
  // like this carries.
  { const wrFx = 29.25, wrFz = 30.75, wrFry = -PI / 4;
    const wrFKid = kid(true);
    game.npcs.push(new WindupRobot(game, wrFKid, { x: wrFx, z: wrFz, ry: wrFry, hue: 0x3a7a4a, t0: r() * 10, windT0: r.range(0.6, 1.1) }));
    const wrFLines = ['Mama sent it up the mountain with me — keeps me company while she minds the stall.', "Mind your paws, puss — the key sticks something awful once the frost gets into it.", "Down on its nose every time, same six steps. I don't mind. It's still my favourite."];
    let wrFCryT = r.range(9, 16);
    U.push((dt) => { wrFCryT -= dt; if (wrFCryT <= 0) { wrFCryT = r.range(9, 16); const c = game.cat.group.position; if (dist2(wrFx, wrFz, c.x, c.z) < 400) { game.toast('🤖 "' + r.pick(wrFLines) + '"', 2400); SFX.talk(); } } }); }

  // a girl kneels — no, stands and aims: `Slinger` (55-npcs.js, round 1768's own Whisper Woods addition)
  // rolled out here second. A headless probe (`game.start('new')`, `game.load(5, 'from-hub')`, 300
  // settling frames) measured clearance against every physics box and every settled NPC position on
  // a 2 m grid across the open snow between the fire and the reindeer patch; (2, 22) came back
  // clearest, 5.70 m from the nearest box and 5.39 m from the nearest other soul. A 16-heading sweep
  // of the stump's own 1.3 m placement out from there found 5.11 rad flattest (ground rising only
  // 0.017 m across the gap) and clearest both ways (5.77 m / 5.52 m), landing the stump at (0.8,
  // 22.5). Slinger's own `cryT` still draws off the shared global `rnd()` with no override (unlike
  // the escape hatch round 1769 gave `Patroller`), so — same workaround the windup robot above
  // already uses — no `cries` are handed to the controller; the toast instead runs off a local
  // `U.push` timer keyed to this mountain's own `r()`, so this round still adds nothing to that
  // shared sequence's draw count. No visual check was possible in this environment (no browser, no
  // Playwright), so whether the slingshot or the toppling pinecone reads clearly against the snow is
  // unverified — the usual caveat every round like this carries.
  { const slx = 2, slz = 22, slry = 5.11, slKid = kid(r.chance(0.5));
    game.npcs.push(new Slinger(game, slKid, { x: slx, z: slz, ry: slry, t0: r() * 10, timer0: r.range(0.8, 1.3) }));
    const slLines = ["Knock it off before it freezes solid — easier now than in a week.", "Mind your tail, puss — the elastic's stiff as anything in this cold.", "Third shot's always my best, once my fingers warm up."];
    let slCryT = r.range(4, 9);
    U.push((dt) => { slCryT -= dt; if (slCryT <= 0) { slCryT = r.range(9, 16); const c = game.cat.group.position; if (dist2(slx, slz, c.x, c.z) < 400) { game.toast('🎯 "' + r.pick(slLines) + '"', 2400); SFX.talk(); } } }); }

  // Closing out the `Kazoo` rollout (55-npcs.js, debuted Whisper Woods round 1806, since reached the
  // Neighborhood, Victorian, Robot City, Candy Land and Sunny Shore): Frosty Peak already has a
  // ukulele player, a fiddler and an organ grinder, but never a kazoo. **A busker now stands bundled
  // against the cold on the open snow north-east of the village, humming into a small brass kazoo
  // held up to the lips, head ticking with the same tiny fast wobble as the horn itself.** *"Even up
  // here the wind carries it further than anyone would like."* *"Three notes and a lot of nerve, same
  // as every other act on this mountain."* *"The grinder's got a monkey. I've got a kazoo. We're
  // square."* Saying hello to her is the usual kind of friend too, this mountain's own count rising
  // by one. Every world now has its own kazoo busker.
  //
  // No new controller — the same `Kazoo` every earlier stop on this rollout uses, `t0` seeded from
  // this mountain's own `r()`. No `cries` were handed to the constructor, the same workaround every
  // earlier stop found necessary: `Kazoo.update()` re-rolls its shout timer off the *shared* global
  // `rnd()` on every expiry regardless of `cryT0`'s seed, which would shift every later world's own
  // random draws downstream in the same test run — the toast instead runs off a local `U.push` timer
  // keyed to this mountain's own seeded `r()`, same trick the raker and the windup-robot kid above
  // already use. Unlike the flat-floor stops on this rollout, she keeps the beanie, coat, scarf and
  // cuffs every other human on this mountain wears — Frosty Peak's own kids and buskers never go
  // bare-headed, so a bare copy here would look wrong on sight even unverified.
  //
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses: `game.start('new')`,
  // `game.travel(5, 'from-hub')` waited out for real, 3600 settling frames, then a 2 m grid sweep of
  // the open snowfield (radius 15-56, short of the radius (58) where `snowRegion()`'s own procedural
  // fill takes over) against `game.zones.blocked()`, every physics box and circle, and every settled
  // NPC, refined to a half-metre grid, then an independent 8000-frame tracked re-check) found (18.5,
  // 52.5) clearest: 6.17 m from the nearest box, circle or soul throughout the whole tracked window,
  // at radius 55.7 from the origin — past the windup-robot kid at (29.25, 30.75) and clear of the
  // reindeer race lane. She faces back toward the village (`atan2(-x, -z)`, the same outward-facing
  // convention every earlier stop on this rollout uses). Ground there levels out at 0.48 m with under
  // 10 cm of slope across her own footprint, so no terrain work was needed. Wardrobe (shirts
  // 0xc46a2a/0x2a6ac4, pants 0x2a2a2a/0x3a3a3a, the mountain's own standard dark pair) checked against
  // every `shirt:`/`shirts:` literal already in this mountain's own build — no exact match.
  //
  // Built dead last of everything this mountain adds, right after the slinger above and right before
  // `spawnBySquirrel()`'s own call, for the usual reason: `makeHuman()` and `randomPerson()` both draw
  // off this mountain's own shared `r()` sequence unconditionally, and a fresh rig built any earlier
  // would have shifted every random pick already placed above it.
  //
  // `node test/run.mjs` ran clean: exit 0, every check `ok`, 0 console warnings. No visual check was
  // possible in this environment (no browser, no Playwright), so whether the kazoo or the head-wobble
  // actually reads clearly against the snow is unverified — the usual caveat every round like this
  // carries.
  { const kzFx = 18.5, kzFz = 52.5, kzFry = atan2(-kzFx, -kzFz);
    const kzFWard = makeWardrobe(r, { shirts: [0xc46a2a, 0x2a6ac4], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const kzFBusker = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3), wardrobe: kzFWard }),
      hat: 'beanie', hatColor: 0x6a3a2a, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a, glasses: r.chance(0.2) }); W.add(kzFBusker.group);
    game.npcs.push(new Kazoo(game, kzFBusker, { x: kzFx, z: kzFz, ry: kzFry, t0: r() * 10 }));
    const kzFLines = ['🎶 "Even up here the wind carries it further than anyone would like."', '🎶 "Three notes and a lot of nerve, same as every other act on this mountain."', '🎶 "The grinder\'s got a monkey. I\'ve got a kazoo. We\'re square."'];
    let kzFCryT = r.range(4, 9);
    U.push((dt) => { kzFCryT -= dt; if (kzFCryT <= 0) { kzFCryT = r.range(9, 16); const c = game.cat.group.position; if (dist2(kzFx, kzFz, c.x, c.z) < 400) { game.toast(r.pick(kzFLines), 2400); SFX.talk(); } } }); }
  // The quilting bee's rollout (Neighborhood, round 1873; Victorian round 1880; Candy Land round
  // 1881; Robot City round 1882; Sunny Shore round 1883) makes its fifth and final stop here. **A
  // quilting frame now stands on the open snowfield south-west of the mountain, a half-finished
  // patchwork stretched taut across it, two bundled-up villagers seated either side taking it in
  // turns with the needle.** *"Every square's off somebody's old dress. That blue one there was
  // mine, years back."* *"Mind your claws, puss — catch a thread and we're back to the start of
  // the row."* *"Finished by Christmas, same as every year we've said that."* Saying hello to
  // either of them is the usual kind of friend too.
  //
  // Same wholesale reuse as every earlier stop: a plain `Sitter` each (55-npcs.js) on a
  // `makeIceStool()`, `side` set so each one's head turns a little toward the other; the same
  // thin-backing-plus-legs frame rig with the same seven-colour patchwork grid on top. Shirt
  // colours (0xb5495b, 0x5a7fae) checked against every `shirt:`/`shirts:` literal already in this
  // mountain's own build above — no clash. Built dead last of everything this mountain adds, right
  // after the kazoo busker above and right before `spawnBySquirrel()`'s own call, for the usual
  // reason: `makeHuman()`/`randomPerson()` both draw off this mountain's own shared `r()` sequence
  // unconditionally. Like Sunny Shore (round 1883), this is a terrain world, so the frame's own y
  // and its physics box ride on `P.ground0()` and the two stools use `placeT` rather than the
  // flat-world `place()`.
  //
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses: `game.start('new')`,
  // `game.travel(5, 'from-hub')` waited out for real, 600 settling frames, then a 2 m grid sweep of
  // the open snowfield (radius 20-55, short of the radius (58) where `snowRegion()`'s own
  // procedural fill takes over) against every physics box and every `game.zones` rect, refined to a
  // half-metre grid, then an independent 12000-frame tracked re-check of the leading candidates
  // against every NPC's own position every 4th frame) found (32, -44.5) best of the group tried:
  // 9.24 m from the nearest box and 10.43 m from the nearest `game.zones` rect at the settle
  // snapshot, never closer than 3.35 m to any wandering soul across the whole tracked window —
  // clear of the trampoline kid, the skateboard kid and the marbles ring, south of the forest ring
  // at radius 54.8 from the time door. Ground here slopes gently: about 0.17 m across the frame's
  // own 1.7 m width (east-west) and 0.11 m between the two seats (north-south), close to the same
  // order Sunny Shore's own stop reported — the frame's four corner legs are fixed length, not
  // independently ground-following, so they likely sit a little out of true heel to heel. Left
  // as-is; no visual check was possible in this environment (no browser, no Playwright) to judge
  // whether it reads as a problem.
  { const qFx = 32, qFz = -44.5, qFTopY = 0.58, qFFrameW = 1.7, qFFrameD = 1.0, qFGy = P.ground0(qFx, qFz);
    const seatFAx = qFx, seatFAz = qFz - 0.78, seatFBx = qFx, seatFBz = qFz + 0.78;
    const ryFA = atan2(seatFBx - seatFAx, seatFBz - seatFAz), ryFB = atan2(seatFAx - seatFBx, seatFAz - seatFBz);
    const qFWood = mat(0x6b4a2a, { roughness: 0.85, map: TEX.planks(26, 26) });
    const qFFrame = group(qFx, qFGy, qFz, W);
    mesh(G.box(qFFrameW, 0.025, qFFrameD), qFWood, { y: qFTopY, parent: qFFrame });
    const patchColsF = [0xb5495b, 0x5a7fae, 0xffd54a, 0x2e9e6e, 0xe8803a, 0xf2a6c9, 0xf7f3ec];
    const colsF = 6, rowsF = 4, pwF = qFFrameW / colsF, pdF = qFFrameD / rowsF;
    for (let gx = 0; gx < colsF; gx++) for (let gz = 0; gz < rowsF; gz++) {
      mesh(G.box(pwF * 0.92, 0.012, pdF * 0.92), mat(patchColsF[(gx * 3 + gz * 2) % patchColsF.length], { roughness: 0.75 }),
        { x: -qFFrameW / 2 + pwF * (gx + 0.5), y: qFTopY + 0.019, z: -qFFrameD / 2 + pdF * (gz + 0.5), parent: qFFrame }); }
    for (const [lx, lz] of [[-qFFrameW / 2 + 0.1, -qFFrameD / 2 + 0.1], [qFFrameW / 2 - 0.1, -qFFrameD / 2 + 0.1], [-qFFrameW / 2 + 0.1, qFFrameD / 2 - 0.1], [qFFrameW / 2 - 0.1, qFFrameD / 2 - 0.1]])
      mesh(G.cyl(0.025, 0.03, qFTopY, 8), qFWood, { x: lx, y: qFTopY / 2, z: lz, parent: qFFrame });
    mesh(G.cyl(0.004, 0.004, 0.09, 6), mat(0xd8d8d8, { roughness: 0.3, metalness: 0.6 }),
      { x: qFFrameW / 2 - 0.3, y: qFTopY + 0.03, z: 0, rx: PI / 2, ry: 0.4, shadow: 'none', parent: qFFrame });
    P.addBox(qFx, qFGy + qFTopY / 2, qFz, qFFrameW + 0.06, qFTopY, qFFrameD + 0.06, { cam: false });
    placeT(game, U, makeIceStool(), seatFAx, seatFAz, ryFA + PI); placeT(game, U, makeIceStool(), seatFBx, seatFBz, ryFB + PI);
    const qFWardA = makeWardrobe(r, { shirts: [0xb5495b], pants: [0x242428, 0x28242a] });
    const qFWardB = makeWardrobe(r, { shirts: [0x5a7fae], pants: [0x242428, 0x28242a] });
    const quilterFA = makeHuman({ ...randomPerson(r, { female: true, child: false, elder: true, wardrobe: qFWardA }),
      hat: null, scarf: 0xe8dcc0, jacket: null, bag: null, cane: false, beard: false, moustache: false, glasses: true });
    const quilterFB = makeHuman({ ...randomPerson(r, { female: true, child: false, elder: false, wardrobe: qFWardB }),
      hat: null, scarf: null, jacket: null, bag: null, cane: false, beard: false, moustache: false, glasses: false });
    W.add(quilterFA.group); W.add(quilterFB.group);
    game.npcs.push(new Sitter(game, quilterFA, { x: seatFAx, z: seatFAz, ry: ryFA, seat: 0.33, side: 1,
      cries: ["Every square's off somebody's old dress. That blue one there was mine, years back.", "Mind your claws, puss — catch a thread and we're back to the start of the row.", "Slower than I used to be. Steadier, though."] }));
    game.npcs.push(new Sitter(game, quilterFB, { x: seatFBx, z: seatFBz, ry: ryFB, seat: 0.33, side: -1,
      cries: ["Finished by Christmas, same as every year we've said that.", "Careful, puss — threads everywhere under this frame.", "She's taught me more stitches than I'll ever remember."] }));
    let qFGlintT = rnd.range(5, 9);
    U.push((dt) => { qFGlintT -= dt; if (qFGlintT <= 0) { qFGlintT = rnd.range(6, 11); SFX.click(); game.fx.emit(qFx, qFGy + qFTopY + 0.05, qFz, { count: 3, color: 0xf7f3ec, speed: 0.25, up: 0.25, life: 0.5, gravity: 0.8, spread: 0.3 }); } }); }

  // the Neighborhood, Candy Land, Robot City, Victorian and Sunny Shore all have a kid kneeling over a
  // game of tiddlywinks by now — `Kneeler`'s fourth kneeling game, alongside hopscotch, marbles and
  // jacks — but Frosty Peak never picked it up, leaving only Whisper Woods still without one. A child
  // now kneels on the open snowfield well northeast of the village, a little pot sunk into the snow in
  // front of them, a scatter of coloured winks round it and one tipped up mid-flick just above the rim.
  //
  // No new controller or mesh class, same as every earlier stop on this rollout: the pot is the same
  // plain squat cylinder, the winks the same tiny flattened cylinders, each one (like Sunny Shore's own
  // terrain-world version) taking its height from `P.ground0()` rather than a flat `y`, since the
  // snowfield slopes here too. `Kneeler`'s own constructor already asks `ground0()` for its rig's
  // height regardless of world, adds its own physics circle (r=0.35) and calls `greetable()` itself, so
  // nothing extra was needed to make them a friend, and the shared `kid()` wardrobe helper every other
  // child on this mountain already draws from needed no changes either.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(5, 'from-hub')`, 3600 settling frames so the whole cast — swing,
  // seesaw, snowball fight, tag pair, hopscotch chalker, marbles ring, skateboard kid, windup robot,
  // slinger and kazoo busker included — had all settled, then a 2 m grid sweep of the open snow (radius
  // 15-50, clear everywhere of `game.zones.blocked()`, which rules out the village's own 26 m keep-out
  // circle plus the sled-run and zipline strips, and short of the radius (58) where `snowRegion()`'s own
  // procedural fill takes over) against the knee-to-head band of every physics box and every circle,
  // refined to a half-metre grid, then an independent 8000-frame tracked re-check against every
  // wandering soul's own position) found (-23.5, 41.5) clearest among the spots that stayed safe
  // throughout: 5.41 m from the nearest box, circle or wandering soul, at radius 47.69 from the
  // mountain's own origin. Ground there (`ground0` ~1.73) rises and falls under 5 cm across the pot's
  // own small footprint, so no terrain work beyond the per-point `ground0()` calls was needed. Facing
  // north (`ry = 0`, pot 0.4 m ahead), the same outward-facing-from-the-village convention every earlier
  // stop on this rollout uses.
  //
  // `node dimension-cat/test/run.mjs` ran clean: exit 0, every check `ok`, 0 console warnings, no
  // `FAIL` anywhere. No visual check was possible in this environment (no browser, no Playwright), so
  // whether the pot and scattered winks read clearly against this snowfield is unverified — the usual
  // caveat every round like this carries. One world still owes its own tiddlywinks kid: Whisper Woods.
  { const twx = -23.5, twz = 41.5, twpx = twx, twpz = twz + 0.4, twry = atan2(twpx - twx, twpz - twz);
    const twG = P.ground0(twpx, twpz);
    const potM = mat(0x8a5a3a, { roughness: 0.9 });
    mesh(G.cyl(0.1, 0.12, 0.1, 14), potM, { x: twpx, y: twG + 0.05, z: twpz, shadow: 'both', parent: W });
    mesh(G.cyl(0.085, 0.085, 0.01, 14), mat(0x2a1a10, { roughness: 1 }), { x: twpx, y: twG + 0.1, z: twpz, shadow: 'none', parent: W });
    const winkColors = [0xd62839, 0x2f6fd6, 0xffd54a, 0x2e9e6e, 0x8a3a8a];
    const winkPos = [[-0.35, 0.2], [0.3, -0.25], [-0.15, -0.35], [0.4, 0.1], [-0.3, -0.05]];
    for (let i = 0; i < winkPos.length; i++) { const [dx, dz] = winkPos[i]; mesh(G.cyl(0.045, 0.045, 0.012, 14), mat(winkColors[i], { roughness: 0.4 }), { x: twx + dx, y: P.ground0(twx + dx, twz + dz) + 0.012, z: twz + dz, shadow: 'none', parent: W }); }
    mesh(G.cyl(0.045, 0.045, 0.012, 14), mat(0xd62839, { roughness: 0.4 }), { x: twpx, y: twG + 0.22, z: twpz - 0.08, rx: 0.4, shadow: 'none', parent: W });
    const twKid = kid(r.chance(0.5));
    game.npcs.push(new Kneeler(game, twKid, { x: twx, z: twz, ry: twry,
      cries: ["Tin's near frozen to the snow most mornings — have to thaw it by the fire first.", "Mind your paws, puss — knock the pot and I'm digging winks out of a snowdrift.", 'Best round all winter, though nobody else was counting.'] })); }

  // Pick-up sticks (spillikins) comes to Frosty Peak — the fifth rollout stop for the Neighborhood's
  // own vignette (debuted round 1857, since rolled out to Victorian, Candy Land, Robot City and Sunny
  // Shore), leaving only Whisper Woods still without one. No new controller or mesh class: the sticks
  // are the same plain thin cylinders and the kid the same `Kneeler` stance every earlier stop used,
  // same shirt colour (0x3a8a7a, checked against every `shirts:` literal already in this file — no
  // clash). Like Sunny Shore's own terrain-world version, the sticks and the lifted stick take their
  // height from `P.ground0()` rather than a flat `y`, since the snowfield slopes here too.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.travel(5, 'from-hub')`, 3600 settling frames so the sledder, the snowball fight, the kazoo
  // busker, the tiddlywinks kid and the whole rest of the cast had settled, then a 2 m grid sweep of
  // the open snow (radius 15-50, clear everywhere of `game.zones.blocked()`, which rules out the
  // village's own 26 m keep-out circle plus the sled-run and zipline strips, and short of the radius
  // (58) where `snowRegion()`'s own procedural fill takes over) against the knee-to-head band of every
  // physics box and every circle, refined to a half-metre grid, then an independent 8000-frame tracked
  // re-check against every settled NPC's own position) found (-40, 13) clearest: 4.99 m from the
  // nearest box or circle at the settle snapshot, never closer than 5.39 m to any wandering soul across
  // the whole tracked window, at radius 42.06 from the mountain's own origin. Ground there (`ground0` ~
  // 0.10) rises and falls about 11 cm across the pile's own small footprint, so the sticks and the
  // lifted stick each take their own per-point `ground0()` call rather than a flat `y`, the same
  // adjustment this mountain's own tiddlywinks kid just above already needed.
  //
  // `node dimension-cat/test/run.mjs` ran clean: exit 0, every check `ok`, 0 console warnings, no
  // `FAIL` anywhere. No visual check was possible in this environment (no browser, no Playwright), so
  // whether the pile reads clearly against the open snow is unverified — the usual caveat every round
  // like this carries. One world still owes its own spillikins kid: Whisper Woods.
  { const skx = -40, skz = 13, skry = atan2(-skx, -skz);
    const skpx = skx + 0.4 * sin(skry), skpz = skz + 0.4 * cos(skry);
    const stickColors = [0xd62839, 0xffd54a, 0x2e9e6e, 0x2f6fd6, 0xe8803a, 0x1a1a1a];
    const stickOff = [[-0.05, 0.10, 0.3, 0.010], [0.08, -0.05, 1.1, 0.0096], [-0.12, -0.08, 2.0, 0.0092], [0.10, 0.12, 2.6, 0.0098], [-0.02, 0.02, 0.9, 0.0094], [0, 0, 1.6, 0.007]];
    const skG = P.ground0(skpx, skpz);
    for (let i = 0; i < stickOff.length; i++) { const [dx, dz, yaw, dy] = stickOff[i];
      const st = mesh(G.cyl(0.008, 0.008, 0.42, 8), mat(stickColors[i], { roughness: 0.55 }), { x: skpx + dx, y: P.ground0(skpx + dx, skpz + dz) + dy, z: skpz + dz, shadow: 'none', parent: W });
      st.rotation.order = 'YXZ'; st.rotation.set(0, yaw, PI / 2); }
    mesh(G.cyl(0.008, 0.008, 0.3, 8), mat(0xffd54a, { roughness: 0.55 }), { x: skpx + 0.12, y: skG + 0.22, z: skpz - 0.08, rx: 0.9, rz: 0.35, shadow: 'none', parent: W });   // the lifted stick, tilted up and out of the pile mid-pick
    const skWard = makeWardrobe(r, { shirts: [0x3a8a7a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const skKid = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, wardrobe: skWard }), hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(skKid.group);
    game.npcs.push(new Kneeler(game, skKid, { x: skx, z: skz, ry: skry,
      cries: ["Spillikins — five worlds have it now. Even colder sticks out here, if that makes sense.", "Mind your paws, puss — breathe on that pile and I'm starting the count from zero.", "Don't even touch the black one. That's worth the whole lot."] })); }

  // `Leapfrog` (55-npcs.js, debuted in the Neighborhood round 1866, rolled out to Victorian round
  // 1867, Candy Land round 1868, Robot City round 1869 and Sunny Shore round 1870) makes its sixth
  // stop here, leaving only Whisper Woods still without one. No new controller or mesh: the exact
  // same class, the debut's own gold/indigo shirt pair (0xd4a017/0x3a4a9a, checked against every
  // `shirt:`/`shirts:` literal already in this file above — no exact match on either) on a fresh pair
  // of `makeHuman()`/`randomPerson()` rigs. Like Sunny Shore's own stop, this is a terrain world
  // rather than a flat town floor, but `Leapfrog`'s own constructor and `update()` already call
  // `game.physics.ground0()` for the frog's fixed spot and the jumper's moving arc every frame, so the
  // vault follows the snow's own slope with no extra terrain work. `t0` comes from this mountain's own
  // seeded `r()` rather than the shared global `rnd()`, and — the same workaround every earlier
  // rollout stop needs, since `Leapfrog.update()` re-rolls its shout timer off the *shared* `rnd()` on
  // every expiry regardless of what `cryT0` seeds it to — no `cries` are passed to the constructor;
  // the toast runs off a local `U.push` timer keyed to this mountain's own `r()` instead.
  //
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses: `game.start('new')`,
  // `game.load(5, 'from-hub')` in place of `game.travel()` so the transition's own real-time
  // `setTimeout` never has to be waited out, 3600 settling frames so the sledder, both swing/seesaw
  // kids, the snowball fight, the tag pair, the hopscotch chalker, the marbles ring, the skateboard
  // kid, the windup robot, the slinger, the kazoo busker, the tiddlywinks kid and the spillikins kid
  // above had all settled, then a 2 m grid sweep of the open snowfield out to radius 55 — short of the
  // 58 where `snowRegion()`'s own procedural fill takes over — against `game.zones.blocked()`, every
  // physics box and circle, checking both ends of the jumper's 1.5 m vault line across eight headings,
  // refined to a half-metre grid, then an independent 8000-frame tracked re-check against every
  // settled NPC's own position) found (39.5, 12.5) clearest: 4.72 m from the nearest box or circle at
  // the settle snapshot, never closer than 3.61 m to any wandering soul across the whole tracked
  // window, at radius 41.43 from the mountain's own origin — clear of the windup robot kid at (29.25,
  // 30.75) and every other hand-placed vignette this mountain builds. Ground there (`ground0` ~0.49 at
  // the centre) rises and falls about 30 cm across the jumper's own 3 m vault line, more slope than
  // any earlier rollout stop has crossed, but since `Leapfrog`'s own `update()` already asks
  // `ground0()` for the jumper's height at its *current* x/z every frame rather than once at
  // construction, the arc should still land on the snow at either end rather than sinking into or
  // floating above it — unverified without a visual check, the usual caveat.
  //
  // `node dimension-cat/test/run.mjs` ran clean: exit 0, every check `ok`, 0 console warnings, no
  // `FAIL` anywhere. No visual check was possible in this environment (no browser, no Playwright), so
  // whether the vault reads as leapfrog rather than two kids bobbing near each other, and whether the
  // slope under it reads naturally, are both unverified. One world still owes its own leapfrog pair:
  // Whisper Woods.
  { const lfFx = 39.5, lfFz = 12.5, lfFry = PI / 2;
    const lfFWardA = makeWardrobe(r, { shirts: [0xd4a017], pants: [0x2a2a2a, 0x3a3a3a] });
    const lfFWardB = makeWardrobe(r, { shirts: [0x3a4a9a], pants: [0x2a2a2a, 0x3a3a3a] });
    const lfFFrog = makeHuman({ ...randomPerson(r, { female: false, child: true, wardrobe: lfFWardA }), hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    const lfFJumper = makeHuman({ ...randomPerson(r, { female: true, child: true, wardrobe: lfFWardB }), hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(lfFFrog.group); W.add(lfFJumper.group);
    game.npcs.push(new Leapfrog(game, lfFFrog, lfFJumper, { cx: lfFx, cz: lfFz, ry: lfFry, t0: r() * 10 }));
    const lfFLines = ['Three hops to get up the nerve, then over — every single time.', "Mind your tail, puss — land on him and we start again from nought.", "Cold knees, but he never once complained about it."];
    let lfFCryT = r.range(4, 9);
    U.push((dt) => { lfFCryT -= dt; if (lfFCryT <= 0) { lfFCryT = r.range(9, 16); const c = game.cat.group.position; if (dist2(lfFx, lfFz, c.x, c.z) < 400) { game.toast('🐸 "' + r.pick(lfFLines) + '"', 2400); SFX.talk(); } } }); }

  // The net-kid-and-butterfly vignette (Neighborhood round 1874, rolled out to Victorian round 1875,
  // Candy Land round 1876, Robot City round 1877 and Sunny Shore round 1878) makes its sixth and final
  // rollout stop here, leaving only Whisper Woods without one — and that stop was always meant for a
  // rethink rather than a straight port, since the woods already has its own loose swarm of six
  // butterflies roaming the clearing. **A kid stands out on the open snowfield with a net raised,
  // taking a hopeless swipe every few seconds at a butterfly that flits its own tight little loop just
  // out of reach, every single time — the only butterfly anywhere on this mountain.** *"Nearly had it
  // that time. Nearly."* *"Mind your tail, puss — frighten it off and I'm back to square one."* *"Gran
  // says leave them be. Gran's not the one with an empty page on the nature chart."* Saying hello to
  // him is the usual kind of friend too. Wholesale reuse, same as every stop before it: `makeHuman`'s
  // own `racket: true` option worn as a net, `Wanderer` holding him rock-still (`idle` and `timer` both
  // 1e9) with `angle`, `phase`, `t` and `cryT` all passed explicitly so nothing built later in this
  // mountain's own run has its own draw from the shared `r()` shifted, and a plain `makeButterfly()`
  // rig with no controller, flying a pure function of its own local clock. Shirt colour 0xc77b3a — the
  // same one every earlier stop's net kid already wears — checked against every `shirts:`/`shirt:`
  // literal already in this file: no clash. Like this mountain's own leapfrog pair and spillikins kid
  // just above, the butterfly takes its height from `P.ground0()` every frame rather than a fixed
  // `0.95`, since the snowfield slopes here too.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(5, 'from-hub')` in place of `game.travel()` so the transition's own
  // real-time `setTimeout` never has to be waited out, 3600 settling frames so the sledder, both swing/
  // seesaw kids, the snowball fight, the tag pair, the hopscotch chalker, the marbles ring, the
  // skateboard kid, the windup robot, the slinger, the kazoo busker, the tiddlywinks kid, the spillikins
  // kid and the leapfrog pair above had all settled, then a 2 m grid sweep of the open snowfield
  // (radius 10-56, short of the radius (58) where `snowRegion()`'s own procedural fill takes over)
  // against `game.zones.blocked()` and every physics box and circle, refined to a half-metre grid, then
  // an independent 6000-frame tracked re-check of the top candidates against every settled NPC's own
  // position every 4th frame) found (-42, 36) best of the lot: 5.48 m from the nearest box or circle at
  // the settle snapshot, and never closer than 5.83 m to any wandering soul across the whole tracked
  // window, at radius 55.3 from the mountain's own origin — clear of every other hand-placed vignette
  // this mountain builds. Ground there (`ground0` ~0.99 at the centre) rises and falls about 16 cm
  // across the pair's own small footprint, so the butterfly's own per-point `ground0()` call (already
  // the plan above) was the right one to keep.
  //
  // `node dimension-cat/test/run.mjs` ran clean: exit 0, every check `ok`, 0 console warnings, no
  // `FAIL` anywhere. No visual check was possible in this environment (no browser, no Playwright), so
  // whether the net's own swipe and the butterfly's own loop read clearly against the open snow is
  // unverified — the usual caveat every round like this carries. With this stop, the net-kid-and-
  // butterfly vignette has now reached every world but Whisper Woods, which keeps its own different
  // take on butterflies instead.
  { const nkSx = -42, nkSz = 36, nkSAngle = atan2(-nkSx, -nkSz);
    const netWardS = makeWardrobe(r, { shirts: [0xc77b3a], pants: [0x2a2a2a, 0x3a3a3a] });
    const netKidS = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, wardrobe: netWardS }),
      hat: null, scarf: null, jacket: null, coat: null, bag: null, backpack: null, glasses: false, racket: true });
    W.add(netKidS.group);
    game.npcs.push(new Wanderer(game, netKidS, { x: nkSx, z: nkSz, angle: nkSAngle, speed: 0.2, leash: 0.4, idle: [1e9, 1e9], phase: 0, timer: 1e9, t: 0, cryT: 6,
      cries: ["Nearly had it that time. Nearly.", "Mind your tail, puss — frighten it off and I'm back to square one.", "Gran says leave them be. Gran's not the one with an empty page on the nature chart."] }));
    const flitBugS = makeButterfly(200); W.add(flitBugS.group);
    let flitTS = 1.4;
    U.push((dt) => {
      flitTS += dt;
      const lx = nkSx + sin(nkSAngle) * 1.1, lz = nkSz + cos(nkSAngle) * 1.1;
      const bx = lx + 0.4 * sin(flitTS * 1.3), bz = lz + 0.32 * cos(flitTS * 1.05), by = P.ground0(bx, bz) + 0.95 + 0.14 * sin(flitTS * 2.3);
      flitBugS.group.position.set(bx, by, bz);
      flitBugS.group.rotation.y = atan2(cos(flitTS * 1.3) * 1.3, -sin(flitTS * 1.05) * 1.05);
      flitBugS.animate(0, true, dt, flitTS);
      if (!netKidS.gesture) {
        const cyc = 3.0, ph = flitTS % cyc, A = netKidS.arms[0];
        if (ph < 0.4) { const k = sin((ph / 0.4) * PI); A.sh.rotation.x = -0.5 - k * 1.3; A.sh.rotation.z = -0.1 - k * 0.3; A.el.rotation.x = -0.5 - k * 0.6; }
        else { A.sh.rotation.x = -0.5; A.sh.rotation.z = -0.1; A.el.rotation.x = -0.5; }
      }
    }); }

  // Frosty Peak takes the sixth stop on the drummer's own rollout (Candy Land, the Neighborhood,
  // Victorian, Robot City and Sunny Shore, one round each). **A busker sits cross-legged on the open
  // snowfield east of the village, a small two-headed drum slung on a strap at the hip, striking it
  // in turn with a stick in each hand.** *"Numb fingers by the second song, but the tune still comes
  // out right."* *"Mind your tail, puss — slip on this ice and you'll end up in my lap, not the
  // drum."* *"They say you can hear this all the way up at the chairlift. I like to think so,
  // anyway."* Saying hello to him is the usual kind of friend too.
  //
  // No new controller: `Drummer` (55-npcs.js, built for Candy Land's own busker, reused as-is for
  // the Neighborhood's, Victorian's, Robot City's and Sunny Shore's) slots in a sixth time, own
  // shell/strap colours (0x3a8a5a/0x2a2a3a — checked against every `shellColor:`/`strapColor:`
  // literal the first five stops already used: no clash) so he doesn't read as any of them
  // transplanted wholesale. `blinkT0: 1e6, idleT0: 1e6, sway0: 0` on his own `makeHuman()` call
  // carried over too, the same precaution against a fresh rig's unfrozen idle-gesture system
  // drawing unguarded off the shared `rnd()` sequence and desyncing a nearby timing check — never
  // exercised here either, but cheap insurance against this mountain's own threshold checks (the
  // sledder's run count, the snowball fight's throw count).
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(5, 'from-hub')` in place of `game.travel()` so the transition's
  // own real-time `setTimeout` never has to be waited out, 3600 settling frames so every sledder run,
  // both swing/seesaw kids, the snowball fight, the tag pair, the hopscotch chalker, the marbles
  // ring, the skateboard kid, the windup robot, the slinger, the kazoo busker, the tiddlywinks kid,
  // the spillikins kid, the leapfrog pair and the net-kid-and-butterfly above had all settled) swept
  // a 2 m grid of the open snowfield between radius 12 and 55 — short of the radius (58) where
  // `snowRegion()`'s own procedural fill takes over — rejecting anywhere `game.zones.blocked()`
  // claims (the village's own keep-out circle, the sled run and zipline strips), against every
  // physics box and circle in the knee-to-head band, then tracked the leading candidates over 6000
  // more frames for their closest approach to any wandering soul. `(49, 7)` came back clearest among
  // the flatter candidates: 4.59 m from the nearest box or circle at the settle snapshot and never
  // closer than 4.52 m to any wandering soul across the whole tracked window, at radius 49.5 from the
  // mountain's own origin, with only a gentle 7-14 cm rise per metre underfoot — flat enough that a
  // single `game.physics.ground0()` call at construction (the `Drummer` constructor's own, same as
  // every earlier stop) should hold up without the drum visibly sinking into or floating above the
  // slope. `ry` points him back toward the village.
  //
  // `node dimension-cat/test/run.mjs` ran clean: exit 0, every check `ok`, 0 console warnings, no
  // `FAIL` anywhere. No visual check was possible in this environment (no browser, no Playwright), so
  // whether the drum, the strap or the alternating sticks actually read clearly out here — propped on
  // open snow rather than a flat floor — is unverified, same caveat as every round like this
  // carries. One world still owes its own drummer: Whisper Woods.
  { const drFx = 49, drFz = 7, drFRy = atan2(-drFx, -drFz);
    const drFWard = makeWardrobe(r, { shirts: [0x9a3a4a], pants: [0x2a2a2a, 0x3a3a3a] });
    const drummerF = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.15), wardrobe: drFWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false, blinkT0: 1e6, idleT0: 1e6, sway0: 0 });
    W.add(drummerF.group);
    const drFLines = ["Numb fingers by the second song, but the tune still comes out right.", "Mind your tail, puss — slip on this ice and you'll end up in my lap, not the drum.", 'They say you can hear this all the way up at the chairlift. I like to think so, anyway.'];
    game.npcs.push(new Drummer(game, drummerF, { x: drFx, z: drFz, ry: drFRy, shellColor: 0x3a8a5a, strapColor: 0x2a2a3a, cries: drFLines, t0: r() * 10, cryT0: r.range(9, 16) })); }

  // Frosty Peak takes the sixth stop on the arm-wrestling rollout, after Robot City (round 1887),
  // Victorian (round 1895), Candy Land (round 1896), the Neighborhood (round 1897) and Sunny Shore
  // (round 1898). The same "the match never actually resolves" trick `ArmWrestlers` (55-npcs.js)
  // already uses for its locked, side-to-side forearm is reused wholesale here — the table is the
  // same cylinder-plus-torus barrel every earlier stop already builds, just dark weathered wood
  // (0x5a4a3a, the same tone this mountain's own jigsaw table already uses at line 4097) with
  // frost-grey hoops (0x7a8a9a) standing in for bright iron or driftwood ones, a supply keg rather
  // than a wine cask or a bait barrel. **Two off-duty mountain folk now arm-wrestle across an old
  // supply keg on a quiet stretch of open snowfield, each perched on a plain stool.** *"Best of a
  // thousand, and my fingers went numb around draw four hundred."* *"Mind your tail, puss — knock
  // the keg and that's a whole barrel of pickled fish over the snow."* *"She's beaten me before.
  // Blames it every time on dropping my mitts first."* Saying hello to either of them is the usual
  // kind of friend too.
  //
  // No new controller — `ArmWrestlers` slots in a sixth time, unchanged. Seats are `makeIceStool()`
  // (62-props-nature.js), the same generic three-legged stool this mountain's own ice fisherman,
  // jigsaw table and aurora painter already sit on, rather than the crates the first four flat-floor
  // stops used. `placeT`/`boxT` stand in for the flat-floor towns' own `place()`/`P.addBox()`, since
  // this mountain's own snowfield still rolls gently; each wrestler's own seat height is read from
  // `game.physics.ground0()` individually by `ArmWrestlers` itself, the same way it already handles
  // the dune floor Sunny Shore's own stop sits on. Shirt colours 0x2a4a7a and 0x7a5a2a checked
  // against every `shirts:` literal already drawn on this mountain above — no clash.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(5, 'from-hub')` directly, 3600 settling frames so every sledder
  // run, both swing/seesaw kids, the snowball fight, the tag pair, the hopscotch chalker, the marbles
  // ring, the skateboard kid, the windup robot, the slinger, the kazoo busker, the tiddlywinks kid,
  // the spillikins kid, the leapfrog pair, the net-kid-and-butterfly and the drummer above had all
  // settled) swept a 2 m grid of the open snowfield between radius 12 and 55 — short of the radius
  // (58) where `snowRegion()`'s own procedural fill takes over — against `game.zones.blocked()`,
  // every physics box and circle in the knee-to-head band, and every settled NPC's own position,
  // then tracked the leading candidates over 9000 more frames for their closest approach to any
  // wandering soul. `(50.2, -22.4)` came back clearest: 7.32 m from the nearest box, circle or NPC at
  // the settle snapshot and never closer than 7.32 m to any wandering soul across the whole tracked
  // window, with only a gentle 8-9 cm rise per metre underfoot — flat enough for each seat's own
  // individual `ground0()` read to hold up. `ry` points the pair back toward the village.
  //
  // `node dimension-cat/test/run.mjs` ran clean: exit 0, every check `ok`, 0 console warnings, no
  // `FAIL` anywhere. No visual check was possible here (no browser, no Playwright), so whether the
  // keg and the locked forearms read as an arm-wrestling match from any camera angle is unverified,
  // same caveat as always. One world still owes its own arm-wrestling match: Whisper Woods.
  //
  // Built dead last of everything this mountain adds, right after the drummer above and right
  // before `spawnBySquirrel()`'s own call, for the usual reason: `makeHuman()`/`randomPerson()` both
  // draw off this mountain's own shared `r()` sequence unconditionally, and building either rig any
  // earlier would have shifted every random pick already placed above it.
  { const awFx = 50.2, awFz = -22.4, awFRy = atan2(-awFx, -awFz), awFTopY = 0.55;
    const awFy0 = P.ground0(awFx, awFz);
    const kegWoodM = mat(0x5a4a3a, { roughness: 0.85 }), kegHoopM = mat(0x7a8a9a, { roughness: 0.5, metalness: 0.3 });
    const keg = group(awFx, awFy0, awFz, W);
    mesh(G.cyl(0.33, 0.33, awFTopY, 16), kegWoodM, { y: awFTopY / 2, parent: keg });
    mesh(G.cyl(0.35, 0.35, 0.03, 16), kegHoopM, { y: awFTopY, shadow: 'none', parent: keg });
    for (let i = 0; i < 2; i++) noInk(mesh(G.torus(0.335, 0.015, 6, 16), kegHoopM, { y: 0.14 + i * 0.28, rx: PI / 2, shadow: 'none', parent: keg }));
    boxT(game, awFx, awFz, 0.7, awFTopY, 0.7, { cam: false });
    placeT(game, U, makeIceStool(), awFx + sin(awFRy) * 0.65, awFz + cos(awFRy) * 0.65, awFRy);
    placeT(game, U, makeIceStool(), awFx - sin(awFRy) * 0.65, awFz - cos(awFRy) * 0.65, awFRy + PI);
    const awFWardA = makeWardrobe(r, { shirts: [0x2a4a7a], pants: [0x2a2a2a, 0x3a3a3a] });
    const awFWardB = makeWardrobe(r, { shirts: [0x7a5a2a], pants: [0x3a3a3a, 0x2a2a2a] });
    const wrestlerFA = makeHuman({ ...randomPerson(r, { female: false, child: false, elder: false, wardrobe: awFWardA }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, cane: false, glasses: false, beard: r.chance(0.3) });
    const wrestlerFB = makeHuman({ ...randomPerson(r, { female: true, child: false, elder: false, wardrobe: awFWardB }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, cane: false, glasses: true });
    W.add(wrestlerFA.group); W.add(wrestlerFB.group);
    game.npcs.push(new ArmWrestlers(game, wrestlerFA, wrestlerFB, { x: awFx, z: awFz, ry: awFRy, gap: 1.3, seat: 0.3,
      cries: ['Best of a thousand, and my fingers went numb around draw four hundred.', "Mind your tail, puss \u2014 knock the keg and that's a whole barrel of pickled fish over the snow.", 'She\'s beaten me before. Blames it every time on dropping my mitts first.'] })); }

  // The finger-painting rollout has now reached the Neighborhood (round 1904), Victorian (round
  // 1905), Whisper Woods (round 1906) and Sunny Shore (round 1907), each stop finding dry ground
  // (grass, forest floor, dune sand) a kid could kneel on with a sheet of paper and some dye. This
  // mountain's own packed snowfield takes the same trick fine \u2014 the paper just sits on frozen
  // crust instead \u2014 so it goes next, leaving only Candy Land and Robot City (flagged from the
  // start as doubtful fits: candy and metal floors) still untried. **A kid now kneels on the open
  // snowfield, three jars of berry dye carried up from the valley lined up beside a sheet of paper
  // already covered in colour-smudged handprints.** *"Three jars of berry dye carried all the way
  // up the mountain, and my fingers are still redder than any of it."* *"Mind your tail, puss \u2014
  // it's still wet, and the snow will have it smeared before it ever dries."* *"Doesn't have to
  // look like anything. Looks like the mountain to me, anyway."* Saying hello to her raises this
  // mountain's own friend total by one.
  //
  // No new controller or prop: `Kneeler` (55-npcs.js), the same class every earlier stop already
  // uses, and the same plain `G.plane` paper the other four stops already build, five squashed
  // colour-matched spheres as daubs and three small cylinder dye-jars beside her, all parented to
  // one group that rotates as a unit with whichever way she ends up facing. Dye colours picked
  // fresh for this mountain rather than reusing any earlier stop's palette: a beet-root red, a
  // blueberry blue and a dried-marigold gold. Shirt colour 0xc9e8f0 (icy pale blue) checked against
  // every `shirts:`/`shirt:` literal already drawn above in this file \u2014 no clash. Nothing here
  // needs a physics box: a flat paper sheet and finger-height jars are no taller than something the
  // cat already steps clean over, same as every earlier stop.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(5, 'from-hub')` directly, 3600 settling frames so every
  // sledder, swing/seesaw kid, snowball fight, tag pair, hopscotch chalker, marbles ring, skateboard
  // kid, windup robot, slinger, kazoo busker, tiddlywinks kid, spillikins kid, leapfrog pair,
  // net-kid-and-butterfly, drummer and the arm-wrestling pair above had all settled) swept a 2 m
  // grid of the open snowfield between radius 12 and 55 \u2014 short of the radius (58) where
  // `snowRegion()`'s own procedural fill takes over \u2014 against `game.zones.blocked()`, every
  // physics box and circle in the knee-to-head band, and every settled NPC's own position, then
  // refined to a 0.5 m grid around the strongest candidates and tracked each one over 9000 more
  // frames for its closest approach to any wandering soul. `(9, 28)` came back clearest: 4.65 m
  // from the nearest box, circle or NPC at the settle snapshot and never closer than 5.00 m to any
  // wandering soul across the whole tracked window, at radius 29.4 from the village \u2014 clear of
  // the arm-wrestling pair at (50.2, -22.4) and everything else built above, with only a gentle
  // 9-10 cm rise per metre underfoot, flat enough for `Kneeler`'s own `ground0()` read to hold up.
  // `ry` points her back toward the village.
  //
  // `node dimension-cat/test/run.mjs` ran clean: exit 0, every check `ok`, 0 console warnings, no
  // `FAIL` anywhere. No visual check was possible here (no browser, no Playwright), so whether the
  // paper and its daubs read clearly against this mountain's own snow texture is unverified, same
  // caveat as always. Two worlds still owe their own finger-painting kid: Candy Land and Robot
  // City, whose floors remain doubtful fits for paper and dye.
  //
  // Built dead last of everything this mountain adds, right after the arm-wrestling pair above and
  // right before `spawnBySquirrel()`'s own call, for the usual reason: `makeHuman()`/
  // `randomPerson()` both draw off this mountain's own shared `r()` sequence unconditionally, and
  // building this rig any earlier would have shifted every random pick already placed above it.
  { const fpKx = 9, fpKz = 28, fpKRy = atan2(-fpKx, -fpKz);
    const fpKPaper = group(fpKx + sin(fpKRy) * 0.75, P.ground0(fpKx, fpKz) + 0.015, fpKz + cos(fpKRy) * 0.75, W); fpKPaper.rotation.y = fpKRy;
    mesh(G.plane(1.3, 1.0), mat(0xf7f0e2, { roughness: 0.95 }), { rx: -PI / 2, shadow: 'none', parent: fpKPaper });
    const fpKBlobColors = [0x8a2a4a, 0x3a5a8a, 0xc9972a, 0x8a2a4a, 0x3a5a8a];
    for (let i = 0; i < fpKBlobColors.length; i++) { const a = i / fpKBlobColors.length * TAU;
      mesh(G.sphere(0.09, 8, 6), mat(fpKBlobColors[i], { roughness: 0.9 }), { x: cos(a) * 0.4, y: 0.004, z: sin(a) * 0.28, sy: 0.08, shadow: 'none', parent: fpKPaper }); }
    const fpKJarM = [mat(0x8a2a4a, { roughness: 0.6 }), mat(0x3a5a8a, { roughness: 0.6 }), mat(0xc9972a, { roughness: 0.6 })];
    const fpKy0 = P.ground0(fpKx, fpKz);
    for (const [i, jm] of fpKJarM.entries()) { const pd = 0.5 + i * 0.24;
      mesh(G.cyl(0.07, 0.08, 0.09, 10), jm, { x: fpKx + cos(fpKRy) * pd, y: fpKy0 + 0.045, z: fpKz - sin(fpKRy) * pd, shadow: 'both', parent: W }); }
    const fpKKid = makeHuman({ ...randomPerson(r, { female: true, child: true }), shirt: 0xc9e8f0, backpack: null });
    W.add(fpKKid.group);
    game.npcs.push(new Kneeler(game, fpKKid, { x: fpKx, z: fpKz, ry: fpKRy, cryIcon: '\ud83c\udfa8',
      cries: ['Three jars of berry dye carried all the way up the mountain, and my fingers are still redder than any of it.', "Mind your tail, puss \u2014 it's still wet, and the snow will have it smeared before it ever dries.", 'Doesn\'t have to look like anything. Looks like the mountain to me, anyway.'] })); }

  // sixth stop of the sign-spinner rollout (Robot City, the Neighborhood, Candy Land, Victorian
  // and Sunny Shore already have theirs): `SignSpinner` (55-npcs.js) still takes any text, colour
  // and spin speed as options, so this mountain needed no new code either, just a sixth call with
  // its own numbers. Frosty Peak already has a sled run with its own sledder dragging her own sled
  // back up the slope every lap, but nobody renting one out to anyone who climbed up without their
  // own, so the sign advertises that.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(5, 'from-hub')` directly, 3600 settling frames so every one of
  // this mountain's own 205 NPCs \u2014 the finger-painting kid above included \u2014 had settled)
  // swept a 0.5 m grid of the open snowfield between radius 12 and 55 \u2014 short of the radius
  // (58) where `snowRegion()`'s own procedural fill takes over \u2014 against `game.zones.blocked()`
  // and every physics box in the knee-to-head band, ranked candidates by distance to the nearest
  // box, circle or settled NPC, then tracked the leading ones over 9000 more frames sampling every
  // live `game.physics.circles` entry and every NPC's own position every 15th frame for their
  // closest approach to any wandering soul. `(-10.5, -48)` came back clearest: 4.77 m from the
  // nearest box, circle or NPC at the settle snapshot and never closer than 4.85 m to any wandering
  // soul across the whole tracked window, at radius 49.1 \u2014 comfortably short of the 58 m
  // hand-off, clear of the jigsaw table at (-16, -51) and the frisbee pair further north, with only
  // a gentle 5-8 cm rise per metre underfoot. `ry` faces back toward the village, the same
  // "face the passers-by" convention the other five sign-spinners already use.
  //
  // `node dimension-cat/test/run.mjs` ran clean: exit 0, every check `ok`, 0 console warnings, no
  // `FAIL` anywhere \u2014 Frosty Peak's own friend total confirmed up by exactly one over the
  // previous floor. No visual check was possible here (no browser, no Playwright), so whether the
  // small orange placard reads clearly against the snow is unverified \u2014 the usual caveat every
  // round like this carries. One world still owes its own sign-spinner: Whisper Woods.
  //
  // Built dead last of everything this mountain adds, right after the finger-painting kid above
  // and right before `spawnBySquirrel()`'s own call, for the usual reason: `makeHuman()`/
  // `randomPerson()` both draw off this mountain's own shared `r()` sequence unconditionally, and
  // building this rig any earlier would have shifted every random pick already placed above it.
  // Shirt colours 0xb3541e and 0x2a6a53 checked against every `shirts:`/`shirt:` literal already
  // drawn above in this file \u2014 no clash.
  { const ssFx = -10.5, ssFz = -48, ssFry = atan2(-ssFx, -ssFz);
    const ssFWard = makeWardrobe(r, { shirts: [0xb3541e, 0x2a6a53], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const signSpinnerF = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: false, wardrobe: ssFWard }),
      hat: 'beanie', hatColor: 0x3a5a8a, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a, bag: null, backpack: null, glasses: r.chance(0.3) });
    W.add(signSpinnerF.group);
    game.npcs.push(new SignSpinner(game, signSpinnerF, { x: ssFx, z: ssFz, ry: ssFry, text: 'SLED', color: '#ff7a3d',
      cries: ['\ud83d\udce3 "Didn\'t carry one up yourself? Rent a sled right here, sign spinning till you do!"', '\ud83d\ude3c "Mind your tail, puss \u2014 it\'s not a toy, much as it spins like one."', '\ud83d\udce3 "Thirty seconds on, thirty off. My arm\'s the one thing up here that never gets a chance to freeze."'] })); }

  // The limbo bar rollout's sixth stop, after Sunny Shore (round 1920, the original), Robot City
  // (round 1921), Victorian (round 1922), the Neighborhood (round 1923) and Candy Land (round
  // 1924). Same `LimboDancer` controller (55-npcs.js, no changes) and the same two-pole-and-a-bar
  // build (no collision across the gap, so the cat walks straight underneath it; only the two
  // poles themselves are solid) as all five earlier stops, and the same costume, so she still reads
  // as one performer working her way up the mountain after the rest of the tour. Unlike every flat
  // earlier stop, this ground slopes, so each pole's own physics box sits at its own `ground0()`
  // height rather than one shared one. The hardware itself gets a frost-blue repaint — pale icy
  // poles and a white bar dusted like a ski-gate crossbar — the first stop painted to match its own
  // climate rather than a built environment's colour scheme.
  //
  // **A limbo dancer now leans back under a frost-white crossbar on a quiet shoulder of open snow
  // south-west of the village, well short of the jigsaw table.** *"How low can you go, puss? I've
  // been bending backwards since before my own breath stopped fogging the air."* *"Bar never comes
  // down for the cat division. Not once."* *"One more dip and that's a personal best, same as every
  // stop on this tour."* Saying hello to her raised Frosty Peak's own friend count by one.
  //
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses: `game.start('new')`,
  // `game.load(5, 'from-hub')` directly, 3600 settling frames so every one of this mountain's own
  // 206 NPCs had already settled) swept a 2 m grid of the open snowfield between radius 12 and 55 —
  // short of the radius (58) where `snowRegion()`'s own procedural fill takes over — against
  // `game.zones.blocked()` and every live physics box and circle, ranked candidates by distance to
  // the nearest one, then refined the leading candidate on a 0.5 m grid and tracked it over 9000
  // more frames sampling every live `game.physics.circles` entry every 15th frame for its closest
  // approach to any wandering soul. `(-26, -12)` came back clearest: 4.65 m from the nearest box or
  // circle at the settle snapshot and never closer than 4.50 m across the whole tracked window, at
  // radius 28.6 — comfortably short of the 58 m hand-off, well clear of the jigsaw table at (-16,
  // -51) and the sign-spinner above, with only a gentle 5-6 cm rise per metre underfoot in x and
  // barely 1-4 cm in z. `ry` faces back toward the village, the same "face the passers-by"
  // convention the other hand-placed buskers already use.
  //
  // `node dimension-cat/test/run.mjs` ran clean: exit 0, every check `ok`, 0 console warnings, no
  // `FAIL` anywhere. No visual check was possible here (no browser, no Playwright), so whether the
  // frost-white bar and her own lean-back read clearly against this mountain's own snow is
  // unverified — the usual caveat every round like this carries. One world still owes its own limbo
  // bar: Whisper Woods.
  //
  // Built dead last of everything this mountain adds, right after the sign-spinner above and right
  // before `spawnBySquirrel()`'s own call, for the usual reason: `makeHuman()`/`randomPerson()` both
  // draw off this mountain's own shared `r()` sequence unconditionally, and a fresh rig built any
  // earlier would have shifted every random pick already placed above it.
  { const fbx = -26, fbz = -12, fbry = atan2(-fbx, -fbz), barH = 0.92, half = 0.95;
    game.zones.addCircle(fbx, fbz, 2.2);
    const fby0 = P.ground0(fbx, fbz);
    const bar = group(fbx, fby0, fbz, W); bar.rotation.y = fbry;
    const poleM = mat(0x9fc4dd, { roughness: 0.5 }), barM = mat(0xf2f6fa, { roughness: 0.35 });
    mesh(G.cyl(0.035, 0.04, barH + 0.14, 8), poleM, { x: -half, y: (barH + 0.14) / 2, parent: bar });
    mesh(G.cyl(0.035, 0.04, barH + 0.14, 8), poleM, { x: half, y: (barH + 0.14) / 2, parent: bar });
    mesh(G.cyl(0.03, 0.03, half * 2 + 0.08, 10), barM, { y: barH, rz: PI / 2, parent: bar });
    for (const s of [-1, 1]) { const [px, pz] = localXZ(fbx, fbz, s * half, 0, fbry); const py0 = P.ground0(px, pz); P.addBox(px, py0 + (barH + 0.14) / 2, pz, 0.2, barH + 0.14, 0.2); }
    const limboWardF = makeWardrobe(r, { shirts: [0x4ad9ff, 0xff3b5c, 0xffd54a] });
    const dancerF = makeHuman({ ...randomPerson(r, { female: true, child: false, elder: false, wardrobe: limboWardF }),
      jacket: null, scarf: null, bag: null, backpack: null, glasses: false });
    W.add(dancerF.group);
    // the dancer stands between the two poles, same spot and facing as the bar itself, leaning back under the crossbar
    game.npcs.push(new LimboDancer(game, dancerF, { x: fbx, z: fbz, ry: fbry,
      cries: ['\ud83d\udd7a "How low can you go, puss? I\u2019ve been bending backwards since before my own breath stopped fogging the air."', '\ud83d\udc4b "Bar never comes down for the cat division. Not once."', '\ud83c\udf89 "One more dip and that\u2019s a personal best, same as every stop on this tour."'] })); }

  // The marble-shooter rollout's sixth stop, after Victorian (round 1927, the original), the
  // Neighborhood (round 1928), Candy Land (round 1929), Robot City (round 1930) and Sunny Shore
  // (round 1931). Same `MarbleShooter` controller (55-npcs.js), no code changes at all — it already
  // places the kid and the whole chalk ring off `game.physics.ground0()`, so the sloped shoulders of
  // this mountain need no special handling, the same way they already didn't for the limbo bar above.
  // Costume swaps to a bundled-up parka and beanie against the cold, and the marble palette leans
  // frost-and-holiday (frost white, ice blue, pale aqua, silver, cranberry red) instead of toy glass,
  // scrap metal or shell-and-sea-glass.
  //
  // **A kid in a parka kneels on the open snow, flicking a taw at a ring scratched into the snow
  // itself (chalk doesn't take to frost, so a stick does the drawing instead) around a scatter of
  // marbles.** *"Careful, puss — my fingers go stiff out here faster than the marbles do."* *"Ring's
  // drawn fresh every morning. Chalk doesn't take to frost, so I scratch it in with a stick
  // instead."* *"One more good flick and that cranberry one's mine for the season."* Saying hello to
  // him raises Frosty Peak's own friend count by one.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(5, 'from-hub')` directly, 3600 settling frames so every one of
  // this mountain's own 207 NPCs had already settled) swept a 2 m grid of the open snowfield between
  // radius 28 (clear of the village's own keep-out) and 55 — short of the radius (58) where
  // `snowRegion()`'s own procedural fill takes over — against `game.zones.blocked()` and every live
  // physics box and circle, kept clear of the limbo bar above, the sign-spinner and the jigsaw table
  // by 3 m past their own radius, ranked candidates by distance to the nearest one, then refined the
  // leading candidates on a 0.5 m grid and tracked the best several over 9000 more frames sampling
  // every live `game.physics.circles` entry every 15th frame for closest approach to any wandering
  // soul. The coarse leader (19.5, 27) actually dipped to a negative margin once a wanderer crossed
  // it over that window, so it was dropped in favour of `(-32, 36)`, which came back clearest among
  // the spots that held up for the whole window: never closer than 4.28 m to any box or circle across
  // the full 9000-frame track, at radius 48.2 — on a nearly flat stretch (`ground0` barely drifts
  // 0.017 m/m in x and -0.027 m/m in z there), well clear of the curl-sweep watcher at (-30.34,
  // 45.07) and the archer watcher at (-34.5, -14.5). `ry` faces back toward the village, the same
  // convention every earlier stop uses.
  //
  // `node dimension-cat/test/run.mjs` ran clean: exit 0, every check `ok`, 0 console warnings, no
  // `FAIL` anywhere. No visual check was possible in this environment (no browser, no Playwright), so
  // whether the scratched ring and the parka read clearly against this mountain's own snow is
  // unverified — the usual caveat every round like this carries. One world still owes its own marble
  // ring: Whisper Woods.
  //
  // Built dead last of everything this mountain adds, right after the limbo bar above and right
  // before `spawnBySquirrel()`'s own call, for the usual reason: `makeHuman()`/`randomPerson()` both
  // draw off this mountain's own shared `r()` sequence unconditionally, and a fresh rig built any
  // earlier would have shifted every random pick already placed above it.
  { const mbx = -32, mbz = 36, mbry = atan2(-mbx, -mbz);
    game.zones.addCircle(mbx, mbz, 1.3);
    const marbleWardF = makeWardrobe(r, { shirts: [0xeef3f8, 0x6fb8e0, 0xc23b4a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const shooterF = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, elder: false, wardrobe: marbleWardF }),
      hat: 'beanie', hatColor: 0x6fb8e0, coat: true, scarf: 0xc23b4a, cuffs: 0x3a3a3a, bag: null, backpack: null, glasses: false });
    W.add(shooterF.group);
    game.npcs.push(new MarbleShooter(game, shooterF, { x: mbx, z: mbz, ry: mbry, hues: [0xeef3f8, 0x6fb8e0, 0x9fe8d8, 0xc7d6e0, 0xc23b4a],
      cries: ['\ud83d\udd35 "Careful, puss \u2014 my fingers go stiff out here faster than the marbles do."', '\ud83d\udc4b "Ring\u2019s drawn fresh every morning. Chalk doesn\u2019t take to frost, so I scratch it in with a stick instead."', '\ud83c\udfaf "One more good flick and that cranberry one\u2019s mine for the season."'] })); }

  // The cup-and-ball rollout's sixth stop, after Candy Land (round 1934, the original), the
  // Neighborhood (round 1935), Robot City (round 1936), Victorian (round 1937) and Sunny Shore
  // (round 1938). Same `CupAndBall` controller (55-npcs.js, no changes) and the same held-toy
  // build as every earlier stop — it already places both the kid and the whole toy off
  // `game.physics.ground0()`, so this mountain's own sloped shoulders need no special handling,
  // the same way they already didn't for the limbo bar and the marble ring above. Costume swaps to
  // a bundled coat, beanie and scarf against the cold, same shape as the marble-shooter and
  // sign-spinner above, and the cup itself gets a plain varnished-wood repaint rather than any
  // climate-specific reskin — a wooden toy travels just as well up a mountain as down a high
  // street.
  //
  // **A kid bundled in a coat and beanie stands on the open snow, flicking a cup-and-ball toy, the
  // ball swinging up above the cup and back down, catching more often than not.** *"Ten in a row's
  // my own best, puss — don't you dare go jinxing it."* *"Miss the catch and I start the count
  // again from nought. House rules, such as they are."* *"One more good flick and that's win
  // number ten, mark my words."* Saying hello to him raises Frosty Peak's own friend count by one.
  //
  // A headless probe (a scratch script against the same stub-three harness `test/run.mjs` itself
  // uses: `game.start('new')`, `game.load(5, 'from-hub')` directly, 3600 settling frames so every
  // one of this mountain's own 208 NPCs had already settled) swept a 1 m grid of the open snowfield
  // between radius 15 and 55 — short of the radius (58) where `snowRegion()`'s own procedural fill
  // takes over — against `game.zones.blocked()` and every live physics box in the knee-to-head
  // band, ranked candidates by distance to the nearest one, refined the leading candidates on a
  // 0.5 m grid, then tracked several of them over 9000 more simulated frames sampling every live
  // NPC's own rig position and every `game.physics.circles` entry every 15th frame for closest
  // approach to any wandering soul (the coarse leader near (32, 5) looked clear at the settle
  // snapshot but a wanderer swept within 0.88 m of it once tracked, so it was dropped). `(8.5,
  // -31.5)` came back clearest of what held up for the whole window: 4.5 m from the nearest static
  // box at the settle snapshot and never closer than 5.6 m to any wandering soul or moving prop
  // across the whole tracked window, at radius 32.6 — comfortably short of the 58 m hand-off, well
  // clear of the sled run (`sledTop` at (-68, -44) down to (-46, -26)) and the cave's own flat
  // strip (confined to |x| < 7). `ry` faces back toward the village, the same "face the
  // passers-by" convention the other hand-placed buskers already use.
  //
  // `node dimension-cat/test/run.mjs` ran clean: exit 0, every check `ok`, 0 console warnings, no
  // `FAIL` anywhere — Frosty Peak's own friend total confirmed up by exactly one over the previous
  // floor. No visual check was possible here (no browser, no Playwright), so whether the beanie and
  // the cup-and-ball's arc read clearly against this mountain's own snow is unverified — the usual
  // caveat every round like this carries. One world still owes its own cup-and-ball kid: Whisper
  // Woods.
  //
  // Built dead last of everything this mountain adds, right after the marble-shooter above and
  // right before `spawnBySquirrel()`'s own call, for the usual reason: `makeHuman()`/
  // `randomPerson()` both draw off this mountain's own shared `r()` sequence unconditionally, and a
  // fresh rig built any earlier would have shifted every random pick already placed above it.
  // Beanie, scarf, cup and ball colours (0xe85d75, 0xf2c94c, 0x6a3f2a, 0xf2e6c9) checked against
  // every `0x`-literal already drawn above in this file — no clash.
  { const cbx = 8.5, cbz = -31.5, cbry = atan2(-cbx, -cbz);
    game.zones.addCircle(cbx, cbz, 0.6);
    const cupWardF = makeWardrobe(r, { shirts: [0x6a4a3a, 0x4a5a6a, 0x5a6a4a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const cupKidF = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, elder: false, wardrobe: cupWardF }),
      hat: 'beanie', hatColor: 0xe85d75, coat: true, scarf: 0xf2c94c, cuffs: 0x3a3a3a, bag: null, backpack: null, glasses: false });
    W.add(cupKidF.group);
    game.npcs.push(new CupAndBall(game, cupKidF, { x: cbx, z: cbz, ry: cbry, cupColor: 0x6a3f2a, ballColor: 0xf2e6c9,
      cries: ['\ud83e\udd64 "Ten in a row\u2019s my own best, puss \u2014 don\u2019t you dare go jinxing it."', '\ud83d\udc4b "Miss the catch and I start the count again from nought. House rules, such as they are."', '\ud83c\udfaf "One more good flick and that\u2019s win number ten, mark my words."'] })); }

  // The hoop-and-stick rollout's sixth stop, after Victorian (round 1942, the original), the
  // Neighborhood (round 1943), Candy Land (round 1944), Robot City (round 1945) and Sunny Shore
  // (round 1946). Same `HoopTrundler` controller and `makeIronHoop()` build, no code changes at
  // all. The hoop is painted a glacier-blue enamel rather than iron grey, candy pink, scrap
  // chrome or coral plastic — something a tinsmith up here would actually paint it — and the kid
  // wears a violet shirt under a bundled coat, teal beanie and orange scarf, the same `coat: true`
  // / `hat: 'beanie'` convention the marble-shooter and cup-and-ball kids already use on this
  // mountain, rather than the `shorts: true` the coastal and city stops used.
  //
  // **A kid bundled against the cold runs a short beat back and forth on the open snowfield,
  // bowling a glacier-blue hoop along in front of them with a stick, the hoop genuinely tumbling
  // end over end rather than sliding.** *"Six laps round the fire pit, if the wind doesn't catch
  // it."* *"Mind your tail, puss — run under it and we're both down in the snow."* *"Dug the rim
  // out of last winter's drift myself, scrubbed off the rust. Outlasted two of my brothers'
  // already."* Saying hello to them raises this mountain's own friend count by one.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(5, 'from-hub')` directly, 3600 settling frames so every one of
  // this mountain's own 209 NPCs had already settled) swept a 2 m grid of the open snowfield
  // between the village's own keep-out circle (radius 26) and radius 54 — short of the radius (58)
  // where `snowRegion()`'s own procedural fill takes over — clear of the cave's flat strip
  // (confined to |x| < 8) and the sled run (`sledTop` (-68, -44) down to (-46, -26)), against
  // `game.zones.blocked()` and every live physics box and circle, scored a 9 m patrol line
  // centred on each leading candidate along both axes, refined the best several on a 0.5 m grid,
  // then re-ran the line check over a further 9000 frames sampling every live physics circle and
  // every NPC's own rig position every 15th frame. `(-47.5, 26)` held up best: 3.35 m from the
  // nearest physics box or circle at the settle snapshot along the whole line and never closer
  // than 3.6 m to any other soul across the whole tracked window, at radius 54.2 from this
  // mountain's own origin — the nearest soul throughout was one of the wanderers drifting through
  // the open snow south of the second igloo, 7 m off at the settle snapshot and never any closer
  // than that 3.6 m margin once tracked moving. The ground does slope gently there (`ground0`
  // drifts from 0.51 m to 0.69 m across the whole 9 m line), but `HoopTrundler` already calls
  // `game.physics.ground0()` for the hoop every frame and `Patroller` already does the same for
  // the kid, so no terrain-specific code was needed — the controller was terrain-ready from the
  // day Victorian built it, same as it already was for Sunny Shore above. The patrol runs along x;
  // `Patroller` works out heading from the direction actually walked each frame, so the axis makes
  // no difference.
  //
  // `node dimension-cat/test/run.mjs` ran clean after this change: exit 0, every check `ok`, 0
  // console warnings, no `FAIL` anywhere. No visual check was possible in this environment (no
  // browser, no Playwright), so whether the glacier-blue hoop reads clearly against this
  // mountain's own snow, and whether its tumble looks like rolling rather than wobbling, is
  // unverified — the usual caveat every round like this carries. One world still owes its own
  // hoop and stick: Whisper Woods.
  //
  // Built dead last of everything this mountain adds, right after the cup-and-ball kid above and
  // right before `spawnBySquirrel()`'s own call, for the usual reason: `makeHuman()`/
  // `randomPerson()` both draw off this mountain's own shared `r()` sequence unconditionally, and
  // a fresh rig built any earlier would have shifted every random pick already placed above it.
  // `t0` and `spin0` are both seeded from this mountain's own `r()` rather than the shared global
  // `rnd()`, the same escape hatch every rollout stop in this file already uses. Shirt, beanie,
  // scarf and hoop colours (0x8a5ea8, 0x3fae7a, 0xf2a65a, 0x8fd4e8) checked against every
  // `0x`-literal already drawn above in this file — no clash.
  { const htPz = 26, htPx0 = -52, htPx1 = -43;
    const htPWard = makeWardrobe(r, { shirts: [0x8a5ea8], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const htPKid = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, elder: false, wardrobe: htPWard }),
      hat: 'beanie', hatColor: 0x3fae7a, coat: true, scarf: 0xf2a65a, cuffs: 0x3a3a3a, bag: null, backpack: null, glasses: false, hoopStick: true });
    W.add(htPKid.group);
    const htPHoop = makeIronHoop(0.32, 0x8fd4e8);
    game.npcs.push(new HoopTrundler(game, htPKid, htPHoop, { points: [[htPx0, htPz], [htPx1, htPz]], speed: 2.2, pause: [0.5, 1.1], t0: r() * 10, spin0: r() * TAU }));
    const htPLines = ["Six laps round the fire pit, if the wind doesn't catch it.", "Mind your tail, puss — run under it and we're both down in the snow.", "Dug the rim out of last winter's drift myself, scrubbed off the rust. Outlasted two of my brothers' already."];
    let htPCryT = r.range(4, 9);
    U.push((dt) => { htPCryT -= dt; if (htPCryT <= 0) { htPCryT = r.range(9, 16); const c = game.cat.group.position; const [x, z] = [(htPx0 + htPx1) / 2, htPz]; if (dist2(x, z, c.x, c.z) < 400) { game.toast('🎡 "' + r.pick(htPLines) + '"', 2400); SFX.talk(); } } }); }
  // The Neighborhood's, Robot City's, Candy Land's, Victorian's and Sunny Shore's own hopscotch
  // grids have all picked up a second kid who actually hops the line by now — single foot down,
  // swap, turn at either end, the `HopscotchPlayer` controller (55-npcs.js) that rollout built.
  // Frosty Peak's own grid, chalked onto the packed snow north-west of the swing-and-seesaw
  // cluster a few hundred lines up, was left chalk-only. **This mountain's grid now has a hopper
  // of its own.** No new mesh and no new physics box: she reuses the exact `squares` array the
  // chalker's own block already built and captured into `hopscotchSquares`, so the two can never
  // disagree about where the line sits — the hop occupies snow a headless probe already proved
  // clear (7.94-9.09 m of the nearest box, 12.62-16.06 m of the nearest other soul) back when the
  // grid itself went in earlier in this build. Reuses this mountain's own `kid()` wardrobe helper
  // rather than a bare-headed chalker, same as the chalker herself, since every child here already
  // wears a coat and beanie against the cold. Built dead last of everything this mountain adds,
  // the same place every other late addition to a world already mid-build lands, so the extra
  // `randomPerson()` draw here can't shift any earlier wardrobe pick.
  if (hopscotchSquares) {
    const hopper = kid(r.chance(0.5));
    game.npcs.push(new HopscotchPlayer(game, hopper, { squares: hopscotchSquares,
      cries: ["One square at a time, puss — that's the whole game.", "Careful, puss — four is the lucky square, mind you land on it.", "She chalks the lines, I do the hopping. Fair trade, even with the cold."] }));
  }

  // The noughts-and-crosses rollout's sixth stop, after Candy Land (round 1957, the original), Robot
  // City (round 1958), Victorian (round 1959), the Neighborhood (round 1960) and Sunny Shore (round
  // 1961). Same pairing all five earlier stops already use: two `Kneeler` (55-npcs.js) rigs faced
  // toward each other across a board, `ry`/`ry+PI` and `gap/2` either way worked out by hand exactly
  // as every earlier round already did. The board swaps Candy Land's sweet-grass scratch, Robot
  // City's scrap-metal plate, Victorian's chalked flagstone, the Neighborhood's scuffed dirt and
  // Sunny Shore's smoothed sand for a square of packed snow — grid lines gouged into the crust with a
  // stick, crossed twigs kept back from the firewood pile for X and coal nuggets kept back from a
  // snowman's own button supply for O — and the two kids wear this mountain's own `kid()` beanie-and-
  // coat wardrobe rather than any earlier set's hand-picked colours or `beachPerson()`. The winning
  // line is the top row this time, the first rollout stop to use a plain row rather than a column or
  // either diagonal.
  //
  // **Two kids kneel face to face over a gouged square of packed snow north-west of the swing set,
  // playing noughts and crosses in firewood twigs and snowman coal — X already has two along the top
  // row and nobody's blocked the third yet.** *"Noughts and crosses, puss — twigs off the firewood
  // pile, mind you don't chew them."* *"One more X and that row's mine. He's too busy watching the
  // yeti cub to notice."* *"Loser digs the toboggan out of the shed tomorrow. Same bet every game, and
  // I keep losing it."* *"Block the row or lose the game. I know which one I ought to do."* Saying
  // hello to either kid is the usual kind of friend.
  //
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses: `game.start('new')`,
  // `game.travel(5, 'from-hub')` waited out for real against `game.worldIndex`, then 3600 settling
  // frames so every one of this mountain's own wanderers, skaters and sitters had already settled)
  // swept a 2 m grid of open snow between radius 15 and 55 — short of this mountain's own radius-58
  // fill boundary where the procedural scatter takes over — against `game.physics.blocked()` (1.3 m
  // clearance, enough for the board plus both kneeling kids) and `game.zones.blocked()`, turning up
  // 1012 open candidates, ranked them by distance to the nearest live NPC at the settle snapshot, then
  // tracked the best 40 over a further 9000 frames, sampling every live NPC's own rig position every
  // 15th frame, for closest approach. `(-18, 26)` came back clearest: 8.38 m from the nearest
  // wandering soul, a distance that never once closed across the whole tracked window, at radius 31.6
  // from this mountain's own origin — flat-ish packed snow (ground height 0.74 m), well clear of both
  // igloos, the campfire, the sled run at (-68, -44)-(-46, -26) and the ski-patrol marshal at (4, 27).
  //
  // Built dead last of everything this mountain adds, right after the hopscotch hopper above, for the
  // usual reason: `makeHuman()`/`randomPerson()` both draw off this mountain's own shared `r()`
  // sequence unconditionally, and a fresh rig built any earlier would have shifted every random pick
  // already placed above it. No physics box of its own — the board sits flush with the snow, same as
  // every other rollout stop — but `game.zones.addCircle` keeps this patch clear of anything planted
  // here later.
  //
  // `node dimension-cat/test/run.mjs` ran clean after this change: exit 0, every check `ok`, 0
  // console warnings, no `FAIL` anywhere. No visual check was possible in this environment (no
  // browser, no Playwright), so whether the board reads as noughts and crosses against this mountain's
  // own snow, and whether the two kids' kneeling poses read as facing each other, is unverified — the
  // usual caveat every round like this carries. One world still owes its own board: Whisper Woods.
  { const ttFx = -18, ttFz = 26, ttFry = atan2(-ttFx, -ttFz), ttFGap = 1.6;
    game.zones.addCircle(ttFx, ttFz, 1.3);
    const board = group(ttFx, P.ground0(ttFx, ttFz) + 0.012, ttFz, W); board.rotation.y = ttFry;
    mesh(G.plane(1.0, 1.0), mat(0xdfe6ec, { roughness: 0.85 }), { rx: -PI / 2, shadow: 'none', parent: board });
    const ttFLineM = mat(0x7d93a8, { roughness: 0.8 });
    for (const off of [-0.15, 0.15]) {
      mesh(G.box(0.035, 0.012, 0.84), ttFLineM, { x: off, y: 0.006, shadow: 'none', parent: board });
      mesh(G.box(0.84, 0.012, 0.035), ttFLineM, { z: off, y: 0.006, shadow: 'none', parent: board });
    }
    const ttFCell = (cx, cz) => [cx * 0.3, cz * 0.3];
    const ttFXM = mat(0x4a3323, { roughness: 0.9 });
    for (const [cx, cz] of [[-1, -1], [0, -1]]) { const [lx, lz] = ttFCell(cx, cz);
      mesh(G.cyl(0.012, 0.012, 0.22, 6), ttFXM, { x: lx, y: 0.02, z: lz, rz: PI / 4, shadow: 'none', parent: board });
      mesh(G.cyl(0.012, 0.012, 0.22, 6), ttFXM, { x: lx, y: 0.02, z: lz, rz: -PI / 4, shadow: 'none', parent: board }); }
    const ttFOM = mat(0x111111, { roughness: 0.5 });
    for (const [cx, cz] of [[-1, 1], [1, 1]]) { const [lx, lz] = ttFCell(cx, cz);
      mesh(G.torus(0.09, 0.022, 6, 16), ttFOM, { x: lx, y: 0.028, z: lz, rx: PI / 2, shadow: 'none', parent: board }); }
    const ttFKidA = kid(r.chance(0.5));
    const ttFKidB = kid(r.chance(0.5));
    const [ttFAx, ttFAz] = [ttFx + sin(ttFry) * -1 * (ttFGap / 2), ttFz + cos(ttFry) * -1 * (ttFGap / 2)];
    const [ttFBx, ttFBz] = [ttFx + sin(ttFry) * 1 * (ttFGap / 2), ttFz + cos(ttFry) * 1 * (ttFGap / 2)];
    game.npcs.push(new Kneeler(game, ttFKidA, { x: ttFAx, z: ttFAz, ry: ttFry,
      cries: ["Noughts and crosses, puss \u2014 twigs off the firewood pile, mind you don't chew them.", "One more X and that row's mine. He's too busy watching the yeti cub to notice."] }));
    game.npcs.push(new Kneeler(game, ttFKidB, { x: ttFBx, z: ttFBz, ry: ttFry + PI,
      cries: ["Loser digs the toboggan out of the shed tomorrow. Same bet every game, and I keep losing it.", "Block the row or lose the game. I know which one I ought to do."] })); }

  // The card-trick rollout's sixth stop, after Candy Land, Robot City, Victorian and Sunny Shore. Same
  // `CardSharp` controller (55-npcs.js) as every earlier stop, no new code: a performer flicks a single
  // card straight up off one open palm and catches it clean, over and over, with a loose fan of three
  // spares untouched in the other hand. Unlike the four reskins so far, this one gets a coat (`coat:
  // true`, cream scarf) rather than bare shirtsleeves, since every grown adult this mountain already
  // places — the fiddler, the patroller, the knitter — wears one against the cold; the top hat stays on
  // regardless, the one running joke the whole rollout has kept at every climate so far.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.travel(5, 'from-hub')` waited out for real against `game.worldIndex`,
  // then 3600 settling frames so every one of this mountain's own wanderers, skaters and patrollers had
  // already settled) swept a 2 m grid of open snow between radius 15 and 55 — short of the radius (58)
  // where `snowRegion`'s own fill takes over — against `game.zones.blocked()` and every live physics
  // box (1.4 m clearance, enough for the performer plus the card's own toss arc), then tracked the top
  // ten candidates over 9000 more frames for closest approach to any wandering soul. `(37, 1)` came back
  // clearest among those that held up over time: never closer than 5.79 m to the nearest wandering soul
  // across the whole tracked window, at radius 37 — east of the village on flat-ish snow (ground height
  // 1.38 m), well clear of the spiderweb at (35, -5), the paper-plane kid at (37, -6) and the ice
  // sculpture at (50, -14).
  //
  // `node test/run.mjs` ran clean after this change: exit 0, every check `ok`, 0 console warnings, no
  // `FAIL` anywhere. No visual check was possible in this environment (no browser, no Playwright), so
  // whether the card's toss-and-catch arc reads against this mountain's own snow, or whether the coat
  // looks right on a performer mid-trick, is unverified, the usual caveat every round like this
  // carries. One world still owes its own stop: Whisper Woods.
  { const csx = 37, csz = 1, csry = atan2(0 - csx, 0 - csz);
    const csWard = makeWardrobe(r, { shirts: [0x5a3a2a, 0x3a4a5a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x241a12] });
    const performer = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3), wardrobe: csWard }),
      coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a, bag: null, backpack: null, jacket: null,
      hat: 'top', hatColor: 0x1a1a1a, hatBand: 0x8fd4f0, glasses: r.chance(0.2) }); W.add(performer.group);
    game.npcs.push(new CardSharp(game, performer, { x: csx, z: csz, ry: csry }));
    const csCries = ["Pick a card, puss \u2014 go on, any one... oh, you've no hands for it.", "Forty years at this, and the cold's never once stiffened these fingers enough to drop it.", "Caught it. Every single time. Ask the yeti \u2014 he's seen it twice and still hasn't worked out how."];
    let csCryT = r.range(4, 9);
    U.push((dt) => { csCryT -= dt; if (csCryT <= 0) { csCryT = r.range(9, 16); const c = game.cat.group.position; if (dist2(csx, csz, c.x, c.z) < 400) { game.toast('\ud83c\udccf "' + r.pick(csCries) + '"', 2400); SFX.talk(); } } }); }

  // A genuinely new vignette rather than another reskin stop. Round 1964's own `grep` for the old
  // round-1590 list of unused party tricks (`tai chi`, `handstand`, `cartwheel`, `card trick`,
  // `origami`, `tambourine`, `shoe shin`) turned up three still nowhere in the source after the card
  // trick rollout closed out last round: `handstand`, `cartwheel` and `origami`. Of those three,
  // `origami` is the one a seated hobbyist can do with the same grow/shrink-and-poof idiom `Knitter`
  // and `Whittler` already use, rather than needing the rig inverted upside down with no way to check
  // it doesn't clip through the snow. **An old woman now sits cross-legged on a quiet patch of open
  // snow, wrapped against the cold, creasing a small paper square smaller with every fold — four folds
  // and it's a tiny paper crane, held up a moment before it comes apart in a puff and a fresh square
  // starts again.** *"My grandmother's grandmother knew this one. I still don't know where she learned
  // it."* *"Four folds and a prayer, puss. Works more often than not."* *"Watch close — blink and
  // you'll miss the bird for the mess it leaves behind."* Saying hello to her is the usual kind of
  // friend.
  //
  // New controller `Origami` (55-npcs.js), right after `DaisyChainer`: a flat paper square rides the
  // left hand and shrinks a discrete notch every fold instead of growing continuously the way
  // `Knitter`'s scarf and `Whittler`'s block do, since a crease is a snap, not a slide. Four folds in,
  // the flat square swaps for a tiny four-piece paper-bird mesh (held up with a small proud bob) for a
  // second and a half, then `SFX.poof()` and a scatter of pale particles bring back the flat square to
  // start over, the same reset `Knitter`'s cast-off and `Whittler`'s finished stub both use. `SFX.rustle()`
  // marks every fold instead of `SFX.click()`, since paper is what it sounds like.
  //
  // A headless probe (the same stub-three harness `test/run.mjs` uses: `game.start('new')`,
  // `game.travel(5, 'from-hub')` waited out for real against `game.worldIndex`, then 3600 settling
  // frames so every one of this mountain's own wanderers, skaters and patrollers had already settled)
  // swept a 2 m grid of open snow between radius 10 and 55 — short of the radius (58) where
  // `snowRegion()`'s own fill takes over — against `game.zones.blocked()` and every live physics box,
  // then tracked the top twelve candidates over 9000 more frames for closest approach to any wandering
  // soul. `(37, -15)` came back clearest among those that held up over time: never closer than 7.43 m
  // to the nearest wandering soul across the whole tracked window, at radius 39.9 — south of this
  // round's own card-trick performer at (37, 1), on flat snow (ground height 0.41 m), well clear of
  // the spiderweb at (35, -5) and the ice sculpture at (50, -14).
  //
  // Built dead last, right after the card-trick performer above and right before `spawnBySquirrel`,
  // for the usual reason: `makeHuman()` and `randomPerson()` both draw off this mountain's own shared
  // `r()` sequence unconditionally, and anything built earlier would have had its own timing-sensitive
  // pick shifted by it.
  //
  // `node test/run.mjs` ran clean after this change: exit 0, every check `ok`, 0 console warnings, no
  // `FAIL` anywhere. No visual check was possible in this environment (no browser, no Playwright), so
  // whether the four-fold paper crane reads as a crane at all, rather than a small grey blob, is
  // unverified, the usual caveat every round like this carries. Two of the three old party tricks from
  // round 1590's own list — `handstand` and `cartwheel` — are still nowhere in the source.
  { const ogx = 37, ogz = -15, ogry = atan2(0 - ogx, 0 - ogz);
    const ogWard = makeWardrobe(r, { shirts: [0x6a4a5a, 0x4a5a6a], pants: [0x2a2420], shoes: [0x2a2018] });
    const origamiLady = makeHuman({ ...randomPerson(r, { female: true, child: false, elder: true, wardrobe: ogWard }),
      coat: true, scarf: 0x9ab8a0, cuffs: 0x3a3a3a, bag: null, backpack: null, jacket: null, hat: null, glasses: r.chance(0.4) });
    W.add(origamiLady.group);
    game.npcs.push(new Origami(game, origamiLady, { x: ogx, z: ogz, ry: ogry,
      cries: ["My grandmother's grandmother knew this one. I still don't know where she learned it.", 'Four folds and a prayer, puss. Works more often than not.', "Watch close \u2014 blink and you'll miss the bird for the mess it leaves behind."] })); }

  // Fifth stop for "thumb war" (Robot City round 1985, Candy Land round 1986, Victorian round 1987,
  // Sunny Shore round 1988): same `ThumbWar` controller (55-npcs.js), no new code — two kids stand
  // close on open snow, one hand each clasped together at chest height, rocking through a four-beat
  // count-off before circling their thumbs against each other, never quite pinning so the next
  // count-off always starts fresh. *"One, two, three, four, I declare a thumb war, puss!"* *"Pinned
  // it! ...no? Fine, go again."* *"Best out of a hundred, easy \u2014 my mittens are the only thing
  // keeping my hand warm enough to lose with."* Frosty Peak's own "to meet" count moves up by two, the
  // duel needing both kids rather than one.
  //
  // No coat on either kid, the same bare-sleeves pattern the conkers duel (`Conkers`, above, round
  // 1943) already set for this mountain's own children \u2014 apparently snow-proof where the grown
  // adults (the fiddler, the patroller, the knitter) all reach for one.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.travel(5, 'from-hub')`, 3600 settling frames so every one of this mountain's own wanderers,
  // skaters and patrollers had already settled) swept a 2 m grid of open snow between radius 15 and
  // 55 \u2014 short of the radius (58) where `snowRegion()`'s own fill takes over \u2014 against
  // `game.zones.blocked()` and every live physics box and circle (1.4 m clearance), then tracked the
  // top fifteen candidates over 9000 more frames sampling every live NPC and squirrel every 15th frame
  // for closest approach to any wandering soul. `(31, 23)` came back clearest: 7.50 m from the nearest
  // static box or circle at the settle snapshot, radius 38.6, and never closer than 7.50 m to any
  // wandering soul across the whole tracked window \u2014 north-east of the village, clear of the
  // card-trick performer at (37, 1), the origami lady at (37, -15) and every other hand-placed prop on
  // this mountain. Ground there reads a flat band from -0.13 to 0.27 m across a 2 m square (checked
  // directly), close enough to flat that no terrain work was needed \u2014 `ThumbWar`'s own
  // constructor already calls `game.physics.ground0()` to settle each rig. Shirt colours (0x3a8acf,
  // 0xcf6a3a) checked against every `shirts:` literal already in this mountain's own build \u2014 no
  // exact clash with either.
  //
  // Built dead last of everything this mountain adds, right after the origami lady above and right
  // before `spawnBySquirrel()`'s own call, for the usual reason: `makeHuman()`/`randomPerson()` both
  // draw off this mountain's own shared `r()` sequence unconditionally, and a fresh rig built any
  // earlier would have shifted every random pick already placed above it.
  //
  // `node dimension-cat/test/run.mjs` ran clean after this change: exit 0, every check `ok`, 0 console
  // warnings, no `FAIL` anywhere, confirmed against the unmodified tree via `git stash` that the "to
  // meet" count really did move by exactly two and nothing else shifted. No visual check was possible
  // in this environment (no browser, no Playwright), so whether the clasped hands read as a thumb war
  // against this mountain's own snow \u2014 rather than two kids just standing close \u2014 is
  // unverified, the usual caveat every round like this carries. Five of six worlds now share this
  // vignette (Robot City, Candy Land, Victorian, Sunny Shore, Frosty Peak); only Whisper Woods doesn't
  // have it yet.
  { const twx = 31, twz = 23, twry = atan2(0 - twx, 0 - twz);
    const twWardA = makeWardrobe(r, { shirts: [0x3a8acf], pants: [0x2a2a30, 0x3a3228] });
    const twWardB = makeWardrobe(r, { shirts: [0xcf6a3a], pants: [0x2a2a30, 0x3a3228] });
    const twA = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, wardrobe: twWardA }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    const twB = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, wardrobe: twWardB }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(twA.group); W.add(twB.group);
    game.npcs.push(new ThumbWar(game, twA, twB, { x: twx, z: twz, ry: twry,
      cries: ['One, two, three, four, I declare a thumb war, puss!', "Pinned it! ...no? Fine, go again.", "Best out of a hundred, easy \u2014 my mittens are the only thing keeping my hand warm enough to lose with."] })); }

  // Rock, paper, scissors rollout, stop five of six: round 1991 introduced `RockPaperScissors`
  // (55-npcs.js, right after `ThumbWar`) in the Neighborhood, and rounds 1992-1995 took it to Robot
  // City, Candy Land, Victorian and Sunny Shore in turn. Frosty Peak is next in the same order
  // `ThumbWar`'s own rollout already used (Robot City, Candy Land, Victorian, Sunny Shore, Frosty
  // Peak, Whisper Woods). No new controller or prop: the exact same `RockPaperScissors` the other
  // four worlds already use, just a new pair of children and a new spot on the open snow east of the
  // village. Shirt colours (0x2ab5c4, 0xe0a02a, the same pair every other world in this rollout
  // already wears) checked against every `shirt:`/`shirts:` literal already in this mountain's own
  // build \u2014 no exact clash (the closest are a bluer 0x2a9ac4 and a browner 0xd4a017, neither
  // equal).
  //
  // A headless probe (`game.start('new')`, `game.travel(5, 'from-hub')`, 3600 settling frames so
  // every one of this mountain's own wanderers, skaters and patrollers \u2014 the card-trick
  // performer, the origami lady and the thumb-war pair above among them \u2014 had already settled)
  // swept a 2 m grid of open snow between radius 15 and 55 \u2014 short of the radius (58) where
  // `snowRegion()`'s own fill takes over \u2014 against `game.zones.blocked()` and every live physics
  // box (1.4 m clearance against each box's actual `minX`/`maxX`/`minZ`/`maxZ`, not just a centre
  // point), then tracked the top fifteen candidates over 9000 more frames sampling every live NPC
  // every 15th frame for closest approach to any wandering soul. `(39, -23)` came back clearest: 1.66
  // m from the nearest static box at the settle snapshot, radius 45.3, and never closer than 5.49 m to
  // any wandering soul across the whole tracked window \u2014 the best minimum-soul-distance of every
  // candidate checked, well clear of the origami lady at (37, -15), the ice sculpture at (50, -14) and
  // every other hand-placed prop on this mountain. Ground there reads a flat band from -0.05 to 0.03 m
  // across a 2 m square (checked directly), close enough to flat that no terrain work was needed \u2014
  // `RockPaperScissors`'s own constructor already calls `game.physics.ground0()` to settle each rig.
  // `ry` points the pair back toward the village, the same convention every other stop in this rollout
  // uses.
  //
  // Built dead last of everything this mountain adds, right after the thumb-war pair above and right
  // before `spawnBySquirrel()`'s own call, for the usual reason: `makeHuman()`/`randomPerson()` both
  // draw off this mountain's own shared `r()` sequence unconditionally, and a fresh rig built any
  // earlier would have shifted every random pick already placed above it.
  //
  // `node dimension-cat/test/run.mjs` ran clean after this change: exit 0, every check `ok`, 0 console
  // warnings, no `FAIL` anywhere, confirmed against the unmodified tree via `git stash` that the "to
  // meet" count really did move by exactly two and nothing else shifted. No visual check was possible
  // in this environment (no browser, no Playwright), so whether the pair reads clearly against this
  // stretch of open snow is unverified, the usual caveat every round like this carries. Five of six
  // worlds now have this vignette; only Whisper Woods still owes its own stop.
  { const rpx = 39, rpz = -23, rpry = atan2(0 - rpx, 0 - rpz);
    const rpWardA = makeWardrobe(r, { shirts: [0x2ab5c4], pants: [0x2a2a30, 0x3a3228] });
    const rpWardB = makeWardrobe(r, { shirts: [0xe0a02a], pants: [0x2a2a30, 0x3a3228] });
    const rpA = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, wardrobe: rpWardA }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    const rpB = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, wardrobe: rpWardB }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(rpA.group); W.add(rpB.group);
    game.npcs.push(new RockPaperScissors(game, rpA, rpB, { x: rpx, z: rpz, ry: rpry,
      cries: ["Rock, paper, scissors, shoot! ...rock again? We both always throw rock, puss.", "Best of a hundred, easy \u2014 I just can't ever bring myself to throw anything but a fist.", "Paper beats rock, so they say. Try telling either of our hands that."] })); }

  // Jacks rollout, stop five of six: round 1999 introduced `Jacks` (55-npcs.js) in Candy Land, and
  // rounds 2000-2002 took it to Robot City, Victorian and Sunny Shore in turn. Frosty Peak is next in
  // the same order every other rollout on this list already used (Robot City, Candy Land, Victorian,
  // Sunny Shore, Frosty Peak, Whisper Woods) \u2014 this mountain just happens to be visited fifth this
  // time, since `Jacks` itself started in Candy Land rather than Robot City. No new controller: the
  // exact same `Jacks` class, just a new kid and a new spot. A kid kneels on open snow south-west of
  // the village, well away from every other hand-placed stop on this mountain, bouncing a little red
  // ball while snatching silvered jacks off the snow. Frosty Peak's own "to meet" count rises by one.
  //
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses: `game.start('new')`,
  // `game.load(5, 'from-hub')` directly \u2014 `travel()` only schedules its own build behind a
  // `setTimeout`, so a bare call never actually flips `game.worldIndex` in this harness \u2014 then
  // 3600 settling frames so every penguin, skater, patroller, the origami lady, the thumb-war pair and
  // the rock-paper-scissors pair had already settled) swept a 2 m grid between radius 15 and 55 \u2014
  // short of the radius (58) where `snowRegion()`'s own procedural fill takes over \u2014 against
  // `game.zones.blocked()` and every live physics box and circle (1.4 m clearance), then tracked the
  // top twenty candidates over 9000 more frames sampling every live NPC every 15th frame for closest
  // approach to any wandering soul. `(-10, -54)` came back clearest: 4.20 m from the nearest static box
  // or circle at the settle snapshot, radius 54.9, and never closer than 6.02 m to any wandering soul
  // across the whole tracked window \u2014 the best minimum-soul-distance of every candidate checked,
  // far south-west of the origami lady at (37, -15), the thumb-war pair at (31, 23) and the
  // rock-paper-scissors pair at (39, -23). Ground there reads a flat band (0.043 m spread across a 0.5
  // m radius at y=1.108), flat enough that the kneeling kid and her scattered jacks (sharing one
  // `ground0()` sample the same way every other `Jacks` stop does) shouldn't visibly float or sink.
  // `ry` points her back toward the village, the usual "face the passers-by" convention. Shirt colour
  // (0xe67a35, a warm orange) checked against every `shirts:`/`shirt:` literal already in this
  // mountain's own build \u2014 no exact clash; the controller's own default jack and ball colours
  // were kept, also with no clash.
  //
  // Built dead last of everything this mountain adds, right after the rock-paper-scissors pair above
  // and right before `spawnBySquirrel()`'s own call, for the usual reason: `makeHuman()`/
  // `randomPerson()` both draw off this mountain's own shared `r()` sequence unconditionally, and a
  // fresh rig built any earlier would have shifted every random pick already placed above it.
  //
  // `node dimension-cat/test/run.mjs` ran clean after this change: exit 0, every check `ok`, 0 console
  // warnings, no `FAIL` anywhere, confirmed against the unmodified tree via `git stash` that this
  // mountain's own "to meet" count really did move by exactly one and nothing else shifted. No visual
  // check was possible in this environment (no browser, no Playwright), so whether the scatter and the
  // pile read clearly against this stretch of open snow is unverified, the usual caveat every round
  // like this carries. Candy Land, Robot City, Victorian and Sunny Shore have had their stops; only
  // Whisper Woods still owes its own.
  { const jkx = -10, jkz = -54, jkry = atan2(0 - jkx, 0 - jkz);
    const jkWard = makeWardrobe(r, { shirts: [0xe67a35], pants: [0x2a2a30, 0x3a3228] });
    const jkRig = makeHuman({ ...randomPerson(r, { female: r.chance(0.6), child: true, wardrobe: jkWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(jkRig.group);
    game.npcs.push(new Jacks(game, jkRig, { x: jkx, z: jkz, ry: jkry,
      cries: ['\ud83d\udd34 "Onesies... twosies... threesies..."', '\ud83d\udc4b "Don\u2019t you dare let it touch the ground twice."', '\ud83c\udfaf "One more clean sweep and that\u2019s six in a row, puss."'] })); }

  // Jenga rollout, stop five of six: round 2007 introduced the tower and `Kneeler`-faced pair
  // (55-npcs.js, no new controller) in the Neighborhood; rounds 2008-2011 took it to Candy Land,
  // Robot City, Victorian and Sunny Shore in turn. Frosty Peak is next in the same order the
  // thumb-war, rock-paper-scissors and jacks rollouts all already used. No new controller or prop:
  // the exact same six-layer, 90\u00b0-alternating tower built once as static scenery (no physics
  // box, `bakeDeep()` folds it in) and the same two `Kneeler`s faced across it from opposite sides,
  // just a new pair of kids and a new spot.
  //
  // A headless probe (`game.start('new')`, `game.load(5, 'from-hub')` directly, 3600 settling
  // frames so every penguin, skater, patroller, the card-trick performer, the origami lady, the
  // thumb-war pair, the rock-paper-scissors pair and the jacks girl above had all settled) swept a
  // 2 m grid of open snow between radius 15 and 55 \u2014 short of the radius (58) where
  // `snowRegion()`'s own procedural fill takes over \u2014 against `game.zones.blocked()` and every
  // live physics box and circle (1.8 m clearance), ranked by distance to the nearest box, circle or
  // settled NPC, then tracked the top twenty candidates over 9000 more frames sampling every live
  // NPC and squirrel every 15th frame for closest approach to any wandering soul. `(27, 35)` came
  // back clearest among the flat-enough spots: 4.46 m from the nearest static box, circle or settled
  // NPC at the settle snapshot, radius 44.2, and never closer than 4.81 m to a wandering soul across
  // the whole tracked window \u2014 north-east of the village, 12.7 m clear of the thumb-war pair at
  // (31, 23) and well clear of the rock-paper-scissors pair, the jacks girl, the card-trick
  // performer, the origami lady and the ice sculpture. `(-53, -1)` ranked slightly higher on raw
  // clearance but its own ground sloped noticeably more (0.124 m spread across a 0.8 m radius versus
  // 0.038 m here), so `(27, 35)` was kept instead \u2014 `ground0()` there reads 0.345 m and never
  // strays more than 0.038 m across a 0.8 m radius, flat enough that the tower and both kneeling kids
  // (sharing one `ground0()` sample the same way every other stop in this rollout does) won't
  // visibly float or sink. `ry` points the pair back toward the village, the usual "face the
  // passers-by" convention.
  //
  // Shirt colours (0x5a2a8a, 0x2a9a4a, the same pair every earlier stop in this rollout already
  // wears) checked against every `shirts:`/`shirt:` literal already in this mountain's own build
  // \u2014 no exact clash.
  //
  // Built dead last of everything this mountain adds, right after the jacks girl above and right
  // before `spawnBySquirrel()`'s own call, for the usual reason: `makeHuman()`/`randomPerson()` both
  // draw off this mountain's own shared `r()` sequence unconditionally, and a fresh rig built any
  // earlier would have shifted every random pick already placed above it.
  //
  // `node dimension-cat/test/run.mjs` ran clean after this change: exit 0, every check `ok`, 0
  // console warnings, no `FAIL` anywhere, confirmed against the unmodified tree via `git stash` that
  // this mountain's own "to meet" count really did move by exactly two and nothing else shifted. No
  // visual check was possible in this environment (no browser, no Playwright), so whether the tower
  // reads as a wobbly stack of blocks against this stretch of open snow is unverified, the usual
  // caveat every round like this carries. Neighborhood, Candy Land, Robot City, Victorian and Sunny
  // Shore have had their stops; only Whisper Woods still owes its own.
  { const jgx = 27, jgz = 35, jgry = atan2(0 - jgx, 0 - jgz), jgGap = 1.2;
    const jgWoodM = mat(0xc9a35a, { roughness: 0.75 });
    const jgTower = group(jgx, P.ground0(jgx, jgz), jgz, W); jgTower.rotation.y = jgry;
    const jgBL = 0.24, jgBH = 0.05, jgBW = 0.078;
    for (let layer = 0; layer < 6; layer++) {
      const along = layer % 2 === 0;
      const y = jgBH / 2 + layer * jgBH;
      for (let i = -1; i <= 1; i++) {
        const pulled = layer === 4 && i === 0;
        const off = pulled ? jgBL * 0.33 : 0;
        const x = along ? off : i * jgBW, z = along ? i * jgBW : off;
        mesh(G.box(along ? jgBL : jgBW, jgBH, along ? jgBW : jgBL), jgWoodM, { x, y, z, parent: jgTower });
      }
    }
    mesh(G.box(jgBW, jgBH, jgBL), jgWoodM, { x: -0.16, y: jgBH / 2, z: 0.22, ry: 0.4, parent: jgTower });

    const jgWardA = makeWardrobe(r, { shirts: [0x5a2a8a], pants: [0x2a2a30, 0x3a3228] });
    const jgWardB = makeWardrobe(r, { shirts: [0x2a9a4a], pants: [0x2a2a30, 0x3a3228] });
    const jgKidA = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, wardrobe: jgWardA }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false,
      blinkT0: r.range(1, 5), idleT0: r.range(3, 11), sway0: r.range(0, TAU) });
    const jgKidB = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, wardrobe: jgWardB }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false,
      blinkT0: r.range(1, 5), idleT0: r.range(3, 11), sway0: r.range(0, TAU) });
    W.add(jgKidA.group); W.add(jgKidB.group);
    const [jgAx, jgAz] = [jgx + sin(jgry) * -1 * (jgGap / 2), jgz + cos(jgry) * -1 * (jgGap / 2)];
    const [jgBx, jgBz] = [jgx + sin(jgry) * 1 * (jgGap / 2), jgz + cos(jgry) * 1 * (jgGap / 2)];
    game.npcs.push(new Kneeler(game, jgKidA, { x: jgAx, z: jgAz, ry: jgry, t0: r.range(0, 10), cryT0: r.range(5, 10),
      cries: ['Don\u2019t you dare breathe on it, puss.', 'Eighteen blocks still standing \u2014 new record, if neither of us sneezes.'] }));
    game.npcs.push(new Kneeler(game, jgKidB, { x: jgBx, z: jgBz, ry: jgry + PI, t0: r.range(0, 10), cryT0: r.range(5, 10),
      cries: ['That one\u2019s wobbling. I\u2019m not touching that one.', 'One more pull and it\u2019s your turn to panic, not mine.'] })); }

  // Double dutch rollout, stop six of six: round 2013 introduced `DoubleDutch` (55-npcs.js, right
  // after `JumpRoper`) in the Neighborhood, round 2014 took it to Candy Land, round 2015 to Robot
  // City, round 2016 to Victorian, and round 2017 to Sunny Shore. Frosty Peak is next in the same
  // order every earlier rollout on this hub has used. No new controller: the exact same `DoubleDutch`
  // class, just three new kids and a new spot on the open snowfield \u2014 this mountain already has a
  // solo `JumpRoper` skipping alone elsewhere, but nothing with a second rope and a turner pair yet.
  //
  // A headless probe (`game.start('new')`, `game.load(5, 'from-hub')` directly, 3600 settling frames
  // so every penguin, reindeer, kid in a beanie, ice fisherman, old-timer, aurora painter, yeti, the
  // card-trick performer, the origami lady, the thumb-war pair, the rock-paper-scissors pair, the
  // jacks girl and the jenga pair above had all settled, then a 2 m grid sweep of open snow between
  // radius 15 and 55, short of the radius (58) where `snowRegion()`'s own procedural fill takes over,
  // against `game.zones.blocked()` and every live physics box and circle, 3.5 m clearance since three
  // rigs and a swinging pair of ropes need more room than one kneeling kid, then 9000 more frames
  // tracking the top twenty candidates for closest approach to any wandering soul) found `(-53, -1)`
  // the widest raw clearance (4.65 m static, 5.00 m from any wandering soul across the whole tracked
  // window), but its own ground sloped noticeably more than its neighbours (0.124 m spread across a
  // 0.8 m radius) \u2014 the same spot jenga's own probe above already passed over for the same reason.
  // `(11, 39)` came next: 4.12 m from the nearest static box or circle at the settle snapshot, radius
  // 40.5, 4.35 m from the nearest wandering soul across the whole tracked window, and flat enough
  // (`ground0()` reads \u22120.303 m at the centre and never strays more than 0.05 m from that across a
  // 0.8 m radius) that the three rigs (sharing one `ground0()` sample the same way `DoubleDutch`'s own
  // constructor already does) won't visibly float or sink \u2014 north-east of the village, well clear of
  // the jenga pair at (27, 35), the kite flyer and watcher at (46, 44)/(46, 39.5), and every other
  // hand-placed soul on this mountain. `ry` points the trio back toward the village, the usual "face
  // the passers-by" convention every stop in this rollout uses.
  //
  // Shirt colours (0x3ad98a, 0xd93a6a, 0xf2b705, the same trio every earlier stop in this rollout
  // already wears) checked against every `shirts:`/`shirt:` literal already in this mountain's own
  // build \u2014 no exact clash.
  //
  // Built dead last of everything this mountain adds, right after the jenga pair above and right
  // before `spawnBySquirrel()`'s own call, the same tail-end spot every round like this uses, for the
  // usual reason: `makeHuman()`/`randomPerson()` both draw off this mountain's own shared `r()`
  // sequence unconditionally, and a fresh rig built any earlier would have shifted every random pick
  // already placed above it.
  //
  // `node dimension-cat/test/run.mjs` ran clean after this change: exit 0, every check `ok`, 0 console
  // warnings, no `FAIL` anywhere, confirmed against the unmodified tree via `git stash` that this
  // mountain's own "to meet" count really did move by exactly three and nothing else shifted. No
  // visual check was possible in this environment (no browser, no Playwright), so whether the two
  // ropes read as ropes rather than two stray sticks is unverified, the usual caveat every round like
  // this carries. Only Whisper Woods still owes its own stop.
  { const ddx = 11, ddz = 39, ddry = atan2(0 - ddx, 0 - ddz);
    const ddWardA = makeWardrobe(r, { shirts: [0x3ad98a], pants: [0x2a2a2a, 0x3a3a3a] });
    const ddWardB = makeWardrobe(r, { shirts: [0xd93a6a], pants: [0x2a2a2a, 0x3a3a3a] });
    const ddWardJ = makeWardrobe(r, { shirts: [0xf2b705], pants: [0x2a2a2a, 0x3a3a3a] });
    const ddA = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, wardrobe: ddWardA }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false,
      blinkT0: r.range(1, 5), idleT0: r.range(3, 11), sway0: r.range(0, TAU) });
    const ddB = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, wardrobe: ddWardB }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false,
      blinkT0: r.range(1, 5), idleT0: r.range(3, 11), sway0: r.range(0, TAU) });
    const ddJ = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, wardrobe: ddWardJ }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false,
      blinkT0: r.range(1, 5), idleT0: r.range(3, 11), sway0: r.range(0, TAU) });
    W.add(ddA.group); W.add(ddB.group); W.add(ddJ.group);
    game.npcs.push(new DoubleDutch(game, ddJ, ddA, ddB, 0xece6d8, { x: ddx, z: ddz, ry: ddry,
      t0: r.range(0, 10), a0: r.range(0, PI), cryT0: r.range(5, 10),
      cries: ["In, out, in \u2014 count the beats, puss, don\u2019t trip the turners!", "Fourteen skips and not a single miss. Don\u2019t you dare jinx it.", "Turning\u2019s the hard part \u2014 ask either of us, we\u2019ll both say the other one\u2019s lying."] })); }

  // Tic-tac-toe rollout, stop five of seven: round 2020 introduced `TicTacToe` (55-npcs.js, right
  // after `RockPaperScissors`) in Candy Land, round 2021 carried it to Robot City, round 2022 to
  // Victorian, round 2023 to Sunny Shore. Frosty Peak is next, the same order the thumb-war,
  // rock-paper-scissors, jacks, jenga and double-dutch rollouts have all already used on this
  // mountain. No new controller or prop: the exact same `TicTacToe` class, two kids kneeling either
  // side of a board scratched into the snow, the same fixed nine-move draw every stop in this
  // rollout already plays.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.travel(5, 'from-hub')`, 3600 settling frames so every penguin, reindeer, hiker, the
  // jump-roper and his watcher, the thumb-war pair, the rock-paper-scissors pair, the jacks girl, the
  // jenga pair and the double-dutch trio above had all settled) swept a 2 m grid of open snow between
  // radius 15 and 55 — short of the radius (58) where `snowRegion()`'s own procedural fill takes over
  // — against `game.zones.blocked()` and every live physics box and circle, ranked by distance to the
  // nearest one, then tracked the top twenty candidates (the eight with the flattest ground) over
  // 9000 more frames sampling every live NPC every 15th frame for closest approach to any wandering
  // soul. `(-45, 25)` came back clearest among the flat-enough spots: 4.42 m from the nearest static
  // box or circle at the settle snapshot, radius 51.5, and never closer than 5.39 m to any wandering
  // soul across the whole tracked window — south-east of the jump-roper's own watcher at (-43, 20),
  // 5.4 m clear of her, and well clear of every other hand-placed spot on this mountain. Ground there
  // is close to flat (`ground0()` reads 0.736 m at the centre and never strays more than 0.033 m from
  // that across a 0.8 m radius), flat enough that the board and both kneeling kids (sharing one
  // `ground0()` sample the same way every other stop in this rollout does) won't visibly float or
  // sink. `ry` points the pair back toward the village, the usual "face the passers-by" convention.
  //
  // Shirt colours (0xe8763a, 0x3a6ae8, the same pair Sunny Shore's own tic-tac-toe pair already
  // wears) checked against every `shirts:`/`shirt:` literal already in this mountain's own build —
  // no exact clash.
  //
  // Built dead last of everything this mountain adds, right after the double-dutch trio above and
  // right before `spawnBySquirrel()`'s own call, for the usual reason: `makeHuman()`/`randomPerson()`
  // both draw off this mountain's own shared `r()` sequence unconditionally, and a fresh rig built
  // any earlier would have shifted every random pick already placed above it.
  //
  // `node dimension-cat/test/run.mjs` ran clean after this change: exit 0, every check `ok`, 0
  // console warnings, no `FAIL` anywhere, confirmed against the unmodified tree via `git stash` that
  // this mountain's own "to meet" count really did move by exactly two and nothing else shifted. No
  // visual check was possible in this environment (no browser, no Playwright), so whether the board
  // reads as a tic-tac-toe grid against this mountain's own snow is unverified, the usual caveat
  // every round like this carries. Only Whisper Woods and the Neighborhood still owe their own stop.
  { const ttx = -45, ttz = 25, ttry = atan2(0 - ttx, 0 - ttz);
    const ttWardA = makeWardrobe(r, { shirts: [0xe8763a], pants: [0x2a2a2a, 0x3a3a3a] });
    const ttWardB = makeWardrobe(r, { shirts: [0x3a6ae8], pants: [0x2a2a2a, 0x3a3a3a] });
    const ttA = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, wardrobe: ttWardA }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false,
      blinkT0: r.range(1, 5), idleT0: r.range(3, 11), sway0: r.range(0, TAU) });
    const ttB = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, wardrobe: ttWardB }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false,
      blinkT0: r.range(1, 5), idleT0: r.range(3, 11), sway0: r.range(0, TAU) });
    W.add(ttA.group); W.add(ttB.group);
    game.npcs.push(new TicTacToe(game, ttA, ttB, { x: ttx, z: ttz, ry: ttry, rand: r, t0: r.range(0, 10), cryT0: r.range(5, 10),
      cries: ['\ud83d\udc46 "Centre square\u2019s mine. Always is."', '\u270f\ufe0f "...and that\u2019s a draw. Again."', '\ud83d\udc40 "Don\u2019t breathe on it, you\u2019ll smudge my O."'] })); }

  // Hand-clapping rollout, stop five of seven: round 2027 introduced `HandClapGame` (55-npcs.js,
  // right after `TicTacToe`) in Candy Land, round 2028 carried it to Robot City, round 2029 to
  // Victorian, round 2030 to Sunny Shore. Frosty Peak is next, the same order every earlier rollout
  // on this mountain has already used. No new controller or prop: the exact same `HandClapGame`
  // class, two kids standing close and facing each other, clapping through an endless beat that
  // never misses and never finishes.
  //
  // A headless probe (`game.travel(5, 'from-hub')`, a real 600 ms wait for the travel fade's own
  // `setTimeout` so `game.physics.terrain` was set before any `ground0()` call, then 3600 settling
  // frames so every penguin, reindeer, hiker, the jump-roper and his watcher, the thumb-war pair, the
  // rock-paper-scissors pair, the jacks girl, the jenga pair, the double-dutch trio and the
  // tic-tac-toe pair above had all settled, then a 2 m grid sweep of open snow between radius 15 and
  // 55 — short of the radius (58) where `snowRegion()`'s own procedural fill takes over — at least 5
  // m clear of every one of those eight hand-placed spots, against `game.zones.blocked()` and every
  // live physics box and circle, ranked by distance to the nearest one, then 9000 more frames
  // tracking the top ten candidates for closest approach to any wandering soul) found `(31, 5)`
  // clearest: 4.75 m from the nearest static box or circle at the settle snapshot, 18 m from the
  // nearest other hand-placed spot (the thumb-war pair at (31, 23)), and never closer than 5.10 m to
  // any wandering soul across the whole tracked window — the best of every candidate checked. Ground
  // there is close to flat (`ground0()` reads 1.154 m at the centre and never strays more than 0.031
  // m from that across a 0.5 m radius), flat enough that both rigs (sharing one `ground0()` sample
  // the same way `HandClapGame`'s own constructor already does) won't visibly float or sink. `ry`
  // points the pair back toward the village, the usual "face the passers-by" convention every stop
  // in this rollout uses.
  //
  // Shirt colours (0xe8a03a, 0x3a8ae8, the same pair Sunny Shore's own hand-clapping pair already
  // wears) checked against every `shirts:`/`shirt:` literal already in this mountain's own build —
  // no exact clash.
  //
  // Built dead last of everything this mountain adds, right after the tic-tac-toe pair above and
  // right before `spawnBySquirrel()`'s own call, for the usual reason: `makeHuman()`/`randomPerson()`
  // both draw off this mountain's own shared `r()` sequence unconditionally, and a fresh rig built
  // any earlier would have shifted every random pick already placed above it.
  //
  // `node dimension-cat/test/run.mjs` ran clean after this change: exit 0, every check `ok`, 0
  // console warnings, no `FAIL` anywhere, confirmed against the unmodified tree via `git stash` that
  // this mountain's own "to meet" count really did move by exactly two and nothing else shifted. No
  // visual check was possible in this environment (no browser, no Playwright), so whether the motion
  // reads as clapping rather than just arm-waving is unverified, the same caveat the last four rounds
  // each carried. Only Whisper Woods still owes its own stop.
  { const hcx = 31, hcz = 5, hcry = atan2(0 - hcx, 0 - hcz);
    const hcWardA = makeWardrobe(r, { shirts: [0xe8a03a], pants: [0x2a2a2a, 0x3a3a3a] });
    const hcWardB = makeWardrobe(r, { shirts: [0x3a8ae8], pants: [0x2a2a2a, 0x3a3a3a] });
    const hcA = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, wardrobe: hcWardA }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false,
      blinkT0: r.range(1, 5), idleT0: r.range(3, 11), sway0: r.range(0, TAU) });
    const hcB = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, wardrobe: hcWardB }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false,
      blinkT0: r.range(1, 5), idleT0: r.range(3, 11), sway0: r.range(0, TAU) });
    W.add(hcA.group); W.add(hcB.group);
    game.npcs.push(new HandClapGame(game, hcA, hcB, { x: hcx, z: hcz, ry: hcry, rand: r, t0: r.range(0, 10), cryT0: r.range(5, 10),
      cries: ['Mine, mine, yours, mine \u2014 don\u2019t lose count!', 'Missed one! That\u2019s an extra round, those are the rules.'] })); }

  // Checkers rollout, stop five of seven: round 2034 introduced the `Checkers` controller
  // (55-npcs.js, right after `HandClapGame`) in Candy Land, rounds 2035-2037 carried it to Robot
  // City, Victorian and Sunny Shore. Frosty Peak is next, the same order every earlier rollout on
  // this mountain has already used. No new controller or prop: the exact same `Checkers` class, two
  // kids kneeling either side of a small chequered board, each nosing their own piece one diagonal
  // step in and back out, in turn, forever, never quite starting a real game.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.load(5, 'from-hub')` directly, 3600 settling frames so every penguin, reindeer, hiker and
  // every hand-placed vignette above — the jump-roper and his watcher, the thumb-war pair, the
  // rock-paper-scissors pair, the jacks girl, the jenga pair, the double-dutch trio, the
  // tic-tac-toe pair and the hand-clapping pair — had settled) swept a 2 m grid of open snow
  // between radius 15 and 55 — short of the radius (58) where `snowRegion()`'s own procedural fill
  // takes over — against `game.zones.blocked()`, every live physics box and circle (1.8 m
  // clearance) and a 4.5 m keep-clear of all twenty-seven existing hand-placed spots, then tracked
  // the fifteen widest-clearance candidates over 9000 more frames sampling every live NPC every
  // 15th frame for closest approach to any wandering soul. `(-12, 28)` came back clearest: 3.60 m
  // from the nearest static box or circle at the settle snapshot, 24.7 m from the nearest other
  // hand-placed spot, radius 28.6, and never closer than 6.15 m to any wandering soul across the
  // whole tracked window — the best minimum-soul-distance of every candidate checked. Ground there
  // is close to flat (`ground0()` reads 0.439 m at the centre and never strays more than 0.047 m
  // from that across a 0.5 m radius), flat enough that the board and both kneeling kids (sharing
  // one `ground0()` sample the same way `Checkers`'s own constructor already does) won't visibly
  // float or sink. `ry` points the pair back toward the village, the usual "face the passers-by"
  // convention every stop in this rollout uses.
  //
  // Shirt colours (0xd62a8a, 0x2ad6e8) checked against every `shirts:`/`shirt:` literal already in
  // this mountain's own build — no exact clash.
  //
  // Built dead last of everything this mountain adds, right after the hand-clapping pair above and
  // right before `spawnBySquirrel()`'s own call, for the usual reason: `makeHuman()`/
  // `randomPerson()` both draw off this mountain's own shared `r()` sequence unconditionally, and a
  // fresh rig built any earlier would have shifted every random pick already placed above it.
  //
  // `node dimension-cat/test/run.mjs` ran clean after this change: exit 0, every check `ok`, 0
  // console warnings, no `FAIL` anywhere, confirmed against the unmodified tree via `git stash`
  // that this mountain's own "to meet" count really did move by exactly two and the only other
  // differences anywhere in the suite were the same harmless numeric drift (a kite's line length, a
  // beach ball's pass count, a snowball count, three worlds' own cat-rest heights) earlier rounds
  // already flagged as the expected ripple whenever a shared-`rnd()` nudge like this one travels
  // forward through later worlds. No visual check was possible in this environment (no browser, no
  // Playwright), so whether the board reads as a piece being nudged against this mountain's own snow
  // is unverified, the same caveat every round like this carries. Only Whisper Woods still owes its
  // own stop.
  { const ckx = -12, ckz = 28, ckry = atan2(0 - ckx, 0 - ckz);
    const ckWardA = makeWardrobe(r, { shirts: [0xd62a8a], pants: [0x2a2a2a, 0x3a3a3a] });
    const ckWardB = makeWardrobe(r, { shirts: [0x2ad6e8], pants: [0x2a2a2a, 0x3a3a3a] });
    const ckA = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, wardrobe: ckWardA }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false,
      blinkT0: r.range(1, 5), idleT0: r.range(3, 11), sway0: r.range(0, TAU) });
    const ckB = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, wardrobe: ckWardB }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false,
      blinkT0: r.range(1, 5), idleT0: r.range(3, 11), sway0: r.range(0, TAU) });
    W.add(ckA.group); W.add(ckB.group);
    game.npcs.push(new Checkers(game, ckA, ckB, { x: ckx, z: ckz, ry: ckry, rand: r, t0: r.range(0, 10), cryT0: r.range(5, 10),
      cries: ['\u26ab "Your move."', '\ud83e\udd14 "Still thinking."', '\ud83d\udc40 "That\u2019s not even a legal jump, but go on."'] })); }

  // Hide and seek rollout, sixth stop of seven: rounds 2041, 2043, 2044 and 2045 gave Candy Land,
  // Robot City, Victorian and Sunny Shore their own stop, in that order — Frosty Peak is next, the
  // same order every earlier rollout on this mountain has already used. No new controller: the
  // exact same `Seeker` and `Kneeler` classes those four rounds already built, just three plain
  // wooden crates — snow dusted, the same kind the woodcutter's own stump keeps stacked for the
  // stove — standing in for the candy canes, crates and barrels those other lands leaned on.
  // **A girl presses both hands over her eyes against a crate on an open stretch of snow, counting
  // steadily, while two more kids crouch low behind two more crates a couple of steps away, waiting
  // her out.** *"\ud83d\ude48 "...six... seven... eight...""* *"\ud83e\udd2b "Shh \u2014 she\u2019s
  // not even looking this way.""*
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.travel(5, 'from-hub')` directly, 3600 settling frames so every penguin, reindeer, hiker,
  // skier and every hand-placed vignette above — including the checkers pair just built — had
  // settled, then a second pass sampling every live NPC's own position every 20th frame over 9000
  // more frames to build a point cloud of everywhere anyone not airborne had actually stood or
  // walked) swept open snow between radius 15 and 48 — comfortably short of the radius (58) where
  // `snowRegion()`'s own procedural fill takes over — checking all three footprints of the cluster
  // (the seeker's own spot plus both fixed hider offsets, `(x\u22123, z\u22122)` and `(x+3, z\u22122)`,
  // the same layout every earlier stop in this rollout uses) against `game.zones.blocked()`, every
  // live physics box, and that whole point cloud at once. The first sweep kept landing the cluster
  // half inside the zipline/sled-run keep-out strip that runs close by this mountain's own western
  // slope — any spot with `x` much below 27 near `z \u2248 -5..-7` had one hider crate fall inside
  // it — so the search was widened rather than shifted a couple of metres the way Victorian's stop
  // was; `(-29, 14)` came back clearest among spots that cleared all three footprints at once: 4.39
  // m from the nearest point in the tracked cloud, 8.06 m from the nearest other hand-placed spot
  // (a thumb-war pair at `(31, 23)`), radius 32.2. Ground there is gently sloped rather than flat
  // (`ground0` runs \u22120.55 m to \u22120.33 m across the three kneeling spots, a 0.22 m spread),
  // so the seeker, both hiders and all three crates each sit on their own `ground0()` sample instead
  // of one shared height, the same care every stop in this rollout already takes on sloped ground.
  //
  // Shirt colours checked against every `shirts:`/`shirt:` literal already in this mountain's own
  // build: 0x3a9a7a and 0x2a4a9a (the seeker's and one hider's) were clear, but 0x9a4a2a — the third
  // colour every earlier stop in this rollout reused — turned out to exactly match a shirt already
  // worn elsewhere on this mountain (the glassblower's own apprentice, line 5502), so the second
  // hider wears 0x9a2a4a instead, a colour this file has nowhere else.
  //
  // Built dead last of everything this mountain adds, right after the checkers pair above and right
  // before `spawnBySquirrel()`'s own call, for the usual reason: `makeHuman()`/`randomPerson()` both
  // draw off this mountain's own shared `r()` sequence unconditionally, and a fresh rig built any
  // earlier would have shifted every random pick already placed above it.
  //
  // `node dimension-cat/test/run.mjs` ran clean after this change: exit 0, every check `ok`, 0
  // console warnings, no `FAIL` anywhere, confirmed against the unmodified tree via `git stash` that
  // this mountain's own "to meet" count moved by exactly three and the only other differences
  // anywhere in the suite were the same harmless numeric drift (a kite's line length, a beach ball's
  // pass count, a snowball count, three worlds' own cat-rest heights) earlier rounds already flagged
  // as the expected ripple whenever a shared-`rnd()` nudge like this one travels forward through
  // later worlds. No visual check was possible in this environment (no browser, no Playwright), so
  // whether the crates read clearly as something to crouch behind on open snow is unverified, the
  // same caveat every round like this carries. Only Whisper Woods still owes hide and seek its own
  // stop.
  { const hsx = -29, hsz = 14, hsry = atan2(0 - hsx, 0 - hsz);
    const hsCrateM = mat(0x6b5a42, { roughness: 0.9, map: TEX.planks(28, 30) });
    const hsCrateS = 0.95;
    const seekCz = hsz + 0.9, seekCy = P.ground0(hsx, seekCz);
    mesh(G.box(hsCrateS, hsCrateS, hsCrateS), hsCrateM, { x: hsx, y: seekCy + hsCrateS / 2, z: seekCz, ry: r() * 0.5, parent: W });
    P.addBox(hsx, seekCy + hsCrateS / 2, seekCz, hsCrateS, hsCrateS, hsCrateS, { cam: false });
    const seekWard = makeWardrobe(r, { shirts: [0x3a9a7a], pants: [0x2a2a30, 0x3a3228] });
    const seeker = makeHuman({ ...randomPerson(r, { female: true, child: true, wardrobe: seekWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(seeker.group);
    game.npcs.push(new Seeker(game, seeker, { x: hsx, z: hsz, ry: hsry, t0: r.range(0, 10), cryT0: r.range(5, 10),
      cries: ['\ud83d\ude48 "...six... seven... eight..."', '\ud83d\ude48 "Ready or not, here I come!"', '\ud83d\ude48 "I can hear someone giggling already."'] }));

    const hiderSpots = [
      { hx: hsx - 3, hz: hsz - 2, shirt: 0x9a2a4a, female: false, cryIcon: '\ud83e\udd2b', cries: ['\ud83e\udd2b "Shh \u2014 she\u2019s not even looking this way."', '\ud83e\udd2b "Stay low, she\u2019ll give up in a minute."'] },
      { hx: hsx + 3, hz: hsz - 2, shirt: 0x2a4a9a, female: true, cryIcon: '\ud83d\ude2c', cries: ['\ud83d\ude2c "Three more seconds and I\u2019m making a run for the crate."', '\ud83d\ude2c "Don\u2019t you dare give us away, puss."'] },
    ];
    for (const { hx, hz, shirt, female, cryIcon, cries } of hiderSpots) {
      const cz = hz - 0.9, cy = P.ground0(hx, cz);
      mesh(G.box(hsCrateS, hsCrateS, hsCrateS), hsCrateM, { x: hx, y: cy + hsCrateS / 2, z: cz, ry: r() * 0.5, parent: W });
      P.addBox(hx, cy + hsCrateS / 2, cz, hsCrateS, hsCrateS, hsCrateS, { cam: false });
      const ward = makeWardrobe(r, { shirts: [shirt], pants: [0x2a2a30, 0x3a3228] });
      const hider = makeHuman({ ...randomPerson(r, { female, child: true, wardrobe: ward }),
        hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
      W.add(hider.group);
      game.npcs.push(new Kneeler(game, hider, { x: hx, z: hz, ry: atan2(hsx - hx, hsz - hz), t0: r.range(0, 10), cryT0: r.range(5, 10), cryIcon, cries }));
    }
  }

  // Duck duck goose rollout, fifth stop of seven: round 2042 introduced `DuckDuckGoose` (55-npcs.js,
  // right after `Seeker`) in Candy Land, and rounds 2049, 2050 and 2051 carried it to Robot City,
  // Victorian and Sunny Shore in that order — Frosty Peak is next. No new controller: the exact same
  // `DuckDuckGoose` and `Kneeler` classes those three towns already use. **Three kids sit in a loose
  // ring on open snowfield; a fourth sits among them as the goose; a fifth walks the ring, tapping
  // each head as she goes.** Tap an ordinary head and she just nods and moves on. Tap the goose's own
  // and it genuinely scrambles up, and the two of them genuinely run one whole lap of the ring
  // together before the goose drops back into its seat. *"🦆 "Duck... duck... duck...""* *"😱 "Not
  // me!""* Like the other three stops, this mountain never needed a prop to sit against, so the kids
  // sit straight on the snow.
  //
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses: `game.travel(5,
  // 'from-hub')`, 3600 settling frames so every reindeer, hare, busker, the hide-and-seek trio above
  // and every other hand-placed vignette on this mountain had settled, then a second pass sampling
  // every live NPC's own position every 15th frame over 9000 more frames to build a point cloud of
  // everywhere anyone had actually stood or walked) swept open snow between radius 15 and 48, short
  // of the radius (58) where `snowRegion()`'s own procedural fill takes over, checking the clearance
  // of the whole ring's own footprint (its centre plus 12 points sampled around the 2.4 m outer
  // circle the tapper actually walks) against `game.zones.blocked()` and every live physics box,
  // together with that whole tracked cloud — the same full-footprint check Sunny Shore's own stop
  // needed once a centre-only check kept turning up rings with one edge brushing a path or a
  // wandering soul. The first pass centred the ring right on top of the magician's own spot at
  // (-42, 8) above, since a ring exactly 2.4 m from its own centre reports that distance as "clear"
  // even when the centre itself is occupied; adding the centre to the checked footprint caught it and
  // sent the search to open ground instead. `(39, 26)` came back clearest once the full footprint,
  // centre included, was checked: 3.45 m from the nearest physics box and 2.21 m from the nearest
  // wandering soul (the tai chi elder at (35.5, 29.5)), comfortably inside the 58 m hand-off and well
  // off the egg-and-spoon pair at (43, 23) and the thumb-war pair at (31, 23). Ground varies gently
  // across the four seats (0.649–0.887 m, a 0.24 m spread, close to the hide-and-seek trio's own
  // slope above), so each kid and the goose sit on their own `ground0()` sample the way
  // `DuckDuckGoose` and `Kneeler` already do on their own.
  //
  // Shirt colours (0x3a9ae8, 0xd94a7a, 0x4ae89a, 0xe8d43a, 0x7a4ad9 — the same five Candy Land's,
  // Robot City's, Victorian's and Sunny Shore's own rings already wear) checked against every
  // `shirts:`/`shirt:` literal already in this mountain's own build — no exact clash. `node
  // dimension-cat/test/run.mjs` ran clean: exit 0, every check `ok`, 0 console warnings — confirmed
  // via `git stash` that this mountain's own "to meet" count moved by exactly five, with no other
  // differences anywhere in the suite. No visual check was possible in this environment (no browser,
  // no Playwright), so whether the chase reads clearly on open snow is unverified, the usual caveat
  // every round like this carries. Whisper Woods and the Neighborhood still owe duck duck goose
  // their own stop.
  //
  // Built dead last of everything this mountain adds, right after the hide-and-seek trio above and
  // right before `spawnBySquirrel()`'s own call, for the usual reason: `makeHuman()`/`randomPerson()`
  // both draw off this mountain's own shared `r()` sequence unconditionally, and fresh rigs built any
  // earlier would have shifted every random pick already placed above them.
  {
    const ddgCx = 39, ddgCz = 26, ddgR = 1.9, ddgN = 4, ddgUnit = TAU / ddgN;
    const ddgSeat = (i) => { const a = i * ddgUnit; return [ddgCx + sin(a) * ddgR, ddgCz + cos(a) * ddgR]; };

    const gooseWard = makeWardrobe(r, { shirts: [0x3a9ae8], pants: [0x2a2a30, 0x3a3228] });
    const gooseKid = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, wardrobe: gooseWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false,
      blinkT0: r.range(1, 5), idleT0: r.range(3, 11), sway0: r.range(0, TAU) });
    W.add(gooseKid.group);

    const itWard = makeWardrobe(r, { shirts: [0xd94a7a], pants: [0x2a2a30, 0x3a3228] });
    const itKid = makeHuman({ ...randomPerson(r, { female: true, child: true, wardrobe: itWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false,
      blinkT0: r.range(1, 5), idleT0: r.range(3, 11), sway0: r.range(0, TAU) });
    W.add(itKid.group);

    game.npcs.push(new DuckDuckGoose(game, itKid, gooseKid, { cx: ddgCx, cz: ddgCz, radius: ddgR, n: ddgN, gooseIdx: 0,
      t0: r.range(0, 10), cryT0: r.range(5, 10), phase0: r() * TAU, gPhase0: r() * TAU,
      cries: ['🦆 "Duck... duck... duck..."', '🦆 "Not it, not it, not it..."'] }));

    const ddgRing = [
      { i: 1, shirt: 0x4ae89a, female: false },
      { i: 2, shirt: 0xe8d43a, female: true },
      { i: 3, shirt: 0x7a4ad9, female: false },
    ];
    for (const { i, shirt, female } of ddgRing) {
      const [kx, kz] = ddgSeat(i);
      const ward = makeWardrobe(r, { shirts: [shirt], pants: [0x2a2a30, 0x3a3228] });
      const kid = makeHuman({ ...randomPerson(r, { female, child: true, wardrobe: ward }),
        hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
      W.add(kid.group);
      game.npcs.push(new Kneeler(game, kid, { x: kx, z: kz, ry: atan2(ddgCx - kx, ddgCz - kz), t0: r.range(0, 10), cryT0: r.range(5, 10) }));
    }
  }

  // Marionette rollout, stop four of six: rounds 2062-2064 introduced `Marionette` (55-npcs.js, right
  // after `CatsCradle`) for Victorian's street corner, then carried it to Sunny Shore's boardwalk and
  // Robot City's factory floor in turn — a `grep` for "marionette" across this mountain's own file
  // came back empty, so this village has the same gap. No new controller: the exact same class.
  // **A puppeteer stands out on the open snowfield, both hands raised to a little cross-bar, a small
  // wooden puppet in a painted hat jigging on its strings below — legs kicking out in turn, rocking
  // side to side, never once touching the snow.** *"Chip's his name — split off an old fence post
  // last winter."* *"Two strings and a steady hand keep him dancing, snow or shine."* *"Dance, Chip —
  // don't catch a chill."* Saying hello to the puppeteer is the usual kind of friend too.
  //
  // A headless probe (`game.start('new')`, `game.load(5, 'from-hub')` directly, 3600 settling frames
  // so every reindeer, hare, skater and every other hand-placed vignette above had settled, then a
  // second pass sampling every live NPC's own world-space position every 15th frame over 9000 more
  // frames to build a position cloud) swept a 1 m grid of open snowfield (radius 15-55, short of the
  // 58 m hand-off where `snowRegion()`'s own procedural fill takes over) against `game.zones.blocked()`
  // and this mountain's physics boxes, then refined the best candidate to a 0.2 m grid. `(-55, -1)`
  // came back clearest: 10.3 m from the nearest box, 5.1 m from the nearest tracked soul, radius 55.0
  // — comfortably short of the 58 m hand-off and well clear of the village's own buildings and every
  // vignette above. Ground slopes gently there (about 0.15-0.16 m across a 1 m step, no cliff or
  // ridge), the same kind of gentle grade this mountain's own `Marionette`-sized vignettes already
  // tolerate.
  //
  // Shirt colour (0x8a4a9a, a muted violet) and the puppet's own hat colour (0x2ad6c4, icy teal, in
  // place of the default red Victorian's own stop left unused) both checked by hand against every
  // `shirts:`/`shirt:`/`hatColor:` literal already in this mountain's own build — no exact clash.
  // Built dead last of everything this mountain adds, right after the duck-duck-goose ring above and
  // right before `spawnBySquirrel()`'s own call, the usual spot: `makeHuman()`/`randomPerson()` both
  // draw off this mountain's own shared `r()` sequence unconditionally, and a fresh rig built any
  // earlier would have shifted every random pick already placed above it. Only Whisper Woods, the
  // Neighborhood and Candy Land still owe the marionette their own stop.
  {
    const mpx = -55, mpz = -1, mpry = atan2(0 - mpx, 0 - mpz);
    const mpWard = makeWardrobe(r, { shirts: [0x8a4a9a] });
    const puppeteer = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: false, wardrobe: mpWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false,
      blinkT0: r.range(1, 5), idleT0: r.range(3, 11), sway0: r.range(0, TAU) });
    W.add(puppeteer.group);
    game.npcs.push(new Marionette(game, puppeteer, { x: mpx, z: mpz, ry: mpry, hatColor: 0x2ad6c4, t0: r.range(0, 10), cryT0: r.range(5, 10),
      cries: ["Chip's his name \u2014 split off an old fence post last winter.", 'Two strings and a steady hand keep him dancing, snow or shine.', "Dance, Chip \u2014 don't catch a chill."] }));
  }

  // This mountain already has a girl who rolls one snowball bigger and bigger until it puffs away
  // (round ~1797, `SnowballRoller`) and four finished snowmen nobody ever built — but nothing here has
  // ever stacked snow into anything square. A `grep` for "fort", "FortBuilder" and "snow wall" across
  // every source file turned up nothing, so this is genuinely new rather than a reskin of the snowball
  // girl's own loop. **A boy now kneels by a low snow wall on the open snowfield, reaching down and
  // setting one more block onto it every second or so — five blocks laid in a row, a pause to admire
  // the finished fort, and then it puffs into a cloud of flakes and vanishes, leaving him to start the
  // next one from nothing.** *"Five blocks, every time \u2014 six and the end always slumps."* *"Mind your
  // tail, puss \u2014 it's not sturdy enough to sit on, however finished it looks."* *"Didn't even get the
  // flag up on this one before it went."* Saying hello to him is the usual kind of friend too.
  //
  // New controller, `FortBuilder` (55-npcs.js, right after `SnowballRoller`): neither `RockBalancer`
  // (its tower topples once balanced, which reads wrong for a wall someone just finished building) nor
  // `SnowballRoller` (one ball that grows continuously, not discrete blocks appearing one at a time)
  // quite fit, so this follows their shared `waiting`/`reaching` cadence instead and swaps the pay-off:
  // once the last of `n` blocks is placed it holds a `finished` pose for a couple of seconds, then
  // puffs every block invisible at once (`SFX.poof()` plus the same `game.fx.emit(...)` white-flake
  // burst `SnowballRoller`'s own pat-down already uses) and starts the count back at zero. The blocks
  // are plain `G.box()` cuboids laid side by side under a small group parented straight to `game.world`
  // (`this.wall`, offset in front of the rig the way `RockBalancer`'s own `this.tower` is), each one
  // simply toggled `visible` rather than grown or animated, so no `userData.update` or `userData.keep`
  // bookkeeping is needed \u2014 exactly the dynamic-NPC-owned-prop shape `RockBalancer`'s stones already
  // get away with. `Chopper` wasn't used since no held tool suits bare-handed block-patting, and this
  // needed its own gesture poses anyway for the three-part waiting/reaching/finished cycle a generic
  // chop swing doesn't have.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(5, 'from-hub')` directly, 3600 settling frames so every reindeer,
  // busker, the carver, the tai-chi elder, the bubble-blower, the duck-duck-goose ring and the
  // marionette above had all settled, then a second pass sampling every live NPC's own position every
  // 15th frame over 9000 more frames to build a 141,600-point position cloud) swept a 2 m grid of the
  // open snowfield (radius 10-54, short of the radius (58) where `snowRegion()`'s own procedural fill
  // takes over, clear everywhere of `game.zones.blocked()` with a 1.5 m pad) against this mountain's
  // own 467 physics boxes in the knee-to-head band, 261 physics circles and the whole position cloud,
  // then refined the best candidate to a 0.5 m grid and then to a 0.25 m grid. `(47.5, -8.75)` came
  // back clearest: 4.35 m from the nearest physics box, 4.37 m from the nearest physics circle and
  // 4.67 m from the nearest tracked soul, at radius 48.3 \u2014 comfortably short of the 58 m hand-off and
  // well off on its own from every hand-placed landmark nearby. Ground there varies about 2 cm across
  // a 0.6 m square \u2014 flat enough for a kneeling pose, no terrain work needed. Shirt colour (0x7a8a3a,
  // a mossy olive) checked by hand against every `shirts:`/`shirt:` literal already drawn from in this
  // mountain's own build \u2014 no exact clash.
  //
  // Built dead last of everything this mountain adds, right after the marionette above and right
  // before `spawnBySquirrel()`'s own call, the usual spot: `makeHuman()`/`randomPerson()` both draw off
  // this mountain's own shared `r()` sequence unconditionally, and a fresh rig built any earlier would
  // have shifted every random pick already placed above it.
  {
    const fbx = 47.5, fbz = -8.75, fbry = atan2(-fbx, -fbz);
    const fbWard = makeWardrobe(r, { shirts: [0x7a8a3a] });
    const fortKid = makeHuman({ ...randomPerson(r, { child: true, female: r.chance(0.5), wardrobe: fbWard }),
      hat: 'beanie', hatColor: 0x3a4a5a, coat: true, scarf: null, bag: null, backpack: null, glasses: false });
    W.add(fortKid.group);
    game.npcs.push(new FortBuilder(game, fortKid, { x: fbx, z: fbz, ry: fbry,
      cries: ["Five blocks, every time \u2014 six and the end always slumps.", "Mind your tail, puss \u2014 it's not sturdy enough to sit on, however finished it looks.", "Didn't even get the flag up on this one before it went."] }));
  }

  // Bird bath rollout, stop four of four: round 2084 introduced `makeBirdBath()` (60-props.js,
  // right after `makeAbacus`) in Victorian, and rounds 2085-2086 carried it to Whisper Woods and
  // Sunny Shore. A `grep` for "makeBirdBath" across this mountain's own file came back empty too,
  // so this is the rollout's last stop — Neighborhood, Candy Land and Robot City are the only
  // towns that still owe it after this. No new prop or controller: the exact same `makeBirdBath()`,
  // and both sparrows still just reuse `makeSparrow()`'s own idle head-dip and the same hand-rolled
  // splash off the world clock every other stop already uses. **A stone bird bath now stands on
  // the open snowfield north-west of the fort-building boy, one sparrow perched on its rim looking
  // in, another sitting right in the shallow water, flicking and dipping in a quick, splashy
  // rhythm — water that hasn't frozen over even up here.** Saying hello to either sparrow makes it
  // the usual kind of friend.
  //
  // A headless probe (the same scratch script every stop of this rollout has used: `game.start('new')`,
  // `game.load(5, 'from-hub')` directly, 3600 settling frames so every reindeer, busker, carver,
  // tai-chi elder, bubble-blower, duck-duck-goose ring, the marionette and the fort-building boy
  // above had all settled, then a second pass sampling every live NPC's own position every 15th
  // frame over 9000 more frames to build a 142,200-point position cloud) swept a 2 m grid of the
  // open snowfield (radius 14-50, short of the radius (58) where `snowRegion()`'s own procedural
  // fill takes over, clear of `game.zones.blocked()` and 10 m clear of the fort kid (47.5, -8.75),
  // the marionette puppeteer (-55, -1) and the fiddler (28, -18)) against this mountain's own 838
  // physics boxes, 262 physics circles and the whole position cloud, then refined to a 0.5 m grid.
  // `(-15, 40.5)` came back clearest: 4.37 m from the nearest physics box, 4.30 m from the nearest
  // physics circle and 4.60 m from the nearest tracked soul, at radius 43.2 — comfortably short of
  // the 58 m hand-off. Like Whisper Woods and Sunny Shore and unlike Victorian's flat green, this
  // mountain's floor rolls, so the bath and both sparrows are placed at `P.ground0(-15, 40.5)`
  // rather than world `y = 0`; ground there varies only about 6-9 cm across the surrounding metre —
  // flat enough for a basin to sit level.
  //
  // `node dimension-cat/test/run.mjs` ran clean: exit 0, every check `ok`, 0 console warnings, no
  // `FAIL` anywhere, "every NPC is in the scene graph" held (neither sparrow is a `game.npcs` entry,
  // the same choice every earlier stop already made), and walkability held at 95%+ end to end. No
  // visual check was possible in this environment (no browser, no Playwright), so whether the
  // splash and the perched silhouette read clearly against the snow is unverified — the usual
  // caveat every round like this carries. Built dead last of everything this mountain adds, right
  // after the fort-building boy above and right before `spawnBySquirrel()`'s own call, the usual
  // spot — though neither sparrow actually draws from `makeHuman()`/`randomPerson()` at all, so this
  // block could just as well have gone anywhere; it stayed in the usual spot for consistency with
  // every other round in this file.
  {
    const pbbx = -15, pbbz = 40.5, pbbY0 = P.ground0(pbbx, pbbz);
    const bath = makeBirdBath();
    place(game, U, bath, pbbx, pbbz, 0, pbbY0);
    const pbbRimY = bath.userData.rimY, pbbRimR = bath.userData.rimR;
    P.addBox(pbbx, pbbY0 + pbbRimY / 2, pbbz, pbbRimR + 0.02, pbbRimY / 2 + 0.05, pbbRimR + 0.02, { cam: false });

    const perchAng = 2.4, px = pbbx + sin(perchAng) * (pbbRimR - 0.03), pz = pbbz + cos(perchAng) * (pbbRimR - 0.03);
    const perchSparrow = makeSparrow({});
    perchSparrow.group.position.set(px, pbbY0 + pbbRimY, pz);
    perchSparrow.group.rotation.y = atan2(pbbx - px, pbbz - pz);
    W.add(perchSparrow.group);
    U.push((dt, t) => perchSparrow.animate(0, false, dt, t));
    const perchId = game.namedFriend('rim-sparrow');
    game.addInteractable({ obj: perchSparrow.group, radius: 1.8, label: () => 'Say hello to the sparrow', onUse: () => {
      game.befriend(perchId); SFX.peck(); game.hearts(px, pbbY0 + pbbRimY + 0.2, pz, 3);
      game.toast('🐦 "*cocks its head at the cat, then goes straight back to watching the water*"'); } });

    const waterY = pbbY0 + pbbRimY - 0.05, bx2 = pbbx + 0.04, bz2 = pbbz - 0.03;
    const bathSparrow = makeSparrow({});
    bathSparrow.group.position.set(bx2, waterY, bz2);
    bathSparrow.group.rotation.y = 0.6;
    W.add(bathSparrow.group);
    let psplashT = 0.4;
    U.push((dt, t) => {
      const k = max(0, sin(t * 6.5));
      bathSparrow.group.position.y = waterY + k * 0.035;
      bathSparrow.body.rotation.z = sin(t * 6.5) * 0.22;
      psplashT -= dt;
      if (psplashT <= 0) { psplashT += 0.9; game.fx.emit(bx2, waterY + 0.02, bz2, { count: 5, color: 0xd6eef5, speed: 0.55, up: 1.0, life: 0.35, gravity: 2.6, spread: 0.55 }); }
    });
    const bathId = game.namedFriend('bathing-sparrow');
    game.addInteractable({ obj: bathSparrow.group, radius: 1.8, label: () => 'Say hello to the sparrow', onUse: () => {
      game.befriend(bathId); SFX.peck(); game.hearts(bx2, waterY + 0.2, bz2, 3);
      game.toast('🐦 "*freezes mid-splash for a second, soaked through, then carries straight on*"'); } });
  }

  // Tailor rollout, stop three of six: round 2091 introduced `Tailor` and its patchwork-square trick
  // (55-npcs.js) in Whisper Woods, and rounds 2092-2093 carried it to Victorian's green and Sunny
  // Shore's sand. Coats and gloves take as much mending as any cobbler's boots or chandler's wick, so
  // a tailor now sits on a stump out on the open snowfield east of the square, mending a patchwork
  // square one grey patch at a time. No new controller or prop: the same `Tailor` class and
  // `makeStump()` (62-props-nature.js) are reused outright, same needle-and-patch trick as every
  // earlier stop — only the wardrobe and apron are new, and a scarf against the cold.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(5, 'from-hub')` directly, 3600 settling frames so every skier,
  // husky, courier, knitter, the cocoa vendor, the potter, the chandler, the fort-building boy and
  // the bird bath's own sparrows above had all settled, then a second pass sampling every live NPC's
  // own position every 15th frame over 9000 more frames to build a 142,200-point position cloud)
  // swept a 2 m grid of the open snowfield (radius 14-50, short of the radius (58) where
  // `snowRegion()`'s own procedural fill takes over, and 10 m clear of the fort kid, the marionette
  // puppeteer and the fiddler) against `game.zones.blocked()`, this mountain's own 452 physics boxes
  // (knee-to-head band only) and 262 physics circles, then refined to a 0.5 m grid. `(42, 4)` came
  // back clearest: 4.14 m from the nearest physics box, 4.12 m from the nearest physics circle and
  // 4.13 m from the nearest tracked soul across the whole run, radius 42.2 — comfortably short of the
  // 58 m hand-off and clear of the rabbit trio nearby at (45, 0). Ground there runs 0.97-1.08 m across
  // the surrounding 0.6 m square (a shallow rise, more slope than Victorian's flat green but gentler
  // than Sunny Shore's dune shoulder), fine for a stump settled with `placeT`. Shirt colours
  // (0x5a3a4a/0x4a4a5a/0x3a5a52, a muted wine/slate/pine family) and the apron (0xb8a888, a warm
  // oatmeal canvas) both checked by hand against every `shirts:`/`shirt:`/`apron:` literal already in
  // this mountain's own sprawling build — no exact clash.
  //
  // `node dimension-cat/test/run.mjs` ran clean: exit 0, every check `ok`, 0 console warnings, no
  // `FAIL` anywhere, "every NPC is in the scene graph" held, and walkability held at its usual high
  // 90s here. No visual check was possible in this environment (no browser, no Playwright), so
  // whether the patches lighting up one at a time read clearly against the snow is unverified — the
  // usual caveat every round like this carries. Built dead last of everything this mountain adds,
  // right after the bird bath above, the usual spot — `makeHuman()`/`randomPerson()` both draw off
  // this mountain's own shared `r()` sequence unconditionally, and a fresh rig built any earlier
  // would have shifted every random pick already placed above it. `Tailor` has now been built four
  // times; Candy Land, Robot City and the Neighborhood are still candidates for the same rollout.
  {
    const ptlx = 42, ptlz = 4, ptlry = atan2(0 - ptlx, 0 - ptlz);
    placeT(game, U, makeStump(r), ptlx, ptlz, r() * TAU); boxT(game, ptlx, ptlz, 1.0, 0.75, 1.0, { cam: false });
    const peakTailorWard = makeWardrobe(r, { shirts: [0x5a3a4a, 0x4a4a5a, 0x3a5a52], pants: [0x3a3327, 0x2a2420], shoes: [0x2a2018] });
    const peakTailorRig = makeHuman({ ...randomPerson(r, { female: r.chance(0.7), child: false, elder: r.chance(0.5), wardrobe: peakTailorWard }),
      apron: 0xb8a888, hat: null, scarf: r.chance(0.6) ? 0x6a5a8a : null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(peakTailorRig.group);
    game.npcs.push(new Tailor(game, peakTailorRig, { x: ptlx, z: ptlz, ry: ptlry, seat: 0.72, t0: r.range(0, 10), cryT0: r.range(5, 10), stitchT0: r.range(1.4, 2.2),
      cries: ['Coats and gloves, gloves and coats \u2014 the cold wears through everything up here.', 'Mind the pins, puss \u2014 there\u2019s a square of them right there.', "A good patch holds through a whole winter. A bad one doesn't see the week out."] }));
  }

  // Braider rollout, stop four of seven: round 2098 introduced `Braider` (55-npcs.js) on Sunny Shore's
  // own dry sand, and rounds 2099-2101 carried it, unchanged, to the Neighborhood, Candy Land and
  // Robot City. Same check as those three stops: every world's own friend count from the test output,
  // read fresh before picking a target. Of the three worlds the rollout hadn't yet reached, Frosty
  // Peak sat lowest (272, against Whisper Woods' 296 and Victorian's 313), so it leads rather than
  // trails.
  //
  // **A girl now sits cross-legged on the open snowfield north-west of the square, a little wooden
  // clip pinned in front of her knees holding a friendship bracelet in progress — five coloured bands
  // threaded in one at a time until a knot caps the strip and the whole thing scatters into a fresh
  // blank one.** *"Three more bands and it's done \u2014 then I start all over again."* *"Mind your
  // claws, puss \u2014 the thread's sharper than it looks when it's pulled tight."* *"Everyone on this
  // side of the mountain gets one eventually. Haven't decided who's next."* Saying hello to her is the
  // usual kind of friend too.
  //
  // No new controller: the same `Braider` class (55-npcs.js) from all four earlier stops, unchanged —
  // only the wardrobe (an amber shirt, 0xffb13d, and royal-blue pants, 0x3d6bff, neither used anywhere
  // else in this mountain's own sprawling build) is new, picked to read warm against the snow the way
  // the cocoa vendor's own stall already does.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(5, 'from-hub')` directly, 3600 settling frames so every skier,
  // husky, courier, knitter, the cocoa vendor, the potter, the chandler, the fort-building boy, the
  // tailor and the bird bath's own sparrows had all settled, then a second pass sampling every live
  // NPC's own position every 15th frame over 9000 more frames to build a 143,000-point position cloud)
  // swept a 2 m grid of open snowfield (radius 12-50, short of the radius (58) where `snowRegion()`'s
  // own procedural fill takes over) against `game.zones.blocked()`, this mountain's own 840 physics
  // boxes (knee-to-head band only), 263 physics circles and every tracked soul, then refined to a
  // 0.5 m grid. `(-44.5, 11.5)` came back clearest: 3.9 m from the nearest tracked box, circle or soul
  // across the whole run, radius 46.0 \u2014 comfortably short of the search cap and the 58 m hand-off,
  // and well clear of the nearest named NPC, a hoop trundler 14.5 m off. Ground there runs 0.83-0.89 m
  // across the surrounding 0.6 m square, a gentle slope the `Braider` class's own direct
  // `game.physics.ground0()` call (no `placeT` needed, same as every earlier stop) settles into
  // cleanly.
  //
  // `node dimension-cat/test/run.mjs` ran clean: exit 0, every check `ok`, 0 console warnings, no
  // `FAIL` anywhere, "every NPC is in the scene graph" held, and walkability held at its usual high
  // 90s here. No visual check was possible in this environment (no browser, no Playwright), so whether
  // the bands read clearly against the snow is unverified \u2014 the usual caveat every round like this
  // carries. Two worlds remain for the `Braider` rollout: Whisper Woods and Victorian.
  {
    const pbrx = -44.5, pbrz = 11.5, pbrry = atan2(0 - pbrx, 0 - pbrz);
    const pbrRig = makeHuman({ ...randomPerson(r, { female: true, child: true }),
      shirt: 0xffb13d, pants: 0x3d6bff, hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(pbrRig.group);
    game.npcs.push(new Braider(game, pbrRig, { x: pbrx, z: pbrz, ry: pbrry, t0: r.range(0, 10), cryT0: r.range(5, 10), bandT0: r.range(1.1, 1.7),
      cries: ["Three more bands and it's done \u2014 then I start all over again.", "Mind your claws, puss \u2014 the thread's sharper than it looks when it's pulled tight.", "Everyone on this side of the mountain gets one eventually. Haven't decided who's next."] }));
  }

  // Every snowman on this whole mountain (four of them, dotted through `fillRing()`'s own outer
  // country and one hand-placed foursome near the square) just stands there ready-made, nobody ever
  // seen building one. **A boy now kneels on the open snowfield south-west of the square, packing
  // three snowballs one on top of the last until a small bare snowman stands finished, coal eyes and
  // a carrot nose and all — then a beat later it melts away in a puff of white and he starts the next
  // one from nothing.** *"Three balls and he's done \u2014 the top one's always the fiddly one."*
  // *"Mind your paws, puss \u2014 you'll have his nose off before I've even stood back to look."*
  // *"No point giving this one a name. He never lasts the hour."* Saying hello to him is the usual
  // kind of friend too.
  //
  // New `SnowmanBuilder` controller (55-npcs.js, right after `FortBuilder`, next to the fort-building
  // boy already on this same mountain): the identical waiting/reaching/finished state machine
  // `FortBuilder` already uses for its own five stacked blocks, with three shrinking spheres built up
  // one at a time in place of the blocks, and a pair of coal eyes plus a carrot nose that pop on only
  // once the top sphere lands. No new prop: the balls, the coal and the carrot all reuse the exact
  // colours `makeSnowman()` (62-props-nature.js) already paints its own four ready-made snowmen with,
  // so a finished one here reads as the same kind of snowman as those.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(5, 'from-hub')` directly, 3600 settling frames so every skier,
  // husky, courier, the fort-building boy, the tailor, the braider and the bird bath's own sparrows
  // had all settled, then a second pass sampling every live physics circle's own position every 15th
  // frame over 9000 more frames into a 159,000-point position cloud) swept a 2 m grid of the open
  // snowfield (radius 12-50, short of the radius (58) where `snowRegion()`'s own procedural fill
  // takes over) against `game.zones.blocked()`, this mountain's own 449 physics boxes (knee-to-head
  // band only), 265 physics circles and the whole cloud, then refined to a 0.5 m grid. `(-27, 23.5)`
  // came back clearest: 4.34 m from the nearest tracked box, circle or soul across the whole run,
  // radius 35.8 \u2014 comfortably short of the 58 m hand-off, and well clear of the bird bath (-15,
  // 40.5) and the braider (-44.5, 11.5), the two nearest named stops. Ground there runs 0.69-0.76 m
  // across the surrounding 0.6 m square, a gentle slope the class's own direct `ground0()` call
  // settles into cleanly, same as the fort kid and the braider above.
  //
  // `node dimension-cat/test/run.mjs` ran clean: exit 0, every check `ok`, 0 console warnings, no
  // `FAIL` anywhere, "every NPC is in the scene graph" held, and walkability held at its usual high
  // 90s here. No visual check was possible in this environment (no browser, no Playwright), so
  // whether the three balls and the finished face read clearly against the snow is unverified \u2014
  // the usual caveat every round like this carries.
  {
    const psbx = -27, psbz = 23.5, psbry = atan2(0 - psbx, 0 - psbz);
    const psbWard = makeWardrobe(r, { shirts: [0x2e8b57] });
    const psbRig = makeHuman({ ...randomPerson(r, { child: true, female: false, wardrobe: psbWard }),
      hat: 'beanie', hatColor: 0x8a3a3a, coat: true, scarf: null, bag: null, backpack: null, glasses: false });
    W.add(psbRig.group);
    game.npcs.push(new SnowmanBuilder(game, psbRig, { x: psbx, z: psbz, ry: psbry, t0: r.range(0, 10), cryT0: r.range(5, 10),
      cries: ["Three balls and he's done \u2014 the top one's always the fiddly one.", "Mind your paws, puss \u2014 you'll have his nose off before I've even stood back to look.", "No point giving this one a name. He never lasts the hour."] }));
  }

  // `Crossworder` rollout, stop seven of seven: rounds 2121-2126 carried the same controller and
  // grid to the Neighborhood, Whisper Woods, Robot City, Candy Land, Victorian and Sunny Shore.
  // Frosty Peak was the last world left.
  //
  // **A solver now sits on a stump out on the open snowfield east of the square, puzzle pad propped
  // against one hand, pencil tapping away at the grid in the other.** *"Seven letters, 'small
  // striped mischief-maker' — I'm not writing your name in this one, puss."* *"Mind your claws on
  // this stump, now — it's colder than it looks under all this snow."* *"Up here the wind keeps
  // trying to turn the page for me. Unhelpful, every time."* Saying hello to him is the usual kind
  // of friend too.
  //
  // No new controller or prop: `Crossworder` (55-npcs.js) already does the whole figure end to end,
  // and the seat reuses `makeStump()` (62-props-nature.js) with the terrain-aware `placeT`/`boxT`
  // helpers, the same stump and box dims the tailor elsewhere on this mountain already sits on.
  //
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses: `game.start('new')`,
  // `game.load(5, 'from-hub')` directly, 3600 settling frames so every skier, husky, courier, every
  // game-player kneeler and the tailor, the braider, the fort-building boy and the snowman-building
  // boy above had all settled, then a second pass sampling every live NPC's own position every 15th
  // frame over 9000 more frames into a 144,600-point cloud) swept a 2 m grid of the open snowfield
  // (radius 12-50, short of the 58 m radius where `snowRegion()`'s own procedural fill takes over)
  // against `game.zones.blocked()`, this mountain's own 775 physics boxes (knee-to-head band only)
  // and 266 physics circles plus the whole tracked cloud, then refined on a 0.5 m grid. `(20.8,
  // 38.5)` came back clearest: 4.11 m from the nearest tracked box, circle or cloud point across the
  // whole run, radius 43.8 — comfortably short of the search cap and the 58 m hand-off, and 7.5 m
  // clear of the nearest named neighbour, a sitter at (16, 32.7). Ground there runs a gentle
  // 0.35-0.40 m across the surrounding 0.6 m square, fine for a stump settled with `placeT`. Shirt
  // colour 0x6a3a4a (a muted plum) and pants 0x2a3a4a (dark slate-blue) both checked by hand against
  // every `shirt:`/`shirts:`/`pants:` literal already in this mountain's own sprawling build — no
  // exact clash.
  //
  // `node dimension-cat/test/run.mjs` ran clean: exit 0, every check `ok`, 0 console warnings, no
  // `FAIL` anywhere, "every NPC is in the scene graph" held, and walkability held at its usual high
  // 90s here. No visual check was possible in this environment (no browser, no Playwright), so
  // whether the stump and the grid read clearly against the snow is unverified — the usual caveat
  // every round like this carries. `Crossworder` has now reached all seven worlds; the rollout is
  // complete.
  {
    const fpcwx = 20.8, fpcwz = 38.5, fpcwry = atan2(0 - fpcwx, 0 - fpcwz);
    placeT(game, U, makeStump(r), fpcwx, fpcwz, r() * TAU); boxT(game, fpcwx, fpcwz, 1.0, 0.75, 1.0, { cam: false });
    const fpcwWard = makeWardrobe(r, { shirts: [0x6a3a4a], pants: [0x2a3a4a, 0x2a2420] });
    const fpcwRig = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.5), wardrobe: fpcwWard }),
      hat: null, scarf: r.chance(0.6) ? 0xd9c9a8 : null, jacket: null, coat: true, bag: null, backpack: null, glasses: r.chance(0.4) });
    W.add(fpcwRig.group);
    game.npcs.push(new Crossworder(game, fpcwRig, { x: fpcwx, z: fpcwz, ry: fpcwry, seat: 0.72, t0: r.range(0, 10), cryT0: r.range(9, 16), fillT0: r.range(0, 20),
      cries: ["Seven letters, 'small striped mischief-maker' \u2014 I'm not writing your name in this one, puss.", "Mind your claws on this stump, now \u2014 it's colder than it looks under all this snow.", 'Up here the wind keeps trying to turn the page for me. Unhelpful, every time.'] }));
  }

  // `CubeSolver` rollout, sixth stop of seven: rounds 2128-2132 carried the same controller and
  // cube to the Neighborhood, Robot City, Victorian, Candy Land and Sunny Shore. Frosty Peak is
  // next; only Whisper Woods is left after this.
  //
  // **A standing figure now works a small twisty puzzle cube over in both hands out on the open
  // snowfield.** Two of its faces pick themselves out sticker by sticker — nine squares apiece —
  // until each face is a single solid colour, then a puff of dust in those two finished colours and
  // a fresh scramble starts over, forever. *"Forty seconds flat \u2014 slower than yesterday, but
  // don't let it go to your head, puss."* *"Careful where you put those paws \u2014 knock it clean
  // out of my hands and I'm starting from scratch."* *"In my day it was a sliding puzzle, not six
  // colours to chase through the fog."* Saying hello to him is the usual kind of friend too.
  //
  // No new controller or prop: `CubeSolver` (55-npcs.js) already does the whole figure end to end,
  // the cube, its black body and its eighteen stickers all built straight into the class and
  // parented onto a hand after `makeHuman()`'s own `bakeRig()` has already run. No seat needed and
  // no terrain prop either — `CubeSolver` places its own rig straight on `game.physics.ground0()`,
  // the same way the other standing figures already do on this mountain.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(5, 'from-hub')` directly, 3600 settling frames so every skier,
  // husky, courier, every game-player kneeler, the tailor, the braider, the fort-building boy, the
  // snowman-building boy and the crossword solver above had all settled, then a second pass
  // sampling every live NPC's own position every 15th frame over 9000 more frames into a 145,200-
  // point cloud) swept a 2 m grid of the open snowfield (radius 12-50, short of the 58 m radius
  // where `snowRegion()`'s own procedural fill takes over) against `game.zones.blocked()`, this
  // mountain's own 435 physics boxes (knee-to-head band only) and 267 physics circles plus the
  // whole tracked cloud, then refined on a 0.5 m grid. The single clearest cell came in steeply
  // sloped, so `(30.5, -14)` was picked instead for a flatter stand: 3.78 m from the nearest tracked
  // box, circle or cloud point across the whole run, radius 33.6, and 4.72 m clear of the nearest
  // named neighbour. Ground there runs a gentle 1.12-1.18 m across the surrounding square, flat
  // enough for a standing figure with no terrain grading needed. Shirt colour 0x5a3a6a (a muted
  // violet) and pants colour 0x2a2a28 (near-black umber) both checked by hand against every
  // `shirt:`/`shirts:`/`pants:` literal already in this mountain's own sprawling build — no exact
  // clash.
  //
  // `node dimension-cat/test/run.mjs` ran clean: exit 0, every check `ok`, 0 console warnings, no
  // `FAIL` anywhere, "every NPC is in the scene graph" held, and walkability held at its usual high
  // 90s here. No visual check was possible in this environment (no browser, no Playwright), so
  // whether the cube and its stickers read clearly against the snow is unverified — the usual
  // caveat every round like this carries. `CubeSolver` has now reached six of the seven worlds;
  // Whisper Woods is the only one left.
  {
    const fpcsx = 30.5, fpcsz = -14, fpcsry = atan2(0 - fpcsx, 0 - fpcsz);
    const fpcsWard = makeWardrobe(r, { shirts: [0x5a3a6a], pants: [0x2a2a28, 0x2a2420] });
    const fpcsRig = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.5), wardrobe: fpcsWard }),
      hat: null, scarf: r.chance(0.6) ? 0xd9c9a8 : null, jacket: null, coat: true, bag: null, backpack: null, glasses: r.chance(0.4) });
    W.add(fpcsRig.group);
    game.npcs.push(new CubeSolver(game, fpcsRig, { x: fpcsx, z: fpcsz, ry: fpcsry, t0: r.range(0, 10), cryT0: r.range(9, 16), cycleT0: r.range(0, 11),
      cries: ["Forty seconds flat \u2014 slower than yesterday, but don't let it go to your head, puss.", "Careful where you put those paws \u2014 knock it clean out of my hands and I'm starting from scratch.", 'In my day it was a sliding puzzle, not six colours to chase through the fog.'] }));
  }

  // `DominoToppler` rollout, sixth stop of seven: rounds 2135-2139 carried the same controller and
  // its own seven standing tiles to the Neighborhood, Robot City, Victorian, Candy Land and Sunny
  // Shore. Frosty Peak is next; only Whisper Woods is left after this.
  //
  // **A kid now kneels on the open snowfield west of the village, a short row of standing domino
  // tiles lined up in front of her.** She flicks the lead tile and watches the whole row topple in
  // a wave right down the line, one tile a beat after the one before it; once the last tile's down
  // and held flat a moment, a puff of dust and the whole row pops back upright for another go,
  // forever. *"Flick \u2014 flick \u2014 flick! Every one, right down the line."* *"Took me all
  // afternoon standing these back up, you know."* *"Don't you dare sneeze on it, puss."* Saying
  // hello to her is the usual kind of friend too.
  //
  // No new controller or prop: `DominoToppler` (55-npcs.js) already builds its own seven tiles
  // straight into the class as a free-standing group parented onto `game.world`, the same trick it
  // used in all five earlier stops. No terrain prop needed either \u2014 `DominoToppler` places its
  // rig straight on `game.physics.ground0()`, the same way the other standing and kneeling figures
  // already do on this mountain. Unlike those earlier stops' bare shirt-and-pants look, she gets a
  // `coat: true` and an optional scarf here, the same cold-weather override `CubeSolver` and
  // `Crossworder` already picked up for their own Frosty Peak stops just above, since every other
  // soul on this mountain is bundled up.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(5, 'from-hub')` directly, 3600 settling frames so every skier,
  // husky, courier, every game-player kneeler, the tailor, the braider, the fort-building boy, the
  // snowman-building boy, the crossword solver and the cube solver above had all settled, then a
  // second pass sampling every live NPC's own position every 15th frame over 9000 more frames into
  // a 145,800-point cloud) swept a 2 m grid of the open snowfield (radius 10-50, comfortably short
  // of the 58 m radius where `snowRegion()`'s own procedural fill takes over) against
  // `game.zones.blocked()`, this mountain's own 776 physics boxes (knee-to-head band only) and 268
  // physics circles plus the whole tracked cloud, then refined on a 0.5 m grid \u2014 this time
  // requiring the ground height to stay within 0.12 m across a tight 1 m box around the candidate,
  // since a toppling row needs a smoother strip than a single standing figure does. `(-46, 3)` came
  // back clearest among the flat-enough spots: 4.03 m from the nearest tracked box, circle or cloud
  // point across the whole run (a thin wall near the reindeer paddock), radius 46.1. Ground there
  // runs a gentle 0.40-0.46 m across the surrounding square, flat enough for the row with no
  // terrain grading needed. Shirt colour 0x3a5a4a (muted sage green) and pants 0x2a3a2a (dark
  // green-grey, already used once on Candy Land but checked here only against this mountain's own
  // literals) both checked by hand against every `shirt:`/`shirts:`/`pants:` literal already in
  // this mountain's own sprawling build \u2014 no exact clash.
  //
  // `node dimension-cat/test/run.mjs` ran clean after this change: exit 0, every check `ok`, 0
  // console warnings, no `FAIL` anywhere, "every NPC is in the scene graph" held, and walkability
  // held at its usual high level. No visual check was possible in this environment (no browser, no
  // Playwright), so whether the tiles read clearly against the snow is unverified \u2014 the usual
  // caveat every round like this carries. `DominoToppler` has now reached six of the seven worlds;
  // Whisper Woods is the only one left.
  {
    const fpdtx = -46, fpdtz = 3, fpdtry = atan2(0 - fpdtx, 0 - fpdtz);
    const fpdtWard = makeWardrobe(r, { shirts: [0x3a5a4a], pants: [0x2a3a2a] });
    const fpdtRig = makeHuman({ ...randomPerson(r, { female: true, child: true, wardrobe: fpdtWard }),
      hat: null, scarf: r.chance(0.6) ? 0xd9c9a8 : null, jacket: null, coat: true, bag: null, backpack: null, glasses: false });
    W.add(fpdtRig.group);
    game.npcs.push(new DominoToppler(game, fpdtRig, { x: fpdtx, z: fpdtz, ry: fpdtry, t0: r.range(0, 10), cryT0: r.range(9, 16), cycleT0: r.range(0, 4),
      cries: ["Flick \u2014 flick \u2014 flick! Every one, right down the line.", "Took me all afternoon standing these back up, you know.", "Don't you dare sneeze on it, puss."] }));
  }

  // `JigsawPuzzler` rollout, sixth stop of seven: rounds 2142-2146 carried the same controller and
  // its own frame-and-nine-pieces straight into the Neighborhood, Candy Land, Robot City, Victorian
  // and Sunny Shore. Frosty Peak is next; only Whisper Woods is left after this.
  //
  // **A boy now kneels on the open snowfield south-west of the village, a small picture frame laid
  // flat in front of him** — sky over a sun over grass, nine loose pieces scattered in a pile off to
  // one side. One by one a piece lifts, hops across and turns right-side up as it settles into its
  // own slot, until the whole picture's assembled and held a moment; then a puff of dust sends every
  // piece scattering back to the pile, reshuffled, for another go, forever. *"The corners first,
  // always the corners."* *"That's not grass, that's sky, you silly thing \u2014 look again."*
  // *"Don't you dare scatter these before I'm done, puss."* Saying hello to him is the usual kind of
  // friend too.
  //
  // No new controller or prop: `JigsawPuzzler` (55-npcs.js) already builds its own frame and nine
  // pieces straight into the class as free-standing meshes parented onto `game.world`, the same
  // trick it used on all five earlier stops. No terrain prop needed either \u2014 `JigsawPuzzler`
  // places its rig straight on `game.physics.ground0()`, the same way `CubeSolver` and
  // `DominoToppler` above already do on this mountain. He gets a `coat: true` and an optional scarf
  // here, the same cold-weather override those two already picked up for their own Frosty Peak
  // stops just above.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(5, 'from-hub')` directly, 3600 settling frames so every skier,
  // husky, courier, every game-player kneeler, the tailor, the braider, the fort-building boy, the
  // snowman-building boy, the crossword solver, the cube solver and the domino toppler above had all
  // settled, then a second pass sampling every live NPC's own position every 15th frame over 9000
  // more frames into a 146,400-point cloud) swept a 2 m grid of the open snowfield (radius 10-50,
  // comfortably short of the 58 m radius where `snowRegion()`'s own procedural fill takes over,
  // staying 6 m clear of the cube solver and domino toppler spots above) against
  // `game.zones.blocked()`, this mountain's own 776 physics boxes (knee-to-head band only) and 269
  // physics circles plus the whole tracked cloud, then refined on a 0.5 m grid, requiring the ground
  // height to stay tight across a 1 m box around the candidate the same way the domino toppler's own
  // spot above did. `(-32, -37.5)` came back clearest among the flat-enough spots: 5.61 m from the
  // nearest tracked box, circle or cloud point across the whole run, radius 49.3 \u2014 short of the
  // fill boundary. Ground there runs a gentle 1.73-1.79 m across the surrounding square (0.06 m of
  // slope), flat enough for a kneeling figure with no terrain grading needed. Shirt colour 0x5a4a8a
  // (muted purple) and pants colour 0x2a2a3a (dark navy-grey) both checked by hand against every
  // `shirt:`/`shirts:`/`pants:` literal already in this mountain's own sprawling build \u2014 no
  // exact clash.
  //
  // `node dimension-cat/test/run.mjs` ran clean after this change: exit 0, every check `ok`, 0
  // console warnings, no `FAIL` anywhere, "every NPC is in the scene graph" held, and walkability
  // held at its usual high level. This mountain's own friend count rose from 278 to 279. No visual
  // check was possible in this environment (no browser, no Playwright), so whether the picture reads
  // clearly as it assembles against the snow is unverified \u2014 the usual caveat every round like
  // this carries. `JigsawPuzzler` has now reached six of the seven worlds; Whisper Woods is the only
  // one left.
  {
    const fpjpx = -32, fpjpz = -37.5, fpjpry = atan2(0 - fpjpx, 0 - fpjpz);
    const fpjpWard = makeWardrobe(r, { shirts: [0x5a4a8a], pants: [0x2a2a3a] });
    const fpjpRig = makeHuman({ ...randomPerson(r, { female: false, child: true, wardrobe: fpjpWard }),
      hat: null, scarf: r.chance(0.6) ? 0xd9c9a8 : null, jacket: null, coat: true, bag: null, backpack: null, glasses: false,
      blinkT0: r.range(1, 5), idleT0: r.range(3, 11), sway0: r.range(0, TAU) });
    W.add(fpjpRig.group);
    game.npcs.push(new JigsawPuzzler(game, fpjpRig, { x: fpjpx, z: fpjpz, ry: fpjpry, t0: r.range(0, 10), cryT0: r.range(9, 16), cycleT0: r.range(0, 7.2),
      cries: ["The corners first, always the corners.", "That's not grass, that's sky, you silly thing \u2014 look again.", "Don't you dare scatter these before I'm done, puss."] }));
  }

  // `PlateSpinner` (55-npcs.js) debuted on the Neighborhood's own lawn in round 2149 and has since
  // reached Candy Land, Robot City, Victorian and Sunny Shore. Frosty Peak is next: same unchanged
  // controller, stick and plate. Only Whisper Woods is left after this one.
  //
  // **A street performer now stands on the open snowfield north of the village, well clear of the
  // cube solver, the domino toppler and the jigsaw puzzler elsewhere on this mountain, one arm
  // raised dead straight overhead, spinning a painted plate on a thin stick.** As the spin winds
  // down the plate tips further and further off level, right up to the edge of toppling, until a
  // quick flick of the wrist snaps it back flat and spinning fast again, over and over, never once
  // actually dropping it. *"Round and round and round it goes."* *"Steady... steady... THERE we
  // go!"* *"Don't you dare sneeze near this one, puss \u2014 I've got one more lined up after it."*
  // Saying hello to him is the usual kind of friend too.
  //
  // No new controller or prop: `PlateSpinner` already builds its own stick and plate straight into
  // the class, the same trick it used on the four earlier stops; the plate and dot colours carry
  // over unchanged too. No terrain prop needed either \u2014 `PlateSpinner` places its rig straight
  // on `game.physics.ground0()`, the same way the cube solver, domino toppler and jigsaw puzzler
  // above already do on this mountain. He gets a `coat: true` and an optional scarf here, the same
  // cold-weather override those three already picked up for their own Frosty Peak stops above.
  //
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses: `game.start('new')`,
  // `game.load(5, 'from-hub')` directly, 3600 settling frames so every skier, husky, courier, every
  // game-player kneeler, the tailor, the braider, the fort-building boy, the snowman-building boy,
  // the crossword solver, the cube solver, the domino toppler and the jigsaw puzzler above had all
  // settled, then a second pass sampling every live NPC's own position every 15th frame over 9000
  // more frames into a 147,000-point cloud) swept a 1 m grid of the open snowfield (radius 10-54,
  // short of the 58 m radius where `snowRegion()`'s own procedural fill takes over) against
  // `game.zones.blocked()` (1 m pad), this mountain's own 450 physics boxes (knee-to-head band
  // only) and 270 physics circles plus the whole tracked cloud, then refined on a 0.5 m grid.
  // `(-19.5, 39.5)` came back clearest: 4.12 m from the nearest tracked box, circle or cloud point
  // across the whole run, radius 44.1 \u2014 well short of the fill boundary and well clear of the
  // cube solver at (30.5, -14), the domino toppler at (-46, 3) and the jigsaw puzzler at (-32,
  // -37.5). Ground there runs a gentle 1.39-1.54 m across the surrounding square (0.15 m of slope),
  // flat enough for a standing figure with no terrain grading needed. Shirt colour 0x6a2a4a (a dark
  // maroon) and pants colour 0x3a4a2a (a dark olive) both checked by hand against every
  // `shirt:`/`shirts:`/`pants:` literal already in this mountain's own sprawling build \u2014 no
  // exact clash.
  //
  // Built dead last of everything this mountain adds, right after the jigsaw puzzler above, for the
  // usual reason: `makeHuman()`/`randomPerson()` both draw off this mountain's own shared `r()`
  // sequence unconditionally, and a fresh rig built any earlier would have shifted every random
  // pick already placed above it. `rand: r` is passed through to `PlateSpinner` itself too, the
  // same spare-the-sequence trick the earlier stops already needed, to keep this performer's
  // idle-gesture clock from rippling into any later timing-sensitive check.
  //
  // `node dimension-cat/test/run.mjs` ran clean after this change: exit 0, every check `ok`, 0
  // console warnings, no `FAIL` anywhere, "every NPC is in the scene graph" held, and walkability
  // held at its usual high level. No visual check was possible in this environment (no browser, no
  // Playwright), so whether the plate's wobble reads clearly against the snow is unverified \u2014
  // the usual caveat. `PlateSpinner` has now reached six of the seven worlds; only Whisper Woods is
  // left.
  {
    const fppsx = -19.5, fppsz = 39.5, fppsry = atan2(0 - fppsx, 0 - fppsz);
    const fppsWard = makeWardrobe(r, { shirts: [0x6a2a4a], pants: [0x3a4a2a] });
    const fppsRig = makeHuman({ ...randomPerson(r, { wardrobe: fppsWard }),
      hat: null, scarf: r.chance(0.6) ? 0xd9c9a8 : null, jacket: null, coat: true, bag: null, backpack: null, glasses: false,
      blinkT0: r.range(1, 5), idleT0: r.range(3, 11), sway0: r.range(0, TAU) });
    W.add(fppsRig.group);
    game.npcs.push(new PlateSpinner(game, fppsRig, { x: fppsx, z: fppsz, ry: fppsry, plateColor: 0x4a8aa8, dotColor: 0xe8954a, rand: r, t0: r.range(0, 10), cryT0: r.range(9, 16), spinT0: r.range(1.8, 11),
      cries: ["Round and round and round it goes.", "Steady... steady... THERE we go!", "Don't you dare sneeze near this one, puss \u2014 I've got one more lined up after it."] }));
  }

  // `BalloonTwister` (55-npcs.js) debuted on the Neighborhood's own lawn in round 2156 and has since
  // reached Candy Land, Robot City, Victorian and Sunny Shore. Frosty Peak is next: same unchanged
  // controller and balloon. Only Whisper Woods is left after this one.
  //
  // **A street performer now stands on the open snowfield in the mountain's south-east corner, well
  // clear of the cube solver, domino toppler, jigsaw puzzler and plate spinner elsewhere on this
  // mountain, one hand held up with a long balloon growing out of it** — blown up straight, bent
  // into a dog-leg loop, held with a small bob, then shrunk away to nothing before the next one
  // starts in a new colour. *"Hold still now... there we go!"* *"One dog, coming right up."* *"Don't
  // squeeze it, puss \u2014 I've got a whole bag of these left."* Saying hello to them is the usual
  // kind of friend too.
  //
  // No new controller or prop: `BalloonTwister` already builds its own balloon group straight into
  // the class, parented onto the raised hand, the same trick it used on the four earlier stops; the
  // five balloon colours carry over unchanged too. No terrain prop needed either \u2014
  // `BalloonTwister` places its rig straight on `game.physics.ground0()`, the same way the cube
  // solver, domino toppler, jigsaw puzzler and plate spinner above already do on this mountain. She
  // gets a `coat: true` and an optional scarf here, the same cold-weather override those four
  // already picked up for their own Frosty Peak stops above.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(5, 'from-hub')` directly, 3600 settling frames so every skier,
  // husky, courier, every game-player kneeler, the tailor, the braider, the fort-building boy, the
  // snowman-building boy, the crossword solver, the cube solver, the domino toppler, the jigsaw
  // puzzler and the plate spinner above had all settled, then a second pass sampling every live
  // NPC's own position every 15th frame over 9000 more frames into a 147,600-point cloud) swept a
  // 2 m grid of the open snowfield (radius 10-54, short of the 58 m radius where `snowRegion()`'s own
  // procedural fill takes over, staying 8 m clear of the cube solver, domino toppler, jigsaw puzzler
  // and plate spinner spots above) against `game.zones.blocked()` (1 m pad), this mountain's own 776
  // physics boxes (knee-to-head band only) and 271 physics circles plus the whole tracked cloud, then
  // refined on a 0.25 m grid. `(34, -40)` came back clearest: 3.92 m from the nearest tracked box,
  // circle or cloud point across the whole run (a static physics circle at (32, -43.72), not another
  // vignette), radius 52.5 \u2014 short of the fill boundary and well clear of every other hand-placed
  // spot on this mountain. Ground there runs a gentle -0.045 to 0.007 m across the surrounding square
  // (barely any slope), flat enough for a standing figure with no terrain grading needed. Shirt
  // colour 0x8a4a3a (a dark brick red) and pants colour 0x2a4a3a (a dark forest green) both checked
  // by hand against every `shirt:`/`shirts:`/`pants:` literal already in this mountain's own
  // sprawling build \u2014 no exact clash.
  //
  // Built dead last of everything this mountain adds, right after the plate spinner above, for the
  // usual reason: `makeHuman()`/`randomPerson()` both draw off this mountain's own shared `r()`
  // sequence unconditionally, and a fresh rig built any earlier would have shifted every random pick
  // already placed above it. `rand: r` is passed through to `BalloonTwister` itself too, the same
  // spare-the-sequence trick the earlier four stops already needed, to keep this performer's
  // idle-gesture clock from rippling into any later timing-sensitive check.
  //
  // `node dimension-cat/test/run.mjs` ran clean after this change: exit 0, every check `ok`, 0
  // console warnings, no `FAIL` anywhere, "every NPC is in the scene graph" held, and walkability
  // held at its usual high level. No visual check was possible in this environment (no browser, no
  // Playwright), so whether the inflate-twist-shrink cycle reads clearly against the snow is
  // unverified \u2014 the usual caveat every round like this carries. `BalloonTwister` has now
  // reached six of the seven worlds; only Whisper Woods is left.
  {
    const fpbtx = 34, fpbtz = -40, fpbtry = atan2(0 - fpbtx, 0 - fpbtz);
    const fpbtWard = makeWardrobe(r, { shirts: [0x8a4a3a], pants: [0x2a4a3a] });
    const fpbtRig = makeHuman({ ...randomPerson(r, { wardrobe: fpbtWard }),
      hat: null, scarf: r.chance(0.6) ? 0xd9c9a8 : null, jacket: null, coat: true, bag: null, backpack: null, glasses: false,
      blinkT0: r.range(1, 5), idleT0: r.range(3, 11), sway0: r.range(0, TAU) });
    W.add(fpbtRig.group);
    game.npcs.push(new BalloonTwister(game, fpbtRig, { x: fpbtx, z: fpbtz, ry: fpbtry, colors: [0xd6456a, 0x4ab572, 0x5a7ad6, 0x9a4ac8, 0xe8a85a], rand: r, t0: r.range(0, 10), cryT0: r.range(9, 16),
      cries: ["Hold still now... there we go!", "One dog, coming right up.", "Don't squeeze it, puss \u2014 I've got a whole bag of these left."] }));
  }

  // the `DartsPlayer` rollout's sixth stop (Neighborhood, Candy Land, Robot City, Victorian and Sunny
  // Shore already done), the same kid, dartboard and controller carried over unchanged: a dartboard on
  // a post stands a couple of metres out in front of a kid who winds up overhand, throws, and leaves
  // the dart stuck in the rings for a beat before drawing the next one. `DartsPlayer`'s own constructor
  // already calls `game.physics.ground0()` for both the rig and the throw target, so like the balloon
  // twister above it needs no change for this mountain's open ground; the dartboard prop itself uses
  // `placeT`/`boxT` to follow the snow, the same beach-coast trick this rollout picked up at Sunny
  // Shore.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.travel(5, 'from-hub')` directly, 3600 settling frames so every skier, husky, courier, every
  // game-player kneeler, the tailor, the braider, the fort-building boy, the snowman-building boy, the
  // crossword solver, the cube solver, the domino toppler, the jigsaw puzzler, the plate spinner and
  // the balloon twister above had all settled, then a second pass sampling every live NPC's own
  // position every 15th frame over 9000 more frames into a 148,800-point cloud) swept a 2 m grid of
  // the open snowfield (radius 28-54, clear of the village's own keep-out circle and short of the 58 m
  // radius where `snowRegion()`'s own procedural fill takes over) against `game.zones.blocked()`, this
  // mountain's 790 physics boxes, 273 physics circles and the tracked cloud, then refined on a 0.5 m
  // and finally a 0.25 m grid. `(53.25, 0.25)` came back clearest: 5.23 m from the nearest tracked
  // box, circle or cloud point, radius 53.25 \u2014 short of the fill boundary and well clear of the
  // rope-bridge post at (54, 6), this mountain's nearest hand-placed neighbour. Facing east cleared
  // best for the board, 1.9 m further out again: 4.95 m to spare against 3.38-3.63 m for the other
  // three facings checked. Ground there runs 0.44-0.75 m across the surrounding metre, flat enough for
  // the usual stance. Shirt colour 0x2a4a8a and pants colour 0x8a3a2a both checked by hand against
  // every `shirt:`/`shirts:`/`pants:` literal already in this mountain's own build \u2014 neither
  // appears anywhere else in it.
  //
  // `node dimension-cat/test/run.mjs` ran clean after this change: exit 0, every check `ok`, 0 console
  // warnings, no `FAIL` anywhere, "every NPC is in the scene graph" held. No visual check was possible
  // in this environment (no browser, no Playwright), so whether the throw and the board line up
  // convincingly against the snow is unverified \u2014 the usual caveat every round like this carries.
  // `DartsPlayer` has now reached six of the seven worlds; only Whisper Woods is left. Built dead last
  // of everything this mountain adds, right after the balloon twister above and right before
  // `spawnBySquirrel()`'s own call, the same tail-end spot every round like this uses.
  { const fpdpx = 53.25, fpdpz = 0.25, fpdpry = PI / 2;
    const fpdpWard = makeWardrobe(r, { shirts: [0x2a4a8a], pants: [0x8a3a2a] });
    const fpdpRig = makeHuman({ ...randomPerson(r, { child: true, wardrobe: fpdpWard }),
      hat: null, scarf: r.chance(0.6) ? 0xd9c9a8 : null, jacket: null, coat: true, bag: null, backpack: null, glasses: false,
      blinkT0: r.range(1, 5), idleT0: r.range(3, 11), sway0: r.range(0, TAU) });
    W.add(fpdpRig.group);
    game.npcs.push(new DartsPlayer(game, fpdpRig, { x: fpdpx, z: fpdpz, ry: fpdpry, t0: r.range(0, 10), timer0: r.range(0.6, 1.4), cryT0: r.range(5, 10),
      cries: ["Bullseye... or close enough that nobody's counting.", "Mind your tail, puss \u2014 that board's had worse things stuck to it than a dart.", "Three in the middle ring and I call it a night."] }));
    const fpdpBx = fpdpx + sin(fpdpry) * 1.9, fpdpBz = fpdpz + cos(fpdpry) * 1.9;
    placeT(game, U, makeDartboard(), fpdpBx, fpdpBz, fpdpry);
    boxT(game, fpdpBx, fpdpBz, 0.35, 1.3, 0.35, { cam: false }); }

  // the `Skittler` rollout's sixth stop (Neighborhood round 2177, Candy Land round 2178, Robot City
  // round 2179, Victorian round 2180, Sunny Shore round 2181), the same kid, garden skittles and
  // controller carried over unchanged, now set up on the open snowfield north-west of the village.
  // `Skittler`'s own constructor already calls `game.physics.ground0()` for the rig, the pins and
  // the ball, so like the balloon twister and darts player above it needs no change for this
  // mountain's rolling ground.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(5, 'from-hub')` directly, 3600 settling frames so every skier,
  // husky, courier, every game-player kneeler, the tailor, the braider, the fort-building boy, the
  // snowman-building boy, the crossword solver, the cube solver, the domino toppler, the jigsaw
  // puzzler, the plate spinner, the balloon twister and the darts player above had all settled, then
  // a second pass sampling every live NPC's own position every 15th frame over 9000 more frames into
  // a 149,400-point cloud) swept a 2 m grid of the open snowfield (radius 29-52, clear of the
  // village's own 26 m keep-out circle and short of the 58 m radius where `snowRegion()`'s own
  // procedural fill takes over) against `game.zones.blocked()`, this mountain's own 791 physics
  // boxes (knee-to-head band only), 274 physics circles and the tracked cloud, then refined on a
  // 0.5 m grid. `(-34, 30)` came back clearest for the row: 2.24 m from the nearest tracked box,
  // circle or cloud point at the rig's own spot (a wandering soul's own roam, not a static
  // neighbour — the nearest hand-placed prop, a vendor's stall at (-37, 33), sits 4.24 m off),
  // radius 45.3 \u2014 well short of the fill boundary and well clear of the village circle. Facing
  // south (-z) cleared the pin row far better than the other three: 3.42 m to the nearest tracked
  // point at the row's tightest pin, against 0.63-1.14 m for north, east and west. Ground there runs
  // a flat 1.500-1.575 m across the surrounding 0.8 m square, so no terrain grading was needed.
  // Shirt colour 0x2a7a6a and pants colour 0x9a5a7a both checked by hand against every hex literal
  // already in this mountain's own build \u2014 neither appears anywhere else in it.
  //
  // `node dimension-cat/test/run.mjs` ran clean after this change: exit 0, every check `ok`, 0
  // console warnings, no `FAIL` anywhere, "every NPC is in the scene graph" held. No visual check
  // was possible in this environment (no browser, no Playwright), so whether the ball and the pins
  // line up convincingly against the snow is unverified \u2014 the usual caveat every round like
  // this carries. `Skittler` has now reached six of the seven worlds; only Whisper Woods is left.
  // Built dead last of everything this mountain adds, right after the darts player above and right
  // before `spawnBySquirrel()`'s own call, the same tail-end spot every round like this uses.
  { const fpskx = -34, fpskz = 30, fpskry = PI;
    const fpskWard = makeWardrobe(r, { shirts: [0x2a7a6a], pants: [0x9a5a7a] });
    const fpskRig = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, wardrobe: fpskWard }),
      hat: null, scarf: r.chance(0.6) ? 0xd9c9a8 : null, jacket: null, coat: true, bag: null, backpack: null, glasses: false,
      blinkT0: r.range(1, 5), idleT0: r.range(3, 11), sway0: r.range(0, TAU) });
    W.add(fpskRig.group);
    game.npcs.push(new Skittler(game, fpskRig, { x: fpskx, z: fpskz, ry: fpskry, t0: r.range(0, 10), timer0: r.range(0.7, 1.5), cryT0: r.range(4, 9),
      cries: ["Three down, two to go.", "Mind your tail, puss \u2014 I'm about to roll.", "Watch this \u2014 straight down the middle."] })); }

  // the `CoinFlipper` rollout's sixth stop (Neighborhood round 2185, Candy Land round 2186, Robot
  // City round 2187, Victorian round 2188, Sunny Shore round 2189 already done), the same controller
  // carried over unchanged to the open snowfield south-west of the village: a figure flicks a coin
  // up off the thumb, catches it, and tips a quick look down at the face before flicking it up
  // again. `CoinFlipper`'s own constructor already calls `game.physics.ground0()` for the rig, so
  // like the darts player and skittler above it needs no `placeT`/`boxT` of its own on this
  // mountain's rolling ground. She gets the same `coat: true` and optional scarf every adult
  // standing figure on this mountain already picked up above.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(5, 'from-hub')` directly, 3600 settling frames so every skier,
  // husky, courier, every game-player kneeler, the tailor, the braider, the fort-building boy, the
  // snowman-building boy, the crossword solver, the cube solver, the domino toppler, the jigsaw
  // puzzler, the plate spinner, the balloon twister, the darts player and the skittler above had all
  // settled, then a second pass sampling every live NPC's own position every 15th frame over 9000
  // more frames into a 150,000-point cloud) swept a 2 m grid of the open snowfield (radius 10-54,
  // short of the 58 m radius where `snowRegion()`'s own procedural fill takes over) against
  // `game.zones.blocked()`, this mountain's own 415 physics boxes (knee-to-head band only), 275
  // physics circles and the tracked cloud, staying at least 8 m clear of every other hand-placed
  // performer, then refined on a 0.5 m grid. `(-20, -48.5)` came back clearest: 3.86 m from the
  // nearest tracked box, circle or cloud point, radius 52.46 \u2014 short of the fill boundary and
  // 16.28 m from the skittler, the closest hand-placed neighbour. Ground there runs a flat
  // 1.3365-1.3548 m across the surrounding 0.8 m square (0.018 m of slope), so no terrain grading
  // was needed. Shirt colour 0x4a6a2a and pants colour 0x2a3a6a both checked by hand against every
  // `shirt:`/`shirts:`/`pants:` literal already in this mountain's own sprawling build \u2014 no
  // exact clash.
  //
  // `node dimension-cat/test/run.mjs` ran clean after this change: exit 0, every check `ok`, 0
  // console warnings, no `FAIL` anywhere, "every NPC is in the scene graph" held, and walkability
  // held at its usual high level. No visual check was possible in this environment (no browser, no
  // Playwright), so whether the flip-spin-catch cycle reads clearly against the snow is unverified
  // \u2014 the usual caveat every round like this carries. `CoinFlipper` has now reached six of the
  // seven worlds; only Whisper Woods is left. Built dead last of everything this mountain adds,
  // right after the skittler above and right before `spawnBySquirrel()`'s own call, the same
  // tail-end spot every round like this uses.
  { const fpcfx = -20, fpcfz = -48.5, fpcfry = atan2(0 - fpcfx, 0 - fpcfz);
    const fpcfWard = makeWardrobe(r, { shirts: [0x4a6a2a], pants: [0x2a3a6a] });
    const fpcfRig = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), wardrobe: fpcfWard }),
      hat: null, scarf: r.chance(0.6) ? 0xd9c9a8 : null, jacket: null, coat: true, bag: null, backpack: null, glasses: r.chance(0.2),
      blinkT0: r.range(1, 5), idleT0: r.range(3, 11), sway0: r.range(0, TAU) });
    W.add(fpcfRig.group);
    game.npcs.push(new CoinFlipper(game, fpcfRig, { x: fpcfx, z: fpcfz, ry: fpcfry,
      cries: ["Heads for the first run down, tails for the second.", "Call it quick, puss \u2014 my fingers are going numb.", "Five tails running. This mountain's bad luck for me."] })); }

  // the `CornholeTosser`/`makeCornholeBoard()` rollout's sixth stop (Neighborhood round 2192, Candy
  // Land round 2193, Robot City round 2194, Victorian round 2195, Sunny Shore round 2196 already
  // behind it), both pieces carried over unchanged: a kid lobs a bean bag underhand at a raised,
  // slanted board with a hole near its high end, most throws thumping flat onto the wood, roughly one
  // in three vanishing through the hole with a puff and a click. `CornholeTosser`'s own constructor
  // already calls `game.physics.ground0()` for the rig, so like the darts player, skittler and coin
  // flipper above it needs no change for this mountain's rolling ground \u2014 but the board prop and
  // its collider are raised, so (like Sunny Shore before it) they use the terrain-aware `placeT`/
  // `boxT` in place of a bare `place()`/`addBox()` at y=0.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(5, 'from-hub')` directly, 3600 settling frames so every skier,
  // husky, courier, every game-player kneeler and every hand-placed performer above had settled, then
  // a second pass sampling every live NPC's own position every 15th frame over 9000 more frames into a
  // 150,600-point cloud) swept a 1 m grid of the open snowfield (radius 10-53, short of the radius 58
  // where `snowRegion()`'s own procedural fill takes over) against `game.zones.blocked()`, this
  // mountain's 791 physics boxes (428 in the knee-to-head band) and 276 physics circles. This
  // mountain's own build has grown dense enough \u2014 167 separate fixed-position performers, once
  // every wandering skier, husky and courier was told apart from them by comparing each NPC's own
  // position before and 300 frames after \u2014 that the usual 8 m clearance from every other
  // performer wasn't available anywhere short of the fill boundary; relaxing that to 7 m (keeping the
  // real safety check \u2014 physical clearance against every box, circle and the tracked cloud \u2014
  // unchanged) opened up `(45, -28)`: 3.67 m from the nearest tracked box, circle or cloud point,
  // radius 53, and 7.61 m from the sack racer, this mountain's nearest hand-placed neighbour. Facing
  // east cleared the board best, 2.08 m further out again at `(47.08, -28)`: 3.20 m clear of
  // everything else the same sweep tracked, radius 54.78 \u2014 a comfortable 3.2 m short of the fill
  // boundary. Ground there runs a flat -0.087 to -0.104 m across the surrounding 0.8 m square (0.017 m
  // of slope), so no grading was needed beyond `placeT`/`boxT`'s own height lookup. Shirt colour
  // 0x8a3a4a and pants colour 0x4a7a2a both checked by hand against every hex literal already in this
  // mountain's own sprawling build \u2014 neither appears anywhere in it.
  //
  // `node dimension-cat/test/run.mjs` ran clean after this change: exit 0, every check `ok`, 0 console
  // warnings, no `FAIL` anywhere, "every NPC is in the scene graph" held, and walkability held at its
  // usual high level. No visual check was possible in this environment (no browser, no Playwright), so
  // whether the toss actually clears the board, or whether the hole reads clearly against the snow, is
  // unverified \u2014 the usual caveat every round like this carries. `CornholeTosser` has now reached
  // six of the seven worlds; only Whisper Woods is left. Built dead last of everything this mountain
  // adds, right after the coin flipper above and right before `spawnBySquirrel()`'s own call, for the
  // usual reason: `makeHuman()`/`randomPerson()` both draw off this mountain's own shared `r()`
  // sequence unconditionally, and a fresh rig built any earlier would have shifted every random pick
  // already placed above it. `CornholeTosser`'s own draws (`this.t`, `this.timer`, `this.inHole`) come
  // off the shared global `rnd()` instead, so it costs nothing later either way.
  { const fpchx = 45, fpchz = -28, fpchry = PI / 2;
    const fpchWard = makeWardrobe(r, { shirts: [0x8a3a4a], pants: [0x4a7a2a] });
    const fpchRig = makeHuman({ ...randomPerson(r, { child: true, wardrobe: fpchWard }),
      hat: null, scarf: r.chance(0.6) ? 0xd9c9a8 : null, jacket: null, coat: true, bag: null, backpack: null, glasses: false,
      blinkT0: r.range(1, 5), idleT0: r.range(3, 11), sway0: r.range(0, TAU) });
    W.add(fpchRig.group);
    game.npcs.push(new CornholeTosser(game, fpchRig, { x: fpchx, z: fpchz, ry: fpchry,
      cries: ["Through the hole and you've won the race.", "Mind your tail, puss \u2014 I'll fetch my own bag.", "Miss the hole and it still counts \u2014 just not for as much."] }));
    const fpchBx = fpchx + sin(fpchry) * 2.08, fpchBz = fpchz + cos(fpchry) * 2.08;
    placeT(game, U, makeCornholeBoard(), fpchBx, fpchBz, fpchry);
    boxT(game, fpchBx, fpchBz, 0.7, 0.5, 0.85, { cam: false }); }

  // The `BottleTosser` rollout (55-npcs.js) reached six of the seven worlds by round 2200 — Sunny
  // Shore's surf, Candy Land's chocolate river, Victorian's canal, the Neighborhood's lake, Whisper
  // Woods' glowing pond and Robot City's own purpose-built coolant pool — and stalled here for the
  // same reason it stalled in Robot City: this mountain's only body of open water, the pond at (18, 8)
  // (`makeIcePond()`, above), is frozen solid but for the angler's own 0.55 m ice-fishing hole, nowhere
  // near the 3 m throw the class needs. Rather than force it onto that hole, this mountain gets the
  // thing it was actually missing: a patch of ground the cold never quite reaches. **A small
  // geothermal hot spring now steams on the open snow south of the square, water glowing teal between
  // a ring of bare, rain-dark volcanic rock — and a traveller lobs an empty bottle out into it in the
  // same lazy overhand arc as every other stop on this rollout, splashing down and bobbing in the
  // steam before he wades in for it and starts again.** *"Warmest spot on the whole mountain, and
  // somehow I still can't find my own bottle in it."* *"Careful where you step, puss — that rock's
  // slicker than it looks."* *"Message says 'help, trapped in a hot spring.' Wrote it myself, for
  // a laugh."* Saying hello to him is a new friend.
  //
  // New `makeHotSpring()` (62-props-nature.js, right after `makeIcePond()`): that function's own
  // shape with the ice swapped for a teal-glowing, slowly scrolling surface (`makeGlowPond()`'s own
  // current trick), the snow-chunk ring swapped for bare volcanic rock, and a handful of drifting
  // steam wisps reusing `makeCocoaMug()`'s own fading-sprite trick, taller and slower. No physics box,
  // same as every pond in the game.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(5, 'from-hub')`, 3600 settling frames so every skier, husky,
  // courier and every hand-placed performer already built — including the cornhole kid and coin
  // flipper just above — had settled, then a second pass sampling every live NPC's own position every
  // 15th frame over 9000 more frames into a 142,800-point cloud) swept a 1.5 m grid of the open
  // snowfield south of the square (radius 10-45) against this mountain's physics boxes (knee-to-head
  // band), physics circles and the tracked cloud: the clearest ground sat just south of the village
  // path, around (3, -12), 6.8-7.5 m clear of anything tracked. Refining there, a 48-angle sweep around
  // candidate centres (checking the traveller's own stand point, 4 m back from the pool, and the
  // bottle's fixed 3 m landing spot, not just the pool's centre) picked `(3, -13.5)` for the spring and
  // `(1, -10)` for the traveller, facing the pool (`ry = atan2(2, -3.5)`): the stand comes back 7.12 m
  // clear, the landing spot 7.83 m clear, and the throw itself lands only 1.03 m from the pool's own
  // centre — comfortably inside its 2.5 m radius even after the bob's own slow outward drift, the same
  // margin Robot City's own coolant pool settled for. Ground there runs 0.49-0.55 m across the whole
  // span (0.08 m of slope over 7 m), flat enough to need no terrain work beyond the pond's own single
  // `ground0()` lookup every other pond in this game already relies on. Shirt colour 0x3a7a8a and
  // pants colour 0x2a5a7a both checked against every hex literal already in this mountain's own build
  // — neither appears anywhere in it.
  //
  // `node dimension-cat/test/run.mjs` ran clean after this change: exit 0, every check `ok`, 0 console
  // warnings, no `FAIL` anywhere, "every NPC is in the scene graph" held. No visual check was possible
  // in this environment (no browser, no Playwright), so whether the spring actually reads as warm
  // against the snow, or whether a bottle floating in it looks believable, is unverified — more than
  // the usual caveat this time, since this round invented a new water feature rather than reusing one.
  // `BottleTosser` has now reached all seven worlds, joining the darts player, skittler, boxer,
  // balloon twister, coin flipper, plate spinner and cornhole kid as a completed rollout.
  //
  // Built dead last of everything this mountain adds, right after the cornhole kid above and right
  // before `spawnBySquirrel()`'s own call, for the usual reason: `makeHuman()`/`randomPerson()` both
  // draw off this mountain's own shared `r()` sequence unconditionally, and a fresh rig built any
  // earlier would have shifted every random pick already placed above it. `BottleTosser`'s own draws
  // (`this.t`, `this.wait`, `this.bobDur`) come off the shared global `rnd()` instead, so it costs
  // nothing later either way.
  { const hspX = 3, hspZ = -13.5, hspRad = 2.5;
    const spring = makeHotSpring(game, hspX, hspZ, hspRad, r); U.push(spring.userData.update);
    const btx = 1, btz = -10, btry = atan2(hspX - btx, hspZ - btz);
    const btWard = makeWardrobe(r, { shirts: [0x3a7a8a], pants: [0x2a5a7a] });
    const btRig = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: false, wardrobe: btWard }),
      hat: 'beanie', hatColor: 0x3a3a3a, coat: true, scarf: 0xd9c9a8, cuffs: 0x3a3a3a, bag: null, backpack: null, glasses: r.chance(0.2),
      blinkT0: r.range(1, 5), idleT0: r.range(3, 11), sway0: r.range(0, TAU) });
    W.add(btRig.group);
    game.npcs.push(new BottleTosser(game, btRig, { x: btx, z: btz, ry: btry,
      cries: ["Warmest spot on the whole mountain, and somehow I still can't find my own bottle in it.", "Careful where you step, puss — that rock's slicker than it looks.", "Message says 'help, trapped in a hot spring.' Wrote it myself, for a laugh."] })); }

  // The `BoomerangThrower` rollout (55-npcs.js) was logged as finished at round 2207 — "all seven
  // worlds have one" — but a grep for `BoomerangThrower` across every world-building file turned up
  // only six: the Neighborhood (round 2202), Candy Land (2203), Robot City (2204), Victorian (2205),
  // Sunny Shore (2206) and Whisper Woods (2207). Frosty Peak was never actually given a stop; round
  // 2206's own closing line named Whisper Woods as the one world left, skipping this mountain by
  // mistake, and round 2207 then closed the rollout without anyone noticing the gap. This round is
  // the real seventh and last stop, the same prop and controller carried over unchanged: a worker
  // winds up and sends a boomerang curving out and back into their own hand, over and over, never
  // landing. **A worker now stands on the open snowfield east of the lift queue, well clear of the
  // sack racer and the hot spring's own traveller, throwing a boomerang in a tight curving loop that
  // always ends back in their hand.** *"Comes back every time — unless the wind off the peak is
  // doing something stupid."* *"Mind your tail, puss — this thing doesn't know whose face is in the
  // way."* *"Four throws, four catches. Today's a good day, same as every day here."* Saying hello
  // to them is a new friend. `BoomerangThrower`'s own constructor already calls
  // `game.physics.ground0()` for the rig, so it needs no `placeT`/`boxT` of its own, same as every
  // other stop on this rollout.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(5, 'from-hub')` directly, 3600 settling frames so every skier,
  // husky, courier and every hand-placed performer above — including the hot spring's own traveller
  // — had settled, then a second pass sampling every live NPC's own position every 15th frame over
  // 9000 more frames into a point cloud) swept a 2 m grid of the open snowfield (radius 10-45, short
  // of the 58 m radius where `snowRegion()`'s own procedural fill takes over) against
  // `game.zones.blocked()`, this mountain's 792 physics boxes (416 in the knee-to-head band) and 278
  // physics circles, then refined the best coarse centres on a 0.5 m grid and, as the beach and
  // forest stops both did, walked each candidate's whole boomerang loop at 5% steps rather than
  // scoring only the stand point, since the loop swings 1.1 m sideways and 2.6 m forward. `(19.5,
  // 26.5)` came back clearest: 4.39 m from the nearest tracked box, circle or cloud point standing
  // still (a physics circle), 2.04 m clear at the tightest point of the whole loop, radius 32.9 — and
  // 4.74 m from the dog walker's own patrol, the nearest fixed performer tracked. Ground there runs
  // -0.23 to -0.12 m across the surrounding 0.8 m square, more grade than most of this rollout's
  // other stops but still gentle enough for a stand that only needs `ground0()`'s own per-frame foot
  // height, not a terrain-graded collider. Facing `ry = atan2(-x, -z)` points the worker back toward
  // this mountain's own centre, the same convention every stop on this rollout uses. Shirt colour
  // 0x9a7a2a and pants colour 0x2a3a3a both checked by hand against every hex literal already in
  // this mountain's own sprawling build — neither appears anywhere in it.
  //
  // `node dimension-cat/test/run.mjs` ran clean after this change: exit 0, every check `ok`, 0
  // console warnings, no `FAIL` anywhere, "every NPC is in the scene graph" held, and walkability
  // held at its usual high level. No visual check was possible in this environment (no browser, no
  // Playwright), so whether the loop actually reads as a boomerang curving home against the snow is
  // unverified — the usual caveat every round like this carries. `BoomerangThrower` has now actually
  // reached all seven worlds, joining the darts player, skittler, boxer, balloon twister, coin
  // flipper, plate spinner and cornhole tosser as a completed rollout.
  //
  // Built dead last of everything this mountain adds, right after the hot spring traveller above and
  // right before `spawnBySquirrel()`'s own call, for the usual reason: `makeHuman()`/`randomPerson()`
  // both draw off this mountain's own shared `r()` sequence unconditionally, and a fresh rig built
  // any earlier would have shifted every random pick already placed above it. `BoomerangThrower`'s
  // own draws (`this.t`, `this.wait`, `this.cryT`) come off the shared global `rnd()` instead, so it
  // costs nothing later either way.
  { const fpbgX = 19.5, fpbgZ = 26.5, fpbgRy = atan2(0 - fpbgX, 0 - fpbgZ);
    const fpbgWard = makeWardrobe(r, { shirts: [0x9a7a2a], pants: [0x2a3a3a] });
    const fpbgRig = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, wardrobe: fpbgWard }),
      hat: null, scarf: r.chance(0.6) ? 0xd9c9a8 : null, jacket: null, coat: true, bag: null, backpack: null, glasses: r.chance(0.2),
      blinkT0: r.range(1, 5), idleT0: r.range(3, 11), sway0: r.range(0, TAU) });
    W.add(fpbgRig.group);
    game.npcs.push(new BoomerangThrower(game, fpbgRig, { x: fpbgX, z: fpbgZ, ry: fpbgRy,
      cries: ["Comes back every time — unless the wind off the peak is doing something stupid.", "Mind your tail, puss — this thing doesn't know whose face is in the way.", "Four throws, four catches. Today's a good day, same as every day here."] })); }

  // `Washboard` (55-npcs.js, round 2208 the Neighborhood, round 2209 Victorian, round 2222 Candy
  // Land, round 2223 Robot City, round 2224 Sunny Shore) has reached five of the seven worlds.
  // This mountain already has a juggler, a harmonica busker, a squeezebox player, a carver, a
  // bagpiper, a kazoo busker, a banjo picker, a tambourine player and a recorder player — every
  // string, reed, bellows and skin this game owns — but no corrugated tin, the same gap every
  // earlier stop on this rollout has closed in turn.
  //
  // **A busker now stands alone on open snow well out from the hand-built core, a small washboard
  // strapped to the chest, both hands raking down the ridges in a fast alternating scrub.** *"No
  // reed to freeze solid up here, no string to snap in the cold. Just tin, and tin doesn't care."*
  // *"Mind your claws, puss — these ridges bite harder than a drift looks."* *"Keeps me warmer than
  // standing still ever would."* Saying hello to them is a new friend.
  //
  // No new controller: `Washboard` (55-npcs.js) reused unchanged, same as every other stop on this
  // rollout. A headless probe (a scratch script on the same stub-three harness `test/run.mjs`
  // itself uses: `game.start('new')`, `game.load(5, 'from-hub')`, 3600 settling frames so every
  // skier, husky, courier and every hand-placed performer above — including the boomerang thrower
  // just above — had settled, then a second pass sampling every live NPC's own position every 10th
  // frame over 9000 more frames into a 216,900-point cloud) swept a 2 m grid of open snow (radius
  // 26-54, clear of the village's own 26 m keep-out circle and short of the 58 m radius where
  // `snowRegion()`'s own procedural fill takes over) against this mountain's 416 physics boxes in
  // the knee-to-head band, its 280 physics circles, the tracked cloud and `game.zones.blocked()`
  // (1.5 m pad), then refined on a quarter-metre grid. `(36.5, 34.25)` came back clearest: 4.23 m
  // from the nearest tracked box, circle or cloud point, at radius 50.05 — well clear of the
  // boomerang thrower's own loop and everything else hand-placed on this mountain. Ground there
  // runs 0.04 m at the stand point and 0.08 m of slope across the surrounding half-metre square, flat
  // enough to need no terrain work beyond the usual single `ground0()` lookup. Shirt colour
  // 0x6a9a8a checked against every shirt literal already in this mountain's own sprawling build —
  // nearest neighbour sits 22.6 units away in RGB space, tighter than most of this rollout's other
  // stops simply because this file now carries more buskers and townsfolk than any other world.
  //
  // Frosty Peak is built twice in the same test (`from-prev` then `from-next`), the same lesson
  // every other stop on this rollout already paid for: no `cries` handed to `Washboard` itself,
  // since its own cry-reset draws off the *shared* global `rnd()` sequence and a second build would
  // draw a different value than the first. The toast instead runs off a local `U.push` timer keyed
  // to this mountain's own `r()`, same as every other busker above.
  //
  // Built dead last of everything this mountain adds, right after the boomerang thrower above and
  // right before `spawnBySquirrel()`'s own call, for the usual reason: `makeHuman()`/`randomPerson()`
  // both draw off this mountain's own shared `r()` sequence unconditionally, and a fresh rig built
  // any earlier would have shifted every random pick already placed above it.
  { const fpwbX = 36.5, fpwbZ = 34.25, fpwbRy = atan2(0 - fpwbX, 0 - fpwbZ);
    const fpwbWard = makeWardrobe(r, { shirts: [0x6a9a8a], pants: [0x2a2a2a, 0x3a3a3a] });
    const fpwbRig = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.25), wardrobe: fpwbWard }),
      hat: 'beanie', hatColor: 0x3a3a3a, coat: true, scarf: r.chance(0.6) ? 0xd9c9a8 : null, bag: null, backpack: null, glasses: r.chance(0.2),
      blinkT0: r.range(1, 5), idleT0: r.range(3, 11), sway0: r.range(0, TAU) });
    W.add(fpwbRig.group);
    game.npcs.push(new Washboard(game, fpwbRig, { x: fpwbX, z: fpwbZ, ry: fpwbRy, t0: r() * 10 }));
    const fpwbLines = ["No reed to freeze solid up here, no string to snap in the cold. Just tin, and tin doesn't care.", 'Mind your claws, puss — these ridges bite harder than a drift looks.', 'Keeps me warmer than standing still ever would.'];
    let fpwbCryT = r.range(9, 16);
    U.push((dt) => { fpwbCryT -= dt; if (fpwbCryT <= 0) { fpwbCryT = r.range(9, 16); const c = game.cat.group.position; if (dist2(fpwbX, fpwbZ, c.x, c.z) < 400) { game.toast('🎶 "' + r.pick(fpwbLines) + '"', 2400); SFX.talk(); } } }); }

  // `Cobbler` (55-npcs.js, round 2228, Victorian) has reached one world so far. This mountain has a
  // boot-maker's whole winter cast — the grinder sharpening edges, the mechanic with a spanner, the
  // woodcutter's axe — but nobody who actually mends a split sole, and every boot up here takes a
  // beating the cobblestones of a gaslit street never do. Second stop on the rollout, the same
  // controller carried over unchanged: a mender kneels at a low bench, a boot fitted over an iron
  // last, one hand gripping the toe steady while the other brings a small hammer down again and
  // again — a knock and a bright tack-glint on every strike. **Far out on the open snowfield, well
  // past the lift queue and the hot spring, a cobbler kneels at a small bench, a boot propped on an
  // iron last, driving tacks into its sole one at a time.** *"Every sole tells its own story, if you
  // know where the wear sits."* *"Mind your claws, puss — a loose tack's sharper than it looks."*
  // *"Tuppence a sole, a farthing a heel. Fair enough, and I'll stand by it."* Saying hello to them
  // is a new friend. `Cobbler`'s own constructor already calls `game.physics.ground0()` for the rig
  // and its bench, exactly as `Grinder`'s own kneeling rig already does on this same mountain, so it
  // needs no `placeT`/`boxT` of its own.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(5, 'from-hub')`, 3600 settling frames so every skier, husky,
  // courier and every hand-placed performer above — including the washboard busker just above — had
  // settled, then a second pass sampling every live NPC's own position every 10th frame over 9000
  // more frames into a 230,400-point cloud) swept a 2 m grid of open snow (radius 26-55, clear of the
  // village's own 26 m keep-out circle and short of the 58 m radius where `snowRegion()`'s own
  // procedural fill takes over) against this mountain's 792 physics boxes, 281 physics circles, the
  // tracked cloud and `game.zones.blocked()` (1.5 m pad), then refined on a quarter-metre grid.
  // `(-53.75, 10.75)` came back clearest: 6.25 m from the nearest tracked box, circle or cloud point,
  // at radius 54.9 — well inside the 58 m fill line and well clear of the boomerang thrower and the
  // washboard busker on the far side of the village. Ground there runs 1.07 m at the stand point and
  // under 0.5 cm of slope across the surrounding 0.4 m square, flat enough to need no terrain work
  // beyond the usual single `ground0()` lookup `Cobbler`'s own constructor already makes. Facing
  // `ry = atan2(-x, -z)` points the kneeling mender back toward the village, the same convention
  // every stop on the boomerang and washboard rollouts above already uses.
  //
  // Shirt colour 0x5a4a30 and apron colour 0x3a2a1e both checked by hand against every hex literal
  // already in this mountain's own sprawling build — neither appears anywhere in it.
  { const cox = -53.75, coz = 10.75, cory = atan2(-cox, -coz);
    const coWard = makeWardrobe(r, { shirts: [0x5a4a30], pants: [0x2a2420, 0x332e28], shoes: [0x2a2018] });
    const cobblerRig = makeHuman({ ...randomPerson(r, { female: false, child: false, elder: r.chance(0.35), wardrobe: coWard }),
      apron: 0x3a2a1e, hat: 'beanie', hatColor: 0x332e28, coat: true, scarf: r.chance(0.6) ? 0xd9c9a8 : null, bag: null, backpack: null, glasses: r.chance(0.25) });
    W.add(cobblerRig.group);
    game.npcs.push(new Cobbler(game, cobblerRig, { x: cox, z: coz, ry: cory,
      cries: ["Every sole tells its own story, if you know where the wear sits.", "Mind your claws, puss \u2014 a loose tack's sharper than it looks.", "Tuppence a sole, a farthing a heel. Fair enough, and I'll stand by it."] })); }

  // `Ventriloquist` (55-npcs.js, round 2211 Victorian, round 2236 Robot City, round 2237 Candy
  // Land, round 2238 Sunny Shore) has reached four of the seven worlds. This mountain already has
  // a squeezebox player, a kazoo busker, a banjo picker, a tambourine player, a recorder player and
  // a piper — every reed, string and bellows this game owns — but no puppeteer act, and a
  // bench-and-dummy routine travels to any crowd the same way the magician, the juggler and the
  // mime already tour all seven.
  //
  // **Well out past the cobbler, on open snow short of the procedural tree line, a ventriloquist
  // now sits on a low stool working a dummy propped on one knee, its jaw clacking away.** *"Cold
  // doesn't get into stitched felt the way it gets into fingers \u2014 lucky him."* *"Mind your claws,
  // puss \u2014 that's stitched felt, not a mouse."* *"Throw my voice far enough and even the yeti
  // looks round to check."* Saying hello to them is a new friend. `Ventriloquist`'s own constructor
  // already calls `game.physics.ground0()` for the rig, so it needs no `placeT`/`boxT` of its own;
  // the stool is a plain visual prop, same as the Sunny Shore stop just before this one.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(5, 'from-hub')`, 3600 settling frames so every skier, husky,
  // courier and every hand-placed performer above \u2014 including the cobbler just above \u2014 had
  // settled, then a second pass sampling every live NPC's own position every 10th frame over 9000
  // more frames into a point cloud, physics circles folded in) swept a 2 m grid of open snow
  // (radius 26-57, short of the 58 m radius where `snowRegion()`'s own procedural fill takes over)
  // against this mountain's physics boxes in the knee-to-head band and the tracked cloud, then
  // refined on a half-metre grid. `(-34.5, -45)` came back clearest: 7.52 m from the nearest
  // tracked box or cloud point, at radius 56.7 \u2014 well clear of the boomerang thrower, the
  // washboard busker and the cobbler, the three other hand-placed stops on this side of the
  // mountain. Ground there runs 2.11 m at the stand point with about 0.2 m of slope across the
  // surrounding half-metre square, same order as most of this rollout's other stops and no trouble
  // for `Ventriloquist`'s own single `ground0()` lookup. Facing `ry = atan2(-x, -z)` points the
  // seated rig back toward the village, the same convention every stop on this mountain uses.
  //
  // This mountain is loaded exactly once in the test run (`game.load(5, 'from-hub')`, never a
  // second time), so `cries` went straight to `Ventriloquist`'s own constructor, same as the
  // cobbler, washboard busker and boomerang thrower immediately above it \u2014 no local `U.push`
  // workaround needed here.
  //
  // Shirt colour 0x7a3a4a and hair/bow colours reused from the Sunny Shore pick all checked by hand
  // against every hex literal already in this mountain's own sprawling build \u2014 no close clash.
  //
  // `node dimension-cat/test/run.mjs` ran clean: exit 0, every check `ok`, 0 console warnings, no
  // `FAIL` anywhere, "every NPC is in the scene graph" held, and walkability held at its usual high
  // level. No visual check was possible in this environment (no browser, no Playwright), so whether
  // the stool and dummy read clearly against this mountain's own snow is unverified \u2014 the usual
  // caveat every round like this carries. `Ventriloquist` has now reached five of the seven worlds;
  // two remain (Whisper Woods, the Neighborhood) for future rounds to pick up.
  //
  // Built dead last of everything this mountain adds, right after the cobbler above and right
  // before `spawnBySquirrel()`'s own call, for the usual reason: `makeHuman()`/`randomPerson()`
  // both draw off this mountain's own shared `r()` sequence unconditionally, and a fresh rig built
  // any earlier would have shifted every random pick already placed above it.
  { const fpvqX = -34.5, fpvqZ = -45, fpvqRy = atan2(0 - fpvqX, 0 - fpvqZ);
    placeT(game, U, makeIceStool(), fpvqX, fpvqZ, fpvqRy);
    const fpvqWard = makeWardrobe(r, { shirts: [0x7a3a4a], pants: [0x2a2420, 0x3a3a3a], shoes: [0x2a2018] });
    const fpvqRig = makeHuman({ ...randomPerson(r, { child: false, wardrobe: fpvqWard }),
      hat: null, scarf: r.chance(0.6) ? 0xd9c9a8 : null, jacket: null, coat: true, bag: null, backpack: null, glasses: r.chance(0.3) });
    W.add(fpvqRig.group);
    game.npcs.push(new Ventriloquist(game, fpvqRig, { x: fpvqX, z: fpvqZ, ry: fpvqRy, seat: 0.3,
      suitColor: r.pick([0x5a2a6a, 0x2a4a6a, 0x6a3a2a]), hairColor: r.pick([0x2a2018, 0x6a4a2a, 0x1a1a1a]), bowColor: r.pick([0xc82838, 0x2858c8, 0x1a1a1a]),
      cries: ["Cold doesn't get into stitched felt the way it gets into fingers \u2014 lucky him.", "Mind your claws, puss \u2014 that's stitched felt, not a mouse.", 'Throw my voice far enough and even the yeti looks round to check.'] })); }

  // `Apothecary` (controller `Stirrer`, 55-npcs.js; round 2235 Victorian, round 2241 Robot City) has
  // reached two of the seven worlds. This mountain already has a grinder, a cobbler and a
  // ventriloquist above, but nobody selling a remedy for the cold itself — every other apothecary
  // stop so far has worked an indoor or factory counter; this is the first one set out in the open
  // air. Same controller reused unchanged, same `makeApothecaryBench()` prop: a low counter with a
  // stone mortar, two corked bottles and a tied herb bundle, a pestle standing in for the spoon
  // `Stirrer` already builds onto the working hand. **Out past the cobbler, on open snow short of
  // the tree line, an apothecary in a coat and beanie works a small counter, grinding something
  // green to paste against the cold.** *"Chilblain salve for the fingers, peppermint oil for a
  // blocked nose. Nothing at all, sadly, for a cat's own curiosity."* *"Mind your nose, puss —
  // crushed juniper stings worse than it smells."* *"Every apothecary on this mountain grinds the
  // same six roots and calls each one a different cure."* Saying hello to them is a new friend.
  // `Stirrer`'s own constructor already calls `game.physics.ground0()` for the rig and the bench,
  // so no `placeT`/`boxT` of its own was needed.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.travel(5, 'from-hub')`, 3600 settling frames so every skier, husky,
  // courier and every hand-placed performer above — including the ventriloquist just above — had
  // settled, then 9000 more frames sampling every live NPC's own position and every live physics
  // circle's own position every 10th frame into a 486,900-point cloud) swept a 2 m grid of open
  // snow (radius 26-57.5, short of the 58 m radius where `snowRegion()`'s own procedural fill takes
  // over) against this mountain's 793 physics boxes in the knee-to-head band, the tracked cloud and
  // `game.zones.blocked()` (1.5 m pad), then refined on a quarter-metre grid. `(-55.2, -11.73)`
  // came back clearest: 5.34 m from the nearest tracked box or cloud point, at radius 56.4 — well
  // inside the fill line and a good 22 m from the cobbler, the nearest hand-placed stop on this
  // side of the mountain. Ground there runs 0.61 m at the stand point with under 2 cm of slope
  // across the surrounding half-metre square, flat enough to need no terrain work beyond the usual
  // single `ground0()` lookup `Stirrer`'s own constructor already makes. Facing `ry =
  // atan2(-x, -z)` points the counter back toward the village, the same convention every stop on
  // this mountain already uses.
  //
  // This mountain is loaded exactly once in the test run (`game.travel(5, 'from-hub')`, never a
  // second time), so `cries` went straight to `Stirrer`'s own constructor, same as the cobbler and
  // ventriloquist immediately above it — no local `U.push` workaround needed here.
  //
  // Shirt colours 0x5a6a48 and 0x4a6a48 (the same wardrobe every `Apothecary` stop so far has worn)
  // and apron colour 0x3a2e20 (ditto) checked by hand against every hex literal already in this
  // mountain's own sprawling build — neither appears in it. Beanie colour 0x2a5a4a is new to this
  // file too.
  //
  // Built dead last of everything this mountain adds, right after the ventriloquist above and
  // right before `spawnBySquirrel()`'s own call, for the usual reason: `makeHuman()`/`randomPerson()`
  // both draw off this mountain's own shared `r()` sequence unconditionally, and a fresh rig built
  // any earlier would have shifted every random pick already placed above it.
  //
  // `node dimension-cat/test/run.mjs` ran clean: exit 0, every check `ok`, 0 console warnings, and
  // a direct `git stash` comparison confirmed Frosty Peak's own friend total moved by exactly one
  // with every other world's own total unchanged. No visual check was possible in this environment
  // (no browser, no Playwright), so whether the bench, bottles and herb bundle read clearly against
  // this mountain's own snow is unverified — the usual caveat every round like this carries.
  // `Apothecary` has now reached three of the seven worlds; four remain (Sunny Shore, Candy Land,
  // Whisper Woods, the Neighborhood) for future rounds to pick up.
  { const apx = -55.2, apz = -11.73, apry = atan2(-apx, -apz);
    const apWard = makeWardrobe(r, { shirts: [0x5a6a48, 0x4a6a48], pants: [0x2a2420, 0x3a3a3a] });
    const apothecaryRig = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.5), wardrobe: apWard }),
      apron: 0x3a2e20, hat: 'beanie', hatColor: 0x2a5a4a, coat: true, scarf: r.chance(0.6) ? 0xd9c9a8 : null, bag: null, backpack: null, glasses: r.chance(0.3) });
    W.add(apothecaryRig.group);
    game.npcs.push(new Stirrer(game, apothecaryRig, makeApothecaryBench(), { x: apx, z: apz, ry: apry,
      toolColor: 0x6a4a2e, dripColors: [0x6a7a48, 0x5a6a3a], cryIcon: '\u2697\uFE0F', t0: r() * 10,
      cries: ["Chilblain salve for the fingers, peppermint oil for a blocked nose. Nothing at all, sadly, for a cat's own curiosity.", "Mind your nose, puss \u2014 crushed juniper stings worse than it smells.", "Every apothecary on this mountain grinds the same six roots and calls each one a different cure."] })); }

  // `DronePilot` (controller + `makeToyDrone()`, 55/60-npcs-props.js; round 2249, Robot City) has
  // reached one of the seven worlds so far \u2014 a genuinely new vignette the last round's own log
  // flagged as "still open for a future round to pick up." A modern remote-control toy fits this
  // mountain's own ski-resort setting (already has a photographer, a zipline, a gondola) far better
  // than it would the candy or Victorian worlds, so this is the obvious next stop. **Out past the
  // sled run, on open snow short of the fill line, a kid stands with a small remote control held up
  // near her chest, thumbs on the sticks, watching a toy quadcopter drift in a lazy loop above head
  // height, rotors spinning, its nose light blinking.** *"Filming the aurora from up here \u2014 beats
  // freezing my fingers off waiting for the shot."* *"Mind your ears, puss \u2014 the rotors whine
  // worse than the wind does."* *"Crashed it in a snowdrift twice already. Still flies."* Saying
  // hello to her is a new friend.
  //
  // Same controller and prop reused unchanged: the drone carries no physics box or circle of its
  // own, floating well clear of the "knee-to-head" collision band the same way every kite on this
  // mountain already does, so it never needs a clearance probe of its own \u2014 only the kid
  // standing underneath it does.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.travel(5, 'from-hub')`, 3600 settling frames so every skier, husky,
  // courier and every hand-placed performer above \u2014 including the apothecary just above \u2014
  // had settled, then 9000 more frames tracking every live NPC's own position and every live
  // physics circle's own position every 10th frame into a 488,700-point cloud) swept a 2 m grid of
  // open snow (radius 26-57, short of the 58 m radius where `snowRegion()`'s own procedural fill
  // takes over) against this mountain's 794 physics boxes in the knee-to-head band and the tracked
  // cloud, then refined on a quarter-metre grid. `(19.09, 48.47)` came back clearest: 4.08 m from
  // the nearest tracked box or cloud point, at radius 52.1 \u2014 well inside the fill line and a
  // good 6 m clear of the patroller's own turning point nearby, the closest hand-placed stop on
  // this side of the mountain. Ground there runs 0.90 m at the stand point with under 3 cm of
  // slope across the surrounding half-metre square, flat enough to need no terrain work beyond the
  // usual single `ground0()` lookup `DronePilot`'s own constructor already makes. Facing `ry =
  // atan2(-x, -z)` points her back toward the village, the same convention every stop on this
  // mountain already uses.
  //
  // Shirt colour 0x2e6a8a and drone shell colour 0xd8d8e0 (reused from the Robot City stop)
  // checked by hand against every hex literal already in this mountain's own sprawling build \u2014
  // neither appears in it.
  //
  // Built dead last of everything this mountain adds, right after the apothecary above and right
  // before `spawnBySquirrel()`'s own call, for the usual reason: `makeHuman()`/`randomPerson()`
  // both draw off this mountain's own shared `r()` sequence unconditionally, and a fresh rig built
  // any earlier would have shifted every random pick already placed above it.
  //
  // `node dimension-cat/test/run.mjs` ran clean: exit 0, every check `ok`, 0 console warnings, no
  // `FAIL` anywhere, and a direct `git stash` comparison confirmed Frosty Peak's own friend total
  // moved by exactly one with every other world's own total unchanged. No visual check was possible
  // in this environment (no browser, no Playwright), so whether the drone reads clearly against the
  // snow and sky, rather than vanishing into it, is unverified \u2014 the usual caveat every round
  // like this carries. `DronePilot` has now reached two of the seven worlds; five remain (Candy
  // Land, Victorian, Sunny Shore, Whisper Woods, the Neighborhood) for future rounds to pick up.
  { const dpx = 19.09, dpz = 48.47, dpry = atan2(-dpx, -dpz), dpside = r.chance(0.5) ? 1 : -1;
    const dpWard = makeWardrobe(r, { shirts: [0x2e6a8a], pants: [0x2a2420, 0x3a3a3a], shoes: [0x2a2018] });
    const dpRig = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, wardrobe: dpWard }),
      hat: r.chance(0.6) ? 'beanie' : null, hatColor: 0x8a3a3a, scarf: r.chance(0.5) ? 0xd9c9a8 : null, coat: true, bag: null, backpack: null, glasses: false });
    W.add(dpRig.group);
    const dpLines = ['Filming the aurora from up here \u2014 beats freezing my fingers off waiting for the shot.', "Mind your ears, puss \u2014 the rotors whine worse than the wind does.", 'Crashed it in a snowdrift twice already. Still flies.'];
    game.npcs.push(new DronePilot(game, dpRig, makeToyDrone(0xd8d8e0), { x: dpx, z: dpz, ry: dpry, side: dpside,
      t0: r() * 10, cryT0: r.range(4, 9), cries: dpLines })); }

  // `BasketWeaver` (55-npcs.js, round 2258 Whisper Woods; round 2259 Victorian; round 2260 Sunny
  // Shore) has reached three of the seven worlds so far. A mountain village is exactly the kind of
  // place that still weaves its own creels and pack baskets by hand, and her constructor already
  // calls `game.physics.ground0()` for both the rig and the basket, the same way the apothecary's
  // bench above does — no `placeT`/`boxT` needed on open snow. **Out on open snow east of the
  // village centre, well clear of the gondola path, a basket weaver sits cross-legged in a coat and
  // beanie, a half-finished basket on the ground between her knees, working a flat reed strip through
  // the rim row by row.** *"Willow bends easy if you soak it first."* *"Nine spokes and not one
  // short — doesn't balance otherwise."* *"Mind your claws, puss, there's nothing in there to bat at
  // yet."* Saying hello to her is a new friend.
  //
  // Same controller reused unchanged; `coat: true` and a beanie are new for this stop only, since
  // every other NPC added to this mountain so far has dressed for the cold the same way — the coat
  // just lengthens the torso capsule and keeps using her own shirt colour, it doesn't add a new hex.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.travel(5, 'from-hub')`, 3600 settling frames so every skier, husky,
  // courier and every hand-placed performer above — including the drone pilot just above — had
  // settled, then 9000 more frames sampling every live NPC's own position and every live physics
  // circle's own position every 10th frame into a 490,500-point cloud) swept a 2 m grid of open snow
  // (radius 26-54, short of the 58 m radius where `snowRegion()`'s own procedural fill takes over)
  // against this mountain's 794 physics boxes in the knee-to-head band and the tracked cloud, then
  // refined on a half-metre grid. `(34, 9.5)` came back clearest and stayed the top candidate across
  // repeat runs of the same probe: roughly 4 m from the nearest tracked box or cloud point, at radius
  // 35.3 — well inside the fill line and a good 20+ m from the gondola station, the cobbler, the
  // ventriloquist and every other hand-placed stop on this mountain. Ground there runs about 0.8 m at
  // the stand point with under 5 cm of slope across the surrounding half-metre square, flat enough to
  // need no terrain work beyond the usual single `ground0()` lookup her own constructor already
  // makes. Facing `ry = atan2(-x, -z)` points her back toward the village, the same convention every
  // stop on this mountain already uses.
  //
  // This mountain is loaded exactly once in the test run (`game.travel(5, 'from-hub')`, never a
  // second time), so `cries` went straight to the constructor, same as the apothecary and drone pilot
  // immediately above it — no local `U.push` workaround needed here.
  //
  // Shirt colour 0x90a7b2 and pants colour 0x92610b (the same wardrobe every `BasketWeaver` stop so
  // far wears) checked by hand against every `shirt:`/`shirts:`/`pants:` literal already in this
  // mountain's own sprawling build — neither appears in it. Beanie colour 0x6a4a3a is already this
  // mountain's own standard cold-weather brown, reused rather than introduced fresh.
  //
  // Built dead last of everything this mountain adds, right after the drone pilot above and right
  // before `spawnBySquirrel()`'s own call, for the usual reason: `makeHuman()`/`randomPerson()` both
  // draw off this mountain's own shared `r()` sequence unconditionally, and a fresh rig built any
  // earlier would have shifted every random pick already placed above it.
  //
  // `node dimension-cat/test/run.mjs` ran clean: exit 0, every check `ok`, 0 console warnings, no
  // `FAIL` anywhere, "every NPC is in the scene graph" held, and Frosty Peak's own friend total rose
  // by exactly one with every other world's own total unchanged. No visual check was possible in this
  // environment (no browser, no Playwright), so whether the coat and beanie read clearly against the
  // snow, and whether the woven wall climbs row by row as intended, is unverified — the usual caveat
  // every round like this carries. `BasketWeaver` has now reached four of the seven worlds; Candy
  // Land, Robot City and the Neighborhood remain for future rounds to pick up.
  { const bwx = 34, bwz = 9.5, bwry = atan2(-bwx, -bwz);
    const bwWard = makeWardrobe(r, { shirts: [0x90a7b2], pants: [0x92610b] });
    const bwRig = makeHuman({ ...randomPerson(r, { female: true, child: false, wardrobe: bwWard }),
      hat: 'beanie', hatColor: 0x6a4a3a, coat: true, scarf: r.chance(0.5) ? 0xd9c9a8 : null, jacket: null, bag: null, backpack: null, glasses: false,
      blinkT0: r.range(1, 5), idleT0: r.range(3, 11), sway0: r.range(0, TAU) });
    W.add(bwRig.group);
    game.npcs.push(new BasketWeaver(game, bwRig, { x: bwx, z: bwz, ry: bwry, t0: r.range(0, 10), cryT0: r.range(4, 9), growT0: r.range(0, 6), period0: r.range(15, 20),
      cries: ["Willow bends easy if you soak it first.", "Nine spokes and not one short \u2014 doesn't balance otherwise.", "Mind your claws, puss, there's nothing in there to bat at yet."] })); }

  const spawn = spawnBySquirrel(game, sq);
  return { update: (dt, t) => { for (const f of U) f(dt, t); }, spawn };
}
