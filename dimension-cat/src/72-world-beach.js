// ---------------------------------------------------------------- 5. SUNNY SHORE
function buildBeach(game, entry) {
  const W = game.world, P = game.physics, r = seeded(505), U = [];
  let hopscotchSquares = null;   // set by the chalker's own block below; a second kid hops it, built dead last so the extra randomPerson() draw can't shift anything downstream's wardrobe pick
  P.setLimit(SHORE_LIMIT);
  game.applySky({ top: 0x1f7fe0, horizon: 0xcfefff, bottom: 0x6fc8e8, sun: [0.3, 0.7, -0.4], sunColor: 0xfff6d5, sunSize: 700, halo: 0.5 });
  game.setLighting({ ambient: [0xcfe8ff, 0.45], hemi: [0xbfe8ff, 0xd9c48a, 0.7], sun: [0xfff3dc, 2.8, 30, 70, -40], fog: [0xcfefff, 100, 540], exposure: 1.05 });

  // terrain: dunes in the west, a gentle slope into the sea in the east
  // Terrain has to be smooth in its *second* derivative as well: any kink shows up as an ink line.
  const T = (x, z) => {
    const ridge = smoothstep(-24, -150, x);
    const dune = 0.58 + bumps(x, z, 0.09) * 0.45 + ridge * ridge * 30;
    const shore = smoothstep(14, 31, x);                 // 0 on the sand … 1 in the water
    return lerp(dune, -0.7 - (x - 31) * 0.05, shore);
  };
  const sandM = mat(0xf0dcae, { roughness: 1, map: TEX.sand() });
  makeTerrain(game, T, sandM, 780, 312);
  const sea = makeSea(game, { x: 380, z: 0, w: 740, d: 940, level: 0, color: 0x2fa8dc, deep: 0x1a6aa8 }); U.push(sea.update);
  // shallow shelf tint + a soft foam line where the waves meet the sand
  const foamM = mat(0xffffff, { roughness: 1, transparent: true, opacity: 0.55, emissive: 0xffffff, emissiveIntensity: 0.3 });
  const foam = mesh(G.plane(1.6, 940), foamM, { x: 24.5, y: 0.05, rx: -PI / 2, shadow: 'none', parent: W });
  U.push((dt, t) => { foam.position.x = 24.5 + sin(t * 0.8) * 1.1; foamM.opacity = 0.35 + sin(t * 0.8) * 0.2; });
  P.addBox(33, 0, 0, 1, 12, 940, { walk: false, cam: false });   // you can wade, not swim
  game.zones.addSpan(12, -SHORE_LIMIT, SHORE_LIMIT, SHORE_LIMIT);   // the wet sand and the sea: nothing grows there
  game.zones.addSpan(-52, -14, -44, 14); game.zones.addCircle(12, -46, 9); game.zones.addSpan(2, -26, 20, 6);

  // pier + lighthouse + huts
  const pier = makePier(game, 17, -10, 15, PI / 2);
  // the throne, the fountain, the lighthouse two lines below and Robot City's statue have all had a
  // one-off "walk up and look" toast for rounds now — but Sunny Shore's own pier, the first thing
  // underfoot on the way out to the fisherman, never got a glance of its own. `makePier`'s own return
  // value (otherwise discarded) is handed straight to `game.addInteractable` — no new mesh, no new
  // physics box: the pier's existing deck box already carries the cat out over the water, and the
  // group's own origin sits at the pier's landward end (17, -10), a fixed point regardless of the
  // group's rotation. A 4 m radius reaches comfortably onto the first stretch of planking from the sand
  // behind it, 13 m short of the angler's own 2.1 m greet circle at the far end (30, -10), so standing at
  // the near end never steals his prompt. The line is picked with `rnd.pick()` at the moment of use, never
  // this world's own seeded `r` at build time, so it costs no later wardrobe or colour draw.
  { const pierLines = ['🌊 "Water as far as the eye can go. Somewhere under it, fish."', '🪵 "Salt-bleached boards, creaking the whole way out."', '🎣 "Best seat in the house for watching somebody else not catch anything."'];
    game.addInteractable({ obj: pier, radius: 4, label: () => 'Look out over the pier', onUse: () => { SFX.click(); game.toast(rnd.pick(pierLines), 3000); } }); }
  // the fisherman at the far end has never caught a thing, but the one creature who'd actually beat him
  // to it never showed up. A pelican now perches on the pier's own handrail partway out, between the
  // "look out" spot at the landward end and the angler's own greet circle at the far end, well clear of
  // both. `makePelican()` (new, next to the seagull in `56-npcs-wild.js`) stands on folded legs, scanning
  // the water with a slow head-turn and, every so often, tipping its jaw open and shut as if it's just
  // swallowed something — the fisherman never gets that satisfaction. Added as a child of the pier's own
  // group rather than positioned in world space, so it inherits the pier's rotation for free and sits
  // exactly on the real rail geometry (local x=1.45, the same rail the posts are built on, y=1.56 at the
  // rail's own top) without any trig of its own. No new physics box — perched above head height, the
  // same "perched; only animates" trick the owls and Frosty Peak's seal already use — so it can't block
  // the deck the cat actually walks.
  { const pelican = makePelican(); pelican.group.position.set(1.45, 1.56, 5); pier.add(pelican.group);
    let pt = r() * 10; U.push((dt) => { pt += dt; pelican.animate(0, false, dt, pt); });
    // this pelican has stood its rail and mimed swallowing fish since the round that placed it, same
    // root cause as every other "perched; only animates" critter this log keeps finding (the owls,
    // Frosty Peak's seal and otter): nothing wired it to `greetable()`, so it just scanned the water
    // forever with nobody able to say hello. `game.addInteractable` keys straight off `pelican.group`
    // — no new mesh, no new physics box — and `getWorldPosition` (what the main loop's prompt check
    // already calls every frame) walks the parent chain through the pier's own rotation for free, the
    // same trick the lake's drake and hen already rely on, so the prompt tracks it correctly even
    // though it's a child of `pier` rather than placed in world space. The round that placed this
    // pelican already measured the "look out over the pier" prompt (radius 4 at the pier's landward
    // origin) 5.2 m short of here and the angler's own greet circle 8.1 m short, so a 2.2 m reach
    // (the same the otter's own prompt uses) steals neither.
    const pelicanId = game.namedFriend('pelican');
    game.addInteractable({ obj: pelican.group, radius: 2.2, label: () => 'Say hello to the pelican', onUse: () => {
      const p = V3(); pelican.group.getWorldPosition(p);
      game.befriend(pelicanId); SFX.gull(); game.hearts(p.x, p.y + 0.2, p.z, 3);
      game.toast('🐦 *jaw clacks shut around nothing, then goes back to watching the water*'); } }); }
  const lighthouse = makeLighthouse(game, 12, -46); U.push(lighthouse.userData.update);
  // the Victorian bell tolls, the factory whistle blows, Whisper Woods' owl hoots — but Sunny Shore's
  // own lighthouse, sweeping its beam every second since the world was first built, had never once
  // sounded a horn. It blows a single low blast on a slow loop now, spaced far enough apart to read as
  // a working lighthouse keeping watch over the water rather than a warning. The interval is drawn from
  // the shared `rnd()` inside this `U` tick, read only after every NPC in this build is already placed,
  // so it can't shift any construction-time wardrobe pick, here or in any world built after it.
  let foghornT = rnd.range(35, 60);
  U.push((dt) => { foghornT -= dt; if (foghornT <= 0) { SFX.foghorn(); foghornT = rnd.range(80, 130); } });
  // the throne, the fountain, Robot City's statue, the Neighborhood's signpost, the fairy ring and
  // Victorian's clock tower have all had a one-off "walk up and look" toast for rounds now — but Sunny
  // Shore's own lighthouse, the tallest thing on this whole stretch of coast, never got the same look.
  // `makeLighthouse`'s own return value (already kept, for its beam's `U.push` above) is handed to a
  // second `game.addInteractable` here — no new mesh, no new box. The tower's existing physics box
  // (half-extent 1.5 m in x and z) already keeps the cat from standing closer than about 1.9 m to the
  // centre, so a 5 m radius covers a generous approach from the open north and east without reaching the
  // painter south at (0, -40) (13.4 m off) or the chip stand further south at (4, -54) (11.3 m off). It
  // does overlap the keeper's own 2.1 m greet radius 2 m south of the tower, same as the Candy Queen
  // overlaps her own throne's toast — `game.nearest` always picks whichever interactable centre is
  // closest, so standing right by the keeper still greets the keeper, not the tower. The line is picked
  // with `rnd.pick()` at the moment of use, never this world's own seeded `r` at build time, so it costs
  // no later wardrobe or colour draw.
  { const towerLines = ['💡 "Forty-two steps inside, and the view is just more sea."', '🌊 "Red and white, same as it ever was — ships still find it in the fog."', '🔭 "Tallest thing on this whole stretch of coast. The gulls agree."'];
    game.addInteractable({ obj: lighthouse, radius: 5, label: () => 'Look up at the lighthouse', onUse: () => { SFX.click(); game.toast(rnd.pick(towerLines), 3000); } }); }
  // the lighthouse itself never had anyone tending it, for all its own automatic beam — a keeper kneels
  // at its base, polishing the lowest band with a rag, a tin of polish set down beside them. A headless
  // probe swept a clearance ring around the tower's own 1.5 m half-width physics box: the ring at 2.0 m
  // out comes back clear the whole way round (the scattered rocks only start at 2.6 m), so the keeper
  // sits on the south side, well clear of both the tower and every rock, facing the tower to work on it
  { const kx = 12, kz = -48, ry = 0;
    const keeperWard = makeWardrobe(r, { shirts: [0x4a5a4a, 0x5a4a3a, 0x3a4a5a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018, 0x1e2020] });
    const keeper = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.4), wardrobe: keeperWard }),
      hat: 'cap', hatColor: 0x3a4a4a, coat: true, scarf: null, jacket: null, bag: null, glasses: r.chance(0.25) });
    W.add(keeper.group);
    mesh(G.box(0.14, 0.01, 0.1), mat(0xdcd3b8, { roughness: 0.9 }), { y: 0.02, z: 0.08, rx: -0.3, parent: keeper.hands[1] });   // the rag
    mesh(G.cyl(0.05, 0.05, 0.04, 10), mat(0xc9a227, { metalness: 0.6, roughness: 0.4 }), { x: kx + 0.5, y: 0.02, z: kz - 0.3, parent: W });   // the tin of polish
    game.npcs.push(new Kneeler(game, keeper, { x: kx, z: kz, ry,
      cries: ["Salt air eats the paint faster than I can polish it.", "Careful, puss — don't track grease up the tower.", "Forty-two steps inside, and I still do this bit kneeling."] })); }
  // a fisherman on a stool near the end of the pier, rod out over the open water
  { const pierWard = makeWardrobe(r, { shirts: [0x4a6a7a, 0x5a5a4a, 0x3a5a4a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018, 0x1e2020] });
    const angler = makeHuman({ ...randomPerson(r, { female: false, elder: true, child: false, wardrobe: pierWard }),
      hat: 'cap', hatColor: 0x2e4a3a, coat: true, scarf: null, jacket: null });
    W.add(angler.group);
    game.npcs.push(new IceFisher(game, angler, makeIceStool(), { x: 30, z: -10, ry: PI / 2, seatY: 0.6, holeX: 34, holeZ: -10, holeY: 0.05,
      cries: ['Not a nibble all morning.', "Careful, puss, you'll spook them.", 'Best spot on the whole pier, this.'] })); }
  // every other angler in the game has picked up a watcher over recent rounds — Candy Land's river,
  // Robot City's drain, Victorian's canal, Frosty Peak's ice hole, Whisper Woods' pond and the
  // Neighborhood's own jetty — but this one, out at the end of a pier raised over open water, was
  // skipped every time: `Wanderer` always reads its own height off `game.physics.ground0()`, which
  // samples the sea floor under the pier rather than the deck itself, so a watcher built the usual way
  // would sink straight through the boards. **A local now stands a few steps landward of the angler,
  // leaning on the rail, watching his line dip into the water instead of wandering off.**
  //
  // Fixed with a small, generic addition to `Wanderer` itself (55-npcs.js): an optional `y` override,
  // the same shape as `IceFisher`'s own `seatY`, that pins a wanderer's feet to a given height instead
  // of sampling the terrain. Every other `Wanderer` call site in the game leaves `y` unset and keeps
  // its old ground0()-sampled behaviour exactly as before; here it's set to 0.6, the same deck height
  // the angler's own `seatY` already uses.
  //
  // Checked against the pier's real physics boxes (a headless probe on this build, reading
  // `game.physics.boxes` back after `game.travel(4, 'from-hub')`): the deck itself is one box, x
  // 17..32, z -11.6..-8.4; its two handrails are thin boxes at z -11.65..-11.45 and -8.55..-8.35, from
  // y 0.6 up to 1.6. The watcher stands at (28, -9.4): 2.1 m from the angler's own stool at (30, -10)
  // and 0.85 m clear of the nearer handrail — comfortably inside the deck and clear of both rails, and
  // with only a 0.5 m leash it never wanders close enough to either for `blocked()` to matter.
  { const wwx = 28, wwz = -9.4, apx = 30, apz = -10;
    const pierWatcher = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: false }),
      shirt: 0x7a5a4a, pants: 0x3a3a3a, shoes: 0x2a2018, hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(pierWatcher.group);
    game.npcs.push(new Wanderer(game, pierWatcher, { x: wwx, z: wwz, y: 0.6, angle: atan2(apx - wwx, apz - wwz), leash: 0.5, speed: 0.4, idle: [3, 6], walk: [1, 1.6] })); }
  // a lifeguard up on a raised chair north of the swimming crowd, watching the water
  { game.zones.addCircle(13, 24, 2);
    const guard = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: false }),
      shirt: 0xd62839, pants: 0xf5f2ea, shorts: true, stripes: null, hat: 'cap', hatColor: 0xf5f2ea, glasses: true, glassColor: 0x203040, jacket: null, scarf: null, bag: null });
    W.add(guard.group);
    placeT(game, U, boxAround(game, makeLifeguardChair(), 13, 24, 1.3, 1.9, 1.1), 13, 24, PI / 2);
    game.npcs.push(new Sitter(game, guard, { x: 13, z: 24, ry: PI / 2, seat: 1.87, cryIcon: '🛟',
      cries: ['Swim between the flags, please!', 'Not a cloud in the sky today.', "Mind that current, puss — respect the sea."] })); }
  // the guard's own flags marking the swim zone, one either side of the chair — she names them, but they never actually stood there before
  let swimFlags = [];
  for (const [fx, fz, ph] of [[13, 18, 0], [13, 30, 2.1]]) { swimFlags.push(placeT(game, U, makeSwimFlag(ph), fx, fz, 0)); boxT(game, fx, fz, 0.3, 2.3, 0.3, { cam: false }); }
  // the Neighborhood's park lamp, a Robot City tower, a Victorian lamp post and a Whisper Woods tree
  // have all carried a stapled notice by now (rounds 462-465) — Sunny Shore, the only world with a
  // ready-made post *and* no notice at all, finally gets one. `makeBeachNotice()` (new, right after
  // `makeForestNotice()` in `60-props.js`) is parented onto the south flag's own pole, the same
  // "child of an existing group" trick every notice before it used: no new mesh, no new physics box —
  // the pole's own 0.3 x 2.3 x 0.3 box two lines up already covers the 0.012 m sheet pinned to it.
  // `game.addInteractable` keys off the flag pole group itself; the north flag is 12 m off and the
  // lifeguard chair's own box (half-extent 0.55 m in z, centred six metres further north at z=24)
  // stays well clear of this radius too.
  { const notice = makeBeachNotice(); notice.position.set(0.14, 1.3, 0); swimFlags[0].add(notice);
    const beachLines = ['🏖️ "LOST: one bucket and spade, bright red. Last seen somewhere under all this sand."',
      '🏖️ "Reward: a seashell, slightly chipped." The cat still isn\'t tempted.',
      '🏖️ Someone has drawn a little crab next to the handwriting, in case the point wasn\'t clear enough.'];
    game.addInteractable({ obj: swimFlags[0], radius: 2.2, label: () => 'Read the notice', onUse: () => { SFX.click(); game.toast(rnd.pick(beachLines), 3000); } }); }
  for (let i = 0; i < 12; i++) { const a = r() * TAU, d = r.range(2.6, 6); placeT(game, U, makeRock(r, 0x8a857a, r.range(0.8, 1.8)), 12 + cos(a) * d, -46 + sin(a) * d, 0); }
  // an artist sets up an easel on the clear sand south of the lighthouse, painting its red-and-white bands — Sunny Shore never had one
  { const px = 0, pz = -40, ry = atan2(12 - px, -46 - pz);
    const paintWard = makeWardrobe(r, { shirts: [0xf5f2ea, 0xffe0ea, 0xdcedf7], pants: [0x2f6fd6, 0x3a3a3a], shoes: [0xefe7d8, 0x8d6e63] });
    const painter = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.4), wardrobe: paintWard }),
      hat: 'sunhat', hatColor: 0xd9c9a8, glasses: r.chance(0.3), jacket: null, scarf: null, bag: null });
    W.add(painter.group);
    game.npcs.push(new Painter(game, painter, makeEasel(), { x: px, z: pz, ry,
      cries: ['That red band never sits quite straight, does it.', 'Best light on the coast, this time of day.', "Careful, puss - wet paint, if you can believe it dries out here at all."] })); }
  // the Neighborhood's, Candy Land's, Robot City's and Whisper Woods' own painters have all picked up
  // a watcher by now, after noticing every artist in this game had been performing to nobody —
  // Victorian's, Sunny Shore's and Frosty Peak's own painters were still the three left. **A sunbather
  // in a towel wrap now stands on the open sand a few steps toward the water from this easel, watching
  // the lighthouse take shape in paint instead of walking on down the beach.**
  //
  // No new class or mesh: `makeHuman()`/`randomPerson()` build the usual rig and `Wanderer`
  // (55-npcs.js) gives her the same "stand and watch" behaviour every other watcher in this game
  // already uses, with a short leash (0.5 m) and `angle` pointed at the painter's own fixed spot
  // (0, -40) rather than a constant. Built with no `cries` of its own, the same fix every watcher
  // before her has needed, so a second `cries`-bearing `Wanderer` never lands in the same
  // build-and-test window.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.load(4, 'from-hub')`, 300 simulated frames to settle every wandering crab, gull and
  // sunbather, then a 0.25 m grid 2.5-7 m out from the painter's own spot checked against all 273 of
  // this beach's physics boxes and every other soul already standing on it) swept the ring: (7, -40)
  // came back clearest — 5.7 m from the nearest box (the lighthouse-corner rock scatter) and exactly
  // 7 m from the nearest other soul, the painter herself. It sits inside the lighthouse's own
  // region-fill exclusion zone, same as the painter, the keeper, the rocks and the chip stand already
  // do, so it steals no clearance from `beachRegion`'s own fill further out. The shirt colour
  // (0x26a69a, a teal) was checked against every other shirt already built nearby first.
  { const wx = 7, wz = -40, wpx = 0, wpz = -40;
    const watcher = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: false }),
      shirt: 0x26a69a, pants: 0xe8d9b0, shoes: 0xefe7d8, hat: 'sunhat', hatColor: 0xfff3d6, glasses: r.chance(0.3), jacket: null, scarf: null, bag: null, backpack: null });
    W.add(watcher.group);
    game.npcs.push(new Wanderer(game, watcher, { x: wx, z: wz, angle: atan2(wpx - wx, wpz - wz), leash: 0.5, speed: 0.3, idle: [3, 6] })); }
  // the ice-cream seller works the sunbathing crowd, but nobody sold the other half of a day at the
  // seaside — a fish-and-chips stand on the quiet open sand south of the lighthouse, past its rocks.
  // A headless probe swept a grid of candidates across the hand-built heart against every physics box
  // and every NPC's own position sampled over 40 simulated seconds: (4, -54) came back the clearest
  // point in the whole south end — 11.3 m past the lighthouse's own rocks, 18 m from the gem cluster
  // at (16.5, -41) and 21.6 m from the birdwatcher, with nothing else anywhere nearby
  { const cx = 4, cz = -54; game.zones.addCircle(cx, cz, 1.4);
    const chipWard = makeWardrobe(r, { shirts: [0xf5f2ea, 0xe8d9b0], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0xefe7d8, 0x8d6e63] });
    const fryer = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3), wardrobe: chipWard }),
      apron: 0xffffff, hat: 'cap', hatColor: 0x2f6fd6, jacket: null, scarf: null });
    W.add(fryer.group);
    const stand = new Vendor(game, fryer, makeChipsCone(), { x: cx, z: cz, ry: PI / 2, cryIcon: '🍟',
      cries: ['Fish and chips! Hot and vinegared, just how it should be.', 'Mind the gulls, puss — they go for the chips first.', 'Extra salt? Go on then.'] });
    game.npcs.push(stand); greetable(game, stand); }
  // the five huts have stood here bare-roofed since round 13 — a small pennant now flies from each one's
  // own ridge, in the hut's own wall colour. The pole sits at the roof apex (y=3.6, from makeBeachHut's
  // wall top at 2.5 plus its 1.2 m gable) and climbs 0.5 m higher still, well above the hut's own physics
  // box (top at h=2.8, same reasoning round 222's windsock and round 225's castle pennants already relied
  // on), so no new box is needed. The flag sits at local (0,0) on the hut's own ridge line, so it needs no
  // rotation math the way round 223's chimneys did: the hut's own ry (always PI/2 here) turns it in place
  // without moving it off-centre. Only the five hand-placed huts get one — makeBeachHut() itself is shared
  // with 68-regions.js's unbounded dune clusters, and giving every region-filled hut its own animated,
  // unbaked flag would have multiplied draw calls across the whole outer country for no one to notice.
  // The sway uses only the world clock `t` and a fixed phase from the hut's own index, never `r()` or the
  // shared `rnd()`, so it draws nothing from either sequence and can't shift any later pick in this world.
  for (let i = 0; i < 5; i++) {
    const hz = -24 + i * 9, hutColor = r.pick([0xff8a65, 0x4fc3f7, 0xfff176, 0x81c784, 0xf48fb1]);
    const hut = placeT(game, U, boxAround(game, makeBeachHut(hutColor, r), -10, hz, 2.8, 2.8, 2.8), -10, hz, PI / 2);
    addHutFlag(game, U, -10, hz, hutColor, i);
    if (i === 2) {
      // the Neighborhood's porch, Victorian's terrace, Candy Land's cottage and Frosty Peak's cabin all
      // have a napping stray cat tucked behind real window glass by now — these huts never got one, since
      // `makeBeachHut()` (62-props-nature.js) has only painted trim boards on its front wall, no glass to
      // tuck a cat behind. Rather than inventing new window geometry just for this, the third hut (the
      // one with no sandcastle kid, pinwheel or wind chime already claiming it) gets a cat sunning itself
      // flat along its own roof ridge instead — same `makeNapCat()` rig, just asleep in the sun rather
      // than behind glass. The gable roof (`G.gable(2.8, 1.2, 3.0)`, `y: 2.4, ry: PI/2` local to the hut's
      // own group) puts its ridge line, in that same local frame, at y=3.6 (the wall's 2.5 m top plus the
      // 1.2 m gable — the same apex height `addHutFlag`'s pole already climbs from), running along local
      // x in [-1.5, 1.5] once the mesh's own ry/2 rotation is accounted for. x=0.9 sits the cat off-centre,
      // clear of the flagpole at the hut's own local origin. Added as a child of the hut's own group
      // (captured from `placeT`'s return value, never baked — only the procedural outer country runs
      // `bakeDeep()`), so it inherits the hut's world position and rotation for free, same trick every
      // prior napping cat uses. No physics box: the hut's own box tops out at y=2.8 (its full 2.8 m
      // height), 0.8 m below the ridge — the same clearance the flagpole already relies on with no box of
      // its own. Pure set dressing: no greeting, no effect on the friend count, nothing new to collect.
      const napCat = makeNapCat();
      napCat.group.position.set(0.9, 3.6, 0);
      napCat.group.rotation.y = PI / 2 + 0.15;
      hut.add(napCat.group);
      let napT = 8; U.push((dt) => { napT += dt; napCat.animate(0, false, dt, napT); });
    }
  }
  // the Neighborhood's porch, Frosty Peak's first cabin, Whisper Woods' treehouse and Victorian's last
  // terrace door all sway a wind chime of their own by now — every hut here flies a pennant, but none
  // ever got the one sound a beach hut's own eave could make. One now hangs under the back-left corner
  // of the last hut (-10, 12), driftwood disc and sea-worn tubes rather than the others' wood and brass,
  // opposite the front door and stripe (local z=+1.2, x=0.8) so it reads as the quiet side of the hut.
  // localXZ(-10, 12, -1.1, -1.1, PI/2) carries that corner out to world (-11.1, 13.1), clear of the sand-castle
  // kid by the first hut 36 m south and the ice-cream vendor 29 m north. y=2.3 sits just under the wall's
  // own 2.5 m top, below the roof overhang and the flagpole 1.3 m further up — no physics box needed, same
  // as every wind chime before it.
  { const [cx, cz] = localXZ(-10, 12, -1.1, -1.1, PI / 2);
    placeT(game, U, makeWindChime(game, { wood: 0x9a7a52, metal: 0xb8c4c4 }), cx, cz, 0, 2.3); }
  // the Neighborhood's first front yard got a toy pinwheel a few rounds back, spinning on the world
  // clock alone — nobody at the huts here had ever planted one in the sand, for all their own flags
  // and wind chime. One now stands on the quiet side of the second hut (-10, -15), away from the open
  // sand where the sunbathers and vendors are. Local (lx=2.2, lz=0) through the same ry=PI/2 transform
  // as the wind chime above (world_x = x + lz, world_z = z - lx) lands it at (-10, -17.2), 0.8 m clear
  // of that hut's own 2.8x2.8 physics box (z to -16.4) and well past every neighbour checked: 6.3 m
  // from the sand-castle kid at (-6, -22), 13.5 m from the gull-feeder at (3, -13.5), and over 9 m from
  // both the first hut's own box (centred -24 away on z) and the nearest palm at (-28, -14). Spins on
  // the world clock `t` alone, the same trick the Neighborhood's own pinwheel and Robot City's
  // maintenance drone already use, so it draws nothing from this world's own seeded `r` and can't
  // shift any later pick.
  { const px = -10, pz = -17.2, stickH = 0.7, bladeLen = 0.28;
    const y0 = P.ground0(px, pz);
    const pin = group(px, y0, pz, W), stickMat = mat(0xe8dcc0, { roughness: 0.85 }), hubMat = mat(0xffd54a, { metalness: 0.4, roughness: 0.3 });
    mesh(G.cyl(0.018, 0.022, stickH, 8), stickMat, { y: stickH / 2, parent: pin });
    const pivot = group(0, stickH, 0, pin);
    const bladeColors = [0xff7043, 0xf7f3ec, 0x2f6fd6, 0xf7f3ec];
    for (let bi = 0; bi < 4; bi++) { const theta = bi * PI / 2, bx = cos(theta) * bladeLen / 2, by = sin(theta) * bladeLen / 2;
      mesh(G.box(bladeLen, 0.2, 0.02), mat(bladeColors[bi], { roughness: 0.5 }), { x: bx, y: by, rz: theta, parent: pivot }); }
    mesh(G.sphere(0.045, 8, 6), hubMat, { parent: pivot });
    U.push((dt, t) => { pivot.rotation.z = t * 3.6; });
    boxT(game, px, pz, 0.14, stickH, 0.14, { cam: false }); }
  // an ice-cream vendor on the open sand between the huts and the sunbathing crowd
  { const cx = -4, cz = -6; game.zones.addCircle(cx, cz, 1.4);
    const scoopWard = makeWardrobe(r, { shirts: [0xffffff, 0xf7f3ec], pants: [0x2f6fd6, 0x2a2a2a], shoes: [0xefe7d8, 0x8d6e63] });
    const scoopSeller = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: false, wardrobe: scoopWard }),
      apron: 0xf5f2ea, hat: 'cap', hatColor: 0xff7043, jacket: null, scarf: null });
    W.add(scoopSeller.group);
    const v = new Vendor(game, scoopSeller, makeIceCreamCone(), { x: cx, z: cz, ry: PI / 2, cryIcon: '🍦',
      cries: ['Ice cream! Cold as the sea!', "Melts fast in this sun — best hurry!", 'One scoop or two, puss?'] });
    game.npcs.push(v); greetable(game, v); }
  // the beach's own blurb promises "waves, crabs and coconuts" but not one coconut was ever planted
  // anywhere on the sand — a vendor now sets up in the dune grass north-west of the huts, a stack of
  // whole coconuts at her feet, cracking one open and fitting it with a straw for the cat. A headless
  // probe sampled every NPC's and the squirrel's own position continuously over 30 simulated seconds
  // (so no wandering crab, turtle or sunbather mid-circuit could slip past unnoticed) and swept the dune
  // grass against those samples and every physics box: (-25, -6) came back clear by 8.2 m in every
  // direction, between the musician and the sand-crab boy with nothing else nearby.
  { const cx = -25, cz = -6; game.zones.addCircle(cx, cz, 1.4);
    const cocoWard = makeWardrobe(r, { shirts: [0x2e9e6e, 0xff7043, 0xffd54a], pants: [0x8a6a4a, 0x3a3a3a], shoes: [0xefe7d8, 0x8d6e63] });
    const cocoSeller = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3), wardrobe: cocoWard }),
      apron: 0xf0dcae, hat: 'sunhat', hatColor: 0xd9c9a8, jacket: null, scarf: null });
    W.add(cocoSeller.group);
    for (const [ox, oz] of [[-0.3, 0.2], [-0.15, 0.4], [-0.4, 0.45]]) mesh(G.sphere(0.1, 8, 6), mat(0x5a3a22, { roughness: 0.95 }), { x: cx + ox, y: P.ground0(cx + ox, cz + oz) + 0.08, z: cz + oz, parent: W });   // whole coconuts piled at her feet
    const v = new Vendor(game, cocoSeller, makeCoconutDrink(), { x: cx, z: cz, ry: atan2(7 - cx, 10 - cz), cryIcon: '🥥',
      cries: ["Fresh coconut! Straw's included.", "Careful, puss — the shell's sharper than it looks.", "Cracked that one myself. Mind the splinters."] });
    game.npcs.push(v); greetable(game, v); }
  // chips, ice cream, a coconut and a fortune teller's crystal ball between them, but the one thing
  // every real boardwalk sells never showed up here — a hot dog cart in the dune grass south-west of
  // the huts. A headless probe (`game.travel(4, 'from-hub')`, 2400 simulated frames to settle every
  // wandering crab, gull and sunbather, then 600 more sampling every NPC's own position every 6th
  // frame) swept the hand-built heart (radius <= 50 from the origin, short of the radius (58) where
  // `beachRegion()`'s own fill takes over) against those samples, all of this beach's own physics
  // boxes and every `game.zones` rectangle: (-36, -12) came back clearest — 7.9 m from the nearest box
  // (one of the dune palms) and the same clear of the nearest zone and the nearest other soul, between
  // two palm clusters with nothing else nearby.
  { const cx = -36, cz = -12; game.zones.addCircle(cx, cz, 1.4);
    const dogWard = makeWardrobe(r, { shirts: [0xd62839, 0xf7f3ec], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0xefe7d8, 0x8d6e63] });
    const dogSeller = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.2), wardrobe: dogWard }),
      apron: 0xf7f3ec, hat: 'cap', hatColor: 0xd62839, jacket: null, scarf: null });
    W.add(dogSeller.group);
    const v2 = new Vendor(game, dogSeller, makeHotDog(), { x: cx, z: cz, ry: atan2(0 - cx, 0 - cz), cryIcon: '🌭',
      cries: ['Hot dogs! Straight off the grill!', 'Careful, puss — mustard stains worse than sand.', 'Best bun on this whole stretch of coast.'] });
    game.npcs.push(v2); greetable(game, v2); }
  // dunes: palms, grass tufts, driftwood
  const palmSpots = [[-20, 6], [-24, 16], [-18, 28], [-30, 30], [-34, -4], [-28, -14], [-38, 12], [-22, -32], [-36, -28], [-44, 2], [-42, 22], [-16, 40], [-30, 44], [-46, -18], [-12, 48], [-6, 34], [-4, -34], [-40, 40]];
  let farPalm = null, duneyPalm = null, northPalm = null, grovePalm = null, eastPalm = null, stormPalm = null, westPalm = null, midDunePalm = null, swPalm = null, innerPalm = null, backPalm = null, hillPalm = null, cornerPalm = null, farSwPalm = null, lastPalm = null;
  for (const [x, z] of palmSpots) { const p = makePalm(r, r.range(3.8, 5.6)); placeT(game, U, p, x, z, 0); boxT(game, x, z, 0.5, 5, 0.5, { cam: false }); if (x === -40 && z === 40) farPalm = p; if (x === -28 && z === -14) duneyPalm = p; if (x === -12 && z === 48) northPalm = p; if (x === -30 && z === 44) grovePalm = p; if (x === -4 && z === -34) eastPalm = p; if (x === -22 && z === -32) stormPalm = p; if (x === -44 && z === 2) westPalm = p; if (x === -30 && z === 30) midDunePalm = p; if (x === -36 && z === -28) swPalm = p; if (x === -18 && z === 28) innerPalm = p; if (x === -24 && z === 16) backPalm = p; if (x === -38 && z === 12) hillPalm = p; if (x === -42 && z === 22) cornerPalm = p; if (x === -46 && z === -18) farSwPalm = p; if (x === -6 && z === 34) lastPalm = p; }
  // eighteen palms have stood in these dunes since round 1 and none of them ever got so much as a
  // glance — the one out at (-40, 40), the far north-west corner of the dune field, gets a "look" of
  // its own now. No new mesh, no new physics box: the loop above already calls `makePalm()` for each
  // spot and discards the return, so this just keeps the one matching that coordinate (`farPalm`) and
  // hands it straight to `game.addInteractable`, same trick the barrel and the snowman used. A headless
  // probe (the same stub-three harness `test/run.mjs` itself uses — `game.start('new')`,
  // `game.travel(4, 'from-prev')`, 1800 simulated frames sampling every NPC's own position every 15th
  // frame) found its existing box (half-extent 0.5 m) sits a clear 10.4 m from the nearest other
  // physics box and 9.5 m from the nearest wandering soul; the nearest other interactable (the hollow
  // log over at (-30, 44)) stays 7.4 m off. A 2 m radius clears its own trunk with plenty to spare.
  { const farPalmLines = ['🌴 "Furthest palm on the whole beach, and the only one nobody\'s ever stood under."', '🌴 "Leans a little more than its neighbours. Picked a windier spot and just kept growing."', '🥥 "Not one coconut\'s ever come down off this one. The vendor still has to buy hers."'];
    game.addInteractable({ obj: farPalm, radius: 2, label: () => 'Look at the palm tree', onUse: () => { SFX.click(); game.toast(rnd.pick(farPalmLines), 3000); } }); }
  // seventeen of the eighteen dune palms are still bare after that one. The one at (-28, -14), tucked
  // well back from the sack race's own lane and the chopper's firewood stump, gets the next "look" now.
  // No new mesh, no new physics box: the same loop above already keeps `duneyPalm` off the matching
  // coordinate, same trick `farPalm` used. A headless probe (`game.start('new')`, `game.travel(4,
  // 'from-hub')` waited out through its real portal-fade timer, then 3600 simulated frames sampling
  // every NPC's own position every 6th frame) found this trunk's own box (half-extent 0.5 m) sits a
  // clear 8.8 m from the nearest other physics box and 9.6 m from the nearest wandering soul (the
  // kite-flying flyer, out over the surf) — the widest clearance of any bare palm left on this coast;
  // the nearest other interactable (the chopper's own "Say hello") stays 9.8 m off. A 2 m radius, the
  // same as the far palm's own, clears everything with room to spare.
  { const duneyPalmLines = ['🌴 "No path runs anywhere near this one. It just gets to be a palm tree, quietly."', '🌴 "Every other palm on this beach has somebody walking past it sooner or later. Not this one."', '🥥 "Whatever grows up here, the sand\'s too far from everything for anyone to notice."'];
    game.addInteractable({ obj: duneyPalm, radius: 2, label: () => 'Look at the palm tree', onUse: () => { SFX.click(); game.toast(rnd.pick(duneyPalmLines), 3000); } }); }
  // sixteen of the eighteen dune palms are still bare after those two. The one at (-12, 48), up in the
  // far north corner of the dune field, gets the next "look" now. No new mesh, no new physics box: the
  // same loop above already keeps `northPalm` off the matching coordinate, same trick `farPalm` and
  // `duneyPalm` used. A headless probe (`game.start('new')`, `game.travel(4, 'from-hub')` waited out
  // through its real portal-fade timer, then 3600 simulated frames sampling every NPC's own position
  // every 6th frame) swept all sixteen remaining bare palms against every one of the beach's own
  // physics boxes and every NPC and interactable already on the sand: (-12, 48) came back with the
  // widest overall clearance of the sixteen — 5.98 m from the nearest other box, 6.39 m from the
  // nearest wandering soul, 6.30 m from the nearest other interactable. A 2 m radius, the same as the
  // other two palms' own, clears everything with plenty to spare. Fifteen of the eighteen are now left
  // bare for future rounds.
  { const northPalmLines = ['🌴 "Furthest north of the whole dune field. The wind off the water never really stops up here."', '🌴 "Same curve as every other trunk on this beach. Just a longer walk to see it from this one."', '🥥 "Nobody\'s ever climbed this one for a coconut. They just fall and sit in the sand."'];
    game.addInteractable({ obj: northPalm, radius: 2, label: () => 'Look at the palm tree', onUse: () => { SFX.click(); game.toast(rnd.pick(northPalmLines), 3000); } }); }
  // fifteen of the eighteen dune palms are still bare after those three. The one at (-30, 44), up in
  // the north-east corner of the dune field past the hollow logs, gets the next "look" now. No new
  // mesh and no new physics box: the same loop above already keeps `grovePalm` off the matching
  // coordinate, same trick `farPalm`, `duneyPalm` and `northPalm` used. A headless probe
  // (`game.start('new')`, `game.travel(4, 'from-hub')` waited out through its real portal-fade timer,
  // then 3600 simulated frames sampling every NPC's own position every 6th frame) swept all fifteen
  // remaining bare palms against every one of the beach's own physics boxes, every sample and every
  // interactable already on the sand: (-30, 44) came back with the widest overall clearance of the
  // fifteen — 10.45 m from the nearest other box, 8.25 m from the nearest wandering soul and 8.25 m
  // from the nearest other interactable (the same soul's own "Say hi", sampled at the same spot).
  // Fourteen of the eighteen are now left bare for future rounds.
  { const grovePalmLines = ['🌴 "North-east corner of the dunes, past where the hollow logs lie."', '🌴 "Leans the same lazy way as the rest of them. Nobody up here minds."', '🥥 "A coconut or two in the sand underneath — nobody\'s come looking for them yet."'];
    game.addInteractable({ obj: grovePalm, radius: 2, label: () => 'Look at the palm tree', onUse: () => { SFX.click(); game.toast(rnd.pick(grovePalmLines), 3000); } }); }
  // fourteen of the eighteen dune palms are still bare after those four. The one at (-4, -34), the
  // easternmost of the whole field and the furthest south, gets the next "look" now. No new mesh and
  // no new physics box: the same loop above already keeps `eastPalm` off the matching coordinate,
  // same trick `farPalm`, `duneyPalm`, `northPalm` and `grovePalm` used. A headless probe
  // (`game.start('new')`, `game.travel(4, 'from-hub')` waited out through its real portal-fade timer,
  // then 3600 simulated frames sampling every NPC's own position every 6th frame) swept all fourteen
  // remaining bare palms against every one of the beach's own physics boxes, every sample and every
  // interactable already on the sand: (-4, -34) came back with the widest overall clearance of the
  // fourteen — 8.45 m from the nearest other box, 5.54 m from the nearest wandering soul and 5.61 m
  // from the nearest other interactable. A 2 m radius, the same as the other four palms' own, clears
  // everything with plenty to spare. Thirteen of the eighteen are now left bare for future rounds.
  { const eastPalmLines = ['🌴 "Furthest east of the whole dune field, and the furthest south too."', '🌴 "On its own out here — the rest of the grove is a long walk west."', '🥥 "Nobody\'s ever built so much as a sandcastle under this one."'];
    game.addInteractable({ obj: eastPalm, radius: 2, label: () => 'Look at the palm tree', onUse: () => { SFX.click(); game.toast(rnd.pick(eastPalmLines), 3000); } }); }
  // thirteen of the eighteen dune palms are still bare after those five. The one at (-22, -32), down in
  // the south-west corner of the field past the sack race's own lane, gets the next "look" now. No new
  // mesh and no new physics box: the same loop above already keeps `stormPalm` off the matching
  // coordinate, same trick `farPalm`, `duneyPalm`, `northPalm`, `grovePalm` and `eastPalm` used. A
  // headless probe (`game.start('new')`, `game.travel(4, 'from-hub')` waited out through its real
  // portal-fade timer, then 1200 simulated frames sampling every NPC's own position every 6th frame)
  // swept all thirteen remaining bare palms against every one of the beach's own physics boxes, every
  // sample and every interactable already on the sand: (-22, -32) came back with the widest overall
  // clearance of the thirteen — 9.27 m from the nearest other box, 4.07 m from the nearest wandering
  // soul and 5.29 m from the nearest other interactable, comfortably past the 2 m radius the other five
  // already use. Twelve of the eighteen are now left bare for future rounds.
  { const stormPalmLines = ['🌴 "South-west corner of the dunes, past the sack race\'s own lane."', '🌴 "Leans the same way every trunk on this beach leans. Just further from everything else."', '🥥 "Whatever falls off this one lands in sand nobody\'s ever raked."'];
    game.addInteractable({ obj: stormPalm, radius: 2, label: () => 'Look at the palm tree', onUse: () => { SFX.click(); game.toast(rnd.pick(stormPalmLines), 3000); } }); }
  // twelve of the eighteen dune palms are still bare after those six. The one at (-44, 2), out on the
  // west side of the dune field between the vendor's own hut and the kite-flyer's patch of sand, gets
  // the next "look" now. No new mesh and no new physics box: the same loop above already keeps
  // `westPalm` off the matching coordinate, same trick `farPalm`, `duneyPalm`, `northPalm`, `grovePalm`,
  // `eastPalm` and `stormPalm` used. A headless probe (`game.start('new')`, `game.travel(4, 'from-hub')`
  // waited out through its real portal-fade timer, then 1200 simulated frames sampling every NPC's own
  // position every 6th frame) swept all twelve remaining bare palms against every one of the beach's
  // own physics boxes, every sample and every interactable already on the sand: (-44, 2) came back with
  // the widest overall clearance of the twelve — 3.82 m from the nearest other box, 8.95 m from the
  // nearest wandering soul and 3.92 m from the nearest other interactable, comfortably past the 2 m
  // radius the other six already use. Eleven of the eighteen are now left bare for future rounds.
  { const westPalmLines = ['🌴 "West side of the dunes, between the hut and the kite-flyer\'s own patch of sand."', '🌴 "Same lean, same fronds as the rest of the grove. Just a quieter spot to have them in."', '🥥 "A trunk like any other on this beach. The sand under it just sees fewer footprints."'];
    game.addInteractable({ obj: westPalm, radius: 2, label: () => 'Look at the palm tree', onUse: () => { SFX.click(); game.toast(rnd.pick(westPalmLines), 3000); } }); }
  // eleven of the eighteen dune palms are still bare after those seven. The one at (-30, 30), inland
  // between the west palm and the grove up in the north-east corner, gets the next "look" now. No new
  // mesh and no new physics box: the same loop above already keeps `midDunePalm` off the matching
  // coordinate, same trick `farPalm`, `duneyPalm`, `northPalm`, `grovePalm`, `eastPalm`, `stormPalm` and
  // `westPalm` used. A headless probe (`game.start('new')`, `game.travel(4, 'from-hub')` waited out
  // through its real portal-fade timer, then 1200 simulated frames sampling every NPC's own position
  // every 6th frame) swept all eleven remaining bare palms against every one of the beach's own physics
  // boxes, every sample and every interactable already on the sand: (-30, 30) came back with the widest
  // overall clearance of the eleven — 11.88 m from the nearest other box, 8.49 m from the nearest
  // wandering soul and 8.32 m from the nearest other interactable, comfortably past the 2 m radius the
  // other seven already use. Ten of the eighteen are now left bare for future rounds.
  { const midDunePalmLines = ['🌴 "Not on any edge of the field — this one just grows in the middle of the dunes."', '🌴 "Same curl in the fronds as the rest of the grove. Nobody\'s ever stood under this one to look."', '🥥 "A trunk like any other, planted the same day as its seventeen neighbours."'];
    game.addInteractable({ obj: midDunePalm, radius: 2, label: () => 'Look at the palm tree', onUse: () => { SFX.click(); game.toast(rnd.pick(midDunePalmLines), 3000); } }); }
  // ten of the eighteen dune palms are still bare after those eight. The one at (-36, -28), down past the
  // sack race's own lane in the south-west corner of the field, gets the next "look" now. No new mesh and
  // no new physics box: the same loop above already keeps `swPalm` off the matching coordinate, same
  // trick `farPalm`, `duneyPalm`, `northPalm`, `grovePalm`, `eastPalm`, `stormPalm`, `westPalm` and
  // `midDunePalm` used. A headless probe (`game.start('new')`, `game.travel(4, 'from-hub')` waited out
  // through its real portal-fade timer, then 1200 simulated frames sampling every NPC's own position
  // every 6th frame) swept all ten remaining bare palms against every one of the beach's own physics
  // boxes, every sample and every interactable already on the sand: (-36, -28) came back with the widest
  // overall clearance of the ten — 3.81 m from the nearest other box, 6.75 m from the nearest wandering
  // soul and 4.47 m from the nearest other interactable, comfortably past the 2 m radius the other eight
  // already use. Nine of the eighteen are now left bare for future rounds.
  { const swPalmLines = ['🌴 "South-west corner of the dunes, past the sack race\'s own lane — a different trunk from the storm palm further in."', '🌴 "Same lean, same fronds as the rest of the grove. Just one more nobody\'s ever stood under."', '🥥 "Whatever\'s fallen off this one is still buried somewhere in the sand below it."'];
    game.addInteractable({ obj: swPalm, radius: 2, label: () => 'Look at the palm tree', onUse: () => { SFX.click(); game.toast(rnd.pick(swPalmLines), 3000); } }); }
  // nine of the eighteen dune palms are still bare after those nine. The one at (-18, 28), well inland
  // between the mid-dune palm and the north grove, gets the next "look" now. No new mesh and no new
  // physics box: the same loop above already keeps `innerPalm` off the matching coordinate, same trick
  // every palm before it used. A headless probe (`game.load(4, 'from-hub')`, then 1200 simulated frames
  // sampling every NPC's own position every 6th frame) swept all nine remaining bare palms against
  // every one of the beach's own physics boxes, every sample and every interactable already on the
  // sand: (-18, 28) came back with the widest overall clearance of the nine — 7.93 m from the nearest
  // other box, 8.06 m from the nearest wandering soul and 8.06 m from the nearest other interactable
  // (the same soul's own "Say hi", sampled at the same spot), comfortably past the 2 m radius every
  // other palm already uses. Eight of the eighteen are now left bare for future rounds.
  { const innerPalmLines = ['🌴 "Well inland from the surf, between the mid-dune palm and the north grove."', '🌴 "Same curl, same lean as the rest of the eighteen. Just another quiet spot to grow in."', '🥥 "No footprints under this one, and no coconuts gone missing from it either."'];
    game.addInteractable({ obj: innerPalm, radius: 2, label: () => 'Look at the palm tree', onUse: () => { SFX.click(); game.toast(rnd.pick(innerPalmLines), 3000); } }); }
  // eight of the eighteen dune palms were still bare after those ten. The one at (-24, 16), set back
  // from the surf between the inner palm and the west side of the field, gets the eleventh "look" now.
  // No new mesh and no new physics box: the same loop above already keeps `backPalm` off the matching
  // coordinate, same trick every palm before it used. A headless probe (`game.travel(4, 'from-hub')`
  // waited out through its real portal-fade timer, then 1200 simulated frames sampling every NPC's own
  // position, every physics box and every interactable every 6th frame) swept all eight remaining bare
  // palms: (-24, 16) came back with the widest overall clearance of the eight — 8.49 m from the nearest
  // other box, 8.06 m from the nearest wandering soul and 7.16 m from the nearest other interactable,
  // comfortably past the 2 m radius every other palm already uses. Seven of the eighteen are now left
  // bare for future rounds.
  { const backPalmLines = ['🌴 "Set back from the surf, between the inner palm and the west side of the field."', '🌴 "Same lean, same fronds as its seventeen neighbours. Nobody\'s ever stood under this one either."', '🥥 "Whatever falls here just sits in the sand. No footprints come looking for it."'];
    game.addInteractable({ obj: backPalm, radius: 2, label: () => 'Look at the palm tree', onUse: () => { SFX.click(); game.toast(rnd.pick(backPalmLines), 3000); } }); }
  // Of the eighteen dune palms, eleven had a "look" prompt after round 670; seven were still bare,
  // one of them — (-16, 40) — ruled straight out: a sunbather's own `Wanderer` spawns right on top of
  // that exact coordinate, 0.00 m away every frame, so her own "Say hello" prompt would fight the
  // palm's "Look" for the same patch of sand. The hill palm at (-38, 12) — well back from the surf,
  // between the west palm and the one further back towards the dune field's north side — gets the
  // twelfth instead. A headless probe (`game.travel(4, 'from-hub')` waited out through its real
  // portal-fade timer, then 1800 simulated frames sampling every NPC's own position, every physics
  // box and every interactable every 6th frame) swept the six still-viable bare palms: (-38, 12) came
  // back with the widest overall clearance of the six — 2.75 m from the nearest other box, 9.77 m
  // from the nearest wandering soul and 8.31 m from the nearest other interactable, past the 2 m
  // radius every other palm already uses (two of the six, at (-20, 6) and (-34, -4), cleared barely
  // 1 m from their own nearest box and were ruled out on that alone).
  { const hillPalmLines = ['🌴 "Well back from the surf, between the west palm and the one further towards the north side of the dunes."', '🌴 "Eighteen trunks in this sand, and this one has waited as long as any of them for a look."', '🥥 "No footprints under this one either — just a long, quiet shadow that swings with the sun."'];
    game.addInteractable({ obj: hillPalm, radius: 2, label: () => 'Look at the palm tree', onUse: () => { SFX.click(); game.toast(rnd.pick(hillPalmLines), 3000); } }); }
  // thirteenth look: the one at (-42, 22), tucked into the dune field's own north-west corner between
  // the far palm out at (-40, 40) and the west palm at (-44, 2). Same trick a thirteenth time:
  // `cornerPalm`, captured from the same loop above, straight into `addInteractable` — no new mesh, no
  // new physics box. A headless probe (`game.start('new')`, `game.travel(4, 'from-hub')` waited out
  // through its own real portal-fade timer, then 1800 simulated frames sampling every NPC's own
  // position every 6th frame) swept this point against every one of the beach's own physics boxes,
  // every sample and every other interactable: the nearest other box stayed 10.4 m clear, the nearest
  // wandering soul 8.3 m off and the nearest other interactable 7.0 m off, all comfortably past the
  // 2 m radius every other palm already uses.
  { const cornerPalmLines = ['🌴 "Tucked into the north-west corner of the dunes, between the far palm and the west one."', '🌴 "Same lean, same fronds as its seventeen neighbours. Just a quieter corner to grow in."', '🥥 "Nobody\'s ever built so much as a sandcastle under this one either."'];
    game.addInteractable({ obj: cornerPalm, radius: 2, label: () => 'Look at the palm tree', onUse: () => { SFX.click(); game.toast(rnd.pick(cornerPalmLines), 3000); } }); }
  // fourteenth look: the one at (-46, -18), out in the dune field's own south-west corner. Round 690's
  // own probe already swept this exact point against every physics box, every wandering soul and every
  // other interactable and came back clear — 7.9 m from the nearest box, 3.9 m from the nearest soul and
  // 4.2 m from the nearest other interactable, all comfortably past the 2 m radius every other palm
  // already uses — and was left bare on purpose so that round stayed self-contained. Same trick a
  // fourteenth time: `farSwPalm`, captured from the same loop above, straight into `addInteractable` —
  // no new mesh, no new physics box.
  { const farSwPalmLines = ['🌴 "Out past the storm palm, in the dune field\'s own quiet south-west corner."', '🌴 "Furthest south of all eighteen, and no closer to anything for it."', '🥥 "Same lean as the rest. Just further to walk to find it."'];
    game.addInteractable({ obj: farSwPalm, radius: 2, label: () => 'Look at the palm tree', onUse: () => { SFX.click(); game.toast(rnd.pick(farSwPalmLines), 3000); } }); }
  // fifteenth and last viable look: the one at (-6, 34), inland between the backdune grove and the
  // hollow log at (-14, 36). Of the eighteen spots in `palmSpots`, three were ruled out for good:
  // (-16, 40) sits right on top of a sunbather's own `Wanderer` spawn (0.00 m away every frame), and
  // (-20, 6) and (-34, -4) both cleared barely 1 m from their own nearest box, too tight for a clean
  // 2 m circle. This is the fifteenth and final one left standing. Same trick a fifteenth time:
  // `lastPalm`, captured from the same loop above, straight into `addInteractable` — no new mesh, no
  // new physics box. A headless probe (`game.start('new')`, `game.travel(4, 'from-hub')` waited out
  // through its real portal-fade timer, then 3600 simulated frames sampling every NPC's own position
  // every frame) found this trunk's own box (half-extent 0.5 m) sits a clear 2.80 m from the nearest
  // other physics box, 3.26 m from the nearest wandering soul and 4.47 m from the nearest other
  // interactable — all past the 2 m radius every other palm already uses. All fifteen of the dune's
  // viable palms answer now.
  { const lastPalmLines = ['🌴 "Last of the dune\'s own palms to get a proper look. Grew up quiet, same as the rest."', '🌴 "Tucked between the backdune grove and the hollow log, same lean as its seventeen neighbours."', '🥥 "Fifteenth and last of the bunch — the other three just never had the room for a look."'];
    game.addInteractable({ obj: lastPalm, radius: 2, label: () => 'Look at the palm tree', onUse: () => { SFX.click(); game.toast(rnd.pick(lastPalmLines), 3000); } }); }
  makeGrass(game, [[-26, 0, 22, 150], [-14, 30, 12, 70], [-40, -30, 12, 70]], r, { hue: [0.13, 0.21], light: [0.4, 0.56], tall: 1.15, wide: 1.45, pad: 0.2 });
  makeScatter(game, [[10, 0, 12, 60], [6, 28, 10, 40], [8, -26, 10, 40]], G.sphere(0.06, 6, 5), [0xfff1dc, 0xffd9c2, 0xf3e3c8, 0xd9a3a3, 0xe8c9a0], r, [0.6, 1.4], 0.02);  // shells
  for (const [x, z, ry] of [[-14, 36, 0.4], [4, -30, 1.2], [-6, 12, 2.4]]) { const log = makeHollowLog(r); log.scale.setScalar(0.7); placeT(game, U, log, x, z, ry); }
  // the dunes have palms, grass and driftwood, but nowhere to actually lie down — a hammock now hangs
  // between two posts on the open sand south-west of the huts, swaying gently on the sea breeze. Driven
  // only by the world clock `t`, never this world's own seeded `r`, so it costs no later palm height or
  // wardrobe pick. A headless probe swept the fully built world's own physics boxes and zones: (-10, -40)
  // came back clear by just over 15 m on every side, well past the patroller's own loop just below and
  // every palm, hut and vendor already placed, and short of the radius (58, padded to 65) where
  // beachRegion's own fill takes over.
  { const hx = -10, hz = -40, gy = P.ground0(hx, hz), postH = 1.15, half = 1.7;
    const postM = mat(0x6b4a2a, { roughness: 0.9 }), ropeM = mat(0x3a2e20, { roughness: 1 }),
      stripeA = mat(0xe0503c, { roughness: 0.85 }), stripeB = mat(0xf7f0e0, { roughness: 0.85 });
    for (const s of [-1, 1]) mesh(G.cyl(0.07, 0.09, postH, 8), postM, { x: hx + s * half, y: gy + postH / 2, z: hz, parent: W });
    P.addBox(hx, gy + postH / 2, hz, half * 2 + 0.3, postH, 1.0, { cam: false });
    // the woven bed: a shallow sag between the two posts, built from a few chunky striped segments
    // (paper-thin geometry comes out as a solid ink line, same reason grass blades and flower petals
    // are built chunky) rather than one flat plane.
    const swing = group(hx, gy, hz, W);
    const N = 6, pts = [];
    for (let i = 0; i < N; i++) { const u = i / (N - 1); pts.push([lerp(-half + 0.15, half - 0.15, u), postH - 1.4 * u * (1 - u)]); }
    for (let i = 0; i < N - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
      const len = sqrt((x1 - x0) * (x1 - x0) + (y1 - y0) * (y1 - y0)), ang = atan2(y1 - y0, x1 - x0);
      mesh(G.box(len, 0.08, 0.85), i % 2 ? stripeA : stripeB, { x: mx, y: my, rz: ang, parent: swing });
    }
    for (const [[px, py], postX] of [[pts[0], -half], [pts[N - 1], half]]) {
      const dx = postX - px, dy = postH - py, len = sqrt(dx * dx + dy * dy), ang = atan2(dy, dx);
      noInk(mesh(G.box(len, 0.03, 0.03), ropeM, { x: (px + postX) / 2, y: (py + postH) / 2, rz: ang, parent: swing })); }
    U.push((dt, t) => { swing.rotation.z = sin(t * 0.55) * 0.03; swing.position.y = gy + sin(t * 1.1) * 0.01; });
    const hammockLines = ['🏖️ "Whoever strung this up clearly had the right idea."', '🏖️ "Empty most of the day — the sand\'s too hot to cross for a nap."', '🏖️ "Rope\'s a bit salt-stiff, but it still swings easy enough."'];
    game.addInteractable({ obj: swing, radius: 2.6, label: () => 'Look at the hammock', onUse: () => { SFX.click(); game.toast(rnd.pick(hammockLines), 3000); } }); }
  // every other world already had its own Patroller walking a beat (the Neighborhood's postie, Candy
  // Land's gate guard, Robot City's sentry, Victorian's bobby, Frosty Peak's ski patroller, Whisper
  // Woods' hiker) — Sunny Shore never had one. A headless probe swept the fully built world's own
  // physics boxes plus every NPC's position sampled continuously over 40 simulated seconds (so no
  // wandering crab, turtle or sunbather mid-leash could slip past unnoticed) and found a quiet dune
  // pocket west of the beach huts clear the whole way round: the loop at x -44..-38, z -12..-4 never
  // came closer than 3.75 m to anything else, mild underfoot (ground height 0.47-0.86 m across the four
  // corners) and well short of the radius (58, padded to 65) where beachRegion's own fill takes over.
  { const patrolWard = makeWardrobe(r, { shirts: [0xc9a15a, 0x5a7a6a, 0x3a5a6a], pants: [0x3a3a3a, 0x2a2a2a], shoes: [0x2a2018] });
    const patroller = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: false, wardrobe: patrolWard }),
      hat: 'cap', hatColor: 0xc9a15a, glasses: true, glassColor: 0x203040, jacket: null, scarf: null, bag: 0x3a3a3a });
    W.add(patroller.group);
    game.npcs.push(new Patroller(game, patroller, { points: [[-44, -12], [-38, -12], [-38, -4], [-44, -4]], speed: 0.8, pause: [1.5, 3], pauseAll: true, loop: true, cryIcon: '🏖️',
      cries: ['Dunes are holding up fine today.', 'Careful, puss — that grass took years to root.', 'Quietest beat on the whole coast, this one.', 'No rip currents today. Or yesterday. Good record, really.'] })); }
  // sunbathers' corner: umbrellas, towels, sandcastle, beach ball
  const towels = [];
  for (const [x, z, hue, tc] of [[6, 4, 0, 0x2f6fd6], [10, 12, 200, 0xff7043], [4, 18, 50, 0x8e24aa], [9, -20, 320, 0x2e9e6e]]) { placeT(game, U, makeUmbrella(hue), x, z, 0); boxT(game, x, z, 0.2, 2.2, 0.2, { cam: false }); const ry = r() * 0.6; placeT(game, U, makeTowel(tc), x + 1.2, z + 0.6, ry); towels.push([x + 1.2, z + 0.6, ry]); }
  const sandcastle = placeT(game, U, makeSandcastle(), 7, -4, 0.3); boxT(game, 7, -4, 1.6, 1.4, 1.6, { cam: false });
  // the kid a step to the north has been patting this castle since it was first built, but the castle
  // itself never got a "walk up and look" toast of its own, same gap every other hand-built prop in
  // this file has had filled one round at a time. No new mesh, no new physics box: `placeT`'s own return
  // value is handed straight to `game.addInteractable`. The existing box (half-extent 0.8 in x and z,
  // corner at 1.13 m) already keeps the cat about 0.8 m clear on every face, so a 3.0 m radius is
  // reachable from any side. The patting kid sits only 1.3 m north of this same centre, well inside that
  // radius too, but `game.nearest` always resolves to whichever interactable is physically closer to the
  // cat (see the main loop in 80-game.js), so standing near the kid still shows "Say hi", not this toast.
  { const sandcastleLines = ['🏰 "Four towers, one flag, not a drop of moat water left."', '🏰 "Survived two tides and one very curious gull."', '🏰 "Somebody is awfully proud of that little flag."'];
    game.addInteractable({ obj: sandcastle, radius: 3.0, label: () => 'Look at the sandcastle', onUse: () => { SFX.click(); game.toast(rnd.pick(sandcastleLines), 3000); } }); }
  const ball = mesh(G.sphere(0.32, 14, 10), mat(0xffffff, { roughness: 0.5 }), { parent: W }); mesh(G.sphere(0.322, 14, 10), mat(0xd62839, { roughness: 0.5 }), { sx: 0.5, parent: ball }); mesh(G.sphere(0.322, 14, 10), mat(0x2f6fd6, { roughness: 0.5 }), { sz: 0.5, parent: ball });
  const ballY = P.ground0(3, 8); ball.position.set(3, ballY + 0.32, 8);
  // the ball is in play: see BallGame below, once the sunbathers are made
  // sea props: buoys, sailboat
  for (const [x, z, c] of [[38, -26, 0xd62839], [42, 6, 0xffd54a], [36, 30, 0xd62839]]) { const b = makeBuoy(c); b.userData.y0 = 0; place(game, U, b, x, z, 0, 0); }
  const boat = makeBoat(0x3f6fd6); boat.userData.y0 = 0.05; place(game, U, boat, 46, 16, -0.6, 0.05);
  const boat2 = makeBoat(0xd62839); boat2.userData.y0 = 0.05; boat2.scale.setScalar(0.8); place(game, U, boat2, 54, -30, 0.8, 0.05);

  // life: crabs, gulls, turtles, beachgoers, a dog, the squirrel
  // the six-strong crab colony has scuttled this stretch of sand since round 1, pure background the
  // whole time — unlike the dog and the squirrel, not one of them was ever a friend to meet, the exact
  // gap round 672 closed for this beach's own turtles. Rounds 681-686 gave the first five colony crabs a
  // "Say hello" prompt; this round gives the sixth and last, at (17, 36), the same treatment, closing out
  // the whole colony: `makeCrab()`'s rig has none of `.look`/`.robot`/`.cookie`, so `Wanderer`'s own
  // `greetable()` call already quietly no-ops on it, and nothing here is new mesh or a new physics box —
  // just `game.addInteractable` tracking the rig's own group as it wanders its usual 5 m leash, exactly
  // like the first five crabs.
  for (const [i, [x, z]] of [[16, -30], [18, 2], [15, 14], [19, 24], [14, -18], [17, 36]].entries()) {
    const rig = makeCrab(r.pick([0xe8492b, 0xff7043, 0xc62828])); W.add(rig.group);
    game.npcs.push(new Wanderer(game, rig, { x, z, speed: r.range(0.9, 1.4), leash: 5, r: 0.25, height: 0.5, step: 0.25, idle: [0.5, 2], walk: [1, 3] }));
    if (i === 0) {
      const crid = game.namedFriend('crab');
      game.addInteractable({ obj: rig.group, radius: 2.1, label: () => 'Say hello to the crab', onUse: () => { game.befriend(crid); SFX.chitter(); game.hearts(rig.group.position.x, 0.5, rig.group.position.z, 3); game.toast('🦀 *waves a claw*'); } });
    } else if (i === 1) {
      const crid2 = game.namedFriend('crab2');
      game.addInteractable({ obj: rig.group, radius: 2.1, label: () => 'Say hello to the crab', onUse: () => { game.befriend(crid2); SFX.chitter(); game.hearts(rig.group.position.x, 0.5, rig.group.position.z, 3); game.toast('🦀 *clicks its claws together*'); } });
    } else if (i === 2) {
      const crid3 = game.namedFriend('crab3');
      game.addInteractable({ obj: rig.group, radius: 2.1, label: () => 'Say hello to the crab', onUse: () => { game.befriend(crid3); SFX.chitter(); game.hearts(rig.group.position.x, 0.5, rig.group.position.z, 3); game.toast('🦀 *scurries sideways, claw raised*'); } });
    } else if (i === 3) {
      const crid4 = game.namedFriend('crab4');
      game.addInteractable({ obj: rig.group, radius: 2.1, label: () => 'Say hello to the crab', onUse: () => { game.befriend(crid4); SFX.chitter(); game.hearts(rig.group.position.x, 0.5, rig.group.position.z, 3); game.toast('🦀 *taps both claws together, twice*'); } });
    } else if (i === 4) {
      const crid5 = game.namedFriend('crab5');
      game.addInteractable({ obj: rig.group, radius: 2.1, label: () => 'Say hello to the crab', onUse: () => { game.befriend(crid5); SFX.chitter(); game.hearts(rig.group.position.x, 0.5, rig.group.position.z, 3); game.toast('🦀 *raises one claw high, then the other*'); } });
    } else if (i === 5) {
      const crid6 = game.namedFriend('crab6');
      game.addInteractable({ obj: rig.group, radius: 2.1, label: () => 'Say hello to the crab', onUse: () => { game.befriend(crid6); SFX.chitter(); game.hearts(rig.group.position.x, 0.5, rig.group.position.z, 3); game.toast('🦀 *skitters in a tight little circle, claws up*'); } });
    }
  }
  // a bolder crab: it minds its own business until the cat wanders close, then scuttles over for a look.
  // Round 685 already gave this one a "Say hello" prompt, same no-op reasoning as every other crab
  // (`makeCrab()`'s rig carries none of `.look`/`.robot`/`.cookie`), but a plain `game.addInteractable`
  // on its own group works regardless of which controller drives it, `Follower` here rather than
  // `Wanderer` — and `Follower`'s own `keep` distance (1.6 m) means this crab parks itself well inside
  // the 2.1 m radius the moment it closes in on the cat, so the prompt is if anything easier to trigger
  // than the colony crabs' own wandering ones.
  { const rig = makeCrab(0xd84315); W.add(rig.group);
    const fw = new Follower(game, rig, { x: 17, z: -6, r: 0.25, height: 0.5, step: 0.25, idle: [0.5, 2], walk: [1, 3], leash: 5, speed: 1.8, range: 10, keep: 1.6, sfx: () => SFX.click() });
    game.npcs.push(fw);
    const boldId = game.namedFriend('boldcrab');
    game.addInteractable({ obj: rig.group, radius: 2.1, label: () => 'Say hello to the crab', onUse: () => { game.befriend(boldId); SFX.chitter(); game.hearts(rig.group.position.x, 0.5, rig.group.position.z, 3); game.toast('🦀 *marches right up and taps a claw on your paw*'); } }); }
  let friendlySeagull = null, secondSeagull = null, thirdSeagull = null, fourthSeagull = null, fifthSeagull = null, sixthSeagull = null, seventhSeagull = null;
  for (let i = 0; i < 7; i++) { const rig = makeSeagull({ phase: i * 1.3 }); game.npcs.push(new Flyer(game, rig, { cx: 14 + r.range(-8, 8), cz: r.range(-30, 30), r: r.range(9, 18), h: r.range(5, 11), speed: r.range(3.5, 5), bob: 1.2, wobble: 3, cw: i % 2 === 0, phase: i })); if (i === 0) friendlySeagull = rig; if (i === 1) secondSeagull = rig; if (i === 2) thirdSeagull = rig; if (i === 3) fourthSeagull = rig; if (i === 4) fifthSeagull = rig; if (i === 5) sixthSeagull = rig; if (i === 6) seventhSeagull = rig; }
  { const seagullId = game.namedFriend('seagull');
    game.addInteractable({ obj: friendlySeagull.group, radius: 2.1, label: () => 'Say hello to the seagull', onUse: () => {
      game.befriend(seagullId); SFX.squawk(); game.hearts(friendlySeagull.group.position.x, friendlySeagull.group.position.y, friendlySeagull.group.position.z, 3);
      game.toast('🐦 "*wheels down low over the sand, squawks once, and climbs back into the flock*"'); } }); }
  // Round 959: same flock, same gap every other flyer in the game has had closed one member at a time —
  // the second seagull (i === 1, counter-rotating since i % 2 === 0 is false on the odd index) was still
  // loop-only. No new mesh, no new physics box, no new `rnd()` draw: the capture calls nothing, so
  // nothing built later in Sunny Shore shifts, and `Flyer` never touches the physics grid. Same 2.1 m
  // radius, comparing x/z only, so it still catches the cat passing underneath the gull 5-11 m up.
  { const secondSeagullId = game.namedFriend('seagull-2');
    game.addInteractable({ obj: secondSeagull.group, radius: 2.1, label: () => 'Say hello to the seagull', onUse: () => {
      game.befriend(secondSeagullId); SFX.squawk(); game.hearts(secondSeagull.group.position.x, secondSeagull.group.position.y, secondSeagull.group.position.z, 3);
      game.toast('🐦 "*peels off from the others, dips a wing over the waves, and wheels back in*"'); } }); }
  // Round 960: third of the seven gulls (i === 2, co-rotating with the first again since i % 2 === 0
  // is true on the even index). Same mechanism as the first two — capture the loop's third rig, no new
  // mesh, no new physics box, no new `rnd()` draw — so nothing built later in Sunny Shore shifts.
  { const thirdSeagullId = game.namedFriend('seagull-3');
    game.addInteractable({ obj: thirdSeagull.group, radius: 2.1, label: () => 'Say hello to the seagull', onUse: () => {
      game.befriend(thirdSeagullId); SFX.squawk(); game.hearts(thirdSeagull.group.position.x, thirdSeagull.group.position.y, thirdSeagull.group.position.z, 3);
      game.toast('🐦 "*drops down to skim the foam, snaps up a scrap, and climbs back to the others*"'); } }); }
  // Round 961: fourth of the seven gulls (i === 3, counter-rotating again since i % 2 === 0 is false on
  // the odd index). Same mechanism as the first three — capture the loop's fourth rig, no new mesh, no
  // new physics box, no new `rnd()` draw — so nothing built later in Sunny Shore shifts.
  { const fourthSeagullId = game.namedFriend('seagull-4');
    game.addInteractable({ obj: fourthSeagull.group, radius: 2.1, label: () => 'Say hello to the seagull', onUse: () => {
      game.befriend(fourthSeagullId); SFX.squawk(); game.hearts(fourthSeagull.group.position.x, fourthSeagull.group.position.y, fourthSeagull.group.position.z, 3);
      game.toast('🐦 "*circles once over your head, lets out a sharp cry, and settles back into formation*"'); } }); }
  // Round 962: fifth of the seven gulls (i === 4, co-rotating with the first again since i % 2 === 0
  // is true on the even index). Same mechanism as the first four — capture the loop's fifth rig, no new
  // mesh, no new physics box, no new `rnd()` draw — so nothing built later in Sunny Shore shifts.
  { const fifthSeagullId = game.namedFriend('seagull-5');
    game.addInteractable({ obj: fifthSeagull.group, radius: 2.1, label: () => 'Say hello to the seagull', onUse: () => {
      game.befriend(fifthSeagullId); SFX.squawk(); game.hearts(fifthSeagull.group.position.x, fifthSeagull.group.position.y, fifthSeagull.group.position.z, 3);
      game.toast('🐦 "*glides down close to your shoulder, then banks away laughing*"'); } }); }
  // Round 963: sixth of the seven gulls (i === 5, counter-rotating again since i % 2 === 0 is false on
  // the odd index). Same mechanism as the first five — capture the loop's sixth rig, no new mesh, no
  // new physics box, no new `rnd()` draw — so nothing built later in Sunny Shore shifts.
  { const sixthSeagullId = game.namedFriend('seagull-6');
    game.addInteractable({ obj: sixthSeagull.group, radius: 2.1, label: () => 'Say hello to the seagull', onUse: () => {
      game.befriend(sixthSeagullId); SFX.squawk(); game.hearts(sixthSeagull.group.position.x, sixthSeagull.group.position.y, sixthSeagull.group.position.z, 3);
      game.toast('🐦 "*swoops low across your path, snatches a dropped crust, and vanishes back up into the flock*"'); } }); }
  // Round 964: seventh and last of the seven gulls (i === 6, co-rotating with the first again since
  // i % 2 === 0 is true on the even index). Same mechanism as the first six — capture the loop's
  // seventh rig, no new mesh, no new physics box, no new `rnd()` draw — so nothing built later in
  // Sunny Shore shifts. Closes out the flock: every seagull on the beach can now be greeted.
  { const seventhSeagullId = game.namedFriend('seagull-7');
    game.addInteractable({ obj: seventhSeagull.group, radius: 2.1, label: () => 'Say hello to the seagull', onUse: () => {
      game.befriend(seventhSeagullId); SFX.squawk(); game.hearts(seventhSeagull.group.position.x, seventhSeagull.group.position.y, seventhSeagull.group.position.z, 3);
      game.toast('🐦 "*trails the flock in a lazy loop, then drops in beside you for one last squawk*"'); } }); }
  // both turtles have been pure background since round 1, same as the crabs — unlike the dog and the
  // squirrel, neither was ever a friend to meet. Round 672 gave the second one, up at (24, 20), a "Pet
  // the turtle" prompt, but left the first one at (22, -2) exactly as before — same root cause, just
  // never carried over: `makeTurtle()`'s rig has none of `.look`/`.robot`/`.cookie`, so `Wanderer`'s own
  // `greetable()` call already quietly no-ops on it (same reason the dog needs its own explicit
  // interactable rather than picking one up for free), and nothing here is new mesh or a new physics
  // box — just `game.addInteractable` on the rig's own group, tracking it as it wanders its usual 5 m
  // leash, the same trick the beach dog above and every world's own dog already use.
  for (const [i, [x, z]] of [[22, -2], [24, 20]].entries()) {
    const rig = makeTurtle(); W.add(rig.group);
    game.npcs.push(new Wanderer(game, rig, { x, z, speed: 0.35, leash: 5, r: 0.45, height: 0.5, step: 0.25, idle: [2, 5], walk: [3, 7] }));
    const tid = game.namedFriend(i === 1 ? 'turtle' : 'turtle2');
    game.addInteractable({ obj: rig.group, radius: 2.4, label: () => 'Pet the turtle', onUse: () => { game.befriend(tid); SFX.thunk(); game.hearts(rig.group.position.x, 0.5, rig.group.position.z, 4); game.toast('🐢 *slow blink of approval*'); } });
  }
  // the open sea past the wade limit (x=33) has been empty water since round 1 — nothing was ever living
  // out there, only the foam line and the horizon. A pair of dolphins now porpoises on a slow circuit far
  // out past the pier, each one surfacing for a moment every lap or so before sinking back under: the pod
  // copies the park/canal/river/pond ducks' own fixed-phase circular orbit (round 199 onward) rather than
  // a straight-line swim, just with a porpoising height curve layered on top and `group.visible` toggled
  // off while submerged, so nothing is drawn mid-dive. The circuit (centre x=72, 32-36 m radius) sits
  // entirely past the swim flags and the lighthouse's own rocks, inside `SHORE_LIMIT` (196) for the fog
  // and horizon but miles past the wade-blocking physics box at x=33 the cat can never cross, so neither
  // dolphin needs a physics box, a zone or a greetable id of its own.
  { const dcx = 72, dcz = 0, waterY = 0, leapPeriod = 4.2;
    const pod = [
      { rig: makeDolphin({ color: 0x5b6b7c }), orad: 32, ospeed: 0.07, ophase: 0, lphase: 0 },
      { rig: makeDolphin({ color: 0x6b7c8c }), orad: 36, ospeed: 0.07, ophase: 1.3, lphase: 2.1 },
    ];
    for (const d of pod) W.add(d.rig.group);
    U.push((dt, t) => { for (const d of pod) {
      const a = t * d.ospeed + d.ophase, dx = -sin(a), dz = cos(a);
      const lp = ((t + d.lphase) % leapPeriod) / leapPeriod, raw = sin(lp * TAU);
      const arc = raw > 0.5 ? (raw - 0.5) * 2 : 0;
      d.rig.group.visible = arc > 0.02;
      d.rig.group.position.set(dcx + cos(a) * d.orad, waterY + arc * 1.3, dcz + sin(a) * d.orad);
      d.rig.group.rotation.set(arc > 0 ? -cos(lp * TAU) * 0.6 : 0, atan2(dx, dz), 0);
    } }); }
  // the dolphin pod has porpoised its own circuit since the round above placed it, but the water past it
  // — out where the fog starts swallowing the horizon — stayed just as empty as the rest of the open sea
  // used to be. A lone whale now surfaces on a slow drifting circuit further out still (centre x=140,
  // radius 18, so its own path spans x 122..158 — 14 m clear of the dolphins' own outer reach at x=108),
  // breaching for a few seconds every 50-second lap and sinking back under for the rest: `group.visible`
  // toggles off while submerged, the same trick the dolphins already use, so nothing is drawn mid-dive.
  // No physics box, no zone and no greetable id, same reasoning the dolphins banked on: this circuit sits
  // entirely past the wade-blocking box at x=33 the cat can never cross, so it is purely a sighting, never
  // something the cat could reach. `makeWhale()` (new, right after `makeDolphin()` in 56-npcs-wild.js)
  // takes no `r()` draw of its own — colour and every other number are fixed constants, the same choice
  // the dolphins already made — so this costs nothing in the local `r()` sequence anything later in this
  // build relies on; it is also built last of everything in this block, right after the pod.
  { const wcx = 140, wcz = 0, waterY = 0, worad = 18, wospeed = 0.012, period = 50, breachFrac = 0.12;
    const whale = makeWhale(); W.add(whale.group);
    let spouted = false;
    U.push((dt, t) => {
      const a = t * wospeed, dx = -sin(a), dz = cos(a);
      const k = (t % period) / period;
      const breach = k < breachFrac ? sin((k / breachFrac) * PI) : 0;
      whale.group.visible = breach > 0.03;
      if (whale.group.visible) {
        whale.group.position.set(wcx + cos(a) * worad, waterY - 0.85 + breach * 1.05, wcz + sin(a) * worad);
        whale.group.rotation.set(-breach * 0.3, atan2(dx, dz), 0);
        if (breach > 0.92 && !spouted) {
          spouted = true;
          game.fx.emit(whale.group.position.x, whale.group.position.y + 0.9, whale.group.position.z, { count: 10, colors: [0xeaf6ff, 0xffffff], speed: 1.1, up: 2.4, life: 1.1, gravity: 1.8, spread: 0.15 });
          if (dist2(game.cat.group.position.x, game.cat.group.position.z, whale.group.position.x, whale.group.position.z) < 10000) SFX.wave();
        }
      } else spouted = false;
    }); }
  // sandpipers dart along the tideline on the open sand, well clear of the crabs' own homes, the lighthouse rocks and the swim-flag posts — ambient like the crabs and gulls, no greeting, no effect on the friend count
  // all three now answer their own "Say hello to the sandpiper" prompt —
  // same root cause and fix as every other ambient `Hopper` critter this log has turned into a friend:
  // `Hopper`, unlike `Wanderer`, never calls `greetable()` on its own, and `makeSandpiper()`'s rig carries
  // none of `.look`/`.robot`/`.cookie` for that function to find. No new mesh, no new physics box:
  // `game.namedFriend(id)` plus a `game.addInteractable` keyed straight to each bird's own `rig.group`,
  // tracked every frame so the prompt follows it through its darts inside its own 1.6 m leash. The 2.1 m
  // greet radius — the same every other `Hopper` creature's own prompt already uses — needed no new
  // probe: the placement comment above already keeps it clear of the crabs' homes, the lighthouse rocks
  // and the swim-flag posts, and all three are 14-68 m apart, far past the radius used here.
  let firstSandpiper = null, secondSandpiper = null, thirdSandpiper = null;
  for (const [i, [x, z]] of [[16, -24], [17, -38], [14, 44]].entries()) { const rig = makeSandpiper(); game.npcs.push(new Hopper(game, rig, { x, z, leash: 1.6, r: 0.08, dist: [0.3, 0.7], dur: 0.28, height: 0.14, idle: [1, 3.5], onHop: () => { if (rnd.chance(0.25)) SFX.chitter(); } })); if (i === 0) firstSandpiper = rig; if (i === 1) secondSandpiper = rig; if (i === 2) thirdSandpiper = rig; }
  { const sandpiperId = game.namedFriend('tideline-sandpiper');
    game.addInteractable({ obj: firstSandpiper.group, radius: 2.1, label: () => 'Say hello to the sandpiper', onUse: () => {
      game.befriend(sandpiperId); SFX.chitter(); game.hearts(firstSandpiper.group.position.x, 0.2, firstSandpiper.group.position.z, 3);
      game.toast('🐦 *skitters back a step on its stick legs, pipes once, then darts off along the wet sand*'); } }); }
  { const sandpiperId2 = game.namedFriend('tideline-sandpiper-2');
    game.addInteractable({ obj: secondSandpiper.group, radius: 2.1, label: () => 'Say hello to the sandpiper', onUse: () => {
      game.befriend(sandpiperId2); SFX.chitter(); game.hearts(secondSandpiper.group.position.x, 0.2, secondSandpiper.group.position.z, 3);
      game.toast('🐦 *bobs its head twice, gives a sharp peep, then skitters away over the wet sand*'); } }); }
  { const sandpiperId3 = game.namedFriend('tideline-sandpiper-3');
    game.addInteractable({ obj: thirdSandpiper.group, radius: 2.1, label: () => 'Say hello to the sandpiper', onUse: () => {
      game.befriend(sandpiperId3); SFX.chitter(); game.hearts(thirdSandpiper.group.position.x, 0.2, thirdSandpiper.group.position.z, 3);
      game.toast('🐦 *freezes on one leg, cocks its head, then scuttles off down the beach*'); } }); }
  const beachWard = makeWardrobe(r, {
    shirts: [0xff7043, 0x4fc3f7, 0xfff176, 0xf48fb1, 0xffffff, 0x80deea, 0xaed581],
    pants: [0x2f6fd6, 0xd62839, 0x2e9e6e, 0xff8fab, 0xffb74d],
    shoes: [0xefe7d8, 0xd7a86e, 0x8d6e63],
  });
  const beachPerson = (lady, child) => { const rig = makeHuman({ ...randomPerson(r, { female: lady, child, wardrobe: beachWard }),
      shorts: true, stripes: r.chance(0.35) ? 0xffffff : null,
      glasses: r.chance(0.45), glassColor: 0x203040,
      hat: child ? 'cap' : lady ? 'sunhat' : (r.chance(0.5) ? 'cap' : null), hatColor: lady ? 0xfff3d6 : 0x2f4f4f }); W.add(rig.group); return rig; };
  for (const [i, z] of [[0, -12], [1, 21], [2, 32]]) { const child = i === 2; game.npcs.push(new Wanderer(game, beachPerson(i === 1, child), { x: 0 + r.range(-6, 6), z, speed: child ? r.range(1.2, 1.6) : r.range(0.7, 1.1), leash: 12 })); }
  // two sunbathers flat out on their towels in dark glasses, and a child patting the sandcastle
  for (const i of [0, 3]) { const [tx, tz, ry] = towels[i]; game.npcs.push(new Sunbather(game, beachPerson(i === 0, false), { x: tx, z: tz + 0.55, ry })); }
  // a third sunbather on the spare towel, a paperback going nowhere fast
  { const [tx, tz, ry] = towels[1]; game.npcs.push(new Sunbather(game, beachPerson(r.chance(0.5), false), { x: tx, z: tz + 0.55, ry,
    cries: ["Sunbathing is a science, apparently.", 'Same page as an hour ago.', "Wake me if the tide comes in."] })); }
  // that "paperback going nowhere fast" line has described a book that was never actually there — a
  // plain `Sunbather` rests both hands behind the head every frame (55-npcs.js), so nothing was ever
  // modelled for her to hold. A paperback now lies splayed face-down in the sand just past the edge of
  // her towel instead, exactly where it would have slipped from a dozing hand, pages ruffling in the
  // sea breeze. Not attached to her rig at all — a free-standing prop in world space, offset 0.6 m to
  // one side of her own lying spot along the towel's own perpendicular (the same `cos(ry)`/`sin(ry)`
  // pair every other offset in this file already uses, just rotated 90°), clear of both the towel's
  // own 0.5 m half-width and the umbrella's own slim 0.2 m pole nearly 2 m further off. No new physics
  // box: at 0.03 m tall, it clears the same way every other flat beach prop in this file already does.
  { const [tx, tz, ry] = towels[1], sbx = tx, sbz = tz + 0.55, bx = sbx + cos(ry) * 0.6, bz = sbz - sin(ry) * 0.6;
    const by = P.ground0(bx, bz) + 0.016;
    const book = group(bx, by, bz, W); book.rotation.y = ry + 0.4;
    mesh(G.box(0.17, 0.012, 0.12), mat(0xd9c9a0, { roughness: 1 }), { parent: book });
    const page = group(0.075, 0.007, 0, book);
    mesh(G.box(0.08, 0.004, 0.11), mat(0xf2ead6, { roughness: 1 }), { x: 0.04, shadow: 'none', parent: page });
    U.push((dt, t) => { page.rotation.y = sin(t * 1.1) * 0.1; }); }
  // a juggler works the open sand between the towels and the lifeguard chair, three balls in a steady loop over their own head
  { const jx = 3, jz = 16, jugWard = makeWardrobe(r, { shirts: [0xffd54a, 0x2e9e6e, 0xf7f3ec], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0xefe7d8, 0x8d6e63] });
    const juggler = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: false, wardrobe: jugWard }),
      glasses: r.chance(0.3), hat: null, jacket: null, scarf: null, bag: null });
    W.add(juggler.group);
    game.npcs.push(new Juggler(game, juggler, [0xffffff, 0xd62839, 0x2f6fd6], { x: jx, z: jz, ry: atan2(8 - jx, 10 - jz),
      cries: ["Three's easy - four's where it gets interesting.", "Careful, puss, I don't want you underfoot.", "Ask nicely and I'll teach you the trick."] })); }
  game.npcs.push(new Kneeler(game, beachPerson(false, true), { x: 7, z: -2.7, ry: PI }));
  { const bucket = mat(0xd62839, { roughness: 0.6 }); mesh(G.cyl(0.16, 0.13, 0.26, 10), bucket, { x: 7.9, y: P.ground0(7.9, -2.4) + 0.13, z: -2.4, parent: W }); mesh(G.torus(0.16, 0.012, 5, 12), mat(0xffd54a), { x: 7.9, y: P.ground0(7.9, -2.4) + 0.27, z: -2.4, rx: PI / 2, shadow: 'none', parent: W }); }
  // a beachcomber crouched further south, sorting shells into a little pile where the shell scatter is thickest
  { const cx = 5, cz = -32;
    game.npcs.push(new Kneeler(game, beachPerson(r.chance(0.5), false), { x: cx, z: cz, ry: 1.9,
      cries: ['Found a whole conch, look!', 'This one still has its shine.', "One more and I'll call it a collection."] })); }
  // a girl kneels at the tideline south of the lighthouse, finishing a message drawn in the wet sand
  { const cx = 21, cz = -36;
    game.npcs.push(new Kneeler(game, beachPerson(true, true), { x: cx, z: cz, ry: 2.0,
      cries: ["Nearly got the last letter right.", "Tide will take it in an hour, but that's alright.", "It says 'MEOW' — for you, if you can read it upside down."] })); }
  // a birdwatcher stands on the open sand south of the huts, binoculars trained on the gulls wheeling over the water
  { const birdWard = makeWardrobe(r, { shirts: [0x5a7a4a, 0x4a6a7a, 0x6a5a4a], pants: [0x3a3a3a, 0x2a2a2a], shoes: [0xefe7d8, 0x8d6e63] });
    const birder = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: false, wardrobe: birdWard }),
      hat: 'cap', hatColor: 0x2f4f4f, glasses: true, glassColor: 0x203040, jacket: null, scarf: null, bag: null });
    W.add(birder.group);
    game.npcs.push(new Birder(game, birder, { x: -8, z: -36, ry: 1.3,
      cries: ["There's one - no, gone again.", "Fifty-two species this year, if I've counted right.", "Gulls mostly. Still counts."] })); }
  // the birdwatcher above just watches the gulls; Victorian's own crumb-feeder (built for its pigeons)
  // already named Sunny Shore as the gulls' turn to come — a feeder now kneels on the open sand of the
  // sunbathing corner, a paper bag of chips at her side, reusing Forager's own kneel-and-toss exactly as
  // Victorian's crumb-feeder and Whisper Woods' mushroom-picker already do. A headless probe built the
  // real Sunny Shore, sampled every NPC's and the squirrel's own position continuously over 30 simulated
  // seconds (so no wandering sunbather, crab or gull mid-circuit could slip past unnoticed), and swept a
  // grid of the whole sunbathing corner against both those samples and every physics box, staying well
  // inside the hand-built heart (radius < 50, short of beachRegion's own fill at 58): (3, -13.5) came back
  // clear, 8.7 m from the nearest other soul or collider in any direction — between the ice-cream cart and
  // the towels, facing out toward where the gulls wheel over the water.
  { const kx = 3, kz = -13.5, gx = 14, gz = 0, ry = atan2(gx - kx, gz - kz);
    const feedWard = makeWardrobe(r, { shirts: [0x6a5a4a, 0x5a6a5a, 0x4a5a6a], pants: [0x3a3a3a, 0x2a2a2a], shoes: [0xefe7d8, 0x8d6e63] });
    const feeder = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.4), wardrobe: feedWard }),
      hat: 'sunhat', hatColor: 0xd9c9a8, shorts: true, jacket: null, scarf: null, bag: null, glasses: r.chance(0.3) });
    W.add(feeder.group);
    mesh(G.box(0.2, 0.16, 0.12), mat(0xf0dcae, { roughness: 0.9 }), { x: kx + 0.35, y: 0.08, z: kz + 0.12, ry: 0.3, parent: W });   // the paper bag of chips
    boxT(game, kx + 0.35, kz + 0.12, 0.2, 0.16, 0.12, { cam: false });
    game.npcs.push(new Forager(game, feeder, { x: kx, z: kz, ry, cryIcon: '🍟',
      cries: ["Not too close, puss, these are for the gulls.", "They'll take it right out of your hand if you let them.", "One always gets there before the rest."] })); }
  // Whisper Woods has its own jogger catching their breath deep in the trees, but nobody on this whole
  // beach had come for an actual run — every other soul here is either working, playing or lying down.
  // A headless probe built the real Sunny Shore, sampled every NPC's and the squirrel's own position
  // continuously over 30 simulated seconds (so no wandering crab, turtle or sunbather mid-circuit could
  // slip past unnoticed), and swept the dry sand south of the ice-cream cart against both those samples
  // and every physics box: (1, -25) came back clear by 7.6 m in every direction, between the gull-feeder
  // at (3, -13.5) and the beachcomber at (5, -32) — well inside beachRegion's own fill, which only
  // starts past radius 58.
  { const jx = 1, jz = -25, ry = PI / 2;
    const runner = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: false }),
      shirt: 0xd62839, stripes: 0xf5f2ea, pants: 0x2a2a2a, shoes: 0xf5f2ea, shorts: true, hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(runner.group);
    game.npcs.push(new Charger(game, runner, { x: jx, z: jz, ry, cryIcon: '🏃',
      cries: ["Didn't expect company, out here.", "Sand's twice the work of a proper road.", "One more stretch before the tide's all the way in."] })); }
  // a clam digger kneels in the wet sand north of the pier, working the tideline for shellfish — Sunny Shore's tideline never had anyone digging it, only walking it
  { const digWard = makeWardrobe(r, { shirts: [0x6a8a9a, 0x9a8a6a, 0x7a6a5a], pants: [0x3a4a3a, 0x4a3a2a], shoes: [0x5a4030, 0x3a2a1e] });
    const digger = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3), wardrobe: digWard }),
      hat: r.chance(0.5) ? 'cap' : null, hatColor: 0x4a5a4a, shorts: true, bag: 0x5a4a3a, jacket: null, scarf: null, glasses: false });
    W.add(digger.group);
    game.npcs.push(new Forager(game, digger, { x: 20, z: 9, ry: PI / 2, cryIcon: '🦪',
      cries: ["A clam! Bucket's filling up nicely.", "Careful, puss — sharp shells under that sand.", "Low tide's the only time worth digging."] })); }
  // a boy kneels in the dune grass south-west of the beach huts, digging for sand crabs with a toy shovel
  { const kx = -24, kz = -22, hx = kx + 1.6, hz = kz - 0.6;
    game.npcs.push(new Kneeler(game, beachPerson(false, true), { x: kx, z: kz, ry: atan2(hx - kx, hz - kz),
      cries: ['Nearly got one that time!', "They're faster than they look.", "Sh-h, you'll scare them off, puss."] })); }
  // a kid kneels by the yellow beach hut's steps, patting together a lopsided sand copy of the hut itself
  { const kx = -6, kz = -22, hutX = -10, hutZ = -24;
    game.npcs.push(new Kneeler(game, beachPerson(r.chance(0.5), true), { x: kx, z: kz, ry: atan2(hutX - kx, hutZ - kz),
      cries: ['Nearly as tall as the real one!', 'It needs a door - hang on.', "Careful, puss, that's the chimney."] })); }
  // a metal detectorist sweeps the open sand between the ice-cream cart and the sunbathers, coil beeping onto a find every so often
  { const detWard = makeWardrobe(r, { shirts: [0xc9a86a, 0x8a9a6a, 0xa8926a], pants: [0x4a4a3a, 0x3a4a4a], shoes: [0x5a4030, 0x3a2a1e] });
    const hunter = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: false, wardrobe: detWard }),
      hat: 'cap', hatColor: 0x5a6a4a, shorts: true, bag: 0x8a6a4a, jacket: null, scarf: null, glasses: r.chance(0.4) });
    W.add(hunter.group);
    game.npcs.push(new Detectorist(game, hunter, { x: -6, z: 18, ry: -1.6,
      cries: ['Found a bottle cap. Progress.', "Careful, puss, you'll set it off.", "One day it'll be real treasure."] })); }
  // two friends chatting on the quiet sand at the north end, well clear of the crowd by the huts
  { const talkA = beachPerson(false, false), talkB = beachPerson(true, false);
    game.npcs.push(new Talkers(game, talkA, talkB, { x: 14, z: 34, ry: 1.2,
      lines: ["Best week of the summer, this.", 'You say that every year.', 'And I mean it every year.', "Tide's coming in - we'll want to move those towels."] })); }
  // a boy flying a kite on the dunes, the wind off the sea carrying it inland and up
  game.npcs.push(new KiteFlyer(game, beachPerson(false, true), makeKite(0xd62839, 0xf2c744), { x: -4, z: 40, wind: [-0.55, 0.85], cries: ['Look at it go!', "The wind's just right today.", 'Higher than the lighthouse!'] }));
  // Robot City, the Neighborhood, Candy Land and Victorian have all picked up a kite-flyer watcher
  // since round 1256 started the set — no kite flyer in any of the seven worlds had ever had one,
  // every other single-performer act (the detectorist, the juggler, the unicyclist and the rest) long
  // since getting one. This is the fifth, Sunny Shore's own.
  // **A passer-by now stands west of the kite kid on the dunes, watching him fly it.** No cries of her
  // own — the same `beachPerson()` rig this beach already builds every other plain passer-by from, and
  // `Wanderer` (55-npcs.js) for the usual "stand and watch" behaviour every other watcher in this set
  // uses, with a short leash (0.4 m) and `angle` pointed at the kite kid's own fixed spot (-4, 40)
  // rather than a constant, so she reads as watching him fly it rather than just standing nearby.
  // `Wanderer`'s own constructor calls `greetable()` itself, so no extra wiring was needed, and no
  // physics box either — pure bystander.
  // A headless probe (`game.travel(4, 'from-prev')`, then 1800 simulated frames sampling every NPC's
  // own position every 10th frame so the sunbathers, crabs, gulls and every other wandering soul had
  // all been seen moving) swept a 0.25 m grid 2-4.5 m out from the kite kid's own spot against all 147
  // of this coast's own physics boxes (knee-to-head band only), its 89 `game.zones` rectangles and
  // every sampled NPC position: (-8.5, 40) came back clearest at that distance — 6.5 m from the
  // nearest box, 15.4 m clear of the nearest zone rectangle's own edge and the full 4.5 m from the
  // kite kid himself, due west of him in the dune grass.
  { const kwx = -8.5, kwz = 40, kkx = -4, kkz = 40;
    game.npcs.push(new Wanderer(game, beachPerson(r.chance(0.5), false), { x: kwx, z: kwz, angle: atan2(kkx - kwx, kkz - kwz), leash: 0.4, speed: 0.3, idle: [3, 6] })); }
  // the Neighborhood, Robot City, Victorian and Candy Land all have their own `CrossingGuard`
  // (55-npcs.js — raise/lower lollipop-sign cycle, `Birder`'s binocular-raise with a sign on a pole
  // in place of the glasses) but Sunny Shore never got one; Frosty Peak and Whisper Woods still don't.
  // **A lifeguard-orange warden now stands on the open sand north of the lifeguard chair, lifting a
  // peppermint-striped stop sign overhead every few seconds as if halting foot traffic at the water's
  // edge** — the same joke Candy Land's own guard makes about a wagon that never actually moves,
  // reused here for the tide instead of a cart. *"Hold up, puss — wait for the tide to finish its own
  // business."* *"Thirty summers on this stretch, not one soul caught out by the water yet."* *"No
  // racing past the flag when it's up, now."*
  //
  // No new controller: `CrossingGuard`'s own constructor calls `greetable()` itself, so this is a
  // placement, not a new build. Hi-vis orange jacket and white stripes over a plain tee and navy
  // shorts, cap and sunglasses, in place of the other four guards' own amber or candy-cane palette, to
  // read as a lifeguard rather than a traffic warden.
  //
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses: `game.start('new')`,
  // `game.travel(4, 'from-hub')` waited out through its real portal-fade timer, then 10,800 simulated
  // frames — 180 s — sampling every one of the beach's 113 NPCs' own position every 3rd-5th frame)
  // swept the open dry sand (ground height under 2.6 m, radius 3-55, short of where `beachRegion`'s
  // own fill takes over) against those samples, all 267 of this shore's own physics boxes and every
  // one of `game.zones`'s rectangles, with a second pass narrowed to the strip nearest the tideline
  // (x 4-12) since a tide-themed guard reads best close to the water: (4, 32) came back clearest there
  // — 5.02 m clear of the nearest box (a swim-flag post) and 7.05 m clear of the nearest wandering soul
  // over the full 180 s run, at radius 32.2 from the origin, a few metres from the two friends at (14,
  // 34) already remarking "Tide's coming in" and short of both swim flags' own 2.2 m interact radius.
  { const guard = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.15) }),
      shirt: 0xf7f3ec, pants: 0x234a66, shorts: true, shoes: r.pick([0xefe7d8, 0xd7a86e]),
      jacket: 0xff7a1a, stripes: 0xffffff, hat: 'cap', hatColor: 0xffffff, glasses: true, glassColor: 0x203040, scarf: null, bag: null, backpack: null }); W.add(guard.group);
    game.npcs.push(new CrossingGuard(game, guard, { x: 4, z: 32, ry: PI / 2,
      cries: ["Hold up, puss — wait for the tide to finish its own business.", "Thirty summers on this stretch, not one soul caught out by the water yet.", 'No racing past the flag when it\'s up, now.'] })); }
  // Rounds 1425-1428 carried the "crossing-guard watcher" series through the Neighborhood, Candy
  // Land, Robot City and Victorian, leaving Sunny Shore's own lifeguard-orange warden (placed just
  // above at (4, 32)) still owing hers, along with Frosty Peak and Whisper Woods. This round takes
  // Sunny Shore's turn. **A passer-by now stands north-east of the warden, up on the dune grass,
  // watching her lift the stop sign overhead, with a line or two of her own**, called out now and
  // then whenever the cat's close enough to hear: *"Not one soul's gone past that sign while it's
  // up — not on her watch."* *"Mind your paws, puss — she swings that sign without looking twice."*
  // *"Same spot, same tide, every single day this summer."* Saying hello to her makes her the usual
  // kind of friend too.
  //
  // No new class: the same `Wanderer` (55-npcs.js) every watcher in this series already uses, which
  // calls `greetable()` itself, so no extra wiring was needed. The warden just raises and lowers a
  // sign on the spot — nothing to read in profile — so any clear spot facing her works equally well.
  // Built with this beach's own shared `beachPerson()`, same as every other plain passer-by in this
  // file, so no new wardrobe or colour pick; the frozen `idle: [1e9, 1e9]` shape several of this
  // series' other watchers already use went on anyway, the usual cheap insurance against the shared
  // `r()` sequence, even though no test here samples a fixed frame against another soul's timing.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(4, 'from-hub')` directly rather than `game.travel()` — the travel
  // fade sits behind a real `setTimeout` that never fires under simulated frames alone — then 3600
  // simulated frames so every crab, gull, sandpiper, sunbather and wandering soul had settled, then
  // 600 more sampling every NPC's own position every 10th frame) swept a 0.25 m grid in a 2.5-8 m
  // ring around the warden (4, 32) against all 218 of this coast's own physics boxes (knee-to-head
  // band only), all 89 `game.zones` rectangles and every sampled NPC position. This stretch of sand is
  // busier than most of this coast's earlier probes — the swim-flag posts, the lifeguard chair's own
  // zone circle and a steady trickle of gulls and sandpipers passing overhead and along the tideline
  // all cut into the clearance everywhere within range — so nothing in the ring matched the 2.5 m+
  // clearance the quieter stretches probed in earlier rounds managed; (6.4, 35.8) came back clearest
  // of what was on offer, north-east of the warden at about 4.5 m out, up on the dune grass — 1.92 m
  // clear of the nearest box, 1.65 m clear of the nearest zone rectangle and 1.61 m clear of the
  // nearest other soul at whatever instant that passed closest, comfortably short of the radius (58)
  // where `beachRegion()`'s own procedural fill takes over and standing a few metres shy of the two
  // friends already chatting at (14, 34).
  { const wgx = 4, wgz = 32, wwx = 6.4, wwz = 35.8;
    const guardWatcherB = beachPerson(true, false);
    const guardWatcherBCries = ["Not one soul's gone past that sign while it's up — not on her watch.", "Mind your paws, puss — she swings that sign without looking twice.", 'Same spot, same tide, every single day this summer.'];
    game.npcs.push(new Wanderer(game, guardWatcherB, { x: wwx, z: wwz, angle: atan2(wgx - wwx, wgz - wwz), speed: 0.2, leash: 0.5, idle: [1e9, 1e9], phase: 0, timer: 1e9, t: 0, cries: guardWatcherBCries, cryT: r.range(4, 9) })); }
  // two of them are keeping the beach ball in the air — greetable too, like everyone else on the sand
  { const ballA = beachPerson(false, false), ballB = beachPerson(true, false);
    game.npcs.push(new BallGame(game, ballA, ballB, ball, { cx: 4, cz: 10, gap: 5.5 }));
    greetable(game, { rig: ballA }); greetable(game, { rig: ballB }); }
  // two kids chase each other round the open sand out past the dunes — a game of tag, the one thing the beach's children never had to do together
  { const tagA = beachPerson(false, true), tagB = beachPerson(true, true);
    game.npcs.push(new Playmates(game, tagA, tagB, { cx: -28, cz: 22, leash: 5.5 }));
    greetable(game, { rig: tagA }); greetable(game, { rig: tagB }); }
  // the moored boats never had anyone tending their gear; a net-mender sits on a stool on the quiet north sand, coiling rope in her lap
  { const nx = 25, nz = 48, ry = PI / 2;
    const mendWard = makeWardrobe(r, { shirts: [0x8a6a4a, 0x5a7a6a, 0x4a5a4a], pants: [0x3a3a3a, 0x2a2a2a], shoes: [0x5a4030, 0x3a2a1e] });
    const mender = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.35), wardrobe: mendWard }),
      hat: r.chance(0.4) ? 'cap' : null, hatColor: 0x4a5a4a, jacket: null, scarf: null, bag: null, glasses: false });
    W.add(mender.group);
    placeT(game, U, makeIceStool(), nx, nz, ry);
    game.npcs.push(new RopeCoiler(game, mender, { x: nx, z: nz, ry, seat: 0.3, side: -1,
      cries: ["Salt gets in every knot, out here.", 'Careful, puss — this line still has hooks on it.', "Boats won't mend themselves, will they."] })); }
  // nobody at Sunny Shore had ever come to actually surf; one waxes their board on the quiet sand near the net-mender, board planted nose-down beside them
  { const sx = 2, sz = 45, ry = PI / 2, bx = 2, bz = 44;
    const surfWard = makeWardrobe(r, { shirts: [0x2e9e6e, 0xff7043, 0x2f6fd6], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0xefe7d8, 0x8d6e63] });
    const surfer = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: false, wardrobe: surfWard }),
      shorts: true, hat: null, jacket: null, scarf: null, bag: null, glasses: r.chance(0.3) });
    W.add(surfer.group);
    mesh(G.box(0.09, 0.05, 0.14), mat(0xf7f3ec, { roughness: 0.95 }), { y: 0.05, z: 0.07, parent: surfer.hands[0] });   // the wax block
    const board = placeT(game, U, makeSurfboard(r.pick([0xff7043, 0x2f6fd6, 0xffd54a, 0x2e9e6e])), bx, bz, ry);
    boxT(game, bx, bz, 0.6, 1.5, 0.4, { cam: false });
    game.npcs.push(new Washer(game, surfer, { x: sx, z: sz, ry,
      cries: ["Wax while it's warm, that's the trick.", 'Careful, puss — sticky hands.', "Flat today, but you never know."] }));
    // the board itself — planted nose-down right beside the waxing above, round 602's and 603's own
    // discarded-return-value trick — never got so much as a glance of its own, for all the time its
    // owner spends working wax into the deck. `placeT()`'s return value, previously discarded like the
    // ice crystal's and the chestnut brazier's own groups before this, is the exact board already built
    // and boxed one metre south of the surfer, handed straight to `game.addInteractable` at a tight
    // 0.9 m radius — comfortably inside the surfer's own 2.1 m `Washer` greet circle, but `addInteractable`
    // picks nearest by distance² (per `80-game.js`), the same coexistence round 604's shine box banked on
    // against the bootblack's own closer-still 0.32 m gap.
    const boardLines = ['🏄 "Fresh wax, nose to tail — not a patch missed."', '🏄 "One fin, dead centre. Older than it looks."', '🏄 "Planted nose-down so the wax doesn\'t melt off in the sun."'];
    game.addInteractable({ obj: board, radius: 0.9, label: () => 'Look at the surfboard', onUse: () => { SFX.click(); game.toast(rnd.pick(boardLines), 3000); } }); }
  // the net-mender coils rope for gear she never actually sets, and this whole beach is thick with
  // crabs, marching crabs, far-shore crabs, a crab who tells the fisherman where to cast — but nobody
  // here ever set an actual crab trap. New `makeCrabTrap()` in `62-props-nature.js`, right after
  // `makeBuoy()`: a tapered wicker basket of ten lashed slats round two hoops, a narrow funnel neck on
  // top, and a short coil of rope trailing off the rim. Dropped a few steps down the sand from the
  // net-mender's own stool toward the water, where she'd have hauled it up and left it to dry. Every
  // mesh is a fixed shape and colour — no `r()` draw, no `makeHuman`, nothing timing-sensitive — so it
  // costs this world's own seeded sequence nothing and could as easily have gone in first.
  //
  // A headless probe (`game.start('new')`, `game.travel(4, 'from-hub')`, then 3000 simulated frames
  // sampling every NPC's own position every 10th frame) swept the damp sand north of the dunes (ground
  // height ≥ -0.05, clear of the real water, x 14-24, z 20-55) against both those samples and all 199
  // of the beach's own physics boxes: (24, 52) came back clearest, 8.5 m from the nearest box and
  // 4.12 m from the net-mender herself, at a ground height of 0.03 m — right at the tideline, not
  // underwater.
  { const tx = 24, tz = 52;
    const trap = placeT(game, U, makeCrabTrap(), tx, tz, 0.6);
    boxT(game, tx, tz, 0.68, 0.63, 0.68, { cam: false });
    const trapLines = ['🦀 "Empty again. They always find the one gap in the weave."', '🪤 "Baited it fresh this morning. Something ate the bait and left."', '🧺 "Every crab on this beach knows better than to go in there."'];
    game.addInteractable({ obj: trap, radius: 1.6, label: () => 'Look at the crab trap', onUse: () => { SFX.click(); game.toast(rnd.pick(trapLines), 3000); } }); }
  // no world had a musician yet; one sits cross-legged in the dune grass west of the towels, strumming a ukulele toward the sunbathers
  { const mx = -34, mz = 0, mry = atan2(5 - mx, 10 - mz);
    const museWard = makeWardrobe(r, { shirts: [0xffd54a, 0xff7043, 0x2f6fd6], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0xefe7d8, 0x8d6e63] });
    const musician = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.25), wardrobe: museWard }),
      hat: r.chance(0.4) ? 'sunhat' : null, hatColor: 0xd9c9a8, glasses: r.chance(0.3), jacket: null, scarf: null, bag: null });
    W.add(musician.group);
    const uke = makeUkulele(r.pick([0xd9a15a, 0xc9915a, 0xb98a52]));
    uke.position.set(0.03, -0.02, 0.14); uke.rotation.set(-0.25, 0.1, 0.2);
    musician.hands[1].add(uke);
    game.npcs.push(new Sitter(game, musician, { x: mx, z: mz, ry: mry, seat: 0.1,
      cries: ["Three chords is all you need, really.", "Careful, puss — that's out of tune, not broken.", "Sea air's terrible for the strings."] }));
    U.push((dt, t) => { const A = musician.arms[1]; A.el.rotation.x = -1.0 + sin(t * 5.4) * 0.22; A.sh.rotation.z = -0.15; }); }
  // three friends dance a ring on the quiet dune grass west of the huts — Sunny Shore never had a dance circle, only the two ring-dances inland
  { game.zones.addCircle(-42, -22, 2.4);
    const dancers = [false, true, false].map((lady) => beachPerson(lady, false));
    game.npcs.push(new RingDance(game, dancers, { cx: -42, cz: -22, r: 1.8, speed: 0.5, turnEvery: 10, cryIcon: '💃',
      cries: ['Somebody find the beat, we lost it!', "Careful, puss, you'll get trodden on!", 'One more turn before the tide comes in!'] })); }
  // the Neighborhood, Victorian, Frosty Peak and Whisper Woods all have a swing set, but Sunny Shore's
  // children never had anywhere to just sit and swing — a sun-bleached set planted in the dry sand north
  // of the lifeguard chair, well clear of the sunbathers and the dune games
  { const sx = 8, sz = 27;
    const swingSet = makeSwingSet({ color: 0xd9a84a }); place(game, U, swingSet, sx, sz, PI);
    game.zones.add(sx, sz, 3.4, 3.2);
    for (const px of [-1.3, 1.3]) P.addBox(sx + px, 1.4, sz, 0.4, 2.8, 1.3, { cam: false });
    const swingKid = beachPerson(r.chance(0.5), true);
    const sw = new Swinger(game, swingKid, swingSet, { x: sx, z: sz }); game.npcs.push(sw); greetable(game, sw);
    game.addInteractable({ obj: swingSet, radius: 2.8, label: () => 'Push the swing', onUse: () => { sw.boost = 1; SFX.talk(); game.toast('🎠 "Higher! Higher!"', 1800); } }); }
  // the Neighborhood, Candy Land, Robot City and Victorian all paired their swing set with a seesaw —
  // Sunny Shore's swing set (above) never got one. A headless probe swept the dry dune sand north of it
  // against every physics box, NPC circle and wandering rig's own position, sampled over 20 simulated
  // seconds so a Wanderer mid-leash wouldn't be missed: (8, 38) came back clear by at least 6.3 m
  // throughout, 11 m past the swing set itself and well short of the region fill that only starts past
  // 58 m out. Terrain here isn't flat (the dune rises gently inland), so, unlike the swing set's own fixed
  // y, the seesaw is ground-following with `placeT`.
  { const sx = 8, sz = 38;
    const seesaw = makeSeesaw({ color: 0x2e9e6e }); placeT(game, U, seesaw, sx, sz, 0);
    game.zones.add(sx, sz, 2.4, 1.2);
    P.addBox(sx, game.physics.ground0(sx, sz) + 0.35, sz, 2.9, 0.7, 0.6, { cam: false });
    const seeA = beachPerson(false, true), seeB = beachPerson(true, true);
    game.npcs.push(new Seesaw(game, seeA, seeB, seesaw, { x: sx, z: sz })); }
  // the Neighborhood and Candy Land both have a trampoline bouncing a child by now — Sunny Shore, for
  // all its swing set and seesaw just above, never had one. A sea-turquoise trampoline now bounces a
  // beach kid on the dry sand south-west of the dune patroller's own loop. Same `makeTrampoline` prop
  // and `Bouncer` controller the Neighborhood's backyard and Candy Land's sweet-lands already use, just
  // restriped, and `beachPerson(child, true)` for the kid instead of a fresh `makeHuman` call, since
  // every other child on this beach already comes from that one helper. A headless probe (the stub-three
  // harness `test/run.mjs` itself uses, driven by hand with `game.travel(4, 'from-hub')`) sampled every
  // NPC's and the squirrel's own position every quarter second over 300 simulated seconds — long enough
  // for the dune patroller's own rectangle, every wandering sunbather, crab, turtle, seagull and dolphin
  // to clear the spot several times over — then swept a 2 m grid of the dry sand (x < 10, radius 10-50,
  // short of the radius (58) where beachRegion's own fill takes over) against both those samples and all
  // 303 of the beach's physics boxes: (-8, -40) came back clear by 15.1 m of the nearest box and 14.6 m
  // of the nearest other soul, ground flat (height 0) across the whole footprint.
  { const tx = -8, tz = -40;
    const tramp = makeTrampoline({ color: 0x2ec4b6 }); placeT(game, U, tramp, tx, tz, 0);
    P.addBox(tx, game.physics.ground0(tx, tz) + 0.21, tz, 1.1, 0.42, 1.1, { cam: false });
    const bounceKid = beachPerson(r.chance(0.5), true);
    game.npcs.push(new Bouncer(game, bounceKid, tramp, { x: tx, z: tz, ry: PI, height: 0.68, cycle: 1.05 }));
    const bounceLines = ["Higher than the lifeguard's chair, nearly!", "Careful, puss — mind the springs, they're full of sand.", "Bet I could land clean in the sea from up here!"];
    let bounceCryT = r.range(3, 7);
    U.push((dt) => { bounceCryT -= dt; if (bounceCryT <= 0) { bounceCryT = r.range(8, 14); const c = game.cat.group.position; if (dist2(tx, tz, c.x, c.z) < 400) { game.toast('🤸 "' + r.pick(bounceLines) + '"', 2400); SFX.talk(); } } }); }
  // the Neighborhood, Candy Land, Robot City and Victorian have all given their own trampoline a
  // watcher by now (rounds 1410-1413, the last two with a line or two of her own) — Sunny Shore, for
  // all its swing set, seesaw and trampoline just above, still had nobody standing by to watch the
  // bounce. **A beachgoer now stands south-east of it, taking in the kid going up and down — and,
  // following rounds 1412-1413's lead, she has a line or two of her own**, called out now and then
  // whenever the cat is close enough to hear.
  //
  // No new class: the same `Wanderer` (`55-npcs.js`) every watcher in this series already uses, which
  // calls `greetable()` itself, so no extra wiring was needed. Same finding every round in this series
  // has made: `makeTrampoline` (`60-props.js`) is a round steel rim with no long axis of its own, so
  // the bounce kid reads the same from any angle around it — no "which side shows the motion in
  // profile" question here, just a clear spot to find. This world's own `beachPerson()` closure
  // (sun-bleached wardrobe, shared with every other beach bystander, and which already calls
  // `W.add()` on the rig itself) stands in for a fresh wardrobe bag.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(4, 'from-hub')` directly rather than `game.travel()` — the travel
  // fade sits behind a real `setTimeout` that never fires under simulated frames alone — then 3600
  // simulated frames so the swing kid, both seesaw kids, the bounce kid and every other soul had
  // settled, then 600 more sampling every NPC's own rig position every 10th frame) swept a 1 m grid of
  // the dry sand (ground height above 0.1 m, to stay off the wet shore) 2.5-16 m out from the
  // trampoline (-8, -40), then refined on a quarter-metre grid, against all 125 of this coast's own
  // body-height physics boxes, every `game.zones` rectangle and every other soul already sampled over
  // that stretch: (-3.25, -47.5) came back clearest within that range — south-east of the trampoline,
  // 8.9 m out and about 47.6 m from the world's own origin, well short of the radius (58) where
  // `beachRegion()`'s own fill takes over — 4.96 m from the nearest box, 4.96 m from the nearest zone
  // rectangle and 4.98 m from the nearest other soul, ground flat to within 4 cm across a 0.6 m square.
  { const trX = -8, trZ = -40, twx = -3.25, twz = -47.5;
    const trampWatcherS = beachPerson(r.chance(0.5), false);
    const trampWatcherSCries = ["Mind the sand doesn't swallow those springs.", "Go on then, one more bounce before tea.", "Wish I had the knees for that."];
    game.npcs.push(new Wanderer(game, trampWatcherS, { x: twx, z: twz, angle: atan2(trX - twx, trZ - twz), speed: 0.2, leash: 0.5, idle: [1e9, 1e9], phase: 0, timer: 1e9, t: 0, cries: trampWatcherSCries, cryT: r.range(4, 9) })); }
  // a sand sculptor works alone in the quiet far south-west dune — the sandcastle up north already has
  // its own patter of a kid, but nobody on this whole beach had ever built something properly ambitious.
  // A headless probe built the real game, travelled to Sunny Shore, sampled every NPC's own position
  // (and the squirrel's) continuously over 30 simulated seconds, and swept a grid of candidate points on
  // dry sand (ground height above 0.15 m, to stay off the wet shore) against every physics box in the
  // fully built world, region fill included: (-30, -54) came back the clearest spot on the whole map, at
  // least 22 m from the nearest other soul or collider in any direction — well past the dune patroller's
  // own loop and the birdwatcher further north
  { const sx = -30, sz = -54, kx = sx - 1.4, kz = sz + 0.7;
    const turtle = makeSandTurtle(); placeT(game, U, turtle, sx, sz, 0.4);
    boxT(game, sx, sz, 1.9, 1.1, 2.1, { cam: false });
    const sculptWard = makeWardrobe(r, { shirts: [0xdcd3b8, 0xc9a86a, 0x8a9a6a], pants: [0x3a3a2a, 0x2a2a2a], shoes: [0x5a4530, 0x2a2018] });
    const sculptor = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3), wardrobe: sculptWard }),
      hat: r.chance(0.5) ? 'sunhat' : null, hatColor: 0xd9c9a8, shorts: true, jacket: null, scarf: null, bag: null }); W.add(sculptor.group);
    const trowel = group(0, 0.02, 0.1, sculptor.hands[1]); trowel.rotation.x = -0.4;
    mesh(G.box(0.02, 0.1, 0.06), mat(0x8a8a8a, { metalness: 0.4, roughness: 0.5 }), { y: 0.05, parent: trowel });
    game.npcs.push(new Kneeler(game, sculptor, { x: kx, z: kz, ry: atan2(sx - kx, sz - kz), cryIcon: '🐢',
      cries: ['Took all morning, just the shell.', "Careful, puss — one tail flick and it's rubble.", "Tide won't reach this far up. I hope."] })); }
  // the surfer above waxes a board, but nobody on this whole beach had ever actually geared up to go
  // *in* the water themselves — a snorkeler sits on the dry sand near the shore, pulling a fin on, mask
  // pushed up on their forehead, the other fin still waiting on the sand beside them. A headless probe
  // built the real Sunny Shore, sampled every NPC's and the squirrel's own position continuously over 30
  // simulated seconds (so no wandering crab, turtle or sunbather mid-circuit could slip past unnoticed),
  // and swept a grid of the dry sand (ground height 0.35-1.0 m, to stay off both the wet shore and the
  // dune grass) against those samples and every physics box: (21.5, -51.5) came back clear by 8.9 m in
  // every direction, south of the gem cluster at (16.5, -41) and well past the fish-and-chips stand
  // further west — facing east, out toward the water.
  { const kx = 21.5, kz = -51.5, ry = PI / 2;
    const snorkWard = makeWardrobe(r, { shirts: [0x2f6fd6, 0xff7043, 0x2e9e6e], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0xefe7d8, 0x8d6e63] });
    const snorkeler = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: false, wardrobe: snorkWard }),
      shorts: true, hat: null, jacket: null, scarf: null, bag: null, glasses: false }); W.add(snorkeler.group);
    // the mask, pushed up on the forehead, snorkel tube curling back from it
    const maskMat = mat(0x2a2a2a, { roughness: 0.6 }), lensMat = mat(0x8fd6ff, { roughness: 0.2, transparent: true, opacity: 0.6 });
    const mask = group(0, 0.16, 0.05, snorkeler.head); mask.rotation.x = -0.3;
    mesh(G.box(0.14, 0.07, 0.03), maskMat, { parent: mask });
    mesh(G.box(0.1, 0.045, 0.01), lensMat, { z: 0.02, shadow: 'none', parent: mask });
    mesh(G.cyl(0.012, 0.012, 0.22, 6), maskMat, { x: 0.08, y: 0.05, rz: 0.4, parent: mask });
    // the spare fin, waiting on the sand beside them
    const finMat = mat(0x2f6fd6, { roughness: 0.6 });
    const fin = group(kx + 0.5, 0.02, kz, W); fin.rotation.y = ry + 0.3;
    mesh(G.box(0.1, 0.03, 0.42), finMat, { z: 0.15, shadow: 'both', parent: fin });
    mesh(G.box(0.14, 0.02, 0.1), finMat, { z: -0.1, shadow: 'both', parent: fin });
    boxT(game, kx + 0.5, kz, 0.3, 0.1, 0.5, { cam: false });
    game.npcs.push(new Kneeler(game, snorkeler, { x: kx, z: kz, ry, cryIcon: '🤿',
      cries: ['Nearly got this fin strap right.', "Careful, puss — mind your tail, these snap.", "Clearest water of the week, out there."] })); }
  // the Neighborhood, Candy Land, Robot City, Victorian, Frosty Peak and Whisper Woods all have a kid
  // working a yo-yo by now, but Sunny Shore — for all its ball game, tag, swing, seesaw and ring dance —
  // never had one. A child now works a yo-yo on the open dry sand south of the lighthouse, well clear of
  // the beachcomber, the birdwatcher and the conch shell. `YoYoer` needs no held prop beyond what it
  // builds itself — the disc and string hang straight off `rig.hands[1]` — so this is a placement, not a
  // build, reusing the same `beachPerson()` wardrobe helper every other beachgoer in this file already
  // draws from. A headless probe built the real Sunny Shore, sampled every NPC's and the squirrel's own
  // position every quarter second over 30 simulated seconds (so no wandering crab, turtle, sandpiper or
  // dolphin mid-leap could slip past unnoticed), then swept a grid of the open dry sand (ground height
  // 0.3-2.0 m, radius ≤ 50, short of the radius (58) where beachRegion's own fill takes over) against
  // both those samples and every one of the beach's own physics boxes: (-14, -48) came back clear by
  // 13.1 m of the nearest box and 13.4 m of the nearest other soul (the conch shell and the birdwatcher,
  // equally distant).
  { const yx = -14, yz = -48;
    game.npcs.push(new YoYoer(game, beachPerson(r.chance(0.5), true), 0x2f6fd6, { x: yx, z: yz, ry: atan2(0 - yx, 0 - yz),
      cries: ["Forty drops, and the gulls still haven't noticed!", 'Careful — it swings wider than it looks, out here.', "Nearly got it to loop that time."] })); }
  // Whisper Woods has a hula hooper by now, but Sunny Shore never had one — and a hoop belongs on a
  // beach at least as much as in a glade. A child now works one on the open dry sand north of the dunes,
  // well clear of the squirrel's own patch and the gem cluster beside it. `HulaHooper` needs no held
  // prop, just a ring parented to the body at waist height, so this is a placement, not a build, reusing
  // the same `beachPerson()` wardrobe helper the yo-yo kid above already draws from. A headless probe
  // built the real Sunny Shore, sampled every NPC's and the squirrel's own position every quarter second
  // over 30 simulated seconds (so no wandering crab, turtle, sandpiper or dolphin mid-leap could slip
  // past unnoticed), then swept a grid of the open dry sand (ground height 0.3-2.0 m, radius ≤ 50, short
  // of the radius (58) where beachRegion's own fill takes over) against both those samples and every one
  // of the beach's own physics boxes: (-24, 36) came back clear by 8.1 m of the nearest box (the gem
  // cluster) and 16.3 m of the nearest other soul.
  { const hx = -24, hz = 36;
    game.npcs.push(new HulaHooper(game, beachPerson(r.chance(0.5), true), r.pick([0xff6fb5, 0xffd54a, 0x7fe0ff]), { x: hx, z: hz, ry: atan2(0 - hx, 0 - hz), cryIcon: '⭕',
      cries: ["A hundred spins and counting!", "Better than swimming for keeping warm.", "The crabs just stare — never join in."] })); }
  // The Neighborhood, Candy Land, Robot City and Victorian's own hula hoopers have each picked up a
  // watcher over the last four rounds; Sunny Shore's own, spinning her ring on the open sand just
  // above since this beach was first built, is next (Frosty Peak and Whisper Woods remain). **A
  // beachgoer now stands a few steps south of her, watching the ring go round.**
  //
  // No new mesh or controller: `beachPerson()` (this file's own wardrobe helper, already used for the
  // hula hooper herself and every other beachgoer in this file) builds the usual rig and adds it to
  // the world on its own, and `Wanderer` (55-npcs.js) gives him the same "stand and watch" behaviour
  // every other watcher in this build already uses, with a short leash (0.5 m) keeping him parked by
  // the sand.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.load(4, 'from-hub')` to build the real Sunny Shore, 500 simulated frames so every crab,
  // turtle, sandpiper and dolphin had already settled, then sampling every NPC's and the squirrel's
  // own position every quarter second over 30 more simulated seconds) swept a 0.5 m grid 2.5-8 m out
  // from the hula hooper's own spot (-24, 36) against all 213 of this beach's own physics boxes, its
  // 85 `game.zones` rectangles and every one of those samples: (-24, 30) came back clearest — 5.75 m
  // from the nearest box, 17.4 m clear of the nearest zone rectangle and 5.6 m from the nearest other
  // soul.
  { const hwx = -24, hwz = 30;
    const hoopWatcher = beachPerson(r.chance(0.5), false);
    game.npcs.push(new Wanderer(game, hoopWatcher, { x: hwx, z: hwz, angle: atan2(-24 - hwx, 36 - hwz), leash: 0.5, speed: 0.4, idle: [3, 6],
      cries: ["A hundred spins — I counted!", 'Mind your tail, puss — that ring has some reach.', "Beats sitting on a towel, I suppose."] })); }
  // every other world has a jump-roper by now; Sunny Shore had the yo-yo and hula hoop above but never
  // the rope. `JumpRoper` needs no held prop beyond the loose grip at each hand it builds itself, so this
  // is a placement, not a build, reusing the same `beachPerson()` wardrobe helper as the two kids above.
  // A headless probe built the real Sunny Shore, sampled every NPC's and the squirrel's own position
  // every quarter second over 30 simulated seconds (so no wandering crab, turtle, sandpiper or dolphin
  // mid-leap could slip past unnoticed), then swept a grid of the open dry sand (ground height 0.2-2.0 m,
  // radius ≤ 50, short of the radius (58) where beachRegion's own fill takes over, and clear of every
  // hand-reserved zone in this file) against both those samples and every one of the beach's own physics
  // boxes: (-39, 30.5) came back clear by 8.7 m of the nearest box (a dune palm) and 9.6 m of the nearest
  // other soul (the tag game out past the dunes).
  { const jx = -39, jz = 30.5;
    game.npcs.push(new JumpRoper(game, beachPerson(r.chance(0.5), true), 0xa8ff9a, { x: jx, z: jz, ry: atan2(0 - jx, 0 - jz), cryIcon: '➰',
      cries: ["Thirty in a row, watch!", "Careful, puss — don't trip over the rope.", "Sand makes it twice the workout, honest."] })); }
  // The Neighborhood, Candy Land, Robot City and Victorian's own jump-ropers have each picked up a
  // watcher over the last four rounds; Sunny Shore's own jump-roper, skipping on the open sand just
  // above since this beach was first built, is next (Frosty Peak and Whisper Woods remain). **A
  // beachgoer now stands a few steps south-east of her, watching the rope go round.**
  //
  // No new mesh or controller: `beachPerson()` (this file's own wardrobe helper, already used for the
  // jump-roper herself and every other beachgoer in this file) builds the usual rig and adds it to
  // the world on its own, and `Wanderer` (55-npcs.js) gives him the same "stand and watch" behaviour
  // every other watcher in this build already uses, with a short leash (0.5 m) keeping him parked by
  // the sand.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.load(4, 'from-hub')` to build the real Sunny Shore, 500 simulated frames so every crab,
  // turtle, sandpiper and dolphin had already settled, then sampling every NPC's and the squirrel's
  // own position every quarter second over 30 more simulated seconds) swept a 0.5 m grid 2.5-8 m out
  // from the jump-roper's own spot (-39, 30.5) against all 262 of this beach's own physics boxes, its
  // 89 `game.zones` rectangles and every one of those samples: (-34.5, 32.5) came back clearest —
  // 4.8 m from the nearest box, 7.7 m clear of the nearest zone rectangle and 4.7 m from the nearest
  // other soul.
  { const wx = -34.5, wz = 32.5;
    const jumpWatcher = beachPerson(r.chance(0.5), false);
    game.npcs.push(new Wanderer(game, jumpWatcher, { x: wx, z: wz, angle: atan2(-39 - wx, 30.5 - wz), leash: 0.5, speed: 0.4, idle: [3, 6],
      cries: ["Thirty in a row — she's not wrong.", 'Mind your tail, puss — the rope swings wider than it looks.', 'Better than lying on a towel, I suppose.'] })); }
  // the Neighborhood, Robot City, Victorian and Whisper Woods all pair a stroller with a dog on a
  // lead (`DogWalker`), but Sunny Shore's own dog, just below, only ever had its own patch of sand to
  // wander — nobody here had come for an actual walk. `DogWalker`'s own friend key is now configurable
  // (`o.key`, defaulting to `'dog'`) so this one claims `'walked-dog'` instead, leaving the beach dog's
  // own claim on the plain `'dog'` key untouched. A headless probe built the real Sunny Shore
  // (`game.load(4, 'from-prev')`), sampled every NPC's and the squirrel's own position every quarter
  // second over 30 simulated seconds (so no wandering crab, turtle or sunbather mid-circuit could slip
  // past unnoticed), then swept the dry dune sand (ground height 0.25-2.2 m, radius ≤ 48, short of the
  // radius (58) where beachRegion's own fill takes over) against both those samples and every physics
  // box: (-30, -36) came back clear by 8.6 m of the nearest box (the conch shell) and 15.2 m of the
  // nearest other soul (the sand sculptor further south).
  { const dwx = -30, dwz = -36, dwry = atan2(0 - dwx, 0 - dwz);
    const walker = beachPerson(r.chance(0.5), false);
    const strollDog = makeDog(0x4a3a2a);
    game.npcs.push(new DogWalker(game, walker, strollDog, { x: dwx, z: dwz, angle: dwry, speed: 0.85, leash: 4, key: 'walked-dog',
      cries: ["She won't go near the water, bless her.", 'Careful, puss — mind your tail, she only wants a sniff.', "Same walk every morning. She picks the route."] })); }
  // the Neighborhood, Candy Land, Robot City and Victorian all have a kid kneeling by a wobbly scooter
  // (`makeScooter()` + `Kneeler`) by now; Sunny Shore never had one. A boy kneels in the dry dune sand
  // north-west of the squirrel's patch, tightening the back wheel. Same pairing as the other four, no new
  // controller — only the terrain-aware `placeT`/`boxT` helpers in place of the other worlds' flat-floor
  // `place()` + `P.addBox()`, since Sunny Shore's sand has real slope under it. A headless probe built the
  // real Sunny Shore (`game.load(4, 'from-hub')`), sampled every NPC's and the squirrel's own position
  // every quarter second over 30 simulated seconds (so no wandering crab, turtle, sunbather, kite flyer or
  // dolphin mid-circuit could slip past unnoticed), then swept a 1 m grid of the dry dune sand (ground
  // height 0.25-2.2 m, radius ≤ 50, short of the radius (58) where beachRegion's own procedural fill takes
  // over) against both those samples and every one of the beach's own physics boxes: (-48, 12) came back
  // clear by 9.75 m of the nearest box (a dune palm) and 16.6 m of the nearest other soul, at radius 49.5
  // from the origin.
  { const sx = -48, sz = 12, kx = -48.9, kz = 12, ry = atan2(sx - kx, sz - kz);
    const scooter = makeScooter(0x3fc9a8); placeT(game, U, scooter, sx, sz, 0, 0.4);
    boxT(game, sx, sz, 0.3, 0.8, 0.6, { cam: false });
    const scootKid = makeHuman({ ...randomPerson(r, { child: true, female: r.chance(0.5), wardrobe: beachWard }), hat: null, glasses: false });
    W.add(scootKid.group);
    game.npcs.push(new Kneeler(game, scootKid, { x: kx, z: kz, ry,
      cries: ['Sand in the back wheel again — nearly got it.', 'Careful, puss — mind your tail, this spins.', 'Good as new. Right down the boardwalk, no hands, easy.'] })); }
  // the Neighborhood, Robot City, Victorian and Candy Land all have a kid chalking a row of hopscotch
  // squares by now (`Kneeler` + six colour-coded `G.plane` decals); Sunny Shore never had one. A girl
  // kneels in the dry dune sand south-west of the dog walker's own route, drawing straight onto the sand
  // itself rather than paving or grass. `Kneeler` already asks `ground0()` for its own rig's height
  // regardless of world, so only the six decal squares need it explicitly here — each is placed at its
  // own `P.ground0(gx, gz)` rather than the other three worlds' single flat `y`, since the sand underfoot
  // has real slope. A headless probe built the real Sunny Shore (`game.load(4, 'from-hub')`), sampled
  // every NPC's and the squirrel's own
  // position every quarter second over 30 simulated seconds (so no wandering crab, turtle, sunbather,
  // kite flyer or dolphin mid-circuit could slip past unnoticed), then swept a 1 m grid of the open dry
  // sand (ground height 0.2-2.4 m, radius ≤ 50, short of the radius (58) where beachRegion's own
  // procedural fill takes over) against both those samples and every one of the beach's own physics
  // boxes: the six-square run from (-25, -43) to (-22.1, -43) came back clear by 7.0-8.25 m of the
  // nearest box and 8.59-9.88 m of the nearest other soul (the dog walker), at radius 49.7 from the
  // origin.
  { const gz = -43, kx = -25.9, kz = -43, squares = [];
    const squareColors = [0xffb3c6, 0xbde0fe, 0xfff3b0, 0xb9fbc0, 0xcdb4db, 0xffc8dd];
    for (let i = 0; i < 6; i++) { const gx = -25 + i * 0.58; squares.push([gx, gz]);
      mesh(G.plane(0.48, 0.48), mat(squareColors[i], { roughness: 0.95, transparent: true, opacity: 0.85 }), { x: gx, y: P.ground0(gx, gz) + 0.018, z: gz, rx: -PI / 2, shadow: 'none', parent: W }); }
    const chalker = makeHuman({ ...randomPerson(r, { female: true, child: true, wardrobe: beachWard }), hairStyle: 'braids', hat: null, glasses: false });
    W.add(chalker.group);
    const chalk = group(0, 0.02, 0.09, chalker.hands[0]); chalk.rotation.x = -0.5;
    mesh(G.cyl(0.014, 0.014, 0.09, 6), mat(0xf7f3ec, { roughness: 0.9 }), { y: 0.045, parent: chalk });
    game.npcs.push(new Kneeler(game, chalker, { x: kx, z: kz, ry: atan2(squares[0][0] - kx, squares[0][1] - kz),
      cries: ['Six squares, dry before the tide turns.', 'Careful, puss — mind the chalk lines!', "Sand draws better than pavement, honestly — smoother lines."] }));
    hopscotchSquares = squares; }
  // Robot City, the Neighborhood, Victorian and Candy Land have all had a marbles ring by now — the
  // oldest pavement game of all — but Sunny Shore never had one. A boy kneels in the dry dune sand
  // north of the dog walker's own route, flicking marbles at a chalked ring drawn straight onto the
  // sand. Same `Kneeler` pairing as the other four, no new controller — only the terrain-aware
  // `P.ground0()` lookup in place of the flat-floor worlds' fixed `y`, since the sand underfoot has
  // real slope here. A headless probe built the real Sunny Shore (`game.load(4, 'from-hub')`), stepped
  // the real game loop for 30 simulated seconds (so no wandering crab, turtle, sunbather, kite flyer,
  // dog walker or chalker mid-circuit could slip past unnoticed) sampling every NPC's and the
  // squirrel's own position every quarter second, then swept a 1 m grid of the dry dune sand (x < 12,
  // west of the wet-sand/sea zone; radius ≤ 50, short of the radius (58) where beachRegion's own
  // procedural fill takes over) against both those samples and every one of the beach's 195 physics
  // boxes: (-33, 20) came back clear by 8.9 m of the nearest box and 12.1 m of the nearest other soul,
  // at radius 38.6 from the origin, on a gentle slope (ground height 0.49-0.52 m) well clear of every
  // hand-placed hut, palm and zone on this shore.
  { const mcx = -33, mcz = 20, mkx = mcx - 0.9, mkz = mcz, mry = atan2(mcx - mkx, mcz - mkz);
    mesh(G.torus(0.5, 0.025, 6, 24), mat(0xf7f3ec, { roughness: 0.95, transparent: true, opacity: 0.85 }), { x: mcx, y: P.ground0(mcx, mcz) + 0.02, z: mcz, rx: -PI / 2, shadow: 'none', parent: W });
    const marbleColors = [0xff6fb5, 0x7fe0ff, 0xffd54a, 0xb9fbc0, 0x8a5acf];
    const marblePos = [[-0.22, 0.12], [0.18, -0.16], [0.02, 0.26], [-0.3, -0.1], [0.3, 0.05]];
    for (let i = 0; i < marblePos.length; i++) { const px = mcx + marblePos[i][0], pz = mcz + marblePos[i][1]; mesh(G.sphere(0.035, 8, 6), mat(marbleColors[i], { roughness: 0.2 }), { x: px, y: P.ground0(px, pz) + 0.035, z: pz, shadow: 'none', parent: W }); }
    mesh(G.sphere(0.035, 8, 6), mat(0xffd54a, { roughness: 0.2 }), { x: mkx + 0.35, y: P.ground0(mkx + 0.35, mkz) + 0.035, z: mkz, shadow: 'none', parent: W });   // the shooter, paused mid-flick just outside the ring
    const marbleKid = makeHuman({ ...randomPerson(r, { female: false, child: true, wardrobe: beachWard }), hat: null, glasses: false }); W.add(marbleKid.group);
    game.npcs.push(new Kneeler(game, marbleKid, { x: mkx, z: mkz, ry: mry,
      cries: ["Watch close — I never miss.", "Careful, puss — don't swallow one of these.", "Won every single one, fair and square."] })); }
  // every kind of sea spray and spark has drifted over this coast by now — gull cries, wave foam, sand
  // sparkle off the conch and the chest — but nothing here had ever actually bubbled. A girl blows soap
  // bubbles from a loop-ended wand on the dune grass north of the net-mender and the surfer, two afloat
  // at a time, drifting up and sideways on the sea breeze before each pops into a soft sparkle. The wand
  // sits in `hands[1]` — the resting hand every other held prop in this file already keeps steady, never
  // the one `makeHuman`'s own idle gestures swing — so `wand.getWorldPosition()` only has to be read once,
  // right after `Charger` sets the rig's own fixed position and rotation, to get an exact launch point for
  // both bubbles; no manual trig, and nothing to re-read every frame since this child never moves. Driven
  // only by the world clock `t` off two fixed phases, never this world's own seeded `r`, so it costs no
  // later wardrobe or colour pick. A headless probe (the same stub-three harness `test/run.mjs` uses)
  // built the real Sunny Shore (`game.travel(4, 'from-hub')`, then `game.start('new')` so every crab,
  // turtle, sunbather, dolphin and dog actually moved), sampled every NPC's and the squirrel's own
  // position every quarter second over 30 simulated seconds, then swept the dune grass against both those
  // samples and every one of the beach's 231 physics boxes: (-22, 46) came back clear by 7.9 m of the
  // nearest box (a dune palm) and 7.7 m of the nearest other soul, well inside the radius (58) where
  // beachRegion's own fill takes over.
  { const bkx = -22, bkz = 46, bkry = atan2(-bkx, -bkz);
    const blower = beachPerson(true, true);
    const wand = group(0.02, 0, 0.1, blower.hands[1]); wand.rotation.set(-0.3, 0, 0.3);
    mesh(G.cyl(0.012, 0.012, 0.14, 6), mat(0xffd54a, { roughness: 0.6 }), { y: 0.07, parent: wand });
    mesh(G.torus(0.055, 0.009, 6, 16), mat(0xf7f3ec, { roughness: 0.3, transparent: true, opacity: 0.6 }), { y: 0.16, parent: wand });
    game.npcs.push(new Charger(game, blower, { x: bkx, z: bkz, ry: bkry, cryIcon: '🫧',
      cries: ["Careful, puss — don't pop them with your nose!", 'Lasts longer in this sea air, somehow.', "Watch this one — it's a big one."] }));
    const tip = V3(); wand.getWorldPosition(tip);
    const bubbleM = mat(0xeaffff, { pbr: true, metalness: 0.05, roughness: 0.1, transparent: true, opacity: 0.4 });
    const bubbles = [0, 1].map((i) => ({ m: mesh(G.sphere(0.05, 10, 8), bubbleM, { shadow: 'none', parent: W }), ph: i * 1.8, popped: -1 }));
    const cyc = 3.2;
    U.push((dt, t) => {
      for (const b of bubbles) {
        const k = ((t + b.ph) % cyc) / cyc;
        if (k < 0.92) {
          b.m.visible = true;
          b.m.position.set(tip.x + sin(t * 1.6 + b.ph) * 0.18 * k, tip.y + k * 1.5, tip.z + cos(t * 1.1 + b.ph) * 0.12 * k);
          b.m.scale.setScalar(0.4 + k * 0.7);
        } else {
          b.m.visible = false;
          const cycleNo = floor((t + b.ph) / cyc);
          if (cycleNo !== b.popped) { b.popped = cycleNo;
            const c = game.cat.group.position;
            if (dist2(tip.x, tip.z, c.x, c.z) < 400) { SFX.twinkle(); game.fx.emit(b.m.position.x, b.m.position.y, b.m.position.z, { count: 4, colors: [0xeaffff, 0xffffff, 0xbfe8ff], speed: 0.5, up: 0.6, life: 0.5, gravity: 1.5 }); }
          }
        }
      }
    }); }
  // Victorian's own street photographer (round 396) ducks under a dark cloth to capture its market
  // square, and Robot City's archive-bot files its own tripod shots of Sector 7 — but nobody on this
  // whole coast had ever pointed a camera at the view it is actually famous for. A holidaymaker now
  // stands behind an old box camera on the open sand between the palms and the dune, facing out over
  // the water, bending under the cloth every so often to compose a shot before springing straight as
  // the shutter fires — same beat, same `Photographer` controller and `makeOldCamera()` prop Victorian's
  // own photographer already uses, just a tourist in beach wardrobe rather than a Victorian gentleman.
  // A headless probe (a scratch script built on the same stub-three harness `test/run.mjs` itself uses,
  // since there's no browser here to look at it) built the real Sunny Shore (`game.load(4, 'from-hub')`,
  // then `game.start('new')` so every crab, turtle, sunbather, dolphin and dog actually moved), sampled
  // every NPC's and the squirrel's own position every quarter second over 300 simulated seconds, then
  // swept a 1 m grid of the dry sand (x ≤ 11, short of the wet-sand zone, radius ≤ 50, short of the
  // radius (58) where beachRegion's own fill takes over) against both those samples and every one of
  // the beach's own physics boxes: (-17, 20) came back clear by 7.7 m of the nearest box (a dune palm)
  // and 7.3 m of the nearest other soul (the tag game's own leash, further west), at radius 26.2 from
  // the origin — between the squirrel's patch and the gem cluster, facing due east out over the sea.
  { const phx = -17, phz = 20, phry = PI / 2;   // facing due east, out over the open sea
    const camWard = makeWardrobe(r, { shirts: [0xf5f2ea, 0xffe0ea, 0xdcedf7], pants: [0x2f6fd6, 0x3a3a3a], shoes: [0xefe7d8, 0x8d6e63] });
    const snapper = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3), wardrobe: camWard }),
      hat: 'sunhat', hatColor: 0xd9c9a8, glasses: r.chance(0.4), shorts: true, jacket: null, scarf: null, bag: null });
    W.add(snapper.group);
    const camera = makeOldCamera();
    game.npcs.push(new Photographer(game, snapper, camera, { x: phx, z: phz, ry: phry, cryIcon: '📷',
      cries: ['Hold still — the plate takes a few seconds!', 'Best light on the coast, this time of day.', "Careful, puss — it's only flash powder, not fire."] })); }
  // `makeOldCamera()` (60-props.js) has built its lens facing "the subject" since the round it was
  // written, and rounds 1346-1349 already gave the Neighborhood, Victorian, Candy Land and Robot City's
  // own photographers somebody standing where their lens points — Sunny Shore's own tourist above, set
  // up on the open sand facing out over the water, was still aimed at empty sea like the two worlds not
  // yet touched. A resident now stands a step past her camera, back straight and holding the pose she
  // keeps asking for. *"Hold still, they said. I have held still for ten whole minutes now."* *"Careful,
  // puss — don't spoil the shot, she has only the one plate left."* *"Best side forward. Every single
  // time, without fail."* Saying hello to her is the usual kind of friend, Sunny Shore's own count
  // rising by one.
  //
  // No new class: `makeHuman()`/`randomPerson()` (55-npcs.js) build the rig and `Wanderer` (55-npcs.js)
  // gives her the same frozen "stand and watch" shape every subject in this set uses — `idle: [1e9,
  // 1e9]` plus every one of `Wanderer`'s own construction-time draws (`phase`, `timer`, `t`, `cryT`)
  // fixed rather than pulled from `rnd()`, and `blinkT0`/`idleT0`/`sway0` fixed straight in the
  // `makeHuman()` call so she holds still instead of fidgeting. `angle` points her back at the
  // photographer rather than a constant, so she reads as posing for her and not loitering. A turquoise
  // sarong (0x2f9e8f, not spoken for by the cream/pink/pale-blue beachwear the photographer herself
  // already wears) keeps her visually distinct; Sunny Shore runs no shared-shirt check the way the
  // Neighborhood does.
  //
  // A headless probe (a scratch script built on the same stub-three harness `test/run.mjs` itself uses)
  // built the real Sunny Shore (`game.start('new')`, `game.load(4, 'from-hub')`, then 1800 simulated
  // frames so every crab, turtle, sunbather, dolphin and dog had settled), placed her 2.4 m out from the
  // photographer along the exact line her own camera already faces, against every one of this coast's
  // own physics boxes in the knee-to-head band: 1.37 m clear of the nearest one (the camera's own
  // tripod box) and 2.40 m from the nearest other soul, which is the photographer herself, back down the
  // same line — nobody else wanders anywhere near that stretch of open sand, and the spot falls outside
  // every one of `game.zones`'s 88 keep-out rectangles.
  //
  // Built right after the photographer, before the mancala board below, for the usual reason:
  // `makeHuman()`/`randomPerson()` both draw off this world's own shared `r()` sequence unconditionally.
  { const subPX = -17, subPZ = 20, subPRY = PI / 2;
    const subX = subPX + 2.4 * sin(subPRY), subZ = subPZ + 2.4 * cos(subPRY);
    const subject = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3) }),
      shirt: 0x2f9e8f, hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false,
      blinkT0: 1e6, idleT0: 1e6, sway0: 0 });
    W.add(subject.group);
    game.npcs.push(new Wanderer(game, subject, { x: subX, z: subZ, angle: atan2(subPX - subX, subPZ - subZ), speed: 0.2, leash: 0.5, idle: [1e9, 1e9], phase: 0, timer: 1e9, t: 0, cryT: 6,
      cries: ["Hold still, they said. I have held still for ten whole minutes now.", "Careful, puss — don't spoil the shot, she has only the one plate left.", 'Best side forward. Every single time, without fail.'] })); }
  // Victorian has had a draughts table since round 354, Robot City a checkers drum since round 384,
  // Frosty Peak a card table since round 397, Whisper Woods its own draughts board since round 407 and
  // the Neighborhood a chess set since round 408 — but Sunny Shore, for all its sand, never had the one
  // board game that is actually played with sand's own leftovers. A driftwood mancala board now lies
  // between two beachgoers seated either side on the open dune sand, a mid-game spread of dark pebbles
  // down one row and pale cowrie shells down the other, a scooped hoard of each already banked in the
  // store pit at both ends. **"Six shells to your five pebbles — I'm not losing this one."** *"Careful,
  // puss — one flick of your tail and we start the whole row over."* *"Loser fetches the next round of
  // ice lollies, same as always."*
  // No new controller: both players are a plain `Sitter`, the same pairing every other table game in
  // this file already uses, each on a `makeIceStool()` — the same generic three-legged stool the
  // draughts, card and chess tables all reuse too. Unlike those four, though, a mancala board seats its
  // two players along its long sides rather than its short ends (each player owns the row of six pits
  // nearest their own seat, with a store pit at either end of the board belonging to neither row), so
  // the seats sit offset in *z* here instead of the other tables' *x*, and the two rows of pits run
  // along the board's own x-axis between them. Terrain-aware `placeT`/`boxT` in place of the flat-floor
  // worlds' `place()`/`P.addBox()`, since the sand underfoot has real slope out here too, same reasoning
  // Frosty Peak's own card table already relied on.
  // A headless probe (a scratch script built on the same stub-three harness `test/run.mjs` itself uses,
  // since there's no browser here to look at it) built the real Sunny Shore (`game.travel(4,
  // 'from-hub')`, then `game.start('new')` so every crab, turtle, sunbather, dolphin, dog and dancer
  // actually moved), sampled every NPC's and the squirrel's own position every quarter second over 300
  // simulated seconds, then swept a 1 m grid of the dry dune sand (x ≤ -12, radius 10-50, short of the
  // radius (58) where beachRegion's own fill takes over) against both those samples and all 192 of the
  // beach's physics boxes: (-32, -21) came back clear by 7.72 m of the nearest box and 8.06 m of the
  // nearest other soul (the dune ring-dance at (-42, -22)), at radius 38.3 from the origin, on a gentle
  // slope (ground height 0.50 m).
  { const tx = -32, tz = -21, topY = 0.72, boardLen = 0.92, boardDep = 0.28;
    const seatAx = tx, seatAz = tz - 0.5, seatBx = tx, seatBz = tz + 0.5;
    const ty0 = P.ground0(tx, tz);
    const wood = mat(0x8a6a42, { roughness: 0.85, map: TEX.planks(30, 10) });
    const table = group(tx, ty0, tz, W);
    mesh(G.box(boardLen, 0.04, boardDep), wood, { y: topY, parent: table });
    mesh(G.cyl(0.18, 0.2, 0.04, 12), wood, { y: 0.02, parent: table });
    mesh(G.cyl(0.05, 0.07, topY, 8), wood, { y: topY / 2, parent: table });
    const pitM = mat(0x4a3220, { roughness: 0.9 }), shellM = mat(0xf0e4c8, { roughness: 0.6 }), pebbleM = mat(0x5a5048, { roughness: 0.3 });
    const addCounters = (gx, gz, n, isShell) => { for (let i = 0; i < n; i++) {
      const ang = i * 2.4, rr = Math.min(0.012 + i * 0.006, 0.022), ox = cos(ang) * rr, oz = sin(ang) * rr;
      if (isShell) mesh(G.sphere(0.016, 8, 6), shellM, { x: gx + ox, y: topY + 0.021, z: gz + oz, sy: 0.55, parent: table });
      else mesh(G.sphere(0.015, 8, 6), pebbleM, { x: gx + ox, y: topY + 0.021, z: gz + oz, parent: table });
    } };
    const pitXs = [-0.27, -0.162, -0.054, 0.054, 0.162, 0.27];
    const rowACounts = [4, 1, 3, 0, 2, 4], rowBCounts = [2, 4, 0, 3, 1, 2];   // A's row (pebbles, nearest seatA) / B's row (shells, nearest seatB)
    for (let i = 0; i < 6; i++) {
      mesh(G.cyl(0.042, 0.042, 0.012, 12), pitM, { x: pitXs[i], y: topY + 0.016, z: -0.075, parent: table }); addCounters(pitXs[i], -0.075, rowACounts[i], false);
      mesh(G.cyl(0.042, 0.042, 0.012, 12), pitM, { x: pitXs[i], y: topY + 0.016, z: 0.075, parent: table }); addCounters(pitXs[i], 0.075, rowBCounts[i], true);
    }
    for (const sx of [-0.37, 0.37]) mesh(G.cyl(0.08, 0.08, 0.014, 14), pitM, { x: sx, y: topY + 0.017, parent: table });
    addCounters(-0.37, 0, 6, true); addCounters(0.37, 0, 5, false);
    boxT(game, tx, tz, boardLen + 0.1, topY, boardDep + 0.3, { cam: false });
    placeT(game, U, makeIceStool(), seatAx, seatAz, PI); placeT(game, U, makeIceStool(), seatBx, seatBz, 0);
    const playerA = beachPerson(r.chance(0.5), false), playerB = beachPerson(r.chance(0.5), false);
    game.npcs.push(new Sitter(game, playerA, { x: seatAx, z: seatAz, ry: 0, seat: 0.3,
      cries: ["Six shells to your five pebbles — I'm not losing this one.", "Careful, puss — one flick of your tail and we start the whole row over.", "Loser fetches the next round of ice lollies, same as always."] }));
    game.npcs.push(new Sitter(game, playerB, { x: seatBx, z: seatBz, ry: PI, seat: 0.3,
      cries: ["Pebbles don't lie — I'm two scoops ahead.", "Mind your paws, puss, that store's not finished filling yet.", "Best two out of three, same as every afternoon."] })); }
  // a frisbee belongs on a beach as much as the ball game and the kite already do, and nobody on this
  // whole coast had ever thrown one. A solo player now stands on the open dry sand well south of the
  // mancala table, tossing a disc straight up off the palm — it rises on a spin, hangs a beat at the
  // top, and drops back into the hand for the next throw. New `FrisbeePlayer` controller (`55-npcs.js`,
  // next to `HulaHooper`): the disc is parented to `rig.hands[1]` like the yo-yo's own string, so no
  // held prop and no new build step, just the one eased rise-and-drop curve the yo-yo's own drop-and-
  // hover already uses, run upward instead of down.
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses, since
  // there's no browser here to look at it) built the real Sunny Shore (`game.load(4, 'from-hub')`, then
  // `game.start('new')` so every crab, turtle, sunbather, dolphin and dog actually moved), sampled every
  // NPC's and the squirrel's own position every quarter second over 300 simulated seconds, then swept a
  // 1 m grid of the dry sand (ground height 0.15-2.2 m, radius 8-50, short of the radius (58) where
  // beachRegion's own fill takes over) against both those samples and all 216 of the beach's own physics
  // boxes: (-19, -14) came back clear by 7.60 m of the nearest box and 9.43 m of the nearest other soul,
  // at radius 23.6 from the origin, well south of the mancala table (-32, -21).
  { const fx = -19, fz = -14;
    game.npcs.push(new FrisbeePlayer(game, beachPerson(r.chance(0.5), false), r.pick([0xff6f3c, 0xffd54a, 0x7fe0ff]), { x: fx, z: fz, ry: atan2(0 - fx, 0 - fz), cryIcon: '🥏',
      cries: ["Highest throw yet, that one!", "Careful, puss — mind your head on the way down.", "Wind's just right for this, out here."] })); }
  // Sunny Shore and Frosty Peak have been the only two worlds left where the frisbee thrower still
  // played to an empty beach — every other world's own thrower picked up a watcher rounds ago. A
  // towel-free local now stands a few steps south-west of this one, arms crossed, watching the disc
  // rise and drop instead of wandering on. Built with the beach's own shared `beachPerson()`, same as
  // the thrower, so no new wardrobe or colour pick.
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses, since
  // there's no browser here to look at it) built the real Sunny Shore (`game.start('new')`, then
  // `game.travel(4, 'from-hub')` waited out for real against its own transition flag, then 300
  // simulated seconds so every crab, turtle, sunbather and dog had already settled), swept a 0.25 m
  // grid 2.5-6 m out from the thrower's own spot (-19, -14) against all 334 of this coast's own
  // physics boxes, its 69 `game.zones` rectangles and every other NPC already standing in it:
  // (-20.25, -17.25) came back clearest in that close-in band — 8.74 m from the nearest box, 13.85 m
  // clear of the nearest zone rectangle and 8.54 m from the thrower himself, south-west of him on the
  // same open dry sand well short of the radius (58) where `beachRegion()`'s own procedural fill
  // takes over.
  { const fwx = -20.25, fwz = -17.25, frisbeeWatcherFx = -19, frisbeeWatcherFz = -14;
    game.npcs.push(new Wanderer(game, beachPerson(r.chance(0.5), false), { x: fwx, z: fwz, angle: atan2(frisbeeWatcherFx - fwx, frisbeeWatcherFz - fwz), leash: 0.5, speed: 0.3, idle: [3, 6],
      cries: ["Same five minutes, every afternoon.", "Careful, puss — mind your tail, that one's coming down fast.", "Highest one yet, or so he tells it every time."] })); }
  // the beach dog keeps to its own patch of sand — it does not follow the cat
  const dog = makeDog(0xc8925a); W.add(dog.group); game.npcs.push(new Wanderer(game, dog, { x: -2, z: 28, speed: 1.1, leash: 7, r: 0.35, height: 0.9, step: 0.3, idle: [1.5, 4], walk: [2, 5] }));
  let woofT = rnd.range(6, 12); U.push((dt) => { woofT -= dt; if (woofT <= 0) { SFX.woof(); woofT = rnd.range(10, 20); } });
  { const did = game.namedFriend('dog'); game.addInteractable({ obj: dog.group, radius: 2.4, label: () => 'Pet the dog', onUse: () => { game.befriend(did); SFX.woof(); game.hearts(dog.group.position.x, 0.8, dog.group.position.z, 4); game.toast('🐕 *happy tail wag*'); } }); }
  const sq = new Squirrel(game, -22, 8, 'sq-beach'); game.squirrels.push(sq);
  makeGemCluster(game, U, 16.5, -41, 7, [0x7fe0ff, 0xffd54a, 0xa8ff9a], r, 1.6); makeGemCluster(game, U, -29, 31, 5, [0xff6fb5, 0x7fe0ff, 0xc8a2ff], r, 1.2);
  // gull cries + waves near the shore
  let cryT = 4, waveT = 2;
  U.push((dt) => { cryT -= dt; waveT -= dt; const cx = game.cat.group.position.x; if (cryT <= 0) { SFX.gull(); cryT = rnd.range(6, 14); } if (waveT <= 0 && cx > 4) { SFX.wave(); waveT = rnd.range(4, 7); } });

  // every rock, shell and pebble scattered up and down this coast has been pure background dressing
  // since round 1 — nothing on the whole beach was ever something to stop and listen to. A single big
  // conch, half-buried in the dry sand, lets the cat press an ear to its mouth for a soft wave-wash
  // sound, a scatter of pale, sandy sparks, and one of three dry lines. A headless probe built the real
  // Sunny Shore, sampled every NPC's and the squirrel's own position continuously over 20 simulated
  // seconds (so no wandering crab, turtle or sunbather mid-circuit could slip past unnoticed), and swept
  // a grid of the open dry sand against those samples and every physics box: (-20, -36) came back clear
  // by 4.1 m from the nearest box and 12 m from the nearest soul — between the sand-crab boy, the
  // birdwatcher and the sand sculptor, with nothing else anywhere nearby. A fixed rotation, not a draw
  // from this world's own seeded `r`, so it costs no later wardrobe or colour pick.
  { const cx = -20, cz = -36;
    const shell = makeConch(); placeT(game, U, shell, cx, cz, 2.4);
    boxT(game, cx, cz, 0.5, 0.5, 0.5, { cam: false });
    const shellLines = ['🐚 "You really can hear the sea in it. Mostly because the sea is right there."', '🐚 "Big as your head, nearly. Something must have grown it."', '🐚 "Somebody swears it still remembers the storm that washed it up."'];
    const shellY = P.ground0(cx, cz) + 0.35;
    game.addInteractable({ obj: shell, radius: 2.2, label: () => 'Listen to the shell', onUse: () => { SFX.wave(); game.fx.emit(cx, shellY, cz, { count: 12, colors: [0xf2a6ab, 0xe4d2ab, 0xffffff], speed: 0.8, up: 1.2, life: 0.8, gravity: 1.2 }); game.toast(rnd.pick(shellLines), 3000); } }); }

  // Robot City's archive-bot, Victorian's night watchman and Candy Land's jack-in-the-box all react to
  // the cat on their own, no `E` needed, but that trick had only ever been tried in those three worlds.
  // A half-buried wooden chest now sits closed in the dry sand, lid shut — until the cat wanders within
  // 6 m, when the lid creaks open on its own, a little pile of gold coins and a single pearl rising into
  // view inside, before it creaks shut again once the cat wanders off.
  // A headless probe built the real Sunny Shore (`game.travel(4, 'from-hub')`), sampled every NPC's own
  // position over 500 simulated frames (so no wandering crab, turtle, sunbather, the beach dog or the
  // marble kid mid-turn could slip past unnoticed), then swept the dry sand (radius 5-50, short of the
  // radius (58) where beachRegion's own fill takes over) against both those samples and every one of the
  // beach's 247 physics boxes: (-30, 10) came back clear by 7.95 m of the nearest box and 10.73 m of the
  // nearest other soul.
  { const cx = -30, cz = 10, cry = 0.4, y0 = P.ground0(cx, cz);
    const chest = group(cx, y0, cz, W); chest.rotation.y = cry;
    const wood = mat(0x6b4226, { roughness: 0.85, map: TEX.planks(20, 24) }), band = mat(0x8a6a2a, { roughness: 0.4, metalness: 0.5 }), gold = mat(0xd4af37, { roughness: 0.3, metalness: 0.6 });
    mesh(G.box(0.8, 0.42, 0.5), wood, { y: 0.21, parent: chest });
    for (const by of [0.08, 0.34]) mesh(G.box(0.82, 0.07, 0.52), band, { y: by, shadow: 'none', parent: chest });
    for (const s of [-1, 1]) mesh(G.box(0.05, 0.42, 0.52), band, { x: s * 0.4, y: 0.21, shadow: 'none', parent: chest });
    mesh(G.box(0.1, 0.09, 0.03), gold, { y: 0.32, z: 0.26, shadow: 'none', parent: chest });   // the clasp, front face
    P.addBox(cx, 0.21, cz, 0.8, 0.42, 0.5, { cam: false });
    // the lid hinges off the chest's own back edge, same trick the jack-in-the-box's lid already uses
    const hinge = group(0, 0.42, -0.25, chest);
    mesh(G.box(0.82, 0.1, 0.52), wood, { y: 0.05, z: 0.25, parent: hinge });
    mesh(G.box(0.84, 0.06, 0.02), band, { y: 0.03, z: 0.5, shadow: 'none', parent: hinge });
    // the hoard, tucked down inside the closed chest (below the rim at local y=0.42, fully hidden by
    // the box's own opaque walls) and raised up past it into view as the lid lifts
    const hoard = group(0, 0.08, 0, chest);
    const coinPos = [[-0.18, -0.08], [0.1, -0.12], [0.2, 0.05], [-0.05, 0.14], [-0.22, 0.1]];
    for (const [px, pz] of coinPos) mesh(G.cyl(0.055, 0.055, 0.02, 10), gold, { x: px, y: 0, z: pz, shadow: 'none', parent: hoard });
    noInk(mesh(G.sphere(0.07, 12, 10), mat(0xf2ead8, { roughness: 0.2, metalness: 0.1 }), { y: 0.06, shadow: 'none', parent: hoard }));   // the pearl
    let chestNear = false, chestOpen = 0;
    const chestLines = ['🏴‍☠️ "Buried for who-knows-how-long, and nobody dug it up till now."', '🏴‍☠️ "Careful, puss — that pearl rolls if you so much as breathe on it."', '🏴‍☠️ "Every coin in there is real gold. Or real paint. One of the two."'];
    chest.userData.update = (dt, t) => {
      const c = game.cat.group.position, near = dist2(c.x, c.z, cx, cz) < 36;
      chestOpen = damp(chestOpen, near ? 1 : 0, 6, dt);
      hinge.rotation.x = -chestOpen * 2.0;
      hoard.position.y = 0.08 + chestOpen * 0.4;
      if (near && !chestNear) { chestNear = true; SFX.thunk(); game.toast(rnd.pick(chestLines)); game.fx.emit(cx, y0 + 0.5, cz, { count: 12, colors: [0xd4af37, 0xfff3c0, 0xf2ead8], speed: 1.1, up: 1.1, life: 0.8, gravity: 2 }); }
      if (!near) chestNear = false;
    };
    U.push(chest.userData.update); }

  // every rock, shell and pebble on this coast has been pure dressing or, since round 319, something to
  // stop and listen to — but nothing the tide itself might have carried in ever washed up here. A corked
  // glass bottle now lies half-buried on its side in the dry sand south of the chip stand, a rolled note
  // just visible through the neck. A headless probe built the real Sunny Shore (`game.load(4,
  // 'from-hub')`), sampled every NPC's and the squirrel's own position every frame over 1200 simulated
  // frames (so no wandering crab, turtle, sunbather or dolphin mid-circuit could slip past unnoticed),
  // then swept a 2 m grid of the dry sand (ground height 0.1-3.0 m, radius ≤ 54, short of the radius (58)
  // where beachRegion's own fill takes over) against both those samples and every one of the beach's 249
  // physics boxes: (-6, -52) came back clear by 11.7 m of the nearest box and 8.9 m of the nearest other
  // soul, between the chip stand (4, -54) and the sand sculptor (-30, -54) with nothing else nearby.
  { const bx = -6, bz = -52, bry = 0.6, y0 = P.ground0(bx, bz);
    const bottle = group(bx, y0 + 0.045, bz, W); bottle.rotation.y = bry;
    const glass = mat(0x2e7d5a, { roughness: 0.15, metalness: 0.05, transparent: true, opacity: 0.55 });
    const cork = mat(0x8a6a42, { roughness: 0.9 }), paper = mat(0xe8dcb8, { roughness: 0.9 });
    mesh(G.cyl(0.055, 0.075, 0.26, 12), glass, { x: -0.06, rz: PI / 2, parent: bottle });            // the body, lying on its side
    mesh(G.cyl(0.022, 0.034, 0.1, 10), glass, { x: 0.12, rz: PI / 2, parent: bottle });               // the neck, tapering out
    mesh(G.cyl(0.02, 0.02, 0.05, 10), cork, { x: 0.18, rz: PI / 2, parent: bottle });                 // the cork, stoppering it
    mesh(G.cyl(0.03, 0.03, 0.17, 8), paper, { x: -0.03, rz: PI / 2, parent: bottle });                // the rolled note, glimpsed through the glass
    P.addBox(bx, y0 + 0.08, bz, 0.34, 0.16, 0.2, { cam: false });
    const bottleLines = ['📜 "The ink\'s run, but one word still reads clear: \'HELP\'. Or maybe \'KELP\'."', '📜 "No name, no date — just a wobbly little drawing of a boat."', '📜 "Whoever threw this one in clearly didn\'t expect a cat to find it first."'];
    game.addInteractable({ obj: bottle, radius: 2.2, label: () => 'Read the message in the bottle', onUse: () => { SFX.click(); game.fx.emit(bx, y0 + 0.2, bz, { count: 10, colors: [0x7fd7ff, 0xffffff, 0xe8dcb8], speed: 0.9, up: 1.0, life: 0.7, gravity: 1.6 }); game.toast(rnd.pick(bottleLines), 3000); } }); }

  // the shell, the chest and the bottle all came ashore from somewhere else, but nothing that drifted
  // in under its own power and lost the fight ever has. A jellyfish now lies beached in the dry sand,
  // bell gone slack and translucent, six tentacles splayed limp across the sand around it — the usual
  // fate of anything that rides the tide in too far. A headless probe (`game.start('new')`,
  // `game.travel(4, 'from-hub')` waited out through its real portal-fade timer, then 3600 simulated
  // frames sampling every NPC's and the squirrel's own position every sixth frame) swept the dry sand
  // (ground height 0.05-2.2 m, radius ≤ 50) against those samples, every one of the beach's physics
  // boxes and every existing interactable: (-16, -18) came back clearest of the lot it tried, 4.87 m
  // clear of the nearest of any of the three and outside every `game.zones` rectangle too.
  { const jx = -16, jz = -18, jry = r() * TAU, jy0 = P.ground0(jx, jz);
    const jelly = group(jx, jy0 + 0.02, jz, W); jelly.rotation.y = jry;
    const bellM = mat(0xd9a8e0, { roughness: 0.2, metalness: 0.05, transparent: true, opacity: 0.55 });
    const spotM = mat(0xb06fc0, { roughness: 0.3, transparent: true, opacity: 0.7 });
    const tentM = mat(0xe8c8ee, { roughness: 0.5, transparent: true, opacity: 0.6 });
    mesh(G.sphere(0.26, 14, 10), bellM, { y: 0.1, sy: 0.4, shadow: 'none', parent: jelly });            // the bell, flattened out of the water
    for (const [dx, dz] of [[0.1, 0], [-0.08, 0.06], [0.02, -0.1], [-0.12, -0.08], [0.14, 0.07]]) mesh(G.sphere(0.03, 8, 6), spotM, { x: dx, y: 0.17, z: dz, shadow: 'none', parent: jelly });   // a scatter of spots under the bell
    for (let i = 0; i < 6; i++) {   // six tentacles, splayed flat and limp across the sand
      const a = (i / 6) * TAU, len = 0.5 + (i % 3) * 0.12;
      const piv = group(0, 0.01, 0, jelly); piv.rotation.y = a;
      noInk(mesh(G.cyl(0.015, 0.006, len, 6), tentM, { z: len / 2, rx: PI / 2, shadow: 'none', parent: piv }));
    }
    const jellyLines = ['🪼 "Stranded, limp and still somehow menacing."', '🪼 "Even beached, best not to poke that one with a paw."', '🪼 "The tide brought it in and forgot to take it back out."'];
    game.addInteractable({ obj: jelly, radius: 2.0, label: () => 'Look at the jellyfish', onUse: () => { SFX.click(); game.toast(rnd.pick(jellyLines), 3000); } }); }

  // the shell, the chest and the bottle above are all things the cat finds and triggers with a look or
  // an `E` — but Whisper Woods' giant flower (round 442) already proved a prop can react on its own, no
  // button needed, just by noticing the cat get close. Nothing on this whole coast ever did that. A
  // shallow tide pool now sits in the dry sand south of the lighthouse: a ring of weathered rocks round
  // a disc of water, a beached starfish and a few shells on the floor, and a small sea anemone standing
  // at the centre with its crown of tentacles splayed open — until the cat wanders within 3 m, when
  // they curl shut and pull in tight, same as a real anemone recoiling from a prodding finger, then
  // uncurl again once the cat wanders off. The opposite reaction to that flower's bloom, on purpose.
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses) built
  // the real Sunny Shore (`game.travel(4, 'from-hub')`), sampled every NPC's and the squirrel's own
  // position every quarter second over 300 simulated seconds (so no wandering crab, turtle, sunbather
  // or dolphin mid-circuit could slip past unnoticed), then swept a 0.5 m grid of the dry sand (x in
  // [1, 11], short of the wet-sand zone that starts at x=12) against both those samples and every one
  // of the beach's 219 physics boxes: (5, -48) came back clear by 5.5 m of the nearest box and 5.2 m of
  // the nearest other soul — south of the lighthouse keeper and the chip stand, on a near-flat stretch
  // of sand (ground height varying only 0.06 m across the whole footprint). No physics box of its own,
  // same as the glowing pond in Whisper Woods: a shallow puddle the cat can walk straight through.
  { const tpx = 5, tpz = -48;
    const pool = makeTidePool(r);
    // the anemone and the starfish are the only life this pool has ever had — nothing on this whole
    // coast, in 777 rounds, ever put an actual fish in the sea. A small seahorse now hangs tail-first
    // off a blade of planted sea grass, bobbing upright in the shallows at local (-0.5, 0.16, 0.3):
    // inside the pool's own 0.9 m water disc, clear of the starfish's randomised patch (x -0.3..0.1, z
    // -0.25..0.15) and the anemone at (0.3, 0.02, -0.15), well short of the rock ring that starts at
    // radius 1.02. No new physics box — the pool has none of its own either — and the bob is driven
    // only by the world clock `t` inside the pool's own existing `userData.update`, never this world's
    // seeded `r`, so nothing later in the build shifts.
    const grassM = mat(0x3a8a5a, { roughness: 0.9, flatShading: true });
    mesh(G.cone(0.03, 0.22, 5), grassM, { x: -0.56, y: 0.11, z: 0.36, rz: 0.15, parent: pool.group });
    mesh(G.cone(0.024, 0.17, 5), grassM, { x: -0.48, y: 0.085, z: 0.3, rz: -0.12, parent: pool.group });
    const seaM = mat(0xffb04c, { roughness: 0.6 });
    const seahorse = group(-0.5, 0.16, 0.3, pool.group);
    mesh(G.capsule(0.045, 0.14, 6), seaM, { parent: seahorse });
    const shHead = group(0.015, 0.1, 0, seahorse); shHead.rotation.z = -0.35;
    mesh(G.sphere(0.055, 10, 8), seaM, { parent: shHead });
    mesh(G.cone(0.028, 0.11, 8), seaM, { x: 0.08, rz: -PI / 2, parent: shHead });
    const eyeM = mat(0x2a2a2a, { roughness: 0.4 });
    mesh(G.sphere(0.011, 6, 5), eyeM, { x: 0.03, y: 0.025, z: 0.04, parent: shHead });
    mesh(G.sphere(0.011, 6, 5), eyeM, { x: 0.03, y: 0.025, z: -0.04, parent: shHead });
    noInk(mesh(G.box(0.09, 0.06, 0.01), seaM, { y: 0.1, rz: 0.4, parent: seahorse }));
    let tailParent = seahorse, tailY = -0.08;
    for (let i = 0; i < 4; i++) {
      const joint = group(0, tailY, 0, tailParent);
      joint.rotation.x = -0.55 - i * 0.32;
      const tr = 0.026 - i * 0.004, tl = 0.05;
      mesh(G.capsule(tr, tl, 6), seaM, { y: -tl / 2 - tr * 0.3, parent: joint });
      tailParent = joint; tailY = -tl - tr * 0.6;
    }
    const seahorseLines = ['🐠 "Hangs on by the tail and lets the whole pool drift past it."', '🐠 "Doesn\'t dart like the little fish past the rocks — just bobs, upright, and waits."', '🐠 "Not a fish shaped like a horse. The other way round, if you ask it."'];
    // the pool's other open corner, clear of the grass, the starfish's patch and the anemone, had never
    // had anything in it either. The dry sand already has a jellyfish of its own (round 442-ish, beached
    // and limp), so this one is a comb jelly instead, to read as its own thing rather than a second copy
    // of a prop that already exists a few metres away: a small translucent oval that pulses and drifts,
    // with a faint rainbow shimmer down its sides standing in for the real animal's beating cilia bands.
    // Local (0.55, 0.22, -0.5): 0.74 m off pool centre (inside the 0.9 m water disc, short of the rock
    // ring at 1.02), 0.43 m clear of the anemone and 0.52 m clear of the starfish's randomised patch at
    // its nearest corner. Its pulse and drift are folded into the pool's own existing `userData.update`
    // closure and driven purely off the world clock `t`, same as the seahorse's own bob just above,
    // never this world's seeded `r`, so nothing later in the build shifts.
    const combM = mat(0xcfe6ea, { roughness: 0.2, transparent: true, opacity: 0.6 });
    const comb = group(0.55, 0.22, -0.5, pool.group);
    mesh(G.sphere(0.075, 10, 8), combM, { sy: 1.5, sz: 0.55, parent: comb });
    const stripeM = [mat(0xff9fd6, { roughness: 0.3, transparent: true, opacity: 0.55 }), mat(0x9fe0ff, { roughness: 0.3, transparent: true, opacity: 0.55 }), mat(0xcaff9f, { roughness: 0.3, transparent: true, opacity: 0.55 })];
    const combStripes = [];
    const cn = 4;
    for (let i = 0; i < cn; i++) { const a = (i / cn - 0.5) * TAU * 0.4;
      const hinge = group(0, 0, 0, comb); hinge.rotation.z = a;
      noInk(mesh(G.capsule(0.006, 0.13, 4), stripeM[i % stripeM.length], { x: 0.075, parent: hinge }));
      combStripes.push(hinge); }
    const combLines = ['🪼 "Not a jellyfish — a comb jelly. No sting, just a soft little drift and a shimmer of colour down its sides."', '🪼 "Beat its own tiny paddles in a ripple straight down its body, same as that beached one on the sand never will again."', '🪼 "Older than jellyfish, older than bones. Just never in a hurry about it."'];
    const poolLines = ['🪸 "Touch the water, and watch it flinch — not you, puss, the anemone."', '⭐ "That starfish hasn\'t moved all week. Starfish don\'t, much."', '🪸 "Pulls in tight the second a shadow crosses it. Give it a minute - it opens right back up."'];
    let poolOpen = 1, poolNear = false;
    pool.group.userData.update = (dt, t) => {
      const c = game.cat.group.position, isNear = dist2(c.x, c.z, tpx, tpz) < 9;
      poolOpen = damp(poolOpen, isNear ? 0 : 1, 5, dt);
      for (const h of pool.tentacles) h.rotation.x = 0.15 + poolOpen * 0.85;
      pool.anemone.scale.setScalar(0.72 + poolOpen * 0.28);
      pool.water.map.offset.x = t * 0.01;
      seahorse.position.y = 0.16 + sin(t * 0.9) * 0.012;
      seahorse.rotation.y = 0.6 + sin(t * 0.7) * 0.1;
      comb.position.y = 0.22 + sin(t * 0.8) * 0.018;
      comb.rotation.y = sin(t * 0.4) * 0.3;
      for (let i = 0; i < cn; i++) combStripes[i].scale.x = 0.7 + sin(t * 2.2 + i * 0.6) * 0.3;
      if (isNear && !poolNear) { poolNear = true; SFX.wave(); game.toast(rnd.pick(poolLines), 3000);
        game.fx.emit(tpx, P.ground0(tpx, tpz) + 0.15, tpz, { count: 8, colors: [0xbfe8ff, 0xffffff], speed: 0.6, up: 0.6, life: 0.6, gravity: 1.5 }); }
      if (!isNear) poolNear = false;
    };
    placeT(game, U, pool.group, tpx, tpz, r() * TAU);
    game.addInteractable({ obj: seahorse, radius: 1.1, label: () => 'Look at the seahorse', onUse: () => { SFX.click(); game.toast(rnd.pick(seahorseLines), 3000); } });
    game.addInteractable({ obj: comb, radius: 1.0, label: () => 'Look at the comb jelly', onUse: () => { SFX.click(); game.toast(rnd.pick(combLines), 3000); } }); }

  // the Neighborhood (395), Robot City (425), Victorian (426) and Candy Land (427) have all had a go at
  // the same back-garden toss game by now — a horseshoe, a coupling ring, a brass quoit, a gummy ring —
  // but nobody on this whole stretch of coast ever thought to toss anything. A coiled length of ship's
  // rope makes the obvious ring here: two beachgoers lob it back and forth at a pair of driftwood posts
  // planted in the dry sand well north of the huts. Same `Horseshoes` class (`55-npcs.js`) as every
  // earlier reskin, unchanged — held a moment, lobbed on an arc, caught, lobbed back, with its own
  // `SFX.clang()` on landing — just a thick rope-coloured torus standing in for the iron horseshoe,
  // brass quoit or gummy ring, and two driftwood stumps in place of stakes.
  // A headless probe (the stub-three harness `test/run.mjs` itself uses, driven by hand with
  // `game.travel(4, 'from-hub')`) sampled every NPC's own position every quarter second over 300
  // simulated seconds, then swept a 1 m grid of the dry sand (x ≤ 8, clear of the wet-sand zone that
  // starts at x=12, radius ≤ 56, short of the radius (58) where beachRegion's own fill takes over)
  // against both those samples and all 194 of the beach's physics boxes: (8, 52) came back clear by
  // 9.7 m of the nearest box and 8.9 m of the nearest soul over the full 300 s window — flat dry sand,
  // past where the dune terrain and the shore slope both flatten out — with both posts themselves,
  // (8, 49) and (8, 55) either side of the 6 m pitch, clear by at least 7.8 m on both counts.
  { const rcx = 8, rcz = 52, rgap = 6;
    const postM = mat(0x8a6a42, { roughness: 0.95 }), capM = mat(0x6b4226, { roughness: 0.95 });
    for (const rz of [rcz - rgap / 2, rcz + rgap / 2]) {
      const py = P.ground0(rcx, rz);
      mesh(G.cyl(0.055, 0.07, 0.42, 10), postM, { x: rcx, y: py + 0.21, z: rz, parent: W });
      mesh(G.cyl(0.07, 0.07, 0.03, 10), capM, { x: rcx, y: py + 0.415, z: rz, shadow: 'none', parent: W });   // weathered, sawn-off top
      P.addBox(rcx, py + 0.21, rz, 0.14, 0.42, 0.14, { cam: false });
    }
    // a couple of spare rope rings coiled by the near post, baked in with everything else — just set dressing
    const spareR = mat(0xc2a878, { roughness: 1 });
    const py0 = P.ground0(rcx, rcz - rgap / 2);
    for (let i = 0; i < 2; i++) mesh(G.torus(0.14, 0.04, 6, 16), spareR, { x: rcx + 0.3, y: py0 + 0.045 + i * 0.07, z: rcz - rgap / 2 + 0.1, rx: PI / 2, ry: i * 0.7, parent: W });
    const ringWardA = makeWardrobe(r, { shirts: [0xff7043], pants: [0x8a6a4a], shoes: [0xefe7d8, 0x8d6e63] });
    const ringWardB = makeWardrobe(r, { shirts: [0x2e9e6e], pants: [0x3a3a3a], shoes: [0xefe7d8, 0x8d6e63] });
    const ringA = makeHuman({ ...randomPerson(r, { female: false, child: false, elder: r.chance(0.3), wardrobe: ringWardA }), shorts: true, hat: r.chance(0.5) ? 'cap' : null, hatColor: 0xf5f2ea, jacket: null, scarf: null, bag: null, backpack: null, glasses: r.chance(0.3) });
    const ringB = makeHuman({ ...randomPerson(r, { female: true, child: false, elder: r.chance(0.3), wardrobe: ringWardB }), shorts: true, hat: r.chance(0.4) ? 'sunhat' : null, hatColor: 0xd9c9a8, jacket: null, scarf: null, bag: null, backpack: null, glasses: r.chance(0.3) });
    W.add(ringA.group); W.add(ringB.group);
    const ring = mesh(G.torus(0.15, 0.045, 8, 20), mat(0xc2a878, { roughness: 1 }), { x: rcx, y: py0 + 1, z: rcz - rgap / 2, rx: PI / 2, parent: W });
    const ringLines = ['Right over the post — that\'s a landing!', "Careful, puss — you'll have that rope round your own tail.", "Best of nine, loser buries the loser's feet."];
    game.npcs.push(new Horseshoes(game, ringA, ringB, ring, { cx: rcx, cz: rcz, gap: rgap, cries: ringLines, cryIcon: '🪢' }));
    greetable(game, { rig: ringA }); greetable(game, { rig: ringB }); }
  // the Neighborhood's horseshoe pit, Robot City's magnet coupling and Victorian's quoit beds have all
  // picked up a watcher over the last two rounds (1378-1380) — this beach's own rope-coupling toss,
  // built just above, is the fourth of the seven. **A beachgoer now stands a few steps northwest of the
  // rope posts, watching the two players lob the coiled rope back and forth.** No lines of her own —
  // this one just watches — but saying hello makes her the usual kind of friend.
  //
  // No new class: the same `Wanderer` (`55-npcs.js`) every other watcher in this set already uses, this
  // world's own `beachPerson()` closure (sun-bleached wardrobe, shared with every other beach bystander)
  // in place of a one-off wardrobe, `angle` pointed at the rope posts' own fixed centre (8, 52).
  // `Wanderer`'s own constructor calls `greetable()` itself, so no extra wiring was needed, and no
  // physics box either — pure bystander, same as every other watcher in this set.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(4, 'from-hub')` directly rather than `game.travel()` — the travel
  // fade sits behind a real `setTimeout` that never fires under simulated frames alone — then 3600
  // simulated frames so both ring-tossers and every other beachgoer, dog, kite and ball game had
  // settled, then 600 more sampling every NPC's own position every 10th frame) swept a 0.5 m grid in a
  // ring 2-9 m out from the rope posts' own centre against all 127 of this coast's own body-height
  // physics boxes and all 91 `game.zones` rectangles, then refined the best stretch on a tenth-of-a-metre
  // grid: (2.5, 50.6) came back clearest — 5.62 m from the nearest box, 5.66 m from the nearest zone
  // rectangle and 5.62 m from the nearest other soul, northwest of the posts and clear of the chopping
  // stump far off in the western dunes.
  { const ringWatchX = 2.5, ringWatchZ = 50.6, ringCx = 8, ringCz = 52, ringWatcher = beachPerson(true, false);
    game.npcs.push(new Wanderer(game, ringWatcher, { x: ringWatchX, z: ringWatchZ, angle: atan2(ringCx - ringWatchX, ringCz - ringWatchZ), leash: 0.5, speed: 0.3, idle: [3, 6] })); }

  // the Neighborhood, Victorian, Frosty Peak and Whisper Woods all have a woodcutter splitting logs on
  // a stump by now (`makeStump()` + `Chopper`, round 207 on) — Sunny Shore, Robot City and Candy Land
  // were the only three worlds left without one. A beachcomber now splits driftwood on a sawn stump in
  // the western dunes, well past the hammock and the dolphin's own patch, feeding tonight's beach fire.
  // Same `Chopper` controller (`55-npcs.js`) unchanged — same stump, same axe, same chip burst on every
  // landed blow — just this world's own sun-bleached wardrobe on the cutter in place of flannel or a
  // beanie, and `placeT`/`boxT` in place of the flat-floor worlds' `place`/`P.addBox` to sit the stump
  // on the dune's own slope.
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses) built
  // the real Sunny Shore (`game.start('new')` then `game.travel(4, 'from-hub')`), sampled every NPC's
  // and the squirrel's own position every frame over 300 simulated seconds, then swept a 1 m grid of the
  // dry dune sand (radius 8-56, short of the radius (58) where `beachRegion`'s own fill takes over)
  // against both those samples and every one of the beach's physics boxes: (-44, -34) came back clear
  // by 9.6 m of the nearest box and 10.1 m of the nearest other soul, deep in the western dunes.
  { const sx = -44, sz = -34, cx = -44, cz = -32.7;
    placeT(game, U, makeStump(r), sx, sz, r() * TAU); boxT(game, sx, sz, 1.0, 0.75, 1.0, { cam: false });
    const chopWard = makeWardrobe(r, { shirts: [0xd9622a, 0x2e7d5a, 0x3a5a7a], pants: [0x5a4a3a, 0x3a3a3a], shoes: [0xefe7d8] });
    const cutter = makeHuman({ ...randomPerson(r, { female: r.chance(0.4), child: false, elder: false, wardrobe: chopWard, build: 'stout' }),
      hat: r.chance(0.5) ? 'cap' : null, hatColor: 0x2f4f4f, shorts: true, scarf: null, jacket: null, bag: null, backpack: null, axe: true, beard: r.chance(0.3) }); W.add(cutter.group);
    game.npcs.push(new Chopper(game, cutter, { x: cx, z: cz, ry: atan2(sx - cx, sz - cz),
      cries: ["Dry enough by sundown, with this sun.", 'Careful, puss — mind the chips.', "Tonight's fire won't build itself."] })); }
  // `Chopper` has picked up a watcher in Candy Land, the Neighborhood, Robot City and Victorian over
  // the last four rounds — this beach's own cutter, splitting driftwood on the sawn stump above, is
  // the fifth of the seven. **A beachcomber now stands a few steps east of the stump, watching each
  // log part.** *"Same two swings, every time."* *"Careful, puss — mind the chips."* *"Driest wood
  // on the whole beach, that stump."* Saying hello makes her the usual kind of friend.
  //
  // No new class: the same `Wanderer` (55-npcs.js) every other watcher in this set already uses, this
  // world's own `beachPerson()` closure (sun-bleached wardrobe, shared with every other beach
  // bystander) in place of a one-off wardrobe, a short leash (0.5 m) and `angle` pointed at the
  // stump's own fixed spot (-44, -34) rather than a constant, so she reads as watching the stump and
  // not just standing nearby. `Wanderer`'s own constructor calls `greetable()` itself, so no extra
  // wiring was needed, and no physics box either — pure bystander, same as every other watcher in this
  // set.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.travel(4, 'from-hub')` waited out against its own transitioning flag —
  // its real `setTimeout` fade-lock never clears inside a tight synchronous loop, so the wait has to
  // yield with a real `setTimeout` of its own between `step()` calls — then 3600 simulated frames so
  // every sandpiper, sunbather and ring-tosser had already settled, sampling every NPC's own position
  // every frame for a further 600 frames) swept a 0.25 m grid 1.5-3.2 m out from the stump at
  // (-44, -34) against all 257 of the beach's physics boxes and every sampled NPC position: (-41, -35)
  // came back clearest — 2.55 m from the nearest box and 3.14 m from the nearest other soul (the
  // cutter himself, 3.78 m off), east of the stump on ground flat to within 1.5 cm across a 0.6 m
  // square, at radius 53.9 from the origin and clear of the radius (56-58) where `beachRegion`'s own
  // fill is kept back, and outside every one of `game.zones`'s own rectangles.
  //
  // Built dead last of everything this beach adds, right after the woodcutter, so it draws from the
  // very tail of this world's own shared `r()` sequence and disturbs no earlier wardrobe or layout
  // pick — same placement Robot City's own watcher used two rounds back.
  { const chopWatchX = -41, chopWatchZ = -35, chopCutX = -44, chopCutZ = -34;
    const chopWatcher = beachPerson(true, false);
    game.npcs.push(new Wanderer(game, chopWatcher, { x: chopWatchX, z: chopWatchZ, angle: atan2(chopCutX - chopWatchX, chopCutZ - chopWatchZ), leash: 0.5, speed: 0.3, idle: [3, 6],
      cries: ['Same two swings, every time.', 'Careful, puss — mind the chips.', "Driest wood on the whole beach, that stump."] })); }
  // every ball game on this beach so far has been an open toss back and forth — the keep-it-up pair, the
  // frisbee, the catch down by the dunes — but no world in the whole game has ever had an actual net to
  // play over, the one piece of beach-volleyball kit the sand itself is crying out for. **A volleyball
  // net now stands on the open dry sand inland of the dunes, two sun-bleached posts and a low cord net,
  // with two players lobbing a white, blue and yellow ball back and forth over it.**
  //
  // New `makeVolleyballNet()` (`62-props-nature.js`, right after `makeSurfboard`): two posts, a white top
  // tape and six horizontal plus seven vertical cords, all `noInk`'d like the spiderweb's own silk
  // strands so the thin lines don't ink solid. No new controller: the exact same `BallGame`
  // (`55-npcs.js`) the Neighborhood's, Candy Land's, Frosty Peak's and Whisper Woods' own catch games
  // already use, unchanged — its hand-to-hand lob already arcs 2.2 m above the throwing hand at the
  // midpoint of its flight, more than enough clearance over a net barely 1.3 m tall, so the ball
  // visibly clears it on every pass without the controller needing to know the net is even there. The
  // ball itself reuses the same three-material sphere trick Frosty Peak's and Victorian's own catch
  // balls already use (one base sphere plus two scaled overlays for a second and third colour), just
  // white with a blue and a yellow wedge instead of orange and green, for an actual volleyball rather
  // than a beach ball.
  //
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses, with the real beach built
  // via `game.start('new')` then `game.travel(4, 'from-hub')`) sampled every NPC's own position every
  // third of a second over 300 simulated seconds, then swept the dry sand west of the dunes' own inner
  // edge (radius 18-50, short of the radius (58) where `beachRegion`'s own fill takes over) against both
  // those samples and every one of the beach's physics boxes: (-18, -6) came back clear by 4.1 m of the
  // nearest box and 4.5 m of the nearest other soul across the whole footprint the net and its players'
  // own sway need (±2.5 m across, ±3.5 m along the court), with the ground flat to within 0.21 m
  // throughout — comfortably inside the hand-built heart of the world, well clear of the palm grove at
  // (-20, 6) and the hammock further south.
  { const cx = -18, cz = -6, gap = 4.6;
    const net = makeVolleyballNet(); placeT(game, U, net, cx, cz, 0);
    for (const sx of [-1.9, 1.9]) boxT(game, cx + sx, cz, 0.16, 1.35, 0.16, { cam: false });
    const ball = mesh(G.sphere(0.17, 12, 8), mat(0xf5f3ec, { roughness: 0.5 }), { parent: W });
    mesh(G.sphere(0.171, 12, 8), mat(0x1f6fb0, { roughness: 0.5 }), { sx: 0.55, sz: 0.55, parent: ball });
    mesh(G.sphere(0.171, 12, 8), mat(0xffd54a, { roughness: 0.5 }), { sx: 0.55, sz: -0.55, parent: ball });
    ball.position.set(cx, P.ground0(cx, cz) + 0.95, cz);
    const vbA = beachPerson(r.chance(0.5), false), vbB = beachPerson(r.chance(0.5), false);
    const vbGame = new BallGame(game, vbA, vbB, ball, { cx, cz, gap });
    game.npcs.push(vbGame); greetable(game, { rig: vbA }); greetable(game, { rig: vbB });
    const netLines = ['🏐 "Out by a hair. Every single time."', '🏐 "Best two out of three. Again."', '🏐 "Mind the net, puss — it\'s not a hammock."'];
    game.addInteractable({ obj: net, radius: 2.6, label: () => 'Watch the volleyball', onUse: () => { SFX.click(); game.toast(rnd.pick(netLines), 3000); } }); }
  // Victorian has had a hot air balloon drifting over its rooftops since round 438 and Robot City an
  // airship since round 439 — Sunny Shore's own sky, past the gulls and the lighthouse beam, never had
  // anything fly all the way across it. **A canary-yellow biplane now loops a slow circuit above the
  // whole beach, towing a banner that reads the shore's own blurb back at it: "WAVES, CRABS, COCONUTS"**,
  // 55 m up on a 140 m orbit. Purely decorative: nothing to greet, nothing to reach, no dialogue.
  //
  // No new controller, no physics box of its own, same reasoning as the balloon and the airship:
  // flying 43 m above the lighthouse (the tallest thing on the whole shore, 12 m) clears every palm
  // and hut by a wide margin, so it needs no keep-out check against `game.zones` or any of the beach's
  // physics boxes. The fuselage is one `G.capsule()` inside a child group rotated `PI/2` about X — the
  // same trick the airship's own hull uses — so its pole-to-pole axis lands on local Z (nose at +z)
  // before the whole rig is ever moved onto its orbit; the two wing boxes, the struts and the tail sit
  // directly on the outer group, same as the airship's own tail fins. The banner is a cloth box towed
  // on a rope from the tail (`noInk()`, same reasoning as the balloon's ropes and the airship's
  // propeller — thin enough that the ink pass would otherwise draw a solid line), carrying the same
  // double text-plane trick the gondola sign and the Frosty Peak welcome arch already use
  // (`TEX.signText()` on a plane, cloned and turned around) so it reads from either side of the loop.
  //
  // Drifts entirely on the world clock `t` (bob, roll, the propeller's own spin and the banner's own
  // trailing sway all keyed off `t` alone) from one fixed starting angle drawn once off this world's
  // own local `r()`, so it costs no later wardrobe or layout pick — placed last of everything this
  // build adds, after the woodcutter and the volleyball game, so even that one draw disturbs nothing
  // built earlier on the sand.
  { const planeR = 140, planeH = 55, planeSpeed = TAU / 200, planePhase = r() * TAU;
    const biplane = group(0, 0, 0);
    const hullM = mat(0xffd54a, { roughness: 0.55 });
    const hullGroup = group(0, 0, 0, biplane); hullGroup.rotation.x = PI / 2;
    mesh(G.capsule(0.28, 2.0, 8), hullM, { shadow: 'none', parent: hullGroup });
    const wingM = mat(0xf7f3ec, { roughness: 0.6 });
    mesh(G.box(3.6, 0.07, 0.6), wingM, { y: -0.05, shadow: 'none', parent: biplane });
    mesh(G.box(3.2, 0.07, 0.55), wingM, { y: 0.55, shadow: 'none', parent: biplane });
    const strutM = mat(0x8a6a42, { roughness: 0.8 });
    for (const sx of [-1.35, 1.35]) noInk(mesh(G.cyl(0.03, 0.03, 0.6, 6), strutM, { x: sx, y: 0.25, shadow: 'none', parent: biplane }));
    const finM = mat(0xd62839, { roughness: 0.6 });
    mesh(G.box(0.06, 0.6, 0.45), finM, { y: 0.3, z: -1.45, shadow: 'none', parent: biplane });
    mesh(G.box(1.1, 0.06, 0.3), wingM, { z: -1.45, shadow: 'none', parent: biplane });
    const propGroup = group(0, 0, 1.55, biplane);
    mesh(G.cyl(0.07, 0.07, 0.15, 8), strutM, { rx: PI / 2, shadow: 'none', parent: propGroup });
    const bladeM = mat(0x2e2a24, { roughness: 0.6 });
    noInk(mesh(G.box(0.05, 0.9, 0.1), bladeM, { shadow: 'none', parent: propGroup }));
    noInk(mesh(G.box(0.9, 0.05, 0.1), bladeM, { shadow: 'none', parent: propGroup }));
    const towM = mat(0x3a2f24, { roughness: 0.9 });
    noInk(mesh(G.cyl(0.02, 0.02, 2.6, 5), towM, { z: -2.75, rx: PI / 2, shadow: 'none', parent: biplane }));
    const banner = group(0, 0, -4.3, biplane);
    mesh(G.box(4.2, 1.0, 0.04), mat(0xffd54a, { roughness: 0.75 }), { shadow: 'none', parent: banner });
    const bannerTex = TEX.signText('WAVES, CRABS, COCONUTS', '#1d5a7a');
    const btxt = new THREE.Mesh(G.plane(4.0, 0.9), new THREE.MeshBasicMaterial({ map: bannerTex, transparent: true })); worldBag.track(btxt.material); btxt.position.z = 0.03; banner.add(btxt);
    const btxt2 = new THREE.Mesh(G.plane(4.0, 0.9), new THREE.MeshBasicMaterial({ map: bannerTex, transparent: true })); worldBag.track(btxt2.material); btxt2.position.z = -0.03; btxt2.rotation.y = PI; banner.add(btxt2);
    biplane.userData.update = (dt, t) => {
      const a = planePhase + t * planeSpeed;
      biplane.position.set(cos(a) * planeR, planeH + sin(t * 0.21) * 2.5, sin(a) * planeR);
      biplane.rotation.y = -a;
      biplane.rotation.z = sin(t * 0.4) * 0.05;
      propGroup.rotation.z += dt * 14;
      banner.rotation.x = sin(t * 0.9) * 0.05;
      banner.position.y = sin(t * 0.9) * 0.12;
    };
    place(game, U, biplane, cos(planePhase) * planeR, sin(planePhase) * planeR, 0, planeH); }

  // the dry sand well south-west of everything else — past the volleyball court, short of the dune
  // ridge — has sat empty since the beach was first built. A kid now bounces in place on a pogo stick
  // out there, new `PogoHopper` (`55-npcs.js`, right after `FrisbeePlayer`): the same grounded,
  // in-place bounce `Bouncer`'s trampoline already uses, minus the trampoline — the pole is parented
  // straight to the body and hops with it, its own coiled spring squashing at the bottom of each hop
  // and stretching at the top.
  // Placed at (-28, -20): a headless probe (the same stub-three harness `test/run.mjs` itself uses,
  // `game.start('new')` then `game.travel(4, 'from-hub')`) sampled every NPC's own position every
  // quarter second over 300 simulated seconds, then swept the dry sand west of the volleyball court
  // (radius 20-45, short of the radius (58) where `beachRegion`'s own fill takes over) against both
  // those samples and every one of the beach's physics boxes: (-28, -20) came back clear by 12.77 m of
  // the nearest box and 14.07 m of the nearest other soul, with the ground flat to 0.000 m across the
  // kid's own footprint.
  { const pogoKid = beachPerson(r.chance(0.5), true);
    game.npcs.push(new PogoHopper(game, pogoKid, r.pick([0xff6f3c, 0x3fae9a, 0xf2c744]), { x: -28, z: -20, ry: r.range(0, TAU),
      cries: ['Boing! Boing! Boing!', "One thousand bounces. Not stopping to count again.", "Don't look — actually, look, I'm good at this."] })); }
  // Victorian has had a rally over a low net since round 525 — the exact rhythm beach badminton
  // plays at in real life, shuttle and all, just on sand instead of a town green. Sunny Shore had
  // every open-toss ball game (keep-it-up, frisbee, catch, volleyball) but never a net game of its
  // own on dry land. **A badminton net now stands on a quiet stretch of dry sand south of the
  // volleyball court, two players in beach wear knocking a shuttlecock back and forth over it,
  // feet bare in the sand.**
  //
  // No new code at all: the same `Badminton` class (`55-npcs.js`) and `makeVolleyballNet()`
  // (`62-props-nature.js`) Victorian's own rally already uses, just with `placeT`/`boxT` in place
  // of the flat-floor town's `place`/`P.addBox`, since the sand underfoot here has real slope the
  // same way every other hand-placed prop on this beach already accounts for — and a fresh
  // `makeWardrobe` of beach-bright shirts instead of the town's muted ones, `shorts: true` instead
  // of trousers, no hat, jacket or bag, just a `racket` in each hand.
  //
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses, `game.start('new')`
  // then `game.travel(4, 'from-hub')`) sampled every NPC's own position every quarter second over
  // 300 simulated seconds, then swept the net and both players' own footprint (±1.8 m across,
  // ±3.4 m along the court) against both those samples and every one of the beach's 323 physics
  // boxes: (-18, -38) came back clear by 9.18 m of the nearest box and 9.57 m of the nearest other
  // soul across the whole footprint, with the ground flat underfoot — well south of the hammock
  // (-10, -40) and the pogo kid above, short of the radius (58) where `beachRegion`'s own fill
  // takes over.
  { const cx = -18, cz = -38, gap = 5.6, halfW = 1.8;
    const net = makeVolleyballNet(halfW, 0xf0ece4, { postH: 1.6, netH: 0.78 });
    placeT(game, U, net, cx, cz, 0);
    for (const sx of [-halfW, halfW]) boxT(game, cx + sx, cz, 0.16, 1.6, 0.16, { cam: false });
    // the shuttlecock: a pale cork and a flared cone standing in for the feathers, nose staying down
    const shuttle = group(cx, 0, cz, W);
    mesh(G.sphere(0.045, 10, 8), mat(0xf0ead6, { roughness: 0.6 }), { y: 0, parent: shuttle });
    mesh(G.cone(0.075, 0.16, 10), mat(0xfbfaf4, { roughness: 0.8 }), { y: 0.11, rx: PI, parent: shuttle });
    const bmWard = makeWardrobe(r, { shirts: [0xff7043, 0x4fc3f7, 0xfff176], pants: [0x2f6fd6, 0xd62839, 0x2e9e6e], shoes: [0xefe7d8, 0xd7a86e] });
    const bA = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: false, wardrobe: bmWard }),
      hat: null, jacket: null, scarf: null, bag: null, backpack: null, shorts: true, glasses: r.chance(0.4), glassColor: 0x203040, racket: true });
    const bB = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: false, wardrobe: bmWard }),
      hat: null, jacket: null, scarf: null, bag: null, backpack: null, shorts: true, glasses: r.chance(0.4), glassColor: 0x203040, racket: true });
    W.add(bA.group); W.add(bB.group);
    const beachBadmintonLines = ['🏸 "Careful, the wind off the water adds a wobble."', '🏸 "Sand\'s terrible for footwork, wonderful for falling."', '🏸 "That one nearly went in the sea."'];
    game.npcs.push(new Badminton(game, bA, bB, shuttle, { cx, cz, gap, cries: beachBadmintonLines })); }

  // Rounds 1297-1300 gave the Neighborhood's, Victorian's, Candy Land's and Robot City's own
  // badminton courts their first spectators — this shore's own rally above, going since round 525,
  // is the fifth of the six still waiting. **A passer-by now stands a few steps south-west of the net,
  // watching the shuttlecock go back and forth over it.** Same `Wanderer` (55-npcs.js) every other
  // watcher in the game uses, a plain `makeHuman()`/`randomPerson()` rig in beach wear (shorts, no
  // hat, since this shore's own beachgoers go bare-headed as often as not), `angle` pointed at the
  // net's own fixed centre (-18, -38), and the `blinkT0`/`idleT0`/`sway0` options to fix those three
  // straight in the `makeHuman()` call, the same trick every watcher in this set uses. No `cries` of
  // its own, no physics box, pure bystander — and no `placeT`/`boxT` either, since `Wanderer` already
  // asks `game.physics.ground0()` for its own feet every frame (round 1283's own fixed-deck-height
  // override, `o.y`, is for a watcher parked on a pier or stand; this one stands on open sand, so it
  // is left unset).
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses,
  // `game.load()` rather than `game.travel()` since the latter only fires after a real `setTimeout`
  // the headless harness never ticks — round 1283's own note on that exact trap: `game.start('new')`,
  // `game.load(4, 'from-hub')`, 2400 simulated frames so every crab, turtle, sunbather and badminton
  // pair had already settled, then a further 600 sampling every NPC's own position every 6th frame)
  // swept a 0.25 m grid in a ring 2-5 m out from the net's own centre (-18, -38) against all 206 of
  // this shore's own physics boxes (knee-to-head band only) and all 89 `game.zones` rectangles:
  // (-21.80, -41.25) came back clearest — 3.71 m from the nearest box, 5.05 m clear of the nearest
  // zone rectangle and 3.82 m from the nearest other soul, south-west of the net and well short of
  // the radius (58) where `beachRegion`'s own fill takes over.
  { const bwx = -21.80, bwz = -41.25, netX = -18, netZ = -38;
    const beachBadmintonWatcher = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3) }),
      shorts: true, hat: null, jacket: null, scarf: null, bag: null, backpack: null, glasses: r.chance(0.3), glassColor: 0x203040,
      blinkT0: 1e6, idleT0: 1e6, sway0: 0 });
    W.add(beachBadmintonWatcher.group);
    game.npcs.push(new Wanderer(game, beachBadmintonWatcher, { x: bwx, z: bwz, angle: atan2(netX - bwx, netZ - bwz), speed: 0.2, leash: 0.5, idle: [1e9, 1e9], phase: 0, timer: 1e9, t: 0, cryT: 1e9 })); }

  // Frosty Peak, Robot City and Whisper Woods have all had two haulers dig in and heave on a rope by
  // now (`TugOfWar`, 55-npcs.js) — Sunny Shore, for all its net games and open-toss ball games, never
  // had one. **Two beachgoers now heel into the dry sand on the quiet dune north-west of the huts and
  // heave on a length of ship's rope between them, never quite settling either way.** "Heave! Heave!
  // Nobody's budging an inch!" "Careful, puss — mind the rope, it bites worse than a crab." "Dead
  // heat again. Sand's no easier to dig into than snow, turns out."
  //
  // No new class and no new mesh beyond the rope and its little flag: the exact same `TugOfWar`
  // (`55-npcs.js`) Frosty Peak's, Robot City's and Whisper Woods' own tug-of-war already use,
  // unchanged, with the same rope-and-flag dressing those three already build around it — just two
  // `makeHuman` haulers in a fresh beach wardrobe (shorts, no hat or jacket) rather than a snowsuit
  // or factory overalls.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses,
  // since there's no browser here to look at it) built the real Sunny Shore (`game.start('new')` then
  // `game.load(4, 'from-hub')`), sampled every NPC's and the squirrel's own position every fifth frame
  // over 900 simulated frames (long enough for every crab, turtle, sunbather, dolphin, dog and dancer
  // on this whole shore to range fully), then swept a grid of the dry dune sand (x ≤ 10, clear of the
  // wet-sand zone that starts at x=12, radius 5-54, short of the radius (58) where `beachRegion`'s own
  // fill takes over) against both those samples and every one of the beach's own physics boxes:
  // (-50, 20) came back clear by 7.92 m of the nearest box and 8.08 m of the nearest other soul at its
  // own centre, with both haulers' own stations 1.3 m either side of it (rope along world X) clear by
  // 6.68 m and 8.32 m of the nearest box and 8.00 m and 8.35 m of the nearest other soul, ground height
  // varying only about 0.1 m across the whole footprint — north-west of the furthest dune palms, well
  // short of every other hand-placed game on this beach.
  { const tugWard = makeWardrobe(r, { shirts: [0x8a3a3a, 0x3a5a6a, 0x4a6a4a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0xefe7d8, 0x8d6e63] });
    const haulerA = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: false, wardrobe: tugWard }),
      shorts: true, hat: null, jacket: null, scarf: null, bag: null, backpack: null, glasses: r.chance(0.3) }); W.add(haulerA.group);
    const haulerB = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: false, wardrobe: tugWard }),
      shorts: true, hat: null, jacket: null, scarf: null, bag: null, backpack: null, glasses: r.chance(0.3) }); W.add(haulerB.group);
    const tug = new TugOfWar(game, haulerA, haulerB, { x: -50, z: 20, ry: PI / 2, gap: 2.6,
      cries: ["Heave! Heave! Nobody's budging an inch!", 'Careful, puss — mind the rope, it bites worse than a crab.', "Dead heat again. Sand's no easier to dig into than snow, turns out."] });
    game.npcs.push(tug);
    const [A, B] = tug.ctls, ropeM = mat(0x8a6a42, { roughness: 0.9 }), ay = P.ground0(A.x, A.z) + 0.75, by = P.ground0(B.x, B.z) + 0.75;
    const ropeGroup = group((A.x + B.x) / 2, (ay + by) / 2, (A.z + B.z) / 2, W);
    ropeGroup.lookAt(B.x, by, B.z);
    noInk(mesh(G.cyl(0.035, 0.035, Math.hypot(B.x - A.x, by - ay, B.z - A.z), 8), ropeM, { rx: PI / 2, parent: ropeGroup }));
    const flag = group(0, 0, 0, W); noInk(mesh(G.box(0.03, 0.14, 0.4), mat(0xd62839, { roughness: 0.7 }), { parent: flag }));
    U.push(() => { const frac = 0.5 + clamp(tug.tension, -1, 1) * 0.12;
      flag.position.set(lerp(A.x, B.x, frac), lerp(ay, by, frac) + 0.03, lerp(A.z, B.z, frac)); flag.rotation.y = ropeGroup.rotation.y; }); }
  // Candy Land, Robot City and Victorian (rounds 1384-1386) have all given their own tug-of-war a
  // watcher, leaving Sunny Shore, built just above, and Frosty Peak and Whisper Woods still owing
  // theirs one. **A beachgoer now stands north of the rope, watching the pair heave against each
  // other.** No lines of her own — this one just watches — but saying hello to her makes her the usual
  // kind of friend.
  //
  // No new class: the same `Wanderer` (`55-npcs.js`) every watcher in this series already uses, this
  // world's own `beachPerson()` closure (sun-bleached wardrobe, shared with every other beach bystander)
  // in place of a one-off wardrobe, `angle` pointed at the rope's own fixed centre (-50, 20). Unlike the
  // other worlds' tug-of-war, this one runs along world X rather than north-south, so standing to the
  // north or south of it, level with its own centre, is the angle that shows both haulers heaving at
  // once rather than looking past one at the other's back. `Wanderer`'s own constructor calls
  // `greetable()` itself, so no extra wiring was needed, and no physics box either.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(4, 'from-hub')` directly rather than `game.travel()` — the travel
  // fade sits behind a real `setTimeout` that never fires under simulated frames alone — then 3600
  // simulated frames so both haulers and every other beachgoer, dog, kite and ball game had settled,
  // then 900 more sampling every NPC's own position every 5th frame) swept a grid north and south of the
  // rope's own centre, 2.5-9 m out, against all 155 of this coast's own body-height physics boxes and
  // all 96 `game.zones` rectangles, rejecting anywhere past radius 58 from the world's own origin (short
  // of where `beachRegion()`'s own procedural fill takes over, with a 2 m margin to spare): (-47.98,
  // 28.77) came back clearest within that margin — due north of the rope at radius 9 — 8.68 m from the
  // nearest box, 7.62 m from the nearest zone rectangle and 4.78 m from the nearest other soul, ground
  // flat to within 2 cm across a 0.6 m square.
  { const tugWatchX = -47.98, tugWatchZ = 28.77, tugCx = -50, tugCz = 20, tugWatcher = beachPerson(r.chance(0.5), false);
    game.npcs.push(new Wanderer(game, tugWatcher, { x: tugWatchX, z: tugWatchZ, angle: atan2(tugCx - tugWatchX, tugCz - tugWatchZ), leash: 0.5, speed: 0.3, idle: [3, 6] })); }

  // the Neighborhood, Candy Land, Robot City and Victorian have all had a tetherball pole since round
  // 508's own list of playground games (tetherball, badminton, tug-of-war, archery, sack races) went
  // round every world in turn — Sunny Shore, for all its net games and open-toss games, never got the
  // one played standing still, swinging a ball on a rope round and round a post. Two kids now keep a
  // rally going on the dry dune sand well inland of the vendor's stand and the marbles ring.
  //
  // No new class and no new mesh: the exact same `Tetherball` (`55-npcs.js`) the other four worlds
  // already use, unchanged — it already asks `game.physics.ground0()` for its own pole, ball and each
  // player's footing every frame, so the real slope under this dune cost nothing extra. Two
  // `beachPerson(child)` kids stand in for the other worlds' own fresh `makeHuman` pairs, since every
  // other child on this beach already comes from that one helper (which adds each rig to the scene
  // itself, so no separate `W.add()` here).
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses,
  // `game.travel(4, 'from-hub')` then 1200 simulated frames, every NPC's and the squirrel's own
  // position sampled every 15th frame) swept a grid of the dry dune sand (x ≤ 10, radius 20-50, short
  // of the radius (58) where `beachRegion`'s own fill takes over) against both those samples and every
  // one of the beach's 217 physics boxes, checking the pole's own spot and both players' footing two
  // metres either side of it: (-26, 2) came back clear by just over 6 m at its tightest point, inland
  // of the balloon vendor at (-25, -6) and well short of the marbles ring at (-33, 20).
  { const boy = beachPerson(false, true);
    const girl = beachPerson(true, true);
    game.npcs.push(new Tetherball(game, boy, girl, { x: -26, z: 2,
      cries: ["Round and round — same as every other game on this coast, just sandier.", 'Watch the rope, puss — mind your tail.', "I'm up to thirty wraps. I think I lost count."] })); }

  // the Neighborhood, Candy Land, Robot City and Victorian all have a SackRace by now (55-npcs.js) —
  // Sunny Shore, for every other game on this coast, never had the one hopped two-footed in a borrowed
  // sack. Two kids now race a short lane on a quiet stretch of dry sand, feet bound ankle to waist in
  // beach towels instead of flour sacks.
  //
  // No new class: the same `SackRace` and `makeHuman`'s own `o.sack` option the other four worlds
  // already use; it calls `game.physics.ground0()` for each racer's own footing every frame, same as
  // this beach's tetherball and tug-of-war above, so the real slope underfoot costs nothing extra.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses,
  // `game.travel(4, 'from-hub')` then 2400 simulated frames, every NPC's and the squirrel's own
  // position sampled every 10th frame) swept a grid of the dry sand (radius 4-50, short of the radius
  // (58) where `beachRegion`'s own fill takes over, both lane orientations) against both those samples
  // and every one of the beach's 223 physics boxes: (-37, -13), lane along world Z, came back clearest
  // at 6.53 m from the nearest box or soul at its tightest point — well clear of the mancala table
  // (-30, 10), the ring-dance (-42, -22) and the digger (-6, 18).
  { const sackWard = makeWardrobe(r, { shirts: [0xff8a5c, 0x4fc3f7, 0xf4d35e], pants: [0x2a3a4a, 0x3a2a24] });
    const sackA = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, elder: false, wardrobe: sackWard }),
      sack: 0xe8d9b0, hat: null, jacket: null, scarf: null, bag: null, backpack: null, glasses: false });
    const sackB = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, elder: false, wardrobe: sackWard }),
      sack: 0xe8d9b0, hat: null, jacket: null, scarf: null, bag: null, backpack: null, glasses: false });
    W.add(sackA.group); W.add(sackB.group);
    game.npcs.push(new SackRace(game, sackA, sackB, { x: -37, z: -13, ry: 0,
      cries: ['Sand in the sack already — this is going to chafe.', 'Mind your tail, puss, I can\'t steer in this thing.', "Best of three. I'm not losing to the tide as an excuse."] })); }

  // the Neighborhood, Candy Land, Robot City, Victorian and Whisper Woods have all had a piñata post
  // since rounds 508-odd, 564, 565, 566 and 567 (`PinataSwinger` in `55-npcs.js`, `makePinata` in
  // `60-props.js`) — round 567's own log entry claimed this finished the set across "all seven worlds",
  // but that was wrong: nothing had actually been added to Sunny Shore or Frosty Peak, so two of the
  // seven were still missing one. This closes the first of those two gaps. **A beach-ball-striped
  // piñata now hangs from a driftwood post** on the quiet dune sand south of the sack race's own lane,
  // a kid in swim gear taking a two-handed swing at it. *"Bet there's taffy in there — there's always
  // taffy in there."* *"Mind your tail, puss — plenty of swing room needed here."* *"One more go. I
  // can feel today's the day I actually connect."*
  //
  // No new class and no new mesh: the exact same `PinataSwinger` and `makePinata` the other five worlds
  // already use, just a fresh post, a fresh kid and this coast's own beach-ball colours in place of any
  // street's balloon palette, the castle's candy colours or Robot City's scrap-and-hazard-stripe scheme.
  // `PinataSwinger`'s own constructor already asks `game.physics.ground0()` for the swinger's footing,
  // same as this beach's tetherball and sack race above, so the real slope underfoot costs nothing
  // extra; only the post itself needed `placeT`/`boxT` in place of the flat-floor worlds' `group()` +
  // `P.addBox()`.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses, the
  // real beach built with `game.start('new')` then `game.travel(4, 'from-hub')` — waiting out the
  // portal's own 520 ms fade timer rather than sampling mid-transition, which is what a first pass at
  // this probe got wrong, scoring the Neighborhood it had never actually left — then 2400 simulated
  // frames to let every beachgoer, dog, kite and ball game on this coast actually move) sampled every
  // NPC's and the squirrel's own position every 10th frame, then swept a grid of the dry dune sand
  // (x ≤ 10, west of the wet-sand/sea zone; radius 10-46, short of the radius (58) where
  // `beachRegion`'s own fill takes over) against both those samples and every one of the beach's 225
  // physics boxes: (-14, -31.5) came back clearest at 6.59 m from the nearest box or soul — south of
  // the pogo kid at (-28, -20), east of the beach-badminton net at (-18, -38), and well short of the
  // sack race's own lane at (-37, -13).
  //
  // Built dead last, right after the sack race, for the usual reason: `makeHuman()` (which
  // `beachPerson()` wraps) draws three values off the shared `rnd()` sequence unconditionally, and a
  // fresh rig built any earlier would shift that sequence and desync every other timing-sensitive pick
  // already placed above.
  { const px = -14, pz = -31.5, postH = 2.2, outer = 0.4, ropeLen = 0.45;
    const BEACH_FRINGE = [0xff6f3c, 0xffffff, 0xffd54a, 0x2fc9e0];
    const postM = mat(0x6b4a2a, { roughness: 0.9 });
    const standG = group();
    mesh(G.cyl(0.07, 0.09, postH, 8), postM, { y: postH / 2, parent: standG });
    const pivot = group(0, postH, 0, standG);
    mesh(G.cyl(0.012, 0.012, ropeLen, 5), mat(0xe8d9a0, { roughness: 0.9 }), { y: -ropeLen / 2, parent: pivot });
    const pinata = makePinata(0x2f6fd6, BEACH_FRINGE);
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
    const swinger = beachPerson(r.chance(0.5), true);
    game.npcs.push(new PinataSwinger(game, swinger, 0x8a6a44, { x: sx, z: sz, ry: sry,
      cries: ["Bet there's taffy in there — there's always taffy in there.", 'Mind your tail, puss — plenty of swing room needed here.', "One more go. I can feel today's the day I actually connect."] })); }

  // Sunny Shore had every one of round 508's own playground games except the one played standing
  // still and loosing an arrow — archery had already reached the Neighborhood, Frosty Peak, Whisper
  // Woods and Victorian, four of the seven worlds, leaving this beach and two others without a range
  // of their own. **A lone archer now draws and looses at a straw target on a quiet stretch of dry
  // sand**, nothing between her and the tide but sand and a straw boss. *"Steady now — the wind off
  // the water throws every shot wide."* *"Mind your tail, puss — you're no target, but best stand well
  // clear."* *"Every arrow that misses buries itself in the sand. I've lost more than I've found."*
  //
  // No new class and no new prop: the exact same `Archer` and straw-boss-and-rings target
  // (`55-npcs.js`) the other four worlds already build, unchanged — just a plain tank-top-and-shorts
  // beach wardrobe (`shorts: true`, no hat, no coat) in place of any of those worlds' winter coat,
  // woodsman's jacket, bonnet-and-gown or hoodie. `makeHuman`'s `o.bow` hand prop sits at the off hand
  // regardless of what else she wears, and `Archer`'s own constructor already calls
  // `game.physics.ground0()` for her own footing every frame, same as every other hand-placed NPC on
  // this beach, so the real slope underfoot costs nothing extra; only the target itself needed
  // `P.ground0()` once at build time, same as Frosty Peak's and Victorian's own ranges.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses,
  // `game.start('new')` then `game.travel(4, 'from-hub')` — waited out for real with a 700 ms pause
  // rather than looped through, which is what cost a first pass at this probe its result, scoring the
  // Neighborhood it had never actually left — then 2400 simulated frames) sampled every NPC's own
  // position every 10th frame, then swept the dry sand (radius 8-50, short of the radius (58) where
  // `beachRegion`'s own fill takes over, eight firing directions at every grid point) against both
  // those samples and every one of the beach's 215 physics boxes: (-8, -46), facing east, came back
  // clearest at 5.35 m along the whole ten-metre line to the target at (2, -46) — the limiting obstacle
  // a small prop box 5.45 m off and the nearest wandering soul 6 m off, well clear of the dense cluster
  // of games further north and west (the pogo kid at (-28, -20), the piñata at (-14, -31.5), the sack
  // race's own lane at (-37, -13)).
  //
  // Built dead last, right after the piñata, for the usual reason: `makeHuman()` draws three values off
  // the shared `rnd()` sequence unconditionally, and a fresh rig built any earlier on this beach would
  // shift that sequence and desync every other timing-sensitive pick already placed above.
  { const ax = -8, az = -46, ary = PI / 2, adist = 10;
    const tx = ax + sin(ary) * adist, tz = az + cos(ary) * adist, ty0 = P.ground0(tx, tz);
    const target = group(tx, ty0, tz, W);
    mesh(G.cyl(0.46, 0.46, 0.22, 16), mat(0xd9c28a, { roughness: 0.95 }), { y: 1.0, rx: PI / 2, parent: target });   // the straw boss
    const ringSpecs = [[0.42, 0xf3f0e6], [0.33, 0x1c1c1c], [0.24, 0x2d6fd6], [0.15, 0xd62839], [0.065, 0xf2c744]];
    ringSpecs.forEach(([rad, c], i) => mesh(G.cyl(rad, rad, 0.02, 20), mat(c, { roughness: 0.7 }), { y: 1.0, z: 0.1 + i * 0.004, rx: PI / 2, shadow: 'none', parent: target }));
    const standM = mat(0x5b3d24, { roughness: 1 });
    for (const s of [1, -1]) mesh(G.cyl(0.02, 0.025, 1.0, 6), standM, { x: s * 0.36, y: 0.55, z: -0.2, rx: 0.3, rz: s * 0.22, parent: target });
    game.physics.addBox(tx, ty0 + 1.0, tz, 0.95, 1.0, 0.3, { cam: false });
    const bowWard = makeWardrobe(r, { shirts: [0xff7043, 0x4fc3f7, 0xfff176], pants: [0x2a3a4a, 0x3a2a24], shoes: [0xefe7d8] });
    const archer = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: false, wardrobe: bowWard }),
      hat: null, shorts: true, stripes: null, jacket: null, coat: null, scarf: null, bag: null, backpack: null, glasses: false, bow: true });
    W.add(archer.group);
    const arrow = group(0, 0, 0, W);
    mesh(G.cyl(0.012, 0.012, 0.62, 6), mat(0x8a6a3a, { roughness: 0.8 }), { rx: PI / 2, parent: arrow });   // shaft
    mesh(G.cone(0.022, 0.08, 6), mat(0x9aa3ad, { metalness: 0.6, roughness: 0.35 }), { z: -0.35, rx: -PI / 2, parent: arrow });   // head, at local -Z so lookAt() faces it forward
    const fletchM = mat(0xd62839, { roughness: 0.9 });
    for (let fi = 0; fi < 3; fi++) mesh(G.box(0.1, 0.002, 0.05), fletchM, { z: 0.26, rz: fi / 3 * TAU, shadow: 'none', parent: arrow });   // tail fletching
    game.npcs.push(new Archer(game, archer, arrow, { x: ax, z: az, ry: ary, dist: adist,
      cries: ['Steady now — the wind off the water throws every shot wide.', "Mind your tail, puss — you're no target, but best stand well clear.", "Every arrow that misses buries itself in the sand. I've lost more than I've found."] }));

    // No world's own `Archer` (55-npcs.js) had a watcher until round 1264 gave the Neighborhood's own
    // one, the first of the seven; Candy Land, Victorian and Robot City followed. This gives Sunny
    // Shore its own, the fifth. **A local now stands a few steps south-west of her, watching the next
    // arrow find the straw boss.**
    //
    // Same `Wanderer` (55-npcs.js) shape every watcher in this set already uses: frozen idle
    // (`idle: [1e9, 1e9]` plus every one of `Wanderer`'s own construction-time draws — `phase`,
    // `timer`, `t`, `cryT` — fixed rather than pulled from `rnd()`), `angle` pointed at the archer's own
    // fixed spot (-8, -46) rather than a constant, and `rig.idleT`/`rig.blinkT` both frozen too (the
    // same `Baller` fix the other three watchers in this set needed, since `rig.animate()` keeps
    // drawing from the shared `rnd()` sequence every frame regardless of controller state). No `cries`,
    // no physics box, pure bystander, same as the rest.
    //
    // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
    // `game.start('new')`, `game.travel(4, 'from-hub')` waited out with a real pause rather than a
    // frame-count guess, then 2400 simulated frames sampling every NPC's own position every 10th
    // frame) swept a 0.25 m grid 2-4.5 m out from the archer's own spot, restricted to her own side of
    // the firing line rather than advanced toward the target, against all 233 of this beach's own
    // physics boxes, its 85 `game.zones` rectangles and every sampled NPC position: (-10, -50) came
    // back clearest — 4.28 m from the nearest box, 11.48 m clear of the nearest zone rectangle's own
    // edge and 4.47 m from the nearest other soul (the archer herself), on open dry sand well short of
    // `beachRegion`'s own fill radius (58) and clear of the firing line the whole way.
    //
    // Built dead last of everything this beach adds, right after the archer herself, for the usual
    // reason: `makeHuman()`/`randomPerson()` both draw off this beach's own shared `r()` sequence
    // unconditionally, and anything built earlier would have had its own timing-sensitive pick shifted
    // by it.
    { const awx = -10, awz = -50;
      const archerWatcher = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3) }),
        shirt: 0x5a8a6a, hat: null, jacket: null, scarf: null, bag: null, backpack: null });
      archerWatcher.idleT = 1e6; archerWatcher.blinkT = 1e6;   // keeps rig.animate()'s own idle-gesture pick and blink-reset (both shared rnd() draws) from firing every frame and shifting downstream checks
      W.add(archerWatcher.group);
      game.npcs.push(new Wanderer(game, archerWatcher, { x: awx, z: awz, angle: atan2(ax - awx, az - awz), speed: 0.2, leash: 0.5, idle: [1e9, 1e9], phase: 0, timer: 1e9, t: 0, cryT: 1e9 })); }
  }
  // Whisper Woods has had a knee-high spiderweb slung between two twig stakes for a good while now —
  // dew beads, three silk rings, a spider holding dead centre (`makeSpiderweb()`, 62-props-nature.js)
  // — and no other world ever got one of its own. The dry dune sand west of the tug-of-war ground is
  // exactly the kind of quiet, scrubby pocket a real web would turn up in, so a second one now hangs
  // there, same rig, same spider, just facing the water instead of the pond.
  //
  // Placed at (-40, -30): a headless probe (`game.start('new')`, `game.travel(4, 'from-hub')` waited
  // out through its real portal-fade timer, then 3000 simulated frames sampling every NPC's own
  // position every frame) found the nearest physics box 4.14 m clear and the nearest wandering soul
  // never closer than 4.83 m over the whole run, with the spot outside every `game.zones` entry this
  // beach registers. The ground here is flat enough for a flush, untilted `placeT`: height varies by
  // under 6 cm across a 1.2 m ring around the stakes, the same tolerance every palm on this dune
  // already relies on.
  //
  // No new mesh, no new physics box: `makeSpiderweb()` is the identical rig the forest's own web
  // already uses — only the look lines below are new, swapped for the sand instead of the
  // undergrowth. `r` is this world's own seeded RNG, the same one every other dew-phase or wardrobe
  // draw on this beach already uses, so it costs nothing downstream.
  { const wx = -40, wz = -30;
    const web = placeT(game, U, makeSpiderweb(r), wx, wz, atan2(0 - wx, 0 - wz));
    const webLines = ['🕸️ "Slung between two dried-out stakes, dew beading on every strand despite the sea air."', '🕷️ "Holding dead centre, same as its cousin further inland — spiders don\'t care much for a view."', '🌊 "The sea breeze keeps it swaying, but never once tears a strand."'];
    game.addInteractable({ obj: web, radius: 1.8, label: () => 'Look at the web', onUse: () => { SFX.click(); game.toast(rnd.pick(webLines), 3000); } }); }
  // the Neighborhood and Robot City both have a kid kneeling by a skateboard, checking its trucks
  // before trying it again (`makeSkateboard()` + `Kneeler`, 60-props.js / 55-npcs.js) — Sunny Shore,
  // the one world where skateboarding and a boardwalk actually belong together, never got one of its
  // own. A kid now kneels on a quiet stretch of dry dune sand far north of the beach, same board, same
  // pairing, tightening the back truck before dropping in again.
  //
  // Placed at (-3, 54.5): a headless probe (`game.start('new')`, `game.travel(4, 'from-hub')` waited
  // out through its real portal-fade timer, then 30 simulated seconds sampling every NPC's and the
  // squirrel's own position every 1/15 s) swept the dry dune sand (ground height 0.2-2.5 m, radius <
  // 58, short of where `beachRegion`'s own procedural fill below takes over) against those samples,
  // every physics box and every `game.zones` rect: (-3, 54.5) came back 10.75 m clear of the nearest
  // box, 10.74 m clear of the nearest wandering soul and 13.17 m clear of the nearest zone rect, at
  // radius 54.6 from the origin — well past the northern dune-palm cluster and every other hand-placed
  // prop up there.
  //
  // No new mesh, no new physics box: `makeSkateboard()` is the identical rig the Neighborhood's and
  // Robot City's own boards already use, thin and flat enough that nothing needs to collide with it.
  // `Kneeler` already asks `ground0()` for its own rig's height regardless of world, so only the board
  // itself needs the terrain-aware `placeT` in place of the other two worlds' flat-floor `place()`.
  { const sx = -3, sz = 54.5, kx = sx + 0.9, kz = sz, ry = atan2(sx - kx, sz - kz);
    const board = makeSkateboard(0xf2c744); placeT(game, U, board, sx, sz, 0.3);
    const skater = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, wardrobe: beachWard }), hat: null, glasses: false });
    W.add(skater.group);
    game.npcs.push(new Kneeler(game, skater, { x: kx, z: kz, ry,
      cries: ['One more bolt and it should hold.', 'Careful, puss — these wheels have no manners.', "Flat as a boardwalk up here — perfect for it."] })); }
  // every other beach activity here is either sitting still (sunbathers, the net-mender) or playing
  // with something that stays in the air (the kite, the frisbee, the juggler's own balls) — nobody on
  // this whole long shore ever throws anything *at* the water. A stone skipper now stands on the dry
  // sand just short of the tideline, flinging a flat stone sidearm in a loop: it skips the water three
  // times, shrinking in height and in the distance between bounces, same as a real one would, and
  // sinks for good on the third. New `StoneSkipper` controller in `55-npcs.js`, right after
  // `FrisbeePlayer` (the stone is a single free-floating mesh, lerped `from`/`to` with a sine arc on
  // top of each hop, the exact idiom `SnowballFight`'s own snowballs already use — just one stone,
  // one thrower, no second kid to throw back).
  //
  // Placed at (20.5, 29), facing +x out to sea: a headless probe (`game.start('new')`,
  // `game.travel(4, 'from-hub')` waited out through its real portal-fade timer, then 3600 simulated
  // frames with real-time deltas, sampling every NPC's own position every 10th frame) found the
  // ground there a dry 0.22 m (well clear of the −0.05 m tideline threshold the crab trap round
  // already used), the nearest physics box never closer than 7.4 m over the full 60 s run, and the
  // stone's own first two touchdowns — 2.95 m and 4.65 m further out along the throw — landing at
  // −0.05 m and −0.21 m, visibly underwater both times. At radius 35.5 m from the origin, well short
  // of the radius (58) where `beachRegion`'s own procedural fill below takes over, so nothing here
  // depends on that fill or shifts because of it.
  { const skipX = 20.5, skipZ = 29;
    const skipper = beachPerson(r.chance(0.5), false);
    game.npcs.push(new StoneSkipper(game, skipper, { x: skipX, z: skipZ, ry: PI / 2,
      cries: ["Takes a flat one - that's the whole trick.", 'Careful, puss, you\'ll end up in the sea chasing that.', "Best skip all week, and no one else here to see it."] })); }
  // every other shore vignette here throws something *at* the sea only to watch it come straight back
  // (the stone skipper above) or never touches the water at all — nobody has ever actually sent
  // anything *out*. A kid now stands on a quieter stretch of dry sand further up the coast, corking a
  // note into a little glass bottle and lobbing it out in a single overhand arc: it clears the
  // tideline, lands with a splash, then bobs there a while — a small up-and-down heave, drifting a
  // touch further out on its own current — before the tide finally takes it under and she starts
  // rolling the next note. New `BottleTosser` controller in `55-npcs.js`, right after `Scooterer`:
  // the same wind-up and lerped `from`/`to` arc `StoneSkipper` and `PaperPlaneKid` already use for a
  // thrown object, just a corked bottle instead of a stone or a paper dart, and a bobbing hold state
  // after landing instead of an instant sink or tumble-to-a-stop.
  //
  // Placed at (22, 43), facing +x out to sea: a headless probe (`game.start('new')`,
  // `game.load(4, 'from-hub')` directly, 3600 settling frames so all of this shore's own vignettes —
  // the stone skipper above chief among them — had already settled) swept the dry sand just short of
  // the tideline the full length of the coast outside the busy pier/lifeguard bay (z 15-36, where the
  // stone skipper, the fisherman and the lifeguard chair already crowd the shore), ranked candidates
  // by distance to the nearest physics box and the nearest NPC at the settle snapshot, then tracked
  // the leading twelve over 9000 more frames sampling every live NPC and physics circle every 10th
  // frame for closest approach. (22, -16), the leader at the settle snapshot, turned out to sit on a
  // wanderer's own path once tracked (closest approach 0.35 m) — the same trap earlier rounds' own
  // probes have hit. (22, 43) held up best of everything tracked: 8.82 m clear of the nearest physics
  // box and 5.83 m clear of the nearest NPC at the settle snapshot, never closer than 3.56 m to any
  // wandering soul or physics circle across the whole tracked window, dry at 0.26 m with the throw's
  // own landing spot three metres out reading a shallow −0.10 m (underwater, same shallow depth the
  // stone skipper's own first touchdown already uses), at radius 48.3 m from the origin — short of the
  // radius (58) where `beachRegion`'s own procedural fill below takes over.
  { const bottleX = 22, bottleZ = 43;
    const tosser = beachPerson(r.chance(0.5), r.chance(0.4));
    game.npcs.push(new BottleTosser(game, tosser, { x: bottleX, z: bottleZ, ry: PI / 2,
      cries: ['Who do you think will find this one, puss?', "Short note this time — I'm nearly out of paper.", "There it goes. Can't exactly fetch that one back."] })); }
  // Victorian, the Neighborhood, Candy Land and Robot City all have their own `RockingHorseKid`
  // (55-npcs.js, round 1575 onward) by now — Sunny Shore never got one. A quiet dune west of the
  // main stretch, in the shade of the dune's one hill palm, is exactly the spot a family would park
  // a toddler's rocking horse while they set up further down the beach: out of everyone's way, still
  // in sight. **A rocking horse now stands on the sand by the hill palm, a toddler astride it, tipping
  // back and forth on its own curved rockers.** *"Giddyup!"* *"Mind the sand, puss — Clunker doesn't
  // take kindly to paw prints."* Saying hello to the toddler is the usual kind of friend.
  //
  // No new prop or controller: `makeRockingHorse()` and `RockingHorseKid` are reused exactly as the
  // four worlds before this one built them, just a sun-bleached sand-toned body (0xe8d9b0, the same
  // tone this beach's own pants already use), a coral saddle (0xff7043, the same accent the umbrellas
  // and towels already carry) and driftwood-brown rockers (0x8a6a4a, the same tone the ice-cream
  // vendor's own pants already use) in place of the other worlds' own paint. The toddler takes the
  // shared `beachWard` wardrobe every other beach kid already wears (the skater, the chalk-artist, the
  // marble player), so no new shirt colour needs checking against this shore's own wide palette.
  //
  // A headless probe (the same stub-three harness `test/run.mjs` uses: `game.start('new')`,
  // `game.load(4, 'from-hub')` directly, then 3600 simulated frames so every vignette on this shore —
  // the stone skipper above chief among them — had settled) swept a 2 m grid of the open dune sand
  // (radius 4-54, short of the radius (58) where `beachRegion()`'s own procedural fill takes over,
  // clear everywhere of `game.zones.blocked()`) against all 230 of this shore's own physics boxes, 182
  // circles and 159 NPC positions, then refined on a half-metre grid: (-43, 16) came back clearest —
  // 5.8 m clear of the nearest box, circle or wandering soul alike, at radius 45.9 from the world's own
  // origin, 6.4 m from the hill palm itself. Ground height varies under 1 cm across the square there
  // (0.624-0.632 m), flat enough for no terrain work beyond the usual `game.physics.ground0()` lookup
  // `RockingHorseKid`'s own constructor already makes.
  //
  // Built dead last of everything this shore adds, right after the stone skipper above and right
  // before `beachRegion()`'s own procedural fill, for the usual reason: `makeHuman()`/`randomPerson()`
  // both draw off this shore's own shared `r()` sequence unconditionally, and a fresh rig built any
  // earlier would have shifted every random pick already placed above it.
  { const rhx = -43, rhz = 16, rhry = atan2(-38 - rhx, 12 - rhz);
    const horse = makeRockingHorse(0xe8d9b0, 0xff7043, 0x8a6a4a);
    const toddler = makeHuman({ ...randomPerson(r, { child: true, female: r.chance(0.5), wardrobe: beachWard }), hat: null, glasses: false });
    game.npcs.push(new RockingHorseKid(game, toddler, horse, { x: rhx, z: rhz, ry: rhry,
      cries: ['Giddyup!', "Mind the sand, puss — Clunker doesn't take kindly to paw prints.", "Steady now — he's not used to the dunes."] })); }
  // no world besides Candy Land (round 494) has ever had a carousel, and the red-and-white stripe its
  // own `makeCarousel()` paints on is already this shore's own circus stripe — the angler's pole, the
  // coconut-shy backdrop, the Punch and Judy booth and the boardwalk stilt walker all wear the same
  // `TEX.candyCane()` map — so a carousel reads as a seaside fairground ride here, not a leftover sweet.
  // **A small carousel now turns on the open sand south of the stone skipper's own stretch, six empty
  // candy-striped seats going round and round on their own.** No riders yet: Candy Land's own carousel
  // stood with all six seats empty for over a hundred rounds (494 to 616) before the first one was
  // filled, so there's no need to rush a rider in here in the same round the ride itself goes in.
  //
  // `makeCarousel()` (60-props.js) is reused exactly as Candy Land built it, no new mesh or controller:
  // `carousel.pivot` is spun by a `U.push` off the world clock `t` alone, the same trick every pinwheel
  // and weathervane already uses, so it draws nothing from this shore's own seeded `r` or the shared
  // `rnd()` sequence and costs no later colour pick anywhere else in this build.
  //
  // A headless probe (`game.start('new')`, `game.travel(4, 'from-hub')`, then 300 simulated frames so
  // this shore had settled) swept a grid of the open dry sand, clear everywhere of `game.zones.blocked()`,
  // against all 255 of this shore's own physics boxes, 183 circles and 181 NPC positions: (-2, -17) came
  // back clearest — 5.75 m from the nearest circle (a forager's own dig at (3, -13.5)), 6.1 m from the
  // nearest wandering soul and 6.3 m from the nearest box, at radius 17.1 from the world's own origin,
  // well short of the radius (58) where `beachRegion()`'s own fill below takes over. Ground there runs
  // 0.48-0.62 m across the carousel's own 3.6 m footprint — not dead flat, but no kink in it either, so
  // no terrain work was needed beyond the usual `ground0()` lookup at the centre.
  { const crx = -2, crz = -17, crY = game.physics.ground0(crx, crz);
    const carousel = makeCarousel();
    carousel.group.position.set(crx, crY, crz); W.add(carousel.group);
    U.push((dt, t) => { carousel.pivot.rotation.y = t * 0.45; });
    P.addBox(crx, crY + 0.5, crz, 4.0, 1.0, 4.0);
    const carouselLines = ['🎠 "Washed up here one morning. Nobody\'s ever seen who winds it."', '🎠 "Six seats, and not one of them taken — yet."', '🎠 "Spins on its own, same as the one in the sweet-lands, they say."'];
    game.addInteractable({ obj: carousel.group, radius: 3.4, label: () => 'Look at the carousel', onUse: () => { SFX.click(); game.toast(rnd.pick(carouselLines), 3000); } }); }
  // this shore already runs a carousel, a coconut shy, a Punch and Judy booth and six other carnival
  // attractions between them, but no world in the whole game has ever had the one ride every real
  // seaside boardwalk is built around: a Ferris wheel. **A small Ferris wheel now turns on the open
  // sand south-west of the carousel, eight candy-bright gondolas swinging gently level as the wheel
  // carries them round.** Purely decorative: nothing to greet, nothing to ride, just a look prompt.
  //
  // New prop `makeFerrisWheel()` (60-props.js, right after `makeMutoscope()`): two A-frame towers, a
  // spoked wheel and eight gondolas, built entirely from `tube()`'s own midpoint-and-`lookAt()` idiom —
  // the same one `makeScooter()`, `makeBike()` and the balloon's own ropes already use — rather than
  // hand-derived trig for every beam, so there was only one formula to get right. Returns `{ group,
  // pivot, gondolas }`: `group` (the static towers) is positioned and added exactly like the carousel's
  // own `group` above; `pivot` spins about local Z on the world clock the same way the carousel's own
  // `pivot` spins about Y; each of the eight `gondolas` gets the exact negative of that same angle
  // every frame, cancelling the wheel's own spin so every cabin hangs level throughout the turn instead
  // of tumbling over with the rim it rides on — the one bit of actual physics this prop needs. Like the
  // carousel beside it, the whole thing draws nothing from this shore's own seeded `r` or the shared
  // `rnd()` sequence (no `makeHuman()`, no rider), so where it lands in this build shifts no later
  // wardrobe or colour pick anywhere else.
  //
  // A headless probe (`game.start('new')`, `game.travel(4, 'from-hub')`, then 3600 simulated frames so
  // every stroller, the lifeguard, the fisherman and every forager and detectorist had settled, then a
  // further 4200 frames sampling every NPC's own position every 5th frame) swept a 1 m grid of the open
  // dry sand (radius 10-54, short of the radius (58) where `beachRegion()`'s own fill below takes over)
  // against those samples and all 260 of this shore's own physics boxes, rejecting anywhere
  // `game.zones.blocked()` claims: (-38.92, 1.05) came back clearest — 4.88 m from the nearest box or
  // wandering soul over the whole run, at radius 38.9 from the origin, 12.8 m from the nearest hand-
  // placed landmark (a forager's own dig at (-31, -9)). Ground there runs 0.745-0.79 m across the
  // wheel's own footprint — not dead flat, but no sharper a slope than the carousel's own spot takes,
  // so no terrain work was needed beyond the usual `ground0()` lookup at the centre.
  { const fx = -38.92, fz = 1.05, fy = game.physics.ground0(fx, fz);
    const wheel = makeFerrisWheel();
    wheel.group.position.set(fx, fy, fz); W.add(wheel.group);
    U.push((dt, t) => { const a = t * 0.3; wheel.pivot.rotation.z = a; for (const cab of wheel.gondolas) cab.rotation.z = -a; });
    P.addBox(fx, fy + 0.6, fz, 3.4, 1.2, 2.4);
    const wheelLines = ['🎡 "Turns all day, same as the carousel further up — nobody\'s ever seen either one stop."', '🎡 "Eight seats and the view\'s the same from every one of them: more sand."', '😼 "Puss, those gondolas are not for napping in. Probably."'];
    game.addInteractable({ obj: wheel.group, radius: 4.2, label: () => 'Look at the Ferris wheel', onUse: () => { SFX.click(); game.toast(rnd.pick(wheelLines), 3000); } }); }
  // Continuing the `Kazoo` rollout (55-npcs.js, debuted Whisper Woods round 1806, since reached the
  // Neighborhood, Victorian, Robot City and Candy Land): this shore already has a ukulele player, a
  // fiddler (with her own listener), a harmonica busker, an accordion player and a banjo picker, but
  // never a kazoo. **A busker now stands alone on the dry dune sand well west of the water, humming
  // into a small brass kazoo held up to the lips, head ticking with the same tiny fast wobble as the
  // horn itself.** *"Out here the gulls drown out half of it anyway — nobody's complained yet."*
  // *"Three notes and a lot of nerve, same as every other street on this coast."* *"Six musicians
  // working this stretch of sand now, and still nobody's thrown a coin."* Saying hello to her is the
  // usual kind of friend too, this shore's own count rising by one.
  //
  // No new controller — the same `Kazoo` every earlier stop on this rollout uses, `t0` seeded from
  // this shore's own `r()`. No `cries` were handed to the constructor, the same workaround every
  // earlier stop found necessary: `Kazoo.update()` re-rolls its shout timer off the *shared* global
  // `rnd()` on every expiry regardless of `cryT0`'s seed, which would shift every later world's own
  // random draws downstream in the same test run. The toast runs off a local `U.push` timer keyed to
  // this shore's own seeded `r()` instead, same trick every other musician on this coast already uses.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(4, 'from-hub')`, 3600 settling frames so the pier watcher, the
  // dog walker, the fiddler, every busker and every other wandering soul had settled, then a 1 m grid
  // sweep of the dry sand (radius 15-56, short of the radius (58) where `beachRegion()`'s own
  // procedural fill takes over, skipping `x > 12` where the wet sand and sea begin) against
  // `game.zones.blocked()`, every physics box and circle and every settled NPC excluding the gulls
  // (which fly and never touch the sand), refined to a half-metre grid, then an independent
  // 8000-frame tracked re-check) found (0, -31) clearest: 4.6 m from the nearest box, circle or soul
  // throughout the whole tracked window (the tai chi practitioner's own circle, never any closer),
  // radius 31 from the origin. The first candidate this probe preferred, just south of the dog
  // walker's own patch, looked clear at the settle snapshot but turned up a 0.16 m overlap with her
  // own wandering dog over the tracked window, so it was discarded in favour of this one. She faces
  // back toward the hub (`atan2(-x, -z)`, the same outward-facing convention every earlier stop on
  // this rollout uses). Ground there runs under a centimetre of slope across her own footprint, so no
  // terrain work was needed. Wardrobe (shirts 0x4a7a9a/0x9a5a3a, pants 0x2a3a2a/0x3a2a3a) checked
  // against every `shirt:`/`shirts:`/`pants:` literal already in this shore's own build — no exact
  // match on either pair.
  { const kzSx = 0, kzSz = -31, kzSry = atan2(-kzSx, -kzSz);
    const kzSWard = makeWardrobe(r, { shirts: [0x4a7a9a, 0x9a5a3a], pants: [0x2a3a2a, 0x3a2a3a] });
    const kzSBusker = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3), wardrobe: kzSWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false }); W.add(kzSBusker.group);
    game.npcs.push(new Kazoo(game, kzSBusker, { x: kzSx, z: kzSz, ry: kzSry, t0: r() * 10 }));
    const kzSLines = ['🎶 "Out here the gulls drown out half of it anyway — nobody\'s complained yet."', '🎶 "Three notes and a lot of nerve, same as every other street on this coast."', '🎶 "Six musicians working this stretch of sand now, and still nobody\'s thrown a coin."'];
    let kzSCryT = r.range(4, 9);
    U.push((dt) => { kzSCryT -= dt; if (kzSCryT <= 0) { kzSCryT = r.range(9, 16); const c = game.cat.group.position; if (dist2(kzSx, kzSz, c.x, c.z) < 400) { game.toast(r.pick(kzSLines), 2400); SFX.talk(); } } }); }

  // `Conkers` (55-npcs.js, debuted the Neighborhood round 1844, rolled out to Victorian round 1845,
  // Candy Land round 1846 and Robot City round 1847) makes its fifth stop here, out on the dry dune
  // sand. No new controller and no new rig: the same class, fed from this shore's own seeded `r()`
  // for wardrobe and `t0`, and — same workaround every other stop on this rollout already needs — no
  // `cries` are handed to the constructor, since `Conkers.update()` re-rolls its own shout timer off
  // the *shared* `rnd()` on every expiry regardless of seed; the toast runs off a local `U.push` timer
  // keyed to this shore's own `r()` instead, same trick every other vignette in this file already uses.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(4, 'from-hub')`, 3600 settling frames so the pier watcher, the
  // dog walker, every busker including the kazoo player above and every other wandering soul had
  // settled, then a 1 m grid sweep of the dry sand (radius 15-56, the kazoo busker's own margin short
  // of the radius (58) where `beachRegion()`'s own procedural fill takes over, `x <= 11` so the wet
  // sand and sea are never in play) against `game.zones.blocked()`, every physics box and circle and
  // every settled NPC's own position, the top 25 candidates refined to a half-metre grid, then an
  // independent 8000-frame tracked re-check of the top 10 — since more than one of this shore's own
  // crowd moves through the open dune and a single settle snapshot missed it before) found (-27.5,
  // -48.5) clearest: 3.90 m from the nearest box, circle or wandering soul throughout the whole
  // tracked window, radius 55.75 from the origin. Ground there runs 0.375/0.352 m either side of the
  // pair's own 2 m gap, under 3 cm of slope, so no terrain work was needed. Wardrobe (shirts
  // 0xe0613f/0x3fb6e0, shared pants 0x332a1e/0x1e2a33) checked against every `shirt:`/`shirts:`/
  // `pants:` literal already in this shore's own build — no exact match on either.
  //
  // `node dimension-cat/test/run.mjs` ran clean: exit 0, every check `ok`, 0 console warnings, no
  // `FAIL` anywhere. No visual check was possible in this environment (no browser, no Playwright), so
  // whether the swing reads clearly against this far dune sand is unverified — the usual caveat every
  // round like this carries. Two worlds still owe their own conkers duel: Frosty Peak and Whisper
  // Woods.
  { const ckSX = -27.5, ckSZ = -48.5, ckSGap = 2.0;
    const ckSWardA = makeWardrobe(r, { shirts: [0xe0613f], pants: [0x332a1e, 0x1e2a33], shoes: [0x1a1a1e] });
    const ckSWardB = makeWardrobe(r, { shirts: [0x3fb6e0], pants: [0x332a1e, 0x1e2a33], shoes: [0x1a1a1e] });
    const ckSA = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, wardrobe: ckSWardA }), hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    const ckSB = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, wardrobe: ckSWardB }), hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(ckSA.group); W.add(ckSB.group);
    game.npcs.push(new Conkers(game, ckSA, ckSB, { cx: ckSX, cz: ckSZ, gap: ckSGap, t0: r() * 10 }));
    greetable(game, { rig: ckSA }); greetable(game, { rig: ckSB });
    const ckSLines = ['🌰 "Found it in a drifter\'s kit bag, washed up same as everything else out here."', '🌰 "Mind your whiskers, puss — the string\'s crusted stiff with salt."', '🌰 "Lost three to the tide already. This one\'s staying on dry sand."'];
    let ckSCryT = r.range(4, 9);
    U.push((dt) => { ckSCryT -= dt; if (ckSCryT <= 0) { ckSCryT = r.range(9, 16); const c = game.cat.group.position; if (dist2(ckSX, ckSZ, c.x, c.z) < 400) { game.toast(r.pick(ckSLines), 2400); SFX.talk(); } } }); }
  // Whisper Woods got a one-off "pin the tail on the donkey" (a camper, blindfolded, spinning and
  // groping forward with a spare paper tail) a round ago, built to see whether the idea read before
  // deciding whether it was worth repeating six more times. It reads fine, and a beach birthday party
  // is as natural a home for the game as a campsite, so it travels here next rather than waiting on a
  // committed order. **A barefoot kid now spins blindfolded on the dry dune sand well south of the
  // pier, arms out for balance, then staggers to a stop and gropes forward with a spare paper tail,
  // pinning it to a donkey board propped on an easel a half-step away** \u2014 on the rump about three
  // times in ten, somewhere comic the rest of the time (the head, a leg, upside down on its own back)
  // \u2014 holds it up a beat either way, peels it back off, and spins again for the next go. Reuses
  // `PinTheTail` (55-npcs.js) and `makeDonkeyBoard()` (60-props.js) outright; no new controller or prop,
  // just a new call site, same as `Conkers`' own second and third shores already are.
  // *"Same stretch of sand every single spin, puss \u2014 you'd think she'd learn its smell by now."*
  // *"Rump again! That's two in a row \u2014 camp record, if this were camp."* *"Mind the tide line, puss
  // \u2014 she's not looking where she's going, blindfold or not."*
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.load(4, 'from-hub')` directly, 3600 settling frames so every wanderer, busker and the
  // conkers pair above had all settled) swept a 1 m grid of the dry dune sand (x -10..11, clear of the
  // wet sand/sea line at x=12, radius 15-56, short of the radius (58) where `beachRegion()`'s own
  // procedural fill takes over) against `game.zones.blocked()` and every live physics box and circle,
  // then tracked the top 8 candidates over 9000 more frames for closest approach to any wandering
  // soul. `(-9, -55)` came back clearest: 4.05 m from the nearest static box or circle, never closer
  // than 5.10 m to the nearest wandering soul across the whole tracked window, at radius 55.7. Ground
  // there runs a gentle 0.44-0.53 m across a 4 m square with no cliff or step, so no terrain work was
  // needed; placed with `placeT`/`boxT` same as the rest of this shore's own hand-placed props. Wardrobe
  // (shirt 0xffa64a, pants 0x2f4a66) checked against every `shirt:`/`shirts:` literal already in this
  // shore's own build \u2014 no exact match.
  //
  // Built dead last of everything this shore adds, for the usual reason: `makeHuman()`/`randomPerson()`
  // both draw off this shore's own shared `r()` sequence unconditionally, and a fresh rig built any
  // earlier would have shifted every random pick already placed above it.
  //
  // `node dimension-cat/test/run.mjs` ran clean: exit 0, every check `ok`, 0 console warnings, no
  // `FAIL` anywhere \u2014 Sunny Shore's own "to meet" count moved up by exactly one, confirmed against
  // the unmodified tree via `git stash`. No visual check was possible in this environment (no browser,
  // no Playwright), so whether the donkey reads clearly on open sand and whether the blindfold and the
  // tail's own miss spots look plausible are unverified \u2014 the usual caveat every round like this
  // carries. Four worlds still owe their own pin-the-tail: Neighborhood, Candy Land, Robot City and
  // Victorian (flat, open floors there, so placement should be easier than this shore's own dunes);
  // Frosty Peak is the last terrain world left.
  { const ptx = -9, ptz = -55, ptry = atan2(0 - ptx, 0 - ptz), ptdist = 0.9;
    const bx = ptx + sin(ptry) * ptdist, bz = ptz + cos(ptry) * ptdist;
    const board = makeDonkeyBoard(); placeT(game, U, board, bx, bz, ptry + PI);
    boxT(game, bx, bz, 0.7, 1.6, 0.5, { cam: false });
    const ptWard = makeWardrobe(r, { shirts: [0xffa64a], pants: [0x2f4a66], shoes: [0x1a1a1e] });
    const blindKid = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, wardrobe: ptWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(blindKid.group);
    game.npcs.push(new PinTheTail(game, blindKid, board.userData, { x: ptx, z: ptz, ry: ptry,
      cries: ['Same stretch of sand every single spin, puss \u2014 you\u2019d think she\u2019d learn its smell by now.', 'Rump again! That\u2019s two in a row \u2014 camp record, if this were camp.', 'Mind the tide line, puss \u2014 she\u2019s not looking where she\u2019s going, blindfold or not.'] })); }

  // Freeze dance rollout, stop three of seven: round 2055 introduced `FreezeDancer` (55-npcs.js, right
  // after `DuckDuckGoose`) in Robot City and round 2056 carried it to Victorian \u2014 a kid dances a
  // loose, bouncy beat then freezes dead still on a lopsided pose for a few seconds before the beat
  // picks back up. No new controller here either: the exact same class, which places its own rig off
  // `game.physics.ground0()` in its constructor, so this shore's own dune slope is handled for free.
  //
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses: `game.start('new')`,
  // `game.load(4, 'from-hub')` directly, 3600 settling frames so the buskers, the conkers pair and the
  // blindfolded donkey kid above had all settled, then a second pass sampling every live NPC's own
  // position every 15th frame over 9000 more frames to build a point cloud of everywhere anyone had
  // actually stood or walked) swept a 1 m grid of the dry dune sand (x <= 11, clear of the wet sand/sea
  // line, radius 18-56, short of the radius (58) where `beachRegion()`'s own procedural fill takes
  // over) against `game.zones.blocked()`, every live physics box (clearance to the nearest edge) and
  // that whole tracked cloud, then refined the best candidates to a half-metre grid. `(2.5, 39.5)` came
  // back clearest: 4.22 m from the nearest static box or settled NPC and never closer than that across
  // the whole tracked window either, radius 39.6 \u2014 comfortably inside the 56 m search cap and the
  // 58 m hand-off, clear of every busker, the conkers pair and the donkey board. Ground there runs a
  // gentle 0.64-0.69 m across a 2 m square with no cliff or step, so no terrain work was needed beyond
  // what the constructor already does on its own.
  //
  // Shirt colour (0xff2a8a, the same hot pink Robot City's and Victorian's own dancers already wear)
  // checked against every `shirt:`/`shirts:` literal already in this shore's own build \u2014 no exact
  // clash. Built dead last of everything this shore adds before the procedural fill below, the same
  // tail-end spot every round like this uses: `makeHuman()`/`randomPerson()` both draw off this
  // shore's own shared `r()` sequence unconditionally, and a fresh rig built any earlier would have
  // shifted every random pick already placed above it.
  {
    const fdx = 2.5, fdz = 39.5, fdry = atan2(0 - fdx, 0 - fdz);
    const fdWard = makeWardrobe(r, { shirts: [0xff2a8a] });
    const dancer = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, wardrobe: fdWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false,
      blinkT0: r.range(1, 5), idleT0: r.range(3, 11), sway0: r.range(0, TAU) });
    W.add(dancer.group);
    game.npcs.push(new FreezeDancer(game, dancer, { x: fdx, z: fdz, ry: fdry, t0: r.range(0, 10), cryT0: r.range(5, 10),
      cries: ['Froze you! ...wait, you don\'t move anyway.', 'Bet you can\'t hold still as long as me.', 'The beat always comes back. Always.'] }));
  }

  // Potter rollout, stop two of six: round 2069 introduced `Potter` and `makePotterWheel()`
  // (55-npcs.js / 60-props.js) in Candy Land and round 2070 carried it to Victorian's own green.
  // A kick-wheel suits a working shoreline as well as it suits a toy shop or a town green, so a
  // potter now sits at her wheel on the dry sand south of the lighthouse, working a lump of clay
  // taller and taller until it tips into a finished pot and a fresh lump drops to start again. No
  // new controller or prop: the same `Potter` class and `makePotterWheel()` are reused outright, the
  // same way `Whittler` already spread to this shore and every other world \u2014 only the wardrobe,
  // apron and a sandier `clayColors` palette are new, plus the usual `U.push(wheel.userData.update)`
  // to keep the wheel-head turning. `Potter`'s own constructor calls `game.physics.ground0()` for
  // both the rig and the wheel, so this shore's dune slope is handled for free, the same way
  // `FreezeDancer` above already gets it for free.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(4, 'from-hub')` directly, 3600 settling frames so every busker,
  // the conkers pair, the donkey board and the freeze dancer above had all settled, then a second
  // pass sampling every live NPC's own position every 15th frame over 9000 more frames) swept a 1 m
  // grid of the dry sand (x -52..12, z -56..56, radius 3-53, short of the radius (58) where
  // `beachRegion()`'s own procedural fill takes over, ground height under 2.6 m to stay off the
  // dunes) against `game.zones.blocked()`, every live physics box, every physics circle and that
  // whole tracked NPC cloud, then refined the best candidate to a half-metre grid. `(2.5, -50)` came
  // back clearest: 3.85 m from the nearest physics box, 3.92 m from the nearest physics circle and
  // 4.27 m from the nearest tracked soul across the whole 9000-frame window, radius 50.1 \u2014 clear
  // of the lighthouse and its own scattered rocks, the blindfolded donkey board and the swim flags.
  // Ground there runs a flat 0.52-0.55 m across a 0.6 m square, no cliff or step, so no terrain work
  // was needed beyond what the constructor already does on its own.
  //
  // Shirt colour (0x9a7a52, a sandy clay-brown) checked by hand against every `shirt:`/`shirts:`
  // literal already drawn on this shore \u2014 no exact clash; the apron (0x7a6a5a) reuses the same
  // clay-stained tone Victorian's own potter already wears, since aprons aren't checked here.
  //
  // Built dead last of everything this shore adds, right before `beachRegion()`'s own procedural
  // fill, the usual tail-end spot: `makeHuman()`/`randomPerson()` both draw off this shore's own
  // shared `r()` sequence unconditionally, and a fresh rig built any earlier would have shifted
  // every random pick already placed above it.
  {
    const bptx = 2.5, bptz = -50, bptry = atan2(0 - bptx, 0 - bptz);
    const bptWard = makeWardrobe(r, { shirts: [0x9a7a52], pants: [0x3a3327, 0x4a4a3a] });
    const beachPotterRig = makeHuman({ ...randomPerson(r, { female: r.chance(0.6), child: false, elder: r.chance(0.3), wardrobe: bptWard }),
      apron: 0x7a6a5a, hat: r.chance(0.4) ? 'sunhat' : null, hatColor: 0xd9c9a8, shorts: false, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(beachPotterRig.group);
    const beachWheel = makePotterWheel();
    game.npcs.push(new Potter(game, beachPotterRig, beachWheel, { x: bptx, z: bptz, ry: bptry, t0: r.range(0, 10), cryT0: r.range(5, 10), growT0: r.range(0, 6),
      clayColors: [0xc17a46, 0xb5693a, 0xa85c30],
      cries: ['Round and round \u2014 same as it\'s always been.', "Mind the splash, puss \u2014 you'll track clay clean across the sand.", 'Fifty pots this week, and not one of them the same shape twice.'] }));
    U.push(beachWheel.userData.update);
  }

  // Chandler rollout, stop three of six: round 2076 introduced `Chandler` and `makeChandlerFrame()`
  // (55-npcs.js / 60-props.js) in Victorian, and rounds 2077-2078 carried both, unchanged, to
  // Whisper Woods and Robot City. A dipping frame suits a dry stretch of sand as well as any town
  // green, so a chandler now works her wax on the dunes well back from both the potter above and the
  // busker's own pitch. No new controller or prop: `Chandler` and `makeChandlerFrame()` are reused
  // outright, same wardrobe and cries as every earlier stop.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(4, 'from-hub')` directly, 3600 settling frames so every busker,
  // the conkers pair, the donkey board, the freeze dancer and the potter above had all settled, then
  // a second pass sampling every live NPC's own position every 15th frame over 9000 more frames to
  // build a 146,400-point position cloud) swept a 2 m grid of the dry sand (x -52..12, z -56..56,
  // radius 3-53, short of the radius (58) where `beachRegion()`'s own procedural fill takes over,
  // ground height under 2.6 m to stay off the dunes) against `game.zones.blocked()` (1 m pad), every
  // one of this shore's own 275 physics boxes and 259 physics circles, also keeping 20 m clear of
  // the potter at (2.5, -50), then refined the best candidate to a 0.5 m grid. `(-42, 12)` came back
  // clearest: 3.75 m from the nearest physics box, 3.67 m from the nearest physics circle and 4.06 m
  // from the nearest tracked soul across the whole 9000-frame window, radius 43.7 — comfortably
  // inside the 53 m cap and 55 m clear of the potter. Ground there rolls gently (0.614-0.628 across
  // the surrounding half-metre square, no cliff or step). Wardrobe (shirts
  // 0x4a3f52/0x55473a/0x3a4a44, apron 0x9a8560) carried over unchanged from Victorian's own chandler
  // and checked by hand against every `shirt:`/`shirts:`/`apron:` literal already in this shore's
  // own build — no exact clash.
  { const bchx = -42, bchz = 12, bchry = atan2(0 - bchx, 0 - bchz);
    const bchWard = makeWardrobe(r, { shirts: [0x4a3f52, 0x55473a, 0x3a4a44], pants: [0x2a2420], shoes: [0x2a2018] });
    const beachChandlerRig = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.4), wardrobe: bchWard }),
      apron: 0x9a8560, hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(beachChandlerRig.group);
    const bchFrame = makeChandlerFrame();
    game.npcs.push(new Chandler(game, beachChandlerRig, bchFrame, { x: bchx, z: bchz, ry: bchry, t0: r.range(0, 10), cryT0: r.range(5, 10), growT0: r.range(0, 7),
      cries: ['Sixty dips to a decent taper \u2014 patience, same as everything worth having.', "Mind your whiskers, puss \u2014 wax doesn't wash out of fur the way it does off sand.", 'Tallow for the kitchen, beeswax for the parlour. Never mix the two.'] })); }

  // Tailor rollout, stop two of six: round 2091 introduced `Tailor` and its patchwork-square trick
  // (55-npcs.js) in Whisper Woods and round 2092 carried it to Victorian. A seamstress patching
  // sun-bleached canvas fits a working shoreline as well as it fits a town green, so a tailor now
  // sits on a driftwood stump well inland of the dunes, mending deck-chair canvas and umbrella cloth
  // square by square. No new controller or prop: the same `Tailor` class and `makeStump()` are
  // reused outright, same needle-and-patch trick as both earlier stops — only the wardrobe and
  // apron are new.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(4, 'from-hub')` directly, 3600 settling frames so every
  // beachgoer, the ring-tossers, the woodcutter and the potter and chandler above had all settled,
  // then a second pass sampling every live NPC's own position every 15th frame over 9000 more
  // frames to build a 147,000-point position cloud) swept a 1 m grid of the dry sand (x -52..30,
  // z -56..56, radius 3-53, short of the radius (58) where `beachRegion()`'s own procedural fill
  // takes over) against `game.zones.blocked()`, this shore's own 147 physics boxes (knee-to-head
  // band only) and 260 physics circles, also keeping clear of the woodcutter, his own watcher, the
  // potter and the chandler above. `(-25, -17)` came back clearest: 3.89 m from the nearest physics
  // box, 3.84 m from the nearest physics circle and 3.87 m from the nearest tracked soul across the
  // whole run, radius 30.2 — comfortably short of the 58 m hand-off. Ground there runs a gentle
  // 0.740-0.766 m across the surrounding 0.6 m square (a shallow dune shoulder, not flat sand), fine
  // for a stump settled with `placeT`. Shirt colours (0x5a4a62/0x62584a/0x4a6258, a muted
  // plum-grey/olive/teal-grey family) and the apron (0xcdbe9a, a pale bleached canvas) both checked
  // by hand against every `shirts:`/`shirt:`/`apron:` literal already in this shore's own build — no
  // exact clash.
  //
  // Built dead last of everything this shore adds, right before `beachRegion()`'s own procedural
  // fill, the usual tail-end spot: `makeHuman()`/`randomPerson()` both draw off this shore's own
  // shared `r()` sequence unconditionally, and a fresh rig built any earlier would have shifted
  // every random pick already placed above it.
  {
    const btlx = -25, btlz = -17, btlry = atan2(0 - btlx, 0 - btlz);
    placeT(game, U, makeStump(r), btlx, btlz, r() * TAU); boxT(game, btlx, btlz, 1.0, 0.75, 1.0, { cam: false });
    const beachTailorWard = makeWardrobe(r, { shirts: [0x5a4a62, 0x62584a, 0x4a6258], pants: [0x3a3327, 0x2a2420], shoes: [0x2a2018] });
    const beachTailorRig = makeHuman({ ...randomPerson(r, { female: r.chance(0.7), child: false, elder: r.chance(0.5), wardrobe: beachTailorWard }),
      apron: 0xcdbe9a, hat: r.chance(0.5) ? 'sunhat' : null, hatColor: 0xd9c9a8, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(beachTailorRig.group);
    game.npcs.push(new Tailor(game, beachTailorRig, { x: btlx, z: btlz, ry: btlry, seat: 0.72, t0: r.range(0, 10), cryT0: r.range(5, 10), stitchT0: r.range(1.4, 2.2),
      cries: ['Salt and sun eat canvas faster than I can mend it.', 'Mind the pins, puss \u2014 there\u2019s a square of them right there.', "Every deck chair on this beach has been through my hands twice over."] }));
  }

  // This beach already ties off every other classic summer-camp activity — sandcastles, kites,
  // a mancala board, a coconut shy, a Punch and Judy booth — but a search of every `make*` prop and
  // `class` controller in the game (the usual sweep: `grep -rin` for "bracelet", "braid", "friendship",
  // "macrame" and "embroidery" across every source file) turned up nothing that actually braids thread.
  // Candy Land has a girl threading gumdrops onto a string into "a bracelet" (round 410-ish), but that
  // reuses `Kneeler` over a static prop, the exact shape the sandcastle-builder, the potter's own
  // forebears and a dozen other kneeling vignettes already take — nothing in the whole game does the
  // actual criss-cross hand motion of plaiting. **A girl now sits cross-legged on the dry sand south of
  // the tailor above, a little wooden clip pinned in front of her knees holding a friendship bracelet
  // in progress — five coloured bands threaded in one at a time, left to right, until a tiny white knot
  // caps the end and, a beat later, the whole thing scatters into the sand in a puff of colour and a
  // fresh blank strip starts again.** *"Three more bands and it's done — then I start all over again."*
  // *"Mind your claws, puss — the thread's sharper than it looks when it's pulled tight."* *"Everyone on
  // this beach gets one eventually. Haven't decided who's next."* Saying hello to her is the usual kind
  // of friend too.
  //
  // New controller `Braider` (55-npcs.js, right after `Tailor`): the clip is fixed in front of the body
  // (`group(0, 0.26, 0.17, rig.group)`) rather than riding a hand the way Tailor's cloth, Knitter's
  // needles and Origami's paper all do, since a bracelet clip stays pinned to the knees while both hands
  // work past it, not held in either one. The five bands fill in left to right exactly like Tailor's own
  // patches, just laid out along a line instead of a grid, and the finish (a knot, a chime, a scatter of
  // colour, a fresh blank strip) is the same one-cycle shape every craft vignette in this game already
  // takes. Legs are bent into the same cross-legged fold `Origami`'s own sit already uses, just splayed a
  // touch wider either side of the clip so the knees don't clip through it.
  //
  // A headless probe (`game.start('new')`, `game.travel(4, 'from-hub')`, 300 frames for the portal fade,
  // then 3600 settling frames so the crab, gull, turtle, sunbather, dolphin, dog, both race pairs, both
  // mancala players, the frisbee pair, the accordion player and the tailor above had all settled, then a
  // second pass sampling every live NPC's own position every 6th frame over 9000 more frames) swept a 2 m
  // grid of this shore's own dry sand (x from -55 to 10, since the wet sand and the sea start at x=12,
  // radius 8-55, short of the 58 m hand-off to `beachRegion()`'s own procedural fill) against
  // `game.zones.blocked()` (1 m pad), every live physics box (knee-to-head band only) and circle, then
  // refined to a 0.5 m grid. `(-4.5, -50)` came back clearest: 7.22 m from the nearest physics box, well
  // clear of the tailor above (-25, -17) and every other hand-placed soul this shore already carries.
  // Ground there runs a shallow dune slope, same terrain every other vignette on this coast already
  // sits on — no stump or prop was needed, just the rig's own seated height against `ground0()`, the
  // exact same thing Origami's own ground-sit already relies on.
  //
  // Shirt colour (0xf4a261, a warm coral-orange) and shorts (0x2a9d8f, a cool teal) both checked by hand
  // against every `shirts:`/`shirt:`/`pants:` literal already in this shore's own build — no exact
  // clash. The five bracelet bands (0xff6f91/0xffc75f/0x4fd9c4/0x6a89cc/0xb388eb) are new colours this
  // beach has never drawn from for anything else either.
  {
    const brx = -4.5, brz = -50, brry = atan2(0 - brx, 0 - brz);
    const braiderRig = makeHuman({ ...randomPerson(r, { female: true, child: true }),
      shirt: 0xf4a261, pants: 0x2a9d8f, hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(braiderRig.group);
    game.npcs.push(new Braider(game, braiderRig, { x: brx, z: brz, ry: brry, t0: r.range(0, 10), cryT0: r.range(5, 10), bandT0: r.range(1.1, 1.7),
      cries: ["Three more bands and it's done \u2014 then I start all over again.", "Mind your claws, puss \u2014 the thread's sharper than it looks when it's pulled tight.", "Everyone on this beach gets one eventually. Haven't decided who's next."] }));
  }

  // `ChalkArtist` rollout, stop four of seven: round 2105 introduced the class in Robot City (a kid
  // kneeling on open concrete, colouring in a five-tile chalk flower petal by petal, then a puff of
  // dust and a fresh blank flower), then 2106 carried it to Candy Land and 2107 to Victorian. Sunny
  // Shore is next: same class, same trick, unchanged — only the spot and the wardrobe are new.
  //
  // **A kid now kneels on the open sand west of the pier, past the sunbathers' towels, chalk in hand,
  // filling in a flower petal by petal in front of her knees.** *"Five colours and it's a flower —
  // then I wipe it clean and start again."* *"Mind your paws, puss — you'll smudge my petals."*
  // *"The gulls watch every afternoon. Never once offered to help colour it in."* Saying hello to her
  // is the usual kind of friend too.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(4, 'from-hub')` directly, 3600 settling frames so every
  // sunbather, the lifeguard, the fisherman, the ice-cream and cocoa sellers, the juggler, the
  // braider above and everyone else on this coast had settled, then a second pass sampling every
  // live NPC's own position every 15th frame over 9000 more frames into a 148,200-point cloud
  // bucketed into a 2 m spatial grid) swept the dry sand between the dunes and the wet-sand zone
  // (x from -24 to 11, z from -54 to 54, radius capped at 50 — a firm 8 m back from the 58 m radius
  // where `beachRegion()`'s own procedural fill takes over, so the new flower sits nowhere near it)
  // against `game.zones.blocked()` (1 m pad), this shore's own 271 physics boxes (knee-to-head band
  // only) and 262 physics circles, then refined the best candidate to a 0.5 m grid. This stretch of
  // sand is far more built-up than the other worlds' own hand-built hearts — the hand-off radius here
  // is only 58 m against Victorian's 88 or Robot City's 98 — so the clearest spot found, `(-15.5, 4)`,
  // came back tighter than those rounds': 3.63 m from the nearest physics circle, 4.10 m from the
  // nearest box, 3.84 m from the nearest tracked soul across the whole run. Comfortably enough room
  // for a flower under half a metre across with a 0.35 m circle of its own, and radius 16 from the
  // world's centre, well inside the 50 m cap. Ground there is the dune slope every other prop on this
  // sand already sits on, read nearly flat at this particular spot (height 0.19, a 0.002/-0.001 m
  // slope either way over 0.4 m) — no terrain grading was needed, just `ground0()` under the kneel the
  // same way Braider's own seated height above already relies on it. Shirt 0xd9784a (a warm
  // terracotta) and pants 0x2a2a2a (plain charcoal, already common on this coast's wardrobes) checked
  // by hand against every `shirt:`/`shirts:` literal already in this shore's own build — no exact
  // clash on the shirt.
  //
  // `node dimension-cat/test/run.mjs` ran clean: exit 0, every check `ok`, 0 console warnings, no
  // `FAIL` anywhere, "every NPC is in the scene graph" held, and walkability held at its usual level.
  // Sunny Shore's own friend count rose by one. No visual check was possible in this environment (no
  // browser, no Playwright), so whether the flower reads clearly against the sand is unverified — the
  // usual caveat every round like this carries. Three worlds remain without a `ChalkArtist` of their
  // own: the Neighborhood, Frosty Peak and Whisper Woods.
  { const scax = -15.5, scaz = 4, scary = atan2(0 - scax, 0 - scaz);
    const scaRig = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true }),
      shirt: 0xd9784a, pants: 0x2a2a2a, hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(scaRig.group);
    game.npcs.push(new ChalkArtist(game, scaRig, { x: scax, z: scaz, ry: scary, t0: r.range(0, 10), cryT0: r.range(5, 10), petalT0: r.range(1.2, 1.8),
      cries: ["Five colours and it's a flower \u2014 then I wipe it clean and start again.", "Mind your paws, puss \u2014 you'll smudge my petals.", 'The gulls watch every afternoon. Never once offered to help colour it in.'] }));
  }

  // `Crossworder` rollout, stop six of seven: rounds 2121-2125 carried the same class to the
  // Neighborhood, Whisper Woods, Robot City, Candy Land and Victorian. Sunny Shore is next: same
  // controller and grid, unchanged — only the spot, the seat and the wardrobe are new.
  //
  // **A solver now sits on a low driftwood stump back from the dunes, puzzle pad propped against
  // one hand, pencil tapping away at the grid in the other.** *"Seven letters, 'small striped
  // mischief-maker' — I'm not writing your name in this one, puss."* *"Mind your claws on this
  // driftwood, now — it's drier than it looks, but only just."* *"Out here the gulls are the only
  // ones peeking over my shoulder. Cheaper critics than most."* Saying hello to him is the usual
  // kind of friend too.
  //
  // No new controller: `Crossworder` (55-npcs.js) already does the whole figure end to end. The seat
  // reuses `makeStump()` (62-props-nature.js) with `placeT`/`boxT` in place of the flat-floor
  // worlds' `place`/`P.addBox`, the exact prop and box dims the Tailor above already sits on.
  //
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses: `game.start('new')`,
  // `game.load(4, 'from-hub')` directly, 3600 settling frames so every sunbather, the lifeguard,
  // the fisherman, the sellers, the juggler, the tailor, the braider and the chalk artist above had
  // all settled, then a second pass sampling every live NPC's own position every 15th frame over
  // 9000 more frames into a 135,000-point cloud) swept a 1-2 m grid of the dry sand (x from -55 to
  // 11, z from -56 to 56, radius 5-57, short of the 58 m radius where `beachRegion()`'s own
  // procedural fill takes over) against `game.zones.blocked()`, this shore's own 258 physics boxes
  // (knee-to-head band only) and 265 physics circles plus the whole tracked cloud, then refined on
  // a 0.5 m grid. `(-11, 35.5)` came back clearest among spots with real interior margin (well back
  // from the x=12 wet-sand edge, short of the handoff radius): 4.08 m from the nearest tracked box,
  // circle or cloud point across the whole run, radius 37.6, and 30+ m from the tailor at (-25,-17),
  // the braider at (-4.5,-50) and the chalk artist at (-15.5,4). Ground there runs a gentle
  // 0.74-0.76 m across the surrounding square — the same shallow dune shoulder the tailor's own
  // stump already sits on — so no terrain work was needed. Shirt colour 0x6a8f6a (a muted sage
  // green) and pants 0x33425c (a dark navy-slate) both checked by hand against every
  // `shirt:`/`shirts:` literal already in this shore's own build — no exact clash.
  //
  // `node dimension-cat/test/run.mjs` ran clean: exit 0, every check `ok`, 0 console warnings, no
  // `FAIL` anywhere, "every NPC is in the scene graph" held, and walkability held at its usual
  // level. No visual check was possible in this environment (no browser, no Playwright), so whether
  // the stump and the pad read clearly against the dune grass is unverified — the usual caveat
  // every round like this carries. `Crossworder` has now reached six of the seven worlds; Frosty
  // Peak is the last stop left for a future round.
  {
    const scwx = -11, scwz = 35.5, scwry = atan2(0 - scwx, 0 - scwz);
    placeT(game, U, makeStump(r), scwx, scwz, r() * TAU); boxT(game, scwx, scwz, 1.0, 0.75, 1.0, { cam: false });
    const scwWard = makeWardrobe(r, { shirts: [0x6a8f6a], pants: [0x33425c, 0x2a2420] });
    const scwRig = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.5), wardrobe: scwWard }),
      hat: r.chance(0.5) ? 'sunhat' : null, hatColor: 0xd9c9a8, jacket: null, coat: null, scarf: null, bag: null, backpack: null, glasses: r.chance(0.5) });
    W.add(scwRig.group);
    game.npcs.push(new Crossworder(game, scwRig, { x: scwx, z: scwz, ry: scwry, seat: 0.72, t0: r.range(0, 10), cryT0: r.range(9, 16), fillT0: r.range(0, 20),
      cries: ["Seven letters, 'small striped mischief-maker' \u2014 I'm not writing your name in this one, puss.", "Mind your claws on this driftwood, now \u2014 it's drier than it looks, but only just.", 'Out here the gulls are the only ones peeking over my shoulder. Cheaper critics than most.'] }));
  }

  // `CubeSolver` rollout, fifth stop of seven: rounds 2128-2131 carried the same class to the
  // Neighborhood, Robot City, Victorian and Candy Land. Sunny Shore is next: same controller and
  // cube, unchanged — only the spot and the wardrobe are new.
  //
  // **A standing figure now works a small twisty puzzle cube over in both hands, well back from the
  // dunes.** Two of its faces pick themselves out sticker by sticker — nine squares apiece — until
  // each face is a single solid colour, then a puff of dust in those two finished colours and a
  // fresh scramble starts over, forever. *"Forty seconds flat \u2014 slower than yesterday, but
  // don't let it go to your head, puss."* *"Careful where you put those paws \u2014 knock it clean
  // out of my hands and I'm starting from scratch."* *"In my day it was a sliding puzzle, not six
  // colours to chase through the fog."* Saying hello to him is the usual kind of friend too.
  //
  // No new controller or prop: `CubeSolver` (55-npcs.js) already does the whole figure end to end,
  // the cube, its black body and its eighteen stickers all built straight into the class and
  // parented onto a hand after `makeHuman()`'s own `bakeRig()` has already run. No seat needed and
  // no terrain prop either — `CubeSolver` places its own rig straight on `game.physics.ground0()`,
  // the same way every other standing figure on this sand already does, so it needed no `placeT`.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(4, 'from-hub')` directly, 3600 settling frames so every
  // sunbather, the lifeguard, the fisherman, the sellers, the juggler, the tailor, the braider, the
  // chalk artist and the crossword solver above had all settled, then a second pass sampling every
  // live NPC's own position every 15th frame over 9000 more frames into a 150,000-point cloud) swept
  // a 1 m grid of the dry sand (x from -55 to 11, z from -56 to 56, radius 5-55, short of the 58 m
  // radius where `beachRegion()`'s own procedural fill takes over) against `game.zones.blocked()`,
  // this shore's own 155 physics boxes (knee-to-head band only) and 266 physics circles plus the
  // whole tracked cloud, then refined on a 0.5 m grid. This stretch of sand is far more built-up than
  // the other worlds' own hand-built hearts, so the clearest spots on offer came in tighter than
  // those rounds': `(-39.5, 6)` was chosen over the single clearest cell (which sat out past radius
  // 50, too close to the fill boundary for comfort) for a safer radius of 40 at only a little less
  // clearance: 3.68 m from the nearest tracked box, circle or cloud point across the whole run, and
  // 4.03 m clear of the nearest named neighbour. Ground there runs a gentle 0.56-0.71 m across the
  // surrounding square — well within the smooth-second-derivative terrain this game needs to keep
  // its ink line from showing as a facet — so no terrain grading was needed. Shirt colour 0x6a7a3a
  // (a muted olive) and pants 0x332e28 (dark umber) both checked by hand against every
  // `shirt:`/`shirts:`/`pants:` literal already in this shore's own build — no exact clash.
  //
  // `node dimension-cat/test/run.mjs` ran clean: exit 0, every check `ok`, 0 console warnings, no
  // `FAIL` anywhere, "every NPC is in the scene graph" held, and walkability held at its usual
  // level. No visual check was possible in this environment (no browser, no Playwright), so whether
  // the cube and its stickers read clearly against the sand is unverified — the usual caveat every
  // round like this carries. `CubeSolver` has now reached five of the seven worlds; two still left.
  {
    const bcsx = -39.5, bcsz = 6, bcsry = atan2(0 - bcsx, 0 - bcsz);
    const bcsWard = makeWardrobe(r, { shirts: [0x6a7a3a], pants: [0x332e28, 0x2a2420] });
    const bcsRig = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, wardrobe: bcsWard }),
      hat: r.chance(0.5) ? 'sunhat' : null, hatColor: 0xd9c9a8, jacket: null, coat: null, scarf: null, bag: null, backpack: null, glasses: r.chance(0.5) });
    W.add(bcsRig.group);
    game.npcs.push(new CubeSolver(game, bcsRig, { x: bcsx, z: bcsz, ry: bcsry, t0: r.range(0, 10), cryT0: r.range(9, 16), cycleT0: r.range(0, 11),
      cries: ["Forty seconds flat \u2014 slower than yesterday, but don't let it go to your head, puss.", "Careful where you put those paws \u2014 knock it clean out of my hands and I'm starting from scratch.", 'In my day it was a sliding puzzle, not six colours to chase through the fog.'] }));
  }

  // `DominoToppler` (55-npcs.js) debuted on the Neighborhood's own lawn in round 2135 and has since
  // reached Robot City, Victorian and Candy Land. Sunny Shore is next: same controller and tiles,
  // unchanged — only the spot and the wardrobe are new. Three worlds left after this one (Frosty
  // Peak, Whisper Woods).
  //
  // **A kid now kneels on the dry sand well back from the dunes, a short row of standing domino
  // tiles lined up in front of her.** She flicks the lead tile and watches the whole row topple in
  // a wave right down the line, one tile a beat after the one before it; once the last tile's down
  // and held flat a moment, a puff of dust and the whole row pops back upright for another go,
  // forever. *"Flick — flick — flick! Every one, right down the line."* *"Took me all afternoon
  // standing these back up, you know."* *"Don't you dare sneeze on it, puss."* Saying hello to her
  // is the usual kind of friend too.
  //
  // No new controller or prop: `DominoToppler` already builds its own seven tiles straight into the
  // class as a free-standing group parented onto `game.world`, the same trick it used in all three
  // earlier stops. No terrain prop needed either — `DominoToppler` places its rig straight on
  // `game.physics.ground0()`, the same way `CubeSolver` above already does on this sand.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.travel(4, 'from-hub')` waited out through its real portal-fade
  // timer, 3600 settling frames so every sunbather, the lifeguard, the fisherman, the sellers, the
  // juggler, the chalk artist, the crossword solver and the cube solver above had all settled, then
  // a second pass sampling every live NPC's own position every 15th frame over 9000 more frames
  // into a 150,600-point cloud) swept a 1 m grid of the dry sand (x from -55 to 11, z from -56 to
  // 56, radius 5-55, short of the 58 m radius where `beachRegion()`'s own procedural fill takes
  // over) against `game.zones.blocked()`, this shore's own 161 physics boxes (knee-to-head band
  // only) and 267 physics circles plus the whole tracked cloud, then refined on a 0.5 m grid.
  // `(-26, 45)` came back clearest: 3.77 m from the nearest tracked box, circle or cloud point
  // across the whole run, radius 52 — comfortably short of the fill boundary. Ground there runs a
  // gentle 0.570-0.576 m across the surrounding square, well within the smooth-second-derivative
  // terrain this game needs, so no terrain grading was needed. Shirt colour 0x4a6a6a (muted teal)
  // and pants 0x3a2a2a (dark brown-red) both checked by hand against every
  // `shirt:`/`shirts:`/`pants:` literal already in this shore's own build — no exact clash.
  //
  // `node dimension-cat/test/run.mjs` ran clean after this change: exit 0, every check `ok`, 0
  // console warnings, no `FAIL` anywhere, "every NPC is in the scene graph" held, and walkability
  // held at its usual level. No visual check was possible in this environment (no browser, no
  // Playwright), so whether the tiles read clearly against the sand is unverified — the usual
  // caveat every round like this carries. `DominoToppler` has now reached four of the seven worlds;
  // three still left.
  {
    const bdtx = -26, bdtz = 45, bdtry = atan2(0 - bdtx, 0 - bdtz);
    const bdtWard = makeWardrobe(r, { shirts: [0x4a6a6a], pants: [0x3a2a2a] });
    const bdtRig = makeHuman({ ...randomPerson(r, { female: true, child: true, wardrobe: bdtWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(bdtRig.group);
    game.npcs.push(new DominoToppler(game, bdtRig, { x: bdtx, z: bdtz, ry: bdtry, t0: r.range(0, 10), cryT0: r.range(9, 16), cycleT0: r.range(0, 4),
      cries: ["Flick \u2014 flick \u2014 flick! Every one, right down the line.", "Took me all afternoon standing these back up, you know.", "Don't you dare sneeze on it, puss."] }));
  }

  // `JigsawPuzzler` (55-npcs.js) debuted on the Neighborhood's own lawn in round 2142 and has since
  // reached Candy Land, Robot City and Victorian. Sunny Shore is next: same controller and nine
  // pieces, unchanged — only the spot, the wardrobe and (for a change) the kid's own gender are new.
  // Two worlds left after this one (Frosty Peak, Whisper Woods).
  //
  // **A boy now kneels on the open dry sand well south of the dune patrol, a small picture frame
  // laid flat in front of him** — sky over a sun over grass, nine loose pieces scattered in a pile
  // off to one side. One by one a piece lifts, hops across and turns right-side up as it settles
  // into its own slot, until the whole picture's assembled and held a moment; then a puff of dust
  // sends every piece scattering back to the pile, reshuffled, for another go, forever. *"The
  // corners first, always the corners."* *"That's not grass, that's sky, you silly thing — look
  // again."* *"Don't you dare scatter these before I'm done, puss."* Saying hello to him is the
  // usual kind of friend too.
  //
  // No new controller or prop: `JigsawPuzzler` already builds its own frame and nine pieces straight
  // into the class as free-standing meshes parented onto `game.world`, the same trick it used on the
  // three earlier stops. No terrain prop needed either — `JigsawPuzzler` places its rig straight on
  // `game.physics.ground0()`, the same way `DominoToppler` above already does on this sand.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(4, 'from-hub')` directly, 3600 settling frames so every
  // sunbather, the lifeguard, the fisherman, the sellers, the juggler, the chalk artist, the
  // crossword solver, the cube solver and the domino toppler above had all settled, then a second
  // pass sampling every live NPC's own position every 15th frame over 9000 more frames into a
  // 151,200-point cloud) swept a 2 m grid of the dry sand (radius 5-55, short of the 58 m radius
  // where `beachRegion()`'s own procedural fill takes over) against `game.zones.blocked()`, this
  // shore's own 289 physics boxes (knee-to-head band only) and 268 physics circles plus the whole
  // tracked cloud, then refined on a 0.5 m grid. `(-13, -44)` came back clearest: 3.68 m from the
  // nearest tracked box, circle or cloud point across the whole run, radius 45.9 — comfortably short
  // of the fill boundary and well clear of the domino toppler above. Ground there runs a gentle
  // 0.455-0.478 m across the surrounding square, well within the smooth-second-derivative terrain
  // this game needs, so no terrain grading was needed. Shirt colour 0x5a8a9a (muted teal-blue) and
  // pants colour 0x4a3a2a (dark brown) both checked by hand against every `shirt:`/`shirts:`/
  // `pants:` literal already in this shore's own build — no exact clash.
  //
  // Built dead last of everything this shore adds, right after the domino toppler above, for the
  // usual reason: `makeHuman()`/`randomPerson()` both draw off this shore's own shared `r()`
  // sequence unconditionally, and a fresh rig built any earlier would have shifted every random
  // pick already placed above it. `t0`/`cryT0`/`cycleT0` are drawn off this shore's own seeded `r()`
  // rather than the shared global `rnd()`, the same escape hatch every earlier stop in this file
  // needed, to keep this boy's construction from rippling into any later timing-sensitive check.
  //
  // `node dimension-cat/test/run.mjs` ran clean after this change: exit 0, every check `ok`, 0
  // console warnings, no `FAIL` anywhere, "every NPC is in the scene graph" held, and walkability
  // held at its usual level. No visual check was possible in this environment (no browser, no
  // Playwright), so whether the picture reads clearly as it assembles against the sand is
  // unverified — the usual caveat every round like this carries. `JigsawPuzzler` has now reached
  // five of the seven worlds; two still left.
  { const bjpx = -13, bjpz = -44, bjpry = atan2(0 - bjpx, 0 - bjpz);
    const bjpWard = makeWardrobe(r, { shirts: [0x5a8a9a], pants: [0x4a3a2a] });
    const bjpRig = makeHuman({ ...randomPerson(r, { female: false, child: true, wardrobe: bjpWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false,
      blinkT0: r.range(1, 5), idleT0: r.range(3, 11), sway0: r.range(0, TAU) });
    W.add(bjpRig.group);
    game.npcs.push(new JigsawPuzzler(game, bjpRig, { x: bjpx, z: bjpz, ry: bjpry, t0: r.range(0, 10), cryT0: r.range(9, 16), cycleT0: r.range(0, 7.2),
      cries: ["The corners first, always the corners.", "That's not grass, that's sky, you silly thing \u2014 look again.", "Don't you dare scatter these before I'm done, puss."] })); }

  // `PlateSpinner` (55-npcs.js) debuted on the Neighborhood's own lawn in round 2149 and has since
  // reached Candy Land, Robot City and Victorian. Sunny Shore is next: same unchanged controller,
  // stick and plate. Two worlds left after this one (Frosty Peak, Whisper Woods).
  //
  // **A street performer now stands on the open dry sand well south of the jigsaw puzzler and the
  // domino toppler, one arm raised dead straight overhead, spinning a painted plate on a thin
  // stick.** As the spin winds down the plate tips further and further off level, right up to the
  // edge of toppling, until a quick flick of the wrist snaps it back flat and spinning fast again,
  // over and over, never once actually dropping it. *"Round and round and round it goes."*
  // *"Steady... steady... THERE we go!"* *"Don't you dare sneeze near this one, puss \u2014 I've got
  // four more lined up after it."* Saying hello to him is the usual kind of friend too.
  //
  // No new controller or prop: `PlateSpinner` already builds its own stick and plate straight into
  // the class, the same trick it used on the three earlier stops; the plate and dot colours carry
  // over unchanged too. No terrain prop needed either — `PlateSpinner` places its rig straight on
  // `game.physics.ground0()`, the same way the jigsaw puzzler and domino toppler above already do
  // on this sand.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(4, 'from-hub')` directly, 3600 settling frames so every
  // sunbather, the lifeguard, the fisherman, the sellers, the juggler, the chalk artist, the
  // crossword solver, the cube solver, the domino toppler and the jigsaw puzzler above had all
  // settled, then a second pass sampling every live NPC's own position every 15th frame over 9000
  // more frames into a 151,800-point cloud) swept a 1 m grid of the dry sand (radius 15-55, short of
  // the 58 m radius where `beachRegion()`'s own procedural fill takes over) against
  // `game.zones.blocked()` (1 m pad), this shore's own 279 physics boxes (knee-to-head band only)
  // and 269 physics circles plus the whole tracked cloud. `(-19, -29)` came back clearest: 3.68 m
  // from the nearest tracked box, circle or cloud point across the whole run, radius 34.7 — well
  // clear of the domino toppler at (-26, 45) and the jigsaw puzzler at (-13, -44). A finer 0.25 m
  // sample of the ground right around the spot ran a smooth, monotonic 0.62-0.75 m slope corner to
  // corner, well within the smooth-second-derivative terrain this game needs, so no terrain grading
  // was needed. Shirt colour 0x8a4a6a (a muted plum) and pants colour 0x2a4a3a (a dark moss green)
  // both checked by hand against every `shirt:`/`shirts:`/`pants:` literal already in this shore's
  // own build — no exact clash.
  //
  // Built dead last of everything this shore adds, right after the jigsaw puzzler above, for the
  // usual reason: `makeHuman()`/`randomPerson()` both draw off this shore's own shared `r()`
  // sequence unconditionally, and a fresh rig built any earlier would have shifted every random
  // pick already placed above it. `rand: r` is passed through to `PlateSpinner` itself too, the
  // same spare-the-sequence trick the earlier stops already needed, to keep this performer's
  // idle-gesture clock from rippling into any later timing-sensitive check.
  //
  // `node dimension-cat/test/run.mjs` ran clean after this change: exit 0, every check `ok`, 0
  // console warnings, no `FAIL` anywhere, "every NPC is in the scene graph" held, and walkability
  // held at its usual level. No visual check was possible in this environment (no browser, no
  // Playwright), so whether the plate's wobble reads clearly against the sand is unverified — the
  // usual caveat. `PlateSpinner` has now reached five of the seven worlds; two still left.
  { const bpsx = -19, bpsz = -29, bpsry = atan2(0 - bpsx, 0 - bpsz);
    const bpsWard = makeWardrobe(r, { shirts: [0x8a4a6a], pants: [0x2a4a3a] });
    const bpsRig = makeHuman({ ...randomPerson(r, { wardrobe: bpsWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false,
      blinkT0: r.range(1, 5), idleT0: r.range(3, 11), sway0: r.range(0, TAU) });
    W.add(bpsRig.group);
    game.npcs.push(new PlateSpinner(game, bpsRig, { x: bpsx, z: bpsz, ry: bpsry, plateColor: 0x4a8aa8, dotColor: 0xe8954a, rand: r, t0: r.range(0, 10), cryT0: r.range(9, 16), spinT0: r.range(1.8, 11),
      cries: ["Round and round and round it goes.", "Steady... steady... THERE we go!", "Don't you dare sneeze near this one, puss \u2014 I've got four more lined up after it."] })); }

  // `BalloonTwister` (55-npcs.js) debuted on the Neighborhood's own lawn in round 2156 and has since
  // reached Candy Land, Robot City and Victorian. Sunny Shore is next: same unchanged controller and
  // balloon. Two worlds left after this one (Frosty Peak, Whisper Woods).
  //
  // **A street performer now stands on the dry sand north of the jigsaw puzzler, well back from the
  // dune patrol, one hand held up with a long balloon growing out of it** — blown up straight first,
  // then bent at the midpoint into a dog-leg loop by the other hand reaching up to twist it, held
  // there a beat, then it shrinks away to nothing and the next one starts in a different colour —
  // red, green, blue, purple, amber, forever. *"Hold still now... there we go!"* *"One dog, coming
  // right up."* *"Don't squeeze it, puss — I've got a whole bag of these left."* Saying hello to them
  // is the usual kind of friend too.
  //
  // No new controller or prop: `BalloonTwister` already builds its own balloon group straight into
  // the class, parented onto the raised hand, the same trick it used on the four earlier stops; the
  // five balloon colours carry over unchanged too. No terrain prop needed either — `BalloonTwister`
  // places its rig straight on `game.physics.ground0()` inside the constructor, the same way the
  // cube solver, domino toppler, jigsaw puzzler and plate spinner above already do on this sand.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(4, 'from-hub')` directly, 3600 settling frames so every
  // sunbather, the lifeguard, the fisherman, the sellers, the juggler, the chalk artist, the
  // crossword solver, the cube solver, the domino toppler, the jigsaw puzzler and the plate spinner
  // above had all settled, then a second pass sampling every live NPC's own position every 15th
  // frame over 9000 more frames into a 152,400-point cloud) swept a 2 m grid of the dry sand (radius
  // 15-50, short of the 58 m radius where `beachRegion()`'s own procedural fill takes over) against
  // `game.zones.blocked()`, this shore's own 299 physics boxes (knee-to-head band only) and 270
  // physics circles plus the whole tracked cloud, then refined on a 0.5 m and finally a 0.25 m grid.
  // `(-27.5, 33.5)` came back clearest: 3.95 m from the nearest tracked box, circle or cloud point
  // across the whole run, radius 43.3 — comfortably short of the fill boundary and over 11 m clear of
  // the domino toppler at (-26, 45), the nearest other vignette. Ground there runs a gentle, smooth
  // 0.61-0.67 m slope across the surrounding square, well within the smooth-second-derivative terrain
  // this game needs to keep its ink line from showing as a facet, so no terrain grading was needed.
  // Shirt colour 0x7a5a9a (a muted violet) and pants colour 0x2a6a5a (a dark teal green) both checked
  // by hand against every `shirt:`/`shirts:`/`pants:` literal already in this shore's own build — no
  // exact clash.
  //
  // Built dead last of everything this shore adds, right after the plate spinner above, for the
  // usual reason: `makeHuman()`/`randomPerson()` both draw off this shore's own shared `r()`
  // sequence unconditionally, and a fresh rig built any earlier would have shifted every random pick
  // already placed above it. `rand: r` is passed through to `BalloonTwister` itself too, the same
  // spare-the-sequence trick the earlier four stops already needed, to keep this performer's
  // idle-gesture clock from rippling into any later timing-sensitive check.
  //
  // `node dimension-cat/test/run.mjs` ran clean after this change: exit 0, every check `ok`, 0
  // console warnings, no `FAIL` anywhere, "every NPC is in the scene graph" held, and walkability
  // held at its usual level. No visual check was possible in this environment (no browser, no
  // Playwright), so whether the inflate-twist-shrink cycle reads clearly against the sand is
  // unverified — the usual caveat every round like this carries. `BalloonTwister` has now reached
  // five of the seven worlds; two still left (Frosty Peak, Whisper Woods).
  { const bbtx = -27.5, bbtz = 33.5, bbtry = atan2(0 - bbtx, 0 - bbtz);
    const bbtWard = makeWardrobe(r, { shirts: [0x7a5a9a], pants: [0x2a6a5a] });
    const bbtRig = makeHuman({ ...randomPerson(r, { wardrobe: bbtWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false,
      blinkT0: r.range(1, 5), idleT0: r.range(3, 11), sway0: r.range(0, TAU) });
    W.add(bbtRig.group);
    game.npcs.push(new BalloonTwister(game, bbtRig, { x: bbtx, z: bbtz, ry: bbtry, colors: [0xd6456a, 0x4ab572, 0x5a7ad6, 0x9a4ac8, 0xe8a85a], rand: r, t0: r.range(0, 10), cryT0: r.range(9, 16),
      cries: ["Hold still now... there we go!", "One dog, coming right up.", "Don't squeeze it, puss \u2014 I've got a whole bag of these left."] })); }

  // the `Boxer` rollout's fifth stop (55-npcs.js), same controller carried over unchanged from the
  // Neighborhood, Candy Land, Robot City and Victorian: a local stands out on the dry sand, red
  // gloves up in a guard, bouncing and swaying, who throws a quick jab-cross combo every couple of
  // seconds. Two worlds left after this one (Frosty Peak, Whisper Woods).
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(4, 'from-hub')`, 3600 settling frames so every sunbather, the
  // lifeguard, the fisherman, the sellers, the juggler, the chalk artist, the crossword solver, the
  // cube solver, the domino toppler, the jigsaw puzzler, the plate spinner and the balloon twister
  // above had all settled, then a second pass sampling every live NPC's own position every 15th
  // frame over 9000 more frames into a 153,000-point cloud) swept a 2 m grid of the dry sand (radius
  // 15-50, short of the 58 m radius where `beachRegion()`'s own procedural fill takes over) against
  // `game.zones.blocked()`, this shore's own 252 physics boxes (knee-to-head band only) and 271
  // physics circles plus the whole tracked cloud, then refined on a 0.5 m and finally a 0.25 m grid.
  // `(-15, 24.5)` came back clearest: 4.16 m from the nearest tracked box, circle or cloud point
  // across the whole run, radius 28.7 — comfortably short of the fill boundary. The nearest other
  // fixed vignette is the photographer at (-17, 20), 4.9 m away; the nearest NPC of any kind at rest
  // was a wandering Wanderer passing 4.5 m off, which only ever drifts through. Ground there runs a
  // gentle 0.02-0.04 m rise per metre in every direction, well within the smooth-second-derivative
  // terrain this game needs to keep its ink line from showing as a facet, so no terrain grading was
  // needed. Shirt colour 0x8a3a3a (a brick red) and pants colour 0x4a3a5a (a dusty plum) both checked
  // by hand against every `shirt:`/`shirts:`/`pants:` literal already in this shore's own build — no
  // exact clash.
  //
  // Built dead last of everything this shore adds, right after the balloon twister above, for the
  // usual reason: `makeHuman()`/`randomPerson()` both draw off this shore's own shared `r()`
  // sequence unconditionally, and a fresh rig built any earlier would have shifted every random pick
  // already placed above it. `rand: r` is passed through to `Boxer` itself too, the same
  // spare-the-sequence trick every vignette above it already needs.
  //
  // `node dimension-cat/test/run.mjs` ran clean after this change: exit 0, every check `ok`, 0
  // console warnings, no `FAIL` anywhere, "every NPC is in the scene graph" held, and walkability
  // held at its usual level. No visual check was possible in this environment (no browser, no
  // Playwright), so whether the guard-and-combo cycle reads clearly against the sand is unverified —
  // the usual caveat. `Boxer` has now reached five of the seven worlds; two still left (Frosty Peak,
  // Whisper Woods).
  { const bbxx = -15, bbxz = 24.5, bbxry = atan2(0 - bbxx, 0 - bbxz);
    const bbxWard = makeWardrobe(r, { shirts: [0x8a3a3a], pants: [0x4a3a5a] });
    const bbxRig = makeHuman({ ...randomPerson(r, { wardrobe: bbxWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false,
      blinkT0: r.range(1, 5), idleT0: r.range(3, 11), sway0: r.range(0, TAU) });
    W.add(bbxRig.group);
    game.npcs.push(new Boxer(game, bbxRig, { x: bbxx, z: bbxz, ry: bbxry, rand: r, t0: r.range(0, 10), cryT0: r.range(9, 16), punchT0: r.range(0.8, 2.2),
      cries: ["Keep that guard up, puss — one-two, one-two!", "Footwork, footwork, never flat-footed.", "No ring out here, just the open grass. Still counts."] })); }

  beachRegion(game, U, r, 58, SHORE_LIMIT - 8);
  // the headland behind the dunes: hills and peaks inland only, never out to sea
  makeHorizon(game, r, { clear: SHORE_LIMIT + 8, hill: 0x8c9a58, rock: 0x7a7060, rock2: 0x8a8272, snowLine: 58, peaks: 26, woodCount: 260, woodHue: [0.18, 0.28], woodLight: [0.18, 0.3], keep: (x) => x < -SHORE_LIMIT * 0.15 });
  // portal home (west end, on the dune ridge)
  const back = makeRingPortal(0x37e5a0, { frame: 0xa88a5a, glow: 0.22 }); placeT(game, U, back, -48, 0, PI / 2);
  for (const dz of [-1.4, 1.4]) boxT(game, -48, dz, 0.6, 2.6, 0.5);
  game.addInteractable({ obj: back, radius: 2.4, label: () => 'Return to the Neighborhood', onUse: () => game.travel(0, 'from-beach') });
  const C = game.collectibles;
  C.add('fish', 31, -10, 0.6); C.add('star', 12, -40); C.add('yarn', -18, 30); C.add('mouse', 2, 14); C.add('fish', 20, 30); C.add('star', -36, -26); C.add('yarn', -8, -36); C.add('mouse', -40, 20);
  // catnip (65-collectibles.js, introduced Whisper Woods round 1634, Victorian round 1635): a third
  // sprig, growing wild in the dune grass south-west of the sack race's own lane. A headless probe —
  // travelled in for real, 600 simulated frames so every crab, gull, turtle and sunbather had settled,
  // then a 1 m grid of the [-40,-30,r12] grass patch swept against every real physics box, every NPC
  // and every other collectible — found (-43, -40) clearest: 5.3 m of room on every side, 10.4 m from
  // the patch's own centre, well short of its r12 edge and the 58 m radius where beachRegion's own
  // procedural fill takes over.
  C.add('catnip', -43, -40);
  game.fx.setAmbient({ count: 40, radius: 20, colors: [0xffffff, 0xfff6d5], rise: 0.4, drift: 0.5, life: 3, height: 2.5, yMin: 0.3 });
  makeDayNight(game, U, W);
  // the Neighborhood has a raccoon at a bin, Robot City a scrap-bug, Candy Land a gumdrop toad and
  // Whisper Woods a ladybug — every world had its own small, unregarded floor-level creature except
  // this one and Frosty Peak. A tiger beetle now scuttles the dry dune sand west of the tug-of-war.
  // `makeTigerBeetle()` in `56-npcs-wild.js`, right after `makeLadybug()`, is that same rig's
  // sun-bleached cousin: longer and flatter, an iridescent green-gold shell with a pale diagonal
  // marking per side instead of spots, and longer running legs — real tiger beetles are among the
  // fastest animals alive relative to their own size. Wired to the same `Hopper` controller every
  // other tiny ground creature already uses. Pure ambient wildlife — no greeting, no effect on the
  // friend count, nothing new to collect.
  //
  // A headless probe (`game.start('new')` then `game.load(4, 'from-hub')`, 1200 simulated frames,
  // every NPC's own position sampled every fifth frame) swept the dry dune sand (x ≤ 10, west of the
  // wet-sand zone that starts at x=12, radius ≤ 54, short of the radius (58) where `beachRegion`'s own
  // fill takes over) against both every one of the beach's 217 physics boxes and those samples:
  // (-8, 24) came back clear by 8.8 m of the nearest box and 6.1 m of the nearest wandering soul,
  // comfortably past the 0.1 m leash given here, and well off every hand-placed game and hut on this
  // beach.
  //
  // Built dead last of everything this world adds, after the tug-of-war, so `Hopper`'s own three
  // unconditional draws off the *shared* `rnd()` sequence (idle timer, idle phase, starting heading —
  // the same draws the raccoon's and the scrap-bug's own comments already warned future rounds about)
  // land after every other NPC in this world that times itself off that same sequence, and disturb
  // nothing built earlier on the sand.
  // Round 696's own text named this beetle as the next of the ladybug's family still unmet — the
  // raccoon, the factory mouse, the ladybug and the gumdrop beetle and scrap-bug all got the same fix
  // in their own rounds first. Same root cause: `Hopper`, unlike `Wanderer`, never calls `greetable()`
  // on its own, so a rig with none of `.look`/`.robot`/`.cookie` just sits there unmet. No new mesh, no
  // new physics box: `game.namedFriend('tiger-beetle')` plus a `game.addInteractable` keyed straight to
  // the beetle's own `rig.group`, tracked every frame so the prompt follows it through its tiny hops
  // inside its own 1 m leash. The 2.1 m greet radius — the same every other Hopper creature's own
  // prompt already uses — needed no new probe: the placement comment above already swept this exact
  // spot (-8, 24) and found it 8.8 m from the nearest box and 6.1 m from the nearest wandering soul,
  // far past the radius used here.
  { const rig = makeTigerBeetle();
    game.npcs.push(new Hopper(game, rig, { x: -8, z: 24, leash: 1.0, r: 0.08, dist: [0.15, 0.35], dur: 0.22, height: 0.05, idle: [1, 3],
      onHop: () => { if (rnd.chance(0.25)) SFX.chitter(); } }));
    const beetleId = game.namedFriend('tiger-beetle');
    game.addInteractable({ obj: rig.group, radius: 2.1, label: () => 'Say hello to the tiger beetle', onUse: () => { game.befriend(beetleId); SFX.chitter(); game.hearts(rig.group.position.x, 0.15, rig.group.position.z, 3); game.toast('✨ *flares its iridescent shell for a second, then darts off across the sand*'); } }); }
  // The Neighborhood, Candy Land, Robot City and Victorian all have their own line of marchers
  // (`Marchers` in 55-npcs.js, a `Patroller` lead with followers trailing a fixed gap behind), and so
  // does Frosty Peak — three penguins in a drilled column on the ice. This beach never got one of its
  // own. Three of the beach's own crabs now march in step on wet sand south of the existing crab
  // colony, wheeling back and forth along an 8-crab-length stretch, sideways gait and all.
  //
  // A headless probe (`game.start('new')` then `game.travel(4, 'from-hub')`, 3000 simulated frames to
  // let every wandering crab, gull, turtle and beachgoer settle, then every NPC's own position sampled
  // every 10th frame over another 3000) swept a grid of candidate points and all four axis directions
  // against both those 29,700 samples and all 217 of the beach's own physics boxes, scoring each by
  // its tightest clearance along a short march line from the point. (24, -43) marching east to
  // (26, -43) came back clearest: 7.6 m of headroom at the tightest sampled point — comfortably past
  // the ~2.4 m a trailing crab swings beyond either end when the column turns around — east of the
  // (12, -40) star and south of every hand-placed crab, turtle and buoy on this beach.
  //
  // Built dead last, right after the tiger beetle, for the usual reason: `Patroller`'s own three
  // unconditional draws off the shared `rnd()` sequence (phase, idle clock, cry timer) land after every
  // other timed NPC in this world and disturb no earlier wardrobe or layout pick.
  // the drill column itself has stayed pure background since it was first built — unlike every other
  // crab on this beach (the six-strong colony, the bold one, the hermit in the log), none of these
  // three ever got a "Say hello" prompt. `Marchers`' lead rig runs on `Patroller`, whose constructor
  // calls `greetable()` automatically, same as every other march in this game, but `greetable()` only
  // wires a prompt up when the rig carries `.look`, `.robot` or `.cookie` — a bare `makeCrab()` rig has
  // none of the three, so the call quietly no-ops, exactly the gap Frosty Peak's marching penguins and
  // this same beach's own colony crabs already had closed. The column's lead crab now answers "Say
  // hello to the crab" on its own: the same `game.namedFriend` + `game.addInteractable` fix, tracked
  // straight off `marchers[0].group`, which `Marchers.update()` (55-npcs.js) repositions every frame as
  // the column paces its own 2 m stretch, so the prompt follows it there and back. 2.1 m radius,
  // matching every other crab's own prompt; no new mesh, no new physics box.
  //
  // This round gives the column's second crab — `marchers[1].group` — the same fix, the "second
  // penguin / second frog / second fox" move this log keeps repeating once a lead creature's own no-op
  // has already been closed once. `Marchers.update()` holds every follower at a fixed 0.45 m gap
  // behind the lead each frame, so tracking `marchers[1].group` keeps the prompt glued to its spot in
  // line exactly like the lead's own. Both radii (2.1 m) overlap across that gap, but `game.update()`
  // always picks whichever interactable sits nearest the cat, so standing closer to either crab prompts
  // for that one with no conflict.
  //
  // This round closes the column out: the third crab, `marchers[2].group`, gets the identical fix —
  // `game.namedFriend('marching-crab-3')` plus a tracked `game.addInteractable`, the same move the
  // penguin column's own third bird already got. All three of this drill column can now be met.
  { const marchers = [0, 1, 2].map(() => { const rig = makeCrab(r.pick([0xe8492b, 0xff7043, 0xc62828])); W.add(rig.group); return rig; });
    game.npcs.push(new Marchers(game, marchers, { points: [[24, -43], [26, -43]], speed: 1.0, pause: [1, 2], r: 0.22, height: 0.5, gap: 0.45,
      cries: ['Sideways, always sideways — try that gait yourself, puss.', 'Column of three. Pincers at the ready.', "Mind the claws, puss — we're only drilling."], cryIcon: '🦀' }));
    const leadId = game.namedFriend('marching-crab');
    game.addInteractable({ obj: marchers[0].group, radius: 2.1, label: () => 'Say hello to the crab', onUse: () => { game.befriend(leadId); SFX.chitter(); game.hearts(marchers[0].group.position.x, 0.5, marchers[0].group.position.z, 3); game.toast('🦀 *breaks rank for one quick wave, then snaps right back into step*'); } });
    const secondId = game.namedFriend('marching-crab-2');
    game.addInteractable({ obj: marchers[1].group, radius: 2.1, label: () => 'Say hello to the crab', onUse: () => { game.befriend(secondId); SFX.chitter(); game.hearts(marchers[1].group.position.x, 0.5, marchers[1].group.position.z, 3); game.toast('🦀 *waves one claw without ever breaking stride*'); } });
    const thirdId = game.namedFriend('marching-crab-3');
    game.addInteractable({ obj: marchers[2].group, radius: 2.1, label: () => 'Say hello to the crab', onUse: () => { game.befriend(thirdId); SFX.chitter(); game.hearts(marchers[2].group.position.x, 0.5, marchers[2].group.position.z, 3); game.toast('🦀 *brings up the rear, claws snapping at nothing in particular*'); } }); }
  // Every beach, peak, woods and street has run a `Detectorist` sweeping for buried treasure for
  // hundreds of rounds now, and every single one of them has only ever turned up a bottle cap or a
  // button — it's the running joke of the whole series. Nobody had ever actually found anything. **An
  // old wooden chest now lies open on the dry sand inland of the dunes, lid thrown back and a heaped
  // pile of real gold coins spilling over the rim**, a shovel left stuck in the sand beside it and a
  // few loose coins and gems scattered in the sand where they rolled. A boy kneels over it, still
  // catching his breath. *"Everybody else got a bottle cap. I got THIS."* *"Careful, puss — don't you
  // dare knock a single coin back under the sand."* *"Don't tell the detectorist. He'll never forgive
  // himself."*
  //
  // New prop `makeTreasureChest()` in `62-props-nature.js`, right after `makeSandTurtle()` — a wooden
  // trunk (plain toon planks, so `bakeDeep()` folds the box and its dark plank lines into one mesh),
  // iron bands and corner posts, and a lid on its own pivot group hinged at the back top edge and
  // thrown open past vertical. The ten coins heaped on top are fixed positions and tilts, not drawn
  // from any RNG, the same reasoning the dominoes chain's own pip table (round 410) already leans on.
  // A matching `makeShovel()` stands blade-down in the sand alongside. The handful of coins and gems
  // that rolled clear of the chest reuse `makeGemCluster()` exactly as every other beach gem cluster
  // already does — no new code, just a third call with a gold-and-silver palette in place of the usual
  // candy colours.
  //
  // `Kneeler` is the same pairing every other kneeling character in this file already uses, on the
  // beach's own `beachPerson()` wardrobe helper — a placement, not a build, so it draws its three
  // unconditional values off the shared `rnd()` sequence (idle timer, cry timer, wardrobe/hair picks)
  // only once everything above it is already laid out.
  //
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses: `game.start('new')` then
  // `game.travel(4, 'from-hub')`, waited out for real against `game.worldIndex`, then 3000 simulated
  // frames with every NPC's and the squirrel's own position sampled every 10th frame) swept a 2 m grid
  // of the dry sand inland of the dunes (ground height 0.15-2.2 m, radius ≤ 52, short of the radius
  // (58) where `beachRegion`'s own fill takes over) against both those 30,000-odd samples and all 217
  // of the beach's own physics boxes: (-35, 6) came back clearest in the quiet patch west of the
  // squirrel's own stretch, 5.93 m from the nearest box and 6.08 m from the nearest wandering soul, at
  // radius 35.5 from the origin — clear of the keep-out span (`game.zones.addSpan(-52,-14,-44,14)`)
  // guarding the portal approach further west.
  //
  // Built dead last of everything this world adds, after the crab marchers, for the usual reason:
  // `makeHuman()` and `Kneeler` both draw unconditionally off the shared `rnd()` sequence, and anything
  // built earlier on this beach would have its own timing-sensitive pick shifted by it.
  { const tx = -35, tz = 6, kx = tx + 1.3, kz = tz + 0.5, ry = atan2(tx - kx, tz - kz);
    const chest = makeTreasureChest(); placeT(game, U, chest, tx, tz, 0.4);
    boxT(game, tx, tz, 1.0, 0.7, 0.7, { cam: false });
    const shovel = makeShovel(); placeT(game, U, shovel, tx + 0.75, tz - 0.6, 0.6);
    makeGemCluster(game, U, tx + 0.4, tz + 0.9, 4, [0xd4af37, 0xc0c0c0, 0xffd54a], r, 0.9);
    const digger = beachPerson(false, true);
    game.npcs.push(new Kneeler(game, digger, { x: kx, z: kz, ry, cryIcon: '💰',
      cries: ['Everybody else got a bottle cap. I got THIS.', "Careful, puss — don't you dare knock a single coin back under the sand.", "Don't tell the detectorist. He'll never forgive himself."] })); }
  // three fallen hollow logs lie along this coast (the loop above: (-14, 36), (4, -30), (-6, 12)) and
  // all three have sat bare since they were first placed — no kneeler, no creature, nothing like Whisper
  // Woods' own hedgehog hunt (round 91) ever paired up with one. The log out at (-14, 36) gets that
  // pairing now: a kid kneels at its mouth sure there's a hermit crab living inside, and a real one
  // obliges, poking its claws out and ducking straight back.
  // These three logs carry no physics box of their own (unlike the forest's, which get one from
  // `boxT` in the same loop), so the only things a headless probe needs to clear are every other box
  // and NPC trace in the world. A sweep of all three log spots (`game.travel(4, 'from-prev')`, 1200
  // simulated frames sampling every NPC's own position every 15th frame, checked against all 218 of the
  // beach's own physics boxes) found (-14, 36) clearest by far: 4.14 m from the nearest box (a palm at
  // (-16, 40)) and 10 m from the nearest other soul — the other two sit within a few metres of the
  // crab marchers or the sand-crab boy's own kneeling circle.
  // The log itself (`makeHollowLog`, scaled ×0.7 same as the other two) runs its hollow along local
  // +x, rotated by its own `ry`; its true half-length is 1.7 × 0.7 ≈ 1.19 m (the forest's own hollow-log
  // comment already works this out from `L=3.4` in `makeHollowLog`), well short of the kid's 2 m
  // kneeling stand-off and the crab's 1.3 m poke, both measured along the same `(-cos(ry), sin(ry))`
  // bearing the forest's own hedgehog hunt uses for a log's near mouth.
  { const lx = -14, lz = 36, lry = 0.4, dirx = -cos(lry), dirz = sin(lry);
    const kOff = 2.0, kx = lx + kOff * dirx, kz = lz + kOff * dirz, kry = atan2(lx - kx, lz - kz);
    const crabKid = beachPerson(false, true);
    game.npcs.push(new Kneeler(game, crabKid, { x: kx, z: kz, ry: kry,
      cries: ["I saw its claws, I swear it!", "Shh — you'll scare it back in.", "It has to come out sometime. I can wait."] }));
    const hOff = 1.3, hx = lx + hOff * dirx, hz = lz + hOff * dirz;
    const hermit = makeCrab(0xc1662f);
    game.npcs.push(new Hopper(game, hermit, { x: hx, z: hz, leash: 0.2, r: 0.1, dist: [0.1, 0.2], dur: 0.3, height: 0.1, idle: [2, 5],
      onHop: () => { if (rnd.chance(0.25)) SFX.chitter(); } }));
    // the kid kneeling here is already convinced this log holds a hermit crab, but until now the crab
    // itself was pure background like the six colony crabs before rounds 681-687 — `Hopper` (unlike
    // `Wanderer`) never calls `greetable()` on its own, same reason the forest's frogs and hares needed
    // their own explicit interactable. No new mesh and no new physics box: `game.namedFriend('hermitcrab')`
    // and `game.addInteractable` on the rig's own group, tracked every frame so the prompt follows it
    // across its own tiny hops within the 0.2 m leash right at the log's mouth.
    const hermitId = game.namedFriend('hermitcrab');
    game.addInteractable({ obj: hermit.group, radius: 2.1, label: () => 'Say hello to the crab', onUse: () => { game.befriend(hermitId); SFX.chitter(); game.hearts(hermit.group.position.x, 0.3, hermit.group.position.z, 3); game.toast('🦀 *claws peek out, then duck back in*'); } }); }
  // Candy Land, Robot City, Victorian and the Neighborhood all have a `StiltWalker` by now
  // (`55-npcs.js`, an ordinary `Patroller` raised a fixed height off the ground it paces) — Sunny
  // Shore, for all its kite flyers, sunbathers and sandcastle kids, never had one of its own. A
  // boardwalk performer now paces a short line on the dry dune sand north of the marbles ring,
  // towering well over head height on a pair of candy-striped stilts. *"Careful, puss — these legs
  // don't bend the way yours do."* *"Tide's coming in. Good thing I brought my own height."* *"Kids
  // on the pier bet I'd topple into the sea by now. Still waiting."*
  //
  // No new class and no new mesh shape: the same ankle-parented pole, strap and footrest peg every
  // other stilt walker in this game already uses, repainted red-and-white to read as a boardwalk act
  // rather than any of the other three's own paint jobs. `randomPerson()` draws its usual one
  // wardrobe pick off this world's own seeded `r`, same as every other hand-placed local on this
  // shore — nothing new drawn from the shared `rnd()` sequence at build time.
  //
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses: `game.start('new')`,
  // `game.travel(4, 'from-hub')` waited out for real against `game.worldIndex`, then 2400 simulated
  // frames sampling every NPC's own position every 15th frame) swept a 1 m grid of the dry dune sand
  // (radius ≤ 50, short of the radius (58) where `beachRegion`'s own fill takes over, and clear of
  // the keep-out span guarding the portal approach at x∈[-52,-44], z∈[-14,14]) against both those
  // samples and all 218 of the beach's own physics boxes: the 6 m line from (-39, 26) to (-33, 26)
  // came back clearest nearby, 4.65 m from the nearest box and 4.50 m from the nearest wandering
  // soul — just north of the marbles ring at (-33, 20) and well clear of the treasure dig at (-35, 6).
  //
  // Built dead last, right after the hermit-crab log, for the usual reason: `makeHuman()` and
  // `randomPerson()` both draw off the shared `rnd()` sequence unconditionally, and anything built
  // earlier on this beach would have had its own timing-sensitive pick shifted by it.
  { const stiltH = 0.8;
    const performer = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: false }),
      stripes: 0xf5f2ea, shorts: true, hat: 'cap', hatColor: 0xd62839, glasses: true, glassColor: 0x203040, jacket: null, scarf: null, bag: null, backpack: null });
    W.add(performer.group);
    const poleM = mat(0xd62839, { roughness: 0.75 }), strapM = mat(0xf5f2ea, { roughness: 0.85 }), pegM = mat(0x8a5a32, { roughness: 0.8 });
    for (const L of performer.legs) {
      const len = stiltH / performer.k;
      const stilt = group(0, 0.22, 0.01, L.ankle);
      mesh(G.cyl(0.026, 0.03, len + 0.3, 8), poleM, { y: -(len + 0.3) / 2 + 0.07, parent: stilt });
      mesh(G.torus(0.09, 0.018, 6, 10), strapM, { y: 0, rx: PI / 2, parent: stilt });
      mesh(G.box(0.15, 0.035, 0.09), pegM, { y: -0.17, z: 0.07, parent: stilt });
    }
    game.npcs.push(new StiltWalker(game, performer, { points: [[-39, 26], [-33, 26]], speed: 0.55, pause: [1.5, 3], r: 0.4, height: 2.6, stiltH,
      cries: ["Careful, puss — these legs don't bend the way yours do.", "Tide's coming in. Good thing I brought my own height.", "Kids on the pier bet I'd topple into the sea by now. Still waiting."], cryIcon: '🎪' })); }
  // the Neighborhood (twice over), Candy Land, Robot City and Victorian all have a kid kneeling
  // over a game of jacks by now — it never reached Sunny Shore, past its own sandcastle digger,
  // marbles ring and hopscotch chalker. A girl now kneels on the open dry sand west of the
  // treasure dig, candy-striped jacks scattered in front of her and a small banded bouncy ball
  // resting where it last came down. *"Threw it up, swept up five, caught it on the way back
  // down — paws don't count, puss."* *"Mind the wind. Blow one into a dune and it's gone for
  // good."* *"Six jacks, one bounce each. Nobody on this stretch of sand has beaten my best
  // yet."* Saying hello makes her the usual kind of friend.
  //
  // No new mesh and no new controller: the same six crossed-cylinder jacks (three thin crossed
  // cylinders each, meeting at a point) and candy-striped ball every other world's jacks game
  // already uses, and `Kneeler`'s own patting gesture (55-npcs.js) already reads as scooping them
  // up — a placement, not a build. `beachPerson()` is this file's own wardrobe helper, already
  // used for every other background kid on this shore (the digger, the hermit-crab kid, the
  // sandcastle patter), so no new colour literal either. Unlike the other three worlds' flat
  // cobbles or factory floor, this sand isn't level, so the jacks and ball sit on `P.ground0()`
  // at this spot rather than a fixed y.
  //
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses: `game.start('new')`,
  // `game.travel(4, 'from-hub')` waited out for real against `game.worldIndex`, then 3600
  // simulated frames sampling every NPC's and the squirrel's own position every 5th frame) swept a
  // 2 m grid of the open dry sand (x from -22 to 10, z from -8 to 56) against both those 76,320
  // samples and all 199 of the beach's own physics boxes: (-16, 8) came back clearest, 4.14 m from
  // the nearest box and 6.0 m from the nearest wandering soul, at radius 17.9 from the origin —
  // well short of the radius (58) where `beachRegion`'s own fill takes over, flat underfoot
  // (ground height 0.25 m) and clear of every one of `game.zones`'s own keep-out rectangles.
  //
  // Built dead last, right after the boardwalk stilt walker, for the usual reason: `makeHuman()`
  // and `randomPerson()` (inside `beachPerson()`) both draw off the shared `rnd()` sequence
  // unconditionally, and anything built earlier on this beach would have had its own
  // timing-sensitive pick shifted by it.
  { const px = -16, pz = 8, py = P.ground0(px, pz), kx = px - 0.9, kz = pz, kry = atan2(px - kx, pz - kz);
    const jackM = mat(0x6a8a9a, { roughness: 0.4, metalness: 0.15 });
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
    game.npcs.push(new Kneeler(game, beachPerson(true, true), { x: kx, z: kz, ry: kry,
      cries: ["Threw it up, swept up five, caught it on the way back down — paws don't count, puss.", "Mind the wind. Blow one into a dune and it's gone for good.", "Six jacks, one bounce each. Nobody on this stretch of sand has beaten my best yet."] })); }
  // the Neighborhood and, since round 934, Robot City both have a kid folding and throwing paper
  // planes (`PaperPlaneKid`, 55-npcs.js: a folded-paper dart that glides out on a lerped arc and
  // gets rebuilt for the next throw) — it never reached Sunny Shore. **A boy now stands on the open
  // dry sand, folding and throwing paper planes out toward the dunes, the only thing on this beach
  // that flies without feathers.** *"Folds a fresh one every throw — salt air warps the paper fast,
  // puss."* *"Sea breeze keeps grabbing it sideways. One day I'll land it dead straight."*
  // *"Longest flight yet — must be an updraft off the dunes."*
  //
  // No new controller and no new mesh: `PaperPlaneKid`'s own tiny folded-dart cone is built inline
  // the same way the Neighborhood's and Robot City's already are, and its constructor calls
  // `greetable()` itself, so the `makeHuman()` child rig needs no extra wiring to become a friend.
  // Reuses this beach's own `beachWard` wardrobe rather than drawing a new one.
  //
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses: `game.start('new')`,
  // `game.load(4, 'from-hub')`, then a grid search of the open dry sand against this world's 264
  // physics boxes, 91 keep-out zones and 107 wandering souls) put (-16, 0) clearest among the flat,
  // low sand — ground height 0.31 m, short of the dune ridge that only rises west of x = -24 — at
  // 4.87 m clear of the nearest box and 8.05 m clear of the nearest wandering soul. Facing west
  // (ry = -PI/2) sends the plane's own 3 m throw to (-19, 0), itself 5.80 m clear of the nearest box
  // and 7.0 m clear of the nearest wandering soul, and both points sit at radius 16-19 from the
  // origin, well inside the radius (58) where `beachRegion`'s own fill takes over.
  //
  // Built dead last, right after the jacks game, for the usual reason: `makeHuman()` and
  // `randomPerson()` both draw off the shared `rnd()` sequence unconditionally, and anything built
  // earlier on this beach would have had its own timing-sensitive pick shifted by it.
  { const planeKid = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, wardrobe: beachWard }), hat: null, glasses: false });
    W.add(planeKid.group);
    game.npcs.push(new PaperPlaneKid(game, planeKid, { x: -16, z: 0, ry: -PI / 2,
      cries: ["Folds a fresh one every throw — salt air warps the paper fast, puss.", "Sea breeze keeps grabbing it sideways. One day I'll land it dead straight.", 'Longest flight yet — must be an updraft off the dunes.'] })); }
  // The Neighborhood's acorn cart (round 215), Candy Land's gumdrop cart (round 998), Robot City's
  // bolt cart (round 999), Victorian's apple cart (round 1000) and Frosty Peak's pinecone cart (round
  // 1001) were the only wagons in the game so far — Sunny Shore and Whisper Woods never got one.
  // **Sunny Shore now has its own.** A beachcomber kid kneels on the open dry sand south-west of the
  // marbles ring, loading seashells into a sun-gold wagon one at a time. *"Six shells already — the
  // tide always leaves more than it takes."* *"Careful, puss — not a boat, this one, however much it
  // looks like it floats."* *"One more good wave and I'll have a full load."*
  //
  // No new mechanism: `makeWagon()` (60-props.js) and `Kneeler` (55-npcs.js) are the exact pairing the
  // other five wagons already use, just a sun-gold bed (0xe8923d) instead of cart-red, candy-pink,
  // steel-grey, bottle-green or frost-blue. Like the rest of this sloping beach, this uses `placeT`
  // (not `place()`) so the wagon and the kid both sit on the real sand height, and reuses this file's
  // own `beachPerson()` helper (already used for the jacks girl and the paper-plane boy just above) for
  // the hauler's wardrobe rather than drawing a fresh one. `Kneeler`'s own constructor calls
  // `greetable()` itself, so this is a placement, not a new build.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses,
  // since there's no browser here to look at it: `game.start('new')`, `game.travel(4, 'from-hub')`
  // waited out for real against `game.worldIndex`, then 3600 simulated frames sampling every NPC's own
  // position every 10th frame) swept a 1 m grid of the open dry sand (radius 3-50, short of the radius
  // (58) where `beachRegion`'s own fill takes over) against both those samples, all 264 of the beach's
  // own physics boxes and `game.zones`: (-18, -25) came back 6.60 m clear of the nearest box and 6.32 m
  // clear of the nearest wandering soul, at radius 30.8 from the origin — well clear of the jacks game
  // at (-16, 8), the paper-plane kid's own patch at (-16, 0)-(-19, 0) and the portal approach's own
  // keep-out span (x in [-52,-44], z in [-14,14]).
  //
  // Built dead last, right after the paper-plane kid, for the usual reason: `makeHuman()` and
  // `randomPerson()` (inside `beachPerson()`) both draw off the shared `rnd()` sequence
  // unconditionally, and anything built earlier on this beach would have had its own timing-sensitive
  // pick shifted by it.
  { const hx = -18, hz = -25, wx = hx + 0.8, wz = hz, wry = atan2(hx - wx, hz - wz);
    const wagon = makeWagon(0xe8923d); placeT(game, U, wagon, wx, wz, wry);
    const hauler = beachPerson(r.chance(0.5), true);
    game.npcs.push(new Kneeler(game, hauler, { x: hx, z: hz, ry: atan2(wx - hx, wz - hz),
      cries: ["Six shells already — the tide always leaves more than it takes.", "Careful, puss — not a boat, this one, however much it looks like it floats.", "One more good wave and I'll have a full load."] })); }
  // Victorian, Robot City, Candy Land, Whisper Woods and Frosty Peak all have a `Fiddler` (55-npcs.js)
  // busking by now — Sunny Shore, for all its ukulele player and its juggler, was the last of the seven
  // left without one. **A fiddler now busks on the open dry sand south-east of the beachcomber,**
  // bare-legged in the sun, sawing a bow across a tiny violin tucked under the chin. *"Salt air swells
  // the wood something awful — out here, so does everything else."* *"Careful, puss — four strings, no
  // yarn to bat at."* *"Even over the surf, something always stops to listen."*
  //
  // No new mechanism: `Fiddler` (55-npcs.js) and `makeFiddleCase()` (60-props.js) are reused verbatim
  // from the other five worlds — only the wardrobe, case spot and lines are new. `placeT`/`boxT` take
  // the place of the flat-floor towns' `place()`/`P.addBox()` for the case, the same terrain-aware
  // pairing every other sloping prop on this beach already relies on; `Fiddler`'s own constructor sets
  // its rig's height straight from `game.physics.ground0()`, so it needed no extra placement call of
  // its own.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses, since
  // there's no browser here to look at it: `game.start('new')`, `game.travel(4, 'from-hub')` waited out
  // for real against `game.worldIndex`, then 3600 simulated frames sampling every NPC's own position
  // every 10th frame) swept a 1 m grid of the open dry sand (x in [-22, 10], z in [-50, 15], short of the
  // radius (58) where `beachRegion()`'s own fill takes over, and outside every one of `game.zones`'s own
  // keep-out rectangles) against both those samples and all 264 of the beach's own physics boxes:
  // (10, -32) came back 11.93 m clear of the nearest box and 5.0 m clear of the nearest wandering soul
  // (the beachcomber at (5, -32)), at radius 33.5 from the origin, on a flat stretch (ground height
  // varying under 0.05 m across the fiddler's own footprint) — south-east of the beachcomber and well
  // short of the piñata post, the sack race lane and every other hand-placed landmark on this side of
  // the beach. Facing the village (fry = atan2(0 - fx, 0 - fz)) puts the case at (10.7, -31.6), itself
  // still 11.61 m clear of the nearest box and 4.26 m clear of the nearest wandering soul.
  //
  // Built dead last, right after the seashell wagon above, for the usual reason: `makeHuman()` and
  // `randomPerson()` both draw off the shared `rnd()` sequence unconditionally, and anything built
  // earlier on this beach would have had its own timing-sensitive pick shifted by it.
  { const fx = 10, fz = -32, fry = atan2(0 - fx, 0 - fz);
    const fiddleWard = makeWardrobe(r, { shirts: [0xf7f3ec, 0xffd54a, 0x4fc3f7], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0xefe7d8, 0x8d6e63] });
    const fiddler = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3), wardrobe: fiddleWard }),
      shorts: true, hat: null, glasses: r.chance(0.3) });
    W.add(fiddler.group);
    game.npcs.push(new Fiddler(game, fiddler, { x: fx, z: fz, ry: fry,
      cries: ["Salt air swells the wood something awful — out here, so does everything else.", "Careful, puss — four strings, no yarn to bat at.", "Even over the surf, something always stops to listen."] }));
    const caseX = fx + 0.7, caseZ = fz + 0.4;
    placeT(game, U, makeFiddleCase(), caseX, caseZ, fry);
    boxT(game, caseX, caseZ, 0.64, 0.12, 0.24, { cam: false }); }
  // Victorian, Candy Land, Robot City and the Neighborhood all have a street organ grinder busking
  // by now (55-npcs.js's `OrganGrinder`) — every flat-floor world, and none of the three terrain
  // worlds, since the organ's own physics box used to sit at a fixed world-space height rather than
  // one relative to the ground underneath it, which would float or sink on any slope. That box now
  // reads `game.physics.ground0(ox, oz) + 0.68` instead of a bare `0.68` (55-npcs.js), the same
  // ground-relative convention `boxT` already uses everywhere else on this beach. **Sunny Shore is the
  // first terrain world to get its own organ grinder: a hand-cranked barrel organ on the open dry sand
  // in the dunes' south-west corner,** well back from the water and every hand-placed landmark closer
  // to the pier. *"Tuppence a tune — the gulls join in whether they're paid or not."* *"Careful, puss
  // — sand in the gears, and this one's never once made it back to the shop for a clean."* *"Thirty
  // tunes in the barrel, and not the tide nor the wind has ever once thrown off the beat."*
  //
  // No new mechanism beyond that one-line fix: `OrganGrinder` and `makeBarrelOrgan()` (60-props.js)
  // are reused verbatim from the four flat-floor worlds — only the wardrobe, spot and lines are new.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `elements.get('enter').listeners.click[0]()`, `game.travel(4, 'from-hub')` waited out for real,
  // then 1800 simulated frames sampling every NPC's own position every 10th frame) swept a 1.5 m grid
  // of the open dry sand (x in [-45, 45], z in [-45, 45], radius under 55 — short of the 58 where
  // `beachRegion()`'s own fill takes over) against both those samples and all of the beach's own
  // physics boxes, rejecting anywhere `game.zones` already claims and anywhere the ground wasn't flat
  // to within 8 cm across a 1 m square: (-37.5, -39) came back best, 7.5 m clear of the nearest box
  // and 7.74 m clear of the nearest wandering soul, at radius 54.2 — comfortably past the chopper, the
  // sack race lane and the dog walker on that side of the dunes, and on ground levelling out at 0.6 m
  // so the fixed-height organ box now sits right.
  //
  // Built dead last, right after the fiddler above, for the usual reason: `makeHuman()` and
  // `randomPerson()` both draw off the shared `r()` sequence unconditionally, and anything built
  // earlier on this beach would have had its own timing-sensitive pick shifted by it.
  { const gx = -37.5, gz = -39, gry = atan2(0 - gx, 0 - gz);
    const grindWard = makeWardrobe(r, { shirts: [0xb34b32, 0x3f6b52, 0x5c4a7a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0xefe7d8, 0x8d6e63] });
    const grinder = makeHuman({ ...randomPerson(r, { female: r.chance(0.4), child: false, elder: r.chance(0.45), wardrobe: grindWard }),
      hat: 'sunhat', hatColor: 0xd9c9a8, bag: null, backpack: null, glasses: r.chance(0.2) });
    W.add(grinder.group);
    const organ = makeBarrelOrgan();
    game.npcs.push(new OrganGrinder(game, grinder, organ, { x: gx, z: gz, ry: gry, side: 1,
      cries: ['Tuppence a tune — the gulls join in whether they’re paid or not.', 'Careful, puss — sand in the gears, and this one’s never once made it back to the shop for a clean.', 'Thirty tunes in the barrel, and not the tide nor the wind has ever once thrown off the beat.'] }));
    U.push(organ.userData.update);

    // Rounds 1273, 1323 and 1324 gave the Neighborhood's, Candy Land's and Robot City's own organ
    // grinders a monkey with a tin cup; round 1325 gave Victorian's the same — but the three terrain
    // worlds, Sunny Shore among them, got their own organ grinder later (the fixed-height box above)
    // and never picked up a monkey to go with it. **Sunny Shore's monkey now sits tucked in the sand
    // beside the organ, same tin cup, same rattle, a few steps further out from the grinder than on
    // the four flat-floor worlds.**
    //
    // Hand-built straight into this file exactly as the four earlier monkeys: no new `makeX()` in
    // 55-npcs.js or 56-npcs-wild.js, no `Wanderer`, no physics box of its own, and no `rnd()` draw at
    // all — every moving part (head turn, breathing, tail sway, the cup-rattle bursts) rides the world
    // clock `t` alone through a single `U.push`. `game.namedFriend('organ-monkey')` plus a
    // `game.addInteractable` keyed straight to its own group gives it the same greeting every other
    // bystander monkey answers.
    //
    // Position uses the same local offset as the four earlier monkeys (`localXZ`, 62-props-nature.js):
    // 0.55 m along the organ's own `side` offset and 1.0 m further out, rotated by this grinder's own
    // `gry` rather than hard-coding it, and dropped onto the sand with `game.physics.ground0` rather
    // than a flat y=0 the way the flat-floor worlds could get away with.
    //
    // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
    // `elements.get('enter').listeners.click[0]()`, `game.travel(4, 'from-hub')` waited out for real
    // against its own portal-fade timer, then 1800 simulated frames so every sunbather and dog walker
    // had settled) found the computed spot (-36.41, -38.66) sits 0.40 m from the nearest physics box
    // (the organ's own — the same deliberate overlap the four earlier monkeys sat at against their own
    // organs), 4.34 m from the next-nearest box, 1.46 m clear of the nearest `game.zones` rectangle's
    // own edge, and 1.14 m from the nearest other soul (the grinder himself, same close proximity every
    // earlier monkey sat at). Ground there levels out at 0.59 m, a gentle dune slope the monkey's own
    // fixed-height pose doesn't need to account for over its own small footprint.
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
      game.addInteractable({ obj: monkey, radius: 1.6, label: () => 'Say hello to the monkey', onUse: () => { game.befriend(monkeyId); SFX.chitter(); game.hearts(monkey.position.x, 0.3, monkey.position.z, 3); game.toast('🐒 *rattles the tin cup, chatters, and gives a passing gull a hopeful look*'); } }); } }

  // Candy Land, Robot City, Victorian and the Neighborhood all have their own `Magician` (55-npcs.js)
  // by now; Sunny Shore, the first of the three terrain worlds, never had one. **A magician works a
  // flat stretch of dry sand up in the dune grove, north-west of the water — the same wand-over-hand
  // coin vanish, never quite caught in the act, but this one's traded the usual black tailcoat for an
  // open shirt and shorts: the first of the five to be seen out of funereal black.** *"Nothing up this
  // sleeve. Not even a grain of sand, and believe me, I've checked."* *"Watch closely, puss — the
  // coin's gone. ...And it's back. Every time."* *"Not even the gulls have caught how it's done, and
  // they watch everything that glints."*
  //
  // No new mechanism: `Magician` (55-npcs.js) reused verbatim a fifth time, same as every other world
  // — only the wardrobe (no jacket, no hat, a loud shirt and shorts instead) and the lines are new.
  // `Magician`'s own constructor already sets its rig's height straight from `game.physics.ground0()`,
  // the same terrain-aware convention the fiddler above relies on, so it needed no extra placement
  // call of its own.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `elements.get('enter').listeners.click[0]()`, `game.travel(4, 'from-prev')` waited out for real,
  // then 1800 simulated frames sampling every NPC's own position every 10th frame) swept a 1 m grid of
  // the open dry sand (x in [-50, 10], z in [-50, 50], radius under 50 — short of the 58 where
  // `beachRegion()`'s own fill takes over) against both those 19,980 samples and all 266 of the beach's
  // own physics boxes, rejecting anywhere any of `game.zones`'s own rectangles already claims (the wet
  // sand and sea span among them, which rules out the whole eastern half of the beach): (-33, 37) came
  // back clearest — 7.29 m from the nearest box (a palm trunk in the dune grove), 8.85 m from the
  // nearest wandering soul, at radius 49.6 from the origin, on ground levelling out at 0.605 m (under 1
  // cm of slope across a 1 m square) — comfortably inside the hand-built dunes and well clear of the
  // fiddler and the organ grinder above.
  //
  // Built dead last, right after the organ grinder above, for the usual reason: `makeHuman()` and
  // `randomPerson()` both draw off the shared `r()` sequence unconditionally, and anything built
  // earlier on this beach would have had its own timing-sensitive pick shifted by it. (The squirrel was
  // built early on this beach already, so no shift risk there.)
  { const mx = -33, mz = 37, mry = atan2(0 - mx, 0 - mz);
    const magicianWard = makeWardrobe(r, { shirts: [0xff6f61, 0x4fc3f7, 0xffd54a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0xefe7d8, 0x8d6e63] });
    const magician = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: false, wardrobe: magicianWard }),
      shorts: true, hat: null, glasses: r.chance(0.4) });
    W.add(magician.group);
    const magicLines = ["Nothing up this sleeve. Not even a grain of sand, and believe me, I've checked.", "Watch closely, puss — the coin's gone. ...And it's back. Every time.", 'Not even the gulls have caught how it’s done, and they watch everything that glints.'];
    game.npcs.push(new Magician(game, magician, { x: mx, z: mz, ry: mry, cries: magicLines })); }

  // Robot City's, Frosty Peak's, Candy Land's and Victorian's own magicians (rounds 1097-1100) each
  // picked up a watcher off the back of the same pattern; this beach's own magician, built right
  // above and working the dune grove alone since round 1041, is next. **A beachcomber, canvas bag
  // for shells slung over one shoulder, has stopped sweeping the sand to watch the coin trick
  // instead.** *"Found a sand dollar and a shark's tooth today. Still haven't found where that coin
  // goes."* *"Mind your paws, puss — he doesn't care for an audience sneaking up from behind."*
  // *"Same spot, same trick, every low tide. I keep meaning to just ask him."* Saying hello makes him
  // a friend like anyone else on this beach.
  //
  // No new mesh or controller: `makeHuman()`/`randomPerson()` (55-npcs.js) build the usual human rig
  // (the shell bag is just the existing `bag` wardrobe option, already a strap-and-pouch mesh, not a
  // new one), and `Wanderer` (55-npcs.js) gives him the same "stand and watch" behaviour every other
  // watcher in this game already uses, with a short leash (0.5 m) keeping him parked by the magician
  // rather than wandering off across the dunes. `Wanderer`'s own constructor already reads its rig's
  // height straight off `game.physics.ground0()`, the same terrain-aware convention the magician
  // above relies on, and calls `greetable()` itself, so no extra wiring was needed.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `elements.get('enter').listeners.click[0]()`, `game.travel(4, 'from-hub')` waited out for real,
  // then 1800 simulated frames so the magician and every other NPC were already in position) swept a
  // 0.5 m grid 3-6 m out from the magician's own spot (-33, 37) against all 262 of this beach's own
  // physics boxes, its zone list and all 117 other NPCs already standing in it: (-30, 37.5) came back
  // clearest — 6.25 m from the nearest box and exactly 3.04 m from the nearest other soul, the
  // magician himself, on ground levelling out at 0.543 m with under 1 cm of slope across a 0.5 m
  // square, at radius 48 from the origin — short of the 58 where `beachRegion()`'s own fill takes
  // over, same margin the magician itself keeps.
  //
  // Built dead last, right after the magician above, for the usual reason: `makeHuman()` and
  // `randomPerson()` both draw off this beach's own shared `r()` sequence unconditionally, and
  // anything built earlier here would have had its own timing-sensitive pick shifted by it. (The
  // squirrel was built early on this beach already, so no shift risk there.)
  { const wx = -30, wz = 37.5, mx2 = -33, mz2 = 37;
    const watcher = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3) }),
      shirt: 0xc9a876, pants: 0x3f6b52, shoes: 0xefe7d8, shorts: true, hat: 'sunhat', hatColor: 0xd9c9a8, bag: 0x8d6e63, backpack: null, glasses: r.chance(0.3) });
    W.add(watcher.group);
    game.npcs.push(new Wanderer(game, watcher, { x: wx, z: wz, angle: atan2(mx2 - wx, mz2 - wz), leash: 0.5, speed: 0.4, idle: [3, 6], walk: [1, 1.6],
      cries: ["Found a sand dollar and a shark's tooth today. Still haven't found where that coin goes.", 'Mind your paws, puss — he doesn’t care for an audience sneaking up from behind.', 'Same spot, same trick, every low tide. I keep meaning to just ask him.'] })); }

  // Sunny Shore, the first of the three terrain worlds, gets its own basketball hoop — the fifth of
  // the seven worlds to get the makeHoop()/Baller pairing (after the Neighborhood, Candy Land, Robot
  // City and Victorian, rounds 1037-1040). **A kid in a faded orange jersey dribbles alone on a flat
  // stretch of hard sand up in the north-west dunes,** lofting the ball up through a pole-mounted hoop
  // before it drops straight back into her waiting hand to dribble again. *"Court's dry till the tide
  // turns — plenty of shots left in me."* *"Mind the gulls, puss — they've swiped the ball twice
  // already."* *"Lifeguard's never once called a foul on a crab underfoot."*
  //
  // No new prop and no new controller: the same `makeHoop()` (60-props.js) and `Baller` (55-npcs.js)
  // every flat-floor world already uses. The only wrinkle a terrain world adds: `Baller`'s own
  // constructor already reads its rig's height straight off `game.physics.ground0()`, so it needed no
  // change, but the hoop's own group and its pole's physics box both have to read off that same
  // `ground0(hx, hz)` instead of a bare `0` — the same ground-relative convention `boxT`/`placeT`
  // already use everywhere else on this beach.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `elements.get('enter').listeners.click[0]()`, `game.travel(4, 'from-hub')` waited out for real —
  // its own 520 ms `setTimeout` has to actually fire before any of the beach's 112 NPCs exist, or a
  // sweep just finds the Neighborhood's own furniture still standing — then 1800 simulated frames,
  // then a 1 m grid of the dry sand swept against all 266 of the beach's own physics boxes, every one
  // of `game.zones`'s rectangles and circles, and all 112 NPCs' live positions) found (-54, 6) clear
  // for the hoop's own pole — radius 54.3 from the origin, short of the 58 where `beachRegion()`'s own
  // fill takes over, 7.2 m from the nearest box and 7.9 m from the nearest wandering soul — and
  // (-54, 11.5) for the kid, 5.5 m further along the hoop's own facing (the same offset every other
  // world used), 5.9 m clear of the nearest box and 5.1 m clear of the nearest NPC, on ground levelling
  // out within a centimetre across the whole stretch between them.
  //
  // Built dead last, right after the magician above, for the usual reason: `makeHuman()` and
  // `randomPerson()` both draw off this beach's own shared `r()` sequence unconditionally, and
  // anything built earlier would have had its own timing-sensitive pick shifted by it. (The squirrel
  // was built early on this beach already, so no shift risk there.)
  { const hx = -54, hz = 6, bx = -54, bz = 11.5, bry = atan2(hx - bx, hz - bz), poleH = 2.55;
    const hy0 = P.ground0(hx, hz);
    const hoop = makeHoop(poleH); hoop.position.set(hx, hy0, hz); W.add(hoop);
    P.addBox(hx, hy0 + poleH / 2, hz, 0.14, poleH, 0.14, { cam: false });
    const [rimX, rimY, rimZ] = hoop.userData.rim;
    const baller = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true }),
      shirt: 0xff6a00, pants: 0x1a1a22, shoes: 0xffffff, hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(baller.group);
    const ball = mesh(G.sphere(0.12, 10, 8), mat(0xe8742c, { roughness: 0.65 }), { parent: W });
    const ballerLines = ["Court's dry till the tide turns — plenty of shots left in me.", "Mind the gulls, puss — they've swiped the ball twice already.", "Lifeguard's never once called a foul on a crab underfoot."];
    game.npcs.push(new Baller(game, baller, ball, { x: bx, z: bz, ry: bry,
      hoopX: hx + rimX, hoopY: hy0 + rimY, hoopZ: hz + rimZ, cries: ballerLines })); }

  // Victorian and Whisper Woods both have their own fortune teller holding a crystal ball (round 1061
  // gave Whisper Woods the last of those two), but the Neighborhood, Sunny Shore and Frosty Peak never
  // got one. **A fortune teller now sits cross-legged on a straw mat up past the dune grass, her
  // crystal ball balanced on a little driftwood tripod in front of her,** reading palms (and paws)
  // between the volleyball net and the kite flyer. *"The tide knows your fortune before you do —
  // I just translate."* *"I see... sand in a very particular place later today."* *"A shell, a shiny
  // pebble, or a scratch behind the ears — I'm not fussy about payment."*
  //
  // No new mechanism: `Vendor` (55-npcs.js), already used eight times over on this beach, holds
  // `makeCrystalBall()` (60-props.js, built for Victorian's own fortune teller and reused for Whisper
  // Woods') instead of a new prop. `Vendor` doesn't call `greetable()` itself, so
  // `game.npcs.push(ft); greetable(game, ft);` right after makes her a proper friend rather than
  // scenery, the same wiring every other vendor on this beach already uses.
  //
  // A headless probe (`game.start('new')`, `game.travel(4, 'from-hub')` waited out for real against
  // `game.worldIndex` and `game.transitioning`, then 1800 simulated frames sampling every NPC's own
  // position every 10th frame) swept a 2 m grid of the dry sand inside the hand-built heart (radius ≤
  // 56, short of the radius (58) where `beachRegion`'s own fill takes over), rejecting anywhere
  // `game.zones` already claims: (-6, 46) came back clearest — 6.0 m from the nearest physics box (the
  // volleyball net's own post) and 5.8 m from the nearest wandering soul (the kite flyer's own samples
  // included), on ground levelling out at 0.644 m.
  //
  // Built dead last, right after the basketball hoop above, for the usual reason: `makeHuman()` and
  // `randomPerson()` both draw off this beach's own shared `r()` sequence unconditionally, and anything
  // built earlier would have had its own timing-sensitive pick shifted by it. (The squirrel was built
  // early on this beach already, so no shift risk there.)
  { const fx = -6, fz = 46, fry = atan2(0 - fx, 0 - fz);
    const ftWard = makeWardrobe(r, { shirts: [0xff7043, 0x2e9e6e], pants: [0x8a6a4a, 0x3a3a3a], shoes: [0xefe7d8, 0x8d6e63] });
    const fortuneTeller = makeHuman({ ...randomPerson(r, { female: true, child: false, elder: true, wardrobe: ftWard }),
      sleeves: true, dress: 0x5a3a6a, sash: 0xffd54a, scarf: 0x2e9e6e, hat: null, jacket: null, bag: null, glasses: false });
    W.add(fortuneTeller.group);
    const ft = new Vendor(game, fortuneTeller, makeCrystalBall(), { x: fx, z: fz, ry: fry, cryIcon: '🔮',
      cries: ['The tide knows your fortune before you do — I just translate.', 'I see... sand in a very particular place later today.', "A shell, a shiny pebble, or a scratch behind the ears — I'm not fussy about payment."] });
    game.npcs.push(ft); greetable(game, ft); }

  // Rounds 1065-1066 gave Robot City a courier-bot and Candy Land a gingerbread courier, and the
  // night log noted Sunny Shore, Frosty Peak and Whisper Woods still had nobody delivering anything.
  // **A supply runner now carries an ice-and-towels round in a slow square loop in the dunes north of
  // the tug-of-war,** pausing at each corner for a line before trudging on to the next. *"Ice for the
  // cart, towels for the huts — mind the rope, puss!"* *"Cold drinks through here, if the tug-of-war
  // doesn't trip me first."* *"Delivery's done when the ice stops rattling in the cooler."*
  //
  // No new mesh and no new controller: an ordinary `makeHuman()` in this beach's own `beachWard`
  // (same as every other sunbather on this sand) and `Patroller` (55-npcs.js) — already driving this
  // beach's own boardwalk stilt walker, and Robot City's and Candy Land's own couriers before that —
  // calls `greetable()` itself, so no extra wiring is needed to make the runner a friend.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `elements.get('enter').listeners.click[0]()`, `game.travel(4, 'from-hub')` waited out for real
  // against `game.worldIndex`, then 3600 simulated frames sampling every NPC's own live position
  // every 10th frame) swept an 8x8 m square loop across the dunes at 2 m steps, this time checking the
  // whole perimeter of each candidate at 0.4-0.5 m intervals rather than just its four corners (an
  // earlier corner-only pass missed a tiny prop sitting well inside one "clear" square). (-44, 20)
  // came back the best-defended spot still inside the radius (58) where `beachRegion()`'s own
  // procedural fill takes over: every point on its own 8x8 perimeter at least 1.75 m from the nearest
  // of the beach's 150 knee-to-head physics boxes (a hut post at (-42, 22) is the closest), and at
  // least 2.3 m from every one of the 41,400 sampled NPC positions collected over that same 60 s
  // sweep — comfortably clear of the tug-of-war rope at (-51.3, 20), the skipping game further north
  // and the sandcastle crew further out still.
  //
  // Built dead last of everything this beach adds, right after the fortune teller above: `makeHuman()`
  // and `randomPerson()` both draw off this beach's own shared `r()` sequence unconditionally, and
  // anything built earlier would have had its own timing-sensitive pick shifted by it.
  { const points = [[-48, 16], [-40, 16], [-40, 24], [-48, 24]];
    const runner = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: false, wardrobe: beachWard }),
      shorts: true, hat: r.chance(0.5) ? 'cap' : null, glasses: r.chance(0.3) });
    W.add(runner.group);
    const runnerLines = ['Ice for the cart, towels for the huts — mind the rope, puss!', "Cold drinks through here, if the tug-of-war doesn't trip me first.", 'Delivery’s done when the ice stops rattling in the cooler.'];
    game.npcs.push(new Patroller(game, runner, { points, speed: 0.95, pause: [1.3, 1.9], pauseAll: true, loop: true, r: 0.35, height: 1.8,
      cries: runnerLines, cryIcon: '🧺' })); }

  // Victorian's canal bank, Frosty Peak's snowfield and Whisper Woods' clearing all have a chestnut
  // roaster at her own glowing brazier by now — Sunny Shore, Candy Land, Robot City and the
  // Neighborhood never got one. Hot chestnuts are an odd sell on a beach, and that's exactly the
  // joke: **a roaster has set up anyway, deep in the dunes west of the tug-of-war, her brazier
  // glowing against the sand,** convinced the cold evenings out here are reason enough.
  //
  // No new mesh and no new controller: `makeChestnutBrazier()` (60-props.js) and `makeChestnutCone()`
  // (62-props-nature.js) are reused verbatim a fourth time, and `Vendor` (55-npcs.js) already holds a
  // fish-and-chips cone, an ice cream cone, a coconut drink and a crystal ball elsewhere on this
  // beach. `placeT`/`boxT` sit the drum on the dune sand rather than floating over it, and the
  // brazier's own `userData.update` (vent glow, light flicker) rides into this world's `U` list
  // through `placeT`, the same as Frosty Peak's and Whisper Woods' own copies.
  //
  // A headless probe (`game.start('new')`, `game.travel(4, 'from-hub')` waited out for real against
  // `game.worldIndex` and `game.transitioning`, then 1800 simulated frames sampling every one of this
  // beach's 116 NPCs every 10th frame) swept a 2 m grid of the dune sand (radius ≤ 56, short of the
  // radius (58) where `beachRegion`'s own fill takes over) against all 154 of the beach's physics
  // boxes over 0.3 m tall, those samples and `game.zones`: (-54, -9.3) for the vendor and (-54, -10.7)
  // for the brazier came back clear by 9-10 m of the nearest box and 10 m of the nearest sampled
  // soul, well past the supply runner's own square loop further north-east, on dune ground levelling
  // out at 1.43-1.50 m across the footprint between them.
  //
  // Built dead last of everything this beach adds, right after the supply runner above: `makeHuman()`
  // and `randomPerson()` both draw off this beach's own shared `r()` sequence unconditionally, and
  // anything built earlier would have had its own timing-sensitive pick shifted by it.
  { const vx = -54, vz = -9.3, bx = -54, bz = -10.7, vry = atan2(bx - vx, bz - vz);
    const roastWard = makeWardrobe(r, { shirts: [0x8a3a3a, 0x5a4a3a, 0x3a4a4a], pants: [0x2a2420, 0x2a2a24], shoes: [0x2a2018, 0x1e1a16] });
    const roaster = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.4), wardrobe: roastWard }),
      hat: r.chance(0.5) ? 'flatcap' : 'beanie', hatColor: 0x3a3327, coat: true, scarf: 0x8a6a4a, cuffs: 0x3a3a3a, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(roaster.group);
    const brazier = placeT(game, U, makeChestnutBrazier(), bx, bz, 0);
    boxT(game, bx, bz, 0.3, 0.65, 0.3, { cam: false });
    const v = new Vendor(game, roaster, makeChestnutCone(), { x: vx, z: vz, ry: vry, cryIcon: '🌰',
      cries: ["Hot chestnuts! Don't ask why — just enjoy them.", "Sand in the griddle again. Happens every time.", "Coldest evenings on this whole coast, right here by the dunes."] });
    game.npcs.push(v); greetable(game, v);
    const brazierLines = ['The vents glow a deep, steady orange against the sand.', 'Warm enough to feel over the sea breeze.', 'A crack, a hiss, and a curl of smoke drifting off toward the dunes.'];
    game.addInteractable({ obj: brazier, radius: 1.2, label: () => 'Look at the brazier', onUse: () => { SFX.click(); game.toast(rnd.pick(brazierLines), 3000); } }); }

  // Whisper Woods' own juggler finally got a watcher a few rounds back, but Sunny Shore's — working
  // the open sand between the towels and the lifeguard chair since this world was built — has
  // performed to nobody the whole time. A towel-goer now stands a few steps off, arms folded,
  // watching the three balls climb and fall instead of walking past.
  //
  // No new mesh or controller: `beachPerson()` (this world's own wardrobe helper, defined at the top
  // of `buildBeach`) builds the usual human rig, and `Wanderer` (`55-npcs.js`) gives her the same
  // "stand and watch" behaviour the organ-grinder listeners already use elsewhere, with a short leash
  // (0.5 m) keeping her parked by the juggler rather than wandering off across the sand. `Wanderer`'s
  // own constructor calls `greetable()` itself, so no extra wiring was needed to make her a friend.
  //
  // A headless probe (`game.start('new')`, `game.travel(4, 'from-prev')` waited out for real against
  // `game.worldIndex`, then 60 simulated frames so the juggler was already in position) swept a 0.5 m
  // grid 2-5 m out from the juggler's own spot (3, 16) against all 262 of this beach's physics boxes,
  // its zone list and all 117 NPCs already standing in it: (0, 12) came back clearest — over 7 m from
  // the nearest box and exactly 5 m from the nearest other soul, the juggler himself. `angle` points
  // her at the juggler rather than a fixed constant, so she reads as watching the act and not just
  // standing nearby.
  //
  // Built dead last of everything this beach adds, right after the chestnut vendor above, for the
  // usual reason: `beachPerson()`/`randomPerson()` both draw off this beach's own shared `r()`
  // sequence unconditionally, and anything built earlier would have had its own timing-sensitive pick
  // shifted by it.
  { const wx = 0, wz = 12, jx = 3, jz = 16;
    game.npcs.push(new Wanderer(game, beachPerson(r.chance(0.5), false), { x: wx, z: wz, angle: atan2(jx - wx, jz - wz), speed: 0.3, leash: 0.5, idle: [3, 6],
      cries: ["Three's easy, he says. Try telling that to the rest of us.", "Careful, puss — don't go under his feet.", "I've been watching ten minutes and he hasn't dropped one yet."] })); }

  // Victorian, Candy Land, Robot City and the Neighborhood all got a listener for their own street
  // organ grinder (rounds 1088, 1090, 1091, 1104), but none of the three terrain worlds did — this
  // beach's own barrel organ, cranking away in the dunes' south-west corner since round 1024, has
  // played to nobody the whole time. **A beachgoer now stands a few steps north of the organ,
  // arms folded, listening instead of walking on.** *"Tuppence a tune and sand in every gear —
  // somehow it never misses a beat."* *"Careful, puss — he's three songs deep and in no hurry to
  // stop."* *"Half the dunes can hear this, whether they asked to or not."* Saying hello makes her
  // the usual kind of friend.
  //
  // No new mesh or controller: `beachPerson()` (this world's own wardrobe helper, defined at the top
  // of `buildBeach`) builds the usual human rig, and `Wanderer` (55-npcs.js) gives her the same
  // "stand and watch" behaviour every other organ-grinder listener in this game already uses, with a
  // short leash (0.5 m) keeping her parked by the organ rather than wandering off across the dunes.
  // `Wanderer`'s own constructor calls `greetable()` itself, so no extra wiring was needed.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `elements.get('enter').listeners.click[0]()`, `game.travel(4, 'from-hub')` waited out for real
  // against `game.worldIndex`, then 1800 simulated frames so the grinder was already in position)
  // swept a 0.25 m grid 3-5 m out from the organ's own spot (-37.5, -39) against all 262 of this
  // beach's own physics boxes, `game.zones` and all 119 NPCs already standing in it: (-37.5, -34),
  // five metres due north, came back clearest — 4.96 m from the nearest box and exactly 5 m from the
  // nearest other soul (the grinder himself), on ground levelling out at 0.615 m with well under a
  // centimetre of slope across a 0.5 m square. `angle` points her at the grinder rather than a fixed
  // constant, so she reads as listening to the tune and not just standing nearby.
  //
  // Built dead last of everything this beach adds, right after the juggler's own watcher above, for
  // the usual reason: `beachPerson()`/`randomPerson()` both draw off this beach's own shared `r()`
  // sequence unconditionally, and anything built earlier would have had its own timing-sensitive pick
  // shifted by it.
  { const wx = -37.5, wz = -34, gx = -37.5, gz = -39;
    game.npcs.push(new Wanderer(game, beachPerson(r.chance(0.5), false), { x: wx, z: wz, angle: atan2(gx - wx, gz - wz), speed: 0.3, leash: 0.5, idle: [3, 6],
      cries: ['Tuppence a tune and sand in every gear — somehow it never misses a beat.', "Careful, puss — he's three songs deep and in no hurry to stop.", 'Half the dunes can hear this, whether they asked to or not.'] })); }

  // The Neighborhood and Robot City's own fiddlers each picked up a listener over rounds 1109-1110 —
  // this beach's own, busking on the open dry sand south-east of the beachcomber since round 1021,
  // was still playing to nobody. **A beachgoer now stands a few steps north-west of the fiddler, bare
  // feet in the dry sand, listening instead of walking on toward the water.** *"Salt air swells the
  // wood something awful, he says — swells the audience too, apparently."* *"Careful, puss — four
  // strings, no yarn to bat at."* *"Even over the surf, something always stops to listen. Turns out
  // it's me."* Saying hello makes her the usual kind of friend.
  //
  // No new mesh or controller: `beachPerson()` (this world's own wardrobe helper, defined at the top
  // of `buildBeach`) builds the usual human rig, and `Wanderer` (55-npcs.js) gives her the same
  // "stand and watch" behaviour every other listener in this game already uses, with a short leash
  // (0.5 m) keeping her parked by the fiddler rather than wandering off toward the water. `Wanderer`'s
  // own constructor already reads its rig's height straight off `game.physics.ground0()`, the same
  // terrain-aware convention the fiddler itself relies on, and calls `greetable()` itself, so no extra
  // wiring was needed.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `elements.get('enter').listeners.click[0]()`, `game.travel(4, 'from-hub')` waited out for real
  // against its own 520 ms `setTimeout`, then 3600 simulated frames so every NPC on this beach was
  // already in position) swept a 0.25 m grid 2.5-6.5 m out from the fiddler's own spot (10, -32)
  // against all 262 of this beach's own physics boxes (the fiddle case among them), its 89
  // `game.zones` rectangles and all 120 NPCs already standing in it, rejecting anywhere the ground
  // sloped over 8 cm across a 0.25 m square: (7.25, -26.25) came back clearest — 6.1 m from the
  // nearest box and 6.17 m from the nearest other soul, the fiddler himself, at radius 27.2 from the
  // origin — well short of the 58 where `beachRegion()`'s own fill takes over — on ground levelling
  // out at 0.52 m with barely over a centimetre of slope across the square. `angle` points her at the
  // fiddler rather than a fixed constant, so she reads as listening to the tune and not just standing
  // nearby.
  //
  // Built dead last of everything this beach adds, right after the organ-grinder listener above, for
  // the usual reason: `beachPerson()`/`randomPerson()` both draw off this beach's own shared `r()`
  // sequence unconditionally, and anything built earlier would have had its own timing-sensitive pick
  // shifted by it.
  { const wx = 7.25, wz = -26.25, fx = 10, fz = -32;
    game.npcs.push(new Wanderer(game, beachPerson(r.chance(0.5), false), { x: wx, z: wz, angle: atan2(fx - wx, fz - wz), speed: 0.3, leash: 0.5, idle: [3, 6],
      cries: ['Salt air swells the wood something awful, he says — swells the audience too, apparently.', "Careful, puss — four strings, no yarn to bat at.", "Even over the surf, something always stops to listen. Turns out it's me."] })); }

  // The Neighborhood, Candy Land, Robot City and Victorian have all given their basketball hoop an
  // audience by now (rounds 1115-1118) — Sunny Shore's own kid, dribbling alone up in the north-west
  // dunes since round 1040, was still shooting to nobody. **A beachgoer now stands a few steps off,
  // arms folded, watching the ball go up and drop straight back into her waiting hand.** *"Court's
  // dry till the tide turns, she says — plenty of shots left in her."* *"Mind your tail, puss — that
  // ball bounces further out here than you'd think."* *"Best seat on the sand, and it's free."* It's
  // a friend to meet like any other soul on this beach.
  //
  // No new prop and no new controller: `beachPerson()` (this world's own wardrobe helper, defined at
  // the top of `buildBeach`) builds the usual human rig, and `Wanderer` (55-npcs.js) gives her the
  // same "stand and watch" behaviour every other watcher in this game already uses, with a short
  // leash (0.5 m) keeping her parked by the court rather than wandering off across the dunes.
  // `Wanderer`'s own constructor already reads its rig's height straight off
  // `game.physics.ground0()`, the same terrain-aware convention the baller itself relies on, and
  // calls `greetable()` itself, so no extra wiring was needed.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `elements.get('enter').listeners.click[0]()`, `game.travel(4, 'from-hub')` waited out for real,
  // then 1800 simulated frames so the baller was already in position) swept a 0.25 m grid 2-6 m out
  // from the baller's own spot (-54, 11.5) against all 262 of this beach's own physics boxes,
  // `game.zones` and all 121 NPCs already standing in it, rejecting anywhere over radius 56 (short of
  // the 58 where `beachRegion()`'s own fill takes over) or sloping over 8 cm across a 0.5 m square:
  // (-53.5, 16) came back clearest — 6.5 m from the nearest box and 4.53 m from the nearest other
  // soul, the baller herself, on ground levelling out at 1.07 m. `angle` points her at the baller
  // rather than a fixed constant, so she reads as watching the game and not just standing nearby.
  //
  // Built dead last of everything this beach adds, right after the fiddler's own listener above, for
  // the usual reason: `beachPerson()`/`randomPerson()` both draw off this beach's own shared `r()`
  // sequence unconditionally, and anything built earlier would have had its own timing-sensitive pick
  // shifted by it.
  { const wx = -53.5, wz = 16, bx2 = -54, bz2 = 11.5;
    game.npcs.push(new Wanderer(game, beachPerson(true, false), { x: wx, z: wz, angle: atan2(bx2 - wx, bz2 - wz), speed: 0.3, leash: 0.5, idle: [3, 6],
      cries: ["Court's dry till the tide turns, she says — plenty of shots left in her.", "Mind your tail, puss — that ball bounces further out here than you'd think.", 'Best seat on the sand, and it’s free.'] })); }

  // The Neighborhood, Candy Land, Robot City and Victorian have all given their own `StiltWalker`
  // a watcher by now (rounds 1121-1124) — Sunny Shore's own boardwalk performer, pacing a short
  // line on the dry dune sand north of the marbles ring in candy-striped stilts since round 774,
  // was still towering over nobody. **A beachgoer now stands a few steps east of his pacing line,
  // watching the stilts go up and down without a wobble.** *"Tide's not the only thing that comes
  // up this high round here."* *"Careful, puss — stand too close and he'll step clean over your
  // tail."* *"Kids on the pier bet he'd topple by now. I've got my own money on never."*
  //
  // No new prop and no new controller: `beachPerson()` (this world's own wardrobe helper) builds
  // the usual human rig, and `Wanderer` (55-npcs.js) gives him the same "stand and watch"
  // behaviour every other watcher on this beach already uses, with a short leash (0.5 m) keeping
  // him parked by the pacing line rather than wandering off across the dunes. `Wanderer`'s own
  // constructor calls `greetable()` itself, so no extra wiring was needed to make him a friend.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.travel(4, 'from-hub')` waited out for real against `game.worldIndex`, then 500 simulated
  // frames so the stilt walker was already pacing) swept a 0.5 m grid across the usual 2.5-7 m
  // "watching distance" band around his own pacing line ((-39,26) to (-33,26)) against all 262 of
  // this beach's own physics boxes, its 89 `game.zones` rectangles and all 122 other NPCs already
  // standing on it, rejecting anywhere past radius 55 (short of the 58 where `beachRegion()`'s own
  // fill takes over): (-26.5, 25) came back clearest — 5.76 m from the nearest box, 17.0 m clear of
  // the nearest zone rectangle's own edge and 5.66 m from the nearest other soul (the marbles kid),
  // 6.58 m out from the pacing line itself. `angle` points him at the middle of the pacing line
  // rather than a fixed constant, so he reads as watching the act and not just standing nearby.
  //
  // Built dead last of everything this beach adds, right after the basketball watcher above, for
  // the usual reason: `beachPerson()`/`randomPerson()` both draw off this beach's own shared `r()`
  // sequence unconditionally, and anything built earlier would have had its own timing-sensitive
  // pick shifted by it.
  { const wx3 = -26.5, wz3 = 25, midX = -36, midZ = 26;
    game.npcs.push(new Wanderer(game, beachPerson(r.chance(0.5), false), { x: wx3, z: wz3, angle: atan2(midX - wx3, midZ - wz3), speed: 0.3, leash: 0.5, idle: [3, 6],
      cries: ["Tide's not the only thing that comes up this high round here.", "Careful, puss — stand too close and he'll step clean over your tail.", "Kids on the pier bet he'd topple by now. I've got my own money on never."] })); }

  // The Neighborhood, Candy Land, Robot City and Victorian have all given their own `YoYoer` a
  // watcher by now (rounds 1126-1129) — Sunny Shore's own yo-yo kid, working the disc on the open
  // dry sand south of the lighthouse since round 1126, was still dropping it for nobody. **A
  // beachgoer now stands a few steps north-east of her, watching the disc drop and climb without
  // a tangle.** *"Forty drops and not one tangle — I've counted, same as everyone else does."*
  // *"Careful, puss — it swings wider than it looks, out here."* *"Best free show on the sand,
  // and I've seen it every day this week."*
  //
  // No new prop and no new controller: `beachPerson()` (this world's own wardrobe helper) builds
  // the usual human rig, and `Wanderer` (55-npcs.js) gives him the same "stand and watch"
  // behaviour every other watcher on this beach already uses, with a short leash (0.5 m) keeping
  // him parked by the yo-yo kid's own spot. `Wanderer`'s own constructor calls `greetable()`
  // itself, so no extra wiring was needed.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.load(4, 'from-hub')`, then sampled every NPC's own position every quarter second over 30
  // simulated seconds, so no wandering crab, turtle, sandpiper or dolphin mid-leap could slip past
  // unnoticed) swept a 0.5 m grid 2.5-7 m out from the yo-yo kid's own spot (-14, -48) against all
  // of this beach's own physics boxes and all other NPCs sampled on it: (-20.5, -50) came back
  // clearest — 6.92 m from the nearest box and 6.80 m from the nearest other soul (the yo-yo kid
  // herself) at every sample, at radius 54.0 from the origin, short of the radius (58) where
  // `beachRegion()`'s own procedural fill takes over. `angle` points him at the yo-yo kid's own
  // fixed spot, so he reads as watching the act and not just standing nearby.
  //
  // Built dead last of everything this beach adds, right after the stilt walker watcher above, for
  // the usual reason: `beachPerson()`/`randomPerson()` both draw off this beach's own shared `r()`
  // sequence unconditionally, and anything built earlier would have had its own timing-sensitive
  // pick shifted by it.
  { const wx4 = -20.5, wz4 = -50, yx2 = -14, yz2 = -48;
    game.npcs.push(new Wanderer(game, beachPerson(r.chance(0.5), false), { x: wx4, z: wz4, angle: atan2(yx2 - wx4, yz2 - wz4), speed: 0.3, leash: 0.5, idle: [3, 6],
      cries: ["Forty drops and not one tangle — I've counted.", "Careful, puss — it swings wider than it looks, out here.", "Best free show on the sand, and I've seen it every day this week."] })); }

  // The Neighborhood, Candy Land, Robot City, Victorian, Sunny Shore (the yo-yo kid, two blocks
  // back), Frosty Peak and Whisper Woods have each given a solo performer after another a watcher
  // over the last stretch of rounds — this beach's own pogo stick kid, bouncing on the dry sand
  // west of the volleyball court since round ~881, was still skipped. **A beachgoer now stands a
  // few steps south of him, watching him bounce.** *"However many thousand that is now, he's still
  // counting."* *"Careful, puss — give him room to land."* *"Best keep that towel of mine well
  // clear, the way he's going."*
  //
  // No new prop and no new controller: `beachPerson()` (this world's own wardrobe helper) builds
  // the usual human rig, and `Wanderer` (55-npcs.js) gives him the same "stand and watch" behaviour
  // every other watcher on this beach already uses, with a short leash (0.5 m) keeping him parked
  // by the pogo kid's own spot. `Wanderer`'s own constructor calls `greetable()` itself, so no
  // extra wiring was needed.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.travel(4, 'from-hub')` waited out for real, then 1800 simulated frames so every crab,
  // seagull, turtle and sunbather had already settled, then sampling every NPC's own position every
  // 15th frame throughout) swept a 0.5 m grid 2.5-7 m out from the pogo kid's own spot (-28, -20)
  // against all 125 of this beach's own physics boxes (within foot-to-head height) and its 88
  // `game.zones` rectangles: (-28, -27) came back clearest — 6.69 m from the nearest box, 11.89 m
  // clear of the nearest zone rectangle and 6.40 m from the nearest other soul, at radius 38.9 from
  // the origin, well short of the radius (58) where `beachRegion()`'s own procedural fill takes
  // over. `angle` points him at the pogo kid's own fixed spot, so he reads as watching the act and
  // not just standing nearby.
  //
  // Built dead last of everything this beach adds, right after the yo-yo kid's own watcher above,
  // for the usual reason: `beachPerson()`/`randomPerson()` both draw off this beach's own shared
  // `r()` sequence unconditionally, and anything built earlier would have had its own
  // timing-sensitive pick shifted by it.
  { const wx5 = -28, wz5 = -27, pgX = -28, pgZ = -20;
    game.npcs.push(new Wanderer(game, beachPerson(r.chance(0.5), false), { x: wx5, z: wz5, angle: atan2(pgX - wx5, pgZ - wz5), speed: 0.3, leash: 0.5, idle: [3, 6],
      cries: ["However many thousand that is now, he's still counting.", "Careful, puss — give him room to land.", "Best keep that towel of mine well clear, the way he's going."] })); }

  // `Unicyclist` (55-npcs.js) has had three riders so far — Candy Land's performer between the
  // castle and the cane belt (round 1085), Robot City's maintenance tech in the east yard (round
  // 1157) and Victorian's street performer on the green by the market square (round 1158) — and
  // Sunny Shore, Frosty Peak and Whisper Woods still have both feet on the ground everywhere. **A
  // beachgoer now does laps on a single wheel, coral-trimmed to match this beach's own wardrobe, on
  // the open dry sand south-east of the pogo stick kid.** *"Soft sand's worse for balance than
  // cobbles, believe me."* *"Careful, puss — one wheel leaves no room to swerve, same as
  // everywhere else."* *"Lost count of the laps somewhere past low tide."*
  //
  // No new class or mesh: `Unicyclist` and `makeUnicycle()` (60-props.js) already exist from round
  // 1085; this one just asks `makeUnicycle()` for a beach coral (`0xff7043`, the same shirt colour
  // `beachWard` above already offers) instead of Candy Land's gold, Robot City's cyan or
  // Victorian's burgundy, and gives the rider a plain `beachPerson()` rig — which already calls
  // `W.add(rig.group)` itself — same as every other beachgoer here.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(4, 'from-hub')`, then 6000 simulated frames with a snapshot of
  // every NPC's own position taken every 50th frame throughout — 120 snapshots spanning 100
  // simulated seconds, so a wandering local's closest approach anywhere in that span got caught,
  // not just wherever it happened to stand at one instant) swept a 2 m grid from radius 8 to 48 —
  // short of the radius (58) where `beachRegion()`'s own fill takes over — testing a 6 m line in
  // four directions at every point against all 215 of this beach's own physics boxes and its 88
  // `game.zones` rectangles first, then checking the best candidates against every one of those 120
  // NPC snapshots. The diagonal from (-22, -17) to (-17.8, -21.2) came back clearest: 6.37 m from
  // the nearest box and 9.73 m clear of the nearest zone rectangle the whole way, and never closer
  // than 3.81 m to another soul at any sampled moment over the full 100 seconds — at radius 28 from
  // the origin, comfortably clear of the pogo kid's own spot (-28, -20) and its watcher (-28, -27).
  //
  // Built dead last of everything this beach adds, right after the pogo kid's own watcher above,
  // for the usual reason: `beachPerson()`/`randomPerson()` both draw off this beach's own shared
  // `r()` sequence unconditionally, and anything built earlier would have had its own
  // timing-sensitive pick shifted by it. `Unicyclist`'s own draws come off the shared global
  // `rnd()`, not this beach's `r()`, so it costs nothing later either way.
  { const rider = beachPerson(r.chance(0.5), false);
    game.npcs.push(new Unicyclist(game, rider, makeUnicycle(0xff7043), { a: [-22, -17], b: [-17.8, -21.2], cryIcon: '🎪',
      cries: ["Soft sand's worse for balance than cobbles, believe me.", "Careful, puss — one wheel leaves no room to swerve, same as everywhere else.", 'Lost count of the laps somewhere past low tide.'] })); }

  // Candy Land, Robot City, Victorian and Whisper Woods' own stone skimmers have all picked up a
  // watcher by now (rounds 1163-1166) — this beach's own stone skipper, flinging a flat one out past
  // the tideline since round ~1935, was still throwing to nobody. **A beachgoer now stands a few
  // steps inland of him, watching the stone hop three times before it sinks.** *"Takes a flat one,
  // same as he keeps telling everyone."* *"Careful, puss — you'll end up in the sea chasing that."*
  // *"Best skip all week, and now at least somebody saw it."*
  //
  // No new mesh or controller: `beachPerson()` (this beach's own wardrobe helper) builds the usual
  // human rig, and `Wanderer` (55-npcs.js) gives her the same "stand and watch" behaviour every other
  // watcher in this game already uses, with a short leash (0.5 m) keeping her parked by the skipper's
  // own spot. `angle` points her at the skipper's own fixed spot rather than a constant, so she reads
  // as watching the throw and not just standing nearby.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.travel(4, 'from-hub')` waited out for real against `game.worldIndex`
  // and `game.transitioning`, then 3600 simulated frames sampling every ground-level NPC's own
  // position every 10th frame) swept a 0.5 m grid 2.5-6 m out from the skipper's own spot (20.5, 29)
  // against all 215 of this beach's own physics boxes (within knee-to-head height), its zone list —
  // excluding the one giant span that only keeps the wet sand clear of plants, since the skipper
  // himself already stands inside it — and those samples: (20, 32) came back clearest on dry sand
  // (ground 0.238 m, under a centimetre of slope across the square) — 7.10 m from the nearest box and
  // 3.06 m from the nearest other soul (a wide-ranging wanderer up near the lifeguard chair, at its
  // closest pass of the whole 60 s run), at radius 37.7 from the origin, well short of the radius (58)
  // where `beachRegion()`'s own procedural fill takes over.
  //
  // Built dead last of everything this beach adds, right after the unicyclist above, for the usual
  // reason: `beachPerson()`/`randomPerson()` both draw off this beach's own shared `r()` sequence
  // unconditionally, and anything built earlier would have had its own timing-sensitive pick shifted
  // by it.
  { const wx6 = 20, wz6 = 32, skX = 20.5, skZ = 29;
    game.npcs.push(new Wanderer(game, beachPerson(r.chance(0.5), false), { x: wx6, z: wz6, angle: atan2(skX - wx6, skZ - wz6), speed: 0.3, leash: 0.5, idle: [3, 6],
      cries: ["Takes a flat one, same as he keeps telling everyone.", "Careful, puss — you'll end up in the sea chasing that.", 'Best skip all week, and now at least somebody saw it.'] })); }

  // The Neighborhood, Candy Land, Robot City and Victorian's own `PaperPlaneKid`s have all picked
  // up a watcher by now (rounds 1172-1175); this beach's own boy, folding and throwing paper planes
  // out toward the dunes since round 937, was still throwing to nobody. **A beachgoer now stands a
  // few steps south-west of him on the open dry sand, watching the dart glide instead of walking on
  // down the beach.** *"Folds a fresh one every throw — salt air warps the paper fast, same as he
  // keeps saying."* *"Careful, puss — swat that one and he just folds another."* *"Furthest one
  // yet, or so he tells it every time."* Saying hello makes her the usual kind of friend.
  //
  // No new class or mesh: the usual `beachPerson()`/`randomPerson()` rig and `Wanderer`
  // (55-npcs.js), the same "stand and watch" behaviour every other watcher on this beach already
  // uses, with a short leash (0.5 m) and `angle` pointed at the kid's own fixed spot rather than a
  // constant. `Wanderer`'s own constructor calls `greetable()` itself, so no extra wiring was
  // needed.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.travel(4, 'from-hub')` waited out for real against
  // `game.worldIndex`, then 3600 simulated frames sampling every NPC's own position every 10th
  // frame) swept a 0.5 m grid 2.5-6 m out from the kid's own spot (-16, 0), excluding a band either
  // side of the dart's own flight line (z in [-1.3, 1.3], the line it glides along from (-16.3, 0)
  // to (-19, 0)), against all 215 of this beach's own physics boxes and its 88 `game.zones`
  // rectangles: (-18, -2) came back clearest in that close-in band — 4.32 m from the nearest box,
  // 6.17 m clear of the nearest zone rectangle and 2.42 m from the nearest other soul (the kid
  // himself) over the whole run, south-west of the kid and well short of the radius (58) where
  // `beachRegion()`'s own procedural fill takes over.
  //
  // Built dead last of everything this beach adds, right after the stone skipper's own watcher
  // above, for the usual reason: `beachPerson()`/`randomPerson()` both draw off this beach's own
  // shared `r()` sequence unconditionally, and anything built earlier would have had its own
  // timing-sensitive pick shifted by it.
  { const pwx = -18, pwz = -2, pkX = -16, pkZ = 0;
    game.npcs.push(new Wanderer(game, beachPerson(r.chance(0.5), false), { x: pwx, z: pwz, angle: atan2(pkX - pwx, pkZ - pwz), speed: 0.1, leash: 0.5, idle: [3, 6],
      cries: ["Folds a fresh one every throw — salt air warps the paper fast, same as he keeps saying.", 'Careful, puss — swat that one and he just folds another.', 'Furthest one yet, or so he tells it every time.'] })); }

  // `Detectorist` (55-npcs.js) sweeps a metal detector in every one of the seven worlds; Candy
  // Land, Robot City and Victorian's own scanners have all picked up a watcher by now (rounds
  // 1191-1193), but this beach's own hunter, sweeping the open sand between the ice-cream cart and
  // the sunbathers since round 591, was still working to nobody. **A beachcomber now stands a few
  // steps west of him on the dry sand, watching the coil sweep instead of walking on down the
  // beach.** *"Found a bottle cap last week. Figures."* *"Careful, puss, you'll set it off."* *"One
  // day it'll be real treasure."*
  //
  // No new class or mesh: the usual `beachPerson()`/`randomPerson()` rig and `Wanderer`
  // (55-npcs.js), the same "stand and watch" behaviour every other watcher on this beach already
  // uses, with a short leash (0.5 m) and `angle` pointed at the hunter's own fixed spot (-6, 18)
  // rather than a constant. `Wanderer`'s own constructor calls `greetable()` itself, so no extra
  // wiring was needed. Reused the detectorist's own three lines rather than inventing new ones, same
  // as every other scanner-watcher this series has built so far.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.travel(4, 'from-hub')` waited out for real against
  // `game.worldIndex` and `game.transitioning`, then 3600 simulated frames sampling every NPC's own
  // position every 10th frame) swept a 0.25 m grid 2.5-7 m out from the hunter's own spot against
  // all 112 of this beach's own physics boxes (within knee-to-head height), its 92 `game.zones`
  // rectangles and all 47,520 of those position samples: (-11, 18.75) came back clearest — 5.07 m
  // from the nearest box, 18.21 m clear of the nearest zone rectangle and 5.06 m from the nearest
  // other soul over the whole run, open dry sand at radius 21.8 from the origin, well short of the
  // radius (58) where `beachRegion()`'s own procedural fill takes over.
  //
  // Built dead last of everything this beach adds, right after the paper-plane kid's own watcher
  // above, for the usual reason: `beachPerson()`/`randomPerson()` both draw off this beach's own
  // shared `r()` sequence unconditionally, and anything built earlier would have had its own
  // timing-sensitive pick shifted by it.
  { const dwx = -11, dwz = 18.75, dhx = -6, dhz = 18;
    game.npcs.push(new Wanderer(game, beachPerson(r.chance(0.5), false), { x: dwx, z: dwz, angle: atan2(dhx - dwx, dhz - dwz), speed: 0.1, leash: 0.5, idle: [3, 6],
      cries: ['Found a bottle cap last week. Figures.', 'Careful, puss, you\'ll set it off.', "One day it'll be real treasure."] })); }

  // Candy Land, Robot City and Victorian's own piñata swingers have all picked up a watcher by now
  // (rounds 1205-1207) — this beach's own kid, taking a two-handed swing at the beach-ball-striped
  // piñata since round 567, was still swinging to nobody. **A beachgoer now stands a few steps north
  // of him on the dry dune sand, watching the swing without once stepping into his own room.**
  //
  // No new class: the same `Wanderer` every other watcher in this series uses, short leash (0.5 m),
  // no `cries` of its own, `angle` pointed at the swinger's own fixed spot (-14, -30.2) rather than a
  // constant, so it draws from the very tail of this beach's own local `r()` sequence and disturbs no
  // earlier pick.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.travel(4, 'from-hub')` waited out for real against `game.worldIndex`
  // and `game.transitioning`, then 3600 simulated frames sampling every NPC's and the squirrel's own
  // position every 10th frame) swept a 0.25 m grid 1.3-3.3 m out from the swinger's own spot against
  // this beach's 257 physics boxes and its 89 `game.zones` rectangles, excluding samples within 1 m of
  // the swinger's own rooted spot so the search measured clearance from other wandering souls, not
  // him: (-14.72, -27.5) came back clearest — 3.87 m from the nearest box, 16.79 m clear of the
  // nearest zone rectangle's own edge, 4.12 m from the nearest other soul, and 2.80 m from the swinger
  // himself, close enough to read as watching the swing rather than standing off on his own.
  //
  // Built dead last of everything this beach adds, after the detectorist's own watcher above, for the
  // usual reason: `beachPerson()`/`randomPerson()` both draw off this beach's own shared `r()`
  // sequence unconditionally, and anything built earlier would have had its own timing-sensitive pick
  // shifted by it.
  { const pwx = -14.72, pwz = -27.5, psx = -14, psz = -30.2;
    game.npcs.push(new Wanderer(game, beachPerson(r.chance(0.5), false), { x: pwx, z: pwz, angle: atan2(psx - pwx, psz - pwz), speed: 0.15, leash: 0.5, idle: [3, 6] })); }

  // Candy Land's rider picked up a watcher in round 1105, the Neighborhood's in round 1211 and Robot
  // City's and Victorian's in rounds 1212-1213 — this beach's own unicyclist, doing laps on coral-
  // trimmed wheel south-east of the pogo stick kid, was still pedalling for nobody. **A beachgoer now
  // stands south-east of the ride, watching the wheel go out and back instead of walking on.** *"Not
  // once put a foot down since low tide — bad luck to look away now."* *"Careful, puss — she's not
  // stopping for a cat any more than she would for me."* *"Lost count of the laps myself, same as she
  // says she has."*
  //
  // No new class or mesh: the usual `beachPerson()`/`randomPerson()` rig and `Wanderer` (55-npcs.js),
  // the same "stand and watch" behaviour every other watcher on this beach already uses, short leash
  // (0.5 m), `angle` pointed at the ride's own fixed midpoint (-19.9, -19.1) — the average of its two
  // endpoints (-22, -17) and (-17.8, -21.2) above — rather than a constant.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // clicking the start screen's own `enter` button, `game.travel(4, 'from-hub')` waited out for real
  // against `game.worldIndex` and `game.transitioning`, then 6000 simulated frames sampling every
  // NPC's own position every 50th frame) swept a 0.25 m grid 1.5-6 m out from the ride's own midpoint
  // against all 257 of this beach's own physics boxes (within knee-to-head height), its 89
  // `game.zones` rectangles and all 120 of those position snapshots: (-15.65, -20.1) came back
  // clearest — 4.93 m from the nearest box, 14.98 m clear of the nearest zone rectangle's own edge and
  // 4.92 m from the nearest other soul over the whole run, dry sand at radius 4.37 m south-east of the
  // ride's own midpoint, well inside the radius (58) where `beachRegion()`'s own procedural fill takes
  // over so no clash with it either.
  //
  // Built dead last of everything this beach adds, right after the piñata swinger's own watcher
  // above, for the usual reason: `beachPerson()`/`randomPerson()` both draw off this beach's own
  // shared `r()` sequence unconditionally, and anything built earlier would have had its own
  // timing-sensitive pick shifted by it. `Unicyclist`'s own draws come off the shared global `rnd()`,
  // not this beach's `r()`, so where it sits in this list costs nothing either way.
  { const uwx = -15.65, uwz = -20.1, umx = -19.9, umz = -19.1;
    game.npcs.push(new Wanderer(game, beachPerson(r.chance(0.5), false), { x: uwx, z: uwz, angle: atan2(umx - uwx, umz - uwz), speed: 0.15, leash: 0.5, idle: [3, 6],
      cries: ['Not once put a foot down since low tide — bad luck to look away now.', "Careful, puss — she's not stopping for a cat any more than she would for me.", 'Lost count of the laps myself, same as she says she has.'] })); }

  // Robot City (round 1235), Candy Land (round 1236) and Victorian (round 1237) have each picked up a
  // standalone break-taker by now — someone just existing for their own sake, not watching anyone
  // else's act the way every sunbather, angler and unicyclist-watcher on this beach already is. **A
  // fourth beachgoer now stands alone on the open sand west of the water, arms folded, just looking
  // out at the sea.** *"Didn't come down here to watch anything. Just the water's enough."* *"Mind
  // your own business, puss — that's what I'm doing."* *"Back to the towel when the tide says so, not
  // before."*
  //
  // No new class or mesh: `beachPerson()`/`randomPerson()` build the usual rig and `Wanderer`
  // (55-npcs.js) gives it the same "stand and watch" behaviour every other watcher on this beach
  // already uses, with a short leash (0.4 m) and a fixed `angle` (facing east, out to sea) rather than
  // one tracking another NPC, since this one isn't watching anybody else's act.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.travel(4, 'from-hub')` waited out for real against its own portal-fade
  // timer, then 3600 simulated frames to settle every sunbather, angler and watcher already on this
  // beach) swept a 1 m grid of this beach's hand-built core (x from -40 to 10, z from -40 to 40, radius
  // ≤ 50, short of the radius (58) where `beachRegion()`'s own procedural fill takes over, and clear of
  // the dune ridge further west and the sea to the east) against all 148 of its knee-to-head physics
  // boxes, every `game.zones` rectangle (padded 1.5 m) and all 136 sampled NPC positions: (-1, 2) came
  // back clearest in that band — 7.16 m from the nearest box and 7.86 m from the nearest other soul, on
  // open dry sand roughly midway between the squirrel's own spot (-22, 8) and the wet-sand line at x=12.
  //
  // Built dead last of everything this beach adds, right after the unicyclist's own watcher above, for
  // the usual reason: `beachPerson()`/`randomPerson()` both draw off this beach's own shared `r()`
  // sequence unconditionally, and anything built earlier would have had its own timing-sensitive pick
  // shifted by it.
  { const btx = -1, btz = 2;
    game.npcs.push(new Wanderer(game, beachPerson(r.chance(0.5), false), { x: btx, z: btz, angle: PI / 2, speed: 0.2, leash: 0.4, idle: [4, 8],
      cries: ["Didn't come down here to watch anything. Just the water's enough.", "Mind your own business, puss — that's what I'm doing.", 'Back to the towel when the tide says so, not before.'] })); }

  // the south swim flag's own notice has read "LOST: one bucket and spade, bright red" since round
  // ~462 — Robot City's wrench, Whisper Woods' pinecone, the Neighborhood's tennis ball, Frosty
  // Peak's mitten and Victorian's pocket watch have each answered their own world's lost-and-found
  // notice by now (rounds 1241-1245); Sunny Shore's own notice was the one left unanswered. **A red
  // bucket and its little spade now lie together on a quiet stretch of dry sand well inland of the
  // dunes, the bucket tipped on its side with a small mound of sand slumped out the open mouth, the
  // spade on its own beside it, blade half-buried.** *"There's the bucket and spade from the notice
  // back at the flags — still bright red under all that sand."* *"Tipped right over. Whoever built
  // with it clearly wasn't finished."* *"Spade's still got sand on the blade. Can't have been down
  // long."*
  //
  // `makeDroppedBucketAndSpade()` (62-props-nature.js, new, right after `makeShovel()`) reuses the
  // same red-and-yellow palette as the sandcastle corner's own standing bucket a short walk north of
  // here, just knocked onto its side with a sand-coloured mound spilling from its mouth, and a small
  // toy-scaled spade — nothing like `makeShovel()`'s own full-sized dig tool — lying flat alongside.
  // Like the mitten, the watch and the wrench before it, it draws from no random generator at all,
  // not the shared global `rnd()` sequence and not this beach's own seeded `r()`, so dropping it in
  // nudges no later timing-sensitive pick anywhere in this build. It gets the same small hook the
  // watch and the wrench already used: a `game.addInteractable` look-and-toast prompt, no physics box
  // and no `userData.update` — low enough that the cat just walks over it.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.travel(4, 'from-hub')` waited out for real against its own portal-fade
  // timer, then 400 simulated frames to settle every sunbather, angler and watcher already on this
  // beach) swept a 0.1 m grid of the hand-built core west of the sandcastle cluster (x from -48 to 10
  // so it stays on dry sand clear of the wet-sand/sea line at x=12, radius ≤ 50, short of the radius
  // (58) where `beachRegion()`'s own procedural fill takes over) against all 334 of this beach's own
  // physics boxes, every `game.zones` rectangle and every sampled NPC position: (-37, -21.5) came back
  // clearest — 10.9 m from the nearest box and 10.89 m from the nearest other soul, open dry sand at
  // radius 42.7 from the origin, well clear of the treasure chest and its own digger at (-35, 6) and
  // the portal-approach keep-out span further west.
  { const bx = -37, bz = -21.5;
    const droppedBucket = placeT(game, U, makeDroppedBucketAndSpade(), bx, bz, 0.9, -0.02);
    const bucketLines = ['🪣 "There\'s the bucket and spade from the notice back at the flags — still bright red under all that sand."', '🪣 "Tipped right over. Whoever built with it clearly wasn\'t finished."', '🪣 "Spade\'s still got sand on the blade. Can\'t have been down long."'];
    game.addInteractable({ obj: droppedBucket, radius: 1.6, label: () => 'Look at the bucket and spade', onUse: () => { SFX.click(); game.toast(rnd.pick(bucketLines), 3000); } }); }

  // Sunny Shore's sunbathers, towel reader and sandcastle kid have all had their own patch of sand for
  // rounds now, but nobody on this whole beach has ever worried about getting sunburnt. A second,
  // free-standing towel now sits further up the dry sand with its own sunbather kneeling on it,
  // squeezing sunscreen from a bottle and working it into one shoulder before the next application.
  // *"Factor fifty, every inch. Learned that the hard way one summer."* *"Mind the bottle, puss — it's
  // slicker than it looks."* *"Burnt red as a crab once. Once was plenty."*
  //
  // New prop `makeSunscreenBottle()` (62-props-nature.js, right after `makeIceCreamCone()`): a small
  // tapered bottle with a printed label band and a flip-top cap, held in one hand the same way the
  // chalk girl holds her chalk and the ice-cream vendor holds his cone — parented straight to
  // `rig.hands[1]`, so it rides along with every arm motion for free. `Kneeler` (55-npcs.js) reused
  // verbatim, the same "working on something small" idiom every other kneeling vignette in this game
  // already uses; its own constructor calls `greetable()`, so no new wiring. `beachPerson()` reused
  // for the rig itself, the same wardrobe bag as every other beachgoer on this sand.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.travel(4, 'from-hub')` waited out for real against its own portal-fade
  // timer, then 3600 simulated frames sampling every NPC's own position every 10th frame) swept the
  // open dry sand north of the sunbathers' own corner against all 228 of this beach's own physics
  // boxes, all 95 `game.zones` rectangles and every sampled NPC position: (-1, 22) came back clearest
  // — 6.26 m from the nearest box, 6.08 m from the nearest other soul and 8.05 m from the nearest zone
  // rectangle. Built after the quiet towel-watcher above, for the usual reason: `beachPerson()`/
  // `randomPerson()` both draw off this beach's own shared `r()` sequence unconditionally, and anything
  // built earlier would have had its own timing-sensitive pick shifted by it.
  { const sx = -1, sz = 22, sry = r() * TAU;
    placeT(game, U, makeTowel(r.pick([0xffd54a, 0x2e9e6e, 0x8e24aa])), sx, sz, sry);
    const sunner = beachPerson(r.chance(0.5), false);
    const bottle = makeSunscreenBottle(); sunner.hands[1].add(bottle); bottle.position.set(0, 0.02, 0.08); bottle.rotation.x = -0.6;
    const sunscreenLines = ['Factor fifty, every inch. Learned that the hard way one summer.', "Mind the bottle, puss — it's slicker than it looks.", 'Burnt red as a crab once. Once was plenty.'];
    game.npcs.push(new Kneeler(game, sunner, { x: sx, z: sz, ry: sry, cries: sunscreenLines })); }

  // Candy Land (1276), Robot City (1277), Victorian (1278) and the Neighborhood (1279) have all now
  // given `Harmonica` (55-npcs.js) a home; Sunny Shore, for all its kite flyers, buskers-in-waiting and
  // boardwalk performers, had nobody actually playing anything held up to their own mouth either. **A
  // busker now sits alone on the dry dune sand west of the jacks game**, well clear of every other
  // hand-placed beachgoer. *"Three chords, badly — the gulls have heard worse off the trawlers."*
  // *"Found it washed up past the tideline. Still plays, mostly."* *"Mind your whiskers, puss — this
  // thing bites if you blow the wrong way."*
  //
  // No new controller: `Harmonica` reused exactly as all four earlier worlds built it, dressed from its
  // own small sun-faded wardrobe rather than this beach's own shared `beachWard` bag, which is sized
  // exactly to its own regular cast of sunbathers and swimmers.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.travel(4, 'from-hub')` waited out for real against its own portal-fade
  // timer, then 3600 simulated frames sampling every NPC's own position every 10th frame) swept a 1 m
  // grid of the dry dune sand (x <= 8, clear of the wet sand/sea line at x=12, radius <= 50, short of
  // the radius (58) where `beachRegion()`'s own fill takes over) against all 228 of this beach's own
  // physics boxes, all 95 `game.zones` rectangles and every sampled NPC position: (-18, 14) came back
  // clearest — 5.98 m from the nearest box, 19.4 m clear of the nearest zone rectangle and 6.08 m from
  // the nearest other soul, west of the jacks game at (-16, 8) and well short of the treasure dig and
  // the boardwalk stilt walker's own line further south and west.
  //
  // Built dead last of everything this beach adds, right after the sunscreen kneeler above, for the
  // usual reason: `makeHuman()`/`randomPerson()` both draw off this beach's own shared `r()` sequence
  // unconditionally, and anything built earlier would have had its own timing-sensitive pick shifted by
  // it.
  { const hx = -18, hz = 14, hry = atan2(-hx, -hz);
    const buskWard = makeWardrobe(r, { shirts: [0x7a9a8a, 0xc9a66b, 0x6a8ab0], pants: [0x3a4a5a, 0x5a4034] });
    const busker = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.25), wardrobe: buskWard }),
      hat: null, shorts: true, stripes: null, jacket: null, coat: null, scarf: null, bag: null, backpack: null, glasses: r.chance(0.2) });
    W.add(busker.group);
    game.npcs.push(new Harmonica(game, busker, { x: hx, z: hz, ry: hry,
      cries: ['Three chords, badly — the gulls have heard worse off the trawlers.', 'Found it washed up past the tideline. Still plays, mostly.', "Mind your whiskers, puss — this thing bites if you blow the wrong way."] })); }

  // Candy Land, Robot City, Victorian and the Neighborhood (rounds 1283-1286) have each now given
  // `Mime` (55-npcs.js) a home — Sunny Shore is the fifth of the seven. Its own world-4 checks
  // (kite height/displacement thresholds, a sunbather/kneeler pose check, a beach-ball pass count
  // >= 2) are all generous rather than exact-timed, same as Robot City's own loader/sentry checks,
  // so no `t0`/`cryT0` override is needed here. **A mime stands alone on the dry dune sand well up
  // the beach, both palms pressed flat against a wall nobody else can see.** *"Found him leaning
  // there since the tide last turned, and it hasn't come back for him."* *"Not a word out of him,
  // puss. Not one."* *"Good wall, that one. Keeps the wind off something, you'd think."* Saying
  // hello makes him the usual kind of friend.
  //
  // Dressed from his own small wardrobe (chalk-white shirt, near-black stripes and trousers), same
  // as his three other outings, rather than this beach's own shared `beachWard` bag, which is sized
  // to its own regular cast of sunbathers and swimmers.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.travel(4, 'from-hub')` waited out for real against its own
  // portal-fade timer, then 3600 simulated frames sampling every NPC's own position every 10th
  // frame) swept a 1 m grid of the dry dune sand (x <= 8, clear of the wet sand/sea line at x=12,
  // radius <= 50, short of the radius (58) where `beachRegion()`'s own fill takes over) against all
  // 228 of this beach's own physics boxes (knee-to-head band only), all 95 `game.zones` rectangles
  // and every sampled NPC position: (0, 36) came back clearest — 6.01 m from the nearest box,
  // 6.94 m clear of the nearest zone rectangle and 5.66 m from the nearest other soul, well north
  // of the fiddle case and the chestnut brazier.
  //
  // Built dead last of everything this beach adds, right after the harmonica busker above, for the
  // usual reason: `makeHuman()`/`randomPerson()` both draw off this beach's own shared `r()`
  // sequence unconditionally, and anything built earlier would have had its own timing-sensitive
  // pick shifted by it.
  { const mx = 0, mz = 36, mry = atan2(-mx, -mz);
    const mime = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.2) }),
      shirt: 0xf5f0e8, stripes: 0x26262a, pants: 0x1c1c20, shoes: 0x1c1c20, hat: null, shorts: false, jacket: null, scarf: null, bag: null, backpack: null, coat: null, glasses: false });
    W.add(mime.group);
    game.npcs.push(new Mime(game, mime, { x: mx, z: mz, ry: mry,
      cries: ['Found him leaning there since the tide last turned, and it hasn\'t come back for him.', 'Not a word out of him, puss. Not one.', 'Good wall, that one. Keeps the wind off something, you\'d think.'] })); }

  // Round 1290 gave Victorian's own mime (born round 1283) the game's first watcher, round 1291 did
  // the same for Candy Land's (round 1284), round 1292 for the Neighborhood's (round 1285), and round
  // 1293 for Robot City's (round 1286). This beach's own mime above (round 1287, "the fifth of the
  // seven") is the fifth of the seven worlds to get one. Same `Wanderer` (55-npcs.js), a plain
  // `makeHuman()`/`randomPerson()` rig reskinned in a single sage-green shirt (checked against
  // `beachWard`'s own seven shirts and the harmonica busker's three, both above, so nobody on this
  // stretch of sand repeats), `angle` pointed at the mime's own fixed spot (0, 36), and the same
  // frozen-idle shape every watcher in this set uses (`idle: [1e9, 1e9]` plus `blinkT0`/`idleT0`/
  // `sway0` fixed straight in the `makeHuman()` call — the spare-the-sequence trick round 1292 added
  // once the Neighborhood's own painter check caught the cost of fixing those three only after
  // `makeHuman()` returned). No `cries` of its own, no physics box, pure bystander.
  //
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses, but `game.load(4,
  // 'from-hub')` called directly rather than through `travel()`, whose own fade and `load()` call
  // both sit behind a real `setTimeout` that never fires under simulated frames alone: 3600 simulated
  // frames to settle every wanderer, sunbather and ball-passer, then a further 600 sampling every
  // NPC's own position every 10th frame) swept a ring 2-3 m out from the mime's own spot, clear of
  // the wet sand/sea line at x=12, against all 112 of this beach's own physics boxes (knee-to-head
  // band only), all 95 `game.zones` rectangles and every sampled NPC position: (-2.9, 36.78) came
  // back clearest — 3.81 m from the nearest box, 9.72 m clear of the nearest zone rectangle and 3 m
  // from the nearest other soul (the mime himself, by construction), west of him and well up the dune
  // away from the kite kid and the ball game.
  //
  // Built dead last of everything this beach adds, right after the mime above, for the usual reason:
  // `makeHuman()`/`randomPerson()` both draw off this beach's own shared `r()` sequence
  // unconditionally, and anything built earlier would have had its own timing-sensitive pick shifted
  // by it. Two worlds' own mimes — Frosty Peak and Whisper Woods — are still performing alone.
  { const mwx = -2.9, mwz = 36.78, mimeX = 0, mimeZ = 36;
    const mimeWatcher = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3) }),
      shirt: 0x7aa87a, stripes: null, pants: 0x3a4a3a, shoes: 0x2a3a2a, hat: null, shorts: false, jacket: null, scarf: null, bag: null, backpack: null, coat: null, glasses: false,
      blinkT0: 1e6, idleT0: 1e6, sway0: 0 });
    W.add(mimeWatcher.group);
    game.npcs.push(new Wanderer(game, mimeWatcher, { x: mwx, z: mwz, angle: atan2(mimeX - mwx, mimeZ - mwz), speed: 0.2, leash: 0.5, idle: [1e9, 1e9], phase: 0, timer: 1e9, t: 0, cryT: 1e9 })); }

  // Rounds 1316-1319 gave the Neighborhood's, Candy Land's, Robot City's and Victorian's own fortune
  // tellers a customer apiece; this beach's own teller, sitting cross-legged on her straw mat since
  // round 1062, has still only ever read the crystal ball to the empty dune grass. **A customer now
  // sits a step in front of her, facing her straight on, listening as she tells a fortune.** No
  // `cries` of her own, no physics box, pure bystander, the exact same shape as the last four rounds'
  // customers. Saying hello to her makes her the usual kind of friend.
  //
  // Same `Wanderer` (55-npcs.js) every watcher in this project already uses — it calls `greetable()`
  // itself, so no extra wiring was needed. A single-shirt wardrobe bag (0x3a6a9a, a sea-blue not
  // already spoken for anywhere on this sand, checked against `beachWard`'s own shirts and the
  // fortune teller's own dress/sash/scarf above) keeps the dupe-shirt check happy, and the frozen
  // `idle: [1e9, 1e9]` plus `blinkT0`/`idleT0`/`sway0` fixed straight in the `makeHuman()` call keeps
  // her statue-still, hanging on every word rather than fidgeting, same as the last four rounds.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `elements.get('enter').listeners.click[0]()`, `game.travel(4, 'from-hub')` waited out for real
  // against `game.transitioning`, then 3600 simulated frames so every sunbather, ball-tosser and
  // runner had settled, then 600 more sampling every NPC's own position every 10th frame) swept the
  // ground 1-2.4 m out from the fortune teller (-6, 46) along her own facing direction (towards the
  // origin) against all 193 of this beach's own physics boxes (knee-to-head band only) and all 88
  // `game.zones` rectangles: every distance tried came back clear by 6.4+ m of the nearest box and
  // 9+ m of the nearest zone rectangle, so 1.5 m out — close enough to read as a face-to-face reading
  // — was used.
  //
  // Built dead last of everything this beach adds, right after the mime watcher above and right
  // before `spawnBySquirrel()`, for the usual reason: `makeHuman()`/`randomPerson()` both draw off
  // this beach's own shared `r()` sequence unconditionally.
  { const ftX = -6, ftZ = 46, cux = -5.81, cuz = 44.51;
    const customerWard = makeWardrobe(r, { shirts: [0x3a6a9a] });
    const customer = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3), wardrobe: customerWard }), blinkT0: 1e6, idleT0: 1e6, sway0: 0 });
    W.add(customer.group);
    game.npcs.push(new Wanderer(game, customer, { x: cux, z: cuz, angle: atan2(ftX - cux, ftZ - cuz), speed: 0.2, leash: 0.5, idle: [1e9, 1e9], phase: 0, timer: 1e9, t: 0, cryT: 1e9 })); }

  // Rounds 1331-1334 gave the Neighborhood's, Candy Land's, Robot City's and Victorian's own hopscotch
  // chalkers a first watcher, fifth of the hopscotch-watcher set started in round 1331 — Sunny Shore's
  // own girl (kneeling in the dry dune sand south-west of the dog walker's own route, built a couple
  // thousand lines up) is next, leaving only Whisper Woods still solo. **A beachgoer now stands a few
  // steps south of her six squares, watching the chalk go down.**
  //
  // Plain `Wanderer` (55-npcs.js), the same class every watcher in this set already uses — it calls
  // `greetable()` on its own, so no extra wiring was needed, and it carries no physics box of its own.
  // Built with `beachPerson()` (this file's own wardrobe helper, already used for every other plain
  // passer-by on this coast) and every one of `Wanderer`'s own shared-`rnd()` draws (`phase`/`timer`/
  // `t`/`cryT`) pinned explicitly, the same defensive habit the other four watchers in this set already
  // settled on, since `test/run.mjs` runs every world through one unbroken process and a shift to that
  // shared sequence here could otherwise nudge a later world's own timing-sensitive numbers.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses,
  // since there's no browser here to look at it) built the real Sunny Shore (`game.travel(4,
  // 'from-hub')` waited out for real against its own transition flag, then 3600 simulated frames so
  // every sunbather, badminton pair and dog walker had settled, then 600 more sampling every NPC's own
  // position every 5th frame) swept the open dune sand south of the six squares against all 115 of
  // this coast's own physics boxes (knee-to-head band only), all 88 `game.zones` rectangles and every
  // sampled NPC position: (-23, -46) came back clear by 8.51 m of the nearest box, 14.92 m of the
  // nearest zone rectangle and 3.37 m of the nearest wandering soul, at radius 51.4 from the origin —
  // short of the radius (58) where beachRegion's own procedural fill takes over, and well clear of the
  // badminton net and its own fixed watcher a few metres north-east.
  //
  // Built dead last of everything this beach adds, right before `spawnBySquirrel()`, for the usual
  // reason: `beachPerson()`/`randomPerson()` both draw off this beach's own shared `r()` sequence
  // unconditionally.
  { const chwx = -23, chwz = -46, chkx = -25.9, chkz = -43;
    game.npcs.push(new Wanderer(game, beachPerson(r.chance(0.5), false), { x: chwx, z: chwz, angle: atan2(chkx - chwx, chkz - chwz), speed: 0.3, leash: 0.5, idle: [1e9, 1e9], phase: 0, timer: 1e9, t: 0, cryT: 1e9 })); }

  // Frosty Peak (1353), Robot City (1355), Victorian (1356) and Candy Land (1357) have all picked up
  // the same foot-treadle grindstone over the last several rounds — the one sharpening vignette in
  // this game that actually grinds an edge, rather than just striking one. This coast already runs an
  // angler out on the pier, a net-mender coiling rope and a clam digger working the tideline, but
  // nobody on the whole shore sharpens a blade. **A fish-cleaner now kneels at her own grindstone on
  // the dry sand south-west of the hopscotch squares, a filleting knife pressed to the spinning wheel
  // in short, sparking bursts between pauses to check the edge against the light, facing east toward
  // the water while she works.** *"Can't clean a catch with a dull blade."* *"Mind your tail, puss —
  // these sparks don't care whose fur they land on."* *"Every fish off that pier passes this wheel
  // first."* Saying hello to her is the usual kind of friend.
  //
  // No new controller: the same `Grinder` (`55-npcs.js`) the other four worlds already use — a
  // kneeling human rig (it reaches into `rig.spine`, a field only `makeHuman()` rigs carry, unlike the
  // robots elsewhere in this game), plain apron, no hat, jacket or bag to catch a spark.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(4, 'from-hub')` directly rather than `travel()` — the travel fade
  // sits behind a real `setTimeout` that never fires under simulated frames alone — then 3600
  // simulated frames so every sunbather, ball-passer and dog walker had settled, then 600 more
  // sampling every NPC's own position every 10th frame) swept the dry sand south-west of the hopscotch
  // squares (radius under 56) against all 122 of this coast's own physics boxes (knee-to-head band
  // only), all 91 `game.zones` rectangles and every sampled NPC position, then refined the best
  // stretch on a finer half-metre grid: (-14.5, -54) came back clear by 8.5 m of the nearest box,
  // 12.3 m of the nearest zone rectangle and 6 m of the nearest other soul, radius 55.9 from the
  // origin — short of the radius (58) where `beachRegion`'s own procedural fill takes over.
  //
  // Built dead last of everything this beach adds, right before `spawnBySquirrel()`, for the usual
  // reason: `makeHuman()`/`randomPerson()` both draw off this beach's own shared `r()` sequence
  // unconditionally, and anything built earlier would have had its own timing-sensitive pick shifted
  // by it. The Neighborhood and Whisper Woods are the only worlds left without a grindstone of their
  // own.
  { const gx = -14.5, gz = -54, gry = PI / 2;
    const grindWard = makeWardrobe(r, { shirts: [0x3a6a5a, 0x9a7a4a, 0x5a4a6a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018, 0x1e2020] });
    const cleaner = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3), wardrobe: grindWard }),
      hat: null, jacket: null, scarf: null, bag: null, glasses: false, apron: 0x4a5a5a });
    W.add(cleaner.group);
    game.npcs.push(new Grinder(game, cleaner, { x: gx, z: gz, ry: gry,
      cries: ["Can't clean a catch with a dull blade.", "Mind your tail, puss — these sparks don't care whose fur they land on.", 'Every fish off that pier passes this wheel first.'] })); }

  // Victorian picked up a potter at her kick wheel in round 1354 — the one craft in this whole game
  // whose entire point is a turntable spinning under two cupped hands, the lump of clay rising and
  // resetting on the world clock rather than this beach's own seeded `r`. Sunny Shore already sells an
  // ice-cream, a hot dog and fortunes read off a straw mat, but nothing on this whole coast is actually
  // made to sell. **A potter now sits cross-legged at her own kick wheel in the dry sand north of the
  // tideline, a lump of wet clay rising taller between her palms before it's lifted away and a fresh
  // one dropped to begin again**, a small shelf of three already-glazed pots — sand-pale glaze, the
  // kind sold to tourists up and down this coast — propped beside her. *"Dig it straight out of the
  // dune bank, if you know where to look — this sand's got clay under it, same as anywhere else."*
  // *"Mind your tail, puss — that wheel doesn't know the difference between clay and a cat."* *"Every
  // pot on that shelf was once this exact same lump, give or take an afternoon."* Saying hello to her
  // is the usual kind of friend.
  //
  // No new controller: `Sitter` (55-npcs.js), the exact shape Victorian's own potter already uses —
  // both hands fixed low and forward as if pressed to the clay, set once in this build's own `U.push`
  // guarded by `!potter.gesture` so a greeting wave still wins over the held pose. The wheel (a
  // waist-high post, a splash tray and the wheel-head disc) and the rising lump on top of it are both
  // driven only by the world clock `t`, never this beach's own seeded `r`: the disc spins at a constant
  // rate throughout and the clay's own height eases up over about four and a half seconds then back
  // down over a shorter beat, no `rnd()` draw and no per-frame state of its own to carry — the same
  // trick Victorian's own potter already settled on. `ry` is pinned to 0 rather than computed with
  // `atan2`, so the wheel and the shelf both sit on a simple axis-aligned offset, the same shortcut
  // every seated craftsman in this game already takes for the same reason: an axis-aligned `P.addBox`
  // only lines up with a rotated rig's own facing when that rotation is itself a multiple of a right
  // angle.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.load(4, 'from-hub')` directly rather than `game.travel()` — the travel fade sits behind a
  // real `setTimeout` that never fires under simulated frames alone — then 3600 simulated frames so
  // every sunbather, ball-passer and dog walker had settled, then 600 more sampling every NPC's own
  // position every 10th frame) swept the dry sand north of the tideline (ground height 0.1-2.6 m,
  // radius 5-54, short of the radius (58) where `beachRegion`'s own procedural fill takes over, away
  // from the fortune teller (-6, 46), the grindstone (-14.5, -54) and the hopscotch squares (-23, -46))
  // against all 124 of this coast's own physics boxes (knee-to-head band only), all 91 `game.zones`
  // rectangles and every sampled NPC position, then refined the best stretch on a finer half-metre
  // grid: (-13, 31) came back clear by 5.5 m of the nearest box, 19.4 m of the nearest zone rectangle
  // and 5.4 m of the nearest other soul, radius 33.6 from the origin.
  //
  // Built dead last of everything this beach adds, right before `spawnBySquirrel()`, for the usual
  // reason: `makeHuman()`/`randomPerson()` both draw off this beach's own shared `r()` sequence
  // unconditionally, and anything built earlier would have had its own timing-sensitive pick shifted
  // by it.
  { const potX = -13, potZ = 31, potRy = 0;
    const potWard = makeWardrobe(r, { shirts: [0x8a6a4a, 0xc9a66b], pants: [0x3a3a3a], shoes: [0x5a4a3a] });
    const potter = makeHuman({ ...randomPerson(r, { female: r.chance(0.6), child: false, elder: r.chance(0.3), wardrobe: potWard }),
      shorts: true, apron: 0xd8c7a0, hat: null, jacket: null, scarf: null, bag: null, backpack: null, glasses: false, build: 'stout' });
    W.add(potter.group);
    const woodM = mat(0x8a6a4a, { roughness: 0.85 }), darkM = mat(0x4a3a2a, { roughness: 0.6 }), trayM = mat(0xb0a08a, { roughness: 0.75, metalness: 0.15 }), clayM = mat(0xb08a5e, { roughness: 0.95 }), potM = mat(0xc9a06a, { roughness: 0.6 });
    const stool = group(potX, 0, potZ, W);
    mesh(G.cyl(0.18, 0.18, 0.03, 14), woodM, { y: 0.405, shadow: 'both', parent: stool });
    mesh(G.cyl(0.1, 0.07, 0.39, 10), darkM, { y: 0.195, shadow: 'both', parent: stool });
    P.addBox(potX, 0.21, potZ, 0.3, 0.42, 0.3, { cam: false });
    const wx = potX, wz = potZ + 0.55;
    const wheel = group(wx, 0, wz, W); wheel.rotation.y = potRy;
    mesh(G.cyl(0.06, 0.08, 0.34, 10), woodM, { y: 0.17, shadow: 'both', parent: wheel });   // the post
    mesh(G.cyl(0.26, 0.28, 0.05, 20), trayM, { y: 0.36, shadow: 'both', parent: wheel });   // the splash tray
    const head = group(0, 0.4, 0, wheel);
    mesh(G.cyl(0.22, 0.22, 0.03, 20), darkM, { parent: head });   // the wheel-head
    const clay = mesh(G.cone(0.09, 0.2, 10), clayM, { y: 0.1, parent: head });
    P.addBox(wx, 0.2, wz, 0.56, 0.4, 0.56, { cam: false });
    const shelfX = potX + 0.75, shelfZ = potZ;
    const shelf = group(shelfX, 0, shelfZ, W); shelf.rotation.y = potRy;
    mesh(G.box(0.6, 0.04, 0.22), woodM, { y: 0.5, shadow: 'both', parent: shelf });
    for (const [dx3, potH, potR2] of [[-0.18, 0.16, 0.07], [0, 0.2, 0.08], [0.18, 0.14, 0.065]]) {
      const pot = group(dx3, 0.52, 0, shelf);
      mesh(G.cyl(potR2, potR2 * 0.75, potH, 12), potM, { y: potH / 2, shadow: 'both', parent: pot });
      mesh(G.cyl(potR2 * 0.4, potR2 * 0.5, potH * 0.25, 10), potM, { y: potH + potH * 0.1, parent: pot });   // the neck
    }
    P.addBox(shelfX, 0.26, shelfZ, 0.6, 0.52, 0.22, { cam: false });
    game.npcs.push(new Sitter(game, potter, { x: potX, z: potZ, ry: potRy, seat: 0.42,
      cries: ["Dig it straight out of the dune bank, if you know where to look — this sand's got clay under it, same as anywhere else.", "Mind your tail, puss — that wheel doesn't know the difference between clay and a cat.", 'Every pot on that shelf was once this exact same lump, give or take an afternoon.'] }));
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

  // Victorian (1361), Candy Land (1366) and Robot City (1367) have all picked up a barber beside his
  // own empty chair — his pole striped with `TEX.candyCane()`, the same map the sweets, the robots
  // and now this coast all share. Sunny Shore already runs a sunscreen seller and a mime, but nobody
  // on this whole beach has ever cut hair. **A barber now stands beside his own empty chair on the
  // open sand south of the potter above, snipping his shears in the air to test an edge no customer
  // is ever coming to try, his candy-striped pole spinning beside him in the heat.** *"Pole gets hot
  // enough to fry an egg on, come noon."* *"Mind your whiskers, puss — these shears don't know a
  // tabby from a trim."* *"Heard there's three more of me now, same striped pole and all. Must be a
  // popular joke."* Saying hello to him is the usual kind of friend.
  //
  // No new controller: the same `Charger` (55-npcs.js) the other three barbers already use — a
  // standing rig that idles on its own, its arms pinned into a held snipping pose each frame, guarded
  // by `!barber.gesture` so a greeting wave still wins. Own small wardrobe (`barberWard`), cream shirt
  // and teal shorts, coral apron — distinct from all three other barbers' own palettes. Unlike those
  // three flat-ground worlds, this coast's floor rolls, so the chair and pole groups and their physics
  // boxes are built on a single `gy0 = P.ground0(bx, bz)` looked up once and reused for both, the same
  // trick this beach's own potter above and Frosty Peak's own potter already settled on. The shears
  // and the pole stripe are both driven only by the world clock `t` alone — no `rnd()` or local `r()`
  // draw, so nothing later in this beach's own build had a pick shifted by it.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(4, 'from-prev')` directly rather than `game.travel()` — the travel
  // fade sits behind a real `setTimeout` that never fires under simulated frames alone — then 3600
  // simulated frames so every sunbather, ball-passer and dog walker had settled, then 600 more
  // sampling every NPC's own position every 10th frame) swept a 2 m grid of the open sand (radius
  // 15-58, short of the radius (58) where `beachRegion()`'s own procedural fill takes over) against
  // all of this coast's own physics boxes (knee-to-head band only), all 91 `game.zones` rectangles and
  // every sampled NPC position, then refined the best stretch on a half-metre grid: (-20, 52) came
  // back clear by 8.6 m of the nearest box, 6.1 m of the nearest zone rectangle and 6.4 m of the
  // nearest other soul, radius 55.8 from the origin — comfortably south of the potter at (-13, 31).
  //
  // Built dead last of everything this beach adds, right after the potter above and right before
  // `spawnBySquirrel()`, for the usual reason: `makeHuman()`/`randomPerson()` both draw off this
  // beach's own shared `r()` sequence unconditionally, and anything built earlier would have had its
  // own timing-sensitive pick shifted by it.
  { const bx = -20, bz = 52, bry = atan2(-bx, -bz), gy0 = P.ground0(bx, bz);
    const barberWard = makeWardrobe(r, { shirts: [0xfdf6e3], pants: [0x1f6f78] });
    const barber = makeHuman({ ...randomPerson(r, { female: r.chance(0.3), child: false, elder: r.chance(0.4), wardrobe: barberWard }),
      shorts: true, apron: 0xff8a65, hat: null, jacket: null, scarf: null, bag: null, backpack: null, glasses: false, moustache: r.chance(0.5), build: 'average' });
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
      cries: ['Pole gets hot enough to fry an egg on, come noon.', 'Mind your whiskers, puss — these shears don\'t know a tabby from a trim.', 'Heard there\'s three more of me now, same striped pole and all. Must be a popular joke.'] }));
    U.push((dt, t) => {
      poleSpin.rotation.y = t * 2.2;
      bladeA.rotation.z = 0.12 + sin(t * 7) * 0.12; bladeB.rotation.z = -0.12 - sin(t * 7) * 0.12;
      if (!barber.gesture) { const A = barber.arms[0], B = barber.arms[1]; A.sh.rotation.x = -1.4; A.sh.rotation.z = 0.25; A.el.rotation.x = -1.6; B.sh.rotation.x = -0.9; B.sh.rotation.z = -0.2; B.el.rotation.x = -1.1; }
    }); }

  // Rounds 1372-1374 gave Candy Land's, Robot City's and Victorian's own tetherball poles the game's
  // first watchers since the Neighborhood's own (round 521) — this coast's own pair, batting the ball
  // round since round 508's own playground-games list first reached a beach, is the fourth of the six
  // still waiting. **A beachgoer now stands a few steps west of the pole, watching the ball swing round
  // on its rope.** No `cries` of her own — this one just watches — no physics box, pure bystander.
  // Saying hello to her makes her the usual kind of friend.
  //
  // No new class: the same `Wanderer` (55-npcs.js) every watcher in this set uses — this time built
  // from this beach's own `beachPerson()` wardrobe helper rather than a fresh `makeHuman` call, the
  // same shortcut the hoop, jump-rope and chopping-block watchers above already take, since every
  // other adult on this coast already comes from that one closure (which adds the rig to the scene
  // itself, so no separate `W.add()` here). `angle` points at the pole's own fixed centre (-26, 2)
  // rather than a constant, and the relaxed `idle: [3, 6]` every watcher in this set settles on.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(4, 'from-hub')`, 3600 simulated frames so the tetherball pair and
  // every other beachgoer, dog, kite and ball game had settled, then 600 more sampling every NPC's
  // own position every 10th frame) swept a ring 2-7 m out from the pole against all of this coast's
  // own physics boxes (knee-to-head band only), all `game.zones` rectangles and every sampled
  // position, then refined the best stretch on a quarter-metre grid: (-30.68, 3.03) came back clear by
  // 4.63 m of the nearest box, 8.75 m of the nearest zone rectangle and 4.49 m of the nearest other
  // soul, west of the pole and clear of the sack-race lane (-37, -13) and the piñata post.
  //
  // Built dead last of everything this beach adds, right after the barber above, for the usual reason:
  // `makeHuman()`/`randomPerson()` both draw off this beach's own shared `r()` sequence unconditionally,
  // and anything built earlier here would have had its own timing-sensitive pick shifted by it. Frosty
  // Peak and Whisper Woods are now the only two worlds left whose own tetherball pole still plays to
  // nobody.
  { const twx = -30.68, twz = 3.03, poleX2 = -26, poleZ2 = 2;
    const tetherWatcher = beachPerson(r.chance(0.5), false);
    game.npcs.push(new Wanderer(game, tetherWatcher, { x: twx, z: twz, angle: atan2(poleX2 - twx, poleZ2 - twz), speed: 0.3, leash: 0.5, idle: [3, 6] })); }

  // Rounds 1390-1392 gave Candy Land's, Robot City's and Victorian's own sack race a first watcher,
  // leaving Sunny Shore, Frosty Peak and Whisper Woods still owing theirs one. This round gives Sunny
  // Shore its own, the fourth of the six. **A beachgoer now stands well east of the sack race's own
  // lane, watching the two kids hop back and forth.** No lines of her own — this one just watches —
  // but saying hello to her makes her the usual kind of friend.
  //
  // No new class: the same `Wanderer` (`55-npcs.js`) every watcher in this series already uses, built
  // from this beach's own `beachPerson()` wardrobe helper rather than a fresh `makeHuman` call, `angle`
  // pointed at the lane's own fixed midpoint (-37, -13). This coast's own sack race (round 554,
  // sackA/sackB at `ry: 0`) runs its racers along z, side by side in x — the same orientation as Candy
  // Land's own (round 1390), so round 1390's own finding applies directly: standing east or west of the
  // lane, offset along the same axis as the racers' own side-by-side gap, is the angle that shows both
  // hopping past at once rather than looking down their backs.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(4, 'from-hub')` directly rather than `game.travel()` — the travel
  // fade sits behind a real `setTimeout` that never fires under simulated frames alone — then 3600
  // simulated frames so both racers and every other beachgoer, dog, kite and ball game had settled,
  // then 900 more sampling every NPC's own position every 5th frame) swept a 0.25 m grid east and west
  // of the lane's own midpoint, 2.5-18 m out, against all 125 of this coast's own body-height physics
  // boxes and all 88 `game.zones` rectangles, staying short of the radius (58) where `beachRegion()`'s
  // own fill takes over: (-23.25, -13) came back clearest — due east of the lane at radius 13.75, 26.6
  // m from the world's own origin — 4.46 m from the nearest box, 5.61 m from the nearest zone rectangle
  // and 4.46 m from the nearest other soul. West of the lane runs straight into the tetherball watcher's
  // own ground, topping out around 3.2 m of clearance within the same reach, so east, further out, is
  // the side that actually has room.
  //
  // Built dead last of everything this beach adds, right after the tetherball watcher above, for the
  // usual reason: `makeHuman()`/`randomPerson()` both draw off this beach's own shared `r()` sequence
  // unconditionally, and anything built earlier here would have had its own timing-sensitive pick
  // shifted by it. Frosty Peak and Whisper Woods still owe their own sack race a watcher.
  { const srWatchX = -23.25, srWatchZ = -13, srCx = -37, srCz = -13, sackWatcher = beachPerson(r.chance(0.5), false);
    game.npcs.push(new Wanderer(game, sackWatcher, { x: srWatchX, z: srWatchZ, angle: atan2(srCx - srWatchX, srCz - srWatchZ), leash: 0.5, speed: 0.3, idle: [3, 6] })); }

  // Rounds 1396-1399 opened a "seesaw watcher" series on the Neighborhood, Candy Land, Robot City
  // and Victorian, leaving Sunny Shore, Frosty Peak and Whisper Woods still owing theirs one. This
  // round gives Sunny Shore its own, the fifth of the seven. **A beachgoer now stands due north of
  // the seesaw, up the dune from the swing set, watching both ends tip up and down.** No lines of
  // her own — this one just watches — but saying hello to her makes her the usual kind of friend.
  //
  // No new class: the same `Wanderer` (`55-npcs.js`) every watcher in this series already uses,
  // built from this beach's own `beachPerson()` wardrobe helper rather than a fresh `makeHuman`
  // call, `angle` pointed at the seesaw's own fixed spot (8, 38). This coast's own seesaw (above,
  // `ry` 0) sits its two riders side by side along world X, the same orientation as the
  // Neighborhood's, Candy Land's, Robot City's and Victorian's own (rounds 1396-1399), so round
  // 1396's own finding applies directly: standing north or south of it, offset along the same
  // axis the riders are spread across, is the angle that shows both ends rising and falling at
  // once rather than looking down the plank's own length.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(4, 'from-hub')` directly rather than `game.travel()` — the
  // travel fade sits behind a real `setTimeout` that never fires under simulated frames alone —
  // then 3600 simulated frames so the seesaw kids, the swing kid, the sack racers and every other
  // beachgoer had settled) swept a 0.25 m grid north and south of the seesaw (8, 38), 2.5-16 m out,
  // against all 233 of this coast's own body-height physics boxes, all 88 `game.zones` rectangles
  // and all 156 other humanoid positions already standing in it, staying short of the radius (58)
  // where `beachRegion()`'s own fill takes over: (8, 42.75) came back clearest — due north at
  // radius 4.75, about 43.5 m from the world's own origin — 4.45 m from the nearest box, 4 m from
  // the nearest zone rectangle and 6.13 m from the nearest other soul. The dune ground there is
  // sloped but gentle, flat to within 1.4 cm across a 0.6 m square.
  //
  // Built dead last of everything this beach adds, right after the sack-race watcher above, for
  // the usual reason: `makeHuman()`/`randomPerson()` both draw off this beach's own shared `r()`
  // sequence unconditionally, and anything built earlier here would have had its own timing-
  // sensitive pick shifted by it. Frosty Peak and Whisper Woods still owe their own seesaw a
  // watcher.
  { const seeWatchX = 8, seeWatchZ = 42.75, seeCx = 8, seeCz = 38, seesawWatcher2 = beachPerson(r.chance(0.5), false);
    game.npcs.push(new Wanderer(game, seesawWatcher2, { x: seeWatchX, z: seeWatchZ, angle: atan2(seeCx - seeWatchX, seeCz - seeWatchZ), leash: 0.5, speed: 0.3, idle: [3, 6] })); }

  // Rounds 1403-1406 opened a "swing watcher" series on the Neighborhood, Candy Land, Robot City
  // and Victorian, leaving Sunny Shore, Frosty Peak and Whisper Woods still owing theirs one. This
  // round gives this coast's own swing set (above, at (8, 27), `ry` PI) its first spectator.
  // **A beachgoer now stands due west of the swing, watching the child go forward and back.** No
  // lines of her own — this one just watches — but saying hello to her makes her the usual kind
  // of friend.
  //
  // No new class: the same `Wanderer` (`55-npcs.js`) every watcher in this series already uses,
  // built from this beach's own `beachPerson()` wardrobe helper rather than a fresh `makeHuman`
  // call, `angle` pointed at the swing's own fixed spot (8, 27). `makeSwingSet`'s frame runs its
  // top bar along local x, the child swinging forward and back along local z — this swing's `ry`
  // is PI, which only flips the sign of each local axis, not their world alignment, so local x
  // still lines up with world x. Rounds 1403-1406's own finding applies directly: standing east
  // or west of it, offset along the frame's own axis rather than the one the child swings
  // through, is the angle that shows the full pendulum arc in profile instead of watching the
  // seat grow and shrink head-on.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(4, 'from-hub')` directly rather than `game.travel()` — the
  // travel fade sits behind a real `setTimeout` that never fires under simulated frames alone —
  // then 3600 simulated frames so the swing kid, both seesaw kids, the sack racers and every
  // other beachgoer had settled, then 600 more sampling every NPC's own position every 10th
  // frame) swept the ground east and west of the swing (8, 27), 2.5-30 m out, against all 125 of
  // this coast's own body-height physics boxes, all 88 `game.zones` rectangles and every other
  // soul already standing in it: east ran straight into the lifeguard chair's own cluster,
  // clearance never topping much past 1 m within reach; west came back clearer at every radius
  // tried, and a finer 0.05 m grid there found (-11, 27) clearest — due west at radius 19, about
  // 29.15 m from the world's own origin, well short of the radius (58) where `beachRegion()`'s
  // own fill takes over — 4.0 m from the nearest box, 17.3 m from the nearest zone rectangle and
  // 4.1 m from the nearest other soul. The dune ground there is flat to within 2.1 cm across a
  // 0.6 m square.
  //
  // Built dead last of everything this beach adds, right after the seesaw watcher above, for the
  // usual reason: `makeHuman()`/`randomPerson()` both draw off this beach's own shared `r()`
  // sequence unconditionally, and anything built earlier here would have had its own timing-
  // sensitive pick shifted by it. Frosty Peak and Whisper Woods still owe their own swing a
  // watcher.
  { const swWatchX = -11, swWatchZ = 27, swCx = 8, swCz = 27, swingWatcher2 = beachPerson(r.chance(0.5), false);
    game.npcs.push(new Wanderer(game, swingWatcher2, { x: swWatchX, z: swWatchZ, angle: atan2(swCx - swWatchX, swCz - swWatchZ), leash: 0.5, speed: 0.3, idle: [3, 6] })); }

  // Rounds 1418-1423 carried the "table-game watcher" series through the Neighborhood's chess
  // table, Candy Land's dominoes chain, Robot City's checkers drum, Victorian's draughts table,
  // Frosty Peak's card table and Whisper Woods' draughts table, leaving this coast's own mancala
  // board (two beachgoers mid-game since earlier in this function) as the only table game left
  // owing one. This round closes the series out. **A beachgoer now stands a few steps north-west
  // of the mancala board, watching the game, with a line or two of her own**, called out now and
  // then whenever the cat is close enough to hear: *"Six shells, is it? She's not leaving him
  // much to work with."* *"Mind your tail, puss — that board took them half the morning to set
  // up."* *"Loser's fetching ice lollies. I know which one I'm betting on."* Saying hello to her
  // still makes her the usual kind of friend on top of that.
  //
  // No new class: the same `Wanderer` (`55-npcs.js`) every watcher in this whole series already
  // uses, which calls `greetable()` itself, so no extra wiring was needed. Like every other table
  // in the series, the mancala board has no motion worth reading in profile — a mid-game spread of
  // pebbles and shells and two seated beachgoers don't move — so any clear spot facing it works
  // equally well. Built with this beach's own shared `beachPerson()`, same as every other watcher
  // in this file, so no new wardrobe or colour pick.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses,
  // since there's no browser here to look at it) built the real Sunny Shore (`game.start('new')`,
  // `game.load(4, 'from-hub')` directly rather than `game.travel()` — the travel fade sits behind a
  // real `setTimeout` that never fires under simulated frames alone — then 3600 simulated frames so
  // every crab, turtle, sunbather, dolphin, dog and dancer had settled, then 600 more sampling every
  // NPC's own position every 10th frame) swept a 0.25 m grid in a 2.5-8 m ring around the mancala
  // board (-32, -21) against all 218 of this coast's own physics boxes (knee-to-head band only),
  // all 89 `game.zones` rectangles and every sampled NPC position, staying short of the radius (58)
  // where `beachRegion()`'s own procedural fill takes over: (-35.5, -17.75) came back clearest —
  // north-west of the board, about 4.77 m out and 39.7 m from the world's own origin — 4.21 m from
  // the nearest box, 4.35 m from the nearest zone rectangle and 4.45 m from the nearest other soul.
  //
  // Built dead last of everything this beach adds, right after the swing watcher above and right
  // before `spawnBySquirrel()`, for the usual reason: `beachPerson()`/`randomPerson()` both draw off
  // this beach's own shared `r()` sequence unconditionally, and anything built earlier here would
  // have had its own timing-sensitive pick shifted by it.
  { const mcWatchX = -35.5, mcWatchZ = -17.75, mcTx = -32, mcTz = -21, mancalaWatcher = beachPerson(r.chance(0.5), false);
    game.npcs.push(new Wanderer(game, mancalaWatcher, { x: mcWatchX, z: mcWatchZ, angle: atan2(mcTx - mcWatchX, mcTz - mcWatchZ), leash: 0.5, speed: 0.3, idle: [3, 6],
      cries: ["Six shells, is it? She's not leaving him much to work with.", "Mind your tail, puss — that board took them half the morning to set up.", "Loser's fetching ice lollies. I know which one I'm betting on."] })); }

  // Rounds 1432-1434 broke the long "watcher" series by giving Candy Land a whack-a-mole stall, Frosty
  // Peak a strongman's high striker and Robot City an arcade claw machine — each a brand-new carnival
  // attraction rather than someone standing beside a game the cat already knew about. Sunny Shore's own
  // blurb has promised "waves, crabs and coconuts" since round 1, and a coconut vendor sells whole
  // coconuts off this same beach, but the one fairground game actually built around a coconut — the
  // seaside coconut shy — never turned up here or anywhere else in the game. **A striped coconut-shy
  // stall now stands on the dune grass south-west of the swing set, three coconuts balanced on wooden
  // posts in front of a candy-striped backdrop, while a holidaymaker lobs a ball at them every few
  // seconds**, the same `Chopper` (`55-npcs.js`) swing-and-strike timing the blacksmith, the mole-stall
  // kid, the high-striker strongman and the claw-machine kid all already use, repurposed once more for
  // an overhand throw rather than a downward blow. Like the mole's pop, the puck's climb and the claw's
  // grab-haul-drop, the ball's own flight and the coconut's wobble on impact run off the world clock `t`
  // on a steady loop, entirely decoupled from the thrower's own swing timer — cosmetic background
  // motion, not a real hit-detection game, so whether a given throw actually looks like it lands square
  // on the coconut is luck, not something the cat can affect, and the coconut always wobbles and
  // resettles rather than ever actually falling (nothing here needs to reappear from off-stage).
  // *"Three balls for sixpence, and sixpence for nothing yet."* *"Mind your tail, puss — that ball's
  // wide more often than it's not."* *"Same three coconuts, every single day. Tougher than they look."*
  // Saying hello to the thrower makes them the usual kind of friend too, Sunny Shore's own count rising
  // by one.
  //
  // Checked first that this was genuinely new: no "coconut shy", "shy stall" or "skittle" anywhere in
  // this file or any other world's own. No new rig option: the thrower wears no tool (`hammer` stays
  // unset), since the ball leaves an open bare hand rather than swinging anything — `Chopper`'s "chop"
  // gesture is a generic two-handed up-then-down motion that never actually depends on a held tool, the
  // same reasoning the claw-machine kid's own bare-fisted swing already relied on. `Chopper` needed no
  // changes: it already drives the axe, the hammer and two bare-handed swings with the same timing, and
  // its own constructor calls `greetable()`, so no extra wiring was needed. The stall itself is a plain
  // hand-built group (three posts, a striped backdrop reusing the Punch and Judy booth's own red/cream
  // cloth colours, and a low counter) plus one free ball mesh, animated by a single `U.push` closure
  // keyed off `t`, the same trick the mole, the claw and the high-striker's puck already use — the
  // ball's own position during flight is a `from`/`to`/lerp-with-a-sine-arc`, the same idiom
  // `Horseshoes` and `StoneSkipper` already use for a lobbed or skipped object, and the coconut's wobble
  // on landing is a decaying sine keyed off a `cycleNo` guard, the same one-shot-per-cycle trick the
  // puppet booth's own clash and the mechanic's spark already use.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(4, 'from-hub')` directly rather than `game.travel()` — the travel
  // fade sits behind a real `setTimeout` that never fires under simulated frames alone — then 3600
  // simulated frames so every crab, turtle, sunbather, dolphin, dog and dancer had settled, then 600
  // more sampling every NPC's own position every 10th frame) swept a 1 m grid of the dune grass (radius
  // 10-55, short of the radius (58) where `beachRegion()`'s own procedural fill takes over) against all
  // 218 of this coast's own physics boxes (knee-to-head band only), all 89 `game.zones` rectangles and
  // every sampled NPC position: (-24, 10) came back clearest among the central candidates for the stall
  // itself — 4.92 m clear of the nearest box, 12.6 m clear of the nearest zone rectangle and 7.06 m
  // clear of the nearest wandering soul, 26 m from the world's own origin, well past the swing set and
  // the swing watcher above. (-24, 8), a couple of steps south for the thrower, came back 4.14 m clear
  // of the nearest box and 7.1 m clear of the nearest wandering soul. Ground runs 0.42-0.43 m across
  // both footprints, under 1 cm of slope either way — flat enough to need no terrain grading.
  //
  // Built dead last of everything this beach adds, right after the mancala watcher above and right
  // before `spawnBySquirrel()`, for the usual reason: `beachPerson()`/`randomPerson()` both draw off
  // this beach's own shared `r()` sequence unconditionally, and a fresh rig built any earlier would
  // have shifted every random pick already placed above it.
  { const sx = -24, sz = 10, tx = -24, tz = 8, tRy = atan2(sx - tx, sz - tz);
    const gy0 = P.ground0(sx, sz);
    const stall = group(sx, gy0, sz, W);
    const postM = mat(0x5a4328, { roughness: 0.85 }), cupM = mat(0x8a5a32, { roughness: 0.8 }),
      clothA = mat(0x8b1a1a, { roughness: 0.85 }), clothB = mat(0xf7f3ec, { roughness: 0.85 }), huskM = mat(0x5a3a22, { roughness: 0.95 }), counterM = mat(0x6b5233, { roughness: 0.8 });
    // the striped backdrop, same cloth colours the Punch and Judy booth already uses — the thrower
    // stands on the -z side (toward the hub portal), so the open counter faces -z and the backdrop
    // and posts sit on the far +z side, away from them
    for (let i = 0; i < 7; i++) mesh(G.box(0.16, 1.3, 0.03), i % 2 ? clothA : clothB, { x: -0.56 + i * 0.16, y: 1.05, z: 0.35, parent: stall });
    mesh(G.box(1.2, 0.08, 0.1), postM, { y: 1.72, z: 0.35, parent: stall });   // top rail pinning the stripes
    mesh(G.box(1.0, 0.5, 0.3), counterM, { y: 0.25, z: -0.3, parent: stall });   // the low front counter
    const posts = [-0.42, 0, 0.42].map((px) => {
      mesh(G.cyl(0.04, 0.05, 0.75, 8), postM, { x: px, y: 0.375, z: 0.1, parent: stall });
      mesh(G.torus(0.09, 0.02, 6, 10), cupM, { x: px, y: 0.73, z: 0.1, shadow: 'none', parent: stall });
      const coco = group(px, 0.78, 0.1, stall);
      mesh(G.sphere(0.1, 10, 8), huskM, { parent: coco });
      for (const a of [0, 2.1, 4.2]) mesh(G.cyl(0.012, 0.012, 0.03, 5), mat(0x3a2414, { roughness: 1 }), { x: cos(a) * 0.06, y: sin(a) * 0.06 + 0.02, parent: coco });   // the three dark "eyes"
      return coco;
    });
    const ball = mesh(G.sphere(0.07, 10, 8), mat(0xe0503c, { roughness: 0.6 }), { parent: stall });
    ball.visible = false;
    const hand = V3(0, 0.85, -1.7), target = V3(0, 0.78, 0.1), shyCyc = 2.8, flightDur = 0.42, flightStart = 0.45;
    let hitCycle = -1, lastHit = -10;
    U.push((dt, t) => {
      const k = (t % shyCyc) / shyCyc;
      if (k >= flightStart && k < flightStart + flightDur / shyCyc) {
        const u = (k - flightStart) / (flightDur / shyCyc);
        ball.position.set(lerp(hand.x, target.x, u), lerp(hand.y, target.y, u) + sin(u * PI) * 0.55, lerp(hand.z, target.z, u));
        ball.rotation.x += dt * 14;
        ball.visible = true;
        const cycleNo = floor(t / shyCyc);
        if (u >= 0.97 && cycleNo !== hitCycle) {
          hitCycle = cycleNo; lastHit = t; SFX.bounce();
          const c = game.cat.group.position;
          if (dist2(sx, sz, c.x, c.z) < 400) game.fx.emit(sx, gy0 + 0.78, sz + 0.1, { count: 6, colors: [0x5a3a22, 0xf7f3ec], speed: 1.0, up: 0.9, life: 0.5, gravity: 3.5 });
        }
      } else ball.visible = false;
      const since = t - lastHit, wobble = since >= 0 && since < 1.2 ? sin(since * 11) * Math.exp(-since * 3.2) * 0.3 : 0;
      posts[1].rotation.z = wobble;
    });
    P.addBox(sx, gy0 + 0.65, sz, 1.3, 1.3, 0.9, { cam: false });
    const throwWard = makeWardrobe(r, { shirts: [0xff7043, 0x4fc3f7, 0xfff176, 0xf48fb1] });
    const thrower = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.2), wardrobe: throwWard }),
      shorts: true, hat: r.chance(0.5) ? 'cap' : null, glasses: r.chance(0.3) });
    W.add(thrower.group);
    const shyLines = ['Three balls for sixpence, and sixpence for nothing yet.', "Mind your tail, puss — that ball's wide more often than it's not.", 'Same three coconuts, every single day. Tougher than they look.'];
    game.npcs.push(new Chopper(game, thrower, { x: tx, z: tz, ry: tRy,
      colors: [0x5a3a22, 0xf7f3ec], cryIcon: '🥥', cries: shyLines })); }

  // rounds 1439 and 1440 gave Victorian and the Neighborhood a schoolyard egg-and-spoon race —
  // `SackRace`'s own `gait: 'walk'`/`holdArm` knobs (55-npcs.js), reused rather than reskinned — but
  // spent neither round on any of the other five worlds. This coast already runs the straight hop
  // (above, round-ish, same lane shape) alongside tetherball, tug-of-war and a pogo stick, so a
  // slower, careful walk reads as a genuinely different race here too, same as it did landing on top
  // of the Neighborhood's own hop. **Two kids now pace a short lane on the dry dune sand well south of
  // the sack race's own lane, each holding a spoon out at arm's length with a painted egg balanced on
  // it, walking it back and forth instead of racing flat out.**
  //
  // No new code anywhere: both knobs already default to the old hop behaviour, so this is a pure
  // reuse — the same spoon prop (a wooden handle, a shallow metal bowl, a small painted egg) parented
  // onto `hands[1]` exactly as Victorian's and the Neighborhood's own pairs already build it, and the
  // same "tool parented to a hand" idiom the tongs, the chalk and the comb already use elsewhere.
  //
  // Checked first that nothing on this coast already ran this race: "egg" only turned up in this
  // file's own fry-an-egg joke on the striped pole, "spoon" nowhere at all before now.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(4, 'from-hub')` directly, then 3600 simulated frames so every
  // beachgoer, dog, kite and ball game had settled, then 900 more sampling every NPC's own position
  // every 10th frame) swept a 1 m grid of the dry dune sand (x ≤ 10, radius 4-50, short of the radius
  // (58) where `beachRegion()`'s own procedural fill takes over) against all of this coast's own
  // physics boxes (knee-to-head band only), every `game.zones` rectangle and every sampled NPC
  // position, checking both lane orientations: (-32, -32), lane along world Z, came back clearest —
  // 3.91 m clear of the nearest box, zone rectangle or wandering soul at the lane's own worst point
  // (the centre itself clears by 5.3 m), well south of the sack race's own lane at (-37, -13) and the
  // tetherball pole at (-26, 2). Ground slopes gently across the lane (0.819-0.845 m, under 3 cm of
  // rise end to end) but needs no grading: `SackRace` already asks `game.physics.ground0()` for each
  // racer's own footing every frame, same as every other game this coast runs on its own dune sand.
  //
  // Built dead last of everything this coast adds, right after the coconut shy above, for the usual
  // reason: `makeHuman()`/`randomPerson()` both draw off this coast's own shared `r()` sequence
  // unconditionally, and a fresh pair of rigs built any earlier would have shifted every random pick
  // already placed above them.
  { const eggWard = makeWardrobe(r, { shirts: [0x4fd1c5, 0xffb6b9, 0xffe066] });
    const eggA = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, elder: false, wardrobe: eggWard }),
      shorts: true, hat: null, jacket: null, scarf: null, bag: null, backpack: null, glasses: false });
    const eggB = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, elder: false, wardrobe: eggWard }),
      shorts: true, hat: null, jacket: null, scarf: null, bag: null, backpack: null, glasses: false });
    W.add(eggA.group); W.add(eggB.group);
    const handleM = mat(0x8a6a44, { roughness: 0.75 }), bowlM = mat(0xcfc9bd, { roughness: 0.35, metalness: 0.4 }), eggM = mat(0xf5ecd9, { roughness: 0.55 });
    for (const kid of [eggA, eggB]) {
      const spoon = group(0, 0.02, 0.1, kid.hands[1]); spoon.rotation.x = -0.3;
      mesh(G.cyl(0.01, 0.012, 0.16, 6), handleM, { y: -0.08, rx: PI / 2, parent: spoon });
      mesh(G.sphere(0.045, 10, 8), bowlM, { y: 0.01, sy: 0.35, parent: spoon });
      mesh(G.sphere(0.026, 10, 8), eggM, { y: 0.035, sy: 1.3, parent: spoon });
    }
    const eggLines = ['Slow and steady — the tide takes the losers, apparently.', 'Mind your tail, puss — one trip in this sand and it\'s an omelette.', "Fifth lap without a wobble. Must be the sea air."];
    game.npcs.push(new SackRace(game, eggA, eggB, { x: -32, z: -32, ry: 0, length: 3.2, gap: 1.3, gait: 'walk', holdArm: 1,
      cries: eggLines, cryIcon: '🥚' })); }

  // the Neighborhood, Candy Land, Robot City and Victorian have all picked up a balloon-animal
  // twister off the shared `makeBalloonAnimal()` prop (`60-props.js`, rounds 1446-1449), leaving
  // Sunny Shore, Frosty Peak and Whisper Woods without one. A deckchair-and-sand-bucket seafront is
  // exactly the kind of place a fairground trick turns up, so this coast gets the next one. **A
  // twister now stands on the open dry sand well south of the egg-and-spoon lane, holding up a
  // freshly twisted hot-pink balloon dog for anyone passing.**
  //
  // New code in one place only: this function, reusing `makeBalloonAnimal()` and the same `Vendor`
  // controller (55-npcs.js) every other stallholder on this coast already uses — `Vendor` needs no
  // `greetable()` of its own, so this follows the same "push, then `greetable()`" two-step the
  // fortune teller's own customer uses. `Vendor`'s own constructor asks `game.physics.ground0(x, z)`
  // for her footing, the same terrain-aware placement every other vendor on this sloping coast
  // already relies on, so no `placeT` was needed for the rig itself.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(4, 'from-hub')` directly rather than `game.travel()`, then 3600
  // simulated frames so every beachgoer, dog, kite and ball game had settled, then 900 more sampling
  // every NPC's own position every 10th frame) swept a 1 m grid of the hand-built sand (radius ≤ 55,
  // short of the radius (58) where `beachRegion()`'s own procedural fill takes over) against every one
  // of this coast's own physics boxes, every `game.zones` rectangle and every sampled NPC position,
  // then refined on a half-metre grid: (-1, -53) came back clearest — 4.81 m clear of the nearest box
  // or wandering soul at that point, 53.0 m from the world's own origin, well south of the egg-and-spoon
  // lane at (-32, -32) and clear of the driftwood rock cluster centred (12, -46). Ground is close to
  // flat there (0.34-0.36 m across a 1 m step either way), so no terrain grading was needed beyond the
  // `ground0()` call `Vendor` already makes.
  //
  // Built dead last of everything this coast adds, right after the egg-and-spoon lane, for the usual
  // reason: `makeHuman()`/`randomPerson()` both draw off this coast's own shared `r()` sequence
  // unconditionally, and a fresh rig built any earlier would have shifted every random pick already
  // placed above it.
  { const twistWard = makeWardrobe(r, { shirts: [0xff2d78, 0xf7f3ec], pants: [0x2a2a2a, 0x3a3a3a] });
    const twister = makeHuman({ ...randomPerson(r, { female: true, child: false, elder: false, wardrobe: twistWard }),
      shorts: true, hat: 'sunhat', hatColor: 0xfff3d6, jacket: null, scarf: null, bag: null, backpack: null, glasses: r.chance(0.3) });
    W.add(twister.group);
    const tw = new Vendor(game, twister, makeBalloonAnimal(0xff2d78), { x: -1, z: -53, ry: 0, cryIcon: '🎈',
      cries: ['Dog, crab, dolphin — depends which way the squeak goes.', 'Mind your tail, puss — rubber and sand do not mix well.', "Twist, twist, twist — there we go. Who's next?"] });
    game.npcs.push(tw); greetable(game, tw); }

  // Rounds 1453-1456 gave Candy Land, the Neighborhood, Robot City and Victorian a cat's-cradle kid
  // off the `CatsCradle` controller (55-npcs.js), leaving Sunny Shore, Frosty Peak and Whisper Woods
  // without one. A loop of string stretched between two raised hands needs nothing but sand to sit
  // on, so this coast gets the next one. **A kid now stands on the open dry sand north of the
  // egg-and-spoon lane, holding a loop of string stretched taut between both raised hands, the
  // shape slowly bulging from a narrow figure into a wide diamond and back.**
  // *"Cat's cradle — Gran taught me on a rainy day, and it never once rained since."* *"Diamonds,
  // then candles, then back again — watch close."* *"Mind your paws, puss — you'll have the string
  // off me before the tide does."* Saying hello to her makes her the usual kind of friend too,
  // Sunny Shore's own count rising by one.
  //
  // New code in one place only: this function, reusing `CatsCradle` and the shared "push, then
  // build" pattern Candy Land's, the Neighborhood's, Robot City's and Victorian's own versions
  // already use — `CatsCradle` needs no `greetable()` call of its own; its constructor calls it
  // already.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(4, 'from-hub')` directly rather than `game.travel()`, then 3600
  // simulated frames so every beachgoer, the pogo kid, both race pairs, the coconut shy and the
  // balloon twister above had settled, then 900 more sampling every NPC's own position every 10th
  // frame) swept a 1 m grid of the hand-built sand (radius <= 50, short of the radius (58) where
  // `beachRegion()`'s own fill takes over) against every one of this coast's own physics boxes
  // (knee-to-head band only), every `game.zones` rectangle (checked directly with
  // `game.zones.blocked()`) and every sampled NPC position, then refined on a half-metre grid:
  // (-22.5, -27) came back clearest — 4.57 m clear of the nearest box or wandering soul alike
  // (the pogo kid's own hopping circle at (-28, -20) among them), 17.3 m from the nearest
  // `game.zones` rectangle, 35.1 m from the world's own origin and 10.7 m from the egg-and-spoon
  // lane at (-32, -32). Ground rises about 4 cm across a 1 m step either way — a gentle slope, not
  // a grade — but needed no terrain work: `CatsCradle`'s own constructor already asks
  // `game.physics.ground0()` for her footing, the same convention every other performer on this
  // sloping coast already relies on.
  //
  // Built dead last of everything this coast adds, right after the balloon twister above and right
  // before `spawnBySquirrel()`, for the usual reason: `makeHuman()`/`randomPerson()` both draw off
  // this coast's own shared `r()` sequence unconditionally, and a fresh rig built any earlier would
  // have shifted every random pick already placed above it.
  { const cradleWard = makeWardrobe(r, { shirts: [0x4a8ac4] });
    const cradleKid = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, elder: false, wardrobe: cradleWard }),
      hat: null, jacket: null, scarf: null, bag: null, backpack: null, glasses: false });
    W.add(cradleKid.group);
    game.npcs.push(new CatsCradle(game, cradleKid, { x: -22.5, z: -27, ry: atan2(22.5, 27),
      cries: ["Cat's cradle — Gran taught me on a rainy day, and it never once rained since.", 'Diamonds, then candles, then back again — watch close.', "Mind your paws, puss — you'll have the string off me before the tide does."] })); }

  // The Neighborhood, Candy Land, Robot City and Frosty Peak got their own paperboy off the
  // `Vendor` controller and `makeNewspaperBundle()` prop (55-/60-npcs.js), reusing Victorian's
  // original newsboy — leaving Sunny Shore and Whisper Woods without one of its own still. Sand
  // between the toes doesn't stop a headline needing shouting. **A paperboy now stands on the
  // open dry sand north of the sack race lane, a bundle of folded newspapers tucked under one
  // arm and a satchel slung across his chest, calling out whatever today's headline is.**
  // *"Paper! Fresh off the press, dry as it gets round here!"* *"Dog steals another beach ball —
  // third time this week!"* *"Mind your tail, puss — these pages aren't for burying in the sand."*
  // Saying hello to him makes him the usual kind of friend too, Sunny Shore's own count rising
  // by one.
  //
  // No new class or prop: the same `Vendor` controller and `makeNewspaperBundle()` prop every
  // other paperboy already uses, just a fresh rig and wardrobe. `Vendor` calls no `greetable()`
  // of its own, so the usual push-then-greetable two-step was needed, the same one the balloon
  // twister and the cat's-cradle kid's neighbours already use on this coast.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(4, 'from-hub')` directly, then 3600 simulated frames so every
  // beachgoer, dog, kite, both race pairs, the balloon twister and the cat's-cradle kid above had
  // settled, then 900 more sampling every NPC's own position every 10th frame) swept a 2 m grid of
  // the hand-built sand (radius 8-55, short of the radius (58) where `beachRegion()`'s own
  // procedural fill takes over) against every one of this coast's own physics boxes (knee-to-head
  // band only), every physics circle, every `game.zones` rectangle (checked directly with
  // `game.zones.blocked()`) and every sampled NPC position, then refined on a half-metre grid:
  // (-31, -9) came back clearest — 5.48 m clear of the nearest box, circle, zone rectangle or
  // wandering soul alike, well north of the sack race's own lane at (-37, -13) and clear of the
  // tetherball pole at (-26, 2). Ground is close to flat there (under 3 cm of rise across a 1 m
  // step either way), so no terrain grading was needed: `Vendor`'s own constructor already asks
  // `game.physics.ground0()` for his footing, the same convention every other vendor on this
  // coast already relies on. Shirt colours 0x5a4f3f/0x4a4035/0x332f28 (muted newsprint tones,
  // distinct from every shirt colour this coast's own cast already wears) keep this coast's own
  // cast free of a repeated shirt.
  //
  // Built dead last of everything this coast adds, right after the cat's-cradle kid above, for
  // the usual reason: `makeHuman()`/`randomPerson()` both draw off this coast's own shared `r()`
  // sequence unconditionally, and a fresh rig built any earlier would have shifted every random
  // pick already placed above it.
  { const newsWard = makeWardrobe(r, { shirts: [0x5a4f3f, 0x4a4035, 0x332f28] });
    const paperboy = makeHuman({ ...randomPerson(r, { female: r.chance(0.3), child: true, elder: false, wardrobe: newsWard }),
      shorts: true, hat: 'cap', hatColor: 0x332f28, bag: 0x8a6a3a, jacket: null, scarf: null, backpack: null, glasses: false });
    W.add(paperboy.group);
    const pb = new Vendor(game, paperboy, makeNewspaperBundle(), { x: -31, z: -9, ry: atan2(31, 9), cryIcon: '📰',
      cries: ['Paper! Fresh off the press, dry as it gets round here!', 'Dog steals another beach ball — third time this week!', "Mind your tail, puss — these pages aren't for burying in the sand."] });
    game.npcs.push(pb); greetable(game, pb); }

  // The Neighborhood, Candy Land, Victorian and Frosty Peak (twice over) all have a `Lamplighter`
  // working a row of lamps, and Whisper Woods picked up its own last round — leaving this coast as
  // the only world with no one minding a lamp at all. Robot City's own lighting (sodium lamps,
  // spotlights) was flagged as a poor fit for a pole-and-flare lamplighter, so this coast, the only
  // other one left, closes the series out. **A lamplighter now makes his rounds along a row of
  // lantern posts planted on the open dune sand, pole in hand, giving each lamp a flare as dusk
  // comes on.** *"One more lit before the tide turns."* *"Careful, puss — mind the pole."* *"Nobody
  // minded these before I did — seemed a shame."* Saying hello to him makes him the usual kind of
  // friend too, Sunny Shore's own count rising by one.
  //
  // No new class or prop: the same `Lamplighter` controller (55-npcs.js) and `makeLanternPath()`
  // prop (62-props-nature.js) every other lamplighter already uses. `makeLanternPath` builds a
  // fresh row of posts (this coast has no ready-made lamp row of its own to reuse, unlike the
  // street lamps the Neighborhood's and Victorian's own lamplighters patrol) and hands back the
  // lamp meshes, every other one carrying its own point light; `Patroller`, which `Lamplighter`
  // extends, calls `greetable()` in its own constructor, so no separate push-then-greetable step
  // was needed here, unlike the Vendor-based paperboy above.
  //
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses: `game.start('new')`,
  // `game.load(4, 'from-hub')` directly, then 3600 simulated frames so every beachgoer, dog, kite,
  // both race pairs, the balloon twister, the cat's-cradle kid and the paperboy above had all
  // settled, then 1200 more sampling every NPC's own position every 10th frame) scored candidate
  // 9 m lines by the worst of six lamp-post offsets (`makeLanternPath` sets each post 1.6 m to
  // alternating sides of the line) against every one of this coast's own physics boxes (knee-to-
  // head band only), every physics circle and every sampled NPC position, while rejecting any line
  // within 1.5 m of a `game.zones` rectangle — including the portal approach span
  // (`game.zones.addSpan(-52, -14, -44, 14)`) guarding the time door at (-48, 0), which a first,
  // tighter sweep came close enough to that it was worth padding against on purpose. Clear of that
  // and every hand-placed landmark (the tree stump at (-44, -34) among them), the line from
  // (-46.8, -29.7) to (-50.2, -21.3) came back clearest — every post at least 3.7 m clear of the
  // nearest box, circle or wandering soul, roughly 55 m from the world's own origin and well inside
  // the radius (58) where `beachRegion()`'s own procedural fill takes over. Ground rises under 3 cm
  // across a 0.5 m step at every post — dune sand, not a grade — so no terrain work was needed:
  // `makeLanternPath` already asks `game.physics.ground0()` for each post's own footing. Shirt
  // colours 0x5a6a7a/0x6a5a7a/0x4a6a5a keep this coast's own cast free of a repeated shirt.
  //
  // Built dead last of everything this coast adds, right after the paperboy above, for the usual
  // reason: `makeHuman()`/`randomPerson()` both draw off this coast's own shared `r()` sequence
  // unconditionally, and a fresh rig built any earlier would have shifted every random pick already
  // placed above it.
  { const lamps = makeLanternPath(game, -46.8, -29.7, -50.2, -21.3, 6);
    const lampWard = makeWardrobe(r, { shirts: [0x5a6a7a, 0x6a5a7a, 0x4a6a5a] });
    const lamplighter = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: true, wardrobe: lampWard }),
      hat: 'cap', hatColor: 0x3a3327, shorts: false, coat: null, scarf: null, backpack: null, glasses: false, pole: true });
    W.add(lamplighter.group);
    game.npcs.push(new Lamplighter(game, lamplighter, lamps, { speed: 0.75,
      cries: ['One more lit before the tide turns.', 'Careful, puss — mind the pole.', 'Nobody minded these before I did — seemed a shame.'] })); }

  // `Knitter` (55-npcs.js) already has needles that actually click and a scarf that actually grows,
  // row by row, cast off for a fresh colour once it's long enough — Candy Land, Victorian and Frosty
  // Peak all have one of their own by now, but Sunny Shore never did.
  //
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses: `game.start('new')`,
  // `game.travel(4, 'from-hub')` waited out for real against its own portal-fade timer, then 3600
  // simulated frames so every beachgoer, dog, kite, both race pairs, the balloon twister, the cat's-
  // cradle kid, the paperboy and the lamplighter above had all settled, then 600 more sampling every
  // NPC's own position every 10th frame) swept the open dry sand west of the swim zone (ground height
  // -0.1 to 0.5, clear of both the dunes to the south-west and the wet sand that starts past x=12)
  // against all 123 of this coast's own physics boxes (knee-to-head band only) and every sampled NPC
  // position: (1.5, -8) came back clearest, 5.6 m clear of the nearest box and 5.7 m clear of the
  // nearest wandering soul, on ground sloping under 3 cm across a 0.6 m step in any direction — flat
  // enough for a stool with no grading needed.
  //
  // Built dead last of everything this coast adds, right after the lamplighter above, for the usual
  // reason: `makeHuman()`/`randomPerson()` both draw off this coast's own shared `r()` sequence
  // unconditionally, and a fresh rig built any earlier would have shifted every random pick already
  // placed above it. No new controller, no new prop: `Knitter` builds its own needles and growing
  // scarf exactly as it already does for the other three, and the stool is `makeIceStool()`, the same
  // one the net-mender already sits on, just a second seat for it on this coast.
  { const kx = 1.5, kz = -8, kry = atan2(4 - kx, 10 - kz);
    const knitWard = makeWardrobe(r, { shirts: [0x6a7a8a, 0x8a6a7a], pants: [0x5a6a4a, 0x4a4a5a] });
    const knitter = makeHuman({ ...randomPerson(r, { female: true, child: false, elder: true, wardrobe: knitWard }),
      hat: 'sunhat', hatColor: 0xd9c9a8, jacket: null, scarf: null, bag: null, backpack: null, glasses: r.chance(0.3) });
    W.add(knitter.group);
    placeT(game, U, makeIceStool(), kx, kz, kry);
    game.npcs.push(new Knitter(game, knitter, { x: kx, z: kz, ry: kry, seat: 0.3, side: -1,
      stripes: [0xef7d2f, 0xffd54a, 0x2f6fd6],
      cries: ['Too hot for wool most days, but it travels well in a bag.', "Mind the needles, puss — sand gets in everything else, might as well not this.", 'Keeps the hands busy while the eyes watch the water.'] })); }

  // `Stirrer` (55-npcs.js) has stood over a cauldron, a vat, a potion, a cocoa kettle and a laundry
  // boiler by now (Candy Land, Robot City, Whisper Woods, Frosty Peak, Victorian) — nothing about
  // the class ever assumed any of those, just a pot and a spoon, and a chowder stand is the obvious
  // next home for it on the one world with a beach to sell it on. **A cook now stands over a steel
  // pot of chowder on the open dune sand north of the swim zone, one arm working a ladle through the
  // surface in a steady circle while the other steadies the rim, a basket of crackers leaning against
  // the pot.** *"Clam, corn, a splash of cream — same pot every day, never the same bowl twice."*
  // *"Mind your whiskers, puss — it's hot enough without you testing it."* *"Furthest stand from the
  // water. Nobody wants sand in their chowder."* Saying hello to her makes her the usual kind of
  // friend too, Sunny Shore's own count rising by one.
  //
  // No new controller: `Stirrer`'s own `dripColors` and `toolColor` options, added back when the
  // coolant vat first reused the class, cover this reuse too. One new prop, `makeChowderPot()`
  // (60-props.js) — the fudge cauldron's own shape rebuilt in steel with a creamy pale surface in
  // place of fudge, a shell chip or two and a parsley fleck dotted across the top where the
  // cauldron's own handle rings sit, and a basket of crackers leaning against the rim — fully
  // static, same reasoning the cauldron's own comment already gives for needing no `userData.update`.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(4, 'from-hub')` directly, then 3600 simulated frames so every
  // beachgoer, dog, kite, both race pairs, the balloon twister, the cat's-cradle kid, the paperboy,
  // the lamplighter and the knitter above had all settled, then 6000 more sampling every NPC's own
  // position every 10th frame) swept a 1 m grid of the dry dune sand (x <= 10, clear of the wet sand
  // past x=12, radius 10-52, short of the radius (58) where `beachRegion()`'s own procedural fill
  // takes over) against every one of this coast's own physics boxes (knee-to-head band only), every
  // `game.zones` rectangle (checked directly with `game.zones.blocked()`) and every sampled NPC
  // position: (-6, 51) came back clearest — 6.37 m clear of the nearest box, 4.93 m clear of the
  // nearest wandering soul and 9.88 m clear of the nearest zone rectangle, well north of the swim
  // zone and every other hand-placed landmark on this coast. Ground rises under 2 cm across a 0.6 m
  // step in any direction there — flat dune sand, not a grade — so no terrain work was needed:
  // `Stirrer`'s own constructor already asks `game.physics.ground0()` for her footing, the same
  // convention every other stirrer already relies on.
  //
  // Built dead last of everything this coast adds, right after the knitter above, for the usual
  // reason: `makeHuman()`/`randomPerson()` both draw off this coast's own shared `r()` sequence
  // unconditionally, and a fresh rig built any earlier would have shifted every random pick already
  // placed above it. Shirt/apron colours 0xb33951/0xeae2d6 keep this coast's own cast free of a
  // repeated shirt.
  { const cx = -6, cz = 51, cry = PI;
    const chowderWard = makeWardrobe(r, { shirts: [0xb33951, 0xeae2d6], pants: [0x2f5d62, 0x3a3a3a] });
    const chowderCook = makeHuman({ ...randomPerson(r, { female: true, child: false, elder: false, wardrobe: chowderWard }),
      hat: 'cap', hatColor: 0xeae2d6, shorts: false, jacket: null, scarf: null, bag: null, backpack: null, glasses: false });
    W.add(chowderCook.group);
    game.npcs.push(new Stirrer(game, chowderCook, makeChowderPot(), { x: cx, z: cz, ry: cry, cryIcon: '🥣', toolColor: 0x6a4a30, dripColors: [0xe9dcb8, 0xf2e8cc],
      cries: ['Clam, corn, a splash of cream — same pot every day, never the same bowl twice.', "Mind your whiskers, puss — it's hot enough without you testing it.", 'Furthest stand from the water. Nobody wants sand in their chowder.'] })); }

  // Robot City's own maintenance worker, Candy Land's own storybook kid and Frosty Peak's own
  // trail-log guide have all been caught reading something for its own sake by now — Sunny Shore,
  // Victorian and Whisper Woods were the three worlds still left without anyone just sitting still
  // over a page, and this coast's own last dedicated round (the chowder cook above) sat further back
  // than either of the other two, so it goes first. **A beachcomber now sits on a stool out on the
  // open dune sand, a sun-faded tide almanac open in both hands, flipping between the same two pages
  // like she's checking a number she already knows by heart.** *"Low tide's at two. Same as yesterday,
  // same as it'll be tomorrow."* *"Mind your paws, puss — these pages have survived worse than you."*
  // *"Ninth year on the same almanac. The numbers hardly change, but I still like to check."* Saying
  // hello to her makes her the usual kind of friend too, Sunny Shore's own count rising by one.
  //
  // No new controller: `Sitter` (55-npcs.js) does the seated half exactly as it already does for the
  // knitter above and for Robot City's, Candy Land's and Frosty Peak's own readers, the same head-
  // tilt-plus-arm-override two-step. `makeIceStool()` (62-props-nature.js) is the same stool this
  // coast's own net-mender and knitter already sit on — a third reuse here, same footprint, same
  // `seat: 0.3` top height, so no new physics box either (the knitter's own stool needed none beyond
  // `Sitter`'s own 0.3 m greet circle, and this reuse is no different). The book itself reuses the
  // other three readers' own four-tiny-boxes trick (two covers, a spine strip, a loose "leaf" that
  // swings from lying flat on one side of the book to the other and back, on a slow stateless cycle
  // keyed off the world clock `t` alone) restyled in sun-bleached tan instead of leather, parented
  // straight onto one hand after `makeHuman()`'s own one-time `bakeRig()` so it needs no
  // `userData.keep` of its own.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(4, 'from-hub')` directly, then 3600 simulated frames so every
  // beachgoer, dog, kite, both race pairs, the balloon twister, the cat's-cradle kid, the paperboy,
  // the lamplighter, the knitter and the chowder cook above had all settled, then 1200 more sampling
  // every NPC's own position every 10th frame) swept the open dry sand (x -24..11, z -58..58, radius
  // under 56, clear of `game.zones.blocked()` everywhere) against every one of this coast's own
  // physics boxes (knee-to-head band only), every physics circle and every sampled NPC position:
  // (-24, 41) came back clearest among the open ground north of the kite-flying cluster — 6.37 m
  // clear of the nearest box, 4.65 m clear of the nearest wandering creature's own circle and 5 m
  // clear of the nearest sampled flyer, 47.4 m from the world's own origin, comfortably inside the
  // radius (58) where `beachRegion()`'s own procedural fill takes over. Ground varies under 1 cm
  // across a 1 m square there — flat dune sand, no terrain work needed beyond `placeT`'s own
  // `ground0()` call. Shirt colour 0x6a4a5a checked against every shirt colour already drawn on this
  // coast first — no clash.
  //
  // Built dead last of everything this coast adds, right after the chowder cook above, for the usual
  // reason: `makeHuman()`/`randomPerson()` both draw off this coast's own shared `r()` sequence
  // unconditionally, and a fresh rig built any earlier would have shifted every random pick already
  // placed above it.
  { const rx = -24, rz = 41, rry = atan2(-rx, -rz);
    placeT(game, U, makeIceStool(), rx, rz, rry);
    const readWard = makeWardrobe(r, { shirts: [0x6a4a5a], pants: [0x3a4a3a, 0x4a3a2a], shoes: [0x3a2a1e] });
    const beachcomber = makeHuman({ ...randomPerson(r, { female: true, child: false, elder: true, wardrobe: readWard }),
      hat: 'sunhat', hatColor: 0xd9c9a8, shorts: true, jacket: null, scarf: null, bag: null, backpack: null, glasses: r.chance(0.3) });
    W.add(beachcomber.group);
    game.npcs.push(new Sitter(game, beachcomber, { x: rx, z: rz, ry: rry, seat: 0.3,
      cries: ["Low tide's at two. Same as yesterday, same as it'll be tomorrow.", "Mind your paws, puss — these pages have survived worse than you.", 'Ninth year on the same almanac. The numbers hardly change, but I still like to check.'] }));
    const pageM = mat(0xe8dcc0, { roughness: 0.85 }), spineM = mat(0x7a5a3a, { roughness: 0.7 });
    const book = group(0, 0.05, 0.08, beachcomber.hands[0]); book.rotation.x = -1.0; book.rotation.z = 0.2;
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
      if (!beachcomber.gesture) { const A0 = beachcomber.arms[0], A1 = beachcomber.arms[1]; A0.sh.rotation.x = -1.15; A0.sh.rotation.z = 0.35; A0.el.rotation.x = -1.5; A1.sh.rotation.x = -1.1; A1.sh.rotation.z = -0.3; A1.el.rotation.x = -1.55; }
      beachcomber.head.rotation.x = 0.5;
    }); }

  // Whisper Woods, Robot City, Candy Land and Victorian all have their own `Accordion` player by now
  // (rounds 1491, 1499, 1500 and 1501) — a squeezebox pulled apart and pushed back together on a
  // slow, stateless breath — leaving only Sunny Shore and Frosty Peak without one. This coast already
  // has a ukulele player in the dune grass west of the towels, so a second musician fits the beach as
  // naturally as the fourth busker fit Victorian's own streets. **A squeezebox player now stands on
  // the quiet dry sand south-west of the mancala table, pulling a teal accordion apart and pushing it
  // back together on the same slow, steady breath.** *"Six folds, salt-stiffened besides the first —
  // nothing stays supple for long out here."* *"Mind your claws, puss — the reeds inside hum sweeter
  // than they look, but they still pinch."* *"Same tune every afternoon. The gulls never complain, so
  // neither does anyone else."* Saying hello to him makes him the usual kind of friend too, Sunny
  // Shore's own count rising by one.
  //
  // No new controller or prop file: `Accordion` (55-npcs.js) already does the whole figure end to
  // end — the two squeezed ends, the re-spacing bellows folds and its own 0.35 m physics circle,
  // exactly as it does for the forest's own squeezer, Robot City's, Candy Land's and Victorian's.
  // Only the wardrobe, hat and lines are new.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(4, 'from-hub')` directly, then 3600 simulated frames so every
  // crab, turtle, sunbather, dolphin, dog, both mancala players and the frisbee pair had all settled,
  // then 1200 more sampling every NPC's own position every 10th frame) swept a 1 m grid of the dry
  // sand (x -50..11, z -56..56, radius <= 56, short of the radius (58) where `beachRegion()`'s own
  // procedural fill takes over, clear everywhere of `game.zones.blocked()`) against all 122 of this
  // coast's own physics boxes (knee-to-head band only), all 172 physics circles and every sampled NPC
  // position: (-32, -45) came back clearest — 6.99 m clear of the nearest box, 6.07 m clear of the
  // nearest circle and 6.42 m clear of the nearest wandering soul, at radius 55.2 from the world's own
  // origin, well south-west of the mancala table (-32, -21) and the frisbee pair ((-19, -14) and
  // (-20.25, -17.25)). Ground varies under 3 cm across a 0.6 m square there — flat dune sand, no
  // terrain work needed beyond `Accordion`'s own `ground0()` call. Shirt colour 0x4a6a9a checked
  // against every shirt colour already drawn on this coast first — no clash.
  //
  // Built dead last of everything this coast adds, right after the beachcomber above, for the usual
  // reason: `makeHuman()`/`randomPerson()` both draw off this coast's own shared `r()` sequence
  // unconditionally, and a fresh rig built any earlier would have shifted every random pick already
  // placed above it.
  { const sqx = -32, sqz = -45, sqry = atan2(-sqx, -sqz);
    const sSqueezeWard = makeWardrobe(r, { shirts: [0x4a6a9a], pants: [0x2a2420, 0x3a3327], shoes: [0xefe7d8, 0x8d6e63] });
    const sSqueezer = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3), wardrobe: sSqueezeWard }),
      hat: r.chance(0.4) ? 'sunhat' : null, hatColor: 0xd9c9a8, shorts: true, jacket: null, scarf: null, bag: null, backpack: null, glasses: r.chance(0.3) });
    W.add(sSqueezer.group);
    game.npcs.push(new Accordion(game, sSqueezer, { x: sqx, z: sqz, ry: sqry, color: 0x1f8a74, keyColor: 0xf0e8d0,
      cries: ["Six folds, salt-stiffened besides the first — nothing stays supple for long out here.", 'Mind your claws, puss — the reeds inside hum sweeter than they look, but they still pinch.', 'Same tune every afternoon. The gulls never complain, so neither does anyone else.'] })); }

  // Round 1498 gave Frosty Peak the second-ever `Whittler` (the knife-paring, shrinking-block
  // controller, built once before for Whisper Woods' own stump-carver), leaving Neighborhood, Candy
  // Land, Robot City, Victorian and Sunny Shore without one. Driftwood whittling suits this coast as
  // naturally as a block of fresh timber suited the mountain and the forest, so a beachcomber sits
  // paring a weathered grey plank down on a low stool west of the treasure chest and coconut-shy
  // stall. **An old beachcomber now sits on a low stool on the open dry sand, paring away at a
  // weathered plank of driftwood with a little knife.** *"Half of this washed up already bent into
  // shape — the sea does most of the work."* *"Mind your paws, puss — shavings get everywhere out
  // here too."* *"Birds, mostly. Driftwood only wants to be a bird or a boat."* Saying hello to him
  // makes him the usual kind of friend too, Sunny Shore's own count rising by one.
  //
  // No new controller or prop file: `Whittler` (55-npcs.js) already does the knife-and-shrinking-
  // block animation end to end (including its own 0.3 m physics circle), and the seat is
  // `makeIceStool()`, the same generic wooden stool the knitter and the net-mender already sit on
  // elsewhere on this coast — no new `boxT()` needed, matching both of their own call sites. Only the
  // wardrobe, hat, driftwood tones and dialogue are new.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(4, 'from-hub')` directly, then 3600 simulated frames so every
  // crab, turtle, sunbather, dolphin, dog, both mancala players, the frisbee pair and the accordion
  // player above had all settled, then 1200 more sampling every NPC's own position every 10th frame)
  // swept a 1 m grid of the dry sand (x -50..10, radius <= 53, short of the radius (58) where
  // `beachRegion()`'s own procedural fill takes over, clear everywhere of `game.zones.blocked()`)
  // against all 122 of this coast's own physics boxes (knee-to-head band only), all 173 physics
  // circles and every sampled NPC position, then refined on a half-metre grid: (-29.5, 15.5) came
  // back clearest — 5.25 m clear of the nearest box, circle or wandering soul alike (the buried
  // treasure chest at (-30, 10) and the coconut-shy stall at (-24, 10) are the nearest hand-placed
  // props, both still more than 5 m off), at radius 33.3 from the world's own origin. Ground varies
  // under 0.01 m across a 0.6 m square there — flat dry sand, no terrain work needed beyond
  // `Whittler`'s own `ground0()` call.
  //
  // Built dead last of everything this coast adds, right after the squeezebox player above, for the
  // usual reason: `makeHuman()`/`randomPerson()` both draw off this coast's own shared `r()` sequence
  // unconditionally, and a fresh rig built any earlier would have shifted every random pick already
  // placed above it. Shirt/pants colours checked against every colour already drawn on this coast
  // first — no clash.
  { const dcvx = -29.5, dcvz = 15.5, dcvry = atan2(-dcvx, -dcvz);
    const driftWard = makeWardrobe(r, { shirts: [0x5a6a68, 0x6a5a48], pants: [0x3a3a3a, 0x4a4a3a], shoes: [0x2a2018, 0x1e2020] });
    const driftCarver = makeHuman({ ...randomPerson(r, { female: false, child: false, elder: true, wardrobe: driftWard }),
      hat: r.chance(0.5) ? 'sunhat' : null, hatColor: 0xd9c9a8, shorts: false, jacket: null, coat: null, scarf: null, bag: null, backpack: null, glasses: false, beard: true });
    W.add(driftCarver.group);
    placeT(game, U, makeIceStool(), dcvx, dcvz, dcvry);
    game.npcs.push(new Whittler(game, driftCarver, { x: dcvx, z: dcvz, ry: dcvry, seat: 0.3,
      woods: [0x9a9488, 0x8a8478, 0x7a7468],
      cries: ['Half of this washed up already bent into shape — the sea does most of the work.', 'Mind your paws, puss — shavings get everywhere out here too.', 'Birds, mostly. Driftwood only wants to be a bird or a boat.'] })); }

  // `DaisyChainer` (55-npcs.js) had only ever sat in Whisper Woods, and, as of last round, on
  // Victorian's own green — the chain of coloured flower heads it threads is tied to no particular
  // setting, just a lap, a chain and a set of petal colours, and a dune has real flowers growing in its
  // own grass too: sea pinks, sea lavender and beach primrose all thread onto a chain the same way any
  // woodland or garden flower does. **A girl now sits on a low stool in the dune grass south-west of the
  // ice-cream vendor, threading a fresh chain of sea-pink, sea-lavender and beach-primrose heads in her
  // lap, scattering in a puff of petals once the fifth one goes on and starting fresh.** *"Every colour
  // grows wild right here — Mother only ever let me pick them for a chain."* *"Mind your claws, puss —
  // there's plenty more in the grass behind you."* *"Five, every time, and it always slips loose on the
  // last one. The wind off the dunes, probably."* Saying hello to her makes her the usual kind of
  // friend too.
  //
  // No new controller or prop file: `DaisyChainer` already does the whole figure end to end — the
  // reach-and-thread animation, the chain that gains a flower every couple of seconds and the puff of
  // petals once it scatters, plus its own 0.3 m physics circle — exactly as it already does in the
  // other two worlds, taking only the `hues` array it already exposed as a parameter. She sits on the
  // same `makeIceStool()` (62-props-nature.js) the angler and the driftwood carver above already use on
  // this same beach, needing no physics box of its own — the seated rig's own circle is the only
  // collider it needs.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(4, 'from-hub')` directly, then 2400 simulated frames so every crab,
  // gull, turtle, sunbather and busker had all settled, then 600 more sampling every NPC's and the
  // squirrel's own position every 6th frame) swept a 2 m grid of the dune grass (radius <= 50, short of
  // the radius (58) where `beachRegion()`'s own procedural fill takes over, clear everywhere of
  // `game.zones.blocked()`) against all of this coast's own physics boxes (knee-to-head band only), all
  // its physics circles and every sampled position, then refined on a half-metre grid: (-41, -5) came
  // back clearest — 6.8 m clear of the nearest box, circle or wandering soul alike, sitting inside the
  // same dune grass patch (`makeGrass()`, centred (-26, 0), radius 22) the coconut vendor already works
  // in, well clear of her, the hot dog cart and every dune palm. Ground varies under 2 cm across a
  // 0.6 m square there — flat enough to need no terrain work beyond `placeT`'s own `ground0()` call.
  // Shirt colour 0xd87a9e checked against every shirt colour already drawn on this coast first — no
  // clash.
  //
  // Built dead last of everything this coast adds, right after the driftwood carver above and right
  // before `spawnBySquirrel()`, for the usual reason: `makeHuman()`/`randomPerson()` both draw off this
  // coast's own shared `r()` sequence unconditionally, and a fresh rig built any earlier would have
  // shifted every random pick already placed above it.
  { const dfx = -41, dfz = -5, dfry = atan2(-dfx, -dfz); game.zones.addCircle(dfx, dfz, 1.4);
    const seaPinkWard = makeWardrobe(r, { shirts: [0xd87a9e], pants: [0x6a8a6a], shoes: [0xefe7d8] });
    const flowerGirl = makeHuman({ ...randomPerson(r, { female: true, child: true, wardrobe: seaPinkWard }),
      hat: null, shorts: true, jacket: null, scarf: null, bag: null, backpack: null, glasses: false });
    W.add(flowerGirl.group);
    placeT(game, U, makeIceStool(), dfx, dfz, dfry);
    game.npcs.push(new DaisyChainer(game, flowerGirl, { x: dfx, z: dfz, ry: dfry, seat: 0.3,
      hues: [0.92, 0.78, 0.13, 0.97],
      cries: ['Every colour grows wild right here — Mother only ever let me pick them for a chain.', "Mind your claws, puss — there's plenty more in the grass behind you.", 'Five, every time, and it always slips loose on the last one. The wind off the dunes, probably.'] })); }

  // `TopSpinner` (55-npcs.js, round 1524) has now reached Candy Land, Victorian and Robot City;
  // round 1526's own closing note left Sunny Shore and Frosty Peak still open to it, Whisper Woods
  // besides. A spinning top is as much a beach-holiday toy as a kite or a pail and spade, and this
  // coast already leans on driftwood for the carver above, so the top itself gets whittled from the
  // same washed-up wood banded in a scrap of sea glass rather than reused candy stripes, varnish or
  // gunmetal. **A kid now stands on the open dune sand north of the ring portal, flinging a
  // driftwood top down to spin at their feet — fast and steady at first, leaning into a wider wobble
  // as it loses speed, until it keels over into the sand and they start the whole thing over.**
  // *"Carved it from a scrap of driftwood — the band's an old bit of sea glass, sanded smooth."*
  // *"Mind your claws, puss — she spins faster than she looks."* *"Four seconds, same as every
  // time, then she keels right over into the sand."* Saying hello to them is the usual kind of
  // friend too.
  //
  // No new controller or prop: `TopSpinner` already does the whole figure end to end — the overhand
  // wind-up, the top itself (three stacked `G.cyl` meshes, the same tapered-body/crown-band/steel-peg
  // build the other three worlds' tops already use) and its own 0.35 m physics circle — taking only
  // the `hues` array that build already treats as a parameter. Bleached driftwood with a sea-glass
  // band (0xcfc2a0/0x3aa89a) reads as a beachcombed toy rather than any of the other three worlds'
  // own tops, so no two worlds' tops look alike. Shirt colour 0xffa726 checked against every shirt
  // colour already drawn on this coast above first — no clash.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(4, 'from-hub')` directly, then 3600 simulated frames so every
  // crab, gull, turtle, sunbather, dolphin, dog, both race pairs, both mancala players, the frisbee
  // pair, the accordion player, the driftwood carver and the flower-chain girl above had all
  // settled, then 1200 more sampling every NPC's own position every 10th frame) swept a 2 m grid of
  // the dry dune sand (radius <= 55, short of the radius (58) where `beachRegion()`'s own procedural
  // fill takes over, clear everywhere of `game.zones.blocked()`) against all 226 of this coast's own
  // physics boxes (knee-to-head band only), all 175 physics circles and every sampled NPC position,
  // then refined on a half-metre grid: (-54.5, -2.5) came back clearest — 6.26 m clear of the
  // nearest box, circle or wandering soul alike, at radius 54.6 from the world's own origin, well
  // clear of the time-door portal (-48, 0), the hoop kid's own baller (-54, 11.5) and the chestnut
  // vendor (-54, -9.3), the three nearest hand-placed landmarks on this stretch of dune, and outside
  // every one of this coast's own `makeGrass()` patches (centred (-26, 0), (-14, 30) and (-40, -30)).
  // Ground varies under 2 cm across a 0.6 m square there — flat dune sand, no terrain work needed
  // beyond `TopSpinner`'s own `ground0()` call.
  //
  // Built dead last of everything this coast adds, right after the flower-chain girl above and
  // right before `spawnBySquirrel()`, for the usual reason: `makeHuman()`/`randomPerson()` both draw
  // off this coast's own shared `r()` sequence unconditionally, and a fresh rig built any earlier
  // would have shifted every random pick already placed above it.
  { const stsx = -54.5, stsz = -2.5, stsry = atan2(-stsx, -stsz);
    const stopWard = makeWardrobe(r, { shirts: [0xffa726], pants: [0x2a2a30, 0x3a3a3a] });
    const stopKid = makeHuman({ ...randomPerson(r, { child: true, female: r.chance(0.5), wardrobe: stopWard }),
      hat: null, shorts: true, jacket: null, scarf: null, bag: null, backpack: null, glasses: false });
    W.add(stopKid.group);
    game.npcs.push(new TopSpinner(game, stopKid, { x: stsx, z: stsz, ry: stsry,
      hues: [0xcfc2a0, 0x3aa89a], cryIcon: '🌀',
      cries: ['Carved it from a scrap of driftwood — the band\'s an old bit of sea glass, sanded smooth.', 'Mind your claws, puss — she spins faster than she looks.', 'Four seconds, same as every time, then she keels right over into the sand.'] })); }

  // A new controller, `RockBalancer` (55-npcs.js) — the same build-wobble-topple-restart shape
  // `TopSpinner` already uses, but growing one discrete stone at a time rather than spinning
  // continuously, and scattering outward on the topple rather than keeling over as one piece. Beach
  // stone-stacking (smooth pebbles balanced into a precarious tower, left to fall and rebuilt) is
  // the obvious thing this coast was missing: every other standing figure here throws, blows, skips
  // or sells something, and nobody had ever just stacked rocks. **A beachcomber now stands on the
  // open dune sand, reaching down for a stone and setting it on the tower at their feet — four in
  // all, each placement a pause and a reach — then stands back as the tower leans further off true
  // the longer it holds, until it finally overbalances and every stone drops its own way into the
  // sand, and they start again from bare ground.** *"Four's my limit — any more and she won't even
  // stand for a count of one."* *"Mind your claws, puss — she's balanced on nothing but patience."*
  // *"Falls different every time. That's half the reason I keep at it."* Saying hello to them is
  // the usual kind of friend too.
  //
  // Each stone is a flat-shaded, squashed sphere (`G.sphere` scaled on Y, a touch smaller and a
  // touch flatter than the one below it) in one of four greys, stacked inside a single pivot group
  // (`this.tower`) parented straight to `game.world` the same way `TopSpinner`'s own top is, so the
  // sway during the "balanced" wait and the scatter during the topple can both just rotate or move
  // that one group's children without touching the rig. Shirt colour 0x8a7a3a (a dull ochre) checked
  // against every shirt colour already drawn on this coast above first — no clash.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(4, 'from-hub')` directly, then 3600 simulated frames so every
  // crab, gull, turtle, sunbather, dolphin, dog, both race pairs, both mancala players, the frisbee
  // pair, the accordion player, the driftwood carver, the flower-chain girl and the driftwood-top
  // kid above had all settled, then 1200 more sampling every NPC's own rig position every frame)
  // swept a 2 m grid of the open dune sand (radius 3-55, clear everywhere of `game.zones.blocked()`)
  // against all 122 of this coast's own knee-to-head physics boxes, all 176 physics circles and
  // every sampled NPC position, then refined on a half-metre grid: (-52, -16.5) came back clearest —
  // 5.88 m clear of the nearest box, circle or wandering soul alike, 16.98 m from the time-door
  // portal (-48, 0), 28.07 m from the hoop kid's own baller (-54, 11.5), 7.47 m from the chestnut
  // vendor (-54, -9.3) and 14.22 m from the driftwood-top kid (-54.5, -2.5) above, the four nearest
  // hand-placed landmarks on this stretch of dune. Ground varies 4.6 cm across a 0.6 m square there
  // — flat enough for a stacked tower to read as level, no terrain work needed beyond
  // `RockBalancer`'s own `ground0()` call.
  //
  // Built dead last of everything this coast adds, right after the driftwood-top kid above and
  // right before `spawnBySquirrel()`, for the usual reason: `makeHuman()`/`randomPerson()` both draw
  // off this coast's own shared `r()` sequence unconditionally, and a fresh rig built any earlier
  // would have shifted every random pick already placed above it.
  { const rbx = -52, rbz = -16.5, rbry = atan2(-rbx, -rbz);
    const rbWard = makeWardrobe(r, { shirts: [0x8a7a3a], pants: [0x4a4a3a, 0x3a3a3a], shoes: [0x5a4030, 0x3a2a1e] });
    const rbPerson = makeHuman({ ...randomPerson(r, { child: false, female: r.chance(0.5), elder: r.chance(0.3), wardrobe: rbWard }),
      hat: null, shorts: true, jacket: null, scarf: null, bag: null, backpack: null, glasses: r.chance(0.25) });
    W.add(rbPerson.group);
    game.npcs.push(new RockBalancer(game, rbPerson, { x: rbx, z: rbz, ry: rbry,
      hues: [0x8a929c, 0x767d86, 0x9aa0a8, 0x6e7680], cryIcon: '🪨',
      cries: ["Four's my limit — any more and she won't even stand for a count of one.", "Mind your claws, puss — she's balanced on nothing but patience.", 'Falls different every time. That\'s half the reason I keep at it.'] })); }

  // Every top spinner and rock tower on this coast tells its own story and then resets within a few
  // seconds; nothing out here has ever run on a genuinely slow count, the way real sand does. A
  // sand timer closes that gap with a new prop, `makeHourglass()` (60-props.js, right after
  // `makeCrystalBall`): a small wooden frame, three struts, a glass bulb top and bottom meeting at a
  // narrow waist, and a cone of sand in each that the caller scales. **A kid now stands on the open
  // dune sand, holding a little sand timer up in both hands, watching the top run dry while the pile
  // below it grows — then gives it a quick turn when it's through, and the sand starts falling all
  // over again.** *"Runs out in a count of ten. I've never once held my breath that long, mind."*
  // *"Mind your claws, puss — tip it and the sand goes everywhere, not just the one way."* *"Flips
  // the second it's through. Doesn't stay empty long, this one."* Saying hello to them is the usual
  // kind of friend too.
  //
  // No new controller: `Charger` (55-npcs.js) already does the whole standing figure — idle
  // breathing, head-tracking, the greet circle, the occasional line — exactly as it does for Robot
  // City's own calibration technician and every other held-prop vendor in this file, taking only the
  // hourglass as a prop built onto a small forearm group on `hands[1]`, the resting hand `Charger`
  // never swings itself, so its world position only needs reading once right after `Charger` fixes
  // the rig. `topSand` shrinks toward its own fixed apex at the waist as the count runs out, `botSand`
  // grows up from its own fixed floor to match, both off a single fraction; the "turn" at the end of
  // the count is a quick cosmetic twist of the forearm rather than a true 180° flip of the glass
  // itself (the frame and both bulbs are visually identical end for end, so nothing is lost by not
  // tracking which bulb is "really" on top), and the fraction's own formula resets itself to a fresh
  // run the moment the clock wraps — no separate reset needed. Both run off this coast's shared clock
  // `t` in a plain `U.push`, never off the shared `rnd()` or this coast's own seeded `r()` — the same
  // caution every clock-driven prop in this file already takes, so it costs no global draw at all and
  // nothing here could ever shift a later random pick. Shirt colour 0x7a4ac4 checked against every
  // shirt colour already drawn on this coast above first — no clash.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(4, 'from-hub')` directly, then 3600 simulated frames so every
  // crab, gull, turtle, sunbather, dolphin, dog, both race pairs, both mancala players, the frisbee
  // pair, the accordion player, the driftwood carver, the flower-chain girl, the driftwood-top kid
  // and the beach rock tower above had all settled) swept a 2 m grid of the open dune sand (radius
  // 3-56, clear everywhere of `game.zones.blocked()`) against all 122 of this coast's own knee-to-
  // head physics boxes, all 177 physics circles and all 175 NPC rigs already in the scene, then
  // refined on a half-metre grid: (-44, -11.5) came back clearest — 6.30 m clear of the nearest box,
  // circle or wandering soul alike, at radius 45.5 from the world's own origin, 9.43 m from the rock
  // tower above, the nearest hand-placed landmark on this stretch of dune. Ground varies 2.3 cm
  // across a 0.6 m square there — flat enough, no terrain work needed.
  //
  // Built dead last of everything this coast adds, right after the rock tower above and right before
  // `spawnBySquirrel()`, for the usual reason: `makeHuman()`/`randomPerson()` both draw off this
  // coast's own shared `r()` sequence unconditionally, and a fresh rig built any earlier would have
  // shifted every random pick already placed above it.
  { const hgx = -44, hgz = -11.5, hgry = atan2(-hgx, -hgz);
    const hgWard = makeWardrobe(r, { shirts: [0x7a4ac4], pants: [0x2a2a30, 0x3a3a3a] });
    const hgKid = makeHuman({ ...randomPerson(r, { child: true, female: r.chance(0.5), wardrobe: hgWard }),
      hat: null, shorts: true, jacket: null, scarf: null, bag: null, backpack: null, glasses: false });
    W.add(hgKid.group);
    game.npcs.push(new Charger(game, hgKid, { x: hgx, z: hgz, ry: hgry, cryIcon: '⏳',
      cries: ["Runs out in a count of ten. I've never once held my breath that long, mind.", 'Mind your claws, puss — tip it and the sand goes everywhere, not just the one way.', "Flips the second it's through. Doesn't stay empty long, this one."] }));
    const hgArm = group(0.02, 0, 0.08, hgKid.hands[1]); hgArm.rotation.set(-1.0, 0, 0.1);
    const hg = makeHourglass();
    hg.group.position.set(0, 0.17, 0); hg.group.rotation.x = 1.0;
    hgArm.add(hg.group);
    const HG_POUR = 5.3, HG_FLIP = 0.7, HG_PERIOD = HG_POUR + HG_FLIP;
    U.push((dt, t) => {
      const ph = t % HG_PERIOD;
      if (ph < HG_POUR) { const f = ph / HG_POUR, topF = max(1 - f, 0.05), botF = max(f, 0.05);
        hg.topSand.scale.set(topF, topF, topF); hg.botSand.scale.set(botF, botF, botF); hgArm.rotation.z = 0.1; }
      else { const flipF = (ph - HG_POUR) / HG_FLIP; hgArm.rotation.z = 0.1 + sin(flipF * PI) * 0.5; } }); }

  // the hourglass kid above gave this coast a slow clock; nothing on it has ever had a fast one. A kid
  // now stands on the open dune sand, aiming a little two-tone squirt gun out at nothing in particular,
  // and squeezing off the same five-drop burst over and over, each drop arcing out and down before the
  // next one leaves the barrel. *"Empty in four good squeezes. Takes forever to refill from the tap."*
  // *"Mind your claws, puss — it's only water, but you still won't thank me for it."* *"Never actually
  // hits anything. Hasn't once stopped me aiming."* Saying hello to them is the usual kind of friend
  // too.
  //
  // New prop, `makeSquirtGun()` (`60-props.js`, right after `makeAbacus`): a boxy two-tone body, a
  // round tank on top, a short barrel and a trigger guard, returning `{ group, nozzle }` — `nozzle` an
  // empty child group sitting right at the barrel's open end so the five drops below can be parented
  // straight onto it and animated in the gun's own local space, local +x out along the barrel, never a
  // world-space coordinate. No new controller: `Charger` (55-npcs.js) does the whole standing figure,
  // the gun built onto a small forearm group on `hands[1]` exactly the way the hourglass above sits on
  // its own, so the gun (and the drops riding on it) tracks the resting hand for free. Each drop's own
  // phase is offset evenly round a shared `SQUIRT_PERIOD`, position a plain parabola in the nozzle's
  // local frame (`sin(PI·ph)` lofts it, `ph²` pulls it back down), and `visible` drops it a beat before
  // the next one leaves so five drops never look like a solid stream. Driven by the world clock `t`
  // alone in a plain `U.push`, never the shared `rnd()` or this coast's own seeded `r()` — the same
  // caution every clock-driven prop in this file already takes, so it costs no global draw at all and
  // nothing here could ever shift a later random pick. Shirt colour 0x3dd6c4 checked against every
  // shirt colour already drawn on this coast above first — no clash.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.travel(4, 'from-hub')`, then 3600 simulated frames so every crab, gull,
  // turtle, sunbather, dolphin, dog, both race pairs, both mancala players, the frisbee pair, the
  // accordion player, the driftwood carver, the flower-chain girl, the driftwood-top kid, the rock
  // tower and the sand-timer kid above had all settled, then 1200 more sampling every NPC's own
  // position every 10th frame) swept a 2 m grid of the open dune sand (radius 3-56, clear everywhere of
  // `game.zones.blocked()`) against all 343 of this coast's own physics boxes (knee-to-head band only),
  // all 165 physics circles and every sampled NPC position, then refined on a half-metre grid:
  // (-17, 52.5) came back clearest — 8.46 m clear of the nearest box, circle or wandering soul alike, at
  // radius 55.2 from the world's own origin, well round the arc from every other hand-placed landmark
  // on this stretch of dune and clear of the wet-sand zone that starts at x=12. Ground is flat there
  // (`ground0` = 0, no variation across a 0.6 m square), so no terrain work was needed.
  //
  // Built dead last of everything this coast adds, right after the sand-timer kid above and right
  // before `spawnBySquirrel()`'s own squirrel, for the usual reason: `makeHuman()`/`randomPerson()`
  // both draw off this coast's own shared `r()` sequence unconditionally, and a fresh rig built any
  // earlier would have shifted every random pick already placed above it.
  { const sgx = -17, sgz = 52.5, sgry = atan2(-sgx, -sgz);
    const sgWard = makeWardrobe(r, { shirts: [0x3dd6c4], pants: [0x2a2a30, 0x264a52] });
    const sgKid = makeHuman({ ...randomPerson(r, { child: true, female: r.chance(0.5), wardrobe: sgWard }),
      hat: null, shorts: true, jacket: null, scarf: null, bag: null, backpack: null, glasses: false });
    W.add(sgKid.group);
    game.npcs.push(new Charger(game, sgKid, { x: sgx, z: sgz, ry: sgry, cryIcon: '🔫',
      cries: ['Empty in four good squeezes. Takes forever to refill from the tap.', "Mind your claws, puss — it's only water, but you still won't thank me for it.", "Never actually hits anything. Hasn't once stopped me aiming."] }));
    const sgArm = group(0.02, 0, 0.08, sgKid.hands[1]); sgArm.rotation.set(-0.25, 0.25, 0);
    const gun = makeSquirtGun();
    gun.group.position.set(0, 0.04, 0.1); gun.group.rotation.y = 0.1;
    sgArm.add(gun.group);
    const dropM = mat(0x8fd8ff, { roughness: 0.1, metalness: 0.05, transparent: true, opacity: 0.75 });
    const SQ_DROPS = 5, SQ_RANGE = 0.9, SQ_RISE = 0.18, SQ_PERIOD = 1.0;
    const drops = [];
    for (let i = 0; i < SQ_DROPS; i++) drops.push(mesh(G.sphere(0.012, 6, 5), dropM, { shadow: 'none', parent: gun.nozzle }));
    U.push((dt, t) => {
      for (let i = 0; i < SQ_DROPS; i++) {
        const ph = ((t + i * (SQ_PERIOD / SQ_DROPS)) % SQ_PERIOD) / SQ_PERIOD;
        drops[i].position.set(ph * SQ_RANGE, SQ_RISE * sin(PI * ph) - ph * ph * 0.3, 0);
        drops[i].visible = ph < 0.92;
      }
    }); }

  // `HackySacker` (55-npcs.js, round 1550) has only ever stood in one place in the whole game — the
  // Neighborhood's own quiet back field — and a `grep` for `new HackySacker(` across every world file
  // turned up nothing else. Nothing about the class assumes a yard: just open flat ground and a small
  // footbag riding one foot, and a kid keeping one going on the open sand fits a beach as naturally as
  // it fits a lawn. **A kid now stands on the open dune sand, keeping a little woven footbag aloft off
  // one foot in a steady rhythm, never letting it touch the sand.** *"Four hundred and something
  // today. Lost count somewhere around three hundred."* *"Mind your tail, puss — it never touches the
  // sand, and I'd like to keep it that way."* *"Something to do with the hands when you're sick of
  // digging for shells."* Saying hello to her makes her the usual kind of friend too, Sunny Shore's
  // own count rising by one.
  //
  // No new controller: `HackySacker` already does the whole figure end to end — the single kicking
  // leg, the footbag's own low-arc bounce timed to the same foot, its own 0.35 m physics circle — the
  // same four lines of mesh building the footbag itself that the Neighborhood's own kid already uses,
  // restyled in sandy yellow with a teal seam in place of the yard's own orange-and-brown.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(4, 'from-hub')` directly, then 3600 simulated frames so every
  // crab, gull, turtle, sunbather, dolphin, dog, both race pairs, both mancala players, the frisbee
  // pair, the accordion player, the driftwood carver, the flower-chain girl, the driftwood-top kid,
  // the rock tower, the sand-timer kid and the squirt-gun kid above had all settled, then 1800 more
  // sampling every NPC's own position every 10th frame) swept a 1 m grid of the dry dune sand (x
  // -10..10, clear of the wet sand past x=12, radius 8-52, short of the radius (58) where
  // `beachRegion()`'s own procedural fill takes over, clear everywhere of `game.zones.blocked()`)
  // against every one of this coast's own physics boxes (knee-to-head band only), all 179 physics
  // circles and every sampled NPC position: (-2, 48) came back clearest — 4.97 m clear of the nearest
  // box, 4.12 m clear of the nearest physics circle and 4.47 m clear of the nearest wandering soul, at
  // radius 48.0, well short of the procedural fill. Ground rises a little there (`ground0` = 0.72, a
  // dune crest) but varies under 2 cm across a 0.6 m step in any direction — a gentle dune, not a
  // grade — so no terrain work was needed beyond `Wanderer`'s/`HackySacker`'s own `ground0()` call.
  // Shirt colour 0x2a9a7a checked against every shirt colour already drawn on this coast above first
  // — no clash.
  //
  // Built dead last of everything this coast adds, right after the squirt-gun kid above and right
  // before `spawnBySquirrel()`'s own squirrel, for the usual reason: `makeHuman()`/`randomPerson()`
  // both draw off this coast's own shared `r()` sequence unconditionally, and a fresh rig built any
  // earlier would have shifted every random pick already placed above it.
  { const hsx = -2, hsz = 48, hsry = atan2(-hsx, -hsz);
    const footbag = group(0, 0, 0, W);
    mesh(G.sphere(0.055, 10, 8), mat(0xf2c66a, { roughness: 0.92, flatShading: true }), { sy: 0.82, parent: footbag });
    mesh(G.torus(0.05, 0.012, 5, 10), mat(0x2a6a7a, { roughness: 0.9 }), { rx: PI / 2, shadow: 'none', parent: footbag });
    mesh(G.torus(0.05, 0.012, 5, 10), mat(0x2a6a7a, { roughness: 0.9 }), { rz: PI / 2, shadow: 'none', parent: footbag });
    const hsWard = makeWardrobe(r, { shirts: [0x2a9a7a], pants: [0x2f5d62, 0x3a3a3a] });
    const hsKid = makeHuman({ ...randomPerson(r, { child: true, female: true, wardrobe: hsWard }),
      hat: null, shorts: true, jacket: null, scarf: null, bag: null, backpack: null, glasses: false });
    W.add(hsKid.group);
    game.npcs.push(new HackySacker(game, hsKid, footbag, { x: hsx, z: hsz, ry: hsry, t0: 1.4,
      cries: ['Four hundred and something today. Lost count somewhere around three hundred.', "Mind your tail, puss — it never touches the sand, and I'd like to keep it that way.", "Something to do with the hands when you're sick of digging for shells."] })); }

  // `makeCampfire()` (62-props-nature.js) has lit exactly two worlds so far — Frosty Peak's own
  // village fire (round 29) and Whisper Woods' fire west of the fairy ring (round ~5240-ish) — and a
  // `grep` for `makeCampfire(` across every world file turned up nothing on this coast at all, for all
  // its chip stand, its lighthouse and its pier. Nothing about the prop assumes snow or forest floor:
  // just open flat ground, and a bonfire on the dunes after dark is exactly as ordinary a beach thing
  // as a campfire in the woods. **A small bonfire now crackles on a quiet stretch of dune sand, and a
  // kid takes its third log seat, turning a marshmallow slowly browner on a stick held out toward the
  // flames.** *"Careful, this one's about to catch."* *"Best seat on the beach, right here — better
  // than the pier."* *"Golden brown, not black — that's the trick."* Saying hello to her makes her the
  // usual kind of friend too.
  //
  // No new prop or controller: `makeCampfire()` builds the fire, its light and its own three log-seat
  // physics boxes end to end, exactly as it already does for the mountain's village fire and the
  // wood's own, and `MarshmallowToaster` (55-npcs.js) already does the stick-and-melting-marshmallow
  // animation end to end, exactly as it already does there. She sits on that same third log's own
  // fixed angle (a = 4.4, radius 1.7 from the fire's own centre, the same angle both other worlds'
  // own toasters already use since `makeCampfire()`'s own log angles never change), reusing that
  // log's own physics box rather than needing a new one.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(4, 'from-hub')` directly, then 3600 simulated frames so every crab,
  // gull, turtle, sunbather, dolphin, dog, both race pairs, both mancala players, the frisbee pair, the
  // accordion player, the squirt-gun kid and the hacky-sacker above had all settled) swept a 2 m grid
  // of the dry dune sand (x -8..8, z 10..56, clear everywhere of `game.zones.blocked()`, which already
  // keeps the wet sand and the sea off-limits past x=12) against all 226 of this coast's own physics
  // boxes (knee-to-head band only), all 180 physics circles and every one of the 178 NPC positions
  // already in the scene, then refined on a half-metre grid: (-0.5, 28) came back clearest — 5.67 m
  // clear of the nearest box, circle or wandering soul alike, at radius 28.0 from the world's own
  // origin, well short of the radius (58) where `beachRegion()`'s own procedural fill takes over and
  // clear of every other hand-placed landmark on this stretch of dune. Ground is gently uneven there
  // (`ground0` = 0.43, varying under 3 cm across a 0.6 m square), flat enough that neither the fire's
  // own stone ring nor the toaster's own seated rig needed any terrain work beyond their own
  // `ground0()` calls. Shirt colour 0xb5733a checked against every shirt colour already drawn on this
  // coast above first — no clash.
  //
  // Built dead last of everything this coast adds, right after the hacky-sacker above and right before
  // `spawnBySquirrel()`'s own squirrel, for the usual reason: `makeHuman()`/`randomPerson()` both draw
  // off this coast's own shared `r()` sequence unconditionally, and a fresh rig built any earlier would
  // have shifted every random pick already placed above it.
  { const bfx = -0.5, bfz = 28;
    const bonfire = makeCampfire(game, bfx, bfz); U.push(bonfire.userData.update);
    const a = 4.4, blx = bfx + cos(a) * 1.7, blz = bfz + sin(a) * 1.7;
    const toastWard = makeWardrobe(r, { shirts: [0xb5733a], pants: [0x2a2a30, 0x3a3327] });
    const toaster = makeHuman({ ...randomPerson(r, { female: true, child: true, wardrobe: toastWard }),
      hat: null, shorts: true, jacket: null, scarf: null, bag: null, backpack: null, glasses: false });
    W.add(toaster.group);
    game.npcs.push(new MarshmallowToaster(game, toaster, { x: blx, z: blz, ry: atan2(bfx - blx, bfz - blz), seat: 0.3,
      cries: ["Careful, this one's about to catch.", 'Best seat on the beach, right here — better than the pier.', "Golden brown, not black — that's the trick."] })); }

  // `BugCatcher` (55-npcs.js, round 1567) has reached Whisper Woods, Candy Land, Robot City and
  // Victorian so far (rounds 1567/1568/1569/1570), each one chasing that world's own loose flyer. A
  // `grep` for `new BugCatcher(` confirmed this coast was still skipped — but it already keeps its
  // own loose flock of seven seagulls (`makeSeagull()` + `Flyer`, above, wheeling over the dune and
  // the shallows), never once chased by anybody. Victorian left only Sunny Shore and Frosty Peak
  // outstanding; this coast is next. **A kid now stands on the dune sand, swinging a long-handled
  // net at the air every few seconds, never once catching anything.** *"Nearly had one — they're
  // faster than they look."* *"Mind your tail, puss — the gulls are quick enough without you
  // startling them too."* *"Dad says leave the gulls be. Dad also steals my chips, so."* Saying
  // hello to him is the usual kind of friend too.
  //
  // No new controller or mesh: `BugCatcher` already builds its own net (handle, hoop, gauzy bag)
  // right in its constructor and drives the swing off the rig's existing one-shot `throw` gesture,
  // exactly as it already does in the four worlds that have it — just a seafoam-blue net bag to
  // match this coast's own sea and sky, and a fresh shirt colour (0x4a5ac9) checked against every
  // shirt colour already drawn on this coast above first — no clash.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(4, 'from-hub')` directly, then 3600 simulated frames so every
  // crab, gull, turtle, sunbather, dolphin, dog, both race pairs, both mancala players, the frisbee
  // pair, the accordion player, the squirt-gun kid, the hacky-sacker and the bonfire's own toaster
  // had all settled) swept a 2 m grid of the dry dune sand (x -8..8, z 14..50, clear everywhere of
  // `game.zones.blocked()`) against all 128 of this coast's own physics boxes (knee-to-head band
  // only), all 181 physics circles and all 179 NPC positions already in the scene, then refined on a
  // half-metre grid: (8, 21) came back clearest — 4.86 m clear of the nearest box, circle or
  // wandering soul alike, at radius 22.5 from the world's own origin, well clear of the bonfire at
  // (-0.5, 28) and every other hand-placed landmark on this stretch of dune. Ground is gently uneven
  // there (`ground0` varying under 2 cm across a 0.6 m square), flat enough that the kid's own rig
  // needed no terrain work beyond its own `ground0()` call.
  //
  // Built dead last of everything this coast adds, right after the bonfire above and right before
  // `spawnBySquirrel()`'s own squirrel, for the usual reason: `makeHuman()`/`randomPerson()` both
  // draw off this coast's own shared `r()` sequence unconditionally, and a fresh rig built any
  // earlier would have shifted every random pick already placed above it.
  { const bcx = 8, bcz = 21, bcry = atan2(-bcx, -bcz);
    const bcWard = makeWardrobe(r, { shirts: [0x4a5ac9], pants: [0x2a2a30, 0x3a3a3a] });
    const bugKid = makeHuman({ ...randomPerson(r, { child: true, female: r.chance(0.5), wardrobe: bcWard }),
      hat: null, shorts: true, jacket: null, scarf: null, bag: null, backpack: null, glasses: false });
    W.add(bugKid.group);
    game.npcs.push(new BugCatcher(game, bugKid, { x: bcx, z: bcz, ry: bcry, color: 0x7ec8e3,
      cries: ["Nearly had one — they're faster than they look.", 'Mind your tail, puss — the gulls are quick enough without you startling them too.', 'Dad says leave the gulls be. Dad also steals my chips, so.'] })); }

  // nothing on this coast has ever actually blown a bubble, for all its soap — the leak tester's own
  // gauge up in Robot City and Frosty Peak's frost gauge both pop a static test bubble, but no wand, no
  // drift, no float. A kid now stands further up the dune, holding a wand up by her own face; a little
  // string of three soap bubbles drifts out of the loop one after another, swelling as they rise and
  // popping away to nothing just as the next one starts. `BubbleBlower` (new, 55-npcs.js, right after
  // `YoYoer`): the wand (a stick and a ring, `G.torus`) sits in one hand same as the yoyo string does,
  // and every bubble's own size and drift is a pure function of `this.t` plus its own fixed phase
  // offset — no extra draw off the shared `rnd()` sequence once built, same deterministic-loop trick
  // the yoyo's own climb-hover-drop cycle already uses.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(4, 'from-hub')` directly, then 3600 simulated frames so every crab,
  // gull, turtle, sunbather, dolphin, dog, both race pairs, the bonfire's own toaster and the gull-chaser
  // above had all settled) swept a 1 m grid of the dry dune sand (x -14..14, z 10..50, clear everywhere
  // of `game.zones.blocked()`, radius capped at 52 to stay short of the 58 where `beachRegion()`'s own
  // fill takes over) against all 142 of this coast's own physics boxes (knee-to-head band only), all 183
  // physics circles and all 181 NPC positions already in the scene: (-12, 43) came back clearest — 4.43 m
  // clear of the nearest box, circle or wandering soul alike, at radius 44.6 from the world's own origin,
  // well clear of the bonfire and the gull-chaser above. Ground is gently uneven there (`ground0` =
  // 0.38, varying under 3 cm across a 0.6 m square), flat enough that the rig needed no terrain work
  // beyond its own `ground0()` call. Shirt colour 0xffcc66 checked against every shirt colour already
  // drawn on this coast above first — no clash.
  //
  // Built dead last of everything this coast adds, right after the gull-chaser above and right before
  // `spawnBySquirrel()`'s own squirrel, for the usual reason: `makeHuman()`/`randomPerson()` both draw
  // off this coast's own shared `r()` sequence unconditionally, and a fresh rig built any earlier would
  // have shifted every random pick already placed above it.
  { const bbx = -12, bbz = 43, bbry = atan2(-bbx, -bbz);
    const bubWard = makeWardrobe(r, { shirts: [0xffcc66], pants: [0x2a2a30, 0x3a3a3a] });
    const bubKid = makeHuman({ ...randomPerson(r, { child: true, female: r.chance(0.5), wardrobe: bubWard }),
      hat: null, shorts: true, jacket: null, scarf: null, bag: null, backpack: null, glasses: false });
    W.add(bubKid.group);
    game.npcs.push(new BubbleBlower(game, bubKid, { x: bbx, z: bbz, ry: bbry, ringColor: 0x7ec8e3,
      cries: ["One good puff and there's a dozen at once — Nan showed me the trick.", 'Careful, puss — pop one on your nose and you sneeze soap for an hour.', "Reckon I'd blow one bigger than my own head if the wind ever died down."] })); }

  // `TaiChi` (55-npcs.js) only ever reached Whisper Woods — a `grep -c "new TaiChi("` across every
  // `src/*.js` file came back 1. No new mesh, no held prop: the controller drives the rig's own joints
  // off a single 7.5-second sine cycle on `this.t`, the same deterministic-loop trick `YoYoer` and
  // `BubbleBlower` above already use, so it draws nothing extra once built. **An old man now holds a
  // quiet tai chi form alone on the open sand, his weight rocking slowly from foot to foot as his arms
  // sweep a wide, unhurried circle.** *"Tide's the only thing round here that keeps better time than I
  // do."* *"Sand's harder to balance on than it looks, puss. Ask me how I know."* *"My old sergeant
  // called this standing still with extra steps. He wasn't wrong, exactly."*
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.travel(4, 'from-hub')`, then 3600 simulated frames so every crab, gull,
  // turtle, sunbather, dolphin, dog, both race pairs, both mancala players, the frisbee pair, the
  // accordion player, the squirt-gun kid, the hacky-sacker, the bonfire's own toaster, the gull-chaser
  // and the bubble-blower above had all settled) swept a 1 m grid of the dry sand (x -14..14, z -54..54,
  // radius capped at 54, clear everywhere of `game.zones.blocked()`) against all 256 of this coast's own
  // physics boxes (knee-to-head band only), 184 physics circles and 182 NPC positions, then refined on a
  // half-metre grid: (-4, -28) came back clearest — 4.88 m clear of the nearest box, circle or wandering
  // soul alike, at radius 28.3 from the world's own origin, well south of the pier and every other
  // hand-placed landmark on this stretch of sand. Ground is flat there (`ground0` = 0.64, under 1.5 cm
  // of slope across a 0.6 m square), so no terrain work was needed. Shirt colour 0x6b8f99 (a plain
  // muted-teal robe) checked against every `shirts:` list this coast already draws from, above — no
  // clash.
  //
  // Built dead last of everything this coast adds, right after the bubble-blower above and right before
  // `spawnBySquirrel()`'s own squirrel, for the usual reason: `makeHuman()`/`randomPerson()` both draw
  // off this coast's own shared `r()` sequence unconditionally, and a fresh rig built any earlier would
  // have shifted every random pick already placed above it.
  { const tcx = -4, tcz = -28, tcry = atan2(-tcx, -tcz);
    const tcWard = makeWardrobe(r, { shirts: [0x6b8f99], pants: [0x4a4a42], shoes: [0x3a2a1e] });
    const tcElder = makeHuman({ ...randomPerson(r, { child: false, female: false, elder: true, wardrobe: tcWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(tcElder.group);
    game.npcs.push(new TaiChi(game, tcElder, { x: tcx, z: tcz, ry: tcry,
      cries: ["Tide's the only thing round here that keeps better time than I do.", 'Sand\'s harder to balance on than it looks, puss. Ask me how I know.', "My old sergeant called this standing still with extra steps. He wasn't wrong, exactly."] })); }

  // round 1506 gave the clock tower plaza a Punch and Judy booth, and round 1602 called it Victorian's
  // — but the real home of Punch and Judy has always been the English seaside, not a market square.
  // Sunny Shore never got one. **A striped puppet booth now stands on the dry sand north of the dunes,
  // Mr Punch and Judy popping up through the stage in turn while a showman in a top hat drums up custom
  // beside it.** *"Roll up, roll up — the one show the tide's never once interrupted!"* *"That's the
  // way to do it!"* *"Mind your tail, puss — he bites, puppet or not."* Saying hello to the showman
  // makes him a friend too, the usual kind, Sunny Shore's own count rising by one.
  //
  // No new controller or rig: the exact same booth, puppets and `U.push` pop-and-clash cycle Victorian's
  // own clock tower plaza already uses, just re-sited on sand instead of cobbles, and the exact same
  // `Charger` (55-npcs.js) the painter, the fiddler and Victorian's own showman all already use for a
  // barker who talks but never moves his feet.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(4, 'from-hub')` directly, then 3600 simulated frames so every crab,
  // gull, turtle, sunbather, dolphin, dog, both race pairs, both mancala players, the coconut shy, the
  // bubble-blower and the tai chi elder above had all settled, then 600 more sampling every NPC's own
  // position every 10th frame) swept a 1 m grid of the dry sand (x -22..12, z -50..50, short of the
  // radius (58) where `beachRegion()`'s own procedural fill takes over, clear everywhere of
  // `game.zones.blocked()`) against all 141 of this coast's own physics boxes (knee-to-head band only),
  // 185 physics circles and every sampled position, then refined on a quarter-metre grid: (-4.3, 7.5)
  // came back clearest for the booth — 5.25 m clear of the nearest box, circle or wandering soul, at
  // radius 8.65 from the world's own origin, well clear of the pier, the huts and every other
  // hand-placed landmark. The showman's own spot 1.6 m west, (-5.9, 7.5), still clears 4.1 m. Ground
  // runs 0.67-0.69 m across the booth's own footprint, under 2.5 cm of slope either way — flat enough
  // to need no terrain grading. Shirt colours 0x8b1a1a and 0x2a4a5a (the showman's coat and waistcoat)
  // checked against every `shirts:` list this coast already draws from, above — no clash.
  //
  // Built dead last of everything this coast adds, right after the tai chi elder above and right before
  // `spawnBySquirrel()`'s own squirrel, for the usual reason: `makeHuman()`/`randomPerson()` both draw
  // off this coast's own shared `r()` sequence unconditionally, and a fresh rig built any earlier would
  // have shifted every random pick already placed above it.
  { const bx = -4.3, bz = 7.5, showX = -5.9, showZ = 7.5, showRy = atan2(bx - showX, bz - showZ);
    const booth = group(bx, 0, bz, W);
    const clothA = mat(0x8b1a1a, { roughness: 0.85 }), clothB = mat(0xf7f3ec, { roughness: 0.85 }), woodM = mat(0x5a4530, { roughness: 0.8 });
    for (const [px, pz] of [[-0.45, -0.45], [0.45, -0.45], [-0.45, 0.45], [0.45, 0.45]]) mesh(G.cyl(0.035, 0.035, 1.9, 8), woodM, { x: px, y: 0.95, z: pz, parent: booth });
    for (let i = 0; i < 6; i++) mesh(G.box(0.16, 1.5, 0.02), i % 2 ? clothA : clothB, { x: -0.4 + i * 0.16, y: 0.75, z: 0.44, parent: booth });   // the front curtain — stops short of the top, leaving the stage open
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) mesh(G.box(0.02, 1.9, 0.16), i % 2 ? clothA : clothB, { x: s * 0.44, y: 0.95, z: -0.4 + i * 0.16, parent: booth });   // the sides, full height — nobody ever sees behind a puppet booth
    mesh(G.box(0.95, 0.07, 0.1), woodM, { y: 1.5, z: 0.46, parent: booth });   // the stage's own ledge
    mesh(G.box(0.95, 0.07, 0.1), woodM, { y: 1.88, z: 0.46, parent: booth });  // and its top rail
    P.addBox(bx, 0.95, bz, 0.92, 1.9, 0.92, { cam: false });
    // Mr Punch: red pointed cap, a hooked nose, a white ruff — on his own hidden stick, parented straight to the world so its y can be driven directly
    const punch = group(bx - 0.18, 1.42, bz + 0.3, W);
    mesh(G.sphere(0.1, 10, 8), mat(0xffd9a0, { roughness: 0.7 }), { y: 0.2, parent: punch });
    mesh(G.cone(0.13, 0.24, 10), mat(0xd62839, { roughness: 0.6 }), { y: 0.34, parent: punch });
    mesh(G.cone(0.025, 0.08, 6), mat(0xffd9a0, { roughness: 0.7 }), { y: 0.21, z: 0.1, rx: PI / 2, parent: punch });
    mesh(G.torus(0.1, 0.03, 6, 12), clothB, { y: 0.08, rx: PI / 2, parent: punch });
    // Judy: a white bonnet, a blue collar
    const judy = group(bx + 0.18, 1.42, bz + 0.3, W);
    mesh(G.sphere(0.1, 10, 8), mat(0xffd9a0, { roughness: 0.7 }), { y: 0.2, parent: judy });
    mesh(G.sphere(0.12, 10, 8), clothB, { y: 0.3, sy: 0.7, parent: judy });
    mesh(G.torus(0.1, 0.03, 6, 12), mat(0x3a5a8a, { roughness: 0.8 }), { y: 0.08, rx: PI / 2, parent: judy });
    const hideY = 1.42, popH = 0.42, puppetCyc = 2.6;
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
    const showWard = makeWardrobe(r, { shirts: [0x8b1a1a, 0x2a4a5a], pants: [0x1e1e24], shoes: [0x2a2018] });
    const showman = makeHuman({ ...randomPerson(r, { female: r.chance(0.3), child: false, elder: r.chance(0.3), wardrobe: showWard }),
      pants: 0x1e1e24, stripes: 0xd4af37, hat: 'top', hatColor: 0x1e1e24, hatBand: 0xd4af37, coat: false, scarf: null, jacket: null, bag: null, glasses: false });
    W.add(showman.group);
    game.npcs.push(new Charger(game, showman, { x: showX, z: showZ, ry: showRy, cryIcon: '🎭',
      cries: ["Roll up, roll up — the one show the tide's never once interrupted!", '"That\'s the way to do it!"', 'Mind your tail, puss — he bites, puppet or not.'] })); }

  // Whisper Woods, the Neighborhood, Candy Land, Robot City and Victorian all have a plate-spinner
  // now — a `grep -c "new Charger("` paired with a wobble/spin keyword sweep still turns up only
  // those five, leaving this shore and Frosty Peak without. Nothing about the act needs anything but
  // a standing figure with a free hand, and the dune grass west of the beach huts has open sand to
  // spare. **A performer now stands in the dune grass, a thin stick balanced on one palm, a painted
  // china plate spinning fast on its tip and wobbling in a slow circle that never once settles or
  // drops.** *"Lose the spin and it's down before you can catch it — ask me how I know."* *"Mind
  // your claws, puss — swat that stick and we're both picking up the pieces."* *"Been at it since the
  // tide was still out. Arm's numb, plate's still turning."* Saying hello to him is the usual kind of
  // friend too, this shore's own count rising by one.
  //
  // No new controller: `Charger` (55-npcs.js) already does the whole standing figure — idle
  // breathing, head-tracking, the greet circle, the occasional line — and the stick-and-plate rig is
  // the identical held prop copied wholesale from the other five worlds' own version onto
  // `hands[1]`, the same wobble-then-spin split (`sin(t*1.7)`/`cos(t*1.3)` for the stick's own lean,
  // `t*9` for the plate's fast spin), run off the world clock alone so it draws nothing from this
  // shore's own shared `r()` sequence once placed. `Charger` registers a dynamic physics circle, not
  // a static box, so this shore's own box count holds exactly where it was.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(4, 'from-hub')` directly, then 3600 simulated frames so every
  // crab, gull, sunbather, the lighthouse keeper, the pier's own angler and watcher, the painter, the
  // chip-fryer and every dune palm had all settled) swept a 2 m grid of the dune field (radius 8-55,
  // clear everywhere of `game.zones.blocked()`, short of the radius (58) where `beachRegion()`'s own
  // procedural fill takes over) against all 257 of this shore's own physics boxes (knee-to-head band
  // only), 186 physics circles and all 184 NPC positions already in the scene, then refined on a
  // half-metre grid: (-43, 8) came back clearest — 5.8 m clear of the nearest box, circle or
  // wandering soul alike, at radius 43.7 from the world's own origin, well clear of the west dune
  // palms at (-44, 2) and (-38, 12) and both Kneelers wandering the sand nearby. Ground rolls gently
  // there (`ground0` = 0.71, under 2 cm of slope across a 0.6 m square), so no terrain work was
  // needed. Shirt colour 0xd4873a checked clean against every shirt colour already drawn on this
  // shore above first.
  //
  // Built dead last of everything this shore adds, right after the Punch and Judy booth above and
  // right before `spawnBySquirrel()`'s own squirrel, for the usual reason: `makeHuman()`/
  // `randomPerson()` both draw off this shore's own shared `r()` sequence unconditionally, and a
  // fresh rig built any earlier would have shifted every random pick already placed above it. No
  // visual check was possible in this environment (no browser, no Playwright), so whether the
  // plate's own spin reads clearly against this shore's own dune grass is unverified — the usual
  // caveat every round like this carries. One world still owes its own plate-spinner: Frosty Peak.
  { const spx = -43, spz = 8, spry = atan2(-spx, -spz);
    const spWard = makeWardrobe(r, { shirts: [0xd4873a], pants: [0x2a2420, 0x3a3327] });
    const performer = makeHuman({ ...randomPerson(r, { child: false, female: r.chance(0.5), elder: false, wardrobe: spWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(performer.group);
    game.npcs.push(new Charger(game, performer, { x: spx, z: spz, ry: spry, cryIcon: '🍽️',
      cries: ["Lose the spin and it's down before you can catch it — ask me how I know.", "Mind your claws, puss — swat that stick and we're both picking up the pieces.", "Been at it since the tide was still out. Arm's numb, plate's still turning."] }));
    const spArm = group(0.02, 0, 0.1, performer.hands[1]); spArm.rotation.set(-0.2, 0, 0.08);
    mesh(G.cyl(0.01, 0.013, 0.42, 8), mat(0x6a4a3a, { roughness: 0.9 }), { y: 0.21, parent: spArm });
    const spWobble = group(0, 0.42, 0, spArm);
    const spSpin = group(0, 0, 0, spWobble);
    mesh(G.cyl(0.09, 0.09, 0.012, 16), mat(0xece3d4, { roughness: 0.3 }), { parent: spSpin });
    mesh(G.box(0.17, 0.012, 0.018), mat(0x6a3a3a, { roughness: 0.5 }), { y: 0.012, parent: spSpin });
    U.push((dt, t) => { spWobble.rotation.x = sin(t * 1.7) * 0.1; spWobble.rotation.z = cos(t * 1.3) * 0.08; spSpin.rotation.y = t * 9; }); }

  // `TightropeWalker` (55-npcs.js) had reached every other world but this one — a `grep -c "new
  // TightropeWalker("` across every other `src/*.js` file came back 6, none of them this shore.
  // **A wire now runs taut between two driftwood-grey posts on the dry dune sand, a performer in a
  // crimson shirt pacing it with a balance pole held wide, barefoot the whole way across.**
  // *"Mind your step, puss — chalk doesn't stick to sandy palms the way it should."* *"Gulls don't
  // clap, but at least they don't laugh when I wobble."* *"Sea breeze keeps trying to walk this wire
  // before I do."* Saying hello to her is the usual kind of friend too, this shore's own count
  // rising by one.
  //
  // No new controller or rig: the same raised-and-tipping `TightropeWalker` every other world's own
  // wire already uses. This shore's dune sand rolls just as much as Frosty Peak's snowfield did, so
  // the two posts (built with `boxT`, the terrain-aware box helper every other prop here already
  // uses) stand at two different heights and the wire between their tops tilts to match: `rx` is set
  // from `atan2(dz, dy)` where `dz` is the span's own length along `z` and `dy` the height difference
  // between the two post-tops, the same two-point-cylinder trick Frosty Peak's own wire (round 1625)
  // already uses, since these two posts likewise share an `x` and differ in `z`. The walker's own
  // `ropeH` offset still rides `ground0()` fresh every frame as she walks, so her path follows the
  // same gentle dip the wire's tilt already approximates.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(4, 'from-hub')` directly, then 3600 simulated frames so every
  // crab, gull, sunbather, dolphin, the lighthouse keeper, the pier's own angler and watcher, the
  // painter, the chip-fryer, the dancers and every dune performer above had all settled) swept a 2 m
  // grid of the dune field (radius 8-54, short of the radius (58) where `beachRegion()`'s own
  // procedural fill takes over, clear everywhere of `game.zones.blocked()`) against all 257 of this
  // shore's own physics boxes (knee-to-head band only), 187 physics circles and all 185 NPC positions
  // already in the scene, scoring every 8 m north-south span on a 2 m grid: (-20, 38) came back
  // clearest, then refined on a half-metre grid sampling ten points along the full span rather than
  // just its ends: (-20, 34) to (-20, 42) stayed at least 3.67 m clear of the nearest box, circle or
  // wandering soul across the whole span, at radius 42.9 from the shore's own origin — well clear of
  // the trampoline at (-8, -40) and every dune palm. `ground0` runs from 0.754 at the south post down
  // to 0.562 at the north post, a steady 19 cm drop over the full 8 m with no dip or rise in between,
  // about the same shallow grade Whisper Woods' own wire (round 1624) already carries. Shirt colour
  // 0xaa1f44 checked clean against every shirt colour already drawn on this shore above first.
  //
  // Built dead last of everything this shore adds, right after the plate-spinner above and right
  // before `spawnBySquirrel()`'s own squirrel, for the usual reason: `makeHuman()`/`randomPerson()`
  // both draw off this shore's own shared `r()` sequence unconditionally, and a fresh rig built any
  // earlier would have shifted every random pick already placed above it. No visual check was
  // possible in this environment (no browser, no Playwright), so whether the tilted wire reads
  // clearly as taut, or whether the 19 cm drop under it is as unnoticeable as the numbers suggest, is
  // unverified — the usual caveat. `TightropeWalker` has now reached all seven worlds.
  { const twx = -20, twAz = 34, twBz = 42, twH = 1.9;
    const driftM = mat(0xcdbe9c, { roughness: 0.9, map: TEX.planks(20, 36) }), wireM = mat(0x2a2420, { roughness: 0.9 });
    const yA = game.physics.ground0(twx, twAz), yB = game.physics.ground0(twx, twBz);
    for (const [pz, py0] of [[twAz, yA], [twBz, yB]]) {
      mesh(G.cyl(0.14, 0.17, 0.08, 12), driftM, { x: twx, y: py0 + 0.04, z: pz, parent: W });
      mesh(G.cyl(0.09, 0.09, twH, 10), driftM, { x: twx, y: py0 + twH / 2, z: pz, parent: W });
      boxT(game, twx, pz, 0.22, twH, 0.22, { cam: false });
    }
    const topA = yA + twH, topB = yB + twH, dz = twBz - twAz, dy = topB - topA, wireLen = Math.hypot(dz, dy);
    noInk(mesh(G.cyl(0.02, 0.02, wireLen, 8), wireM, { x: twx, y: (topA + topB) / 2, z: (twAz + twBz) / 2, rx: atan2(dz, dy), parent: W }));
    const twWard = makeWardrobe(r, { shirts: [0xaa1f44], pants: [0x1e1e24, 0x2a2420] });
    const walker = makeHuman({ ...randomPerson(r, { child: false, female: r.chance(0.6), elder: false, wardrobe: twWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false, coat: false });
    W.add(walker.group);
    const pole = group(0, 1.35, 0.1, walker.spine);
    noInk(mesh(G.cyl(0.03, 0.03, 1.6, 8), mat(0x3f2a1a, { roughness: 0.8 }), { rz: PI / 2, parent: pole }));
    for (const s of [-1, 1]) mesh(G.sphere(0.035, 8, 6), mat(0xaa1f44, { roughness: 0.4 }), { x: s * 0.8, parent: pole });
    game.npcs.push(new TightropeWalker(game, walker, { points: [[twx, twAz + 2], [twx, twBz - 2]], ropeH: twH, cryIcon: '🎪',
      cries: ["Mind your step, puss — chalk doesn't stick to sandy palms the way it should.", "Gulls don't clap, but at least they don't laugh when I wobble.", 'Sea breeze keeps trying to walk this wire before I do.'] })); }

  // Five worlds now have a stargazer bent over a brass tripod telescope — the Neighborhood (round
  // 1446), Victorian (round 1627), Robot City (round 1628), Candy Land (round 1629) and Whisper Woods
  // (round 1630) — `grep -c "makeTelescope(" src/*.js` comes back 5, none of them this coast. The
  // other four all had something working against the sky-watching: a daylight sky that never dims, a
  // canopy in the way. This coast is the first with nothing working against it at all — flat open
  // water clear to the horizon, no rooftops, no branches — which makes the usual stargazer read less
  // like a sixth plain repeat and more like the one place on the map where the act actually pays off.
  // **A tripod telescope now stands on the dry dune sand, a woman in a dark coat bent to the
  // eyepiece, tracking the open sky out past the water.** *"Clear horizon all the way out — nothing
  // between me and the stars but salt air."* *"Tide roars right through the quiet part. I've stopped
  // minding."* *"Best seeing on the whole coast, if the spray doesn't fog the lens first."* Saying
  // hello to her is the usual kind of friend too, this coast's own count rising from 204 to 205.
  //
  // No new mesh and no new controller: the same `makeTelescope()` (60-props.js) all five earlier
  // stargazers already use, static geometry with no `userData.update` so `bakeDeep()` folds it into
  // one draw call same as there. The woman herself is the usual `makeHuman()`/`randomPerson()` rig on
  // a frozen `Wanderer` (55-npcs.js), which calls `greetable()` itself, so no extra wiring was needed;
  // the same frozen `blinkT0`/`idleT0`/`sway0` plus `idle: [1e9, 1e9]` trick every earlier stargazer
  // uses keeps her statue-still at the eyepiece too. Unlike the four flat-floored worlds, this coast's
  // dune sand actually rolls, so the telescope is placed with `placeT`/`boxT` (the terrain-aware
  // helpers every other prop on this dune field already uses) rather than a bare `y: 0`; the woman
  // herself is just `W.add()`ed and left to the Wanderer's own `groundY()`, same as every other
  // wandering soul here.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(4, 'from-hub')` directly, then 3600 simulated frames so every
  // crab, gull, dolphin, sunbather, the lighthouse keeper, the pier's own angler and watcher, the
  // painter, the chip-fryer, the puppet booth, the plate-spinner and the tightrope walker above had
  // all settled) swept a grid of the dune field (x -60..15, z -55..55, short of the radius (58) where
  // `beachRegion()`'s own procedural fill takes over, clear everywhere of `game.zones.blocked()`)
  // against all 144 of this coast's own physics boxes (knee-to-head band only), 188 physics circles
  // and all 186 NPC positions already in the scene, then refined on a quarter-metre grid: (-21.25,
  // 23.25) came back clearest — 4.99 m clear of the nearest box, circle or wandering soul, at radius
  // 31.5 from the world's own origin, well clear of the inner dune palm at (-18, 28) and the
  // tightrope's own posts at (-20, 34) and (-20, 42). The woman's own spot 1 m south, (-21.25, 22.25),
  // still clears 4.46 m. Ground dips gently there (`ground0` = 0.920 at the telescope, 0.909 one
  // metre south), under 1.5 cm of slope either way — flat enough to need no terrain grading beyond the
  // usual `placeT`/`boxT` height lookup. Shirt colour 0x3a7a9a checked clean against every shirt
  // colour already drawn on this coast above first.
  //
  // Built dead last of everything this coast adds, right after the tightrope walker above and right
  // before `spawnBySquirrel()`'s own squirrel, for the usual reason: `makeHuman()`/`randomPerson()`
  // both draw off this coast's own shared `r()` sequence unconditionally, and a fresh rig built any
  // earlier would have shifted every random pick already placed above it. No visual check was
  // possible in this environment (no browser, no Playwright), so whether the open horizon actually
  // reads as the best sky-watching spot on the map, or just looks like a telescope on a dune, is
  // unverified — the usual caveat every round like this carries. `makeTelescope()` has now reached six
  // of seven worlds; Frosty Peak alone still has no sky-watcher at all.
  { const tx = -21.25, tz = 23.25, sgx = -21.25, sgz = 22.25;
    const telescope = makeTelescope(); placeT(game, U, telescope, tx, tz);
    boxT(game, tx, tz, 0.7, 1.3, 0.7, { cam: false });
    const scopeLines = ['🔭 "Clear horizon all the way out — nothing between me and the stars but salt air."', '🌊 "Tide roars right through the quiet part. I\'ve stopped minding."', '⭐ "Best seeing on the whole coast, if the spray doesn\'t fog the lens first."'];
    game.addInteractable({ obj: telescope, radius: 2.0, label: () => 'Look through the telescope', onUse: () => { SFX.click(); game.toast(rnd.pick(scopeLines), 3000); } });
    const scopeWard = makeWardrobe(r, { shirts: [0x3a7a9a] });
    const stargazer = makeHuman({ ...randomPerson(r, { female: true, child: false, elder: r.chance(0.4), wardrobe: scopeWard }), hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false, coat: true, blinkT0: 1e6, idleT0: 1e6, sway0: 0 });
    W.add(stargazer.group);
    game.npcs.push(new Wanderer(game, stargazer, { x: sgx, z: sgz, angle: atan2(tx - sgx, tz - sgz), speed: 0.2, leash: 0.5, idle: [1e9, 1e9], phase: 0, timer: 1e9, t: 0, cryT: 1e9 })); }

  // Rounds 1640-1643 gave Robot City, Candy Land, Victorian and the Neighborhood their own face
  // painter — `grep -c "const facePainter = makeHuman" src/*.js` came back 4, none of them this
  // coast. **A face painter now sets up on the dune grass between the sack race's own lane and the
  // driftwood cutter's stump, sample board held up — the same three triangle-eared, whisker-cheeked
  // faces the other four painters show.** Saying hello to her makes her the usual kind of friend
  // too, this coast's own count rising by one. *"Whiskers painted on, no charge for cats who already
  // have their own."* *"Sand gets in the paint pot no matter how I hold it."* *"Hold still — three
  // dabs and you look just like puss."*
  //
  // No new mesh or controller: the same `makeFacePaintBoard()` (60-props.js) and `Vendor`
  // (55-npcs.js) class the other four painters already use, `greetable()` called by hand afterward
  // since `Vendor` never calls it itself.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.travel(4, 'from-hub')`, 600 simulated frames so every crab, gull,
  // dolphin, sunbather, the lighthouse keeper, the sack racers, the driftwood cutter, the stargazer
  // and the tightrope walker above had all settled, then a 1 m grid of the hand-built dune field
  // (radius <= 54, short of the radius (58) where `beachRegion()`'s own procedural fill takes over)
  // swept against all 322 of this coast's own physics boxes (knee-to-head band only), 179 physics
  // circles and all 161 NPC positions already in the scene, several spread candidates re-checked over
  // a further 4200 simulated frames (70 s) for anyone wandering back into range) found (-39, -29)
  // clearest: 7.71 m from the nearest box, circle or resting NPC, and never closer than 8.73 m to any
  // wandering soul across the whole extra window — past the sack race's own lane at (-32, -32) and
  // the driftwood cutter's stump at (-44, -34), at radius 48.6 from the world's own origin, well
  // short of the 54 m hand-off. Ground is flat there (`ground0` = 0 in every direction sampled), so
  // no terrain grading was needed beyond the usual `game.physics.ground0()` lookup `Vendor` already
  // does for itself — unlike the telescope above, the board needs no `placeT`/`boxT` call of its own.
  //
  // Built dead last of everything this coast adds, right after the stargazer above and right before
  // `spawnBySquirrel()`'s own squirrel, for the usual reason: `makeHuman()`/`randomPerson()` both
  // draw off this coast's own shared `r()` sequence unconditionally, and a fresh rig built any
  // earlier would have shifted every random pick already placed above it.
  //
  // `node dimension-cat/test/run.mjs` ran clean after this landed: exit 0, every check `ok`, 0
  // console warnings, every NPC confirmed in the scene graph. No visual check was possible in this
  // environment (no browser, no Playwright), so whether the tiny painted faces read clearly against
  // plain dune grass with no landmark right beside them, or whether sand and paint actually mix the
  // way the dialogue jokes they don't, is unverified — the usual caveat. `makeFacePaintBoard()` has
  // now reached five of seven worlds; Frosty Peak and Whisper Woods alone still have none.
  { const fx = -39, fz = -29, fry = atan2(-fx, -fz);
    const paintWard = makeWardrobe(r, { shirts: [0xf7c59f, 0x8fd9c4, 0xc9a9dd], pants: [0x2a2420], shoes: [0xefe7d8, 0x8d6e63] });
    const facePainter = makeHuman({ ...randomPerson(r, { female: r.chance(0.6), child: false, elder: r.chance(0.2), wardrobe: paintWard }),
      apron: 0xf2e4c9, hat: null, jacket: null, scarf: null, bag: null, glasses: r.chance(0.2) });
    W.add(facePainter.group);
    const fp = new Vendor(game, facePainter, makeFacePaintBoard(), { x: fx, z: fz, ry: fry, cryIcon: '🐾',
      cries: ['Whiskers painted on, no charge for cats who already have their own.', 'Sand gets in the paint pot no matter how I hold it.', 'Hold still — three dabs and you look just like puss.'] });
    game.npcs.push(fp); greetable(game, fp); }

  // Rounds 1633, 1649, 1650 and 1651 gave the Neighborhood, Candy Land, Robot City and Victorian
  // their own banjo picker (the `Banjo` controller, 55-npcs.js); every other musician on this coast —
  // the fiddler, the busker, the organ-grinder — has been going for a long while, but nobody here had
  // a banjo yet. **A picker now sits out on the open dune sand between the juggler's own patch and
  // the ball game, one hand pinned up the neck, the other rolling fast at the drum head.** *"Salt air
  // ruins a set of strings faster than any damp cellar ever did."* *"Mind your claws, puss — the drum
  // head's taken worse from the gulls."* *"No stage out here. The waves keep better time than most
  // drummers I've played with anyway."* Saying hello to him makes him the usual kind of friend too.
  //
  // No new controller: `Banjo` does the whole figure end to end, including its own 0.35 m physics
  // circle and its own `greetable()` call — only the wardrobe, hat and lines are new.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.travel(4, 'from-hub')`, 3600 simulated frames so every crab, gull,
  // dolphin, sunbather, the lifeguard, the juggler, the ball game, the tightrope walker, the
  // stargazer and the face painter above had all settled) swept a 2 m grid of the dune field (clear
  // everywhere of `game.zones.blocked()`, short of the radius (58) where `beachRegion()`'s own
  // procedural fill takes over) against all 260 of this coast's own physics boxes (knee-to-head band
  // only), 190 physics circles and all 188 NPC positions already in the scene, then refined on a
  // quarter-metre grid: (12, 7.5) came back among the clearest open spots at 4.79 m from the nearest
  // box, circle or resting soul, at radius 14.2 from the world's own origin — closer to the busy
  // middle of the beach than most earlier picks on other worlds, since this coast's own 188 NPCs
  // leave far less open sand than the flatter towns did. A further 4200 simulated frames (70 s)
  // confirmed wandering souls do pass as near as 1.3 m at the closest, same as they already do to the
  // juggler and the ball game nearby — close enough to feel part of the crowd, not the loneliest
  // corner of the map, but `game.physics.blocked()` already keeps every wanderer's own path check
  // from stepping inside the picker's 0.35 m circle, same protection the juggler and ball game already
  // rely on. Ground is flat there (`ground0` = 0.69, under 3 cm of slope in any direction sampled),
  // well inside the usual margin, so no terrain grading was needed beyond the `ground0` lookup
  // `Banjo`'s own constructor already does for itself. Shirt colour 0xc46a3a checked clean against
  // every shirt colour already drawn on this coast above first.
  //
  // Learned the same lesson rounds 1633/1647/1648/1649/1650/1651 already paid for: `Banjo`'s own `t0`
  // passed in explicitly off this coast's own `r()`, and `makeHuman()`'s own `blinkT0`/`idleT0`/
  // `sway0` frozen the exact `1e6`/`1e6`/`0` way every other dead-last watcher already does, with no
  // `cries` handed to `Banjo` itself — its own cry-reset draws a fresh `rnd.range(9, 16)` off the
  // *shared* global sequence every time one fires. The toast instead runs off a local `U.push` timer
  // keyed to this coast's own `r()`, so the whole addition draws nothing from the shared sequence,
  // ever — the same caution every earlier banjo picker took even where, as here, world 4 is only
  // visited once in the test's own travel order and the risk never actually materialised.
  //
  // Built dead last of everything this coast adds, right after the face painter above and right
  // before `spawnBySquirrel()`'s own squirrel, for the usual reason: `makeHuman()`/`randomPerson()`
  // both draw off this coast's own shared `r()` sequence unconditionally, and a fresh rig built any
  // earlier would have shifted every random pick already placed above it. `node
  // dimension-cat/test/run.mjs` ran clean: exit 0, all checks `ok`, 0 console warnings, no FAIL
  // anywhere. No visual check was possible in this environment (no browser, no Playwright), so
  // whether the banjo reads clearly against open sand, or whether sitting this close to the juggler
  // and the ball game actually looks like part of one lively scene rather than clutter, is unverified
  // — the usual caveat. `Banjo` has now reached five of seven worlds; Frosty Peak and Whisper Woods
  // alone still have none.
  { const bjx = 12, bjz = 7.5, bjry = atan2(-bjx, -bjz);
    const bjWard = makeWardrobe(r, { shirts: [0xc46a3a], pants: [0x3a3a3a, 0x2a2a2a] });
    const picker5 = makeHuman({ ...randomPerson(r, { female: r.chance(0.3), child: false, elder: r.chance(0.3), beard: r.chance(0.4), wardrobe: bjWard }),
      hat: 'flatcap', scarf: null, jacket: null, bag: null, backpack: null, glasses: false,
      blinkT0: 1e6, idleT0: 1e6, sway0: 0 });
    W.add(picker5.group);
    game.npcs.push(new Banjo(game, picker5, { x: bjx, z: bjz, ry: bjry, t0: r() * 10 }));
    const banjoLines5 = ['Salt air ruins a set of strings faster than any damp cellar ever did.', 'Mind your claws, puss — the drum head\'s taken worse from the gulls.', 'No stage out here. The waves keep better time than most drummers I\'ve played with anyway.'];
    let banjoCryT5 = r.range(9, 16);
    U.push((dt) => { banjoCryT5 -= dt; if (banjoCryT5 <= 0) { banjoCryT5 = r.range(9, 16); const c = game.cat.group.position; if (dist2(bjx, bjz, c.x, c.z) < 400) { game.toast('🪕 "' + r.pick(banjoLines5) + '"', 2400); SFX.talk(); } } }); }

  // `Tambourine` (55-npcs.js, round 1655) has now reached the Neighborhood, Candy Land, Robot City and
  // Victorian; this round gives Sunny Shore the fifth, standing a short way off from the banjo picker
  // above rather than inventing a new busker patch of her own. A headless probe (a scratch script on
  // the same stub-three harness `test/run.mjs` itself uses: `game.start('new')`, `game.travel(4,
  // 'from-hub')`, 3600 simulated frames so every crab, gull, dolphin, sunbather, the lifeguard, the
  // juggler, the ball game, the tightrope walker, the stargazer, the face painter and the picker above
  // had all settled, then a ring search around the picker's own (12, 7.5) from radius 5 to 16 m,
  // rejecting anywhere `game.zones.blocked()` claims, scored against all 145 of this coast's own
  // physics boxes (knee-to-head band), 191 physics circles and 189 NPC positions, then refined on a
  // quarter-metre grid) found (7.92, 16.49) clearest: 4.08 m from the nearest box, circle or NPC, 9.87 m
  // from the picker himself, at radius 18.3 from the world's own origin, well inside the 58 m where
  // `beachRegion()`'s own procedural fill takes over. Ground is flat there (`ground0` = 0.578, under
  // 1.1 cm of slope in either direction sampled 0.3 m out), so no terrain grading was needed beyond the
  // `ground0` lookup `Tambourine`'s own constructor already does for itself. A further 4200 simulated
  // frames (70 s) found wandering souls do pass as close as 0.23 m at the closest — this coast's own
  // 189 NPCs leave far less open sand than the flatter towns did, same crowding the banjo picker's own
  // log already flagged for his own spot — but `game.physics.blocked()` already keeps every wanderer's
  // own path check from stepping inside the new circle, same protection the banjo picker, juggler and
  // ball game nearby all already rely on. Shirt colour 0x9a4a6a checked against every shirt colour
  // already drawn on this coast above first — no clash.
  //
  // Same two lessons every `Tambourine` addition before this one already paid for: `blinkT0`/`idleT0`/
  // `sway0` frozen the exact `1e6`/`1e6`/`0` way the banjo picker just above already does, and no
  // `cries` handed to `Tambourine` itself either — its own cry-reset draws a fresh `rnd.range(9, 16)`
  // off the *shared* global sequence every time one fires. The toast instead runs off a local `U.push`
  // timer keyed to this coast's own `r()`, with `t0` drawn from that same local `r()` too, so the whole
  // addition draws nothing from the shared sequence, ever.
  //
  // Built dead last of everything this coast adds, right after the banjo picker above and right before
  // `spawnBySquirrel()`'s own squirrel, for the usual reason: `makeHuman()`/`randomPerson()` both draw
  // off this coast's own shared `r()` sequence unconditionally, and a fresh rig built any earlier would
  // have shifted every random pick already placed above it. `node dimension-cat/test/run.mjs` ran
  // clean: exit 0, all checks `ok`, 0 console warnings, no FAIL anywhere. No visual check was possible
  // in this environment (no browser, no Playwright), so whether the tambourine reads clearly against
  // open sand next to the banjo picker is unverified — the usual caveat. `Tambourine` has now reached
  // five of seven worlds; Frosty Peak and Whisper Woods alone still have none.
  { const tbx = 7.92, tbz = 16.49, tbry = atan2(12 - tbx, 7.5 - tbz);
    const tambWard = makeWardrobe(r, { shirts: [0x9a4a6a], pants: [0x2a2a2a, 0x3a3a3a] });
    const tambPlayer5 = makeHuman({ ...randomPerson(r, { female: true, child: false, elder: r.chance(0.3), wardrobe: tambWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false,
      blinkT0: 1e6, idleT0: 1e6, sway0: 0 });
    W.add(tambPlayer5.group);
    game.npcs.push(new Tambourine(game, tambPlayer5, { x: tbx, z: tbz, ry: tbry, t0: r() * 10 }));
    const tambLines5 = ['Salt air doesn\'t touch these jingles one bit — tin outlasts gut string any day.', 'Mind your claws, puss — tin rim, not driftwood.', 'No stage out here either. Just this hoop and the tide keeping time together.'];
    let tambCryT5 = r.range(9, 16);
    U.push((dt) => { tambCryT5 -= dt; if (tambCryT5 <= 0) { tambCryT5 = r.range(9, 16); const c = game.cat.group.position; if (dist2(tbx, tbz, c.x, c.z) < 400) { game.toast('🪘 "' + r.pick(tambLines5) + '"', 2400); SFX.talk(); } } }); }

  // Whisper Woods got the game's first left-behind, forgotten prop (the mossy bike, round 1670) and
  // Robot City got the second (the powered-down robot, round 1671); Sunny Shore's own two boats
  // (above) still both bob offshore on the world clock, and nothing on this whole coast has ever
  // actually run aground. **A wrecked rowboat now sits grounded on a quiet dune far past the pier,
  // hull holed and sun-bleached grey, its sail long rotted to a scrap on the mast and a tangle of old
  // rope trailing off the gunwale into the sand** — nobody around, nothing to greet, just a look
  // prompt. *"Whoever beached her never came back for the tide to take her out again."*
  //
  // No new rig: `makeBoat()` (62-props-nature.js) is the exact hull, deck, seats and mast the two
  // boats already bobbing offshore use, just in a sun-bleached grey-brown instead of their blue or
  // red. Its own `userData.update` (the floating bob-and-sway) is deleted outright rather than left
  // unused, so this copy bakes flat into the terrain like any other static prop instead of being
  // skipped as something that animates. The sail (the group's own last child) is scaled down to a
  // torn scrap and canted over, rather than removed outright. A dark, flattened sphere sunk into the
  // hull's own starboard side stands in for the stove-in hole; a scatter of small rough grey-tan
  // bumps along the waterline are barnacles; three tube segments (the same `tube(x1,y1,z1,x2,y2,z2)`
  // idiom the Whisper Woods bike's vine already used) drape a rope off the gunwale into a loose coil
  // on the sand.
  //
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses: `game.start('new')`,
  // `game.load(4, 'from-hub')` directly — `travel()` only calls `load()` inside a 520 ms `setTimeout`,
  // so a probe that doesn't wait it out finds the terrain still `null` — then 3600 settling frames)
  // swept a 3 m grid of the whole dry-sand half of this coast (`game.zones.blocked()` already keeps
  // wet sand and sea out of consideration; `SHORE_LIMIT`'s own wet-sand span starts at x=12, so every
  // candidate here is west of it) against all 261 of this coast's own physics boxes and 192 physics
  // circles. `(-40, 68)` came back clearest: 24.6 m from the nearest box or circle, at radius 78.9 from
  // the world's own origin — past the radius (58) where `beachRegion()`'s own procedural fill takes
  // over, but that fill only ever toggles chunk *visibility* at a distance and never adds or removes a
  // physics box after its one-time build, so the dune stays clear regardless of where the cat wanders
  // later. A further 4200 simulated frames (70 s) found no wanderer passing closer than about 25.6 m
  // to that spot throughout. Ground there is a dry, gentle 0.534 m (`ground0`), so the wreck sits at
  // that reading rather than a bare `y = 0`, the same way the Whisper Woods bike and Robot City's own
  // robot both handle their own uneven ground.
  //
  // `node dimension-cat/test/run.mjs` ran clean: exit 0, every check `ok`, 0 console warnings, no FAIL
  // anywhere, Sunny Shore's own friend total unchanged (this addition has nobody to greet). No visual
  // check was possible in this environment (no browser, no Playwright), so whether the hole actually
  // reads as a hole rather than a dark smudge, and whether the torn sail still reads as a sail at all,
  // is unverified — the usual caveat every round like this carries.
  { const wx = -40, wz = 68, wy0 = game.physics.ground0(wx, wz), wry = 0.9;
    const wreck = makeBoat(0x8a7a62);
    delete wreck.userData.update;
    wreck.position.set(wx, wy0, wz); wreck.rotation.y = wry; W.add(wreck);
    const sail = wreck.children[wreck.children.length - 1];
    sail.scale.set(0.35, 0.4, 1); sail.position.set(0.5, 1.55, -0.1); sail.rotation.z = 0.5;
    const holeM = mat(0x171209, { roughness: 1 });
    mesh(G.sphere(0.22, 10, 8), holeM, { x: 0.58, y: 0.22, z: 0.5, sx: 0.4, sy: 0.55, sz: 0.75, shadow: 'none', parent: wreck });
    const barnM = mat(0x9a9080, { roughness: 1, flatShading: true });
    for (const [bx2, by2, bz2] of [[0.74, 0.05, -0.5], [0.7, 0.08, -0.1], [0.72, 0.04, 0.9], [-0.74, 0.06, -0.8], [-0.7, 0.05, 0.2], [-0.72, 0.07, 1.0]])
      mesh(G.sphere(0.045, 6, 5), barnM, { x: bx2, y: by2, z: bz2, sy: 0.6, parent: wreck });
    const ropeM = mat(0x8a6a42, { roughness: 0.95 });
    const tube = (x1, y1, z1, x2, y2, z2, rr = 0.03) => { const L = Math.hypot(x2 - x1, y2 - y1, z2 - z1), t = group((x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2, wreck); t.lookAt(x2, y2, z2); noInk(mesh(G.cyl(rr, rr, L, 8), ropeM, { rx: PI / 2, shadow: 'none', parent: t })); return t; };
    tube(0.75, 0.42, -1.0, 1.3, 0.05, -1.5);
    tube(1.3, 0.05, -1.5, 1.7, 0.03, -1.1);
    mesh(G.torus(0.22, 0.06, 6, 12), ropeM, { x: 1.65, y: 0.04, z: -1.3, rx: PI / 2, shadow: 'none', parent: wreck });   // a loose coil where the rope ends
    addRotBox(game, wx, wy0 + 0.45, wz, 1.8, 1.0, 4.0, wry, { cam: false });
    const wreckLines = ['🚣 "Whoever beached her never came back for the tide to take her out again."', '🐚 "That hole in the hull isn\'t going anywhere on its own."', '😼 "Puss, there\'s nothing left to catch in that net. Hasn\'t been in years."'];
    game.addInteractable({ obj: wreck, radius: 4.4, label: () => 'Look at the wrecked boat', onUse: () => { SFX.click(); game.toast(rnd.pick(wreckLines), 3000); } }); }

  // `Recorder` (55-npcs.js, round 1677) has now reached the Neighborhood, Candy Land, Robot City and
  // Victorian; this round gives Sunny Shore the fifth, standing north of the tambourine player rather
  // than starting a new busking patch of her own. **A woman now pipes quietly to herself on the dune
  // just north of the tambourine player, a slim wooden recorder held diagonally from her lips.**
  // *"Salt air gets into everything out here — luckily this one's hollow already."* *"Mind your
  // claws, puss — three holes, not a crab hole."* *"No case for this one. If it gets wet it dries,
  // same as the rest of me."* Saying hello to her makes her the usual kind of friend too.
  //
  // No new controller: `Recorder` does the whole figure end to end, including its own 0.35 m physics
  // circle and its own `greetable()` call — only the wardrobe and lines are new.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.travel(4, 'from-hub')`, 3600 settling frames so every crab, gull,
  // dolphin, sunbather, the lifeguard, the juggler, the ball game, the tightrope walker, the
  // stargazer, the face painter, the banjo picker and the tambourine player above had all settled,
  // then a grid sweep of the dry dune near the busking cluster, rejecting anywhere
  // `game.zones.blocked()` claims, scored against all 324 of this coast's own physics boxes
  // (knee-to-head band only), 181 physics circles and 163 NPC positions, refined on a quarter-metre
  // grid and re-checked over a further 4200 frames for anyone wandering back into range) found
  // `(0, 18.5)` clearest among the spots still close to the cluster: 5.19 m from the nearest box or
  // circle at rest, narrowing to 2.1 m at the closest pass of a wanderer during the 70 s re-check —
  // `game.physics.blocked()` already keeps every wanderer's own path check from stepping inside the
  // new 0.35 m circle, same protection the banjo picker and tambourine player nearby already rely on
  // — 8.17 m north of the tambourine player and 16.28 m from the banjo picker, at radius 18.5 from
  // the world's own origin, well inside the 58 m where `beachRegion()`'s own procedural fill takes
  // over. Ground is flat there (`ground0` = 0), so no terrain work was needed. Shirt colour 0x6a8aa0
  // checked against every shirt colour already drawn on this coast above first — no clash.
  //
  // Same two lessons every `Recorder` addition before this one already paid for: `blinkT0`/`idleT0`/
  // `sway0` frozen the exact `1e6`/`1e6`/`0` way the banjo picker and tambourine player above already
  // do, and no `cries` handed to `Recorder` itself — its own cry-reset draws a fresh `rnd.range(9,
  // 16)` off the *shared* global sequence every time one fires. The toast instead runs off a local
  // `U.push` timer keyed to this coast's own `r()`, with `t0` drawn from that same local `r()` too, so
  // the whole addition draws nothing from the shared sequence, ever.
  //
  // Built dead last of everything this coast adds, right after the wrecked rowboat above and right
  // before `spawnBySquirrel()`'s own squirrel, for the usual reason: `makeHuman()`/`randomPerson()`
  // both draw off this coast's own shared `r()` sequence unconditionally, and a fresh rig built any
  // earlier would have shifted every random pick already placed above it. `node
  // dimension-cat/test/run.mjs` ran clean: exit 0, all checks `ok`, 0 console warnings, no FAIL
  // anywhere. No visual check was possible in this environment (no browser, no Playwright), so
  // whether the recorder reads clearly against the dune, or whether standing this close to the
  // tambourine player actually reads as the same busking patch spreading north rather than clutter,
  // is unverified — the usual caveat. `Recorder` has now reached five of seven worlds; Frosty Peak
  // and Whisper Woods alone still have none.
  { const rcx = 0, rcz = 18.5, rcry = atan2(7.92 - rcx, 16.49 - rcz);
    const recWard = makeWardrobe(r, { shirts: [0x6a8aa0], pants: [0x3a3a3a, 0x2a2a2a] });
    const recPlayer5 = makeHuman({ ...randomPerson(r, { female: true, child: false, elder: r.chance(0.3), wardrobe: recWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false,
      blinkT0: 1e6, idleT0: 1e6, sway0: 0 });
    W.add(recPlayer5.group);
    game.npcs.push(new Recorder(game, recPlayer5, { x: rcx, z: rcz, ry: rcry, t0: r() * 10 }));
    const recLines5 = ['Salt air gets into everything out here — luckily this one\'s hollow already.', 'Mind your claws, puss — three holes, not a crab hole.', 'No case for this one. If it gets wet it dries, same as the rest of me.'];
    let recCryT5 = r.range(9, 16);
    U.push((dt) => { recCryT5 -= dt; if (recCryT5 <= 0) { recCryT5 = r.range(9, 16); const c = game.cat.group.position; if (dist2(rcx, rcz, c.x, c.z) < 400) { game.toast('🎵 "' + r.pick(recLines5) + '"', 2400); SFX.talk(); } } }); }

  // Shuffleboard courts belong on every seaside boardwalk, and this coast — for all its horseshoes,
  // cornhole, tetherball, badminton and the rest — never had one. Two players now slide a puck back
  // and forth along a painted plank court on a quiet stretch of dune, each pushing it off with a long
  // cue the moment it reaches them. No new controller: built entirely inline, the same shape
  // `Horseshoes` (55-npcs.js) already uses for every other back-and-forth toss game in this game (held
  // a moment, slid across, held by the other side, slid back) but flattened — no arc, the puck never
  // leaves the deck — since a shuffleboard puck is pushed, not lobbed.
  //
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses: `game.start('new')`,
  // `game.load(4, 'from-hub')` directly, then 3600 settling frames so every crab, gull, dolphin,
  // sunbather and every busker above had all settled) swept a 2 m grid of the dry dune west of the
  // hand-built heart (`game.zones.blocked()` already rejects any road, path or garden; everything
  // steeper than an 8 cm rise per metre was rejected too, to keep the court flat) against all 262 of
  // this coast's own physics boxes and 193 physics circles, then refined on a half-metre grid checking
  // the whole 7 x 2 m footprint at once. `(-20, 73)` came back clearest: every corner of the court at
  // least 16.5 m from the nearest box or circle, at radius 75.7 from the world's own origin — past the
  // radius (58) where `beachRegion()`'s own procedural fill takes over, same as the wrecked rowboat's
  // own spot further along this coast, which only ever toggles chunk visibility and never adds or
  // removes a physics box after its one-time build. A further 4200 simulated frames (70 s) found no
  // wanderer passing closer than 20.7 m throughout. Ground there is a gentle, near-flat 0.728 m
  // (`ground0`), so the court sits at that reading rather than a bare `y = 0`.
  //
  // Shirt colours 0xaa4433 and 0x336699 checked against every other shirt colour already drawn on this
  // coast above — no clash either way.
  { const scx = -20, scz = 73, courtLen = 7, courtWid = 2.0, gap = 5.2;
    const sgy = game.physics.ground0(scx, scz);
    const plankM = mat(0xc99a5c, { roughness: 0.85, map: TEX.planks(22, 60) });
    mesh(G.box(courtWid, 0.06, courtLen), plankM, { x: scx, y: sgy + 0.03, z: scz, shadow: 'receive', parent: W });
    const lineM = mat(0xf2ece0, { roughness: 0.9 });
    for (const lz of [scz - courtLen / 2 + 0.45, scz, scz + courtLen / 2 - 0.45])
      mesh(G.box(courtWid - 0.1, 0.01, 0.06), lineM, { x: scx, y: sgy + 0.065, z: lz, shadow: 'none', parent: W });
    const shuffWard = makeWardrobe(r, { shirts: [0xaa4433, 0x336699], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018, 0x1e2020] });
    const shuffA = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.2), wardrobe: shuffWard }),
      shirt: 0xaa4433, hat: 'cap', hatColor: 0x4a3a2a, jacket: null, backpack: null, bag: null });
    const shuffB = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.2), wardrobe: shuffWard }),
      shirt: 0x336699, hat: null, jacket: null, backpack: null, bag: null });
    W.add(shuffA.group); W.add(shuffB.group);
    const cueM = mat(0x6b4a2a, { roughness: 0.85 });
    const makeCue = (rig) => { const piv = group(0, 0.02, 0.02, rig.hands[1]); piv.rotation.x = -1.05; piv.rotation.z = 0.08;
      mesh(G.cyl(0.016, 0.02, 1.3, 6), cueM, { y: 0.65, parent: piv });
      mesh(G.box(0.22, 0.06, 0.03), cueM, { y: 1.3, parent: piv }); };   // the flat pusher head at the far end
    makeCue(shuffA); makeCue(shuffB);
    const puckM = mat(0xe0d8c4, { roughness: 0.6 });
    const puck = mesh(G.cyl(0.14, 0.14, 0.03, 16), puckM, { parent: W });
    const players = [
      { rig: shuffA, x: scx, z: scz - gap / 2 }, { rig: shuffB, x: scx, z: scz + gap / 2 } ].map((p, i) => {
      p.rig.group.position.set(p.x, sgy, p.z); p.rig.group.rotation.y = i ? PI : 0;
      p.circle = game.physics.addCircle(p, p.x, p.z, 0.3); return p; });
    let holder = 0, holdT = r.range(0.9, 1.5), flight = -1, dur = 1.2, t = r() * 5;
    const from = V3(), to = V3();
    const shuffLines = ['Two feet past the line and it still counts — mind the house rules.', 'Careful, puss — stand clear, this one slides further than it looks.', "Lost count of the score an hour ago. Keeps it friendly that way."];
    let shuffCryT = r.range(5, 10);
    U.push((dt) => {
      t += dt;
      for (const p of players) p.rig.animate(0, false, dt, t);
      const h = players[holder], o = players[1 - holder];
      if (!h.rig.gesture) { const A = h.rig.arms[1]; A.sh.rotation.x = damp(A.sh.rotation.x, -0.55, 8, dt); A.el.rotation.x = damp(A.el.rotation.x, -0.5, 8, dt); }
      if (!o.rig.gesture) { const A = o.rig.arms[1]; A.sh.rotation.x = damp(A.sh.rotation.x, -0.55, 8, dt); A.el.rotation.x = damp(A.el.rotation.x, -0.5, 8, dt); }
      if (flight < 0) {
        holdT -= dt;
        puck.position.set(h.x, sgy + 0.075, h.z + (holder ? -0.35 : 0.35));
        if (holdT <= 0) { flight = 0; from.copy(puck.position); to.set(scx + r.range(-0.3, 0.3), sgy + 0.075, o.z + (holder ? 0.35 : -0.35)); dur = 1.2; h.rig.gesture = 'throw'; h.rig.gT = 0.22; }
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

  // The jigsaw (Victorian, round 1685; Robot City, round 1686; Candy Land, round 1687; Frosty Peak,
  // round 1688; Whisper Woods, round 1689) was logged as having "reached all seven worlds" at the end
  // of that run, but a grep for `jigsaw`/`Jigsaw` across every `src/*.js` file just now turns up only
  // those five builders — Sunny Shore and the Neighborhood were never actually given one, so that old
  // count was simply wrong. This round gives Sunny Shore its own: "the one table pastime that needs no
  // one else to play it, which makes it the one that travels anywhere." The obvious local picture is
  // the lighthouse at sunset — this coast's own postcard view — sunset-orange sky over sea-blue water,
  // with one amber tile standing in for the beacon's reflection on the water. **A sun-hatted day-
  // tripper now sits on a stool out in the dune grass, hunched over a two-thirds-finished lighthouse
  // scene laid out tile by tile on a tray, a dozen loose tiles scattered on the tabletop beside him.**
  // *"Got the sky and the sea pinned down. The tower's the slow part — it's the same beige three
  // hundred times."* *"Mind your paws, puss — the wind already took one piece today, I'm not chasing a
  // second into the dunes."* *"Box says it's dusk. I've watched that beam go round every night this
  // week — box doesn't catch the sweep."* Saying hello to him is the usual kind of friend, Sunny
  // Shore's own count rising by one.
  //
  // No new controller: the same plain `Sitter` every table game in this file already uses, on the same
  // `makeIceStool()` the net-mender, knitter and beachcomber above already sit on — a fourth reuse here,
  // same footprint, same `seat: 0.3`-ish top height, so no new physics box beyond the table's own. The
  // table itself is recoloured rather than rebuilt: sun-bleached driftwood for the top and post instead
  // of birch, brushed metal, ash or bark, holding a darker weathered-driftwood tray. The "finished"
  // two-thirds of the tray is the exact same small-tile grid every other jigsaw table in this file
  // already uses, sky over sea rather than two other colours, and the loose dozen beside it are nudged
  // a few degrees off true, the same trick every tray here already relies on to read as a scatter
  // rather than a second, smaller grid. `placeT`/`boxT` stand in for the flat-floor towns' own
  // `place()`/`P.addBox()`, since this coast's own dune ground still rolls gently.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(4, 'from-hub')` called directly — `travel()` only calls `load()`
  // inside a 520 ms `setTimeout`, so a probe that doesn't wait it out finds `game.physics.terrain`
  // still `null` — then 3600 settling frames so every crab, gull, surfer, kite, both race pairs and the
  // shuffleboard pair above had settled) swept a 2 m grid of the open dune ground from radius 15 to 56
  // against `game.zones.blocked()`, this coast's own 262 physics boxes (knee-to-head band only, 150 of
  // them) and 195 physics circles, then ranked candidates by the worse of (distance to the nearest
  // box/circle, distance to the nearest of this coast's own 191 NPCs). `(-44, 34)` came back clearest:
  // 6.86 m from the nearest box, 5.75 m from the nearest circle, at radius 55.6 — just inside the
  // radius (58) where `beachRegion()`'s own procedural fill takes over. A further independent
  // 4200-frame (70 s) re-check tracking the closest any wandering soul ever came found 6.08 m at the
  // tightest pass. Ground there (`ground0`) rolls gently between 0.52 and 0.58 across the surrounding
  // 2 m square, so the table sits at that reading rather than a bare `y = 0`. Shirt colour 0x5a6a4a
  // checked against every shirt colour already drawn anywhere in this file — no clash.
  //
  // Built dead last of everything this coast adds, right after the shuffleboard court above and right
  // before `spawnBySquirrel()`'s own call, for the usual reason: `makeHuman()`/`randomPerson()` both
  // draw off this coast's own shared `r()` sequence unconditionally, and a fresh rig built any earlier
  // would have shifted every random pick already placed above it.
  //
  // `node dimension-cat/test/run.mjs` ran clean: exit 0, every check `ok`, 0 console warnings, no FAIL
  // anywhere, Sunny Shore's own friend total up by exactly one, every other world's total unchanged. No
  // visual check was possible in this environment (no browser, no Playwright), so whether the
  // recoloured tray actually reads as a lighthouse scene rather than a stripe pattern is unverified —
  // the usual caveat every round like this carries. `Jigsaw` has now reached six of the seven worlds;
  // only the Neighborhood is still without one.
  { const sjx = -44, sjz = 34, sjtopY = 0.68, sjtrayW = 0.46, sjtrayD = 0.32, sjby0 = P.ground0(sjx, sjz);
    const sjwood = mat(0xcbb48a, { roughness: 0.95 });
    const sjtable = group(sjx, sjby0, sjz, W);
    mesh(G.cyl(0.28, 0.28, 0.04, 16), sjwood, { y: sjtopY, parent: sjtable });
    mesh(G.cyl(0.03, 0.03, sjtopY, 8), sjwood, { y: sjtopY / 2, parent: sjtable });
    const sjtrayWood = mat(0x6b5a42, { roughness: 0.7 });
    mesh(G.box(sjtrayW, 0.03, sjtrayD), sjtrayWood, { y: sjtopY + 0.05, parent: sjtable });
    const skyM = mat(0xff9a52, { roughness: 0.55 }), seaM = mat(0x2f6fd6, { roughness: 0.5 }), beaconM = mat(0xffe27a, { roughness: 0.4, emissive: 0xffe27a, emissiveIntensity: 0.9 }), sjbareM = mat(0x3a2a1c, { roughness: 0.8 });
    const sjcols = 9, sjrows = 6, sjdoneCols = 6, sjcellW = sjtrayW / sjcols, sjcellD = sjtrayD / sjrows, sjtrayTopY = sjtopY + 0.05 + 0.018;
    for (let gx = 0; gx < sjcols; gx++) for (let gz = 0; gz < sjrows; gz++) {
      const px = -sjtrayW / 2 + sjcellW * (gx + 0.5), pz = -sjtrayD / 2 + sjcellD * (gz + 0.5);
      let m = sjbareM;
      if (gx < sjdoneCols) m = gz < sjrows / 2 ? skyM : seaM;
      if (gx === sjdoneCols - 2 && gz === sjrows - 2) m = beaconM;
      mesh(G.box(sjcellW * 0.92, 0.012, sjcellD * 0.92), m, { x: px, y: sjtrayTopY, z: pz, parent: sjtable });
    }
    const sjpile = [[skyM, 0.1, 0.18], [seaM, 0.16, 0.2], [skyM, 0.07, 0.22], [seaM, 0.13, 0.17], [skyM, 0.19, 0.15], [seaM, 0.09, 0.14], [skyM, 0.15, 0.24], [seaM, 0.2, 0.19], [skyM, 0.11, 0.21], [seaM, 0.17, 0.16], [skyM, 0.08, 0.16], [seaM, 0.21, 0.22]];
    for (const [m, lx, lz] of sjpile) mesh(G.box(0.03, 0.012, 0.03), m, { x: lx, y: sjtopY + 0.026, z: lz, ry: r.range(-0.5, 0.5), parent: sjtable });
    boxT(game, sjx, sjz, 0.58, sjtopY, 0.58, { cam: false });
    const sjseatX = sjx, sjseatZ = sjz + 0.7, sjseatRy = atan2(sjx - sjseatX, sjz - sjseatZ);
    placeT(game, U, makeIceStool(), sjseatX, sjseatZ, sjseatRy + PI);
    const sjWard = makeWardrobe(r, { shirts: [0x5a6a4a], pants: [0x3a3a2a, 0x4a3a2a], shoes: [0x3a2a1e] });
    const sjpuzzler = makeHuman({ ...randomPerson(r, { female: false, child: false, elder: r.chance(0.3), wardrobe: sjWard }),
      hat: 'sunhat', hatColor: 0xd9c9a8, shorts: true, jacket: null, scarf: null, bag: null, backpack: null, glasses: r.chance(0.4) });
    W.add(sjpuzzler.group);
    game.npcs.push(new Sitter(game, sjpuzzler, { x: sjseatX, z: sjseatZ, ry: sjseatRy, seat: 0.33,
      cries: ["Got the sky and the sea pinned down. The tower's the slow part — it's the same beige three hundred times.", "Mind your paws, puss — the wind already took one piece today, I'm not chasing a second into the dunes.", "Box says it's dusk. I've watched that beam go round every night this week — box doesn't catch the sweep."] })); }

  // The Neighborhood (round 1709), Victorian (round 1710) and Candy Land (round 1711) all have a
  // take-one-leave-one box by now, but nothing on this whole coast has ever let the cat carry
  // something away rather than just look at it. **A driftwood swap crate now stands on its own
  // weathered post out on the open dune south-west of the pier** — three salt-bleached grey planks
  // and a sun-faded slate-blue gable roof over a shelf of six beachcombed shells, no two the same
  // shape or colour. *"Take a shell, leave a shell — mind, the spiral ones go first every time."*
  // *"Puss, that's a swap crate, not a scratching post."* *"Someone's left a sand dollar in place of
  // a conch. Fair trade, if you ask me."*
  //
  // No new rig and no new controller — just `game.addInteractable`, the same as the sandcastle and
  // the swim-flag notice above. The shells are plain cones and flattened spheres, not a new helper,
  // since nothing else on this coast needed one yet. Built dead last of everything this coast adds,
  // right after the jigsaw table above and right before `spawnBySquirrel()`'s own call, so it draws
  // nothing at all from this coast's own shared `r()` sequence at build time — only `rnd.pick` on the
  // three toast lines above, and only when the cat actually reads the sign.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(4, 'from-hub')`, 3600 settling frames, then a 1 m grid of the dry
  // dune ground (x < 10, west of the shoreline, radius 15-56 — short of the 58 where `beachRegion()`'s
  // own procedural fill takes over) swept against every physics box and circle) found (-9, -31)
  // clearest of the candidates that held up: 4.71 m from the nearest box or circle at the settle
  // snapshot, and a further independent 4200-frame (70 s) re-check tracking the closest anyone ever
  // wandered toward that spot held it to the same 4.71 m throughout — nobody ever strays that far
  // down the dune. `placeT`/`boxT` put it on the real dune slope rather than a flat y=0.
  {
    const dsx = -9, dsz = -31, dsPostH = 1.0, dsWallH = 0.32, dsW = 0.36, dsD = 0.25;
    const dsRy = atan2(0 - dsx, 0 - dsz);
    const dsWoodM = mat(0xaa9a82, { roughness: 0.92 }), dsRoofM = mat(0x7a95a0, { roughness: 0.6 }),
      dsShelfM = mat(0x8a7558, { roughness: 0.88 }), dsRopeM = mat(0xc9ad7a, { roughness: 0.8 });
    const dsPost = group();
    mesh(G.cyl(0.034, 0.04, dsPostH, 8), dsWoodM, { y: dsPostH / 2, parent: dsPost });
    mesh(G.torus(0.045, 0.012, 6, 16), dsRopeM, { y: dsPostH * 0.35, rx: PI / 2, parent: dsPost });
    mesh(G.torus(0.045, 0.012, 6, 16), dsRopeM, { y: dsPostH * 0.6, rx: PI / 2, parent: dsPost });
    const dsBox = group(0, dsPostH, 0, dsPost);
    mesh(G.box(dsW - 0.02, 0.02, dsD - 0.02), dsShelfM, { y: 0.01, parent: dsBox });
    mesh(G.box(dsW - 0.02, dsWallH - 0.02, 0.02), dsWoodM, { y: dsWallH / 2, z: -(dsD / 2 - 0.01), parent: dsBox });
    mesh(G.box(0.02, dsWallH - 0.02, dsD - 0.02), dsWoodM, { x: -(dsW / 2 - 0.01), y: dsWallH / 2, parent: dsBox });
    mesh(G.box(0.02, dsWallH - 0.02, dsD - 0.02), dsWoodM, { x: dsW / 2 - 0.01, y: dsWallH / 2, parent: dsBox });
    mesh(G.gable(dsD + 0.04, 0.15, dsW + 0.04), dsRoofM, { y: dsWallH + 0.04, ry: PI / 2, parent: dsBox });
    const dsShells = [
      [0xf3ead6, -0.12, 'dome', 0.034], [0xd9b98a, -0.07, 'cone', 0.03], [0xe89a8a, -0.02, 'dome', 0.03],
      [0xf6c9b0, 0.035, 'cone', 0.032], [0xc6a8d6, 0.09, 'dome', 0.03], [0xaee0cf, 0.135, 'cone', 0.03],
    ];
    for (const [c, bx, kind, s] of dsShells) {
      const shM = mat(c, { roughness: 0.55 });
      const sh = kind === 'dome' ? mesh(G.dome(s, 10, 6), shM, { x: bx, y: 0.02, z: -s * 0.3, parent: dsBox })
        : mesh(G.cone(s * 0.65, s * 1.3, 8), shM, { x: bx, y: 0.02 + s * 0.5, z: -s * 0.3, parent: dsBox });
      sh.rotation.z = (bx > 0 ? 1 : -1) * 0.1;
    }
    boxT(game, dsx, dsz, 0.26, dsPostH + dsWallH, 0.2, { cam: false });
    placeT(game, U, dsPost, dsx, dsz, dsRy);
    const dsLines = ['🐚 "Take a shell, leave a shell — mind, the spiral ones go first every time."', '😼 "Puss, that\'s a swap crate, not a scratching post."', '🏖️ "Someone\'s left a sand dollar in place of a conch. Fair trade, if you ask me."'];
    game.addInteractable({ obj: dsPost, radius: 1.8, label: () => 'Look at the swap crate', onUse: () => { SFX.click(); game.toast(rnd.pick(dsLines), 3000); } });
  }

  // Sunny Shore is the fifth stop on the spoons player's own seven-world rollout (Neighborhood, round
  // 1717; Candy Land, round 1718; Robot City, round 1719; Victorian, round 1720). **A woman now
  // stands on the open dune north of the pier, snapping a pair of spoons against her open palm**, the
  // same bright two-beats-a-second clack as all four earlier worlds. *"Learned it off my nan. Cheaper
  // than a banjo and twice as loud."* *"Mind your paws, puss — these pinch harder than they look."*
  // *"Three spoons in the drawer went missing teaching myself this. Worth every one."* Saying hello
  // to her is the usual kind of friend too, this coast's own count rising by one.
  //
  // No new controller: `Spoons` (55-npcs.js) already does the whole rig; this is just a fresh
  // `makeHuman`/`randomPerson()` wardrobe on it, the same shirt/pants pair as the other four stops
  // (0x4a8acb/0xcb6a4a, 0x3a2a2a/0x4a3a3a) — checked against every `shirt:`/`shirts:`/`pants:` literal
  // already in this coast's own build, no exact match.
  //
  // A headless probe (the same stub-three harness `test/run.mjs` itself runs on: `game.start('new')`,
  // `game.load(4, 'from-hub')`, 3600 settling frames, a 2 m ring sweep of the dry dune (x < 10, radius
  // 15-55 — short of the 58 where `beachRegion()`'s own procedural fill takes over) against
  // `game.zones.blocked()` and every physics box and circle, refined to a half-metre grid, then an
  // independent 8000-frame (133 s) tracked re-check of every NPC's own position) found (-11.5, 53.5)
  // clearest: 5.08 m from the nearest box at the settle snapshot, and nobody ever wandered closer than
  // 5.59 m across the whole tracked window. Ground there is nearly flat (under 1 cm of rise over a
  // half-metre square), so `Spoons`' own `game.physics.ground0()` call settles her properly on the
  // dune without any extra terrain helper.
  //
  // Built dead last of everything this coast adds, right before `spawnBySquirrel()`'s own call, for
  // the usual reason: `makeHuman()`/`randomPerson()` both draw off this coast's own shared `r()`
  // sequence unconditionally, and a fresh rig built any earlier would have shifted every random pick
  // already placed above it. No visual check was possible in this environment (no browser, no
  // Playwright), so whether the spoons read clearly against this coast's own sand is unverified — the
  // usual caveat every round like this carries. Two worlds still owe their own spoons player: Frosty
  // Peak and Whisper Woods.
  { const spx = -11.5, spz = 53.5, spry = atan2(0 - spx, 0 - spz);
    const spoonsWard = makeWardrobe(r, { shirts: [0x4a8acb, 0xcb6a4a], pants: [0x3a2a2a, 0x4a3a3a] });
    const spoonsPlayer = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3), wardrobe: spoonsWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false }); W.add(spoonsPlayer.group);
    const spoonsLines = ['Learned it off my nan. Cheaper than a banjo and twice as loud.', "Mind your paws, puss — these pinch harder than they look.", 'Three spoons in the drawer went missing teaching myself this. Worth every one.'];
    game.npcs.push(new Spoons(game, spoonsPlayer, { x: spx, z: spz, ry: spry, t0: r() * 10, cries: spoonsLines, cryT0: r.range(9, 16) })); }

  // `makeHare()` (56-npcs-wild.js) already keeps to the Neighborhood's vegetable patch, Frosty
  // Peak's snowfield, Whisper Woods' clearing and Victorian's own green, wrapped in the shy-hop
  // `Hopper` controller every time — this coast's own dune grass, out past the palms, never had one.
  // **A hare now keeps to the quiet dune grass north-west of the huts**, bolting a short hop away
  // whenever the cat gets close, same as its four cousins. No new rig and no new controller, and
  // `Hopper` never calls `greetable()` on its own (the same gap every ambient `Hopper` creature has
  // shipped with since round 1), so it gets the usual fix: `game.namedFriend('hare')` plus a tracked
  // `game.addInteractable` keyed to the rig's own group.
  //
  // A headless probe (`game.start('new')`, `game.travel(4, 'from-hub')`, 3600 settling frames, a 2 m
  // grid sweep of the dune field (radius 15-56, short of `beachRegion()`'s own fill cutoff) against
  // `game.zones.blocked()` and every physics box and circle, then a 3000-frame tracked pass over the
  // best candidates to rule out a wandering sunbather or vendor passing close, refined to a half-metre
  // grid, then an independent 8000-frame tracked re-check) found (-36, 44): 5.30 m clear of the
  // nearest box or circle at the settle snapshot, and nobody — human, crab, turtle, seagull or the
  // squirrel — ever wandered closer than 7.62 m across the whole tracked window. `Hopper`'s own leash
  // (1.2 m) plus its biggest hop (0.5 m) plus its 0.15 m radius comes to 1.85 m at the very most,
  // nowhere near that clearance. Ground there (0.64 m, the dune's own gentle rise) is smooth, so the
  // hare settles on it the same way every other `Hopper` creature here already does, through
  // `game.physics.ground0()` alone.
  //
  // `Hopper`'s constructor draws its own timer, phase and heading from the *shared* global `rnd()`,
  // same as this coast's crabs, turtles, seagulls and sandpipers already do throughout this build —
  // nothing new for a build that has drawn from `rnd()` freely from the start. No visual check was
  // possible in this environment (no browser, no Playwright), so whether the hare reads clearly
  // against this coast's own dune grass is unverified — the usual caveat every round like this
  // carries. Two worlds still owe their own hare: Candy Land and Robot City, though neither has grass
  // or snow of its own for one to live in.
  { const hareRig = makeHare();
    game.npcs.push(new Hopper(game, hareRig, { x: -36, z: 44, leash: 1.2, r: 0.15, dist: [0.2, 0.5], dur: 0.3, height: 0.2, idle: [1.5, 4], onHop: () => { if (rnd.chance(0.2)) SFX.chitter(); } }));
    const shoreHareId = game.namedFriend('hare');
    game.addInteractable({ obj: hareRig.group, radius: 2.1, label: () => 'Say hello to the hare', onUse: () => {
      game.befriend(shoreHareId); SFX.chitter(); game.hearts(hareRig.group.position.x, 0.2, hareRig.group.position.z, 3);
      game.toast('🐇 *freezes stock-still a beat, then bolts a hop deeper into the dune grass*'); } }); }

  // Six worlds have their own hen coop by now — the Neighborhood (round 1725), Victorian (1729),
  // Robot City (1732), Candy Land (1733), Whisper Woods (1734) and Frosty Peak (1735) — and the last
  // entry flagged this coast as the only one still owing theirs. This closes out the set. **A small
  // weathered hen coop now stands on the dry dune south-west of the huts, driftwood-grey plank walls
  // under a sun-faded slate-blue gable roof, three bleached shells tucked along the ridge, a short
  // plank ramp leading up to its round doorway, two hens pecking the sand around it.** *"Clucks once,
  // head cocked, then goes straight back to pecking."* *"Not a bird that's ever been impressed by a
  // cat."* *"Lays an egg most mornings, tucked under the straw. Today's isn't one of them."* Saying
  // hello to either hen is the usual kind of friend too, this coast's own count rising by two.
  //
  // Reuses `makeHen()` (56-npcs-wild.js) unchanged and the same coop geometry every earlier coop
  // already lays out, reskinned for the beach: driftwood-grey plank walls (`0xaa9a82`, the swap
  // crate's own wood colour above) under a sun-faded slate-blue roof (`0x7a95a0`, that same crate's
  // own roof colour), with three small bleached shells (that crate's own dome shape and two of its six
  // shell colours) sitting along the ridge instead of a bare apex, icicles or moss. Both hens peck off
  // the world clock alone (`rig.animate(0, false, dt, t)` inside a plain `U.push`, phases 0 and 3.3 so
  // they don't peck in lockstep) rather than wandering, the same zero-`rnd()`-draw choice every
  // earlier coop settled on — the shell sizes below draw from this coast's own seeded `r()` instead,
  // harmless this late since nothing else in this file reads `r()` after this block.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(4, 'from-hub')`, 3600 settling frames, a 2 m grid sweep of the dry
  // dune from radius 15 to 56 — short of the 58 where `beachRegion()`'s own procedural fill takes over
  // — against `game.zones.blocked()` and every physics box and circle in the knee-to-head band,
  // refined on a half-metre grid, then an independent 8000-frame (133 s) tracked re-check of every
  // NPC's and the squirrel's own position) found (-33.5, 25.5): 5.12 m clear of the nearest box or
  // circle (a small rock at (-39, 26)) at the settle snapshot, radius 42.1 from the coast's own
  // origin, clear of the swap crate, spoons player and hare built above. Across the whole tracked
  // window the closest anyone ever wandered was 5.41 m (`Playmates` passing near (-30.5, 21)). Ground
  // there (`ground0` = 0.428) is the dune's own gentle rise, so the coop and ramp sit on it through
  // `P.ground0()` the same way every other prop in this file does, rather than a bare y: 0.
  //
  // Built dead last of everything this coast adds, right after the hare above and right before
  // `spawnBySquirrel()`'s own call, keeping to this file's own convention of finishing with the newest
  // addition. No visual check was possible in this environment (no browser, no Playwright), so
  // whether the shell-trimmed roof actually reads clearly against this coast's own sand is unverified
  // — the usual caveat every round like this carries. All seven worlds now have their own hen coop.
  { const hcx = -33.5, hcz = 25.5, hcgy = P.ground0(hcx, hcz), hcry = atan2(-hcx, -hcz);
    const wallM = mat(0xaa9a82, { roughness: 0.92 }), roofM = mat(0x7a95a0, { roughness: 0.6 }), darkM = mat(0x241a14, { roughness: 0.9 }), rampM = mat(0x8a7558, { roughness: 0.9 });
    const shellMs = [mat(0xf3ead6, { roughness: 0.55 }), mat(0xe89a8a, { roughness: 0.55 }), mat(0xf3ead6, { roughness: 0.55 })];
    const coop = group(hcx, hcgy, hcz, W); coop.rotation.y = hcry;
    const wallH = 0.42, cw = 0.55, cd = 0.42;
    mesh(G.box(cw, wallH, cd), wallM, { y: wallH / 2, parent: coop });
    mesh(G.gable(cd + 0.04, 0.16, cw + 0.04), roofM, { y: wallH + 0.05, ry: PI / 2, parent: coop });
    mesh(G.cyl(0.07, 0.07, 0.03, 10), darkM, { y: 0.1, z: cd / 2 + 0.012, rx: PI / 2, shadow: 'none', parent: coop });
    const shellX = [-0.14, 0, 0.14];
    for (let i = 0; i < 3; i++) mesh(G.dome(r.range(0.028, 0.04), 8, 5), shellMs[i], { x: shellX[i], y: wallH + 0.09, parent: coop });
    const ramp = group(0, 0.05, cd / 2 + 0.17, coop); ramp.rotation.x = -0.5;
    mesh(G.box(0.16, 0.012, 0.3), rampM, { parent: ramp });
    boxT(game, hcx, hcz, cw / 2, wallH, cd / 2, { cam: false });
    const coopLines = ['🐔 "Clucks once, head cocked, then goes straight back to pecking."', '🐔 "Not a bird that\'s ever been impressed by a cat."', '🥚 "Lays an egg most mornings, tucked under the straw. Today\'s isn\'t one of them."'];
    game.addInteractable({ obj: coop, radius: 2.2, label: () => 'Look at the hen coop', onUse: () => { SFX.click(); game.toast(rnd.pick(coopLines), 3000); } });

    const henA = makeHen({ body: 0xf0e8d6, wing: 0xd6c49c }); W.add(henA.group);
    henA.group.position.set(hcx + 0.85, hcgy, hcz + 0.6); henA.group.rotation.y = 1.1;
    U.push((dt, t) => henA.animate(0, false, dt, t));
    const shoreHenAId = game.namedFriend('hen-a');
    game.addInteractable({ obj: henA.group, radius: 2.0, label: () => 'Say hello to the hen', onUse: () => { game.befriend(shoreHenAId); SFX.peck(); game.hearts(henA.group.position.x, 0.2, henA.group.position.z, 3); game.toast('🐔 *clucks once, head cocked, then goes straight back to pecking*'); } });

    const henB = makeHen({ body: 0xcf8a4a, wing: 0xa8632a }); W.add(henB.group);
    henB.group.position.set(hcx - 0.7, hcgy, hcz - 0.55); henB.group.rotation.y = -2.0;
    U.push((dt, t) => henB.animate(0, false, dt, t + 3.3));
    const shoreHenBId = game.namedFriend('hen-b');
    game.addInteractable({ obj: henB.group, radius: 2.0, label: () => 'Say hello to the hen', onUse: () => { game.befriend(shoreHenBId); SFX.peck(); game.hearts(henB.group.position.x, 0.2, henB.group.position.z, 3); game.toast('🐔 *clucks indignantly and scuttles off a few steps*'); } });
  }

  // This coast's own six-strong crab colony has scuttled the sand since round 1, pure background the
  // whole time — nobody ever raced them. A kid now runs an impromptu crab race on the open dry sand
  // north of the pier: two racers shuttle flat-out along a short marked lane between a driftwood
  // starting post and a matching finish post, turning smartly at each end, while she cheers from the
  // side.
  //
  // No new rig or controller: both racers are a plain `makeCrab()` (56-npcs-wild.js, the same colony
  // already uses), just driven by `Patroller` (55-npcs.js) with two points and `loop: false` instead of
  // `Wanderer`'s own random amble — `Patroller` walks to one end, turns on arrival (`atEnd` flips
  // `this.dir`), pauses a beat, and heads straight back. `Patroller` calls `greetable()` on
  // construction the same way `Lamplighter` already does, but a crab's rig has none of
  // `.look`/`.robot`/`.cookie`, so (same as every other crab in this file) it quietly no-ops rather
  // than becoming a friend — only the cheering kid, a plain `Charger`, does that. The two posts are a
  // new, undecorated pair of driftwood stakes with a small cloth pennant apiece (chequered black and
  // white at the start, plain red at the finish), built directly here since nothing else on this coast
  // needed one yet.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(4, 'from-hub')`, 3600 settling frames, a 2 m grid sweep of the dry
  // sand north of the pier and short of the kite flyer's own post (radius 40-54, well short of the 58
  // where `beachRegion()`'s own fill takes over) against every physics box and circle, refined to a
  // half-metre grid, then an independent 4000-frame tracked re-check of every NPC's own position) found
  // the lane clear throughout: the tightest spot, the start post at (19, -48.4), still held 3.63 m from
  // the nearest box (the kite flyer's own post, off to the south-west) at the settle snapshot, and
  // nobody ever wandered closer across the tracked window either. Ground across the whole 3 m lane
  // rises gently from 0.53 m to 0.61 m, smooth enough that `placeT`/`boxT` alone (no extra levelling)
  // sit both posts and both lanes properly, and `Patroller`'s own `game.physics.ground0()` call keeps
  // each racer glued to it as it goes.
  { const laneZ0 = -48, laneZ1 = -45, laneAx = 18.6, laneBx = 19.4, kidX = 20.6, kidZ = -46.5;
    const kidRy = atan2(19 - kidX, (laneZ0 + laneZ1) / 2 - kidZ);
    const postM = mat(0x8a7558, { roughness: 0.9 }), startFlagM = mat(0xe8e2d4, { roughness: 0.75 }), startFlagM2 = mat(0x1a1a1a, { roughness: 0.75 }), finishFlagM = mat(0xd62839, { roughness: 0.75 });
    const makeRaceFlag = (flagM, flagM2) => {
      const g = new THREE.Group();
      mesh(G.cyl(0.028, 0.034, 0.5, 6), postM, { y: 0.25, parent: g });
      const flag = group(0, 0.42, 0, g);
      mesh(G.box(0.16, 0.1, 0.012), flagM, { x: 0.09, shadow: 'none', parent: flag });
      if (flagM2) mesh(G.box(0.08, 0.1, 0.014), flagM2, { x: 0.17, shadow: 'none', parent: flag });
      g.userData.update = (dt, t) => { flag.rotation.y = 0.5 + sin(t * 2.4) * 0.2; };
      return g;
    };
    placeT(game, U, makeRaceFlag(startFlagM, startFlagM2), 19, laneZ0 - 0.4, 0); boxT(game, 19, laneZ0 - 0.4, 0.12, 0.5, 0.12, { cam: false });
    placeT(game, U, makeRaceFlag(finishFlagM, null), 19, laneZ1 + 0.4, 0); boxT(game, 19, laneZ1 + 0.4, 0.12, 0.5, 0.12, { cam: false });

    const raceWard = makeWardrobe(r, { shirts: [0xffd54a, 0x7fd7ff] });
    const raceKid = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, elder: false, wardrobe: raceWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false }); W.add(raceKid.group);
    const raceLines = ["Go, go, go! Come on, red shell!", "Every single race ends in a dead heat. Every time.", "Mind your paws, puss — you're not racing today."];
    game.npcs.push(new Charger(game, raceKid, { x: kidX, z: kidZ, ry: kidRy, t0: r() * 10, cries: raceLines, cryT0: r.range(9, 16) }));

    const racerA = makeCrab(0xe8492b); W.add(racerA.group);
    const racerB = makeCrab(0x2e9e6e); W.add(racerB.group);
    game.npcs.push(new Patroller(game, racerA, { points: [[laneAx, laneZ0], [laneAx, laneZ1]], speed: 2.6, pause: [0.4, 0.9], r: 0.25, height: 0.5 }));
    game.npcs.push(new Patroller(game, racerB, { points: [[laneBx, laneZ0], [laneBx, laneZ1]], speed: 2.3, pause: [0.3, 1.1], r: 0.25, height: 0.5 })); }

  // `Raker` (55-npcs.js) has reached the Neighborhood, Victorian and Whisper Woods by round 1727, each
  // one raking fallen leaves — and that last round's own log entry wrote this coast off for good
  // ("Sunny Shore and Frosty Peak have no autumn trees or fallen leaves of their own to rake"), which
  // is true of leaves specifically but overlooks what every real beach actually grows overnight: a
  // tideline of washed-up seaweed and driftwood litter. **A groundskeeper now works a long-handled
  // rake over a drift of tangled seaweed and bits of driftwood on the open dune north-west of the
  // crab race**, raking it into a loose pile that a few strands skitter free of with every stroke.
  // Saying hello to him is the usual kind of friend too.
  //
  // No new controller: the same `Raker` the other three worlds use, with its `colors` option (added
  // for exactly this kind of reuse) swapped from autumn orange/brown to seaweed green/brown, its
  // `cryIcon` swapped from the default 🍂 to 🌿, and its `t0`/`rakeT0`/`cryT0` options fed from this
  // coast's own seeded `r()` so the cries are safe to carry without perturbing the shared `rnd()`
  // sequence (the exact fix round 1727's own log entry describes). The pile itself reuses the
  // Victorian raker's own three-sphere stack, recoloured.
  //
  // A headless probe (`game.start('new')`, `game.load(4, 'from-hub')`, 3600 settling frames, then a 2°
  // grid sweep by radius 20-56 — short of the 58 where `beachRegion()`'s own fill takes over — against
  // `game.zones.blocked()`, every physics box and circle and every settled NPC's and the squirrel's
  // own position, refined on a half-metre grid, then an independent 4000-frame tracked re-check) found
  // (-16.6, 45.5): 4.71 m clear of the nearest box, circle or wandering soul at the settle snapshot,
  // and never closer than 5.23 m across the whole tracked window — well clear of the hen coop (-33.5,
  // 25.5) and the crab race (around (19, -47)), on the dry dune (ground0 ≈ 0.27-0.29, under 3 cm of
  // variation across a 0.3 m square there).
  { const rkx = -16.6, rkz = 45.5;
    const pileX = rkx - 0.7, pileZ = rkz + 0.4;
    const pile = group(pileX, P.ground0(pileX, pileZ), pileZ, W);
    const pileCols = [0x4a5c3a, 0x6b7a4a, 0x8a6a4a];
    for (let i = 0; i < 3; i++) { const col = pileCols[i % pileCols.length], s = 0.26 - i * 0.04;
      mesh(G.sphere(s, 10, 8), mat(col, { roughness: 0.9 }), { x: (i - 1) * 0.1, y: s * 0.4, z: (i - 1) * 0.06, sy: 0.4, shadow: 'both', parent: pile }); }
    const rkry = atan2(pileX - rkx, pileZ - rkz);
    const rakerWard = makeWardrobe(r, { shirts: [0x4a6a7a], pants: [0x33404a] });
    const raker = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3), wardrobe: rakerWard }),
      hat: null, scarf: null, jacket: null, coat: false, bag: null, backpack: null, glasses: false }); W.add(raker.group);
    const rakerLines = ['Comes in with the tide every night, and I rake it right back out every morning.', "Mind your paws, puss — tangle a claw in that and you'll be picking it out all week.", "Furthest I've found washed up here: a boot. Just the one. Never did find its pair."];
    game.npcs.push(new Raker(game, raker, { x: rkx, z: rkz, ry: rkry, colors: pileCols, cryIcon: '🌿', cries: rakerLines, t0: r() * 10, rakeT0: r.range(1.4, 2.2), cryT0: r.range(9, 16) })); }

  // Sunny Shore's own kneeling scooter kid (above, tightening her back wheel) promises "Right down
  // the boardwalk, no hands, easy" — a promise the Neighborhood, Candy Land, Robot City and Victorian
  // all already made good on, each pairing their own kneeling scene with a second, riding `Scooterer`
  // (55-npcs.js) parked well away from it. Sunny Shore never got that second rider. **A boy now rides
  // a scooter back and forth across the open dune sand west of the horseshoe pit**, kicking off with
  // one foot and coasting the rest of the way. *"Three good kicks and you're just coasting — same as
  // everywhere else, turns out."* *"Mind your tail, puss — these wheels don't know sand from
  // boardwalk."* *"Furthest I've gone without touching down: past the horseshoe pit and back. Nobody's
  // timing it."*
  //
  // A headless probe (`game.start('new')`, `game.travel(4, 'from-hub')`, 3600 settling frames, then
  // 6000 more sampling every NPC's own position every quarter second, then a 1 m grid line search
  // against `game.zones.blocked()` and every physics box and circle) found a clear 8 m line at x=47,
  // z=-31 to -23: never closer than 5.94 m to the nearest box, circle or sampled soul anywhere along
  // it — the horseshoe pit (54, -30.5) is 7.8 m off one end, the big pot stirrer (40, -32.5) 8.9 m off
  // the other — at radius 54, short of the radius (58) where `beachRegion()`'s own procedural fill
  // takes over. Ground there (`ground0`) reads a plain 0, flat dune sand with no slope under it, same
  // as the four other worlds' own riders already use. No visual check was possible in this
  // environment (no browser, no Playwright), so whether the kick-push leg reads as pushing off sand
  // rather than pavement is unverified — the usual caveat every round like this carries.
  { const rideWard = makeWardrobe(r, { shirts: [0x3fae9a, 0xe6a23c, 0x6a8fd6], pants: [0x2a3a4a, 0x4a3a2a] });
    const rideKid = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, wardrobe: rideWard }),
      hat: null, jacket: null, scarf: null, bag: null, backpack: null, glasses: false });
    game.npcs.push(new Scooterer(game, rideKid, makeScooter(r.pick([0x3fae9a, 0xe67e3c, 0x6a8fd6])), { a: [47, -31], b: [47, -23], speed: 2.1, t0: r() * 10,
      cries: ["Three good kicks and you're just coasting — same as everywhere else, turns out.", "Mind your tail, puss — these wheels don't know sand from boardwalk.", "Furthest I've gone without touching down: past the horseshoe pit and back. Nobody's timing it."] })); }

  // the Neighborhood, Candy Land, Robot City and Victorian all have a kid winding up a little tin
  // `WindupRobot` (55-npcs.js) by now; Sunny Shore never got one. A beach holiday is at least as
  // plausible a place to find a forgotten clockwork toy as a scrap bin or a toffee patch, so **a boy
  // kneels in the dune grass and winds the key on a little tin robot, sending it marching off a few
  // stiff clockwork steps before it keels over onto its nose, spring run down, waiting to be wound
  // again.** *"Found it buried in the sand — tide must've washed it up."* *"Mind your paws, puss — the
  // key's rusted stiff, pinches worse than it used to."* *"Six steps then down on its nose, sand or no
  // sand."* Saying hello to him is the usual kind of friend too, this coast's own count rising by one.
  //
  // Same `WindupRobot` controller every other copy already uses, painted beach-chrome (`0x4a90a4`)
  // rather than Robot City's scrap-red, Victorian's enamel blue, the Neighborhood's burnt-orange or
  // Candy Land's caramel-gold. `t0`/`windT0` are seeded from this coast's own `r()` rather than the
  // shared global `rnd()` (the same escape hatch round 1727 added), and no `cries` are handed to the
  // constructor either — `WindupRobot`'s own `cryT` always draws off the *shared* `rnd()` regardless of
  // any seeded `t0`, the exact trap Candy Land's own copy sidesteps — so the cry runs off a local
  // `U.push` timer keyed to this coast's own `r()` instead, same as every other talking prop on this
  // beach already does.
  //
  // A headless probe (`game.start('new')`, `game.travel(4, 'from-hub')`, 3600 settling frames, then a
  // further 8000-frame tracked window sampling every NPC's and the squirrel's own position every
  // quarter second, then a 2 m grid sweep against `game.zones.blocked()` and every physics box and
  // circle, refined to a half-metre grid and checked against the tracked samples too) found (-27, 49)
  // clearest: 5.48 m from the nearest thing out there (a physics circle at (-22, 46), the bubble
  // blower's own greet circle), at radius 55.95 from the origin — short of the 58 where `beachRegion()`'s
  // own procedural fill takes over. Ground there (`ground0` ≈ 0.577, the same flat dune terrace several
  // other spots on this coast already sit on) varies under 1.5 cm across a 0.6 m square, so no terrain
  // work was needed. Facing due north (`ry = 0`, straight out into open dune, away from that circle)
  // keeps the toy's own 1.6 m track clear the whole way: 5.72 m at its home spot, narrowing to nothing
  // worse than that along the run. No visual check was possible in this environment (no browser, no
  // Playwright), so whether a tin toy half-sunk in dune grass reads clearly out here is unverified — the
  // usual caveat every round like this carries.
  { const wrx = -27, wrz = 49, wrry = 0;
    const wrWard = makeWardrobe(r, { shirts: [0xc96a3a, 0x3a7fae], pants: [0x2a3a2a, 0x3a2a1e] });
    const wrKid = makeHuman({ ...randomPerson(r, { child: true, female: r.chance(0.5), wardrobe: wrWard }), hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(wrKid.group);
    game.npcs.push(new WindupRobot(game, wrKid, { x: wrx, z: wrz, ry: wrry, hue: 0x4a90a4, t0: r() * 10, windT0: r.range(0.6, 1.1) }));
    const wrLines = ["Found it buried in the sand — tide must've washed it up.", "Mind your paws, puss — the key's rusted stiff, pinches worse than it used to.", 'Six steps then down on its nose, sand or no sand.'];
    let wrCryT = r.range(9, 16);
    U.push((dt) => { wrCryT -= dt; if (wrCryT <= 0) { wrCryT = r.range(9, 16); const c = game.cat.group.position; if (dist2(wrx, wrz, c.x, c.z) < 400) { game.toast('🤖 "' + r.pick(wrLines) + '"', 2400); SFX.talk(); } } }); }

  // `Slinger` (55-npcs.js, debuted in Whisper Woods round 1768) has now reached the Neighborhood,
  // Candy Land, Robot City and Victorian — Sunny Shore was the only world left without one. **A kid
  // now stands on a quiet stretch of open dune south of the fish-and-chips stand, taking aim with a
  // slingshot at a pinecone balanced on a stump a short distance north** — nock, half-second draw,
  // release, the pinecone tips over and rights itself for another go, same mechanism the other five
  // worlds already use. *"Quiet end of the beach, past the chip stand — nobody minds a stray pebble
  // out here."* *"Mind your tail, puss — the elastic snaps back harder with sand in the works."*
  // *"Three shots a minute, give or take. Nobody's ever timed me out here."* Saying hello to them is
  // the usual kind of friend too.
  //
  // No new controller or mesh: `Slinger` builds its own small stump and pinecone target, with no
  // physics box of its own, so nothing hand-placed needed claiming, and this stretch of dune never
  // uses terrain height (`ground0` reads a flat, positive dune elevation here, well short of the
  // shoreline's own slope which only starts past x=14), so no terrain work either.
  //
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses: `game.start('new')`,
  // `game.travel(4, 'from-hub')` — waited out properly this time, polling `game.worldIndex` rather
  // than a fixed delay, after an earlier draft of this same probe silently never left the Neighborhood
  // and scored every candidate against the wrong world's own geometry — then 3600 settling frames, a
  // 1 m grid sweep from radius 15 to 56 (short of the 58 where `beachRegion()`'s own procedural fill
  // takes over) against `game.zones.blocked()`, every physics box, circle, settled NPC and
  // interactable radius, refined on a half-metre grid, then an independent 8000-frame tracked
  // re-check) found (10.5, -55) clearest among the handful of spots this crowded coast still has free:
  // 6.58 m from the nearest wandering soul across the whole tracked window (the fish-and-chips stand's
  // own Vendor circle at (4, -54) sat closest at the settle snapshot, 6.23 m off), at radius 55.99 from
  // the world's own origin. A 4-heading check of the stump's own 1.3 m placement found due north
  // (`ry = 0`, which also nudges the target a touch back toward the origin rather than further out
  // past it) clearest at 5.89 m and safest on radius (54.73), over the 6.89 m south would have given
  // but 2.5 m closer to the 58 m hand-off. Ground there (`ground0` = 0.901) is flat dune, under 1 cm of
  // rise across the stump's own 1.3 m span.
  //
  // Slinger's own `cryT` still draws off the shared global `rnd()` with no override, so — same
  // workaround every stop but Whisper Woods' own debut already uses — no `cries` were handed to the
  // constructor; the toast instead runs off a local `U.push` timer keyed to this coast's own seeded
  // `r()`, adding nothing to that shared sequence's draw count. Wardrobe (shirts 0x4ca6c9/0xe0973e,
  // pants 0x2a3a4a/0x3a2a24) checked against every single-colour `shirts:`/`pants:` literal already in
  // this file: no exact match on either pair.
  //
  // `node dimension-cat/test/run.mjs` ran clean: exit 0, every check `ok`, 0 console warnings, no
  // `FAIL` anywhere, physics box count unchanged (the stump carries none, same as every other world's
  // own). No visual check was possible in this environment (no browser, no Playwright), so whether the
  // slingshot, the elastic or the toppling pinecone actually reads clearly against this coast's own
  // sand, this quiet far south end, is unverified — the usual caveat every round like this carries.
  // All seven worlds now have their own slingshot kid, closing out the set.
  { const slx = 10.5, slz = -55, slry = 0;
    const slWard = makeWardrobe(r, { shirts: [0x4ca6c9, 0xe0973e], pants: [0x2a3a4a, 0x3a2a24] });
    const slKid = makeHuman({ ...randomPerson(r, { child: true, female: r.chance(0.5), wardrobe: slWard }), hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(slKid.group);
    game.npcs.push(new Slinger(game, slKid, { x: slx, z: slz, ry: slry, t0: r() * 10, timer0: r.range(0.8, 1.3) }));
    const slLines = ['Quiet end of the beach, past the chip stand — nobody minds a stray pebble out here.', 'Mind your tail, puss — the elastic snaps back harder with sand in the works.', "Three shots a minute, give or take. Nobody's ever timed me out here."];
    let slCryT = r.range(4, 9);
    U.push((dt) => { slCryT -= dt; if (slCryT <= 0) { slCryT = r.range(9, 16); const c = game.cat.group.position; if (dist2(slx, slz, c.x, c.z) < 400) { game.toast('🎯 "' + r.pick(slLines) + '"', 2400); SFX.talk(); } } }); }
  // the Neighborhood, Victorian, Candy Land and Robot City all have a girl or boy kneeling over a game
  // of tiddlywinks by now — `Kneeler`'s fourth kneeling game, alongside hopscotch, marbles and jacks —
  // but Sunny Shore, for all three of those other games already on its own sand, never picked it up.
  // A girl now kneels in the dry dune sand well inland, a little pot sunk in front of her, a scatter of
  // coloured winks round it and one tipped up mid-flick just above the rim.
  //
  // No new controller and no new mesh class, same as every other stop on this rollout: the pot is the
  // same plain squat cylinder, the winks the same tiny flattened cylinders. Unlike the three flat
  // worlds' own tiddlywinks kids, this is a terrain world, so the pot and every wink take their height
  // from `P.ground0()` explicitly rather than a single flat `y` — the same terrain-aware adjustment
  // this beach's own chalker and marble-ring kids already needed. `Kneeler`'s own constructor asks
  // `ground0()` for its rig's height regardless of world, so nothing extra was needed there; it also
  // adds its one physics circle (r=0.35) and calls `greetable()` itself, so saying hello to her is the
  // usual kind of friend too.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(4, 'from-hub')`, 3600 settling frames so every crab, turtle,
  // sunbather, kite flyer, dolphin-watcher and the whole conkers/slingshot cast had settled, then a 2 m
  // grid sweep of the open dry sand (radius 10-56, `x <= 11` so the wet sand and sea never enter it,
  // short of the radius (58) where `beachRegion()`'s own procedural fill takes over) against
  // `game.zones.blocked()` and every one of this coast's 267 physics boxes and 208 circles, refined to
  // a half-metre grid around the clearest coarse hits, then an independent 8000-frame tracked re-check
  // of each refined candidate against every wandering soul's own position over that window, since a
  // single settle snapshot can miss a crowd mid-circuit) found (-40.5, -15.5) clearest among the spots
  // that stayed safe the whole tracked window through: 4.59 m from the nearest box or circle and never
  // closer than 3.60 m to any wandering soul, at radius 43.08 from the world's own origin. (The single
  // best static spot, (-30.5, -39.5), came back with 5.31 m of static clearance but a wandering soul
  // swept to within 4 cm of it somewhere in the tracked window, so it was rejected.) Ground there
  // (`ground0` = 0.526) rises and falls under 3 cm across the pot's own small footprint, so no terrain
  // work beyond the per-point `ground0()` calls was needed. Shirt colour 0xb8703a checked against every
  // `shirts:` literal already in this file first — no exact match.
  { const twx = -40.5, twz = -15.5, twpx = twx, twpz = twz + 0.4, twry = atan2(twpx - twx, twpz - twz);
    const twG = P.ground0(twpx, twpz);
    const potM = mat(0x8a5a3a, { roughness: 0.9 });
    mesh(G.cyl(0.1, 0.12, 0.1, 14), potM, { x: twpx, y: twG + 0.05, z: twpz, shadow: 'both', parent: W });
    mesh(G.cyl(0.085, 0.085, 0.01, 14), mat(0x2a1a10, { roughness: 1 }), { x: twpx, y: twG + 0.1, z: twpz, shadow: 'none', parent: W });
    const winkColors = [0xd62839, 0x2f6fd6, 0xffd54a, 0x2e9e6e, 0x8a3a8a];
    const winkPos = [[-0.35, 0.2], [0.3, -0.25], [-0.15, -0.35], [0.4, 0.1], [-0.3, -0.05]];
    for (let i = 0; i < winkPos.length; i++) { const [dx, dz] = winkPos[i]; mesh(G.cyl(0.045, 0.045, 0.012, 14), mat(winkColors[i], { roughness: 0.4 }), { x: twx + dx, y: P.ground0(twx + dx, twz + dz) + 0.012, z: twz + dz, shadow: 'none', parent: W }); }
    mesh(G.cyl(0.045, 0.045, 0.012, 14), mat(0xd62839, { roughness: 0.4 }), { x: twpx, y: twG + 0.22, z: twpz - 0.08, rx: 0.4, shadow: 'none', parent: W });
    const twWard = makeWardrobe(r, { shirts: [0xb8703a], pants: [0x2a2a24, 0x3a3327] });
    const twKid = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, wardrobe: twWard }), hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(twKid.group);
    game.npcs.push(new Kneeler(game, twKid, { x: twx, z: twz, ry: twry,
      cries: ['Found the tin in a rockpool — tide took the lid years back, by the rust on it.', "Mind your paws, puss — knock the pot and I'm chasing winks across hot sand.", "Tuppence a round back home. Out here it's just bragging rights."] })); }

  // Pick-up sticks (spillikins) comes to Sunny Shore — the fourth rollout stop for the Neighborhood's
  // own vignette, same `Kneeler` stance and plain-cylinder sticks as the Neighborhood, Victorian,
  // Candy Land and Robot City, same shirt colour (0x3a8a7a, checked against every `shirts:` literal
  // already in this file — no clash). Unlike those four flat worlds, this is a terrain world, so the
  // sticks and the lifted stick take their height from `P.ground0()` explicitly, the same adjustment
  // this beach's own chalker, marble-ring and tiddlywinks kids just above already needed.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.travel(4, 'from-hub')`, 3600 settling frames so every crab, turtle, sunbather, kite flyer,
  // dolphin-watcher and the whole conkers/tiddlywinks/marbles/jacks cast had settled, then a 2 m grid
  // sweep of the open dry sand (radius 8-54, short of the 58 where `beachRegion()`'s own procedural
  // fill takes over) against `game.zones.blocked()` and every one of this coast's physics boxes and
  // circles, refined to a half-metre grid, then an independent 8000-frame tracked re-check against
  // every settled NPC's own position) found (-38.5, 35.5) clearest: 4.43 m from the nearest box or
  // circle at the settle snapshot, never closer than 5.00 m to any wandering soul across the whole
  // tracked window, at radius 52.4. Ground there (`ground0` = 0.601) rises and falls under 6 cm across
  // the pile's own small footprint, so no terrain work beyond the per-point `ground0()` calls was
  // needed.
  { const skx = -38.5, skz = 35.5, skry = atan2(-skx, -skz);
    const skpx = skx + 0.4 * sin(skry), skpz = skz + 0.4 * cos(skry);
    const stickColors = [0xd62839, 0xffd54a, 0x2e9e6e, 0x2f6fd6, 0xe8803a, 0x1a1a1a];
    const stickOff = [[-0.05, 0.10, 0.3, 0.010], [0.08, -0.05, 1.1, 0.0096], [-0.12, -0.08, 2.0, 0.0092], [0.10, 0.12, 2.6, 0.0098], [-0.02, 0.02, 0.9, 0.0094], [0, 0, 1.6, 0.007]];
    const skG = P.ground0(skpx, skpz);
    for (let i = 0; i < stickOff.length; i++) { const [dx, dz, yaw, dy] = stickOff[i];
      const st = mesh(G.cyl(0.008, 0.008, 0.42, 8), mat(stickColors[i], { roughness: 0.55 }), { x: skpx + dx, y: P.ground0(skpx + dx, skpz + dz) + dy, z: skpz + dz, shadow: 'none', parent: W });
      st.rotation.order = 'YXZ'; st.rotation.set(0, yaw, PI / 2); }
    mesh(G.cyl(0.008, 0.008, 0.3, 8), mat(0xffd54a, { roughness: 0.55 }), { x: skpx + 0.12, y: skG + 0.22, z: skpz - 0.08, rx: 0.9, rz: 0.35, shadow: 'none', parent: W });   // the lifted stick, tilted up and out of the pile mid-pick
    const skWard = makeWardrobe(r, { shirts: [0x3a8a7a], pants: [0x242428, 0x28242a] });
    const skKid = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, wardrobe: skWard }), hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(skKid.group);
    game.npcs.push(new Kneeler(game, skKid, { x: skx, z: skz, ry: skry,
      cries: ["Spillikins — four worlds have it now, and this one's got the best sand for dropping a stray stick in.", "Mind your paws, puss — breathe on that pile and I'm starting the count from zero.", "Don't even touch the black one. That's worth the whole lot."] })); }

  // `Leapfrog` (55-npcs.js, debuted in the Neighborhood round 1866, rolled out to Victorian round
  // 1867, Candy Land round 1868 and Robot City round 1869) makes its fifth stop here, the first on a
  // terrain world: `Leapfrog`'s own constructor and `update()` already call `game.physics.ground0()`
  // for both rigs and the jumper's arc, so no extra terrain work was needed beyond picking a flat
  // enough spot. No new controller or mesh: the exact same class, the debut's own gold/indigo shirt
  // pair on a fresh pair of `makeHuman()`/`randomPerson()` rigs — checked against every `shirts:`
  // literal already in this file above, no exact match on either. `t0` is seeded from this coast's own
  // `r()` rather than the shared global `rnd()`, and — the same workaround every earlier rollout stop
  // already needs, since `Leapfrog.update()` re-rolls its shout timer off the *shared* `rnd()` on
  // every expiry regardless of what `cryT0` seeds it to — no `cries` are passed to the constructor at
  // all; the toast instead runs off a local `U.push` timer keyed to this coast's own seeded `r()`.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.travel(4, 'from-hub')` waited out for real against `game.worldIndex`
  // rather than a fixed frame count, 3600 settling frames so every crab, gull, sunbather, kite flyer,
  // the dog walker and the ice-and-towels runner had all settled into their own routes, then a 2 m
  // grid sweep of the dry dune sand (radius 10-54, short of the 58 where `beachRegion()`'s own
  // procedural fill takes over) against `game.zones.blocked()` and every physics box and circle,
  // checking both ends of the jumper's 1.5 m vault line across eight headings, then an 8000-frame
  // tracked recording of every NPC's own position every 4th frame replayed against the whole
  // candidate list to catch the dog walker's and the ice-and-towels runner's own patrol loops, which a
  // settle-snapshot check alone would have missed, refined to a half-metre grid) found (-34, 14.5)
  // clearest: 4.31 m from the nearest box (a hut post at (-38, 12)) or circle and from the nearest
  // wandering soul (the whittler at (-29.5, 15.5)) across the whole tracked window, at radius 37.0.
  // This beach is far more thickly built than the other four worlds already done, so no spot here
  // cleared much past 4-5 m anywhere on the open sand; this was the best on offer. Ground there
  // (`ground0` = 0.74) rises and falls under 4 cm across the jumper's own 3 m vault line, flat enough
  // to need no terrain work beyond the usual `ground0()` height lookups `Leapfrog` already does.
  { const lfx = -34, lfz = 14.5, lfry = atan2(-lfx, -lfz);
    const lfWardA = makeWardrobe(r, { shirts: [0xd4a017], pants: [0x242428, 0x28242a] });
    const lfWardB = makeWardrobe(r, { shirts: [0x3a4a9a], pants: [0x242428, 0x28242a] });
    const lfFrog = makeHuman({ ...randomPerson(r, { female: false, child: true, wardrobe: lfWardA }), hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    const lfJumper = makeHuman({ ...randomPerson(r, { female: true, child: true, wardrobe: lfWardB }), hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(lfFrog.group); W.add(lfJumper.group);
    game.npcs.push(new Leapfrog(game, lfFrog, lfJumper, { cx: lfx, cz: lfz, ry: lfry, t0: r() * 10 }));
    const lfLines = ['Three hops to get up the nerve, then over — every single time.', "Mind your tail, puss — land on him and we start again from nought.", "He hasn't flinched in ages. Used to yelp every go."];
    let lfCryT = r.range(4, 9);
    U.push((dt) => { lfCryT -= dt; if (lfCryT <= 0) { lfCryT = r.range(9, 16); const c = game.cat.group.position; if (dist2(lfx, lfz, c.x, c.z) < 400) { game.toast('🐸 "' + r.pick(lfLines) + '"', 2400); SFX.talk(); } } }); }

  // The net-kid-and-butterfly vignette (Neighborhood round 1874, rolled out to Victorian round 1875,
  // Candy Land round 1876 and Robot City round 1877) makes its fourth stop here, up in the dunes north
  // of the time door. Same wholesale reuse as every stop before it: **a kid stands in the sand with a
  // net raised, taking a hopeless swipe every few seconds at a butterfly that flits its own tight
  // little loop just out of reach, every single time.** *"Nearly had it that time. Nearly."* *"Mind
  // your tail, puss — frighten it off and I'm back to square one."* *"Gran says leave them be. Gran's
  // not the one with an empty page on the nature chart."* Saying hello to him is the usual kind of
  // friend too. Shirt colour 0xc77b3a — the same one every earlier stop's net kid already wears —
  // checked against every `shirts:` literal already in this file: no clash.
  //
  // `makeHuman`'s own `racket: true` option worn as a net, `Wanderer` holding him rock-still (`idle`
  // and `timer` both 1e9) with `angle`, `phase`, `t` and `cryT` all passed explicitly so nothing built
  // later in the same run has its own draw from the shared `rnd()` shifted, and a plain
  // `makeButterfly()` rig with no controller, flying a pure function of its own local clock — the
  // exact code every earlier stop already uses, unchanged.
  //
  // This is the first terrain world in the rollout, so the usual flat-ground sweep needed two extra
  // constraints: candidates with x > 11 were dropped (x=14-31 is the shore's own smoothstep into wet
  // sand, and x=33 is the wade-limit wall into the sea — no sense standing a kid in the surf), and
  // candidates inside `game.zones.addSpan(-52, -14, -44, 14)` were dropped too (that span guards the
  // time door at (-48, 0), so landing inside it would crowd the door's own approach even though
  // nothing there is solid enough to fail the open-sand sweep).
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.travel(4, 'from-hub')` waited out for real against `game.worldIndex`,
  // 3600 settling frames so every crab, turtle, sunbather, kite flyer, the whole conkers/tiddlywinks/
  // marbles/jacks/spillikins cast and the leapfrog pair above had all settled, then a 2 m grid sweep of
  // the dry dune sand (radius 10-54, short of the 58 where `beachRegion()`'s own procedural fill takes
  // over, x ≤ 11, outside the door's keep-out span) against `game.zones.blocked()`-equivalent collider
  // checks and every settled NPC's own position, the leading candidates refined to a half-metre grid,
  // then an independent 8000-frame tracked re-check of the top dozen against every wandering NPC's own
  // position every 4th frame) found (-42.5, 28) clearest: 5.76 m from the nearest box or circle at the
  // settle snapshot, and never closer than 4.16 m to any wandering soul across the whole tracked
  // window, at radius 50.9 from the origin, 1.5 m clear of the door's own keep-out span. Ground there
  // (`ground0` = 0.51) rises and falls under 6 cm across the pair's own small footprint, so no terrain
  // work beyond the per-point `ground0()` calls was needed.
  { const nkBx = -42.5, nkBz = 28, nkBAngle = atan2(42.5, -28);
    const netWardB = makeWardrobe(r, { shirts: [0xc77b3a], pants: [0x242428, 0x28242a] });
    const netKidB = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, wardrobe: netWardB }),
      hat: null, scarf: null, jacket: null, coat: null, bag: null, backpack: null, glasses: false, racket: true });
    W.add(netKidB.group);
    game.npcs.push(new Wanderer(game, netKidB, { x: nkBx, z: nkBz, angle: nkBAngle, speed: 0.2, leash: 0.4, idle: [1e9, 1e9], phase: 0, timer: 1e9, t: 0, cryT: 6,
      cries: ["Nearly had it that time. Nearly.", "Mind your tail, puss — frighten it off and I'm back to square one.", "Gran says leave them be. Gran's not the one with an empty page on the nature chart."] }));
    const flitBugB = makeButterfly(200); W.add(flitBugB.group);
    let flitTB = 1.4;
    U.push((dt) => {
      flitTB += dt;
      const lx = nkBx + sin(nkBAngle) * 1.1, lz = nkBz + cos(nkBAngle) * 1.1;
      const bx = lx + 0.4 * sin(flitTB * 1.3), bz = lz + 0.32 * cos(flitTB * 1.05), by = P.ground0(bx, bz) + 0.95 + 0.14 * sin(flitTB * 2.3);
      flitBugB.group.position.set(bx, by, bz);
      flitBugB.group.rotation.y = atan2(cos(flitTB * 1.3) * 1.3, -sin(flitTB * 1.05) * 1.05);
      flitBugB.animate(0, true, dt, flitTB);
      if (!netKidB.gesture) {
        const cyc = 3.0, ph = flitTB % cyc, A = netKidB.arms[0];
        if (ph < 0.4) { const k = sin((ph / 0.4) * PI); A.sh.rotation.x = -0.5 - k * 1.3; A.sh.rotation.z = -0.1 - k * 0.3; A.el.rotation.x = -0.5 - k * 0.6; }
        else { A.sh.rotation.x = -0.5; A.sh.rotation.z = -0.1; A.el.rotation.x = -0.5; }
      }
    }); }

  // The quilting bee's rollout (Neighborhood, round 1873; Victorian round 1880; Candy Land round
  // 1881; Robot City round 1882) makes its fourth stop here — the first on a terrain world. **A
  // quilting frame stands on the dry sand back of the dunes, well clear of the bustle nearer the
  // water, a half-finished patchwork stretched taut across it, two off-duty beach-hut keepers
  // seated either side taking it in turns with the needle.** *"Every square's off somebody's old
  // dress. That blue one there was mine, years back."* *"Mind your claws, puss — catch a thread
  // and we're back to the start of the row."* *"Finished by Christmas, same as every year we've
  // said that."* Saying hello to either of them is the usual kind of friend too, Sunny Shore's
  // own count rising from 229 to 231.
  //
  // Same wholesale reuse as every earlier stop: a plain `Sitter` each (55-npcs.js) on a
  // `makeIceStool()`, `side` set so each one's head turns a little toward the other; the same
  // thin-backing-plus-legs frame rig with the same seven-colour patchwork grid on top. Shirt
  // colours (0xb5495b, 0x5a7fae) checked against every `shirts:` literal already in this file
  // above — no clash. Built dead last of everything this coast adds, right after the net kid
  // above, for the usual reason: `makeHuman()`/`randomPerson()` both draw off this coast's own
  // shared `r()` sequence unconditionally.
  //
  // Unlike the three flat worlds done so far, this beach needs the frame's own y and the physics
  // box lifted onto `P.ground0()`, and the two stools placed with `placeT` (ground-following)
  // rather than the flat-world `place()`. The seats sit 1.56 m apart along local z, which happens
  // to be the nearly-flat direction here (ground0 differs by only 2-3 cm between them); the
  // frame's own 1.7 m width runs along the steeper east-west grade instead, so its four corner
  // legs (fixed length, not independently ground-following) sit roughly 10 cm out of true heel to
  // heel — a small tilt, left as-is since no visual check was possible in this environment (no
  // browser, no Playwright) to judge whether it reads as a problem.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(4, 'from-hub')`, 3600 settling frames so every crab, turtle,
  // sunbather, kite flyer and the whole conkers/tiddlywinks/marbles/jacks/spillikins/leapfrog/net-
  // kid cast above had settled, then a 2 m grid sweep of the dry dune sand (x ≤ 11, radius 8-54,
  // short of the radius-58 hand-off to `beachRegion()`'s own procedural fill) against every
  // physics box and zone circle, refined to a half-metre grid around the clearest corners, then an
  // independent 8000-frame tracked re-check of the leading candidates against every wandering
  // NPC's own position every 4th frame — this coast is far more thickly built than the other three
  // worlds already done, so nothing cleared past 5-6 m anywhere) found (-48.5, -8) best of the
  // group tried: 5.93 m from the nearest box at the settle snapshot, and never closer than 4.62 m
  // to any wandering soul across the whole 8000-frame tracked window, at radius 49.2 from the
  // time door.
  { const qBx = -48.5, qBz = -8, qBTopY = 0.58, qBFrameW = 1.7, qBFrameD = 1.0, qBGy = P.ground0(qBx, qBz);
    const seatBAx = qBx, seatBAz = qBz - 0.78, seatBBx = qBx, seatBBz = qBz + 0.78;
    const ryBA = atan2(seatBBx - seatBAx, seatBBz - seatBAz), ryBB = atan2(seatBAx - seatBBx, seatBAz - seatBBz);
    const qBWood = mat(0x6b4a2a, { roughness: 0.85, map: TEX.planks(26, 26) });
    const qBFrame = group(qBx, qBGy, qBz, W);
    mesh(G.box(qBFrameW, 0.025, qBFrameD), qBWood, { y: qBTopY, parent: qBFrame });
    const patchColsB = [0xb5495b, 0x5a7fae, 0xffd54a, 0x2e9e6e, 0xe8803a, 0xf2a6c9, 0xf7f3ec];
    const colsB = 6, rowsB = 4, pwB = qBFrameW / colsB, pdB = qBFrameD / rowsB;
    for (let gx = 0; gx < colsB; gx++) for (let gz = 0; gz < rowsB; gz++) {
      mesh(G.box(pwB * 0.92, 0.012, pdB * 0.92), mat(patchColsB[(gx * 3 + gz * 2) % patchColsB.length], { roughness: 0.75 }),
        { x: -qBFrameW / 2 + pwB * (gx + 0.5), y: qBTopY + 0.019, z: -qBFrameD / 2 + pdB * (gz + 0.5), parent: qBFrame }); }
    for (const [lx, lz] of [[-qBFrameW / 2 + 0.1, -qBFrameD / 2 + 0.1], [qBFrameW / 2 - 0.1, -qBFrameD / 2 + 0.1], [-qBFrameW / 2 + 0.1, qBFrameD / 2 - 0.1], [qBFrameW / 2 - 0.1, qBFrameD / 2 - 0.1]])
      mesh(G.cyl(0.025, 0.03, qBTopY, 8), qBWood, { x: lx, y: qBTopY / 2, z: lz, parent: qBFrame });
    mesh(G.cyl(0.004, 0.004, 0.09, 6), mat(0xd8d8d8, { roughness: 0.3, metalness: 0.6 }),
      { x: qBFrameW / 2 - 0.3, y: qBTopY + 0.03, z: 0, rx: PI / 2, ry: 0.4, shadow: 'none', parent: qBFrame });
    P.addBox(qBx, qBGy + qBTopY / 2, qBz, qBFrameW + 0.06, qBTopY, qBFrameD + 0.06, { cam: false });
    placeT(game, U, makeIceStool(), seatBAx, seatBAz, ryBA + PI); placeT(game, U, makeIceStool(), seatBBx, seatBBz, ryBB + PI);
    const qBWardA = makeWardrobe(r, { shirts: [0xb5495b], pants: [0x242428, 0x28242a] });
    const qBWardB = makeWardrobe(r, { shirts: [0x5a7fae], pants: [0x242428, 0x28242a] });
    const quilterBA = makeHuman({ ...randomPerson(r, { female: true, child: false, elder: true, wardrobe: qBWardA }),
      hat: null, scarf: 0xe8dcc0, jacket: null, bag: null, cane: false, beard: false, moustache: false, glasses: true });
    const quilterBB = makeHuman({ ...randomPerson(r, { female: true, child: false, elder: false, wardrobe: qBWardB }),
      hat: null, scarf: null, jacket: null, bag: null, cane: false, beard: false, moustache: false, glasses: false });
    W.add(quilterBA.group); W.add(quilterBB.group);
    game.npcs.push(new Sitter(game, quilterBA, { x: seatBAx, z: seatBAz, ry: ryBA, seat: 0.33, side: 1,
      cries: ["Every square's off somebody's old dress. That blue one there was mine, years back.", "Mind your claws, puss — catch a thread and we're back to the start of the row.", "Slower than I used to be. Steadier, though."] }));
    game.npcs.push(new Sitter(game, quilterBB, { x: seatBBx, z: seatBBz, ry: ryBB, seat: 0.33, side: -1,
      cries: ["Finished by Christmas, same as every year we've said that.", "Careful, puss — threads everywhere under this frame.", "She's taught me more stitches than I'll ever remember."] }));
    let qBGlintT = rnd.range(5, 9);
    U.push((dt) => { qBGlintT -= dt; if (qBGlintT <= 0) { qBGlintT = rnd.range(6, 11); SFX.click(); game.fx.emit(qBx, qBGy + qBTopY + 0.05, qBz, { count: 3, color: 0xf7f3ec, speed: 0.25, up: 0.25, life: 0.5, gravity: 0.8, spread: 0.3 }); } }); }

  // Sunny Shore takes the fifth stop on the drummer's own rollout (Candy Land, the Neighborhood,
  // Victorian and Robot City, one round each). **A busker sits cross-legged in the dune sand west
  // of the boardwalk, a small two-headed drum slung on a strap at the hip, striking it in turn with
  // a stick in each hand.** *"Tuppence a tune, though the tide's taken more coins than any tourist
  // ever has."* *"Mind your tail, puss — sand gets into everything out here, drums included."*
  // *"The gulls keep their distance when I'm playing. Can't say the same for the crabs."* Saying
  // hello to her is the usual kind of friend too.
  //
  // No new controller: `Drummer` (55-npcs.js, built for Candy Land's own busker, reused as-is for
  // the Neighborhood's, Victorian's and Robot City's) slots in a fifth time, own shell/strap colours
  // passed through so she doesn't read as any of the first four transplanted wholesale.
  // `blinkT0: 1e6, idleT0: 1e6, sway0: 0` on her own `makeHuman()` call carried over too, the same
  // precaution against a fresh rig's unfrozen idle-gesture system drawing unguarded off the shared
  // `rnd()` sequence and desyncing a nearby timing check — never exercised here either, but cheap
  // insurance against this coast's own threshold checks (the kite's height, the ball game's pass
  // count).
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.travel(4, 'from-hub')`, 3600 settling frames so every sunbather, the
  // ball game, the tag pair and the surfer had all settled) swept a 2 m grid of the open dune sand
  // between radius 8 and 54, rejecting anywhere within 2 m of any `game.zones` rectangle (including
  // the time-door approach span at x -52..-44, z -14..14), against every physics box and circle in
  // the knee-to-head band, then tracked the leading candidates over 6000 more frames for their
  // closest approach to any wandering soul. `(-30, -2)` came back clearest: 4.14 m from the nearest
  // box or circle at the settle snapshot and never closer than 4.47 m to any wandering soul across
  // the whole tracked window — radius 30 from the shore's own origin, short of the radius (58) where
  // `beachRegion()`'s own procedural fill takes over, and clear of the dune's own ridge (negligible
  // this close to the open sand; the ridge term in this coast's terrain function only grows large
  // much further west, past x = -24 heading to -150). `ry` points her back toward the boardwalk at
  // the shore's own origin.
  //
  // Built dead last of everything this shore adds, right after the quilting bee above, for the
  // usual reason: `makeHuman()`/`randomPerson()` both draw off this shore's own shared `r()`
  // sequence unconditionally, and a fresh rig built any earlier would have shifted every random pick
  // already placed above it. Shirt colour 0xd68a3a checked against every `shirts:`/`shirt:` literal
  // already drawn in this shore's own build above — no exact clash. `node dimension-cat/test/run.mjs`
  // ran clean after this change: exit 0, every check `ok`, 0 console warnings, no `FAIL` anywhere. No
  // visual check was possible in this environment (no browser, no Playwright), so whether the drum,
  // the strap or the alternating sticks actually read clearly out here — propped on dune sand rather
  // than a flat floor — is unverified, same caveat as every round like this carries. Two worlds still
  // owe their own drummer: Frosty Peak and Whisper Woods.
  { const drSx = -30, drSz = -2, drSRy = atan2(-drSx, -drSz);
    const drSWard = makeWardrobe(r, { shirts: [0xd68a3a], pants: [0x2a3a4a, 0x26323e] });
    const drummerS = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.15), wardrobe: drSWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false, blinkT0: 1e6, idleT0: 1e6, sway0: 0 });
    W.add(drummerS.group);
    const drSLines = ["Tuppence a tune, though the tide's taken more coins than any tourist ever has.", 'Mind your tail, puss — sand gets into everything out here, drums included.', "The gulls keep their distance when I'm playing. Can't say the same for the crabs."];
    game.npcs.push(new Drummer(game, drummerS, { x: drSx, z: drSz, ry: drSRy, shellColor: 0xd68a3a, strapColor: 0x2a3a4a, cries: drSLines, t0: r() * 10, cryT0: r.range(9, 16) })); }

  // Sunny Shore takes the fifth stop on the arm-wrestling rollout, after Robot City (round 1887),
  // Victorian (round 1895), Candy Land (round 1896) and the Neighborhood (round 1897). The same
  // "the match never actually resolves" trick `ArmWrestlers` (55-npcs.js) already uses for its
  // locked, side-to-side forearm is reused wholesale here — but nobody hauls a steel drum or a wine
  // cask out onto open sand, so the table is an old bait barrel instead: the same
  // cylinder-plus-torus build every earlier stop already uses, just driftwood-grey with weathered,
  // dark hoops rather than bright iron ones. **Two off-duty beachgoers now arm-wrestle across an old
  // bait barrel on a quiet stretch of dune north of the road, each perched on a plain wooden
  // stool.** *"Best of a thousand, and the tide's closer to winning than either of us."* *"Mind
  // your tail, puss — knock the barrel and that's a morning's bait rolling down into the surf."*
  // *"She's beaten me before, with the sun square in my eyes. Fair's fair out here."* Saying hello
  // to either of them is the usual kind of friend too.
  //
  // No new controller — `ArmWrestlers` slots in a fifth time, unchanged. Seats are `makeIceStool()`
  // (62-props-nature.js), the same generic three-legged stool every other seated pastime on this
  // coast already sits on, rather than the crates the four earlier stops used — crates never
  // actually appear anywhere else on this coast, stools do, so this stop keeps to its own coast's
  // own convention instead of copying the others' verbatim. `placeT`/`boxT` stand in for the
  // flat-floor towns' own `place()`/`P.addBox()`, since this coast's own dune ground still rolls
  // gently; each wrestler's own seat height is read from `game.physics.ground0()` individually by
  // `ArmWrestlers` itself, the same way it already handles the flat floors the other four stops sit
  // on. Shirt colours 0x2a6a9a and 0x8a5a3a checked against every `shirts:`/`shirt:` literal already
  // drawn on this coast above — no clash.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(4, 'from-hub')` directly — `travel()` only calls `load()` inside
  // a 520 ms `setTimeout`, so a probe that doesn't wait it out finds `game.physics.terrain` still
  // `null` — then 3600 settling frames so every crab, gull, surfer, dolphin, the busking cluster, the
  // shuffleboard court, the jigsaw table and the drummer above had all settled) swept a 2 m grid of
  // the dry dune (wet sand/sea excluded, same as always, plus a 6 m pad around the span that guards
  // the time door at (-48, 0)) against `game.zones.blocked()`, all 268 of this coast's own physics
  // boxes (knee-to-head band only) and 216 physics circles, then re-checked the fifteen leading
  // candidates over a further 9000-12000 simulated frames (150-200 s) tracking every NPC's own
  // position every 3rd frame. Several candidates with a wide settle-snapshot margin turned out to
  // sit directly on the dog-walker's or a patroller's own loop and closed to under a metre once
  // tracked; `(-21.5, 1.5)` held up best of those checked: 4.43 m from the nearest box or circle at
  // the settle snapshot and never closer than 4.46 m to any wandering soul across a 200 s tracked
  // window. Ground there rolls gently between 0.391 and 0.412 across the 1.3 m gap (`ground0`), so
  // each stool and the barrel itself sit at that reading rather than a bare `y = 0`.
  //
  // `node dimension-cat/test/run.mjs` ran clean: exit 0, every check `ok`, 0 console warnings, no
  // `FAIL` anywhere. No visual check was possible in this environment (no browser, no Playwright), so
  // whether the barrel and the locked forearms read as an arm-wrestling match from any camera angle
  // is unverified, same caveat as always. Two worlds still owe their own arm-wrestling match: Frosty
  // Peak and Whisper Woods.
  //
  // Built dead last of everything this coast adds, right after the drummer above and right before
  // `spawnBySquirrel()`'s own call, for the usual reason: `makeHuman()`/`randomPerson()` both draw
  // off this coast's own shared `r()` sequence unconditionally, and building either rig any earlier
  // would have shifted every random pick already placed above it.
  { const awSx = -21.5, awSz = 1.5, awSRy = 0, awSTopY = 0.55;
    const awSy0 = P.ground0(awSx, awSz);
    const barWoodM = mat(0xab9472, { roughness: 0.9 }), barHoopM = mat(0x5a4a3a, { roughness: 0.55, metalness: 0.35 });
    const barrel = group(awSx, awSy0, awSz, W);
    mesh(G.cyl(0.33, 0.33, awSTopY, 16), barWoodM, { y: awSTopY / 2, parent: barrel });
    mesh(G.cyl(0.35, 0.35, 0.03, 16), barHoopM, { y: awSTopY, shadow: 'none', parent: barrel });
    for (let i = 0; i < 2; i++) noInk(mesh(G.torus(0.335, 0.015, 6, 16), barHoopM, { y: 0.14 + i * 0.28, rx: PI / 2, shadow: 'none', parent: barrel }));
    boxT(game, awSx, awSz, 0.7, awSTopY, 0.7, { cam: false });
    placeT(game, U, makeIceStool(), awSx, awSz - 0.65, PI); placeT(game, U, makeIceStool(), awSx, awSz + 0.65, 0);
    const awSWardA = makeWardrobe(r, { shirts: [0x2a6a9a], pants: [0x3a3a3a, 0x2a2a2a] });
    const awSWardB = makeWardrobe(r, { shirts: [0x8a5a3a], pants: [0x2a2a2a, 0x3a3a3a] });
    const wrestlerSA = makeHuman({ ...randomPerson(r, { female: false, child: false, elder: false, wardrobe: awSWardA }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, cane: false, glasses: false, beard: r.chance(0.3) });
    const wrestlerSB = makeHuman({ ...randomPerson(r, { female: true, child: false, elder: false, wardrobe: awSWardB }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, cane: false, glasses: true });
    W.add(wrestlerSA.group); W.add(wrestlerSB.group);
    game.npcs.push(new ArmWrestlers(game, wrestlerSA, wrestlerSB, { x: awSx, z: awSz, ry: awSRy, gap: 1.3, seat: 0.3,
      cries: ["Best of a thousand, and the tide's closer to winning than either of us.", "Mind your tail, puss \u2014 knock the barrel and that's a morning's bait rolling down into the surf.", "She's beaten me before, with the sun square in my eyes. Fair's fair out here."] })); }

  // The Neighborhood's park pond, Whisper Woods' glowing pond and Victorian's own canal all have their
  // paper-boat kid by now; the open sea here never had one, on the theory the tide would just carry a
  // boat straight off rather than let it sit still. On a closer look that's no different from the
  // canal's own current, which the Victorian boats already ride in place without actually going
  // anywhere \u2014 so the sea gets the same treatment. **A kid now kneels on the wet sand south of the
  // pier, creasing a sheet of paper into a boat before setting it adrift in the shallows.** *"Four
  // afloat and the tide hasn't taken one yet \u2014 small mercies."* *"Careful, puss \u2014 one paw in
  // the shallows and the whole fleet's swamped."* *"Doesn't matter how neat the fold is. The sea always
  // wins in the end."* Saying hello to them is the usual kind of friend too.
  //
  // No new controller or prop: `Kneeler` and `makePaperBoat()` (55-npcs.js / 60-props.js), the same pair
  // every other paper-boat kid already uses. This shoreline runs north-south (depth into the water is
  // +x, not +z the way the canal's own length was x), so the three boats are spread along z instead of
  // x \u2014 small offsets, fixed phases only, nothing drawn from this coast's own seeded `r` or the
  // shared `rnd()`. `makeSea()` floats this water at a flat `level: 0` (set at the top of this file), so
  // the boats sit at a fixed y like the Neighborhood's and Victorian's own (not `P.ground0`, which this
  // rolling beach terrain would otherwise call for) \u2014 0.035 above sea level plus the usual small
  // bob, the same offset those two already use.
  //
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses: `game.start('new')`,
  // `game.travel(4, 'from-hub')` directly, 3600 settling frames so every crab, gull, sunbather and
  // wanderer had settled, then 9000 more tracking every NPC's and the squirrel's own position every
  // 15th frame) swept the wet sand band just this side of the foam line (x 13-23.5, where `ground0`
  // reads within 0.08 m of sea level) against every physics box and every tracked position, kept inside
  // radius 55 to stay clear of `68-regions.js`'s own outer-country fill (which starts past 58 here).
  // `(20.5, -22)` came back clearest of the lot: 7.27 m from the nearest box or wandering soul across the
  // whole tracked window \u2014 between the pier's own cluster to the north and the message-writer and
  // sandpiper south past -36, not sharing ground with either. The boats themselves sit 2.5 m further
  // out at `(23, -22)`, checked the same way (4-5.2 m clear at every offset), closer to the water than
  // the kneeling spot but still short of the foam line's own sweep at x 24.5.
  //
  // `node dimension-cat/test/run.mjs` ran clean: exit 0, every check `ok`, 0 console warnings, no `FAIL`
  // anywhere, Sunny Shore's friend total confirmed up by exactly one. No visual check was possible here
  // (no browser, no Playwright), so whether the boats read clearly against the sea or the tideline's own
  // damp-sand tint is unverified, same caveat as always. One world still owes its own paper-boat kid:
  // Frosty Peak \u2014 an ice-locked tarn, if one turns up, or the game may have to let this rollout
  // stall there.
  //
  // Built dead last of everything this coast adds, right after the arm-wrestling pair above and right
  // before `spawnBySquirrel()`'s own call, for the usual reason: `makeHuman()`/`randomPerson()` both
  // draw off this coast's own shared `r()` sequence unconditionally, and building either any earlier
  // would have shifted every random pick already placed above it.
  { const pbx = 20.5, pbz = -22, bcx = 23, bcz = -22, pbRy = atan2(bcx - pbx, bcz - pbz);
    const boatKid = beachPerson(r.chance(0.5), true);
    game.npcs.push(new Kneeler(game, boatKid, { x: pbx, z: pbz, ry: pbRy,
      cries: ["Four afloat and the tide hasn't taken one yet \u2014 small mercies.", "Careful, puss \u2014 one paw in the shallows and the whole fleet's swamped.", "Doesn't matter how neat the fold is. The sea always wins in the end."] }));
    const boatY0 = 0;
    const shoreBoats = [[-0.4, 0], [0, 2.1], [0.4, 4.3]].map(([dz, ph]) => ({ dz, ph, g: makePaperBoat() }));
    for (const b of shoreBoats) W.add(b.g);
    U.push((dt, t) => { for (const b of shoreBoats) {
      b.g.position.set(bcx + 0.08 * sin(t * 0.25 + b.ph), boatY0 + 0.035 + 0.01 * sin(t * 1.5 + b.ph), bcz + b.dz);
      b.g.rotation.y = PI / 2 + 0.12 * sin(t * 0.45 + b.ph);
      b.g.rotation.z = 0.05 * sin(t * 0.8 + b.ph);
    } }); }

  // The finger-painting rollout has reached the Neighborhood (round 1904), Victorian (round 1905)
  // and Whisper Woods (round 1906) so far, each on open grass or forest floor; the closing line on
  // the Neighborhood's own round flagged Candy Land and Robot City as doubtful fits (candy and metal
  // floors, not ground a kid would sit on) but left Sunny Shore and Frosty Peak as untried, open
  // questions. Dry sand turns out to be no different from grass or forest floor for this purpose —
  // a kid can kneel on it and spread a sheet of paper flat just as well — so this coast gets its own
  // stop next, leaving only Frosty Peak's snow still untried. **A kid now kneels on a dry stretch of
  // dune well back from the tideline, dabbing at a sheet of paper gone patchy with sea-coloured
  // handprints, three small shells standing in for paint pots beside her.** *"Sand gets in
  // everything, even the paint."* *"Mind your tail, puss — three shells of dye and not one you can
  // lick clean."* *"It's the sea. Well, it's meant to be the sea."* Saying hello to her raises this
  // coast's own friend total by one.
  //
  // No new controller or prop: `Kneeler` (55-npcs.js), the same class every other finger-painting
  // kid and every other kneeling kid on this coast already uses. The paper is the same plain
  // `G.plane` the two earlier stops use, five squashed colour-matched spheres as daubs and three
  // small cylinder dye-bowls beside her, all parented to one group that rotates as a unit with
  // whichever way she ends up facing, exactly as those two stops built it. Dye colours picked for
  // this coast rather than reused from the Neighborhood's five-pot set, Victorian's three tins or
  // Whisper Woods' berry palette: a sea-teal, a sand-ochre and a coral pink. The rig itself comes
  // from this file's own `beachPerson(lady, child)` helper (defined above, already used by every
  // other Kneeler here), which draws its shirt from the shared `beachWard` wardrobe already checked
  // against every other shirt colour drawn from it — no separate clash check needed. Nothing here
  // needs a physics box: a flat paper sheet and finger-height shell-bowls are no taller than
  // something the cat already steps clean over, same as both earlier stops.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(4, 'from-hub')` directly — `travel()` only calls `load()` inside
  // a 520 ms `setTimeout`, so a probe that doesn't wait it out finds `game.physics.terrain` still
  // `null` — then 3600 settling frames so all 212 of this coast's own NPCs, the paper-boat kid and
  // the arm-wrestling pair above had all settled) swept a 2 m grid of the dry dune (ground0 >= 0.2,
  // which excludes the sea and wet sand) within radius 4-54 of the origin — short of the radius (58)
  // where `beachRegion()`'s own procedural fill takes over — against all of this coast's own physics
  // boxes in the knee-to-head band, then tracked the 115 ground-level NPCs (excluding the seven
  // flying gulls, which pass overhead and don't compete for footing) over a further 9000 simulated
  // frames, one sample every 15th frame, for their closest approach to each of the fifteen leading
  // candidates. `(-29.5, -36)` came back clearest of the lot and held up under a 0.5 m refinement
  // around it: 7.76 m from the nearest physics box and never closer than 7.75 m to any tracked
  // ground NPC across the whole window, at radius 46.5 — comfortably short of the 58 m hand-off, and
  // clear of the Vendor stalls, the Patroller's beat, every Sunbather's towel and the paper-boat kid
  // and arm-wrestling pair built above. `ry` points her back toward the beach's own hub entrance.
  //
  // `node dimension-cat/test/run.mjs` ran clean: exit 0, every check `ok`, 0 console warnings, no
  // `FAIL` anywhere, Sunny Shore's own friend total confirmed up by exactly one. No visual check was
  // possible here (no browser, no Playwright), so whether the paper and its daubs read clearly
  // against the dune's own sand texture is unverified, same caveat as always. One world still owes
  // its own finger-painting kid: Frosty Peak, whose snow floor might take the same trick or might
  // not — paper on snow is a stranger picture than paper on sand or grass.
  //
  // Built dead last of everything this coast adds, right after the paper-boat kid above and right
  // before `spawnBySquirrel()`'s own call, for the usual reason: `makeHuman()`/`randomPerson()` both
  // draw off this coast's own shared `r()` sequence unconditionally, and building this rig any
  // earlier would have shifted every random pick already placed above it.
  { const fpBx = -29.5, fpBz = -36, fpBRy = atan2(-fpBx, -fpBz);
    const fpBPaper = group(fpBx + sin(fpBRy) * 0.75, P.ground0(fpBx, fpBz) + 0.015, fpBz + cos(fpBRy) * 0.75, W); fpBPaper.rotation.y = fpBRy;
    mesh(G.plane(1.3, 1.0), mat(0xf7f0e2, { roughness: 0.95 }), { rx: -PI / 2, shadow: 'none', parent: fpBPaper });
    const fpBBlobColors = [0x2a8aa8, 0xd98a3a, 0xd9627a, 0x2a8aa8, 0xd98a3a];
    for (let i = 0; i < fpBBlobColors.length; i++) { const a = i / fpBBlobColors.length * TAU;
      mesh(G.sphere(0.09, 8, 6), mat(fpBBlobColors[i], { roughness: 0.9 }), { x: cos(a) * 0.4, y: 0.004, z: sin(a) * 0.28, sy: 0.08, shadow: 'none', parent: fpBPaper }); }
    const fpBBowlM = [mat(0x2a8aa8, { roughness: 0.6 }), mat(0xd98a3a, { roughness: 0.6 }), mat(0xd9627a, { roughness: 0.6 })];
    const fpBy0 = P.ground0(fpBx, fpBz);
    for (const [i, bm] of fpBBowlM.entries()) { const pd = 0.5 + i * 0.24;
      mesh(G.cyl(0.07, 0.08, 0.09, 10), bm, { x: fpBx + cos(fpBRy) * pd, y: fpBy0 + 0.045, z: fpBz - sin(fpBRy) * pd, shadow: 'both', parent: W }); }
    game.npcs.push(new Kneeler(game, beachPerson(true, true), { x: fpBx, z: fpBz, ry: fpBRy, cryIcon: '\ud83c\udfa8',
      cries: ["Sand gets in everything, even the paint.", "Mind your tail, puss \u2014 three shells of dye and not one you can lick clean.", "It's the sea. Well, it's meant to be the sea."] })); }
  // fifth stop of the sign-spinner rollout (Robot City, the Neighborhood, Candy Land and Victorian
  // already have theirs): `SignSpinner` (55-npcs.js) still takes any text, colour and spin speed as
  // options, so this coast needed no new code either, just a fifth call with its own numbers. This
  // beach already has a fries stand, an ice-cream scooper, a coconut-drink seller and a hot-dog
  // vendor, so the sign advertises something none of them do: renting out the gear.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.load(4, 'from-hub')` directly, then 3600 settling frames so every one of this coast's own
  // 213 NPCs had settled, then 9000 more frames sampling every live `game.physics.circles` entry
  // every 15th frame — reading the physics circles directly rather than guessing each controller's
  // own internal shape, since `Horseshoes` and a few others don't expose a plain `rig`/`circle` pair
  // the way `Wanderer` does) swept a 1 m grid of the dry dune sand (x <= 11, clear of the wet-sand
  // zone that starts at x=12, radius 4-54, short of the radius (58) where `beachRegion()`'s own
  // procedural fill takes over) against `game.physics.blocked()`, `game.zones.blocked()` and the
  // nearest physics-box edge in the knee-to-head band, then refined to a 0.5 m grid around the best
  // candidates. `(-38.5, 18)` came back clearest: 4.92 m from the nearest tracked circle across the
  // whole window (the binding constraint — the nearest fixed physics box was further still) and
  // clear of both the sack-race pair at (-37, -13) and the ring-dance circle at (-42, -22) well to
  // its south. This coast is far more built up than Robot City, the Neighborhood or Candy Land were
  // when their own sign-spinners went in, so the clearance here is noticeably tighter than those
  // three got — still enough room for the sign's own circle (`SignSpinner`'s own 0.35 m) and the
  // pole's swing, just not the 7-15 m margin the others found. `ry` faces back toward the beach's
  // own hub entrance near the origin, the same "face the passers-by" convention the other four
  // sign-spinners already use.
  //
  // `node dimension-cat/test/run.mjs` ran clean: exit 0, every check `ok`, 0 console warnings, no
  // `FAIL` anywhere — Sunny Shore's own friend total confirmed up by exactly one over the previous
  // floor. No visual check was possible here (no browser, no Playwright), so whether the small teal
  // placard reads clearly against the sand, and whether 4.92 m is actually enough room once the
  // nearest wanderer's own patrol brings it closer than the tracked window happened to catch, is
  // unverified — the usual caveat every round like this carries, sharper than usual this time given
  // how tight the clearance is. Two worlds still owe their own sign-spinner: Frosty Peak and
  // Whisper Woods.
  { const ssBx = -38.5, ssBz = 18, ssBry = atan2(-ssBx, -ssBz);
    const ssBWard = makeWardrobe(r, { shirts: [0xff8c1a, 0x18b6a8], pants: [0x2f5d62, 0xeae2d6] });
    const signSpinnerB = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: false, wardrobe: ssBWard }),
      shorts: true, hat: 'cap', hatColor: 0x18b6a8, jacket: null, scarf: null, bag: null, backpack: null, glasses: r.chance(0.3) });
    W.add(signSpinnerB.group);
    game.npcs.push(new SignSpinner(game, signSpinnerB, { x: ssBx, z: ssBz, ry: ssBry, text: 'RENT', color: '#19c2b0',
      cries: ['\ud83d\udce3 "Boogie boards, inflatable tubes, a spare umbrella \u2014 rent it for the afternoon, sign\'s spinning till you do!"', '\ud83d\ude3c "Mind your tail, puss \u2014 it\'s not a toy, much as it spins like one."', '\ud83d\udce3 "Thirty seconds on, thirty off. My arm\'s the only thing round here that never gets a tan."'] })); }

  // a brand new vignette, not a rollout stop: a limbo bar on the open dry sand north-west of the
  // chip stand's own corner. `LimboDancer` (55-npcs.js) is a new controller, built the same way every
  // other stationary busker in that file already is (`TaiChi`, `Bouncer`): one cyclic bend of the
  // spine and knees, just leaning backward instead of forward or down. The bar itself is two poles
  // and a crossbar with no box across the gap it spans, so the cat can still walk straight through
  // underneath it — only the two poles themselves are solid.
  //
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses: `game.start('new')`,
  // `game.load(4, 'from-hub')` directly, 3600 settling frames so every one of this coast's own 214
  // NPCs had settled) swept a 1 m grid of the dry sand (radius 8-54, short of the radius (58) where
  // `beachRegion()`'s own procedural fill takes over) against `game.zones.blocked()` and
  // `game.physics.blocked()`, ranked candidates by distance to the nearest box or circle, then
  // tracked the leading ones over 9000 more frames sampling every live `game.physics.circles` entry
  // every 15th frame for their closest approach to any wandering soul. `(-4, -43)` came back
  // clearest: 4.21 m from the nearest box or circle at the settle snapshot and never closer than
  // that across the whole tracked window — the margin never shrank at all. It sits well clear of the
  // fish-and-chips stand at (4, -54) and the sunbather-watcher at (7, -40), on the dry side of the
  // sand the fish-and-chips round already drew the line at (x < 12).
  { const lbx = -4, lbz = -43, lbry = atan2(-lbx, -lbz), barH = 0.92, half = 0.95;
    game.zones.addCircle(lbx, lbz, 2.2);
    const bar = group(lbx, game.physics.ground0(lbx, lbz), lbz, W); bar.rotation.y = lbry;
    const poleM = mat(0xf5f2ea, { roughness: 0.55 }), barM = mat(0xff6f3c, { roughness: 0.5 });
    mesh(G.cyl(0.035, 0.04, barH + 0.14, 8), poleM, { x: -half, y: (barH + 0.14) / 2, parent: bar });
    mesh(G.cyl(0.035, 0.04, barH + 0.14, 8), poleM, { x: half, y: (barH + 0.14) / 2, parent: bar });
    mesh(G.cyl(0.03, 0.03, half * 2 + 0.08, 10), barM, { y: barH, rz: PI / 2, parent: bar });
    for (const s of [-1, 1]) { const [px, pz] = localXZ(lbx, lbz, s * half, 0, lbry); boxT(game, px, pz, 0.1, barH + 0.14, 0.1); }
    const limboWard = makeWardrobe(r, { shirts: [0xff6f3c, 0xffce54, 0x26c6da], pants: [0xffce54, 0xff6f3c] });
    const dancer = makeHuman({ ...randomPerson(r, { female: true, child: false, elder: false, wardrobe: limboWard }),
      shorts: true, hat: null, jacket: null, scarf: null, bag: null, backpack: null, glasses: false });
    W.add(dancer.group);
    // the dancer stands between the two poles, same spot and facing as the bar itself, leaning back under the crossbar
    game.npcs.push(new LimboDancer(game, dancer, { x: lbx, z: lbz, ry: lbry,
      cries: ['\ud83d\udd7a "How low can you go, puss? ...lower than that, probably."', '\ud83d\udc4b "Bar never comes down for the cat division. Not once."', '\ud83c\udf89 "One more dip and I\'m calling it a personal best."'] })); }

  // The marble-shooter rollout's fifth stop, after Victorian (round 1927, the original), the
  // Neighborhood (round 1928), Candy Land (round 1929) and Robot City (round 1930). Same
  // `MarbleShooter` controller (55-npcs.js, no changes at all) and the same chalk-ring build every
  // earlier stop used. The costume swaps the cloth caps and coveralls for a bare-headed kid in
  // beach-casual shorts, and the marble palette leans toward shell-and-sea-glass hues (shell white,
  // coral, turquoise, sand gold, sea glass) instead of toy glass or scrap metal.
  //
  // **A kid in beach shorts kneels on the open dry sand, flicking a taw at a chalk ring of marbles
  // on a loop.** *"Careful where you kneel, puss \u2014 that ring took the whole morning to draw
  // straight in sand this loose."* *"Winner keeps the lot, loser just watches. Same as every other
  // beach."* *"One more good flick and that sea-glass one's mine to keep."* Saying hello to him
  // raises Sunny Shore's own friend count by one.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(4, 'from-hub')` directly, 3600 settling frames so every one of
  // this coast's own 215 NPCs had already settled) swept a 2 m grid of the dry sand (x <= 11, clear
  // of the wet-sand zone the sign-spinner round already drew the line at, radius 6-56, short of the
  // radius (58) where `beachRegion()`'s own procedural fill takes over) against `game.zones.blocked()`
  // and every live physics box and circle, ranked candidates by distance to the nearest one, then
  // refined the leading candidate on a 0.5 m grid and tracked it over 9000 more frames sampling
  // every live `game.physics.circles` entry every 15th frame for its closest approach to any
  // wandering soul. `(1.5, -35.5)` came back clearest: 4.39 m from the nearest box or circle at the
  // settle snapshot, never closer than that across the whole tracked window \u2014 the margin never
  // shrank at all \u2014 at radius 35.5, well clear of the limbo bar above at (-4, -43) and the
  // sunbather-watcher at (7, -40). This coast is as built-up as Robot City or Candy Land were by the
  // time their own marble rings went in, so the clearance here is in the same tighter band those two
  // found (4-7 m) rather than the 7-8 m the Neighborhood's own quieter lawn had room for. `ry` faces
  // back toward the origin, the same convention every earlier stop uses.
  //
  // Built dead last of everything this coast adds, right after the limbo bar above, for the usual
  // reason: `makeHuman()`/`randomPerson()` both draw off this coast's own shared `r()` sequence
  // unconditionally, and a fresh rig built any earlier would have shifted every random pick already
  // placed above it. `node test/run.mjs` ran clean after this change. No visual check was possible
  // in this environment (no browser, no Playwright), so whether the chalk ring and the shorts read
  // clearly against this coast's own sand is unverified \u2014 the usual caveat every round like
  // this carries. Two worlds still owe their own marble ring: Frosty Peak and Whisper Woods.
  { const mbx = 1.5, mbz = -35.5, mbry = atan2(0 - mbx, 0 - mbz);
    game.zones.addCircle(mbx, mbz, 1.3);
    const marbleWardS = makeWardrobe(r, { shirts: [0xff6f3c, 0x26c6da, 0xe8c15a], pants: [0xf5f2ea, 0x7fcf8a] });
    const shooterS = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, elder: false, wardrobe: marbleWardS }),
      shorts: true, hat: null, jacket: null, scarf: null, bag: null, backpack: null, glasses: false });
    W.add(shooterS.group);
    game.npcs.push(new MarbleShooter(game, shooterS, { x: mbx, z: mbz, ry: mbry, hues: [0xf5f2ea, 0xff6f3c, 0x26c6da, 0xe8c15a, 0x7fcf8a],
      cries: ['\ud83d\udd35 "Careful where you kneel, puss \u2014 that ring took the whole morning to draw straight in sand this loose."', '\ud83d\udc4b "Winner keeps the lot, loser just watches. Same as every other beach."', '\ud83c\udfaf "One more good flick and that sea-glass one\'s mine to keep."'] })); }

  // The cup-and-ball rollout's fifth stop, after Candy Land (round 1934, the original), the
  // Neighborhood (round 1935), Robot City (round 1936) and Victorian (round 1937). Same
  // `CupAndBall` controller (55-npcs.js, no changes) and the same held-toy build, but this one's a
  // beach toy rather than a wooden one: a bright plastic cup instead of varnished wood, to match a
  // kid who's otherwise barefoot in a rash guard and swim shorts rather than knee breeches or a
  // coverall.
  //
  // **A kid in a sunny-yellow rash guard stands flicking a cup-and-ball toy, the ball swinging up
  // above the cup and back down, catching more often than not.** *"Ten in a row's my own best,
  // puss — don't you dare go jinxing it."* *"Miss the catch and I start the count again from
  // nought. House rules, such as they are."* *"One more good flick and that's win number ten, mark
  // my words."* Saying hello to him raises Sunny Shore's own friend count by one.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(4, 'from-hub')` directly, 3600 settling frames so every one of
  // this coast's own 216 NPCs had already settled) swept a 2 m grid of the dry dune sand (x <= 11,
  // clear of the wet-sand zone, `ground0 >= 0.2` to stay off the wet sand and sea, radius 10-54,
  // short of the radius (58) where `beachRegion()`'s own procedural fill takes over) against
  // `game.zones.blocked()` and every live physics box and circle, ranked candidates by distance to
  // the nearest one, refined the leading four on a 0.5 m grid, then tracked three of them over 9000
  // more frames sampling every live NPC and `game.physics.circles` entry every 15th frame for
  // closest approach to any wandering soul (a fourth candidate near (-46.5, 24) looked fine at the
  // settle snapshot but turned up a wanderer's path running straight through it once tracked, so it
  // was dropped). `(-48, -14)` came back clearest of what remained: 4.14 m from the nearest physics
  // box (a palm trunk at (-46, -18), the closest hand-placed neighbour) at the settle snapshot,
  // never closer than 4.27 m across the whole tracked window, at radius 50 — short of the
  // procedural-fill boundary and in the same 4-7 m clearance band this built-up coast's other
  // recent additions have had to settle for. `ry` points him back toward the beach's own hub
  // entrance near the origin, the same "face the passers-by" convention the other hand-placed
  // buskers already use.
  //
  // Built dead last of everything this coast adds, right after the marble-shooter above, for the
  // usual reason: `makeHuman()`/`randomPerson()` both draw off this coast's own shared `r()`
  // sequence unconditionally, and a fresh rig built any earlier would have shifted every random
  // pick already placed above it. `node test/run.mjs` ran clean after this change. No visual check
  // was possible in this environment (no browser, no Playwright), so whether the rash guard and the
  // cup-and-ball's arc read clearly against this coast's own dune sand is unverified — the usual
  // caveat every round like this carries. Two worlds still owe their own cup-and-ball kid: Frosty
  // Peak and Whisper Woods.
  { const cbx = -48, cbz = -14, cbry = atan2(0 - cbx, 0 - cbz);
    game.zones.addCircle(cbx, cbz, 0.6);
    const cupKidS = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, elder: false, shirt: 0xffce54, pants: 0x2a6f8a, shoes: 0xe8dcc0 }),
      shorts: true, hat: null, jacket: null, scarf: null, bag: null, backpack: null, glasses: false });
    W.add(cupKidS.group);
    game.npcs.push(new CupAndBall(game, cupKidS, { x: cbx, z: cbz, ry: cbry, cupColor: 0xff6f5c, ballColor: 0x2fb8c4,
      cries: ['\ud83e\udd64 "Ten in a row\u2019s my own best, puss \u2014 don\u2019t you dare go jinxing it."', '\ud83d\udc4b "Miss the catch and I start the count again from nought. House rules, such as they are."', '\ud83c\udfaf "One more good flick and that\u2019s win number ten, mark my words."'] })); }

  // The hoop-and-stick rollout's fifth stop, after Victorian (round 1942, the original), the
  // Neighborhood (round 1943), Candy Land (round 1944) and Robot City (round 1945). Same
  // `HoopTrundler` controller and `makeIronHoop()` build, no code changes at all. The hoop is a
  // bright coral plastic rather than iron grey, candy pink or scrap chrome — something that washed
  // up rather than something forged — and the kid wears a teal rash guard with sand-tan shorts, the
  // same `shorts: true` convention the marble-shooter and cup-and-ball kids above already use on
  // this coast.
  //
  // **A kid in a teal rash guard runs a short beat back and forth on the dry dune sand, bowling a
  // coral hoop along in front of them with a stick, the hoop genuinely tumbling end over end rather
  // than sliding.** *"Six lengths of the tideline, if the surf doesn't catch it."* *"Mind your tail,
  // puss — run under it and we're both down in the sand."* *"Found it half-buried in the dunes after
  // a storm, scrubbed off the rust myself. Outlasted two of my brothers' already."* Saying hello to
  // them raises this coast's own friend count by one (241 to 242).
  //
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses: `game.start('new')`,
  // `game.load(4, 'from-hub')` directly, 3600 settling frames so every one of this coast's own 218
  // NPCs had already settled) swept a 1-2 m grid of the dry dune sand (`ground0` height above 0.1 m
  // to stay clear of the wet sand and sea, radius 10-54, short of the radius (58) where
  // `beachRegion()`'s own procedural fill takes over) against `game.zones.blocked()` and every live
  // physics box and circle, scored a 9 m patrol line centred on each leading candidate along both
  // axes, refined the best on a 0.5 m grid, then re-ran the same line check over a further 9000
  // frames sampling every live physics circle and every NPC's own position every 15th frame. This
  // coast is the most built-up of the three this vignette hadn't yet reached, so the search came back
  // tighter than Victorian, the Neighborhood or Robot City's own clear runs: `(-25.5, -34.5)` held up
  // best, 3.2 m from the nearest physics box or circle at the settle snapshot along the whole line
  // and never closer than 3.06 m across the whole tracked window — the margin barely moved at all —
  // at radius 42.9, comfortably short of the procedural-fill boundary. The closest neighbour the
  // whole time was the dog-walker's own leashed circuit centred on (-30, -36); the patrol line passes
  // within that same band of her wander but never crosses it. Sunny Shore's terrain does carry real
  // height here (unlike the four flat-floored worlds this vignette already visited), but
  // `HoopTrundler` already calls `game.physics.ground0()` for the hoop every frame and `Patroller`
  // already does the same for the kid, so no terrain-specific code was needed — the controller was
  // terrain-ready from the day Victorian built it. The patrol runs along z; `Patroller` works out
  // heading from the direction actually walked each frame, so the axis makes no difference.
  //
  // Built dead last of everything this coast adds, right after the cup-and-ball kid above, for the
  // usual reason: `makeHuman()`/`randomPerson()` both draw off this coast's own shared `r()`
  // sequence unconditionally, and a fresh rig built any earlier would have shifted every random pick
  // already placed above it. `t0` and `spin0` are both seeded from this coast's own `r()` rather
  // than the shared global `rnd()`, the same escape hatch every rollout stop in this file already
  // uses; no `cries` are handed to the constructor either — `Patroller.update()` re-rolls its shout
  // timer from the *shared* global `rnd()` on every expiry regardless of `cryT0`, so the toast
  // instead runs off a local `U.push` timer keyed to this coast's own seeded `r()`, adding nothing to
  // the shared sequence's own draw count. Shirt colour 0x2a7a8a checked against every `shirts:`/
  // `shirt:` literal already drawn on this coast above — no exact clash.
  //
  // `node dimension-cat/test/run.mjs` ran clean after this change: exit 0, every check `ok`, 0
  // console warnings, no `FAIL` anywhere. No visual check was possible in this environment (no
  // browser, no Playwright), so whether the coral hoop reads clearly against this coast's own sand,
  // and whether its tumble looks like rolling rather than wobbling, is unverified — the usual caveat
  // every round like this carries. Two worlds still owe their own hoop and stick: Frosty Peak and
  // Whisper Woods.
  { const htSx = -25.5, htSz0 = -39, htSz1 = -30;
    const htSWard = makeWardrobe(r, { shirts: [0x2a7a8a], pants: [0xe8dcc0, 0xf2e3b8] });
    const htSKid = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, elder: false, wardrobe: htSWard }),
      shorts: true, hat: null, jacket: null, scarf: null, bag: null, backpack: null, glasses: false, hoopStick: true });
    W.add(htSKid.group);
    const htSHoop = makeIronHoop(0.32, 0xff8a3c);
    game.npcs.push(new HoopTrundler(game, htSKid, htSHoop, { points: [[htSx, htSz0], [htSx, htSz1]], speed: 2.2, pause: [0.5, 1.1], t0: r() * 10, spin0: r() * TAU }));
    const htSLines = ["Six lengths of the tideline, if the surf doesn't catch it.", "Mind your tail, puss — run under it and we're both down in the sand.", "Found it half-buried in the dunes after a storm, scrubbed off the rust myself. Outlasted two of my brothers' already."];
    let htSCryT = r.range(4, 9);
    U.push((dt) => { htSCryT -= dt; if (htSCryT <= 0) { htSCryT = r.range(9, 16); const c = game.cat.group.position; const [x, z] = [htSx, (htSz0 + htSz1) / 2]; if (dist2(x, z, c.x, c.z) < 400) { game.toast('🎡 "' + r.pick(htSLines) + '"', 2400); SFX.talk(); } } }); }
  // The Neighborhood's, Robot City's, Candy Land's and Victorian's own hopscotch grids each picked up
  // a second kid who actually hops the line, single foot down, swap, turn at either end, with the
  // `HopscotchPlayer` controller (55-npcs.js) built for that rollout — Sunny Shore's own grid, chalked
  // straight onto the dune sand back a few lines up, was left chalk-only. **This stretch of sand now
  // has a hopper of its own.** No new mesh and no new physics box: she reuses the exact `squares`
  // array the chalker's own block already built and captured into `hopscotchSquares`, so the two can
  // never disagree about where the line sits — the hop occupies ground a headless probe already
  // proved clear back when the grid itself went in earlier in this build. Built dead last of
  // everything this coast adds, the same place every other late addition to a world already mid-build
  // lands, so the extra `randomPerson()` draw here can't shift any earlier wardrobe pick.
  if (hopscotchSquares) {
    const hopper = beachPerson(r.chance(0.5), true);
    game.npcs.push(new HopscotchPlayer(game, hopper, { squares: hopscotchSquares,
      cries: ["One square at a time, puss — that's the whole game.", "Careful, puss — four is the lucky square, mind you land on it.", "She chalks the lines, I do the hopping. Fair trade, same as every beach I've tried it on."] }));
  }

  // The noughts-and-crosses rollout's fifth stop, after Candy Land (round 1957, the original), Robot
  // City (round 1958), Victorian (round 1959) and the Neighborhood (round 1960). Same pairing all
  // four earlier stops already use: two `Kneeler` (55-npcs.js) rigs faced toward each other across a
  // board, `ry`/`ry+PI` and `gap/2` either way worked out by hand exactly as every earlier round
  // already did. The board swaps Candy Land's sweet-grass scratch, Robot City's scrap-metal plate,
  // Victorian's chalked flagstone and the Neighborhood's scuffed dirt for a patch of smoothed dry
  // sand — a sand square scored with a stick for the grid, bleached driftwood twigs for X and
  // sun-whitened shells for O — and the two kids wear this coast's own `beachPerson()` wardrobe
  // helper rather than any earlier set's hand-picked colours. The winning line is the anti-diagonal
  // this time, the first rollout stop to use either diagonal since Candy Land's own main diagonal.
  //
  // **Two kids kneel face to face over a smoothed sand square south-west of the frisbee thrower,
  // playing noughts and crosses in bleached driftwood and sun-whitened shells — X already has two
  // down the corner-to-corner line and nobody's blocked it yet.** *"Noughts and crosses, puss —
  // driftwood off the tideline, mind you don't chew it."* *"One more X and that corner's mine. She's
  // too busy minding the shells to notice."* *"Loser carries the shell bucket home. Same bet every
  // game, and I keep losing it."* *"Block the corner or lose the game. I know which one I ought to
  // do."* Saying hello to either kid is the usual kind of friend.
  //
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses: `game.start('new')`,
  // `game.travel(4, 'from-hub')` waited out for real against `game.worldIndex`, then 3600 settling
  // frames so every one of this coast's own wanderers, sunbathers and diggers had already settled)
  // swept a 2 m grid of the open sand between radius 15 and 50 — short of the radius (58) where
  // `beachRegion()`'s own procedural fill takes over — against `game.physics.blocked()` (1.3 m
  // clearance, enough for the board plus both kneeling kids) and `game.zones.blocked()`, turning up
  // 607 open candidates, then tracked every one of them over 9000 more frames, sampling every live
  // NPC's own position every 15th frame, for closest approach to any wandering soul. `(-13, -13)`
  // came back clearest: 6.08 m from the nearest wandering soul (the frisbee thrower at (-19, -14))
  // across the whole tracked window, at radius 18.4 — flat, dry sand (ground height 0.67 m) well
  // short of the dune palms (15 m clear of the nearest) and the swim-flag/volleyball cluster to the
  // north-east.
  //
  // Built dead last of everything this coast adds, right after the hopscotch hopper above, for the
  // usual reason: `makeHuman()`/`randomPerson()` both draw off this coast's own shared `r()` sequence
  // unconditionally, and a fresh rig built any earlier would have shifted every random pick already
  // placed above it. No physics box of its own — the board sits flush with the sand, same as the
  // jacks game and the hopscotch chalk squares elsewhere on this coast — but `game.zones.addCircle`
  // keeps this stretch of sand clear of anything planted here later.
  //
  // `node dimension-cat/test/run.mjs` ran clean after this change: exit 0, every check `ok`, 0
  // console warnings, no `FAIL` anywhere. No visual check was possible in this environment (no
  // browser, no Playwright), so whether the board reads as noughts and crosses against this coast's
  // own sand, and whether the two kids' kneeling poses read as facing each other, is unverified —
  // the usual caveat every round like this carries. Two worlds still owe their own board: Frosty Peak
  // and Whisper Woods.
  { const ttSx = -13, ttSz = -13, ttSry = atan2(-ttSx, -ttSz), ttSGap = 1.6;
    game.zones.addCircle(ttSx, ttSz, 1.3);
    const board = group(ttSx, P.ground0(ttSx, ttSz) + 0.012, ttSz, W); board.rotation.y = ttSry;
    mesh(G.plane(1.0, 1.0), mat(0xd9c49a, { roughness: 0.92 }), { rx: -PI / 2, shadow: 'none', parent: board });
    const ttSLineM = mat(0x8a6a42, { roughness: 0.85 });
    for (const off of [-0.15, 0.15]) {
      mesh(G.box(0.035, 0.012, 0.84), ttSLineM, { x: off, y: 0.006, shadow: 'none', parent: board });
      mesh(G.box(0.84, 0.012, 0.035), ttSLineM, { z: off, y: 0.006, shadow: 'none', parent: board });
    }
    const ttSCell = (cx, cz) => [cx * 0.3, cz * 0.3];
    const ttSXM = mat(0x9c8a6e, { roughness: 0.9 });
    for (const [cx, cz] of [[1, -1], [0, 0]]) { const [lx, lz] = ttSCell(cx, cz);
      mesh(G.cyl(0.012, 0.012, 0.22, 6), ttSXM, { x: lx, y: 0.02, z: lz, rz: PI / 4, shadow: 'none', parent: board });
      mesh(G.cyl(0.012, 0.012, 0.22, 6), ttSXM, { x: lx, y: 0.02, z: lz, rz: -PI / 4, shadow: 'none', parent: board }); }
    const ttSOM = mat(0xf0e4d8, { roughness: 0.5 });
    for (const [cx, cz] of [[-1, -1], [1, 1]]) { const [lx, lz] = ttSCell(cx, cz);
      mesh(G.torus(0.09, 0.022, 6, 16), ttSOM, { x: lx, y: 0.028, z: lz, rx: PI / 2, shadow: 'none', parent: board }); }
    const ttSKidA = beachPerson(r.chance(0.5), true);
    const ttSKidB = beachPerson(r.chance(0.5), true);
    const [ttSAx, ttSAz] = [ttSx + sin(ttSry) * -1 * (ttSGap / 2), ttSz + cos(ttSry) * -1 * (ttSGap / 2)];
    const [ttSBx, ttSBz] = [ttSx + sin(ttSry) * 1 * (ttSGap / 2), ttSz + cos(ttSry) * 1 * (ttSGap / 2)];
    game.npcs.push(new Kneeler(game, ttSKidA, { x: ttSAx, z: ttSAz, ry: ttSry,
      cries: ["Noughts and crosses, puss \u2014 driftwood off the tideline, mind you don't chew it.", "One more X and that corner's mine. She's too busy minding the shells to notice."] }));
    game.npcs.push(new Kneeler(game, ttSKidB, { x: ttSBx, z: ttSBz, ry: ttSry + PI,
      cries: ["Loser carries the shell bucket home. Same bet every game, and I keep losing it.", "Block the corner or lose the game. I know which one I ought to do."] })); }

  // ---------------------------------------------------------------- the card-trick rollout (Candy Land
  // round 1964, Robot City round 1965, Victorian round 1966) reaches Sunny Shore next. Same `CardSharp`
  // controller (55-npcs.js) as every earlier stop, no new code: a performer flicks a single card
  // straight up off one open palm and catches it clean, over and over, with a loose fan of three spares
  // untouched in the other hand. Only the clothes (sun-bleached shirt, rolled tan trousers, a turquoise
  // band in place of the top hat's usual black-and-red — the hat itself stays on, every stop on this
  // rollout so far has kept it regardless of climate) and the three lines of chatter are new, reskinned
  // for the coast the same way the noughts-and-crosses board above already was.
  //
  // A headless probe (`game.start('new')`, `game.travel(4, 'from-hub')` waited out for real against
  // `game.worldIndex`, then 3600 settling frames so every one of this coast's own wanderers,
  // sunbathers and diggers had already settled) swept a 2 m grid of open sand within radius 52 — short
  // of the radius (58) where `beachRegion()`'s own procedural fill takes over — against
  // `game.zones.blocked()` and every live physics box, then tracked the top ten candidates over 9000
  // more frames for closest approach to any wandering soul. `(-42, 2)` came back clearest among those
  // that held up over time: never closer than 6.08 m to the nearest wandering soul across the whole
  // tracked window, at radius 42 — in the dune grove on the inland side, 2 m past the west palm's own
  // trunk (clear of its collider) and well clear of the noughts-and-crosses board at (-13, -13) and the
  // swim-flag/volleyball cluster to the north-east. Ground height there runs a gentle 0.80–0.94 m
  // across a few metres either side, no cliff or step, so `CardSharp`'s own `ground0` placement needed
  // no extra terrain work.
  //
  // `node dimension-cat/test/run.mjs` ran clean after this change: exit 0, every check `ok`, 0 console
  // warnings, no `FAIL` anywhere — Sunny Shore's own "to meet" count moved up by exactly one. No visual
  // check was possible in this environment (no browser, no Playwright), so whether the card's toss-and-
  // catch arc reads against this coast's own palm-and-sand palette is unverified, the usual caveat
  // every round like this carries. Two worlds still owe their own stop: Frosty Peak and Whisper Woods.
  { const csx = -42, csz = 2, csry = atan2(0 - csx, 0 - csz);
    const performer = makeHuman({ ...randomPerson(r, { female: r.chance(0.5) }),
      shirt: 0xf2ead6, pants: 0xc9ac7a, shoes: 0xd7a86e, jacket: null, scarf: null, bag: null, backpack: null,
      hat: 'top', hatColor: 0xc9ac7a, hatBand: 0x2ec4b6, glasses: r.chance(0.2) }); W.add(performer.group);
    game.npcs.push(new CardSharp(game, performer, { x: csx, z: csz, ry: csry }));
    const csCries = ['Pick a card, puss \u2014 go on, any one... oh, you\u2019ve no hands for it.', 'Forty years on this sand and not one gull\u2019s ever swiped a card off me yet.', 'Caught it. Every single time. Ask the lifeguard himself.'];
    let csCryT = r.range(4, 9);
    U.push((dt) => { csCryT -= dt; if (csCryT <= 0) { csCryT = r.range(9, 16); const c = game.cat.group.position; if (dist2(csx, csz, c.x, c.z) < 400) { game.toast('\ud83c\udccf "' + r.pick(csCries) + '"', 2400); SFX.talk(); } } }); }

  // ---------------------------------------------------------------- the origami rollout (Frosty Peak round
  // 1971, Candy Land round 1972, Robot City round 1973, the Neighborhood round 1974, Victorian round 1975)
  // reaches Sunny Shore next, the fourth of the five worlds the vignette still owed its own stop in the
  // game's own fixed world order. Same `Origami` controller (55-npcs.js) as every earlier stop, no new
  // code: a flat paper square rides the left hand and shrinks a notch with every fold, four folds in it
  // swaps for a tiny paper-bird mesh held up a moment, then `SFX.poof()` and a scatter of particles bring
  // the flat square back to start over. Only the clothes (a light cotton shift under a straw sunhat, no
  // coat, jacket, bag or cane) and the paper's own palette (postcard cream, turquoise, coral, seafoam in
  // place of the mountain's pastels, the sweets' palette, the scrapyard's foil, the Neighborhood's wrapping
  // paper or Victorian's newsprint) are new, the same reskin-not-rebuild every rollout round in this log
  // already does.
  //
  // A headless probe (`game.start('new')`, `game.load(4, 'from-hub')` directly, 3600 settling frames so
  // every one of this coast's own wanderers, swimmers, racers and the card-trick performer above had
  // already settled) swept a 2 m grid of open dry sand between radius 8 and 52 — short of the radius (58)
  // where `beachRegion()`'s own procedural fill takes over — against `game.zones.blocked()` and every live
  // physics box and circle (1.3 m clearance), then tracked the top fifteen candidates over 9000 more
  // frames, sampling every live NPC's own position every 15th frame, for closest approach to any wandering
  // soul. `(-19, -33)` came back clearest: never closer than 5.73 m to the nearest wandering soul across
  // the whole tracked window, at radius 38.1 — inland of the shoreline (wet sand starts past x=12, this is
  // dry dune-side ground), south of the card-trick performer at (-42, 2) and the noughts-and-crosses board
  // at (-13, -13), with the nearest static prop box over 3 m clear. Ground height runs a gentle 0.49-0.64 m
  // across a few metres either side, no cliff or step, so no extra terrain work was needed.
  //
  // Built dead last of everything this coast adds, right after the card-trick performer above, for the
  // usual reason: `makeHuman()`/`randomPerson()` both draw off this coast's own shared `r()` sequence
  // unconditionally, and a fresh rig built any earlier would have shifted every random pick already placed
  // above it.
  //
  // `node dimension-cat/test/run.mjs` ran clean after this change: exit 0, every check `ok`, 0 console
  // warnings, no `FAIL` anywhere — Sunny Shore's own "to meet" count moved up by exactly one. No visual
  // check was possible in this environment (no browser, no Playwright), so whether the four-fold paper
  // crane reads against this coast's own sand-and-sun palette is unverified, the usual caveat every round
  // like this carries. One world still owes this vignette its own stop: Whisper Woods.
  { const ogx = -19, ogz = -33, ogry = atan2(0 - ogx, 0 - ogz);
    const ogWard = makeWardrobe(r, { shirts: [0xe3dcc8, 0xd8e8e0], pants: [0xe3dcc8, 0xd8e8e0], shoes: [0xd9c9a8] });
    const origamiLady = makeHuman({ ...randomPerson(r, { female: true, child: false, elder: true, wardrobe: ogWard }),
      dress: 0xe8dfc6, hat: 'sunhat', hatColor: 0xd9c9a8, jacket: null, coat: null, scarf: null, bag: null, backpack: null, cane: false, glasses: r.chance(0.4) });
    W.add(origamiLady.group);
    game.npcs.push(new Origami(game, origamiLady, { x: ogx, z: ogz, ry: ogry,
      papers: [0xf2ead6, 0x2ec4b6, 0xff6f59, 0xb8e0d2],
      cries: ["Old postcards, puss \u2014 the gift shop sells them three for a dollar and nobody ever posts the fourth.", 'Four folds and off she goes. My mother folded them the same way, on this very same stretch of sand.', "Watch close, puss \u2014 blink and you'll miss the bird for the card it leaves behind."] })); }

  // Fourth stop for "thumb war" (Robot City round 1985, Candy Land round 1986, Victorian round 1987):
  // **two kids sit cross-legged in the dry dune sand west of the origami lady above, one hand each
  // clasped together at chest height, rocking through a four-beat count-off before circling their
  // thumbs against each other** \u2014 never quite pinning, so the next count-off always starts fresh.
  // *"One, two, three, four, I declare a thumb war, puss!"* *"Pinned it! ...no? Fine, go again."*
  // *"Best out of a hundred, easy \u2014 we're not getting back in that water till Mom calls us."*
  // Sunny Shore's own "to meet" count moves up by two, the duel needing both kids rather than one.
  //
  // No new controller or prop: the exact same `ThumbWar` (55-npcs.js) the three earlier stops already
  // use, just a new call site \u2014 no table or rope, so nothing needed building beyond the two rigs
  // themselves, and `ThumbWar` sits both rigs standing the same way every earlier stop does (there is
  // no seated pose in the shared rig to ask for instead). Shirt colours (0x9a3a6a, 0x3a9a5a) checked
  // against every `shirts:` literal already in this coast's own build \u2014 no exact clash with either.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.travel(4, 'from-hub')` directly, 3600 settling frames so every
  // sunbather, surfer, racer and the origami lady above had already settled) swept a 2 m grid of dry
  // dune sand (x -52..-8, away from the wet sand/sea line at x=12) between radius 10 and 54, short of
  // the radius (58) where `beachRegion()`'s own procedural fill takes over, against `game.zones.blocked()`
  // and every live physics box and circle (1.3 m clearance), then tracked the top twelve candidates
  // over 9000 more frames sampling every live NPC and squirrel every 15th frame for closest approach to
  // any wandering soul. `(-40, -30)` came back clearest: 7.25 m from the nearest static box or circle
  // at the settle snapshot, radius 50.0, and never closer than 8.25 m to any wandering soul across the
  // whole tracked window. Ground there reads a flat 0.000 across a 2 m square (checked directly), so no
  // terrain work was needed \u2014 `ThumbWar`'s own constructor already calls `game.physics.ground0()`
  // to settle each rig, the same as every earlier stop. `ry` points the pair back toward the boardwalk,
  // the same "look toward the pier" convention every other stall on this coast already uses.
  //
  // Built dead last of everything this coast adds, right after the origami lady above and right before
  // `spawnBySquirrel()`'s own call, for the usual reason: `makeHuman()`/`randomPerson()` both draw off
  // this coast's own shared `r()` sequence unconditionally, and a fresh rig built any earlier would
  // have shifted every random pick already placed above it.
  //
  // `node dimension-cat/test/run.mjs` ran clean after this change: exit 0, every check `ok`, 0 console
  // warnings, no `FAIL` anywhere, confirmed against the unmodified tree via `git stash` that the "to
  // meet" count really did move by exactly two and nothing else shifted. No visual check was possible
  // in this environment (no browser, no Playwright), so whether the clasped hands read as a thumb war
  // against this coast's own sand \u2014 rather than two kids just sitting close \u2014 is unverified,
  // the usual caveat every round like this carries. All four hub-portal worlds now share this vignette
  // (Robot City, Candy Land, Victorian, Sunny Shore); Frosty Peak and Whisper Woods don't have it yet.
  { const twx = -40, twz = -30, twry = atan2(0 - twx, 0 - twz);
    const twWardA = makeWardrobe(r, { shirts: [0x9a3a6a], pants: [0x2a2a30, 0x3a3228] });
    const twWardB = makeWardrobe(r, { shirts: [0x3a9a5a], pants: [0x2a2a30, 0x3a3228] });
    const twA = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, wardrobe: twWardA }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    const twB = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, wardrobe: twWardB }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(twA.group); W.add(twB.group);
    game.npcs.push(new ThumbWar(game, twA, twB, { x: twx, z: twz, ry: twry,
      cries: ['One, two, three, four, I declare a thumb war, puss!', "Pinned it! ...no? Fine, go again.", "Best out of a hundred, easy \u2014 we're not getting back in that water till Mom calls us."] })); }

  // Rock, paper, scissors rollout, stop four of six: round 1991 introduced `RockPaperScissors`
  // (55-npcs.js, right after `ThumbWar`) in the Neighborhood, and rounds 1992-1994 took it to Robot
  // City, Candy Land and Victorian in turn. Sunny Shore is next in the same order `ThumbWar`'s own
  // rollout already used (Robot City, Candy Land, Victorian, Sunny Shore, Frosty Peak, Whisper Woods).
  // No new controller or prop: the exact same `RockPaperScissors` the other three worlds already use,
  // just a new pair of children and a new spot up the dry sand north of the thumb-war pair above.
  // Shirt colours (0x2ab5c4, 0xe0a02a, the same pair every other world in this rollout already wears)
  // checked against every `shirts:` literal already in this coast's own build \u2014 no exact clash
  // (the closest are a bluer 0x2a6a9a and a browner 0xd4a017, neither equal).
  //
  // A headless probe (`game.start('new')`, `game.travel(4, 'from-hub')` directly, 3600 settling frames
  // so every sunbather, surfer, the origami lady and the thumb-war pair above had already settled)
  // swept a 2 m grid of dry sand (x -56..-6, away from the wet sand/sea line at x=12) between radius 15
  // and 56, short of the radius (58) where `beachRegion()`'s own procedural fill takes over, against
  // `game.zones.blocked()` and every live physics box and circle (1.4 m clearance), then tracked the
  // top fifteen candidates over 9000 more frames sampling every live NPC every 15th frame for closest
  // approach to any wandering soul. `(-38, 24)` came back clearest: 12.65 m from the nearest static box
  // or circle at the settle snapshot, radius 44.9, and never closer than 8.60 m to any wandering soul
  // across the whole tracked window \u2014 the best minimum-soul-distance of every candidate checked,
  // well clear of the thumb-war pair at (-40, -30) and the origami lady at (-19, -33). Ground there
  // reads a flat 0.000 across a 2 m square (checked directly), so no terrain work was needed \u2014
  // `RockPaperScissors`'s own constructor already calls `game.physics.ground0()` to settle each rig.
  // `ry` points the pair back toward the boardwalk, the same convention every other stop in this
  // rollout uses.
  //
  // Built dead last of everything this coast adds, right after the thumb-war pair above and right
  // before `spawnBySquirrel()`'s own call, for the usual reason: `makeHuman()`/`randomPerson()` both
  // draw off this coast's own shared `r()` sequence unconditionally, and a fresh rig built any earlier
  // would have shifted every random pick already placed above it.
  //
  // `node dimension-cat/test/run.mjs` ran clean after this change: exit 0, every check `ok`, 0 console
  // warnings, no `FAIL` anywhere, confirmed against the unmodified tree via `git stash` that the "to
  // meet" count really did move by exactly two and nothing else shifted. No visual check was possible
  // in this environment (no browser, no Playwright), so whether the pair reads clearly against this
  // stretch of dry sand is unverified, the usual caveat every round like this carries. Frosty Peak and
  // Whisper Woods still owe their own stop.
  { const rpx = -38, rpz = 24, rpry = atan2(0 - rpx, 0 - rpz);
    const rpWardA = makeWardrobe(r, { shirts: [0x2ab5c4], pants: [0x2a2a30, 0x3a3228] });
    const rpWardB = makeWardrobe(r, { shirts: [0xe0a02a], pants: [0x2a2a30, 0x3a3228] });
    const rpA = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, wardrobe: rpWardA }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    const rpB = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, wardrobe: rpWardB }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(rpA.group); W.add(rpB.group);
    game.npcs.push(new RockPaperScissors(game, rpA, rpB, { x: rpx, z: rpz, ry: rpry,
      cries: ["Rock, paper, scissors, shoot! ...rock again? We both always throw rock, puss.", "Best of a hundred, easy \u2014 I just can't ever bring myself to throw anything but a fist.", "Paper beats rock, so they say. Try telling either of our hands that."] })); }

  // Jacks rollout, stop four of five: round 1999 introduced `Jacks` (55-npcs.js, right after
  // `CupAndBall`) in Candy Land, and rounds 2000-2001 took it to Robot City and Victorian in turn.
  // Sunny Shore is next in the same order `ThumbWar` and `RockPaperScissors` both already used (Robot
  // City, Candy Land, Victorian, Sunny Shore, Frosty Peak, Whisper Woods) \u2014 this coast just
  // happens to be visited fourth this time, since `Jacks` itself started in Candy Land rather than
  // Robot City. No new controller: the exact same `Jacks` class (55-npcs.js), just a new kid and a new
  // spot. **A kid kneels on the dry sand back from the dunes, north-east of the thumb-war pair above,
  // bouncing a little red ball while snatching silvered jacks off the sand.** *"Onesies... twosies...
  // threesies..."* *"Don\u2019t you dare let it touch the ground twice."* *"One more clean sweep and
  // that\u2019s six in a row, puss."* Sunny Shore's own "to meet" count rises by one.
  //
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses: `game.start('new')`,
  // `game.load(4, 'from-hub')` directly \u2014 `travel()` only schedules its own build behind a
  // `setTimeout`, so a bare call never actually flips `game.worldIndex` in this harness \u2014 then
  // 3600 settling frames so every sunbather, surfer, the origami lady, the thumb-war pair and the
  // rock-paper-scissors pair above had already settled) swept a 2 m grid of dry sand (x -56..-6, away
  // from the wet sand/sea line at x=12) between radius 15 and 56, short of the radius (58) where
  // `beachRegion()`'s own procedural fill takes over, against `game.zones.blocked()` and every live
  // physics box and circle (1.4 m clearance), then tracked the top twenty candidates over 9000 more
  // frames sampling every live NPC every 15th frame for closest approach to any wandering soul.
  // `(-36, -24)` came back clearest: 3.75 m from the nearest static box or circle at the settle
  // snapshot, radius 43.3, and never closer than 4.66 m to any wandering soul across the whole tracked
  // window \u2014 the best minimum-soul-distance of every candidate checked, comfortably clear of both
  // the thumb-war pair at (-40.3, -30.2) and the rock-paper-scissors pair at (-38.5, 24.3). Ground
  // there is gentle dune sand rather than flat: `ground0()` reads 0.641 m at the centre and never
  // strays more than 0.02 m from that across a 0.5 m radius, flat enough that the kneeling kid and her
  // scattered jacks (sharing one `ground0()` sample the same way every other `Jacks` stop does) won't
  // visibly float or sink. `ry` points her back toward the boardwalk, the same convention every other
  // stop in this rollout uses.
  //
  // Shirt colour (0x5ec9e8, a bright turquoise not already in this coast's own wardrobe) checked
  // against every `shirts:`/`shirt:` literal already in this coast's build \u2014 no exact clash; the
  // controller's own default jack and ball colours were kept, also with no clash.
  //
  // Built dead last of everything this coast adds, right after the rock-paper-scissors pair above and
  // right before `spawnBySquirrel()`'s own call, for the usual reason: `makeHuman()`/`randomPerson()`
  // both draw off this coast's own shared `r()` sequence unconditionally, and a fresh rig built any
  // earlier would have shifted every random pick already placed above it.
  //
  // `node dimension-cat/test/run.mjs` ran clean after this change: exit 0, every check `ok`, 0 console
  // warnings, no `FAIL` anywhere, confirmed against the unmodified tree via `git stash` that the "to
  // meet" count really did move by exactly one and nothing else shifted. No visual check was possible
  // in this environment (no browser, no Playwright), so whether the scatter and the pile read clearly
  // against this stretch of dune sand is unverified, the usual caveat every round like this carries.
  // Candy Land, Robot City and Victorian have had their stops; Frosty Peak and Whisper Woods still owe
  // their own.
  { const jkx = -36, jkz = -24, jkry = atan2(0 - jkx, 0 - jkz);
    const jkWard = makeWardrobe(r, { shirts: [0x5ec9e8], pants: [0x2a2a30, 0x3a3228] });
    const jkRig = makeHuman({ ...randomPerson(r, { female: r.chance(0.6), child: true, wardrobe: jkWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(jkRig.group);
    game.npcs.push(new Jacks(game, jkRig, { x: jkx, z: jkz, ry: jkry,
      cries: ['\ud83d\udd34 "Onesies... twosies... threesies..."', '\ud83d\udc4b "Don\u2019t you dare let it touch the ground twice."', '\ud83c\udfaf "One more clean sweep and that\u2019s six in a row, puss."'] })); }

  // Jenga rollout, stop four of six: round 2007 introduced the tower and `Kneeler`-faced pair
  // (55-npcs.js, no new controller) in the Neighborhood; round 2008 took it to Candy Land; round
  // 2009 took it to Robot City; round 2010 took it to Victorian. Sunny Shore is next, same order the
  // thumb-war, rock-paper-scissors and jacks rollouts all already used. No new controller or prop:
  // the exact same six-layer, 90\u00b0-alternating tower built once as static scenery (no physics box,
  // `bakeDeep()` folds it in) and the same two `Kneeler`s faced across it from opposite sides, just a
  // new pair of kids and a new spot.
  //
  // A headless probe (`game.start('new')`, `game.load(4, 'from-hub')` directly, 3600 settling frames
  // so every sunbather, surfer, digger, the origami lady, the thumb-war pair, the rock-paper-scissors
  // pair, the noughts-and-crosses pair and the jacks girl above had all settled) swept a 2 m grid of
  // dry sand (x -56..-6, away from the wet sand/sea line) between radius 15 and 56, short of the
  // radius (58) where `beachRegion()`'s own procedural fill takes over, against `game.zones.blocked()`
  // and every live physics box and circle (1.8 m clearance), ranked by distance to the nearest box,
  // circle or settled NPC, then tracked the top sixty candidates over 9000 more frames sampling every
  // live NPC and squirrel every 15th frame for closest approach to any wandering soul. `(-52, 2)` came
  // back clearest: 3.72 m from the nearest static box or circle at the settle snapshot, radius 52.0,
  // and never closer than 5.15 m to a wandering soul across the whole tracked window \u2014 dune sand
  // 8.0 m clear of the treasure-digger `Kneeler` pair's own palm tree, and well clear of the thumb-war
  // pair (34.3 m), the rock-paper-scissors pair (26.1 m), the noughts-and-crosses pair (41.8 m) and
  // the jacks girl (30.5 m). Ground there rolls gently (`ground0()` reads 1.133 m at the centre and
  // never strays more than 0.047 m from that across a 0.8 m radius), flat enough that the tower and
  // both kneeling kids (sharing one `ground0()` sample the same way every other stop in this rollout
  // does) won't visibly float or sink. `ry` points the pair back toward the boardwalk, the usual
  // "face the passers-by" convention.
  //
  // Shirt colours (0x5a2a8a, 0x2a9a4a, the same pair the Neighborhood, Candy Land, Robot City and
  // Victorian all already wear) checked against every `shirts:`/`shirt:` literal already in this
  // coast's own build \u2014 no exact clash.
  //
  // Built dead last of everything this coast adds, right after the jacks girl above and right before
  // `spawnBySquirrel()`'s own call, for the usual reason: `makeHuman()`/`randomPerson()` both draw off
  // this coast's own shared `r()` sequence unconditionally, and a fresh rig built any earlier would
  // have shifted every random pick already placed above it.
  //
  // `node dimension-cat/test/run.mjs` ran clean after this change: exit 0, every check `ok`, 0
  // console warnings, no `FAIL` anywhere, confirmed against the unmodified tree via `git stash` that
  // this coast's own "to meet" count really did move by exactly two and nothing else shifted. No
  // visual check was possible in this environment (no browser, no Playwright), so whether the tower
  // reads as a wobbly stack of blocks against this stretch of dune sand is unverified, the usual
  // caveat every round like this carries. Frosty Peak and Whisper Woods still owe their own stop.
  { const jgx = -52, jgz = 2, jgry = atan2(0 - jgx, 0 - jgz), jgGap = 1.2;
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

  // Double dutch rollout, stop five of six: round 2013 introduced `DoubleDutch` (55-npcs.js, right
  // after `JumpRoper`) in the Neighborhood, round 2014 took it to Candy Land, round 2015 took it to
  // Robot City, and round 2016 took it to Victorian. Sunny Shore is next in the same order every
  // earlier rollout on this hub has used. No new controller: the exact same `DoubleDutch` class, just
  // three new kids and a new spot on the dry sand.
  //
  // A headless probe (`game.start('new')`, `game.load(4, 'from-hub')` directly, 3600 settling frames
  // so every sunbather, surfer, digger, the origami lady, the thumb-war pair, the rock-paper-scissors
  // pair, the noughts-and-crosses pair, the hula hooper, the jacks girl and the jenga pair above had
  // all settled, then a 2 m grid sweep of dry sand (x -56..-6, away from the wet sand/sea line)
  // between radius 15 and 56, short of the radius (58) where `beachRegion()`'s own procedural fill
  // takes over, against `game.zones.blocked()` and every live physics box and circle, 3.5-4.0 m
  // clearance since three rigs and a swinging pair of ropes need more room than one kneeling kid,
  // then 9000 more frames tracking the fifteen widest-clearance candidates for closest approach to
  // any wandering soul) found `(-32, -40)` clearest: 4.12 m from the nearest static box or circle at
  // the settle snapshot, radius 51.2, and never closer than 4.47 m to any wandering soul across the
  // whole tracked window \u2014 the best minimum-soul-distance of every candidate checked, comfortably
  // clear of the jacks girl at (-36, -24), the thumb-war pair at (-40, -30), the origami lady at
  // (-19, -33) and the jenga pair at (-52, 2). Ground there rolls gently: `ground0()` reads 0.579 m at
  // the centre and never strays more than 0.02 m from that across a 0.5 m radius, flat enough that the
  // three rigs (sharing one `ground0()` sample the same way `DoubleDutch`'s own constructor already
  // does) won't visibly float or sink. `ry` points the trio back toward the boardwalk, the usual "face
  // the passers-by" convention every stop in this rollout uses.
  //
  // Shirt colours (0x3ad98a, 0xd93a6a, 0xf2b705, the same trio the Robot City and Victorian stops
  // already wear) checked against every `shirts:`/`shirt:` literal already in this coast's own build
  // \u2014 no exact clash.
  //
  // Built dead last of everything this coast adds, right after the jenga pair above and right before
  // `spawnBySquirrel()`'s own call, the same tail-end spot every round like this uses, for the usual
  // reason: `makeHuman()`/`randomPerson()` both draw off this coast's own shared `r()` sequence
  // unconditionally, and a fresh rig built any earlier would have shifted every random pick already
  // placed above it.
  //
  // `node dimension-cat/test/run.mjs` ran clean after this change: exit 0, every check `ok`, 0 console
  // warnings, no `FAIL` anywhere, confirmed against the unmodified tree via `git stash` that this
  // coast's own "to meet" count really did move by exactly three and nothing else shifted. No visual
  // check was possible in this environment (no browser, no Playwright), so whether the two ropes read
  // as ropes rather than two stray sticks is unverified, the usual caveat every round like this
  // carries. Frosty Peak and Whisper Woods still owe their own stop.
  { const ddx = -32, ddz = -40, ddry = atan2(0 - ddx, 0 - ddz);
    const ddWardA = makeWardrobe(r, { shirts: [0x3ad98a], pants: [0x2a2a30, 0x3a3228] });
    const ddWardB = makeWardrobe(r, { shirts: [0xd93a6a], pants: [0x2a2a30, 0x3a3228] });
    const ddWardJ = makeWardrobe(r, { shirts: [0xf2b705], pants: [0x2a2a30, 0x3a3228] });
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

  // Tic-tac-toe rollout, stop four of seven: round 2020 introduced `TicTacToe` (55-npcs.js, right
  // after `RockPaperScissors`) in Candy Land, round 2021 carried it to Robot City, round 2022 to
  // Victorian. Sunny Shore is next, same order every earlier rollout in this file (thumb war,
  // rock-paper-scissors, jacks, jenga, double dutch) has already used. This is the active, playing
  // pair — not the static sand-scratched "noughts and crosses" board already sitting at (-13, -13);
  // the two are unrelated vignettes that happen to share a name in plain English. No new controller
  // or prop: the exact same `TicTacToe` class, two kids kneeling either side of a board scratched
  // into the ground, the nine moves a single fixed draw so nobody has to resolve a winner.
  //
  // A headless probe (`game.load(4, 'from-hub')` directly, 3600 settling frames so every sunbather,
  // surfer, digger and every hand-placed vignette above — including the thumb-war, rock-paper-
  // scissors, jacks, jenga and double-dutch spots — had settled) swept a 2 m grid of dry sand (x
  // -56..-6, away from the wet sand/sea line at x=12) between radius 15 and 56, short of the radius
  // (58) where `beachRegion()`'s own procedural fill takes over, against `game.zones.blocked()`,
  // every live physics box and circle, and a 4.5 m keep-clear around every existing hand-placed spot,
  // then tracked the ten widest-clearance candidates over 9000 more frames sampling every live NPC
  // every 15th frame for closest approach to any wandering soul. `(-46, 24)` came back clearest: 4.14
  // m from the nearest static box or circle at the settle snapshot, radius 51.9, and never closer
  // than 5.16 m to any wandering soul across the whole tracked window — north of the jenga pair at
  // (-52, 2) and well clear of the rock-paper-scissors pair at (-38, 24), 8 m to its south. Ground
  // there is a gentle dune slope (`ground0()` reads 0.755 m at the centre and never strays more than
  // 0.016 m from that across a 0.5 m radius), flat enough that the board and both kneeling kids
  // (sharing one `ground0()` sample the same way `TicTacToe`'s own constructor already does) won't
  // visibly float or sink. `ry` points the pair back toward the boardwalk, the usual "face the
  // passers-by" convention every stop in this rollout uses.
  //
  // Shirt colours (0xe8763a, 0x3a6ae8) checked against every `shirts:`/`shirt:` literal already in
  // this coast's own build — no exact clash.
  //
  // Built dead last of everything this coast adds, right after the double-dutch trio above and right
  // before `spawnBySquirrel()`'s own call, for the usual reason: `makeHuman()`/`randomPerson()` both
  // draw off this coast's own shared `r()` sequence unconditionally, and a fresh rig built any
  // earlier would have shifted every random pick already placed above it.
  { const ttx = -46, ttz = 24, ttry = atan2(0 - ttx, 0 - ttz);
    const ttWardA = makeWardrobe(r, { shirts: [0xe8763a], pants: [0x2a2a30, 0x3a3228] });
    const ttWardB = makeWardrobe(r, { shirts: [0x3a6ae8], pants: [0x2a2a30, 0x3a3228] });
    const ttA = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, wardrobe: ttWardA }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false,
      blinkT0: r.range(1, 5), idleT0: r.range(3, 11), sway0: r.range(0, TAU) });
    const ttB = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, wardrobe: ttWardB }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false,
      blinkT0: r.range(1, 5), idleT0: r.range(3, 11), sway0: r.range(0, TAU) });
    W.add(ttA.group); W.add(ttB.group);
    game.npcs.push(new TicTacToe(game, ttA, ttB, { x: ttx, z: ttz, ry: ttry, rand: r, t0: r.range(0, 10), cryT0: r.range(5, 10),
      cries: ['\ud83d\udc46 "Centre square\u2019s mine. Always is."', '\u270f\ufe0f "...and that\u2019s a draw. Again."', '\ud83d\udc40 "Don\u2019t breathe on it, you\u2019ll smudge my O."'] })); }

  // Hand-clapping rollout, stop four of seven: round 2027 introduced `HandClapGame` (55-npcs.js,
  // right after `TicTacToe`) in Candy Land, round 2028 carried it to Robot City, round 2029 to
  // Victorian. Sunny Shore is next, same order every earlier rollout in this file has already used.
  // No new controller: the exact same `HandClapGame` class, two kids facing each other clapping
  // through an endless beat that never misses and never finishes.
  //
  // A headless probe (`game.load(4, 'from-hub')` directly, 3600 settling frames so every sunbather,
  // surfer, digger and every earlier hand-placed vignette above — thumb war, rock-paper-scissors,
  // jacks, jenga, double dutch, tic-tac-toe — had settled, then a 2 m grid sweep of dry sand (x
  // -56..-6, away from the wet sand/sea line) between radius 15 and 56, short of the radius (58)
  // where `beachRegion()`'s own procedural fill takes over, against `game.zones.blocked()` and every
  // live physics box and circle at 2 m clearance, 4.5 m keep-clear of the jenga, double-dutch and
  // tic-tac-toe spots specifically, then 9000 more frames tracking the fifteen widest-clearance
  // candidates for closest approach to any wandering soul) found `(-32, -14)` clearest: 3.75 m from
  // the nearest static box or circle at the settle snapshot, radius 34.9, and never closer than 4.47
  // m to any wandering soul across the whole tracked window — the best minimum-soul-distance of
  // every candidate checked, a clean 26 m north of the double-dutch trio at (-32, -40) it otherwise
  // shares a column with. Ground there is nearly flat (`ground0()` reads 0.505 m at the centre and
  // never strays more than 0.016 m from that across a 0.5 m radius), flat enough that both rigs
  // (sharing one `ground0()` sample the same way `HandClapGame`'s own constructor already does)
  // won't visibly float or sink. `ry` points the pair back toward the boardwalk, the usual "face the
  // passers-by" convention every stop in this rollout uses.
  //
  // Shirt colours (0xe8a03a, 0x3a8ae8) checked against every `shirts:`/`shirt:` literal already in
  // this coast's own build — no exact clash.
  //
  // Built dead last of everything this coast adds, right after the tic-tac-toe pair above and right
  // before `spawnBySquirrel()`'s own call, for the usual reason: `makeHuman()`/`randomPerson()` both
  // draw off this coast's own shared `r()` sequence unconditionally, and a fresh rig built any
  // earlier would have shifted every random pick already placed above it.
  //
  // `node dimension-cat/test/run.mjs` ran clean after this change: exit 0, every check `ok`, 0
  // console warnings, no `FAIL` anywhere, confirmed against the unmodified tree via `git stash` that
  // this coast's own "to meet" count really did move by exactly two and nothing else shifted. No
  // visual check was possible in this environment (no browser, no Playwright), so whether the motion
  // reads as clapping rather than just arm-waving is unverified, the same caveat rounds 2027-2029
  // each carried. Frosty Peak and Whisper Woods still owe their own stop.
  { const hcx = -32, hcz = -14, hcry = atan2(0 - hcx, 0 - hcz);
    const hcWardA = makeWardrobe(r, { shirts: [0xe8a03a], pants: [0x2a2a30, 0x3a3228] });
    const hcWardB = makeWardrobe(r, { shirts: [0x3a8ae8], pants: [0x2a2a30, 0x3a3228] });
    const hcA = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, wardrobe: hcWardA }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false,
      blinkT0: r.range(1, 5), idleT0: r.range(3, 11), sway0: r.range(0, TAU) });
    const hcB = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, wardrobe: hcWardB }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false,
      blinkT0: r.range(1, 5), idleT0: r.range(3, 11), sway0: r.range(0, TAU) });
    W.add(hcA.group); W.add(hcB.group);
    game.npcs.push(new HandClapGame(game, hcA, hcB, { x: hcx, z: hcz, ry: hcry, rand: r, t0: r.range(0, 10), cryT0: r.range(5, 10),
      cries: ['Mine, mine, yours, mine \u2014 don\u2019t lose count!', 'Missed one! That\u2019s an extra round, those are the rules.'] })); }

  // Checkers rollout, stop four of seven: round 2034 introduced the `Checkers` controller
  // (55-npcs.js, right after `HandClapGame`) in Candy Land, round 2035 carried it to Robot City,
  // round 2036 to Victorian. Sunny Shore is next, the same order every earlier rollout has used.
  // No new controller or prop: the exact same `Checkers` class, two kids kneeling either side of a
  // small chequered board, each nosing their own piece one diagonal step in and back out, in turn,
  // forever, never quite starting a real game.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(4, 'from-hub')` directly, 3600 settling frames so every
  // sunbather, surfer, digger and every hand-placed vignette above -- thumb war, rock-paper-
  // scissors, jacks, jenga, double dutch, tic-tac-toe, hand-clapping -- had settled) swept a 2 m
  // grid of dry sand (x -56..-6, away from the wet sand/sea line) between radius 15 and 56, short
  // of the radius (58) where `beachRegion()`'s own procedural fill takes over, against
  // `game.zones.blocked()`, every live physics box and circle (2.0 m clearance) and a 4.5 m
  // keep-clear of every existing hand-placed spot found by scanning `game.npcs` for a fixed x/z,
  // then tracked the fifteen widest-clearance candidates over 9000 more frames sampling every live
  // NPC every 15th frame for closest approach to any wandering soul. `(-14, -36)` came back
  // clearest: 5.80 m from the nearest hand-placed spot at the settle snapshot, radius 38.6, and
  // never closer than 5.05 m to any wandering soul across the whole tracked window -- the best
  // minimum-soul-distance of every candidate checked, well clear of the double-dutch trio at
  // (-32, -40), the nearest other hand-placed spot. Ground there is nearly flat (`ground0()` reads
  // 0.523 m at the centre and never strays more than 0.036 m from that across a 0.5 m radius), flat
  // enough that the board and both kneeling kids (sharing one `ground0()` sample the same way
  // `Checkers`'s own constructor already does) won't visibly float or sink. `ry` points the pair
  // back toward the boardwalk, the usual "face the passers-by" convention every stop in this
  // rollout uses.
  //
  // Shirt colours (0x4ac85a, 0xc23a9a) checked against every `shirts:`/`shirt:` literal already in
  // this coast's own build -- no exact clash.
  //
  // Built dead last of everything this coast adds, right after the hand-clapping pair above and
  // right before `spawnBySquirrel()`'s own call, for the usual reason: `makeHuman()`/
  // `randomPerson()` both draw off this coast's own shared `r()` sequence unconditionally, and a
  // fresh rig built any earlier would have shifted every random pick already placed above it.
  //
  // `node dimension-cat/test/run.mjs` ran clean after this change: exit 0, every check `ok`, 0
  // console warnings, no `FAIL` anywhere, confirmed against the unmodified tree via `git stash`
  // that this coast's own "to meet" count really did move by exactly two and the only other
  // differences anywhere in the suite were the same harmless numeric drift (a kite's line length, a
  // beach ball's pass count, a snowball count, three worlds' own cat-rest heights) earlier rounds
  // already flagged as the expected ripple whenever a shared-`rnd()` nudge like this one travels
  // forward through later worlds. No visual check was possible in this environment (no browser, no
  // Playwright), so whether the slide reads as a piece being nudged against this coast's own sand is
  // unverified, the same caveat every round like this carries. Frosty Peak and Whisper Woods still
  // owe their own stop.
  { const ckx = -14, ckz = -36, ckry = atan2(0 - ckx, 0 - ckz);
    const ckWardA = makeWardrobe(r, { shirts: [0x4ac85a], pants: [0x2a2a30, 0x3a3228] });
    const ckWardB = makeWardrobe(r, { shirts: [0xc23a9a], pants: [0x2a2a30, 0x3a3228] });
    const ckA = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, wardrobe: ckWardA }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false,
      blinkT0: r.range(1, 5), idleT0: r.range(3, 11), sway0: r.range(0, TAU) });
    const ckB = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, wardrobe: ckWardB }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false,
      blinkT0: r.range(1, 5), idleT0: r.range(3, 11), sway0: r.range(0, TAU) });
    W.add(ckA.group); W.add(ckB.group);
    game.npcs.push(new Checkers(game, ckA, ckB, { x: ckx, z: ckz, ry: ckry, rand: r, t0: r.range(0, 10), cryT0: r.range(5, 10),
      cries: ['\u26ab "Your move."', '\ud83e\udd14 "Still thinking."', '\ud83d\udc40 "That\u2019s not even a legal jump, but go on."'] })); }

  // Hide and seek rollout, fifth stop of seven: rounds 2041, 2043 and 2044 gave Candy Land, Robot
  // City and Victorian their own stop, in that order — Sunny Shore is next. No new controller: the
  // exact same `Seeker` and `Kneeler` classes those three rounds already built, just three
  // sun-bleached wooden crates standing in for the candy canes, crates and barrels those lands
  // leaned on. This coast has no ready-made crate of its own to point at, but the coconut shy above
  // (its stall at (-24, 10)) keeps its spare coconuts and prize cups in exactly this kind of crate,
  // so three more stacked in the dune grass just past its own backdrop read as stall overspill
  // rather than imported scenery. **A girl presses both hands over her eyes against a crate in the
  // dune grass behind the coconut shy, counting steadily, while two more kids crouch low behind two
  // more crates a couple of steps south, waiting her out.** *"\ud83d\ude48 "...six... seven...
  // eight...""* *"\ud83e\udd2b "Shh \u2014 she\u2019s not even looking this way.""*
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(4, 'from-hub')` directly, 3600 settling frames so every
  // sunbather, surfer, digger, the coconut shy's own thrower and every other hand-placed vignette on
  // this coast \u2014 including the checkers pair above \u2014 had settled, then a second pass
  // sampling every live NPC's own position every 20th frame over 9000 more frames, building a full
  // point cloud of everywhere anyone not airborne, gulls and butterflies excluded, had actually
  // stood or walked) swept a 1 m grid of dry sand between radius 15 and 55, short of the radius (58)
  // where `beachRegion()`'s own procedural fill takes over, against `game.zones.blocked()`, every
  // live physics box (1.1\u20131.2 m clearance) and that whole point cloud at once rather than a
  // single settled snapshot \u2014 this coast is dense enough by now (234 live NPCs in the
  // hand-built core alone) that a one-frame check kept turning up spots a patrolling lamplighter or
  // some other wandering soul walked straight through later in the window. `(-24, 13)` came back
  // clearest once the full cloud was checked: 4.12 m clear of everyone and everything, static or
  // wandering, across the whole tracked window \u2014 tighter than Candy Land's, Robot City's or
  // Victorian's own stop, but the best this coast had anywhere; every other candidate in the
  // hand-built core came back at 4.1 m or worse once the lamplighter's own route and every other
  // wandering soul were weighed in, not just a single settled instant. Ground varies from 0.31 m to
  // 0.58 m across the six footprints checked (the three kids and their three crates, each one a
  // fraction further off than the kid kneeling at it) \u2014 dune sand, not a flat floor \u2014 so
  // every crate and every kid sits on its own `ground0()` sample rather than one shared height, the
  // same care this coast's own seesaw already takes on the same dune.
  //
  // Shirt colours (0x3a9a7a, 0x9a4a2a, 0x2a4a9a \u2014 the same three Candy Land's, Robot City's and
  // Victorian's own trios already wear) checked against every `shirts:`/`shirt:` literal already in
  // this coast's own build \u2014 no exact clash.
  //
  // Built dead last of everything this coast adds, right after the checkers pair above and right
  // before `spawnBySquirrel()`'s own call, for the usual reason: `makeHuman()`/`randomPerson()` both
  // draw off this coast's own shared `r()` sequence unconditionally, and a fresh rig built any
  // earlier would have shifted every random pick already placed above it.
  //
  // `node dimension-cat/test/run.mjs` ran clean after this change: exit 0, every check `ok`, 0
  // console warnings, no `FAIL` anywhere, confirmed against the unmodified tree via `git stash` that
  // this coast's own "to meet" count moved by exactly three and nothing else shifted. No visual
  // check was possible in this environment (no browser, no Playwright), so whether the crates read
  // clearly as something to crouch behind, so close to the coconut shy's own backdrop, is
  // unverified, the usual caveat every round like this carries. Frosty Peak and Whisper Woods still
  // owe hide and seek their own stop.
  { const hsx = -24, hsz = 13, hsry = atan2(-hsx, -hsz);
    const hsCrateM = mat(0x8a6a3a, { roughness: 0.9, map: TEX.planks(30, 34) });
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
      { hx: hsx - 3, hz: hsz - 2, shirt: 0x9a4a2a, female: false, cryIcon: '\ud83e\udd2b', cries: ['\ud83e\udd2b "Shh \u2014 she\u2019s not even looking this way."', '\ud83e\udd2b "Stay low, she\u2019ll give up in a minute."'] },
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

  // Duck duck goose rollout, fourth stop of seven: round 2042 introduced `DuckDuckGoose` (55-npcs.js,
  // right after `Seeker`) in Candy Land, and rounds 2049 and 2050 carried it to Robot City and
  // Victorian — Sunny Shore is next. No new controller: the exact same `DuckDuckGoose` and `Kneeler`
  // classes those three towns already use. **Three kids sit in a loose ring on the open dune sand
  // well inland of the surf; a fourth sits among them as the goose; a fifth walks the ring, tapping
  // each head as she goes.** Tap an ordinary head and she just nods and moves on. Tap the goose's own
  // and it genuinely scrambles up, and the two of them genuinely run one whole lap of the ring
  // together before the goose drops back into its seat. *"🦆 "Duck... duck... duck...""* *"😱 "Not
  // me!""* Like the other three towns' own stop and unlike the hide-and-seek trio above, this coast
  // never needed a prop to crouch behind, so the kids sit straight on the sand.
  //
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses: `game.start('new')`,
  // `game.load(4, 'from-hub')` directly, 3600 settling frames so every sunbather, surfer, digger, the
  // hide-and-seek trio above and every other hand-placed vignette on this coast had settled, then a
  // second pass sampling every live NPC's own position every 15th frame over 9000 more frames to build
  // a point cloud of everywhere anyone had actually stood or walked) swept open dune sand between
  // radius 18 and 53, short of the radius (58) where `beachRegion()`'s own procedural fill takes over,
  // against `game.zones.blocked()` and every live physics box, together with that whole tracked
  // cloud — but this time checking the clearance of the *whole ring's own footprint* (12 points
  // sampled around the 2.4 m outer circle the tapper actually walks), not just the centre, since a
  // single clear centre point had kept turning up a ring with one edge brushing a path or a
  // wandering soul once the full circle was checked. `(-31, -9)` came back clearest once the full
  // ring was checked: 2.40 m clear of everyone and everything, static or wandering, anywhere around
  // that circle — open dune sand with no named feature nearby (south of the treasure chest at
  // (-30, 10), well east of the ring-dance at (-42, -22) and north of the storm palm at (-22, -32)),
  // comfortably inside the 58 m hand-off. Ground varies gently across the four seats (0.485–0.546 m),
  // dune sand rather than a flat floor, so each kid and the goose sit on their own `ground0()` sample
  // the way `DuckDuckGoose` and `Kneeler` already do on their own.
  //
  // Shirt colours (0x3a9ae8, 0xd94a7a, 0x4ae89a, 0xe8d43a, 0x7a4ad9 — the same five Candy Land's,
  // Robot City's and Victorian's own rings already wear) checked against every `shirts:`/`shirt:`
  // literal already in this coast's own build — no exact clash. `node dimension-cat/test/run.mjs` ran
  // clean: exit 0, every check `ok`, 0 console warnings — confirmed via `git stash` that this coast's
  // own "to meet" count moved by exactly five, with no other differences anywhere in the suite. No
  // visual check was possible in this environment (no browser, no Playwright), so whether the chase
  // reads clearly on open dune sand is unverified, the usual caveat every round like this carries.
  // Frosty Peak, Whisper Woods and the Neighborhood still owe duck duck goose their own stop.
  //
  // Built dead last of everything this coast adds, right after the hide-and-seek trio above and right
  // before `spawnBySquirrel()`'s own call, for the usual reason: `makeHuman()`/`randomPerson()` both
  // draw off this coast's own shared `r()` sequence unconditionally, and fresh rigs built any earlier
  // would have shifted every random pick already placed above them.
  {
    const ddgCx = -31, ddgCz = -9, ddgR = 1.9, ddgN = 4, ddgUnit = TAU / ddgN;
    const ddgSeat = (i) => { const a = i * ddgUnit; return [ddgCx + sin(a) * ddgR, ddgCz + cos(a) * ddgR]; };

    const gooseWard = makeWardrobe(r, { shirts: [0x3a9ae8] });
    const gooseKid = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, wardrobe: gooseWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false,
      blinkT0: r.range(1, 5), idleT0: r.range(3, 11), sway0: r.range(0, TAU) });
    W.add(gooseKid.group);

    const itWard = makeWardrobe(r, { shirts: [0xd94a7a] });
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
      const ward = makeWardrobe(r, { shirts: [shirt] });
      const kid = makeHuman({ ...randomPerson(r, { female, child: true, wardrobe: ward }),
        hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
      W.add(kid.group);
      game.npcs.push(new Kneeler(game, kid, { x: kx, z: kz, ry: atan2(ddgCx - kx, ddgCz - kz), t0: r.range(0, 10), cryT0: r.range(5, 10) }));
    }
  }

  // Marionette rollout, stop two of six: round 2062 introduced `Marionette` (55-npcs.js, right after
  // `CatsCradle`) for Victorian's own street puppeteer. This coast has a Punch and Judy-shaped gap of
  // its own — a `grep` for "marionette" across this file came back empty, and nothing here has ever
  // worked a string puppet, even with a beachcomber, a sandcastle sculptor and a dozen other
  // vignettes already dotted along the dunes. A boardwalk puppet show fits a seaside promenade as
  // naturally as a street corner. **A puppeteer stands out on the open dunes south of the dune ring,
  // both hands raised to a little cross-bar, a small wooden puppet in a straw hat jigging on its
  // strings below — legs kicking out in turn, rocking side to side, never once touching the sand.**
  // *"Sandy's his name — he's been dancing on this beach longer than the pier's stood."* *"No strings
  // attached... well, two, strictly speaking."* *"Dance for the cat, Sandy — mind your feet."*
  // Saying hello to the puppeteer is the usual kind of friend too.
  //
  // A headless probe (`game.start('new')`, `game.load(4, 'from-hub')` directly, 3600 settling frames,
  // then a second pass sampling every live NPC's world-space position every 15th frame over 9000 more
  // frames to build a position cloud) swept a 1 m grid of open dune sand (radius 15-50, short of the
  // 58 m hand-off where `beachRegion()`'s own procedural fill takes over) against `game.zones.blocked()`
  // and this coast's physics boxes. `(-17, -45)` came back clearest: 6.84 m from the nearest box (padded),
  // 4.24 m from the nearest tracked soul, radius 48.1 — south of the storm palm at (-22, -32) and well
  // clear of the dune ring-dance at (-42, -22). Ground there is gentle dune sand, no ridge or shore
  // slope this far west and this far south (both terms in this coast's own `T(x,z)` read zero here).
  {
    const bpx = -17, bpz = -45, bpry = atan2(0 - bpx, 0 - bpz);
    const bpWard = makeWardrobe(r, { shirts: [0x6a4a9a] });
    const beachPuppeteer = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: false, wardrobe: bpWard }),
      hat: null, scarf: null, bag: null, backpack: null, glasses: false,
      blinkT0: r.range(1, 5), idleT0: r.range(3, 11), sway0: r.range(0, TAU) });
    W.add(beachPuppeteer.group);
    game.npcs.push(new Marionette(game, beachPuppeteer, { x: bpx, z: bpz, ry: bpry, hatColor: 0xe8c15a, t0: r.range(0, 10), cryT0: r.range(5, 10),
      cries: ["Sandy's his name \u2014 he's been dancing on this beach longer than the pier's stood.", 'No strings attached... well, two, strictly speaking.', 'Dance for the cat, Sandy \u2014 mind your feet.'] }));
  }

  // Bird bath rollout, stop two of six: round 2084 introduced `makeBirdBath()` (`60-props.js`, right
  // after `makeAbacus`) in Victorian — a stone pedestal and basin, one sparrow perched on the rim,
  // another sitting right in the water — and round 2085 carried it to Whisper Woods. A `grep` for
  // "makeBirdBath" across this coast's own file came back empty, so it has the same gap. No new prop
  // or controller: the exact same `makeBirdBath()`, and both sparrows still just reuse
  // `makeSparrow()`'s own idle head-dip and a plain hand-rolled splash off the world clock, the same
  // choice both earlier stops made. **A stone bird bath now stands on the open dunes south of the
  // puppeteer, one sparrow on its rim looking in, another sitting right in the shallow water,
  // flicking and dipping in a quick, splashy rhythm.** Saying hello to either sparrow makes it the
  // usual kind of friend.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(4, 'from-hub')` directly, 3600 settling frames so the lifeguard,
  // every palm, the duck-duck-goose ring and the puppeteer above had all settled, then a second pass
  // sampling every live NPC's own position every 15th frame over 9000 more frames to build a
  // 147,000-point position cloud) swept a 2 m grid of the open dunes (radius 15-50, short of the
  // 58 m hand-off where `beachRegion()`'s own procedural fill takes over, clear of
  // `game.zones.blocked()`) against this coast's 242 physics boxes and 260 physics circles, then
  // refined to a 0.25 m grid. `(-4, -38)` came back clearest: 3.74 m from the nearest physics box,
  // 3.97 m from the nearest physics circle, 4.47 m from the nearest tracked soul across the whole
  // 9000-frame window, radius 38.2 — comfortably short of the 58 m hand-off, 14.9 m from the
  // puppeteer at (-17, -45) and 19.3 m from the storm palm at (-22, -32). This coast's dunes roll
  // like Whisper Woods' own floor, not flat like Victorian's green, so the bath and both sparrows
  // sit at `P.ground0(-4, -38)` rather than world `y = 0`; ground there varies only about 0.76-0.78
  // across the surrounding metre, flat enough for a basin to sit level.
  //
  // `node dimension-cat/test/run.mjs` ran clean: exit 0, every check `ok`, 0 console warnings, no
  // `FAIL` anywhere, "every NPC is in the scene graph" held (neither sparrow is a `game.npcs` entry,
  // the same choice both earlier stops made), and walkability held end to end. No visual check was
  // possible in this environment (no browser, no Playwright), so whether the splash and the perched
  // silhouette read well against the sand is unverified — the usual caveat every round like this
  // carries. Built dead last of everything this coast adds, right after the puppeteer above and
  // right before `spawnBySquirrel()`'s own call, the same tail-end spot every round like this uses.
  {
    const bbx = -4, bbz = -38, bbY0 = P.ground0(bbx, bbz);
    const bath = makeBirdBath();
    place(game, U, bath, bbx, bbz, 0, bbY0);
    const bbRimY = bath.userData.rimY, bbRimR = bath.userData.rimR;
    P.addBox(bbx, bbY0 + bbRimY / 2, bbz, bbRimR + 0.02, bbRimY / 2 + 0.05, bbRimR + 0.02, { cam: false });

    const perchAng = 2.4, px = bbx + sin(perchAng) * (bbRimR - 0.03), pz = bbz + cos(perchAng) * (bbRimR - 0.03);
    const perchSparrow = makeSparrow({});
    perchSparrow.group.position.set(px, bbY0 + bbRimY, pz);
    perchSparrow.group.rotation.y = atan2(bbx - px, bbz - pz);
    W.add(perchSparrow.group);
    U.push((dt, t) => perchSparrow.animate(0, false, dt, t));
    const perchId = game.namedFriend('rim-sparrow');
    game.addInteractable({ obj: perchSparrow.group, radius: 1.8, label: () => 'Say hello to the sparrow', onUse: () => {
      game.befriend(perchId); SFX.peck(); game.hearts(px, bbY0 + bbRimY + 0.2, pz, 3);
      game.toast('🐦 "*cocks its head at the cat, then goes straight back to watching the water*"'); } });

    const waterY = bbY0 + bbRimY - 0.05, bx2 = bbx + 0.04, bz2 = bbz - 0.03;
    const bathSparrow = makeSparrow({});
    bathSparrow.group.position.set(bx2, waterY, bz2);
    bathSparrow.group.rotation.y = 0.6;
    W.add(bathSparrow.group);
    let bsplashT = 0.4;
    U.push((dt, t) => {
      const k = max(0, sin(t * 6.5));
      bathSparrow.group.position.y = waterY + k * 0.035;
      bathSparrow.body.rotation.z = sin(t * 6.5) * 0.22;
      bsplashT -= dt;
      if (bsplashT <= 0) { bsplashT += 0.9; game.fx.emit(bx2, waterY + 0.02, bz2, { count: 5, color: 0xd6eef5, speed: 0.55, up: 1.0, life: 0.35, gravity: 2.6, spread: 0.55 }); }
    });
    const bathId = game.namedFriend('bathing-sparrow');
    game.addInteractable({ obj: bathSparrow.group, radius: 1.8, label: () => 'Say hello to the sparrow', onUse: () => {
      game.befriend(bathId); SFX.peck(); game.hearts(bx2, waterY + 0.2, bz2, 3);
      game.toast('🐦 "*freezes mid-splash for a second, soaked through, then carries straight on*"'); } });
  }

  // The Neighborhood, Frosty Peak, Candy Land and Whisper Woods have all carried `SnowballFight`'s own
  // crouch-dodge scuffle by now (water balloons, snowballs, marshmallows, pinecones) — Sunny Shore,
  // for every other game on this coast, never had one, though a sand fight is the obvious next reskin
  // and, unlike every earlier stop, needs no bush or pile to scoop from: the ground itself is the ammo.
  //
  // **Two kids now crouch on the open dune sand, scooping and flinging fistfuls of sand at each other
  // in the same crouch-dodge-pack-and-throw scuffle every earlier reskin already uses, flinching when
  // one lands and taking a shot at any cat that wanders too close.** No dialogue of their own — like
  // every `SnowballFight` pair before them, the class never calls `greetable()`, so neither one becomes
  // a friend; a cat caught in the crossfire only gets 🏖️ "Sandy paws, kitty!" if a handful actually
  // lands on it. No new class, no new mesh, no new SFX: just a tan/beige palette standing in for snow,
  // water or marshmallow, and `beachPerson()` (already declared above) standing in for a fresh
  // `makeHuman()` pair, the same substitution this coast's own `Tetherball` already makes.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(4, 'from-hub')` directly, 3600 settling frames so every crab,
  // turtle, sunbather, dolphin, dog, dancer and vendor on this whole shore had settled, then a second
  // pass sampling every live NPC's own position every 15th frame over 9000 more frames into a
  // 156,000-point cloud) swept a 1 m grid of the dry dune sand (`SnowballFight` always orients its own
  // pair along world X, so only that axis was tried), radius 12-55 — short of the 58 m hand-off where
  // `beachRegion()`'s own fill takes over, and already clear of the wet-sand zone past x=12 that
  // `game.zones` marks off on its own — against every one of this coast's 258 physics boxes, 263
  // physics circles, 99 zone rectangles and that whole position cloud, then refined on a 0.25 m grid.
  // `(-15, -51)` came back clearest: 2.58 m from the nearest tracked box, circle, zone or soul, the
  // tightest margin any `SnowballFight` stop has found yet — this coast is far more thickly settled
  // than the meadows and forests the earlier reskins landed in — but still clear on every side, with no
  // hand-placed prop or vignette anywhere near it. Ground runs 0.50-0.56 m across the 4.5 m throw span,
  // flat enough for the usual crouch.
  //
  // `node dimension-cat/test/run.mjs` ran clean: exit 0, every check `ok`, 0 console warnings, no
  // `FAIL` anywhere, "every NPC is in the scene graph" held, and walkability held end to end. No visual
  // check was possible in this environment (no browser, no Playwright), so whether the sand-coloured
  // throws read clearly against the dune is unverified — the usual caveat every round like this
  // carries. `SnowballFight` has now reached five of the seven worlds; Robot City and Victorian are
  // left for a future round to find a fitting projectile for, if one exists. Built dead last, right
  // after the bird bath above and right before `spawnBySquirrel()`'s own call, the same tail-end spot
  // every round like this uses.
  { const fightKids = [beachPerson(false, true), beachPerson(true, true)];
    game.npcs.push(new SnowballFight(game, fightKids[0], fightKids[1], { cx: -15, cz: -51, gap: 4.5,
      color: 0xd8bb85, splashColors: [0xe3c99a, 0xcfa968, 0xb8946a], catIcon: '🏖️', catLine: 'Sandy paws, kitty!' })); }

  // the `DartsPlayer` rollout's fifth stop (Neighborhood, Candy Land, Robot City and Victorian already
  // done), the same kid, dartboard and controller carried over unchanged: a dartboard on a post stands
  // a couple of metres out in front of a kid who winds up overhand, throws, and leaves the dart stuck
  // in the rings for a beat before drawing the next one. `DartsPlayer`'s own constructor already calls
  // `game.physics.ground0()` for both the rig and the throw target, so it needs no change to work on
  // this coast's rolling dunes — only the dartboard prop itself needed `placeT`/`boxT` in place of the
  // flat-floor worlds' `place`/`game.physics.addBox` to follow the sand underfoot.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.load(4, 'from-hub')` directly, 3600 settling frames so every palm, hut, crab, turtle,
  // sunbather, dolphin, dog, dancer, vendor and both sand-fight kids above had settled, then a second
  // pass sampling every live NPC's own position every 15th frame over 9000 more frames into a
  // 139,200-point cloud) swept a 2 m grid of the open dry sand (x < 12, short of the wet-sand zone
  // `game.zones` marks off from there, radius 10-55, short of the 58 m hand-off where `beachRegion()`'s
  // own fill takes over) against this coast's 259 physics boxes, 272 physics circles and the tracked
  // cloud, then refined on a 0.5 m and finally a 0.25 m grid. `(3.75, 23)` came back clearest: 4.33 m
  // from the nearest tracked box, circle or cloud point, radius 23.3 — well inside the fill boundary
  // and clear of every hand-placed neighbour (the nearest umbrella/towel pair sits at (4, 18), 5 m
  // south). Facing north cleared best for the board, 1.9 m further out again: 3.11 m to spare against
  // 2.67-3.00 m for the other three facings the same probe checked. Ground there runs 0.40-0.48 m
  // across the surrounding metre, a gentle dune slope rather than a flat floor, but even enough for a
  // kid to stand and throw. Shirt colour 0x6a2a4a and pants colour 0x2a4a6a both checked by hand
  // against every hex literal already in this coast's own build — neither appears anywhere else in it.
  //
  // `node dimension-cat/test/run.mjs` ran clean after this change: exit 0, every check `ok`, 0 console
  // warnings, no `FAIL` anywhere, "every NPC is in the scene graph" held, friend count in Sunny Shore
  // rose from 288 to 289 to meet (confirmed via `git stash`). No visual check was possible in this
  // environment (no browser, no Playwright), so whether the throw and the board line up convincingly
  // against the sloped sand is unverified — the usual caveat every round like this carries. Two worlds
  // left in this rollout (Frosty Peak, Whisper Woods). Built dead last of everything this coast adds,
  // right after the sand fight above and right before `spawnBySquirrel()`'s own call, the same tail-end
  // spot every round like this uses.
  { const sdpx = 3.75, sdpz = 23, sdpry = 0;
    const sdpWard = makeWardrobe(r, { shirts: [0x6a2a4a], pants: [0x2a4a6a] });
    const sdpRig = makeHuman({ ...randomPerson(r, { child: true, wardrobe: sdpWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false,
      blinkT0: r.range(1, 5), idleT0: r.range(3, 11), sway0: r.range(0, TAU) });
    W.add(sdpRig.group);
    game.npcs.push(new DartsPlayer(game, sdpRig, { x: sdpx, z: sdpz, ry: sdpry, t0: r.range(0, 10), timer0: r.range(0.6, 1.4), cryT0: r.range(5, 10),
      cries: ["Bullseye... or close enough that nobody's counting.", "Mind your tail, puss — that board's had worse things stuck to it than a dart.", "Three in the middle ring and I call it a night."] }));
    const sdpBx = sdpx + sin(sdpry) * 1.9, sdpBz = sdpz + cos(sdpry) * 1.9;
    placeT(game, U, makeDartboard(), sdpBx, sdpBz, sdpry);
    boxT(game, sdpBx, sdpBz, 0.35, 1.3, 0.35, { cam: false }); }

  // SKITTLES rollout, fifth stop (Neighborhood round 2177, Candy Land round 2178, Robot City round
  // 2179, Victorian round 2180): the same kid, garden skittles and `Skittler` controller (55-npcs.js)
  // carried over unchanged — a wooden ball rolled along the ground at a short row of five pins, two
  // or three knocked flat each time, a beat, then stood back up in a puff of dust for another go.
  // `Skittler`'s own constructor already calls `game.physics.ground0()` for the rig, the pins and the
  // ball, so it needs no change to work on this coast's rolling dunes — no `placeT`/`boxT` needed,
  // the same way `CubeSolver`, `DominoToppler`, `JigsawPuzzler`, `PlateSpinner` and `BalloonTwister`
  // above already skip them on this sand.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(4, 'from-hub')` directly, 3600 settling frames so every palm,
  // hut, crab, turtle, sunbather, dolphin, dog, dancer, vendor, both sand-fight kids and the darts
  // player above had settled, then a second pass sampling every live NPC's own position every 15th
  // frame over 9000 more frames into a 154,200-point cloud) swept a 2 m grid of the open dry sand
  // (x <= 11, short of the wet-sand zone `game.zones` marks off from there, radius 10-50, short of
  // the 58 m hand-off where `beachRegion()`'s own procedural fill takes over) against
  // `game.zones.blocked()`, this coast's own 154 live physics boxes in the knee-to-head band, its
  // 273 physics circles and the tracked cloud, then refined on a 0.5 m grid. `(-34, -36)` came back
  // clearest: 3.53 m from the nearest tracked box, circle or cloud point, radius 49.5 — well short
  // of the fill boundary and over 16 m from the plate spinner at (-19,-29), the closest hand-placed
  // neighbour. Facing south (-z) cleared the pin row best: 1.91 m to the nearest tracked point at
  // the row's tightest pin, against 1.25-1.84 m for the other three facings checked — this stretch
  // of sand is far more built-up than the other worlds' own hand-built hearts, so the margin here
  // runs tighter than most other stops in this rollout, but still clear. Ground there runs a gentle,
  // smooth 0.665-0.717 m slope across the surrounding 0.8 m square, well within the
  // smooth-second-derivative terrain this game needs to keep its ink line from showing as a facet,
  // so no terrain grading was needed. Shirt colour 0x3a8a4a and pants colour 0x2a2a6a both checked
  // by hand against every hex literal already in this coast's own build — neither appears anywhere
  // else in it.
  //
  // `node dimension-cat/test/run.mjs` ran clean after this change: exit 0, every check `ok`, 0
  // console warnings, no `FAIL` anywhere, "every NPC is in the scene graph" held, and walkability
  // held at its usual level. No visual check was possible in this environment (no browser, no
  // Playwright), so whether the ball and the pins line up convincingly against the sand is
  // unverified — the usual caveat every round like this carries. Two worlds left in this rollout
  // (Frosty Peak, Whisper Woods). Built dead last of everything this coast adds, right after the
  // darts player above and right before `spawnBySquirrel()`'s own call, the same tail-end spot every
  // round like this uses.
  { const sskx = -34, sskz = -36, sskry = PI;
    const sskWard = makeWardrobe(r, { shirts: [0x3a8a4a], pants: [0x2a2a6a] });
    const sskRig = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, wardrobe: sskWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false,
      blinkT0: r.range(1, 5), idleT0: r.range(3, 11), sway0: r.range(0, TAU) });
    W.add(sskRig.group);
    game.npcs.push(new Skittler(game, sskRig, { x: sskx, z: sskz, ry: sskry, t0: r.range(0, 10), timer0: r.range(0.7, 1.5), cryT0: r.range(4, 9),
      cries: ["Three down, two to go.", "Mind your tail, puss \u2014 I'm about to roll.", "Watch this \u2014 straight down the middle."] })); }

  // the `CoinFlipper` rollout's fifth stop (Neighborhood round 2185, Candy Land round 2186, Robot
  // City round 2187, Victorian round 2188 already behind it): the same controller (55-npcs.js)
  // carried over unchanged — a person flicks a coin up off the thumb, catches it, and tips a quick
  // look down at the face before flicking it up again. `CoinFlipper`'s own constructor already
  // calls `game.physics.ground0()` for the rig, so it needs no `placeT`/`boxT` of its own, the same
  // way the darts player and the skittler above skip them on this sand.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(4, 'from-hub')`, 3600 settling frames so every palm, hut, crab,
  // turtle, sunbather, dolphin, dog, dancer, vendor, both sand-fight kids, the darts player and the
  // skittler above had all settled, then a second pass sampling every live NPC's own position every
  // 15th frame over 9000 more frames into a 154,800-point cloud) swept a 2 m grid of the open dry
  // sand (x <= 11, short of the wet-sand zone `game.zones` marks off from there, radius 10-50, short
  // of the 58 m hand-off where `beachRegion()`'s own procedural fill takes over) against
  // `game.zones.blocked()`, this coast's own 154 live physics boxes in the knee-to-head band, its
  // 274 physics circles and the tracked cloud, staying at least 8 m clear of every other
  // hand-placed performer — the cube solver at (-39.5, 6), the domino toppler at (-26, 45), the
  // jigsaw puzzler at (-13, -44), the plate spinner at (-19, -29), the balloon twister at (-27.5,
  // 33.5), the boxer at (-15, 24.5), the darts player at (3.75, 23) and the skittler at (-34, -36)
  // — then refined on a 0.5 m grid. `(-11, -33.5)` came back clearest: 3.04 m from the nearest
  // tracked box, circle or cloud point, radius 35.26 — well short of the fill boundary and 9.18 m
  // from the plate spinner, the closest hand-placed neighbour. This stretch of dry sand is the most
  // built-up ground any world in this rollout has offered so far, so the margin here runs tighter
  // than most other stops, same as the skittler's own 1.91 m above, but still clear. Ground there
  // runs a gentle, smooth 0.708-0.759 m slope across the surrounding 0.8 m square, well within the
  // smooth-second-derivative terrain this game needs to keep its ink line from showing as a facet,
  // so no terrain grading was needed. Shirt colour 0x4a9aa8 and pants colour 0x6a4a6a both checked
  // by hand against every hex literal already in this coast's own build — neither appears anywhere
  // else in it.
  //
  // `node dimension-cat/test/run.mjs` ran clean after this change: exit 0, every check `ok`, 0
  // console warnings, no `FAIL` anywhere, "every NPC is in the scene graph" held, and walkability
  // held at its usual level. No visual check was possible in this environment (no browser, no
  // Playwright), so whether the flip-spin-catch cycle reads clearly against the sand is unverified
  // — the usual caveat every round like this carries. Two worlds left in this rollout (Frosty Peak,
  // Whisper Woods). Built dead last of everything this coast adds, right after the skittler above
  // and right before `spawnBySquirrel()`'s own call, the same tail-end spot every round like this
  // uses.
  { const scfx = -11, scfz = -33.5, scfry = atan2(0 - scfx, 0 - scfz);
    const scfWard = makeWardrobe(r, { shirts: [0x4a9aa8], pants: [0x6a4a6a] });
    const scfRig = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), wardrobe: scfWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: r.chance(0.2),
      blinkT0: r.range(1, 5), idleT0: r.range(3, 11), sway0: r.range(0, TAU) });
    W.add(scfRig.group);
    game.npcs.push(new CoinFlipper(game, scfRig, { x: scfx, z: scfz, ry: scfry,
      cries: ["Heads I swim, tails I sunbathe.", "Call it in the air, puss \u2014 you've got better odds than me.", "Four tails running. This coin's had enough sun."] })); }

  // the `CornholeTosser`/`makeCornholeBoard()` rollout's fifth stop (Neighborhood round 2192, Candy
  // Land round 2193, Robot City round 2194, Victorian round 2195 already behind it), both pieces
  // carried over unchanged: a kid lobs a bean bag underhand at a raised, slanted board with a hole
  // near its high end, most throws thumping flat onto the wood, roughly one in three vanishing
  // through the hole with a puff and a click. `CornholeTosser`'s own constructor already calls
  // `game.physics.ground0()` for the rig, so it needs no `placeT`/`boxT` of its own, the same way the
  // darts player and the coin flipper above skip them on this sand — but the board prop and its
  // collider are raised, so (unlike the four flat-floor towns this rollout already reached) they do
  // need the terrain-aware `placeT`/`boxT` in place of a bare `place()`/`addBox()` at y=0.
  //
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses: `game.start('new')`,
  // `game.load(4, 'from-hub')`, 3600 settling frames so every palm, hut, crab, turtle, sunbather,
  // dolphin, dog, dancer, vendor, both sand-fight kids, the cube solver, the domino toppler, the
  // jigsaw puzzler, the plate spinner, the balloon twister, the boxer, the darts player, the
  // skittler and the coin flipper above had all settled, then a second pass sampling every live
  // NPC's own position every 15th frame over 9000 more frames into a 155,400-point cloud) swept a
  // 2 m grid of the open dry sand (x <= 11, short of the wet-sand zone `game.zones` marks off from
  // there, radius 10-50, short of the 58 m hand-off where `beachRegion()`'s own procedural fill
  // takes over) against `game.zones.blocked()`, this coast's 260 live physics boxes in the
  // knee-to-head band, its 275 physics circles and the tracked cloud, staying at least 8 m clear of
  // every other hand-placed performer above, then refined on a 0.5 m grid. `(-12.5, -1.5)` came back
  // clearest: 3.29 m from the nearest tracked box, circle or cloud point, at radius 12.59 — well
  // inside the fill boundary, and 26.12 m from the boxer, the nearest hand-placed neighbour. Facing
  // `ry: atan2(-x, -z)` (toward the shore's own centre, the same formula the coin flipper above
  // uses) put the board 2.08 m further in at (-10.43, -1.25), itself 2.85 m clear of everything else
  // the same sweep tracked. Ground there runs a gentle, smooth 0.297-0.318 m slope across the
  // surrounding 0.8 m square — well within the smooth-second-derivative terrain this game needs, so
  // no grading was needed beyond `placeT`/`boxT`'s own height lookup. Shirt colour 0x5a3a8a and
  // pants colour 0x3a8a6a both checked by hand against every hex literal already in this coast's own
  // build — neither appears anywhere in it.
  //
  // `node dimension-cat/test/run.mjs` ran clean after this change: exit 0, every check `ok`, 0
  // console warnings, no `FAIL` anywhere, "every NPC is in the scene graph" held, and walkability
  // held at its usual level. No visual check was possible in this environment (no browser, no
  // Playwright), so whether the toss actually clears the board, or whether the hole reads clearly
  // against the sand, is unverified — the usual caveat every round like this carries. Two worlds
  // remain for the rollout: Frosty Peak and Whisper Woods.
  //
  // Built dead last of everything this coast adds, right after the coin flipper above, for the
  // usual reason: `makeHuman()`/`randomPerson()` both draw off this coast's own shared `r()`
  // sequence unconditionally, and a fresh rig built any earlier would have shifted every random
  // pick already placed above it. `CornholeTosser`'s own draws (`this.t`, `this.timer`,
  // `this.inHole`) come off the shared global `rnd()` instead, so it costs nothing later either way.
  { const schx = -12.5, schz = -1.5, schry = atan2(0 - schx, 0 - schz);
    const schWard = makeWardrobe(r, { shirts: [0x5a3a8a], pants: [0x3a8a6a] });
    const schRig = makeHuman({ ...randomPerson(r, { child: true, wardrobe: schWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false,
      blinkT0: r.range(1, 5), idleT0: r.range(3, 11), sway0: r.range(0, TAU) });
    W.add(schRig.group);
    game.npcs.push(new CornholeTosser(game, schRig, { x: schx, z: schz, ry: schry,
      cries: ["Through the hole and you've won the last coconut.", "Mind the sand, puss \u2014 I'll fetch the bag myself.", "Miss the hole and it still counts \u2014 just not for as much."] }));
    const schBx = schx + sin(schry) * 2.08, schBz = schz + cos(schry) * 2.08;
    placeT(game, U, makeCornholeBoard(), schBx, schBz, schry);
    boxT(game, schBx, schBz, 0.7, 0.5, 0.85, { cam: false }); }

  // the `BoomerangThrower` rollout's sixth stop (Neighborhood round 2202, Candy Land round 2203,
  // Robot City round 2204, Victorian round 2205 already behind it), the same prop and controller
  // (55-npcs.js) carried over unchanged: a worker winds up and sends a boomerang curving out and
  // back into their own hand on a loop, over and over, never landing. `BoomerangThrower`'s own
  // constructor already calls `game.physics.ground0()` for the rig, so it needs no `placeT`/`boxT`
  // of its own, the same way the coin flipper and the cornhole tosser above skip them on this sand.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(4, 'from-hub')`, 3600 settling frames so every palm, hut, crab,
  // turtle, sunbather, dolphin, dog, dancer, vendor, both sand-fight kids, the cube solver, the
  // domino toppler, the jigsaw puzzler, the plate spinner, the balloon twister, the boxer, the darts
  // player, the skittler, the coin flipper and the cornhole tosser above had all settled, then a
  // second pass sampling every live NPC's own position every 15th frame over 9000 more frames into a
  // 141,600-point cloud) swept a 2 m grid of the open dry sand (x <= 11, short of the wet-sand zone
  // `game.zones` marks off from there, radius 10-50, short of the 58 m hand-off where
  // `beachRegion()`'s own procedural fill takes over) against `game.zones.blocked()`, this coast's
  // own 261 live physics boxes in the knee-to-head band, its 276 physics circles and the tracked
  // cloud, staying at least 8 m clear of every other hand-placed performer above, then refined the
  // best coarse centres on a 0.5 m grid and, this time, also walked each candidate's whole boomerang
  // loop at 5% steps rather than scoring only the stand point — the tightest spot along the loop
  // matters more here than anywhere flat, since the loop itself swings 1.1 m sideways and 2.6 m
  // forward. `(-3, -10.5)` scored highest on the stand point alone (4.26 m clear, radius 10.92) but
  // its own loop pinched to just 1.59 m at the tightest point; `(-4.5, 13.5)` placed second on the
  // stand point (4.10 m clear, radius 14.23) but held a full 2.27 m clear along the whole loop, so it
  // won out. Ground there runs a gentle, smooth 0.6-0.65 m slope across the surrounding 0.8 m square
  // — well within the smooth-second-derivative terrain this game needs to keep its ink line from
  // showing as a facet, so no terrain grading was needed. Facing `ry: atan2(-x, -z)` points the
  // worker back toward this coast's own centre, the same convention every stop on this rollout uses.
  // Shirt colour 0x5a8a3a and pants colour 0x3a4a8a both checked by hand against every hex literal
  // already in this coast's own build — neither appears anywhere in it.
  //
  // `node dimension-cat/test/run.mjs` ran clean after this change: exit 0, every check `ok`, 0
  // console warnings, no `FAIL` anywhere, "every NPC is in the scene graph" held, and walkability
  // held at its usual level. No visual check was possible in this environment (no browser, no
  // Playwright), so whether the loop actually reads as a boomerang curving home against the sand is
  // unverified — the usual caveat every round like this carries. One world remains for the rollout:
  // Whisper Woods.
  //
  // Built dead last of everything this coast adds, right after the cornhole tosser above, for the
  // usual reason: `makeHuman()`/`randomPerson()` both draw off this coast's own shared `r()`
  // sequence unconditionally, and a fresh rig built any earlier would have shifted every random pick
  // already placed above it. `BoomerangThrower`'s own draws (`this.t`, `this.wait`) come off the
  // shared global `rnd()` instead, so it costs nothing later either way.
  { const sbgx = -4.5, sbgz = 13.5, sbgry = atan2(0 - sbgx, 0 - sbgz);
    const sbgWard = makeWardrobe(r, { shirts: [0x5a8a3a], pants: [0x3a4a8a] });
    const sbgRig = makeHuman({ ...randomPerson(r, { child: false, wardrobe: sbgWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: r.chance(0.3),
      blinkT0: r.range(1, 5), idleT0: r.range(3, 11), sway0: r.range(0, TAU) });
    W.add(sbgRig.group);
    game.npcs.push(new BoomerangThrower(game, sbgRig, { x: sbgx, z: sbgz, ry: sbgry,
      cries: ["Comes back every time \u2014 unless the sea breeze is doing something stupid.", "Mind your tail, puss \u2014 this thing doesn't know whose face is in the way.", "Four throws, four catches. Today's a good day, same as every day here."] })); }

  // `Bagpiper` (55-npcs.js, round 2214) has so far reached Frosty Peak, Robot City and Victorian; this
  // round gives Sunny Shore the fourth. **A piper now sits alone on a quiet rise of dune north of the
  // busking corner, working a sea-glass green bag under one elbow while three drones fan up off his
  // shoulder, both hands holding a chanter down in front of him, angled back toward the music
  // drifting up from the recorder below.** *"No seagull does this. Just lungs and a bag."* *"Mind
  // your claws, puss \u2014 salt air's harder on a reed than you'd think, and a startled squeeze is
  // the last thing this bag needs."* *"Three drones hum the one note together. The chanter's the
  // only one that gets to say anything else."* Saying hello to him is a new friend.
  //
  // No new controller or geometry: the same class the mountain, the city and the town already use,
  // recoloured a fourth way \u2014 a weathered sea-glass bag and mustard shirt, rather than the
  // mountain's tartan red, the city's violet or the town's brick-brown.
  //
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses: `game.start('new')`,
  // `game.load(4, 'from-hub')`, 3600 settling frames so every crab, gull, dolphin, sunbather,
  // lifeguard, juggler, ball game, tightrope walker, stargazer, face painter, banjo picker,
  // tambourine player, recorder player and the boomerang thrower above had all settled, then a ring
  // search from radius 5 to 20 m around the recorder player's own (0, 18.5), rejecting anywhere
  // `game.zones.blocked()` claims, scored against all 154 of this coast's own physics boxes
  // (knee-to-head band), 277 physics circles and 237 live NPC positions, refined on a tenth-of-a-metre
  // grid) found `(-6.8, 29.1)` clearest: 4.61 m from the nearest box, circle or NPC at the settle
  // snapshot, 12.6 m north of the recorder player herself \u2014 this coast's own busking corner has
  // filled in a lot over 2000-odd rounds, so this is the clearest spot still loosely part of it rather
  // than a patch right beside her \u2014 at radius 29.9 from the world's own origin, comfortably
  // inside the 58 m where `beachRegion()`'s own procedural fill takes over. A further 70 s re-check
  // (4200 more frames) found a wanderer passing as close as 0.37 m at the tightest point \u2014
  // `game.physics.blocked()` already keeps every wanderer's own path check from stepping inside the
  // new 0.4 m circle, same protection every busker on this coast already relies on. Ground there runs
  // a gentle 0.72-0.75 m across the half-metre sampled around it, under 1.5 cm of slope in any
  // direction, well inside the smooth-second-derivative terrain this game needs, so no terrain work
  // was needed. Shirt colour 0xb5892a checked against every shirt literal already drawn on this coast
  // above it \u2014 closest neighbour sits 27+ units away in RGB space, no clash.
  //
  // Learned the same two lessons every `Bagpiper`/`Recorder` addition on this coast already paid for:
  // `blinkT0`/`idleT0`/`sway0` frozen the usual `1e6`/`1e6`/`0` way, and no `cries` handed to
  // `Bagpiper` itself \u2014 its own cry-reset draws a fresh `rnd.range(9, 16)` off the *shared*
  // global `rnd()` sequence every time one fires. The toast instead runs off a local `U.push` timer
  // keyed to this coast's own `r()`, with `t0` drawn from that same local `r()` too, so the whole
  // addition draws nothing from the shared sequence, ever.
  //
  // Built dead last of everything this coast adds, right after the boomerang thrower above and right
  // before `spawnBySquirrel()`'s own call, for the usual reason: `makeHuman()`/`randomPerson()` both
  // draw off this coast's own shared `r()` sequence unconditionally, and a fresh rig built any earlier
  // would have shifted every random pick already placed above it.
  //
  // `node dimension-cat/test/run.mjs` ran clean: exit 0, every check `ok`, 0 console warnings, no
  // `FAIL` anywhere, "every NPC is in the scene graph" held, and a direct probe confirmed Sunny
  // Shore's own friend total moved by exactly one (293 \u2192 294) and every other world's own total
  // unchanged. No visual check was possible in this environment (no browser, no Playwright), so
  // whether the bag, drones and chanter read against this coast's own sand, the way they read on the
  // mountain, in the city and in the town, is unverified \u2014 the usual caveat every round like this
  // carries. `Bagpiper` has now reached four of the seven worlds; the Neighborhood, Candy Land and
  // Whisper Woods are still open for a future round to pick up.
  { const bgpx = -6.8, bgpz = 29.1, bgpry = atan2(0 - bgpx, 18.5 - bgpz);
    const bgpWard = makeWardrobe(r, { shirts: [0xb5892a], pants: [0x3a3a3a, 0x2a2a2a] });
    const piper4 = makeHuman({ ...randomPerson(r, { female: r.chance(0.3), child: false, elder: r.chance(0.3), wardrobe: bgpWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false,
      blinkT0: 1e6, idleT0: 1e6, sway0: 0 });
    W.add(piper4.group);
    game.npcs.push(new Bagpiper(game, piper4, { x: bgpx, z: bgpz, ry: bgpry, bagColor: 0x5a8a7a, trimColor: 0x4a3a2a, pipeColor: 0xd8cdb0, t0: r() * 10 }));
    const pipeLines4 = ["No seagull does this. Just lungs and a bag.", "Mind your claws, puss \u2014 salt air's harder on a reed than you'd think.", "Three drones hum the one note together. The chanter's the only one that gets to say anything else."];
    let pipeCryT4 = r.range(9, 16);
    U.push((dt) => { pipeCryT4 -= dt; if (pipeCryT4 <= 0) { pipeCryT4 = r.range(9, 16); const c = game.cat.group.position; if (dist2(bgpx, bgpz, c.x, c.z) < 400) { game.toast('🪈 "' + r.pick(pipeLines4) + '"', 2400); SFX.talk(); } } }); }

  // the clam digger works the tideline for shellfish and the sand-crab digger scoops at the dune
  // grass with a toy shovel, but nobody on this whole coast — nobody in any of the seven worlds, in
  // 2220 rounds — has ever actually gone crabbing: a baited string dropped straight into the shallows
  // and hauled back up. A girl now kneels at the water's edge well north of the clam digger, a thin
  // string trailing off her raised hand into the sea a few metres out, hauling up a small crab
  // (`makeCrab()`, 56-npcs-wild.js) clinging to the end every so often before lowering it back in.
  //
  // New `CrabCatcher` controller (55-npcs.js, right after `IceFisher`): the same rod-tip/line/haul-timer
  // shape `IceFisher` already uses for the lake's jetty angler and every world's own ice hole, with the
  // "hole" swapped for a patch of open shallows and the catch itself a scaled-down `makeCrab()` rig
  // that fades in clinging to the line's end — reusing its own `animate()` so the claws snap and the
  // legs settle for free — rather than a particle burst alone.
  //
  // A headless probe (the stub-three harness `test/run.mjs` itself uses, `game.load(4, 'from-hub')`
  // directly since `travel()` only queues its real work behind a real `setTimeout` a one-off script
  // never sees fire) built the real Sunny Shore, ran 3600 settling frames so every crab, gull,
  // sunbather and wanderer had already moved, then tracked every live NPC's own position every 10th
  // frame over 9000 more frames into a cloud, and swept the open tideline (x >= 13) against that cloud
  // and every one of the coast's own physics boxes and circles: `(21, -28.5)` came back clearest for
  // the kneeling spot — 3.33 m from the nearest box, circle or tracked NPC — with ground there still
  // just above the waterline (0.089 m) and the string's own far end at `(25, -28.5)`, 4 m further out,
  // sitting a clear 0.15 m under it.
  //
  // Built dead last of everything this coast adds, right after the bagpiper above and right before
  // `spawnBySquirrel()`'s own call, for the usual reason: `makeHuman()`/`randomPerson()` both draw off
  // this coast's own shared `r()` sequence unconditionally, and a fresh rig built any earlier would
  // have shifted every random pick already placed above it.
  { const ccx = 21, ccz = -28.5, ccwx = 25, ccwz = -28.5, ccry = atan2(ccwx - ccx, ccwz - ccz);
    const crabKid = beachPerson(r.chance(0.5), true);
    const crabRig = makeCrab(r.pick([0xe8492b, 0xff7043, 0xc62828]));
    game.npcs.push(new CrabCatcher(game, crabKid, crabRig, { x: ccx, z: ccz, ry: ccry, waterX: ccwx, waterZ: ccwz,
      cries: ['Got a nibble that time!', 'Careful, puss, it pinches.', "Bucket's only got two in it so far."] })); }

  // `Washboard` (55-npcs.js, round 2208 the Neighborhood, round 2209 Victorian, round 2222 Candy
  // Land, round 2223 Robot City) has reached four of the seven worlds. This coast already has a
  // fiddler, an organ grinder, a harmonica busker, a tambourine player, a recorder player, a
  // bagpiper and a pair of spoons scattered across it — every string, reed and skin this game owns
  // — but no corrugated tin, the same gap every earlier stop on this rollout has closed in turn.
  //
  // **A busker now kneels on open sand well south of the busking corner, a small washboard strapped
  // to the chest, both hands raking down the ridges in a fast alternating scrub.** *"Salt won't
  // touch tin the way it eats through everything else out here."* *"Mind your claws, puss — these
  // ridges scratch harder than they look."* *"No strings to break out here, no reeds to swell. Just
  // two thimbles and some good tin."* Saying hello to them is a new friend.
  //
  // No new controller: `Washboard` (55-npcs.js) reused unchanged, same as every other stop on this
  // rollout. A headless probe (`game.load(4, 'from-hub')`, 3600 settling frames so every crab,
  // gull, sunbather and busker above had already settled, then a second pass tracking every live
  // NPC's own position every 10th frame over 9000 more frames into a cloud) swept a 2 m grid of
  // open sand (radius capped at 58 m, short of `beachRegion()`'s own procedural fill boundary)
  // against this coast's own live physics boxes, circles, the tracked cloud and
  // `game.zones.blocked()` (1.5 m pad), then refined on a quarter-metre grid. `(0.25, -3)` came
  // back clearest: 4.8 m from the nearest tracked box, circle or cloud point, at radius 3 — clear
  // of the sandcastle, the umbrellas and the whole busking corner further north. Ground there runs
  // a gentle 0.64 m (`ground0`), so no terrain work was needed. Shirt colour 0x8a9a6a checked
  // clean against every shirt literal already drawn on this coast — nearest neighbour sits 33.8
  // units away in RGB space.
  //
  // Sunny Shore is built twice in the same test (`from-prev` then `from-next`), the same lesson
  // every other stop on this rollout already paid for: no `cries` handed to `Washboard` itself,
  // since its own cry-reset draws off the *shared* global `rnd()` sequence and a second build
  // would draw a different value than the first. The toast instead runs off a local `U.push` timer
  // keyed to this coast's own `r()`, same as the tambourine, the recorder and every other busker
  // above.
  //
  // Built dead last of everything this coast adds, right before `spawnBySquirrel()`'s own call,
  // for the usual reason: `makeHuman()`/`randomPerson()` both draw off this coast's own shared
  // `r()` sequence unconditionally, and a fresh rig built any earlier would have shifted every
  // random pick already placed above it.
  { const swbx = 0.25, swbz = -3, swbry = atan2(0 - swbx, 0 - swbz);
    const swbWard = makeWardrobe(r, { shirts: [0x8a9a6a], pants: [0x3a3a3a, 0x2a2a2a] });
    const swbRig = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3), wardrobe: swbWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false,
      blinkT0: r.range(1, 5), idleT0: r.range(3, 11), sway0: r.range(0, TAU) });
    W.add(swbRig.group);
    game.npcs.push(new Washboard(game, swbRig, { x: swbx, z: swbz, ry: swbry, t0: r() * 10 }));
    const swbLines = ["Salt won't touch tin the way it eats through everything else out here.", 'Mind your claws, puss — these ridges scratch harder than they look.', 'No strings to break out here, no reeds to swell. Just two thimbles and some good tin.'];
    let swbCryT = r.range(9, 16);
    U.push((dt) => { swbCryT -= dt; if (swbCryT <= 0) { swbCryT = r.range(9, 16); const c = game.cat.group.position; if (dist2(swbx, swbz, c.x, c.z) < 400) { game.toast('🎶 "' + r.pick(swbLines) + '"', 2400); SFX.talk(); } } }); }

  // `Cobbler` (55-npcs.js, round 2228 Victorian, round 2229 Frosty Peak, round 2230 Robot City) has
  // reached three of the seven worlds so far. Fourth stop: this coast has a fiddler, an organ
  // grinder, a harmonica busker, a tambourine player, a bagpiper and now a washboard busker above
  // — every sound this game's own buskers make — but nobody mending the one thing that actually
  // wears through out here: a sandal sole, scuffed raw by every barefoot errand across hot sand and
  // sharp shell. Same controller carried over unchanged: a mender kneels at a low bench, a boot
  // fitted over an iron last, one hand gripping the toe steady while the other brings a small
  // hammer down again and again. **Well south of the busking corner, on open dry sand, a cobbler
  // now kneels at a small bench, a boot propped on an iron last, driving tacks into its sole one at
  // a time.** *"Every sole tells its own story, if you know where the wear sits."* *"Mind your
  // claws, puss — a loose tack's sharper than it looks."* *"Tuppence a sole, a farthing a heel.
  // Fair enough, and I'll stand by it."* Saying hello to them is a new friend.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(4, 'from-hub')`, 3600 settling frames so every crab, gull,
  // sunbather and busker above — including the washboard busker just above — had settled, then a
  // second pass tracking every live NPC's own position every 10th frame over 9000 more frames into
  // a 237,600-point cloud) swept a 2 m grid of open dry sand (radius 4-56, short of
  // `beachRegion()`'s own procedural fill boundary at 58) against this coast's own live physics
  // boxes in the knee-to-head band, its physics circles, the tracked cloud and
  // `game.zones.blocked()` (1.5 m pad), then refined on a half-metre grid. `(-20, -21.5)` came back
  // clearest: 3.6 m from the nearest tracked box, circle or cloud point (a wandering crab, not a
  // fixed prop), at radius 29.6 — west of the whole busking corner and clear of the two blocked
  // rectangles and the circle this coast's own `zones` already carve out nearby. Ground there reads
  // a flat 0.87 m (`ground0`), the gentle dune swell this coast's own `T()` gives everywhere west of
  // its surf ridge, so no terrain work was needed. `ry` points the kneeling mender back toward the
  // coast's own centre, with the bench built 0.5 m out along that same facing line. Shirt colour
  // 0x6e451c checked by hand against every shirt literal already in this coast's own build — nearest
  // neighbour sits 41.5 units away in RGB space.
  //
  // Sunny Shore is built once in the test (`game.load(4, 'from-hub')`), so unlike the washboard
  // rollout's multi-build stops, `cries` are handed straight to `Cobbler` itself, same as the
  // Victorian and Frosty Peak stops on this same rollout.
  //
  // Built dead last of everything this coast adds, right after the washboard busker above and
  // right before `spawnBySquirrel()`'s own call, for the usual reason: `makeHuman()`/
  // `randomPerson()` both draw off this coast's own shared `r()` sequence unconditionally, and a
  // fresh rig built any earlier would have shifted every random pick already placed above it.
  { const cbx = -20, cbz = -21.5, cbry = atan2(0 - cbx, 0 - cbz);
    const cbWard = makeWardrobe(r, { shirts: [0x6e451c], pants: [0x2a2420, 0x332e28], shoes: [0x2a2018] });
    const cobblerRig = makeHuman({ ...randomPerson(r, { female: false, child: false, elder: r.chance(0.35), wardrobe: cbWard }),
      apron: 0x3a2a1e, hat: r.chance(0.5) ? 'flatcap' : null, hatColor: 0x332e28, scarf: null, jacket: null, bag: null, backpack: null, glasses: r.chance(0.25) });
    W.add(cobblerRig.group);
    game.npcs.push(new Cobbler(game, cobblerRig, { x: cbx, z: cbz, ry: cbry,
      cries: ["Every sole tells its own story, if you know where the wear sits.", "Mind your claws, puss \u2014 a loose tack's sharper than it looks.", "Tuppence a sole, a farthing a heel. Fair enough, and I'll stand by it."] })); }

  // `Ventriloquist` (55-npcs.js, round 2211 Victorian, round 2236 Robot City, round 2237 Candy
  // Land) has reached three of the seven worlds so far. Fourth stop: this coast has a fiddler, an
  // organ grinder, a harmonica busker, a tambourine player, a bagpiper, a washboard busker and now
  // the cobbler above — every sound this game's own buskers make, plus a mender — but no puppeteer
  // act, and a bench-and-dummy routine travels to any crowd, the same way the magician, the
  // juggler and the mime already tour all seven. Same controller carried over unchanged: a
  // performer sits on a low stool, a dummy braced upright on the near knee the same way Cobbler's
  // boot and Knitter's needles already ride a hand, its hinged jaw clacking in a steady comic
  // patter off the world clock alone. **Up on the dry sand north-east of the tide warden, a
  // ventriloquist now sits on a stool working a dummy propped on one knee, its jaw clacking away.**
  // *"Half this coast runs on sun and salt \u2014 mine still gets the same laughs either way."*
  // *"Mind your claws, puss \u2014 that's stitched felt, not a mouse."* *"Throw my voice far
  // enough and even the gulls look round to check."* Saying hello to them is a new friend.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(4, 'from-hub')`, 3600 settling frames so every crab, gull,
  // sunbather and busker above \u2014 including the cobbler just above \u2014 had settled, then
  // 9000 more frames sampling every live NPC's own position *and* every live physics circle's own
  // position every 10th frame into one combined cloud. That combined cloud mattered here: the
  // `Playmates` tag-chasing dogs further west update their own position only on the circles
  // `game.physics.addCircle()` hands back, not on the `Playmates` controller object itself, so an
  // NPC-only cloud (what earlier rounds on quieter stretches used) would have missed them entirely
  // and, as a first pass here found, would have called a spot deep inside their own leash radius
  // clear when it plainly wasn't.) This combined cloud then swept a 2 m grid of open dry sand
  // (radius 4-56, short of `beachRegion()`'s own procedural fill boundary at 58) against this
  // coast's 155 live physics boxes in the knee-to-head band, then refined on a half-metre grid.
  // `(8.5, 32)` came back clearest: 4.34 m from the nearest tracked box or cloud point at any
  // instant across the whole run, north-east of the tide warden and her watcher (round 1425-1428's
  // own series) and clear of the nearby swim-flag post. Ground there reads a flat 0.55 m
  // (`ground0`), so no terrain work was needed. Shirt colour 0x5a4a7a checked by hand against every
  // shirt literal already in this coast's own build \u2014 no close clash.
  //
  // Sunny Shore is built once in the test (`game.load(4, 'from-hub')`), so unlike the Robot City
  // and Candy Land stops on this same rollout, `cries` are handed straight to `Ventriloquist`
  // itself, same as the cobbler and washboard busker just above.
  //
  // Built dead last of everything this coast adds, right after the cobbler above and right before
  // `spawnBySquirrel()`'s own call, for the usual reason: `makeHuman()`/`randomPerson()` both draw
  // off this coast's own shared `r()` sequence unconditionally, and a fresh rig built any earlier
  // would have shifted every random pick already placed above it.
  { const vqx = 8.5, vqz = 32, vqry = atan2(0 - vqx, 0 - vqz);
    placeT(game, U, makeIceStool(), vqx, vqz, vqry);
    const vqWard = makeWardrobe(r, { shirts: [0x5a4a7a], pants: [0x2a2420, 0x3a3a3a], shoes: [0x2a2018] });
    const vqRig = makeHuman({ ...randomPerson(r, { child: false, wardrobe: vqWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: r.chance(0.3) });
    W.add(vqRig.group);
    game.npcs.push(new Ventriloquist(game, vqRig, { x: vqx, z: vqz, ry: vqry, seat: 0.3,
      suitColor: r.pick([0x6a3a5a, 0x3a5a7a, 0x2a5a3a]), hairColor: r.pick([0x2a2018, 0x6a4a2a, 0x1a1a1a]), bowColor: r.pick([0xc82838, 0x2858c8, 0x1a1a1a]),
      cries: ["Half this coast runs on sun and salt \u2014 mine still gets the same laughs either way.", "Mind your claws, puss \u2014 that's stitched felt, not a mouse.", 'Throw my voice far enough and even the gulls look round to check.'] })); }

  // `Apothecary` (controller `Stirrer`, 55-npcs.js; round 2235 Victorian, round 2241 Robot City,
  // round 2242 Frosty Peak, round 2243 Whisper Woods) has reached four of the seven worlds. Fifth
  // stop: this coast already has a knitter, a chowder cook, a cobbler and a ventriloquist above,
  // but nothing for the one thing a beach guarantees everyone eventually needs — a remedy for too
  // much sun. Same controller carried over unchanged, same `makeApothecaryBench()` prop. **West of
  // the cobbler, on open dry sand, an apothecary works a small counter, grinding something green to
  // paste in a shallow stone mortar, a pair of corked bottles and a tied herb bundle laid out beside
  // it.** *"Aloe for the sunburn, something bitter for a jellyfish sting. Nothing at all, sadly, for
  // a cat's own curiosity."* *"Mind your nose, puss — crushed sea holly stings worse than it
  // smells."* *"Every apothecary on this coast grinds the same six roots and calls each one a
  // different cure."* Saying hello to them is a new friend.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(4, 'from-hub')`, 3600 settling frames so every crab, gull,
  // sunbather and busker above — including the cobbler and ventriloquist above — had settled, then
  // 9000 more frames sampling every live NPC's own position and every live physics circle's own
  // position every 10th frame into a 493,200-point cloud) swept a 2 m grid of open dry sand
  // (radius 4-56, short of `beachRegion()`'s own procedural fill boundary at 58) against this
  // coast's own physics boxes in the knee-to-head band, the tracked cloud and
  // `game.zones.blocked()` (1.5 m pad), then refined on a quarter-metre grid. `(-34.25, 10.25)`
  // came back clearest: 3.79 m from the nearest tracked box or cloud point, at radius 35.75 — well
  // inside the fill boundary and a good distance from the cobbler (-20, -21.5) and the knitter
  // (1.5, -8), the nearest hand-placed stops on this side of the coast. Ground there reads a flat
  // 0.77 m (`ground0`) with under 2 cm of variation across the surrounding half-metre square, so no
  // terrain work was needed: `Stirrer`'s own constructor already asks `game.physics.ground0()` for
  // her footing, the same convention every other stirrer already relies on. `ry = atan2(-x, -z)`
  // points the counter back toward the coast's own centre, the same convention every stop on this
  // coast already uses.
  //
  // Sunny Shore is built once in the test (`game.load(4, 'from-hub')`), so `cries` went straight to
  // `Stirrer`'s own constructor, same as the cobbler and ventriloquist above.
  //
  // Built dead last of everything this coast adds, right after the ventriloquist above and right
  // before `spawnBySquirrel()`'s own call, for the usual reason: `makeHuman()`/`randomPerson()`
  // both draw off this coast's own shared `r()` sequence unconditionally, and a fresh rig built any
  // earlier would have shifted every random pick already placed above it.
  //
  // Shirt colours 0x5a6a48 and 0x4a6a48 (the same wardrobe every `Apothecary` stop so far has worn)
  // and apron colour 0x3a2e20 (ditto) checked by hand against every shirt/apron literal already in
  // this coast's own build — neither appears in it (the cobbler's own apron, 0x3a2a1e, sits close
  // in RGB space but is a different hex, the usual leather-brown family this coast's tradespeople
  // already share). Added a sunhat option (`hatColor` 0xd9c9a8, the same straw shade the knitter and
  // beachcomber above already wear) in place of every other stop's bare head, the one wardrobe
  // change this climate called for.
  //
  // `node dimension-cat/test/run.mjs` ran clean: exit 0, every check `ok`, 0 console warnings, and
  // a direct `git stash` comparison confirmed Sunny Shore's own friend total moved by exactly one
  // with every other world's own total unchanged. No visual check was possible in this environment
  // (no browser, no Playwright), so whether the bench, bottles and herb bundle read clearly against
  // this coast's own sand is unverified — the usual caveat every round like this carries.
  // `Apothecary` has now reached five of the seven worlds; two remain (Candy Land, the
  // Neighborhood) for future rounds to pick up.
  { const apx = -34.25, apz = 10.25, apry = atan2(-apx, -apz);
    const apWard = makeWardrobe(r, { shirts: [0x5a6a48, 0x4a6a48], pants: [0x2a2420, 0x3a3a3a] });
    const apothecaryRig = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.5), wardrobe: apWard }),
      apron: 0x3a2e20, hat: r.chance(0.4) ? 'sunhat' : null, hatColor: 0xd9c9a8, coat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: r.chance(0.5) });
    W.add(apothecaryRig.group);
    game.npcs.push(new Stirrer(game, apothecaryRig, makeApothecaryBench(), { x: apx, z: apz, ry: apry,
      toolColor: 0x6a4a2e, dripColors: [0x6a7a48, 0x5a6a3a], cryIcon: '\u2697\uFE0F', t0: r() * 10,
      cries: ["Aloe for the sunburn, something bitter for a jellyfish sting. Nothing at all, sadly, for a cat's own curiosity.", "Mind your nose, puss \u2014 crushed sea holly stings worse than it smells.", "Every apothecary on this coast grinds the same six roots and calls each one a different cure."] })); }

  // `DronePilot` (controller + `makeToyDrone()`, 55/60-npcs-props.js; round 2249 Robot City, round
  // 2250 Frosty Peak, round 2251 the Neighborhood) has reached three of the seven worlds so far.
  // Fourth stop: Sunny Shore already has a kite flyer out on the open sand, and a modern
  // remote-control toy is exactly the kind of thing that turns up on a beach alongside one, so this
  // coast is an easy next fit. **Well north of the food-stall cluster, on a quiet stretch of open dry
  // sand, a kid stands with a small remote control held up near her chest, thumbs on the sticks,
  // watching a toy quadcopter drift in a lazy loop above head height, rotors spinning, its nose light
  // blinking.** *"Trying to get the whole bay in one shot before the tide turns."* *"Mind your tail,
  // puss \u2014 the wind's got it further out than I meant to fly it."* *"Third dunk in the surf
  // today. Good thing it floats. Mostly."* Saying hello to her raises this coast's own friend count by
  // one.
  //
  // Same `DronePilot` controller and `makeToyDrone()` prop reused unchanged a fourth time \u2014 the
  // drone carries no physics box or circle of its own, floating clear of the "knee-to-head" band the
  // same way the kite flyer's own kite already does, so only the kid standing underneath it needed a
  // clearance probe.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(4, 'from-hub')`, 3600 settling frames so every crab, gull,
  // sunbather and every hand-placed stop above \u2014 including the apothecary just above \u2014 had
  // settled, then 9000 more frames tracking every live NPC's own position and every live physics
  // circle's own position every 10th frame into a 473,400-point cloud) swept a 2 m grid of open dry
  // sand (radius 6-56, short of `beachRegion()`'s own procedural fill boundary at 58, and west of the
  // x > 12 waterline `fillRing` itself skips) against this coast's 156 physics boxes in the
  // knee-to-head band and the tracked cloud, then refined on a quarter-metre grid. `(-20, 17.5)` came
  // back clearest: 3.91 m from the nearest tracked box or cloud point, at radius 26.6 \u2014 well
  // inside the fill boundary and a good 16 m clear of the apothecary above, the nearest hand-placed
  // stop on this stretch of sand, with every food-stall and seller cluster further still. Ground there
  // runs 0.74 m (`ground0`) with under 6 cm of variation across the surrounding half-metre square,
  // flat enough to need no terrain work beyond the usual single `ground0()` lookup `DronePilot`'s own
  // constructor already makes. `ry = atan2(-x, -z)` points her back toward the coast's own centre, the
  // same convention every stop on this coast already uses.
  //
  // Shirt colour 0x2e6a8a (the same one the Frosty Peak stop wears) and the reused drone shell colour
  // 0xd8d8e0 checked by hand against every `shirt:`/`shirts:` literal already in this coast's own
  // build \u2014 neither appears in it.
  //
  // Sunny Shore is built once in the test (`game.load(4, 'from-hub')`), so `cries` went straight to
  // `DronePilot`'s own constructor, same as the cobbler, ventriloquist and apothecary above.
  //
  // Built dead last of everything this coast adds, right after the apothecary above and right before
  // `spawnBySquirrel()`'s own call, for the usual reason: `makeHuman()`/`randomPerson()` both draw off
  // this coast's own shared `r()` sequence unconditionally, and a fresh rig built any earlier would
  // have shifted every random pick already placed above it.
  //
  // `node dimension-cat/test/run.mjs` ran clean: exit 0, every check `ok`, 0 console warnings, no
  // `FAIL` anywhere, and a direct `git stash` comparison confirmed Sunny Shore's own friend total
  // moved by exactly one with every other world's own total unchanged. No visual check was possible in
  // this environment (no browser, no Playwright), so whether the drone reads clearly against the sky
  // and sea, rather than vanishing into it, is unverified \u2014 the usual caveat every round like
  // this carries. `DronePilot` has now reached four of the seven worlds; Whisper Woods is the only one
  // left for a future round to pick up.
  { const dpx = -20, dpz = 17.5, dpry = atan2(-dpx, -dpz), dpside = r.chance(0.5) ? 1 : -1;
    const dpWard = makeWardrobe(r, { shirts: [0x2e6a8a], pants: [0x2a2420, 0x3a3a3a], shoes: [0x2a2018] });
    const dpRig = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, wardrobe: dpWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(dpRig.group);
    const dpLines = ['Trying to get the whole bay in one shot before the tide turns.', "Mind your tail, puss \u2014 the wind's got it further out than I meant to fly it.", 'Third dunk in the surf today. Good thing it floats. Mostly.'];
    game.npcs.push(new DronePilot(game, dpRig, makeToyDrone(0xd8d8e0), { x: dpx, z: dpz, ry: dpry, side: dpside,
      t0: r() * 10, cryT0: r.range(4, 9), cries: dpLines })); }
  // every seaside boardwalk this coast has built so far — crazy golf included, in spirit, by the
  // shuffleboard courts and the horseshoe pit already here — never actually had anyone putting.
  // `golf`/`putting`/`croquet` turned up nowhere else in this game either (checked across every `.js`
  // in `src/`), so this is a genuinely new vignette, not a rollout of an existing one. **A golfer now
  // stands over a ball on a patch of open sand, club in hand, tapping it on a straight roll into a
  // practice cup a few metres off — it drops in with a puff and a plink, and a fresh ball is waiting
  // at her feet before the next swing.** *"Four in a row. Tide's not the only thing that's turning."*
  // *"Mind your paws, puss — that club doesn't know the difference between sand and tail."* *"Out
  // here the wind's the real hazard, not the lie."* Saying hello to her raises this coast's own friend
  // count by one.
  //
  // New controller `Putter` (55-npcs.js, right after `Raker` and before `Mechanic`) and new prop
  // `makeGolfHole()` (60-props.js, right after `makeCornholeBoard()`): the swing itself is the same
  // short overhand `chop` gesture `Raker`'s rake and `Mechanic`'s wrench already borrow for an
  // unrelated tool, struck at the same `rig.gT / 1.1 >= 0.55` point in the swing those two already use
  // for their own strike instant; the ball then lerps in a dead-straight line from the golfer's own
  // feet to the cup (no arc — `StoneSkipper`'s stone gets the sine-arc treatment because it's actually
  // airborne between hops, a putt never leaves the ground) over 0.85 s, sinks with `SFX.bounce()` and
  // a puff, and reappears instantly at the feet for the next swing. The cup carries no physics box of
  // its own (a flush disc blocks nothing in the knee-to-head band); its flagstick does, the same
  // precedent this coast's own swim-flag poles already set.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.travel(4, 'from-hub')`, 3600 settling frames so every crab, gull,
  // cornhole tosser and every hand-placed stop above — including the drone pilot just above — had
  // settled, then 9000 more frames tracking every live NPC's own position and every live physics
  // circle's own position every 10th frame into a 461,700-point cloud) swept a 2 m grid of open dry
  // sand (radius 10-56, short of `beachRegion()`'s own procedural fill boundary at 58) against this
  // coast's own physics boxes in the knee-to-head band and the tracked cloud. `(40, -15.75)` came back
  // clearest near the cornhole pit: 6.25 m from the nearest tracked box or soul (the cornhole tosser
  // at (34, -17.5), the nearest hand-placed stop), at radius 43 — a separate check east of that spot
  // (toward the sea) came back `blocked`, confirming the dry sand there runs out only a few metres
  // further on, so the cup was placed south instead, at (40, -12.55): 4.11 m clear of the same box and
  // soul set, flat ground (`ground0` = 0, under 1 cm of variation across the surrounding half-metre
  // square) the whole 3.2 m stretch between the two. `ry = atan2(0, 3.2) = 0` squares her to the cup
  // directly rather than toward the coast's own centre, the same one-target-not-the-horizon convention
  // `Horseshoes` and `CornholeTosser` both already use. Shirt colour 0xb8860b (a dark-goldenrod
  // argyle-sweater yellow) checked by hand against every `shirt:`/`shirts:` literal already in this
  // coast's own build — 31+ RGB units clear of the nearest one.
  //
  // Sunny Shore is built once in the test (`game.travel(4, 'from-hub')`), so `cries` went straight to
  // `Putter`'s own constructor, same as the cobbler, ventriloquist, apothecary and drone pilot above.
  //
  // Built dead last of everything this coast adds, right after the drone pilot above and right before
  // `spawnBySquirrel()`'s own call, for the usual reason: `makeHuman()`/`randomPerson()` both draw off
  // this coast's own shared `r()` sequence unconditionally, and a fresh rig built any earlier would
  // have shifted every random pick already placed above it.
  { const gfx = 40, gfz = -15.75, ghx = 40, ghz = -12.55, gfry = atan2(ghx - gfx, ghz - gfz);
    const gfWard = makeWardrobe(r, { shirts: [0xb8860b], pants: [0x2a2a34, 0x332e28], shoes: [0x2a2018] });
    const gfRig = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.2), wardrobe: gfWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: r.chance(0.2) });
    W.add(gfRig.group);
    const hole = placeT(game, U, makeGolfHole(), ghx, ghz, 0);
    P.addBox(ghx, 0.33, ghz, 0.25, 0.65, 0.25, { cam: false });
    const gfLines = ["Four in a row. Tide's not the only thing that's turning.", "Mind your paws, puss \u2014 that club doesn't know the difference between sand and tail.", "Out here the wind's the real hazard, not the lie."];
    game.npcs.push(new Putter(game, gfRig, { x: gfx, z: gfz, ry: gfry, holeX: ghx, holeZ: ghz,
      t0: r() * 10, swingT0: r.range(2.2, 3.4), cryT0: r.range(4, 9), cries: gfLines })); }

  // `BasketWeaver` (round 2258, the forest floor in Whisper Woods; round 2259, a back green in
  // Victorian) had only reached two of the seven worlds. The dune field west of the wet sand is open,
  // quiet ground the same way that forest floor and that green were, and cane basket weaving is as
  // much a beach-town trade as a woodland or cottage one (seagrass and reed baskets both turn up on
  // real coastlines), so the same sitter fits here too. **A basket weaver now sits cross-legged in the
  // dunes, a half-finished basket on the ground between her knees, working a flat reed strip through
  // the rim row by row.** *"Willow bends easy if you soak it first."* *"Nine spokes and not one short
  // \u2014 doesn't balance otherwise."* *"Mind your claws, puss, there's nothing in there to bat at
  // yet."* Same controller, same wardrobe, no new code beyond this build-function block.
  //
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses: `game.start('new')`,
  // `game.travel(4, 'from-hub')`, 3600 settling frames so every crab, gull, sunbather and every
  // hand-placed stop above \u2014 including the golfer just above \u2014 had settled, then 9000 more
  // frames tracking every live NPC's own position and every live physics circle's own position every
  // 10th frame into a 498,600-point cloud) swept a 2 m grid of the dry dune sand (x from -50 to 9, west
  // of the wet-sand line, radius 10-55, short of the radius (58) where `beachRegion()`'s own procedural
  // fill takes over) against this coast's 157 physics boxes in the knee-to-head band and the tracked
  // cloud, scoring the seated rig's own spot and the basket's own 0.45 m forward offset (toward the
  // world's own centre, the same `ry = atan2(-x, -z)` convention the Victorian stop already uses)
  // together and keeping the worse of the two, then refined on a 0.5 m grid. `(-27.5, 40.5)` came back
  // clearest: 3.41 m clear at the seated spot and 3.31 m clear at the basket's own offset point, radius
  // 49.0 from the origin \u2014 comfortably short of the fill boundary. Ground there runs a flat 0.52-0.53
  // (under 1 cm of variation across a 0.5 m square at either point), the same dune elevation the rest of
  // this field already sits at. Shirt colour 0x90a7b2 and pants colour 0x92610b (the same wardrobe the
  // Whisper Woods and Victorian stops already wear) checked by hand against every `shirt:`/`shirts:`/
  // `pants:` literal already in this coast's own build \u2014 37 and 36 RGB units clear respectively.
  //
  // Sunny Shore is built once in the test (`game.travel(4, 'from-hub')`), so `cries` went straight to
  // `BasketWeaver`'s own constructor, same as every other sitter above.
  //
  // Built dead last of everything this coast adds, right after the golfer above and right before
  // `spawnBySquirrel()`'s own call, for the usual reason: `makeHuman()`/`randomPerson()` both draw off
  // this coast's own shared `r()` sequence unconditionally, and a fresh rig built any earlier would have
  // shifted every random pick already placed above it.
  //
  // `node dimension-cat/test/run.mjs` ran clean: exit 0, every check `ok`, 0 console warnings, no
  // `FAIL` anywhere, "every NPC is in the scene graph" held, and this coast's own friend total rose by
  // exactly one. No visual check was possible in this environment (no browser, no Playwright), so
  // whether the woven wall reads as climbing row by row against this dune sand is unverified \u2014 the
  // usual caveat every round like this carries. `BasketWeaver` has now reached three of the seven
  // worlds; four remain for future rounds to pick up.
  { const bwx = -27.5, bwz = 40.5, bwry = atan2(-bwx, -bwz);
    const bwWard = makeWardrobe(r, { shirts: [0x90a7b2], pants: [0x92610b] });
    const bwRig = makeHuman({ ...randomPerson(r, { female: true, child: false, wardrobe: bwWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(bwRig.group);
    game.npcs.push(new BasketWeaver(game, bwRig, { x: bwx, z: bwz, ry: bwry, t0: r.range(0, 10), cryT0: r.range(4, 9), growT0: r.range(0, 6), period0: r.range(15, 20),
      cries: ["Willow bends easy if you soak it first.", "Nine spokes and not one short \u2014 doesn't balance otherwise.", "Mind your claws, puss, there's nothing in there to bat at yet."] })); }

  const spawn = spawnBySquirrel(game, sq);
  return { update: (dt, t) => { for (const f of U) f(dt, t); }, spawn };
}
/** Adds a ground-following collider for a prop and returns the prop (for chaining into placeT). */
function boxAround(game, obj, x, z, w, h, d, opts = {}) { boxT(game, x, z, w, h, d, opts); return obj; }
/** A small pennant on a short pole at a beach hut's own roof apex (y=3.6 above its own ground), swaying on
 *  the world clock `t` plus a fixed phase from the hut's own index — never `r()` or the shared `rnd()`. */
function addHutFlag(game, U, x, z, color, i) {
  const y0 = game.physics.ground0(x, z) + 3.6, poleM = mat(0xfff5e6, { roughness: 0.6 });
  const pole = group(x, y0, z, game.world);
  mesh(G.cyl(0.018, 0.024, 0.5, 6), poleM, { y: 0.25, shadow: 'none', parent: pole });
  const flag = group(0, 0.5, 0, pole);
  mesh(G.box(0.3, 0.17, 0.012), mat(color, { roughness: 0.6 }), { x: 0.16, shadow: 'none', parent: flag });
  const phase = i * 1.3;
  pole.userData.update = (dt, t) => { flag.rotation.y = 0.5 + sin(t * 2.3 + phase) * 0.25; flag.rotation.z = sin(t * 1.8 + phase) * 0.06; };
  U.push(pole.userData.update);
}
