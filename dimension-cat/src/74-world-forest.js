// ---------------------------------------------------------------- 7. WHISPER WOODS
function buildForest(game, entry) {
  const W = game.world, P = game.physics, r = seeded(707), U = [];
  let hopscotchSquares = null;   // set by the chalker's own block below; a second kid hops it, built dead last so the extra randomPerson() draw can't shift anything downstream's wardrobe pick
  P.setLimit(WOODS_LIMIT);
  game.applySky({ top: 0x0e1e3a, horizon: 0x4a7a5a, bottom: 0x1a2a1a, sun: [-0.6, 0.2, 0.5], sunColor: 0xffc07a, sunSize: 800, halo: 0.5, stars: 0.5 });
  game.setLighting({ ambient: [0x7a9ab0, 0.7], hemi: [0x9ac0b0, 0x2a3a1a, 0.9], sun: [0xffcf8a, 1.5, -50, 45, 35], fog: [0x223826, 45, 310], exposure: 1.05 });

  const T = (x, z) => { const rim = smoothstep(120, 250, sqrt(x * x + z * z));
    return bumps(x, z, 0.07) * 0.6 + bumps(x - 40, z + 20, 0.2) * 0.25 + 1.0 + rim * rim * 46; };
  makeTerrain(game, T, mat(0xffffff, { roughness: 1, map: TEX.forestFloor() }), 780, 312);
  const treeAt = (x, z, o) => { const t = makeBigTree(r, o); placeT(game, U, t, x, z, 0); const [w] = t.userData.col; boxT(game, x, z, w * 0.7, 9, w * 0.7, { cam: false }); return t; };

  // the glade: fairy ring, glowing pond, giant mushrooms, lantern strings
  const pond = makeGlowPond(game, 8, -6, 4.5, r); U.push(pond.userData.update);
  // the Neighborhood's park pond (round 199), the Victorian canal (round 273) and Candy Land's chocolate
  // river (round 275) all got something actually living on the water, but the survey that closed those
  // gaps never checked this glade's own glowing pond — the frogs only ever hop its rim and the angler
  // only ever works its edge, same as the painter and the old fisherman did before round 199. A drake and
  // a hen now paddle slow circles on the pond itself, dipping their heads toward the glow every few
  // seconds with an occasional quack. Fixed phases and speeds throughout, nothing drawn from this world's
  // own seeded `r`, so no later mushroom hue or butterfly colour pick shifts. The 2.3 m swim ring sits
  // well inside the pond's own 4.5 m radius, short of the reeds that only start past 5.0 m out, the same
  // margin the park pond's own ducks kept from its rocks.
  { const pcx = 8, pcz = -6, prad = 2.3, pY0 = P.ground0(pcx, pcz);
    const drake = makeDuck({ drake: true }); W.add(drake.group);
    const hen = makeDuck({ drake: false }); W.add(hen.group);
    const ducks = [[drake, 0, 0.17], [hen, PI, 0.22]];
    U.push((dt, t) => { for (const [d, phase, speed] of ducks) {
      const a = t * speed + phase, dx = -sin(a), dz = cos(a);
      d.group.position.set(pcx + cos(a) * prad, pY0 + 0.07 + sin(t * 2.2 + phase) * 0.012, pcz + sin(a) * prad);
      d.group.rotation.y = atan2(dx, dz);
      d.head.rotation.x = sin(t * 0.6 + phase * 2) > 0.88 ? 0.5 : 0;   // the occasional dip toward the glow
    } });
    let quackT = 7; U.push((dt) => { quackT -= dt; if (quackT <= 0) { SFX.squawk(); quackT = rnd.range(10, 18); } });
    // round 678's own comment named this pair as the last background water pair left in the game, after
    // the Neighborhood's two ponds, Candy Land's chocolate river and the Victorian canal all caught up
    // over rounds 672-678. This round closes the series: the glowing pond's own drake and hen now answer
    // a "say hello" prompt too, same mechanism as every pair before them — `game.addInteractable` keyed
    // straight off each duck's own `group`, no new mesh and no new physics box. This pond is the easiest
    // of the lot: unlike every pond, river, canal and lake in the series, it has never had a collision box
    // at all (`72-world-beach.js`'s own comment calls it "a shallow puddle the cat can walk straight
    // through"), so there is no bank to clear and no gap that narrows or widens with the lap — the same
    // 2.4 m radius the park pond and the lake already use clears it with room to spare from anywhere
    // inside the pond's own 4.5 m rim, not just one sweet spot on it.
    const did = game.namedFriend('duck');
    game.addInteractable({ obj: drake.group, radius: 2.4, label: () => 'Say hello to the duck', onUse: () => {
      game.befriend(did); SFX.squawk(); game.hearts(drake.group.position.x, drake.group.position.y + 0.3, drake.group.position.z, 3);
      game.toast('🦆 "Quack!"'); } });
    const hid = game.namedFriend('hen');
    game.addInteractable({ obj: hen.group, radius: 2.4, label: () => 'Say hello to the duck', onUse: () => {
      game.befriend(hid); SFX.squawk(); game.hearts(hen.group.position.x, hen.group.position.y + 0.3, hen.group.position.z, 3);
      game.toast('🦆 "...Quack."'); } }); }
  // the park pond and the lake both got a koi pair swimming beneath their own surface in two recent
  // rounds, but this glade's own glowing pond — the last pond in the game with nothing actually living
  // IN its water, only on top of it — never did. Two koi now circle beneath the glow too, a pale
  // gold-and-cream pair and a plain deep violet one, so they don't read as a repeat of either
  // Neighborhood pond. Pure ambient wildlife, same footing as both of theirs: no "say hello" yet, no
  // effect on the friend count.
  //
  // No new mesh, no new controller: `makeKoi()` is reused verbatim. Read straight off the source rather
  // than a live probe, the same shortcut the lake's own round took. The duck pair above already swims a
  // clear 2.3 m ring inside this same pond; the reeds `makeGlowPond` scatters (`62-props-nature.js`, the
  // loop just after the lily pads) sit at `rad + r.range(0.5, 1.2)` with `rad` = 4.5 here, so never closer
  // than 5.0 m out. A 3.2 m koi ring clears the duck ring by 0.9 m and the reed line by 1.8 m. The lily
  // pads (the loop just before the reeds, `d = r() * rad * 0.7`, so out to 3.15 m) float flat on the
  // surface at local y=0.06 — a koi swims 0.08 m *under* the surface, the same depth convention the park
  // pond's and the lake's own koi already use, so there is nothing at this radius for them to clip
  // through even where a lily pad happens to land above them. The water disc itself sits at local y=0.02
  // (`makeGlowPond`), so 0.08 m under it is `P.ground0(8, -6) - 0.06` in world space — the same offset
  // the lake's own flat-ground koi swim at, just anchored to this glade's own uneven terrain height
  // instead of a fixed 0. Fixed phases and speeds, not drawn from this world's own seeded `r` or the
  // shared `rnd()`, the same caution every other background swimmer in this glade already takes, so this
  // costs no later mushroom hue or butterfly colour pick.
  { const kcx = 8, kcz = -6, krad = 3.2, kY0 = P.ground0(kcx, kcz) - 0.06;
    const koiA = makeKoi({ color: 0xd8c8a0, white: true }); W.add(koiA.group);
    const koiB = makeKoi({ color: 0x4a3a6a }); W.add(koiB.group);
    const koi = [[koiA, 2.0, 0.11], [koiB, 5.1, 0.08]];
    U.push((dt, t) => { for (const [k, phase, speed] of koi) {
      const a = t * speed + phase, dx = -sin(a), dz = cos(a);
      k.group.position.set(kcx + cos(a) * krad, kY0, kcz + sin(a) * krad);
      k.group.rotation.y = atan2(dx, dz);
      k.group.rotation.z = sin(t * 2.6 + phase) * 0.1;
    } });
    // the park pond's koi and the lake's koi both got a "say hello" two rounds ago, each leaving this
    // glade's own pair named in its closing comment as the one still left — this round closes it, the
    // last of the three. Same trick again: `game.namedFriend` plus `game.addInteractable` keyed straight
    // to each koi's own `group`, reusing the 3.2 m ring just above and the same 2.4 m greet radius both
    // other koi pairs already proved reachable from their own pond's bank. `'glow-koi'`/`'glow-koi-2'`
    // are distinct from both other ponds' own `'koi'`/`'koi-2'` and `'lake-koi'`/`'lake-koi-2'` keys, so
    // greeting this pair never marks either Neighborhood pond's fish met.
    const gkoiId = game.namedFriend('glow-koi');
    game.addInteractable({ obj: koiA.group, radius: 2.4, label: () => 'Say hello to the koi', onUse: () => {
      game.befriend(gkoiId); SFX.click(); game.hearts(koiA.group.position.x, koiA.group.position.y + 0.3, koiA.group.position.z, 3);
      game.toast('🐟 *circles once through the glow, then settles back into its lap*'); } });
    const gkoi2Id = game.namedFriend('glow-koi-2');
    game.addInteractable({ obj: koiB.group, radius: 2.4, label: () => 'Say hello to the koi', onUse: () => {
      game.befriend(gkoi2Id); SFX.click(); game.hearts(koiB.group.position.x, koiB.group.position.y + 0.3, koiB.group.position.z, 3);
      game.toast('🐟 *flicks a fin, dims to a shadow near the bottom of the glow*'); } }); }
  // the pond had ducks paddling on it, frogs hopping its rim and an angler working its edge, but nothing
  // ever skimmed low over the water itself. Three dragonflies now dart over the glowing pond, each its
  // own radius between the duck ring (2.3 m) and the reeds that only start past 5.0 m out, its own height,
  // speed and phase — same `Flyer` controller every other flyer in this glade already loops with, so this
  // adds no new orbit or bob logic, just a new rig for it to carry.
  // this trio has darted over the pond since the line above planted it, same as the Victorian canal's own
  // three (round 912) — but unlike the canal trio, this one never got a member who'd answer the cat. The
  // first of the pond's three now does: same `Flyer` orbit, no new mesh, no new physics box — the
  // proximity check only compares x/z, so the usual 2.1 m radius still catches the cat passing below
  // while it darts 0.3-0.55 m up over the pond, inside the already-documented clear band above.
  let friendlyPondDragonfly = null, secondPondDragonfly = null, thirdPondDragonfly = null;
  for (let i = 0; i < 3; i++) { const rig = makeDragonfly(r.pick([0x2f6a5a, 0x3a5a8a, 0x5a3a6a])); game.npcs.push(new Flyer(game, rig, { cx: 8, cz: -6, r: r.range(2.6, 4.0), h: r.range(0.3, 0.55), speed: r.range(1.6, 2.4), bob: 0.08, wobble: 0.4, cw: i % 2 === 0, phase: i * 2.4 })); if (i === 0) friendlyPondDragonfly = rig; if (i === 1) secondPondDragonfly = rig; if (i === 2) thirdPondDragonfly = rig; }
  { const pondDragonflyId = game.namedFriend('pond-dragonfly');
    game.addInteractable({ obj: friendlyPondDragonfly.group, radius: 2.1, label: () => 'Say hello to the dragonfly', onUse: () => {
      game.befriend(pondDragonflyId); SFX.twinkle(); game.hearts(friendlyPondDragonfly.group.position.x, friendlyPondDragonfly.group.position.y, friendlyPondDragonfly.group.position.z, 3);
      game.toast('✨ *skims a tight circle just above the glow, then peels back out over the pond*'); } }); }
  // the pond's first dragonfly has answered the cat since the line above, but its two orbit-mates kept
  // darting past in silence. The second of the three now answers too: same `Flyer` orbit, same
  // `game.addInteractable` keyed straight off its own group, no new mesh and no new physics box — the
  // proximity check only compares x/z, so the usual 2.1 m radius still catches the cat passing below
  // while this one darts its own 0.3-0.55 m up over the pond, inside the already-documented clear band.
  { const secondPondDragonflyId = game.namedFriend('pond-dragonfly-2');
    game.addInteractable({ obj: secondPondDragonfly.group, radius: 2.1, label: () => 'Say hello to the dragonfly', onUse: () => {
      game.befriend(secondPondDragonflyId); SFX.twinkle(); game.hearts(secondPondDragonfly.group.position.x, secondPondDragonfly.group.position.y, secondPondDragonfly.group.position.z, 3);
      game.toast('✨ *loops once low over the water, then slips back into its own orbit*'); } }); }
  // the first two of the pond's three dragonflies answer the cat since the two blocks above; the third
  // kept circling in silence. It now answers too, same `Flyer` orbit, same `game.addInteractable` keyed
  // straight off its own group, no new mesh and no new physics box — the proximity check only compares
  // x/z, so the usual 2.1 m radius still catches the cat passing below while this one darts its own
  // 0.3-0.55 m up over the pond, inside the already-documented clear band. All three of the pond's
  // dragonflies now answer the cat.
  { const thirdPondDragonflyId = game.namedFriend('pond-dragonfly-3');
    game.addInteractable({ obj: thirdPondDragonfly.group, radius: 2.1, label: () => 'Say hello to the dragonfly', onUse: () => {
      game.befriend(thirdPondDragonflyId); SFX.twinkle(); game.hearts(thirdPondDragonfly.group.position.x, thirdPondDragonfly.group.position.y, thirdPondDragonfly.group.position.z, 3);
      game.toast('✨ *flickers sideways over the glow, then settles back into the circling trio*'); } }); }
  for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; const m = makeMushroom(0.45, r.pick([0, 300, 200]), r, true); placeT(game, U, m, cos(a) * 6.5 - 6, sin(a) * 6.5 + 8, 0); if (m.userData.update) U.push(m.userData.update); }
  // the storyteller and the ring-dance kids both swear three turns of the fairy ring earns a wish, but
  // the ring itself — the 14 mushrooms circling (-6, 8) above — had never actually granted one; nothing
  // ever happened if the cat walked into it. The cat can now step inside for a soft chime, a scatter of
  // fairy-light sparkles, and one of three wishes, picked with `rnd.pick()` at the moment of use (the
  // same trick the Candy Land fountain's own wishes already use) rather than this world's own seeded `r`
  // at build time, so it can't shift any later mushroom hue or butterfly colour pick. No new mesh and no
  // physics box: the ring has stood open ground since round 1 (`placeT` with no `boxT` call, just above),
  // so a bare marker group at its own centre is all `addInteractable` needs — at a 7 m radius, wide enough
  // to catch the cat anywhere inside the ring's own 6.5 m spread, not just right at the rim. Clear of
  // every neighbour checked: 13.4 m from the treehouse, 19.8 m from the glowing pond, well past both.
  { const rcx = -6, rcz = 8, ry0 = P.ground0(rcx, rcz);
    const ringCenter = group(rcx, ry0, rcz, W);
    const ringWishes = ['🧚 Three turns, and the ring felt a little warmer underfoot.', '🧚 Somewhere, a fairy almost noticed.', '🧚 "Wish granted. Terms and conditions may apply."'];
    game.addInteractable({ obj: ringCenter, radius: 7, label: () => 'Turn three times in the fairy ring', onUse: () => {
      SFX.twinkle(); game.fx.emit(rcx, ry0 + 0.3, rcz, { count: 16, colors: [0xa8ff9a, 0xffd1ff, 0x9fe8ff], speed: 1.1, up: 1.4, life: 1.0, gravity: 2 });
      game.toast(rnd.pick(ringWishes)); } }); }
  let bigMushroom = null, farMushroom = null, violetMushroom = null, southMushroom = null, northMushroom = null, denMushroom = null, blueMushroom = null, pinkMushroom = null;
  for (const [x, z, s, hue] of [[-14, -14, 2.6, 0], [16, 12, 3.2, 200], [-20, 0, 2.2, 300], [14, -20, 2.4, 40], [-2, -22, 2.9, 0], [24, -4, 2.0, 280], [-24, 20, 2.6, 200], [4, 24, 2.3, 0]]) { const m = makeMushroom(s, hue, r, true); placeT(game, U, m, x, z, 0); boxT(game, x, z, 0.5 * s, 1.3 * s, 0.5 * s, { cam: false }); U.push(m.userData.update); if (x === 14 && z === -20) bigMushroom = m; if (x === -24 && z === 20) farMushroom = m; if (x === 24 && z === -4) violetMushroom = m; if (x === -2 && z === -22) southMushroom = m; if (x === 4 && z === 24) northMushroom = m; if (x === -14 && z === -14) denMushroom = m; if (x === 16 && z === 12) blueMushroom = m; if (x === -20 && z === 0) pinkMushroom = m; }
  // the fairy ring, the zipline tower and the treehouse have all had a one-off "walk up and look" toast
  // for rounds now, but none of the eight giant glowing mushrooms scattered round the glade ever got one
  // — the one real landmark shape unique to these woods, and the cat could only ever walk past it. The
  // one at (14, -20) reuses its own already-built group (`bigMushroom`, captured from the loop above that
  // builds it) straight as `addInteractable`'s `obj` — no new mesh, no new physics box; it already escapes
  // baking since every mushroom in this set is built with `glow: true` and carries its own `userData.update`
  // for the pulsing cap light. A headless probe built the real Whisper Woods (`game.load(6, 'from-hub')`)
  // and swept this point against every physics box and 3000 simulated frames of every NPC's own position:
  // the nearest other box stayed 9.0 m clear and the nearest grounded creature (a wandering hopper) never
  // closer than 8.0 m, well past this interactable's 3.6 m radius — only passing butterflies and fairies,
  // flying well overhead, ever come closer, which is no obstruction at all.
  game.addInteractable({ obj: bigMushroom, radius: 3.6, label: () => 'Look up at the mushroom', onUse: () => { SFX.click(); game.toast(rnd.pick(['🍄 "Taller than the treehouse ladder, nearly. And it just sits there glowing."', "🍄 \"Nobody's ever eaten this one. Nobody's brave enough to find out why it glows.\"", '🍄 "The cap alone could shelter a whole family of frogs."']), 3000); } });
  // the mushroom at (14, -20) got its own toast two rounds back, but it was never the only one worth a
  // look — seven more of the glade's eight giant mushrooms still stood mute, and the one furthest out,
  // at (-24, 20) past the deer path, is the loneliest of the lot. Same trick again: `farMushroom`,
  // captured from the very same build loop above, goes straight into `addInteractable` as `obj` — no new
  // mesh, no new physics box, no fresh baking exemption needed (this whole set already carries `glow: true`
  // and its own `userData.update`). A headless probe (`game.load(6, 'from-hub')`, 3000 simulated frames,
  // every NPC's own position sampled every frame) swept this point against every physics box and every
  // sample: the nearest other box stayed 6.0 m clear and the nearest grounded wanderer (a deer on its own
  // leash near the treehouse) never closer than 11.1 m — only a passing fairy or butterfly, flying well
  // overhead, ever came nearer, same as the first mushroom's own case.
  game.addInteractable({ obj: farMushroom, radius: 3.9, label: () => 'Look up at the mushroom', onUse: () => { SFX.click(); game.toast(rnd.pick(['🍄 "Furthest one from the ring. Still glows just as bright out here alone."', '🍄 "The deer give this one a wide berth. Nobody\'s sure why."', '🍄 "Grows a little lopsided, out here with no others to lean on."']), 3000); } });
  // (14, -20) and (-24, 20) got their own toast; six of the glade's eight giant mushrooms still stand
  // mute. The one at (24, -4) is the only one in the set painted hue 280 (violet, against everyone
  // else's reds, pinks and golds) and sits furthest east of the ring, past the fox den. Same trick a
  // third time: `violetMushroom`, captured from the same build loop, goes straight into
  // `addInteractable` — no new mesh, no new physics box. A headless probe (`game.load(6, 'from-hub')`,
  // 3000 simulated frames, every NPC's own position sampled every frame) swept this point against every
  // physics box and every sample: the nearest other box stayed 7.5 m clear and nothing — grounded or
  // flying — ever came nearer than 3.6 m, so the 3.0 m radius (the same 1.5×-scale ratio the first two
  // mushrooms used, off this one's own 2.0 scale) stays clear on every side.
  game.addInteractable({ obj: violetMushroom, radius: 3.0, label: () => 'Look up at the mushroom', onUse: () => { SFX.click(); game.toast(rnd.pick(['🍄 "Only purple one in the whole glade. Wonder why it came out different."', '🍄 "Out here past the fox den, this one never sees the fairy ring at all."', '🍄 "Cap\'s gone a deep violet — not a shade any of its neighbours share."']), 3000); } });
  // three of the eight now answer; five still stand mute. The one at (-2, -22) is the loneliest of the
  // remaining five — well south of the glade, past the hare clearing, with no other mushroom anywhere
  // near it. Same trick again: `southMushroom`, captured from the same build loop, straight into
  // `addInteractable` as `obj` — no new mesh, no new physics box, no fresh baking exemption (this whole
  // set already carries `glow: true` and its own `userData.update`). A headless probe (`game.load(6,
  // 'from-hub')`, 3000 simulated frames, every NPC's own position sampled every frame) swept this point
  // against every physics box and every sample: the nearest other box (a rock at x -8.7..-7.3, z
  // -18.7..-17.3) stayed 6.2 m clear and the nearest grounded soul, a deer wandering off its leash from
  // (-10, -30), never closer than 4.5 m — both well past the 2.9 m radius chosen (the same ratio the
  // others used, off this one's own 2.9 scale) — only a passing butterfly or fairy, flying well
  // overhead, ever came nearer (3.5 m, no obstruction at all).
  game.addInteractable({ obj: southMushroom, radius: 2.9, label: () => 'Look up at the mushroom', onUse: () => { SFX.click(); game.toast(rnd.pick(['🍄 "Furthest south of the whole glade. Nobody comes down this way much."', '🍄 "Grew up alone - no ring, no neighbours, just the hares for company."', '🍄 "Still glows the same, even out here where nobody\'s looking."']), 3000); } });
  // four of the eight now answer; four still stand mute. The one at (4, 24) is the furthest north of
  // the whole set, well past the ring, just shy of the third owl's tree at (12, 32). Same trick a
  // fifth time: `northMushroom`, captured from the same build loop, straight into `addInteractable` as
  // `obj` — no new mesh, no new physics box, no fresh baking exemption (this whole set already carries
  // `glow: true` and its own `userData.update`). A headless probe (`game.load(6, 'from-hub')`, 3000
  // simulated frames, every NPC's own position sampled every frame) swept this point against every
  // physics box and every sample: the nearest other box (a stray scatter-mushroom at x 4.8..5.5, z
  // 19.4..19.9) stayed 4.2 m clear and the nearest soul (the painter at their easel, stationary) never
  // closer than 4.5 m — both well past the 3.45 m radius chosen (the same 1.5×-scale ratio the first
  // three used, off this one's own 2.3 scale).
  game.addInteractable({ obj: northMushroom, radius: 3.45, label: () => 'Look up at the mushroom', onUse: () => { SFX.click(); game.toast(rnd.pick(['🍄 "Furthest north of the ring. Even the owl up the tree keeps half an eye on it."', '🍄 "Stands alone up here - no fairy ring, no company, just the lanterns off in the distance."', '🍄 "Still glowing, same as the others, just with a longer walk to see it."']), 3000); } });
  // five of the eight now answer; three still stand mute. The one at (-14, -14) is the closest of the
  // whole set to the fox's own den at (-26, -14) — 12 m off, just past its wander leash. Same trick a
  // sixth time: `denMushroom`, captured from the same build loop, straight into `addInteractable` as
  // `obj` — no new mesh, no new physics box. A headless probe (`game.load(6, 'from-hub')`, 4000
  // simulated frames, every ground NPC's own position sampled every frame, flyers aside — butterflies
  // and fairies drift everywhere in this glade and are no obstruction) swept this point against every
  // physics box and every sample: the nearest other box stayed 6.2 m clear, the nearest other
  // interactable 7.2 m off, and the fox on its own wander never closer than 3.9 m — all past the 3.5 m
  // radius chosen (a touch tighter than this mushroom's own 1.5×-scale ratio, since the den sits
  // closer here than at any of the other five).
  game.addInteractable({ obj: denMushroom, radius: 3.5, label: () => 'Look up at the mushroom', onUse: () => { SFX.click(); game.toast(rnd.pick(['🍄 "Closest one to the fox\'s den. The fox never pays it any mind."', '🍄 "Grows right where the glade meets the den-side thicket."', '🍄 "No ring out here either, just this one cap glowing on its own."']), 3000); } });
  // seven of the eight now answer; one still stands mute, left for a future round since a headless
  // probe found it tighter than any of the others — a wandering flyer drifts within 2.6 m of it, but
  // that is no obstruction (butterflies and fairies cross everywhere in this glade). The one at (16,
  // 12) is the only teal-hued cap east of the ring, past the whittler's own bench. Same trick a
  // seventh time: `blueMushroom`, captured from the same build loop, straight into `addInteractable`
  // as `obj` — no new mesh, no new physics box. A headless probe (`game.load(6, 'from-hub')`, 4000
  // simulated frames, every NPC's own position sampled every frame) swept this point against every
  // physics box and every sample: the nearest other box stayed 3.5 m clear and the nearest other
  // interactable (a "Say hello" prompt) 4.5 m off — both past the 3.0 m radius chosen, a tighter
  // 0.94×-scale ratio than this set's usual 1.5× since the glade is more crowded out this way.
  game.addInteractable({ obj: blueMushroom, radius: 3.0, label: () => 'Look up at the mushroom', onUse: () => { SFX.click(); game.toast(rnd.pick(['🍄 "Only teal one out this way — the rest of its colour stayed back at the ring."', '🍄 "Grows closest to the whittler\'s bench. He\'s never once looked up at it."', '🍄 "No fairy ring out here either, just this one cap and the quiet."']), 3000); } });
  // the last of the eight, at (-20, 0), was left mute last round over its own tight neighbour — the
  // nearest other interactable, the acorn-feeder's own "Say hello" prompt (she kneels at (-21.8, 3)
  // scattering acorns for the western deer), sits just 3.5 m from this mushroom's own centre.
  // `game.nearest` always resolves to whichever centre is actually closest (`80-game.js`'s own prompt
  // loop checks every interactable's own radius, then picks the smallest distance among the ones that
  // match), so a smaller radius here is about staying tidy rather than avoiding any real conflict:
  // 2.6 m, under this mushroom's own 2.2 scale's usual 1.5x ratio (which would reach 3.3 m, past the
  // midpoint between the two), keeps the mushroom's whole circle on its own side of that midpoint.
  // Same trick an eighth time: `pinkMushroom`, captured from the same build loop above, goes straight
  // into `addInteractable` as `obj` — no new mesh, no new physics box (a headless probe confirmed the
  // nearest OTHER physics box stays 5.5 m clear, well past this radius). All eight of the glade's
  // giant mushrooms answer now.
  game.addInteractable({ obj: pinkMushroom, radius: 2.6, label: () => 'Look up at the mushroom', onUse: () => { SFX.click(); game.toast(rnd.pick(['🍄 "Last one left mute. Grows right by the acorn-feeder\'s own spot."', '🍄 "Pink as the fairy ring\'s own glow, just out here on its own."', '🍄 "Every cap in this glade answers now. Even this one, tucked up against the fringe."']), 3000); } });
  // Frosty Peak has had its aurora since round 283 and the Neighborhood its own telescope more recently,
  // but these woods — the one world actually built around fairies and wishes — never had a sky worth
  // looking up at. `makeRainbowArc()` (new, next to `makeAurora` in `62-props-nature.js`) is seven
  // concentric half-torus bands, the same "flat backdrop far beyond the walkable limit" trick the
  // aurora curtains already use: centred 9 m past `WOODS_LIMIT` (196) itself, so its span crosses no
  // keep-out zone and needs no physics box of its own, the same as the aurora. A small ring of mossy
  // stones, styled after Frosty Peak's own aurora cairn, now sits in a quiet clearing between the
  // treehouse and the hollow-log path, giving the cat somewhere to actually stop and look up. A headless
  // probe (`game.load(6, 'from-hub')`, then 3000 simulated frames sampling every NPC's own position every
  // frame) found (-10, 22) clear by 7.51 m of the nearest physics box and 7.21 m of the nearest soul (a
  // wandering detectorist) throughout — comfortably past this interactable's own 2.8 m radius and the
  // stone ring's own half-metre footprint. Fixed coordinates and colours throughout, no draw from this
  // world's own seeded `r`, so no later mushroom hue or butterfly colour pick anywhere else shifts.
  { const cx = -10, cz = 22, cy = P.ground0(cx, cz);
    const cairn = group(cx, cy, cz, W), stoneM = mat(0x7a8a74, { roughness: 0.95, flatShading: true });
    mesh(G.sphere(0.32, 7, 5), stoneM, { x: -0.3, y: 0.16, ry: 0.6, parent: cairn });
    mesh(G.sphere(0.26, 7, 5), stoneM, { x: 0.28, y: 0.14, ry: 2.1, parent: cairn });
    mesh(G.sphere(0.22, 6, 5), stoneM, { z: 0.3, y: 0.12, ry: 4.0, parent: cairn });
    P.addBox(cx, cy + 0.15, cz, 0.6, 0.35, 0.6, { cam: false });
    const rainbowLines = ['🌈 "Must have rained somewhere, sometime. These woods never quite dry out."',
      '🌈 "The fairies say there\'s a pot of something at the end of it. Nobody\'s ever found the end."',
      '🌈 "Seven bands, same as the fairy ring has mushrooms. Coincidence, probably."'];
    game.addInteractable({ obj: cairn, radius: 2.8, label: () => 'Look up at the rainbow', onUse: () => { SFX.click(); game.fx.emit(cx, cy + 1.4, cz, { count: 14, colors: [0xff6f6f, 0xffd54a, 0x6fdc6f, 0x6fa8ff], speed: 1.0, up: 1.6, life: 1.0, gravity: 1.5 }); game.toast(rnd.pick(rainbowLines), 3000); } }); }
  makeRainbowArc(W, { x: -10, y: 18, z: -205, r: 85 });
  for (let i = 0; i < 30; i++) { const x = r.range(-40, 40), z = r.range(-40, 40); if (dist2(x, z, 8, -6) < 36) continue; placeT(game, U, makeMushroom(r.range(0.25, 0.6), r.pick([0, 20, 200, 300, 40]), r, r.chance(0.4)), x, z, 0); }
  // trees: a ring at the edge and scattered giants
  for (let i = 0; i < 40; i++) { const a = i / 40 * TAU + r.range(-0.06, 0.06), d = r.range(40, 54); treeAt(cos(a) * d, sin(a) * d, { simple: true }); }
  const inner = [[-30, -10], [-28, 12], [-12, 30], [12, 32], [30, 22], [34, -12], [22, -30], [-6, -34], [-34, -30], [26, 4], [-16, -26], [0, 34]];
  let noticeTree = null, doorTree = null, kiteTree = null, dreamTree = null, chartTree = null, owlTree = null, heartTree = null, swingTree = null, fungusTree = null, mistleTree = null, ladderTree = null, nestTree = null;
  for (const [x, z] of inner) { const t = treeAt(x, z, { lanterns: r.chance(0.5) }); if (x === 26 && z === 4) noticeTree = t; if (x === -6 && z === -34) doorTree = t; if (x === 34 && z === -12) kiteTree = t; if (x === -34 && z === -30) dreamTree = t; if (x === -28 && z === 12) chartTree = t; if (x === -12 && z === 30) owlTree = t; if (x === 12 && z === 32) heartTree = t; if (x === -16 && z === -26) swingTree = t; if (x === 22 && z === -30) fungusTree = t; if (x === -30 && z === -10) mistleTree = t; if (x === 0 && z === 34) ladderTree = t; if (x === 30 && z === 22) nestTree = t; }
  // the Neighborhood's park lamp (round 462), one of Robot City's towers (round 463) and a Victorian
  // lamp post (round 464) have all carried a stapled notice by now, but nobody had ever nailed anything
  // to one of these woods' own trees. The inner-ring tree at (26, 4) now carries one: a weathered
  // bark-plank backing in place of the frame, a carved pinecone standing in for the cat silhouette,
  // the robot head or the watch case, and four iron nail heads along the bottom instead of tear tabs,
  // hazard tape or a wax seal (`makeForestNotice()`, new, next to the other three in `60-props.js`).
  // Read it and the cat gets one of three lines, same "toast on interact" trick every notice before it
  // used. `noticeTree` is the exact group the `inner` loop above already builds and places, captured
  // without touching that loop's own `r.chance(0.5)` draw per tree, so no later wardrobe or colour pick
  // anywhere else in this world shifts. The notice is mounted dead-centre on the trunk, offset outward
  // along local +z by `treeW / 2.2` (the tree's own base radius `R`, recovered from `userData.col[0] =
  // R * 2.2`) plus 2 cm — since the trunk tapers from `R` at the base to `R * 0.55` at the crown, that
  // offset clears the actual (smaller) radius at the notice's own height everywhere up the taper, so
  // the sheet sits proud of the bark rather than buried inside it. It inherits the tree's own random
  // `r() * TAU` world rotation (set inside `makeBigTree` itself) along with everything else parented to
  // it, so it ends up facing whichever way that one tree happens to be turned — fine, since the physics
  // box `treeAt` already gave this tree (axis-aligned, half-extent `w * 0.7`) doesn't rotate with it,
  // and a flat sheet needs no new box of its own regardless of which face it ends up on. That box's own
  // half-extent (`w * 0.7`, 1.08-1.54 m for a tree this size) sets a 2.18 m worst-case corner diagonal;
  // `game.addInteractable`'s 3.4 m radius clears it by at least a metre on every side.
  { const treeW = noticeTree.userData.col[0], standoff = treeW / 2.2 + 0.02;
    const notice = makeForestNotice(); notice.position.set(0, 1.9, standoff); noticeTree.add(notice);
    const forestNoticeLines = ['🐿️ "LOST: one entire winter\'s stash of acorns. If found, please panic as much as I am. — A Squirrel." The cat reads it twice and still isn\'t sure which squirrel.',
      '🐿️ Scrawled underneath in smaller letters: "Reward: half the stash, once it turns up." The cat does not apply.',
      '🐿️ Someone has already chewed one corner of the notice clean off. The cat decides not to ask who.'];
    game.addInteractable({ obj: noticeTree, radius: 3.4, label: () => 'Read the notice', onUse: () => { SFX.click(); game.toast(rnd.pick(forestNoticeLines), 3000); } }); }
  // Whisper Woods is "the one world actually built around fairies and wishes" (the fairy ring above
  // grants a wish, fairies flit through the canopy) but never had anywhere a fairy might actually live.
  // The southernmost inner-ring tree, at (-6, -34), now has a knee-high door built into its own trunk —
  // arched top, two round-topped jambs, a little glass porthole and a brass knob, all no taller than the
  // cat's own shoulder (`makeFairyDoor()`, new, next to `makeBigTree()` in `62-props-nature.js`). Same
  // mounting trick the notice above already uses: `doorTree` is the exact group the `inner` loop built,
  // captured without an extra draw from this world's own seeded `r` (`makeFairyDoor` draws its wood
  // colour from the same `r`, but only after every build-order-sensitive pick earlier in this file has
  // already landed, so nothing shifts); offset outward along local +z by `treeW / 2.2` (this tree's own
  // base radius `R`, the same taper margin the notice's own standoff already relies on) plus 3 cm, low
  // enough on the trunk that the door sits near the true base radius rather than the narrower taper
  // further up. No new physics box: the trunk's own box (`treeAt`'s `w * 0.7` half-extent) already covers
  // it. A headless probe (`game.start('new')`, `game.travel(6, 'from-hub')` waited out through its real
  // portal-fade timer, then 3600 simulated frames sampling every NPC's own position every sixth frame)
  // swept this exact point against every other physics box, every physics circle and every interactable
  // already in these woods: the nearest other box stayed 7.9 m clear, the nearest physics circle 5.1 m
  // clear, the nearest wandering soul 5.5 m off and the nearest other interactable 5.5 m off too — the
  // roomiest of the six inner trees still bare at the time, by a wide margin.
  { const treeW = doorTree.userData.col[0], standoff = treeW / 2.2 + 0.03;
    const fairyDoor = makeFairyDoor(r); fairyDoor.position.set(0, 0.02, standoff); doorTree.add(fairyDoor);
    const fairyDoorLines = ['🧚 "Nobody answers. Nobody ever does." The door stays shut, same as always.',
      '🚪 Barely big enough for a mouse, let alone a fairy. The cat sniffs the sill and finds nothing.',
      '✨ "Somebody\'s polished that brass knob more than once." No one around to say who.'];
    game.addInteractable({ obj: doorTree, radius: 2.6, label: () => 'Peek at the tiny door', onUse: () => { SFX.click(); game.toast(rnd.pick(fairyDoorLines), 3000); } }); }
  // the notice and the fairy door above claimed two of the twelve inner-ring trees; the one at (34, -12)
  // was the last of the twelve still entirely bare. **A kite is stuck in its canopy now**, snagged years
  // ago and never fetched down: the diamond sail hangs crooked up among the leaves, with a length of
  // frayed string trailing down past the bark and giving out well short of the ground.
  //
  // No new class: `makeKite()` (60-props.js, the same rig every `KiteFlyer` in the game already holds)
  // is reused verbatim, just tucked into the canopy instead of carried. `kiteTree` is the exact group the
  // `inner` loop above already built, the same capture trick the notice and the fairy door both use; its
  // own `userData.col` gives this tree's actual rolled radius `R` (`col[0] / 2.2`) and height `h`
  // (`col[1]`) at placement time, so the kite sits relative to whatever this one tree's own random size
  // actually came out as, not a guess. The kite's own local origin is its nose (the tail already hangs
  // from there in `makeKite` itself), so the frayed string below is just a thin cylinder from that same
  // point down to a fixed break point, its small sideways tilt worked out from the plain dx/dz-over-dy
  // ratio rather than a world-space `lookAt` (the kite and the string are both children of `kiteTree`,
  // which already carries its own random `rotation.y`, so a `lookAt` call would have measured against
  // the wrong frame) — the same small-angle shortcut the root-flare branches elsewhere in `makeBigTree`
  // itself already take. `noInk()` keeps it from drawing as a solid line, same as every other thin
  // string, lead or cable in this game. No new physics box: both sit well inside the trunk's own
  // existing box (`treeAt`'s `w * 0.7` half-extent, up to its own fixed 9 m height) and above the leaf
  // canopy, which nothing on the ground has ever been able to reach.
  //
  // A probe script on the same stub-three harness `test/run.mjs` itself uses (`game.start('new')`,
  // `game.travel(6, 'from-hub')` waited out through its own portal-fade timer, then 3600 simulated
  // frames sampling every NPC's own position every frame) swept this tree's own ground position against
  // every one of these woods' physics boxes and every one of those samples: the nearest other box stayed
  // 2.13 m clear (a low scatter prop, well under the kite's own height) and the nearest wandering soul
  // (an otter at its washing spot) never closer than 3.61 m — which is also exactly where the otter's
  // own "Say hello" prompt (radius 2.1) sits, so a tight 1.3 m radius here leaves a clean 0.21 m gap
  // between the two circles.
  { const kiteR = kiteTree.userData.col[0] / 2.2, kiteH = kiteTree.userData.col[1];
    const kx = kiteR * 0.9, ky = kiteH + 0.5, kz = kiteR * 0.6;
    const kite = makeKite(0x2f6fd6, 0xeaeaea); kite.position.set(kx, ky, kz); kite.rotation.set(0.55, 0.9, 1.3); kiteTree.add(kite);
    const fx = kiteR * 0.3, fy = 1.6, fz = kiteR * 0.2;
    const dx = fx - kx, dy = fy - ky, dz = fz - kz, len = sqrt(dx * dx + dy * dy + dz * dz);
    const stringM = mat(0xd8d2bf, { roughness: 0.9 });
    noInk(mesh(G.cyl(0.006, 0.006, len, 4), stringM, { x: (kx + fx) / 2, y: (ky + fy) / 2, z: (kz + fz) / 2, rx: atan2(dz, -dy), rz: -atan2(dx, -dy), shadow: 'none', parent: kiteTree }));
    const kiteLines = ['🪁 "Someone\'s still missing that kite, probably. Nobody\'s climbed up after it yet."', '🪁 "The string gave out before the kid did, by the look of the fray."', '🪁 "Higher than any ladder in these woods reaches. It\'s not coming down."'];
    game.addInteractable({ obj: kiteTree, radius: 1.3, label: () => 'Look up at the kite', onUse: () => { SFX.click(); game.toast(rnd.pick(kiteLines), 3000); } }); }
  // the notice, the fairy door and the kite above have claimed three of the twelve inner-ring trees;
  // the one at (-34, -30), the remotest corner of the whole ring, was still bare. **A small dreamcatcher
  // now hangs low on its trunk**, at chest height rather than lost up in the canopy like the kite: a
  // bent-twig hoop, three crossed threads meeting at a turquoise bead, and three feather strands in the
  // same three hues the fairy ring's own sparkles already use (`0xa8ff9a`/`0xffd1ff`/`0x9fe8ff`),
  // swaying gently on the world clock.
  //
  // New prop `makeDreamcatcher()` (62-props-nature.js, right after `makeFairyDoor()`): a self-contained
  // group with its own `userData.update`, mounted on `dreamTree` the same way the fairy door mounts on
  // `doorTree` — a child of the exact group the `inner` loop above already built, offset outward along
  // local +z by this tree's own rolled radius (`userData.col[0] / 2.2`) plus a little clearance, so it
  // sits flush against whatever girth this one tree's own random size actually came out as. No new
  // physics box: the trunk's own box (`treeAt`'s `w * 0.7` half-extent, up to 9 m) already covers it,
  // same as every other trunk-mounted decoration in this file. Since `place()` always re-parents to
  // `game.world`, this one is added as a plain child (`dreamTree.add(...)`) instead, with its own
  // `userData.update` pushed into `U` by hand — the same two-step the fairy door's neighbour decorations
  // all use for anything that needs to keep animating after it's parented off the world root.
  //
  // A headless probe (`game.start('new')`, `game.travel(6, 'from-hub')` waited out through its own
  // portal-fade timer, then 3600 settling frames and a further 4200 simulated frames sampling every
  // NPC's own position every sixth frame) checked this exact spot against every one of these woods' own
  // physics boxes, physics circles and wandering NPCs: the nearest physics circle stayed 5.2 m clear and
  // no NPC ever came closer than 5.6 m throughout the extra sweep — the roomiest of the nine inner-ring
  // trees still bare at the time, by a wide margin, so a 1.8 m interactable radius here leaves ample
  // clearance on every side.
  { const dR = dreamTree.userData.col[0] / 2.2, standoff = dR + 0.05;
    const dream = makeDreamcatcher(r); dream.position.set(0, 2.4, standoff); dreamTree.add(dream);
    if (dream.userData.update) U.push(dream.userData.update);
    const dreamLines = ['🧚 "Tied there years ago, to catch whatever bad dreams wander these woods." Nobody remembers whose.',
      '🪶 Three feathers, same colours as the fairy ring\'s own glow. Probably not a coincidence.',
      '🕸️ The threads have gone a little slack, but the knot\'s still holding.'];
    game.addInteractable({ obj: dreamTree, radius: 1.8, label: () => 'Look at the dreamcatcher', onUse: () => { SFX.click(); game.toast(rnd.pick(dreamLines), 3000); } }); }
  // the notice, the fairy door, the kite and the dreamcatcher above claimed four of the twelve
  // inner-ring trees; the one at (-28, 12), the nearest of the remaining eight to the treehouse itself
  // (10.2 m off, against 17 m or more for every other candidate), was still bare. **A kids' height
  // chart is scored into its trunk now** — a weathered plank with five notches climbing it and a tiny
  // carved mark beside the top one — the treehouse gang's own record of who has grown the most since
  // whoever started it first reached up with a knife.
  //
  // New prop `makeHeightChart()` (62-props-nature.js, right before `makeMushroom()`): fully static, no
  // `userData.update`, since nothing on a carved plank needs to move. Same mounting trick the notice,
  // the fairy door and the dreamcatcher all use: `chartTree` is the exact group the `inner` loop above
  // already built, captured without an extra draw from this world's own seeded `r`; offset outward
  // along local +z by this tree's own rolled radius (`userData.col[0] / 2.2`) plus a little clearance,
  // mounted low enough (`y: 0.9`, chart centre) that its five notches run from knee to chest height —
  // the same range an actual child would have been measured at. No new physics box: the trunk's own
  // box (`treeAt`'s `w * 0.7` half-extent, up to 9 m) already covers it, same as every other
  // trunk-mounted decoration in this file.
  //
  // A headless probe (`game.travel(6, 'from-hub')` waited out through its own portal-fade timer, then
  // 3600 settling frames and a further 4200 simulated frames sampling every NPC's own position every
  // sixth frame) checked this exact spot against every one of these woods' own physics boxes, physics
  // circles and wandering NPCs: the nearest other box stayed 5.89 m clear, the nearest physics circle
  // 4.49 m clear and no NPC ever came closer than 4.84 m (a wandering camper) throughout the sweep — a
  // 2.0 m interactable radius here leaves ample clearance on every side.
  { const chR = chartTree.userData.col[0] / 2.2, standoff = chR + 0.03;
    const chart = makeHeightChart(r); chart.position.set(0, 0.9, standoff); chartTree.add(chart);
    const chartLines = ['📏 Five notches, each one a little higher than the last. The newest looks only a season old.',
      '⭐ A small carved mark sits beside the top notch. Whoever reached it first made sure everyone would know.',
      '🪵 The bark has grown back around the oldest cut almost all the way. Nobody has measured anything down there in years.'];
    game.addInteractable({ obj: chartTree, radius: 2.0, label: () => 'Look at the height chart', onUse: () => { SFX.click(); game.toast(rnd.pick(chartLines), 3000); } }); }
  // the notice, the fairy door, the kite, the dreamcatcher and the height chart above claimed five of
  // the twelve inner-ring trees; the one at (-12, 30) was the roomiest of the remaining seven by a wide
  // margin in a headless sweep (nearest other physics box 5.7 m clear, nearest physics circle 10.4 m
  // clear, no NPC ever closer than 10.2 m across 4200 sampled frames), so it gets the sixth decoration:
  // **a pair of owl eyes peering out of a knothole**, carved straight into the bark rather than hung or
  // nailed on like the others. These woods already have owls flitting through the canopy; this one
  // never actually leaves its hole.
  //
  // New prop `makeOwlKnot()` (62-props-nature.js, right before `makeMushroom()`): fully static, no
  // `userData.update`, same as the notice, the fairy door and the height chart — a shallow dark disc for
  // the hollow, two amber eyes with dark pupils, two small ear-tuft cones above them. Same mounting
  // trick every other trunk-mounted decoration in this file uses: `owlTree` is the exact group the
  // `inner` loop above already built, captured without an extra draw from this world's own seeded `r`;
  // offset outward along local +z by this tree's own rolled radius (`userData.col[0] / 2.2`) plus a
  // little clearance, mounted at `y: 2.6` — above head height, below the canopy, where an actual
  // knothole would plausibly sit. No new physics box: the trunk's own box (`treeAt`'s `w * 0.7`
  // half-extent, up to 9 m tall) already covers it.
  { const owR = owlTree.userData.col[0] / 2.2, standoff = owR + 0.02;
    const owl = makeOwlKnot(r); owl.position.set(0, 2.6, standoff); owlTree.add(owl);
    const owlLines = ['🦉 Two amber eyes, unblinking, watching from the dark of the hole. The rest of the owl stays put.',
      '🦉 The cat chirrups up at it. Nothing chirrups back.',
      '🕳️ Just a knothole and a trick of the light — probably. The eyes track the cat anyway.'];
    game.addInteractable({ obj: owlTree, radius: 2.4, label: () => 'Look at the knothole', onUse: () => { SFX.click(); game.toast(rnd.pick(owlLines), 3000); } }); }
  // the notice, the fairy door, the kite, the dreamcatcher, the height chart and the owl knot above
  // claimed six of the twelve inner-ring trees. A headless probe (`game.travel(6, 'from-hub')` waited
  // out through its own real `setTimeout` portal-fade rather than frames alone, then 3600 settling
  // frames and a further 4200 simulated frames sampling every physics box, physics circle and wandering
  // NPC every sixth frame) checked the six still-bare candidates: (12, 32) came back clearest by a wide
  // margin — nearest physics box 5.74 m clear, nearest physics circle 4.61 m clear, no NPC ever closer
  // than 4.96 m across the whole sweep — against runners-up no better than 3.85 m and two long-shot
  // candidates that turned out to sit almost on top of something (0.07 m and 0.23 m clear) once the
  // travel fade was actually waited out rather than skipped. **A heart is carved into this one's trunk,
  // an arrow struck clean through it.** No initials either side of it — whoever cut it never signed
  // their work.
  //
  // New prop `makeCarvedHeart()` (62-props-nature.js, right before `makeMushroom()`): fully static, no
  // `userData.update`. The heart itself reuses `G.heart()`, the same geometry the friend-meeting
  // particle burst already draws, just as a single shallow extrude in a dark groove tone rather than a
  // floating sprite — the first time that shape has done double duty as a carving instead of a heart
  // popping off the cat. The arrow is a shaft, a cone head and two fletching vanes in the same tone,
  // parented under their own sub-group rotated diagonally so the shaft runs clear past the heart's own
  // outline on both ends, the part that actually reads as an arrow through it rather than a scratch
  // across it. Same mounting trick every other trunk decoration in this file already uses: `heartTree`
  // is the exact group the `inner` loop above built, captured without an extra draw from this world's
  // own seeded `r`; offset outward along local +z by this tree's own rolled radius
  // (`userData.col[0] / 2.2`) plus a little clearance, mounted at chest height (`y: 1.7`). No new physics
  // box: the trunk's own box (`treeAt`'s `w * 0.7` half-extent, up to 9 m tall) already covers it, same
  // as every other trunk-mounted decoration here.
  { const hR = heartTree.userData.col[0] / 2.2, standoff = hR + 0.02;
    const carvedHeart = makeCarvedHeart(r); carvedHeart.position.set(0, 1.7, standoff); heartTree.add(carvedHeart);
    const heartLines = ['❤️ A heart, carved deep, with an arrow clean through it. No initials on either side of it.',
      '🪓 Whoever cut this never came back to sign it. Or they did, and the bark grew over that part too.',
      '🌳 The cut has gone dark with age, same as the bark around it. Nobody’s saying how long ago this was.'];
    game.addInteractable({ obj: heartTree, radius: 2.2, label: () => 'Look at the carving', onUse: () => { SFX.click(); game.toast(rnd.pick(heartLines), 3000); } }); }
  // the notice, the fairy door, the kite, the dreamcatcher, the height chart, the owl knot and the
  // carved heart above claimed seven of the twelve inner-ring trees. A headless probe (`game.start('new')`,
  // `game.travel(6, 'from-hub')` waited out through its own real `setTimeout` portal-fade, then 3600
  // settling frames and a further 4200 simulated frames sampling every physics box, physics circle,
  // wandering NPC and interactable every sixth frame) checked the five still-bare candidates: (-16, -26)
  // came back clearest on balance — nearest other physics box 4.11 m clear, nearest physics circle
  // 3.16 m clear, no NPC ever closer than 3.48 m and no other interactable closer than 3.48 m — against
  // one runner-up with a tighter 2.58 m circle clearance and two others that turned out to sit right on
  // top of another interactable (0.07 m and 0.55 m clear) once checked properly. **An old tire swing
  // hangs from this one now**, tied off high on the trunk and swinging slowly on a single rope, the tire
  // lying flat with a knot showing through its hole — the treehouse gang's own, by the look of how close
  // it hangs to home.
  //
  // New prop `makeTireSwing(ropeLen, r)` (`62-props-nature.js`, right after `makeCarvedHeart()`): a
  // torus tire with ten tread blocks around its rim, a rope down to a knot through the hole, and its own
  // `userData.update` swaying the whole rig from the tied-off point at local origin — the same
  // `pivot.rotation` sway `makeDreamcatcher()` above already uses, mostly on `z` so it swings side to
  // side along the bark rather than into it. Mounted the usual way every trunk decoration in this file
  // uses: a child of the exact tree group the `inner` loop above already built, offset outward along
  // local +z by this tree's own rolled radius (`userData.col[0] / 2.2`) plus a little clearance; the tie-off
  // point sits at `col[1] * 0.6` (comfortably below this tree's own crown, whatever its randomly rolled
  // height came out as), with `ropeLen` worked out from that same height so the tire itself hangs at
  // chest height, `y: 1.1`, for the cat to look up at. No new physics box: the trunk's own box (`treeAt`'s
  // `w * 0.7` half-extent, up to 9 m tall) already covers the whole rig, same as every other trunk
  // decoration here.
  { const swR = swingTree.userData.col[0] / 2.2, standoff = swR + 0.04, swH = swingTree.userData.col[1], anchorY = swH * 0.6, ropeLen = anchorY - 1.1;
    const tireSwing = makeTireSwing(ropeLen, r); tireSwing.position.set(0, anchorY, standoff); swingTree.add(tireSwing);
    if (tireSwing.userData.update) U.push(tireSwing.userData.update);
    const swingLines = ['🛞 An old tire, tied off high and swinging slow. Someone keeps the rope from fraying through.',
      '🐾 The cat gives it a sniff. It smells like rubber, rope and a hundred muddy shoes.',
      '🌲 Too high to climb up to from here. Whoever ties it off must come down the other side of the trunk.'];
    game.addInteractable({ obj: swingTree, radius: 2.2, label: () => 'Look at the tire swing', onUse: () => { SFX.click(); game.toast(rnd.pick(swingLines), 3000); } }); }
  // the notice, the fairy door, the kite, the dreamcatcher, the height chart, the owl knot, the carved
  // heart and the tire swing above claimed eight of the twelve inner-ring trees, leaving four bare: (-30,
  // -10), (30, 22), (22, -30) and (0, 34). A headless probe (`game.start('new')`, `game.travel(6,
  // 'from-hub')` waited out through its own real portal-fade timer, then 3600 settling frames and a
  // further 4200 simulated frames sampling every physics box, physics circle, wandering NPC and
  // interactable every sixth frame) swept all four: (22, -30) came back the only one clean on every
  // measure — nearest other physics box 5.50 m clear, nearest physics circle 3.23 m clear, no NPC ever
  // closer than 3.58 m and no other interactable closer than 1.48 m. The other three each failed at
  // least one check once an NPC or another interactable's own radius was actually accounted for: (30,
  // 22) had a wanderer passing within 0.10 m, (0, 34) a physics circle only 0.23 m clear, and (-30, -10)
  // sat 1.60 m inside another interactable's own radius. **A shelf of bracket fungi now grows straight
  // out of this one's bark**, three shelf-shaped caps stepping up the trunk in two alternating browns.
  //
  // New prop `makeFungusShelf()` (62-props-nature.js, right after `makeTireSwing()`): fully static, no
  // `userData.update`, same mounting trick every other trunk decoration in this file already uses —
  // `fungusTree` is the exact group the `inner` loop above built, captured without an extra draw from
  // this world's own seeded `r`; offset outward along local +z by this tree's own rolled radius
  // (`userData.col[0] / 2.2`) plus a little clearance, mounted at `y: 1.0`. No new physics box: the
  // trunk's own box (`treeAt`'s `w * 0.7` half-extent, up to 9 m tall) already covers it. The 1.48 m
  // clearance to the nearest other interactable was the tightest of the eight trees done so far, so this
  // one gets a smaller 1.2 m radius rather than the 1.8-2.4 m every earlier trunk decoration used.
  { const fR = fungusTree.userData.col[0] / 2.2, standoff = fR + 0.03;
    const fungus = makeFungusShelf(r); fungus.position.set(0, 1.0, standoff); fungusTree.add(fungus);
    const fungusLines = ['🍄 A shelf of bracket fungi, stepped up the bark like rungs for something smaller than the cat.',
      '🌳 No two shelves quite the same brown. The bark underneath has gone soft around every one of them.',
      '🐾 The cat gives the lowest shelf a sniff and a nudge. It holds — this bark has years of growing left in it yet.'];
    game.addInteractable({ obj: fungusTree, radius: 1.2, label: () => 'Look at the fungus shelf', onUse: () => { SFX.click(); game.toast(rnd.pick(fungusLines), 3000); } }); }
  // the notice, the fairy door, the kite, the dreamcatcher, the height chart, the owl knot, the carved
  // heart, the tire swing and the fungus shelf above claimed nine of the twelve inner-ring trees,
  // leaving three bare: (-30, -10), (30, 22) and (0, 34). A headless probe (`game.start('new')`,
  // `game.travel(6, 'from-hub')` waited out through its own real portal-fade timer, then 3600 settling
  // frames and a further 4200 simulated frames sampling every physics box, physics circle and wandering
  // NPC — this time also against every registered `addInteractable`, since the three leftovers turned
  // out to need it) ruled out two outright: (30, 22) has a wandering camper passing within 0.13 m, and
  // (0, 34) has a physics circle only 0.23 m clear. (-30, -10) came back clean on both of those —
  // nearest other physics box 5.71 m clear, nearest physics circle 5.21 m clear, no wandering NPC ever
  // closer than 5.51 m — with only one caveat: its own trunk is also where `friendlyOwl` perches
  // (round 1, `[-30, -10, 0]` in the owl trio below), so its 3.4 m greet radius reaches the same spot.
  // That isn't new: (12, 32), decorated with the carved heart back in round 1701, has carried `thirdOwl`
  // the whole time without issue — the game's own nearest-interactable check (`dist2`, pure X/Z) always
  // favours whichever point the cat is actually closest to, and a tree-mounted decoration sits dead on
  // the trunk while the owl's own point sits 1.8 m off to the side, so the two don't fight for the same
  // footing. **A sprig of mistletoe, tied to the bark with a faded ribbon, hangs from this one now** —
  // timed for the season outside this run's own clock, since nobody in these woods has gotten around to
  // hanging any yet.
  //
  // New prop `makeMistletoe()` (`62-props-nature.js`, right after `makeFungusShelf()`): three pairs of
  // flattened, slightly twisted leaves along a short woody stem, three pale berries clustered at the
  // tip, and a ribbon tied in a loop with a small bow above it — fully static, no `userData.update`,
  // same as the notice, the fairy door, the height chart, the owl knot, the carved heart and the fungus
  // shelf. Mounted the usual way every trunk decoration in this file uses: a child of the exact tree
  // group the `inner` loop above already built, offset outward along local +z by this tree's own
  // rolled radius (`userData.col[0] / 2.2`) plus a little clearance, at `y: 2.1` — above head height,
  // where someone would have had to reach up on tiptoe or a low branch to tie it. No new physics box:
  // the trunk's own box (`treeAt`'s `w * 0.7` half-extent, up to 9 m tall) already covers it.
  { const mR = mistleTree.userData.col[0] / 2.2, standoff = mR + 0.02;
    const mistletoe = makeMistletoe(r); mistletoe.position.set(0, 2.1, standoff); mistleTree.add(mistletoe);
    const mistleLines = ['🌿 A sprig of mistletoe, tied to the bark with a ribbon gone pale with weather. Somebody up here is already thinking about midwinter.',
      '🎀 The knot is still holding, whatever the ribbon looks like now. Whoever tied it meant for it to stay.',
      '🐾 The cat gives the white berries a sniff and decides against them. Wise cat.'];
    game.addInteractable({ obj: mistleTree, radius: 1.8, label: () => 'Look at the mistletoe', onUse: () => { SFX.click(); game.toast(rnd.pick(mistleLines), 3000); } }); }
  // the notice, the fairy door, the kite, the dreamcatcher, the height chart, the owl knot, the carved
  // heart, the tire swing, the fungus shelf and the mistletoe above claimed ten of the twelve inner-ring
  // trees, leaving two bare: (30, 22) and (0, 34). The last headless probe (round 1704) found (30, 22)
  // had a wandering camper passing within 0.13 m of the trunk — tight enough that anything standing off
  // the bark would get walked through on every lap — while (0, 34) only failed on a physics circle
  // being 0.23 m clear, no NPC or interactable involved. That is a collision-geometry number, not a
  // decoration-clearance one: nothing about it stops a trunk-mounted prop with no new physics box of its
  // own, the same reasoning that let the fungus shelf and the mistletoe go up on trees with their own
  // tight margins elsewhere. **A row of four wooden rungs is now nailed straight up this one's bark**,
  // climbing from boot height toward the lowest branches — a hand-nailed ladder, no rope in sight.
  //
  // New prop `makeTrunkLadder()` (`62-props-nature.js`, right before `makeMushroom()`): four short
  // cylinder rungs, each pinned by a sphere nail head at both ends, their length and tilt rolled per
  // rung so the row reads as hand-nailed rather than machined. Fully static, no `userData.update`,
  // mounted the usual way every trunk decoration in this file uses: a child of `ladderTree`, the exact
  // group the `inner` loop above built, offset outward along local +z by this tree's own rolled radius
  // (`userData.col[0] / 2.2`) plus a little clearance. Given the tighter margin this tree is already on
  // record with, the interactable gets a more cautious 1.3 m radius rather than the 1.8-2.4 m most
  // earlier trunk decorations used. No new physics box: the trunk's own box (`treeAt`'s `w * 0.7`
  // half-extent, up to 9 m tall) already covers it.
  { const lR = ladderTree.userData.col[0] / 2.2, standoff = lR + 0.03;
    const ladder = makeTrunkLadder(r); ladder.position.set(0, 0, standoff); ladderTree.add(ladder);
    const ladderLines = ['🪜 Four rungs nailed straight into the bark, no rope in sight. Somebody wanted up this one badly.',
      '🔨 The nail heads have gone dark with weather, but every rung still holds when the cat gives it a push.',
      '🐾 The cat eyes the lowest rung. Climbing it on four paws would be showing off, so it doesn’t.'];
    game.addInteractable({ obj: ladderTree, radius: 1.3, label: () => 'Look at the ladder rungs', onUse: () => { SFX.click(); game.toast(rnd.pick(ladderLines), 3000); } }); }
  // the notice, the fairy door, the kite, the dreamcatcher, the height chart, the owl knot, the carved
  // heart, the tire swing, the fungus shelf, the mistletoe and the trunk ladder above claimed eleven of
  // the twelve inner-ring trees, leaving only (30, 22) — the one round 1704 ruled out for "a wandering
  // camper passing within 0.13 m" and round 1705 then declined to re-examine. A fresh headless probe this
  // round (`game.start('new')`, `game.travel(6, 'from-hub')` actually waited out through the real 520 ms
  // `setTimeout` the portal fade uses — the earlier write-up's own number was right, but the culprit
  // wasn't a camper at all) found the true obstacle: one of the twelve forest butterflies (`Flyer`,
  // `cx≈28.0, cz≈20.1, r≈2.46`) orbits close enough to swing within 0.13 m of this tree's exact (x, z) at
  // one point on its circuit — but only at that one angle, and only within its own flight band, `h:
  // r.range(0.7, 2)`, so never above 2 m. **A woven stick nest is wedged against the bark well above that
  // band now**, at `y: 2.8`, comfortably clear of the butterfly on both counts at once — the same kind of
  // margin the owl knot and the mistletoe already bank on, just measured in height instead of ground
  // distance. Fittingly, this is also the one tree in the ring `watchedOwl` (round 1, the second of the
  // three owls below) perches 1.8 m off from — the nest reads as exactly whose home that owl has been
  // sitting beside the whole time.
  //
  // New prop `makeNest()` (`62-props-nature.js`, right before `makeMushroom()`): a flattened torus for
  // the rim's bulk, sixteen loose twig ends poking out around it at random angles so it doesn't read as a
  // smooth donut, a dark sunken hollow in the middle and two small pale eggs resting in it. Fully static,
  // no `userData.update`. Mounted the usual way every trunk decoration in this file uses: a child of
  // `nestTree`, the exact group the `inner` loop above built, offset outward along local +z by this
  // tree's own rolled radius (`userData.col[0] / 2.2`) plus a little clearance. Given this tree's own
  // record of the tightest margin of the twelve, the interactable gets the smallest radius of the set,
  // 1.0 m rather than the usual 1.2-2.4 m — small enough that a butterfly's own fleeting "Say hello"
  // prompt, on the rare pass where it actually reaches this close, still can't crowd it out. No new
  // physics box: the trunk's own box (`treeAt`'s `w * 0.7` half-extent, up to 9 m tall) already covers it.
  { const nR = nestTree.userData.col[0] / 2.2, standoff = nR + 0.02;
    const nest = makeNest(r); nest.position.set(0, 2.8, standoff); nestTree.add(nest);
    const nestLines = ['🪹 A woven stick nest, wedged tight against the bark, two pale eggs resting in the hollow of it.',
      '🦉 Whoever keeps watch from just along this same trunk, this is probably why.',
      '🐾 The cat looks up at it for a long moment, then thinks better of climbing.'];
    game.addInteractable({ obj: nestTree, radius: 1.0, label: () => 'Look at the nest', onUse: () => { SFX.click(); game.toast(rnd.pick(nestLines), 3000); } }); }
  const treehouse = makeTreehouse(game, -18, 14, r);
  // the Neighborhood's porch, Victorian's terrace, Candy Land's cottage, Frosty Peak's cabin and Sunny
  // Shore's third beach hut all have a napping stray cat tucked somewhere by now — the treehouse never
  // got one, and the campers below keep wondering who lives up there anyway. `makeTreehouse()`'s own
  // roof (`G.gable(3.6, 1.2, 3.6)`, `y: 6.7, z: -0.4, ry: PI/2` local to the treehouse's own group `g`)
  // puts its ridge, once that rotation is worked through, at local y = 6.7 + 1.2 = 7.9 (the room's own
  // 6.7 m wall top plus the 1.2 m gable), local z = -0.4 (the roof mesh's own offset), running along
  // local x across the full d = 3.6 m the gable was given — the same ry = PI/2 trick that put the beach
  // hut's own ridge along local x rather than local z. x = 0.7 sits the cat off-centre on that ridge,
  // clear of the lit window below on the front wall (a different height and face entirely) and well
  // short of the eaves at x = ±1.8. Added as a child of the treehouse's own group (already kept in
  // `treehouse` above), never baked — only the procedural outer country runs `bakeDeep()` — so it
  // inherits the treehouse's world position for free, same trick every prior napping cat relies on. No
  // physics box: the existing trunk/room box above (`P.addBox(x, y0 + 4.5, z, 3.2, 9, 3.2)`) already
  // reaches to y0 + 9, past the ridge's own y0 + 7.9, so nothing below can ever climb high enough to
  // meet it regardless. Pure set dressing: no greeting, no effect on the friend count, nothing to collect.
  { const napCat = makeNapCat();
    napCat.group.position.set(0.7, 7.9, -0.4);
    napCat.group.rotation.y = PI / 2 + 0.12;
    treehouse.add(napCat.group);
    let napT = 3; U.push((dt) => { napT += dt; napCat.animate(0, false, dt, napT); }); }
  // a wind chime under the treehouse's own back eave, away from the ladder and lit window on the front
  // side — reuses the Neighborhood porch's makeWindChime() with a mossier, woodland palette
  { const y0t = P.ground0(-18, 14), chime = makeWindChime(game, { wood: 0x6b4a2a, metal: 0x7a9a7a });
    place(game, U, chime, -16.3, 12.0, 0, y0t + 6.5); }
  // the Neighborhood, Candy Land, Sunny Shore and Robot City all have a toy pinwheel spinning
  // somewhere by now, planted by somebody's own front door — Whisper Woods never had one, past the
  // wind chime hung above. A small toadstool-coloured one now stands in the dirt south of the
  // treehouse, the kid up top's own toy, left out mid-climb. Spins on the world clock `t` alone, the
  // same trick every pinwheel before it uses, so it draws nothing from this world's own seeded `r`
  // and can't shift any later mushroom hue or butterfly colour pick.
  // A real headless probe (travelling the built world and sweeping every physics box, NPC position
  // and physics circle already placed into it) found (-18, 11): 3 m due south of the treehouse's own
  // trunk box (half-width 1.6, so 1.4 m clear of its face), 3 m clear of the nearest other soul and
  // 2.2 m clear of the nearest physics circle — sitting between the treehouse above (z=14) and the
  // two campers and the pot-scrubber further south (z=8.5 and z=8).
  { const px = -18, pz = 11, y0p = P.ground0(px, pz), stickH = 0.6, bladeLen = 0.22;
    const pin = group(px, y0p, pz, W), stickMat = mat(0x6b4a2a, { roughness: 0.9 }), hubMat = mat(0xd9a23a, { metalness: 0.3, roughness: 0.4 });
    mesh(G.cyl(0.016, 0.02, stickH, 8), stickMat, { y: stickH / 2, parent: pin });
    const pivot = group(0, stickH, 0, pin);
    const bladeColors = [0xd0451f, 0xf7f3ec, 0x7a9a7a, 0xf7f3ec];
    for (let bi = 0; bi < 4; bi++) { const theta = bi * PI / 2, bx = cos(theta) * bladeLen / 2, by = sin(theta) * bladeLen / 2;
      mesh(G.box(bladeLen, 0.16, 0.02), mat(bladeColors[bi], { roughness: 0.5 }), { x: bx, y: by, rz: theta, parent: pivot }); }
    mesh(G.sphere(0.035, 8, 6), hubMat, { parent: pivot });
    U.push((dt, t) => { pivot.rotation.z = t * 3.6; });
    P.addBox(px, y0p + stickH / 2, pz, 0.12, stickH, 0.12, { cam: false });
  }
  const lantern1 = makeLanternString(game, -30, -10, -12, -26, 8, 4.0), lantern2 = makeLanternString(game, 12, 32, 30, 22, 7, 4.2), lantern3 = makeLanternString(game, -16, -26, 8, -30, 7, 4.4); U.push(lantern1.update, lantern2.update, lantern3.update);
  makeFerns(game, [[0, 0, 36, 140]], r);
  for (const [x, z, ry] of [[12, 14, 0.6], [-8, -18, 2.2], [22, -14, 1.1], [-22, -6, 0.2], [2, 12, 1.4]]) { placeT(game, U, makeHollowLog(r), x, z, ry); boxT(game, x, z, 1.4, 1.2, 1.4, { cam: false }); }
  // the throne, the fountain, Robot City's statue, the Neighborhood's signpost, the fairy ring,
  // Victorian's clock tower, Sunny Shore's lighthouse and Frosty Peak's own zipline tower have all had
  // a one-off "walk up and look" toast for rounds now — but this zipline, the one `makeZipline` was
  // written for first, never got the same treatment, even after round 283 flagged it as leftover work.
  // Same trick as Frosty Peak's: `makeZipline`'s own return value (previously discarded here) is kept
  // and its `tower` handed straight to a single `game.addInteractable`. No new mesh, no new physics box
  // — the tower's existing base box (full size 2.0 x 4.6 x 2.0, half-extent 1.0 in x and z) already
  // keeps the cat from getting closer than 1.0 m to the centre face-on, so a 4.2 m radius, the same used
  // at Frosty Peak, is reachable from any side without reaching the cable attendant 3.6 m away at
  // (-33, 28) — the same overlap-is-fine case as the lighthouse and its keeper, since `game.nearest`
  // always resolves to whichever interactable centre is actually closest. The line is picked with
  // `rnd.pick()` at the moment of use, never this world's own seeded `r` at build time, so it costs no
  // later mushroom hue or butterfly colour draw.
  const forestZip = makeZipline(game, U, -30, 30, 20, 34, r);
  const forestZipLines = ['🚡 "Same four posts since it went up. The squirrel\'s the only one who trusts them."', '🚡 "Straight down to the glade from here — the fairies never fly this high."', '🚡 "You can see clean over the treehouse roof from up here, when the owls aren\'t glaring."'];
  game.addInteractable({ obj: forestZip.tower, radius: 4.2, label: () => 'Look up at the zipline tower', onUse: () => { SFX.click(); game.toast(rnd.pick(forestZipLines), 3000); } });
  makeGemCluster(game, U, -6, 8, 7, [0xa8ff9a, 0x7fe0ff, 0xffd54a, 0xff6fb5], r, 1.6); makeGemCluster(game, U, -12, 22.5, 4, [0xc8a2ff, 0xa8ff9a], r, 0.9);
  let cutterStump;
  for (const [x, z] of [[-6, 2], [18, 24], [-26, -22], [4, -16]]) { const s = placeT(game, U, makeStump(r), x, z, r() * TAU); boxT(game, x, z, 1.0, 0.75, 1.0, { cam: false }); if (x === -6 && z === 2) cutterStump = s; }
  let mossyRock, westRock, eastRock, southRock;
  for (const [x, z] of [[-24, 30], [32, 8], [-36, 6], [8, -38]]) { const rk = placeT(game, U, makeRock(r, 0x6b7a6a, r.range(1.2, 2.2)), x, z, 0); if (x === -24 && z === 30) mossyRock = rk; if (x === 32 && z === 8) eastRock = rk; if (x === -36 && z === 6) westRock = rk; if (x === 8 && z === -38) southRock = rk; }
  // of the four rocks scattered through the woods at line 276, only the south one (8, -38) has ever had
  // a neighbour — the digger kid's own dig, round 591, used it purely as a clearance reference, never a
  // "look" prompt of its own. The other three have sat bare since the glade was first built. **The
  // north-west rock, out past the owl's tree, gets a "look" prompt now.**
  //
  // No new mesh, no new physics box: `mossyRock`, captured straight off the same `placeT()` call that
  // already builds and places it, goes straight to `game.addInteractable` — the exact trick the
  // woodcutter's own stump (a few lines below) and the zipline tower just above already use on this same
  // glade.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.travel(6, 'from-hub')`, 1800 simulated frames to let every deer, fox,
  // hare, frog and fairy actually move, sampling every NPC's own position every 15th frame) found this
  // rock sits flush against the base of a tree (0.00 m to its trunk's own box), so a 0.25 m grid sweep
  // of the ground around it — checked against every one of this glade's physics boxes with the same cat-
  // sized circle `blocked()` already uses for movement — found the nearest walkable cell only 1.0 m off,
  // at (-23, 30); the nearest other soul (a deer on its own wander) never closer than 9.3 m. A 2.2 m
  // radius clears that 1.0 m approach with room to spare, well short of the zipline tower's own 4.2 m.
  { const rockLines = ['🪨 "Moss on the north face. Always the north face."', '🪨 "Half-sunk in roots — nobody\'s ever managed to roll this one."', '🪨 "Flat enough on top for a nap, if the owl up above would stop staring."'];
    game.addInteractable({ obj: mossyRock, radius: 2.2, label: () => 'Look at the rock', onUse: () => { SFX.click(); game.toast(rnd.pick(rockLines), 3000); } }); }
  // of the two rocks at line 276 that stayed bare after round 609 gave the north-west one its own
  // "look" prompt, the east one (32, 8) sits only 2.0 m from a wandering soul's own greet circle — too
  // tight to add another prompt without the two crowding each other. The west one, out past the
  // woodcutter's glade, is clear on every side. **It gets a "look" prompt of its own now.**
  //
  // No new mesh, no new physics box: `westRock`, captured off the very same `placeT()` call that
  // builds and places it, goes straight to `game.addInteractable` — the exact trick the mossy rock
  // just above and the woodcutter's own stump already use on this same loop.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.travel(6, 'from-hub')`, 1800 simulated frames sampling every NPC's own
  // position every 15th frame) swept this spot against every one of the glade's physics boxes, every
  // sample and every interactable already planted: the nearest box (a thin sapling trunk) stayed
  // 4.14 m clear, and the nearest NPC sample and nearest other interactable (the same distance, since
  // neither moves) stayed 4.15 m off — comfortably past the 2.2 m radius, the same one the north-west
  // rock already uses.
  { const westRockLines = ['🪨 "West edge of the glade — the trees thin out just past it."', '🪨 "No moss on this one. Too much sun gets through here."', '🪨 "Quietest rock in the whole wood. Nobody ever comes this far west."'];
    game.addInteractable({ obj: westRock, radius: 2.2, label: () => 'Look at the rock', onUse: () => { SFX.click(); game.toast(rnd.pick(westRockLines), 3000); } }); }
  // round 626 left the east rock (32, 8) bare: it sits only 2.0 m from the berry seller's own "Say
  // hello" circle (2.1 m radius, fixed at (34, 8) — a stationary `Vendor`, not a wanderer, so the gap
  // never changes), too tight for the usual 2.2 m radius the other rocks use. A smaller radius fixes it
  // outright rather than needing a fresh probe: `game.step()` hands the prompt to whichever
  // interactable is physically nearer among those within their own radius (80-game.js's `best`/`bestD`
  // check), so for every point inside a radius-r circle around the rock, the triangle inequality puts
  // the seller at least (2.0 - r) m away — picking r = 0.9 keeps that floor (1.1 m) safely above r
  // itself, so the rock's own prompt always wins inside its own circle, with a 0.2 m margin to spare,
  // regardless of where the cat stands or whether the seller ever starts wandering.
  { const eastRockLines = ['🪨 "East edge of the glade, within earshot of the berry seller\'s own cries."', '🪨 "Sun-bleached on top, same grey-green as the others underneath."', '🪨 "Close enough to smell the berries. Rock doesn\'t care either way."'];
    game.addInteractable({ obj: eastRock, radius: 0.9, label: () => 'Look at the rock', onUse: () => { SFX.click(); game.toast(rnd.pick(eastRockLines), 3000); } }); }
  // that leaves the south rock (8, -38) as the last of the original four still bare — round 591's own
  // digger kid only ever used it as a clearance reference, never gave it a prompt of its own, and the
  // firefly jar catcher further up this file measures its own distance off this exact rock too without
  // ever touching it. **It gets a "look" prompt now, closing out the glade's rock quartet.**
  //
  // No new mesh, no new physics box: `southRock`, captured off the very same loop above that already
  // builds and places it, goes straight to `game.addInteractable` — the same trick the other three
  // rocks just above already use.
  //
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses: `game.start('new')`,
  // `game.travel(6, 'from-hub')`, 1800 simulated frames sampling every NPC's own position every 15th
  // frame) found this rock clear by 11.66 m of the nearest wandering soul and the firefly catcher's own
  // greet circle, and 8.45 m of the nearest physics box — comfortably past the 2.2 m radius the mossy
  // and west rocks already use, and nowhere near the digger's own dig a dozen metres north.
  { const southRockLines = ['🪨 "South edge of the glade — the digger\'s own dig is a stone\'s throw north."', '🪨 "Flattest of the four. Nobody\'s ever bothered to climb it, though."', '🪨 "Same grey-green as its three cousins, just further from everything."'];
    game.addInteractable({ obj: southRock, radius: 2.2, label: () => 'Look at the rock', onUse: () => { SFX.click(); game.toast(rnd.pick(southRockLines), 3000); } }); }
  // stepping stones from the entrance to the glade
  for (let i = 0; i < 14; i++) { const z = 40 - i * 2.6, x = sin(i * 0.7) * 1.6; mesh(G.cyl(0.55, 0.6, 0.12, 9), mat(0x8a8a80, { roughness: 1 }), { x, y: P.ground0(x, z) + 0.05, z, ry: r() * TAU, shadow: 'receive', parent: W }); }

  // life: deer, foxes, hares, frogs, owls, fairies, butterflies, the squirrel
  let firstDeer = null, secondDeer = null, thirdDeer = null;
  for (const [i, [x, z]] of [[-24, 4], [20, 20], [-10, -30]].entries()) { const rig = makeDeer(); W.add(rig.group); game.npcs.push(new Wanderer(game, rig, { x, z, speed: 0.6, leash: 9, r: 0.45, height: 1.4, step: 0.3, idle: [3, 7], walk: [2, 5] })); if (i === 0) firstDeer = rig; if (i === 1) secondDeer = rig; if (i === 2) thirdDeer = rig; }
  // a woman kneels at the fringe of the trees, scattering acorns for the western deer
  { const dx = -24, dz = 4, kx = dx + 2.2, kz = dz - 1.0;
    const feeder = makeHuman({ ...randomPerson(r, { female: true, child: false, elder: false }), shirt: 0x6b8a5a, pants: 0x4a4030, shoes: 0x3a2a1e, bag: 0x8a6a4a, hat: null, scarf: null, jacket: null, backpack: null, glasses: false });
    W.add(feeder.group);
    game.npcs.push(new Kneeler(game, feeder, { x: kx, z: kz, ry: atan2(dx - kx, dz - kz),
      cries: ["Acorns bring them close, if you're quiet.", 'Careful, puss — you\'ll scare them off.', 'That one always comes first.'] })); }
  // the western deer (-24, 4) the acorn-feeder above is coaxing close has been purely ambient since
  // round 1, same root cause as every other critter this log keeps finding: `makeDeer()`'s rig carries
  // none of `.look`/`.robot`/`.cookie`, so `Wanderer`'s own `greetable()` call quietly no-ops on it.
  // It's "that one" the feeder's own dialogue already calls out as the first to come close, so it gets
  // the fix first; the other two deer, further round the glade, are left for a future round. No new
  // mesh, no new physics box: `game.namedFriend('deer')` plus a `game.addInteractable` keyed straight
  // to `firstDeer.group`, tracked every frame so the prompt follows it through its own 9 m leash.
  { const deerId = game.namedFriend('deer');
    game.addInteractable({ obj: firstDeer.group, radius: 2.0, label: () => 'Say hello to the deer', onUse: () => {
      game.befriend(deerId); SFX.click(); game.hearts(firstDeer.group.position.x, 1.1, firstDeer.group.position.z, 3);
      game.toast('🦌 *ears swivel, one cautious step closer, then back to grazing*'); } }); }
  // the second deer, out by (20, 20) near the jump-roper, was left for "a future round" above — this is
  // that round. Same root cause, same fix: `game.namedFriend('deer-2')` plus a `game.addInteractable`
  // keyed straight to `secondDeer.group`, tracked every frame so the prompt follows it through its own
  // 9 m leash. A headless probe (`game.start('new')` then `game.load(6, 'from-hub')` so the Wanderer
  // state machine actually runs, 3000 simulated frames with this deer's own position sampled every
  // frame) swept every sample against every physics box and every other NPC: the nearest box stayed
  // 4.39 m clear throughout, and the nearest other soul — the jogger looping near (26, 14) — came within
  // 1.71 m at the wander's closest approach. That's inside the new prompt's 2.0 m radius, so the two
  // prompts can briefly contend for whichever is nearer at that one corner of the deer's leash; the game
  // already resolves that by picking the closest interactable, the same as the two foxes' own overlap
  // two rounds back, so nothing breaks.
  { const deer2Id = game.namedFriend('deer-2');
    game.addInteractable({ obj: secondDeer.group, radius: 2.0, label: () => 'Say hello to the deer', onUse: () => {
      game.befriend(deer2Id); SFX.click(); game.hearts(secondDeer.group.position.x, 1.1, secondDeer.group.position.z, 3);
      game.toast('🦌 *head lifts sharply, chews once, then bounds off through the ferns*'); } }); }
  // the third and last deer, out at (-10, -30), was left for "a future round" by both notes above — this
  // is that round. Same root cause, same fix: `game.namedFriend('deer-3')` plus a `game.addInteractable`
  // keyed straight to `thirdDeer.group`, tracked every frame so the prompt follows it through its own 9 m
  // leash. This deer's own leash circle is the "tracking deer" the jam-jar catcher's own placement note
  // above already measured itself 14.0 m clear of, so the new prompt steals nothing there.
  { const deer3Id = game.namedFriend('deer-3');
    game.addInteractable({ obj: thirdDeer.group, radius: 2.0, label: () => 'Say hello to the deer', onUse: () => {
      game.befriend(deer3Id); SFX.click(); game.hearts(thirdDeer.group.position.x, 1.1, thirdDeer.group.position.z, 3);
      game.toast('🦌 *freezes mid-chew, watches a long moment, then melts back into the ferns*'); } }); }
  let firstFox = null, secondFox = null;
  for (const [i, [x, z]] of [[14, 6], [-26, -14]].entries()) { const rig = makeFox(); W.add(rig.group); game.npcs.push(new Wanderer(game, rig, { x, z, speed: 1.3, leash: 10, r: 0.3, height: 0.8, step: 0.3, idle: [1, 3], walk: [2, 5] })); if (i === 0) firstFox = rig; if (i === 1) secondFox = rig; }
  // the den fox at (14, 6) has been purely ambient since round 1, the same root cause as the deer above
  // and every other critter this log keeps finding: `makeFox()`'s rig carries none of
  // `.look`/`.robot`/`.cookie`, so `Wanderer`'s own `greetable()` call quietly no-ops on it. It gets the
  // fix first since it's the one with its own den-side mushroom callouts a few lines up; the other,
  // denned further west at (-26, -14), is left for a future round. No new mesh, no new physics box:
  // `game.namedFriend('fox')` plus a `game.addInteractable` keyed straight to `firstFox.group`, tracked
  // every frame so the prompt follows it through its own 10 m leash.
  { const foxId = game.namedFriend('fox');
    game.addInteractable({ obj: firstFox.group, radius: 2.0, label: () => 'Say hello to the fox', onUse: () => {
      game.befriend(foxId); SFX.bark(); game.hearts(firstFox.group.position.x, 0.6, firstFox.group.position.z, 3);
      game.toast('🦊 *freezes mid-trot, one ear swivelling, then darts off into the ferns*'); } }); }
  // the second fox, denned further west at (-26, -14), was left for a future round above — that round
  // has come. Same root cause, same fix: `game.namedFriend('fox2')` plus a `game.addInteractable` keyed
  // straight to `secondFox.group`, tracked every frame so the prompt follows it through its own 10 m
  // leash. A headless probe (`game.load(6, 'from-hub')`, 2000 simulated frames, this fox's own position
  // sampled every frame) swept every sample against every physics box and every other NPC: the nearest
  // box stayed 4.3 m clear throughout, and the nearest other soul (the knitter sitting at (-26, -22), 8 m
  // off at the den's own centre) never closer than 3.6 m even at the leash's furthest reach south — both
  // past the 2.0 m radius chosen, the same radius the first fox already uses.
  { const fox2Id = game.namedFriend('fox2');
    game.addInteractable({ obj: secondFox.group, radius: 2.0, label: () => 'Say hello to the fox', onUse: () => {
      game.befriend(fox2Id); SFX.bark(); game.hearts(secondFox.group.position.x, 0.6, secondFox.group.position.z, 3);
      game.toast('🦊 *tenses, amber eyes flicking up, then slinks back toward the den*'); } }); }
  // a third, bolder fox: it minds its own business until the cat wanders close, then trots over for a look.
  // Same root cause and fix as the bolder penguin (Frosty Peak, round 716) and the bolder crab (Sunny
  // Shore, round 685) before it: `Follower` wraps a plain `Wanderer` around whatever rig it's given, and
  // `Wanderer`'s own constructor does call `greetable()` — but `makeFox()`'s rig carries none of
  // `.look`/`.robot`/`.cookie` for that function to find, so this fox trotted over and back forever
  // without ever being anyone the cat could meet. No new mesh, no new physics box: a
  // `game.namedFriend('bold-fox')` plus a `game.addInteractable` keyed straight to the fox's own
  // `rig.group`, tracked every frame so the prompt follows it through its approach and retreat. `keep: 2.0`
  // already parks it well inside the 2.1 m greet radius the moment it closes in on the cat, same as the
  // penguin's and crab's own fixes.
  { const rig = makeFox(); W.add(rig.group);
    game.npcs.push(new Follower(game, rig, { x: 32, z: -22, r: 0.3, height: 0.8, step: 0.3, idle: [1, 3], walk: [2, 4], leash: 8, speed: 1.6, range: 13, keep: 2.0, sfx: () => SFX.bark() }));
    const boldFoxId = game.namedFriend('bold-fox');
    game.addInteractable({ obj: rig.group, radius: 2.1, label: () => 'Say hello to the fox', onUse: () => { game.befriend(boldFoxId); SFX.bark(); game.hearts(rig.group.position.x, 0.6, rig.group.position.z, 3); game.toast('🦊 *ears perk up, tail gives one quick swish*'); } }); }
  // the six frogs round this clearing have all been pure background since round 1, the same as Sunny
  // Shore's crabs were before its turtles got their own friend prompts (rounds 672 and before that) —
  // unlike the owls and the woodpecker just below, none of them was ever anyone the cat could actually
  // meet. The first four, at i===0/1/2/3, now answer a "Say hello to the frog" prompt each:
  // `makeFrog()`'s rig carries none of `.look`/`.robot`/`.cookie`, so `Hopper` (unlike `Wanderer`) never
  // even calls `greetable()` on it in the first place — same reason the turtles and every world's own
  // dog needed their own explicit interactable. No new mesh and no new physics box: just
  // `game.namedFriend()` and `game.addInteractable` on each rig's own group, tracked every frame
  // (`getWorldPosition` in `80-game.js`'s main loop) the same way the turtle's is, so the prompt
  // follows each across its own short hops within its own 4 m leash. The sixth and last frog (i===5)
  // gets the same treatment below, finishing the pond: every frog in the clearing is now a friend.
  let friendlyFrog = null, secondFrog = null, thirdFrog = null, fourthFrog = null, fifthFrog = null, sixthFrog = null;
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, x = 8 + cos(a) * 5.6, z = -6 + sin(a) * 5.6; const rig = makeFrog(r.pick([0x4caf50, 0x8bc34a, 0x2e7d32])); game.npcs.push(new Hopper(game, rig, { x, z, leash: 4, r: 0.15, dist: [0.4, 1.1], dur: 0.35, height: 0.35, idle: [1, 4], onHop: () => { if (rnd.chance(0.3)) SFX.ribbit(); } })); if (i === 0) friendlyFrog = rig; if (i === 1) secondFrog = rig; if (i === 2) thirdFrog = rig; if (i === 3) fourthFrog = rig; if (i === 4) fifthFrog = rig; if (i === 5) sixthFrog = rig; }
  { const fid = game.namedFriend('frog');
    game.addInteractable({ obj: friendlyFrog.group, radius: 2.2, label: () => 'Say hello to the frog', onUse: () => {
      game.befriend(fid); SFX.ribbit(); game.hearts(friendlyFrog.group.position.x, 0.3, friendlyFrog.group.position.z, 3);
      game.toast('🐸 *ribbit*'); } }); }
  { const fid2 = game.namedFriend('frog2');
    game.addInteractable({ obj: secondFrog.group, radius: 2.2, label: () => 'Say hello to the frog', onUse: () => {
      game.befriend(fid2); SFX.ribbit(); game.hearts(secondFrog.group.position.x, 0.3, secondFrog.group.position.z, 3);
      game.toast('🐸 *ribbit-ribbit*'); } }); }
  { const fid3 = game.namedFriend('frog3');
    game.addInteractable({ obj: thirdFrog.group, radius: 2.2, label: () => 'Say hello to the frog', onUse: () => {
      game.befriend(fid3); SFX.ribbit(); game.hearts(thirdFrog.group.position.x, 0.3, thirdFrog.group.position.z, 3);
      game.toast('🐸 *ribbit-ribbit-ribbit*'); } }); }
  { const fid4 = game.namedFriend('frog4');
    game.addInteractable({ obj: fourthFrog.group, radius: 2.2, label: () => 'Say hello to the frog', onUse: () => {
      game.befriend(fid4); SFX.ribbit(); game.hearts(fourthFrog.group.position.x, 0.3, fourthFrog.group.position.z, 3);
      game.toast('🐸 *a long, low croak, sounding unimpressed*'); } }); }
  { const fid5 = game.namedFriend('frog5');
    game.addInteractable({ obj: fifthFrog.group, radius: 2.2, label: () => 'Say hello to the frog', onUse: () => {
      game.befriend(fid5); SFX.ribbit(); game.hearts(fifthFrog.group.position.x, 0.3, fifthFrog.group.position.z, 3);
      game.toast('🐸 *a quick double ribbit, then a plop into the pond*'); } }); }
  { const fid6 = game.namedFriend('frog6');
    game.addInteractable({ obj: sixthFrog.group, radius: 2.2, label: () => 'Say hello to the frog', onUse: () => {
      game.befriend(fid6); SFX.ribbit(); game.hearts(sixthFrog.group.position.x, 0.3, sixthFrog.group.position.z, 3);
      game.toast('🐸 *puffs its throat out once, then settles back onto its lily pad*'); } }); }
  // the jump-roper south of here swears "the rabbits won't try it — too many ears in the way", but no
  // rabbit ever actually lived in these woods to back her up or catch her out. `makeHare()` already
  // exists — Frosty Peak's own hares and Candy Land's mint-green one both use it — and had just never
  // been given a woodland coat. A trio of them now keeps to a small clearing in the south-east corner,
  // well outside the third fox's own 8 m leash from (32, -22): `Hopper`, the same shy-hop controller
  // the frogs above and the hollow log's hedgehog already use, bolts each one a short hop away the
  // instant the cat comes within 2.2 m, same as a real hare would.
  // A headless probe built the real Whisper Woods (`game.load(6, 'from-hub')`), sampled every NPC's
  // and the squirrel's own position every frame over 300 simulated frames (so no wandering deer, fox,
  // hula hooper or sitter mid-leash could slip past unnoticed), then swept a 1 m grid of the open
  // floor against both those samples and every physics box: (30, -32), (32, -34) and (29, -35) came
  // back clear by 5.9-7.6 m of the nearest box and 8.0-10.6 m of the nearest other soul, each only
  // 2.8-3.2 m from the next — a loose huddle, not a line. Placed last in this creature block, after
  // every earlier draw from this world's own seeded `r`, so these fixed coordinates and plain
  // `makeHare()` calls disturb nothing built before them.
  //
  // Same gap every ambient `Hopper` creature has shipped with since round 1: `Hopper`, unlike
  // `Wanderer`, never calls `greetable()` on its own, and even if it did, `makeHare()`'s rig carries
  // none of `.look`/`.robot`/`.cookie` for that function to find — so the whole trio has sat here as
  // pure background since the clearing was built. This round takes the first one, at (30, -32), the
  // same way the sugar mouse, the mint hare, the peppermint sparrow and the gumdrop-pink toad in Candy
  // Land already were: a `game.namedFriend('hare')` plus a `game.addInteractable` keyed straight to
  // its own `rig.group`, tracked every frame so the prompt follows it through its hops inside its own
  // 3.5 m leash. The second, at (32, -34), got the same treatment in round 705, with its own
  // `game.namedFriend('hare-2')` so it doesn't collide with the first hare's id. This round finishes
  // the trio: the third, at (29, -35), gets `game.namedFriend('hare-3')` the same way.
  let friendlyHare = null, secondHare = null, thirdHare = null;
  for (const [i, [x, z]] of [[30, -32], [32, -34], [29, -35]].entries()) { const rig = makeHare(); game.npcs.push(new Hopper(game, rig, { x, z, leash: 3.5, r: 0.15, dist: [0.3, 0.9], dur: 0.3, height: 0.22, idle: [1, 3.5], onHop: () => { if (rnd.chance(0.2)) SFX.chitter(); } })); if (i === 0) friendlyHare = rig; if (i === 1) secondHare = rig; if (i === 2) thirdHare = rig; }
  { const hareId = game.namedFriend('hare');
    game.addInteractable({ obj: friendlyHare.group, radius: 2.1, label: () => 'Say hello to the hare', onUse: () => {
      game.befriend(hareId); SFX.chitter(); game.hearts(friendlyHare.group.position.x, 0.2, friendlyHare.group.position.z, 3);
      game.toast('🐇 *ears swivel, nose twitches twice, then bolts a hop deeper into the clearing*'); } }); }
  { const hare2Id = game.namedFriend('hare-2');
    game.addInteractable({ obj: secondHare.group, radius: 2.1, label: () => 'Say hello to the hare', onUse: () => {
      game.befriend(hare2Id); SFX.chitter(); game.hearts(secondHare.group.position.x, 0.2, secondHare.group.position.z, 3);
      game.toast('🐇 *freezes stock-still a beat, then thumps off sideways into the clearing*'); } }); }
  { const hare3Id = game.namedFriend('hare-3');
    game.addInteractable({ obj: thirdHare.group, radius: 2.1, label: () => 'Say hello to the hare', onUse: () => {
      game.befriend(hare3Id); SFX.chitter(); game.hearts(thirdHare.group.position.x, 0.2, thirdHare.group.position.z, 3);
      game.toast('🐇 *goes rigid, ears flat, then kicks off low and fast through the grass*'); } }); }
  let friendlyOwl = null, watchedOwl = null, thirdOwl = null;
  for (const [i, [x, z, tree]] of [[-30, -10, 0], [30, 22, 0], [12, 32, 0]].entries()) { const owl = makeOwl(); const y = P.ground0(x, z) + 6.6; owl.group.position.set(x + 1.8, y, z); owl.group.rotation.y = atan2(-x, -z); W.add(owl.group); mesh(G.cyl(0.08, 0.1, 1.6, 6), mat(0x4a3323), { x: x + 1.2, y: y - 0.05, z, rz: PI / 2, parent: W }); let ot = r() * 10; U.push((dt) => { ot += dt; owl.animate(0, false, dt, ot); }); if (i === 0) friendlyOwl = owl; if (i === 1) watchedOwl = owl; if (i === 2) thirdOwl = owl; }
  let hootT = 6; U.push((dt) => { hootT -= dt; if (hootT <= 0) { SFX.hoot(); hootT = rnd.range(8, 16); } });
  // the nearest owl will answer a hello - the one keeping watch over the western trees
  { const oid = game.namedFriend('owl'); game.addInteractable({ obj: friendlyOwl.group, radius: 3.4, label: () => 'Say hello to the owl', onUse: () => { game.befriend(oid); SFX.hoot(); game.hearts(friendlyOwl.group.position.x, friendlyOwl.group.position.y - 0.4, friendlyOwl.group.position.z, 3); game.toast('🦉 "Who? Oh - just you."'); } }); }
  // the owl the birdwatcher keeps mistaking for a woodpecker will say hello too
  { const oid2 = game.namedFriend('owl2'); game.addInteractable({ obj: watchedOwl.group, radius: 3.4, label: () => 'Say hello to the owl', onUse: () => { game.befriend(oid2); SFX.hoot(); game.hearts(watchedOwl.group.position.x, watchedOwl.group.position.y - 0.4, watchedOwl.group.position.z, 3); game.toast('🦉 "Not a woodpecker. Never was."'); } }); }
  // the third owl, over by the treehouse's lantern string, answers too
  { const oid3 = game.namedFriend('owl3'); game.addInteractable({ obj: thirdOwl.group, radius: 3.4, label: () => 'Say hello to the owl', onUse: () => { game.befriend(oid3); SFX.hoot(); game.hearts(thirdOwl.group.position.x, thirdOwl.group.position.y - 0.4, thirdOwl.group.position.z, 3); game.toast('🦉 "Hoo? ...Hoo. That\'s the whole conversation, really."'); } }); }
  // the birdwatcher keeps swearing it's a woodpecker, three trees over, and the second owl gets blamed
  // for the knocking every time — there was never an actual woodpecker in these woods until now. One
  // clings to the very same trunk as that "not a woodpecker" owl, on the trunk's far side from its own
  // branch (the owl sits out at local +x, z unchanged; the woodpecker sits in at local x≈-0.72, z≈+0.3,
  // low on the trunk rather than up at the owl's branch height), hammering away in short bursts every
  // few seconds. No physics box, same as the owls and the branch they perch on — purely decorative and
  // non-colliding, so it changes no walkable-ground percentage and needs no keep-out probe.
  { const tx = 30, tz = 22, dx = -0.72, dz = 0.3, wx = tx + dx, wz = tz + dz, wy = P.ground0(tx, tz) + 2.2;
    const woodpecker = makeWoodpecker(); W.add(woodpecker.group);
    woodpecker.group.position.set(wx, wy, wz); woodpecker.group.rotation.y = atan2(dx, dz);
    let peckT = r.range(2.5, 5), burst = 0;
    U.push((dt) => {
      peckT -= dt;
      if (peckT <= 0) { burst = 0.4; SFX.peck(); peckT = rnd.range(5, 11); }
      if (burst > 0) { burst = max(0, burst - dt); woodpecker.head.rotation.x = -0.5 * abs(sin((0.4 - burst) * 26)); }
      else if (woodpecker.head.rotation.x !== 0) woodpecker.head.rotation.x = 0;
    });
    const wid = game.namedFriend('woodpecker');
    game.addInteractable({ obj: woodpecker.group, radius: 2.6, label: () => 'Say hello to the woodpecker', onUse: () => {
      game.befriend(wid); SFX.peck(); game.hearts(wx, wy + 0.1, wz, 3);
      game.toast('🐦 "The actual woodpecker. The owls get all the credit."'); } }); }
  let friendlyFairy = null, friendlyFairy2 = null, friendlyFairy3 = null, friendlyFairy4 = null, friendlyFairy5 = null;
  for (let i = 0; i < 5; i++) { const rig = makeFairy(r.pick([0xa8ff9a, 0xffd1ff, 0x9fe8ff, 0xfff3a0])); game.npcs.push(new Flyer(game, rig, { cx: r.range(-16, 16), cz: r.range(-14, 18), r: r.range(2.5, 5), h: r.range(1.2, 2.4), speed: r.range(1.2, 2), bob: 0.5, wobble: 1, cw: i % 2 === 0 })); if (i === 0) friendlyFairy = rig; else if (i === 1) friendlyFairy2 = rig; else if (i === 2) friendlyFairy3 = rig; else if (i === 3) friendlyFairy4 = rig; else if (i === 4) friendlyFairy5 = rig; }
  // the five fairies circling the glade have flitted here loop-only since this world's own build —
  // only the one asleep inside the flower bud ever got a line of her own. First of the five now
  // answers "Say hello to the fairy" too: `Flyer`'s own constructor already calls
  // `game.world.add(rig.group)` itself, so the rig needs no extra wiring to satisfy the scene-graph
  // check, and the proximity test in `80-game.js` compares `pos.x/z` only, never height, so the usual
  // 2.1 m radius still catches the cat passing underneath while this one loops 1.2-2.4 m up.
  { const fairyId = game.namedFriend('fairy');
    game.addInteractable({ obj: friendlyFairy.group, radius: 2.1, label: () => 'Say hello to the fairy', onUse: () => {
      game.befriend(fairyId); SFX.twinkle(); game.hearts(friendlyFairy.group.position.x, friendlyFairy.group.position.y, friendlyFairy.group.position.z, 3);
      game.toast('🧚 "Oh! Hello. Don\'t tell the others I stopped to chat."'); } }); }
  // Round 890 only closed this loop's first fairy (i===0); the other four, including this one
  // (i===1), were left just as unmet by the same `makeFairy()` rig and `Flyer` controller. Same fix,
  // a second distinct `game.namedFriend` id so it stacks with the first rather than replacing it, and
  // a line of its own.
  { const fairy2Id = game.namedFriend('fairy-2');
    game.addInteractable({ obj: friendlyFairy2.group, radius: 2.1, label: () => 'Say hello to the fairy', onUse: () => {
      game.befriend(fairy2Id); SFX.twinkle(); game.hearts(friendlyFairy2.group.position.x, friendlyFairy2.group.position.y, friendlyFairy2.group.position.z, 3);
      game.toast('🧚 "Mind the ferns — land in one wrong and you\'re stuck till dawn."'); } }); }
  // Rounds 890 and 897 closed the first two of the glade's five loop-flying fairies; the third
  // (i===2) gets the same treatment now, with its own distinct id so all three stack.
  { const fairy3Id = game.namedFriend('fairy-3');
    game.addInteractable({ obj: friendlyFairy3.group, radius: 2.1, label: () => 'Say hello to the fairy', onUse: () => {
      game.befriend(fairy3Id); SFX.twinkle(); game.hearts(friendlyFairy3.group.position.x, friendlyFairy3.group.position.y, friendlyFairy3.group.position.z, 3);
      game.toast('🧚 "We\'re not lost. The glade just moves around a bit."'); } }); }
  // Rounds 890, 897 and 898 closed the first three of the glade's five loop-flying fairies; the
  // fourth (i===3) gets the same treatment now, with its own distinct id so all four stack.
  { const fairy4Id = game.namedFriend('fairy-4');
    game.addInteractable({ obj: friendlyFairy4.group, radius: 2.1, label: () => 'Say hello to the fairy', onUse: () => {
      game.befriend(fairy4Id); SFX.twinkle(); game.hearts(friendlyFairy4.group.position.x, friendlyFairy4.group.position.y, friendlyFairy4.group.position.z, 3);
      game.toast('🧚 "Five of us flit this glade. You\'ve nearly met us all."'); } }); }
  // Rounds 890, 897, 898 and 899 closed the first four of the glade's five loop-flying fairies; the
  // fifth and last (i===4) gets the same treatment now, with its own distinct id so all five stack.
  { const fairy5Id = game.namedFriend('fairy-5');
    game.addInteractable({ obj: friendlyFairy5.group, radius: 2.1, label: () => 'Say hello to the fairy', onUse: () => {
      game.befriend(fairy5Id); SFX.twinkle(); game.hearts(friendlyFairy5.group.position.x, friendlyFairy5.group.position.y, friendlyFairy5.group.position.z, 3);
      game.toast('🧚 "That\'s all five of us met. The sleeping one in the bud still doesn\'t count — she\'s shy."'); } }); }
  let friendlyForestButterfly = null, secondForestButterfly = null, thirdForestButterfly = null, fourthForestButterfly = null, fifthForestButterfly = null, sixthForestButterfly = null, seventhForestButterfly = null, eighthForestButterfly = null, ninthForestButterfly = null, tenthForestButterfly = null, eleventhForestButterfly = null, twelfthForestButterfly = null;
  for (let i = 0; i < 12; i++) { const rig = makeButterfly(r.pick([300, 40, 200, 20, 260])); game.npcs.push(new Flyer(game, rig, { cx: r.range(-30, 30), cz: r.range(-30, 30), r: r.range(1.5, 4), h: r.range(0.7, 2), speed: r.range(0.8, 1.6), bob: 0.3, wobble: 0.8, cw: i % 2 === 0 })); if (i === 0) friendlyForestButterfly = rig; else if (i === 1) secondForestButterfly = rig; else if (i === 2) thirdForestButterfly = rig; else if (i === 3) fourthForestButterfly = rig; else if (i === 4) fifthForestButterfly = rig; else if (i === 5) sixthForestButterfly = rig; else if (i === 6) seventhForestButterfly = rig; else if (i === 7) eighthForestButterfly = rig; else if (i === 8) ninthForestButterfly = rig; else if (i === 9) tenthForestButterfly = rig; else if (i === 10) eleventhForestButterfly = rig; else if (i === 11) twelfthForestButterfly = rig; }
  // Candy Land's own castle butterflies and the outer-country ones got this treatment already
  // (rounds 826+ and 908); Whisper Woods' own twelve, scattered loose across the whole glade since
  // this world's own build, were the last unclaimed butterfly flock. Same fix, with its own id so it
  // never collides with `candy-butterfly` or the `outer-butterfly*` ids.
  { const forestButterflyId = game.namedFriend('forest-butterfly');
    game.addInteractable({ obj: friendlyForestButterfly.group, radius: 2.1, label: () => 'Say hello to the butterfly', onUse: () => {
      game.befriend(forestButterflyId); SFX.twinkle(); game.hearts(friendlyForestButterfly.group.position.x, friendlyForestButterfly.group.position.y, friendlyForestButterfly.group.position.z, 3);
      game.toast('🦋 "Mind the fairies — we share this glade, and they land first."'); } }); }
  // Whisper Woods' twelve loose butterflies only had their first (i===0) wired up above, leaving
  // eleven still loop-only. The second now answers too, with its own distinct id so it stacks
  // rather than overwrite the first — same mechanism the Candy Land flock (rounds 981-985) used to
  // close out all six of its own.
  { const forestButterfly2Id = game.namedFriend('forest-butterfly-2');
    game.addInteractable({ obj: secondForestButterfly.group, radius: 2.1, label: () => 'Say hello to the butterfly', onUse: () => {
      game.befriend(forestButterfly2Id); SFX.twinkle(); game.hearts(secondForestButterfly.group.position.x, secondForestButterfly.group.position.y, secondForestButterfly.group.position.z, 3);
      game.toast('🦋 "Twelve of us drift this glade — you\'ve only just started counting."'); } }); }
  // The third of Whisper Woods' twelve loose butterflies now answers too, same mechanism and its own
  // distinct id so all three stack without colliding.
  { const forestButterfly3Id = game.namedFriend('forest-butterfly-3');
    game.addInteractable({ obj: thirdForestButterfly.group, radius: 2.1, label: () => 'Say hello to the butterfly', onUse: () => {
      game.befriend(forestButterfly3Id); SFX.twinkle(); game.hearts(thirdForestButterfly.group.position.x, thirdForestButterfly.group.position.y, thirdForestButterfly.group.position.z, 3);
      game.toast('🦋 "Three down, nine of us still looping unnoticed."'); } }); }
  // The fourth of Whisper Woods' twelve loose butterflies now answers too, same mechanism and its own
  // distinct id so all four stack without colliding.
  { const forestButterfly4Id = game.namedFriend('forest-butterfly-4');
    game.addInteractable({ obj: fourthForestButterfly.group, radius: 2.1, label: () => 'Say hello to the butterfly', onUse: () => {
      game.befriend(forestButterfly4Id); SFX.twinkle(); game.hearts(fourthForestButterfly.group.position.x, fourthForestButterfly.group.position.y, fourthForestButterfly.group.position.z, 3);
      game.toast('🦋 "Four of us now. Eight still haven\'t noticed you\'re counting."'); } }); }
  // The fifth of Whisper Woods' twelve loose butterflies now answers too, same mechanism and its own
  // distinct id so all five stack without colliding.
  { const forestButterfly5Id = game.namedFriend('forest-butterfly-5');
    game.addInteractable({ obj: fifthForestButterfly.group, radius: 2.1, label: () => 'Say hello to the butterfly', onUse: () => {
      game.befriend(forestButterfly5Id); SFX.twinkle(); game.hearts(fifthForestButterfly.group.position.x, fifthForestButterfly.group.position.y, fifthForestButterfly.group.position.z, 3);
      game.toast('🦋 "Five down. Seven of us still think we\'re invisible."'); } }); }
  // The sixth of Whisper Woods' twelve loose butterflies now answers too, same mechanism and its own
  // distinct id so all six stack without colliding — halfway through the flock.
  { const forestButterfly6Id = game.namedFriend('forest-butterfly-6');
    game.addInteractable({ obj: sixthForestButterfly.group, radius: 2.1, label: () => 'Say hello to the butterfly', onUse: () => {
      game.befriend(forestButterfly6Id); SFX.twinkle(); game.hearts(sixthForestButterfly.group.position.x, sixthForestButterfly.group.position.y, sixthForestButterfly.group.position.z, 3);
      game.toast('🦋 "Six of us, halfway through the flock. The rest still just loop."'); } }); }
  // The seventh of Whisper Woods' twelve loose butterflies now answers too, same mechanism and its own
  // distinct id so all seven stack without colliding — past the halfway mark.
  { const forestButterfly7Id = game.namedFriend('forest-butterfly-7');
    game.addInteractable({ obj: seventhForestButterfly.group, radius: 2.1, label: () => 'Say hello to the butterfly', onUse: () => {
      game.befriend(forestButterfly7Id); SFX.twinkle(); game.hearts(seventhForestButterfly.group.position.x, seventhForestButterfly.group.position.y, seventhForestButterfly.group.position.z, 3);
      game.toast('🦋 "Seven of us now. Past the halfway mark, if you\'re still counting."'); } }); }
  // The eighth of Whisper Woods' twelve loose butterflies now answers too, same mechanism and its own
  // distinct id so all eight stack without colliding — two-thirds of the flock, four left looping.
  { const forestButterfly8Id = game.namedFriend('forest-butterfly-8');
    game.addInteractable({ obj: eighthForestButterfly.group, radius: 2.1, label: () => 'Say hello to the butterfly', onUse: () => {
      game.befriend(forestButterfly8Id); SFX.twinkle(); game.hearts(eighthForestButterfly.group.position.x, eighthForestButterfly.group.position.y, eighthForestButterfly.group.position.z, 3);
      game.toast('🦋 "Eight of us. Four left looping — they\'ll get their turn."'); } }); }
  // The ninth of Whisper Woods' twelve loose butterflies now answers too, same mechanism and its own
  // distinct id so all nine stack without colliding — three left looping.
  { const forestButterfly9Id = game.namedFriend('forest-butterfly-9');
    game.addInteractable({ obj: ninthForestButterfly.group, radius: 2.1, label: () => 'Say hello to the butterfly', onUse: () => {
      game.befriend(forestButterfly9Id); SFX.twinkle(); game.hearts(ninthForestButterfly.group.position.x, ninthForestButterfly.group.position.y, ninthForestButterfly.group.position.z, 3);
      game.toast('🦋 "Nine of us now. Only three still looping — nearly the whole flock."'); } }); }
  // The tenth of Whisper Woods' twelve loose butterflies now answers too, same mechanism and its own
  // distinct id so all ten stack without colliding — only two left looping.
  { const forestButterfly10Id = game.namedFriend('forest-butterfly-10');
    game.addInteractable({ obj: tenthForestButterfly.group, radius: 2.1, label: () => 'Say hello to the butterfly', onUse: () => {
      game.befriend(forestButterfly10Id); SFX.twinkle(); game.hearts(tenthForestButterfly.group.position.x, tenthForestButterfly.group.position.y, tenthForestButterfly.group.position.z, 3);
      game.toast('🦋 "Ten of us now. Just two left looping — they\'re next."'); } }); }
  // The eleventh of Whisper Woods' twelve loose butterflies now answers too, same mechanism and its
  // own distinct id so all eleven stack without colliding — only the twelfth left looping.
  { const forestButterfly11Id = game.namedFriend('forest-butterfly-11');
    game.addInteractable({ obj: eleventhForestButterfly.group, radius: 2.1, label: () => 'Say hello to the butterfly', onUse: () => {
      game.befriend(forestButterfly11Id); SFX.twinkle(); game.hearts(eleventhForestButterfly.group.position.x, eleventhForestButterfly.group.position.y, eleventhForestButterfly.group.position.z, 3);
      game.toast('🦋 "Eleven of us. Just one left looping — the very last."'); } }); }
  // The twelfth and last of Whisper Woods' twelve loose butterflies now answers too, same mechanism
  // and its own distinct id so all twelve stack without colliding — closing out this glade's own
  // flock, and with it every butterfly, fairy, dove, bunting and bat flock this convention has
  // touched across the whole game.
  { const forestButterfly12Id = game.namedFriend('forest-butterfly-12');
    game.addInteractable({ obj: twelfthForestButterfly.group, radius: 2.1, label: () => 'Say hello to the butterfly', onUse: () => {
      game.befriend(forestButterfly12Id); SFX.twinkle(); game.hearts(twelfthForestButterfly.group.position.x, twelfthForestButterfly.group.position.y, twelfthForestButterfly.group.position.z, 3);
      game.toast('🦋 "Twelve of us, all met. Every last one of this glade now says hello."'); } }); }
  // a woodcutter at the stump by the glade, splitting logs — rounds 602-608 gave six other worlds a
  // "look" prompt on some prop a working NPC stands beside but never acknowledges; Whisper Woods never
  // got its own. `cutterStump`, captured a few lines up from the same `placeT()` call that already
  // built and boxed it (the three other stumps in that loop sit exactly under their own sitters, so a
  // look radius there would always tie their greet circle — this one alone sits 1.6 m clear of the
  // woodcutter, the same kind of offset the surfboard (round 605) and the brazier (round 603) banked on).
  { const stumpLines = ['🪵 "Sawn flat on top — years of this."', '🪵 "Growth rings right there, if you care to count them."', '🪵 "A scatter of fresh chips at the base — mind your paws."'];
    game.addInteractable({ obj: cutterStump, radius: 0.9, label: () => 'Look at the stump', onUse: () => { SFX.click(); game.toast(rnd.pick(stumpLines), 3000); } }); }
  const cutter = makeHuman({ ...randomPerson(r, { female: false, child: false, elder: false }), shirt: 0xb5485f, stripes: 0x1e1e24, pants: 0x3c4a5a, shoes: 0x3a2a1e, axe: true, beard: true, build: 'stout', hat: null, glasses: false });
  W.add(cutter.group);
  game.npcs.push(new Chopper(game, cutter, { x: -6, z: 3.6, ry: PI, cries: ['Mind the chips, puss.', 'Timber! ...just kidding.', 'Good dry oak, this.'] }));
  // a hiker walks the stepping stones from the hollow oak down to the glade and back
  { const hiker = makeHuman({ ...randomPerson(r, { female: r.chance(0.5) }), shirt: 0xef7d2f, pants: 0x4c6b3c, shoes: 0x5a4030, backpack: 0x2f6fd6, hat: 'cap', hatColor: 0x2e4a3a, scarf: null, jacket: null });
    W.add(hiker.group);
    game.npcs.push(new Patroller(game, hiker, { points: [[0.6, 44], [sin(4 * 0.7) * 1.6, 40 - 4 * 2.6], [sin(9 * 0.7) * 1.6, 40 - 9 * 2.6], [3, 2], [8.5, -2]], speed: 0.85, pause: [2, 5],
      cries: ['What a walk! Have you seen the treehouse?', 'Mind the frogs by the pond.', 'The fairies come out at dusk, you know.'], cryIcon: '\ud83c\udf32' })); }
  // a forager kneels by the mushroom patch, picking chanterelles
  { const forager = makeHuman({ ...randomPerson(r, { female: true, elder: true, child: false, hairStyle: 'bun' }), shirt: 0x6b4f8a, apron: 0xd9c9a8, skirt: 0x4a3a5a, shoes: 0x3a2a1e, hat: 'bonnet', hatColor: 0x6b4f8a, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(forager.group);
    game.npcs.push(new Forager(game, forager, { x: -9, z: -24, ry: 1.1, cries: ['Chanterelles today - lovely with butter.', 'Mind the fairy rings, puss.', 'These woods feed a body well, if you know where to look.'] })); }
  // a birdwatcher stands near the owls' tree, binoculars raised every few seconds
  { const birder = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: false }), shirt: 0x5a7a4a, jacket: 0x3a4a2e, pants: 0x4a4030, shoes: 0x3a2a1e, hat: 'cap', hatColor: 0x3a4a2e, scarf: null, bag: null, glasses: true });
    W.add(birder.group);
    game.npcs.push(new Birder(game, birder, { x: 35, z: 27, ry: -2.4,
      cries: ["There! ...no, just a leaf.", 'Ssh - a woodpecker, three trees over.', "That owl's been in the same tree all week."] })); }
  // an artist sets up an easel among the giant mushrooms, painting the glade
  { const artist = makeHuman({ ...randomPerson(r, { female: false, child: false, elder: false }), shirt: 0x6b7a5a, pants: 0x4a4030, shoes: 0x3a2a1e, apron: 0xd9c9a8, hat: null, scarf: null, jacket: null, bag: null, glasses: false });
    W.add(artist.group);
    game.npcs.push(new Painter(game, artist, makeEasel(), { x: 6, z: 20, ry: -2.0,
      cries: ['The light here is far too good to waste.', "I swear that mushroom moved when I wasn't looking.", 'Nearly got the whiskers right, this time.'] })); }
  // the Neighborhood's, Candy Land's and Robot City's own painters all picked up a watcher over the
  // last three rounds, after noticing every artist in this game had been performing to nobody —
  // Victorian's and Whisper Woods' own painters were the two left. **A hiker now stands a few steps
  // north-east of this glade's easel, watching the mushrooms take shape in paint instead of walking
  // on toward the treehouse.**
  //
  // No new class or mesh: `makeHuman()`/`randomPerson()` build the usual rig and `Wanderer`
  // (55-npcs.js) gives her the same "stand and watch" behaviour every other watcher in this game
  // already uses, with a short leash (0.5 m) and `angle` pointed at the painter's own fixed spot
  // rather than a constant. Built with no `cries` of its own, the same fix every watcher before her
  // has needed, so a second `cries`-bearing `Wanderer` never lands in the same build-and-test window.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.travel(6, 'from-hub')`, 300 simulated frames to settle every wandering deer, fox and owl,
  // then a 0.25 m grid 2.5-7 m out from the painter's own spot (6, 20) checked against all 670 of
  // this wood's physics boxes, its 229 `game.zones` rectangles and every other soul already standing
  // in it) swept the ring: (10, 23.4) came back clear — 5.43 m from the nearest box, 5.4 m clear of
  // the nearest zone rectangle's own edge and 5.25 m from the nearest other soul, the painter
  // himself. The shirt colour (0x8a5a3a, a rust brown) was checked against every other shirt already
  // built nearby first.
  { const fwx = 10, fwz = 23.4, fpx = 6, fpz = 20;
    const fwatcher = makeHuman({ ...randomPerson(r, { female: true, child: false, elder: false }), shirt: 0x8a5a3a, pants: 0x3a4a3a, shoes: 0x3a2a1e, hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(fwatcher.group);
    game.npcs.push(new Wanderer(game, fwatcher, { x: fwx, z: fwz, angle: atan2(fpx - fwx, fpz - fwz), leash: 0.5, speed: 0.4, idle: [3, 6], walk: [1, 1.6] })); }
  // a child chases fireflies near the glade with a jam-jar, never quite catching one — the dialogue has
  // named the jar since round 127's own build, but nothing was ever actually in the kid's hand. One now
  // hangs from a wire bail handle gripped in the right fist: empty glass, same as the cries keep admitting.
  { const chaser = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true }), shirt: 0x3a6a4a, pants: 0x2e4a3a, shoes: 0x3a2a1e, hat: null, scarf: null, jacket: null, bag: null, glasses: false });
    W.add(chaser.group);
    const jar = group(0, 0.0, 0.08, chaser.hands[0]); jar.rotation.x = 0.1;
    const glassM = mat(0xdce8d8, { roughness: 0.15, transparent: true, opacity: 0.35 }), lidM = mat(0x8a7a5a, { roughness: 0.6 }), wireM = mat(0x8a8a82, { metalness: 0.6, roughness: 0.4 });
    mesh(G.cyl(0.04, 0.036, 0.09, 10), glassM, { y: -0.05, shadow: 'none', parent: jar });
    mesh(G.cyl(0.042, 0.042, 0.015, 10), lidM, { y: 0.0025, shadow: 'none', parent: jar });
    mesh(G.torus(0.045, 0.006, 5, 12), wireM, { y: 0.03, rx: PI / 2, shadow: 'none', parent: jar });
    game.npcs.push(new Wanderer(game, chaser, { x: -10, z: -8, speed: 1.1, leash: 7, height: 1.3, r: 0.3, idle: [1, 3], walk: [1.5, 4],
      cries: ['Nearly caught one!', 'They twinkle if you creep up slow.', "Don't tell my mum I'm still out."], cryIcon: '✨' })); }
  // an old whittler sits on the eastern stump, carving away at a block of wood - like the western stump's
  // knitter before her own upgrade, he used to just sit there (a plain `Sitter`, no knife or wood ever
  // actually modelled despite his own comment claiming a block of it in hand). The new `Whittler`
  // controller (55-npcs.js) gives him a real knife paring in one hand and an actual block of wood in the
  // other that shrinks, sliver by sliver, down to a stub, then a puff of shavings and a fresh block starts
  // again - the same shrink-in-place trick `Knitter`'s growing scarf already uses, just running backward.
  // Same x/z/ry/seat and the same 0.3 m physics circle `Sitter` already had here, so the spot (verified
  // clear long ago) needed no re-checking.
  { const whittler = makeHuman({ ...randomPerson(r, { female: false, child: false, elder: true }), shirt: 0x8a6a4a, pants: 0x4a4030, shoes: 0x3a2a1e, apron: 0xc9a86a, hat: 'flatcap', hatColor: 0x4a4030, scarf: null, jacket: null, bag: null, glasses: false, beard: true });
    W.add(whittler.group);
    game.npcs.push(new Whittler(game, whittler, { x: 18, z: 24, ry: -2.5, seat: 0.72,
      cries: ['Carving a mouse, for luck.', "Sit a while - the stump's plenty wide.", 'Whittled worse things than a cat, in my time.'] })); }
  // an angler sits at the glowing pond's edge, rod dipped in, the odd bite
  { const anglerWard = makeWardrobe(r, { shirts: [0x4a6a5a, 0x5a5a4a, 0x3a5a6a], pants: [0x3a3a3a, 0x2a2a2a], shoes: [0x2a2018, 0x1e2020] });
    const angler = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), elder: true, child: false, wardrobe: anglerWard }),
      hat: 'cap', hatColor: 0x3a4a3a, coat: true, scarf: null, jacket: null });
    W.add(angler.group);
    game.npcs.push(new IceFisher(game, angler, makeIceStool(), { x: 8, z: -1, ry: PI, holeX: 8, holeZ: -3, holeY: P.ground0(8, -6) + 0.06,
      cries: ['Something bites in that glow, I swear.', "Careful, puss - don't spook them.", 'Caught one shaped like a star, once.'] })); }
  // every world's own angler has picked up a watcher in recent rounds — the Neighborhood's lake jetty,
  // Candy Land's chocolate river, Robot City's drain, Victorian's canal and Frosty Peak's ice hole — but
  // this glade's own angler, working the glowing pond's edge since round one, never did. **A local now
  // stands three metres north of his stool, watching the line dip into the glow instead of wandering off.**
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.travel(6, 'from-hub')`, then 18000 simulated frames — 300 simulated seconds at the fixed 1/60 s
  // step — sampling all 149 of this wood's NPCs' own positions every 15th frame, long enough for every
  // wandering deer, fox, hare, frog and dragonfly to clear the spot several times over) swept a 0.25 m
  // grid 1.6-3 m out from the angler's own stool at (8, -1): (8, 2), three metres due north, came back
  // clear by 10.7 m from the nearest of this wood's 715 physics boxes and 3.0 m from the nearest other
  // soul sampled over the whole run — the angler himself; the two pond-rim frogs that spawn closest to
  // this spot (at (10.8, -1.15) and (5.2, -1.15), each with its own 4 m hop leash) never actually came
  // any nearer than that over the full 300 seconds. `game.zones`' own pond keep-out circle ((8, -6),
  // radius 7) does reach this far north and cover the spot — the angler's own stool sits inside it too —
  // so it was no use as a check here, the same dead end Frosty Peak's own clearing-circle note hit a few
  // rounds back; the physics boxes and the other NPCs sampled over time are what actually matter at a
  // spot like this.
  //
  // No new class: the same `makeHuman()`/`randomPerson()` rig and `Wanderer` (55-npcs.js) every other
  // watcher in this series already uses, short leash (0.5 m), no `cries` of its own, `angle` pointing at
  // the angler's own fixed seat. `Wanderer`'s own constructor calls `greetable()` itself, so no extra
  // wiring was needed.
  { const pwx = 8, pwz = 2, apx = 8, apz = -1;
    const pondWatcher = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: false }), shirt: 0x6a4a7a, pants: 0x3a3a4a, shoes: 0x2a2018, hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(pondWatcher.group);
    game.npcs.push(new Wanderer(game, pondWatcher, { x: pwx, z: pwz, angle: atan2(apx - pwx, apz - pwz), leash: 0.5, speed: 0.4, idle: [3, 6], walk: [1, 1.6] })); }
  // The glowing pond has had ducks paddling it since a few rounds back, an angler working its edge
  // and a watcher looking on since round one, but — like the Neighborhood's own park pond before
  // round 1886 — nothing had ever been set adrift on its surface on purpose. **A girl now kneels on
  // the pond's own western bank, carefully creasing a sheet of paper into a boat before setting it
  // down to drift.** *"Three afloat already — the fairies will probably tip the fourth."* *"Mind
  // your paws, puss — one swipe and the whole fleet goes under."* *"Mine always lists to one side. I
  // think I fold the bow wrong."* Saying hello to her is the usual kind of friend too.
  //
  // No new controller or prop: `Kneeler` and `makePaperBoat()` (55-npcs.js / 60-props.js), both built
  // for the Neighborhood's own park-pond kid in round 1886 and never reused since. Three boats sway in
  // a loose arc at radius 3.5 from the pond's own centre (8, -6, `makeGlowPond`'s own radius 4.5) — a
  // full metre inside the water's edge, 1.2 m outside the duck ring at 2.3, short of where the reeds
  // start past 5.0. Fixed phases only (`da`/`ph` below), nothing drawn from this wood's own seeded `r`
  // or the shared `rnd()`, the same caution the ducks above and the Neighborhood's own boats already
  // took. `boatY0` reads this pond's own surface the same way the duck code above does (`P.ground0`
  // plus a fixed offset for the water's own mesh, 0.02 up in `makeGlowPond`, boats floating a touch
  // higher at 0.035), since unlike the Neighborhood's flat street this wood's own ground rolls.
  //
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses: `game.start('new')`,
  // `game.load(6, 'from-hub')` directly, 3600 settling frames so the ducks, the angler, the pond
  // watcher, every frog, hare, deer and fox had all settled, then 9000 more frames tracking every
  // NPC's own position every 15th frame) swept a 3-degree grid of the bank between radius 5 and 9 from
  // the pond's own centre against every nearby physics box, circle and tracked position. (1.4, -4.6)
  // came back clearest among the spots close enough to still read as "at the bank": 2.57 m clear of the
  // nearest box, circle or wandering soul across the whole tracked window, on bearing 168\u00b0 from the
  // pond's own centre — the same bearing the boat arc below is centred on, so the kid and her fleet sit
  // on the same side of the water. The water itself has no physics box of its own (`makeGlowPond`
  // builds pure decoration), so the boat arc needed no separate clearance check beyond staying inside
  // the duck ring's own 2.3 m and short of the 5.0 m reeds, same margin the ducks above already kept.
  { const pbx = 1.4, pbz = -4.6, pbRy = atan2(8 - pbx, -6 - pbz);
    const boatWard = makeWardrobe(r, { shirts: [0xcf6a9a, 0xd98a4a] });
    const boatKid = makeHuman({ ...randomPerson(r, { female: true, child: true, wardrobe: boatWard }),
      hat: null, scarf: null, jacket: null, coat: null, bag: null, backpack: null, glasses: false });
    W.add(boatKid.group);
    game.npcs.push(new Kneeler(game, boatKid, { x: pbx, z: pbz, ry: pbRy,
      cries: ['Three afloat already \u2014 the fairies will probably tip the fourth.', 'Mind your paws, puss \u2014 one swipe and the whole fleet goes under.', 'Mine always lists to one side. I think I fold the bow wrong.'] }));
    const pcx = 8, pcz = -6, boatRad = 3.5, boatBaseA = 2.93, boatY0 = P.ground0(pcx, pcz);
    const boats = [[-0.22, 0], [0, 2.4], [0.22, 4.7]].map(([da, ph]) => ({ a: boatBaseA + da, ph, g: makePaperBoat() }));
    for (const b of boats) W.add(b.g);
    U.push((dt, t) => { for (const b of boats) {
      const rr = boatRad + 0.1 * sin(t * 0.3 + b.ph), aa = b.a + 0.05 * sin(t * 0.2 + b.ph);
      b.g.position.set(pcx + cos(aa) * rr, boatY0 + 0.035 + 0.01 * sin(t * 1.5 + b.ph), pcz + sin(aa) * rr);
      b.g.rotation.y = aa + PI / 2 + 0.12 * sin(t * 0.45 + b.ph);
      b.g.rotation.z = 0.05 * sin(t * 0.8 + b.ph);
    } }); }
  // an old woman knits on the western stump - the "eastern stump" whittler's quiet counterpart. She used to
  // just sit there (a plain `Sitter`, no wool or needles ever actually modelled despite the old comment
  // claiming a ball of it in her lap) - the new `Knitter` controller (55-npcs.js) gives her a real pair of
  // needles clicking in one hand and an actual strip of knit that grows row by row between them, cast off
  // for a fresh colour every so often with a little puff of fluff. Same x/z/ry/seat and the same 0.3 m
  // physics circle `Sitter` already had here, so the spot this stump was placed at (verified clear long
  // ago) needed no re-checking.
  { const knitter = makeHuman({ ...randomPerson(r, { female: true, child: false, elder: true, hairStyle: 'bun' }), shirt: 0x8a4a5a, apron: 0xd9c9a8, skirt: 0x4a3a5a, shoes: 0x3a2a1e, hat: 'bonnet', hatColor: 0x6b4f8a, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(knitter.group);
    game.npcs.push(new Knitter(game, knitter, { x: -26, z: -22, ry: 0.8, seat: 0.72,
      cries: ['Knit one, purl one - mind your claws.', 'This scarf is nearly done, if the light holds.', 'Sit a spell, if you like; the wool keeps me busy.'] })); }
  // a girl rests on the last of the four stumps, threading a daisy chain, in no hurry to finish it — she
  // used to just sit there (a plain `Sitter`, no daisies or chain ever actually modelled, despite her own
  // "one for luck, one for love" implying she was counting something), the same unfulfilled-promise gap
  // the knitter and the whittler above both had before `Knitter` and `Whittler` gave them real wool and
  // real wood. The new `DaisyChainer` controller (55-npcs.js) gives her the same: one hand reaches down
  // for a fresh daisy every couple of seconds, threading it onto the chain held in the other, until the
  // fifth one — "lost count again" — sends the whole chain scattering in a puff of petals to start over.
  // Same x/z/ry/seat and the same 0.3 m physics circle `Sitter` already held here, so the spot (verified
  // clear long ago, when this stump was first placed) needed no re-checking.
  { const weaver = makeHuman({ ...randomPerson(r, { female: true, child: false, elder: false }), shirt: 0x5a8a6a, pants: 0x3a4a3a, shoes: 0x3a2a1e, hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(weaver.group);
    game.npcs.push(new DaisyChainer(game, weaver, { x: 4, z: -16, ry: 2.6, seat: 0.72,
      cries: ['One for luck, one for love.', "Sit if you like - there's room enough.", 'Lost count again. No matter.'] })); }
  // two campers rest at the foot of the treehouse's rope ladder, swapping theories about who lives up there
  { const wardA = makeWardrobe(r, { shirts: [0x3a6a8a, 0x4a7a5a], pants: [0x2e3a4a, 0x3a4a3a], shoes: [0x2a2018, 0x1e2020] });
    const a = makeHuman({ ...randomPerson(r, { female: true, child: false, elder: false, wardrobe: wardA }), backpack: 0x2f6fd6, hat: 'cap', hatColor: 0x2a4a3a, scarf: null, jacket: null, bag: null, glasses: false });
    const b = makeHuman({ ...randomPerson(r, { female: false, child: false, elder: false }), backpack: 0xd2691e, hat: null, scarf: null, jacket: null, bag: null, glasses: false });
    W.add(a.group); W.add(b.group);
    game.npcs.push(new Talkers(game, a, b, { x: -19, z: 8.5, ry: 0,
      lines: ['Wonder who built that treehouse.', "Best view in the woods, I'd wager.", "Careful - you'll wake whoever lives up there.", 'No ladder for us, my knees say.'] })); }

  // the Neighborhood washes a car, Candy Land sweeps a doorstep and Frosty Peak shovels snow — the same
  // `Washer` scrubbing motion, reused each time for a different chore — but Whisper Woods never had one
  // of its own. A third camper gives the breakfast pot a scrub on an old stump pressed into service as a
  // washing-up table, a few steps from the other two still arguing about the treehouse. A headless probe
  // swept a 20 s clearance scan (every physics box and every NPC's own position, including the wandering
  // deer and fox and the two campers' own circles) around the campsite: (-14, 8) came back clear by over
  // 4 m throughout, with the campers themselves the nearest other souls at a little over 5 m.
  { const wx = -14, wz = 8, ry = atan2(-19 - wx, 8.5 - wz);
    const px = wx + sin(ry) * 0.9, pz = wz + cos(ry) * 0.9, py0 = P.ground0(px, pz);
    placeT(game, U, makeStump(r), px, pz, r() * TAU); boxT(game, px, pz, 1.0, 0.75, 1.0, { cam: false });
    const potM = mat(0x6a6a6a, { metalness: 0.5, roughness: 0.4 });
    const pot = group(px, py0 + 0.72, pz, W);
    mesh(G.cyl(0.16, 0.18, 0.2, 14), potM, { y: 0.1, parent: pot });
    for (const s of [-1, 1]) mesh(G.torus(0.02, 0.012, 4, 8), potM, { x: s * 0.18, y: 0.14, rz: PI / 2, parent: pot });
    mesh(G.cyl(0.17, 0.17, 0.02, 14), mat(0xdcecff, { roughness: 0.3, transparent: true, opacity: 0.8 }), { y: 0.21, shadow: 'none', parent: pot });
    const campWard = makeWardrobe(r, { shirts: [0x6a8a5a, 0x5a7a8a, 0x8a6a5a], pants: [0x3a3a3a, 0x2a2a2a], shoes: [0x3a2a1e, 0x2a2018] });
    const scrubber = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: false, wardrobe: campWard }),
      backpack: r.chance(0.5) ? 0x8a6a4a : null, hat: r.chance(0.4) ? 'cap' : null, hatColor: 0x3a4a3a, scarf: null, jacket: null, bag: null, glasses: false });
    W.add(scrubber.group);
    game.npcs.push(new Washer(game, scrubber, { x: wx, z: wz, ry,
      cries: ["Someone's got to do the pot.", 'Careful, puss — mind the soot.', "Breakfast's half the work. Washing-up's the rest."] })); }

  // the campers below keep guessing who lives up in the treehouse — it's a kid, sitting on the deck's
  // own open front edge (the railings only run along the sides, per makeTreehouse), legs dangling over.
  // No ground-level physics circle: like the owls up in their trees, greeted by horizontal distance alone,
  // so it never blocks the cat from walking under the treehouse.
  { const tkx = -18.9, tkz = 16.15, tkDeckY = P.ground0(tkx, tkz) + 4.4;
    const treeKid = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true }), shirt: 0xd9a23a, pants: 0x3a4a3a, shoes: 0x3a2a1e, hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(treeKid.group); treeKid.group.rotation.y = 0;
    treeKid.group.position.set(tkx, tkDeckY - 0.9 * treeKid.k + 0.02, tkz);
    let tkt = r() * 10, waveT = rnd.range(4, 8);
    U.push((dt) => {
      tkt += dt; treeKid.animate(0, false, dt, tkt);
      for (const L of treeKid.legs) { L.hip.rotation.x = -PI / 2 + 0.12 + sin(tkt * 1.1) * 0.06; L.knee.rotation.x = PI / 2 - 0.2; L.ankle.rotation.x = 0.1; }
      treeKid.spine.rotation.x = damp(treeKid.spine.rotation.x, -0.08, 6, dt); treeKid.body.position.y = 0;
      if (!treeKid.gesture) { waveT -= dt; if (waveT <= 0) { treeKid.gesture = 'wave'; treeKid.gT = 0; waveT = rnd.range(7, 13); } }
    });
    const tkid = game.namedFriend('treehouse-kid');
    game.addInteractable({ obj: treeKid.group, radius: 3.6, label: () => 'Wave up at the treehouse', onUse: () => {
      game.befriend(tkid); SFX.talk(); game.hearts(tkx, tkDeckY + 0.4, tkz, 3);
      game.toast(rnd.pick(['🌳 "Took you long enough to look up!"', '🌳 "Best clubhouse in the whole wood."', '🌳 "Don\'t tell the campers down there — it\'s a secret."'])); } }); }

  // a child kneels at the mouth of the eastern hollow log, sure a hedgehog is still in there — the log itself (22, -14) has stood empty since it was first placed
  { const lx = 22, lz = -14, lry = 1.1, off = 2.5, kx = lx - off * cos(lry), kz = lz + off * sin(lry);
    const hunter = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true }), shirt: 0xd9a23a, pants: 0x3a4a3a, shoes: 0x3a2a1e, hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(hunter.group);
    game.npcs.push(new Kneeler(game, hunter, { x: kx, z: kz, ry: atan2(lx - kx, lz - kz),
      cries: ["It's in there, I heard it snuffle.", 'Shh - you\'ll frighten it further in.', 'There! ...no. Gone again.'] })); }

  // the child above was right all along: a hedgehog really does live in that log, just out of their reach.
  // The log's own box (boxT, unrotated, half 0.7) is only a crude stand-in for the true cylinder, which runs
  // 1.7 m either way along its rotated axis (L=3.4 in makeHollowLog) — so the real mouth nearest the child
  // sits further out, at lx - 1.7*cos(lry), lz + 1.7*sin(lry) ≈ (21.23, -12.49), same bearing the child's own
  // kx/kz formula uses. A headless probe swept that bearing outward from the opening in 0.05 m steps: clear
  // of both the log's box and the child's own 0.35 m kneeling circle out to 0.3 m, blocked from 0.35 m on
  // (the child's circle, their stick almost reaching) — so the hedgehog's leash is kept well inside that,
  // poking its nose out, freezing, and ducking back, never quite within the stick's reach
  // the child at (670) above has been trying and failing to spot this hedgehog since whichever round
  // first placed it — `Hopper` (unlike `Wanderer`/`Kneeler`) never calls `greetable()` on its own, and
  // `makeHedgehog()`'s rig carries none of `.look`/`.robot`/`.cookie`, so it stayed pure background
  // the same way every other bare-rig `Hopper` creature did before its own round closed the gap. The
  // cat succeeds where the child never does: a `game.namedFriend('log-hedgehog')` plus a
  // `game.addInteractable` tracked on the rig's own group, following it through its tiny hops inside
  // the same 0.18 m leash. The 2.1 m greet radius (the same every other Hopper creature's own prompt
  // uses) overlaps the kneeling child's own circle at this range, but `game.loop`'s own
  // nearest-interactable search always prefers whichever is closer, so standing by the log mouth still
  // shows the hedgehog's own prompt first.
  { const lx = 22, lz = -14, lry = 1.1, dirx = -cos(lry), dirz = sin(lry), hx = lx + 1.9 * dirx, hz = lz + 1.9 * dirz;
    const rig = makeHedgehog();
    game.npcs.push(new Hopper(game, rig, { x: hx, z: hz, leash: 0.18, r: 0.1, dist: [0.08, 0.16], dur: 0.3, height: 0.12, idle: [1.5, 4],
      onHop: () => { if (rnd.chance(0.25)) SFX.chitter(); } }));
    const logHedgehogId = game.namedFriend('log-hedgehog');
    game.addInteractable({ obj: rig.group, radius: 2.1, label: () => 'Say hello to the hedgehog', onUse: () => { game.befriend(logHedgehogId); SFX.chitter(); game.hearts(rig.group.position.x, 0.15, rig.group.position.z, 3); game.toast('🦔 *noses all the way out to bump whiskers with the cat, then vanishes back down the log before the kneeling child ever sees it*'); } }); }

  // a naturalist kneels by the log up near the stepping stones — the only one of the five hollow logs nobody had stopped at yet — noting the moss along its bark
  { const lx = 12, lz = 14, lry = 0.6, off = 1.5, kx = lx + off * sin(lry), kz = lz + off * cos(lry);
    const naturalist = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3) }), shirt: 0x5a6a4a, pants: 0x4a4030, shoes: 0x3a2a1e, bag: 0x8a6a4a, hat: 'cap', hatColor: 0x3a4a2e, scarf: null, jacket: null, backpack: null, glasses: true });
    W.add(naturalist.group);
    game.npcs.push(new Kneeler(game, naturalist, { x: kx, z: kz, ry: atan2(lx - kx, lz - kz),
      cries: ['This moss only grows on the north side, you know.', 'Careful, puss — mind the notebook.', "Species forty, if I've counted right."] })); }

  // an old woman kneels at the last of the five hollow logs, the one at (2, 12) everyone else has always walked past — she leaves an acorn there, same as always
  { const lx = 2, lz = 12, lry = 1.4, off = 1.5, kx = lx + off * sin(lry), kz = lz + off * cos(lry);
    const keeper = makeHuman({ ...randomPerson(r, { female: true, child: false, elder: true, hairStyle: 'bun' }), shirt: 0x4a5a6a, pants: 0x3a3a4a, shoes: 0x3a2a1e, hat: 'bonnet', hatColor: 0x4a5a6a, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(keeper.group);
    game.npcs.push(new Kneeler(game, keeper, { x: kx, z: kz, ry: atan2(lx - kx, lz - kz),
      cries: ['One acorn, every visit. Old habit.', "Careful, puss — that offering isn't yours.", "Can't say what takes them. Just that they go."] })); }

  // despite that last log's own write-up, two of the wood's five hollow logs had stood empty all along:
  // (-8, -18) and (-22, -6) never got anyone. A girl kneels at the nearer one now, ear almost against the
  // bark, a stick held just inside the opening
  { const lx = -8, lz = -18, lry = 2.2, off = 2.5, kx = lx - off * cos(lry), kz = lz + off * sin(lry);
    const dormouseHunter = makeHuman({ ...randomPerson(r, { female: true, child: true }), shirt: 0x5a8acf, pants: 0x3a4a3a, shoes: 0x3a2a1e, hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(dormouseHunter.group);
    game.npcs.push(new Kneeler(game, dormouseHunter, { x: kx, z: kz, ry: atan2(lx - kx, lz - kz),
      cries: ["I can hear it snoring, I swear.", 'Shh - you\'ll wake the dormouse.', "Nearly got the stick in far enough."] })); }

  // the fifth and last hollow log, at (-22, -6), sat empty through all of that too — a boy now kneels by it, arm shoved in
  // to the shoulder after the ball that rolled inside; placed off to its north-east, the one corner that clears both the
  // fox denned at (-26, -14) and the deer at (-24, 4) and their wander leashes, even if only by a shin's width
  { const lx = -22, lz = -6, kx = -19.67, kz = -5.1;
    const ballHunter = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true }), shirt: 0x7a3a3a, pants: 0x3a3a4a, shoes: 0x3a2a1e, hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(ballHunter.group);
    game.npcs.push(new Kneeler(game, ballHunter, { x: kx, z: kz, ry: atan2(lx - kx, lz - kz),
      cries: ["Nearly got it... nearly—", "If something bites me, I'm blaming the dog.", "Found a conker. Not what I was after, but I'll take it."] })); }

  // three children ring-dance in a clearing east of the glade — everyone knows three turns of the fairy ring earns a wish
  { const ringWard = makeWardrobe(r, { shirts: [0xef7d2f, 0x5a8a6a, 0x2f6fd6], pants: [0x2e4a3a, 0x3a3a3a, 0x4a3a2a], shoes: [0x3a2a1e, 0x2a2018] });
    const dancers = [true, false, true].map((female) => { const rig = makeHuman({ ...randomPerson(r, { female, child: true, wardrobe: ringWard }), hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false }); W.add(rig.group); return rig; });
    game.npcs.push(new RingDance(game, dancers, { cx: 21, cz: 0, r: 1.8, speed: 0.6, turnEvery: 8, cryIcon: '🧚',
      cries: ['Round and round, three times for a wish!', "Don't stop 'til the ring says so!", 'Faster - before the fairies notice!'] })); }

  // a reader sits on the grass south of the glade with a book — the clearest ground left in the whole wood by a headless probe (18.9 m from the nearest neighbour)
  { const reader = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.4) }), shirt: 0x6a5a8a, pants: 0x3a3a4a, shoes: 0x3a2a1e, hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: r.chance(0.5) });
    W.add(reader.group);
    const book = group(0, -0.02, 0.14, reader.hands[1]); book.rotation.x = -1.35; book.rotation.z = 0.15;
    mesh(G.box(0.26, 0.02, 0.19), mat(0xe8dcc0, { roughness: 1 }), { parent: book });
    mesh(G.box(0.27, 0.008, 0.2), mat(0x8a4a3a, { roughness: 0.8 }), { y: -0.012, parent: book });
    const flap = group(0.13, 0.011, 0, book); mesh(G.box(0.13, 0.006, 0.19), mat(0xf2ead6, { roughness: 1 }), { x: 0.065, parent: flap });
    let pageT = r() * 6.5; U.push((dt) => { pageT += dt; const ft = pageT % 6.5, a = ft < 0.5 ? smoothstep(0, 0.5, ft) : ft < 1.0 ? 1 - smoothstep(0.5, 1.0, ft) : 0; flap.rotation.y = -a * 2.6; });
    game.npcs.push(new Sitter(game, reader, { x: 14, z: -32, ry: atan2(8 - 14, -6 - (-32)), seat: 0.1,
      cries: ['Just one more chapter.', 'Mind your paws — that page is thin.', "I've lost my place again."] })); }

  // an attendant waits at the foot of the zipline's start tower, checking the cable before sending the next rider off — though the only rider today is the squirrel
  { const attendant = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: false }), shirt: 0x3a5a6a, pants: 0x3a3a3a, shoes: 0x2a2018, backpack: 0x8a5a2a, hat: 'cap', hatColor: 0x2a3a4a, scarf: null, jacket: null, bag: null, glasses: false });
    W.add(attendant.group);
    game.npcs.push(new Charger(game, attendant, { x: -33, z: 28, ry: atan2(-30 - (-33), 30 - 28), cryIcon: '🪢',
      cries: ["Cable's tight, harness checked - all set.", 'Only ever the squirrel gets a turn, mind.', "Mind the posts, puss - they don't budge."] })); }

  // Whisper Woods had never had a vendor of its own; a berry seller sets up between the big trees east of the glade, basket held up
  { const cx = 34, cz = 8; game.zones.addCircle(cx, cz, 1.2);
    const berryWard = makeWardrobe(r, { shirts: [0x6b4f8a, 0x5a7a4a, 0x8a5a4a], pants: [0x3a3a3a, 0x4a4030], shoes: [0x2a2018, 0x1e2020] });
    const berrySeller = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.4), wardrobe: berryWard }),
      apron: 0xd9c9a8, hat: 'flatcap', hatColor: 0x4a4030, bag: null, jacket: null, scarf: null });
    W.add(berrySeller.group);
    const v = new Vendor(game, berrySeller, makeFruitBasket(), { x: cx, z: cz, ry: atan2(8 - cx, -6 - cz), cryIcon: '🍓',
      cries: ['Wild berries, picked this morning!', 'Careful, puss - these aren\'t for cats.', 'Sweetest ones grow where the moss is thickest.'] });
    game.npcs.push(v); greetable(game, v); }

  // a searcher sweeps a metal detector over the leaf litter just off the stepping stones, hunting a lost ring
  { const dx = -4, dz = 18;
    const searcher = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3) }), shirt: 0x4a6a5a, pants: 0x3a3a3a, shoes: 0x2a2018, bag: null, hat: 'cap', hatColor: 0x3a4a3a, scarf: null, jacket: null, backpack: null, glasses: false });
    W.add(searcher.group);
    game.npcs.push(new Detectorist(game, searcher, { x: dx, z: dz, ry: PI / 2,   // facing east, toward the stepping-stone path
      cries: ["Someone's ring is out here somewhere.", 'Careful, puss - mind the leaf litter, it\'s slippery.', "Every beep's a bottle cap so far."] })); }

  // Whisper Woods had never had a juggler, unlike every other world; one practices in a quiet clearing
  // east of the hollow-log cluster, three balls in the air, an audience of nobody but the butterflies —
  // a headless probe found (28, -8) clear: 5.6 m from the nearest neighbour (a passing butterfly), well
  // outside the pond's and the glade's keep-out circles and clear of every hand-placed tree, rock and stump
  { const jx = 28, jz = -8;
    const juggler = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: false }),
      shirt: 0x2e6b4a, stripes: 0xffd54a, pants: 0x3a2a1e, shoes: 0x3a2a1e, hat: null, scarf: null, jacket: null, bag: null, glasses: false });
    W.add(juggler.group);
    game.npcs.push(new Juggler(game, juggler, [0xa8ff9a, 0xffd1ff, 0x9fe8ff], { x: jx, z: jz, ry: atan2(8 - jx, -6 - jz),
      cries: ["Fairies keep stealing my rhythm, I swear.", 'Careful, puss — mind the balls!', "Three's easy. It's the owls that put me off."] })); }

  // two kids chase each other on the clear ground north-west of the treehouse — every other world's children
  // already had a game of tag going (the park, the dunes); Whisper Woods never got round to it. Found with a
  // headless probe that built the world and swept a 4.2 m disk against every physics box and zone: (-18, 32) is
  // clear, with the attendant by the zipline the nearest other soul at 15.5 m
  { const tagWard = makeWardrobe(r, { shirts: [0xd9a23a, 0x4a7a5a], pants: [0x2e4a3a, 0x3a3a3a], shoes: [0x3a2a1e, 0x2a2018] });
    const tagA = makeHuman({ ...randomPerson(r, { female: false, child: true, wardrobe: tagWard }), hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    const tagB = makeHuman({ ...randomPerson(r, { female: true, child: true, wardrobe: tagWard }), hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(tagA.group); W.add(tagB.group);
    game.npcs.push(new Playmates(game, tagA, tagB, { cx: -18, cz: 32, leash: 4 }));
    greetable(game, { rig: tagA }); greetable(game, { rig: tagB }); }

  // two more kids play catch in a quiet clearing west of the glade — every other world with a `BallGame`
  // was the street or the beach, and Whisper Woods never got one despite already having the tag pair above.
  // A headless probe swept the built world's physics boxes and zones against a grid of candidate centres
  // (accounting for the game's 5.5 m throw gap and 1.2 m side-to-side sway either side) and settled on
  // (-43, -3): clear ground past the western tree ring, 20 m from the nearest other soul (the western deer)
  { const cx = -43, cz = -3;
    const catchBall = mesh(G.sphere(0.18, 12, 8), mat(0xfff5e6, { roughness: 0.5 }), { parent: W });
    mesh(G.sphere(0.181, 12, 8), mat(0xef7d2f, { roughness: 0.5 }), { sx: 0.5, parent: catchBall });
    mesh(G.sphere(0.181, 12, 8), mat(0x2e9e6e, { roughness: 0.5 }), { sz: 0.5, parent: catchBall });
    catchBall.position.set(cx, P.ground0(cx, cz) + 0.18, cz);
    const catchA = makeHuman({ ...randomPerson(r, { child: true, female: true }), shirt: 0x9a6fd4, backpack: null });
    const catchB = makeHuman({ ...randomPerson(r, { child: true, female: false }), shirt: 0x5ac8e0, backpack: null });
    W.add(catchA.group); W.add(catchB.group);
    game.npcs.push(new BallGame(game, catchA, catchB, catchBall, { cx, cz, gap: 5.5 }));
    greetable(game, { rig: catchA }); greetable(game, { rig: catchB }); }

  // one of the treehouse gang has rigged a rope swing in the clearing just west of it, while the two
  // campers below keep arguing about who actually lives up there; every other world with children already
  // had a swing (the Neighborhood's park) or an equivalent perch, and the treehouse itself had no reason
  // for anyone to linger nearby once the campers' own two lines ran out. A headless probe swept a grid
  // against game.physics.blocked and game.zones.blocked and found (-23.5, 14) clear out to 3.5 m in every
  // direction — the nearest obstacle otherwise is the treehouse's own trunk, 1.9 m from the frame at the
  // next spot in (-21.5, 14) — 5.5 m from the treehouse and 6.7 m from the campers, the nearest other soul
  { const cx = -23.5, cz = 14; game.zones.addCircle(cx, cz, 2.4);
    const swingSet = makeSwingSet({ color: 0x7a5a3a });
    placeT(game, U, swingSet, cx, cz, 0.4);
    const swingKid = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true }), hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    const sw = new Swinger(game, swingKid, swingSet, { x: cx, z: cz });
    game.npcs.push(sw); greetable(game, sw);
    game.addInteractable({ obj: swingSet, radius: 2.8, label: () => 'Push the swing', onUse: () => { sw.boost = 1; SFX.talk(); game.toast('🎠 "Higher! Higher!"', 1800); } }); }

  // rounds 1403-1408 gave every other world's own swing a spectator — the Neighborhood, Candy Land,
  // Robot City, Victorian, Sunny Shore and Frosty Peak — leaving Whisper Woods' own rope swing at
  // (-23.5, 14) the last one in the set still playing to nobody. `makeSwingSet` here takes no `ry`
  // (defaulting to 0, same as Robot City's own), so its top bar runs along local x with no rotation
  // needed to line that up with world x — standing west of it, offset along that same axis rather
  // than the one the swing kid actually swings through (local z), is the angle every prior round in
  // this set found shows the full pendulum arc in profile instead of watching the seat grow and
  // shrink head-on. Due west on the swing's own z = 14 only clears 3.07 m at best (the seesaw's own
  // fence posts close in further out); a 0.25 m grid search around that line found (-33.75, 11.75)
  // clearer still — west and a touch south, 10.49 m from the swing itself and inside the radius-40
  // tree ring, well short of where `forestRegion`'s own procedural fill takes over at 58 — 4.35 m from
  // the nearest physics box, 7.72 m from the nearest `game.zones` rectangle and 3.78 m from the
  // nearest other soul (the deer and fox pair, sampled every 10th frame over 3600 simulated frames so
  // neither could slip past unnoticed mid-leash).
  { const wwx = -33.75, wwz = 11.75, wsx = -23.5, wsz = 14;
    const swingWatcher = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3) }),
      shirt: 0x4a8a7a, pants: 0x3a3a4a, shoes: 0x3a2a1e, hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(swingWatcher.group);
    game.npcs.push(new Wanderer(game, swingWatcher, { x: wwx, z: wwz, angle: atan2(wsx - wwx, wsz - wwz), leash: 0.5, speed: 0.4, idle: [3, 6], walk: [1, 1.6] })); }

  // every other world had already paired its swing set with a seesaw; Whisper Woods was the last one
  // left with a swing and no seesaw. A headless probe built the real world, swept a grid of candidates
  // against every physics box (the trees, the treehouse, the campers' gear), then re-checked the best
  // ones against every NPC rig's own position — including the wandering deer and the tag/catch pairs —
  // continuously over 20 simulated seconds so nothing mid-leash could slip past unnoticed: (-31.5, 20)
  // came back clear by 6.85 m throughout, north-west of the swing set and the treehouse clearing, with
  // the pettable squirrel at (-14, 20) the nearest other soul at 17.5 m. The ground here isn't flat, so
  // like Sunny Shore's and Frosty Peak's this one is ground-following with `placeT`.
  { const sx = -31.5, sz = 20;
    const seesaw = makeSeesaw({ color: 0x5a8a3a }); placeT(game, U, seesaw, sx, sz, 0);
    game.zones.add(sx, sz, 2.4, 1.2);
    P.addBox(sx, game.physics.ground0(sx, sz) + 0.35, sz, 2.9, 0.7, 0.6, { cam: false });
    const seeWard = makeWardrobe(r, { shirts: [0xd9a23a, 0x5ac8e0], pants: [0x2e4a3a, 0x3a3a3a], shoes: [0x3a2a1e, 0x2a2018] });
    const seeA = makeHuman({ ...randomPerson(r, { female: false, child: true, wardrobe: seeWard }), hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    const seeB = makeHuman({ ...randomPerson(r, { female: true, child: true, wardrobe: seeWard }), hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    game.npcs.push(new Seesaw(game, seeA, seeB, seesaw, { x: sx, z: sz })); }

  // every other soul in these woods clusters near the glade, the treehouse or the stumps — the deep
  // forest west of the fox's den had nobody in it at all. A hiker sits cross-legged on the forest
  // floor, eyes closed, meditating in the quiet. A headless probe built the real game, travelled to
  // Whisper Woods, and swept a grid against every physics box plus every NPC's own position sampled
  // continuously over 40 simulated seconds (so neither the fox nor the deer, mid-leash, could slip
  // past unnoticed): (-34, 1) came back clear by 9.4 m in every direction, well short of the tree
  // ring that only starts at radius 40.
  { const hx = -34, hz = 1, ry = atan2(8 - hx, -6 - hz);
    const meditator = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3) }),
      shirt: 0x6a7a8a, pants: 0x3a3a4a, shoes: 0x3a2a1e, hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(meditator.group);
    game.npcs.push(new Sitter(game, meditator, { x: hx, z: hz, ry, seat: 0.1,
      cries: ["Didn't hear you coming. Good sign, apparently.", 'Shh — not done finding my centre yet.', 'The woods do half the work, honestly.'] })); }

  // the deep south of the wood, past the forager's own patch, had nobody in it either. An old
  // storyteller sits straight on the ground there, retelling the fairy ring's own legend to no one in
  // particular. A headless probe built the real game, travelled to Whisper Woods, and swept every point
  // of a 1 m grid inside the tree ring (radius <= 38) against every physics box plus every NPC's own
  // position, sampled continuously over several hundred simulated frames so nothing mid-leash (the
  // western deer, the eastern fox) could slip past unnoticed: (-8, -37) came back clear by 12.5 m from
  // the nearest box and 25.9 m from the nearest other soul (the forager, next closest after that).
  { const sx = -8, sz = -37, ry = atan2(8 - sx, -6 - sz);
    const storyteller = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: true, hairStyle: r.chance(0.5) ? 'bun' : null }),
      shirt: 0x6b4f3a, pants: 0x4a3a5a, shoes: 0x3a2a1e, hat: 'flatcap', hatColor: 0x4a3a2a, scarf: null, jacket: null, bag: null, backpack: null, glasses: false, beard: r.chance(0.3) });
    W.add(storyteller.group);
    game.npcs.push(new Sitter(game, storyteller, { x: sx, z: sz, ry, seat: 0.1,
      cries: ['Three turns of the fairy ring, mind, not four.', 'Shh — the owls are listening too, this time of night.', "Every story in these woods is true. Ask the fairies, if you doubt it."] })); }

  // the quiet stretch of forest east of the naturalist's log, between the inner tree ring and the stump
  // cluster, had nobody in it either. A jogger pauses there, hands on hips, getting their breath back.
  // A headless probe built the real game, travelled to Whisper Woods, and sampled every NPC's and the
  // squirrel's own position over 12 real seconds of simulated movement (so no wandering deer, fox or
  // flying fairy mid-leash could slip past unnoticed), then swept a grid of candidates against both the
  // samples and every physics box: (26, 14) came back clear, 8.06 m from the nearest box and 8.49 m from
  // the nearest other soul.
  { const jx = 26, jz = 14, ry = atan2(8 - jx, -6 - jz);
    const runner = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: false }), shirt: 0x3a6a8a, stripes: 0xffffff, pants: 0x2a2a2a, shoes: 0xf5f2ea, hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(runner.group);
    game.npcs.push(new Charger(game, runner, { x: jx, z: jz, ry, cryIcon: '🏃',
      cries: ["Just... one... more... lap.", "Didn't expect company, out here.", "The hills are the hard part, not the distance."] })); }

  // the Neighborhood, Sunny Shore and Candy Land all have a ukulele player and Victorian its fiddler at
  // the clock tower, but Whisper Woods — for all its owls, fairies and a whole glade of mushrooms — never
  // had anyone actually making music. A woman sits cross-legged on the forest floor south of the glade,
  // not far from the reader, strumming a moss-green ukulele toward nobody in particular. A headless probe
  // built the real Whisper Woods, sampled every NPC's own rig position (and the squirrel's) every quarter
  // second over 20 simulated seconds — so no wandering deer, fox or mid-leash wanderer could slip past
  // unnoticed — and swept a grid of the glade's own clearing (radius <= 36, short of the tree ring that
  // starts at 40) against both those samples and every physics box: (5.5, -32) came back clear by 7.76 m
  // in every direction, the reader eight and a half metres off being the nearest other soul.
  { const mx = 5.5, mz = -32, mry = atan2(8 - mx, -6 - mz);
    const museWard = makeWardrobe(r, { shirts: [0x5a7a4a, 0x6b4f8a, 0x8a6a4a], pants: [0x3a4a2e, 0x2a2a2a], shoes: [0x3a2a1e, 0x1e2020] });
    const musician = makeHuman({ ...randomPerson(r, { female: true, child: false, elder: r.chance(0.3), wardrobe: museWard }),
      hat: null, jacket: null, scarf: null, bag: null, backpack: null, glasses: r.chance(0.25) });
    W.add(musician.group);
    const uke = makeUkulele(0x5a7a3a);
    uke.position.set(0.03, -0.02, 0.14); uke.rotation.set(-0.25, 0.1, 0.2);
    musician.hands[1].add(uke);
    game.npcs.push(new Sitter(game, musician, { x: mx, z: mz, ry: mry, seat: 0.1,
      cries: ["The fairies hum along, if you listen close.", "Careful, puss — that's out of tune, not broken.", "Even the owls go quiet for this one."] }));
    U.push((dt, t) => { const A = musician.arms[1]; A.el.rotation.x = -1.0 + sin(t * 5.4) * 0.22; A.sh.rotation.z = -0.15; }); }

  // the Neighborhood already has `DogWalker` pairing a person with a dog on a lead, but Whisper Woods —
  // for all its deer, foxes and a fairy ring — never had anyone out walking their own dog. A woman strolls
  // a quiet pocket of forest floor south-east of the glade with a scruffy dog on a lead, well clear of
  // both tree ring and stepping stones. A headless probe built the real Whisper Woods, swept a 1.6 m disk
  // through 20 simulated seconds of every NPC's own movement (so no wandering deer or fox mid-leash could
  // slip past unnoticed), then re-checked the survivors' static clearance: (24, -22) came back clear by
  // 7.3 m in every direction — comfortably past the leash given here plus the dog's own trailing distance.
  { const dwx = 24, dwz = -22, dwry = atan2(8 - dwx, -6 - dwz);
    const dwWard = makeWardrobe(r, { shirts: [0x8a6a4a, 0x4a6a5a, 0x6b5a7a], pants: [0x3a3a3a, 0x2a2a2a], shoes: [0x3a2a1e, 0x2a2018] });
    const walker = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: false, wardrobe: dwWard }),
      hat: r.chance(0.4) ? 'cap' : null, hatColor: 0x3a4a3a, jacket: null, scarf: null, bag: null, backpack: null, glasses: false });
    W.add(walker.group);
    const dog = makeDog(0x6b5a46);
    game.npcs.push(new DogWalker(game, walker, dog, { x: dwx, z: dwz, angle: dwry, speed: 0.9, leash: 4,
      cries: ["He loves a good sniff round these parts.", 'Careful, puss - he only looks fierce.', "Best walk of the day, this one."] })); }

  // the Neighborhood, Candy Land, Victorian, Sunny Shore and Frosty Peak all have a kid flying a kite
  // overhead by now, and Robot City closed the gap two rounds back — Whisper Woods was the one world
  // left without, its own canopy being the obvious reason nobody had tried. KiteFlyer swoops its kite
  // 4.8-9.2 m up in a lazy loop roughly 9 m across, which is exactly the height a big tree's own canopy
  // sits at (makeBigTree's leaf spheres start around h-0.3, h = 7-10 m), so clearance here means headroom,
  // not just floor space. A headless probe built the real Whisper Woods, ran the candidate flight path
  // itself (200 samples over a simulated 20 s loop) against every physics box taller than 5 m — a
  // stand-in for canopy height, since no tree's trunk box is shorter than that — and only afterwards
  // checked the kid's own standing point against everything else: (7, -24) came back clear by 14.8 m of
  // the nearest tree anywhere along the loop, south of the glade between the weaver's stump and the
  // musician's own patch of grass. The wind blows north, carrying the kite out over the fern litter
  // rather than back toward either of them.
  { const kiteWard = makeWardrobe(r, { shirts: [0x6b8a5a, 0xd9a23a, 0x5ac8e0], pants: [0x3a4a2e, 0x2a2a2a] });
    const kiteKid = makeHuman({ ...randomPerson(r, { child: true, female: r.chance(0.5), wardrobe: kiteWard }), hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(kiteKid.group);
    game.npcs.push(new KiteFlyer(game, kiteKid, makeKite(0x6b8a5a, 0xffd54a), { x: 7, z: -24, wind: [0.18, 0.98],
      cries: ['Caught a gap in the branches, finally!', 'Mind the string, puss.', "The trees eat more kites than the fairies ever will."] })); }

  // round 1256 started a set this log had never closed: no kite flyer in any of the seven worlds had
  // ever had a watcher, and Robot City, the Neighborhood, Candy Land, Victorian, Sunny Shore and Frosty
  // Peak picked up theirs in rounds 1256-1261. This is Whisper Woods, the seventh and last — its own
  // kid flies from the glade south of the weaver's stump, same as above.
  //
  // **A passer-by now stands south-east of the kite kid in the fern litter, head tipped back, watching
  // it climb.** No new class or mesh — the same `makeHuman()`/`randomPerson()` rig and `Wanderer`
  // (55-npcs.js) every other watcher in this set uses, the same "stand and watch" behaviour, with
  // `angle` pointed at the kite kid's own fixed spot (7, -24) rather than a constant, so she reads as
  // watching him and not just standing nearby. No `cries` of her own; `Wanderer`'s own constructor
  // calls `greetable()` itself, so no extra wiring was needed, and no physics box either — pure
  // bystander (a 0.35 m greet circle only). Dressed in this forest's own earthy wardrobe, same as the
  // dog walker a few steps off.
  //
  // A headless probe (`game.travel(6, 'from-prev')`, then 1800 simulated frames sampling every NPC's
  // own position every 10th frame so the fox, the yo-yoer, the dog walker and every other wandering
  // soul had all been seen moving) swept a 0.25 m grid 2-4.5 m out from the kite kid's own spot against
  // all 783 of this wood's own physics boxes (knee-to-head band only, trunks included), its 222
  // `game.zones` rectangles and every sampled NPC position: (10.7, -26.6) came back clearest — 6.58 m
  // from the nearest box, 8.6 m clear of the nearest zone rectangle's own edge and 4.52 m from the
  // nearest other soul (the kite kid himself), south-east of him on open fern litter.
  { const kwx = 10.7, kwz = -26.6, kkx = 7, kkz = -24;
    const watchWard = makeWardrobe(r, { shirts: [0x6b4f3a, 0x5a6a4a, 0x8a6a44], pants: [0x3a3a2a, 0x2a2a2a], shoes: [0x3a2a1e, 0x2a2018] });
    const kiteWatcher = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3), wardrobe: watchWard }), hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(kiteWatcher.group);
    game.npcs.push(new Wanderer(game, kiteWatcher, { x: kwx, z: kwz, angle: atan2(kkx - kwx, kkz - kwz), leash: 0.4, speed: 0.3, idle: [3, 6] })); }

  // the Neighborhood, Candy Land, Robot City and Victorian all have a kid working a yo-yo by now — the
  // one trick every other world's children picked up, and Whisper Woods, for all its tag, catch, swing
  // and seesaw, never got round to it either. A child works one on the open ground east of the glade,
  // well clear of the tree ring. `YoYoer` needs no held prop beyond what it builds itself (the disc and
  // string hang straight off `rig.hands[1]`), so this was placement, not construction. A headless probe
  // built the real Whisper Woods (`game.travel(6, 'from-hub')`), sampled every NPC's and the squirrel's
  // own position every quarter second over 25 simulated seconds (so no wandering deer, fox or flying
  // fairy mid-leash could slip past unnoticed), then swept a grid of the glade's own clearing (radius
  // <= 36, short of the tree ring that starts at 40) against both those samples and every physics box:
  // (34, 0) came back clear by 8.0 m of the nearest other soul and 8.1 m of the nearest box.
  { const yx = 34, yz = 0, yry = atan2(8 - yx, -6 - yz);
    const yoyoKid = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true }), hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(yoyoKid.group);
    game.npcs.push(new YoYoer(game, yoyoKid, 0x5ac8e0, { x: yx, z: yz, ry: yry, cryIcon: '🪀',
      cries: ["Forty drops, and the owls still haven't blinked.", 'Careful, puss — it swings wider than it looks.', 'The fairies keep trying to grab it mid-drop.'] })); }

  // no world yet had a hula hoop (every other new trick — yo-yos, kites, ball games — had already done
  // the rounds). A child works one on open ground south of the glade, well clear of the tree ring and
  // the snail's own fern patch. `HulaHooper` needs no held prop, just a ring parented to the body at
  // waist height, so this was placement, same as the yo-yo kid above. A headless probe built the real
  // Whisper Woods (`game.travel(6, 'from-hub')`), sampled every NPC's and the squirrel's own position
  // every quarter second over 30 simulated seconds (so no wandering deer, fox or flying fairy mid-leash
  // could slip past unnoticed), then swept a 1 m grid of the glade's own clearing (radius <= 52, short
  // of `forestRegion`'s own fill at 58) against both those samples and every physics box: (-8, -41) came
  // back clear by 15.5 m of the nearest other soul and 15.8 m of the nearest box.
  { const hx = -8, hz = -41, hry = atan2(0 - hx, 0 - hz);
    const hoopKid = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true }), hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(hoopKid.group);
    game.npcs.push(new HulaHooper(game, hoopKid, r.pick([0xff6fb5, 0xffd54a, 0x8a5cf6]), { x: hx, z: hz, ry: hry,
      cries: ["Don't tell the fairies — they'd want a turn.", "Fifty spins, and the squirrels still won't join in.", 'Keeps me warmer than standing still, anyway.'] })); }

  // every other creature in these woods moves at a clip — even the frogs hop — and nothing here had ever
  // just crept along. A snail now glides, almost too slowly to notice, through the fern litter at the
  // heart of the glade. A headless probe built the real Whisper Woods, sampled every NPC's and the
  // squirrel's own position every quarter second over 300 simulated frames (so nothing wandering, hopping
  // or flying mid-leash could slip past unnoticed), then swept a grid against both those samples and every
  // physics box: (0, -18) came back clear by 11.97 m in every direction — inside the fern patch, but well
  // past the glowing pond's own 7 m keep-out circle. Placed last, after every other draw this build makes
  // from its own local `r`, so this one extra colour pick disturbs nothing earlier in the wood.
  { const rig = makeSnail(r.pick([0xc9a24a, 0xb08a52, 0x8a9a6a])); W.add(rig.group);
    game.npcs.push(new Wanderer(game, rig, { x: 0, z: -18, speed: 0.05, leash: 1.0, r: 0.08, height: 0.14, step: 0.08, idle: [2, 5], walk: [6, 14] }));
    // the snail was ambient from the day it was added — `Wanderer` only calls `greetable()` for rigs
    // carrying `.look`/`.robot`/`.cookie`, and `makeSnail()`'s plain custom rig has none of those, the
    // same root cause this log keeps finding in every ambient critter built outside the usual
    // `Hopper`/named-rig path. No new mesh, no new physics box: `game.namedFriend` and
    // `game.addInteractable` tracked on the rig's own group every frame, with a 1.2 m radius against its
    // own 1.0 m leash (the snail barely strays from (0, -18) at all), so the prompt never drifts far from
    // where the fern patch already put it.
    const snailId = game.namedFriend('snail');
    game.addInteractable({ obj: rig.group, radius: 1.2, label: () => 'Say hello to the snail', onUse: () => {
      game.befriend(snailId); SFX.rustle(); game.hearts(rig.group.position.x, 0.15, rig.group.position.z, 3);
      game.toast('🐌 *draws into its shell for a moment, then two eye-stalks creep back out*'); } }); }

  // yo-yos and a hula hoop have both done the rounds here, but no world yet had a jump rope. A child
  // works one on open ground deep in the south of these woods: the rope is a single thin rod pivoting
  // through the hips like a propeller blade rather than a literal loop (a loop is radially symmetric
  // about its own spin axis and would show no visible motion at all), so the sweep reads clearly from
  // any camera angle, and the whole body hops clear right as the rod passes underfoot. `JumpRoper`
  // needs no held prop beyond what it builds itself, so this is placement, same as the yo-yo and hula
  // hoop kids above. A headless probe built the real Whisper Woods (`game.travel(6, 'from-hub')`),
  // sampled every NPC's and the squirrel's own position every quarter second over 30 simulated seconds
  // (so no wandering deer, fox or flying fairy mid-leash could slip past unnoticed), then swept a 2 m
  // grid of the wood's own floor (radius <= 50, short of `forestRegion`'s own fill at 58) against both
  // those samples and every physics box: (8, -48) came back clear by 7.1 m of the nearest box and
  // 16.2 m of the nearest other soul. Placed last, after the snail's own colour draw, so this one more
  // pick off the local `r` disturbs nothing built earlier in the wood.
  { const jx = 8, jz = -48, jry = atan2(0 - jx, 0 - jz);
    const roper = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true }), hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(roper.group);
    game.npcs.push(new JumpRoper(game, roper, r.pick([0xffd54a, 0x5ac8e0, 0xa8ff9a]), { x: jx, z: jz, ry: jry,
      cries: ["Two hundred, and I haven't tripped once.", "The rabbits won't try it — too many ears in the way.", "Mind the vines — I nearly caught one last week."] })); }

  // the Neighborhood, Candy Land, Robot City, Victorian, Sunny Shore and Frosty Peak all have a kid
  // kneeling by a wobbly scooter (`makeScooter()` + `Kneeler`) by now — Whisper Woods was the last of
  // the seven still without one. A girl now kneels on the forest floor west of the swing and seesaw
  // clearing, tightening her scooter's back wheel before trying it again on the packed earth. Same
  // `makeScooter()` + `Kneeler` pairing every other world's scooter kid already uses, built with the
  // terrain-aware `placeT`/`boxT` helpers (like Sunny Shore's and Frosty Peak's) rather than the other
  // four worlds' flat-floor `place()` + `P.addBox()`, since the forest floor rolls gently underfoot
  // here too. A headless probe (written against the same stub-three test harness `test/run.mjs` uses,
  // since this sandbox has no browser) built the real Whisper Woods (`game.travel(6, 'from-hub')`),
  // sampled every NPC's and the squirrel's own position every quarter second over 30 simulated seconds
  // (so no wandering deer, fox or flying fairy mid-leash could slip past unnoticed), then swept a 1 m
  // grid of the forest floor (radius 2-50, short of the tree ring that starts at 40 and clear of every
  // zone circle) against both those samples and every physics box: (-38, 10) came back clear by 9.5 m
  // of the nearest box and 9.85 m of the nearest other soul, with ground height varying only 0.13 m
  // within a metre of it. Placed last, after every other draw this build makes from its own local `r`,
  // so this one extra gender pick disturbs nothing earlier in the wood.
  { const sx = -38, sz = 10, kx = sx + 0.9, kz = sz, ry = atan2(sx - kx, sz - kz);
    const scooter = makeScooter(0x5ac8e0); placeT(game, U, scooter, sx, sz, 0.4);
    boxT(game, sx, sz, 0.3, 0.8, 0.6, { cam: false });
    const scooterKid = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true }), hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(scooterKid.group);
    game.npcs.push(new Kneeler(game, scooterKid, { x: kx, z: kz, ry,
      cries: ['Wobbly bolt again - nearly got it.', "Careful, puss — mind your tail, this spins.", "Good as new. Straight down the path, no hands."] })); }

  // Whisper Woods' own kneeling scooter kid (just above, tightening her back wheel) promises "Good
  // as new. Straight down the path, no hands" — a promise the Neighborhood, Candy Land, Robot City,
  // Victorian, Sunny Shore and Frosty Peak have all made good on already, each pairing their own
  // kneeling scene with a second, riding `Scooterer` (55-npcs.js) parked well away from it. Whisper
  // Woods was the only world left without that second rider — this closes the scooter-kid set across
  // all seven. **A boy now rides a scooter back and forth along the forest floor just north of the
  // notice-board tree**, kicking off with one foot and coasting the rest. *"Three good kicks and
  // you're coasting — same in the woods as anywhere else."* *"Mind your tail, puss — these wheels
  // don't know dirt from pavement."* *"Furthest I've gone without a wobble: past the notice tree and
  // back, twice."* Same `Scooterer` pairing every other world's own rider already uses — no new
  // controller — built with plain `makeHuman`/`randomPerson` rather than a `kid()` wardrobe helper,
  // since nothing else in these woods dresses its children against the cold.
  //
  // A headless probe (written against the same stub-three test harness `test/run.mjs` uses, since
  // this sandbox has no browser) built the real Whisper Woods (`game.travel(6, 'from-hub')`, 3600
  // settling frames), sampled every NPC's and the squirrel's own position every quarter second over 30
  // simulated seconds (so no wandering deer, fox or flying fairy mid-leash could slip past unnoticed),
  // then swept the forest floor for clear 8 m lines (radius 3-48, clear of `game.zones`, short of the
  // radius (58) where `forestRegion`'s own fill takes over) against both those samples and every
  // physics box and circle: x=22 to 30 at z=10 came back clearest, 3.65 m from the nearest box, circle
  // or wandering soul at its worst point along the whole line — the notice tree (26, 4) 6 m off to one
  // side, clear throughout. Ground dips gently across it (1.03 m down to 0.90 m and back up to
  // 1.09 m), the same slope `Scooterer.update()` already follows every frame through its own
  // `ground0()` lookup, same as every other NPC in these woods. No visual check was possible in this
  // environment (no browser, no Playwright), so whether the kick-push leg reads as pushing off dirt
  // rather than pavement is unverified — the usual caveat every round like this carries.
  { const rideKid = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true }), hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    game.npcs.push(new Scooterer(game, rideKid, makeScooter(r.pick([0x5ac8e0, 0xe67e3c, 0x8a5acf, 0xa8ff9a])), { a: [22, 10], b: [30, 10], speed: 2.1, t0: r() * 10,
      cries: ["Three good kicks and you're coasting — same in the woods as anywhere else.", "Mind your tail, puss — these wheels don't know dirt from pavement.", "Furthest I've gone without a wobble: past the notice tree and back, twice."] })); }

  // the Neighborhood, Robot City, Victorian, Candy Land, Sunny Shore and Frosty Peak all have a kid
  // chalking a row of hopscotch squares by now (`Kneeler` + six colour-coded `G.plane` decals) —
  // Whisper Woods was the last of the seven without one. A girl now kneels on the forest floor deep in
  // the south of these woods, chalking six squares straight onto the packed earth, not far from the
  // jump rope kid's own clearing. Built with plain `makeHuman` rather than a local `kid()` wardrobe
  // helper (unlike Frosty Peak's own version), since nothing else in these woods dresses its children
  // against the cold. Like Sunny Shore's and Frosty Peak's own versions, each decal square asks
  // `P.ground0()` for its own height instead of sharing one flat `y`, since the forest floor rolls
  // gently underfoot here too — `Kneeler` already asks `ground0()` for its own rig regardless of
  // world, so that part needed no change. A headless probe (the same stub-three harness `test/run.mjs`
  // uses) built the real Whisper Woods (`game.travel(6, 'from-hub')`), sampled every NPC's and the
  // squirrel's own position every quarter second over 30 simulated seconds (so no wandering deer, fox
  // or flying fairy mid-leash could slip past unnoticed), then swept a 2 m grid of the open floor
  // (radius <= 50, short of the radius (58) where forestRegion's own fill takes over) against both
  // those samples and every physics box: the six-square run from (26, -42) to (28.9, -42) came back
  // clear by 4.17-7.09 m of the nearest box and 14.94-17.94 m of the nearest other soul, with ground
  // height varying only 0.06 m across the whole footprint. Placed last, after every other draw this
  // build makes from its own local `r`, so this one extra gender pick disturbs nothing built earlier.
  { const gz = -42, kx = 25.1, kz = -42, squares = [];
    const squareColors = [0xffb3c6, 0xbde0fe, 0xfff3b0, 0xb9fbc0, 0xcdb4db, 0xffc8dd];
    for (let i = 0; i < 6; i++) { const gx = 26 + i * 0.58; squares.push([gx, gz]);
      mesh(G.plane(0.48, 0.48), mat(squareColors[i], { roughness: 0.95, transparent: true, opacity: 0.85 }), { x: gx, y: P.ground0(gx, gz) + 0.018, z: gz, rx: -PI / 2, shadow: 'none', parent: W }); }
    const chalker = makeHuman({ ...randomPerson(r, { female: true, child: true }), hairStyle: 'braids', hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(chalker.group);
    const chalk = group(0, 0.02, 0.09, chalker.hands[0]); chalk.rotation.x = -0.5;
    mesh(G.cyl(0.014, 0.014, 0.09, 6), mat(0xf7f3ec, { roughness: 0.9 }), { y: 0.045, parent: chalk });
    game.npcs.push(new Kneeler(game, chalker, { x: kx, z: kz, ry: atan2(squares[0][0] - kx, squares[0][1] - kz),
      cries: ['Six squares, dry before the dew comes back.', 'Careful, puss — mind the chalk lines!', "Quietest spot in the whole wood for it."] }));
    hopscotchSquares = squares; }

  // Rounds 1331-1335 gave the Neighborhood's, Candy Land's, Robot City's, Victorian's and Sunny Shore's
  // own hopscotch chalkers a first watcher, sixth and last of the hopscotch-watcher set started in
  // round 1331 — Whisper Woods' own girl (kneeling deep in the south of these woods, built a little
  // further up) was the only one of the seven still solo. **A passer-by now stands a few steps
  // south-east of her six squares, watching the chalk go down.**
  //
  // Plain `Wanderer` (55-npcs.js), the same class every watcher in this set already uses — it calls
  // `greetable()` on its own, so no extra wiring was needed, and it carries no physics box of its own.
  // Built with plain `makeHuman()` (this wood's own chalker uses the same, rather than a local wardrobe
  // helper) and every one of `Wanderer`'s own shared-`rnd()` draws (`phase`/`timer`/`t`/`cryT`) pinned
  // explicitly, the same defensive habit the other five watchers in this set already settled on, since
  // `test/run.mjs` runs every world through one unbroken process and a shift to that shared sequence
  // here could otherwise nudge a later world's own timing-sensitive numbers.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses, since
  // there's no browser here to look at it) built the real Whisper Woods (`game.load(6, 'from-prev')`,
  // 3600 simulated frames so every wandering deer, fox, fairy and child had settled, then 600 more
  // sampling every NPC's own position every 5th frame) swept the open forest floor south-east of the six
  // squares against all 748 of this wood's own physics boxes (knee-to-head band only) and every sampled
  // NPC position: (29.1, -44.3) came back clear by 7.83 m of the nearest box and 4.61 m of the nearest
  // other soul (the chalker herself), 2.31 m south-east of the nearest square, at radius 53.0 from the
  // origin — well short of the radius (58) where forestRegion's own procedural fill takes over.
  //
  // Built right after the chalker herself, before the marbles ring further down, so this one extra
  // gender-and-age draw lands right where the chalker's own draw just left the wood's shared `r`
  // sequence, disturbing nothing built earlier.
  { const wwx = 29.1, wwz = -44.3;
    const watcher = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: false }), hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(watcher.group);
    game.npcs.push(new Wanderer(game, watcher, { x: wwx, z: wwz, angle: atan2(25.1 - wwx, -42 - wwz), speed: 0.3, leash: 0.5, idle: [1e9, 1e9], phase: 0, timer: 1e9, t: 0, cryT: 1e9 })); }

  // Robot City, the Neighborhood, Victorian, Candy Land, Sunny Shore and Frosty Peak all have a marbles
  // ring by now — the oldest pavement game of all — and Whisper Woods was the last of the seven left
  // without one. A child now kneels on the forest floor east of the stepping-stone path, flicking
  // marbles at a ring chalked straight onto the packed earth. Same `Kneeler` pairing every other
  // world's version already uses, no new controller, and the terrain-aware `P.ground0()` lookup (like
  // Sunny Shore's and Frosty Peak's own versions) for every mesh here, since the forest floor rolls
  // gently underfoot too. A headless probe (the same stub-three harness `test/run.mjs` uses) built the
  // real Whisper Woods (`game.travel(6, 'from-hub')`), sampled every NPC's and the squirrel's own
  // position every tenth of a second over 30 simulated seconds (so no wandering deer, fox or flying
  // fairy mid-leash could slip past unnoticed), then swept a 1 m grid of the open floor (radius <= 55,
  // short of the radius (58) where forestRegion's own fill takes over) against both those samples and
  // every physics box: (-8, 39) came back clear by 8.53 m of the nearest box and 9.60 m of the nearest
  // other soul, at radius 39.8 from the origin — well off to the side of the stepping-stone path and
  // short of the tree ring that starts at 40 — with ground height varying only 0.06 m across the whole
  // footprint. Placed last, after every other draw this build makes from its own local `r`, so this
  // one extra gender pick disturbs nothing built earlier in the wood.
  { const mcx = -8, mcz = 39, mkx = mcx - 0.9, mkz = mcz, mry = atan2(mcx - mkx, mcz - mkz);
    mesh(G.torus(0.5, 0.025, 6, 24), mat(0xf7f3ec, { roughness: 0.95, transparent: true, opacity: 0.85 }), { x: mcx, y: P.ground0(mcx, mcz) + 0.02, z: mcz, rx: -PI / 2, shadow: 'none', parent: W });
    const marbleColors = [0xff6fb5, 0x7fe0ff, 0xffd54a, 0xb9fbc0, 0x8a5acf];
    const marblePos = [[-0.22, 0.12], [0.18, -0.16], [0.02, 0.26], [-0.3, -0.1], [0.3, 0.05]];
    for (let i = 0; i < marblePos.length; i++) { const px = mcx + marblePos[i][0], pz = mcz + marblePos[i][1]; mesh(G.sphere(0.035, 8, 6), mat(marbleColors[i], { roughness: 0.2 }), { x: px, y: P.ground0(px, pz) + 0.035, z: pz, shadow: 'none', parent: W }); }
    mesh(G.sphere(0.035, 8, 6), mat(0xffd54a, { roughness: 0.2 }), { x: mkx + 0.35, y: P.ground0(mkx + 0.35, mkz) + 0.035, z: mkz, shadow: 'none', parent: W });   // the shooter, paused mid-flick just outside the ring
    const marbleKid = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true }), hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(marbleKid.group);
    game.npcs.push(new Kneeler(game, marbleKid, { x: mkx, z: mkz, ry: mry,
      cries: ["Watch close — I never miss.", "Careful, puss — don't swallow one of these.", "Won every single one, fair and square."] })); }

  // Robot City's archive-bot, Victorian's night watchman, Candy Land's jack-in-the-box and Sunny Shore's
  // treasure chest all react to the cat on their own, no `E` needed — but Whisper Woods, the one world
  // built entirely around fairies, never got a version of its own. A giant flower now stands closed in a
  // south-west clearing, its five petals folded shut around a sleeping fairy, until the cat wanders
  // within 6 m: the petals peel open on their own stems and the fairy rises into view, blinking awake
  // and fluttering in place, before the petals fold shut over her again once the cat wanders off.
  // A headless probe (the same stub-three harness `test/run.mjs` uses) built the real Whisper Woods
  // (`game.travel(6, 'from-hub')`), sampled every NPC's and the squirrel's own position every quarter
  // second over 30 simulated seconds (so no wandering deer, fox or flying fairy mid-leash could slip
  // past unnoticed), then swept a 1 m grid of the open floor (radius 14-46, short of the radius (58)
  // where forestRegion's own fill takes over) against both those samples and every one of the wood's 298
  // physics boxes: (-9, -42) came back clear by 15.2 m of the nearest box and 15.3 m of the nearest other
  // soul, with the ground flat (y=0) across the whole footprint. No new SFX: the bloom reuses
  // `SFX.twinkle()`, already heard at the fairy ring and the glowing pond.
  { const flx = -9, flz = -42, fly0 = P.ground0(flx, flz);
    boxT(game, flx, flz, 0.22, 1.3, 0.22, { cam: false });
    const stem = group(flx, fly0, flz, W);
    const stemM = mat(0x3a6b3a, { roughness: 0.85 });
    mesh(G.cyl(0.045, 0.07, 1.3, 7), stemM, { y: 0.65, parent: stem });
    mesh(G.earCone(0.14, 0.4), stemM, { x: 0.1, y: 0.75, ry: 0.6, rz: -1.1, parent: stem });
    mesh(G.earCone(0.12, 0.34), stemM, { x: -0.08, y: 0.42, ry: -0.8, rz: 1.1, parent: stem });
    const bud = group(0, 1.3, 0, stem);
    mesh(G.sphere(0.11, 10, 8), mat(0x4a7a3a, { roughness: 0.8 }), { sy: 0.75, parent: bud });   // the calyx
    const petalM = mat(0xe8a8ff, { roughness: 0.55, side: THREE.DoubleSide });
    const petals = [];
    for (let i = 0; i < 5; i++) { const ang = i / 5 * TAU;
      const hinge = group(sin(ang) * 0.07, 0.05, cos(ang) * 0.07, bud); hinge.rotation.y = ang;
      mesh(G.earCone(0.09, 0.3), petalM, { y: 0.15, parent: hinge });
      petals.push(hinge); }
    const fairy = makeFairy(0xffe0f5); const nest = group(0, 0.02, 0, bud); nest.add(fairy.group); fairy.group.scale.setScalar(0.85);
    pointLight(0xe8a8ff, 2, 3, 0, 0.25, 0, bud);
    let flOpen = 0, flNear = false;
    const flowerLines = ['🧚 "Five more minutes... oh, fine, I am up."', '🧚 "Oh! A visitor. Nobody ever finds this flower."', '🧚 "Mind the pollen, puss — it is for sneezing, not sleeping. I checked."'];
    bud.userData.update = (dt, t) => {
      const c = game.cat.group.position, isNear = dist2(c.x, c.z, flx, flz) < 36;
      flOpen = damp(flOpen, isNear ? 1 : 0, 5, dt);
      for (const h of petals) h.rotation.x = flOpen * 1.3;
      nest.position.y = 0.02 + flOpen * 0.16;
      fairy.animate(0, false, dt, t);
      if (isNear && !flNear) { flNear = true; SFX.twinkle(); game.toast(rnd.pick(flowerLines)); game.fx.emit(flx, fly0 + 1.5, flz, { count: 14, colors: [0xe8a8ff, 0xffe0f5, 0xa8ff9a], speed: 1.0, up: 1.2, life: 0.9, gravity: 1.4 }); }
      if (!isNear) flNear = false;
    };
    U.push(bud.userData.update); }

  // this wood's own ambient particles (`game.fx.setAmbient` below, in the same warm green-gold as a
  // firefly) drift over the whole floor already, but nobody had ever given a soul a reason to chase
  // them. A child now wanders a small clearing south of the frog pond, jam jar held up overhead, three
  // tiny glowing motes circling inside it. A headless probe (the same stub-three harness `test/run.mjs`
  // uses) built the real Whisper Woods (`game.travel(6, 'from-hub')`), sampled every NPC's and the
  // squirrel's own position every frame over 30 simulated seconds (so no wandering deer, fox or flying
  // fairy mid-leash could slip past unnoticed), then checked this spot against every one of the wood's
  // physics boxes: (18, -30) came back clear by 11.6 m of the nearest box (the south rock at (8, -38))
  // and 14.0 m of the nearest other soul (the tracking deer's own leash circle centred on (-10, -30)),
  // at radius 35 from the origin, well short of the radius (58) where forestRegion's own fill takes
  // over. No new controller: a plain `Wanderer` on a short 4 m leash, the same pairing the deer and fox
  // above already use; the jar's glass is `transparent` and its three motes use `glowMat`, so both skip
  // `bakeRig()` on their own, same as every other glowing or see-through held prop in this file. The
  // motes' own circling and the jar light's own pulse run on the world clock `t` alone, never this
  // world's own seeded `r`, so neither can shift any later wardrobe or layout pick in this build.
  { const fx = 18, fz = -30;
    const catcher = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true }), hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(catcher.group);
    const jar = group(0, 0.26, 0.09, catcher.hands[1]); jar.rotation.x = -0.7;
    const glassM = mat(0xcfe8ff, { roughness: 0.15, transparent: true, opacity: 0.35 });
    mesh(G.cyl(0.07, 0.07, 0.14, 10), glassM, { parent: jar });
    mesh(G.cyl(0.075, 0.075, 0.02, 10), mat(0x8a6a3a, { roughness: 0.8 }), { y: 0.08, parent: jar });   // the lid
    const moteColors = [0xd4ff6a, 0xfff3a0, 0xd4ff6a];
    const motes = moteColors.map((c) => mesh(G.sphere(0.012, 6, 5), glowMat(c, 2), { parent: jar, shadow: 'none' }));
    const jarLight = pointLight(0xd4ff6a, 1.2, 3, 0, 0, 0, jar);
    let mt = r() * TAU;
    U.push((dt, t) => {
      mt += dt * 2.2;
      for (let i = 0; i < motes.length; i++) { const a = mt + i * 2.1; motes[i].position.set(cos(a) * 0.035, sin(a * 1.3) * 0.03, sin(a) * 0.035); }
      jarLight.intensity = 1.0 + sin(t * 6) * 0.4;
    });
    game.npcs.push(new Wanderer(game, catcher, { x: fx, z: fz, speed: 0.7, leash: 4, height: 1.4, idle: [1.5, 4], walk: [1, 3], cryIcon: '🫙',
      cries: ["Three in the jar already - getting faster at this.", "Careful, puss, don't tip it — they're friendly once they're in.", 'Mum says to let them go before bed. I always do. Eventually.'] })); }

  // the Neighborhood, Candy Land, Sunny Shore and Frosty Peak all have a trampoline bouncing a kid by
  // now — Whisper Woods was the last of the seven left without one. A moss-green trampoline now bounces
  // a kid just past the outer tree ring, in the thin band of open ground between where the ring's own
  // 40 trees stop (radius <= 54) and where `forestRegion`'s own automatic fill of the outer country
  // takes over (radius 58). Same `makeTrampoline` prop and `Bouncer` controller the other four worlds
  // already use, just restriped, with the terrain-aware `placeT`/`boxT` helpers in place of flat
  // `place()`/`P.addBox()`, since the forest floor rolls gently underfoot out here too. Placed last of
  // every person this build adds, after the firefly jar catcher, so it draws from the very tail of this
  // world's own local `r` sequence and disturbs nothing built earlier in the wood.
  // A headless probe (the stub-three harness `test/run.mjs` itself uses, driven by hand with
  // `game.load(6, 'from-hub')` then `game.step(dt)` run for 300 simulated seconds so every deer, fox,
  // hare, fairy and wandering child actually moved) sampled every NPC's and the squirrel's own position
  // every quarter second, then swept a 2 m grid of the open floor (radius 15-55, short of the radius
  // (58) where forestRegion's own fill takes over) against both those samples and all 751 of the wood's
  // physics boxes: (54, 7) came back clear by 9.7 m of the nearest box and well past 20 m of the nearest
  // other soul, with ground height rising gently (0.83 m) this far out.
  { const tx = 54, tz = 7;
    const tramp = makeTrampoline({ color: 0x4caf6a }); placeT(game, U, tramp, tx, tz, 0);
    boxT(game, tx, tz, 1.1, 0.42, 1.1, { cam: false });
    const bounceKid = makeHuman({ ...randomPerson(r, { child: true, female: r.chance(0.5) }), hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(bounceKid.group);
    game.npcs.push(new Bouncer(game, bounceKid, tramp, { x: tx, z: tz, ry: PI, height: 0.68, cycle: 1.05 }));
    const bounceLines = ["Higher than the treehouse roof, nearly!", "Careful, puss — mind the springs, they're damp with dew.", "The fairies won't try it. Too much bounce for their wings."];
    let bounceCryT = r.range(3, 7);
    U.push((dt) => { bounceCryT -= dt; if (bounceCryT <= 0) { bounceCryT = r.range(8, 14); const c = game.cat.group.position; if (dist2(tx, tz, c.x, c.z) < 400) { game.toast('🤸 "' + r.pick(bounceLines) + '"', 2400); SFX.talk(); } } }); }
  // The Neighborhood, Candy Land, Robot City, Victorian, Sunny Shore and Frosty Peak have all given
  // their own trampoline a watcher by now (rounds 1410-1415, the last four with a line or two of
  // her own) — Whisper Woods' own, bouncing its kid since this series opened, was the only one left
  // without one. **A forest-dweller now stands south of it, taking in the bounce — and, following
  // rounds 1412-1415's lead, she has a line or two of her own**, called out now and then whenever
  // the cat is close enough to hear.
  //
  // No new class: the same `Wanderer` (`55-npcs.js`) every watcher in this series already uses,
  // which calls `greetable()` itself, so no extra wiring was needed. Same finding every round in
  // this series has made: `makeTrampoline` (`60-props.js`) is a round steel rim with no long axis
  // of its own, so the bounce kid reads the same from any angle around it. Whisper Woods carries no
  // dupe-shirt rule of its own (the Neighborhood's test is the only one of the seven that enforces
  // one), so the shirt colour just went with this wood's own earthy palette, same as every other
  // adult wardrobe this file builds.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(6, 'from-hub')` directly rather than `game.travel()` — the
  // travel fade sits behind a real `setTimeout` that never fires under simulated frames alone —
  // then 3600 simulated frames so the deer, foxes, hares, fairies and bounce kid had all settled,
  // then 600 more sampling every NPC's own rig position every 10th frame) swept a 0.5 m 2D grid
  // 3-14 m out from the trampoline (54, 7) against all 716 of this wood's own body-height physics
  // boxes, all 227 `game.zones` rectangles and every other soul sampled over that stretch, staying
  // short of the radius (58) where `forestRegion()`'s own procedural fill takes over: (53.5, -3.5)
  // came back clearest — south of the trampoline, about 10.5 m out and 53.6 m from the world's own
  // origin — 7.3 m from the nearest box, 7.7 m from the nearest zone rectangle and 8.5 m from the
  // nearest other soul.
  { const trX = 54, trZ = 7, twx = 53.5, twz = -3.5;
    const trWard = makeWardrobe(r, { shirts: [0x7a5a2a, 0x3a6a4a, 0x8a4a3a], pants: [0x3a3a2a, 0x2a2a2a], shoes: [0x3a2818] });
    const trWatcher = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3), wardrobe: trWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: r.chance(0.3) });
    W.add(trWatcher.group);
    const trWatcherCries = ["Higher than the treehouse roof, she keeps saying — and she means it.", "Mind she doesn't bounce clean into the ferns.", "Wish I had the knees for that, out here."];
    game.npcs.push(new Wanderer(game, trWatcher, { x: twx, z: twz, angle: atan2(trX - twx, trZ - twz), speed: 0.2, leash: 0.5, idle: [1e9, 1e9], phase: 0, timer: 1e9, t: 0, cries: trWatcherCries, cryT: r.range(4, 9) })); }

  // Sunny Shore, Victorian, Frosty Peak and Robot City all blow or brush at something that drifts and
  // fades by now — these woods, the one world actually built around fairies and wishes (the fairy ring
  // above already grants three), never got one of their own. A child now stands in a clearing north-east
  // of the trampoline holding a dandelion up to blow: three seeds lift off the puff and drift upward on
  // the breeze before fading into a soft green-gold sparkle, the same `SFX.twinkle()` and palette the
  // fairy ring's own wish already uses, so this reads as a small wish of its own rather than a copy of
  // the beach's soap bubbles. No new controller: a plain `Charger`, the same pairing every other standing
  // figure in this file already uses. The dandelion sits in `hands[1]` — the resting hand every other
  // held prop here already keeps steady, never the one `makeHuman`'s own idle gestures swing — so its
  // world position only needs reading once, right after `Charger` fixes the rig's own position and
  // rotation; the seeds themselves ride the world clock `t` off three fixed phases, never this world's
  // own seeded `r`, so nothing later shifts.
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses) built the real Whisper
  // Woods (`game.travel(6, 'from-hub')`), sampled every NPC's and the squirrel's own position every
  // quarter second over 300 simulated seconds (so the wandering deer, fox, hares and the jam-jar child
  // all actually moved), then swept a 2 m grid of the open floor (radius 15-56, short of the radius (58)
  // where forestRegion's own fill takes over, and clear of every hand-placed landmark by 8 m or more)
  // against both those samples and all 707 of the wood's physics boxes: (40, 38) came back clear by
  // 10.0 m of the nearest box and 11.7 m of the nearest other soul.
  { const ddx = 40, ddz = 38, ddry = atan2(-ddx, -ddz);
    const blower = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true }), hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(blower.group);
    const stem = group(0.02, 0, 0.08, blower.hands[1]); stem.rotation.set(-0.5, 0, 0.25);
    const stemM = mat(0x5a8a4a, { roughness: 0.8 });
    mesh(G.cyl(0.008, 0.01, 0.22, 6), stemM, { y: 0.11, parent: stem });
    const puff = group(0, 0.24, 0, stem);
    const puffM = mat(0xf2efe6, { roughness: 0.9, transparent: true, opacity: 0.85 });
    for (let i = 0; i < 9; i++) { const a = r() * TAU, el = r() * PI, rr = 0.045;
      mesh(G.sphere(0.012, 5, 4), puffM, { x: sin(el) * cos(a) * rr, y: cos(el) * rr, z: sin(el) * sin(a) * rr, shadow: 'none', parent: puff }); }
    game.npcs.push(new Charger(game, blower, { x: ddx, z: ddz, ry: ddry, cryIcon: '🌼',
      cries: ['Make a wish, puss.', "Careful — don't sneeze on it, you'll ruin the count.", 'One for every secret, they say.'] }));
    const tip = V3(); puff.getWorldPosition(tip);
    const seedM = mat(0xf7f3ec, { roughness: 0.95, transparent: true, opacity: 0.9 });
    const seeds = [0, 1, 2].map((i) => ({ m: mesh(G.sphere(0.02, 6, 5), seedM, { shadow: 'none', parent: W }), ph: i * 1.4, popped: -1 }));
    const cyc = 3.6;
    U.push((dt, t) => {
      for (const s of seeds) {
        const k = ((t + s.ph) % cyc) / cyc;
        if (k < 0.95) {
          s.m.visible = true;
          s.m.position.set(tip.x + sin(t * 0.7 + s.ph) * 0.3 * k, tip.y + k * 1.8, tip.z + cos(t * 0.5 + s.ph) * 0.22 * k);
          s.m.scale.setScalar(1 - k * 0.6);
        } else {
          s.m.visible = false;
          const cycleNo = floor((t + s.ph) / cyc);
          if (cycleNo !== s.popped) { s.popped = cycleNo;
            const c = game.cat.group.position;
            if (dist2(tip.x, tip.z, c.x, c.z) < 400) { SFX.twinkle(); game.fx.emit(s.m.position.x, s.m.position.y, s.m.position.z, { count: 3, colors: [0xf7f3ec, 0xa8ff9a, 0xffe27a], speed: 0.4, up: 0.5, life: 0.5, gravity: 1.2 }); }
          }
        }
      }
    }); }

  // every other world's children have worked through yo-yos, hula hoops, jump ropes and hopscotch by
  // now (the yo-yo kid above is Whisper Woods' own) — but no world yet had the oldest toy of them all,
  // a spinning top. A child kneels on the open ground east of the jogger's own patch, pull-string just
  // yanked free, watching it go. The top itself is a standalone prop rather than anything held — once
  // launched, a real top rides the ground, not a hand — spinning fast on the world clock `t` alone with
  // a slow circular wobble, same as a real one losing its balance, so it draws nothing from this
  // world's own seeded `r` and can't shift any later mushroom hue or butterfly colour pick.
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses) built the real Whisper
  // Woods (`game.travel(6, 'from-hub')`), sampled every NPC's and the squirrel's own position every
  // frame over 300 simulated seconds (so no wandering deer, fox or flying fairy mid-leash could slip
  // past unnoticed), then swept a 2 m grid of the open floor (radius 15-50, short of the radius (58)
  // where forestRegion's own fill takes over) against both those samples and every one of the wood's
  // 678 physics boxes: (35, 17) came back clear by 6.1 m of the nearest box and 9.0 m of the nearest
  // other soul (the jogger, pausing for breath 9.5 m off).
  { const tx = 35, tz = 17, topY = P.ground0(tx, tz);
    const top = group(tx, topY, tz, W);
    const bodyM = mat(0xff6fb5, { roughness: 0.5 }), rimM = mat(0xffd54a, { roughness: 0.4 }), pegM = mat(0x5a3a28, { roughness: 0.8 });
    mesh(G.cone(0.17, 0.3, 12), bodyM, { y: 0.15, rx: PI, parent: top });
    noInk(mesh(G.torus(0.17, 0.022, 6, 16), rimM, { y: 0.3, rx: PI / 2, shadow: 'none', parent: top }));
    mesh(G.cyl(0.035, 0.035, 0.12, 8), pegM, { y: 0.36, parent: top });
    for (let i = 0; i < 3; i++) { const a = i * TAU / 3; mesh(G.sphere(0.022, 6, 5), rimM, { x: cos(a) * 0.095, y: 0.16, z: sin(a) * 0.095, shadow: 'none', parent: top }); }
    boxT(game, tx, tz, 0.4, 0.42, 0.4, { cam: false });
    top.userData.update = (dt, t) => { top.rotation.y += dt * 16; top.rotation.x = sin(t * 2.3) * 0.06; top.rotation.z = cos(t * 2.3) * 0.06; };
    U.push(top.userData.update);
    const kx = tx - 0.85, kz = tz + 0.25, kry = atan2(tx - kx, tz - kz);
    const spinner = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true }), hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(spinner.group);
    const cord = group(0, 0.02, 0.08, spinner.hands[0]); cord.rotation.x = -0.4;
    noInk(mesh(G.cyl(0.006, 0.006, 0.16, 5), mat(0xd9c9a8, { roughness: 0.9 }), { y: 0.08, rz: 0.6, parent: cord }));
    game.npcs.push(new Kneeler(game, spinner, { x: kx, z: kz, ry: kry, cryIcon: '🌀',
      cries: ['Fastest spinner in the whole wood, this one.', "Careful, puss — swat it and it'll roll clean into the ferns.", "Wound it myself. Bit wobbly, but it holds."] })); }

  // Victorian, Sunny Shore, Frosty Peak, Candy Land and the Neighborhood all have someone bent under a
  // dark cloth by now — Whisper Woods, with its deer, foxes and fairy rings, never got its own. A
  // photographer sets up an old box camera on the open forest floor south-west of the clearing, framing
  // the deer glade and the mushroom ring beyond. Same `Photographer` controller and `makeOldCamera()`
  // tripod every earlier world's photographer already uses, just woodland colours (moss and bark) in
  // place of a flatcap-and-coat, a sunhat or a beanie.
  // A headless probe (a scratch script built on the same stub-three harness `test/run.mjs` itself uses,
  // since there's no browser here to look at it) walked the real Whisper Woods through the suite's own
  // hub route (`game.travel(6, 'from-hub')`), sampled every NPC's and the squirrel's own position every
  // quarter second over 300 simulated seconds — long enough for every deer, fox, hare and frog to clear
  // any one spot several times over — then swept a 1 m grid of the open forest floor (radius 15-50,
  // short of the radius (58) where forestRegion's own fill takes over) against both those samples and
  // all 722 of the wood's physics boxes: (-16, -36) came back clear by 7.9 m of the nearest box and
  // 8.1 m of the nearest other soul (one of the wandering deer, on its own long leash). Placed last of
  // every person this build adds, after the spinning-top child, so it draws from the very tail of this
  // world's own local `r()` sequence.
  { const px = -16, pz = -36, pry = atan2(0 - px, 0 - pz);   // facing back toward the clearing and the big mushroom ring
    const camWard = makeWardrobe(r, { shirts: [0x4a5a3a, 0x5a4a3a, 0x3a4a4a], pants: [0x3a3a2a, 0x2a2a2a], shoes: [0x2a2018] });
    const snapper = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3), wardrobe: camWard }),
      hat: 'flatcap', hatColor: 0x3a3a2a, jacket: 0x3a4a2e, glasses: r.chance(0.3) });
    W.add(snapper.group);
    const camera = makeOldCamera();
    game.npcs.push(new Photographer(game, snapper, camera, { x: px, z: pz, ry: pry, cryIcon: '📷',
      cries: ['Deer glade and the mushroom ring, both in one plate.', "Careful, puss — it's only flash powder, not fire.", "Hold still now — well, you won't, but the deer might."] })); }
  // `makeOldCamera()` (60-props.js) has built its lens facing "the subject" since the round it was
  // written, and rounds 1346-1351 already gave the Neighborhood, Victorian, Candy Land, Robot City,
  // Sunny Shore and Frosty Peak's own photographers somebody standing where their lens points —
  // Whisper Woods' own photographer above, set up to frame the deer glade and mushroom ring, was the
  // last one still aimed at empty forest floor. A forager now stands a step past the camera, back
  // toward the photographer, holding the pose she keeps being asked for. *"Hold still, they said. I
  // have held still for ten whole minutes now."* *"Careful, puss — don't spoil the shot, she has only
  // the one plate left."* *"Best side forward. Every single time, without fail."* Saying hello to her
  // is the usual kind of friend, Whisper Woods' own count rising by one.
  //
  // No new class: `makeHuman()`/`randomPerson()` (55-npcs.js) build the rig and `Wanderer` (55-npcs.js)
  // gives her the same frozen "stand and watch" shape every subject in this set uses — `idle: [1e9,
  // 1e9]` plus every one of `Wanderer`'s own construction-time draws (`phase`, `timer`, `t`, `cryT`)
  // fixed rather than pulled from `rnd()`, and `blinkT0`/`idleT0`/`sway0` fixed straight in the
  // `makeHuman()` call so she holds still instead of fidgeting. `angle` points her back at the
  // photographer rather than a constant, so she reads as posing for him and not loitering. A
  // berry-purple shirt (0x8a3a6a, not spoken for by the moss-and-bark wardrobes drawn a few lines
  // above) keeps her visually distinct; Whisper Woods runs no shared-shirt check the way the
  // Neighborhood does.
  //
  // A headless probe (a scratch script built on the same stub-three harness `test/run.mjs` itself
  // uses, since there's no browser here to look at it) built the real wood (`game.start('new')`,
  // `game.travel(6, 'from-hub')`, then 1800 simulated frames so every deer, fox, hare and frog had
  // settled), placed her 2.4 m out from the photographer along the exact line his own camera already
  // faces (back toward the clearing), against every one of the wood's own physics boxes in the
  // knee-to-head band and every other soul: clear of both by a comfortable margin, well short of the
  // draughts table (42,-27), the spinning-top child (35,17) and the beehive (-43,2), and inside the
  // same open forest-floor band (radius 15-50) the photographer's own placement already swept.
  //
  // Built right after the photographer, before the draughts table below, for the usual reason:
  // `makeHuman()`/`randomPerson()` both draw off this world's own shared `r()` sequence unconditionally.
  { const subPX = -16, subPZ = -36, subPRY = atan2(0 - subPX, 0 - subPZ);
    const subX = subPX + 2.4 * sin(subPRY), subZ = subPZ + 2.4 * cos(subPRY);
    const subject = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3) }),
      shirt: 0x8a3a6a, hat: null, jacket: null, scarf: null, bag: null, backpack: null, glasses: false,
      blinkT0: 1e6, idleT0: 1e6, sway0: 0 });
    W.add(subject.group);
    game.npcs.push(new Wanderer(game, subject, { x: subX, z: subZ, angle: atan2(subPX - subX, subPZ - subZ), speed: 0.2, leash: 0.5, idle: [1e9, 1e9], phase: 0, timer: 1e9, t: 0, cryT: 6,
      cries: ["Hold still, they said. I have held still for ten whole minutes now.", "Careful, puss — don't spoil the shot, she has only the one plate left.", 'Best side forward. Every single time, without fail.'] })); }

  // Victorian's two retired gents have had a draughts board between them since round 354, Robot City's
  // own checkers drum since round 384 and Frosty Peak's card table since round 397 — but no world yet
  // had a game that used what was actually lying on the ground around it. Two foresters now sit on sawn
  // log rounds either side of a low table in a clearing east of the photographer's own spot, a draughts
  // board between them — counters replaced with a scatter of real acorns and chestnuts instead of the
  // usual painted discs. No new controller: both are a plain `Sitter`, the same pairing the whittler and
  // knitter already use on their own stumps, just seated on a smaller sawn log round (built inline here,
  // bark-sided like `makeStump()` but a third its height, matching the exact proportions the Victorian
  // draughts table's `makeIceStool()` seats and Frosty Peak's card table already use) rather than a full
  // stump, with the terrain-aware `placeT`/`boxT` helpers in place of the flat-floor town's
  // `place()`/`P.addBox()`, since the forest floor rolls gently underfoot out here too.
  // A headless probe (a scratch script built on the same stub-three harness `test/run.mjs` itself uses,
  // since there's no browser here to look at it) walked the real Whisper Woods through the suite's own
  // hub route (`game.travel(6, 'from-hub')`), sampled every NPC's and the squirrel's own position every
  // quarter second over 300 simulated seconds — long enough for every deer, fox, hare and frog to clear
  // any one spot several times over — then swept a 1 m grid of the open forest floor (radius 15-50,
  // short of the radius (58) where forestRegion's own fill takes over, and clear of every hand-placed
  // landmark by 5 m or more) against both those samples and all 295 of the wood's physics boxes:
  // (42, -27) came back clear by 11.5 m of the nearest box and 19.0 m of the nearest other soul (one of
  // the wandering deer, on its own long leash), with the ground flat (y=0) across the whole footprint.
  // Placed last of every person this build adds, after the photographer, so it draws from the very tail
  // of this world's own local `r()` sequence.
  { const tx = 42, tz = -27, topY = 0.72, boardW = 0.64, sq2 = boardW / 8;
    const seatAx = tx - 0.72, seatAz = tz, seatBx = tx + 0.72, seatBz = tz;
    const ryA = atan2(seatBx - seatAx, seatBz - seatAz), ryB = atan2(seatAx - seatBx, seatAz - seatBz);
    const ty0 = P.ground0(tx, tz);
    const bark = mat(0x5b3d24, { roughness: 1, map: TEX.bark() });
    const table = group(tx, ty0, tz, W);
    mesh(G.box(boardW, 0.03, boardW), bark, { y: topY, parent: table });
    const lightSq = mat(0xcdbb8e, { roughness: 0.9 }), darkSq = mat(0x3f2a1a, { roughness: 0.9 });
    for (let gx = 0; gx < 8; gx++) for (let gz = 0; gz < 8; gz++) {
      mesh(G.box(sq2 * 0.97, 0.01, sq2 * 0.97), (gx + gz) % 2 ? darkSq : lightSq,
        { x: -boardW / 2 + sq2 * (gx + 0.5), y: topY + 0.021, z: -boardW / 2 + sq2 * (gz + 0.5), parent: table }); }
    for (const [lx, lz] of [[-0.27, -0.27], [0.27, -0.27], [-0.27, 0.27], [0.27, 0.27]]) mesh(G.cyl(0.025, 0.03, topY, 8), bark, { x: lx, y: topY / 2, z: lz, parent: table });
    // acorns and chestnuts standing in for draughts men, a scatter mid-game, dark squares only
    const chestnutM = mat(0x3a2418, { roughness: 0.3 }), acornBodyM = mat(0xcfa15a, { roughness: 0.6 }), acornCapM = mat(0x5a3a20, { roughness: 0.8 });
    const pieceY = topY + 0.036;
    const toXZ = (gx, gz) => [-boardW / 2 + sq2 * (gx + 0.5), -boardW / 2 + sq2 * (gz + 0.5)];
    [[1, 0, 1], [3, 0, 1], [0, 1, 1], [2, 1, 1], [4, 1, 1], [1, 2, 0], [3, 4, 0], [5, 4, 0], [2, 5, 0], [6, 3, 1]].forEach(([gx, gz, isChestnut]) => {
      const [px, pz] = toXZ(gx, gz);
      if (isChestnut) mesh(G.sphere(0.04, 8, 6), chestnutM, { x: px, y: pieceY, z: pz, sy: 0.8, parent: table });
      else { const acorn = group(px, pieceY, pz, table); mesh(G.sphere(0.034, 8, 6), acornBodyM, { y: 0.006, sy: 0.9, parent: acorn }); mesh(G.cyl(0.038, 0.03, 0.026, 8), acornCapM, { y: 0.024, parent: acorn }); } });
    boxT(game, tx, tz, boardW + 0.1, topY, boardW + 0.1, { cam: false });
    const logRound = () => { const g = new THREE.Group(); mesh(G.cyl(0.26, 0.28, 0.32, 12), bark, { y: 0.16, parent: g }); mesh(G.cyl(0.25, 0.25, 0.03, 12), mat(0xd9c29a, { roughness: 1 }), { y: 0.3, shadow: 'none', parent: g }); return g; };
    placeT(game, U, logRound(), seatAx, seatAz, ryA + PI); placeT(game, U, logRound(), seatBx, seatBz, ryB + PI);
    const forestWard = makeWardrobe(r, { shirts: [0x5a6a4a, 0x6b4f3a], pants: [0x3a3a2a, 0x2e3a28], shoes: [0x3a2a1e] });
    const playerA = makeHuman({ ...randomPerson(r, { female: false, child: false, elder: true, wardrobe: forestWard }),
      hat: 'flatcap', hatColor: 0x3a3a28, jacket: 0x4a4030, scarf: null, bag: null, backpack: null, beard: true, glasses: false });
    const playerB = makeHuman({ ...randomPerson(r, { female: true, child: false, elder: true, wardrobe: forestWard }),
      hat: 'bonnet', hatColor: 0x6b4f3a, jacket: null, scarf: 0x8a6a4a, bag: null, backpack: null, glasses: true });
    W.add(playerA.group); W.add(playerB.group);
    game.npcs.push(new Sitter(game, playerA, { x: seatAx, z: seatAz, ry: ryA, seat: 0.3,
      cries: ['Best of three, same as every lunch break.', "Mind the board, puss — that's a hard-won king.", "Lost count of how many games we've played out here."] }));
    game.npcs.push(new Sitter(game, playerB, { x: seatBx, z: seatBz, ry: ryB, seat: 0.3,
      cries: ["He still can't beat me, after all these years.", "Careful, puss — don't scatter the acorns.", "One more game before the light goes."] }));
    let acornMoveT = rnd.range(6, 10);
    U.push((dt) => { acornMoveT -= dt; if (acornMoveT <= 0) { acornMoveT = rnd.range(7, 12); SFX.click(); game.fx.emit(tx, ty0 + topY + 0.1, tz, { count: 4, color: 0xcfa15a, speed: 0.3, up: 0.3, life: 0.6, gravity: 1.2, spread: 0.4 }); } }); }

  // Whisper Woods has a forager, a berry seller and a dandelion wisher living off the woods already, but
  // nobody out here had ever kept anything of their own — every world's vendor and every world's garden
  // (the Neighborhood's vegetable patch, Candy Land's gumdrop patches) has somebody tending it except this
  // one. **A beekeeper now stands beside a three-tier hive on the woods' own quiet western fringe**,
  // smoker in hand, a few real bees (`makeBee`, next to `makeButterfly` in `56-npcs-wild.js`) looping tight
  // circles just above the roof. No new standing controller: `Charger` already does nothing but hold an
  // idle pose and greet, the same job it does for Robot City's own plugged-in robots, so the keeper just
  // stands there calmly the way anyone minding a hive from a safe distance actually would. The smoker
  // itself is a held prop built the same way the chalker's chalk and the spinner's cord already are —
  // parented straight into `rig.hands[1]`, no controller change — and puffs a few pale motes from its
  // spout every several seconds, the same `game.fx.emit` trick the draughts table's own acorn-click
  // already uses, just upward and pale instead of brown and outward.
  // A headless probe (a scratch script built on the same stub-three harness `test/run.mjs` itself uses,
  // since there's no browser here to look at it) built the real Whisper Woods (`game.load(6, 'from-hub')`,
  // then `game.start('new')` so every deer, fox, hare and frog actually moved), sampled every NPC's and
  // the squirrel's own position every quarter second over 300 simulated seconds, then swept a 1 m grid of
  // the open forest floor (radius 15-50, short of the radius (58) where forestRegion's own fill takes
  // over) against both those samples and all 629 of the wood's physics boxes: (-43, 2) came back clear by
  // 8.2 m of the nearest box and 9.1 m of the nearest other soul, well clear of the photographer (-16,-36),
  // the draughts table (42,-27) and the spinning-top child. Placed last of every person this build adds,
  // after the draughts players, so it draws from the very tail of this world's own local `r()` sequence.
  { const hx = -43, hz = 2, hy0 = P.ground0(hx, hz);
    const white = mat(0xe9e4d6, { roughness: 0.85 }), trim = mat(0x6b8a5a, { roughness: 0.8 }), dark = mat(0x241e14, { roughness: 0.9 });
    const hive = group(hx, hy0, hz, W);
    for (let i = 0; i < 3; i++) mesh(G.box(0.46, 0.26, 0.4), i === 2 ? trim : white, { y: 0.1 + i * 0.27, parent: hive });
    mesh(G.box(0.52, 0.03, 0.46), dark, { y: 0.835, shadow: 'both', parent: hive });   // flat roof board
    mesh(G.cyl(0.035, 0.035, 0.05, 8), dark, { y: 0.235, z: 0.21, rx: PI / 2, shadow: 'none', parent: hive });   // entrance
    boxT(game, hx, hz, 0.3, 1.0, 0.25, { cam: false });
    let friendlyHiveBee = null, secondHiveBee = null, thirdHiveBee = null;
    for (let i = 0; i < 3; i++) { const rig = makeBee(); game.npcs.push(new Flyer(game, rig, { cx: hx, cz: hz, r: rnd.range(0.35, 0.55), h: 1.0 + rnd.range(-0.1, 0.15), speed: rnd.range(2.6, 3.6), bob: 0.12, wobble: 0.15, cw: i % 2 === 0, phase: i * 2.1 })); if (i === 0) friendlyHiveBee = rig; if (i === 1) secondHiveBee = rig; if (i === 2) thirdHiveBee = rig; }
    { const hiveBeeId = game.namedFriend('hive-bee');
      game.addInteractable({ obj: friendlyHiveBee.group, radius: 2.1, label: () => 'Say hello to the bee', onUse: () => {
        game.befriend(hiveBeeId); SFX.twinkle(); game.hearts(friendlyHiveBee.group.position.x, friendlyHiveBee.group.position.y, friendlyHiveBee.group.position.z, 3);
        game.toast('🐝 "*peels off its own tight loop just long enough to be noticed, then back round the hive*"'); } }); }
    // the hive's first two bees have answered the cat since the blocks above, but the third kept circling
    // in silence. It now answers too: same `Flyer` orbit, same `game.addInteractable` keyed straight off
    // its own group, no new mesh and no new physics box — the proximity check only compares x/z, so the
    // usual 2.1 m radius still catches the cat whichever of the hive's three answering bees it is nearer.
    { const secondHiveBeeId = game.namedFriend('hive-bee-2');
      game.addInteractable({ obj: secondHiveBee.group, radius: 2.1, label: () => 'Say hello to the bee', onUse: () => {
        game.befriend(secondHiveBeeId); SFX.twinkle(); game.hearts(secondHiveBee.group.position.x, secondHiveBee.group.position.y, secondHiveBee.group.position.z, 3);
        game.toast('🐝 "*breaks from the circle for one low pass over the keeper\'s smoker, then back round the hive*"'); } }); }
    { const thirdHiveBeeId = game.namedFriend('hive-bee-3');
      game.addInteractable({ obj: thirdHiveBee.group, radius: 2.1, label: () => 'Say hello to the bee', onUse: () => {
        game.befriend(thirdHiveBeeId); SFX.twinkle(); game.hearts(thirdHiveBee.group.position.x, thirdHiveBee.group.position.y, thirdHiveBee.group.position.z, 3);
        game.toast('🐝 "*darts out wide over the clover, then tucks back into the circling trio*"'); } }); }
    const bx = hx, bz = hz - 1.1, bry = atan2(hx - bx, hz - bz);
    const beeWard = makeWardrobe(r, { shirts: [0xece4d2], pants: [0xece4d2, 0xe3dcc8], shoes: [0x3a3226] });
    const keeper = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3), wardrobe: beeWard }),
      hat: 'sunhat', hatColor: 0xe9e4d6, jacket: 0xece4d2, glasses: false, beard: false });
    W.add(keeper.group);
    const smoker = group(0, 0.26, 0.1, keeper.hands[1]); smoker.rotation.x = -0.35;
    mesh(G.cyl(0.028, 0.032, 0.07, 10), mat(0x8a8a86, { metalness: 0.5, roughness: 0.4 }), { parent: smoker });
    const spout = mesh(G.cyl(0.011, 0.015, 0.045, 8), mat(0x6a6a66, { metalness: 0.5, roughness: 0.4 }), { y: 0.055, z: 0.025, rx: -0.3, parent: smoker });
    game.npcs.push(new Charger(game, keeper, { x: bx, z: bz, ry: bry, cryIcon: '🐝',
      cries: ['Calm smoke, calm bees. Works every time.', "Careful, puss — give the hive some room.", "Three jars of honey off this lot, last season."] }));
    let smokeT = rnd.range(5, 9);
    U.push((dt) => { smokeT -= dt; if (smokeT <= 0) { smokeT = rnd.range(7, 12); const p = V3(); spout.getWorldPosition(p); game.fx.emit(p.x, p.y, p.z, { count: 4, color: 0xe8e4da, speed: 0.15, up: 0.3, life: 1.4, gravity: -0.3, spread: 0.2 }); } }); }
  // the keeper's own cry line ("Three jars of honey off this lot, last season") never had anything to
  // point at — a low crate-table now stands a few steps past the hive, three lidded jars of honey on
  // top, a dipper leant across the front with one last drop caught on its tip. New prop
  // `makeHoneyJarStand()` (62-props-nature.js, right after `makeStump`): pure static mesh, no
  // `userData.update`, baked with the rest of this world — the only addition to the per-frame tick is
  // an amber drip particle burst on its own loop, the same ambience trick the smoker just above and
  // the chocolate fountain already use. It's a "look" prop, not a friend, so Whisper Woods' own friend
  // count is unaffected.
  // A headless probe (`game.start('new')` then `game.load(6, 'from-hub')`, 2400 simulated frames
  // sampling every NPC's and the squirrel's own position every tenth frame) swept the open floor east
  // of the hive against both those samples and all 731 of the wood's own physics boxes, staying clear
  // of every one of `game.zones`'s own keep-out rectangles: (-43, 5) came back clear by 2.88 m of the
  // nearest box (the hive's own, at (-43, 2)) and 2.32 m of the nearest wandering soul (the keeper
  // herself), close enough to read as sitting right by the hive without standing on top of it.
  { const jx = -43, jz = 5, jy0 = P.ground0(jx, jz);
    const stand = makeHoneyJarStand(); stand.position.set(jx, jy0, jz); W.add(stand);
    P.addBox(jx, 0.22, jz, 0.74, 0.44, 0.5, { cam: false });
    let dripT = rnd.range(6, 10);
    U.push((dt) => { dripT -= dt; if (dripT <= 0) { dripT = rnd.range(8, 14); game.fx.emit(jx, jy0 + 0.56, jz, { count: 2, color: 0xd9960f, speed: 0.1, up: 0.05, life: 1.0, gravity: 1.3, spread: 0.05 }); } });
    const honeyLines = ['🍯 "Three jars off this lot, just like she said — none of them opened yet."', '🐝 "Puss, that dipper has been sitting there since last season. The drop never falls."', '🍯 "Whoever set these out never came back for them. Still sealed, still full."'];
    game.addInteractable({ obj: stand, radius: 2.2, label: () => 'Look at the honey jars', onUse: () => { SFX.click(); game.toast(rnd.pick(honeyLines), 3000); } }); }

  // every creature in this glade moves with some clip or flutter — even the snail above has somewhere to
  // be, slowly — but nothing here had ever just sat and scuttled a few inches at a time. A ladybug now
  // rests on the open forest floor, antennae twitching, taking a short scuttling hop every few seconds
  // and startling a little further off whenever the cat gets close. `Hopper` already does exactly this
  // for the frogs and the fox's quarry elsewhere in these woods, just dialled down to an inch-scale hop
  // instead of a leap, so this is a build (`makeLadybug`, new, next to `makeSnail` in `56-npcs-wild.js`)
  // and a placement, no new controller. Drawn from the shared `rnd()` sequence only (its colour is fixed,
  // not even a pick), never this world's own seeded `r`, so it costs no later wardrobe draw in this build.
  // A headless probe built the real Whisper Woods (`game.travel(6, 'from-hub')`), sampled every NPC's and
  // the squirrel's own position every quarter second over 30 simulated seconds (so nothing wandering,
  // hopping or flying mid-leash could slip past unnoticed), then swept a 2 m grid of the open forest floor
  // (radius <= 55, short of `forestRegion`'s own fill at 58) against both those samples and every one of
  // the wood's physics boxes: (-28, -20) came back clear by 12.8 m of the nearest box and 13.2 m of the
  // nearest other soul, on flat ground, outside every hand-reserved zone in this file.
  // This same ladybug is the one the Neighborhood and Victorian comments above (round 692, this file's
  // own history) both point to as still unmet: Candy Land's gumdrop beetle, Robot City's scrap bug,
  // Sunny Shore's tiger beetle and Frosty Peak's frost beetle are all in the same boat — pure ambient
  // `Hopper` wildlife, same as the raccoon and the factory mouse were before their own rounds. `Hopper`
  // never calls `greetable()` the way `Wanderer` does, so a rig with none of `.look`/`.robot`/`.cookie`
  // just sits there unmet. No new mesh, no new physics box: `game.namedFriend('ladybug')` plus a
  // `game.addInteractable` keyed straight to the ladybug's own `rig.group`, tracked every frame so the
  // prompt follows it through its tiny hops inside its own 1 m leash. The 2.1 m greet radius — the same
  // every other Hopper creature's own prompt already uses — sits nowhere near anything else: the probe
  // just above already found this exact spot 12.8 m from the nearest box and 13.2 m from the nearest
  // other soul, far past the radius needed here.
  { const rig = makeLadybug(); W.add(rig.group);
    game.npcs.push(new Hopper(game, rig, { x: -28, z: -20, leash: 1.0, r: 0.08, dist: [0.12, 0.3], dur: 0.3, height: 0.05, idle: [1.5, 4] }));
    const ladybugId = game.namedFriend('ladybug');
    game.addInteractable({ obj: rig.group, radius: 2.1, label: () => 'Say hello to the ladybug', onUse: () => { game.befriend(ladybugId); SFX.chitter(); game.hearts(rig.group.position.x, 0.15, rig.group.position.z, 3); game.toast('🐞 *antennae twitch, then it scuttles half an inch away*'); } }); }

  // the snail above finally gave this wood something that creeps, but nothing had ever been caught
  // actually spinning silk. A knee-high orb web now hangs between two twig stakes in a quiet pocket of
  // undergrowth south-east of the pond, dew beads glinting on it and a small spider sitting dead centre.
  // Placed at (16, -16): well clear of the frog ring at (8, -6) (12.8 m, past the frogs' own 6.7 m
  // furthest hop), the ring-dancers at (21, 0) (16.8 m) and the juggler at (28, -8) (14.4 m). Purely
  // decorative and non-colliding — two thin twigs at ground level, same call the wind chime and the
  // scattered mushrooms already make for anything this slight — so it needs no physics box and no
  // keep-out probe, and changes no walkable-ground percentage.
  //
  // that web sat there for a few rounds with nothing to say for itself — every other finished prop in
  // these woods (the wind chime, the flower) had already earned a look/listen toast, and this one never
  // had. `makeSpiderweb`'s own return value, previously discarded right after `placeT`, is now kept in
  // `web` and handed straight to `game.addInteractable`, the same trick the factory sign and the robot
  // arm already used over in Robot City. No new mesh, no new physics box: the web's own footprint is
  // under a metre across, so a 1.8 m radius stays clear of the frog ring (12.8 m off), the ring-dancers
  // (16.8 m) and the juggler (14.4 m) by the same wide margins the placement comment above already
  // worked out.
  { const wx = 16, wz = -16;
    const web = placeT(game, U, makeSpiderweb(r), wx, wz, atan2(8 - wx, -6 - wz));
    const webLines = ['🕸️ "Dew beads strung on silk, and a spider holding dead centre — not a single strand out of place."', '🐛 "Whatever built this wove it between two twigs and never came back to check it."', '✨ "The morning dew only shows the web off for an hour or two before it dries."'];
    game.addInteractable({ obj: web, radius: 1.8, label: () => 'Look at the web', onUse: () => { SFX.click(); game.toast(rnd.pick(webLines), 3000); } }); }

  // the Neighborhood (395), Robot City (425), Victorian (426), Candy Land (427), Sunny Shore (428) and
  // Frosty Peak (429) have all had their own turn at the same back-garden toss game by now — a horseshoe,
  // a magnetic coupling, a brass quoit, a gummy ring, a coil of rope, a harness ring — and Whisper Woods,
  // with woodland stumps standing all over it already, was the one world left without a pair of stakes
  // to throw at. Two foresters now lob a woven vine ring back and forth, trying to land it over a pair of
  // short sawn stumps planted well out past the tree line south-west of the glade. "Right over the stump
  // — that's a landing!" "Careful, puss — that vine's older than you are." "Best of nine, loser coils the
  // rope."
  // No new controller: the same `Horseshoes` class (`55-npcs.js`) every earlier reskin already uses,
  // unchanged — held a moment, lobbed on an arc, caught, lobbed back, with its own `SFX.clang()` on
  // landing — just two squat sawn stumps (a plain cylinder and a pale cut-top disc, the same two-mesh
  // trick `makeStump` uses nearby, just slimmer so a 0.15 m ring can actually land over one) and a
  // twisted vine-green torus standing in for the iron horseshoe, brass quoit, coupling, rope or harness
  // ring, with a couple of spare rings coiled by the near stump for set dressing.
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses) built
  // the real Whisper Woods (`game.travel(6, 'from-hub')`), sampled every NPC's own position once a second
  // over 300 simulated seconds, then swept a 2 m grid of the open forest floor (radius 10-55, short of
  // the radius (58) where `forestRegion`'s own fill takes over) against both those samples and all 668 of
  // the wood's physics boxes, testing every candidate stump pair at once: (-46, -30) came back clear by
  // 8.7 m of the nearest box and 19.3 m of the nearest other soul over the full 300 s window, with both
  // stumps themselves — (-46, -33) and (-46, -27), either side of the 6 m pitch — clear by at least 8.7 m
  // of the nearest box and 19.3 m of the nearest soul.
  { const vcx = -46, vcz = -30, vgap = 6;
    const stumpM = mat(0x5b3d24, { roughness: 1, map: TEX.bark() }), capM = mat(0xc9a86a, { roughness: 1 });
    for (const vz of [vcz - vgap / 2, vcz + vgap / 2]) {
      const py = P.ground0(vcx, vz);
      mesh(G.cyl(0.09, 0.1, 0.4, 10), stumpM, { x: vcx, y: py + 0.2, z: vz, parent: W });
      mesh(G.cyl(0.085, 0.085, 0.03, 10), capM, { x: vcx, y: py + 0.415, z: vz, shadow: 'none', parent: W });
      boxT(game, vcx, vz, 0.14, 0.4, 0.14, { cam: false }); }
    // a couple of spare vine rings coiled by the near stump, baked in with everything else — just set dressing
    const spareM = mat(0x4a6a3a, { roughness: 0.85 });
    const py0 = P.ground0(vcx, vcz - vgap / 2);
    for (let i = 0; i < 2; i++) mesh(G.torus(0.13, 0.03, 6, 16), spareM, { x: vcx + 0.3, y: py0 + 0.035 + i * 0.06, z: vcz - vgap / 2 + 0.1, rx: PI / 2, ry: i * 0.7, parent: W });
    const vineWardA = makeWardrobe(r, { shirts: [0x4a7a5a], pants: [0x3a4a2e, 0x4a3a2e], shoes: [0x3a2a1e, 0x2a2018] });
    const vineWardB = makeWardrobe(r, { shirts: [0x8a6a44], pants: [0x2e4a3a, 0x3a3a3a], shoes: [0x3a2a1e, 0x2a2018] });
    const tossA = makeHuman({ ...randomPerson(r, { female: false, child: false, elder: r.chance(0.3), wardrobe: vineWardA }), hat: 'cap', hatColor: 0x2e4a3a, jacket: null, scarf: null, bag: null, backpack: null, glasses: false });
    const tossB = makeHuman({ ...randomPerson(r, { female: true, child: false, elder: r.chance(0.3), wardrobe: vineWardB }), hat: null, jacket: null, scarf: null, bag: null, backpack: null, glasses: false });
    W.add(tossA.group); W.add(tossB.group);
    const ring = mesh(G.torus(0.15, 0.04, 8, 20), mat(0x4a6a3a, { roughness: 0.85 }), { x: vcx, y: py0 + 1, z: vcz - vgap / 2, rx: PI / 2, parent: W });
    const vineLines = ["Right over the stump — that's a landing!", "Careful, puss — that vine's older than you are.", 'Best of nine, loser coils the rope.'];
    game.npcs.push(new Horseshoes(game, tossA, tossB, ring, { cx: vcx, cz: vcz, gap: vgap, cries: vineLines, cryIcon: '🌿' }));
    greetable(game, { rig: tossA }); greetable(game, { rig: tossB }); }

  // Rounds 1378-1382 gave Candy Land's, Robot City's, Victorian's, Sunny Shore's and Frosty Peak's
  // own back-garden toss games their first watchers, leaving Whisper Woods as the last of the seven
  // worlds whose toss game still played to an empty clearing. **A forest-dweller now stands a few
  // steps north of this wood's own vine ring toss, watching the two foresters lob their woven ring
  // back and forth over the stumps.** No lines of her own — this one just watches — but saying hello
  // to her makes her the usual kind of friend, closing out the series rounds 1378-1382 started.
  //
  // No new class: the same `Wanderer` (`55-npcs.js`) every watcher in this series already uses — a
  // plain `makeHuman()`/`randomPerson()` rig in the same earthy, hat-and-bag-free wardrobe shape this
  // wood's own tetherball watcher above already wears, `angle` pointed at the ring toss' own fixed
  // centre (-46, -30). Whisper Woods builds and runs on its own local seeded `r()` (`seeded(707)`),
  // not the shared global `rnd()` the Neighborhood's own timing-sensitive checks key off, so nothing
  // here needed a draw pinned.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(6, 'from-hub')` directly rather than `game.travel()` — the travel
  // fade sits behind a real `setTimeout` that never fires under simulated frames alone — then 3600
  // simulated frames so both ring tossers and every other NPC, deer, fox and hare had settled, then
  // 600 more sampling every NPC's own position every 10th frame) swept a 0.25 m grid in a ring 2.5-9 m
  // out from the ring toss' own centre against all 478 of this wood's own body-height physics boxes,
  // all 229 `game.zones` rectangles and every sampled NPC position, staying short of the radius (58)
  // where `forestRegion`'s own fill takes over, then refined the best stretch on a 0.05 m grid:
  // (-47.55, -21.35) came back clearest — north of the ring toss at radius 52.1 from the origin — 5.77
  // m from the nearest box, 5.78 m from the nearest zone rectangle and 7.81 m from the nearest other
  // soul.
  { const vwx = -47.55, vwz = -21.35;
    const vineWatcher = makeHuman({ ...randomPerson(r, { female: true, child: false }), shirt: 0x6a8a52, pants: 0x3a4a3a, shoes: 0x3a2a1e, hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false }); W.add(vineWatcher.group);
    game.npcs.push(new Wanderer(game, vineWatcher, { x: vwx, z: vwz,
      angle: atan2(-46 - vwx, -30 - vwz), speed: 0.3, leash: 0.5, idle: [3, 6] })); }

  // Round 432 closed out Candy Land's own frisbee thrower and left Whisper Woods as the only world of
  // the seven without one — the Neighborhood, Robot City, Victorian, Candy Land, Sunny Shore and Frosty
  // Peak all have somebody tossing a disc straight up for the fun of it, and these woods, for all their
  // deer, foxes, frogs and fairy rings, never got the one throw that needs nobody on the other end. **A
  // woodland local now stands on a quiet stretch of forest floor north-east of the glade, lobbing a
  // bark-brown disc straight up** — it rises on a spin, hangs a beat at the top, and drops back into the
  // palm for the next throw.
  // No new controller: the same `FrisbeePlayer` class (`55-npcs.js`, next to `HulaHooper`) every other
  // world's reskin already uses, unchanged — just this world's own earthy wardrobe on the thrower in
  // place of beachwear, overalls, a top hat or candy colours.
  // Its own built-in `cries` option was left unused on purpose, same reasoning as Robot City's and
  // Victorian's own reskins: that path draws its idle-chatter timer from the shared global `rnd()`
  // sequence, and `test/run.mjs` rebuilds the Neighborhood again right after this world (`travel(6,
  // 'from-hub')` then `travel(0, 'from-forest')`), so any extra global draw here would shift every
  // `rnd()`-seeded pick in that rebuilt Neighborhood. Dialogue instead rides its own `U.push` timer,
  // seeded off this world's own local `r()`, costing no global draw at all.
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses) built
  // the real Whisper Woods (`game.start('new')` then `game.travel(6, 'from-hub')`, waiting out the real
  // transition timer the same way the test does), sampled every NPC's and the squirrel's own position
  // every half second over 90 simulated seconds — long enough for every deer, fox, frog and fairy to
  // clear any one spot several times over — then swept a 2 m grid of the open forest floor (radius
  // 10-55, short of the radius (58) where `forestRegion`'s own fill takes over) against both those
  // samples and all 694 of the wood's physics boxes: (13, 53) came back clear by 10.1 m of the nearest
  // box and 15.7 m of the nearest other soul, east of the stepping-stone path zone (which only spans
  // x -3..3) and well clear of the hollow oak home.
  { const fx = 13, fz = 53, fry = atan2(-fx, -fz);
    const frisbeeWard = makeWardrobe(r, { shirts: [0x6a8a5a, 0x8a6a44, 0x5a6a44], pants: [0x3a4a2e, 0x4a3a28], shoes: [0x3a2a1e, 0x2a2018] });
    const thrower = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: false, wardrobe: frisbeeWard }),
      hat: null, jacket: null, scarf: null, bag: null, backpack: null, glasses: r.chance(0.2) });
    W.add(thrower.group);
    game.npcs.push(new FrisbeePlayer(game, thrower, r.pick([0x8a6a44, 0x6a8a4a, 0xc9a86a]), { x: fx, z: fz, ry: fry }));
    const frisbeeLines = ['Highest one yet — nearly caught it in the branches.', 'Careful, puss — mind your tail, this one is coming down fast.', "The owls don't seem to mind."];
    let frisbeeCryT = r.range(3, 7);
    U.push((dt) => { frisbeeCryT -= dt; if (frisbeeCryT <= 0) { frisbeeCryT = r.range(8, 14); const c = game.cat.group.position; if (dist2(fx, fz, c.x, c.z) < 400) { game.toast('🥏 "' + r.pick(frisbeeLines) + '"', 2400); SFX.talk(); } } }); }

  // Sunny Shore's tide-pool anemone (round 453) pulls its tentacles in tight when the cat gets close,
  // and this wood's own giant flower (round 442) opens instead — but nobody had ever grown the plant
  // that gave that whole idea its name in the real world. A sensitive plant (Mimosa pudica, the actual
  // "touch-me-not") now stands in a quiet clearing south-east of the hula hoop kid's own patch: four
  // ferny fronds held open and reaching, a tiny pink puffball flower at one tip, until the cat brushes
  // within 2 m — then every frond folds in tight against the short central stem, the whole plant
  // flinching shut, before it spreads back open a few seconds after the cat moves off. Same yaw-hinge
  // trick as the flower's petals and the anemone's tentacles (`makeSensitivePlant()`, next to
  // `makeTidePool()` in `62-props-nature.js`), just a different shape folding a different way, and a
  // new `SFX.rustle()` (`30-audio.js`) rather than either one's own sound, since neither a twinkle nor
  // a wave fit leaves.
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses, driven
  // through `game.travel(6, 'from-hub')` and its own real ~520 ms portal timer) sampled every NPC's and
  // the squirrel's own position every quarter second over 300 simulated seconds, then swept a 1 m grid
  // of the open floor (radius 12-48, short of the radius (58) where forestRegion's own fill takes over,
  // and clear of the stepping-stone path, the fairy-ring circle and the glowing pond's own keep-out):
  // (15, -42) came back clear by 7.1 m of the nearest box and 9.2 m of the nearest other soul, with
  // ground height varying only 0.06 m across the whole footprint. No physics box of its own: a low
  // ground plant the cat walks straight over, same reasoning as the glowing pond and the tide pool.
  { const spx = 15, spz = -42, spy0 = P.ground0(spx, spz);
    const plant = makeSensitivePlant(r);
    const plantLines = ['🌿 "Watch — brush past it and the whole thing folds up tight."', '🌿 "Touch-me-not, they used to call these. Not far wrong."', '🌿 "Give it a minute once you step back — it opens right back out."'];
    let spread = 1, spNear = false;
    plant.group.userData.update = (dt, t) => {
      const c = game.cat.group.position, isNear = dist2(c.x, c.z, spx, spz) < 4;
      spread = damp(spread, isNear ? 0 : 1, 6, dt);
      for (const f of plant.fronds) f.hinge.rotation.x = 0.05 + spread * (f.spread - 0.05);
      if (isNear && !spNear) { spNear = true; SFX.rustle(); game.toast(rnd.pick(plantLines), 3000);
        game.fx.emit(spx, spy0 + 0.3, spz, { count: 8, colors: [0x6fae4a, 0x8ac96a, 0xff8fc8], speed: 0.6, up: 0.6, life: 0.6, gravity: 1.4 }); }
      if (!isNear) spNear = false;
    };
    placeT(game, U, plant.group, spx, spz, r() * TAU); }

  // Victorian, Robot City, Sunny Shore, Candy Land, the Neighborhood and Frosty Peak have all had
  // something cross their own sky the last six rounds running — a hot air balloon, an airship, two
  // biplanes, a tumbling gumball, a flock of migrating geese — and Whisper Woods was the one world
  // left out, its own canopy the obvious reason nobody had tried (same reasoning the kite flyer's own
  // build note gave two dozen rounds back). **Three hawks now wheel in slow, lazy circles high above
  // the whole canopy**, 42-48 m up, soaring on flat wings rather than flapping. Purely decorative:
  // nothing to greet, nothing to reach, no dialogue and no new sound.
  //
  // No new controller, no physics box of its own. The tallest thing anywhere on this world's own
  // ground is a big tree's own canopy top (`makeBigTree`'s outer leaf sphere sits at `h + 1.4` with a
  // 2.8 m radius, h up to 10 m for the scattered giants — about 14.2 m at the very tallest; the fixed
  // treehouse tree, h = 9, tops out lower still at 13.2 m). Flying at 42 m or above clears that by a
  // comfortable 28 m margin anywhere on the ground, so it needs no keep-out check against `game.zones`
  // or any of this world's physics boxes. Each hawk's own circle sits at a different radius (60-84 m)
  // and height (42-47 m), all comfortably inside the 196 m play limit and nowhere near the 275 m+ ring
  // where this world's own horizon starts raising real mountains (`clear * r.range(1.35, 1.8)`, clear
  // = 204 here).
  //
  // Reuses the same stretched-sphere body every other bird in this file already builds on, with a
  // two-bone wing held mostly flat in a soaring glide — a slow body-roll bank is the only constant wing
  // motion, plus an occasional short flap when a hawk crosses its own circle's windward side. Red-tail
  // colouring: rust-brown back and wings, a cream belly, a dark banded tail. Three birds on three
  // independent circles, same direction so the facing math stays the simple `-a` the geese already use,
  // each at its own radius, height, speed and starting phase drawn once off this world's own local
  // `r()`, so it costs no later mushroom hue or butterfly colour pick.
  //
  // Drifts entirely on the world clock `t` beyond that one draw per hawk, so it costs nothing more —
  // placed last of everything this build adds, after the frisbee thrower, so even those draws disturb
  // nothing built earlier in these woods.
  { const makeHawk = (phase) => {
      const g = new THREE.Group(), rig = { group: g, wings: [] };
      const back = mat(0x6b4028, { roughness: 0.85 }), belly = mat(0xe8dcc0, { roughness: 0.8 }), tailM = mat(0xb5793a, { roughness: 0.8 }), dark = mat(0x241c14, { roughness: 0.6 });
      const body = group(0, 0, 0, g); rig.body = body;
      mesh(G.bodySphere(14, 10), back, { sx: 0.1, sy: 0.1, sz: 0.3, parent: body });
      mesh(G.sphere(0.08, 10, 8), belly, { y: -0.03, sy: 0.7, sz: 1.5, shadow: 'none', parent: body });
      const head = group(0, 0.02, 0.17, body);
      mesh(G.sphere(0.045, 10, 8), back, { parent: head });
      mesh(G.cone(0.016, 0.05, 6), dark, { y: -0.005, z: 0.05, rx: PI / 2, shadow: 'none', parent: head });
      mesh(G.box(0.1, 0.03, 0.14), tailM, { z: -0.19, rx: 0.05, shadow: 'none', parent: body });
      for (const side of [1, -1]) {
        const w = group(side * 0.06, 0.02, 0, body);
        mesh(G.box(0.46, 0.02, 0.2), back, { x: side * 0.23, parent: w });
        const tipW = group(side * 0.46, 0, 0, w); mesh(G.box(0.3, 0.018, 0.16), dark, { x: side * 0.14, parent: tipW });
        rig.wings.push({ w, tipW, side });
      }
      rig.animate = (dt, t) => {
        const flap = sin(t * 0.5 + phase * 1.7) > 0.86 ? sin(t * 6 + phase) * 0.32 : 0;
        for (const Wg of rig.wings) { Wg.w.rotation.z = Wg.side * (-0.07 + flap); Wg.tipW.rotation.z = Wg.side * -0.05; }
        body.rotation.z = sin(t * 0.3 + phase) * 0.22;
      };
      bakeRig(g);
      return rig;
    };
    const hawkDefs = [[68, 44, 0.9], [84, 47, 0.68], [60, 42, 1.08]];
    for (const [rad, h, speedMul] of hawkDefs) {
      const phase = r() * TAU, speed = (TAU / 300) * speedMul, hawk = makeHawk(r() * TAU), hg = hawk.group;
      hg.userData.update = (dt, t) => {
        const a = phase + t * speed;
        hg.position.set(cos(a) * rad, h + sin(t * 0.19 + phase) * 1.6, sin(a) * rad);
        hg.rotation.y = -a;
        hawk.animate(dt, t);
      };
      place(game, U, hg, cos(phase) * rad, sin(phase) * rad, 0, h);
    } }

  // round 508's own list of playground games this whole game had never tried (tetherball, badminton,
  // tug-of-war, archery, sack races) is down to its last entry now — round 520 gave Frosty Peak a
  // tug-of-war, round 521 the Neighborhood a tetherball pole, round 522 Victorian a badminton net, and
  // **this one gives Whisper Woods its own archery range**: a lone archer at a firing line of open
  // ground north of the glade, drawing a longbow and loosing one arrow at a straw target downrange,
  // never pausing to go fetch it back.
  //
  // New `Archer` controller (`55-npcs.js`, right after `Badminton`, its nearest relative among this
  // run's own playground games) and a new `o.bow` hand prop for `makeHuman` — a grip and two tapering
  // limbs strung with a straight cylinder, the same spot on the body `axe`, `pole` and `brush` already
  // use, just on the off hand rather than the side those swing from, since a bow is held steady, not
  // swung. Unlike every earlier toss or rally game here, there is no second player: the arrow is its
  // own free mesh, the same trick Horseshoes' shoe and Badminton's shuttle already use, carried at the
  // bow hand while nocked, loosed on a short, shallow-arced flight, then left standing in the target a
  // couple of seconds before the next one is drawn. `arrow.lookAt()` keeps its own head pointed exactly
  // where it is actually travelling — nocked, in flight and stuck alike — rather than the fixed flutter
  // the shuttlecock settles for.
  //
  // The target is new too: a round straw boss painted in flat rings (white, black, blue, red, gold, the
  // same scheme a real target face uses) on a pair of crossed legs, one physics box over the boss
  // standing in for both.
  //
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses, `game.start('new')` then
  // `game.load(6, 'from-hub')`) swept the firing line and the ten metres downrange to the target
  // against every one of the wood's physics boxes and found it clear by 3.3 m or more along its whole
  // length; every wandering deer's and fox's own leash falls short of the spot by 5.7 m or more (the
  // nearest, the fox denned at (14, 6), by its own 10 m leash alone), the nearest collectible (the
  // mouse at (-30, 26)) sits 14.3 m off, and the treehouse (-18, 14) 10.2 m off.
  { const ax = -16, az = 24, ary = 0, adist = 10;
    const tx = ax + sin(ary) * adist, tz = az + cos(ary) * adist, ty0 = P.ground0(tx, tz);
    const target = group(tx, ty0, tz, W);
    mesh(G.cyl(0.46, 0.46, 0.22, 16), mat(0xd9c28a, { roughness: 0.95 }), { y: 1.0, rx: PI / 2, parent: target });   // the straw boss
    const ringSpecs = [[0.42, 0xf3f0e6], [0.33, 0x1c1c1c], [0.24, 0x2d6fd6], [0.15, 0xd62839], [0.065, 0xf2c744]];
    ringSpecs.forEach(([rad, c], i) => mesh(G.cyl(rad, rad, 0.02, 20), mat(c, { roughness: 0.7 }), { y: 1.0, z: 0.1 + i * 0.004, rx: PI / 2, shadow: 'none', parent: target }));
    const standM = mat(0x5b3d24, { roughness: 1 });
    for (const s of [1, -1]) mesh(G.cyl(0.02, 0.025, 1.0, 6), standM, { x: s * 0.36, y: 0.55, z: -0.2, rx: 0.3, rz: s * 0.22, parent: target });
    game.physics.addBox(tx, ty0 + 1.0, tz, 0.95, 1.0, 0.3, { cam: false });
    const bowWard = makeWardrobe(r, { shirts: [0x4a6a3a], pants: [0x3a3327, 0x2a2a24], shoes: [0x3a2a1e, 0x2a2018] });
    const archer = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.25), wardrobe: bowWard }),
      hat: 'cap', hatColor: 0x3a4a2e, jacket: null, scarf: null, bag: null, backpack: null, glasses: false, bow: true });
    W.add(archer.group);
    const arrow = group(0, 0, 0, W);
    mesh(G.cyl(0.012, 0.012, 0.62, 6), mat(0x8a6a3a, { roughness: 0.8 }), { rx: PI / 2, parent: arrow });   // shaft
    mesh(G.cone(0.022, 0.08, 6), mat(0x9aa3ad, { metalness: 0.6, roughness: 0.35 }), { z: -0.35, rx: -PI / 2, parent: arrow });   // head, at local -Z so lookAt() faces it forward
    const fletchM = mat(0xd62839, { roughness: 0.9 });
    for (let fi = 0; fi < 3; fi++) mesh(G.box(0.1, 0.002, 0.05), fletchM, { z: 0.26, rz: fi / 3 * TAU, shadow: 'none', parent: arrow });   // tail fletching
    game.npcs.push(new Archer(game, archer, arrow, { x: ax, z: az, ry: ary, dist: adist }));

    // No world's own `Archer` (55-npcs.js) had a watcher until round 1264 gave the Neighborhood's own
    // one, the first of the seven; Candy Land, Victorian, Robot City, Sunny Shore and Frosty Peak
    // followed. **This gives Whisper Woods its own, the seventh and last**: a fellow forest-dweller
    // now stands a few steps east of the firing line, roughly level with the archer herself, watching
    // the next arrow find the straw boss.
    //
    // Same `Wanderer` (55-npcs.js) shape every watcher in this set already uses: frozen idle
    // (`idle: [1e9, 1e9]` plus every one of `Wanderer`'s own construction-time draws — `phase`,
    // `timer`, `t`, `cryT` — fixed rather than pulled from `rnd()`), `angle` pointed at the archer's
    // own fixed spot (-16, 24) rather than a constant, and `idleT`/`blinkT` both frozen too (the same
    // `Baller` fix the other six watchers in this set needed, since `rig.animate()` keeps drawing from
    // the shared `rnd()` sequence every frame regardless of controller state). No `cries`, no physics
    // box, pure bystander, same earthy wardrobe this wood's own kite-flyer watcher wears rather than
    // the coat Frosty Peak's needed or the bare shirt the beach's and the city's settled for.
    //
    // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
    // `game.start('new')`, `game.travel(6, 'from-hub')` waited out with a real pause, then 2400
    // simulated frames sampling every NPC's own position every 10th frame) swept a 0.25 m grid east
    // and west of the archer's own spot, at least 1.5 m clear of the firing line itself (which runs
    // due north from her to the target) and no more than 2 m past her own position toward the target,
    // against all 736 of this wood's own physics boxes, its `game.zones` rectangles and every sampled
    // NPC position: (-12.5, 25.5) came back clearest — 3.88 m from the nearest box, 7.5 m clear of the
    // nearest zone rectangle's own edge and 3.81 m from the nearest other soul, east of the archer and
    // just 1.5 m toward the target, clear of the firing line the whole way.
    //
    // Built dead last of everything this wood adds to this archery range, right after the archer
    // herself, for the usual reason: `makeHuman()`/`randomPerson()` both draw off this wood's own
    // shared `r()` sequence unconditionally, and anything built earlier would have had its own
    // timing-sensitive pick shifted by it.
    { const awx = -12.5, awz = 25.5;
      const watchWard = makeWardrobe(r, { shirts: [0x6b4f3a, 0x5a6a4a, 0x8a6a44], pants: [0x3a3a2a, 0x2a2a2a], shoes: [0x3a2a1e, 0x2a2018] });
      const archerWatcher = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3), wardrobe: watchWard }),
        hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
      archerWatcher.idleT = 1e6; archerWatcher.blinkT = 1e6;   // keeps rig.animate()'s own idle-gesture pick and blink-reset (both shared rnd() draws) from firing every frame and shifting downstream checks
      W.add(archerWatcher.group);
      game.npcs.push(new Wanderer(game, archerWatcher, { x: awx, z: awz, angle: atan2(ax - awx, az - awz), speed: 0.2, leash: 0.5, idle: [1e9, 1e9], phase: 0, timer: 1e9, t: 0, cryT: 1e9 })); }
  }

  // round 520's own round-up of five playground games this whole game had never tried (tetherball,
  // badminton, tug-of-war, archery, sack races) left Whisper Woods with the archery range just above;
  // Frosty Peak's haulers (round 520) and Robot City's factory pair (round 529) have since both
  // pitted two rigs against a rope or cable of their own (`TugOfWar`, 55-npcs.js), but no two souls in
  // these woods had ever heaved against each other. **Two forest kids now dig their heels into the
  // leaf litter and haul on a thick, knotted vine stretched between them**, well south of the glade.
  // *"Heave! Heave! Nobody's budging!"* *"Careful, puss — mind the vine, it's tougher than it looks."*
  // *"Best of... however many we've lost count of."*
  //
  // No new class: the same heave-together, nobody-wins `TugOfWar` the haulers and the factory pair
  // already use, just two plain `makeHuman()` kids and a vine (a mossy-green cylinder with a few leaf
  // tufts, `noInk()`'d like every other thin cable in this game) in place of rope or cable, plus a
  // small drifting glow riding the vine's own tension instead of a flag or indicator lamp — this
  // glade already has fireflies of its own ambient sparkle, so a single `glowMat()` bead reads as one
  // of them rather than a new fixture.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses,
  // `game.start('new')` then `game.travel(6, 'from-hub')`, with the cat teleported right next to the
  // candidate spot so nothing the engine culls by distance could hide anything) sampled every NPC's
  // own position every frame over 4000 simulated frames (66 seconds, long enough for every deer and
  // fox's own wander to range fully), then swept the two kids' own stations and the vine's own
  // midpoint against both those samples and every one of the wood's 323 physics boxes: (-10, -40)
  // came back clear by 14.9 m of the nearest box and 14.1 m of the nearest other soul (a wandering
  // yo-yo kid) — well south of the jump-roper's own clearing at (8, -48) and short of the radius (58)
  // where forestRegion's own procedural fill takes over.
  { const vineWard = makeWardrobe(r, { shirts: [0xff8a3d, 0x6fa8ff], pants: [0x3a3327, 0x2a2a24], shoes: [0x3a2a1e, 0x2a2018] });
    const haulerA = makeHuman({ ...randomPerson(r, { female: false, child: true, wardrobe: vineWard }), hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    const haulerB = makeHuman({ ...randomPerson(r, { female: true, child: true, wardrobe: vineWard }), hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(haulerA.group); W.add(haulerB.group);
    const tug = new TugOfWar(game, haulerA, haulerB, { x: -10, z: -40, ry: 0, gap: 2.6,
      cries: ["Heave! Heave! Nobody's budging!", "Careful, puss — mind the vine, it's tougher than it looks.", "Best of... however many we've lost count of."] });
    game.npcs.push(tug);
    const [A, B] = tug.ctls, vineM = mat(0x4a6a2e, { roughness: 0.95 }), leafM = mat(0x5a8a3a, { roughness: 0.9 });
    const ay = P.ground0(A.x, A.z) + 0.75, by = P.ground0(B.x, B.z) + 0.75;
    const vineGroup = group((A.x + B.x) / 2, (ay + by) / 2, (A.z + B.z) / 2, W);
    vineGroup.lookAt(B.x, by, B.z);
    noInk(mesh(G.cyl(0.05, 0.05, Math.hypot(B.x - A.x, by - ay, B.z - A.z), 10), vineM, { rx: PI / 2, parent: vineGroup }));
    for (const s of [-0.7, 0, 0.7]) mesh(G.sphere(0.07, 6, 5), leafM, { z: s, x: 0.08, rz: 0.4, shadow: 'none', parent: vineGroup });
    const glow = mesh(G.sphere(0.045, 8, 6), glowMat(0xa8ff9a, 1.2), { parent: W });
    U.push(() => { const frac = 0.5 + clamp(tug.tension, -1, 1) * 0.14;
      glow.position.set(lerp(A.x, B.x, frac), lerp(ay, by, frac) + 0.08, lerp(A.z, B.z, frac));
      glow.material.emissiveIntensity = 1.0 + abs(tug.tension) * 1.5; }); }

  // Rounds 1384-1388 gave Candy Land's, Robot City's, Victorian's, Sunny Shore's and Frosty Peak's own
  // tug-of-war a first watcher, leaving Whisper Woods as the last of the seven worlds whose own
  // tug-of-war still played to nobody. **A forest-dweller now stands due west of the vine, watching
  // the two kids heave against each other.** No lines of her own — this one just watches — but saying
  // hello to her makes her the usual kind of friend, Whisper Woods' own count rising by one.
  //
  // No new class: the same `Wanderer` (`55-npcs.js`) every watcher in this series already uses — a
  // plain `makeHuman()`/`randomPerson()` rig in the same earthy, hat-and-bag-free wardrobe shape this
  // wood's own tetherball and ring-toss watchers already wear, `angle` pointed at the vine's own fixed
  // centre (-10, -40). The vine runs north-south here (both kids sit at x=-10, offset in z by
  // `TugOfWar`'s own ±1.3 m gap, `ry=0`), same as Candy Land's, Robot City's and Victorian's own
  // ropes, so standing due west of it, level with its own centre, is the angle rounds 1384-1386 already
  // worked out shows both kids straining at once rather than looking past one at the other's back.
  // Whisper Woods builds and runs on its own local seeded `r()` (`seeded(707)`), not the shared global
  // `rnd()` the Neighborhood's own timing-sensitive checks key off, so nothing here needed a draw pinned.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(6, 'from-hub')` directly rather than `game.travel()` — the travel
  // fade sits behind a real `setTimeout` that never fires under simulated frames alone — then 3600
  // simulated frames so both kids and every other NPC, deer, fox and hare had settled, then 600 more
  // sampling every NPC's own position every 10th frame) swept a 0.25 m grid in a ring 2-9 m out from
  // the vine's own centre against all 402 of this wood's own body-height physics boxes and all 213
  // `game.zones` rectangles, staying short of the radius (58) where `forestRegion`'s own fill takes
  // over, then refined the best stretch on a 0.05 m grid: (-19.49, -40.63) came back clearest — due
  // west of the vine at radius 9, 45.1 from the world's own origin — 5.77 m from the nearest box, 19.6
  // m from the nearest zone rectangle and 5.79 m from the nearest other soul.
  { const wwx = -19.49, wwz = -40.63;
    const woodsTugWatcher = makeHuman({ ...randomPerson(r, { female: true, child: false }), shirt: 0x7a9a5a, pants: 0x3a4a3a, shoes: 0x3a2a1e, hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false }); W.add(woodsTugWatcher.group);
    game.npcs.push(new Wanderer(game, woodsTugWatcher, { x: wwx, z: wwz,
      angle: atan2(-10 - wwx, -40 - wwz), speed: 0.3, leash: 0.5, idle: [3, 6] })); }

  // The Neighborhood, Candy Land, Robot City, Victorian, Sunny Shore and Frosty Peak have all had a
  // tetherball pole since round 508's own list of playground games (tetherball, badminton, tug-of-war,
  // archery, sack races) went round every world in turn — Whisper Woods got its own archery range and
  // tug-of-war out of that same list, but never the one game played standing still, swinging a ball on
  // a rope round and round a post. **Two forest kids now keep a rally going on open ground east of the
  // glade**, well clear of every mushroom, the tug-of-war and the jump-roper's own clearing.
  // *"Round and round — same as every other game in these woods, just leafier."* *"Mind the rope,
  // puss — it doesn't care whose tail is in the way."* *"I'm up to twenty wraps. No, I lost count
  // again."*
  //
  // No new class and no new mesh: the exact same `Tetherball` (`55-npcs.js`) the other six worlds
  // already use, unchanged — it already asks `game.physics.ground0()` for its own pole, ball and each
  // player's footing every frame, so the gentle slope out here costs nothing extra. Two plain
  // `makeHuman()` kids, the same way Robot City's workers and Candy Land's own pair are built, since
  // this world has no single child helper every kid already comes from the way Frosty Peak's `kid()`
  // or the beach's `beachPerson()` do.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses,
  // `game.start('new')` then `game.travel(6, 'from-hub')`) sampled every NPC's own position every 7th
  // frame over 2400 simulated frames, then swept a grid of the open woodland floor (radius 12-56, short
  // of the radius (58) where `forestRegion`'s own procedural fill takes over) against both those
  // samples and every one of the wood's 323 physics boxes: (41, -27) came back clear by 18.3 m at its
  // tightest point — east of every hand-placed mushroom, well short of the tug-of-war vine at (-10,
  // -40) and the jump-roper's own clearing at (8, -48), and inside the radius where the fill takes over.
  { const tA = makeHuman({ ...randomPerson(r, { female: false, child: true }), shirt: 0xd4823a, pants: 0x3a4a3a, shoes: 0x3a2a1e, hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    const tB = makeHuman({ ...randomPerson(r, { female: true, child: true }), shirt: 0x5ac4a0, pants: 0x3a4a3a, shoes: 0x3a2a1e, hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(tA.group); W.add(tB.group);
    game.npcs.push(new Tetherball(game, tA, tB, { x: 41, z: -27,
      cries: ['Round and round — same as every other game in these woods, just leafier.', "Mind the rope, puss — it doesn't care whose tail is in the way.", "I'm up to twenty wraps. No, I lost count again."] })); }

  // Candy Land, Robot City, Victorian, Sunny Shore and Frosty Peak have all picked up a watcher for
  // their own tetherball pole since rounds 1372-1376, leaving Whisper Woods as the only one of the
  // seven worlds whose pole still played to nobody. **A forest-dweller now stands a few steps east of
  // this wood's own pole, watching the ball swing round on its rope.** No lines of her own — this one
  // just watches — but saying hello to her makes her the usual kind of friend, Whisper Woods' own
  // count rising by one.
  //
  // No new class: the same `Wanderer` (55-npcs.js) every other watcher in this series already uses —
  // a plain `makeHuman()`/`randomPerson()` rig in the same earthy, hat-and-bag-free wardrobe shape
  // this wood's own tetherball kids above already wear, `angle` pointed at the pole's own fixed
  // centre (41, -27). Whisper Woods builds and runs on its own local seeded `r()` (`seeded(707)`), not
  // the shared global `rnd()` the Neighborhood's timing-sensitive checks key off, so nothing here
  // needed a draw pinned.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses,
  // `game.start('new')` then `game.load(6, 'from-hub')` directly rather than `game.travel()` — the
  // travel fade sits behind a real `setTimeout` that never fires under simulated frames alone — then
  // 3600 simulated frames so both tetherball kids and every other NPC, deer, fox and hare had
  // settled, then 600 more sampling every NPC's own position every 10th frame) swept a 0.25 m grid in
  // a ring 2-9 m out from the pole against all 422 of this wood's own body-height physics boxes, all
  // 223 `game.zones` rectangles and every sampled NPC position, staying short of the radius (58) where
  // `forestRegion`'s own fill takes over: (48.3, -25.4) came back clearest — 5.8 m from the nearest
  // box, 7.8 m from the nearest zone rectangle and 5.8 m from the nearest other soul, east of the pole
  // at radius 54.6 from the origin, short of that fill-radius line.
  { const wx = 48.3, wz = -25.4;
    const watcher = makeHuman({ ...randomPerson(r, { female: true, child: false }), shirt: 0x9a7a52, pants: 0x3a4a3a, shoes: 0x3a2a1e, hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false }); W.add(watcher.group);
    game.npcs.push(new Wanderer(game, watcher, { x: wx, z: wz,
      angle: atan2(41 - wx, -27 - wz), speed: 0.3, leash: 0.5, idle: [3, 6] })); }

  // The Neighborhood, Candy Land, Robot City, Victorian, Sunny Shore and Frosty Peak have all had a
  // badminton net since round 508's own list of playground games (tetherball, badminton, tug-of-war,
  // archery, sack races) went round every world in turn — Whisper Woods picked up an archery range, a
  // tug-of-war and the tetherball pole above out of that same list, but never the one racket game
  // played standing still, swinging a shuttlecock back and forth over a net. **Two forest-dwellers now
  // keep a rally going on a quiet patch of open ground north-east of the hollow oak**, well clear of
  // the frisbee player and the tetherball pole. *"Shuttlecock's stuffed with real feathers — found
  // half of them already, mind."* *"Mind the net, puss — brambles have nothing on it."* *"Forty-one...
  // forty-two. The owls are judging us, I'm sure."*
  //
  // No new class and no new mesh: the exact same `Badminton` (`55-npcs.js`) and `makeVolleyballNet`
  // (`62-props-nature.js`) the other six worlds already use, with `placeT`/`boxT` in place of a flat
  // floor's `place`/`P.addBox` the same way every other hand-placed prop in these woods already
  // accounts for the terrain, and a fresh woodland wardrobe (earthy shirts, no hats, bags or jackets)
  // in place of a town's muted colours or the beach's bright ones.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses,
  // `game.start('new')` then `game.travel(6, 'from-hub')`, waited out on the real portal-fade timer
  // rather than assumed) sampled every live physics circle — every NPC's and the squirrel's own
  // current position, not just its home spot, which also catches the tetherball and tug-of-war pairs
  // this probe method had missed before — every 3rd frame over 3600 simulated frames (60 s, long
  // enough for every leashed deer, fox and hare to range fully), then swept a grid of the open
  // woodland floor (radius 15-50, short of the radius (58) where `forestRegion`'s own fill takes over)
  // against both those samples and every one of the wood's 682 physics boxes: (9, 47) came back clear
  // by 6.70 m of the nearest box and 6.86 m of the nearest other soul (the frisbee player at (13, 53))
  // at its tightest point, with the ground flat to 0.14 m across the whole footprint — south-east of
  // the hollow oak itself (0, 50) and its own path (the `zones.addSpan` strip runs -3..3 in x, clear by
  // 6 m), and short of the fill radius.
  //
  // Built right after the tetherball pole, the last thing this world adds before the squirrel spawn
  // point, so `makeHuman()`'s own three unconditional draws off the shared `rnd()` sequence land after
  // every other timing-sensitive pick in this wood and disturb nothing built earlier.
  { const cx = 9, cz = 47, gap = 5.6, halfW = 1.8;
    const net = makeVolleyballNet(halfW, 0x8a7050, { postH: 1.6, netH: 0.78 });
    placeT(game, U, net, cx, cz, 0);
    for (const sx of [-halfW, halfW]) boxT(game, cx + sx, cz, 0.16, 1.6, 0.16, { cam: false });
    // the shuttlecock: a pale cork and a flared cone standing in for the feathers, nose staying down
    const shuttle = group(cx, 0, cz, W);
    mesh(G.sphere(0.045, 10, 8), mat(0xf0ead6, { roughness: 0.6 }), { y: 0, parent: shuttle });
    mesh(G.cone(0.075, 0.16, 10), mat(0xfbfaf4, { roughness: 0.8 }), { y: 0.11, rx: PI, parent: shuttle });
    const bmWard = makeWardrobe(r, { shirts: [0x6a8a4a, 0x8a6a3a, 0x4a6a6a], pants: [0x3a3327, 0x2a2a24], shoes: [0x3a2a1e, 0x2a2018] });
    const bA = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: false, wardrobe: bmWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: r.chance(0.3), racket: true });
    const bB = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: false, wardrobe: bmWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: r.chance(0.3), racket: true });
    W.add(bA.group); W.add(bB.group);
    const badmintonLines = ['🏸 "Shuttlecock\'s stuffed with real feathers — found half of them already, mind."', '🏸 "Mind the net, puss — brambles have nothing on it."', '🏸 "Forty-one... forty-two. The owls are judging us, I\'m sure."'];
    game.npcs.push(new Badminton(game, bA, bB, shuttle, { cx, cz, gap, cries: badmintonLines })); }

  // The Neighborhood, Candy Land, Robot City, Victorian, Sunny Shore and Frosty Peak's own badminton
  // courts have all picked up a first spectator by now (rounds 1297-1302); this wood's own net, just
  // above, was only built once that set was already under way, so round 1302's own log entry left it
  // for a future round of its own. **A passer-by now stands a few steps north of the net, watching
  // the shuttlecock go back and forth over it.** No `cries` of its own — this one just watches — no
  // physics box, pure bystander. Saying hello to her makes her the usual kind of friend.
  //
  // No new class: the same `Wanderer` (55-npcs.js) every watcher in that set uses, a plain
  // `makeHuman()`/`randomPerson()` rig with the same bare look the two players above wear (no hat,
  // scarf, jacket, bag or backpack), `angle` pointed at the net's own fixed centre (9, 47), and
  // `idleT`/`blinkT` frozen straight after construction plus the frozen `idle: [1e9, 1e9]` every
  // watcher in that set settles on, so dropping her in costs the shared `r()` sequence nothing
  // beyond her own `makeHuman()`/`randomPerson()` draw. No `placeT`/`boxT` either — `Wanderer`
  // already asks `game.physics.ground0()` for its own feet every frame, same note every terrain-
  // world watcher in that set already makes.
  //
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses: `game.start('new')`,
  // `game.load(6, 'from-hub')` — direct and synchronous, same trap round 1283 already flagged for
  // `travel()` — then 2400 simulated frames so the badminton pair and every other NPC had already
  // settled, then a further 600 sampling every NPC's own position every 6th frame) swept a 0.25 m
  // grid in a ring 2-4.5 m out from the net's own centre (9, 47) against all 438 of this wood's own
  // physics boxes (knee-to-head band only), all 229 `game.zones` rectangles and every sampled
  // position: (9, 51.5) came back clearest — 3.67 m from the nearest box, 3.97 m clear of the
  // nearest zone rectangle and 4.27 m from the nearest other soul, due north of the net, past the
  // hollow oak's own path (the `zones.addSpan` strip stays within x -3..3) and short of this wood's
  // own 58 m fill radius.
  //
  // Built right after the badminton net itself, so the shared `r()` sequence's own unconditional
  // `makeHuman()`/`randomPerson()` draw lands after every timing-sensitive pick already made above
  // and disturbs nothing built earlier.
  { const bwx = 9, bwz = 51.5, netX3 = 9, netZ3 = 47;
    const badWatcher3 = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: false }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: r.chance(0.3) });
    badWatcher3.idleT = 1e6; badWatcher3.blinkT = 1e6;   // keeps rig.animate()'s own idle-gesture pick and blink-reset (both shared rnd() draws) from firing every frame and shifting checks in worlds built later in the same run
    W.add(badWatcher3.group);
    game.npcs.push(new Wanderer(game, badWatcher3, { x: bwx, z: bwz, angle: atan2(netX3 - bwx, netZ3 - bwz), speed: 0.2, leash: 0.5, idle: [1e9, 1e9], phase: 0, timer: 1e9, t: 0, cryT: 1e9 })); }

  // `SackRace`'s own tour of the seven worlds closes out here — the Neighborhood, Candy Land, Robot
  // City, Victorian, Sunny Shore and Frosty Peak all have one by now; Whisper Woods, for all its
  // archery range, tug-of-war, tetherball pole and badminton net, never had the one race run two hops
  // at a time with both ankles tied together. **Two forest kids now hop a short lane on a quiet, open
  // stretch of woodland floor well south of the glade**, past the tug-of-war's own clearing, feet
  // bound ankle to waist in borrowed burlap sacks. *"Mushrooms are softer to land on than this packed
  // dirt, I'll tell you that."* *"Mind your tail, puss, I can't steer in this thing."* *"Best of
  // three. I'm blaming a root if I lose."*
  //
  // No new class and no new mesh: the exact same `SackRace` (`55-npcs.js`) and `makeHuman`'s own
  // `o.sack` option the other six worlds already use. It calls `game.physics.ground0()` for each
  // racer's own footing every frame, the same way this wood's tug-of-war, tetherball and badminton
  // already handle the real slope underfoot, so nothing extra was needed for terrain.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses,
  // `game.travel(6, 'from-hub')` then 3600 simulated frames, every NPC's and the squirrel's own
  // position sampled every 10th frame) swept a grid of the open woodland floor (radius 12-55, short
  // of the radius (58) where `forestRegion`'s own fill takes over, both lane orientations) against
  // both those samples and every one of the wood's 720 physics boxes, then refined around the
  // clearest patch found: (-8, -50), lane running along world X (`ry = PI/2`), came back clearest at
  // 5.8 m from the nearest box and 8.1 m from the nearest other soul (the tug-of-war haulers at
  // (-10, -40)) at its tightest point, with the ground sloping about 0.35 m across the whole 5 m
  // lane — short of the fill radius and well clear of the jump-roper's own clearing (8, -48) and the
  // horseshoes pitch (-46, -30).
  //
  // Built dead last, right after the badminton net, for the same reason every other addition at the
  // end of this function already gives: `makeHuman()` draws three values off the shared `rnd()`
  // sequence unconditionally, and a fresh pair of rigs built any earlier in this wood would shift
  // that sequence and desync every other timing-sensitive pick already placed above.
  { const rx = -8, rz = -50, rry = Math.PI / 2;
    const sackWard = makeWardrobe(r, { shirts: [0x4a8a6a, 0x8a4a6a, 0x6a7a44], pants: [0x3a3327, 0x2a2a24], shoes: [0x3a2a1e, 0x2a2018] });
    const sackA = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, elder: false, wardrobe: sackWard }),
      sack: 0xa8946a, hat: null, jacket: null, scarf: null, bag: null, backpack: null, glasses: false });
    const sackB = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, elder: false, wardrobe: sackWard }),
      sack: 0xa8946a, hat: null, jacket: null, scarf: null, bag: null, backpack: null, glasses: false });
    W.add(sackA.group); W.add(sackB.group);
    game.npcs.push(new SackRace(game, sackA, sackB, { x: rx, z: rz, ry: rry,
      cries: ["Mushrooms are softer to land on than this packed dirt, I'll tell you that.", "Mind your tail, puss, I can't steer in this thing.", "Best of three. I'm blaming a root if I lose."] })); }

  // `PogoHopper`'s own tour of the seven worlds was down to its last stop after round 561 — the
  // Neighborhood, Candy Land, Robot City, Frosty Peak, Sunny Shore and Victorian all have one; Whisper
  // Woods, for all its archery range, tug-of-war, tetherball pole, badminton net and sack race, never
  // had the one game played standing still and bouncing in place. **A forest kid now bounces on a pogo
  // stick on a quiet stretch of open woodland floor west of the hollow oak's own path**, well past
  // every other hand-placed spot in these woods. *"Boing! Boing! Boing!"* *"Mind the roots when I come
  // down, puss, I'm not steering this thing."* *"Nine hundred and something. Lost count somewhere past
  // the owls."*
  //
  // No new class and no new mesh: the exact same `PogoHopper` (`55-npcs.js`) the other six worlds
  // already use, unchanged — it asks `game.physics.ground0()` for its own footing every frame, so the
  // gentle woodland floor out here costs nothing extra, the same way the tug-of-war, tetherball,
  // badminton and sack race already handle it. A plain `makeHuman()` kid, since this wood has no single
  // child helper every kid already comes from the way Frosty Peak's `kid()` or the beach's
  // `beachPerson()` do (the same reason the tetherball and badminton pairs above are built the same way).
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses, the
  // real wood built with `game.start('new')` then `game.travel(6, 'from-hub')`, 3600 simulated frames to
  // let every wandering deer, fox and hare range fully) sampled every NPC's and the squirrel's own
  // position every 10th frame, then swept a grid of the open woodland floor (radius 20-55, short of the
  // radius (58) where `forestRegion`'s own fill takes over, and clear of the glowing pond's and the
  // glade's own zones and the stepping-stone path) against both those samples and every one of the
  // wood's 692 physics boxes: (-47, 28) came back clearest, 8.9 m from the nearest box and 14 m from the
  // nearest other soul, at radius 54.7 — west of the hollow oak's own path, with the ground flat to
  // 0.04 m across the whole footprint.
  //
  // Built dead last, right after the sack race, for the same reason every other addition at the end of
  // this function already gives: `makeHuman()` draws three values off the shared `rnd()` sequence
  // unconditionally, and a fresh rig built any earlier in this wood would shift that sequence and
  // desync every other timing-sensitive pick already placed above.
  { const pogoWard = makeWardrobe(r, { shirts: [0xff8a3d, 0x3fae9a, 0xf2c744], pants: [0x3a3327, 0x2a2a24], shoes: [0x3a2a1e, 0x2a2018] });
    const pogoKid = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, elder: false, wardrobe: pogoWard }),
      hat: null, jacket: null, scarf: null, bag: null, backpack: null, glasses: false });
    W.add(pogoKid.group);
    game.npcs.push(new PogoHopper(game, pogoKid, r.pick([0xff6f3c, 0x3fae9a, 0xf2c744]), { x: -47, z: 28, ry: r.range(0, TAU),
      cries: ['Boing! Boing! Boing!', "Mind the roots when I come down, puss, I'm not steering this thing.", "Nine hundred and something. Lost count somewhere past the owls."] })); }

  // `makeCarousel()` (60-props.js, round 494) has reached Candy Land, Sunny Shore and Victorian so far,
  // its candy-striped canopy reading as a seaside fairground ride at the shore and a period attraction
  // in the Victorian town without a single colour changed. Whisper Woods is the odd one of the seven: no
  // fairground anywhere in it, just deer, foxes and a glowing pond. **A small carousel now turns on a
  // quiet stretch of woodland floor west of the pogo kid above, moss climbing its lower rail and six
  // empty candy-striped seats going round and round all the same.** *"Moss in every seam, and still it
  // turns. Something out here doesn't want it to stop."* *"The fairies say it was turning before the
  // oak was a sapling. Maybe they'd know."* *"Not one seat taken in living memory — which is its own
  // kind of lonely, if you ask the owls."*
  //
  // No new mesh or controller: `makeCarousel()` is reused exactly as the three worlds before it built
  // it, `carousel.pivot` spun by a `U.push` off the world clock `t` alone, the same trick every
  // weathervane and pinwheel already uses, so it draws nothing from this wood's own seeded `r` or the
  // shared `rnd()` sequence and costs no later mushroom hue or butterfly colour pick anywhere else in
  // this build.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(6, 'from-hub')` directly, then 3600 simulated frames so every deer,
  // fox, the woodcutter, the sack racers and the pogo kid above had all settled) swept a 2 m grid of the
  // open woodland floor (radius 8-55, short of the radius (58) where `forestRegion()`'s own procedural
  // fill takes over, clear everywhere of `game.zones.blocked()`) against all 716 of this wood's own
  // physics boxes (knee-to-head band only), 179 physics circles and all 193 NPC positions, then refined
  // on a half-metre grid: (-6.5, 33.5) came back clearest — 5.65 m clear of the nearest box, circle or
  // wandering soul alike, at radius 34.1 from the world's own origin. Ground is gentle there (`ground0`
  // ranges 0.97-1.21 m across a 4 m square), no sharper a slope than the shore's own ride tolerated, so
  // no terrain work was needed.
  { const crx = -6.5, crz = 33.5;
    const carousel = makeCarousel();
    carousel.group.position.set(crx, 0, crz); W.add(carousel.group);
    U.push((dt, t) => { carousel.pivot.rotation.y = t * 0.45; });
    P.addBox(crx, 0.5, crz, 4.0, 1.0, 4.0);
    const carouselLines = ['🎠 "Moss in every seam, and still it turns. Something out here doesn\'t want it to stop."', '🎠 "The fairies say it was turning before the oak was a sapling. Maybe they\'d know."', '🎠 "Not one seat taken in living memory — which is its own kind of lonely, if you ask the owls."'];
    game.addInteractable({ obj: carousel.group, radius: 3.4, label: () => 'Look at the carousel', onUse: () => { SFX.click(); game.toast(rnd.pick(carouselLines), 3000); } }); }

  const sq = new Squirrel(game, -14, 20, 'sq-forest'); game.squirrels.push(sq);
  game.addInteractable({ obj: pond, radius: 3.2, label: () => 'Drink from the glowing pond', onUse: () => { SFX.twinkle(); game.fx.emit(game.cat.group.position.x, game.cat.group.position.y + 0.5, game.cat.group.position.z, { count: 30, colors: [0x2ad0d0, 0xa8ff9a, 0xffffff], speed: 1.5, up: 2, life: 1.2, gravity: 1 }); game.toast('✨ Sparkly! The cat feels magical.'); } });

  game.zones.addSpan(-3, 26, 3, 52); game.zones.addCircle(8, -6, 7); game.zones.addCircle(0, 0, 18);
  // Victorian, Robot City, Sunny Shore, Candy Land, the Neighborhood and Frosty Peak have all had
  // something cross their own sky by now (a hot air balloon, an airship, two biplanes, a tumbling
  // gumball, a V of geese) — Whisper Woods' own canopy, past the butterflies and the fairies, never had
  // anything fly above it. **A ragged line of five herons now flies a slow, high circuit over the
  // whole wood**, 38 m up on an 85 m orbit. Purely decorative: nothing to greet, nothing to reach, no
  // dialogue and no new sound.
  //
  // No new controller, no physics box of its own: the tallest things in these woods are the big trees
  // (up to 10 m of trunk plus a leaf canopy that tops out around 11.4 m) and the treehouse's own gable
  // (7.9 m) — 38 m clears both with more than 26 m to spare anywhere on the loop. An 85 m orbit also
  // sits well inside the 120 m radius where this wood's own terrain function `T()` first starts
  // raising its own decorative rim (`smoothstep(120, 250, d)` is still exactly 0 at 85 m), so the loop
  // never climbs and needs no keep-out check against `game.zones` or any of this wood's physics boxes.
  //
  // Each heron is a stretched body sphere in slate-grey plumage, a long pale neck craned forward, a
  // dark cap and a long bill, trailing stick legs streamed out behind rather than tucked under (the
  // one silhouette difference from Frosty Peak's geese), built from the same two-bone flapping-wing rig
  // every flyer in this file already uses. Five of them fly in a loose, ragged line behind a lead bird
  // rather than a tight V — herons don't formation-fly the way geese do — each at its own random flap
  // phase drawn off this wood's own local `r()` so the wingbeats never line up, carried as one rigid
  // group round the circuit so the line costs nothing beyond the lead bird's own transform; only the
  // wings animate per bird, called by hand from the flock's own `userData.update` since there is no
  // per-heron controller.
  //
  // Drifts entirely on the world clock `t` (the orbit and a gentle bob keyed off `t` alone) from one
  // fixed starting angle drawn once off this wood's own local `r()`, so it costs no later wardrobe or
  // layout pick — placed last of everything hand-built in this wood, right before `forestRegion` takes
  // over the fill, so even that one draw disturbs nothing built earlier.
  { const makeHeron = (phase) => {
      const g = new THREE.Group(), rig = { group: g, wings: [] };
      const coat = mat(0x6a7684, { roughness: 0.85 }), pale = mat(0xd8d4c4, { roughness: 0.8 }), dark = mat(0x2a2e34, { roughness: 0.6 }), beakM = mat(0xd9a93a, { roughness: 0.5 }), legM = mat(0x8a7a52, { roughness: 0.7 });
      const body = group(0, 0, 0, g); rig.body = body;
      mesh(G.bodySphere(14, 10), coat, { sx: 0.11, sy: 0.11, sz: 0.4, parent: body });
      const neck = group(0, 0.07, 0.24, body); neck.rotation.x = -0.9;
      mesh(G.capsule(0.03, 0.22, 6), pale, { y: 0.12, rx: PI / 2, parent: neck });
      const head = group(0, 0.26, -0.02, neck); head.rotation.x = 1.1;
      mesh(G.sphere(0.045, 10, 8), dark, { parent: head });
      mesh(G.cone(0.016, 0.1, 6), beakM, { y: 0, z: 0.08, rx: PI / 2, shadow: 'none', parent: head });
      mesh(G.box(0.07, 0.018, 0.12), dark, { y: -0.01, z: -0.18, rx: 0.1, shadow: 'none', parent: body });   // tail
      for (const side of [1, -1]) {
        const w = group(side * 0.08, 0.03, 0.02, body);
        mesh(G.box(0.42, 0.022, 0.18), coat, { x: side * 0.21, parent: w });
        const tipW = group(side * 0.42, 0, 0, w); mesh(G.box(0.34, 0.02, 0.14), dark, { x: side * 0.15, parent: tipW });
        rig.wings.push({ w, tipW, side });
      }
      for (const side of [1, -1]) mesh(G.cyl(0.01, 0.015, 0.5, 5), legM, { x: side * 0.03, y: -0.02, z: -0.3, rx: PI / 2 - 0.15, shadow: 'none', parent: body });   // trailing legs, streamed out behind
      rig.animate = (ph, moving, dt, t = 0) => {
        const flap = sin(t * 4 + phase), glide = (sin(t * 0.18 + phase) > 0.4) ? 1 : 0;
        for (const Wg of rig.wings) { const a = glide ? 0.18 : flap * 0.6; Wg.w.rotation.z = Wg.side * -a; Wg.tipW.rotation.z = Wg.side * -a * 0.8; }
        body.rotation.z = sin(t * 0.5 + phase) * 0.07;
      };
      bakeRig(g);
      return rig;
    };
    const lineOffsets = [[0, 0, 0], [-0.9, -0.05, -1.1], [1.3, -0.1, -2.0], [-1.8, -0.16, -3.3], [0.6, -0.22, -4.4]];
    const heronR = 85, heronH = 38, heronSpeed = TAU / 230, heronPhase = r() * TAU;
    const flock = group(0, 0, 0);
    const herons = lineOffsets.map(([ox, oy, oz]) => { const heron = makeHeron(r() * TAU); heron.group.position.set(ox, oy, oz); flock.add(heron.group); return heron; });
    flock.userData.update = (dt, t) => {
      const a = heronPhase + t * heronSpeed;
      flock.position.set(cos(a) * heronR, heronH + sin(t * 0.15) * 2.5, sin(a) * heronR);
      flock.rotation.y = -a;
      for (const heron of herons) heron.animate(0, true, dt, t);
    };
    place(game, U, flock, cos(heronPhase) * heronR, sin(heronPhase) * heronR, 0, heronH); }

  // the Neighborhood and Candy Land both have a piñata post by now (`PinataSwinger`/`makePinata`,
  // round ~508 and ~564) and the other five worlds never got one — Whisper Woods, with its fairy ring
  // and glowing pond, is as good a spot for somebody's woodland birthday as any of them. **A post
  // stands on a quiet stretch of open floor south-west of the glade**, a forest kid taking a swing at
  // a piñata done out in toadstool red with a spray of woodland colours instead of either street's own
  // palette. *"One more go — I nearly had it that time!"* *"Watch the swing room, puss, this stick's
  // longer than it looks."* *"If it's full of acorns again I'm trading with the squirrel."*
  //
  // No new class and no new mesh: the exact same `PinataSwinger` (`55-npcs.js`) and `makePinata`
  // (`60-props.js`) the other two worlds already use — just a fresh post, a fresh kid, and this wood's
  // own colours standing in for the street parties' pastel and balloon ones.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses, the
  // real wood built with `game.start('new')` then `game.travel(6, 'from-hub')`, 3600 simulated frames
  // to let every wandering deer, fox and hare range fully) sampled every NPC's and the squirrel's own
  // position every 10th frame, then swept a grid of the open woodland floor (radius 20-56) against
  // both those samples, every one of the wood's 326 physics boxes, and `game.zones` itself: (-28, -22)
  // came back clear by 12.4 m of the nearest box and 15.4 m of the nearest other soul, with the ground
  // flat to the metre across the whole footprint — well south-west of the glade, the tug-of-war clearing
  // and both sack-race lanes.
  //
  // Built dead last, right after the herons, for the same reason every other addition at the end of
  // this function already gives: `makeHuman()` draws three values off the shared `rnd()` sequence
  // unconditionally, and a fresh rig built any earlier in this wood would shift that sequence and
  // desync every other timing-sensitive pick already placed above. Unlike the Neighborhood's own
  // second piñata, this one keeps its `cries`: Whisper Woods' build runs exactly once in the whole
  // test (`game.travel(6, ...)` is never revisited), so the one extra `rnd.range()` draw its lines cost
  // at construction has nothing built afterward left to desync — confirmed by running the full suite
  // with the lines in place rather than dropping them pre-emptively.
  { const px = -28, pz = -22, postH = 2.2, outer = 0.4, ropeLen = 0.45;
    const FOREST_FRINGE = [0xf2c744, 0xffffff, 0x8a5acf, 0x5ac8e0, 0xa8ff9a];
    const postM = mat(0x8a5a32, { roughness: 0.9 });
    const standG = group(px, 0, pz, W);
    mesh(G.cyl(0.07, 0.09, postH, 8), postM, { y: postH / 2, parent: standG });
    const pivot = group(0, postH, 0, standG);
    mesh(G.cyl(0.012, 0.012, ropeLen, 5), mat(0xe8d9a0, { roughness: 0.9 }), { y: -ropeLen / 2, parent: pivot });
    const pinata = makePinata(0xd6453f, FOREST_FRINGE);
    pinata.position.y = -(ropeLen + outer); pivot.add(pinata);
    P.addBox(px, postH / 2, pz, 0.35, postH, 0.35, { cam: false });
    let lt = 0;
    standG.userData.update = (dt) => {
      lt += dt;
      const cyc = 2.6, ph = (lt % cyc) / cyc, sinceHit = ph < 0.65 ? (ph + 0.35) * cyc : (ph - 0.65) * cyc;
      pivot.rotation.z = sin(lt * 0.5) * 0.04 + Math.exp(-sinceHit * 2.6) * 0.3;
      pivot.rotation.x = sin(lt * 0.4 + 1) * 0.025;
    };
    U.push(standG.userData.update);
    const sx = px, sz = pz + 1.3, sry = atan2(px - sx, pz - sz);
    const pWard = makeWardrobe(r, { shirts: [0x5ac8e0, 0xffd54a, 0xa8ff9a], pants: [0x3a3327, 0x2a2a24], shoes: [0x3a2a1e, 0x2a2018] });
    const guest = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, elder: false, wardrobe: pWard }),
      hat: null, jacket: null, scarf: null, bag: null, backpack: null });
    W.add(guest.group);
    game.npcs.push(new PinataSwinger(game, guest, 0xc9a86a, { x: sx, z: sz, ry: sry,
      cries: ["One more go — I nearly had it that time!", "Watch the swing room, puss, this stick's longer than it looks.", "If it's full of acorns again I'm trading with the squirrel."] })); }

  // `Marchers` (55-npcs.js: a Patroller lead with followers trailing a fixed gap, wheeling back and
  // forth) has reached gingerbread men, robots, soldiers, penguins and crabs by now — every world
  // except this one. Whisper Woods has hedgehogs already (`makeHedgehog`, 56-npcs-wild.js, used once
  // already for the one living in the eastern hollow log), so three more now drill in a tight column
  // on a quiet stretch of floor west of everything else hand-built here, same trundling walk cycle
  // `makeQuadruped`'s own `rig.animate` already drives for the wandering ones. *"Column of three.
  // Spines in, soldier."* *"Hup, two — hup, two — mind the toadstools, Nigel."* *"Drilling's much
  // harder when your legs are this short, puss."*
  //
  // No new class and no new rig: the exact same `Marchers` and `makeHedgehog` the rest of this file
  // and the other five marching worlds already use, unchanged.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses, the
  // real wood built with `game.start('new')` then `game.travel(6, 'from-hub')` — waiting out the
  // portal's own real-timer fade rather than assuming it's instant, the same trap a first pass at this
  // probe fell into — then 1800 simulated frames to let every wandering deer, fox and hare range fully,
  // sampled every NPC's and the squirrel's own position every 10th frame over another 1800) swept a
  // grid of the open woodland floor (radius 15-56, short of the radius (58) where `forestRegion`'s own
  // fill takes over) against both those samples and every one of the wood's 415 physics boxes, scoring
  // each candidate by its tightest clearance along a short march line from the point. The 2 m line from
  // (-53, -14) to (-53, -16) came back clearest of the low-radius set: 8.4 m of headroom at the tightest
  // sampled point, at radius 54.8-55.4 — west of the piñata post, the fairy ring and every wandering
  // deer and fox, with the ground sloping gently (0.86 to 0.97 m) rather than flat, nowhere steep enough
  // to trip the march.
  //
  // Like the wandering foxes, deer and hares already in these woods, a quadruped rig has no
  // `rig.look`/`robot`/`cookie`, so `greetable()` is a no-op on it — pure ambient wildlife, same gap
  // Frosty Peak's marching penguins and this very column's own Sunny Shore crab cousins already had
  // closed. **The lead hedgehog now answers "Say hello to the hedgehog" too.** Same fix again:
  // `game.namedFriend` + `game.addInteractable` tracked straight off `marchers[0].group`, which
  // `Marchers.update()` (55-npcs.js) repositions every frame as the column paces its own 2 m stretch,
  // so the prompt follows it there and back. 2.1 m radius, matching every other march's lead prompt;
  // no new mesh, no new physics box.
  //
  // This round gives the column's second hedgehog — `marchers[1].group` — the same fix, the "second
  // penguin / second crab / second frog" move this log keeps repeating once a lead creature's own
  // no-op has already been closed once. `Marchers.update()` holds every follower at a fixed 0.4 m gap
  // behind the lead each frame, so tracking `marchers[1].group` keeps the prompt glued to its spot in
  // line exactly like the lead's own. Both 2.1 m radii overlap across that gap, but `game.update()`
  // always picks whichever interactable sits nearest the cat, so standing closer to either hedgehog
  // prompts for that one with no conflict.
  //
  // The column's third and last hedgehog — `marchers[2].group`, the one the lead's own cry singles
  // out by name ("mind the toadstools, Nigel") — gets the same fix now: a third `game.namedFriend`
  // plus `game.addInteractable` tracked off its own group, the same 2.1 m radius the other two already
  // use. `Marchers.update()` holds it at a fixed 0.4 m gap behind the second hedgehog every frame, same
  // as the second holds its own gap behind the lead, so the prompt follows it there and back with no
  // new mesh and no new physics box. With this one every hedgehog in the column can be met.
  //
  // Built dead last, right before `forestRegion` takes over the fill, for the usual reason:
  // `Patroller`'s own three unconditional draws off the shared `rnd()` sequence (phase, idle clock, cry
  // timer) land after every other timed NPC in this wood and disturb no earlier wardrobe or layout pick.
  { const marchers = [0, 1, 2].map(() => { const rig = makeHedgehog(); W.add(rig.group); return rig; });
    game.npcs.push(new Marchers(game, marchers, { points: [[-53, -14], [-53, -16]], speed: 0.45, pause: [1, 2], r: 0.18, height: 0.3, gap: 0.4,
      cries: ['Column of three. Spines in, soldier.', 'Hup, two — hup, two — mind the toadstools, Nigel.', "Drilling's much harder when your legs are this short, puss."], cryIcon: '🦔' }));
    const leadId = game.namedFriend('marching-hedgehog');
    game.addInteractable({ obj: marchers[0].group, radius: 2.1, label: () => 'Say hello to the hedgehog', onUse: () => { game.befriend(leadId); SFX.chitter(); game.hearts(marchers[0].group.position.x, 0.3, marchers[0].group.position.z, 3); game.toast('🦔 *uncurls just enough to blink at you, then falls right back into step*'); } });
    const secondId = game.namedFriend('marching-hedgehog-2');
    game.addInteractable({ obj: marchers[1].group, radius: 2.1, label: () => 'Say hello to the hedgehog', onUse: () => { game.befriend(secondId); SFX.chitter(); game.hearts(marchers[1].group.position.x, 0.3, marchers[1].group.position.z, 3); game.toast('🦔 *rolls one eye up at you without breaking stride*'); } });
    const thirdId = game.namedFriend('marching-hedgehog-3');
    game.addInteractable({ obj: marchers[2].group, radius: 2.1, label: () => 'Say hello to the hedgehog', onUse: () => { game.befriend(thirdId); SFX.chitter(); game.hearts(marchers[2].group.position.x, 0.3, marchers[2].group.position.z, 3); game.toast('🦔 *that\'s Nigel — flinches at the word "toadstool," then settles back into step*'); } }); }

  // Sunny Shore (round 591), the Neighborhood (592), Victorian (596), Candy Land (597), Robot City
  // (598) and Frosty Peak (599) have all let somebody digging nearby beat their own long-suffering
  // `Detectorist` to real treasure; Whisper Woods' own searcher, still sweeping the leaf litter off
  // the stepping stones at (-4, 18) for a lost ring and turning up nothing but bottle caps, was the
  // last of the seven worlds left without one. **A kid has struck real gold with nothing but a
  // shovel**, out past the fairy ring on a quiet stretch of woodland floor: an old wooden chest lies
  // open, lid thrown back over a heap of coins, a shovel stuck in the moss beside it and a handful of
  // loose coins and gems scattered where they rolled. *"Everybody else got a bottle cap. I got THIS."*
  // *"Careful, puss — don't you dare knock a single coin back into the leaves."* *"Don't tell the
  // searcher. He'll never forgive himself."*
  //
  // Reuses round 591's `makeTreasureChest()` and `makeShovel()` (`62-props-nature.js`) and
  // `makeGemCluster()` (`60-props.js`) exactly as the other five digs already do — no new prop, no new
  // mesh. `placeT`/`boxT` stand in for the flat-floor worlds' `place()`/`P.addBox()` the same way every
  // other hand-placed prop in this wood already accounts for the gently rolling floor; `makeGemCluster()`
  // and `Kneeler` both call `game.physics.ground0()` for their own footing already, so nothing extra was
  // needed there. The finder is a fresh child rig off this file's own `makeWardrobe()`/`randomPerson()`
  // combination, the same one the ring-dancers and tag pair above already use.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.travel(6, 'from-hub')` — waiting out the real 520 ms portal-fade timer
  // before sampling — then 1800 simulated frames with every NPC's own position sampled every 8th frame)
  // swept a 1 m grid east of the glade, staying 6-18 m from the searcher's own spot so the joke still
  // reads without either "Say hello" circle (2.1 m each) coming near the other's, against both those
  // 25,650 samples and all 676 of the wood's own physics boxes: (6, 30) came back clearest, 5.6 m from
  // the nearest box (a tree trunk) and 5.46 m from the nearest other soul swept across the run — the
  // hiker who patrols the stepping-stone path, only ever that close for an instant as he passes — 15.6 m
  // from the searcher himself, east of the fairy ring and clear of every hand-placed mushroom, log and
  // stump.
  //
  // Built dead last, right before `forestRegion` takes over the fill, the usual reason: `makeHuman()`
  // and `makeGemCluster()` both draw off the shared per-world `r()` sequence unconditionally, and
  // anything built earlier in this wood would have had its own timing-sensitive pick shifted by it.
  { const tx = 6, tz = 30, kx = tx + 1.3, kz = tz + 0.4, kry = atan2(tx - kx, tz - kz);
    const chest = makeTreasureChest(); placeT(game, U, chest, tx, tz, 0.4);
    boxT(game, tx, tz, 1.0, 0.7, 0.7, { cam: false });
    const shovel = makeShovel(); placeT(game, U, shovel, tx + 0.75, tz - 0.6, 0.6);
    makeGemCluster(game, U, tx + 0.4, tz + 0.9, 4, [0xd4af37, 0xc0c0c0, 0xffd54a], r, 0.9);
    const finderWard = makeWardrobe(r, { shirts: [0xffe0ea, 0xbfe7ff, 0xfff3b0], pants: [0xff9ecf, 0x7fd7ff, 0xffffff] });
    const finder = makeHuman({ ...randomPerson(r, { child: true, female: r.chance(0.5), wardrobe: finderWard }),
      hat: null, jacket: null, scarf: null, bag: null, backpack: null, glasses: false });
    W.add(finder.group);
    game.npcs.push(new Kneeler(game, finder, { x: kx, z: kz, ry: kry, cryIcon: '💰',
      cries: ["Everybody else got a bottle cap. I got THIS.", "Careful, puss — don't you dare knock a single coin back into the leaves.", "Don't tell the searcher. He'll never forgive himself."] })); }

  // The Neighborhood's radio listener, Candy Land's sunbather, Sunny Shore's three towel people, Frosty
  // Peak's snow-angel girl, Victorian's flower girl and Robot City's maintenance worker have all had
  // somewhere to just lie down for a while, round by round — Whisper Woods, for all its mushroom
  // patches, archery range, tug-of-war, badminton net, sack race and pogo stick, was the last of the
  // seven worlds left without one. **A second forager now takes a break on a quiet stretch of woodland
  // floor well west of everything else hand-built here**, flat on her back in the moss, wicker basket
  // tipped over beside her with a couple of chanterelles spilled loose in the grass. *"Five minutes.
  // The mushrooms aren't going anywhere."* *"Careful, puss — don't you dare roll off with the last cap,
  // that one's for dinner."* *"Softest patch of moss in the whole wood. Found it by accident, keeping
  // it on purpose."*
  //
  // No new controller: the exact same `Sunbather` class (`55-npcs.js`) every other world's own lie-down
  // vignette already uses, unchanged — flat on the back, hands behind the head, same relaxed pose as
  // the rest. The tipped basket is a plain wicker cylinder and rim (the same wicker tone `makeFruitBasket`
  // already uses in `60-props.js`, built fresh here with no fruit baked into it), laid on its side rather
  // than upright; the spilled mushrooms are this wood's own `makeMushroom()` (`62-props-nature.js`,
  // already scattered loose across the floor by the region fill and the kneeling forager's own patch),
  // small and unlit, standing normally where they rolled clear of the basket.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses,
  // `elements.get('enter').listeners.click[0]()` then `game.travel(6, 'from-hub')` — waiting out the
  // portal's own real-timer fade rather than assuming it's instant — then 3600 simulated frames to let
  // every wandering deer, fox, hare and fairy range fully, every NPC's and the squirrel's own position
  // sampled every 10th frame) swept a 2 m grid of the open woodland floor (radius 15-55, short of the
  // radius (58) where `forestRegion`'s own fill takes over, clear of the hollow oak's own path strip,
  // the glowing pond's zone and the central glade) against both those samples and all 632 of the wood's
  // own physics boxes: (-37, 39) came back clearest of the whole grid, 10.0 m from the nearest box and
  // 11.7 m from the nearest other soul, at radius 53.8 — west of the pogo hopper's own spot (-47, 28)
  // and clear of every other hand-placed prop in these woods, with the ground sloping about 0.05 m
  // across the whole footprint.
  //
  // Built dead last, right before `forestRegion` takes over the fill, for the same reason every other
  // addition at the end of this function already gives: `makeHuman()` draws three values off the shared
  // `rnd()` sequence unconditionally, and a fresh rig built any earlier in this wood would shift that
  // sequence and desync every other timing-sensitive pick already placed above.
  { const lx = -37, lz = 39, lry = atan2(-lx, -lz);
    const forageWard = makeWardrobe(r, { shirts: [0x6b4f8a, 0x8a6a4a, 0x4a6a5a], pants: [0x3a3327, 0x2a2a24], shoes: [0x3a2a1e, 0x2a2018] });
    const napper = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: false, wardrobe: forageWard }),
      hat: null, jacket: null, coat: null, scarf: null, bag: null, backpack: null, glasses: false });
    W.add(napper.group);
    const bskx = lx + cos(lry) * 0.6, bskz = lz - sin(lry) * 0.6, wicker = mat(0xb8894a, { roughness: 0.95 });
    const basket = group(0, 0, 0, W);
    mesh(G.cyl(0.1, 0.08, 0.11, 12), wicker, { parent: basket });
    mesh(G.torus(0.1, 0.012, 5, 12), mat(0x8a5a32, { roughness: 0.9 }), { y: 0.055, rx: PI / 2, shadow: 'none', parent: basket });
    basket.rotation.x = PI / 2;
    placeT(game, U, basket, bskx, bskz, lry, 0.08);
    for (const [mdx, mdz] of [[0.3, 0.12], [-0.22, 0.28]]) { const m = makeMushroom(r.range(0.14, 0.2), 20, r, false); placeT(game, U, m, bskx + mdx, bskz + mdz, 0); }
    game.npcs.push(new Sunbather(game, napper, { x: lx, z: lz, ry: lry, cryIcon: '🍄',
      cries: ["Five minutes. The mushrooms aren't going anywhere.", "Careful, puss — don't you dare roll off with the last cap, that one's for dinner.", "Softest patch of moss in the whole wood. Found it by accident, keeping it on purpose."] })); }

  // Candy Land, Robot City, Victorian, the Neighborhood, Sunny Shore and Frosty Peak have all had their
  // own `StiltWalker` for a few rounds now (`55-npcs.js`, an ordinary `Patroller` raised a fixed height
  // off the ground it paces) — Whisper Woods was the last of the seven worlds left without one. **A
  // woodland performer now paces a short line on open floor deep in the west wood, up on a pair of
  // birch-pole stilts, pale bark and moss-green from head to footrest peg.** *"Figured if the herons
  // can fly this high, I can walk it."* *"Mind the roots, puss — these stilts don't bend like
  // branches."* *"Best way to see clean over the mushroom patches without picking a single one."*
  //
  // No new class and no new mesh shape: the same `StiltWalker` (`55-npcs.js`, `extends Patroller`,
  // whose constructor calls `greetable()` on its own so this counts toward the friend total with no
  // extra wiring) and the identical ankle-parented pole, strap and footrest peg every other stilt
  // walker in this game already wears, repainted birch-bark and moss rather than any of the other six's
  // own paint jobs. Its own `update()` re-reads `game.physics.ground0()` every frame the same way every
  // other terrain-world NPC already does, so the wood's own gentle slope out here needs no special
  // handling.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.travel(6, 'from-hub')` waited out for real against the portal's own
  // 520 ms fade timer, then 2400 simulated frames sampling every NPC's and the squirrel's own position
  // every 10th frame) swept a 2 m grid of the open woodland floor (radius 15-54, short of the radius
  // (58) where `forestRegion`'s own fill takes over, and clear of every one of `game.zones`'s own
  // keep-out rectangles — the glowing pond's circle, the central glade circle and the stepping-stone
  // path's span) against both those 19,920 samples and all 483 of the wood's own physics boxes tall
  // enough to matter: the 6 m line from (-53, 1) to (-53, 7) came back clearest, 9.51 m from the
  // nearest box at its tightest end and 10.00 m from the nearest wandering soul — well west of the
  // pogo hopper's own spot (-47, 28) and the second forager's napping patch (-37, 39), with the ground
  // sloping gently (about 0.1 m across the whole line) and no outcrop underfoot.
  //
  // Built dead last, right after the second forager, for the usual reason: `makeHuman()` and
  // `randomPerson()` both draw off the shared `rnd()` sequence unconditionally, and anything built
  // earlier in this wood would have had its own timing-sensitive pick shifted by it.
  { const stiltH = 0.8;
    const performer = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: false }),
      stripes: 0x2f5a3a, shirt: 0xe8dcb8, pants: 0x2f5a3a, hat: 'beanie', hatColor: 0xe8dcb8, scarf: 0x6b8a5a, glasses: false, jacket: null, bag: null, backpack: null });
    W.add(performer.group);
    const poleM = mat(0xe8dcb8, { roughness: 0.7 }), strapM = mat(0x2f5a3a, { roughness: 0.8 }), pegM = mat(0x4a3420, { roughness: 0.85 });
    for (const L of performer.legs) {
      const len = stiltH / performer.k;
      const stilt = group(0, 0.22, 0.01, L.ankle);
      mesh(G.cyl(0.026, 0.03, len + 0.3, 8), poleM, { y: -(len + 0.3) / 2 + 0.07, parent: stilt });
      mesh(G.torus(0.09, 0.018, 6, 10), strapM, { y: 0, rx: PI / 2, parent: stilt });
      mesh(G.box(0.15, 0.035, 0.09), pegM, { y: -0.17, z: 0.07, parent: stilt });
    }
    game.npcs.push(new StiltWalker(game, performer, { points: [[-53, 1], [-53, 7]], speed: 0.55, pause: [1.5, 3], r: 0.4, height: 2.6, stiltH,
      cries: ['Figured if the herons can fly this high, I can walk it.', "Mind the roots, puss — these stilts don't bend like branches.", 'Best way to see clean over the mushroom patches without picking a single one.'], cryIcon: '🎪' })); }

  // the Neighborhood (round 141), Candy Land, Robot City, Victorian, Sunny Shore and Frosty Peak all
  // have a kid kneeling by a skateboard (`makeSkateboard()` + `Kneeler`) by now — Whisper Woods was
  // the last of the seven worlds left without one. A kid now kneels on the open forest floor east of
  // the frog pond's clearing, checking the skateboard's back truck before trying it again on the
  // packed earth. Same pairing every other world's own skateboard kid already uses, built with the
  // terrain-aware `placeT`/`boxT` helpers (like Sunny Shore's and Frosty Peak's own boards) rather
  // than the first four worlds' flat-floor `place()`/`P.addBox()`, since the forest floor rolls
  // gently underfoot here too. No new physics box for the board itself: same as every other world's
  // version, it's thin and flat enough that nothing needs to collide with it.
  //
  // A headless probe (the same stub-three harness `test/run.mjs` uses: `game.start('new')`,
  // `game.travel(6, 'from-hub')` waited out through its real portal-fade timer, then 1800 simulated
  // frames sampling every NPC's and the squirrel's own position every sixth frame) swept a 2 m grid
  // of the open forest floor (radius 15-54, short of the radius (58) where `forestRegion`'s own fill
  // takes over, and clear of every one of `game.zones`'s own keep-out rectangles) against both those
  // 23,400 samples and all 329 of the wood's own physics boxes: (4, -42) came back clear by 11.6 m of
  // the nearest box and 12.0 m of the nearest other soul, with the ground flat (y=0.000) across the
  // whole 2 m footprint — flatter than the pond's own skating ice ever needed to be. Placed last,
  // right after the stilt walker, so this one more gender-and-wardrobe draw off the local `r`
  // disturbs nothing built earlier in the wood.
  { const skx = 4, skz = -42, kx = skx + 0.9, kz = skz, ry = atan2(skx - kx, skz - kz);
    const board = makeSkateboard(0xffa94d); placeT(game, U, board, skx, skz, 0.3);
    const skater = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true }), hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(skater.group);
    game.npcs.push(new Kneeler(game, skater, { x: kx, z: kz, ry,
      cries: ['One more bolt and it should hold.', "Careful, puss — these wheels have no manners.", "Flattest patch in the whole wood — perfect for it."] })); }

  // the Neighborhood (twice over), Candy Land, Robot City, Victorian, Sunny Shore and Frosty Peak all
  // have a kid kneeling over a game of jacks by now — Whisper Woods was the last of the seven worlds
  // left without one. A child now kneels on the forest floor south-west of the frog pond, copper-toned
  // jacks scattered on the packed earth and a small banded bouncy ball resting where it last came down.
  // *"Threw it up, swept up five, caught it on the way back down — paws don't count, puss."*
  // *"Mind the roots. Let one roll into the ferns and it's gone for the afternoon."*
  // *"Six jacks, one bounce each. Nobody in this whole wood has beaten my best yet."*
  // Saying hello makes them the usual kind of friend.
  //
  // No new mesh and no new controller: the same six crossed-cylinder jacks (three thin crossed
  // cylinders each, meeting at a point) and candy-striped ball every other world's jacks game already
  // uses, and `Kneeler`'s own patting gesture (55-npcs.js) already reads as scooping them up — a
  // placement, not a build. Built with plain `makeHuman` rather than a local wardrobe helper, the same
  // way this file's own skateboard kid, marbles kid and dandelion blower already are, so no new colour
  // literal either beyond the jacks themselves (a copper tone not yet used anywhere in this file). Like
  // the marbles ring and the top-spinner above, the jacks and ball sit on `P.ground0()` rather than a
  // fixed y, since the forest floor rolls gently underfoot at this spot too.
  //
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses: `game.start('new')`,
  // `game.load(6, 'from-hub')`, then 3600 simulated frames sampling every NPC's and the squirrel's own
  // position every 5th frame) swept a 2 m grid of the open forest floor (radius 15-50, short of the
  // radius (58) where `forestRegion`'s own fill takes over) against both those 84,240 samples and all
  // 749 of the wood's own physics boxes: (-24, -30.5) came back clearest nearby, 8.14 m from the
  // nearest box and 8.73 m from the nearest wandering soul, at radius 38.8 from the origin and clear
  // of every one of `game.zones`'s own keep-out rectangles, with ground height varying only about
  // 0.065 m across the jacks' own footprint.
  //
  // Built dead last, right after the skateboard kid, for the usual reason: `makeHuman()` and
  // `randomPerson()` both draw off the shared `rnd()` sequence unconditionally, and anything built
  // earlier in this wood would have had its own timing-sensitive pick shifted by it.
  { const px = -24, pz = -30.5, py = P.ground0(px, pz), kx = px - 0.9, kz = pz, kry = atan2(px - kx, pz - kz);
    const jackM = mat(0xc97b4a, { roughness: 0.4, metalness: 0.15 });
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
    const jacksKid = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true }), hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(jacksKid.group);
    game.npcs.push(new Kneeler(game, jacksKid, { x: kx, z: kz, ry: kry,
      cries: ["Threw it up, swept up five, caught it on the way back down — paws don't count, puss.", "Mind the roots. Let one roll into the ferns and it's gone for the afternoon.", "Six jacks, one bounce each. Nobody in this whole wood has beaten my best yet."] })); }
  // `makeGrasshopper()` (`56-npcs-wild.js`) has sat on the Neighborhood's own vegetable patch since
  // round 1799 and never once made it out here, despite this wood being its most obvious home of all
  // seven — moss and leaf litter instead of a carrot leaf. **One now perches on the forest floor out
  // past the stepping-stone glade**, hind legs cocked, antennae twitching, giving the odd little spring
  // without ever actually leaving its spot.
  //
  // No new mesh and no new controller: the exact same rig the Neighborhood's own already uses, and the
  // exact same "perched; only animates" trick that one, the owls and the field ladybug before it all
  // settled on — a plain `rig.group.position.set()`, no `Hopper`, no physics box, its idle spring timed
  // off the world clock `t` alone inside a local `U.push`. It draws nothing from either the shared
  // `rnd()` or this wood's own seeded `r()`, so nothing built earlier in this file shifts because of it,
  // and it could as easily have gone in first as dead last.
  //
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses: `game.start('new')`,
  // `game.travel(6, 'from-hub')`, then 3600 simulated frames sampling every NPC's and the squirrel's own
  // position every 5th frame) swept the open forest floor (radius 10-50, short of the radius (58) where
  // `forestRegion`'s own fill takes over) against both those samples and every one of the wood's own
  // physics boxes: (6, -42) came back clearest, 11.7 m from the nearest box, 11.3 m from the nearest
  // wandering soul and 12.2 m from the nearest other interactable (the hollow oak's own "Say hi"),
  // comfortably past the 1.6 m radius the Neighborhood's own grasshopper already uses — and confirmed
  // clear of every one of `game.zones`'s own keep-out rectangles, on flat ground.
  { const gx = 6, gz = -42;
    const rig = makeGrasshopper(); rig.group.position.set(gx, P.ground0(gx, gz) + 0.14, gz); rig.group.rotation.y = 1.1; W.add(rig.group);
    U.push((dt, t) => { const cyc = 3.4, ph = (t % cyc) / cyc; rig.animate(0, ph < 0.1, dt, t); });
    const hopperId = game.namedFriend('woods-grasshopper');
    game.addInteractable({ obj: rig.group, radius: 1.6, label: () => 'Say hello to the grasshopper', onUse: () => { game.befriend(hopperId); SFX.chitter(); game.hearts(gx, 0.25, gz, 3); game.toast('🦗 "Moss instead of a carrot leaf, but it springs the same either way."'); } }); }

  // the Neighborhood's two ponds, Candy Land's chocolate river, Victorian's canal and Sunny Shore all
  // got a stone skipper by now — this wood's own glowing pond, the one water feature in the whole set
  // with ducks, frogs and dragonflies already living on it, never had somebody standing at its edge
  // with a handful of flat stones. **A kid now stands on the pond's own south-west bank, skipping a
  // stone across the glow in the same three-shrinking-hops loop `StoneSkipper` already uses everywhere
  // else.** *"Three's my best, same as everywhere else this works."* *"Careful, puss — the glow doesn't
  // mean warm."* *"Dad skips at the lake back home. Says this pond skips better."*
  //
  // Same `StoneSkipper` controller (55-npcs.js), no new code. Placed at (2.54, -9.15), 6.3 m out from
  // the pond's own centre (8, -6) on a bearing (`ry: PI / 3`) that lands it squarely between frog3
  // (2.4, -6) and frog4 (5.2, -10.85) — 3.15 m clear of each rather than sharing either one's own
  // bearing — and 9.8 m from the angler at (8, -1), well past the frog ring's own 5.6 m radius. All
  // three hops land 0.55-3.35 m from the pond's own centre, well inside its 4.5 m radius and short of
  // the reeds (5.0 m out) — closer in than any other skipper in the set, since this pond is the
  // smallest water body any of them use.
  //
  // A headless probe (`game.start('new')`, `game.travel(6, 'from-hub')`, 2600 simulated frames) found
  // the nearest static box 6.4 m clear (the weaver's own stump at (4, -16)) and confirmed no physics box
  // sits anywhere near the pond itself, same as the ducks and dragonflies already bank on there. The
  // frogs' own leash (4 m from each one's ring anchor) can occasionally bring one within a couple of
  // metres of this spot, same as it can of each other already — `Physics.blocked()` treats the
  // skipper's own circle like any other, and a frog just picks a different hop rather than overlapping
  // it, so nothing here can actually collide.
  //
  // Built right before `forestRegion()`, after everything else in this wood that draws off the shared
  // seeded `r()` — `makeHuman()` and `randomPerson()` both pull from it unconditionally, and anything
  // built earlier here would have had its own timing-sensitive pick shifted by it.
  { const pondSkipWard = makeWardrobe(r, { shirts: [0x4a8a6a, 0x6a4a8a], pants: [0x2e3a2e, 0x3a2a3a] });
    const pondSkipper = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, wardrobe: pondSkipWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false }); W.add(pondSkipper.group);
    game.npcs.push(new StoneSkipper(game, pondSkipper, { x: 2.54, z: -9.15, ry: PI / 3,
      cries: ["Three's my best, same as everywhere else this works.", "Careful, puss — the glow doesn't mean warm.", 'Dad skips at the lake back home. Says this pond skips better.'] })); }

  // Victorian's belfry and the stepping-stone glade's own owls, fairies and fireflies have all had
  // something living up in the dark since early on, but the hollow oak itself — this wood's own home
  // portal, standing since world 6 was first built — never got a single thing roosting in its own
  // canopy. **Three bats now circle just above the oak's own treetop**, flitting the same wingbeat
  // loop the Neighborhood's dusk sky and Victorian's belfry already use.
  //
  // Reuses `makeBat()` (56-npcs-wild.js) and the exact same `Flyer` controller (`cx`, `cz`, `r`, `h`,
  // `speed`, `bob`, `wobble`, `phase`, `cw`) the pond's own dragonflies, the glade's fairies and the
  // butterflies above already lean on. Centred on the oak itself (0, 50) at h=10.2 — above the oak's
  // own topmost leaf sphere (local y=7.2, radius 2.4, so topping out at 9.6) and far above its own
  // physics box (half-height 2.2, so topping out at 4.4) — with a 1.6 m radius, tucked in close over
  // the canopy rather than the wider loops the dragonflies and fairies use elsewhere in this glade. No
  // physics box of its own: nothing on the ground can ever reach this high, the same reasoning the
  // belfry's own bats already relied on. `Flyer`'s own `h` is added to `ground0(x, z)` at runtime, the
  // same local-origin height `makeHollowOak()`'s own leaf spheres use before the whole oak group is
  // itself lifted onto the terrain by `oak.position.y` below, so the two line up without any extra
  // adjustment for this slope.
  //
  // Unlike the Victorian belfry trio (still a plain, ungreetable loop up at sixty feet), Victorian's
  // canal dragonflies and this wood's own pond dragonflies both picked up a "say hello" member in the
  // last two rounds, and every other flock in the game by now answers the cat the same way. The
  // canopy here sits low enough (h=10.2, a third the belfry's height) that the same treatment reads
  // fine: the first of the three now does too, same `addInteractable` keyed off its own rig, same
  // 2.1 m radius every other flyer-friend already uses (the proximity check only compares `x`/`z`, so
  // the cat catches it passing underneath the oak same as every dragonfly/butterfly credit before it).
  //
  // Built dead last, right after the pond's own stone skipper and right before `forestRegion()`, for
  // the reason every other addition at the end of a world's build function already gives: `Flyer`'s
  // own constructor draws unconditionally from the *shared* `rnd()` sequence, and anything built
  // earlier in this wood would have had its own timing-sensitive pick shifted by it. `forestRegion()`,
  // `makeHorizon()`, `makeHollowOak()` and `makeDayNight()` below draw only from this wood's own seeded
  // `r()` or nothing at all, never the shared `rnd()`, so nothing after this point shifts either.
  let friendlyOakBat = null, secondOakBat = null, thirdOakBat = null;
  for (let bi = 0; bi < 3; bi++) {
    const batRig = makeBat({ phase: bi * 2.1 });
    game.npcs.push(new Flyer(game, batRig, { cx: 0, cz: 50, r: 1.6, h: 10.2, speed: 1.6 + bi * 0.3, bob: 0.3, wobble: 0.5, cw: bi % 2 === 0, phase: bi * 2.1 }));
    if (bi === 0) friendlyOakBat = batRig;
    if (bi === 1) secondOakBat = batRig;
    if (bi === 2) thirdOakBat = batRig;
  }
  { const oakBatId = game.namedFriend('oak-bat');
    game.addInteractable({ obj: friendlyOakBat.group, radius: 2.1, label: () => 'Say hello to the bat', onUse: () => {
      game.befriend(oakBatId); SFX.chitter(); game.hearts(friendlyOakBat.group.position.x, friendlyOakBat.group.position.y, friendlyOakBat.group.position.z, 3);
      game.toast('🦇 "*loops once, lower than it needs to, then straight back up into the leaves*"'); } }); }
  // The oak's canopy holds three bats on the same orbit, counter-rotating in pairs (`bi % 2 === 0`); only
  // the first got a "say hello" when the trio was built. The second (`bi === 1`, counter-rotating since
  // `bi % 2 === 0` is false on the odd index) now answers too, same mechanism, same `game.namedFriend` +
  // `game.addInteractable` keyed straight off its own rig, no new mesh, no new physics box, no new `rnd()`
  // draw — the capture above calls nothing, so nothing built later in this wood shifts.
  { const oakBat2Id = game.namedFriend('oak-bat-2');
    game.addInteractable({ obj: secondOakBat.group, radius: 2.1, label: () => 'Say hello to the bat', onUse: () => {
      game.befriend(oakBat2Id); SFX.chitter(); game.hearts(secondOakBat.group.position.x, secondOakBat.group.position.y, secondOakBat.group.position.z, 3);
      game.toast('🦇 "*peels off from the other two, circles the oak alone, then slips back into formation*"'); } }); }
  // The third and last bat (`bi === 2`, co-rotating with the first again since `bi % 2 === 0` is true on
  // the even index) now answers too, closing the oak's trio out — every bat on this canopy can be greeted.
  // Same mechanism as the other two: `game.namedFriend` + `game.addInteractable` keyed straight off its
  // own rig, no new mesh, no new physics box, no new `rnd()` draw.
  { const oakBat3Id = game.namedFriend('oak-bat-3');
    game.addInteractable({ obj: thirdOakBat.group, radius: 2.1, label: () => 'Say hello to the bat', onUse: () => {
      game.befriend(oakBat3Id); SFX.chitter(); game.hearts(thirdOakBat.group.position.x, thirdOakBat.group.position.y, thirdOakBat.group.position.z, 3);
      game.toast('🦇 "*does one last wide loop around the oak, then folds its wings and settles into the dark*"'); } }); }
  // the grasshopper (round 880) proved this wood's own forest floor can host a "perched; only animates"
  // critter with no new controller at all, but nothing in this whole game had ever been a caterpillar —
  // not even the ladybug's long line of beetle cousins covers it. **One now rides a leaf on the forest
  // floor south of the stepping-stone glade**, a little travelling hump running from tail to nose and
  // back, feelers swaying, without ever actually leaving its spot.
  //
  // New `makeCaterpillar()` (56-npcs-wild.js, right after the grasshopper it's grouped with): six
  // shrinking segments in a row, a pale band on every other one, two thread feelers on the head
  // segment — the same "perched; only animates" trick the grasshopper, the owls and the field ladybug
  // before it all settled on. A plain `rig.group.position.set()`, no `Hopper`, no physics box, its
  // ripple timed off the world clock `t` alone inside a local `U.push`. It draws nothing from either
  // the shared `rnd()` or this wood's own seeded `r()`, so nothing built earlier in this file shifts
  // because of it, and it could as easily have gone in first as dead last.
  //
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses: `game.start('new')`,
  // `game.travel(6, 'from-hub')`, then a grid scan of the open forest floor — radius 10-55, short of
  // the radius (58) where `forestRegion()`'s own fill takes over — against every one of this wood's 679
  // physics boxes and all 122 of its NPCs) found (14, -52) clearest: 7.72 m from the nearest box, 7.21 m
  // from the nearest wandering soul and 7.21 m from the nearest other interactable (the grasshopper's
  // own "Say hello", 8 m further up the floor) — comfortably past the 1.6 m radius this one uses too.
  { const cx = 14, cz = -52;
    const rig = makeCaterpillar(); rig.group.position.set(cx, P.ground0(cx, cz) + 0.02, cz); rig.group.rotation.y = 2.3; W.add(rig.group);
    U.push((dt, t) => rig.animate(0, false, dt, t));
    const caterpillarId = game.namedFriend('woods-caterpillar');
    game.addInteractable({ obj: rig.group, radius: 1.6, label: () => 'Say hello to the caterpillar', onUse: () => { game.befriend(caterpillarId); SFX.chitter(); game.hearts(cx, 0.15, cz, 3); game.toast('🐛 "*rears its head segment up for a look, feelers quivering, then settles back onto the leaf*"'); } }); }

  // every autumn-flavoured corner of this wood (the giant mushrooms, the fairy ring, the hollow oak)
  // has had its own look for rounds now, but nothing in the whole glade was ever a pile of leaves — the
  // one thing you would actually expect underfoot in a forest. A boy now kneels beside a heap of them on
  // the quiet forest floor south-east of the fairy ring, patting it back into shape. `makeLeafPile()`
  // (new, 62-props-nature.js, next to `makeHollowLog`): a squashed four-sphere mound for bulk plus 22
  // scattered chunky leaf blades in a mixed autumn palette, the same "flat shapes built chunky enough to
  // read, not thin enough to ink" rule the cupcakes' own sprinkles already rely on. The boy is a plain
  // `Kneeler` (55-npcs.js), the same controller the hopscotch chalker and every world's own skateboard
  // kid already use — `greetable()` wires his own "Say hello" prompt automatically, no extra code needed.
  //
  // A headless probe (`game.start('new')`, `game.travel(6, 'from-hub')`, then 3600 simulated frames
  // sampling every NPC's own position every 30th frame) swept candidate points on the open floor against
  // every one of this wood's physics boxes and every one of those samples: (24, -18) came back clearest
  // of the lot — 8.85 m from the nearest other box and 10.0 m from the nearest wandering soul — well
  // south-east of the fairy ring (0, 0, r18) and clear of the hollow oak's own path (the `zones.addSpan`
  // strip below, -3..3 in x).
  { const lpx = 24, lpz = -18;
    const pile = makeLeafPile(r); placeT(game, U, pile, lpx, lpz, r() * TAU);
    boxT(game, lpx, lpz, 0.8, 0.4, 0.8, { cam: false });
    const kx = lpx - 1.4, kz = lpz - 1.8;
    const rakeWard = makeWardrobe(r, { shirts: [0xd9822b, 0x5a8a4a, 0x8a5a3a] });
    const raker = makeHuman({ ...randomPerson(r, { child: true, female: r.chance(0.5), wardrobe: rakeWard }), backpack: null });
    W.add(raker.group);
    game.npcs.push(new Kneeler(game, raker, { x: kx, z: kz, ry: atan2(lpx - kx, lpz - kz),
      cries: ["Pile's nearly big enough — one good jump would ruin it, mind.", 'Careful, puss — four hours of raking, don\'t you dare.', 'Every leaf in this whole glade ends up here eventually.'] })); }

  // Rounds 1065-1067 gave Robot City a courier-bot, Candy Land a gingerbread courier and Sunny Shore a
  // supply runner; the night log noted Frosty Peak and Whisper Woods still had nobody delivering
  // anything. **A basket courier now carries a mushroom-and-preserves round in a slow square loop on
  // the forest floor south-east of the fairy ring,** pausing at each corner for a line before trudging
  // on to the next. *"Chanterelles for the knitter, blackberry jam for the treehouse."* *"Mind the
  // roots, puss — I've turned an ankle on this round before."* *"Basket's lighter on the way back.
  // Always is."*
  //
  // No new mesh and no new controller: an ordinary `makeHuman()` with the same earthy wardrobe this
  // wood's own leaf-raking boy already wears, and `Patroller` (55-npcs.js) — already driving every
  // other world's own courier before this one — calls `greetable()` itself, so no extra wiring was
  // needed to make the runner a friend.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `elements.get('enter').listeners.click[0]()`, `game.travel(6, 'from-hub')` waited out for real
  // against `game.worldIndex`, then 3600 simulated frames sampling every NPC's own live position every
  // 10th frame) swept 6x6 and 8x8 m square loops across the forest floor at 1-2 m steps, checking the
  // whole perimeter of each candidate, not just its four corners. This wood is far denser with props
  // and wandering animals than the beach or the mountain — nothing came back anywhere near as clear as
  // earlier rounds found elsewhere — but an 8x8 loop centred (6, -31) held up best: every point on its
  // own perimeter at least 3.32 m from the nearest of this wood's own physics boxes (a tree trunk near
  // (12, -39) is the closest) and at least 3.0 m from every sampled NPC position over that same 60 s
  // sweep (the reading sitter at (14, -32) is the closest soul) — comfortably inside the radius (58)
  // where `forestRegion()`'s own procedural fill takes over, clear of the fairy ring, the kite kid, the
  // forager and the leaf pile built above.
  //
  // Built dead last of everything this wood adds, right after the leaf pile above: `makeHuman()` and
  // `randomPerson()` both draw off this wood's own shared `r()` sequence unconditionally, and anything
  // built earlier would have had its own timing-sensitive pick shifted by it.
  { const points = [[2, -35], [10, -35], [10, -27], [2, -27]];
    const courierWard = makeWardrobe(r, { shirts: [0xd9822b, 0x5a8a4a, 0x8a5a3a], pants: [0x3a4a2e, 0x4a3a28] });
    const courier = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: false, wardrobe: courierWard }),
      hat: r.chance(0.5) ? 'cap' : null, backpack: 0x5a4a3a });
    W.add(courier.group);
    const courierLines = ["Chanterelles for the knitter, blackberry jam for the treehouse.", "Mind the roots, puss — I've turned an ankle on this round before.", 'Basket\'s lighter on the way back. Always is.'];
    game.npcs.push(new Patroller(game, courier, { points, speed: 0.9, pause: [1.3, 1.9], pauseAll: true, loop: true, r: 0.35, height: 1.8,
      cries: courierLines, cryIcon: '🧺' })); }

  // A fallen pinecone now lies tipped on its side in the leaf litter south-west of the fairy ring,
  // as if it rolled off a branch overhead and stopped there. `makePinecone()` (62-props-nature.js,
  // new) is pure static mesh — no physics box, no greeting, no `userData.update` — the same kind of
  // walk-past scenery as a beach shell or an ice crystal, and the only prop in the whole game that
  // takes no random generator at all: no draw from the shared global `rnd()` sequence or this wood's
  // own seeded `r()`, so it can be placed anywhere in the build without nudging a single later draw.
  // A headless probe (`game.travel(6, 'from-hub')` waited out for real against its own portal-fade
  // timer, then 3600 simulated frames sampling every NPC's own position every 10th frame) swept a 1 m
  // grid of the forest floor's south-west quadrant against all 783 of this wood's own physics boxes
  // (knee-to-head band only) and every sampled NPC position: (-22, -36) came back clearest — 5.83 m
  // from the nearest box, 6.00 m from the nearest soul and 17.3 m clear of the nearest `game.zones`
  // rectangle's own edge, flat ground (under 4 cm of slope across its own footprint), well short of
  // the radius (58) where `forestRegion()`'s own procedural fill takes over.
  placeT(game, U, makePinecone(), -22, -36, 0.9);

  // The notice nailed to the inner-ring tree at (26, 4) (round 465) reads "LOST: one entire winter's
  // stash of acorns... — A Squirrel", but nothing was ever actually dropped to go with it. **A small
  // pile of acorns now lies spilled in a quiet patch of leaf litter east of the clearing**, a couple
  // tipped onto their sides, as if whoever was carrying them set them down and never came back.
  // `makeAcornStash()` (62-props-nature.js, new) reuses the exact tapered-sphere-body-and-conical-cap
  // acorn the draughts table's own playing pieces already use, just six of them loosely clustered
  // instead of lined up on a board. Pure static mesh, no physics box, no `userData.update` and no
  // random generator at all — not the shared global `rnd()`, not this wood's own seeded `r()` — so it
  // can be dropped in anywhere without nudging a single later timing-sensitive draw.
  // A headless probe (`game.start('new')` then `game.travel(6, 'from-hub')` waited out for real
  // against its own portal-fade timer, then 3600 simulated frames sampling every NPC's own position
  // every 10th frame) swept a 1 m grid of the hand-built core against all 322 of this wood's own
  // physics boxes in the knee-to-head band and every sampled NPC position: (10, -4) came back
  // clearest — 4.37 m from the nearest box, 9.92 m from the nearest soul, clear of every `game.zones`
  // rectangle and on flat ground (no measurable slope across its own footprint).
  placeT(game, U, makeAcornStash(), 10, -4, -0.4);

  // `Conkers` (55-npcs.js, debuted the Neighborhood round 1844, then Victorian 1845, Candy Land 1846,
  // Robot City 1847, Sunny Shore 1848 and Frosty Peak 1849) makes its seventh and last stop here, on
  // a clear stretch of woodland floor south-east of the pond. No new controller or rig: the same
  // class, fed from this wood's own seeded `r()` for wardrobe and `t0`, and — same workaround every
  // other stop on this rollout needs — no `cries` handed to the constructor, since `Conkers.update()`
  // re-rolls its own shout timer off the *shared* `rnd()` on every expiry regardless of seed; the
  // toast runs off a local `U.push` timer keyed to this wood's own `r()` instead, same trick every
  // other vignette in this file already uses.
  //
  // A headless probe (`game.start('new')`, `game.travel(6, 'from-hub')`, 3600 settling frames so
  // every deer, fox, frog, owl, fairy and butterfly had settled, then a 1 m grid sweep of the band
  // clear of `game.zones.blocked()` — radius 10-50, short of the radius (58) where `forestRegion()`'s
  // own procedural fill takes over — against every physics box, circle and settled NPC's own
  // position, the top 20 candidates refined to a half-metre grid and tracked across an independent
  // 8000-frame window each, since this wood's own crowd wanders enough that a single settle snapshot
  // isn't trustworthy on its own) found (20, -21.5) clearest: 7.23 m from the nearest box, circle or
  // wandering soul throughout the whole tracked window, at radius 29.36 from the origin. Ground there
  // is flat (`ground0` returns 0 for a 2 m square centred on it), so no terrain work was needed.
  // Wardrobe (shirts 0x6a8a2a/0xd1573a, shared pants 0x3a4a3a/0x2e3a28, shoes 0x3a2a1e/0x2a2018)
  // checked against every `shirt:`/`shirts:` literal already in this wood's own build — no exact
  // match on either.
  //
  // `node test/run.mjs` ran clean: exit 0, every check `ok`, 0 console warnings, no `FAIL` anywhere.
  // No visual check was possible in this environment (no browser, no Playwright), so whether the
  // swing reads clearly against this far woodland floor is unverified — the usual caveat every round
  // like this carries. All seven worlds now have their own conkers duel.
  { const ckWX = 20, ckWZ = -21.5, ckWGap = 2.0;
    const ckWWardA = makeWardrobe(r, { shirts: [0x6a8a2a], pants: [0x3a4a3a, 0x2e3a28], shoes: [0x3a2a1e, 0x2a2018] });
    const ckWWardB = makeWardrobe(r, { shirts: [0xd1573a], pants: [0x3a4a3a, 0x2e3a28], shoes: [0x3a2a1e, 0x2a2018] });
    const ckWA = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, wardrobe: ckWWardA }), hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    const ckWB = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, wardrobe: ckWWardB }), hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(ckWA.group); W.add(ckWB.group);
    game.npcs.push(new Conkers(game, ckWA, ckWB, { cx: ckWX, cz: ckWZ, gap: ckWGap, t0: r() * 10 }));
    greetable(game, { rig: ckWA }); greetable(game, { rig: ckWB });
    const ckWLines = ['🌰 "Picked it myself, off the biggest oak in the hollow."', '🌰 "Threaded the string through with a bootlace - took three tries."', '🌰 "The fairies won\'t touch conkers. Says they\'re bad luck to carry off."'];
    let ckWCryT = r.range(4, 9);
    U.push((dt) => { ckWCryT -= dt; if (ckWCryT <= 0) { ckWCryT = r.range(9, 16); const c = game.cat.group.position; if (dist2(ckWX, ckWZ, c.x, c.z) < 400) { game.toast(r.pick(ckWLines), 2400); SFX.talk(); } } }); }

  // Freeze dance rollout, stop five of seven: round 2055 introduced `FreezeDancer` (55-npcs.js,
  // right after `DuckDuckGoose`) in Robot City, and rounds 2056-2058 carried it to Victorian, Sunny
  // Shore and Frosty Peak in turn — a kid dances a loose, bouncy beat then freezes dead still on a
  // lopsided pose for a few seconds before the beat picks back up. No new controller here either:
  // the same class, which places its own rig off `game.physics.ground0()` in its constructor, so
  // this wood's own gentle floor needed no extra terrain handling at all.
  //
  // A headless probe (`game.start('new')`, `game.load(6, 'from-hub')` directly, 3600 settling
  // frames so every deer, fox, frog, owl, fairy, butterfly, the scooter kid, the conkers pair and
  // everything else in this wood's own hand-built core had settled, then a second pass sampling
  // every live NPC's own *world-space* position — via `getWorldPosition()`, not raw local
  // `rig.group.position`, since a parented rig like the scooter kid's own would otherwise read as
  // sitting at the scooter's own local origin — every 15th frame over 9000 more frames to build a
  // point cloud of everywhere anyone had actually stood or walked) swept a grid of this wood's own
  // floor (radius 8-54, held a few metres short of the radius (58) where `forestRegion()`'s own
  // procedural fill takes over, since that margin is what every earlier stop on this rollout also
  // kept) against `game.zones.blocked()`, every live physics box (knee-to-head band), every other
  // interactable's own greet/look circle (so as not to repeat the east rock's own round-626
  // close-call with the wandering soul) and that whole tracked cloud, then refined the best
  // candidates to a half-metre grid. `(38, -38)` came back clearest: 3.80 m from the nearest box,
  // 5.95 m from the nearest tracked soul and 4.22 m from the nearest other interactable's own
  // circle, radius 53.7 — comfortably short of the 54 m search cap and the 58 m hand-off, clear of
  // the four hand-placed rocks, the scooter kid's own (22,10)-(30,10) run and the conkers pair at
  // (20, -21.5). Ground there runs a gentle 1.06-1.22 m across a 2 m square with no cliff or step.
  //
  // Shirt colour (0xff2a8a, the same hot pink Robot City's, Victorian's, Sunny Shore's and Frosty
  // Peak's own dancers already wear) checked against every `shirt:`/`shirts:` literal already in
  // this wood's own build — no exact clash. Built dead last of everything this wood adds before the
  // procedural fill below, the same tail-end spot every round like this uses: `makeHuman()`/
  // `randomPerson()` both draw off this wood's own shared `r()` sequence unconditionally, and a
  // fresh rig built any earlier would have shifted every random pick already placed above it.
  {
    const fdx = 38, fdz = -38, fdry = atan2(0 - fdx, 0 - fdz);
    const fdWard = makeWardrobe(r, { shirts: [0xff2a8a] });
    const dancer = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, wardrobe: fdWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false,
      blinkT0: r.range(1, 5), idleT0: r.range(3, 11), sway0: r.range(0, TAU) });
    W.add(dancer.group);
    game.npcs.push(new FreezeDancer(game, dancer, { x: fdx, z: fdz, ry: fdry, t0: r.range(0, 10), cryT0: r.range(5, 10),
      cries: ['Froze you! ...wait, you don\'t move anyway.', 'Bet you can\'t hold still as long as me.', 'The beat always comes back. Always.'] }));
  }

  // Boxer rollout, stop seven of seven — the last: round 2162 introduced `Boxer` (55-npcs.js) in the
  // Neighborhood, and rounds 2164-2168 carried the same unchanged controller to Candy Land, Robot
  // City, Victorian, Sunny Shore and Frosty Peak in turn. This wood's own open floor south of the
  // conkers pair and the freeze dancer takes the guard-and-combo stance the same way every other
  // flat-enough patch already has, so a local now stands out there too, red gloves up, bouncing
  // lightly from foot to foot, who throws a quick jab-cross combo every couple of seconds. No new
  // code: the same `Boxer` class and its glove geometry are reused outright.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.travel(6, 'from-hub')`, 3600 settling frames so every deer, fox, frog,
  // owl, fairy, butterfly, the drake and hen, the conkers pair and the freeze dancer above had all
  // settled, then a second pass sampling every live NPC's own *world-space* position — via
  // `getWorldPosition()` — every 15th frame over 9000 more frames to build a 136,200-point position
  // cloud) swept a 2 m grid of this wood's own floor (radius 10-54, short of the radius (58) where
  // `forestRegion()`'s own procedural fill takes over) against `game.zones.blocked()`, this wood's
  // own 375 physics boxes and 258 physics circles plus that tracked cloud, then refined the best
  // candidate first to a 0.5 m grid and then to a 0.25 m grid. `(34, -36.5)` came back clearest:
  // 6.77 m from the nearest tracked box, circle or cloud point throughout the whole window, radius
  // 49.88 — comfortably short of the 54 m search cap and the 58 m hand-off, and well clear of the
  // freeze dancer at (38, -38) and the conkers pair at (20, -21.5). Ground there is flat (`ground0`
  // returns exactly 0 across a 2 m square centred on it), so no terrain work was needed. Shirt colour
  // 0x3a6a4a and pants colour 0x2a2420 checked by hand against every `shirt:`/`shirts:`/`pants:`
  // literal already in this wood's own build — no exact clash on either; the glove colour is the
  // shared class's own fixed red, unchanged.
  //
  // Built dead last of everything this wood adds, right before `forestRegion()`'s own procedural
  // fill, the same tail-end spot every round like this uses: `makeHuman()`/`randomPerson()` both
  // draw off this wood's own shared `r()` sequence unconditionally, and a fresh rig built any earlier
  // would have shifted every random pick already placed above it. `rand: r` is passed through to
  // `Boxer` itself too, the same spare-the-sequence trick every vignette above it already needs.
  //
  // `node dimension-cat/test/run.mjs` ran clean: exit 0, every check `ok`, 0 console warnings, no
  // `FAIL` anywhere, "every NPC is in the scene graph" held, and this wood's own friend total rose by
  // exactly one to meet. No visual check was possible in this environment (no browser, no
  // Playwright), so whether the guard-and-combo cycle reads clearly against the forest floor is
  // unverified — the usual caveat. `Boxer` has now reached all seven worlds; this rollout is done.
  { const fbxx = 34, fbxz = -36.5, fbxry = atan2(0 - fbxx, 0 - fbxz);
    const fbxWard = makeWardrobe(r, { shirts: [0x3a6a4a], pants: [0x2a2420] });
    const fbxRig = makeHuman({ ...randomPerson(r, { wardrobe: fbxWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false,
      blinkT0: r.range(1, 5), idleT0: r.range(3, 11), sway0: r.range(0, TAU) });
    W.add(fbxRig.group);
    game.npcs.push(new Boxer(game, fbxRig, { x: fbxx, z: fbxz, ry: fbxry, rand: r, t0: r.range(0, 10), cryT0: r.range(9, 16), punchT0: r.range(0.8, 2.2),
      cries: ["Keep that guard up, puss \u2014 one-two, one-two!", "Footwork, footwork, never flat-footed.", "No ring out here, just the open grass. Still counts."] })); }

  // potter, glassblower, clockmaker, tailor, cobbler, chandler and whittler have all had a craft of
  // their own across these seven worlds, but none of them worked cane. **A basket weaver now sits
  // cross-legged on the forest floor east of the glade**, a half-finished basket on the ground
  // between her knees — nine cane spokes ringing a flat base, a woven wall climbing row by row as
  // she works a flat strip through the rim with one hand, a loose coil of spare reed held against
  // her lap with the other. When the wall reaches the spokes' own height, a puff of chaff and a
  // fresh reed tone starts the next one from nothing.
  //
  // New controller `BasketWeaver` (55-npcs.js, appended at the end of the file). The basket itself is
  // built directly in the constructor, the same inline-bench trick `Cobbler` already uses rather than
  // a separate prop function, since nothing else in the game needs to reuse it. The growing wall is a
  // unit-height cylinder scaled and repositioned every frame exactly like `Potter`'s own clay; the
  // rim strip's own twist is the same small-amplitude `sin()` shape `Knitter`'s needles already use,
  // just wider since it threads a flat strip rather than clicking a needle pair.
  //
  // A headless probe (`game.start('new')`, `game.load(6, 'from-hub')` directly, 3600 settling frames
  // so every deer, fox, frog, owl, fairy, butterfly, the scooter kid, the conkers pair, the freeze
  // dancer and the boxer above had all settled, then a second pass sampling every live NPC's and the
  // squirrel's own world-space position every 15th frame over 9000 more frames into a 166,200-point
  // cloud) swept a 2 m grid of this wood's own floor (radius 8-50, short of the radius (58) where
  // `forestRegion()`'s own procedural fill takes over) against `game.zones.blocked()`, all 717 of
  // this wood's own physics boxes and 276 physics circles plus that cloud, then refined the best
  // candidate to a 0.5 m grid. `(42, 20.5)` came back clearest: 4.12 m clear at the seated spot and
  // 3.87 m clear at the basket's own offset point 0.45 m in front, radius 46.74 from the origin —
  // comfortably short of the 50 m search cap and the 58 m hand-off, clear of the freeze dancer at
  // (38, -38) and the boxer at (34, -36.5). Ground there runs 0.91-1.12 m across a 2 m square, a
  // gentle slope with no cliff or step.
  //
  // Shirt colour 0x90a7b2 (a dusty blue-grey) checked 98 RGB units clear and pants colour 0x92610b
  // (a burnt-sienna brown) 126 units clear of every `shirts:`/`pants:` literal already in this wood's
  // own build.
  { const bwx = 42, bwz = 20.5, bwry = atan2(0 - bwx, 0 - bwz);
    const bwWard = makeWardrobe(r, { shirts: [0x90a7b2], pants: [0x92610b] });
    const bwRig = makeHuman({ ...randomPerson(r, { female: true, child: false, wardrobe: bwWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false,
      blinkT0: r.range(1, 5), idleT0: r.range(3, 11), sway0: r.range(0, TAU) });
    W.add(bwRig.group);
    game.npcs.push(new BasketWeaver(game, bwRig, { x: bwx, z: bwz, ry: bwry, t0: r.range(0, 10), cryT0: r.range(4, 9), growT0: r.range(0, 6), period0: r.range(15, 20),
      cries: ["Willow bends easy if you soak it first.", "Nine spokes and not one short \u2014 doesn't balance otherwise.", "Mind your claws, puss, there's nothing in there to bat at yet."] })); }

  forestRegion(game, U, r, 58, WOODS_LIMIT - 8);
  makeHorizon(game, r, { clear: WOODS_LIMIT + 8, hills: true, hill: 0x2f4a30, rock: 0x3a4a3a, rock2: 0x44505a, snow: 0xdfe8f0, snowLine: 52, peaks: 28, woodCount: 460, woodBand: 44, woodHue: [0.26, 0.36], woodLight: [0.1, 0.2], trunk: 0x3a2a1c });
  // hollow oak home (north end of the stepping-stone path)
  const oak = makeHollowOak(game, 0, 50, PI, () => game.travel(0, 'from-forest'), 'Crawl back to the Neighborhood');
  oak.position.y = P.ground0(0, 50); U.push(oak.userData.update);
  const C = game.collectibles;
  C.add('star', 8, -6, P.ground0(8, -6) + 0.5); C.add('fish', -18, 8); C.add('yarn', 20, -24); C.add('mouse', -30, 26); C.add('star', 30, 12); C.add('fish', 4, 20); C.add('yarn', -34, -28); C.add('mouse', 24, -2);
  // Four collectible models have done every world's own rounds of fish, yarn, mouse and star since
  // round 1 — a fifth type, `catnip`, now exists (65-collectibles.js) and gets its first placement
  // in the one world that grows the stuff. A small tied sprig of five leaves sits in the quiet
  // clearing east of the fairy ring, far enough out that nothing here had ever claimed the spot.
  // A headless probe (`game.start('new')`, `game.load(6, 'from-hub')` directly, then 3600 simulated
  // frames so every frog, fairy, hedgehog and wandering soul in this wood had settled) swept a 1 m
  // grid of the hand-built core (radius <= 50, short of the radius (58) where `forestRegion()`'s own
  // procedural fill takes over) against all 721 of this wood's own physics boxes (knee-to-head band
  // only) and every one of its 198 NPCs' own position: (43, 12) came back clearest among the spots
  // also clear of every `game.zones` rectangle (the fairy ring at (0, 0) keeps a zone of its own,
  // which the very first candidate this probe liked, (-12, 16), turned out to sit inside) — 9.43 m
  // clear of the nearest box or wandering soul, at radius 44.7 from the glade's own origin, well
  // short of the hand-off to procedural fill. Ground there (`ground0` = 1.242) needed no extra
  // grading: `Collectibles.add()` already looks terrain height up itself when no explicit `y` is
  // passed, the same as every other collectible on this list bar the glowing pond's own star above.
  C.add('catnip', 43, 12);
  game.fx.setAmbient({ count: 120, radius: 20, colors: [0xd4ff6a, 0xa8ff9a, 0xfff3a0], rise: 0.08, drift: 0.4, life: 5, height: 2.6, yMin: 0.3 });
  makeDayNight(game, U, W);
  // The Neighborhood's acorn cart (round 215), Candy Land's gumdrop cart (round 998), Robot City's
  // bolt cart (round 999), Victorian's apple cart (round 1000), Frosty Peak's pinecone cart (round
  // 1001) and Sunny Shore's shell cart (round 1002) were the only wagons in the game so far — Whisper
  // Woods was the last world without one. **It has its own now.** A kid kneels in a quiet clearing west
  // of the fairy ring, loading fallen toadstool caps into a rust-red wagon one at a time.
  // *"Six toadstool caps loaded already — the fairy ring always wants more for its table."*
  // *"Careful, puss — not a hollow log, this one, however much it looks like one."*
  //
  // No new mechanism: `makeWagon()` (60-props.js) and `Kneeler` (55-npcs.js) are the exact pairing
  // every other wagon already uses, just a rust-red bed (`0xb33b2e`) instead of cart-red, candy-pink,
  // steel-grey, bottle-green, frost-blue or sun-gold. `placeT`/`boxT` take the place of the flat-floor
  // towns' `place()`/`P.addBox()`, since this wood's floor is gently uneven everywhere, the same
  // terrain-aware pairing the leaf pile just above (and every other forest prop) already relies on.
  // `Kneeler`'s own constructor calls `greetable()` itself, so this is a placement, not a new build.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses, since
  // there's no browser here to look at it: `game.start('new')`, `game.travel(6, 'from-hub')` waited out
  // for real against `game.worldIndex`, then 3600 simulated frames sampling every NPC's own position
  // every 10th frame) swept a 0.5 m grid of the open forest floor (radius 10-55, short of the radius
  // (58) where `forestRegion`'s own fill takes over) against both those samples and all 432 ground-level
  // physics boxes of this wood's 732: (-29, -3) came back 6.27 m clear of the nearest box and 6.36 m
  // clear of the nearest wandering soul, at radius 29.2 from the origin and flat to within 6 cm across
  // the wagon's own footprint — clear of the fairy ring at (0, 0, r18), the big tree/firefly cluster
  // near (8, -6) and every other hand-placed landmark on this side of the wood.
  //
  // Built dead last, right after the day/night cycle hookup and right before the squirrel spawn point,
  // for the usual reason: `makeHuman()` and `randomPerson()` both draw off this wood's own shared `r()`
  // sequence unconditionally, and anything built earlier would have had its own timing-sensitive pick
  // shifted by it.
  { const hx = -29, hz = -3, wx = hx + 0.8, wz = hz, wry = atan2(hx - wx, hz - wz);
    const wagon = makeWagon(0xb33b2e); placeT(game, U, wagon, wx, wz, wry);
    const wagonWard = makeWardrobe(r, { shirts: [0x5a7a4a, 0x8a6a44, 0x6b4f8a], pants: [0x3a3a2a, 0x2e3a28] });
    const hauler = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, wardrobe: wagonWard }), backpack: null });
    W.add(hauler.group);
    game.npcs.push(new Kneeler(game, hauler, { x: hx, z: hz, ry: atan2(wx - hx, wz - hz),
      cries: ["Six toadstool caps loaded already — the fairy ring always wants more for its table.", "Careful, puss — not a hollow log, this one, however much it looks like one."] })); }
  // the Neighborhood, Candy Land, Robot City, Victorian, Sunny Shore and Frosty Peak all have a
  // `PaperPlaneKid` (55-npcs.js: a folded-paper dart that glides out on a lerped arc, then gets
  // rebuilt for the next throw) by now — Whisper Woods was the last world without one. **It has its
  // own now.** A kid stands on the open forest floor north-west of the fairy ring, folding curls of
  // birch bark into darts and sailing them out over the moss. *"Folds this one from a curl of birch
  // bark — paper never lasts past the dew up here."* *"Careful, puss — nose-first in the moss, this
  // one, same as every throw before it."* *"Longest glide yet — the gap in the canopy carries it
  // further than anywhere else in the wood."*
  //
  // No new mechanism: `PaperPlaneKid`'s own tiny folded-dart cone and lerp-with-a-sine-arc throw are
  // exactly what the other six worlds already use. Built from a plain `makeHuman()` + `randomPerson()`
  // off this wood's own seeded `r()`, the same pairing the leaf-pile raker and wagon hauler above
  // already use, rather than any special wardrobe helper (this wood has no cold-weather rig like
  // Frosty Peak's `kid()` to reuse). Its constructor calls `greetable()` itself, so the rig needed no
  // extra wiring to become a friend.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses,
  // since there's no browser here to look at it: `game.start('new')`, `game.travel(6, 'from-hub')`
  // waited out for real against `game.worldIndex`, then 3600 simulated frames sampling every NPC's own
  // position every 10th frame) swept a 1 m grid of the open forest floor (radius 10-50, short of the
  // radius (58) where `forestRegion()`'s own fill takes over) against both those samples and all 432
  // ground-level physics boxes of this wood's 732: (-46, 19) came back 8.17 m clear of the nearest box
  // and 9.06 m clear of the nearest wandering soul, at radius 49.8 from the origin and flat to within
  // 2 cm across the kid's own footprint — well clear of the wagon above, the leaf pile, the fairy ring
  // and every other hand-placed landmark on this side of the wood. Facing west (ry = -PI/2) sends the
  // plane's own 3 m throw to (-49, 19), itself still 10.72 m clear of the nearest box and 9.22 m clear
  // of the nearest wandering soul.
  //
  // Built dead last, right after the wagon above and right before the squirrel spawn point, so no
  // earlier timing-sensitive pick off this wood's own shared `r()` sequence was disturbed.
  { const pkx = -46, pkz = 19;
    const planeWard = makeWardrobe(r, { shirts: [0x8a6a44, 0x5a7a4a, 0x6b4f3a], pants: [0x3a3a2a, 0x2e3a28] });
    const planeKid = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, wardrobe: planeWard }), backpack: null });
    W.add(planeKid.group);
    game.npcs.push(new PaperPlaneKid(game, planeKid, { x: pkx, z: pkz, ry: -PI / 2,
      cries: ["Folds this one from a curl of birch bark — paper never lasts past the dew up here.", "Careful, puss — nose-first in the moss, this one, same as every throw before it.", "Longest glide yet — the gap in the canopy carries it further than anywhere else in the wood."] })); }
  // Candy Land, Robot City and Victorian all have a `Fiddler` (55-npcs.js) busking by now — Whisper
  // Woods, for all its owls, fairies and its own ukulele player south of the glade, never had a second
  // musician. **A fiddler now sits on a mossy log out past the fairy ring, sawing a bow across a tiny
  // violin tucked under the chin.** *"The ukulele player and I never play together — too far apart to
  // hear each other, which suits us both."* *"Careful, puss — four strings, no yarn to bat at."* *"Even
  // out here, something always stops to listen."*
  //
  // No new mechanism: `Fiddler` (55-npcs.js) and `makeFiddleCase()` (60-props.js) are reused verbatim
  // from Candy Land, Robot City and Victorian — only the wardrobe, case spot and lines are new.
  // `placeT`/`boxT` take the place of the flat-floor towns' `place()`/`P.addBox()` for the case, the
  // same terrain-aware pairing every other forest prop already relies on; `Fiddler`'s own constructor
  // sets its rig's height from `game.physics.ground0()` directly, so it needed no extra placement call.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses, since
  // there's no browser here to look at it: `game.start('new')`, `game.travel(6, 'from-hub')` waited out
  // for real against `game.worldIndex`, then 1200 simulated frames sampling every NPC's and the
  // squirrel's own position every 10th frame) swept a 1 m grid of the open forest floor (radius 10-55,
  // short of the radius (58) where `forestRegion()`'s own fill takes over) against both those samples
  // and all of this wood's 732 physics boxes: (51, -20) came back 10.5 m clear of the nearest box and
  // 10.8 m clear of the nearest wandering soul, at radius 54.8 from the origin — well past the wagon at
  // (-29, -3), the paper-plane kid at (-46, 19) and every other hand-placed landmark, which all sit on
  // the west side of the wood, and 6.6 m outside the nearest `game.zones` rect. Facing the wood's own
  // centre (ry = atan2(-fx, -fz)) puts the case at (51.7, -19.6), itself still 10.9 m clear of the
  // nearest box and 11.6 m clear of the nearest wandering soul.
  //
  // Built dead last, right after the paper-plane kid above and right before the squirrel spawn point,
  // for the usual reason: `makeHuman()` and `randomPerson()` both draw off this wood's own shared `r()`
  // sequence unconditionally, and anything built earlier would have had its own timing-sensitive pick
  // shifted by it.
  { const fx = 51, fz = -20, fry = atan2(-fx, -fz);
    const fiddleWard = makeWardrobe(r, { shirts: [0x5a7a4a, 0x6b4f8a, 0x8a6a4a], pants: [0x3a4a2e, 0x2a2a2a], shoes: [0x3a2a1e, 0x1e2020] });
    const fiddler = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3), wardrobe: fiddleWard }),
      hat: null, jacket: null, scarf: null, bag: null, backpack: null, glasses: r.chance(0.25) });
    W.add(fiddler.group);
    game.npcs.push(new Fiddler(game, fiddler, { x: fx, z: fz, ry: fry,
      cries: ["The ukulele player and I never play together — too far apart to hear each other, which suits us both.", 'Careful, puss — four strings, no yarn to bat at.', 'Even out here, something always stops to listen.'] }));
    const caseX = fx + 0.7, caseZ = fz + 0.4;
    placeT(game, U, makeFiddleCase(), caseX, caseZ, fry);
    boxT(game, caseX, caseZ, 0.64, 0.12, 0.24, { cam: false }); }
  // every other world's own vendor cluster runs to several stalls by now (Candy Land alone has five);
  // Whisper Woods has had only the one berry seller since round 926. An old herbalist now stands on a
  // quiet stretch of forest floor north-east of the glade, a hand-tied bundle of dried sage, lavender
  // and rosehip held up for anyone passing. *"Sage for the nerves, lavender for sleep — rosehip just
  // because it's pretty."* *"Careful, puss — dried, not catnip, whatever your nose is telling you."*
  // *"Every sprig picked within an hour's walk of this very spot."*
  //
  // No new mechanism: `Vendor` (55-npcs.js) is the exact pairing every other world's own stall keeper
  // already uses, holding `makeHerbBundle()` (new, 62-props-nature.js, right after `makeHoneyJarStand`)
  // in place of a basket or tray. `Vendor`'s own constructor skips `greetable()` on purpose ("the world
  // gives the vendor its own prompt"), so this one calls it explicitly straight after, the same fix the
  // berry seller's own round already used.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses, since
  // there's no browser here to look at it: `game.start('new')`, `game.travel(6, 'from-hub')` waited out
  // for real against `game.worldIndex`, then 2400 simulated frames sampling every NPC's own position
  // every 10th frame) swept a 2 m grid of the open forest floor (radius 10-54, short of the radius (58)
  // where `forestRegion()`'s own fill takes over) against both those samples and all of this wood's
  // physics boxes: (51, 17) came back 8.70 m clear of the nearest box and 10.44 m clear of the nearest
  // wandering soul, at radius 53.8 from the origin — on the opposite side of the glade from the fiddler
  // above (51, -20) and every other hand-placed landmark, with `game.zones.blocked` clear and the
  // ground flat to within 5 cm across the stall's own footprint.
  //
  // Built dead last, right after the fiddler above and right before the squirrel spawn point, for the
  // usual reason: `makeHuman()` and `randomPerson()` both draw off this wood's own shared `r()`
  // sequence unconditionally, and anything built earlier would have had its own timing-sensitive pick
  // shifted by it.
  { const hbx = 51, hbz = 17, hbry = atan2(-hbx, -hbz);
    const herbWard = makeWardrobe(r, { shirts: [0x6a7a4a, 0x5a4a6a, 0x7a6a4a] });
    const herbalist = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: true, wardrobe: herbWard }),
      apron: 0xd9c9a8, hat: 'flatcap', hatColor: 0x4a4030, bag: null, jacket: null, scarf: null, glasses: r.chance(0.4) });
    W.add(herbalist.group);
    const hv = new Vendor(game, herbalist, makeHerbBundle(), { x: hbx, z: hbz, ry: hbry, cryIcon: '🌿',
      cries: ["Sage for the nerves, lavender for sleep — rosehip just because it's pretty.", "Careful, puss — dried, not catnip, whatever your nose is telling you.", "Every sprig picked within an hour's walk of this very spot."] });
    game.npcs.push(hv); greetable(game, hv); }
  // Victorian, Candy Land, Robot City, the Neighborhood, Sunny Shore and Frosty Peak all have a street
  // organ grinder busking by now (55-npcs.js's `OrganGrinder`, fixed rounds back to read its own
  // physics box off `game.physics.ground0(ox, oz) + 0.68` rather than a bare 0.68, so it sits right on
  // a slope instead of floating or sinking) — Whisper Woods is the last of the seven left without one.
  // **A hand-cranked barrel organ now busks on the open forest floor east of the fiddler, well clear of
  // the stepping-stone path and the herbalist's own stall above.** *"Tuppence a tune — even the owls
  // stop to listen, once in a while."* *"Careful, puss — damp wood and brass gears, and this one's
  // never once made it out of these trees for a clean."* *"Thirty tunes in the barrel, and the moss
  // underfoot has never once thrown off the beat."*
  //
  // No new mechanism: `OrganGrinder` and `makeBarrelOrgan()` (60-props.js) are reused verbatim from the
  // six worlds that already have one — only the wardrobe, spot and lines are new.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `elements.get('enter').listeners.click[0]()`, `game.travel(6, 'from-hub')` waited out for real,
  // then 1800 simulated frames sampling every NPC's own position every 15th frame) swept a 2 m grid of
  // the open forest floor (radius 20-54, short of the radius (58) where `forestRegion`'s own fill
  // takes over) against both those samples and every one of the wood's own physics boxes, rejecting
  // anywhere `game.zones` already claims: (50.5, -11.5) came back best on a finer 0.5 m re-sweep of the
  // area, 8.03 m clear of the nearest box and 8.51 m clear of the nearest wandering soul (comfortably
  // past both the fiddler and the herbalist's stall above), at radius 51.8, on ground levelling out at
  // 0.78 m and varying only 3.1 cm across the grinder's own footprint.
  //
  // Built dead last, right after the herbalist above and right before the squirrel spawn point, for the
  // usual reason: `makeHuman()` and `randomPerson()` both draw off this wood's own shared `r()`
  // sequence unconditionally, and anything built earlier would have had its own timing-sensitive pick
  // shifted by it.
  { const gx = 50.5, gz = -11.5, gry = atan2(0 - gx, 0 - gz);
    const grindWard = makeWardrobe(r, { shirts: [0x6b8a5a, 0x5a4a6a, 0x8a6a4a], pants: [0x3a4a2e, 0x2a2a2a], shoes: [0x3a2a1e, 0x1e2020] });
    const grinder = makeHuman({ ...randomPerson(r, { female: r.chance(0.4), child: false, elder: r.chance(0.45), wardrobe: grindWard }),
      hat: 'flatcap', hatColor: 0x4a4030, bag: null, backpack: null, glasses: r.chance(0.2) });
    W.add(grinder.group);
    const organ = makeBarrelOrgan();
    game.npcs.push(new OrganGrinder(game, grinder, organ, { x: gx, z: gz, ry: gry, side: 1,
      cries: ['Tuppence a tune — even the owls stop to listen, once in a while.', "Careful, puss — damp wood and brass gears, and this one's never once made it out of these trees for a clean.", "Thirty tunes in the barrel, and the moss underfoot has never once thrown off the beat."] }));
    U.push(organ.userData.update);

    // Rounds 1273, 1323-1325 gave the four flat-floor worlds' organ grinders a monkey with a tin cup;
    // rounds 1337 and 1338 gave Sunny Shore's and Frosty Peak's the same once their own fixed-height
    // organ boxes learned to read the slope underneath them. **Whisper Woods' own organ grinder, busking
    // here since round 1026, finally gets its monkey too — tucked on the forest floor beside the organ,
    // same tin cup, same rattle.** All seven worlds now have one.
    //
    // Hand-built straight into this file exactly as the six earlier monkeys: no new `makeX()` in
    // 55-npcs.js or 56-npcs-wild.js, no `Wanderer`, no physics box of its own, and no `rnd()` draw at
    // all — every moving part (head turn, breathing, tail sway, the cup-rattle bursts) rides the world
    // clock `t` alone through a single `U.push`. `game.namedFriend('organ-monkey')` plus a
    // `game.addInteractable` keyed straight to its own group gives it the same greeting every other
    // bystander monkey answers.
    //
    // Position uses the same local offset as the six earlier monkeys (`localXZ`, 62-props-nature.js):
    // 0.55 m along the organ's own `side` offset and 1.0 m further out, rotated by this grinder's own
    // `gry`, and dropped onto the forest floor with `game.physics.ground0` rather than a flat y=0.
    //
    // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
    // `elements.get('enter').listeners.click[0]()`, `game.load(6, 'from-hub')`, then 3600 simulated
    // frames so every frog, firefly, butterfly, fox and wandering villager had settled) found the
    // computed spot (49.65, -10.74) sits 0.55 m from the nearest physics box (the organ's own — the
    // same deliberate overlap every earlier monkey sat at against its own organ), 11.03 m clear of the
    // nearest `game.zones` rectangle, and 1.14 m from the nearest other soul (the grinder himself, the
    // same close proximity every earlier monkey kept). Ground there levels out at 0.76 m with under
    // 2 mm of slope across the monkey's own small footprint.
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
      game.addInteractable({ obj: monkey, radius: 1.6, label: () => 'Say hello to the monkey', onUse: () => { game.befriend(monkeyId); SFX.chitter(); game.hearts(monkey.position.x, 0.3, monkey.position.z, 3); game.toast('🐒 *rattles the tin cup, chatters, and gives a passing firefly a hopeful look*'); } }); } }
  // Candy Land, Robot City, Victorian, the Neighborhood, Sunny Shore and Frosty Peak all have their own
  // `Magician` (55-npcs.js) by now; Whisper Woods was the last of the seven left without one. A
  // coin-vanishing performer now works a quiet, flat stretch of forest floor north-west of the glade,
  // well clear of the hollow oak, the wagon and every other hand-placed landmark on this side of the
  // wood. *"Nothing up this sleeve. Not even a firefly, and believe me, they get into everything out
  // here."* *"Watch closely, puss — the coin's gone. ...And it's back. Every time."* *"Not even the
  // owls have caught how it's done, and they don't miss much."*
  //
  // No new mechanism: `Magician` (55-npcs.js) reused verbatim a seventh time, closing out the set —
  // only the wardrobe (woodland greens and browns instead of the usual tailcoat) and the lines are new.
  // `Magician`'s own constructor already sets its rig's height straight from `game.physics.ground0()`,
  // the same terrain-aware convention the fiddler, herbalist and grinder above all rely on, so it
  // needed no `placeT`/`boxT` call of its own.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `elements.get('enter').listeners.click[0]()`, `game.travel(6, 'from-hub')` waited out for real,
  // then 2400 simulated frames sampling every NPC's and the squirrel's own position every 10th frame)
  // swept a 2 m grid of the open forest floor (radius 10-55, short of the radius (58) where
  // `forestRegion()`'s own fill takes over) against those 22,560 samples, all 734 of this wood's own
  // physics boxes, and every one of `game.zones`'s own rectangles, then re-swept the best quadrant at
  // 0.5 m: (-22, 49.5) came back clearest — 7.47 m from the nearest box, 16.79 m from the nearest
  // wandering soul, at radius 54.2 from the origin, on ground levelling out at 1.159 m with under 1.5 cm
  // of slope across a 0.5 m square — 22 m clear of the hollow oak at (0, 50), 38.8 m clear of the
  // paper-plane kid, and far past the fiddler, herbalist and grinder clustered on the wood's east side.
  //
  // Built dead last, right after the organ grinder above, for the usual reason: `makeHuman()` and
  // `randomPerson()` both draw off this wood's own shared `r()` sequence unconditionally.
  { const mx = -22, mz = 49.5, mry = atan2(0 - mx, 0 - mz);
    const magicianWard = makeWardrobe(r, { shirts: [0x3a4a2e, 0x5a7a4a, 0x4a3a2a], pants: [0x2a2a2a, 0x3a3a2a], shoes: [0x3a2a1e, 0x1e2020] });
    const magician = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: false, wardrobe: magicianWard }),
      hat: null, jacket: null, scarf: null, bag: null, backpack: null, glasses: r.chance(0.2) });
    W.add(magician.group);
    const magicLines = ["Nothing up this sleeve. Not even a firefly, and believe me, they get into everything out here.", "Watch closely, puss — the coin's gone. ...And it's back. Every time.", "Not even the owls have caught how it's done, and they don't miss much."];
    game.npcs.push(new Magician(game, magician, { x: mx, z: mz, ry: mry, cries: magicLines })); }
  // The Neighborhood, Candy Land, Robot City, Victorian, Sunny Shore and Frosty Peak all have their own
  // basketball hoop by now — Whisper Woods was the last of the seven left without one. **A kid in a
  // faded orange jersey now dribbles alone on a quiet stretch of forest floor, well south-west of
  // everything else in this wood,** lofting the ball up through a pole-mounted hoop before it drops
  // straight back into her waiting hand to dribble again. *"Floor's packed dirt and moss, not a proper
  // court, but it bounces true enough."* *"Mind your tail, puss — the net eats anything that strays too
  // close."* *"No teammates out here, just the echo off the trees."*
  //
  // No new prop and no new controller: the same `makeHoop()` (`60-props.js`) and `Baller` (`55-npcs.js`)
  // every other world already uses. The same terrain wrinkle Sunny Shore's and Frosty Peak's own rounds
  // already worked out applies here too: the hoop's own group and its pole's physics box both read their
  // height off `game.physics.ground0(hx, hz)` instead of a bare `0` — `Baller`'s own constructor already
  // does the same for its rig, so the controller itself needed no change.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `elements.get('enter').listeners.click[0]()`, `game.travel(6, 'from-hub')` waited out for real, then
  // 3600 simulated frames, then a 1 m grid of the open forest floor (radius 15-54, short of the radius
  // (58) where `forestRegion`'s own fill takes over) swept against all 734 of this wood's own physics
  // boxes, every one of `game.zones`'s own 224 rectangles, and all 129 NPCs' live positions) found
  // (-53, -3) clear for the hoop's own pole — radius 53.1 from the origin, 8.8 m from the nearest box
  // and 9.3 m from the nearest wandering soul — and (-53, -8.5) for the kid, 5.5 m further along the
  // hoop's own facing (the same offset every other world used), 8.5 m clear of the nearest box and
  // 6.0 m clear of the nearest NPC, on the quiet south-west side of the wood far from the wagon, the
  // paper-plane kid and every other hand-placed landmark. Ground drops gently from 1.31 m at the pole
  // to 0.99 m at the kid's own spot (about a 6% grade over the 5.5 m between them) but varies under
  // 7 cm across either one's own footprint.
  //
  // A second headless probe ran 2400 simulated frames with the game actually started, confirmed the new
  // `Baller` sits in the scene graph, watched all three phases (`dribble`, `rise`, `fall`) pass with the
  // ball's position staying finite throughout, then walked the cat up to the kid and confirmed the "Say
  // hi" prompt took `game.state.friends.size` from 0 to 1.
  //
  // Built dead last, right after the magician above, for the usual reason: `makeHuman()` and
  // `randomPerson()` both draw off this wood's own shared `r()` sequence unconditionally, and anything
  // built earlier would have had its own timing-sensitive pick shifted by it.
  { const hx = -53, hz = -3, bx = -53, bz = -8.5, bry = atan2(hx - bx, hz - bz), poleH = 2.55;
    const hy0 = P.ground0(hx, hz);
    const hoop = makeHoop(poleH); hoop.position.set(hx, hy0, hz); W.add(hoop);
    P.addBox(hx, hy0 + poleH / 2, hz, 0.14, poleH, 0.14, { cam: false });
    const [rimX, rimY, rimZ] = hoop.userData.rim;
    const baller = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true }),
      shirt: 0xff6a00, pants: 0x1a1a22, shoes: 0xffffff, hat: null, scarf: null, jacket: null, coat: false, bag: null, backpack: null, glasses: false });
    W.add(baller.group);
    const ball = mesh(G.sphere(0.12, 10, 8), mat(0xe8742c, { roughness: 0.65 }), { parent: W });
    const ballerLines = ["Floor's packed dirt and moss, not a proper court, but it bounces true enough.", "Mind your tail, puss — the net eats anything that strays too close.", "No teammates out here, just the echo off the trees."];
    game.npcs.push(new Baller(game, baller, ball, { x: bx, z: bz, ry: bry,
      hoopX: hx + rimX, hoopY: hy0 + rimY, hoopZ: hz + rimZ, cries: ballerLines })); }
  // The Neighborhood, Candy Land, Robot City, Victorian, Sunny Shore and Frosty Peak all have their
  // own `CrossingGuard` (55-npcs.js — the same raise/lower lollipop-sign cycle `Birder` uses for
  // binoculars), the same running joke about traffic that never comes; Whisper Woods was the last
  // world without one. **A forest ranger now stands on a quiet stretch of open woodland floor
  // south-west of the glade, lifting a stop sign overhead every few seconds as if there were ever a
  // road to cross out here at all.** Moss-green jacket over a khaki shirt with the same cream stripe
  // and dark cap every other guard's own jacket carries, just in forest colours instead of hi-vis
  // amber, candy-cane red, Robot City's cyan band, Victorian brown or lifeguard orange.
  // *"Hold up, puss — deer get the right of way out here, same as everywhere else in this wood."*
  // *"Not one cart's ever come through — the roots would stop it long before I did."* *"Mind your
  // step, mind. Nothing out here is as flat as it looks."*
  //
  // No new controller: `CrossingGuard`'s own constructor calls `greetable()` itself, so this is a
  // placement, not a new build.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.travel(6, 'from-hub')` waited out for real against its own portal-fade timer, then 10,800
  // simulated frames — 180 s — sampling every one of the wood's 130 NPCs' own position every 4th
  // frame, 351,000 samples in all) swept the open forest floor (radius 20-46, well short of the radius
  // (58) where `forestRegion`'s own fill takes over, and clear of the ball-game kids' own clearing
  // near (-43, -3)) against those samples, all 735 of this wood's own physics boxes and every one of
  // `game.zones`'s 224 rectangles: (-38, -11) came back clearest — 6.66 m clear of the nearest box and
  // 7.25 m clear of the nearest wandering soul over the full run, at radius 39.6 from the fairy ring,
  // south-west of it and nowhere near the leaf pile, the wagon or any hand-placed tree, rock or stump.
  { const gx = -38, gz = -11;
    const guard = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.2) }),
      shirt: 0xc9b896, pants: 0x2a2a2a, shoes: r.pick([0x2a2018, 0x1e1a18]),
      jacket: 0x3a7d44, stripes: 0xf0e6c8, hat: 'cap', hatColor: 0x2a2a2a, scarf: null, bag: null, backpack: null, glasses: r.chance(0.2) });
    W.add(guard.group);
    game.npcs.push(new CrossingGuard(game, guard, { x: gx, z: gz, ry: atan2(0 - gx, 0 - gz),
      cries: ['Hold up, puss — deer get the right of way out here, same as everywhere else in this wood.', "Not one cart's ever come through — the roots would stop it long before I did.", 'Mind your step, mind. Nothing out here is as flat as it looks.'] })); }

  // Victorian's town square, Candy Land's giant fortune cookie and Robot City's coin-op machine have
  // all told a fortune for rounds now; Whisper Woods, moss and toadstools and all, never had anyone
  // offer one. **An old hermit now crouches on a quiet patch of forest floor south-west of the glade,
  // a glowing crystal ball held up in one hand.** *"The moss remembers more than I do, some days."*
  // *"I see... a long nap in a patch of sun. For you, obviously."* *"Fortunes, fresh fortunes — tuppence,
  // or a good scratch behind the ears."*
  //
  // No new mechanism: `Vendor` (55-npcs.js) reused a third time in this very file (the berry seller and
  // the herbalist above already lean on it) holding `makeCrystalBall()` (60-props.js, built for
  // Victorian's own fortune teller) rather than a new prop. `Vendor` doesn't call `greetable()` itself,
  // so `game.npcs.push(ft); greetable(game, ft);` right after makes her a proper friend rather than
  // scenery, the same wiring the berry seller and herbalist both use.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.travel(6, 'from-hub')` waited out for real against `game.worldIndex` and
  // `game.transitioning`, then 1800 simulated frames sampling every NPC's own position every 10th
  // frame) swept a 6 m grid across the whole glade core, then a 2 m grid over the best quadrant:
  // (-18, -20) came back clear — 5.5 m from the nearest physics box and 8.2 m from the nearest
  // wandering soul (fairies' own flight samples included), on ground levelling out at 1.27 m, 21.9 m
  // from the crossing guard above and clear of the fairies' own loop centres (all within
  // x∈[-16,16], z∈[-14,18]) and the forager's mushroom patch at (-9,-24).
  //
  // Built dead last, right after the crossing guard above and right before the squirrel spawn point,
  // for the usual reason: `makeHuman()` and `randomPerson()` both draw off this wood's own shared `r()`
  // sequence unconditionally, and anything built earlier would have had its own timing-sensitive pick
  // shifted by it.
  { const fx = -18, fz = -20, fry = atan2(0 - fx, 0 - fz);
    const ftWard = makeWardrobe(r, { shirts: [0x5a3a6a, 0x3a4a5a], pants: [0x2a2420], shoes: [0x2a2018] });
    const fortuneTeller = makeHuman({ ...randomPerson(r, { female: true, child: false, elder: true, wardrobe: ftWard }),
      sleeves: true, dress: 0x5a3a6a, sash: 0x8a6a4a, scarf: 0x6a4a8a, hat: null, jacket: null, bag: null, glasses: false });
    W.add(fortuneTeller.group);
    const ft = new Vendor(game, fortuneTeller, makeCrystalBall(), { x: fx, z: fz, ry: fry, cryIcon: '🔮',
      cries: ['The moss remembers more than I do, some days.', 'I see... a long nap in a patch of sun. For you, obviously.', 'Fortunes, fresh fortunes — tuppence, or a good scratch behind the ears.'] });
    game.npcs.push(ft); greetable(game, ft); }

  // Victorian's canal bank and, since round 1070, Frosty Peak's snowfield both have a chestnut roaster
  // at her own glowing brazier; Whisper Woods never got one, even though roasting chestnuts over an
  // open fire is at least as much a woodland thing as a mountain one. **A roaster now works a quiet
  // clearing deep in the woods, her brazier glowing beside her, a paper cone of chestnuts held out to
  // whoever wanders this far out.** *"Chestnuts, hot off the fire — mind they don't scorch your
  // whiskers."* *"Furthest I've ever set up from a road. Worth it for the quiet."* *"Nobody's chased me
  // off this clearing yet. The trees don't seem to mind the smoke."* The brazier itself answers a look
  // of its own, same as the other two.
  //
  // No new mesh and no new controller: `makeChestnutBrazier()` (60-props.js) and `makeChestnutCone()`
  // (62-props-nature.js) are reused verbatim a third time, and `Vendor` (55-npcs.js) already holds a
  // fruit basket, an herb bundle and a crystal ball elsewhere in this wood. `placeT`/`boxT` sit the drum
  // on the forest floor rather than floating over it, and the brazier's own `userData.update` (its vent
  // glow and light flicker) rides into `U` through `placeT`.
  //
  // A headless probe (the stub-three harness `test/run.mjs` itself uses: `game.travel(6, 'from-hub')`
  // waited out for real against `game.worldIndex` and `game.transitioning`, then 3600 simulated frames
  // sampling every one of this wood's 133 NPCs every 10th frame) swept a 1 m grid of the floor (radius
  // 20-54, short of the radius (58) where `forestRegion`'s own fill takes over) against all 669 of this
  // wood's physics boxes over 0.3 m tall, those samples and `game.zones`, keeping only spots whose
  // ground varies under 10 cm across a roughly 1.3 m footprint. (-52, 11) for the roaster and (-52,
  // 12.3) for the brazier, and the corridor between them, stay at least 6.8 m from the nearest box and
  // 9 m from the nearest sampled soul, on ground levelling out at 0.91-0.95 m, well clear of the
  // crossing guard, the hermit fortune teller and every hand-placed tree, rock or stump above.
  //
  // Built dead last, right after the fortune teller above and right before the squirrel spawn point,
  // for the usual reason: `makeHuman()`, `randomPerson()` and `Vendor` all draw off this wood's own
  // shared `r()` sequence unconditionally, so anything built earlier would have had its own pick
  // shifted.
  { const vx = -52, vz = 11, bx = -52, bz = 12.3, vry = atan2(bx - vx, bz - vz);
    const roastWard = makeWardrobe(r, { shirts: [0x8a3a3a, 0x5a4a3a, 0x6a4a3a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const roaster = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.4), wardrobe: roastWard }),
      hat: 'beanie', hatColor: 0x3a4a2a, coat: true, scarf: 0x8a6a4a, cuffs: 0x3a3a3a, jacket: null });
    W.add(roaster.group);
    const brazier = placeT(game, U, makeChestnutBrazier(), bx, bz, 0);
    boxT(game, bx, bz, 0.6, 0.65, 0.6, { cam: false });
    const v = new Vendor(game, roaster, makeChestnutCone(), { x: vx, z: vz, ry: vry, cryIcon: '🌰',
      cries: ["Chestnuts, hot off the fire — mind they don't scorch your whiskers.", "Furthest I've ever set up from a road. Worth it for the quiet.", "Nobody's chased me off this clearing yet. The trees don't seem to mind the smoke."] });
    game.npcs.push(v); greetable(game, v);
    const brazierLines = ['The vents glow a deep, steady orange against the dark of the trees.', 'Warm enough to feel from a step away, even out here.', 'A crack, a hiss, and a curl of smoke drifting up through the branches.'];
    game.addInteractable({ obj: brazier, radius: 1.2, label: () => 'Look at the brazier', onUse: () => { SFX.click(); game.toast(rnd.pick(brazierLines), 3000); } }); }

  // the juggler above has practiced alone in his clearing ever since Whisper Woods got one (this
  // file's own build comment calls it "an audience of nobody but the butterflies") — nobody in this
  // whole wood had ever actually stopped to watch him. A woodland local now stands a few steps south
  // of the clearing, head tipped back tracking the balls.
  //
  // No new mesh or controller: `Wanderer` (55-npcs.js) gives the same "stand and watch" behaviour this
  // log's other bystanders — Frosty Peak's baller audience, Robot City's organ-grinder listener —
  // already use, with a short leash (0.5 m) keeping her parked rather than wandering into the trees.
  // `Wanderer`'s own constructor calls `greetable()` itself, so no extra wiring was needed.
  //
  // A headless probe (the stub-three harness `test/run.mjs` itself uses: `game.travel(6, 'from-hub')`
  // waited out for real against `game.worldIndex` and `game.transitioning`) swept a ring 2.5-5 m out
  // from the juggler's own spot (28, -8) against this wood's physics boxes, its circles and every
  // other NPC: (28, -13), five metres due south, came back clearest — 4.6 m from the nearest box and
  // 6.9 m from the nearest other soul (the juggler himself, 5 m away) — and outside every rectangle
  // `game.zones` was holding. `ry` points her at the juggler rather than a fixed constant, so she
  // reads as watching the act and not just standing nearby.
  //
  // Built dead last, right after the chestnut roaster above and right before the squirrel spawn
  // point, for the usual reason: `makeHuman()`/`randomPerson()` both draw off this wood's own shared
  // `r()` sequence unconditionally, so anything built earlier would have had its own pick shifted.
  { const wx = 28, wz = -13, wry = atan2(28 - wx, -8 - wz);
    const watchWard = makeWardrobe(r, { shirts: [0x4a6a5a, 0x6a5a4a, 0x3a4a3a], pants: [0x3a3a3a, 0x2a2a2a], shoes: [0x3a2a1e, 0x2a2018] });
    const watcher = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.35), wardrobe: watchWard }),
      hat: r.chance(0.4) ? 'flatcap' : null, hatColor: 0x3a4030, bag: null, jacket: null, scarf: null, glasses: false });
    W.add(watcher.group);
    game.npcs.push(new Wanderer(game, watcher, { x: wx, z: wz, angle: wry, leash: 0.5, speed: 0.4, r: 0.3, height: 1.6, idle: [3, 6], walk: [1, 1.6],
      cries: ["Three in the air and never a dropped one. Wish I could say the same for my firewood stacking.", "Careful, puss — walk under those and you'll wear one.", "Half the wood doesn't know he's out here. Their loss."] })); }

  // Every other world's own `Magician` picked up a watcher between rounds 1097 and 1101 (Robot City,
  // Frosty Peak, Candy Land, Victorian, Sunny Shore); the coin-vanishing performer built above on this
  // wood's own quiet north-west stretch (round, forest.js, near the hollow oak) had worked alone ever
  // since. **A mushroom forager, wicker basket half full of chanterelles, has stopped filling it to
  // watch the coin trick instead.** *"Thought I'd seen every trick these woods had. Not this one."*
  // *"Mind the basket, puss — knock it and we're both down on our knees sorting caps from leaves."*
  // *"Half-full an hour ago, half-full now. Some things are worth the standing still for."* Saying
  // hello makes her a friend like anyone else in this wood.
  //
  // No new mesh or controller: `makeHuman()`/`randomPerson()` (55-npcs.js) build the usual human rig —
  // the basket is just the existing `bag` wardrobe option, already a strap-and-pouch mesh, not a new
  // one — and `Wanderer` (55-npcs.js) gives her the same "stand and watch" behaviour every other
  // watcher in this game already uses, with a short leash (0.5 m) keeping her parked by the magician
  // rather than wandering off into the trees. `Wanderer`'s own constructor already reads its rig's
  // height straight off `game.physics.ground0()`, the same terrain-aware convention the magician
  // itself relies on, and calls `greetable()` itself, so no extra wiring was needed.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.travel(6, 'from-hub')` waited out for real against its own portal-fade
  // timer, then 2400 simulated frames sampling every NPC's own position every 10th frame) swept a
  // 0.5 m grid 1.5-6 m out from the magician's own spot (-22, 49.5) against all 670 of this wood's own
  // physics boxes, its zone list and all 32,400 of those samples: (-26.23, 47.96) came back clearest at
  // the 3-4.5 m range kept for every other watcher in this set — 6.71 m from the nearest box and
  // exactly 4.5 m from the nearest other soul, the magician himself — on ground levelling out at
  // 1.215 m with under 2 cm of slope across a 0.3 m square, at radius 54.7 from the origin, the same
  // margin the magician itself already keeps short of the 58 where `forestRegion()`'s own fill takes
  // over.
  //
  // Built dead last, right after the juggler's own watcher above and right before the squirrel spawn
  // point, for the usual reason: `makeHuman()`/`randomPerson()` both draw off this wood's own shared
  // `r()` sequence unconditionally, and anything built earlier would have had its own timing-sensitive
  // pick shifted by it.
  { const fwx = -26.23, fwz = 47.96, fwry = atan2(-22 - fwx, 49.5 - fwz);
    const forageWard = makeWardrobe(r, { shirts: [0x5a6a4a, 0x6a5a3a, 0x4a3a2a], pants: [0x3a3a2a, 0x2a2a2a], shoes: [0x3a2a1e, 0x2a2018] });
    const forager = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3), wardrobe: forageWard }),
      hat: r.chance(0.4) ? 'flatcap' : null, hatColor: 0x3a4030, bag: 0x5a4a3a, jacket: null, scarf: null, glasses: false });
    W.add(forager.group);
    game.npcs.push(new Wanderer(game, forager, { x: fwx, z: fwz, angle: fwry, leash: 0.5, speed: 0.4, r: 0.3, idle: [3, 6], walk: [1, 1.6],
      cries: ["Thought I'd seen every trick these woods had. Not this one.", "Mind the basket, puss — knock it and we're both down on our knees sorting caps from leaves.", "Half-full an hour ago, half-full now. Some things are worth the standing still for."] })); }

  // Victorian, Candy Land, Robot City, the Neighborhood, Sunny Shore and Frosty Peak have all had
  // someone stop to listen to their own organ grinder for several rounds now — this wood's own barrel
  // organ, built east of the fiddler a few rounds back, was the last of the seven still playing to
  // nobody. **A woodland local now stands a few steps north-east of the organ, arms folded, listening
  // instead of walking on past.** *"Thirty tunes in the barrel, and I think I've found the one I
  // like best."* *"Careful, puss — he's three songs deep and the damp hasn't slowed him down yet."*
  // *"Even the owls stop for this one. Can't say I'm any wiser than they are."* Saying hello makes her
  // the usual kind of friend. Every organ grinder in the game now has somebody stopped to listen.
  //
  // No new mesh or controller: `makeHuman()`/`randomPerson()` (55-npcs.js) build the usual human rig,
  // and `Wanderer` (55-npcs.js) gives her the same "stand and watch" behaviour every other
  // organ-grinder listener in this game already uses, with a short leash (0.5 m) keeping her parked by
  // the organ rather than wandering off across the forest floor. `Wanderer`'s own constructor calls
  // `greetable()` itself, so no extra wiring was needed.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `elements.get('enter').listeners.click[0]()`, `game.travel(6, 'from-hub')` waited out for real
  // against its own portal-fade timer — a real 700 ms sleep, since `travel()`'s fade runs on a genuine
  // `setTimeout`, not simulated frames — then 3600 simulated frames so the grinder was well into his
  // own cranking) swept a 0.25 m grid 3-6 m out from the grinder's own spot (50.5, -11.5) against all
  // 670 of this wood's own physics boxes, its 229 `game.zones` rectangles and all 136 NPCs already
  // standing in it: (55.5, -14.75) came back clearest — 5.58 m from the nearest box, 6.52 m from the
  // nearest zone rectangle and exactly 5.96 m from the nearest other soul, the grinder himself, on
  // ground levelling out at 0.99 m with under 2 cm of slope across a 0.25 m square — well clear of the
  // fiddler at (51, -20) and the herbalist's stall at (51, 17) above. `angle` points her at the
  // grinder rather than a fixed constant, so she reads as listening to the tune and not just standing
  // nearby.
  //
  // Built dead last, right after the forager above and right before the squirrel spawn point, for the
  // usual reason: `makeHuman()` and `randomPerson()` both draw off this wood's own shared `r()`
  // sequence unconditionally, and anything built earlier would have had its own timing-sensitive pick
  // shifted by it.
  { const wx = 55.5, wz = -14.75, gx = 50.5, gz = -11.5;
    const listenWard = makeWardrobe(r, { shirts: [0x4a6a7a, 0x8a5a6a, 0x6a7a3a], pants: [0x3a3a2a, 0x2a2a2a], shoes: [0x3a2a1e, 0x2a2018] });
    const listener = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3), wardrobe: listenWard }),
      hat: r.chance(0.3) ? 'flatcap' : null, hatColor: 0x3a4030, bag: null, backpack: null, glasses: r.chance(0.2) });
    W.add(listener.group);
    game.npcs.push(new Wanderer(game, listener, { x: wx, z: wz, angle: atan2(gx - wx, gz - wz), leash: 0.5, speed: 0.3, idle: [3, 6],
      cries: ["Thirty tunes in the barrel, and I think I've found the one I like best.", "Careful, puss — he's three songs deep and the damp hasn't slowed him down yet.", "Even the owls stop for this one. Can't say I'm any wiser than they are."] })); }

  // The Neighborhood, Candy Land, Robot City, Victorian, Sunny Shore and Frosty Peak all gave their
  // own basketball kid a watcher over rounds 1115-1119 — this wood's own baller, dribbling alone on
  // the packed dirt south-west of the glade since this file's own hoop went in, was the last of the
  // seven still shooting to nobody. **A woodland local now stands a few steps off, arms folded,
  // watching the ball go up through the pole-mounted hoop and drop straight back into her waiting
  // hand.** *"Not a soul passes this far south, and still she never misses twice in a row."* *"Mind
  // your tail, puss — she's better at this than the squirrels give her credit for."* *"No scoreboard,
  // no crowd, just me and the echo keeping count."* It's a friend to meet like any other soul in this
  // wood — every basketball hoop in the game now has somebody watching.
  //
  // No new mesh or controller: `makeHuman()`/`randomPerson()` (55-npcs.js) build the usual human rig,
  // and `Wanderer` (55-npcs.js) gives her the same "stand and watch" behaviour every other watcher in
  // this game already uses, with a short leash (0.5 m) keeping her parked by the court rather than
  // wandering off into the trees. `Wanderer`'s own constructor already reads its rig's height straight
  // off `game.physics.ground0()`, the same terrain-aware convention the baller itself relies on, and
  // calls `greetable()` itself, so no extra wiring was needed.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `elements.get('enter').listeners.click[0]()`, `game.travel(6, 'from-hub')` waited out for real
  // against its own portal-fade timer — a genuine 700 ms sleep, not simulated frames — then 3600
  // simulated frames so the baller was well into her own dribbling) swept a 0.5 m grid 2-6 m out from
  // the baller's own spot (-53, -8.5) against all 670 of this wood's own physics boxes, its 229
  // `game.zones` rectangles and all 136 other NPCs already standing in it: (-50, -9) came back
  // clearest — 6.17 m from the nearest box, 2.83 m clear of the nearest zone rectangle's own edge and
  // 6.04 m from the nearest other soul (a marcher passing through), 3.04 m from the baller herself, at
  // radius 50.8 from the origin (short of the 58 where `forestRegion()`'s own fill takes over), on
  // ground levelling out at 0.90 m with 3.2 cm of slope across a 0.5 m square. `angle` points her at
  // the baller rather than a fixed constant, so she reads as watching the game and not just standing
  // nearby.
  //
  // Built dead last of everything this wood adds, right after the organ-grinder listener above, for
  // the usual reason: `makeHuman()` and `randomPerson()` both draw off this wood's own shared `r()`
  // sequence unconditionally, and anything built earlier would have had its own timing-sensitive pick
  // shifted by it.
  { const wx = -50, wz = -9, bx2 = -53, bz2 = -8.5;
    const courtWard = makeWardrobe(r, { shirts: [0x4a6a5a, 0x6a5a4a, 0x3a4a3a], pants: [0x3a3a3a, 0x2a2a2a], shoes: [0x3a2a1e, 0x2a2018] });
    const watcher = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.25), wardrobe: courtWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(watcher.group);
    game.npcs.push(new Wanderer(game, watcher, { x: wx, z: wz, angle: atan2(bx2 - wx, bz2 - wz), leash: 0.5, speed: 0.4, idle: [3, 6],
      cries: ["Not a soul passes this far south, and still she never misses twice in a row.", "Mind your tail, puss — she's better at this than the squirrels give her credit for.", 'No scoreboard, no crowd, just me and the echo keeping count.'] })); }

  // The Neighborhood's yo-yo kid got a watcher at round 1126, Candy Land's own the round after that
  // (1127), Robot City's (1128), Victorian's (1129), Sunny Shore's (1130) and Frosty Peak's (1131) —
  // but this wood's own `YoYoer`, working the disc on the open ground east of the glade since earlier
  // in this build, was the last of the seven still performing for nobody. **A woodland local now
  // stands a few steps east of her, watching the disc drop and climb without a tangle.** *"Forty
  // drops and not one tangle — I've counted."* *"Careful, puss — it swings wider than it looks, out
  // here."* *"Best free show in these woods, and I've seen it every day this week."*
  //
  // No new class or mesh: `makeHuman()`/`randomPerson()` (55-npcs.js) build the usual human rig and
  // `Wanderer` (55-npcs.js) gives him the same "stand and watch" behaviour every other watcher in this
  // wood already uses, with a short leash (0.5 m) keeping him parked by the yo-yo kid's own spot
  // rather than wandering off into the trees. `Wanderer`'s own constructor already reads its rig's
  // height straight off `game.physics.ground0()`, the same terrain-aware convention the yo-yo kid
  // itself relies on, and calls `greetable()` itself, so no extra wiring was needed.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.load(6, 'from-hub')` to skip the real-timer portal fade, then 500 simulated frames so every
  // deer, fox and flying fairy was already moving, then sampled every NPC's own position every
  // quarter second over 30 more simulated seconds) swept a 0.25 m grid 2.5-7 m out from the yo-yo
  // kid's own spot (34, 0) against all 670 of this wood's own physics boxes, its 229 `game.zones`
  // rectangles and all those samples: (40.34, 2.31) came back clearest — 6.73 m from the nearest box,
  // 6.83 m from the nearest zone rectangle and 6.75 m from the nearest other soul at every sample, at
  // radius 40.4 from the origin, short of the radius (58) where `forestRegion()`'s own procedural
  // fill takes over, with the ground levelling out at 1.135 m and under 3 mm of slope across the
  // square. `angle` points him at the yo-yo kid's own fixed spot, so he reads as watching the act and
  // not just standing nearby.
  //
  // Built dead last of everything this wood adds, right after the basketball watcher above, same
  // reason as always: `makeHuman()`/`randomPerson()` draw off this wood's own shared `r()` sequence
  // unconditionally, and anything built earlier would have had its own timing-sensitive pick shifted
  // by it. `YoYoer` plays in all seven worlds; every one now has a watcher of its own.
  { const wx = 40.34, wz = 2.31, yoyoX = 34, yoyoZ = 0;
    const yoyoWatcherWard = makeWardrobe(r, { shirts: [0x5a6a4a, 0x6a5a3a, 0x4a3a2a], pants: [0x3a3a2a, 0x2a2a2a], shoes: [0x3a2a1e, 0x2a2018] });
    const yoyoWatcher = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3), wardrobe: yoyoWatcherWard }),
      hat: r.chance(0.4) ? 'cap' : null, hatColor: 0x3a4a3a, bag: null, backpack: null, jacket: null, scarf: null, glasses: false });
    W.add(yoyoWatcher.group);
    game.npcs.push(new Wanderer(game, yoyoWatcher, { x: wx, z: wz, angle: atan2(yoyoX - wx, yoyoZ - wz), leash: 0.5, speed: 0.3, idle: [3, 6],
      cries: ["Forty drops and not one tangle — I've counted.", 'Careful, puss — it swings wider than it looks, out here.', 'Best free show in these woods, and I\'ve seen it every day this week.'] })); }

  // The Neighborhood's jump-roper got a watcher at round 1133, Candy Land's own the round after (1134),
  // Robot City's (1135), Victorian's (1136), Sunny Shore's (1137) and Frosty Peak's (1138) — but this
  // wood's own `JumpRoper`, skipping on the open ground deep in the south of these woods since earlier
  // in this build, was still performing for nobody. **A woodland local now stands a few steps north of
  // her, watching the rope go round.** *"Two hundred, and I haven't tripped once."* *"Careful, puss —
  // mind the vines, she nearly caught one last week."*
  //
  // No new class or mesh: `makeHuman()`/`randomPerson()` (55-npcs.js) build the usual human rig and
  // `Wanderer` (55-npcs.js) gives him the same "stand and watch" behaviour every other watcher in this
  // wood already uses, with a short leash (0.5 m) keeping him parked by the jump-roper's own spot
  // rather than wandering off into the trees. `Wanderer`'s own constructor already reads its rig's
  // height straight off `game.physics.ground0()`, the same terrain-aware convention the jump-roper
  // itself relies on, and calls `greetable()` itself, so no extra wiring was needed.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(6, 'from-hub')` to build the real Whisper Woods, 500 simulated
  // frames so every deer, fox and flying fairy was already moving, then sampled every NPC's own
  // position every quarter second over 30 more simulated seconds) swept a 0.5 m grid 2.5-8 m out from
  // the jump-roper's own spot (8, -48) against all 670 of this wood's own physics boxes, its 229
  // `game.zones` rectangles and all those samples: (0.5, -47) came back clearest — 6.58 m from the
  // nearest box, 15.46 m from the nearest zone rectangle and 6.66 m from the nearest other soul (the
  // jump-roper herself), at radius 47.2 from the origin, short of the radius (58) where
  // `forestRegion()`'s own procedural fill takes over. `angle` points him at the jump-roper's own
  // fixed spot, so he reads as watching the act and not just standing nearby.
  //
  // Built dead last of everything this wood adds, right after the yo-yo watcher above, same reason as
  // always: `makeHuman()`/`randomPerson()` draw off this wood's own shared `r()` sequence
  // unconditionally, and anything built earlier would have had its own timing-sensitive pick shifted
  // by it. `JumpRoper` plays in all seven worlds; every one now has a watcher of its own — the last of
  // the seven.
  { const wx = 0.5, wz = -47, jumpX = 8, jumpZ = -48;
    const jumpWatcherWard = makeWardrobe(r, { shirts: [0x6a4a5a, 0x4a5a6a, 0x5a6a4a], pants: [0x2a2a2a, 0x3a3a2a], shoes: [0x3a2a1e, 0x2a2018] });
    const jumpWatcher = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3), wardrobe: jumpWatcherWard }),
      hat: r.chance(0.4) ? 'cap' : null, hatColor: 0x4a3a4a, bag: null, backpack: null, jacket: null, scarf: null, glasses: false });
    W.add(jumpWatcher.group);
    game.npcs.push(new Wanderer(game, jumpWatcher, { x: wx, z: wz, angle: atan2(jumpX - wx, jumpZ - wz), leash: 0.5, speed: 0.3, idle: [3, 6],
      cries: ["Two hundred, and I haven't tripped once.", 'Careful, puss — mind the vines, she nearly caught one last week.', "Best free show in these woods, and I've seen it every day this week."] })); }

  // The Neighborhood, Candy Land, Robot City, Victorian, Sunny Shore and Frosty Peak's own hula
  // hoopers have each picked up a watcher over rounds 1140-1145 — this wood's own `HulaHooper`,
  // spinning her ring south of the glade since earlier in this build, was the last of the seven still
  // performing for nobody. **A woodland local now stands a few steps south-west of her, watching the
  // ring go round.** *"Fifty spins, and the squirrels still won't join in — more fool them."*
  // *"Careful, puss — the ring swings wider than it looks."* *"Keeps her warmer than standing still,
  // same as she always says."*
  //
  // No new class or mesh: `makeHuman()`/`randomPerson()` (55-npcs.js) build the usual human rig and
  // `Wanderer` (55-npcs.js) gives him the same "stand and watch" behaviour every other watcher in this
  // wood already uses, with a short leash (0.5 m) keeping him parked by her own spot rather than
  // wandering off into the trees. `Wanderer`'s own constructor already reads its rig's height straight
  // off `game.physics.ground0()` and calls `greetable()` itself, so no extra wiring was needed.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `elements.get('enter').listeners.click[0]()`, `game.travel(6, 'from-hub')` waited out for real,
  // then 500 simulated frames so every deer, fox, flying fairy and squirrel had already settled, then
  // sampling every NPC's and the squirrel's own position every quarter second over 30 more simulated
  // seconds) swept a 0.5 m grid 2.5-8 m out from the hula hooper's own spot (-8, -41) against all 428
  // of this wood's own physics boxes (within foot-to-head height) and its 229 `game.zones` rectangles:
  // (-11.5, -34.9) came back clearest — 3.95 m from the nearest box, 16.94 m clear of the nearest zone
  // rectangle and 4.06 m from the nearest other soul, at radius 36.8 from the origin, well short of
  // the radius (58) where `forestRegion()`'s own procedural fill takes over. `angle` points him at the
  // hula hooper's own fixed spot, so he reads as watching the act and not just standing nearby.
  //
  // Built dead last of everything this wood adds, same reason as always: `makeHuman()`/`randomPerson()`
  // draw off this wood's own shared `r()` sequence unconditionally, and anything built earlier would
  // have had its own timing-sensitive pick shifted by it. Every world's hula hooper now has a watcher
  // of her own — the last of the seven.
  { const wx = -11.5, wz = -34.9, hoopX = -8, hoopZ = -41;
    const hoopWatcherWard = makeWardrobe(r, { shirts: [0x4a6a4a, 0x6a4a4a, 0x4a4a6a], pants: [0x2a2a2a, 0x3a2a1e], shoes: [0x3a2a1e, 0x2a2018] });
    const hoopWatcher = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3), wardrobe: hoopWatcherWard }),
      hat: r.chance(0.4) ? 'cap' : null, hatColor: 0x3a4a3a, bag: null, backpack: null, jacket: null, scarf: null, glasses: false });
    W.add(hoopWatcher.group);
    game.npcs.push(new Wanderer(game, hoopWatcher, { x: wx, z: wz, angle: atan2(hoopX - wx, hoopZ - wz), leash: 0.5, speed: 0.3, idle: [3, 6],
      cries: ["Fifty spins, and the squirrels still won't join in — more fool them.", 'Careful, puss — the ring swings wider than it looks.', "Keeps her warmer than standing still, same as she always says."] })); }

  // The Neighborhood, Candy Land, Robot City, Victorian, Sunny Shore and Frosty Peak's own pogo stick
  // kids have each picked up a watcher over rounds 1146-1151 — this wood's own `PogoHopper`, bouncing
  // on the quiet stretch of woodland floor west of the hollow oak's own path since round ~561, was the
  // last of the seven still performing for nobody. **A woodland local now stands a few steps north-west
  // of him, watching him bounce.** *"Boing after boing after boing — I don't know how he doesn't get
  // dizzy."* *"Careful, puss — give him room to land."* *"Lost count somewhere past the owls, same as
  // he did."*
  //
  // No new class or mesh: `makeHuman()`/`randomPerson()` (55-npcs.js) build the usual human rig and
  // `Wanderer` (55-npcs.js) gives her the same "stand and watch" behaviour every other watcher in this
  // wood already uses, with a short leash (0.5 m) keeping her parked by the pogo kid's own spot rather
  // than wandering off into the trees. `Wanderer`'s own constructor already reads its rig's height
  // straight off `game.physics.ground0()` and calls `greetable()` itself, so no extra wiring was needed.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(6, 'from-hub')` to build the real wood, 3600 simulated frames so
  // every deer, fox, hare and flying fairy had already settled, every NPC's and the squirrel's own
  // position sampled every 10th frame) swept a 0.25 m grid 2.5-9 m out from the pogo kid's own spot
  // (-47, 28) against all 670 of this wood's own physics boxes, its 229 `game.zones` rectangles and all
  // those samples: (-44.22, 23.55) came back clearest — 4.91 m from the nearest box, 7.24 m clear of the
  // nearest zone rectangle and 4.88 m from the nearest other soul, at radius 50.1 from the origin, short
  // of the radius (56-58) where `forestRegion()`'s own procedural fill takes over, in the same crowded
  // west end of the wood as the sunbather, the stilt walker and the marching hedgehogs, so clearance ran
  // tighter here than most of this wood's other watchers. `angle` points her at the pogo kid's own fixed
  // spot, so she reads as watching the act and not just standing nearby.
  //
  // Built dead last of everything this wood adds, same reason as always: `makeHuman()`/`randomPerson()`
  // draw off this wood's own shared `r()` sequence unconditionally, and anything built earlier would
  // have had its own timing-sensitive pick shifted by it. `PogoHopper` plays in all seven worlds; every
  // one now has a watcher of its own — the last of the seven (the Neighborhood's own remains the open
  // question noted in round 1147: a fresh watcher rig there desyncs the two-neighbours-chat timing test
  // via the shared `rnd()` sequence).
  { const wx = -44.22, wz = 23.55, pogoX7 = -47, pogoZ7 = 28;
    const pogoWatcherWard = makeWardrobe(r, { shirts: [0x4a5a6a, 0x6a4a4a, 0x5a6a4a], pants: [0x2a2a2a, 0x3a3a2a], shoes: [0x3a2a1e, 0x2a2018] });
    const pogoWatcher = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3), wardrobe: pogoWatcherWard }),
      hat: r.chance(0.4) ? 'cap' : null, hatColor: 0x4a3a4a, bag: null, backpack: null, jacket: null, scarf: null, glasses: false });
    W.add(pogoWatcher.group);
    game.npcs.push(new Wanderer(game, pogoWatcher, { x: wx, z: wz, angle: atan2(pogoX7 - wx, pogoZ7 - wz), leash: 0.5, speed: 0.3, idle: [3, 6],
      cries: ["Boing after boing after boing — I don't know how he doesn't get dizzy.", 'Careful, puss — give him room to land.', 'Lost count somewhere past the owls, same as he did.'] })); }

  // The Neighborhood, Robot City, Victorian, Candy Land, Sunny Shore and Frosty Peak all have somebody
  // tossing a disc straight up for the fun of it (round 1147 and the five after it), but this wood's own
  // `FrisbeePlayer`, lobbing his bark-brown disc on the quiet stretch of forest floor north-east of the
  // glade since earlier in this build, never had anyone actually watch it land. **A woodland local now
  // stands a few steps south-east of him, watching the disc rise and fall.** *"Keeps catching it clean —
  // one of these days he won't."* *"Careful, puss — mind your tail, that one's coming down fast."* *"The
  // owls don't seem to mind it either."*
  //
  // No new class or mesh: `makeHuman()`/`randomPerson()` (55-npcs.js) build the usual human rig and
  // `Wanderer` (55-npcs.js) gives him the same "stand and watch" behaviour every other watcher in this
  // wood already uses, with a short leash (0.5 m) keeping him parked by the thrower's own spot rather
  // than wandering off into the trees. `Wanderer`'s own constructor already reads its rig's height
  // straight off `game.physics.ground0()` and calls `greetable()` itself, so no extra wiring was needed.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.travel(6, 'from-hub')` waited out for real, then every NPC's and the
  // squirrel's own position sampled every half second over 90 simulated seconds — long enough for every
  // deer, fox, frog and fairy to clear any one spot several times over) swept a grid 2.5-9 m out from the
  // thrower's own spot (13, 53) against all 670 of this wood's own physics boxes, its 229 `game.zones`
  // rectangles and all those samples: (17, 48) came back clear — 5.63 m from the nearest box, 14 m clear
  // of the nearest zone rectangle and 5.62 m from the nearest other soul, at radius 50.4 from the origin,
  // short of the radius (58) where `forestRegion()`'s own fill takes over. `angle` points him at the
  // thrower's own fixed spot, so he reads as watching the act and not just standing nearby.
  //
  // Built dead last of everything this wood adds, same reason as always: `makeHuman()`/`randomPerson()`
  // draw off this wood's own shared `r()` sequence unconditionally, and anything built earlier would have
  // had its own timing-sensitive pick shifted by it.
  { const fwx = 17, fwz = 48, frisbeeX = 13, frisbeeZ = 53;
    const frisbeeWatcherWard = makeWardrobe(r, { shirts: [0x5a6a4a, 0x6a4a4a, 0x4a4a6a], pants: [0x2a2a2a, 0x3a2a1e], shoes: [0x3a2a1e, 0x2a2018] });
    const frisbeeWatcher = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3), wardrobe: frisbeeWatcherWard }),
      hat: r.chance(0.4) ? 'cap' : null, hatColor: 0x3a3a4a, bag: null, backpack: null, jacket: null, scarf: null, glasses: false });
    W.add(frisbeeWatcher.group);
    game.npcs.push(new Wanderer(game, frisbeeWatcher, { x: fwx, z: fwz, angle: atan2(frisbeeX - fwx, frisbeeZ - fwz), leash: 0.5, speed: 0.3, idle: [3, 6],
      cries: ["Keeps catching it clean — one of these days he won't.", 'Careful, puss — mind your tail, that one is coming down fast.', "The owls don't seem to mind it either."] })); }

  // `Unicyclist` (55-npcs.js) has had five riders so far — Candy Land's performer (round 1085),
  // Robot City's maintenance tech, Victorian's street performer, Sunny Shore's beachgoer and Frosty
  // Peak's hiker — and this wood, along with the Neighborhood, still has both feet on the ground
  // everywhere. **A woodland local now does laps on a single wheel, moss-green to match nobody else's
  // wardrobe, on a quiet stretch of forest floor south of the fairy ring and the ukulele player, well
  // clear of everything else this wood has built.** *"Roots everywhere out here — you'd think I'd have
  // learned by now."* *"Mind the puss, one wheel's no good for dodging."* *"Lost count somewhere past
  // the fireflies came out, and they're not out yet."*
  //
  // No new class or mesh: `Unicyclist` and `makeUnicycle()` (60-props.js) already exist from round
  // 1085; this one just asks `makeUnicycle()` for a moss green (`0x3a7d3c`) instead of Candy Land's
  // gold, Robot City's cyan, Victorian's burgundy, Sunny Shore's coral or Frosty Peak's ice blue, and
  // gives the rider a plain `makeHuman()` local — no coat, bag or hat, same bare rig every other
  // world's rider uses so nothing clips through the pedalling legs.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(6, 'from-hub')`, 60 simulated frames so the build settles, then a
  // position sample from every NPC every half second over 90 simulated seconds — long enough for every
  // deer, fox, frog and fairy to clear any one spot several times over) swept a 2 m grid across the
  // whole glade (radius 10-52, short of the radius (58) where `forestRegion()`'s own fill takes over),
  // testing a 6 m line in both the +x and +z directions at every point against all 670 of this wood's
  // own physics boxes, its 229 `game.zones` rectangles and every one of those samples. The line from
  // (14, -51) to (14, -45) came back clearest: 5.56 m from the nearest box, 5.33 m clear of the nearest
  // zone rectangle and a full 6 m from the nearest other soul the whole way, at radius 50 from the
  // origin. Ground height only moves 0.86-0.92 m across the whole line, flat enough for a wheel.
  //
  // Built dead last of everything this wood adds, right after the frisbee watcher above, same reason
  // as always: `makeHuman()`/`randomPerson()` draw off this wood's own shared `r()` sequence
  // unconditionally, and anything built earlier would have had its own timing-sensitive pick shifted
  // by it. `Unicyclist`'s own draws come off the shared global `rnd()`, not this wood's `r()`, so it
  // costs nothing later either way.
  { const rider = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: false }),
      shirt: 0x6a7a4a, hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(rider.group);
    game.npcs.push(new Unicyclist(game, rider, makeUnicycle(0x3a7d3c), { a: [14, -51], b: [14, -45], cryIcon: '🎪',
      cries: ["Roots everywhere out here — you'd think I'd have learned by now.", "Mind the puss, one wheel's no good for dodging.", "Lost count somewhere past when the fireflies came out, and they're not out yet."] })); }

  // Candy Land, Robot City and Victorian's own stone/washer-skimmers have all had somebody watching
  // the throw for a few rounds now; this wood's own pond skipper, the kid skipping a stone across the
  // glow, never did. **A second local now stands a few steps back on the dry south-west bank,
  // watching the stone skip.** *"Three skips, same as every throw before it."* *"Careful, puss — the
  // glow doesn't mean warm, same as she keeps telling everyone."* *"Best bank on the whole pond for
  // it, this."*
  //
  // No new mesh and no new controller: the usual `makeHuman()`/`randomPerson()` rig and `Wanderer`
  // (55-npcs.js), the same "stand and watch" behaviour every other watcher in this game already uses,
  // with a short leash (0.5 m) and `angle` pointed at the skipper's own fixed spot rather than a
  // constant, so it reads as watching the act and not just standing nearby.
  //
  // A headless probe (the stub-three harness `test/run.mjs` itself uses: `game.start('new')`,
  // `game.travel(6, 'from-hub')` waited out for real against its own portal-fade timer, then 2600
  // simulated frames sampling every NPC's own position every 5th frame — long enough for the frogs'
  // own leashed wander to clear any one spot several times over) swept a grid of the pond's own dry
  // south-west bank (outside the pond's own 4.8 m radius) against every one of this wood's physics
  // boxes carrying a collider between knee and head height, every one of `game.zones`'s 69 rectangles
  // and those samples: (-0.25, -11.75), 3.8 m south-west of the skipper's own spot — away from both
  // frog3 (2.4, -6) and frog4 (5.2, -10.85) rather than sharing either one's own patch — came back
  // clearest: 7.45 m from the nearest box and 12.29 m from the nearest other soul.
  //
  // Built dead last of everything this wood adds, right after the unicyclist above, same reason as
  // always: `makeHuman()`/`randomPerson()` draw off this wood's own shared `r()` sequence
  // unconditionally, and anything built earlier would have had its own timing-sensitive pick shifted.
  { const wx = -0.25, wz = -11.75, wry = atan2(2.54 - wx, -9.15 - wz);
    const watchWard = makeWardrobe(r, { shirts: [0x8a6a4a, 0x4a6a8a], pants: [0x2e3a2e, 0x3a2a3a] });
    const watcher = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3), wardrobe: watchWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: r.chance(0.2) });
    W.add(watcher.group);
    game.npcs.push(new Wanderer(game, watcher, { x: wx, z: wz, angle: wry, leash: 0.5, speed: 0.5, idle: [3, 6], walk: [1, 1.6],
      cries: ['Three skips, same as every throw before it.', 'Careful, puss — the glow doesn\'t mean warm, same as she keeps telling everyone.', 'Best bank on the whole pond for it, this.'] })); }

  // the Neighborhood, Robot City, Sunny Shore, Frosty Peak, Candy Land and Victorian have each picked
  // up a listener for their own fiddler over rounds 1109-1114 — this wood's own, sawing away on a
  // mossy log out past the fairy ring since round 1010, was the only one left still playing to
  // nobody. **A walker now stands a few steps north-west of the fiddler, on the open forest floor,
  // listening instead of wandering on.** *"Doesn't need the ukulele player — four strings carry fine
  // on their own out here."* *"Careful, puss — he's three songs deep and hasn't noticed either of
  // us."* *"Didn't plan on stopping. Didn't plan on the fiddle either, by the sound of it."* Saying
  // hello makes her the usual kind of friend. Every busking fiddler in this game now has a listener.
  //
  // No new mesh or controller: the usual `makeHuman()`/`randomPerson()` rig and `Wanderer`
  // (55-npcs.js), the same "stand and watch" behaviour every other listener in this game already
  // uses, with a short leash (0.5 m) and `angle` pointed at the fiddler's own fixed spot rather than a
  // constant, so it reads as listening to the tune and not just standing nearby. `Wanderer`'s own
  // constructor calls `greetable()` itself, so no extra wiring was needed.
  //
  // A headless probe (the stub-three harness `test/run.mjs` itself uses: `game.start('new')`,
  // `game.travel(6, 'from-hub')` waited out for real against its own portal-fade timer, then 3600
  // simulated frames sampling every NPC's own position every 10th frame) swept a ring 2.5-5.5 m out
  // from the fiddler's own spot (51, -20) against every one of this wood's 414 physics boxes, its 229
  // `game.zones` rectangles and every sampled NPC position: (47.8, -19.1) came back clearest in the
  // nearest band — 3.6 m from the nearest box and 3.32 m from the nearest wandering soul over the
  // full 60 s run, on ground levelling out at 1.13 m with under 2 cm of slope across a 0.3 m square,
  // 3.32 m from the fiddler himself and 3.93 m from his own fiddle case at (51.7, -19.6).
  //
  // Built dead last of everything this wood adds, right after the pond skipper's own watcher above,
  // same reason as always: `makeHuman()`/`randomPerson()` draw off this wood's own shared `r()`
  // sequence unconditionally, and anything built earlier would have had its own timing-sensitive pick
  // shifted.
  { const lx = 47.8, lz = -19.1, fx = 51, fz = -20;
    const listenWard = makeWardrobe(r, { shirts: [0x6a7a8a, 0x8a6a7a], pants: [0x2a2a3a, 0x3a2a2a] });
    const listener = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3), wardrobe: listenWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: r.chance(0.2) });
    W.add(listener.group);
    game.npcs.push(new Wanderer(game, listener, { x: lx, z: lz, angle: atan2(fx - lx, fz - lz), leash: 0.5, speed: 0.3, idle: [3, 6],
      cries: ["Doesn't need the ukulele player — four strings carry fine on their own out here.", "Careful, puss — he's three songs deep and hasn't noticed either of us.", "Didn't plan on stopping. Didn't plan on the fiddle either, by the sound of it."] })); }

  // The Neighborhood, Candy Land, Robot City, Victorian, Sunny Shore and Frosty Peak's own
  // `PaperPlaneKid`s have all picked up a watcher by now (rounds 1172-1177); this wood's own kid,
  // folding birch-bark darts out over the moss north-west of the fairy ring since round 1177's
  // predecessor added him here, was still throwing to nobody. **A walker now stands a few steps
  // south-west of him on the open forest floor, watching the dart glide instead of wandering on.**
  // *"Folds this one from a curl of birch bark too — says there's no other way, up here."*
  // *"Careful, puss — swat that one and he just folds another."* *"Longest glide yet, or so he
  // tells it every time."* Saying hello makes her the usual kind of friend. Every `PaperPlaneKid` in
  // this game now has a watcher.
  //
  // No new class or mesh: the usual `makeHuman()`/`randomPerson()` rig and `Wanderer` (55-npcs.js),
  // the same "stand and watch" behaviour every other watcher in this game already uses, with a short
  // leash (0.5 m) and `angle` pointed at the kid's own fixed spot rather than a constant.
  // `Wanderer`'s own constructor calls `greetable()` itself, so no extra wiring was needed.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `elements.get('enter').listeners.click[0]()`, `game.travel(6, 'from-hub')` waited out for real
  // against its own transition-done flag, then 3600 simulated frames sampling every NPC's own
  // position every 10th frame) swept a 0.25 m grid 2.5-6 m out from the kid's own spot (-46, 19),
  // excluding a 1.3 m band either side of the dart's own flight line (it glides west from (-46, 19)
  // toward (-49, 19)), against all 670 of this wood's own physics boxes and its 229 `game.zones`
  // rectangles: (-47.5, 15.25) came back clearest within the close-in (≤4 m) band this game's other
  // six watchers all used — 4.97 m from the nearest box, 3.96 m clear of the nearest zone rectangle
  // and 4.04 m from the kid himself (the nearest other soul over the whole run), south-west of him on
  // ground levelling out at 1.00 m with only 3 cm of slope across her own footprint, and well short
  // of the radius (58) where `forestRegion()`'s own fill takes over.
  //
  // Built dead last of everything this wood adds, right after the fiddler's own listener above, for
  // the usual reason: `makeHuman()`/`randomPerson()` both draw off this wood's own shared `r()`
  // sequence unconditionally, and anything built earlier would have had its own timing-sensitive pick
  // shifted by it. All seven worlds' `PaperPlaneKid`s now have a watcher.
  { const dartWx = -47.5, dartWz = 15.25, dartKidX3 = -46, dartKidZ3 = 19;
    const dartWatcherWard = makeWardrobe(r, { shirts: [0x6a4a4a, 0x4a6a6a, 0x6a6a4a], pants: [0x3a3a2a, 0x2e3a28] });
    const dartWatcher = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3), wardrobe: dartWatcherWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: r.chance(0.2) });
    W.add(dartWatcher.group);
    game.npcs.push(new Wanderer(game, dartWatcher, { x: dartWx, z: dartWz, angle: atan2(dartKidX3 - dartWx, dartKidZ3 - dartWz), speed: 0.3, leash: 0.5, idle: [3, 6],
      cries: ["Folds this one from a curl of birch bark too — says there's no other way, up here.", 'Careful, puss — swat that one and he just folds another.', 'Longest glide yet, or so he tells it every time.'] })); }

  // `Detectorist` (55-npcs.js) sweeps a metal detector in every one of the seven worlds; Candy Land,
  // Robot City, Victorian, Sunny Shore and Frosty Peak's own scanners have all picked up a watcher by
  // now (rounds 1191-1195), but this wood's own searcher, sweeping the leaf litter just off the
  // stepping stones for somebody's lost ring since round 525, was still working to nobody. **A walker
  // now stands a few steps north-east of him on the open forest floor, watching the coil sweep instead
  // of wandering on.** Reused the searcher's own three lines rather than inventing new ones, same
  // choice every other world's own watcher in this series has made:
  // *"Someone's ring is out here somewhere."* *"Careful, puss - mind the leaf litter, it's slippery."*
  // *"Every beep's a bottle cap so far."*
  //
  // No new class or mesh: the usual `makeHuman()`/`randomPerson()` rig and `Wanderer` (55-npcs.js) for
  // the same "stand and watch" behaviour every other watcher in this game already uses, with a short
  // leash (0.5 m) and `angle` pointed at the searcher's own fixed spot (-4, 18) rather than a constant.
  // `Wanderer`'s own constructor calls `greetable()` itself, so no extra wiring was needed.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.travel(6, 'from-hub')` waited out for real against its own portal-fade and load timers, then
  // 3600 simulated frames sampling every NPC's own position every 10th frame) swept a 0.25 m grid
  // 2.5-7 m out from the searcher's own spot against all 715 of this wood's own physics boxes (knee-
  // to-head height only), its 223 `game.zones` rectangles and every one of those position samples:
  // (-2.87, 20.23) came back clearest, right at the close-in edge of that band — 6.99 m from the
  // nearest box, clear of every `game.zones` rectangle (the glade's own keep-out circle at the origin
  // is the nearest, its edge 2.4 m further out still) and 2.5 m from the searcher himself (the nearest
  // other soul over the whole run, which is the point), open forest floor at radius 20.4 from the
  // origin, well short of the radius (58) where `forestRegion()`'s own procedural fill takes over.
  //
  // Built dead last of everything this wood adds, for the usual reason: `makeHuman()`/`randomPerson()`
  // both draw off this wood's own shared `r()` sequence unconditionally, and anything built earlier
  // would have had its own timing-sensitive pick shifted by it. Six of the seven worlds' own
  // detectorists now have a watcher; only the Neighborhood's own hunter still works alone (the one
  // attempt there, round 1191, hit a timing collision with a wandering neighbour and was reverted).
  { const woodsDetWx = -2.87, woodsDetWz = 20.23, woodsDetSx = -4, woodsDetSz = 18;
    const woodsDetWard = makeWardrobe(r, { shirts: [0x5a7a6a, 0x7a5a6a, 0x6a6a5a], pants: [0x3a3a2a, 0x2e3a28] });
    const woodsDetWatcher = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3), wardrobe: woodsDetWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: r.chance(0.2) });
    W.add(woodsDetWatcher.group);
    game.npcs.push(new Wanderer(game, woodsDetWatcher, { x: woodsDetWx, z: woodsDetWz, angle: atan2(woodsDetSx - woodsDetWx, woodsDetSz - woodsDetWz), speed: 0.3, leash: 0.5, idle: [3, 6],
      cries: ["Someone's ring is out here somewhere.", "Careful, puss - mind the leaf litter, it's slippery.", "Every beep's a bottle cap so far."] })); }

  // Candy Land, Robot City, Victorian, Sunny Shore and Frosty Peak's own piñata swingers have all
  // picked up a watcher by now (rounds 1205-1209) — this wood's own forest kid, swinging at a
  // toadstool-red piñata since the glade got one a few rounds back, was still swinging to nobody.
  // **A walker now stands a few steps west of him on the open woodland floor, watching the swing
  // without once stepping into his own swing room.** Whisper Woods is the last world in this set.
  //
  // No new class or mesh: the usual plain `makeHuman()`/`randomPerson()` walker and `Wanderer`
  // (55-npcs.js) for the same "stand and watch" behaviour every other watcher in this wood already
  // uses, with a short leash (0.5 m) and `angle` pointed at the swinger's own fixed spot (-28, -20.7)
  // rather than a constant, so it draws from the tail of this wood's own local `r()` sequence and
  // disturbs no earlier pick. No `cries` of its own, same as every other world's piñata watcher in
  // this series.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.load(6, 'from-hub')` then 3600 simulated frames sampling every NPC's own position every
  // 10th frame to let every wandering deer, fox and hare range fully) swept a 0.25 m grid 1.3-3.3 m
  // out from the swinger's own spot against this wood's 783 physics boxes and its 222 `game.zones`
  // rectangles, excluding samples within 1 m of the swinger's own rooted spot so the search measured
  // clearance from other wandering souls, not him: (-30.76, -20.21) came back clear — 3.04 m from the
  // nearest box, 13.15 m clear of the nearest zone rectangle's own edge, 2.77 m from the nearest other
  // soul, and 2.80 m from the swinger himself, close enough to read as watching the swing rather than
  // standing off on his own.
  //
  // Built dead last of everything this wood adds, right after the detectorist's own watcher above,
  // for the usual reason: `makeHuman()`/`randomPerson()` both draw off this wood's own shared `r()`
  // sequence unconditionally, and anything built earlier would have had its own timing-sensitive pick
  // shifted by it. Every world in this piñata-watcher set now has one.
  { const pinWx = -30.76, pinWz = -20.21, pinSx = -28, pinSz = -20.7;
    const pinWatcherWard = makeWardrobe(r, { shirts: [0x6a7a5a, 0x5a6a7a, 0x7a6a5a], pants: [0x3a3a2a, 0x2e3a28] });
    const pinWatcher = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3), wardrobe: pinWatcherWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: r.chance(0.2) });
    W.add(pinWatcher.group);
    game.npcs.push(new Wanderer(game, pinWatcher, { x: pinWx, z: pinWz, angle: atan2(pinSx - pinWx, pinSz - pinWz), speed: 0.3, leash: 0.5, idle: [3, 6] })); }

  // Candy Land's, the Neighborhood's, Robot City's, Victorian's, Sunny Shore's and Frosty Peak's own
  // unicyclists have all picked up a watcher over rounds 1105 and 1211-1215; this wood's own rider,
  // doing laps on a moss-green wheel south of the fairy ring since round 1216's predecessor, was the
  // last one left pedalling to nobody. **A local now stands a few steps east of the ride, watching
  // the wheel go out and back instead of wandering on.** *"Roots everywhere out here — you'd think
  // she'd have learned by now."* *"Mind your tail, puss — she's no better at dodging than she is at
  // staying upright."* *"Still counting laps. Lost count twice already."* Saying hello makes her the
  // usual kind of friend. Every unicyclist in this game now has a watcher.
  //
  // No new class or mesh: the usual `makeHuman()`/`randomPerson()` rig and `Wanderer` (55-npcs.js),
  // the same "stand and watch" behaviour every other watcher in this game already uses, short leash
  // (0.5 m), `angle` pointed at the ride's own fixed midpoint (14, -48) rather than a constant.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // the start screen's own `enter` button clicked, `game.travel(6, 'from-hub')` waited out for real
  // against `game.worldIndex`, then 6000 simulated frames sampling every NPC's own position every
  // 50th frame) swept a 0.25 m grid 1.3-4 m out from the ride's own midpoint against all 783 of this
  // wood's own physics boxes (knee-to-head height), its 222 `game.zones` rectangles and all 18120 of
  // those position snapshots, excluding the ride's own line itself: (15, -45) came back clearest —
  // 5.87 m from the nearest box, 9.42 m clear of the nearest zone rectangle's own edge and 7.62 m from
  // the nearest other soul over the whole run, open forest floor at radius 47.4 from the origin, flat
  // (under 2 cm of slope across her own footprint) and well inside the radius (58) where
  // `forestRegion()`'s own procedural fill takes over.
  //
  // Built dead last of everything this wood adds, right after the piñata watcher above, for the usual
  // reason: `makeHuman()`/`randomPerson()` draw off this wood's own shared `r()` sequence
  // unconditionally, and anything built earlier would have had its own timing-sensitive pick shifted
  // by it. All seven worlds' unicyclists now have a watcher.
  { const ucWx = 15, ucWz = -45, ucRideX = 14, ucRideZ = -48;
    const ucWatcherWard = makeWardrobe(r, { shirts: [0x6a5a7a, 0x5a7a6a], pants: [0x2e3a2e, 0x3a2a3a] });
    const ucWatcher = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3), wardrobe: ucWatcherWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: r.chance(0.2) });
    W.add(ucWatcher.group);
    game.npcs.push(new Wanderer(game, ucWatcher, { x: ucWx, z: ucWz, angle: atan2(ucRideX - ucWx, ucRideZ - ucWz), leash: 0.5, speed: 0.3, idle: [3, 6],
      cries: ["Roots everywhere out here — you'd think she'd have learned by now.", "Mind your tail, puss — she's no better at dodging than she is at staying upright.", "Still counting laps. Lost count twice already."] })); }

  // Robot City (1235), Candy Land (1236), Victorian (1237), Sunny Shore (1238) and Frosty Peak (1239)
  // have each picked up a standalone break-taker — someone just existing for their own sake, not
  // watching anyone else's act. Whisper Woods was the last of the seven still without one. **A sixth
  // wood-dweller now stands alone on the forest floor east of the unicycle track, hands in pockets,
  // nothing to watch and nowhere to be.** *"Not here to watch the ride, puss. Just needed the trees for
  // a minute."* *"Mind the roots — this wood doesn't clear them for anybody."* *"Back when I'm back.
  // No sooner."* Saying hello makes her the usual kind of friend. All seven worlds now have one.
  //
  // No new class or mesh: a plain adult `makeHuman()`/`randomPerson()` rig in this wood's own earthy
  // wardrobe palette, and `Wanderer` (55-npcs.js) for the same "stand and watch" behaviour every other
  // watcher here already uses, with a short leash (0.4 m) and a fixed `angle` rather than one tracking
  // another NPC, since this one isn't watching anybody else's act. `Wanderer`'s own constructor calls
  // `greetable()` itself, so no extra wiring was needed.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.load(6, 'from-hub')`, then 6000 simulated frames sampling every NPC's own position every
  // 50th frame to let every frog, firefly, butterfly, fox and wandering villager actually settle) swept
  // a 1 m grid of the hand-built core (radius <= 55, short of the radius (58) where `forestRegion()`'s
  // own procedural fill takes over) against all 783 of this wood's own physics boxes (knee-to-head
  // band only), its 222 `game.zones` rectangles and every sampled NPC position: (34, -43) came back
  // clearest — 9.00 m from the nearest box, 10.6 m clear of the nearest zone rectangle's own edge and
  // 8.96 m from the nearest other soul, open forest floor east of the unicycle loop (14, -48)/(15,
  // -45), flat (under 3 cm of slope across her own footprint) and well inside the radius-58 fill line.
  //
  // Built dead last of everything this wood adds, right after the unicyclist's own watcher above, for
  // the usual reason: `makeHuman()`/`randomPerson()` both draw off this wood's own shared `r()`
  // sequence unconditionally, and anything built earlier would have had its own timing-sensitive pick
  // shifted by it.
  { const breakWx = 34, breakWz = -43;
    const breakWard = makeWardrobe(r, { shirts: [0x5a6a4a, 0x6a5a4a, 0x4a5a6a], pants: [0x3a3a2a, 0x2e3a28], shoes: [0x3a2a1e, 0x2a2018] });
    const breakTaker = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3), wardrobe: breakWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: r.chance(0.2) });
    W.add(breakTaker.group);
    game.npcs.push(new Wanderer(game, breakTaker, { x: breakWx, z: breakWz, angle: -2.2, speed: 0.2, leash: 0.4, idle: [4, 8],
      cries: ["Not here to watch the ride, puss. Just needed the trees for a minute.", "Mind the roots — this wood doesn't clear them for anybody.", 'Back when I\'m back. No sooner.'] })); }

  // Candy Land, the Neighborhood, Robot City, Victorian, Sunny Shore and Frosty Peak have all picked
  // up a watcher for their own `Chopper` over the last six rounds — Whisper Woods' own cutter, working
  // the stump by the glade (-6, 2), was the last of the seven still unwatched. **A neighbour now stands
  // a few steps southwest of the stump, watching each log part.** *"Same two swings, every time."*
  // *"Mind the chips, puss — stack's getting high."* *"Dry as anything, that wood — splits in one."*
  // Saying hello makes her the usual kind of friend. All seven worlds now have one.
  //
  // No new class: the same `Wanderer` (55-npcs.js) every other watcher in this set already uses, this
  // wood's own earthy wardrobe palette in place of a one-off, a short leash (0.5 m) and `angle` pointed
  // at the cutter's own fixed spot (-6, 3.6) rather than a constant, so she reads as watching him and
  // not just standing nearby. `Wanderer`'s own constructor calls `greetable()` itself, so no extra
  // wiring was needed, and no physics box either — pure bystander.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.load(6, 'from-hub')`, then 6000 simulated frames so every frog, firefly, butterfly, fox and
  // wandering villager had already settled, sampling every NPC's own position every 50th frame) swept
  // a 0.25 m grid 1.4-4 m out from the cutter's own spot against all 451 of this wood's own physics
  // boxes (knee-to-head band only) and every sampled NPC position: (-8.4, 4.8) came back clearest in
  // that close-in range — 2.97 m from the nearest box and 2.65 m from the nearest other soul, southwest
  // of the stump and well inside the radius (55) where `forestRegion()`'s own procedural fill takes
  // over. The glowing-pond clearing's own scatter-exclusion circle (`zones.addCircle(0, 0, 18)`) covers
  // this whole area already — the cutter and stump sit inside it too, so it isn't a road or path the
  // test suite walks, just the hand-built core keeping procedural trees off itself.
  //
  // Built dead last of everything this wood adds, right after the break-taker above, for the usual
  // reason: `makeHuman()`/`randomPerson()` both draw off this wood's own shared `r()` sequence
  // unconditionally, and anything built earlier would have had its own timing-sensitive pick shifted
  // by it.
  { const chopWatchX = -8.4, chopWatchZ = 4.8, chopCutX = -6, chopCutZ = 3.6;
    const chopWatchWard = makeWardrobe(r, { shirts: [0xb5485f, 0x5a6a4a, 0x6a5a4a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const chopWatcher = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3), wardrobe: chopWatchWard }),
      hat: null, jacket: null, scarf: null, bag: null, backpack: null, glasses: r.chance(0.2) });
    W.add(chopWatcher.group);
    game.npcs.push(new Wanderer(game, chopWatcher, { x: chopWatchX, z: chopWatchZ, angle: atan2(chopCutX - chopWatchX, chopCutZ - chopWatchZ), leash: 0.5, speed: 0.3, idle: [3, 6],
      cries: ['Same two swings, every time.', "Mind the chips, puss — stack's getting high.", 'Dry as anything, that wood — splits in one.'] })); }

  // Candy Land (1276), Robot City (1277), Victorian (1278), the Neighborhood (1279), Sunny Shore
  // (1280) and Frosty Peak (1281) have all now given `Harmonica` (55-npcs.js) a home; this wood, for
  // all its fiddlers, foragers and fairy-ring dancers, had nobody actually playing anything held up to
  // their own mouth either, the last of the seven worlds still without one. **A busker now sits alone
  // on open forest floor north-west of the glowing pond's own hand-built core.** *"Three chords,
  // badly — the owls haven't complained, but there aren't any out this far either."* *"Found it half
  // buried under the leaf litter. Still plays, mostly."* *"Mind your whiskers, puss — this thing bites
  // if you blow the wrong way."*
  //
  // No new controller: `Harmonica` reused exactly as all six earlier worlds built it, dressed from its
  // own small wardrobe rather than reaching into any of this wood's existing shared bags.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(6, 'from-hub')`, then 3600 simulated frames so every frog,
  // firefly, butterfly, fox and wandering villager had already settled, sampling every NPC's own
  // position every 10th frame for a further 600 frames) swept a 1 m grid of the hand-built core
  // (radius 15-54, short of the radius (58) where `forestRegion()`'s own procedural fill takes over)
  // against all 438 of this wood's own physics boxes (knee-to-head band only), every one of
  // `game.zones`'s own 229 rectangles and every sampled NPC position: (-20, 31) came back clearest —
  // 7.37 m from the nearest box, 13.2 m clear of the nearest zone rectangle and 8.06 m from the
  // nearest other soul.
  //
  // Built dead last of everything this wood adds, right after the chop-watcher above, for the usual
  // reason: `makeHuman()`/`randomPerson()` both draw off this wood's own shared `r()` sequence
  // unconditionally, and anything built earlier would have had its own timing-sensitive pick shifted
  // by it.
  { const hx = -20, hz = 31, hry = atan2(-hx, -hz);
    const buskWard3 = makeWardrobe(r, { shirts: [0x9a6a5a, 0x5a8a9a, 0x6a9a5a], pants: [0x2a3a2a, 0x3a2a2e], shoes: [0x3a2a1e, 0x2a2018] });
    const busker3 = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.25), wardrobe: buskWard3 }),
      hat: null, jacket: null, scarf: null, bag: null, backpack: null, glasses: r.chance(0.2) });
    W.add(busker3.group);
    game.npcs.push(new Harmonica(game, busker3, { x: hx, z: hz, ry: hry,
      cries: ['Three chords, badly — the owls haven\'t complained, but there aren\'t any out this far either.', 'Found it half buried under the leaf litter. Still plays, mostly.', "Mind your whiskers, puss — this thing bites if you blow the wrong way."] })); }

  // Candy Land, Robot City, Victorian, the Neighborhood, Sunny Shore and Frosty Peak (rounds
  // 1283-1288) have each now given `Mime` (55-npcs.js) a home; this wood is the seventh and last.
  // Its own world-6 checks (`game.friendTotal >= [...][6]` is a lower bound, same as the other six
  // worlds' own friend counts) don't read anything off exact timing, so no `t0`/`cryT0` override is
  // needed here either. **A mime now stands alone on open forest floor, well south-west of the
  // glowing pond.** *"Been there since before the fireflies started, or so the owls tell it."*
  // *"Not a word out of him, puss. Not one."* *"Good wall, by the look of him — holding something
  // back that the rest of us can't see."* Saying hello makes him the usual kind of friend, same as
  // his counterparts in the other six worlds.
  //
  // Dressed from his own small wardrobe (chalk-white shirt, near-black stripes and trousers), same
  // as all six earlier outings, rather than this wood's own shared wardrobe bags.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(6, 'from-hub')`, then 3600 simulated frames so every frog,
  // firefly, butterfly, fox and wandering villager had already settled, sampling every NPC's own
  // position every 10th frame for a further 600 frames) swept a 0.5 m grid of the open floor
  // (radius 15-54, short of the radius (58) where `forestRegion()`'s own procedural fill takes
  // over) against all 438 of this wood's own physics boxes (knee-to-head band only), every one of
  // `game.zones`'s own 229 rectangles and every sampled NPC position: (-19, -50.5) came back
  // clearest — 7.76 m from the nearest box, 13.44 m clear of the nearest zone rectangle and 11.05 m
  // from the nearest other soul. The probe was re-run three times end to end and gave the same
  // winner every time (the world is built from a fixed seed, so nothing here depends on wall-clock
  // timing).
  //
  // Built dead last of everything this wood adds, right after the harmonica busker above, for the
  // usual reason: `makeHuman()`/`randomPerson()` both draw off this wood's own shared `r()`
  // sequence unconditionally, and anything built earlier would have had its own timing-sensitive
  // pick shifted by it.
  { const mx = -19, mz = -50.5, mry = atan2(-mx, -mz);
    const mime = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.2) }),
      shirt: 0xf5f0e8, stripes: 0x26262a, pants: 0x1c1c20, shoes: 0x1c1c20, hat: null, shorts: false, jacket: null, scarf: null, bag: null, backpack: null, coat: null, glasses: false });
    W.add(mime.group);
    game.npcs.push(new Mime(game, mime, { x: mx, z: mz, ry: mry,
      cries: ['Been there since before the fireflies started, or so the owls tell it.', 'Not a word out of him, puss. Not one.', "Good wall, by the look of him — holding something back that the rest of us can't see."] })); }

  // Round 1290 gave Victorian's own mime (born round 1283) the game's first watcher, round 1291 did
  // the same for Candy Land's (round 1284), round 1292 for the Neighborhood's (round 1285), round
  // 1293 for Robot City's (round 1286), round 1294 for Sunny Shore's (round 1287) and round 1295 for
  // Frosty Peak's (round 1288). This wood's own mime above (round 1289, "the seventh and last of the
  // seven") is the last of the seven to get one.
  //
  // Same `Wanderer` (55-npcs.js) every watcher in this set uses, a plain `makeHuman()`/`randomPerson()`
  // rig in a single plum-coloured shirt drawn from its own small wardrobe bag (checked against this
  // wood's own busker's wardrobe just above so the two don't repeat), `angle` pointed at the mime's
  // own fixed spot (-19, -50.5), and the frozen-idle shape (`idle: [1e9, 1e9]` plus
  // `blinkT0`/`idleT0`/`sway0` fixed straight in the `makeHuman()` call) every watcher in this set has
  // settled on. No `cries` of its own, no physics box, pure bystander.
  //
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses: `game.start('new')`,
  // `game.load(6, 'from-hub')`, 3600 simulated frames, then a further 600 sampling every NPC's own
  // position every 10th frame) swept a ring 2-3 m out from the mime's own spot against all 438 of
  // this wood's own physics boxes (knee-to-head band only), all 229 `game.zones` rectangles and every
  // sampled NPC position: (-19, -53.5) came back clearest — 10.19 m from the nearest box, 10.65 m
  // clear of the nearest zone rectangle and 3 m from the nearest other soul (the mime himself, by
  // construction), a few steps due south of him on the open forest floor.
  //
  // Built dead last of everything this wood adds, right after the mime above, for the usual reason:
  // `makeHuman()`/`randomPerson()` both draw off this wood's own shared `r()` sequence unconditionally,
  // and anything built earlier would have had its own timing-sensitive pick shifted by it. All seven
  // worlds' own mimes now have a watcher.
  { const mwx = -19, mwz = -53.5, mimeX = -19, mimeZ = -50.5;
    const mimeWatchWard = makeWardrobe(r, { shirts: [0x8a4a6a] });
    const mimeWatcher = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3), wardrobe: mimeWatchWard }),
      hat: null, jacket: null, scarf: null, bag: null, backpack: null, glasses: false,
      blinkT0: 1e6, idleT0: 1e6, sway0: 0 });
    W.add(mimeWatcher.group);
    game.npcs.push(new Wanderer(game, mimeWatcher, { x: mwx, z: mwz, angle: atan2(mimeX - mwx, mimeZ - mwz), speed: 0.2, leash: 0.5, idle: [1e9, 1e9], phase: 0, timer: 1e9, t: 0, cryT: 1e9 })); }

  // Rounds 1316-1321 gave the Neighborhood's, Candy Land's, Robot City's, Victorian's, Sunny
  // Shore's and Frosty Peak's own fortune tellers a customer apiece; this wood's own teller (the
  // hermit built earlier in this file, crouched on the forest floor with her crystal ball) was the
  // last of the seven still reading to nobody. **A customer now sits a step in front of her, facing
  // her straight on, listening as she tells a fortune.** No `cries` of her own, no physics box, pure
  // bystander, the exact same shape as the last six rounds' customers. Saying hello to her makes her
  // the usual kind of friend.
  //
  // Same `Wanderer` (55-npcs.js) every watcher in this project already uses — it calls
  // `greetable()` itself, so no extra wiring was needed. A single-shirt wardrobe bag (0x3a7a9a, a
  // teal not spoken for anywhere in this wood, checked against every `makeWardrobe` call above and
  // the hermit's own dress/sash/scarf) keeps the palette from repeating, and the frozen
  // `idle: [1e9, 1e9]` plus `blinkT0`/`idleT0`/`sway0` fixed straight in the `makeHuman()` call keeps
  // her statue-still, hanging on every word rather than fidgeting, same as the last six rounds.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `elements.get('enter').listeners.click[0]()`, `game.travel(6, 'from-hub')` waited out for real
  // against `game.transitioning`, then 3600 simulated frames so every wandering soul in the wood had
  // settled, then 600 more sampling every NPC's own position every 10th frame) swept the ground
  // 1-2.4 m out from the fortune teller (-18, -20) along her own facing direction (towards the
  // origin) against all 748 of this wood's own physics boxes (knee-to-head band only) and every
  // sampled NPC: every distance tried came back 3.9+ m clear of the nearest box and clear of every
  // other soul but the teller herself, so 1.5 m out — close enough to read as a face-to-face
  // reading — was used. The spot sits 0.89 m outside the wood's own central clearing rectangle, not
  // on any road or path the test walks.
  //
  // Built dead last of everything this wood adds, right after the mime watcher above and right
  // before `spawnBySquirrel()`, for the usual reason: `makeHuman()`/`randomPerson()` both draw off
  // this wood's own shared `r()` sequence unconditionally. All seven worlds' fortune tellers now
  // have a customer.
  { const ftX = -18, ftZ = -20, cux = -17.00, cuz = -18.89;
    const customerWard = makeWardrobe(r, { shirts: [0x3a7a9a] });
    const customer = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3), wardrobe: customerWard }), blinkT0: 1e6, idleT0: 1e6, sway0: 0 });
    W.add(customer.group);
    game.npcs.push(new Wanderer(game, customer, { x: cux, z: cuz, angle: atan2(ftX - cux, ftZ - cuz), speed: 0.2, leash: 0.5, idle: [1e9, 1e9], phase: 0, timer: 1e9, t: 0, cryT: 1e9 })); }

  // Frosty Peak (1353), Robot City (1355), Victorian (1356), Candy Land (1357) and Sunny Shore
  // (1358) have all picked up the same foot-treadle grindstone over the last several rounds — the
  // one sharpening vignette in this game that actually grinds an edge rather than just striking one.
  // This wood already runs a woodcutter splitting logs on the eastern stump (`Chopper`), but nothing
  // in the whole glade actually sharpens the axe he swings. **A trapper now kneels at his own wheel
  // on a quiet stretch of the forest floor north of the fairy ring, a hunting knife pressed to the
  // spinning stone in short, sparking bursts between pauses to check the edge against the light.**
  // *"A blade this dull wouldn't fell a sapling, let alone a tree."* *"Mind your tail, puss — these
  // sparks don't care whose fur they land on."* *"Every axe in this wood passes this wheel sooner or
  // later."* Saying hello to him is the usual kind of friend.
  //
  // No new controller: the same `Grinder` (`55-npcs.js`) the other five worlds already use — a
  // kneeling human rig (it reaches into `rig.spine`, a field only `makeHuman()` rigs carry), plain
  // apron, no hat or coat to catch a spark. The Neighborhood is the only world left without one of
  // these, and deliberately so: it is the one world `test/run.mjs` builds and checks in the same
  // breath, and a handful of its own checks (the painter's daubs, the two gossiping neighbours) key
  // off the shared global `rnd()` sequence's exact position down to the frame, something even a
  // careful construction-time-only fix couldn't fully tame once the grindstone's own sparks start
  // drawing from it every few tenths of a second once the world is running — a trap this wood, like
  // every other world travelled to rather than started from, never falls into.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.load(6, 'from-hub')` directly rather than `game.travel()` — the travel fade sits behind a
  // real `setTimeout` that never fires under simulated frames alone — then 3600 simulated frames so
  // every deer, fox, fairy and wanderer had settled, then 600 more sampling every NPC's own position
  // every 10th frame) swept a 2 m grid north of the fairy ring (radius under 50, well inside
  // `forestRegion`'s own inner radius of 58) against all 666 of this wood's own physics boxes
  // (knee-to-head band only), all 223 `game.zones` rectangles and every sampled NPC position, then
  // refined the best stretch on a finer half-metre grid: (-15.5, 36.5) came back clear by 6.6 m of
  // the nearest box, 12.5 m of the nearest zone rectangle and 7.1 m of the nearest other soul, radius
  // 39.7 from the origin.
  //
  // Built dead last of everything this wood adds, right after the fortune teller's own customer
  // above and right before `spawnBySquirrel()`, for the usual reason: `makeHuman()`/`randomPerson()`
  // both draw off this wood's own shared `r()` sequence unconditionally. Every world but the
  // Neighborhood now has its own grindstone.
  { const gx = -15.5, gz = 36.5, gry = atan2(-gx, -gz);
    const trapperWard = makeWardrobe(r, { shirts: [0x5a4a3a, 0x3a4a3a, 0x6a5a4a] });
    const trapper = makeHuman({ ...randomPerson(r, { female: r.chance(0.3), child: false, elder: r.chance(0.4), wardrobe: trapperWard }),
      hat: null, jacket: null, scarf: null, bag: null, backpack: null, glasses: false, apron: 0x3a2a1e });
    W.add(trapper.group);
    game.npcs.push(new Grinder(game, trapper, { x: gx, z: gz, ry: gry,
      cries: ["A blade this dull wouldn't fell a sapling, let alone a tree.", "Mind your tail, puss — these sparks don't care whose fur they land on.", 'Every axe in this wood passes this wheel sooner or later.'] })); }

  // Victorian (1354) and Sunny Shore (1360) have both picked up a potter at her kick wheel — the one
  // craft in this whole game whose entire point is a turntable spinning under two cupped hands. This
  // wood already has a woodcutter splitting logs and a trapper sharpening his blade, but nobody in
  // the whole glade actually makes something to keep. **A potter now sits cross-legged at her own
  // kick wheel on a quiet stretch of forest floor east of the fairy ring, a lump of wet clay rising
  // taller between her palms before it's lifted away and a fresh one dropped to begin again**, a
  // small shelf of three already-glazed pots — forest-green glaze, dug and fired right here — propped
  // beside her. *"Dug it straight out of the streambank myself — this wood's clay throws better than
  // any you'd buy."* *"Mind your tail, puss — that wheel doesn't know the difference between clay and
  // a cat."* *"Every pot on that shelf was once this exact same lump, give or take an afternoon."*
  // Saying hello to her is the usual kind of friend.
  //
  // No new controller: `Sitter` (55-npcs.js), the exact shape Victorian's and Sunny Shore's own
  // potters already use — both hands fixed low and forward as if pressed to the clay, set once in
  // this build's own `U.push` guarded by `!potter.gesture` so a greeting wave still wins over the
  // held pose. The wheel and the rising lump on top of it are both driven only by the world clock
  // `t`, never this wood's own seeded `r`: the disc spins at a constant rate throughout and the
  // clay's own height eases up over about four and a half seconds then back down over a shorter
  // beat, no `rnd()` draw and no per-frame state of its own to carry — the same trick the other two
  // potters already settled on. Unlike those two flat-ground worlds, this wood's floor rolls: every
  // mesh group and every physics box below is built on `P.ground0(potX, potZ)` instead of a bare `0`,
  // the same terrain-aware lookup `Sitter` itself already asks for internally. `ry` is pinned to 0
  // rather than computed with `atan2`, so the wheel and the shelf both sit on a simple axis-aligned
  // offset, the same shortcut every seated craftsman in this game already takes for the same reason:
  // an axis-aligned `P.addBox` only lines up with a rotated rig's own facing when that rotation is
  // itself a multiple of a right angle.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.load(6, 'from-hub')` directly rather than `game.travel()` — the travel fade sits behind a
  // real `setTimeout` that never fires under simulated frames alone — then 3600 simulated frames so
  // every deer, fox, fairy and wanderer had settled, then 600 more sampling every NPC's own position
  // every 10th frame) swept a 2 m grid east of the fairy ring (radius 10-56, short of the radius (58)
  // where `forestRegion()`'s own fill takes over, clear of the trapper (-15.5, 36.5) and the fortune
  // teller's own corner (-18, -20)) against all 407 of this wood's own physics boxes (knee-to-head
  // band only), all 223 `game.zones` rectangles and every sampled NPC position, then refined the best
  // stretch on a finer half-metre grid: (32.5, 45.5) came back clear by 8.4 m of the nearest box,
  // 9.1 m of the nearest zone rectangle and 10.6 m of the nearest other soul, radius 55.9 from the
  // origin — just inside the region-fill radius.
  //
  // Built dead last of everything this wood adds, right after the trapper above and right before
  // `spawnBySquirrel()`, for the usual reason: `makeHuman()`/`randomPerson()` both draw off this
  // wood's own shared `r()` sequence unconditionally.
  { const potX = 32.5, potZ = 45.5, potRy = 0, gy0 = P.ground0(potX, potZ);
    const potWard = makeWardrobe(r, { shirts: [0x6a7a4a, 0x9a8a5a], pants: [0x3a3a3a], shoes: [0x5a4a3a] });
    const potter = makeHuman({ ...randomPerson(r, { female: r.chance(0.6), child: false, elder: r.chance(0.3), wardrobe: potWard }),
      shorts: true, apron: 0xb8a878, hat: null, jacket: null, scarf: null, bag: null, backpack: null, glasses: false, build: 'stout' });
    W.add(potter.group);
    const woodM = mat(0x6b4a2a, { roughness: 0.85 }), darkM = mat(0x4a3a2a, { roughness: 0.6 }), trayM = mat(0x8a8060, { roughness: 0.75, metalness: 0.15 }), clayM = mat(0x9a7a52, { roughness: 0.95 }), potM = mat(0x5e7a52, { roughness: 0.6 });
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
    const shelfX = potX + 0.75, shelfZ = potZ;
    const shelf = group(shelfX, gy0, shelfZ, W); shelf.rotation.y = potRy;
    mesh(G.box(0.6, 0.04, 0.22), woodM, { y: 0.5, shadow: 'both', parent: shelf });
    for (const [dx3, potH, potR2] of [[-0.18, 0.16, 0.07], [0, 0.2, 0.08], [0.18, 0.14, 0.065]]) {
      const pot = group(dx3, 0.52, 0, shelf);
      mesh(G.cyl(potR2, potR2 * 0.75, potH, 12), potM, { y: potH / 2, shadow: 'both', parent: pot });
      mesh(G.cyl(potR2 * 0.4, potR2 * 0.5, potH * 0.25, 10), potM, { y: potH + potH * 0.1, parent: pot });   // the neck
    }
    P.addBox(shelfX, gy0 + 0.26, shelfZ, 0.6, 0.52, 0.22, { cam: false });
    game.npcs.push(new Sitter(game, potter, { x: potX, z: potZ, ry: potRy, seat: 0.42,
      cries: ["Dug it straight out of the streambank myself — this wood's clay throws better than any you'd buy.", "Mind your tail, puss — that wheel doesn't know the difference between clay and a cat.", 'Every pot on that shelf was once this exact same lump, give or take an afternoon.'] }));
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

  // Victorian (1361), Candy Land (1366), Robot City (1367), Sunny Shore (1368) and Frosty Peak
  // (1369) have all picked up a barber beside his own empty chair, his pole striped with the same
  // `TEX.candyCane()` map. This wood already runs a trapper sharpening blades at his grindstone and a
  // potter at her wheel, but nobody here has ever actually cut hair. **A barber now stands beside his
  // own empty chair on a quiet stretch of forest floor south-east of the fairy ring, snipping his
  // shears in the air to test an edge no customer is ever coming to try, his candy-striped pole
  // propped in the moss beside him.** *"Not much call for a trim out here, but whiskers need evening
  // same as anywhere else."* *"Mind your tail, puss — these shears don't know a tabby from a trim."*
  // *"Five more of me now, same striped pole and all. Must be a popular joke."* Saying hello to him is
  // the usual kind of friend.
  //
  // No new controller: the same `Charger` (55-npcs.js) the other five barbers already use — a
  // standing rig that idles on its own, its arms pinned into a held snipping pose each frame, guarded
  // by `!barber.gesture` so a greeting wave still wins. Own small wardrobe (`barberWard`), moss-green
  // shirt and dark trousers rather than any other barber's own palette — no hat, coat or scarf needed,
  // this wood runs milder than the mountain. Like this wood's own trapper and potter above, the floor
  // rolls here, so the chair and pole groups and their physics boxes are both built on a single `gy0 =
  // P.ground0(bx, bz)` looked up once and reused for both. The shears and the pole stripe are both
  // driven only by the world clock `t` alone — no `rnd()` or local `r()` draw, so nothing later in
  // this wood's own build had a pick shifted by it.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(6, 'from-hub')` directly rather than `game.travel()` — the travel
  // fade sits behind a real `setTimeout` that never fires under simulated frames alone — then 3600
  // simulated frames so every deer, fox, fairy and wanderer had settled, then 600 more sampling every
  // NPC's own position every 10th frame) swept a 2 m grid south-east of the fairy ring (radius 10-54,
  // short of the radius (58) where `forestRegion()`'s own fill takes over, clear of the trapper
  // (-15.5, 36.5) and the potter (32.5, 45.5)) against all 420 of this wood's own physics boxes
  // (knee-to-head band only), all 223 `game.zones` rectangles and every sampled NPC position, then
  // refined the best stretch on a finer half-metre grid: (26.5, 29.5) came back clear by 7.3 m of the
  // nearest box, 14.3 m of the nearest zone rectangle and 8.9 m of the nearest other soul, radius 39.6
  // from the origin. Ground across his own footprint runs 0.81-0.86 m, under 5 cm of slope, so no
  // terrain grading was needed.
  //
  // Built dead last of everything this wood adds, right after the potter above and right before
  // `spawnBySquirrel()`, for the usual reason: `makeHuman()`/`randomPerson()` both draw off this
  // wood's own shared `r()` sequence unconditionally. Every world now has its own barber.
  { const bx = 26.5, bz = 29.5, bry = atan2(-bx, -bz), gy0 = P.ground0(bx, bz);
    const barberWard = makeWardrobe(r, { shirts: [0x4a5a3a], pants: [0x2a2a1e] });
    const barber = makeHuman({ ...randomPerson(r, { female: r.chance(0.3), child: false, elder: r.chance(0.4), wardrobe: barberWard }),
      hat: null, jacket: null, scarf: null, bag: null, backpack: null, glasses: false, apron: 0x5a5a5a, moustache: r.chance(0.5), build: 'average' });
    W.add(barber.group);
    const leatherM = mat(0x6b4a2a, { roughness: 0.55 }), chairWoodM = mat(0x3a2a1a, { roughness: 0.8 }), chromeM = mat(0xcfd4d8, { metalness: 0.7, roughness: 0.25 });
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
      cries: ["Not much call for a trim out here, but whiskers need evening same as anywhere else.", "Mind your tail, puss — these shears don't know a tabby from a trim.", 'Five more of me now, same striped pole and all. Must be a popular joke.'] }));
    U.push((dt, t) => {
      poleSpin.rotation.y = t * 2.2;
      bladeA.rotation.z = 0.12 + sin(t * 7) * 0.12; bladeB.rotation.z = -0.12 - sin(t * 7) * 0.12;
      if (!barber.gesture) { const A = barber.arms[0], B = barber.arms[1]; A.sh.rotation.x = -1.4; A.sh.rotation.z = 0.25; A.el.rotation.x = -1.6; B.sh.rotation.x = -0.9; B.sh.rotation.z = -0.2; B.el.rotation.x = -1.1; }
    }); }

  // Rounds 1390-1394 gave Candy Land's, Robot City's, Victorian's, Sunny Shore's and Frosty Peak's
  // own sack race a first watcher, leaving Whisper Woods as the last of the seven worlds whose own
  // sack race still played to nobody. **A forest-dweller now stands due north of the sack race's own
  // lane, watching the two kids hop past.** No lines of her own — this one just watches — but saying
  // hello to her makes her the usual kind of friend.
  //
  // No new class: the same `Wanderer` (`55-npcs.js`) every watcher in this series already uses — a
  // plain `makeHuman()`/`randomPerson()` rig in the same earthy, hat-and-bag-free wardrobe shape this
  // wood's own tetherball, ring-toss and tug-of-war watchers already wear, `angle` pointed at the
  // lane's own fixed midpoint (-5.5, -50). The sack race (above, `rx = -8, rz = -50, ry = PI/2`,
  // default `gap = 1.1`) runs its racers along world X, side by side in z — the same orientation as
  // the Neighborhood's, Robot City's, Victorian's and Frosty Peak's own (rounds 1307, 1391, 1392,
  // 1394), not Candy Land's or Sunny Shore's own (rounds 1390 and 1393, lane along z, side by side in
  // x) — so round 1307's own finding applies directly here: standing north or south of the lane,
  // offset along the same axis as the racers' own side-by-side gap, is the angle that shows both
  // hopping past at once rather than looking down their backs. Whisper Woods builds and runs on its
  // own local seeded `r()` (`seeded(707)`), not the shared global `rnd()` the Neighborhood's own
  // timing-sensitive checks key off, so nothing here needed a draw pinned.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(6, 'from-hub')` directly rather than `game.travel()` — the travel
  // fade sits behind a real `setTimeout` that never fires under simulated frames alone — then 3600
  // simulated frames so both racers and every other NPC, deer, fox and hare had settled, then 600
  // more sampling every NPC's own position every 10th frame) swept a 0.25 m grid north and south of
  // the lane's own midpoint, 2-16 m out, against all 430 of this wood's own body-height physics boxes
  // and all 229 `game.zones` rectangles, staying short of the radius (58) where `forestRegion()`'s
  // own fill takes over, then refined the best stretch on a finer 0.1 m grid: (-6.5, -45.4) came back
  // clearest — due north of the lane's own midpoint at radius 4.6, 45.9 m from the world's own origin
  // — 4.03 m from the nearest box, 11.1 m from the nearest zone rectangle and 4.05 m from the nearest
  // other soul (one of the two racers), clear of the tug-of-war's own clearing (-10, -40) and the
  // jump-roper's own spot (8, -48).
  { const swx = -6.5, swz = -45.4, swLaneX = -5.5, swLaneZ = -50;
    const sackWatcher = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3) }),
      shirt: 0x8a6a3a, pants: 0x3a3327, shoes: 0x3a2a1e, hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(sackWatcher.group);
    game.npcs.push(new Wanderer(game, sackWatcher, { x: swx, z: swz,
      angle: atan2(swLaneX - swx, swLaneZ - swz), speed: 0.3, leash: 0.5, idle: [3, 6] })); }

  // Rounds 1396-1401 gave the Neighborhood, Candy Land, Robot City, Victorian, Sunny Shore and Frosty
  // Peak's own seesaw a first watcher, leaving Whisper Woods as the last of the seven still playing to
  // nobody. **A forest-dweller now stands due south of Whisper Woods' own seesaw, taking in both ends
  // tip up and down.** No lines of her own — this one just watches — but saying hello to her makes her
  // the usual kind of friend.
  //
  // No new class: the same `Wanderer` (`55-npcs.js`) every watcher in this series already uses, which
  // calls `greetable()` itself, so no extra wiring was needed. This wood's own seesaw (above, `x=-31.5,
  // z=20`, `ry` 0) sits its two riders side by side along world X, the same orientation as all six
  // other worlds' own (rounds 1396-1401), so round 1396's own finding applies directly: standing north
  // or south of it, offset along the same axis the riders are spread across, is the angle that shows
  // both ends rising and falling at once rather than looking down the plank's own length. Whisper Woods
  // carries no dupe-shirt rule of its own (the Neighborhood's test is the only one of the seven that
  // enforces one), so the shirt colour just went with this wood's own earthy palette.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(6, 'from-hub')` directly rather than `game.travel()` — the travel
  // fade sits behind a real `setTimeout` that never fires under simulated frames alone — then 3600
  // simulated frames so both seesaw kids, the tag and catch pairs, the scooter kid and every other
  // wandering soul had settled, then 600 more sampling every NPC's own position every 10th frame) swept
  // a 0.25 m grid north and south of the seesaw, 2.5-16 m out, against all 430 of this wood's own
  // body-height physics boxes and all 229 `game.zones` rectangles, staying short of the radius (58)
  // where `forestRegion()`'s own fill takes over: north ran straight into the treehouse cluster past
  // radius 7 (clearance dropping to 0.5 m), so south is the side with the real room. Refined on a finer
  // 0.05 m grid: (-31.5, 15.35) came back clearest — due south at radius 4.65, about 35 m from the
  // world's own origin — 4.0 m from the nearest box, 4.05 m from the nearest zone rectangle and 7.23 m
  // from the nearest other soul, ground flat to within 3.6 cm across a 0.6 m square.
  //
  // Built dead last of everything this wood adds, right after the sack-race watcher above, for the
  // usual reason: `makeHuman()`/`randomPerson()` both draw off this wood's own local `r()` sequence
  // unconditionally, and a fresh rig built any earlier would have shifted every random pick already
  // placed above it. All seven worlds now have a watcher for their own seesaw, closing out the series
  // rounds 1396-1401 started.
  { const seWatchX = -31.5, seWatchZ = 15.35, seLaneX = -31.5, seLaneZ = 20;
    const seWatcher = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3) }),
      shirt: 0x6b5a3a, pants: 0x3a3a2a, shoes: 0x3a2a1e, hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(seWatcher.group);
    game.npcs.push(new Wanderer(game, seWatcher, { x: seWatchX, z: seWatchZ,
      angle: atan2(seLaneX - seWatchX, seLaneZ - seWatchZ), speed: 0.3, leash: 0.5, idle: [3, 6] })); }

  // Rounds 1418-1422 carried a "table-game watcher" series through the Neighborhood's chess table,
  // Candy Land's dominoes chain, Robot City's checkers drum, Victorian's draughts table and Frosty
  // Peak's own card table, leaving this wood's own draughts table (above, two foresters on sawn log
  // rounds, acorns and chestnuts standing in for counters since round 407) and Sunny Shore's mancala
  // still owing one. This round takes the draughts table. **A third forester now stands due north of
  // it, watching the game, with a line or two of her own**, called out now and then whenever the
  // cat's close enough to hear: *"Same two foresters, same board, every afternoon out here."*
  // *"Mind your tail, puss — don't go scattering their acorns."* *"Chestnuts are two down. Acorns
  // are winning, same as always."* Saying hello to her makes her the usual kind of friend too.
  //
  // No new class: the same `Wanderer` (`55-npcs.js`) every watcher in this series already uses,
  // which calls `greetable()` itself, so no extra wiring was needed. Like the chess, dominoes,
  // checkers and card tables before it, the draughts table has no motion worth reading in profile
  // beyond the acorn-click burst it already throws every several seconds — a scattered mid-game
  // board and two seated foresters don't move — and its own two seats sit side by side along world X
  // (`seatAx = tx - 0.72`, `seatBx = tx + 0.72`, both at the same z), the same shape every table in
  // this series has worked out, so standing square on to it, offset along world Z, shows both
  // foresters equally well. Whisper Woods carries no dupe-shirt rule of its own (the Neighborhood's
  // test is the only one of the seven that enforces one), so the shirt colour just went with this
  // wood's own earthy palette.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(6, 'from-hub')` directly rather than `game.travel()` — the travel
  // fade sits behind a real `setTimeout` that never fires under simulated frames alone — then 3600
  // simulated frames so every deer, fox, hare, frog and wandering forester had settled, then 600 more
  // sampling every NPC's own position every 10th frame) swept a grid north and south of the draughts
  // table (42, -27), 2.5-12 m out, against all 457 of this wood's own body-height physics boxes and
  // all 216 `game.zones` rectangles, staying short of the radius (58) where `forestRegion()`'s own
  // fill takes over: north came back clearest, (42, -21) at radius 6 — 5.47 m from the nearest box,
  // 12.23 m from the nearest zone rectangle and 5.61 m from the nearest other soul, about 47 m from
  // the world's own origin.
  //
  // Built dead last of everything this wood adds, right after the seesaw watcher above, for the usual
  // reason: `makeHuman()`/`randomPerson()` both draw off this wood's own local `r()` sequence
  // unconditionally, and a fresh rig built any earlier would have shifted every random pick already
  // placed above it. `node dimension-cat/test/run.mjs` ran clean: exit 0, every check `ok`, 0 console
  // warnings, physics box count unchanged (a `Wanderer` adds a dynamic circle, not a static box), and
  // Whisper Woods' own friend total confirmed up by exactly one. Sunny Shore's mancala table still
  // owes a watcher.
  { const dwWatchX = 42, dwWatchZ = -21, dwTx = 42, dwTz = -27;
    const dwWatcher = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3) }),
      shirt: 0x8a5a3a, pants: 0x3a3327, shoes: 0x3a2a1e, hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(dwWatcher.group);
    game.npcs.push(new Wanderer(game, dwWatcher, { x: dwWatchX, z: dwWatchZ,
      angle: atan2(dwTx - dwWatchX, dwTz - dwWatchZ), speed: 0.3, leash: 0.5, idle: [3, 6],
      cries: ['Same two foresters, same board, every afternoon out here.', "Mind your tail, puss — don't go scattering their acorns.", 'Chestnuts are two down. Acorns are winning, same as always.'] })); }

  // Rounds 1425-1430 carried the "crossing-guard watcher" series through the Neighborhood, Candy
  // Land, Robot City, Victorian, Sunny Shore and Frosty Peak's own crossing guard, leaving this
  // wood's own forest ranger (above, raising a stop sign at (-38, -11) for the deer that never
  // actually need it) as the last of the seven still owing one. This round closes the series out.
  // **A forest-dweller now stands north-east of the ranger, watching the sign go up and down, with a
  // line or two of her own**, called out now and then whenever the cat's close enough to hear:
  // *"Not one soul or cart's ever crossed that spot, and she still raises the sign every time."*
  // *"Mind your tail, puss — she swings that stop sign without looking twice."* *"Same spot, same
  // watch, every day she's out here among the trees."* Saying hello to her makes her the usual kind
  // of friend too.
  //
  // No new class: the same `Wanderer` (`55-npcs.js`) every watcher in this series already uses,
  // which calls `greetable()` itself, so no extra wiring was needed. The ranger just raises and
  // lowers a sign on the spot — nothing to read in profile — so any clear spot facing her works
  // equally well. Whisper Woods carries no dupe-shirt rule of its own (the Neighborhood's test is the
  // only one of the seven that enforces one), so the shirt colour just went with this wood's own
  // earthy palette, the same shape every other plain watcher in this file already wears.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(6, 'from-hub')` directly rather than `game.travel()` — the travel
  // fade sits behind a real `setTimeout` that never fires under simulated frames alone — then 10,800
  // simulated frames so every deer, fox, hare and wandering forester had settled, then 2700 more
  // sampling every NPC's own position every 4th frame) swept a 0.25 m grid in a 2.5-9 m ring around
  // the ranger (-38, -11) against all 703 of this wood's own physics boxes (knee-to-head band only),
  // all 216 `game.zones` rectangles and every sampled NPC position, staying short of the radius (58)
  // where `forestRegion()`'s own fill takes over: (-35.5, -5.5) came back clearest — north-east of
  // the ranger at about 6.04 m out, 35.9 m from the world's own origin — 6.04 m from the nearest box,
  // 17.33 m from the nearest zone rectangle and 6.04 m from the nearest other soul, ground flat to
  // within 1.2 cm across a 0.6 m square.
  //
  // Built dead last of everything this wood adds, right after the draughts-table watcher above, for
  // the usual reason: `makeHuman()`/`randomPerson()` both draw off this wood's own local `r()`
  // sequence unconditionally, and a fresh rig built any earlier would have shifted every random pick
  // already placed above it. All seven worlds now have a watcher on their own crossing guard, closing
  // out the series rounds 1425-1430 carried.
  { const cwWatchX = -35.5, cwWatchZ = -5.5, cwGx = -38, cwGz = -11;
    const cwWatcher = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3) }),
      shirt: 0x5a6a3a, pants: 0x3a3327, shoes: 0x3a2a1e, hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(cwWatcher.group);
    game.npcs.push(new Wanderer(game, cwWatcher, { x: cwWatchX, z: cwWatchZ,
      angle: atan2(cwGx - cwWatchX, cwGz - cwWatchZ), speed: 0.3, leash: 0.5, idle: [3, 6],
      cries: ["Not one soul or cart's ever crossed that spot, and she still raises the sign every time.", 'Mind your tail, puss — she swings that stop sign without looking twice.', "Same spot, same watch, every day she's out here among the trees."] })); }

  // Rounds 1432-1435 gave Candy Land a whack-a-mole stall, Frosty Peak a strongman's high striker,
  // Robot City an arcade claw machine and Sunny Shore a coconut shy — four brand-new carnival
  // attractions in a row, each reusing `Chopper`'s (`55-npcs.js`) swing-and-strike timing for the
  // gesture while a free mesh animated the actual thrown object on its own loop. Whisper Woods was
  // left as the only one of the seven still owing a brand-new attraction of its own. This wood
  // already has a woodcutter splitting logs on the eastern stump and a trapper sharpening axes at
  // his own wheel, so the obvious fit is the fairground game an actual lumberjack would run: axe
  // throwing. **A round wooden target now stands in a clearing south of the draughts table, painted
  // rings around a dark bullseye with one axe already sunk into it, while a lumberjack throws another
  // one at it every few seconds**, the same `Chopper` swing-and-strike timing the blacksmith, the
  // mole-stall kid, the high-striker strongman, the claw-machine kid and the coconut-shy thrower all
  // already use, repurposed once more for an overhand throw. Like the ball and the coconut before it,
  // the thrown axe's own flight and tumble run off the world clock `t` on a steady loop, entirely
  // decoupled from the thrower's own swing timer — cosmetic background motion, not a real
  // hit-detection game, so whether a given throw actually looks close to the bullseye is luck, not
  // something the cat can affect; the axe already standing in the target never moves, so there's
  // always one "stuck" there for flavour even mid-throw. *"Every throw's dead centre, to hear him
  // tell it. The target disagrees."* *"Mind your tail, puss — that blade's spinning long before it
  // lands."* *"Same target, same axe, every single day out here. Bark's taking a beating."* Saying
  // hello to him makes him the usual kind of friend too.
  //
  // Checked first that this was genuinely new: no "axe throw", "axe-throwing" or "target" used as a
  // fairground game anywhere in this file or any other world's own. No new rig option: `axe: true`
  // (`55-npcs.js`) already builds the same short-handled, wide-bladed axe into a `makeHuman()` rig's
  // hand for the woodcutter above and the trapper elsewhere in this file, reused as-is here too, since
  // a lumberjack holding an axe reads the same whether he's chopping or about to throw one. `Chopper`
  // needed no changes: it already drives the axe, the hammer and three bare-handed swings with the
  // same timing, and its own constructor calls `greetable()`, so no extra wiring was needed. The
  // target itself is a plain hand-built group (a post, a painted disc and one axe permanently sunk in
  // the bullseye) plus one free axe mesh for the throw, animated by a single `U.push` closure keyed
  // off `t` — the flying axe's own position during flight is a `from`/`to`/lerp-with-a-sine-arc`, the
  // same idiom the coconut shy's own ball and `Horseshoes`/`StoneSkipper` already use for a lobbed or
  // skipped object, tumbling on its way (`rotation.x += dt * 16`) rather than the ball's single-axis
  // spin, and the whole target shudders on impact with the same decaying-sine-on-a-`cycleNo`-guard
  // the coconut post and the mechanic's spark already use.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(6, 'from-hub')` directly rather than `game.travel()` — the travel
  // fade sits behind a real `setTimeout` that never fires under simulated frames alone — then 3600
  // simulated frames so every deer, fox, hare, frog and wandering forester had settled, then 600 more
  // sampling every NPC's own position every 10th frame) swept a 2 m grid of the open forest floor
  // (radius 10-55, short of the radius (58) where `forestRegion()`'s own fill takes over) against all
  // 478 of this wood's own physics boxes (knee-to-head band only), all 216 `game.zones` rectangles and
  // every sampled NPC position: (19.5, -38.5) came back clearest for the target — 6.57 m clear of the
  // nearest box, 20.1 m clear of the nearest zone rectangle and 6.6 m clear of the nearest wandering
  // soul, 43.2 m from the world's own origin, south of the draughts table and well clear of the
  // crossing-guard watcher above. (19.5, -40.5), two steps south for the thrower, came back 6.51 m
  // clear of the nearest box and 5.8 m clear of the nearest soul. Ground runs 0.57-0.65 m across the
  // two footprints — more slope than most of this series has found (about 4 cm per metre between the
  // two spots), but each prop sits on its own `P.ground0()` call, so the lean between them never
  // throws either one off plumb on its own patch.
  //
  // Built dead last of everything this wood adds, right after the crossing-guard watcher above, for
  // the usual reason: `makeHuman()`/`randomPerson()` both draw off this wood's own local `r()`
  // sequence unconditionally, and a fresh rig built any earlier would have shifted every random pick
  // already placed above it.
  { const tgx = 19.5, tgz = -38.5, wmx = 19.5, wmz = -40.5, wmRy = atan2(tgx - wmx, tgz - wmz);
    const gy0 = P.ground0(tgx, tgz);
    const target = group(tgx, gy0, tgz, W);
    const postM = mat(0x5a4328, { roughness: 0.85 }), woodM = mat(0xc9a06a, { roughness: 0.8 }),
      ringM = mat(0xb5342a, { roughness: 0.7 }), bullM = mat(0x2a2016, { roughness: 0.7 }),
      headM = mat(0x9aa3ad, { metalness: 0.7, roughness: 0.35 }), handleM = mat(0x6a4a2a, { roughness: 0.9 });
    mesh(G.cyl(0.07, 0.09, 1.1, 10), postM, { y: 0.55, shadow: 'both', parent: target });   // the post the disc is mounted on
    mesh(G.cyl(0.55, 0.55, 0.12, 20), woodM, { y: 1.15, rx: PI / 2, shadow: 'both', parent: target });   // the target disc itself, facing the thrower
    mesh(G.torus(0.4, 0.045, 6, 20), ringM, { y: 1.15, z: -0.07, rx: PI / 2, shadow: 'none', parent: target });
    mesh(G.torus(0.24, 0.045, 6, 18), ringM, { y: 1.15, z: -0.07, rx: PI / 2, shadow: 'none', parent: target });
    mesh(G.cyl(0.1, 0.1, 0.02, 14), bullM, { y: 1.15, z: -0.07, rx: PI / 2, shadow: 'none', parent: target });   // the bullseye
    // the axe already sunk into the bullseye, permanent, for flavour — so the target always has one
    // "stuck" there even mid-throw: blade at the group's own origin (right at the disc face), handle
    // (the longer reach along local Y) tipped back toward the thrower once the group itself is tilted
    const stuckAxe = group(0.07, 1.2, -0.08, target);
    stuckAxe.rotation.set(-1.4, 0.15, 0.2);
    mesh(G.box(0.05, 0.08, 0.2), headM, { y: 0.02, parent: stuckAxe });
    mesh(G.cyl(0.018, 0.022, 0.5, 6), handleM, { y: 0.32, parent: stuckAxe });
    // the one that actually flies, a plain head-and-handle built the same way, invisible except mid-throw
    const flyAxe = group(0, 0, 0, target);
    mesh(G.cyl(0.018, 0.022, 0.5, 6), handleM, { parent: flyAxe });
    mesh(G.box(0.05, 0.2, 0.12), headM, { y: 0.3, parent: flyAxe });
    flyAxe.visible = false;
    const hand = V3(0, 1.3, -1.9), landed = V3(0.07, 1.22, -0.08), axeCyc = 3.0, flightDur = 0.42, flightStart = 0.48;
    let hitCycle = -1, lastHit = -10;
    U.push((dt, t) => {
      const k = (t % axeCyc) / axeCyc;
      if (k >= flightStart && k < flightStart + flightDur / axeCyc) {
        const u = (k - flightStart) / (flightDur / axeCyc);
        flyAxe.position.set(lerp(hand.x, landed.x, u), lerp(hand.y, landed.y, u) + sin(u * PI) * 0.5, lerp(hand.z, landed.z, u));
        flyAxe.rotation.x += dt * 16;   // tumbling head-over-handle on its way
        flyAxe.visible = true;
        const cycleNo = floor(t / axeCyc);
        if (u >= 0.97 && cycleNo !== hitCycle) {
          hitCycle = cycleNo; lastHit = t; SFX.thunk();
          const c = game.cat.group.position;
          if (dist2(tgx, tgz, c.x, c.z) < 400) game.fx.emit(tgx, gy0 + 1.2, tgz - 0.08, { count: 6, colors: [0xc9a06a, 0x9aa3ad], speed: 1.1, up: 0.8, life: 0.5, gravity: 3.5 });
        }
      } else flyAxe.visible = false;
      const since = t - lastHit;
      target.rotation.z = since >= 0 && since < 1.1 ? sin(since * 12) * Math.exp(-since * 3.4) * 0.05 : 0;
    });
    P.addBox(tgx, gy0 + 0.75, tgz, 1.2, 1.5, 0.4, { cam: false });
    const thrower = makeHuman({ ...randomPerson(r, { female: r.chance(0.3), child: false, elder: r.chance(0.15) }),
      shirt: 0x3a6b4a, pants: 0x3c3327, shoes: 0x3a2a1e, hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false, beard: r.chance(0.5), build: 'stout', axe: true });
    W.add(thrower.group);
    const axeLines = ["Every throw's dead centre, to hear him tell it. The target disagrees.", "Mind your tail, puss — that blade's spinning long before it lands.", "Same target, same axe, every single day out here. Bark's taking a beating."];
    game.npcs.push(new Chopper(game, thrower, { x: wmx, z: wmz, ry: wmRy,
      colors: [0xc9a06a, 0x9aa3ad], cryIcon: '🪓', cries: axeLines })); }

  // `SackRace`'s own `gait: 'walk'`/`holdArm` knobs (`55-npcs.js`) have reached six of the seven
  // worlds since round 1439 — Victorian, the Neighborhood, Sunny Shore, Candy Land, Robot City and
  // Frosty Peak all have their own egg-and-spoon race now. Whisper Woods still only runs the straight
  // hop (the `SackRace` just above, round ~561) plus the tug-of-war, tetherball, archery range,
  // badminton net and the lumberjack's axe target, so the careful walk closes the series out here,
  // the last world left owing one. **Two more forest kids now pace a short lane on a quiet stretch of
  // woodland floor north of the tug-of-war's own clearing**, each holding a spoon out at arm's length
  // with a painted egg balanced on it, walking it back and forth instead of racing flat out. *"Slow
  // and steady — drop it out here and the squirrels get breakfast."* *"Mind your tail, puss, one trip
  // and that's an omelette on the moss."* *"Seventh lap without a wobble. Even the owls look
  // impressed."* Saying hello to either of them makes them the usual kind of friend too, Whisper
  // Woods' own count rising from 202 to 204.
  //
  // No new code anywhere: both knobs already default to the old hop behaviour, so this is a pure
  // reuse — the same spoon prop (a wooden handle, a shallow metal bowl, a small painted egg) parented
  // onto `hands[1]` exactly as the other six worlds' own pairs already build it, the same "tool
  // parented to a hand" idiom the tongs, the chalk and the comb already use elsewhere in this file.
  // Checked first that neither "egg" nor "spoon" turned up anywhere in `buildForest` before now.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(6, 'from-hub')` directly rather than `game.travel()` — the travel
  // fade sits behind a real `setTimeout` that never fires under simulated frames alone — then 3600
  // simulated frames so every deer, fox, hare, frog, the tug-of-war haulers and every other wandering
  // soul had settled, then 900 more sampling every NPC's own position every 10th frame) swept a 0.5 m
  // grid of the open woodland floor (radius 12-55, short of the radius (58) where `forestRegion()`'s
  // own fill takes over, both lane orientations) against all 479 of this wood's own physics boxes
  // (knee-to-head band only), all 216 `game.zones` rectangles and every sampled NPC position:
  // (-2, -28.5), lane along world X (`ry = PI/2`), came back clearest — 4.9 m clear of the nearest
  // box, zone rectangle or wandering soul at the lane's own worst point, 28.6 m from the world's own
  // origin, well north of the tug-of-war haulers at (-10, -40) and clear of the fairy ring's own
  // 18 m keep-out circle at the origin. Ground rises about 0.12 m across the whole footprint — a
  // gentle slope, not a grade — but needed no terrain work: `SackRace` already asks
  // `game.physics.ground0()` for each racer's own footing every frame, same as every other game this
  // wood already runs on its own uneven floor.
  //
  // Built dead last of everything this wood adds, right after the axe-throwing target above, for the
  // usual reason: `makeHuman()`/`randomPerson()` both draw off this wood's own local `r()` sequence
  // unconditionally, and a fresh pair of rigs built any earlier would have shifted every random pick
  // already placed above them.
  { const ex = -2, ez = -28.5, ery = Math.PI / 2;
    const eggWard = makeWardrobe(r, { shirts: [0xc97a3a, 0x4a6a8a, 0x7a9a4a], pants: [0x3a3327, 0x2a2a24], shoes: [0x3a2a1e, 0x2a2018] });
    const eggA = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, elder: false, wardrobe: eggWard }),
      hat: null, jacket: null, scarf: null, bag: null, backpack: null, glasses: false });
    const eggB = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, elder: false, wardrobe: eggWard }),
      hat: null, jacket: null, scarf: null, bag: null, backpack: null, glasses: false });
    W.add(eggA.group); W.add(eggB.group);
    const handleM = mat(0x8a6a44, { roughness: 0.75 }), bowlM = mat(0xcfc9bd, { roughness: 0.35, metalness: 0.4 }), eggM = mat(0xf5ecd9, { roughness: 0.55 });
    for (const kid of [eggA, eggB]) {
      const spoon = group(0, 0.02, 0.1, kid.hands[1]); spoon.rotation.x = -0.3;
      mesh(G.cyl(0.01, 0.012, 0.16, 6), handleM, { y: -0.08, rx: PI / 2, parent: spoon });
      mesh(G.sphere(0.045, 10, 8), bowlM, { y: 0.01, sy: 0.35, parent: spoon });
      mesh(G.sphere(0.026, 10, 8), eggM, { y: 0.035, sy: 1.3, parent: spoon });
    }
    const eggLines = ['Slow and steady — drop it out here and the squirrels get breakfast.', "Mind your tail, puss, one trip and that's an omelette on the moss.", 'Seventh lap without a wobble. Even the owls look impressed.'];
    game.npcs.push(new SackRace(game, eggA, eggB, { x: ex, z: ez, ry: ery, length: 3.2, gap: 1.3, gait: 'walk', holdArm: 1,
      cries: eggLines, cryIcon: '🥚' })); }

  // The Neighborhood, Candy Land, Robot City, Victorian, Sunny Shore and Frosty Peak have all picked
  // up a balloon-animal twister off the shared `makeBalloonAnimal()` prop (`60-props.js`, rounds
  // 1446-1451), leaving Whisper Woods as the only world still without one. A fairground trick reads
  // just as naturally tucked into a quiet clearing as it does anywhere else, so this wood gets the
  // last one, closing the series out. **A twister now stands on open woodland floor north-east of the
  // glade, holding up a freshly twisted amber balloon dog for anyone passing.** *"Dog, owl, dragon —
  // depends which way the squeak goes."* *"Mind your tail, puss — rubber and bark don't mix."*
  // *"Twist, twist, twist — there we go. Who's next?"* Saying hello to her makes her the usual kind of
  // friend too.
  //
  // New code in one place only: this function, reusing `makeBalloonAnimal()` and the same `Vendor`
  // controller (`55-npcs.js`) a dozen other stallholders and performers elsewhere already use —
  // `Vendor` needs no `greetable()` of its own, so this follows the same "push, then `greetable()`"
  // two-step the fortune teller's own customer uses. `Vendor`'s own constructor already asks
  // `game.physics.ground0()` for her footing, the same terrain-aware placement every other prop on
  // this wood's uneven floor relies on.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(6, 'from-hub')` directly rather than `game.travel()`, then 3600
  // simulated frames so every deer, fox, hare, frog, the tug-of-war haulers, the axe target's thrower
  // and the egg-and-spoon pair had all settled, then 900 more sampling every NPC's own position every
  // 10th frame) swept a 1 m grid of the open woodland floor (radius 10-54, short of the radius (58)
  // where `forestRegion()`'s own procedural fill takes over) against all of this wood's own physics
  // boxes (knee-to-head band only), every `game.zones` rectangle and every sampled NPC position, then
  // refined on a half-metre grid: (6.5, 38) came back clearest among the candidates still well clear of
  // the fairy ring's own 18 m keep-out circle at the origin — 6.69 m clear of the nearest box, zone
  // rectangle or wandering soul at that point, 38.6 m from the world's own origin, 14.5 m from the
  // glade's own mushroom cluster and well clear of the gnome garden, the birder and the tug-of-war.
  // Ground rises about 10 cm across a 1 m step either way — a gentle slope, not a grade — but needed no
  // terrain work: `Vendor` already asks `game.physics.ground0()` for her own footing every frame, same
  // as every other prop this wood already runs on its own uneven floor.
  //
  // Built dead last of everything this wood adds, right after the egg-and-spoon pair above, for the
  // usual reason: `makeHuman()`/`randomPerson()` both draw off this wood's own local `r()` sequence
  // unconditionally, and a fresh rig built any earlier would have shifted every random pick already
  // placed above it.
  { const twx = 6.5, twz = 38, twry = atan2(-twx, -twz);
    const twistWard = makeWardrobe(r, { shirts: [0xd9a23c] });
    const twister = makeHuman({ ...randomPerson(r, { female: true, child: false, elder: r.chance(0.3), wardrobe: twistWard }),
      pants: 0x3a3327, apron: null, hat: null, scarf: 0x5a4a34, bag: null, backpack: null, glasses: false });
    W.add(twister.group);
    const tw = new Vendor(game, twister, makeBalloonAnimal(0xd9a23c), { x: twx, z: twz, ry: twry, cryIcon: '🎈',
      cries: ["Dog, owl, dragon — depends which way the squeak goes.", "Mind your tail, puss — rubber and bark don't mix.", "Twist, twist, twist — there we go. Who's next?"] });
    game.npcs.push(tw); greetable(game, tw); }

  // Rounds 1453-1458 gave Candy Land, the Neighborhood, Robot City, Victorian, Sunny Shore and Frosty
  // Peak a cat's-cradle kid off the `CatsCradle` controller (55-npcs.js), leaving Whisper Woods as the
  // only world still without one. A loop of string stretched between two raised hands needs nothing
  // but a quiet patch of ground, and this wood has plenty of those. **A kid now stands on open
  // woodland floor in a quiet far corner, holding a loop of string stretched taut between both raised
  // hands, the shape slowly bulging from a narrow figure into a wide diamond and back.** *"Cat's
  // cradle — the fairies taught me this one, or so I like to say."* *"Diamonds, then candles, then
  // back again — watch close."* *"Mind your paws, puss — you'll have the string off me and into the
  // brambles."* Saying hello to her makes her the usual kind of friend too, closing the series out
  // across all seven worlds.
  //
  // New code in one place only: this function, reusing `CatsCradle` and the shared "push, then build"
  // pattern Candy Land's, the Neighborhood's, Robot City's, Victorian's, Sunny Shore's and Frosty
  // Peak's own versions already use — `CatsCradle` needs no `greetable()` call of its own; its
  // constructor calls it already.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(6, 'from-hub')` directly rather than `game.travel()`, then 3600
  // simulated frames so every deer, fox, hare, frog, the tug-of-war haulers, the axe target's thrower,
  // the egg-and-spoon pair, the balloon twister above and every other soul in this wood had settled,
  // then 900 more sampling every NPC's own position every 10th frame) swept a 1 m grid of the open
  // woodland floor (radius 10-54, short of the radius (58) where `forestRegion`'s own fill takes over)
  // against all 479 of this wood's own physics boxes (knee-to-head band only), all 164 physics
  // circles, every sampled NPC position and every `game.zones` rectangle (checked directly with
  // `game.zones.blocked()`), staying clear of the fairy ring's own keep-out circle at the origin, the
  // balloon twister above and the tug-of-war below: (-10, 53) came back clearest — 6.70 m clear of the
  // nearest box, circle or wandering soul alike, 53.9 m from the world's own origin and well clear of
  // every other hand-placed landmark in this wood. Ground rises about 5-13 cm across a 1 m step either
  // way — a gentle slope, not a grade — but needed no terrain work: `CatsCradle`'s own constructor
  // already asks `game.physics.ground0()` for her footing once, the same convention every other
  // stationary performer on this wood's uneven floor already relies on.
  //
  // Built dead last of everything this wood adds, right after the balloon twister above, for the usual
  // reason: `makeHuman()`/`randomPerson()` both draw off this wood's own local `r()` sequence
  // unconditionally, and a fresh rig built any earlier would have shifted every random pick already
  // placed above it.
  { const cradleWard = makeWardrobe(r, { shirts: [0x6a4a8a] });
    const cradleKid = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, elder: false, wardrobe: cradleWard }),
      hat: null, jacket: null, scarf: null, bag: null, backpack: null, glasses: false });
    W.add(cradleKid.group);
    game.npcs.push(new CatsCradle(game, cradleKid, { x: -10, z: 53, ry: atan2(10, -53),
      cries: ["Cat's cradle — the fairies taught me this one, or so I like to say.", 'Diamonds, then candles, then back again — watch close.', "Mind your paws, puss — you'll have the string off me and into the brambles."] })); }

  // The Neighborhood, Candy Land, Robot City, Frosty Peak and Sunny Shore got their own paperboy
  // off the `Vendor` controller and `makeNewspaperBundle()` prop (55-/60-npcs.js), reusing
  // Victorian's original newsboy unmodified — leaving this wood as the only one still without one,
  // the last stop the night log itself flagged for this series. **A paperboy now stands on open
  // woodland floor in a quiet southern corner, a bundle of folded newspapers tucked under one arm
  // and a satchel slung across his chest, calling out whatever today's headline is.** *"Paper! Hot
  // off the press — mind the dew, it smudges."* *"Fairy ring moves again overnight — third time
  // this month, locals baffled."* *"Mind your tail, puss — these pages aren't for shredding, however
  // good they'd be for a nest."* Saying hello to him makes him the usual kind of friend too, closing
  // the paperboy series out across all seven worlds.
  //
  // No new class or prop: the same `Vendor` controller and `makeNewspaperBundle()` prop every other
  // paperboy already uses, just a fresh rig and wardrobe. `Vendor` calls no `greetable()` of its
  // own, so the usual push-then-greetable two-step was needed, the same one the balloon twister and
  // the cat's-cradle kid above already use in this wood.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(6, 'from-hub')` directly, then 3600 simulated frames so every
  // deer, fox, hare, frog, the tug-of-war haulers, the axe target's thrower, the egg-and-spoon pair,
  // the balloon twister and the cat's-cradle kid above had all settled, then 900 more sampling every
  // NPC's own position every 10th frame) swept a 1 m grid of the open woodland floor (radius 10-54,
  // short of the radius (58) where `forestRegion`'s own fill takes over) against all 704 of this
  // wood's own physics boxes (knee-to-head band only), all 165 physics circles, every sampled NPC
  // position and every `game.zones` rectangle (checked directly with `game.zones.blocked()`):
  // (-35, -41) came back clearest — 6.40 m clear of the nearest box, circle or wandering soul alike,
  // 53.9 m from the world's own origin and well clear of every other hand-placed landmark in this
  // wood (the cradle kid at (-10, 53), the balloon twister at (6.5, 38) and the fairy ring's own
  // keep-out circle at the origin all sit well to the north). Ground needed no terrain grading:
  // `Vendor`'s own constructor already asks `game.physics.ground0()` for his footing, the same
  // convention every other vendor in this wood already relies on. Shirt colours 0x5a4a3f/0x4a3f33/
  // 0x332a22 (muted newsprint tones) keep this wood's own cast free of a repeated shirt — distinct
  // from every one of the 90-odd shirt colours this wood's existing cast already wears (checked with
  // the same scratch script).
  //
  // Built dead last of everything this wood adds, right after the cat's-cradle kid above and right
  // before `spawnBySquirrel()`, for the usual reason: `makeHuman()`/`randomPerson()` both draw off
  // this wood's own shared `r()` sequence unconditionally, and a fresh rig built any earlier would
  // have shifted every random pick already placed above it.
  { const newsWard = makeWardrobe(r, { shirts: [0x5a4a3f, 0x4a3f33, 0x332a22] });
    const paperboy = makeHuman({ ...randomPerson(r, { female: r.chance(0.3), child: true, elder: false, wardrobe: newsWard }),
      shorts: true, hat: 'cap', hatColor: 0x332a22, bag: 0x8a6a3a, jacket: null, scarf: null, backpack: null, glasses: false });
    W.add(paperboy.group);
    const pb = new Vendor(game, paperboy, makeNewspaperBundle(), { x: -35, z: -41, ry: atan2(35, 41), cryIcon: '📰',
      cries: ['Paper! Hot off the press — mind the dew, it smudges.', 'Fairy ring moves again overnight — third time this month, locals baffled.', "Mind your tail, puss — these pages aren't for shredding, however good they'd be for a nest."] });
    game.npcs.push(pb); greetable(game, pb); }

  // The Neighborhood, Candy Land, Victorian and Frosty Peak (twice over, round 1182 and the gap its
  // own log entry flagged) all have a `Lamplighter` working a row of lamps, but every lantern in this
  // wood — the three strings round the glowing pond, every lit tree along the inner ring — has always
  // glowed on its own, nobody minding it. **A lamplighter now makes his rounds along a row of lantern
  // posts on open woodland floor south of the fairy ring, pole in hand, giving each lamp a flare as he
  // reaches it.** *"One more lit, one more to go."* *"Careful, puss — mind the pole."* *"Dark early in
  // these trees, even in summer."*
  //
  // No new class or prop: the same `Lamplighter` controller (55-npcs.js) and `makeLanternPath()` prop
  // (62-props-nature.js) the Neighborhood's, Candy Land's, Victorian's and Frosty Peak's own
  // lamplighters already use — `makeLanternPath` hands back its lamp meshes already carrying their own
  // `userData.light` on every other post, and `Lamplighter` already knows how to patrol a row of them,
  // so no new ground to clear beyond the lamps' own physics boxes. `Patroller`, which `Lamplighter`
  // extends, calls `greetable()` in its own constructor, so no separate push-then-greetable step was
  // needed here, unlike the Vendor-based paperboy above.
  //
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses: `game.start('new')`,
  // `game.load(6, 'from-hub')` directly, then 3600 simulated frames so every deer, fox, hare, frog, the
  // tug-of-war haulers, the axe target's thrower, the egg-and-spoon pair, the balloon twister, the
  // cat's-cradle kid and the paperboy above had all settled, then 1200 more sampling every NPC's own
  // position every 10th frame) scored candidate 9 m lines by the worst of six lamp-post offsets
  // (`makeLanternPath` sets each post 1.6 m to alternating sides of the line) against every one of
  // this wood's own physics boxes (knee-to-head band only), every physics circle and every sampled NPC
  // position, while rejecting any line `game.zones.blocked()` caught — including the fairy ring's own
  // 18 m keep-out circle, which `Zones` stores as its bounding square ([-18, 18] in both x and z, not
  // just a radial distance, so a line can clear the circle itself and still read as blocked) and the
  // hollow oak's own approach corridor: the line from (-22, -36) to (-18, -28) came back clearest,
  // every post at least 3.3 m clear of the nearest box, circle or wandering soul, roughly 17 m from the
  // paperboy above and well clear of every other hand-placed landmark in this wood.
  //
  // Built dead last of everything this wood adds, right after the paperboy above and right before
  // `spawnBySquirrel()`, for the usual reason: `makeHuman()`/`randomPerson()` both draw off this wood's
  // own shared `r()` sequence unconditionally, and a fresh rig built any earlier would have shifted
  // every random pick already placed above it.
  { const lamps = makeLanternPath(game, -22, -36, -18, -28, 6);
    const lampWard = makeWardrobe(r, { shirts: [0x4a5a5a, 0x5a4a44, 0x3a3a4a] });
    const lamplighter = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: true, wardrobe: lampWard }),
      hat: 'flatcap', hatColor: 0x3a3327, coat: true, scarf: null, backpack: null, glasses: false, pole: true });
    W.add(lamplighter.group);
    game.npcs.push(new Lamplighter(game, lamplighter, lamps, { speed: 0.75,
      cries: ['One more lit, one more to go.', 'Careful, puss — mind the pole.', 'Dark early in these trees, even in summer.'] })); }

  // `Stirrer` (55-npcs.js) has stood over Candy Land's own fudge and, since round 1480, Robot City's
  // own coolant — nothing about the class ever assumed either, just a cauldron and a spoon, and a
  // simmering potion in a quiet patch of this wood is the obvious third home for it. **An old woman now
  // stands over a black iron cauldron on open woodland floor, far east of the fairy ring, one arm
  // working a ladle through a glowing violet-green brew, a drop or two spattering free of the rim every
  // couple of seconds.** *"Nettle, pine needle, and patience — same as it's always been."* *"Mind your
  // whiskers, puss — it bites back if you get too close."* *"Bubbles slow is good bubbles. Fast means
  // I've let the fire get away from me."*
  //
  // New prop `makeWitchCauldron()` (60-props.js), the fudge cauldron's own shape rebuilt in black iron
  // with a glowing violet surface in place of fudge and a dried herb bundle tied to the rim on each
  // side where the cauldron's own handle rings sit — fully static, same reasoning the cauldron's own
  // comment gives for needing no `userData.update`. No new controller: `Stirrer`'s own `dripColors` and
  // `toolColor` options (added for the coolant vat) cover the reuse without touching the class again.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.travel(6, 'from-hub')` waited out against its own portal-fade timer,
  // then 5400 simulated frames so every deer, fox, hare, frog and dragonfly had settled, then 20 more
  // seconds sampling every NPC's own position every frame) swept a 1 m grid east of the fairy ring
  // (radius 20-56, short of the radius (58) where `forestRegion()`'s own procedural fill takes over,
  // and clear of `game.zones.blocked()` everywhere) against all 341 of this wood's own physics boxes
  // and every sampled NPC position: (40, -32) came back clearest, 10.0 m clear of the nearest box and
  // 11.2 m clear of the nearest other soul.
  //
  // Built dead last of everything this wood adds, right after the lamplighter above, for the usual
  // reason: `makeHuman()`/`randomPerson()` both draw off this wood's own shared `r()` sequence
  // unconditionally, and a fresh rig built any earlier would have shifted every random pick already
  // placed above it. Shirt/apron colours (0x3a2a4a / 0x4a5a3a) checked against every one of this
  // wood's existing shirt colours first — no clash.
  { const hx = 40, hz = -32, hry = atan2(0 - hx, 0 - hz);
    const herbalist = makeHuman({ ...randomPerson(r, { female: true, child: false, elder: true, hairStyle: 'bun' }),
      shirt: 0x3a2a4a, apron: 0x4a5a3a, skirt: 0x2a2434, shoes: 0x2a2018, hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(herbalist.group);
    game.npcs.push(new Stirrer(game, herbalist, makeWitchCauldron(), { x: hx, z: hz, ry: hry, cryIcon: '🌿',
      dripColors: [0x9a5fd6, 0x4ade80], toolColor: 0x5a4a32,
      cries: ['Nettle, pine needle, and patience — same as it\'s always been.', 'Mind your whiskers, puss — it bites back if you get too close.', "Bubbles slow is good bubbles. Fast means I've let the fire get away from me."] })); }

  // Every other busker in this wood plays something that leaves one hand free — the fiddler's bow
  // hand, the harmonica cupped in both but swept side to side as one unit — but no instrument
  // anywhere in the game has ever needed both hands pulling apart and pushing back together. **An
  // accordion player now stands on a quiet stretch of woodland floor north of the fairy ring, a
  // squeezebox held between both hands, breathing wider and narrower on a slow, steady cycle.**
  // *"Six bellows-folds, and not one of them's ever torn — small miracles, out here."* *"Mind your
  // claws, puss — metal reeds inside, same as the harmonica player's, and just as easy to dent."*
  // *"Learned it off a tinker who came through once and never came back for the thing."* Saying
  // hello makes him the usual kind of friend.
  //
  // New controller `Accordion` (55-npcs.js, right after `Harmonica`): a treble end and a bass end,
  // each a small box held in one hand's own local space off `rig.spine`, pulled apart and pushed
  // together every cycle while four loose "fold" boxes between them are re-spaced every frame to
  // fill whatever gap that leaves — rebuilding the gap rather than stretching one mesh across it, the
  // same reasoning the cat's-cradle string above already leans on for its own four strands. No new
  // prop file: the keyboard and button rows reuse `Harmonica`'s own reed-plate striping (a row of
  // thin boxes across one face), just with a different count and spacing on each end. `Accordion`'s
  // own constructor calls `greetable()` itself, same as every other busker class in this file, and
  // sets its rig's height straight off `game.physics.ground0()`, so no extra placement call was
  // needed for the figure itself.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(6, 'from-hub')` directly — bypassing the real portal fade, the
  // same shortcut other rounds in this file already took — then 3600 simulated frames so every deer,
  // fox, hare, frog, dragonfly and every busker and vendor already built above had settled, then 1200
  // more sampling every NPC's own position every 10th frame) swept a 1 m grid of the open forest
  // floor (radius 10-55, short of the radius (58) where `forestRegion()`'s own procedural fill takes
  // over, and clear of `game.zones.blocked()` everywhere) against all 496 of this wood's own physics
  // boxes (knee-to-head band only) and all 21,840 sampled NPC positions: (-31, 42) came back
  // clearest, 6.52 m clear of the nearest box and 6.71 m clear of the nearest wandering soul, at
  // radius 52.2 from the middle — well north of the herbalist's cauldron (40, -32), the lamplighter's
  // row (-22,-36)..(-18,-28) and every other hand-placed landmark in this wood, all of which sit
  // south of the fairy ring. Ground height varies under 4 cm across a 0.6 m square there — gentle
  // enough to need no terrain work beyond the constructor's own `ground0()` call.
  //
  // Built dead last of everything this wood adds, right after the herbalist above and right before
  // `spawnBySquirrel()`, for the usual reason: `makeHuman()`/`randomPerson()` both draw off this
  // wood's own shared `r()` sequence unconditionally, and a fresh rig built any earlier would have
  // shifted every random pick already placed above it. Shirt colour 0x3a2a4a checked against every
  // one of this wood's existing shirt colours first — no clash.
  { const ax = -31, az = 42, ary = atan2(0 - ax, 0 - az);
    const squeezeWard = makeWardrobe(r, { shirts: [0x3a2a4a], pants: [0x2a2420, 0x3a3327], shoes: [0x2a2018] });
    const squeezer = makeHuman({ ...randomPerson(r, { female: r.chance(0.4), child: false, elder: r.chance(0.35), wardrobe: squeezeWard }),
      hat: 'flatcap', hatColor: 0x3a3327, jacket: null, scarf: null, bag: null, backpack: null, glasses: r.chance(0.2) });
    W.add(squeezer.group);
    game.npcs.push(new Accordion(game, squeezer, { x: ax, z: az, ry: ary,
      cries: ["Six bellows-folds, and not one of them's ever torn — small miracles, out here.", "Mind your claws, puss — metal reeds inside, same as the harmonica player's, and just as easy to dent.", 'Learned it off a tinker who came through once and never came back for the thing.'] })); }

  // Frosty Peak's own village fire (round 29) is the only hand-placed campfire in the whole game —
  // `makeCampfire()` (62-props-nature.js) never assumed snow, but nothing in this wood ever lit one
  // of its own, even with a herbalist's cauldron, a potion-stirrer and a fiddler already scattered
  // across its floor. **A small campfire now crackles on a quiet stretch of woodland floor west of
  // the fairy ring, and a girl takes one of its three log seats, turning a marshmallow slowly browner
  // on a stick held out toward the flames.** *"Careful, this one's about to catch."* *"Best seat in
  // the wood, right here."* *"Golden brown, not black — that's the trick."* Saying hello to her makes
  // her the usual kind of friend too.
  //
  // No new prop or controller: `makeCampfire()` builds the fire, its light and its own three log-seat
  // physics boxes end to end, exactly as it already does for Frosty Peak's own village fire, and
  // `MarshmallowToaster` (55-npcs.js) already does the stick-and-melting-marshmallow animation end to
  // end, exactly as it already does for the mountain's own kid on its fire's third log. She sits on
  // that same third log's own angle (a = 4.4, radius 1.7 from the fire's own centre) with `seat: 0.3`,
  // reusing that log's own physics box rather than needing a new one.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(6, 'from-hub')` directly, then 3600 simulated frames so every
  // deer, fox, hare, frog, dragonfly and every busker and vendor already built above had settled,
  // then 1200 more sampling every NPC's own position every 10th frame) swept a 2 m grid of the open
  // forest floor (radius 8-54, short of the radius (58) where `forestRegion()`'s own procedural fill
  // takes over, clear everywhere of `game.zones.blocked()`) against all 465 of this wood's own
  // physics boxes (knee-to-head band only), all 169 physics circles and every sampled NPC position,
  // then refined on a half-metre grid: (-28.5, 5) came back clearest — 6.4 m clear of the nearest box,
  // circle or wandering soul alike, at radius 28.9 from the world's own origin, well clear of the
  // herbalist's cauldron (40, -32), the squeezebox player (-31, 42) above and every other hand-placed
  // landmark in this wood. Ground varies under 2.2 cm across a 0.6 m square there — flat enough to
  // need no terrain work beyond the fire's own `ground0()` call.
  //
  // Built dead last of everything this wood adds, right after the squeezebox player above and right
  // before `spawnBySquirrel()`, for the usual reason: `makeHuman()`/`randomPerson()` both draw off
  // this wood's own shared `r()` sequence unconditionally, and a fresh rig built any earlier would
  // have shifted every random pick already placed above it. Shirt colour 0xb5733a checked against
  // every shirt colour already drawn in this wood first — no clash.
  { const fx = -28.5, fz = 5;
    const campfire = makeCampfire(game, fx, fz); U.push(campfire.userData.update);
    const a = 4.4, lx = fx + cos(a) * 1.7, lz = fz + sin(a) * 1.7;
    const toastWard = makeWardrobe(r, { shirts: [0xb5733a], pants: [0x3a3a3a, 0x2a2a2a], shoes: [0x3a2a1e, 0x2a2018] });
    const toaster = makeHuman({ ...randomPerson(r, { female: true, child: true, wardrobe: toastWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(toaster.group);
    game.npcs.push(new MarshmallowToaster(game, toaster, { x: lx, z: lz, ry: atan2(fx - lx, fz - lz), seat: 0.3,
      cries: ["Careful, this one's about to catch.", 'Best seat in the wood, right here.', "Golden brown, not black — that's the trick."] })); }

  // `RopeCoiler` (55-npcs.js, round 385-ish) had spread from Sunny Shore's net-mender to Robot
  // City's cable winder, Candy Land's liquorice winder, Frosty Peak's climbing guide and Victorian's
  // bargeman over rounds 1511-1514, leaving only Whisper Woods and the Neighborhood without one —
  // and this wood already has the obvious material for it: the vine ring toss (round ~1983-ish) and
  // the tug-of-war (round ~2268-ish) both run on lengths of twisted vine, and nobody had ever been
  // shown making more of it. **A vine-rope twister now sits on a stump in a quiet clearing east of
  // the glade, coiling a fresh length of twisted vine in her lap — green bark-fibre in place of tan
  // rope, steel cable or tarred mooring line, a scatter of leaf flecks in place of frayed fibre or
  // sparking copper when the coil drops away full and starts again.** *"Same vine, twisted tighter —
  // the tug-of-war's own line wears thin faster than you'd think."* *"Mind your claws, puss —
  // fresh-cut vine bites harder than it looks."* *"Every ring those two toss, every rope those two
  // haul — comes off my lap first."* Saying hello to her makes her the usual kind of friend too.
  //
  // No new controller or prop file: `RopeCoiler` already does the whole figure end to end — the
  // reach-and-loop animation, the coil that gains a ring every couple of seconds and the puff of
  // flecks when it drops away full, plus its own 0.3 m physics circle — exactly as it already does
  // for the beach's net-mender, the factory's cable winder, the candy field's liquorice winder, the
  // mountain's climbing guide and the canal's bargeman. She sits on the same `makeStump()`
  // (62-props-nature.js) this wood's own woodcutter, picnicker and whittler already use, with the
  // same 1.0x0.75x1.0 `boxT` collider those stumps already need.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(6, 'from-hub')` directly, then 3600 simulated frames so every
  // deer, fox, hare, frog, dragonfly and every busker, vendor and the campfire's own toaster above
  // had all settled, then 1200 more sampling every NPC's own position every 10th frame) swept a 2 m
  // grid of the open forest floor (radius 8-54, short of the radius (58) where `forestRegion()`'s
  // own procedural fill takes over, clear everywhere of `game.zones.blocked()`) against all 469 of
  // this wood's own physics boxes (knee-to-head band only), all 170 physics circles and every
  // sampled NPC position, then refined on a half-metre grid: (46.5, 22) came back clearest — 6.38 m
  // clear of the nearest box, circle or wandering soul alike, at radius 51.4 from the world's own
  // origin, well east of the herbalist's cauldron (40, -32), the squeezebox player (-31, 42) and the
  // campfire (-28.5, 5) above, and clear of every other hand-placed landmark in this wood. Ground
  // varies under 1 cm across a 0.6 m square there — flat enough to need no terrain work beyond
  // `placeT`'s own `ground0()` call. Shirt colour 0x6a4a2e and vine colour 0x5a7a3a both checked
  // against every shirt and `RopeCoiler` colour already used in this game first — no clash.
  //
  // Built dead last of everything this wood adds, right after the campfire's own toaster above and
  // right before `spawnBySquirrel()`, for the usual reason: `makeHuman()`/`randomPerson()` both draw
  // off this wood's own shared `r()` sequence unconditionally, and a fresh rig built any earlier
  // would have shifted every random pick already placed above it.
  { const vrx = 46.5, vrz = 22, vrry = atan2(0 - vrx, 0 - vrz);
    placeT(game, U, makeStump(r), vrx, vrz, r() * TAU); boxT(game, vrx, vrz, 1.0, 0.75, 1.0, { cam: false });
    const vineRopeWard = makeWardrobe(r, { shirts: [0x6a4a2e], pants: [0x3a3a2a, 0x2e3a28], shoes: [0x3a2a1e, 0x2a2018] });
    const vineRoper = makeHuman({ ...randomPerson(r, { female: true, child: false, elder: r.chance(0.35), wardrobe: vineRopeWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: r.chance(0.2) });
    W.add(vineRoper.group);
    game.npcs.push(new RopeCoiler(game, vineRoper, { x: vrx, z: vrz, ry: vrry, seat: 0.72, side: -1,
      color: 0x5a7a3a, flecks: [0x8aae4a, 0xc9e088], cryIcon: '🌿',
      cries: ["Same vine, twisted tighter — the tug-of-war's own line wears thin faster than you'd think.", "Mind your claws, puss — fresh-cut vine bites harder than it looks.", 'Every ring those two toss, every rope those two haul — comes off my lap first.'] })); }

  // `TopSpinner` (55-npcs.js, round 1524) had reached Candy Land, Victorian, Robot City, Sunny Shore
  // and Frosty Peak by last round, leaving Whisper Woods the only one of the seven still open. This
  // wood already leans on timber for its own carver and whittler, and birch bark is as ordinary a
  // thing to find peeled off a trunk here as a bolt is on a factory floor, so the top here gets turned
  // from a scrap of walnut and banded in a strip of dried birch bark rather than reusing candy
  // stripes, varnish, gunmetal, driftwood or pine. **A kid now stands on the open forest floor,
  // flinging a walnut top down to spin at their feet — fast and steady at first, leaning into a wider
  // wobble as it loses speed, until it keels over into the moss and they start the whole thing over.**
  // *"Carved it from a scrap of walnut — the band's a strip of birch bark, peeled thin and dried
  // flat."* *"Mind your claws, puss — she spins faster than she looks."* *"Four seconds, same as every
  // time, then she keels right over into the moss."* Saying hello to them is the usual kind of friend
  // too, closing the set out across all seven worlds.
  //
  // No new controller or prop: `TopSpinner` already does the whole figure end to end — the overhand
  // wind-up, the top itself (three stacked `G.cyl` meshes, the same tapered-body/crown-band/steel-peg
  // build the other five worlds' tops already use) and its own 0.35 m physics circle — taking only the
  // `hues` array that build already treats as a parameter. Walnut brown with a pale birch-bark band
  // (0x5a3a28/0xd8cfa0) reads as a woodland toy rather than any of the other five worlds' own tops, so
  // no two worlds' tops look alike. Shirt colour 0x2e7d52 checked against every shirt colour already
  // drawn in this wood first — no clash.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(6, 'from-hub')` directly, then 3600 simulated frames so every deer,
  // fox, hare, frog, dragonfly and every busker, vendor, the campfire's own toaster and the vine-rope
  // twister above had all settled, then 1200 more sampling every physics circle's own world position
  // every 10th frame — covering wandering and track-bound performers alike, the unicyclist among them —
  // swept a 2 m grid of the open forest floor (radius 8-54, short of the radius (58) where
  // `forestRegion()`'s own procedural fill takes over, clear everywhere of `game.zones.blocked()`)
  // against all 470 of this wood's own physics boxes (knee-to-head band only), all 171 physics circles
  // and every sampled circle position, then refined on a half-metre grid: (-4.5, 27.5) came back
  // clearest — 6.96 m clear of the nearest box, circle or wandering soul alike, at radius 27.9 from the
  // world's own origin, well clear of the tag game at (-18, 32), the unicyclist's own rail at (14, -51)
  // to (14, -45) and every other hand-placed landmark in this wood. Ground varies under 2.7 cm across a
  // 0.6 m square there — flat enough to need no terrain work beyond `placeT`'s own `ground0()` call.
  //
  // Built dead last of everything this wood adds, right after the vine-rope twister above and right
  // before `spawnBySquirrel()`, for the usual reason: `makeHuman()`/`randomPerson()` both draw off this
  // wood's own shared `r()` sequence unconditionally, and a fresh rig built any earlier would have
  // shifted every random pick already placed above it.
  { const wtsx = -4.5, wtsz = 27.5, wtsry = atan2(-wtsx, -wtsz);
    const wtopWard = makeWardrobe(r, { shirts: [0x2e7d52], pants: [0x3a3a2a, 0x2e3a28], shoes: [0x3a2a1e, 0x2a2018] });
    const wtopKid = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, wardrobe: wtopWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(wtopKid.group);
    game.npcs.push(new TopSpinner(game, wtopKid, { x: wtsx, z: wtsz, ry: wtsry,
      hues: [0x5a3a28, 0xd8cfa0], cryIcon: '🌀',
      cries: ["Carved it from a scrap of walnut — the band's a strip of birch bark, peeled thin and dried flat.", 'Mind your claws, puss — she spins faster than she looks.', 'Four seconds, same as every time, then she keels right over into the moss.'] })); }

  // `RockBalancer` (55-npcs.js, round 1530) has so far reached Sunny Shore, where it reads as a
  // beachcomber stacking smooth pebbles, and Frosty Peak, where the same build-wobble-topple-restart
  // shape became a hiker's trail cairn. This wood already has its potter digging clay straight out of
  // the streambank, so the same bank gives this wood's own version of the controller its stones too —
  // a forager stacking smooth, moss-streaked creek rocks rather than beach pebbles or mountain granite.
  // **A forager now stands on the open forest floor, reaching down for a stone and setting it on the
  // stack at their feet — four in all — then stands back as it leans further off true the longer it
  // holds, until it overbalances and every stone scatters into the leaf litter, and they start again
  // from bare ground.** *"Smooth and round, every one — the creek does all the work, I just have to
  // find them."* *"Mind your claws, puss — four stones is already pushing my luck."* *"Knock it or
  // don't, it's coming down again inside the hour regardless."* Saying hello to them is the usual kind
  // of friend too.
  //
  // No new controller: `RockBalancer` already does the whole figure end to end, taking only the
  // `hues` array (mossy creek-stone greens and browns here, rather than the beach's sandy greys or the
  // mountain's bluer granite) that build already treats as a parameter. Shirt colour 0x3a8a9a checked
  // against every shirt colour already drawn in this wood first — no clash.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(6, 'from-hub')` directly, then 3600 simulated frames so every deer,
  // fox, hare, frog, dragonfly and every busker, vendor, the potter, the vine-rope twister and the
  // walnut-top kid above had all settled, then 1200 more sampling every physics circle's own world
  // position every 10th frame) swept a 2 m grid of the open forest floor (radius 8-54, short of the
  // radius (58) where `forestRegion()`'s own procedural fill takes over, clear everywhere of
  // `game.zones.blocked()`) against all 491 of this wood's own physics boxes (knee-to-head band only),
  // all 172 physics circles and every sampled circle position: (36, -6) came back clearest — 5.58 m
  // clear of the nearest box, circle or wandering soul alike, at radius 36.5 from the world's own
  // origin, 6.32 m from the yo-yoer and 8.25 m from the juggler, the nearest hand-placed landmarks on
  // this side of the wood. Ground varies 3.63 cm across a 0.6 m square there — flat enough, no terrain
  // work needed beyond `RockBalancer`'s own `ground0()` call.
  //
  // Built dead last of everything this wood adds, right after the walnut-top kid above and right
  // before `spawnBySquirrel()`, for the usual reason: `makeHuman()`/`randomPerson()` both draw off this
  // wood's own shared `r()` sequence unconditionally, and a fresh rig built any earlier would have
  // shifted every random pick already placed above it.
  { const rbx = 36, rbz = -6, rbry = atan2(-rbx, -rbz);
    const rbWard = makeWardrobe(r, { shirts: [0x3a8a9a], pants: [0x3a3a2a, 0x2e3a28], shoes: [0x3a2a1e, 0x2a2018] });
    const rbPerson = makeHuman({ ...randomPerson(r, { child: false, female: r.chance(0.5), elder: r.chance(0.2), wardrobe: rbWard }),
      hat: null, jacket: null, scarf: null, bag: null, backpack: null, glasses: r.chance(0.2) });
    W.add(rbPerson.group);
    game.npcs.push(new RockBalancer(game, rbPerson, { x: rbx, z: rbz, ry: rbry,
      hues: [0x6a7a5a, 0x5a6a48, 0x7c8a68, 0x4a5a3e], cryIcon: '🪨',
      cries: ["Smooth and round, every one — the creek does all the work, I just have to find them.", 'Mind your claws, puss — four stones is already pushing my luck.', "Knock it or don't, it's coming down again inside the hour regardless."] })); }

  // nothing in this whole wood — nothing in the whole game, in fact — had ever been a chrysalis, even
  // with a caterpillar already perched on its own leaf well south across the floor and every other
  // insect long since covered. **A boy now kneels in the leaf litter south-east of the creek-forager
  // above, watching a chrysalis hang from a low planted twig** — swaying gently, giving an occasional
  // sharper twitch, never actually changing. *"Three days now. Still just hangs there — well, not like
  // that."* *"Mind your claws, puss — knock the twig and that's the whole wait wasted."* *"Any day now.
  // That's what I keep telling myself."* Saying hello to him is the usual kind of friend too.
  //
  // New `makeChrysalis()` (62-props-nature.js, right after the acorn stash): a small leaning twig,
  // planted once at construction and never touched again, with a silk-thread pivot — `hang` — sitting
  // at the twig's own tip and carrying the ribbed casing below it. `g.userData.update` only ever
  // rotates `hang`, the same "swing the hanging part, leave the fixed bracket alone" trick
  // `makeLampBasket()`'s flower basket already uses; the sway and its occasional twitch both run off
  // the world clock `t` alone (`t % 6.2` for the twitch), so nothing here draws from either the shared
  // `rnd()` or this wood's own seeded `r()` — the exact caution round 1536's Neighborhood write-up
  // raised about `RockBalancer`'s own per-frame draws, taken to heart from the start here rather than
  // discovered the hard way a second time. The boy himself is a plain `Kneeler` (55-npcs.js), the same
  // controller every other kneeling child in this file already uses; its own one-time `rnd()` draw at
  // construction is the ordinary cost every NPC in this build already pays, nothing drawn in its own
  // `update()` after that.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(6, 'from-hub')` directly, then 3600 simulated frames so every deer,
  // fox, hare, frog, dragonfly and every busker, vendor, the potter, the vine-rope twister, the
  // walnut-top kid and the creek-forager above had all settled) swept a 2 m grid of the open forest
  // floor (radius 10-54, short of the radius (58) where `forestRegion()`'s own procedural fill takes
  // over, clear everywhere of `game.zones.blocked()`) against all 470 of this wood's own physics boxes
  // (knee-to-head band only), all 173 physics circles and all 187 NPC rigs already in the scene, then
  // refined on a half-metre grid: (35, -27) came back clearest — 5.91 m clear of the nearest box,
  // circle or wandering soul alike, 21.0 m from the creek-forager and 32.6 m from the caterpillar, the
  // two nearest things this wood already has that touch the same insect corner. Ground varies 2.2 cm
  // across a 0.6 m square there — flat enough, no terrain work needed.
  //
  // Built dead last of everything this wood adds, right after the creek-forager above and right before
  // `spawnBySquirrel()`, for the usual reason: `makeHuman()`/`randomPerson()` both draw off this wood's
  // own shared `r()` sequence unconditionally, and a fresh rig built any earlier would have shifted
  // every random pick already placed above it.
  { const lx = 35, lz = -27, lry = 1.2, off = 1.3, kx = lx + off * sin(lry), kz = lz + off * cos(lry);
    placeT(game, U, makeChrysalis(0x7a8f4a), lx, lz, 0);
    const watcherWard = makeWardrobe(r, { shirts: [0x5a7a3a, 0x8a6a3a, 0x4a6a8a] });
    const watcher = makeHuman({ ...randomPerson(r, { child: true, female: r.chance(0.5), wardrobe: watcherWard }), backpack: null });
    W.add(watcher.group);
    game.npcs.push(new Kneeler(game, watcher, { x: kx, z: kz, ry: atan2(lx - kx, lz - kz),
      cries: ['Three days now. Still just hangs there — well, not like that.', 'Mind your claws, puss — knock the twig and that\'s the whole wait wasted.', 'Any day now. That\'s what I keep telling myself.'] })); }

  // Every held toy in this game catches or looks at something that's already out there — a kite
  // riding the wind, a yo-yo on its own string, a kaleidoscope's own shifting colours — but nothing
  // has ever once been built to spin purely off the wind itself, with nothing else needed to make it
  // go. A pinwheel does exactly that, and after 1,545 rounds nothing in the whole game has ever been
  // one. **A kid now stands on the open forest floor south-east of the chrysalis above, holding a
  // pinwheel up at arm's length, its four coloured vanes spinning steadily round and round.**
  // *"Needs a proper gust, this does — down here the breeze never blows the same twice."* *"Mind your
  // claws, puss — catch a vane and you'll have it in bits."* *"Pinned it myself. Spins all day long if
  // the wind's got any sense."* Saying hello to them is the usual kind of friend too.
  //
  // No new controller: `Charger` (55-npcs.js) already does the whole standing figure end to end —
  // idle breathing, head-tracking, the greet circle, the occasional line — exactly as it does for
  // every other standing vendor in this file, taking only the pinwheel as a held prop built directly
  // onto `hands[1]`, the resting hand `Charger` never swings itself, the same way the kaleidoscope kid
  // up on Frosty Peak (round 1540) and this wood's own walnut-top kid already hold theirs. A short
  // wooden stick tilts up from the hand at a fixed angle set once at construction; the far end carries
  // a hub of four flat coloured vanes, each tilted to its own radial angle so they read as a fan
  // rather than a flat cross, plus a small bead pin at the centre. The whole hub spins on the world
  // clock `t` alone (`hub.rotation.z = t * 4.2`) — never the shared `rnd()` or this wood's own seeded
  // `r()` — the same caution every clock-driven prop in this file already takes, so planting it costs
  // no global draw at all and nothing here could ever shift a later random pick. Shirt colour
  // 0xd65a3a checked against every shirt colour already drawn in this wood above first — no clash.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(6, 'from-hub')` directly, then 3600 simulated frames so every
  // deer, fox, hare, frog, dragonfly and every busker, vendor, the potter, the vine-rope twister, the
  // walnut-top kid, the creek-forager and the chrysalis-watcher above had all settled) swept a 2 m
  // grid of the open forest floor (radius 8-54, short of the radius (58) where `forestRegion()`'s own
  // procedural fill takes over, clear everywhere of `game.zones.blocked()`) against all 716 of this
  // wood's own physics boxes (knee-to-head band only), all 174 physics circles and all 188 NPC rigs
  // already in the scene, then refined on a half-metre grid: (29, -25) came back clearest — 6.84 m
  // clear of the nearest box, circle or wandering soul alike, at radius 38.3 from the world's own
  // origin, 7.35 m from the nearest other NPC (a hopping hare), 7.58 m from the nearest physics box
  // and 6.84 m from the nearest physics circle. Ground varies 3.3 cm across a 0.6 m square there —
  // flat enough, no terrain work needed.
  //
  // Built dead last of everything this wood adds, right after the chrysalis-watcher above and right
  // before `spawnBySquirrel()`, for the usual reason: `makeHuman()`/`randomPerson()` both draw off
  // this wood's own shared `r()` sequence unconditionally, and a fresh rig built any earlier would
  // have shifted every random pick already placed above it.
  { const pwx = 29, pwz = -25, pwry = atan2(-pwx, -pwz);
    const pwWard = makeWardrobe(r, { shirts: [0xd65a3a], pants: [0x3a3a2a, 0x2e3a28], shoes: [0x3a2a1e, 0x2a2018] });
    const pwKid = makeHuman({ ...randomPerson(r, { child: true, female: r.chance(0.5), wardrobe: pwWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(pwKid.group);
    game.npcs.push(new Charger(game, pwKid, { x: pwx, z: pwz, ry: pwry, cryIcon: '🎐',
      cries: ["Needs a proper gust, this does — down here the breeze never blows the same twice.", "Mind your claws, puss — catch a vane and you'll have it in bits.", "Pinned it myself. Spins all day long if the wind's got any sense."] }));
    const pwArm = group(0.02, 0, 0.08, pwKid.hands[1]); pwArm.rotation.set(-1.1, 0, 0.12);
    const pwStickM = mat(0x8a6a3a, { roughness: 0.9 });
    mesh(G.cyl(0.012, 0.015, 0.4, 8), pwStickM, { y: 0.2, parent: pwArm });
    const pwHub = group(0, 0.42, 0, pwArm);
    mesh(G.sphere(0.018, 8, 6), mat(0xd9c9a8, { roughness: 0.6 }), { shadow: 'none', parent: pwHub });
    const pwColors = [0xd6332a, 0xe0c23a, 0x3a6fd6, 0x3aa85a];
    for (let vi = 0; vi < pwColors.length; vi++) { const va = vi / pwColors.length * TAU;
      const vane = mesh(G.box(0.11, 0.1, 0.004), mat(pwColors[vi], { roughness: 0.8, side: THREE.DoubleSide }), { shadow: 'none', parent: pwHub });
      vane.position.set(cos(va) * 0.07, sin(va) * 0.07, 0); vane.rotation.z = va; }
    U.push((dt, t) => { pwHub.rotation.z = t * 4.2; }); }

  // Every spinning thing on this floor so far has been a toy left to its own devices — the pinwheel
  // above, the chrysalis's own sway — never something kept going by somebody's own hand and balance.
  // A keyword sweep for a spinning plate, a plate-spinner or anything balanced on a stick came back
  // with zero hits across all 23 modules, a clean gap even this deep into the run. **A street
  // performer now stands on the open forest floor north of the pinwheel kid above, a thin stick
  // balanced upright on one palm, a painted plate spinning flat on its tip, wobbling in a slow,
  // uneven circle but never once slowing down or dropping.** *"Lose the spin and it's down before
  // you can catch it — ask me how I know."* *"Mind your claws, puss — swat that stick and we're both
  // picking up the pieces."* *"Been at it since sunrise. Arm's numb, plate's still turning."* Saying
  // hello to them is the usual kind of friend too.
  //
  // No new controller: `Charger` (55-npcs.js) already does the whole standing figure end to end —
  // idle breathing, head-tracking, the greet circle, the occasional line — taking only the stick and
  // plate as a held prop built directly onto `hands[1]`, the same way the pinwheel kid above already
  // holds its own. A thin wooden stick rises from the palm; at its tip, a wobble group tilts on
  // `sin(t * 1.7)` and `cos(t * 1.3)` (two different periods, so the lean never repeats the same way
  // twice) to read as a plate precessing round its own balance point, while a second group one layer
  // inside that spins fast on its own vertical axis (`t * 9`) carrying the plate disc and a single
  // painted stripe across its face, so the fast spin actually shows rather than just a symmetric disc
  // sitting still — the same "wobble the loose part, spin the thing riding it" split `makeChrysalis()`'s
  // own swaying hang already uses one layer deep, just with a second rotation nested inside the first.
  // Every bit of it runs off the world clock `t` alone, never the shared `rnd()` or this wood's own
  // seeded `r()`, so planting it costs no global draw at all and nothing here could ever shift a later
  // random pick. Shirt colour 0x9a3a5a checked against every shirt colour already drawn in this wood
  // above first — no clash.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(6, 'from-hub')` directly, then 3600 simulated frames so every
  // deer, fox, hare, frog, dragonfly and every busker, vendor, the potter, the vine-rope twister, the
  // walnut-top kid, the creek-forager, the chrysalis-watcher and the pinwheel kid above had all
  // settled) swept a 2 m grid of the open forest floor (radius 8-54, short of the radius (58) where
  // `forestRegion()`'s own procedural fill takes over, clear everywhere of `game.zones.blocked()`)
  // against all 716 of this wood's own physics boxes, all 175 physics circles and all 189 NPC rigs
  // already in the scene: (14, -52) came back clearest — 6.51 m clear of the nearest box, circle or
  // NPC alike, at radius 53.9 from the world's own origin, short of the 54 m ceiling the pinwheel kid
  // above already keeps to.
  //
  // Built dead last of everything this wood adds, right after the pinwheel kid above and right before
  // `spawnBySquirrel()`, for the usual reason: `makeHuman()`/`randomPerson()` both draw off this
  // wood's own shared `r()` sequence unconditionally, and a fresh rig built any earlier would have
  // shifted every random pick already placed above it.
  { const spx = 14, spz = -52, spry = atan2(-spx, -spz);
    const spWard = makeWardrobe(r, { shirts: [0x9a3a5a], pants: [0x2a2a2a, 0x3a2a2a], shoes: [0x2a2018] });
    const performer = makeHuman({ ...randomPerson(r, { child: false, female: r.chance(0.5), elder: false, wardrobe: spWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(performer.group);
    game.npcs.push(new Charger(game, performer, { x: spx, z: spz, ry: spry, cryIcon: '🍽️',
      cries: ["Lose the spin and it's down before you can catch it — ask me how I know.", "Mind your claws, puss — swat that stick and we're both picking up the pieces.", "Been at it since sunrise. Arm's numb, plate's still turning."] }));
    const spArm = group(0.02, 0, 0.1, performer.hands[1]); spArm.rotation.set(-0.2, 0, 0.08);
    mesh(G.cyl(0.01, 0.013, 0.42, 8), mat(0x6a4a3a, { roughness: 0.9 }), { y: 0.21, parent: spArm });
    const spWobble = group(0, 0.42, 0, spArm);
    const spSpin = group(0, 0, 0, spWobble);
    mesh(G.cyl(0.09, 0.09, 0.012, 16), mat(0xe0c23a, { roughness: 0.5 }), { parent: spSpin });
    mesh(G.box(0.17, 0.012, 0.018), mat(0xc23a3a, { roughness: 0.5 }), { y: 0.012, parent: spSpin });
    U.push((dt, t) => { spWobble.rotation.x = sin(t * 1.7) * 0.1; spWobble.rotation.z = cos(t * 1.3) * 0.08; spSpin.rotation.y = t * 9; }); }

  // `HackySacker` (55-npcs.js, round 1550) had rolled out to six worlds by last round — the
  // Neighborhood's own back field, Sunny Shore's dune sand, Robot City's factory floor, Candy Land's
  // candy-cane ground, Victorian's open green and Frosty Peak's snowfield (rounds 1557, 1558, 1560,
  // 1561, 1562) — and round 1562's own entry named Whisper Woods as the one world still missing
  // theirs. A `grep` for `new HackySacker(` confirmed it: nothing in this wood at all. Nothing about
  // the class assumes grass, sand or snow, just open flat ground and a footbag riding one foot, and
  // the forest floor west of the plate-spinner above has exactly that. **A kid now stands further
  // out on the open forest floor, keeping a little moss-green footbag aloft off one foot in a steady
  // rhythm, never letting it touch the ground.** *"Two hundred and six. Shh — don't spook anything
  // listening."* *"Mind your tail, puss — land on this one and the owls will hear about it."*
  // *"Quietest game there is. Nobody notices a kid bouncing a bag."* Saying hello to her makes her
  // the usual kind of friend too.
  //
  // No new controller: `HackySacker` already does the whole figure end to end — the single kicking
  // leg, the footbag's own low-arc bounce timed to the same foot, its own 0.35 m physics circle — the
  // same four lines of mesh building the footbag itself that the other six kids already use,
  // restyled moss-green with a bark-brown seam in place of the yard's orange-and-brown, the beach's
  // sandy yellow-and-teal, the city's dark grey-and-cyan, Candy Land's icing-white-and-cherry,
  // Victorian's leather-brown-and-brass or Frosty Peak's frost-pale-and-navy.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(6, 'from-hub')` directly, then 3600 simulated frames so every
  // deer, fox, hare, frog, dragonfly and every busker, vendor, the potter, the vine-rope twister, the
  // walnut-top kid, the creek-forager, the chrysalis-watcher, the pinwheel kid and the plate-spinner
  // above had all settled) swept a 2 m grid of the open forest floor (radius 10-54, short of the
  // radius (58) where `forestRegion()`'s own procedural fill takes over, clear everywhere of
  // `game.zones.blocked()`) against all 716 of this wood's own physics boxes (knee-to-head band
  // only), all 176 physics circles and every one of the 190 NPC rigs already in the scene, then
  // refined on a half-metre grid: (-23, -14) came back clearest — 7.07 m clear of the nearest box,
  // circle or wandering soul alike, at radius 26.9 from the world's own origin. Ground varies 1.3 cm
  // across a 0.6 m square there, flat enough for a kid to stand still and kick without the pose
  // reading odd, no terrain work needed beyond `HackySacker`'s own `ground0()` call. Shirt colour
  // 0x4a8a3a checked against every shirt colour already drawn in this wood above first — no clash.
  //
  // Built dead last of everything this wood adds, right after the plate-spinner above and right
  // before `spawnBySquirrel()`, for the usual reason: `makeHuman()`/`randomPerson()` both draw off
  // this wood's own shared `r()` sequence unconditionally, and a fresh rig built any earlier would
  // have shifted every random pick already placed above it.
  { const hsx = -23, hsz = -14, hsry = atan2(-hsx, -hsz);
    const footbag = group(0, 0, 0, W);
    mesh(G.sphere(0.055, 10, 8), mat(0x4a8a3a, { roughness: 0.88, flatShading: true }), { sy: 0.82, parent: footbag });
    mesh(G.torus(0.05, 0.012, 5, 10), mat(0x4a3220, { roughness: 0.85 }), { rx: PI / 2, shadow: 'none', parent: footbag });
    mesh(G.torus(0.05, 0.012, 5, 10), mat(0x4a3220, { roughness: 0.85 }), { rz: PI / 2, shadow: 'none', parent: footbag });
    const hsWard = makeWardrobe(r, { shirts: [0x4a8a3a], pants: [0x3a3a2a, 0x2e3a28], shoes: [0x3a2a1e, 0x2a2018] });
    const hsKid = makeHuman({ ...randomPerson(r, { child: true, female: r.chance(0.5), wardrobe: hsWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(hsKid.group);
    game.npcs.push(new HackySacker(game, hsKid, footbag, { x: hsx, z: hsz, ry: hsry, t0: 1.1,
      cries: ['Two hundred and six. Shh — don\'t spook anything listening.', 'Mind your tail, puss — land on this one and the owls will hear about it.', 'Quietest game there is. Nobody notices a kid bouncing a bag.'] })); }

  // Every flutter in this wood so far just happens on its own — the ambient butterflies drifting the
  // glade, the fireflies that come out at dusk — nobody in the whole game has ever actually tried to
  // catch one. New controller `BugCatcher` (55-npcs.js, right after `HackySacker`): a kid holds a
  // long-handled net (built in its own constructor — a bark-brown handle, a thin wire hoop kept out
  // of the ink pass with `noInk()`, a pale-green gauzy bag tapering to a point below it, also
  // `noInk()`'d since a single-layer cone shell reads the same way a wind chime's tubes do) and takes
  // a hopeful overhand swipe at the air every two-and-a-half to four-and-a-half seconds, using the
  // rig's own built-in `throw` gesture rather than any hand-rolled arm animation — the same one-shot
  // swing `Archer` and `Badminton` already trigger with `rig.gesture = 'throw'; rig.gT = 0`, so
  // nothing new was needed for the motion itself. Every draw happens either once at construction
  // (`this.swingT`, `this.cryT`, both off the shared `rnd()` the same way every other toy-vignette's
  // kid already does) or a few seconds apart at a state change, never inside a tight per-frame loop,
  // the exact shape every round since 1530's own `RopeCoiler`/`RockBalancer` write-ups has warned
  // against — and this wood already runs dozens of NPCs on that identical `cryT`-every-9-to-16s
  // pattern without trouble, so one more is nothing new. He never actually catches anything; the net
  // just closes on empty air every time. **A boy now stands out past the hacky-sacker above, giving
  // his net a hopeful swipe at nothing in particular, over and over.** *"Nearly had that one."*
  // *"My sister says they're faster at dusk. She's not wrong."* *"Four summers at this. Not even a
  // moth yet."*
  //
  // A headless probe (`game.travel(6, 'from-hub')`, then 3000 simulated frames sampling every NPC
  // rig's own position every 15th frame so the deer, the fox, the hare, every busker and the
  // hacky-sacker above had all settled into their own loops) swept a 1 m grid of the open forest
  // floor (radius <= 50, short of the 54-58 m band where `forestRegion()`'s own procedural fill
  // takes over) against all 318 of this wood's own physics boxes (knee-to-head band only), all 69
  // `game.zones` rectangles and every sampled NPC position, then refined on a half-metre grid:
  // (-39.5, -29) came back clearest — 7.89 m clear of the nearest box, zone edge or wandering soul
  // alike, at radius 49 from the world's own origin. Ground is flat there (`ground0` = 0, unchanged
  // across the square), so no terrain work was needed, and the net itself carries no collider of its
  // own — just the boy's usual 0.35 m greet circle.
  //
  // Built dead last of everything this wood adds, right after the hacky-sacker above and right
  // before `spawnBySquirrel()`, for the usual reason: `makeHuman()`/`randomPerson()` both draw off
  // this wood's own shared `r()` sequence unconditionally, and a fresh rig built any earlier would
  // have shifted every random pick already placed above it.
  { const bcx = -39.5, bcz = -29, bcry = atan2(-bcx, -bcz);
    const bcWard = makeWardrobe(r, { shirts: [0xffa64a], pants: [0x3a3a2a, 0x2e3a28], shoes: [0x3a2a1e, 0x2a2018] });
    const bugKid = makeHuman({ ...randomPerson(r, { child: true, female: r.chance(0.5), wardrobe: bcWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(bugKid.group);
    game.npcs.push(new BugCatcher(game, bugKid, { x: bcx, z: bcz, ry: bcry,
      cries: ['Nearly had that one.', "My sister says they're faster at dusk. She's not wrong.", 'Four summers at this. Not even a moth yet.'] })); }

  // `RockingHorseKid` (55-npcs.js, round 1575 onward) had reached Victorian, the Neighborhood, Candy
  // Land, Robot City, Sunny Shore and Frosty Peak by now — this wood was the seventh and last. A gap
  // in the trees north-east of the frisbee game, well short of the radius where `forestRegion()`'s own
  // procedural fill takes over, is exactly the kind of spot a family would park a toddler's rocking
  // horse while the grown-ups wander the glade. **A toddler now rocks back and forth on a little
  // wooden horse under the trees, the rockers tipping under them on their own, over and over, never
  // once falling still.** *"Giddyup, Toadstool!"* *"Mind the roots, puss — Toadstool's rockers catch on
  // them something awful."* *"Papa carved him from a fallen branch. Says he's faster than a real pony."*
  // Saying hello to the toddler is the usual kind of friend too.
  //
  // No new prop or controller: `makeRockingHorse()` (60-props.js) and `RockingHorseKid` (55-npcs.js)
  // are reused exactly as the six worlds before this one built them, just a toadstool-red body
  // (0xc23b3b, echoing the glade's own giant mushrooms), a moss-green saddle (0x4a7a4a) and bark-brown
  // rockers (0x4a3a2a, the same trunk colour `treeAt()` above already paints). The toddler gets its own
  // small wardrobe — a burnt-orange shirt (0xc85a2e, the one new colour checked against every `shirts:`
  // list this wood already draws from, above — no clash) — with no hat, scarf or jacket, same as every
  // other child on this forest floor who isn't dressed for weather.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(6, 'from-hub')` directly, then 3600 simulated frames so every deer,
  // fox, hare, owl, every busker and the bug-catcher above had all settled) swept a 2 m grid of the
  // open forest floor (radius 10-54, short of the radius (58) where `forestRegion()`'s own fill takes
  // over, clear everywhere of `game.zones.blocked()`) against all 716 of this wood's own physics boxes
  // (knee-to-head band only), all 178 circles and all 192 NPC positions, then refined on a half-metre
  // grid: (20.5, 40) came back clearest — 5.86 m clear of the nearest box, circle or wandering soul
  // alike, at radius 44.9 from the world's own origin, 8.7 m from the frisbee watchers' own patch at
  // (17, 48). Ground height varies 4.3 cm across a 0.6 m square there, flat enough for no terrain work
  // beyond the usual `game.physics.ground0()` lookup `RockingHorseKid`'s own constructor already makes.
  //
  // Built dead last of everything this wood adds, right after the bug-catcher above and right before
  // `spawnBySquirrel()`, for the usual reason: `makeHuman()`/`randomPerson()` both draw off this wood's
  // own shared `r()` sequence unconditionally, and a fresh rig built any earlier would have shifted
  // every random pick already placed above it. All seven worlds now have their own rocking horse.
  { const rhx = 20.5, rhz = 40, rhry = atan2(0 - rhx, 0 - rhz);
    const horse = makeRockingHorse(0xc23b3b, 0x4a7a4a, 0x4a3a2a);
    const forestHorseWard = makeWardrobe(r, { shirts: [0xc85a2e], pants: [0x3a3a2a, 0x2e3a28], shoes: [0x3a2a1e, 0x2a2018] });
    const forestToddler = makeHuman({ ...randomPerson(r, { child: true, female: r.chance(0.5), wardrobe: forestHorseWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    game.npcs.push(new RockingHorseKid(game, forestToddler, horse, { x: rhx, z: rhz, ry: rhry,
      cries: ['Giddyup, Toadstool!', "Mind the roots, puss — Toadstool's rockers catch on them something awful.", "Papa carved him from a fallen branch. Says he's faster than a real pony."] })); }

  // New controller `TaiChi` (55-npcs.js, right after `Kneeler`): no held prop and no new mesh at all —
  // just a slow weight shift from foot to foot and a wide arm sweep, both pure functions of a single
  // 7.5-second sine cycle on `this.t`, the same deterministic-loop trick `YoYoer`/`BubbleBlower` already
  // rely on. An elder now holds a quiet form in a clearing of her own, well clear of every other
  // vignette in this wood. **An old woman practises her morning form alone in a gap in the trees, arms
  // sweeping a slow circle as her weight rocks from foot to foot.** *"Forty years at this and the
  // squirrels still laugh."* *"Slow is the whole point, puss — try keeping still for once."* *"My own
  // teacher said breathe like the trees do. Never did work out how to ask one."* Saying hello to her is
  // the usual kind of friend too.
  //
  // A headless probe (`game.start('new')`, `game.load(6, 'from-hub')` directly, then 3600 simulated
  // frames so every deer, fox, hare, owl and every busker, the hacky-sacker, the bug-catcher and the
  // rocking-horse toddler above had all settled) swept a 2 m grid of the forest floor (radius 8-54,
  // short of the radius (58) where `forestRegion()`'s own procedural fill takes over, clear everywhere
  // of `game.zones.blocked()`) against all 717 of this wood's own physics boxes (knee-to-head band
  // only), all 179 circles and all 193 NPC positions, then refined on a half-metre grid: (0.5, -35)
  // came back clearest — 5.53 m clear of the nearest box, circle or wandering soul alike, at radius 35
  // from the world's own origin. Ground rises gently there (`ground0` = 1.1, under 3 cm of slope across
  // a 0.6 m square), flat enough for a still standing pose. Shirt colour 0xd8cbb0 (a plain cream robe)
  // checked against every `shirts:` list this wood already draws from, above — no clash.
  //
  // Built dead last of everything this wood adds, right after the rocking-horse toddler above and right
  // before `spawnBySquirrel()`, for the usual reason: `makeHuman()`/`randomPerson()` both draw off this
  // wood's own shared `r()` sequence unconditionally, and a fresh rig built any earlier would have
  // shifted every random pick already placed above it.
  { const tcx = 0.5, tcz = -35, tcry = atan2(-tcx, -tcz);
    const tcWard = makeWardrobe(r, { shirts: [0xd8cbb0], pants: [0x5a4a3a], shoes: [0x3a2a1e] });
    const tcElder = makeHuman({ ...randomPerson(r, { child: false, female: true, elder: true, wardrobe: tcWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(tcElder.group);
    game.npcs.push(new TaiChi(game, tcElder, { x: tcx, z: tcz, ry: tcry,
      cries: ['Forty years at this and the squirrels still laugh.', 'Slow is the whole point, puss — try keeping still for once.', 'My own teacher said breathe like the trees do. Never did work out how to ask one.'] })); }

  // `BubbleBlower` (55-npcs.js) had reached the Neighborhood, Candy Land, Robot City, Sunny Shore,
  // Victorian and Frosty Peak so far — a `grep -c "new BubbleBlower("` across every `src/*.js` file
  // came back 6, none of them this wood. No new mesh, no held prop beyond the wand itself: the
  // controller drives a fixed string of three soap bubbles off a pure function of `this.t`, the same
  // deterministic-loop trick the tai chi elder above already uses. **A girl stands in a gap in the
  // trees blowing soap bubbles from a clay pipe, each one swelling, drifting up through the dappled
  // light and popping before the next starts.** *"Mum says the squirrels pop more of these than I
  // ever will."* *"Mind your whiskers, puss — catch one wrong and you'll be picking soap out of your
  // fur till moonrise."* *"Tried blowing one as big as a toadstool once. Got soap right up my nose
  // instead."* Saying hello to her is the usual kind of friend too, this wood's own count rising by
  // one. `BubbleBlower` has now reached all seven worlds.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(6, 'from-hub')` directly, then 3600 simulated frames so every
  // deer, fox, hare, owl and every busker, the hacky-sacker, the bug-catcher, the rocking-horse
  // toddler and the tai chi elder above had all settled) swept a 2 m grid of the forest floor
  // (radius 8-54, short of the radius (54-58) where `forestRegion()`'s own procedural fill takes
  // over, clear everywhere of `game.zones.blocked()`) against all 717 of this wood's own physics
  // boxes (knee-to-head band only), all 180 circles and all 194 NPC positions, then refined on a
  // half-metre grid: (19.5, 18) came back clearest — 5.59 m clear of the nearest box, circle or
  // wandering soul, at radius 26.5 from the world's own origin, well clear of the frisbee game and
  // every other hand-placed landmark above. Ground varies 2.2 cm across a 0.6 m square there — flat
  // enough, no terrain work needed. Shirt colour 0x3a7ac9 checked against every `shirts:` list this
  // wood already draws from, above — no clash.
  //
  // Built dead last of everything this wood adds, right after the tai chi elder above and right
  // before `spawnBySquirrel()`, for the usual reason: `makeHuman()`/`randomPerson()` both draw off
  // this wood's own shared `r()` sequence unconditionally, and a fresh rig built any earlier would
  // have shifted every random pick already placed above it.
  { const bbx = 19.5, bbz = 18, bbry = atan2(-bbx, -bbz);
    const bubWard = makeWardrobe(r, { shirts: [0x3a7ac9], pants: [0x3a3a2a, 0x2e3a28], shoes: [0x3a2a1e, 0x2a2018] });
    const bubKid = makeHuman({ ...randomPerson(r, { child: true, female: true, wardrobe: bubWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(bubKid.group);
    game.npcs.push(new BubbleBlower(game, bubKid, { x: bbx, z: bbz, ry: bbry, ringColor: 0xd6f0d0,
      cries: ['Mum says the squirrels pop more of these than I ever will.', "Mind your whiskers, puss — catch one wrong and you'll be picking soap out of your fur till moonrise.", 'Tried blowing one as big as a toadstool once. Got soap right up my nose instead.'] })); }

  // Round 1618's own log named this wood as the last of the seven still without a Punch and Judy
  // booth, after Victorian, the Neighborhood, Sunny Shore, Candy Land, Robot City and Frosty Peak had
  // all picked one up. **A striped puppet booth now stands in a quiet gap in the trees, Mr Punch and
  // Judy popping up through the stage in turn while a showman in a top hat drums up custom beside
  // it.** *"The owls don't clap, but they don't walk off either."* *"That's the way to do it!"* *"Mind
  // your tail, puss — he bites, puppet or not."* Saying hello to him is the usual kind of friend too,
  // this wood's own count rising by one. All seven worlds now have their own Punch and Judy booth.
  //
  // No new controller or rig: the exact same booth, the same two static puppet rigs popping up on a
  // 2.6-second cycle with a one-shot clash effect, and the same `Charger` (55-npcs.js)
  // barker-who-never-moves controller every other world's own showman already uses, copied wholesale
  // from Frosty Peak's own version. This wood's own ground rolls the same way that mountain's does, so
  // the booth's own base and Mr Punch and Judy themselves are set with `game.physics.ground0()` rather
  // than a bare y=0, and the physics box is placed with `boxT` instead of a raw `P.addBox` — the same
  // terrain convention every other prop in this wood already follows. `Charger` sets the showman's own
  // feet with `ground0()` automatically.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(6, 'from-hub')` directly, then 3600 simulated frames so every deer,
  // fox, hare, owl and every busker, the hacky-sacker, the bug-catcher, the rocking-horse toddler, the
  // tai chi elder and the bubble-blower above had all settled) swept a 2 m grid of the forest floor
  // (radius 8-54, short of the radius (58) where `forestRegion()`'s own procedural fill takes over,
  // clear everywhere of `game.zones.blocked()`) against all 717 of this wood's own physics boxes
  // (knee-to-head band only), 181 physics circles and all 195 NPC positions already in the scene, then
  // refined on a half-metre grid: (-49.5, 2) came back clearest — 5.47 m clear of the nearest box,
  // circle or wandering soul alike, at radius 49.5 from the world's own origin, short of the 54 m
  // ceiling. The showman's own mark two metres toward the centre, (-47.5, 2), still clears 3.71 m.
  // Ground varies 2.6 cm across a 1 m square there (`ground0` = 1.36 at centre) — flat enough to need
  // no grading beyond the single `ground0()` lookup the booth and the puppets already use. Shirt
  // colour 0x9c3a52 checked clean against every shirt colour already drawn in this wood above first.
  //
  // Built dead last of everything this wood adds, right after the bubble-blower above and right before
  // `spawnBySquirrel()`, for the usual reason: `makeHuman()`/`randomPerson()` both draw off this
  // wood's own shared `r()` sequence unconditionally, and a fresh rig built any earlier would have
  // shifted every random pick already placed above it. No visual check was possible in this
  // environment (no browser, no Playwright), so whether the booth's stripes read clearly against this
  // wood's own dappled light is unverified — the usual caveat.
  { const bx = -49.5, bz = 2, showX = bx + 2, showZ = bz, showRy = atan2(bx - showX, bz - showZ);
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
    const showWard = makeWardrobe(r, { shirts: [0x9c3a52], pants: [0x1e1e24], shoes: [0x2a2018] });
    const showman = makeHuman({ ...randomPerson(r, { female: r.chance(0.3), child: false, elder: r.chance(0.3), wardrobe: showWard }),
      pants: 0x1e1e24, stripes: 0xd4af37, hat: 'top', hatColor: 0x1e1e24, hatBand: 0xd4af37, coat: false, scarf: null, jacket: null, bag: null, glasses: false });
    W.add(showman.group);
    game.npcs.push(new Charger(game, showman, { x: showX, z: showZ, ry: showRy, cryIcon: '🎭',
      cries: ["The owls don't clap, but they don't walk off either.", '"That\'s the way to do it!"', 'Mind your tail, puss — he bites, puppet or not.'] })); }

  // `TightropeWalker` (55-npcs.js) had reached Victorian, the Neighborhood, Robot City and Candy
  // Land so far — a `grep -c "new TightropeWalker("` across every `src/*.js` file came back 4, none
  // of them this wood. **A travelling performer has strung a wire between two bark-wrapped posts in
  // a quiet dip in the trees and paces it in a loud goldenrod shirt, a bark-dark balance pole held
  // wide.** *"Mind your step, puss — I've worked city squares and this wood's still trickier
  // underfoot."* *"Tree roots make for an honest landing. Tent canvas never did."* *"The owls don't
  // clap either, but at least they don't laugh when I wobble."* Saying hello to her is the usual kind
  // of friend too, this wood's own count rising by one.
  //
  // No new controller or rig: the same raised-and-tipping `TightropeWalker` every other world's own
  // wire already uses. The only real wrinkle is that this wood, unlike the four flat-floored worlds
  // that came before it, actually has terrain — `game.physics.ground0()` returns a different height
  // under each post, so the posts (built with `boxT`, the terrain-aware box helper every other prop in
  // this wood already uses) stand at two different heights and the wire between their tops is tilted
  // to match rather than assumed level: `rz` is set from `atan2(dx, -dy)` where `dy` is the height
  // difference between the two post-tops, the same two-point-cylinder trick this wood's own kite
  // string (above) already uses, simplified here since the posts share a `z` so there is no `dx`/`dz`
  // cross-term to carry. The walker's own `ropeH` offset still rides `ground0()` fresh every frame as
  // she walks, so her path follows the same gentle dip the wire's tilt already approximates.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(6, 'from-hub')` directly, then 3600 simulated frames so every
  // deer, fox, hare, owl and every busker, the hacky-sacker, the tai chi elder, the bubble-blower and
  // the puppet show above had all settled) swept a 2 m grid of the open forest floor (radius 8-54,
  // short of the radius (58) where `forestRegion()`'s own procedural fill takes over, clear
  // everywhere of `game.zones.blocked()`) against all 718 of this wood's own physics boxes
  // (knee-to-head band only), 182 physics circles and all 196 NPC positions already in the scene,
  // scoring every 10 m span along both axes and preferring the flattest ones: (-32.5, -15.5) came back
  // clearest among spans with less than 20 cm of ground height change end to end, then refined on a
  // half-metre grid to the same point, never closer than 4.13 m to the nearest box, circle or
  // wandering soul anywhere across the full span, at radius 36.0 from the wood's own origin. The
  // chosen 8 m post span, (-36, -15.5) to (-28, -15.5), stayed clear by 4.18 m to 5.46 m throughout and
  // `ground0` runs from 0.980 at the west post down to a shallow low point of 0.843 around the middle
  // and back up to 0.841 at the east post — a 16 cm rise over the full 8 m, the same shallow grade this
  // wood already carries most places. Shirt colour 0xd4a017 checked clean against every shirt colour
  // already drawn in this wood above first.
  //
  // Built dead last of everything this wood adds, right after the puppet booth above and right before
  // `spawnBySquirrel()`, for the usual reason: `makeHuman()`/`randomPerson()` both draw off this
  // wood's own shared `r()` sequence unconditionally, and a fresh rig built any earlier would have
  // shifted every random pick already placed above it. No visual check was possible in this
  // environment (no browser, no Playwright), so whether the tilted wire reads clearly as taut rather
  // than slack, or whether the dip under it is as unnoticeable as the numbers suggest, is unverified —
  // the usual caveat. `TightropeWalker` has now reached five of seven worlds; two still have no wire to
  // put anyone on.
  { const twAx = -36, twBx = -28, twz = -15.5, twH = 1.9;
    const barkM = mat(0x5b3d24, { roughness: 1, map: TEX.bark() }), wireM = mat(0x2a2420, { roughness: 0.9 });
    const yA = game.physics.ground0(twAx, twz), yB = game.physics.ground0(twBx, twz);
    for (const [px, py0] of [[twAx, yA], [twBx, yB]]) {
      mesh(G.cyl(0.14, 0.17, 0.08, 12), barkM, { x: px, y: py0 + 0.04, z: twz, parent: W });
      mesh(G.cyl(0.09, 0.09, twH, 10), barkM, { x: px, y: py0 + twH / 2, z: twz, parent: W });
      boxT(game, px, twz, 0.22, twH, 0.22, { cam: false });
    }
    const topA = yA + twH, topB = yB + twH, dx = twBx - twAx, dy = topB - topA, wireLen = Math.hypot(dx, dy);
    noInk(mesh(G.cyl(0.02, 0.02, wireLen, 8), wireM, { x: (twAx + twBx) / 2, y: (topA + topB) / 2, z: twz, rz: atan2(dx, -dy), parent: W }));
    const twWard = makeWardrobe(r, { shirts: [0xd4a017], pants: [0x1e1e24, 0x2a2420] });
    const walker = makeHuman({ ...randomPerson(r, { child: false, female: r.chance(0.6), elder: false, wardrobe: twWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false, coat: false });
    W.add(walker.group);
    const pole = group(0, 1.35, 0.1, walker.spine);
    noInk(mesh(G.cyl(0.03, 0.03, 1.6, 8), mat(0x3f2a1a, { roughness: 0.8 }), { rz: PI / 2, parent: pole }));
    for (const s of [-1, 1]) mesh(G.sphere(0.035, 8, 6), mat(0xd4a017, { roughness: 0.4 }), { x: s * 0.8, parent: pole });
    game.npcs.push(new TightropeWalker(game, walker, { points: [[twAx + 2, twz], [twBx - 2, twz]], ropeH: twH, cryIcon: '🎪',
      cries: ["Mind your step, puss — I've worked city squares and this wood's still trickier underfoot.", 'Tree roots make for an honest landing. Tent canvas never did.', "The owls don't clap either, but at least they don't laugh when I wobble."] })); }

  // Four worlds now have a stargazer bent over a brass tripod telescope — the Neighborhood (round
  // 1446), Victorian (round 1627), Robot City (round 1628) and Candy Land (round 1629) —
  // `grep -c "makeTelescope(" src/*.js` came back 4, none of them this wood. This wood is the one
  // place in the game where the canopy itself is the obstacle: the owls already perch up there and
  // the fairy lights and lantern strings strung through the glade suggest the trees thin out here and
  // there, so a stargazer picking a clearing specifically for the view overhead reads as a reason to
  // be in this particular spot rather than a fifth plain repeat. **A tripod telescope now stands in an
  // open stretch of forest floor, a bearded man in a flat cap bent to the eyepiece, craning up through
  // a gap in the branches.** *"Town roofs block half the sky. Up here the trees do it for free, but at
  // least they're prettier about it."* *"Owls watch the dark for mice. I watch it for everything
  // else."* *"Clear gap right overhead tonight — small as it is, I'll take it."* Saying hello to him is
  // the usual kind of friend too, this wood's own count rising by one.
  //
  // No new mesh and no new controller: the same `makeTelescope()` (60-props.js) all four earlier
  // stargazers already use, static geometry with no `userData.update` so `bakeDeep()` folds it into
  // one draw call same as there. The stargazer himself is the usual `makeHuman()`/`randomPerson()` rig
  // on a frozen `Wanderer` (55-npcs.js), which calls `greetable()` itself, so no extra wiring was
  // needed; the same frozen `blinkT0`/`idleT0`/`sway0` plus `idle: [1e9, 1e9]` trick every earlier
  // stargazer uses keeps him statue-still at the eyepiece too. Unlike the four flat-floored worlds
  // that came before him, this wood actually has terrain, so the telescope and the stargazer are
  // placed with `placeT`/`boxT` (62-props-nature.js) rather than a bare `y: 0`, the same
  // terrain-aware convention every other prop in this wood already follows.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(6, 'from-hub')` directly, then 3600 simulated frames so every
  // deer, fox, hare, owl and every busker, the puppet show and both tightropes above had all settled)
  // swept a 2 m grid out to radius 54, short of the radius (58) where `forestRegion()`'s own
  // procedural fill takes over, against all 720 of this wood's own physics boxes (knee-to-head band
  // only), 183 physics circles and all 197 NPC positions already in the scene: (30, -18.5) came back
  // clearest, 5.42 m clear of the nearest box, circle or wandering soul alike, at radius 35.2 from the
  // wood's own origin — well short of the 58 m hand-off to procedural fill. The stargazer stands 1 m
  // north of it at (30, -17.5), also checked clear (5.00 m). Ground there isn't flat (`ground0` =
  // 0.793 at the telescope's own spot, 0.788 one metre north), so both stand on `boxT`/`placeT`
  // lookups rather than a bare y=0. Shirt colour 0x2e5a7a checked clean against every shirt colour
  // already drawn in this wood above first.
  //
  // Built dead last of everything this wood adds, right after the second tightrope above and right
  // before `spawnBySquirrel()`, for the usual reason: `makeHuman()`/`randomPerson()` both draw off
  // this wood's own shared `r()` sequence unconditionally, and a fresh rig built any earlier would
  // have shifted every random pick already placed above it. No visual check was possible in this
  // environment (no browser, no Playwright), so whether the telescope reads clearly against this
  // wood's own dappled canopy, or whether "craning up through a gap in the branches" lands as the
  // intended wrinkle rather than just a fifth repeat, is unverified — the usual caveat.
  // `makeTelescope()` has now reached five of seven worlds; two still have no sky-watcher at all.
  { const tx = 30, tz = -18.5, sgx = 30, sgz = -17.5;
    const tby0 = game.physics.ground0(tx, tz);
    const telescope = makeTelescope(); telescope.position.set(tx, tby0, tz); W.add(telescope);
    boxT(game, tx, tz, 0.7, 1.3, 0.7, { cam: false });
    const scopeLines = ['🔭 "Town roofs block half the sky. Up here the trees do it for free, but at least they\'re prettier about it."', '🦉 "Owls watch the dark for mice. I watch it for everything else."', '🌌 "Clear gap right overhead tonight — small as it is, I\'ll take it."'];
    game.addInteractable({ obj: telescope, radius: 2.0, label: () => 'Look through the telescope', onUse: () => { SFX.click(); game.toast(rnd.pick(scopeLines), 3000); } });
    const scopeWard = makeWardrobe(r, { shirts: [0x2e5a7a], pants: [0x2a2a2a, 0x3a3327], shoes: [0x3a2a1e, 0x2a2018] });
    const stargazer = makeHuman({ ...randomPerson(r, { female: false, child: false, elder: r.chance(0.5), wardrobe: scopeWard, beard: true }),
      hat: 'flatcap', hatColor: 0x3a3327, blinkT0: 1e6, idleT0: 1e6, sway0: 0 });
    W.add(stargazer.group);
    game.npcs.push(new Wanderer(game, stargazer, { x: sgx, z: sgz, angle: atan2(tx - sgx, tz - sgz), speed: 0.2, leash: 0.5, idle: [1e9, 1e9], phase: 0, timer: 1e9, t: 0, cryT: 1e9 })); }

  // Rounds 1640-1645 gave Robot City, Candy Land, Victorian, the Neighborhood, Sunny Shore and Frosty
  // Peak their own face painter — `grep -c "const facePainter = makeHuman" src/*.js` came back 6, none
  // of them this wood. Whisper Woods, the last world without one, gets its turn, closing out the set.
  // **A face painter has set up on the forest floor, sample board held up, showing the same three
  // triangle-eared, whisker-cheeked faces the other six painters show.** Saying hello to her makes her
  // the usual kind of friend too, this wood's own count rising by one (225 → 226). *"Hold still, puss
  // — tree sap makes for terrible paint, but store-bought works just fine out here."* *"No mirror in
  // these woods, so you'll have to trust me on the whiskers."* *"Three dabs and you'll look just like
  // yourself, only cuter."*
  //
  // No new mesh or controller: the same `makeFacePaintBoard()` (60-props.js) and `Vendor` (55-npcs.js)
  // class the other six painters already use, `greetable()` called by hand afterward since `Vendor`
  // never calls it itself.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(6, 'from-hub')` directly, then 3600 simulated frames so every deer,
  // fox, hare, owl, the buskers, both tightropes, the puppet booth and the telescope above had all
  // settled) swept a 2 m grid of the forest floor (radius 10-54, short of the radius (58) where
  // `forestRegion()`'s own procedural fill takes over, clear everywhere of `game.zones.blocked()`)
  // against all of this wood's own physics boxes (knee-to-head band only), circles and NPC positions
  // already in the scene, then refined on a quarter-metre grid and re-checked over a further 4200
  // simulated frames (70 s) for anyone wandering back into range. `(-31.75, 36.25)` came back clearest
  // and most stable: 5.30 m clear of the nearest box, circle or resting soul on the fine grid, and
  // still 5.30 m clear at the worst point across the whole extra window — several other candidates that
  // looked fine on the static grid (one near the accordion player dropped to 1.46 m once he wandered)
  // were ruled out this way. `(-31.75, 36.25)` sits at radius 48.2 from the wood's own origin, well
  // short of the 58 m hand-off, and 5.80 m from the nearest other soul, an accordion player. Ground
  // there isn't flat (`ground0` runs 1.356-1.383 across the surrounding metre), well inside what
  // `Vendor`'s own `game.physics.ground0()` lookup already handles without any `placeT`/`boxT` call of
  // its own — same as every other face painter before her, including the two (Frosty Peak, this wood)
  // built on rolling rather than flat ground. Shirt colours 0xe8d4f0/0xa8dadc/0xf4c2c2 checked clean
  // against every shirt colour already drawn in this wood above first.
  //
  // Built dead last of everything this wood adds, right after the telescope and stargazer above and
  // right before `spawnBySquirrel()`'s own squirrel, for the usual reason: `makeHuman()`/
  // `randomPerson()` both draw off this wood's own shared `r()` sequence unconditionally, and a fresh
  // rig built any earlier would have shifted every random pick already placed above it.
  //
  // `node dimension-cat/test/run.mjs` ran clean after this landed: exit 0, all checks `ok`, 0 console
  // warnings, `world 6: 226 to meet` confirmed directly (up from 225). No visual check was possible in
  // this environment (no browser, no Playwright), so whether the tiny painted faces read clearly
  // against dappled forest floor with no landmark right beside them is unverified, the usual caveat.
  // `makeFacePaintBoard()` has now reached all seven worlds.
  { const fx = -31.75, fz = 36.25, fry = atan2(-fx, -fz);
    const paintWard = makeWardrobe(r, { shirts: [0xe8d4f0, 0xa8dadc, 0xf4c2c2], pants: [0x2a2420, 0x3a3a3a], shoes: [0x3f2a1a, 0x2a2018] });
    const facePainter = makeHuman({ ...randomPerson(r, { female: r.chance(0.6), child: false, elder: r.chance(0.2), wardrobe: paintWard }),
      apron: 0xf2e4c9, hat: null, jacket: null, scarf: null, bag: null, backpack: null, glasses: r.chance(0.2), coat: false });
    W.add(facePainter.group);
    const fp = new Vendor(game, facePainter, makeFacePaintBoard(), { x: fx, z: fz, ry: fry, cryIcon: '🐾',
      cries: ['Hold still, puss — tree sap makes for terrible paint, but store-bought works just fine out here.', "No mirror in these woods, so you'll have to trust me on the whiskers.", "Three dabs and you'll look just like yourself, only cuter."] });
    game.npcs.push(fp); greetable(game, fp); }

  // Rounds 1633, 1649, 1650, 1651, 1652 and 1653 gave the Neighborhood, Candy Land, Robot City,
  // Victorian, Sunny Shore and Frosty Peak their own banjo picker (the `Banjo` controller,
  // 55-npcs.js); Whisper Woods was the last world without one, closing out the set. **A picker now
  // sits on a quiet stretch of forest floor, one hand pinned up the neck, the other rolling fast at
  // the drum head.** *"Nobody up here to request anything either — just the owls, and they're no
  // critics."* *"Mind your claws, puss — the drum head's seen enough squirrels already."* *"Trees
  // make for a better echo than any hall I've ever played in."* Saying hello to him makes him the
  // usual kind of friend too.
  //
  // No new controller: `Banjo` does the whole figure end to end, including its own 0.35 m physics
  // circle and its own `greetable()` call — only the wardrobe, hat and lines are new, same as every
  // other banjo picker before this one. `placeT`/`boxT` play no part here either, same as the fiddler
  // and accordion player above: `Banjo`'s own constructor already reads `game.physics.ground0()`
  // straight off, with no held prop needing a separate placement call.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.travel(6, 'from-hub')` waited out for real against its own portal-fade
  // timer, then 3600 simulated frames so every deer, fox, hare, owl, every busker and vendor and the
  // telescope and face painter above had all settled) swept a 2 m grid of the forest floor (radius
  // 10-54, short of the radius (58) where `forestRegion()`'s own procedural fill takes over, clear
  // everywhere of `game.zones.blocked()`) against all 475 of this wood's own physics boxes
  // (knee-to-head band only), 185 physics circles and 199 NPC positions, then refined on a
  // quarter-metre grid: (-22.75, 26) came back clearest, 5.23 m clear of the nearest box, circle or
  // NPC, at radius 34.5 from the wood's own origin, well short of the 58 m hand-off and 13.6 m from
  // the face painter above, the nearest hand-placed landmark. A further 70 s of simulated frames found
  // nobody wandering any closer than that same 5.23 m. Ground there rolls gently (`ground0` ranges
  // about 1.337-1.376 across the surrounding metre, well inside what the controller's own ground
  // lookup already handles). Shirt colour 0x8a6a2e checked against every shirt colour already drawn
  // in this wood above first, and against every other banjo picker's own shirt colour across the six
  // other worlds — no clash either way.
  //
  // Learned the same lesson rounds 1633/1647 through 1653 already paid for: `Banjo`'s own `t0` passed
  // in explicitly off this wood's own `r()`, `blinkT0`/`idleT0`/`sway0` frozen the usual
  // `1e6`/`1e6`/`0` way, and no `cries` handed to `Banjo` itself — the toast runs off a local `U.push`
  // timer keyed to this wood's own `r()` instead.
  //
  // Built dead last of everything this wood adds, right after the face painter above and right
  // before `spawnBySquirrel()`'s own squirrel, for the usual reason: `makeHuman()`/`randomPerson()`
  // both draw off this wood's own shared `r()` sequence unconditionally, and a fresh rig built any
  // earlier would have shifted every random pick already placed above it. `node dimension-cat/test/
  // run.mjs` ran clean twice in a row: exit 0, all checks `ok`, 0 console warnings, no FAIL anywhere.
  // No visual check was possible in this environment (no browser, no Playwright), so whether the
  // banjo reads clearly against dappled forest floor is unverified — the usual caveat. `Banjo` has
  // now reached all seven worlds.
  { const bjx = -22.75, bjz = 26, bjry = atan2(-bjx, -bjz);
    const banjoWard = makeWardrobe(r, { shirts: [0x8a6a2e], pants: [0x3a3327, 0x2a2420], shoes: [0x3a2a1e, 0x1e2020] });
    const picker7 = makeHuman({ ...randomPerson(r, { female: r.chance(0.3), child: false, elder: r.chance(0.35), beard: r.chance(0.4), wardrobe: banjoWard }),
      hat: 'flatcap', scarf: null, jacket: null, bag: null, backpack: null, glasses: false,
      blinkT0: 1e6, idleT0: 1e6, sway0: 0 });
    W.add(picker7.group);
    game.npcs.push(new Banjo(game, picker7, { x: bjx, z: bjz, ry: bjry, t0: r() * 10 }));
    const banjoLines7 = ['Nobody up here to request anything either — just the owls, and they\'re no critics.', "Mind your claws, puss — the drum head's seen enough squirrels already.", "Trees make for a better echo than any hall I've ever played in."];
    let banjoCryT7 = r.range(9, 16);
    U.push((dt) => { banjoCryT7 -= dt; if (banjoCryT7 <= 0) { banjoCryT7 = r.range(9, 16); const c = game.cat.group.position; if (dist2(bjx, bjz, c.x, c.z) < 400) { game.toast('🪕 "' + r.pick(banjoLines7) + '"', 2400); SFX.talk(); } } }); }

  // `Tambourine` (55-npcs.js, round 1655) has now reached the Neighborhood, Candy Land, Robot City,
  // Victorian, Sunny Shore and Frosty Peak; this round gives Whisper Woods the seventh and last,
  // standing a short way off from the banjo picker above rather than inventing a new busker patch of
  // her own. A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself
  // uses: `game.start('new')`, `game.load(6, 'from-hub')` called directly rather than `game.travel()`,
  // since `travel()` only calls `load()` inside a 520 ms `setTimeout` and a probe that doesn't wait it
  // out finds `game.physics.terrain` still `null` and every `ground0()` lookup answering a flat,
  // meaningless `0` — a trap this probe fell into on its own first run before switching to `load()`
  // directly — then 3600 simulated frames so every deer, fox, hare, owl, every busker and vendor and
  // the face painter and the picker above had all settled, then a ring search around the picker's own
  // (-22.75, 26) from radius 5 to 16 m, rejecting anywhere `game.zones.blocked()` claims, scored
  // against all of this wood's own physics boxes (knee-to-head band), circles and NPC positions, then
  // refined on a quarter-metre grid) found (-24.89, 32.33) clearest: 4.32 m from the nearest box,
  // circle or NPC, 6.68 m from the picker himself, at radius 40.7 from the wood's own origin, well
  // inside the 58 m where `forestRegion()`'s own procedural fill takes over, and 7.9 m from the face
  // painter above, the nearest hand-placed landmark. Ground there rolls gently (`ground0` ranges about
  // 1.388-1.399 across the surrounding metre, well inside what `Tambourine`'s own ground lookup
  // already handles). A further 4200 simulated frames (70 s) found nobody wandering any closer than
  // 4.59 m. Shirt colour 0xb0608a checked against every shirt colour already drawn in this wood above
  // first, and against every other tambourine player's own shirt colour across the six other worlds —
  // no clash either way.
  //
  // Wrote the new figure's facing angle off the picker's own literal coordinates from the start
  // (`atan2(-22.75 - tbx, 26 - tbz)`) rather than reusing `bjx`/`bjz`, which every round back to 1658
  // warned are `const`s block-scoped inside the banjo picker's own `{ }` a few statements above and
  // throw `ReferenceError` once that block closes. Same two lessons every `Tambourine` addition before
  // this one already paid for: `blinkT0`/`idleT0`/`sway0` frozen the usual `1e6`/`1e6`/`0` way, and no
  // `cries` handed to `Tambourine` itself either — the toast runs off a local `U.push` timer keyed to
  // this wood's own `r()` instead, with `t0` drawn from that same local `r()` too.
  //
  // Built dead last of everything this wood adds, right after the banjo picker above and right before
  // `spawnBySquirrel()`'s own squirrel, for the usual reason: `makeHuman()`/`randomPerson()` both draw
  // off this wood's own shared `r()` sequence unconditionally, and a fresh rig built any earlier would
  // have shifted every random pick already placed above it. `node dimension-cat/test/run.mjs` ran
  // clean: exit 0, all checks `ok`, 0 console warnings, no FAIL anywhere, Whisper Woods' own friend
  // total up by exactly one, every other world's own total unchanged. No visual check was possible in
  // this environment (no browser, no Playwright), so whether the tambourine reads clearly against
  // dappled forest floor next to the banjo picker is unverified — the usual caveat. `Tambourine` has
  // now reached all seven worlds, closing out the set `Banjo` closed two rounds ago.
  { const tbx = -24.89, tbz = 32.33, tbry = atan2(-22.75 - tbx, 26 - tbz);
    const tambWard = makeWardrobe(r, { shirts: [0xb0608a], pants: [0x3a3327, 0x2a2420], shoes: [0x3a2a1e, 0x1e2020] });
    const tambPlayer7 = makeHuman({ ...randomPerson(r, { female: true, child: false, elder: r.chance(0.3), wardrobe: tambWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false, coat: false,
      blinkT0: 1e6, idleT0: 1e6, sway0: 0 });
    W.add(tambPlayer7.group);
    game.npcs.push(new Tambourine(game, tambPlayer7, { x: tbx, z: tbz, ry: tbry, t0: r() * 10 }));
    const tambLines7 = ['Owls keep better time than most drummers I\'ve played with.', "Mind your claws, puss — tin rim, not tree bark.", "No stage out here either. Just this hoop and the leaves keeping time with me."];
    let tambCryT7 = r.range(9, 16);
    U.push((dt) => { tambCryT7 -= dt; if (tambCryT7 <= 0) { tambCryT7 = r.range(9, 16); const c = game.cat.group.position; if (dist2(tbx, tbz, c.x, c.z) < 400) { game.toast('🪘 "' + r.pick(tambLines7) + '"', 2400); SFX.talk(); } } }); }

  // `Recorder` (55-npcs.js, round 1677) has now reached the Neighborhood, Candy Land, Robot City,
  // Victorian, Sunny Shore and Frosty Peak; this round gives Whisper Woods the seventh and last,
  // closing out the set the same way `Banjo` and `Tambourine` already have. **A woman now pipes
  // quietly to herself on the forest floor between the banjo picker and the tambourine player, a slim
  // wooden recorder held diagonally from her lips.** *"Three holes and a breath — simplest voice in
  // these woods, next to the owls."* *"Mind your claws, puss — three holes, not knot-holes in a
  // tree."* *"No band out here either. Just me and whatever's listening from the branches."* Saying
  // hello to her makes her the usual kind of friend too.
  //
  // No new code beyond the figure itself: `Recorder` does the whole thing end to end, including its
  // own 0.35 m physics circle and `greetable()` call — only the wardrobe and lines are new.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(6, 'from-hub')` called directly rather than `game.travel()`, for
  // the same reason every forest probe since round 1647 has — `travel()` only calls `load()` inside a
  // 520 ms `setTimeout`, and a probe that doesn't wait it out finds `game.physics.terrain` still
  // `null` — then 3600 simulated frames so every deer, fox, hare, owl, every busker and vendor, the
  // banjo picker and the tambourine player above had all settled, then a ring search around the
  // tambourine player's own (-24.89, 32.33) from radius 4 to 16 m, rejecting anywhere
  // `game.zones.blocked()` claims, scored against all 477 of this wood's own physics boxes
  // (knee-to-head band only), 187 physics circles and 201 NPC positions, refined on a quarter-metre
  // grid) found (-16.69, 28.28) clearest among the spots still close to the cluster: 3.93 m from the
  // nearest box, circle or NPC, 9.15 m from the tambourine player and 6.47 m from the banjo picker, at
  // radius 32.84 from the wood's own origin — well short of the radius (58) where `forestRegion()`'s
  // own procedural fill takes over. A further 4200 frames (70 s) found nobody wandering any closer
  // than that same 3.93 m. Ground there rolls very gently (`ground0` runs about 1.334-1.350 across the
  // surrounding metre), well inside what the controller's own ground lookup already handles. Shirt
  // colour 0x5a7a9a checked against every shirt colour already drawn in this wood above first, and
  // against every other recorder player's own shirt colour across the six other worlds — no clash
  // either way.
  //
  // Learned the same lesson every busker in this wood already paid for: `blinkT0`/`idleT0`/`sway0`
  // frozen the usual `1e6`/`1e6`/`0` way, and no `cries` handed to `Recorder` itself, since its own
  // cry-reset draws off the *shared* global `rnd()` sequence; the toast instead runs off a local
  // `U.push` timer keyed to this wood's own seeded `r()`, with `t0` drawn from that same local `r()`
  // too. Wrote the facing angle off the banjo picker's own literal coordinates
  // (`atan2(-22.75 - rcx7, 26 - rcz7)`) rather than reusing `bjx`/`bjz`, which are `const`s
  // block-scoped inside that picker's own `{ }` well above and throw `ReferenceError` once that block
  // closes — the same trap every recorder and tambourine round before this one already paid for.
  //
  // Built dead last of everything this wood adds, right after the tambourine player above and right
  // before the Ferris wheel below (which draws nothing from this wood's own shared `r()` sequence, so
  // its own order makes no difference), and well before `spawnBySquirrel()`'s own squirrel, for the
  // usual reason: `makeHuman()`/`randomPerson()` both draw off this wood's own shared `r()` sequence
  // unconditionally, and a fresh rig built any earlier would have shifted every random pick already
  // placed above it.
  //
  // `node dimension-cat/test/run.mjs` ran clean: exit 0, all checks `ok`, 0 console warnings, no FAIL
  // anywhere, Whisper Woods' own friend total up by exactly one, every other world's own total
  // unchanged. No visual check was possible in this environment (no browser, no Playwright), so
  // whether the recorder reads clearly between the other two buskers on dappled forest floor is
  // unverified — the usual caveat. `Recorder` has now reached all seven worlds, closing out the set
  // `Banjo` and `Tambourine` already closed.
  { const rcx7 = -16.69, rcz7 = 28.28, rcry7 = atan2(-22.75 - rcx7, 26 - rcz7);
    const recWard7 = makeWardrobe(r, { shirts: [0x5a7a9a], pants: [0x3a3327, 0x2a2420], shoes: [0x3a2a1e, 0x1e2020] });
    const recPlayer7 = makeHuman({ ...randomPerson(r, { female: r.chance(0.35), child: false, elder: r.chance(0.3), wardrobe: recWard7 }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false, coat: false,
      blinkT0: 1e6, idleT0: 1e6, sway0: 0 });
    W.add(recPlayer7.group);
    game.npcs.push(new Recorder(game, recPlayer7, { x: rcx7, z: rcz7, ry: rcry7, t0: r() * 10 }));
    const recLines7 = ['Three holes and a breath — simplest voice in these woods, next to the owls.', 'Mind your claws, puss — three holes, not knot-holes in a tree.', "No band out here either. Just me and whatever's listening from the branches."];
    let recCryT7 = r.range(9, 16);
    U.push((dt) => { recCryT7 -= dt; if (recCryT7 <= 0) { recCryT7 = r.range(9, 16); const c = game.cat.group.position; if (dist2(rcx7, rcz7, c.x, c.z) < 400) { game.toast('🎵 "' + r.pick(recLines7) + '"', 2400); SFX.talk(); } } }); }

  // Sunny Shore, Candy Land, Robot City, Victorian and Frosty Peak all have a Ferris wheel of their
  // own by now; Whisper Woods was the last world without one. **A Ferris wheel now turns in a quiet
  // clearing east of the glade, its eight bright gondolas swinging gently level as the wheel carries
  // them round** — built in weathered timber with a mossy-green trim to match this wood rather than
  // any other world's own steel, iron or frost-blue, though the gondolas themselves keep the same
  // eight candy-bright hues as the other five. Purely decorative, same as theirs: nothing to greet,
  // nothing to ride, just a look prompt — *"Vines have had a go at the legs twice now. The wheel
  // always wins."*
  //
  // No new mesh or controller: `makeFerrisWheel()` (60-props.js, built for Sunny Shore in round 1663)
  // is reused exactly as all five earlier wheels built it, with `o.frame`/`o.trim` overridden for
  // this wood's own palette. `group` (the static towers) is placed once, `pivot` spins about local Z
  // on the world clock, and each of the eight `gondolas` is counter-rotated by the same angle every
  // frame so it hangs level through the turn instead of tumbling with the rim — nothing here draws
  // from this wood's own shared `r()` sequence, so it carries none of the ordering concern the banjo
  // picker and tambourine player above it do.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(6, 'from-hub')` called directly rather than `game.travel()` for
  // the same reason every forest probe since round 1647 has — `travel()` only calls `load()` inside a
  // 520 ms `setTimeout`, and a probe that doesn't wait it out finds `game.physics.terrain` still
  // `null` — then 3600 simulated frames so every deer, fox, hare, owl, duck, busker and vendor had
  // settled) swept a 2 m grid of the forest floor (radius 10-54, short of the radius (58) where
  // `forestRegion()`'s own procedural fill takes over, clear everywhere of `game.zones.blocked()` and
  // at least 10 m from every hand-placed scene already in this wood) against all of this wood's own
  // physics boxes (knee-to-head band only), circles and NPC positions, kept the fifteen clearest, then
  // ran a further 4200 frames (70 s) tracking the worst distance any wanderer came to each of them —
  // several that looked clearest on the static grid alone (including the spot right by the glowing
  // pond's ducks) turned out to have someone wander within 1-2 m of them over that window and were
  // ruled out this way. `(48, -4)` held up best, refined on a half-metre grid to `(48, -3.5)`: 5.10 m
  // clear of the nearest box, circle or NPC on the fine grid, still 5.5 m clear at the worst point
  // across a second, independent 70 s window, at radius 48.1 from the wood's own origin, well short
  // of the 58 m hand-off and over 46 m from the nearest hand-placed landmark (the glade). Ground there
  // rolls gently (`ground0` runs 0.738-0.883 across the surrounding 2 m square, about the same slope
  // Sunny Shore's own wheel sits on), so the group is positioned at `game.physics.ground0()`'s own
  // reading at the centre rather than a bare `y = 0`, the same way Sunny Shore's wheel handles its own
  // uneven sand.
  //
  // `node dimension-cat/test/run.mjs` ran clean: exit 0, all checks `ok`, 0 console warnings, no FAIL
  // anywhere, Whisper Woods' own friend total unchanged (this addition has nobody to greet). No
  // visual check was possible in this environment (no browser, no Playwright), so whether the
  // gondolas actually read as hanging level, and whether the timber-and-moss trim reads well against
  // dappled forest floor, is unverified — the usual caveat every round like this carries.
  // `makeFerrisWheel()` has now reached six of the seven worlds; only the Neighborhood has none.
  { const fx = 48, fz = -3.5, fy = game.physics.ground0(fx, fz);
    const wheel = makeFerrisWheel({ frame: 0x5a4a35, trim: 0x6b9950 });
    wheel.group.position.set(fx, fy, fz); W.add(wheel.group);
    U.push((dt, t) => { const a = t * 0.3; wheel.pivot.rotation.z = a; for (const cab of wheel.gondolas) cab.rotation.z = -a; });
    P.addBox(fx, fy + 0.6, fz, 3.4, 1.2, 2.4);
    const wheelLines = ['🎡 "Vines have had a go at the legs twice now. The wheel always wins."', '🎡 "Eight seats, and the owls have claimed every one by midnight."', '🦋 "Nobody remembers who built it. The moss remembers better than we do."'];
    game.addInteractable({ obj: wheel.group, radius: 4.2, label: () => 'Look at the Ferris wheel', onUse: () => { SFX.click(); game.toast(rnd.pick(wheelLines), 3000); } }); }

  // Every hand-placed fixture in this wood either moves on its own (the carousel, the Ferris wheel,
  // the tug-of-war's vine) or waits to be greeted; nothing has ever simply been left behind and
  // forgotten. **An old bike stands propped on its kickstand in a quiet clearing far past the glade,
  // a vine threaded straight through its front wheel and a cushion of moss claiming the saddle** —
  // rusted frame, nobody near it, no name and nothing to greet. Purely decorative, same as the wheel
  // and the carousel: just a look prompt — *"Whoever left it clearly isn't coming back for it."*
  //
  // No new rig: `makeBike()` (60-props.js) is the exact geometry the Neighborhood's two bikes and its
  // cyclist already use, just left standing still on the same kickstand strut that Neighborhood round
  // added, with a weathered rust-brown frame rather than that one's bright paint. The vine and its
  // leaves reuse the tug-of-war vine's own materials a little further up this file (`vineM`/`leafM`)
  // unchanged; the moss on the saddle is one flattened sphere in the same green. No new controller,
  // and nothing here draws from this wood's own shared `r()` sequence, so it carries none of the
  // ordering concern the banjo picker and tambourine player above it do.
  //
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses: `game.start('new')`,
  // `game.load(6, 'from-hub')` called directly rather than `game.travel()` for the same reason every
  // forest probe since round 1647 has — `travel()` only calls `load()` inside a 520 ms `setTimeout`,
  // and a probe that doesn't wait it out finds `game.physics.terrain` still `null` — then 3600
  // simulated frames so every deer, fox, hare, owl, duck, busker and vendor had settled) swept a 2 m
  // grid of the forest floor (radius 15-188, clear everywhere of `game.zones.blocked()` and at least
  // 2.8 m of any physics box in the knee-to-head band), kept the clearest candidates, then ran a
  // further 4200 frames (70 s) tracking the worst distance any wanderer came to each of them. `(80,
  // -36)` held up best: never closer than roughly 28 m to a wandering soul across either settling
  // window, at radius 87.7 from the wood's own origin — out past where `forestRegion()`'s own
  // procedural fill takes over (radius 58), but its clusters only ever toggle visibility at a
  // distance, never remove or add a physics box after their one-time build, so the clearing this
  // round found stays clear regardless of where the cat wanders later. Ground rolls very gently there
  // (`ground0` runs 1.02-1.13 across the surrounding 2 m square), so the bike sits at
  // `game.physics.ground0()`'s own reading rather than a bare `y = 0`, the same way the Ferris wheel
  // above handles its own uneven ground.
  //
  // `node dimension-cat/test/run.mjs` ran clean: exit 0, every check `ok`, 0 console warnings, no
  // FAIL anywhere, Whisper Woods' own friend total unchanged (this addition has nobody to greet). No
  // visual check was possible in this environment (no browser, no Playwright), so whether the vine
  // actually reads as threaded through the spokes rather than floating beside them is unverified —
  // the usual caveat every round like this carries.
  { const bx = 80, bz = -36, by0 = game.physics.ground0(bx, bz), bry = 2.1;
    const bike = makeBike(0x7a3828);
    bike.group.position.set(bx, by0, bz); bike.group.rotation.y = bry; W.add(bike.group);
    const standM = mat(0x2a2a2a, { metalness: 0.4, roughness: 0.55 });
    noInk(mesh(G.cyl(0.012, 0.012, 0.36, 6), standM, { x: 0.1, y: 0.17, z: -0.12, rx: 0.2, rz: -1.35, shadow: 'none', parent: bike.group }));   // kickstand, angled down to the ground
    const vineM = mat(0x4a6a2e, { roughness: 0.95 }), leafM = mat(0x5a8a3a, { roughness: 0.9 }), mossM = mat(0x5f9a3a, { roughness: 1 });
    const tube = (x1, y1, z1, x2, y2, z2, r = 0.032) => { const L = Math.hypot(x2 - x1, y2 - y1, z2 - z1), t = group((x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2, bike.group); t.lookAt(x2, y2, z2); noInk(mesh(G.cyl(r, r, L, 8), vineM, { rx: PI / 2, shadow: 'none', parent: t })); return t; };
    tube(0.03, 0.34, 0.56, -0.02, 0.98, 0.32);   // vine threaded through the front wheel, draped up toward the handlebar
    for (const [lx, ly, lz] of [[0.05, 0.5, 0.52], [-0.04, 0.72, 0.44], [0.04, 0.9, 0.36]]) mesh(G.sphere(0.055, 6, 5), leafM, { x: lx, y: ly, z: lz, rz: 0.4, shadow: 'none', parent: bike.group });
    mesh(G.sphere(0.13, 10, 7), mossM, { y: 1.0, z: -0.2, sy: 0.45, shadow: 'none', parent: bike.group });   // moss claiming the saddle
    addRotBox(game, bx, by0 + 0.55, bz, 0.5, 1.1, 1.3, bry, { cam: false });
    const bikeLines = ['🚲 "Whoever left it clearly isn\'t coming back for it."', '🌿 "Another season and the vine will have the whole thing."', '😼 "Puss, those spokes are not a scratching post — not that this one would notice."'];
    game.addInteractable({ obj: bike.group, radius: 2.4, label: () => 'Look at the old bike', onUse: () => { SFX.click(); game.toast(rnd.pick(bikeLines), 3000); } }); }

  // The jigsaw (Victorian, round 1685; Robot City, round 1686; Candy Land, round 1687; Frosty Peak,
  // round 1688) reaches the last of the seven worlds this round: "the one table pastime that needs no
  // one else to play it, which makes it the one that travels anywhere." Whisper Woods gets the obvious
  // local picture — the fairy ring and the fireflies that already give this wood its own blurb,
  // dusk-green canopy over toadstool-red-and-white caps, with one yellow-green emissive tile standing
  // in for a single firefly caught mid-glow. **An old woman wrapped against the evening chill now sits
  // alone on a stool in a quiet pocket of the wood, hunched over a two-thirds-finished ring-and-
  // fireflies scene laid out tile by tile on a tray, a dozen loose tiles scattered on the tabletop
  // beside her.** *"Everyone else chases them with a jar. I'd rather catch mine on a tray, where they
  // hold still."* *"Mind your claws, puss — knock one into the leaf litter and it's gone till the wind
  // turns it up again."* *"Box says it's the ring by moonlight. I've sat under the real one plenty of
  // nights — box doesn't catch the glow."* Saying hello to her is the usual kind of friend, Whisper
  // Woods' own count rising by one.
  //
  // No new controller: the same plain `Sitter` every table game in this file already uses, on the same
  // `makeIceStool()` the angler above already sits on, the exact pedestal-table proportions the other
  // three jigsaw tables already settled on — just recoloured: weathered bark instead of birch, brushed
  // metal or ash wood, holding a near-black tray. The terrain-aware `placeT`/`boxT` helpers stand in
  // for the flat-floor towns' `place()`/`P.addBox()`, since the forest floor still rolls gently out
  // here. The "finished" two-thirds of the tray is the same small-tile grid every other jigsaw table in
  // this file already uses, and the loose dozen beside it are nudged a few degrees off true, the same
  // trick every tray here already relies on to read as a scatter rather than a second, smaller grid.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(6, 'from-hub')` called directly — `travel()` only calls `load()`
  // inside a 520 ms `setTimeout`, so a probe that doesn't wait it out finds `game.physics.terrain`
  // still `null` — then 3600 settling frames so every deer, fox, hare, owl, duck, busker and vendor had
  // settled) swept a 1 m grid of the open forest floor from radius 15 to 90 against `game.zones`, every
  // one of this wood's 723 physics boxes (knee-to-head band only) and 188 physics circles, then ranked
  // candidates by the worse of (distance to the nearest box/circle, distance to the nearest of this
  // wood's 202 NPCs at the settle snapshot). `(-10, -88)` came back clearest by a wide margin: 22.1 m
  // from the nearest box or circle and 25.2 m from the nearest wandering soul, at radius 88.6 — past
  // the radius (58) where `forestRegion()`'s own procedural fill takes over, but, as the abandoned-bike
  // round before this one already established, that fill's own physics boxes are all built once at
  // world-build time regardless of visibility, so this probe's post-settle sweep already saw every one
  // of them. A further independent 4200-frame (70 s) re-check tracking the closest any wandering soul
  // ever came found 21.5 m at the tightest pass — barely looser than the snapshot number, nothing like
  // the sub-metre traps earlier jigsaw rounds found lurking in their own first candidates. Ground there
  // (`ground0`) rolls gently between 0.89 and 0.96 across the surrounding 2 m square, so the table sits
  // at that reading rather than a bare `y = 0`. Shirt colour 0x6a7a52 checked against every shirt
  // colour already drawn anywhere in this file — no clash.
  //
  // Built dead last of everything this wood adds, right after the old bike above and right before
  // `spawnBySquirrel()`'s own call, for the usual reason: `makeHuman()`/`randomPerson()` both draw off
  // this wood's own shared `r()` sequence unconditionally, and a fresh rig built any earlier would have
  // shifted every random pick already placed above it.
  //
  // `node dimension-cat/test/run.mjs` ran clean: exit 0, every check `ok`, 0 console warnings, no FAIL
  // anywhere, Whisper Woods' own friend total up by exactly one, every other world's total unchanged.
  // No visual check was possible in this environment (no browser, no Playwright), so whether the
  // recoloured tray actually reads as the fairy ring and fireflies rather than a stripe pattern is
  // unverified — the usual caveat every round like this carries. `Jigsaw` has now reached all seven
  // worlds.
  { const wjx = -10, wjz = -88, wjtopY = 0.68, wjtrayW = 0.46, wjtrayD = 0.32, wjby0 = P.ground0(wjx, wjz);
    const wjbark = mat(0x5b3d24, { roughness: 1, map: TEX.bark() });
    const wjtable = group(wjx, wjby0, wjz, W);
    mesh(G.cyl(0.28, 0.28, 0.04, 16), wjbark, { y: wjtopY, parent: wjtable });
    mesh(G.cyl(0.03, 0.03, wjtopY, 8), wjbark, { y: wjtopY / 2, parent: wjtable });
    const wjtrayWood = mat(0x241c14, { roughness: 0.75 });
    mesh(G.box(wjtrayW, 0.03, wjtrayD), wjtrayWood, { y: wjtopY + 0.05, parent: wjtable });
    const duskM = mat(0x16281c, { roughness: 0.6 }), capM = mat(0xb5282f, { roughness: 0.55 }), fireflyM = mat(0xcbe858, { roughness: 0.4, emissive: 0xcbe858, emissiveIntensity: 0.9 }), wjbareM = mat(0x3a4038, { roughness: 0.85 });
    const wjcols = 9, wjrows = 6, wjdoneCols = 6, wjcellW = wjtrayW / wjcols, wjcellD = wjtrayD / wjrows, wjtrayTopY = wjtopY + 0.05 + 0.018;
    for (let gx = 0; gx < wjcols; gx++) for (let gz = 0; gz < wjrows; gz++) {
      const px = -wjtrayW / 2 + wjcellW * (gx + 0.5), pz = -wjtrayD / 2 + wjcellD * (gz + 0.5);
      let m = wjbareM;
      if (gx < wjdoneCols) m = gz < wjrows / 2 ? duskM : capM;
      if (gx === wjdoneCols - 2 && gz === wjrows - 2) m = fireflyM;
      mesh(G.box(wjcellW * 0.92, 0.012, wjcellD * 0.92), m, { x: px, y: wjtrayTopY, z: pz, parent: wjtable });
    }
    const wjpile = [[duskM, 0.1, 0.18], [capM, 0.16, 0.2], [duskM, 0.07, 0.22], [capM, 0.13, 0.17], [duskM, 0.19, 0.15], [capM, 0.09, 0.14], [duskM, 0.15, 0.24], [capM, 0.2, 0.19], [duskM, 0.11, 0.21], [capM, 0.17, 0.16], [duskM, 0.08, 0.16], [capM, 0.21, 0.22]];
    for (const [m, lx, lz] of wjpile) mesh(G.box(0.03, 0.012, 0.03), m, { x: lx, y: wjtopY + 0.026, z: lz, ry: r.range(-0.5, 0.5), parent: wjtable });
    boxT(game, wjx, wjz, 0.58, wjtopY, 0.58, { cam: false });
    const wjseatX = wjx, wjseatZ = wjz + 0.7, wjseatRy = atan2(wjx - wjseatX, wjz - wjseatZ);
    placeT(game, U, makeIceStool(), wjseatX, wjseatZ, wjseatRy + PI);
    const wjWard = makeWardrobe(r, { shirts: [0x6a7a52], pants: [0x3a3a2a, 0x2e3a28], shoes: [0x3a2a1e] });
    const wjpuzzler = makeHuman({ ...randomPerson(r, { female: true, child: false, elder: true, hairStyle: 'bun', wardrobe: wjWard }),
      hat: 'bonnet', hatColor: 0x3a4a2e, jacket: 0x4a5a3a, scarf: 0xcfa15a, bag: null, backpack: null, glasses: true });
    W.add(wjpuzzler.group);
    game.npcs.push(new Sitter(game, wjpuzzler, { x: wjseatX, z: wjseatZ, ry: wjseatRy, seat: 0.33,
      cries: ["Everyone else chases them with a jar. I'd rather catch mine on a tray, where they hold still.", 'Mind your claws, puss — knock one into the leaf litter and it\'s gone till the wind turns it up again.', "Box says it's the ring by moonlight. I've sat under the real one plenty of nights — box doesn't catch the glow."] })); }

  // Sunny Shore (1684), Victorian (1690), Frosty Peak (1691), Candy Land (1692) and Robot City (1693)
  // all have a shuffleboard court by now; this wood is the sixth, leaving only the Neighborhood
  // without one. Every earlier court borrowed somewhere flat and built-up to stand on — a boardwalk,
  // a drawing-room floor, bare mountain ice, a factory deck. This wood has none of those lying around,
  // so it borrows the one thing it does have plenty of: an old homestead porch, its boards pulled up
  // and laid flat across a quiet clearing instead. **Two players in muddy boots now stand at either
  // end of a long weathered-plank court tucked well out past the fairy ring, sliding a smooth stone
  // puck back and forth and pushing it off the moment it reaches them.** *"Porch boards age into
  // something smoother than a brand-new court ever manages."* *"Mind your claws, puss — stand clear,
  // this one slides further than it looks."* *"Moss keeps creeping back into the lines. We just keep
  // pushing it out before each game."* Saying hello to either one is the usual kind of friend,
  // Whisper Woods' own count rising by one.
  //
  // No new controller: the same held-then-released shape every earlier court already uses, built
  // inline again rather than as a new 55-npcs.js controller, running north-south this time rather than
  // the east-west every inland court (Victorian, Frosty Peak, Robot City) has used, since the clearest
  // open ground this wood actually offered ran that way.
  //
  // A headless probe (a scratch script on the same stub-three harness test/run.mjs itself uses:
  // game.start('new'), game.load(6, 'from-hub') called directly — travel() only calls load() inside a
  // 520 ms setTimeout, so a probe that doesn't wait it out finds game.physics.terrain still null —
  // then 3600 settling frames so every deer, fox, hare, owl, duck, busker and vendor had settled)
  // swept a 2 m grid of the open forest floor from radius 15 to 90 against game.zones.blocked() and
  // all 724 of this wood's own physics boxes (knee-to-head band only), 189 physics circles and every
  // settled NPC, checking the whole 7 x 2 m footprint in both orientations, then refined on a
  // half-metre grid around the best candidate. (-58, 48), court running north-south, came back
  // clearest by a wide margin: every corner and the centre at least 18.85 m from the nearest box,
  // circle or NPC, at radius 75.3 — out past the radius (58) where forestRegion()'s own procedural
  // fill takes over, but, as several props built this far out already established, that fill's own
  // physics boxes are all built once at world-build time regardless of visibility, so this probe's
  // post-settle sweep already saw every one of them. A further 4200 simulated frames (70 s) found no
  // wanderer passing closer than 22.8 m throughout. Ground there (ground0) rolls gently between 0.70
  // and 0.98 across the footprint, so the court sits at the centre reading (0.92) the same way every
  // other terrain-following prop in this file accepts a little rise or sink at its own edges rather
  // than demanding dead-flat ground.
  //
  // Shirt colours 0x7a5a4a and 0x4a7a9a checked against every other shirt colour already drawn
  // anywhere in this file — no clash either way.
  //
  // Built dead last of everything this wood adds, right after the jigsaw table above and right before
  // spawnBySquirrel()'s own call, for the usual reason: makeHuman()/randomPerson() both draw off this
  // wood's own shared r() sequence unconditionally, and a fresh rig built any earlier would have
  // shifted every random pick already placed above it.
  //
  // node dimension-cat/test/run.mjs ran clean: exit 0, every check ok, 0 console warnings, no FAIL
  // anywhere, Whisper Woods' own friend total up by exactly one, every other world's total unchanged.
  // No visual check was possible in this environment (no browser, no Playwright), so whether the
  // north-south orientation and the weathered-plank recolour actually read clearly against the forest
  // floor is unverified — the usual caveat every round like this carries. Shuffleboard has now reached
  // six of the seven worlds; only the Neighborhood is still without one.
  { const wsx = -58, wsz = 48, courtLen = 7, courtWid = 2.0, gap = 5.2, wsgy = P.ground0(wsx, wsz);
    const wsPlankM = mat(0x6b5a46, { roughness: 0.9, map: TEX.planks(22, 60) });
    mesh(G.box(courtWid, 0.06, courtLen), wsPlankM, { x: wsx, y: wsgy + 0.03, z: wsz, shadow: 'receive', parent: W });
    const wsLineM = mat(0x5a7a52, { roughness: 0.9 });
    for (const lz of [wsz - courtLen / 2 + 0.45, wsz, wsz + courtLen / 2 - 0.45])
      mesh(G.box(courtWid - 0.1, 0.01, 0.06), wsLineM, { x: wsx, y: wsgy + 0.065, z: lz, shadow: 'none', parent: W });
    const wsWard = makeWardrobe(r, { shirts: [0x7a5a4a, 0x4a7a9a], pants: [0x2a2a2a, 0x3a3a2a], shoes: [0x2a2018, 0x3a2a1e] });
    const wsA = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.2), wardrobe: wsWard }),
      shirt: 0x7a5a4a, hat: null, jacket: null, bag: null, backpack: null });
    const wsB = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.2), wardrobe: wsWard }),
      shirt: 0x4a7a9a, hat: 'beanie', hatColor: 0x3a3a3a, jacket: null, bag: null, backpack: null });
    W.add(wsA.group); W.add(wsB.group);
    const wsCueM = mat(0x5a3f28, { roughness: 0.9 });
    const makeWsCue = (rig) => { const piv = group(0, 0.02, 0.02, rig.hands[1]); piv.rotation.x = -1.05; piv.rotation.z = 0.08;
      mesh(G.cyl(0.016, 0.02, 1.3, 6), wsCueM, { y: 0.65, parent: piv });
      mesh(G.box(0.22, 0.06, 0.03), wsCueM, { y: 1.3, parent: piv }); };   // the flat pusher head at the far end
    makeWsCue(wsA); makeWsCue(wsB);
    const wsPuckM = mat(0x9a948a, { roughness: 0.5 });
    const wsPuck = mesh(G.cyl(0.14, 0.14, 0.03, 16), wsPuckM, { parent: W });
    const wsPlayers = [
      { rig: wsA, x: wsx, z: wsz - gap / 2, ry: 0 }, { rig: wsB, x: wsx, z: wsz + gap / 2, ry: PI } ].map((p) => {
      p.rig.group.position.set(p.x, wsgy, p.z); p.rig.group.rotation.y = p.ry;
      p.circle = game.physics.addCircle(p, p.x, p.z, 0.3); return p; });
    let wsHolder = 0, wsHoldT = r.range(0.9, 1.5), wsFlight = -1, wsDur = 1.2, wst = r() * 5;
    const wsFrom = V3(), wsTo = V3();
    const wsLines = ['Porch boards age into something smoother than a brand-new court ever manages.', 'Mind your claws, puss — stand clear, this one slides further than it looks.', 'Moss keeps creeping back into the lines. We just keep pushing it out before each game.'];
    let wsCryT = r.range(5, 10);
    U.push((dt) => {
      wst += dt;
      for (const p of wsPlayers) p.rig.animate(0, false, dt, wst);
      const h = wsPlayers[wsHolder], o = wsPlayers[1 - wsHolder];
      if (!h.rig.gesture) { const A = h.rig.arms[1]; A.sh.rotation.x = damp(A.sh.rotation.x, -0.55, 8, dt); A.el.rotation.x = damp(A.el.rotation.x, -0.5, 8, dt); }
      if (!o.rig.gesture) { const A = o.rig.arms[1]; A.sh.rotation.x = damp(A.sh.rotation.x, -0.55, 8, dt); A.el.rotation.x = damp(A.el.rotation.x, -0.5, 8, dt); }
      if (wsFlight < 0) {
        wsHoldT -= dt;
        wsPuck.position.set(h.x, wsgy + 0.075, h.z + (wsHolder ? -0.35 : 0.35));
        if (wsHoldT <= 0) { wsFlight = 0; wsFrom.copy(wsPuck.position); wsTo.set(wsx + r.range(-0.3, 0.3), wsgy + 0.075, o.z + (wsHolder ? 0.35 : -0.35)); wsDur = 1.2; h.rig.gesture = 'throw'; h.rig.gT = 0.22; }
        return;
      }
      wsFlight += dt; const u = min(1, wsFlight / wsDur);
      wsPuck.position.copy(wsFrom).lerp(wsTo, u); wsPuck.rotation.y += dt * 5;
      if (u >= 1) {
        wsFlight = -1; wsHolder = 1 - wsHolder; wsHoldT = r.range(1.0, 1.7); SFX.thunk();
        game.fx.emit(wsPuck.position.x, wsPuck.position.y + 0.02, wsPuck.position.z, { count: 4, color: 0x8a8478, speed: 0.3, up: 0.3, life: 0.4, gravity: 1.5, spread: 0.4 });
      }
      wsCryT -= dt; if (wsCryT <= 0) { wsCryT = r.range(9, 16); const c = game.cat.group.position; if (dist2(wsx, wsz, c.x, c.z) < 400) { game.toast('🥌 "' + r.pick(wsLines) + '"', 2400); SFX.talk(); } }
    });
    greetable(game, { rig: wsA }); greetable(game, { rig: wsB }); }

  // The Neighborhood, Victorian, Candy Land, Sunny Shore, Robot City and Frosty Peak all have a
  // take-one-leave-one swap box by now (rounds 1709-1714); this round brings the seventh and last to
  // Whisper Woods, trading woodland finds instead of books, candy, shells, spare parts or winter
  // trinkets. **A mossy swap box now sits nailed to its own weathered post out on the open forest
  // floor east of the glade** — a small shingled roof gone green at the ridge, over a dark plank
  // shelf holding six small finds: an acorn, a pinecone, a dropped feather, a smooth river stone, a
  // curl of birch bark and a sprig of fern. *"Take a find, leave a find — mind, the acorns go first
  // every autumn."* *"Puss, that's a swap box, not a scratching post."* *"Someone's left a feather in
  // place of a pinecone. Fair trade, if you ask me."*
  //
  // No new rig and no new controller — just `game.addInteractable`, the same trick every other
  // world's swap box already uses. The six finds are plain primitives (cones, spheres, a stretched
  // sphere and a short torus arc for the bark curl) built straight in place rather than a shared
  // helper, since nothing else in this wood needed a stacked-cone pinecone or a bark-curl geometry at
  // this scale — the same call every earlier swap box's own trinkets made. Built dead last of
  // everything this wood adds, right after the shuffleboard court above and right before
  // `spawnBySquirrel()`'s own call, so it draws nothing at all from this wood's own shared `r()`
  // sequence at build time — only `rnd.pick` on the three toast lines below, and only when the cat
  // actually reads the sign.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(6, 'from-hub')`, 3600 settling frames, then a 2 m grid of the open
  // forest floor from radius 15 to 90 — reaching past the radius (58) where `forestRegion()`'s own
  // procedural fill takes over, but that fill's own physics boxes are all built once at world-build
  // time regardless of visibility, same as every earlier probe in this file already found — swept
  // against every physics box in the knee-to-head band, every physics circle and every settled NPC,
  // then refined on a half-metre and a quarter-metre grid) found (63.5, 35) clearest of the balanced
  // candidates tried (the single clearest spots sat out past radius 85, further than this wood's own
  // swap box needed to reach): 14.73 m from the nearest box, circle or NPC at the settle snapshot, and
  // a further independent 4200-frame (70 s) re-check tracking the closest anyone ever wandered toward
  // that spot held it to no closer than 21.4 m throughout. Ground there (`ground0`) rolls gently
  // between 1.38 and 1.39 across the footprint, so the post sits at the terrain-aware `boxT`/
  // `game.physics.ground0()` helpers every other prop in this file already uses rather than a bare
  // y: 0.
  { const wbx = 63.5, wbz = 35, wbPostH = 1.0, wbWallH = 0.32, wbW = 0.36, wbD = 0.25;
    const wbRy = atan2(0 - wbx, 0 - wbz);
    const wbgy = P.ground0(wbx, wbz);
    const wbPostM = mat(0x5a4a38, { roughness: 0.9 }), wbRoofM = mat(0x4a5a3a, { roughness: 0.75 }),
      wbWallM = mat(0x4a3a28, { roughness: 0.85 }), wbShelfM = mat(0x2e2418, { roughness: 0.8 }), wbMossM = mat(0x3a5a2e, { roughness: 0.95 });
    const wbPost = group(wbx, wbgy, wbz, W); wbPost.rotation.y = wbRy;
    mesh(G.cyl(0.05, 0.06, wbPostH, 8), wbPostM, { y: wbPostH / 2, parent: wbPost });
    const wbBox = group(0, wbPostH, 0, wbPost);
    mesh(G.box(wbW - 0.02, 0.02, wbD - 0.02), wbShelfM, { y: 0.01, parent: wbBox });
    mesh(G.box(wbW - 0.02, wbWallH - 0.02, 0.02), wbWallM, { y: wbWallH / 2, z: -(wbD / 2 - 0.01), parent: wbBox });
    mesh(G.box(0.02, wbWallH - 0.02, wbD - 0.02), wbWallM, { x: -(wbW / 2 - 0.01), y: wbWallH / 2, parent: wbBox });
    mesh(G.box(0.02, wbWallH - 0.02, wbD - 0.02), wbWallM, { x: wbW / 2 - 0.01, y: wbWallH / 2, parent: wbBox });
    mesh(G.gable(wbD + 0.04, 0.15, wbW + 0.04), wbRoofM, { y: wbWallH + 0.04, ry: PI / 2, parent: wbBox });
    for (const ix of [-0.12, -0.02, 0.1]) mesh(G.sphere(r.range(0.015, 0.024), 7, 5), wbMossM, { x: ix, y: wbWallH + 0.01, z: -(wbD / 2 - 0.02), parent: wbBox });
    const nutM = mat(0x8a5a2e, { roughness: 0.4 }), capM2 = mat(0x4a3420, { roughness: 0.85 }), coneM2 = mat(0x6a4a2e, { roughness: 0.85 }),
      quillM = mat(0xcac2b2, { roughness: 0.5 }), stoneM = mat(0x8a8a86, { roughness: 0.3 }), barkM = mat(0xcfc0a0, { roughness: 0.6 }), fernM = mat(0x3a7a3e, { roughness: 0.7 });
    const makeFind = (kind) => { const g = group();
      if (kind === 0) { mesh(G.sphere(0.017, 10, 8), nutM, { y: -0.003, sy: 1.15, parent: g }); mesh(G.cone(0.019, 0.012, 8), capM2, { y: 0.016, parent: g }); }                 // acorn: nut + cap
      else if (kind === 1) { for (let i = 0; i < 4; i++) mesh(G.cone(0.02 - i * 0.0035, 0.013, 7), coneM2, { y: i * 0.011, rx: PI, parent: g }); }                              // pinecone: stacked tapering cones, point down
      else if (kind === 2) { mesh(G.cyl(0.0015, 0.0015, 0.05, 4), quillM, { rx: PI / 2, parent: g }); mesh(G.cone(0.014, 0.05, 4), quillM, { y: 0.01, rx: PI / 2, sz: 0.2, parent: g }); }  // feather: thin quill + flattened vane
      else if (kind === 3) { mesh(G.sphere(0.02, 10, 8), stoneM, { sy: 0.6, parent: g }); }                                                                                     // smooth stone: flattened sphere
      else if (kind === 4) { mesh(G.torus(0.018, 0.006, 6, 10, PI), barkM, { rx: PI / 2, parent: g }); }                                                                        // birch bark curl: half torus arc
      else { mesh(G.cyl(0.0015, 0.0015, 0.045, 4), fernM, { rx: PI / 2, parent: g }); for (let i = 0; i < 5; i++) { const s = (i - 2) * 0.008; mesh(G.cone(0.006, 0.014, 4), fernM, { x: s, z: 0.012, ry: s < 0 ? PI * 0.3 : -PI * 0.3, rx: PI / 2, parent: g }); } }  // fern sprig: stem with leaflets
      return g; };
    const wbFinds = [[0, -0.1], [1, -0.06], [2, -0.02], [3, 0.03], [4, 0.08], [5, 0.13]];
    for (const [kind, bx] of wbFinds) { const find = makeFind(kind); find.position.set(bx, 0.02, 0); find.rotation.y = r.range(0, TAU); wbBox.add(find); }
    boxT(game, wbx, wbz, 0.26, wbPostH + wbWallH, 0.2, { cam: false });
    const wbLines = ['🌲 "Take a find, leave a find — mind, the acorns go first every autumn."', '😼 "Puss, that\'s a swap box, not a scratching post."', '🍂 "Someone\'s left a feather in place of a pinecone. Fair trade, if you ask me."'];
    game.addInteractable({ obj: wbPost, radius: 1.8, label: () => 'Look at the swap box', onUse: () => { SFX.click(); game.toast(rnd.pick(wbLines), 3000); } });
  }

  // Whisper Woods is the seventh and last stop on the spoons player's own rollout (Neighborhood,
  // round 1717; Candy Land, round 1718; Robot City, round 1719; Victorian, round 1720; Sunny Shore,
  // round 1721; Frosty Peak, round 1722). **A woman now stands on the open forest floor east of the
  // glade, snapping a pair of spoons against her open palm**, the same bright two-beats-a-second
  // clack as all six earlier worlds. *"Learned it off my nan. Cheaper than a banjo and twice as
  // loud."* *"Mind your paws, puss — these pinch harder than they look."* *"Three spoons in the
  // drawer went missing teaching myself this. Worth every one."* Saying hello to her is the usual
  // kind of friend too, this wood's own count rising by one.
  //
  // No new controller: `Spoons` (55-npcs.js) already does the whole rig; this is just a fresh
  // `makeHuman`/`randomPerson()` wardrobe on it, the same shirt/pants pair as the other six stops
  // (0x4a8acb/0xcb6a4a, 0x3a2a2a/0x4a3a3a) — checked against every `shirt:`/`shirts:`/`pants:`
  // literal already in this wood's own build, no exact match.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(6, 'from-hub')`, 3600 settling frames, a ring sweep from radius
  // 20 to 58 — the radius where `forestRegion()`'s own procedural fill takes over — against
  // `game.zones.blocked()`, every physics box in the knee-to-head band and every physics circle,
  // refined on a half-metre grid, then an independent 8000-frame (133 s) tracked re-check of every
  // NPC's and the squirrel's own position) found (49.2, 34.2): 9.92 m clear of the nearest box,
  // circle or NPC at the settle snapshot, and nobody ever wandered closer than that across the whole
  // tracked window — well clear of the swap box at (63.5, 35), 14.3 m off, and the shuffleboard
  // court at (-58, 48), far across the glade. Ground there (`ground0`) sits at 1.10, so she stands
  // on the same terrain-aware footing every other prop in this file uses rather than a bare y: 0.
  //
  // Built dead last of everything this wood adds, right after the swap box above and right before
  // `spawnBySquirrel()`'s own call, for the usual reason: `makeHuman()`/`randomPerson()` both draw
  // off this wood's own shared `r()` sequence unconditionally, and a fresh rig built any earlier
  // would have shifted every random pick already placed above it. No visual check was possible in
  // this environment (no browser, no Playwright), so whether the spoons read clearly against this
  // wood's own forest floor is unverified — the usual caveat every round like this carries. That
  // closes out the spoons player's own seven-world rollout.
  { const spx = 49.2, spz = 34.2, spry = atan2(0 - spx, 0 - spz);
    const spoonsWard = makeWardrobe(r, { shirts: [0x4a8acb, 0xcb6a4a], pants: [0x3a2a2a, 0x4a3a3a] });
    const spoonsPlayer = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.3), wardrobe: spoonsWard }),
      hat: null, scarf: null, jacket: null, coat: false, bag: null, backpack: null, glasses: false }); W.add(spoonsPlayer.group);
    const spoonsLines = ['Learned it off my nan. Cheaper than a banjo and twice as loud.', "Mind your paws, puss — these pinch harder than they look.", 'Three spoons in the drawer went missing teaching myself this. Worth every one.'];
    game.npcs.push(new Spoons(game, spoonsPlayer, { x: spx, z: spz, ry: spry, t0: r() * 10, cries: spoonsLines, cryT0: r.range(9, 16) })); }

  // A new face in Whisper Woods' own roster: fallen leaves gather thickest on the forest floor west of
  // the glade, and nobody had ever done anything about them until now. **A woman rakes a drift of
  // fallen leaves into a loose pile, a few more skittering up and tumbling back with every stroke.**
  // *"Sweep it all into one pile and the wind just spreads it out again by morning. Still, it's
  // something to do with my hands."* Saying hello to her is a new friend, same as everyone else here.
  //
  // New `Raker` controller (55-npcs.js, right after `Chopper`): the same `rig.gesture = 'chop'` swing
  // idiom `Chopper` and `Mechanic` both already use for a two-handed downward stroke, repurposed here
  // for a rake instead of an axe or a wrench — a rake head (crossbar + seven tines) is built onto
  // `rig.hands[0]` the same way `Mechanic` parents its wrench, so no new animation state was needed.
  // Each stroke emits a handful of leaf-coloured particles and a short noise burst (`SFX.noise`
  // called directly, the same one-off-sound idiom this file's own tidepool and lamplighter already
  // use) rather than adding an eighth hand-rolled SFX method. The pile ahead of her is three
  // overlapping flattened spheres in the same three leaf colours, built once and left static — it does
  // not grow with each stroke, the one simplification made on purpose, since an actually-accumulating
  // pile would need its own geometry rebuild every stroke for no real gameplay payoff.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(6, 'from-hub')`, 3600 settling frames, a ring sweep from radius 20
  // to 50 against `game.zones.blocked()` and every physics box and circle, capped at 12 m and refined
  // on a half-metre grid, then an independent 8000-frame (133 s) tracked re-check of every NPC's own
  // position) found (-12.24, 34.14): at least 12 m clear of the nearest box or circle (the search cap
  // itself, so the true margin is wider still) at the settle snapshot, and the nearest NPC — a still,
  // non-wandering one — never closer than 4.02 m across the whole tracked window. That sits comfortably
  // inside the radius (58) where `forestRegion()`'s own procedural fill takes over, and 55 m from the
  // spoons player above at (49.2, 34.2). Ground there (`ground0`) sits at 1.31, so she stands on the
  // same terrain-aware footing every other prop in this file uses rather than a bare y: 0.
  //
  // Wardrobe (shirt 0xa0522d, pants 0x44391f) checked against every `shirt:`/`shirts:`/`pants:` literal
  // already in this wood's own build — no exact match. Built dead last of everything this wood adds,
  // right after the spoons player above and right before `spawnBySquirrel()`'s own call, the usual
  // reason: `makeHuman()`/`randomPerson()` both draw off this wood's own shared `r()` sequence
  // unconditionally, and a fresh rig built any earlier would have shifted every random pick already
  // placed above it. No visual check was possible in this environment (no browser, no Playwright), so
  // whether the rake and the pile read clearly against this wood's own forest floor is unverified — the
  // usual caveat every round like this carries.
  { const rkx = -12.24, rkz = 34.14;
    const pileX = rkx + 0.75, pileZ = rkz - 0.35;
    const pile = group(pileX, P.ground0(pileX, pileZ), pileZ, W);
    const pileCols = [0xc9742e, 0xd9a23a, 0x8a5a2e];
    for (let i = 0; i < 3; i++) { const col = pileCols[i % pileCols.length], s = 0.26 - i * 0.04;
      mesh(G.sphere(s, 10, 8), mat(col, { roughness: 0.9 }), { x: (i - 1) * 0.1, y: s * 0.4, z: (i - 1) * 0.06, sy: 0.4, shadow: 'both', parent: pile }); }
    const rkry = atan2(pileX - rkx, pileZ - rkz);
    const rakerWard = makeWardrobe(r, { shirts: [0xa0522d], pants: [0x44391f] });
    const raker = makeHuman({ ...randomPerson(r, { female: true, child: false, elder: r.chance(0.3), wardrobe: rakerWard }),
      hat: null, scarf: null, jacket: null, coat: false, bag: null, backpack: null, glasses: false }); W.add(raker.group);
    const rakerLines = ["Sweep it all into one pile and the wind just spreads it out again by morning. Still, it's something to do with my hands.", 'Mind the pile, puss — that took me the best part of an hour.', 'Every leaf on this path was green a month ago. Funny how that goes.'];
    game.npcs.push(new Raker(game, raker, { x: rkx, z: rkz, ry: rkry, cries: rakerLines })); }

  // Four worlds have their own hen coop by now — the Neighborhood (round 1725), Victorian (1729),
  // Robot City (1732) and Candy Land (1733) — and the last entry flagged the three terrain worlds,
  // Sunny Shore, Frosty Peak and Whisper Woods, as still owing theirs. This wood gets the first of the
  // three. **A small weathered hen coop now stands tucked against the tree line south of the glade, a
  // moss-green shingled roof over dark plank walls, a short plank ramp leading up to its round
  // doorway, two hens pecking the leaf litter around it.** *"Clucks once, head cocked, then goes
  // straight back to pecking."* *"Not a bird that's ever been impressed by a cat."* *"Lays an egg most
  // mornings, tucked under the moss. Today's isn't one of them."* Saying hello to either hen is the
  // usual kind of friend too, this wood's own count rising by two.
  //
  // Reuses `makeHen()` (56-npcs-wild.js) unchanged and the same coop geometry the other four worlds'
  // own builds already lay out, reskinned for the forest floor: dark weathered-plank walls and a
  // moss-green shingled roof (the same `0x4a3a28`/`0x4a5a3a` pair this wood's own swap box already
  // wears) instead of painted wood, with two small moss tufts (`0x3a5a2e`, the swap box's own moss
  // colour) along the roof ridge instead of a bare apex. Both hens peck off the world clock alone
  // (`rig.animate(0, false, dt, t)` inside a plain `U.push`, phases 0 and 3.3 so they don't peck in
  // lockstep) rather than wandering, the same zero-`rnd()`-draw choice every earlier coop settled on —
  // this wood's own build draws from the shared `r()` freely elsewhere, so the original risk doesn't
  // actually apply here either, but the clock-driven peck is simplest regardless.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(6, 'from-hub')`, 3600 settling frames, a 2 m grid sweep of the
  // whole hand-built floor, then a finer 1 m ring sweep from radius 40 to 55 — short of the 58 where
  // `forestRegion()`'s own procedural fill takes over — against `game.zones.blocked()` and every
  // physics box and circle in the knee-to-head band, refined on a half-metre grid, then an independent
  // 8000-frame (133 s) tracked re-check of every NPC's own position) found (-11, -54): 7.25 m clear of
  // the nearest box, circle or settled NPC at the snapshot, radius 55.1 from the glade's own origin.
  // The closest anyone ever wandered across the whole tracked window was 4.25 m (a `Wanderer` passing
  // on its own patrol loop near (-19, -53.5)) — tighter than most of this file's own margins, but
  // still comfortably outside the coop's own footprint (0.55 x 0.42 m) and either hen's 2 m greet
  // radius. Ground there (`ground0`) sits at 0.785, so the coop stands on the same terrain-aware
  // footing every other prop in this file uses rather than a bare y: 0.
  //
  // Built dead last of everything this wood adds, right after the leaf raker above and right before
  // `spawnBySquirrel()`'s own call, keeping to this file's own convention of finishing with the
  // newest addition — nothing here draws from this wood's own shared `r()` sequence unconditionally at
  // build time (`makeHen()` takes fixed colours, same as the other four coops), so there was nothing
  // to protect by going last. No visual check was possible in this environment (no browser, no
  // Playwright), so whether the coop and its mossy roof actually read clearly against this wood's own
  // forest floor is unverified — the usual caveat every round like this carries. Sunny Shore and
  // Frosty Peak still owe their own hen coop.
  {
    const hcx = -11, hcz = -54, hcgy = P.ground0(hcx, hcz), hcry = atan2(-hcx, -hcz);
    const wallM = mat(0x4a3a28, { roughness: 0.85 }), roofM = mat(0x4a5a3a, { roughness: 0.78 }), darkM = mat(0x241a14, { roughness: 0.9 }), rampM = mat(0x5a4a38, { roughness: 0.9 }), mossM = mat(0x3a5a2e, { roughness: 0.95 });
    const coop = group(hcx, hcgy, hcz, W); coop.rotation.y = hcry;
    const wallH = 0.42, cw = 0.55, cd = 0.42;
    mesh(G.box(cw, wallH, cd), wallM, { y: wallH / 2, parent: coop });
    mesh(G.gable(cd + 0.04, 0.16, cw + 0.04), roofM, { y: wallH + 0.05, ry: PI / 2, parent: coop });
    mesh(G.cyl(0.07, 0.07, 0.03, 10), darkM, { y: 0.1, z: cd / 2 + 0.012, rx: PI / 2, shadow: 'none', parent: coop });
    for (const mx of [-0.14, 0.14]) mesh(G.sphere(r.range(0.02, 0.028), 7, 5), mossM, { x: mx, y: wallH + 0.09, parent: coop });
    const ramp = group(0, 0.05, cd / 2 + 0.17, coop); ramp.rotation.x = -0.5;
    mesh(G.box(0.16, 0.012, 0.3), rampM, { parent: ramp });
    boxT(game, hcx, hcz, cw / 2, wallH, cd / 2, { cam: false });
    const coopLines = ['🐔 "Clucks once, head cocked, then goes straight back to pecking."', '🐔 "Not a bird that\'s ever been impressed by a cat."', '🥚 "Lays an egg most mornings, tucked under the moss. Today\'s isn\'t one of them."'];
    game.addInteractable({ obj: coop, radius: 2.2, label: () => 'Look at the hen coop', onUse: () => { SFX.click(); game.toast(rnd.pick(coopLines), 3000); } });

    const henA = makeHen({ body: 0xf0e8d6, wing: 0xd6c49c }); W.add(henA.group);
    henA.group.position.set(hcx + 0.85, hcgy, hcz + 0.6); henA.group.rotation.y = 1.1;
    U.push((dt, t) => henA.animate(0, false, dt, t));
    const woodsHenAId = game.namedFriend('hen-a');
    game.addInteractable({ obj: henA.group, radius: 2.0, label: () => 'Say hello to the hen', onUse: () => { game.befriend(woodsHenAId); SFX.peck(); game.hearts(henA.group.position.x, 0.2, henA.group.position.z, 3); game.toast('🐔 *clucks once, head cocked, then goes straight back to pecking*'); } });

    const henB = makeHen({ body: 0xcf8a4a, wing: 0xa8632a }); W.add(henB.group);
    henB.group.position.set(hcx - 0.7, hcgy, hcz - 0.55); henB.group.rotation.y = -2.0;
    U.push((dt, t) => henB.animate(0, false, dt, t + 3.3));
    const woodsHenBId = game.namedFriend('hen-b');
    game.addInteractable({ obj: henB.group, radius: 2.0, label: () => 'Say hello to the hen', onUse: () => { game.befriend(woodsHenBId); SFX.peck(); game.hearts(henB.group.position.x, 0.2, henB.group.position.z, 3); game.toast('🐔 *clucks indignantly and scuttles off a few steps*'); } });
  }

  // Sunny Shore's crab colony (round 1737) and Robot City's scrap-bugs (round 1738) have both had a
  // race of their own; this wood's lone fern-patch snail (built long before either) never got any
  // company, let alone a contest — and a snail race is the one race that can't possibly be about
  // speed. **Two more snails now race flat-out (for a snail) down a short marked lane on open forest
  // floor east of the fairy ring, turning at a post and holding until the next heat, while a boy
  // commentates as if it's a photo finish.** *"And... they're moving! Definitely moving!"* *"Could be
  // another twenty minutes before we know who's ahead."* *"Mind your paws, puss — give them the lane,
  // they've earned it."* Saying hello to him is the usual kind of friend; the two racers don't count,
  // same gap the fern-patch snail and every other ambient critter in this file already has.
  //
  // No new rig or controller: both racers are a plain `makeSnail()` (56-npcs-wild.js, the same rig the
  // fern-patch snail already uses), driven by `Patroller` (55-npcs.js) exactly the way the crab and
  // scrap-bug races use it — walk to one end, turn, pause, walk back — just with `speed` turned down
  // instead of up. `Patroller` calls `greetable()` on construction, but `makeSnail()`'s rig carries
  // none of `.look`/`.robot`/`.cookie`, so it quietly no-ops. The two posts (a bark-brown stake with a
  // small leaf-green pennant at the start, a red one at the finish, both swaying on the world clock `t`
  // alone) are new, undecorated, adapted from the beach race's own driftwood posts for this wood's
  // palette.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(6, 'from-hub')`, 3600 settling frames, a 2 m grid sweep of the
  // whole wood east of the fairy ring against every physics box, refined to collecting every NPC's own
  // position every other frame over a further 4000-frame tracked window, then scored against that
  // whole sampled cloud) found the courier's own 8x8 patrol loop (built above, centred (6, -31))
  // filled the first spot this round tried; a clearing further east at (40-46, 9-12.4) came back the
  // best open ground in the whole wood — every hand-placed point held at least 6.6 m from the nearest
  // sampled NPC position across the tracked window and 7+ m from the nearest static box — radius 41-48
  // from the hollow oak, comfortably short of the 58 where `forestRegion()`'s own procedural fill takes
  // over. Ground across the whole clearing sits a flat 1.21-1.29 m, smooth enough for `placeT`/`boxT`
  // and `Patroller`'s own `ground0()` call to handle without any extra levelling.
  //
  // Built dead last of everything this wood adds, right after the hen coop above: `makeHuman()` and
  // `randomPerson()` both draw off this wood's own shared `r()` sequence unconditionally, and anything
  // built earlier would have had its own timing-sensitive pick shifted by it.
  { const laneAz = 11.6, laneBz = 12.4, laneX0 = 40, laneX1 = 46, kidX = 43, kidZ = 9;
    const postM = mat(0x5a4328, { roughness: 0.88 }), startFlagM = mat(0x3a6a3a, { roughness: 0.75 }), finishFlagM = mat(0xb5342e, { roughness: 0.75 });
    const makeRaceFlag = (flagM) => {
      const g = new THREE.Group();
      mesh(G.cyl(0.026, 0.032, 0.46, 6), postM, { y: 0.23, parent: g });
      const flag = group(0, 0.4, 0, g);
      mesh(G.box(0.15, 0.09, 0.012), flagM, { x: 0.08, shadow: 'none', parent: flag });
      g.userData.update = (dt, t) => { flag.rotation.y = 0.5 + sin(t * 2.2) * 0.2; };
      return g;
    };
    placeT(game, U, makeRaceFlag(startFlagM), laneX0 - 0.7, 12, 0); boxT(game, laneX0 - 0.7, 12, 0.12, 0.46, 0.12, { cam: false });
    placeT(game, U, makeRaceFlag(finishFlagM), laneX1 + 0.7, 12, 0); boxT(game, laneX1 + 0.7, 12, 0.12, 0.46, 0.12, { cam: false });

    const raceWard = makeWardrobe(r, { shirts: [0x8a5a3a, 0x5a7a4a] });
    const raceKid = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, elder: false, wardrobe: raceWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false }); W.add(raceKid.group);
    const raceLines = ["And... they're moving! Definitely moving!", 'Could be another twenty minutes before we know who\'s ahead.', "Mind your paws, puss — give them the lane, they've earned it."];
    game.npcs.push(new Charger(game, raceKid, { x: kidX, z: kidZ, ry: atan2(0, (laneAz + laneBz) / 2 - kidZ), cries: raceLines, cryIcon: '🐌' }));

    const racerA = makeSnail(0xd9742e); W.add(racerA.group);
    const racerB = makeSnail(0x5a8a6a); W.add(racerB.group);
    game.npcs.push(new Patroller(game, racerA, { points: [[laneX0, laneAz], [laneX1, laneAz]], speed: 0.16, pause: [0.5, 1.2], r: 0.12, height: 0.3 }));
    game.npcs.push(new Patroller(game, racerB, { points: [[laneX0, laneBz], [laneX1, laneBz]], speed: 0.14, pause: [0.4, 1.3], r: 0.12, height: 0.3 })); }

  // Robot City, Victorian, the Neighborhood, Candy Land, Sunny Shore and Frosty Peak all have a kid
  // winding up a little tin `WindupRobot` (55-npcs.js) by now; Whisper Woods was the one world still
  // missing its own copy. **A boy sits cross-legged on open forest floor east of the hollow oak,
  // winding the key on a little tin robot and letting it march six stiff clockwork steps before it
  // keels onto its nose, waiting to be wound again.** *"Found it half-buried under the roots — older
  // than me, Mum says."* *"Mind your paws, puss — the key sticks something fierce once the damp gets
  // into it."* *"Six steps then flat on its face, same as always. The fairies never seem to mind the
  // racket."* Painted amber-bronze (0x9a6a2e), distinct from every other world's own copy
  // (scrap-red default, burnt-orange, gold, blue, teal, mossy green). Shirt colour 0xc9823a checked
  // against every `shirt:`/`shirts:` literal this wood already draws from, above — no clash.
  //
  // Same `WindupRobot` controller (55-npcs.js) every other copy already uses, no new mechanism;
  // `t0`/`windT0` both seeded from this wood's own `r()`, so construction touches the shared `rnd()`
  // not at all — and, the same reason every other copy of this toy skips it, no `cries` handed to the
  // controller itself, since its own cry-reset timer still draws off the shared `rnd()` on every reset
  // during play; the toast instead runs off a local `U.push` timer keyed to this wood's own `r()`.
  //
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses: `game.start('new')`,
  // `game.load(6, 'from-hub')`, 3600 settling frames, then an 8000-frame tracked window sampling every
  // NPC's own position every quarter second) swept a 2 m grid from radius 10 to 55 — short of the 58
  // where `forestRegion()`'s own procedural fill takes over — against `game.zones.blocked()` and every
  // physics box and circle, then checked 16 headings at each of the best candidates along the toy's
  // own 1.6 m march against both the static obstacles and every sampled NPC position. (38, 32) came
  // back best: 4.87 m clear at the tightest point along the whole march, radius 49.7 from the hollow
  // oak, facing 3π/8 to run along the flattest line through that patch — ground rises only 0.042 m
  // across the toy's own march (`ground0` 0.556 to 0.598). No visual check was possible in this
  // environment (no browser, no Playwright), so whether a tin toy on bare forest floor reads clearly
  // out here is unverified — the usual caveat every round like this carries, but every one of the
  // seven worlds now has its own copy of this toy.
  { const wrWx = 38, wrWz = 32, wrWry = 3 * PI / 8;
    const wrWKid = makeHuman({ ...randomPerson(r, { female: false, child: true }), shirt: 0xc9823a, pants: 0x3a4a3a, shoes: 0x3a2a1e, hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false }); W.add(wrWKid.group);
    game.npcs.push(new WindupRobot(game, wrWKid, { x: wrWx, z: wrWz, ry: wrWry, hue: 0x9a6a2e, t0: r() * 10, windT0: r.range(0.6, 1.1) }));
    const wrWLines = ['Found it half-buried under the roots — older than me, Mum says.', 'Mind your paws, puss — the key sticks something fierce once the damp gets into it.', 'Six steps then flat on its face, same as always. The fairies never seem to mind the racket.'];
    let wrWCryT = r.range(9, 16);
    U.push((dt) => { wrWCryT -= dt; if (wrWCryT <= 0) { wrWCryT = r.range(9, 16); const c = game.cat.group.position; if (dist2(wrWx, wrWz, c.x, c.z) < 400) { game.toast('🤖 "' + r.pick(wrWLines) + '"', 2400); SFX.talk(); } } }); }

  // A keyword sweep for a slingshot, a catapult or anything flicked at a target came back with zero
  // hits across all 23 modules — the same clean gap the hacky-sacker and footbag series (round 1550)
  // found in this same open floor plan, and nobody had ever built one anywhere in the game. **A boy
  // now stands on a quiet stretch of forest floor well south of the race track above, taking aim with
  // a slingshot at a pinecone balanced on a stump a short way off** — a careful pause to nock it, a
  // half-second pull back on the elastic, then the release: the pebble arcs over, the pinecone tips
  // off the stump and lies there a moment, then pops back upright for another shot. *"Third one's
  // always the one that lands."* *"Mind your tail, puss — the elastic stings worse than it looks."*
  // *"Gran says a slingshot's for stumps, not squirrels. I only ever aim at the one on the log."*
  // Saying hello to him is the usual kind of friend too.
  //
  // New controller `Slinger` (55-npcs.js): the fork is parented straight to the kid's own off hand, so
  // it tracks the arm for free; the elastic is one stretched cylinder from the fork's own tip to
  // wherever the pebble currently sits — the same trick a kite's own line and a sled's own tow-rope
  // already use elsewhere in this file. No projectile ever actually leaves a hand bone's own tracked
  // position, the same cheat the solo basketball shooter's own arc already relies on, and no physics
  // box of its own: the stump is small, static scenery, the same footing as every other handheld-sized
  // prop in this file. The pinecone itself reuses `makePinecone()` (62-props-nature.js) with its own
  // tipped-on-its-side rotation undone, so it stands upright on the stump instead of lying fallen.
  //
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses: `game.start('new')`,
  // `game.load(6, 'from-hub')`, 3600 settling frames) checked eight candidate clearings against every
  // physics box in the knee-to-head band and every NPC's own settled position; (25, -8) came back
  // clearest — 3.54 m from the nearest box, 3.00 m from the nearest wandering soul, radius 26.2 from
  // the hollow oak, well short of the 58 where `forestRegion()`'s own procedural fill takes over. A
  // 16-heading sweep of the stump's own 1.3 m placement out from that spot found 3.93 rad flattest —
  // ground rising only 0.063 m across the whole gap (`ground0` 1.135 to 1.072) — and clearest both
  // ways, 4.42 m from the nearest box and 4.03 m from the nearest NPC at the stump's own end.
  //
  // Built dead last of everything this wood adds, right after the wind-up robot kid above and right
  // before `spawnBySquirrel()`'s own call, for the usual reason: `makeHuman()`/`randomPerson()` both
  // draw off this wood's own shared `r()` sequence unconditionally, and a fresh rig built any earlier
  // would have shifted every random pick already placed above it. No `cries` seed or `t0` left to the
  // shared global `rnd()` sequence either: both draw from this wood's own `r()` instead, so this round
  // adds nothing to that shared sequence's own draw count. Shirt colour 0x4a6a8a and pants 0x3a3a2e
  // checked against every `shirt:`/`shirts:`/`pants:` literal this wood already draws from, above — no
  // exact clash. No visual check was possible in this environment (no browser, no Playwright), so
  // whether the slingshot, the elastic or the toppling pinecone actually read clearly out here is
  // unverified — the usual caveat every round like this carries.
  { const slx = 25, slz = -8, slry = 3.93;
    const slWard = makeWardrobe(r, { shirts: [0x4a6a8a], pants: [0x3a3a2e] });
    const slKid = makeHuman({ ...randomPerson(r, { female: false, child: true, wardrobe: slWard }), hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false }); W.add(slKid.group);
    const slLines = ["Third one's always the one that lands.", 'Mind your tail, puss — the elastic stings worse than it looks.', "Gran says a slingshot's for stumps, not squirrels. I only ever aim at the one on the log."];
    game.npcs.push(new Slinger(game, slKid, { x: slx, z: slz, ry: slry, cries: slLines, t0: r() * 10, timer0: r.range(0.8, 1.3) })); }

  // a keyword sweep across every module for an instrument not yet in this game at all — after the
  // fiddle, the harmonica, the accordion, the banjo, the tambourine, the recorder, the spoons and the
  // hurdy-gurdy, surely something's left — turned up exactly one clean hit: nobody had ever built a
  // kazoo. **A busker now stands on a quiet stretch of forest floor well west of the race track,
  // humming a tune into a small brass kazoo held up to the lips with one hand** — the free hand hangs
  // loose at the side, the head ticks with the same tiny fast wobble as the horn itself, the whole
  // thing reading as a buzz rather than a clean held note. *"Everyone always laughs at the kazoo.
  // That's rather the point."* *"It's just humming, really — the horn only makes it louder."* *"Three
  // notes and a lot of nerve. That's the whole trick."* Saying hello to her is the usual kind of
  // friend too.
  //
  // New controller `Kazoo` (55-npcs.js), built on the same recipe as `Recorder` right above it in that
  // file: the horn is parented straight to the busker's own off hand, so it tracks the arm for free,
  // and the bell's thin lip is kept out of the ink pass with `noInk()`, the same call the recorder's
  // own finger-holes already need at that thickness. No physics box of its own beyond the usual
  // `addCircle` every solo busker in this file carries.
  //
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses: `game.start('new')`,
  // `game.load(6, 'from-hub')`, 3600 settling frames) checked ten candidate clearings against every
  // physics box in the knee-to-head band, every settled NPC and every `game.zones` rectangle; (-22,
  // -18) came back clearest of the set tried — 4.95 m from the nearest box, 4.12 m from the nearest
  // other soul, radius 28.4 from the hollow oak, well short of the 58 where `forestRegion()`'s own
  // procedural fill takes over. A 16-heading sweep of that same spot found the ground itself nearly
  // flat in every direction (0.009 m of rise at the flattest heading tried), so the busker just faces
  // back toward the hollow oak portal at the clearing's centre.
  //
  // Built dead last of everything this wood adds, right after the slingshot kid above and right
  // before `spawnBySquirrel()`'s own call, for the usual reason: `makeHuman()`/`randomPerson()` both
  // draw off this wood's own shared `r()` sequence unconditionally, and a fresh rig built any earlier
  // would have shifted every random pick already placed above it. No `cries` seed or `t0` left to the
  // shared global `rnd()` sequence either: both draw from this wood's own `r()` instead, so this round
  // adds nothing to that shared sequence's own draw count. Shirt colour 0x7a6a3a and pants 0x2e2a24
  // checked against every `shirt:`/`shirts:`/`pants:` literal this wood already draws from, above — no
  // exact clash. No visual check was possible in this environment (no browser, no Playwright), so
  // whether the kazoo, the bell or the head-wobble actually read clearly out here is unverified — the
  // usual caveat every round like this carries.
  { const kzx = -22, kzz = -18, kzry = atan2(0 - kzx, 0 - kzz);
    const kzWard = makeWardrobe(r, { shirts: [0x7a6a3a], pants: [0x2e2a24] });
    const kzBusker = makeHuman({ ...randomPerson(r, { female: true, child: false, elder: r.chance(0.2), wardrobe: kzWard }), hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false }); W.add(kzBusker.group);
    const kzLines = ["Everyone always laughs at the kazoo. That's rather the point.", "It's just humming, really — the horn only makes it louder.", "Three notes and a lot of nerve. That's the whole trick."];
    game.npcs.push(new Kazoo(game, kzBusker, { x: kzx, z: kzz, ry: kzry, cries: kzLines, t0: r() * 10, cryT0: r.range(9, 16) })); }

  // `Kneeler`'s own tiddlywinks (55-npcs.js, debuted in the Neighborhood round 1852) has by now gone
  // round the Neighborhood, Victorian, Candy Land, Robot City, Sunny Shore and Frosty Peak — Whisper
  // Woods is the seventh and last stop. **A child now kneels on the open forest floor well west of the
  // fairy ring, a little pot sunk into the leaf litter in front of them, a scatter of coloured winks
  // round it and one tipped up mid-flick just above the rim.** *"Tin's older than the treehouse — found
  // it under a root, lid and all."* *"Mind your paws, puss — knock the pot and I'm hunting winks
  // through the leaf litter till dusk."* *"Every world's got this game by now. We just had it longest."*
  // Saying hello to them is the usual kind of friend too. Every world now has its own game of
  // tiddlywinks.
  //
  // No new controller or mesh class: the same plain-cylinder pot and tiny flattened-cylinder winks
  // every earlier stop on this rollout already uses, and — like the terrain-world versions on Sunny
  // Shore and Frosty Peak — each one takes its height from `P.ground0()` rather than a flat `y`, since
  // the forest floor isn't flat here either. `Kneeler`'s own constructor already asks
  // `game.physics.ground0()` for the rig's own height regardless of world, adds its own physics circle
  // (r=0.35) and calls `greetable()` itself, so nothing extra was needed to make them a friend. The kid
  // reuses the plain `randomPerson(r, { female, child: true })` call with hat/scarf/jacket/bag/backpack/
  // glasses stripped, the same bare-headed build every other kneeling-game kid in this wood (the
  // scooter kid, the marble-ring kid, the jacks kid, the hopscotch chalker) already uses — no dedicated
  // wardrobe override, matching this wood's own convention rather than the explicit shirt colour the
  // beach and mountain versions picked.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(6, 'from-hub')`, 3600 settling frames so the whole cast — deer,
  // foxes, hares, fairies, butterflies, frogs, the woodcutter, the forager, the painter, the whittler,
  // the knitter, the whole Kneeler-game lineup above and every other wanderer — had all settled, then a
  // 2 m grid sweep of the open forest floor (radius 10-54, short of the radius (58) where
  // `forestRegion()`'s own procedural fill takes over) against the knee-to-head band of every physics
  // box and every circle, refined to a half-metre grid, then an independent 8000-frame tracked re-check
  // against every wandering soul's own position) found (-37, 32.5) clearest among the spots that stayed
  // safe throughout: 5.59 m from the nearest box or circle at the settle snapshot, never closer than
  // 6.02 m to any wandering soul across the whole tracked window, at radius 49.25 from the origin — well
  // short of the 58 where the procedural fill starts. Ground there (`ground0` ~1.03) rises and falls
  // under 0.12 m across the pot's own small footprint on a 16-heading sweep, so no terrain work beyond
  // the per-point `ground0()` calls was needed. Facing back toward the hollow oak at the origin
  // (`atan2(-x, -z)`, the same convention this wood's own kazoo busker above already uses), with the pot
  // set down 0.4 m in front of her on that same line; the scattered winks themselves stay in plain
  // world-space offsets around the kid's own position, unrotated, the same convention every earlier
  // stop on this rollout uses regardless of facing (Robot City's own version already does this despite
  // facing a non-zero angle too).
  //
  // `node dimension-cat/test/run.mjs` ran clean: exit 0, every check `ok`, 0 console warnings, no
  // `FAIL` anywhere. No visual check was possible in this environment (no browser, no Playwright), so
  // whether the pot and scattered winks read clearly against this forest floor's leaf litter is
  // unverified — the usual caveat every round like this carries. Built dead last of everything this
  // wood adds, right after the kazoo busker above and right before `spawnBySquirrel()`'s own call, for
  // the usual reason: `makeHuman()`/`randomPerson()` both draw off this wood's own shared `r()`
  // sequence unconditionally, and a fresh rig built any earlier would have shifted every random pick
  // already placed above it.
  { const twx = -37, twz = 32.5, twry = atan2(-twx, -twz), twpx = twx + 0.4 * sin(twry), twpz = twz + 0.4 * cos(twry);
    const twG = P.ground0(twpx, twpz);
    const potM = mat(0x8a5a3a, { roughness: 0.9 });
    mesh(G.cyl(0.1, 0.12, 0.1, 14), potM, { x: twpx, y: twG + 0.05, z: twpz, shadow: 'both', parent: W });
    mesh(G.cyl(0.085, 0.085, 0.01, 14), mat(0x2a1a10, { roughness: 1 }), { x: twpx, y: twG + 0.1, z: twpz, shadow: 'none', parent: W });   // the dark well inside the rim
    const winkColors = [0xd62839, 0x2f6fd6, 0xffd54a, 0x2e9e6e, 0x8a3a8a];
    const winkPos = [[-0.35, 0.2], [0.3, -0.25], [-0.15, -0.35], [0.4, 0.1], [-0.3, -0.05]];
    for (let i = 0; i < winkPos.length; i++) { const [dx, dz] = winkPos[i]; mesh(G.cyl(0.045, 0.045, 0.012, 14), mat(winkColors[i], { roughness: 0.4 }), { x: twx + dx, y: P.ground0(twx + dx, twz + dz) + 0.012, z: twz + dz, shadow: 'none', parent: W }); }
    mesh(G.cyl(0.045, 0.045, 0.012, 14), mat(0xd62839, { roughness: 0.4 }), { x: twpx, y: twG + 0.22, z: twpz - 0.08, rx: 0.4, shadow: 'none', parent: W });   // the sixth wink, tipped up mid-flick just above the rim
    const twKid = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true }), hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(twKid.group);
    game.npcs.push(new Kneeler(game, twKid, { x: twx, z: twz, ry: twry,
      cries: ["Tin's older than the treehouse — found it under a root, lid and all.", "Mind your paws, puss — knock the pot and I'm hunting winks through the leaf litter till dusk.", "Every world's got this game by now. We just had it longest."] })); }

  // Pick-up sticks (spillikins) comes to Whisper Woods — the sixth and last rollout stop for the
  // Neighborhood's own vignette (debuted round 1857, since rolled out to Victorian, Candy Land, Robot
  // City, Sunny Shore and Frosty Peak). This closes the series: every world now has its own game of
  // spillikins, the same way the tiddlywinks rollout above closed out two rounds earlier. No new
  // controller or mesh class: the same plain thin cylinders and the same `Kneeler` stance every earlier
  // stop uses, and — like the terrain-world versions on Sunny Shore and Frosty Peak — the sticks and
  // the lifted stick each take their height from `P.ground0()` rather than a flat `y`, since this
  // corner of the forest floor isn't flat either. The kid reuses the plain `randomPerson(r, { female,
  // child: true })` call with hat/scarf/jacket/bag/backpack/glasses stripped — this wood's own bare-
  // headed convention for every kneeling-game kid (the tiddlywinks girl above, the scooter kid, the
  // marble-ring kid, the jacks kid, the hopscotch chalker), rather than the explicit shirt colour the
  // beach and mountain versions picked.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.travel(6, 'from-hub')`, 3600 settling frames so the whole cast had settled, then a 2 m grid
  // sweep of the open forest floor (radius 10-54, short of the radius (58) where `forestRegion()`'s own
  // procedural fill takes over) against `game.zones.blocked()` and the knee-to-head band of every
  // physics box and every circle, refined to a half-metre grid, then an independent 8000-frame tracked
  // re-check against every settled NPC's own position) found (4, -53) clearest: 6.05 m from the nearest
  // box or circle at the settle snapshot, never closer than 6.40 m to any wandering soul across the
  // whole tracked window, at radius 53.2 from the origin — right at the edge of the hand-built core but
  // still short of the 58 where the procedural fill starts. Ground there (`ground0` ~1.108) rises and
  // falls about 1.3 cm across the pile's own small footprint on a 16-heading sweep, so no terrain work
  // beyond the per-point `ground0()` calls was needed. Facing back toward the hollow oak at the origin
  // (`atan2(-x, -z)`, the same convention the kazoo busker and the tiddlywinks kid above already use),
  // with the pile set down 0.4 m in front of him on that same line.
  //
  // `node dimension-cat/test/run.mjs` ran clean: exit 0, every check `ok`, 0 console warnings, no
  // `FAIL` anywhere. No visual check was possible in this environment (no browser, no Playwright), so
  // whether the pile reads clearly against this far corner of the forest floor is unverified — the
  // usual caveat every round like this carries. Built dead last of everything this wood adds, right
  // after the tiddlywinks kid above and right before `spawnBySquirrel()`'s own call, for the usual
  // reason: `makeHuman()`/`randomPerson()` both draw off this wood's own shared `r()` sequence
  // unconditionally, and a fresh rig built any earlier would have shifted every random pick already
  // placed above it.
  { const skx = 4, skz = -53, skry = atan2(-skx, -skz), skpx = skx + 0.4 * sin(skry), skpz = skz + 0.4 * cos(skry);
    const stickColors = [0xd62839, 0xffd54a, 0x2e9e6e, 0x2f6fd6, 0xe8803a, 0x1a1a1a];
    const stickOff = [[-0.05, 0.10, 0.3, 0.010], [0.08, -0.05, 1.1, 0.0096], [-0.12, -0.08, 2.0, 0.0092], [0.10, 0.12, 2.6, 0.0098], [-0.02, 0.02, 0.9, 0.0094], [0, 0, 1.6, 0.007]];
    const skG = P.ground0(skpx, skpz);
    for (let i = 0; i < stickOff.length; i++) { const [dx, dz, yaw, dy] = stickOff[i];
      const st = mesh(G.cyl(0.008, 0.008, 0.42, 8), mat(stickColors[i], { roughness: 0.55 }), { x: skpx + dx, y: P.ground0(skpx + dx, skpz + dz) + dy, z: skpz + dz, shadow: 'none', parent: W });
      st.rotation.order = 'YXZ'; st.rotation.set(0, yaw, PI / 2); }
    mesh(G.cyl(0.008, 0.008, 0.3, 8), mat(0xffd54a, { roughness: 0.55 }), { x: skpx + 0.12, y: skG + 0.22, z: skpz - 0.08, rx: 0.9, rz: 0.35, shadow: 'none', parent: W });   // the lifted stick, tilted up and out of the pile mid-pick
    const skKid = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true }), hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(skKid.group);
    game.npcs.push(new Kneeler(game, skKid, { x: skx, z: skz, ry: skry,
      cries: ["Spillikins — every world's got it now. We were the last.", "Mind your paws, puss — breathe on that pile and I'm starting the count from zero.", "Don't even touch the black one. That's worth the whole lot."] })); }

  // `Leapfrog` (55-npcs.js, debuted in the Neighborhood round 1866, rolled out to Victorian round
  // 1867, Candy Land round 1868, Robot City round 1869, Sunny Shore round 1870 and Frosty Peak round
  // 1871) makes its seventh and last stop here, closing out the rollout — every world now has its own
  // game of leapfrog, the same way the spillikins kid above closed out that series two rounds earlier.
  // No new controller or mesh: the exact same class and the same stance every earlier stop uses. The
  // shirt colours differ from the debut's own gold/indigo pair, though: 0xd4a017 is already spoken for
  // in this file (the tightrope walker above), so the frog gets a near neighbour, 0xc9a227, instead;
  // the jumper keeps the usual 0x3a4a9a indigo, checked clean against every `shirt:`/`shirts:` literal
  // already in this file. `t0` comes from this wood's own seeded `r()` rather than the shared global
  // `rnd()`, and — the same workaround every earlier rollout stop needs, since `Leapfrog.update()`
  // re-rolls its shout timer off the *shared* `rnd()` on every expiry regardless of what `cryT0` seeds
  // it to — no `cries` are passed to the constructor; the toast runs off a local `U.push` timer keyed
  // to this wood's own `r()` instead.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(6, 'from-hub')` in place of `game.travel()` so the transition's own
  // real-time `setTimeout` never has to be waited out, 3600 settling frames so the whole cast — the
  // birder, the whittler, the fairy ring dancers, the rope-coiler, every musician and every game above —
  // had all settled, then a 2 m grid sweep of the forest floor out to radius 54 — short of the 58 where
  // `forestRegion()`'s own procedural fill takes over — against `game.zones.blocked()` and the
  // knee-to-head band of every physics box and circle, checking both ends of the jumper's 1.5 m vault
  // line across 8 headings, then an independent 8000-frame tracked re-check against every settled NPC's
  // own position, then a half-metre refinement around the best candidates across 16 headings) found
  // (24, 21) clearest: 4.97 m from the nearest box or circle, never closer than 5.01 m to any wandering
  // soul across the whole tracked window, at radius 31.9 from the hollow oak at the origin — well short
  // of the ring where the procedural fill starts, and closer to the hand-built heart than any earlier
  // rollout stop landed, but still clear of the birder at (35, 27) and the whittler at (18, 24). Ground
  // there (`ground0` ~0.83) rises and falls only 2 cm across the jumper's own vault line, the flattest
  // spot any rollout stop has found — unlike Sunny Shore and Frosty Peak, no real slope to worry the
  // vault's landing.
  //
  // `node dimension-cat/test/run.mjs` ran clean: exit 0, every check `ok`, 0 console warnings, no
  // `FAIL` anywhere. No visual check was possible in this environment (no browser, no Playwright), so
  // whether the vault reads as leapfrog rather than two kids bobbing near each other is unverified — the
  // usual caveat every round like this carries. All seven worlds now have their own leapfrog pair; the
  // rollout is done. Built dead last of everything this wood adds, right after the spillikins kid above
  // and right before `spawnBySquirrel()`'s own call, for the usual reason: `makeHuman()`/
  // `randomPerson()` both draw off this wood's own shared `r()` sequence unconditionally, and a fresh
  // rig built any earlier would have shifted every random pick already placed above it.
  { const lfWx = 24, lfWz = 21, lfWry = -PI / 8;
    const lfWWardA = makeWardrobe(r, { shirts: [0xc9a227], pants: [0x2a2a2a, 0x3a3a3a] });
    const lfWWardB = makeWardrobe(r, { shirts: [0x3a4a9a], pants: [0x2a2a2a, 0x3a3a3a] });
    const lfWFrog = makeHuman({ ...randomPerson(r, { female: false, child: true, wardrobe: lfWWardA }), hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    const lfWJumper = makeHuman({ ...randomPerson(r, { female: true, child: true, wardrobe: lfWWardB }), hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(lfWFrog.group); W.add(lfWJumper.group);
    game.npcs.push(new Leapfrog(game, lfWFrog, lfWJumper, { cx: lfWx, cz: lfWz, ry: lfWry, t0: r() * 10 }));
    const lfWLines = ['Three hops to get your nerve up, then over — moss makes for a soft landing, mind.', 'Mind your tail, puss — land on him and we start the count again from nought.', "Last world to get its own leapfrog, and somehow the softest ground of the lot."];
    let lfWCryT = r.range(4, 9);
    U.push((dt) => { lfWCryT -= dt; if (lfWCryT <= 0) { lfWCryT = r.range(9, 16); const c = game.cat.group.position; if (dist2(lfWx, lfWz, c.x, c.z) < 400) { game.toast('🐸 "' + r.pick(lfWLines) + '"', 2400); SFX.talk(); } } }); }

  // The quilting bee's rollout (Neighborhood, round 1873; Victorian round 1880; Candy Land round
  // 1881; Robot City round 1882; Sunny Shore round 1883; Frosty Peak round 1884) never reached here —
  // round 1884's own closing comment named Whisper Woods as the one world the rollout never got to.
  // It reaches it now, the sixth and last stop, closing the rollout out across every world. **A
  // quilting frame now stands in a quiet clearing east of the draughts table, a half-finished
  // patchwork stretched taut across it, two villagers seated either side taking it in turns with the
  // needle.** *"Every square's off somebody's old dress. That blue one there was mine, years back."*
  // *"Mind your claws, puss — catch a thread and we're back to the start of the row."* *"Finished by
  // Christmas, same as every year we've said that."* Saying hello to either of them is the usual kind
  // of friend too.
  //
  // Same wholesale reuse as every earlier stop: a plain `Sitter` each (55-npcs.js), the same
  // thin-backing-plus-legs frame rig with the same seven-colour patchwork grid on top, shirt colours
  // (0xb5495b, 0x5a7fae) checked against every `shirt:`/`shirts:` literal already in this wood's own
  // build above — no exact clash. Unlike the five flat-floor stops, the frame itself is re-skinned in
  // `TEX.bark()` rather than painted planks, matching this wood's own bark-sided draughts table and
  // stumps rather than looking like a stray prop out of a town; the two seats are a sawn log round
  // built inline (the same shape the draughts table's own two players already sit on, redrawn here
  // since that one is a closure local to its own block above), not Frosty Peak's `makeIceStool()`.
  // Terrain-aware `placeT`/`P.ground0()` throughout, since this wood's floor rolls the same as Sunny
  // Shore's and Frosty Peak's did. Built dead last of everything this wood adds, right after the
  // leapfrog pair above and right before `spawnBySquirrel()`'s own call, for the usual reason:
  // `makeHuman()`/`randomPerson()` both draw off this wood's own shared `r()` sequence unconditionally.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.travel(6, 'from-hub')`, 600 settling frames, then a 20000-frame tracked
  // sweep sampling every NPC's own position every 4th frame, then a 2 m grid sweep of the open forest
  // floor (radius 15-50, short of the radius-58 hand-off to `forestRegion()`'s own procedural fill)
  // against `game.zones.blocked()` and every physics box, scored by clearance from both the tracked
  // NPC samples and the boxes) found (34, -24) best of the group tried: 4.90 m from the nearest box
  // (the stargazer's telescope) at the settle snapshot, and never closer than 9.90 m to any sampled
  // NPC position across the whole 20000-frame tracked window — clear of the draughts table at (42,
  // -27) by 8.5 m and of the telescope/stargazer pair at (30, -18.5) by 6.8 m, at radius 41.6 from the
  // hollow oak, short of the ring where the procedural fill starts. No visual check was possible in
  // this environment (no browser, no Playwright), so whether the frame reads clearly against this
  // wood's dappled light is unverified — the usual caveat every round like this carries.
  { const qWx = 34, qWz = -24, qWTopY = 0.58, qWFrameW = 1.7, qWFrameD = 1.0, qWGy = P.ground0(qWx, qWz);
    const seatWAx = qWx, seatWAz = qWz - 0.78, seatWBx = qWx, seatWBz = qWz + 0.78;
    const ryWA = atan2(seatWBx - seatWAx, seatWBz - seatWAz), ryWB = atan2(seatWAx - seatWBx, seatWAz - seatWBz);
    const qWBark = mat(0x5b3d24, { roughness: 1, map: TEX.bark() });
    const qWFrame = group(qWx, qWGy, qWz, W);
    mesh(G.box(qWFrameW, 0.025, qWFrameD), qWBark, { y: qWTopY, parent: qWFrame });
    const patchColsW = [0xb5495b, 0x5a7fae, 0xffd54a, 0x2e9e6e, 0xe8803a, 0xf2a6c9, 0xf7f3ec];
    const colsW = 6, rowsW = 4, pwW = qWFrameW / colsW, pdW = qWFrameD / rowsW;
    for (let gx = 0; gx < colsW; gx++) for (let gz = 0; gz < rowsW; gz++) {
      mesh(G.box(pwW * 0.92, 0.012, pdW * 0.92), mat(patchColsW[(gx * 3 + gz * 2) % patchColsW.length], { roughness: 0.75 }),
        { x: -qWFrameW / 2 + pwW * (gx + 0.5), y: qWTopY + 0.019, z: -qWFrameD / 2 + pdW * (gz + 0.5), parent: qWFrame }); }
    for (const [lx, lz] of [[-qWFrameW / 2 + 0.1, -qWFrameD / 2 + 0.1], [qWFrameW / 2 - 0.1, -qWFrameD / 2 + 0.1], [-qWFrameW / 2 + 0.1, qWFrameD / 2 - 0.1], [qWFrameW / 2 - 0.1, qWFrameD / 2 - 0.1]])
      mesh(G.cyl(0.025, 0.03, qWTopY, 8), qWBark, { x: lx, y: qWTopY / 2, z: lz, parent: qWFrame });
    mesh(G.cyl(0.004, 0.004, 0.09, 6), mat(0xd8d8d8, { roughness: 0.3, metalness: 0.6 }),
      { x: qWFrameW / 2 - 0.3, y: qWTopY + 0.03, z: 0, rx: PI / 2, ry: 0.4, shadow: 'none', parent: qWFrame });
    P.addBox(qWx, qWGy + qWTopY / 2, qWz, qWFrameW + 0.06, qWTopY, qWFrameD + 0.06, { cam: false });
    const qWLogRound = () => { const g = new THREE.Group(); mesh(G.cyl(0.26, 0.28, 0.32, 12), qWBark, { y: 0.16, parent: g }); mesh(G.cyl(0.25, 0.25, 0.03, 12), mat(0xd9c29a, { roughness: 1 }), { y: 0.3, shadow: 'none', parent: g }); return g; };
    placeT(game, U, qWLogRound(), seatWAx, seatWAz, ryWA + PI); placeT(game, U, qWLogRound(), seatWBx, seatWBz, ryWB + PI);
    const qWWardA = makeWardrobe(r, { shirts: [0xb5495b], pants: [0x3a2a1e, 0x2e3a28] });
    const qWWardB = makeWardrobe(r, { shirts: [0x5a7fae], pants: [0x3a2a1e, 0x2e3a28] });
    const quilterWA = makeHuman({ ...randomPerson(r, { female: true, child: false, elder: true, wardrobe: qWWardA }),
      hat: null, scarf: 0x8a6a4a, jacket: null, bag: null, backpack: null, cane: false, beard: false, moustache: false, glasses: true });
    const quilterWB = makeHuman({ ...randomPerson(r, { female: true, child: false, elder: false, wardrobe: qWWardB }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, cane: false, beard: false, moustache: false, glasses: false });
    W.add(quilterWA.group); W.add(quilterWB.group);
    game.npcs.push(new Sitter(game, quilterWA, { x: seatWAx, z: seatWAz, ry: ryWA, seat: 0.3, side: 1,
      cries: ["Every square's off somebody's old dress. That blue one there was mine, years back.", "Mind your claws, puss — catch a thread and we're back to the start of the row.", "Slower than I used to be. Steadier, though."] }));
    game.npcs.push(new Sitter(game, quilterWB, { x: seatWBx, z: seatWBz, ry: ryWB, seat: 0.3, side: -1,
      cries: ["Finished by Christmas, same as every year we've said that.", "Careful, puss — threads everywhere under this frame.", "She's taught me more stitches than I'll ever remember."] }));
    let qWGlintT = rnd.range(5, 9);
    U.push((dt) => { qWGlintT -= dt; if (qWGlintT <= 0) { qWGlintT = rnd.range(6, 11); SFX.click(); game.fx.emit(qWx, qWGy + qWTopY + 0.05, qWz, { count: 3, color: 0xf7f3ec, speed: 0.25, up: 0.25, life: 0.5, gravity: 0.8, spread: 0.3 }); } }); }

  // ---------------------------------------------------------------- the drummer's rollout reaches its seventh and final stop, Whisper Woods: a
  // busker sits cross-legged in the ferns, a small two-headed drum slung on a strap at the hip,
  // striking it in turn with a stick in each hand. No new controller: `Drummer` (55-npcs.js, built
  // for Candy Land's own busker, reused as-is for the Neighborhood's, Victorian's, Robot City's,
  // Sunny Shore's and Frosty Peak's) slots in a seventh and last time, own shell/strap colours
  // (0x8a5a9a/0x3a2a22 — checked against every `shellColor:`/`strapColor:` literal the first six
  // stops already used: no clash) so she doesn't read as any of them transplanted wholesale.
  // `blinkT0: 1e6, idleT0: 1e6, sway0: 0` on her own `makeHuman()` call carried over too, the same
  // precaution against a fresh rig's unfrozen idle-gesture system drawing unguarded off the shared
  // `rnd()` sequence and desyncing a nearby timing check — never exercised here either, but cheap
  // insurance against this wood's own threshold checks (the leapfrog pair's hop count, the quilting
  // bee's glint timer). Built dead last of everything this wood adds, right after the quilting bee
  // above and right before `spawnBySquirrel()`'s own call, for the usual reason: `makeHuman()`/
  // `randomPerson()` both draw off this wood's own shared `r()` sequence unconditionally.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(6, 'from-hub')`, 3600 settling frames so every vignette on this
  // wood's floor — the quilting bee included — had all settled) swept a 2 m grid of the forest floor
  // between radius 15 and 54 — short of the radius (58) where `forestRegion()`'s own procedural fill
  // takes over — rejecting anywhere `game.zones.blocked()` claims, against every physics box and
  // circle in the knee-to-head band, then tracked the leading candidates over 6000 more frames for
  // their closest approach to any wandering soul. `(-16, 50)` came back clearest of the group tried
  // once the nearer, busier-looking spots were discounted for a wandering soul walking straight over
  // them later in the window: 4.95 m from the nearest box or circle at the settle snapshot and never
  // closer than 6.02 m to any wandering soul across the whole 6000-frame tracked window, at radius
  // 52.5 from the hollow oak at the origin — comfortably short of the 58 m hand-off, and 16 m clear
  // of the oak's own path (the `zones.addSpan` strip stays within x -3..3). `ry` points her back
  // toward the hollow oak. `node dimension-cat/test/run.mjs` ran clean: exit 0, every check `ok`, 0
  // console warnings, no `FAIL` anywhere. No visual check was possible in this environment (no
  // browser, no Playwright), so whether the drum and the alternating sticks actually read clearly
  // against this wood's dappled light and ferns is unverified, same caveat as every round like this
  // carries. All seven worlds now have their own drummer, closing out this rollout.
  { const drWx = -16, drWz = 50, drWRy = atan2(-drWx, -drWz);
    const drWWard = makeWardrobe(r, { shirts: [0x4a6b3a], pants: [0x2e2a3a, 0x3a2a22] });
    const drummerW = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.15), wardrobe: drWWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false, blinkT0: 1e6, idleT0: 1e6, sway0: 0 });
    W.add(drummerW.group);
    const drWLines = ['The owls complain if I play too loud, so I play soft and let the frogs keep time.', 'Mind your tail, puss — the fairies steal my drumsticks if I turn my back.', "Foxes don't dance. Deer pretend not to listen. The frogs are the only honest audience here."];
    game.npcs.push(new Drummer(game, drummerW, { x: drWx, z: drWz, ry: drWRy, shellColor: 0x8a5a9a, strapColor: 0x3a2a22, cries: drWLines, t0: r() * 10, cryT0: r.range(9, 16) })); }

  // Whisper Woods is the seventh and last stop on the arm-wrestling rollout, after Robot City
  // (round 1887), Victorian (round 1895), Candy Land (round 1896), the Neighborhood (round 1897),
  // Sunny Shore (round 1898) and Frosty Peak (round 1899) — round 1899's own closing line named
  // this wood as the one world still without one. **Two off-duty foresters now arm-wrestle across
  // an old acorn-mash barrel on a quiet stretch of open forest floor, each perched on a low
  // log-round stool.** *"Best of a thousand, and the moss keeps a fairer count than either of
  // us."* *"Mind your tail, puss — knock the barrel and that's a whole winter's acorn mash lost to
  // the ferns."* *"She's beaten me before. Blames it every time on the fairy ring putting her off
  // her balance."* Saying hello to either of them is the usual kind of friend too.
  //
  // No new controller — `ArmWrestlers` (55-npcs.js) slots in a seventh and last time, unchanged.
  // The table is the same cylinder-plus-torus barrel every earlier stop already builds, recoloured
  // as a plain woody cask (body 0x6b4a28, distinct from this wood's own bark tone 0x5b3d24) with
  // mossy-bronze hoops (0x5a6b4a) standing in for bright iron, driftwood or frost-grey ones — a
  // barrel of fermented acorn mash fits these woods better than an oil drum or a bait barrel would.
  // Seats are a small inline `logRound()`, the exact same low stump-round the quilting bee's own
  // frame already sits its two quilters on just above this block, rather than `makeIceStool()` (no
  // stool prop exists in this file) or the wider `makeStump()` (built for a single chopping block,
  // too broad for two players facing each other over a narrow barrel). `placeT`/`boxT` stand in for
  // flat-floor towns' own `place()`/`P.addBox()`, since this wood's floor rolls gently the same way
  // Sunny Shore's and Frosty Peak's did; each wrestler's own seat height is read from
  // `game.physics.ground0()` individually by `ArmWrestlers` itself. Shirt colours 0x2a4a6a and
  // 0x8a4a2a checked against every `shirts:` literal already drawn in this file — no clash.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(6, 'from-hub')` directly, 3600 settling frames so every hare,
  // firefly, the tag pair, the stargazer, the draughts table, the quilting bee and the drummer
  // above had all settled) swept a 2 m grid of the forest floor between radius 15 and 54 — short of
  // the radius (58) where `forestRegion()`'s own procedural fill takes over — against
  // `game.zones.blocked()`, every physics box and circle in the knee-to-head band, and every
  // settled NPC's own position, then tracked the leading candidates over 9000 more frames for their
  // closest approach to any wandering soul. `(-16, 42)` came back clearest: 4.59 m from the nearest
  // box or circle at the settle snapshot and never closer than 5.52 m to any wandering soul across
  // the whole tracked window, at radius 44.9 from the hollow oak — 8 m clear of the drummer at
  // (-16, 50) just above and 10 m clear of the tag pair at (-18, 32), with only a 1-3 cm rise per
  // metre underfoot, flat enough for each seat's own individual `ground0()` read to hold up. `ry`
  // points the pair back toward the hollow oak.
  //
  // `node dimension-cat/test/run.mjs` ran clean: exit 0, every check `ok`, 0 console warnings, no
  // `FAIL` anywhere. No visual check was possible here (no browser, no Playwright), so whether the
  // barrel and the locked forearms read as an arm-wrestling match against this wood's dappled light
  // is unverified, same caveat as always. All seven worlds now have their own arm-wrestling match,
  // closing out this rollout too.
  //
  // Built dead last of everything this wood adds, right after the drummer above and right before
  // `spawnBySquirrel()`'s own call, for the usual reason: `makeHuman()`/`randomPerson()` both draw
  // off this wood's own shared `r()` sequence unconditionally, and building either rig any earlier
  // would have shifted every random pick already placed above it.
  { const awWx = -16, awWz = 42, awWRy = atan2(-awWx, -awWz), awWTopY = 0.55;
    const awWy0 = P.ground0(awWx, awWz);
    const caskWoodM = mat(0x6b4a28, { roughness: 0.85 }), caskHoopM = mat(0x5a6b4a, { roughness: 0.55, metalness: 0.25 });
    const cask = group(awWx, awWy0, awWz, W);
    mesh(G.cyl(0.33, 0.33, awWTopY, 16), caskWoodM, { y: awWTopY / 2, parent: cask });
    mesh(G.cyl(0.35, 0.35, 0.03, 16), caskHoopM, { y: awWTopY, shadow: 'none', parent: cask });
    for (let i = 0; i < 2; i++) noInk(mesh(G.torus(0.335, 0.015, 6, 16), caskHoopM, { y: 0.14 + i * 0.28, rx: PI / 2, shadow: 'none', parent: cask }));
    boxT(game, awWx, awWz, 0.7, awWTopY, 0.7, { cam: false });
    const logRoundW = () => { const g = new THREE.Group(); mesh(G.cyl(0.26, 0.28, 0.32, 12), mat(0x5b3d24, { roughness: 1 }), { y: 0.16, parent: g }); mesh(G.cyl(0.25, 0.25, 0.03, 12), mat(0xd9c29a, { roughness: 1 }), { y: 0.3, shadow: 'none', parent: g }); return g; };
    placeT(game, U, logRoundW(), awWx + sin(awWRy) * 0.65, awWz + cos(awWRy) * 0.65, awWRy);
    placeT(game, U, logRoundW(), awWx - sin(awWRy) * 0.65, awWz - cos(awWRy) * 0.65, awWRy + PI);
    const awWWardA = makeWardrobe(r, { shirts: [0x2a4a6a], pants: [0x3a2a1e, 0x2e3a28] });
    const awWWardB = makeWardrobe(r, { shirts: [0x8a4a2a], pants: [0x2e3a28, 0x3a2a1e] });
    const wrestlerWA = makeHuman({ ...randomPerson(r, { female: false, child: false, elder: false, wardrobe: awWWardA }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, cane: false, glasses: false, beard: r.chance(0.3) });
    const wrestlerWB = makeHuman({ ...randomPerson(r, { female: true, child: false, elder: false, wardrobe: awWWardB }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, cane: false, glasses: true });
    W.add(wrestlerWA.group); W.add(wrestlerWB.group);
    game.npcs.push(new ArmWrestlers(game, wrestlerWA, wrestlerWB, { x: awWx, z: awWz, ry: awWRy, gap: 1.3, seat: 0.3,
      cries: ['Best of a thousand, and the moss keeps a fairer count than either of us.', "Mind your tail, puss \u2014 knock the barrel and that's a whole winter's acorn mash lost to the ferns.", 'She\'s beaten me before. Blames it every time on the fairy ring putting her off her balance.'] })); }

  // The finger-painting rollout has reached the Neighborhood (round 1904) and Victorian (round
  // 1905) so far, both on open grass; its own closing line named Candy Land and Robot City as
  // doubtful fits (their floors read as candy and metal, not ground a kid would sit on), leaving
  // Sunny Shore, Frosty Peak and Whisper Woods still untried. This wood's own forest floor is as
  // good a fit as grass, so it goes next. **A girl now kneels on a quiet stretch of forest floor,
  // dabbing both hands at a sheet of paper half-covered in berry-coloured handprints, three small
  // bowls of mashed berry dye lined up beside her.** *"Five berries mashed and not a clean finger
  // left on me."* *"Mind your tail, puss \u2014 it's still wet, every leaf of it."* *"Doesn't have
  // to look like anything. The fairies say it's lovely anyway."* Saying hello to her raises this
  // wood's own friend total from 253 to 254.
  //
  // No new controller or prop: `Kneeler` (55-npcs.js), the same class the Neighborhood's and
  // Victorian's own finger-painting kids, the sandcastle kids and the snow-packing kids all already
  // use, reads as kneeling over something and patting at it with both hands without any held prop.
  // The paper is the same plain `G.plane` the earlier two stops use, five squashed colour-matched
  // spheres as daubs and three small cylinder dye-bowls beside her, all parented to one group that
  // rotates as a unit with whichever way she ends up facing, exactly as those two stops built it.
  // Dye colours picked from this wood's own berries rather than the Neighborhood's five-pot set or
  // Victorian's three tins: a deep bramble red, a dusky elderberry purple and a ripe rowan orange.
  // Shirt colour 0xd9a8e0 (a soft lilac) checked against every `shirts:` literal already drawn
  // above in this file \u2014 no clash. Nothing here needs a physics box: a flat paper sheet and
  // finger-height bowls are no taller than something the cat already steps clean over, same as
  // both earlier stops.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(6, 'from-hub')` directly, 3600 settling frames so every hare,
  // firefly, the tag pair, the stargazer, the draughts table, the quilting bee, the drummer and the
  // arm-wrestling pair above had all settled) swept a 2 m grid of the forest floor between radius
  // 15 and 54 \u2014 short of the radius (58) where `forestRegion()`'s own procedural fill takes
  // over \u2014 against `game.zones.blocked()`, every physics box and circle in the knee-to-head
  // band, then refined to a 0.5 m grid around the strongest candidates and tracked each one over
  // 9000 more frames for its closest approach to any wandering soul. `(-38, 26)` came back
  // clearest: 4.63 m from the nearest box or circle at the settle snapshot and never closer than
  // 5.39 m to any wandering soul across the whole tracked window, at radius 46.0 from the hollow
  // oak \u2014 comfortably short of the 58 m hand-off, 8 m clear of the drummer at (-16, 50) and
  // the arm-wrestling pair at (-16, 42), and clear of the quilting bee, the tag pair, the stargazer
  // and everything else built above. `ry` points her back toward the hollow oak.
  //
  // Built dead last of everything this wood adds, right after the arm-wrestling pair above and
  // right before `spawnBySquirrel()`'s own call, for the usual reason: `makeHuman()`/
  // `randomPerson()` both draw off this wood's own shared `r()` sequence unconditionally, and
  // building this rig any earlier would have shifted every random pick already placed above it.
  { const fpWx = -38, fpWz = 26, fpWRy = atan2(-fpWx, -fpWz);
    const fpWPaper = group(fpWx + sin(fpWRy) * 0.75, P.ground0(fpWx, fpWz) + 0.015, fpWz + cos(fpWRy) * 0.75, W); fpWPaper.rotation.y = fpWRy;
    mesh(G.plane(1.3, 1.0), mat(0xf7f0e2, { roughness: 0.95 }), { rx: -PI / 2, shadow: 'none', parent: fpWPaper });
    const fpWBlobColors = [0x8a2a3a, 0x5a3a6a, 0xd9742a, 0x6a3a28, 0x8a2a3a];
    for (let i = 0; i < fpWBlobColors.length; i++) { const a = i / fpWBlobColors.length * TAU;
      mesh(G.sphere(0.09, 8, 6), mat(fpWBlobColors[i], { roughness: 0.9 }), { x: cos(a) * 0.4, y: 0.004, z: sin(a) * 0.28, sy: 0.08, shadow: 'none', parent: fpWPaper }); }
    const fpWBowlM = [mat(0x8a2a3a, { roughness: 0.6 }), mat(0x5a3a6a, { roughness: 0.6 }), mat(0xd9742a, { roughness: 0.6 })];
    const fpWy0 = P.ground0(fpWx, fpWz);
    for (const [i, bm] of fpWBowlM.entries()) { const pd = 0.5 + i * 0.24;
      mesh(G.cyl(0.07, 0.08, 0.09, 10), bm, { x: fpWx + cos(fpWRy) * pd, y: fpWy0 + 0.045, z: fpWz - sin(fpWRy) * pd, shadow: 'both', parent: W }); }
    const fpWKid = makeHuman({ ...randomPerson(r, { female: true, child: true }), shirt: 0xd9a8e0, backpack: null });
    W.add(fpWKid.group);
    game.npcs.push(new Kneeler(game, fpWKid, { x: fpWx, z: fpWz, ry: fpWRy, cryIcon: '\ud83c\udfa8',
      cries: ['Five berries mashed and not a clean finger left on me.', "Mind your tail, puss \u2014 it's still wet, every leaf of it.", "Doesn't have to look like anything. The fairies say it's lovely anyway."] })); }

  // seventh and last stop of the sign-spinner rollout (Robot City, the Neighborhood, Candy Land,
  // Victorian, Sunny Shore and Frosty Peak already have theirs): `SignSpinner` (55-npcs.js) still
  // takes any text, colour and spin speed as options, so this wood needed no new code either, just
  // a seventh call with its own numbers. Every other stop sold something practical for the terrain
  // (sled rental on the snow, beach gear on the sand); this wood's own stargazer already has the
  // night sky covered, so the sign goes to the one thing dusk in these woods actually calls for.
  //
  // **A lantern-hire attendant now spins a small "LANTERN" sign in violet on a quiet stretch of
  // forest floor**, renting a lit lantern to anyone who wandered in without their own light.
  // *"Didn't bring a light of your own? Rent a lantern right here \u2014 the woods go dark fast once
  // the fireflies take over."* *"Mind your tail, puss \u2014 it's not a toy, much as it spins like
  // one."* *"Thirty seconds on, thirty off. My arm's the one thing round here that never tangles in
  // the brambles."* Saying hello to her raises this wood's own friend total from 254 to 255.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(6, 'from-hub')` directly, 3600 settling frames so every hare,
  // firefly, the tag pair, the stargazer, the draughts table, the quilting bee, the drummer, the
  // arm-wrestling pair and the finger-painting kid above had all settled) swept a 2 m grid of the
  // forest floor between radius 10 and 54 \u2014 short of the radius (58) where `forestRegion()`'s
  // own procedural fill takes over \u2014 against `game.zones.blocked()` and every physics box in
  // the knee-to-head band, ranked candidates by distance to the nearest box or circle, then tracked
  // the leading ones over 9000 more frames sampling every live `game.physics.circles` entry every
  // 15th frame for their closest approach to any wandering soul. `(29, -1)` came back clearest: 4.75
  // m from the nearest box or circle at the settle snapshot and never closer than that across the
  // whole 9000-frame tracked window \u2014 the only leading candidate whose margin never shrank at
  // all \u2014 at radius 29.0 from the hollow oak, well clear of the ice fisher at (8, -1) and
  // everything else built above. `ry` points her back toward the hollow oak, the same "face the
  // passers-by" convention the other six sign-spinners already use.
  //
  // Built dead last of everything this wood adds, right after the finger-painting kid above and
  // right before `spawnBySquirrel()`'s own call, for the usual reason: `makeHuman()`/
  // `randomPerson()` both draw off this wood's own shared `r()` sequence unconditionally, and
  // building this rig any earlier would have shifted every random pick already placed above it.
  // Shirt colours 0x2a4a3a and 0x8a2a5a checked against every `shirts:`/`shirt:` literal already
  // drawn above in this file \u2014 no clash.
  { const ssWx = 29, ssWz = -1, ssWRy = atan2(-ssWx, -ssWz);
    const ssWWard = makeWardrobe(r, { shirts: [0x2a4a3a, 0x8a2a5a], pants: [0x2a2a2a, 0x3a3a3a], shoes: [0x2a2018] });
    const signSpinnerW = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: false, wardrobe: ssWWard }),
      hat: null, coat: null, scarf: null, bag: null, backpack: null, glasses: r.chance(0.3) });
    W.add(signSpinnerW.group);
    game.npcs.push(new SignSpinner(game, signSpinnerW, { x: ssWx, z: ssWz, ry: ssWRy, text: 'LANTERN', color: '#8a5fd9',
      cries: ['\ud83d\udce3 "Didn\'t bring a light of your own? Rent a lantern right here \u2014 the woods go dark fast once the fireflies take over."', '\ud83d\ude3c "Mind your tail, puss \u2014 it\'s not a toy, much as it spins like one."', '\ud83d\udce3 "Thirty seconds on, thirty off. My arm\'s the one thing round here that never tangles in the brambles."'] })); }

  // The limbo bar rollout's seventh and last stop, after Sunny Shore (round 1920, the original),
  // Robot City (round 1921), Victorian (round 1922), the Neighborhood (round 1923), Candy Land
  // (round 1924) and Frosty Peak (round 1925). Same `LimboDancer` controller (55-npcs.js, no
  // changes) and the same two-pole-and-a-bar build (no collision across the gap, so the cat walks
  // straight underneath it; only the two poles themselves are solid) as all six earlier stops, and
  // the same costume every stop since Robot City has worn, so she still reads as one performer who
  // has now worked every world on the tour. The hardware gets its last repaint: bark-brown poles and
  // a glowing firefly-yellow bar, the same `0xcbe858` emissive this wood's own firefly jar
  // (`fireflyM`, a few hundred lines above) already glows, so the crossbar reads as one more jar of
  // caught fireflies laid on its side rather than borrowed carnival hardware.
  //
  // **A limbo dancer now leans back under a firefly-glow crossbar on a quiet stretch of open forest
  // floor south-east of the hollow oak, well clear of the ice fisher's hole.** *"How low can you go,
  // puss? I've been bending backwards since before the fireflies learned to glow."* *"Bar never
  // comes down for the cat division. Not once."* *"One more dip and that's a personal best, same as
  // every stop on this tour \u2014 and the last one."* Saying hello to her raises this wood's own
  // friend count from 255 to 256.
  //
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses: `game.start('new')`,
  // `game.load(6, 'from-hub')` directly, 3600 settling frames so every one of this wood's own NPCs
  // had already settled) swept a 2 m grid of the open forest floor between radius 10 and 54 \u2014
  // short of the radius (58) where `forestRegion()`'s own procedural fill takes over \u2014 against
  // `game.zones.blocked()` and every live physics box and circle, ranked candidates by distance to
  // the nearest one, then refined the leading candidate on a 0.5 m grid and tracked it over 9000
  // more frames sampling every live `game.physics.circles` entry every 15th frame for its closest
  // approach to any wandering soul. `(12, -18)` came back clearest: 7.46 m from the nearest box or
  // circle at the settle snapshot, never closer than 4.77 m across the whole tracked window, at
  // radius 21.6 \u2014 well clear of the stump at (4, -16), the hollow log at (22, -14) and the ice
  // fisher's hole up at (8, -6), with the ground practically flat underfoot (about 1 cm of rise per
  // metre in both x and z). `ry` faces back toward the hollow oak, the same "face the passers-by"
  // convention the other six limbo bars already use.
  //
  // `node dimension-cat/test/run.mjs` ran clean: exit 0, every check `ok`, 0 console warnings, no
  // `FAIL` anywhere. No visual check was possible here (no browser, no Playwright), so whether the
  // firefly-glow bar and her own lean-back read clearly against this wood's own gloom is unverified
  // \u2014 the usual caveat every round like this carries. All seven worlds now have their own limbo
  // bar; the rollout is complete.
  //
  // Built dead last of everything this wood adds, right after the lantern sign-spinner above and
  // right before `spawnBySquirrel()`'s own call, for the usual reason: `makeHuman()`/
  // `randomPerson()` both draw off this wood's own shared `r()` sequence unconditionally, and
  // building this rig any earlier would have shifted every random pick already placed above it.
  { const wbx = 12, wbz = -18, wbry = atan2(-wbx, -wbz), barH = 0.92, half = 0.95;
    game.zones.addCircle(wbx, wbz, 2.2);
    const wby0 = P.ground0(wbx, wbz);
    const bar = group(wbx, wby0, wbz, W); bar.rotation.y = wbry;
    const poleM = mat(0x4a3a2a, { roughness: 0.6 }), barM = mat(0xcbe858, { roughness: 0.4, emissive: 0xcbe858, emissiveIntensity: 0.9 });
    mesh(G.cyl(0.035, 0.04, barH + 0.14, 8), poleM, { x: -half, y: (barH + 0.14) / 2, parent: bar });
    mesh(G.cyl(0.035, 0.04, barH + 0.14, 8), poleM, { x: half, y: (barH + 0.14) / 2, parent: bar });
    mesh(G.cyl(0.03, 0.03, half * 2 + 0.08, 10), barM, { y: barH, rz: PI / 2, parent: bar });
    for (const s of [-1, 1]) { const [px, pz] = localXZ(wbx, wbz, s * half, 0, wbry); const py0 = P.ground0(px, pz); P.addBox(px, py0 + (barH + 0.14) / 2, pz, 0.2, barH + 0.14, 0.2); }
    const limboWardW = makeWardrobe(r, { shirts: [0x4ad9ff, 0xff3b5c, 0xffd54a] });
    const dancerW = makeHuman({ ...randomPerson(r, { female: true, child: false, elder: false, wardrobe: limboWardW }),
      jacket: null, scarf: null, bag: null, backpack: null, glasses: false });
    W.add(dancerW.group);
    // the dancer stands between the two poles, same spot and facing as the bar itself, leaning back under the crossbar
    game.npcs.push(new LimboDancer(game, dancerW, { x: wbx, z: wbz, ry: wbry,
      cries: ['\ud83d\udd7a "How low can you go, puss? I\u2019ve been bending backwards since before the fireflies learned to glow."', '\ud83d\udc4b "Bar never comes down for the cat division. Not once."', '\ud83c\udf89 "One more dip and that\u2019s a personal best, same as every stop on this tour \u2014 and the last one."'] })); }

  // The marble-shooter rollout's seventh and last stop, after Victorian (round 1927, the
  // original), the Neighborhood (round 1928), Candy Land (round 1929), Robot City (round 1930),
  // Sunny Shore (round 1931) and Frosty Peak (round 1932). Same `MarbleShooter` controller
  // (55-npcs.js), no code changes at all — it already places the kid and the whole chalk ring off
  // `game.physics.ground0()`, so this wood's own rolling floor needs no special handling, the same
  // way it already didn't for the limbo bar or the sign-spinner above. Costume swaps to a plain
  // woodland kid in a moss-green shirt and no shoes to speak of underfoot that matters, and the
  // marble palette leans woodland (moss green, acorn brown, toadstool red, firefly yellow-green —
  // the same `0xcbe858` this wood's own firefly jar already glows, and bark grey) instead of toy
  // glass, scrap metal, shell-and-sea-glass or frost-and-holiday.
  //
  // **A kid kneels on a quiet patch of bare dirt between the sack race and the mime, flicking a taw
  // at a ring scratched into the ground around a scatter of marbles.** *"Careful where you walk,
  // puss — moss hides roots, and I've nearly gone sprawling onto my own ring more than once."*
  // *"Dew washes chalk out by midday round here, so I scratch my ring into the bare dirt with a
  // stick instead."* *"One more good flick and that firefly-green one's mine for the night."*
  // Saying hello to him raises this wood's own friend count from 256 to 257.
  //
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses: `game.start('new')`,
  // `game.load(6, 'from-hub')` directly, 3600 settling frames so every one of this wood's own NPCs
  // had already settled) swept a 2 m grid of the open forest floor between radius 10 and 54 — short
  // of the radius (58) where `forestRegion()`'s own procedural fill takes over — against
  // `game.zones.blocked()` (padded 1.4 m, the ring's own rough footprint) and every live physics box
  // and circle, ranked candidates by distance to the nearest one, then refined a dozen of the
  // leading candidates on a 0.5 m grid and tracked them all over 9000 more frames sampling every
  // live `game.physics.circles` entry every 15th frame for closest approach to any wandering soul.
  // Most of the coarse leaders — including the spot right by the hollow oak's own path, which looked
  // best at the settle snapshot — turned out to have a wanderer graze within a few centimetres of
  // them somewhere over that window, the same trap Frosty Peak's probe hit last round. `(-13.5,
  // -49.5)` held up clearest of everything tracked: 4.99 m from the nearest box or circle at the
  // settle snapshot, never closer than 5.18 m across the whole 9000-frame window, at radius 51.3 —
  // well clear of the sack race at (-8, -50) and the mime at (-19, -50.5), on ground that rises a
  // mild 0.012 m/m in x and 0.069 m/m in z (gentler than the mime's own stretch nearby). `ry` faces
  // back toward the heart of the wood, the same `atan2(-x, -z)` convention every earlier stop uses.
  //
  // `node dimension-cat/test/run.mjs` ran clean: exit 0, every check `ok`, 0 console warnings, no
  // `FAIL` anywhere — `world 6: 257 to meet` confirms the friend count moved up by exactly one, and
  // "walked around, still inside the world" confirms the new ring and marbles don't block any road
  // or path. No visual check was possible (no browser, no Playwright), so whether the scratched ring
  // and the plain shirt read clearly against this wood's own gloom is unverified — the usual caveat
  // every round like this carries. All seven worlds now have their own marble-shooter kid; the
  // rollout is complete.
  //
  // Built dead last of everything this wood adds, right after the limbo bar above and right before
  // `spawnBySquirrel()`'s own call, for the usual reason: `makeHuman()`/`randomPerson()` both draw
  // off this wood's own shared `r()` sequence unconditionally, and a fresh rig built any earlier
  // would have shifted every random pick already placed above it. Shirt colours 0x4a6a3a, 0x8a5a2e
  // checked against the sign-spinner (0x2a4a3a, 0x8a2a5a) and limbo dancer (0x4ad9ff, 0xff3b5c,
  // 0xffd54a) right above — no clash.
  { const mbx = -13.5, mbz = -49.5, mbry = atan2(-mbx, -mbz);
    game.zones.addCircle(mbx, mbz, 1.3);
    const marbleWardW = makeWardrobe(r, { shirts: [0x4a6a3a, 0x8a5a2e, 0x4a3a2a], pants: [0x3a2a1e, 0x2a2018], shoes: [0x2a2018] });
    const shooterW = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, elder: false, wardrobe: marbleWardW }),
      hat: null, coat: null, scarf: null, bag: null, backpack: null, glasses: false });
    W.add(shooterW.group);
    game.npcs.push(new MarbleShooter(game, shooterW, { x: mbx, z: mbz, ry: mbry, hues: [0x4a6a3a, 0x8a5a2e, 0xc23b3b, 0xcbe858, 0x6b5a46],
      cries: ['\ud83d\udfe2 "Careful where you walk, puss \u2014 moss hides roots, and I\u2019ve nearly gone sprawling onto my own ring more than once."', '\ud83d\udc4b "Dew washes chalk out by midday round here, so I scratch my ring into the bare dirt with a stick instead."', '\ud83c\udfaf "One more good flick and that firefly-green one\u2019s mine for the night."'] })); }

  // The cup-and-ball rollout's seventh and last stop, after Candy Land (round 1934, the
  // original), the Neighborhood (round 1935), Robot City (round 1936), Victorian (round 1937),
  // Sunny Shore (round 1938) and Frosty Peak (round 1939). Same `CupAndBall` controller
  // (55-npcs.js, no changes) and the same held-toy build as every earlier stop — it already
  // places both the kid and the whole toy off `game.physics.ground0()`, so this wood's own
  // rolling floor needs no special handling, the same way it already didn't for the limbo bar,
  // sign-spinner or marble ring above. Costume swaps to a plain woodland kid in bark-brown and
  // moss-green with bare feet, same undressed shape the marble-shooter above already uses for
  // this wood, and the cup itself gets a plain varnished-wood repaint with a pale birch-bark ball
  // — a toy that needs no climate-specific reskin to belong under these trees.
  //
  // **A kid stands on a quiet stretch of forest floor, flicking a cup-and-ball toy, the ball
  // swinging up above the cup and back down, catching more often than not.** *"Ten in a row's my
  // own best, puss — don't you dare go jinxing it."* *"Miss the catch and I start the count again
  // from nought. House rules, such as they are."* *"One more good flick and that's win number
  // ten, mark my words."* Saying hello to him raises this wood's own friend count from 257 to
  // 258.
  //
  // A headless probe (a scratch script against the same stub-three harness `test/run.mjs` itself
  // uses: `game.start('new')`, `game.load(6, 'from-hub')` directly, 3600 settling frames so every
  // one of this wood's own 225 NPCs had already settled) swept a 2 m grid of the open forest floor
  // between radius 10 and 54 — short of the radius (58) where `forestRegion()`'s own procedural
  // fill takes over — against `game.zones.blocked()` and every live physics box and circle, ranked
  // candidates by distance to the nearest one, refined the leading sixteen on a 0.5 m grid, then
  // tracked the ten best (after collapsing near-duplicates) over 9000 more frames sampling every
  // live NPC's own rig position and every `game.physics.circles` entry every 15th frame for
  // closest approach to any wandering soul. Most of the coarse leaders near (20-23, 7-10) looked
  // fine at the settle snapshot but turned out to sit on a wanderer's own patrol loop once
  // tracked, dropping to a negative margin (an outright overlap) over the window, the same trap
  // the marble-ring probe hit last round. `(15.5, 36.5)` came back clearest of everything tracked:
  // 4.89 m from the nearest box or circle at the settle snapshot, never closer than 5.65 m to any
  // wandering soul or static collider across the whole 9000-frame window, at radius 39.7 —
  // comfortably short of the 58 m hand-off, on ground that dips a mild 0.010 m/m in x and 0.037
  // m/m in z, and clear of the glow-worm jar at (-15.5, 36.5) and the banjo picker at (-31.75,
  // 36.25), both on the opposite side of this clearing. `ry` faces back toward the heart of the
  // wood, the same `atan2(-x, -z)` convention every earlier stop uses.
  //
  // `node dimension-cat/test/run.mjs` ran clean: exit 0, every check `ok`, 0 console warnings, no
  // `FAIL` anywhere — `world 6: 258 to meet` confirms the friend count moved up by exactly one,
  // and "walked around, still inside the world" confirms the new kid doesn't block any road or
  // path. No visual check was possible (no browser, no Playwright), so whether the bare feet and
  // the cup-and-ball's arc read clearly against this wood's own gloom is unverified — the usual
  // caveat every round like this carries. All seven worlds now have their own cup-and-ball kid;
  // the rollout is complete.
  //
  // Built dead last of everything this wood adds, right after the marble-shooter above and right
  // before `spawnBySquirrel()`'s own call, for the usual reason: `makeHuman()`/`randomPerson()`
  // both draw off this wood's own shared `r()` sequence unconditionally, and a fresh rig built any
  // earlier would have shifted every random pick already placed above it. Shirt colour 0x5a6a3a
  // checked against the marble-shooter (0x4a6a3a, 0x8a5a2e, 0x4a3a2a) right above — close but
  // distinct, same family a wood full of kids in earth tones is bound to share.
  { const cbx = 15.5, cbz = 36.5, cbry = atan2(-cbx, -cbz);
    game.zones.addCircle(cbx, cbz, 0.6);
    const cupWardW = makeWardrobe(r, { shirts: [0x5a6a3a, 0x6a4a2e, 0x4a3a2a], pants: [0x3a2a1e, 0x2a2018], shoes: [0x2a2018] });
    const cupKidW = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, elder: false, wardrobe: cupWardW }),
      hat: null, coat: null, scarf: null, bag: null, backpack: null, glasses: false });
    W.add(cupKidW.group);
    game.npcs.push(new CupAndBall(game, cupKidW, { x: cbx, z: cbz, ry: cbry, cupColor: 0x6a4a2e, ballColor: 0xe8ddc0,
      cries: ['\ud83e\udd64 "Ten in a row\u2019s my own best, puss \u2014 don\u2019t you dare go jinxing it."', '\ud83d\udc4b "Miss the catch and I start the count again from nought. House rules, such as they are."', '\ud83c\udfaf "One more good flick and that\u2019s win number ten, mark my words."'] })); }

  // The hoop-and-stick rollout's seventh and last stop, after Victorian (round 1942, the
  // original), the Neighborhood (round 1943), Candy Land (round 1944), Robot City (round 1945),
  // Sunny Shore (round 1946) and Frosty Peak (round 1947). Same `HoopTrundler` controller
  // (55-npcs.js) and the same `makeIronHoop()` build, no code changes anywhere at all. The hoop
  // is repainted a weathered moss-bronze rather than iron grey, candy pink, scrap chrome, coral
  // plastic or glacier-blue enamel — something that's been lying in undergrowth a while — and the
  // kid goes barefoot in a plain earthy shirt with no hat, coat or scarf, the same undressed shape
  // the marble-shooter and cup-and-ball kids above already use for this wood, rather than the
  // `coat: true` / `hat: 'beanie'` look Frosty Peak's stop needed.
  //
  // **A kid runs a short beat back and forth on the open forest floor, bowling a weathered bronze
  // hoop along in front of them with a stick, the hoop genuinely tumbling end over end rather than
  // sliding.** *"Six laps round the clearing, if the brambles don't catch it."* *"Mind your tail,
  // puss — run under it and we're both down in the leaves."* *"Found the rim half-swallowed by a
  // bramble thicket, scrubbed the rust off myself. Outlasted two of my brothers' already."* Saying
  // hello to them raises this wood's own friend count by one.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(6, 'from-hub')` directly, 3600 settling frames so every one of
  // this wood's own 226 NPCs had already settled) swept a 2 m grid of the open forest floor between
  // radius 10 and 54 — short of the radius (58) where `forestRegion()`'s own procedural fill takes
  // over — against `game.zones.blocked()` and every live physics box and circle, ranked the leading
  // twenty candidates by distance to the nearest one, refined them on a 0.5 m grid, then tracked the
  // best ten (after collapsing near-duplicates) over 9000 more frames sampling every live NPC's own
  // rig position and every `game.physics.circles` entry every 15th frame for closest approach to any
  // wandering soul. Several coarse leaders near (-8 to -10, -28 to -30) and (22.5, 8) looked fine at
  // the settle snapshot but turned out to sit on a wanderer's own path once tracked, dropping to a
  // negative margin, the same trap the marble-ring and cup-and-ball probes hit the last two rounds.
  // `(30, 42)` held up clearest of everything tracked: 3.52 m from the nearest box or circle at the
  // settle snapshot, never closer than 3.2 m to any wandering soul or static collider across the
  // whole 9000-frame window, at radius 51.6 — comfortably short of the 58 m hand-off, clear of the
  // cup-and-ball kid at (15.5, 36.5), the glow-worm jar at (-15.5, 36.5) and the banjo picker at
  // (-31.75, 36.25), all well off to the west of this run. The ground rises a mild 0.868 m to 0.953
  // m across the whole 9 m line, but `HoopTrundler` already calls `game.physics.ground0()` for the
  // hoop every frame and `Patroller` already does the same for the kid, so no terrain-specific code
  // was needed — the controller was terrain-ready from the day Victorian built it, same as it
  // already was for Sunny Shore and Frosty Peak. The patrol runs along x; `Patroller` works out
  // heading from the direction actually walked each frame, so the axis makes no difference.
  //
  // `node dimension-cat/test/run.mjs` ran clean after this change: exit 0, every check `ok`, 0
  // console warnings, no `FAIL` anywhere. No visual check was possible in this environment (no
  // browser, no Playwright), so whether the bronze hoop reads clearly against this wood's own gloom,
  // and whether its tumble looks like rolling rather than wobbling, is unverified — the usual caveat
  // every round like this carries. All seven worlds now have their own hoop and stick; the rollout
  // is complete.
  //
  // Built dead last of everything this wood adds, right after the cup-and-ball kid above, for the
  // usual reason: `makeHuman()`/`randomPerson()` both draw off this wood's own shared `r()` sequence
  // unconditionally, and a fresh rig built any earlier would have shifted every random pick already
  // placed above it. `t0` and `spin0` are both seeded from this wood's own `r()` rather than the
  // shared global `rnd()`, the same escape hatch every rollout stop in this file already uses. Shirt
  // colour 0x6a5a2e and hoop colour 0x7a8a5a checked against every `0x`-literal already drawn above
  // in this file — no clash.
  { const htWx0 = 25.5, htWx1 = 34.5, htWz = 42;
    const htWWard = makeWardrobe(r, { shirts: [0x6a5a2e, 0x4a3a2a], pants: [0x3a2a1e, 0x2a2018], shoes: [0x2a2018] });
    const htWKid = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, elder: false, wardrobe: htWWard }),
      hat: null, coat: null, scarf: null, bag: null, backpack: null, glasses: false, hoopStick: true });
    W.add(htWKid.group);
    const htWHoop = makeIronHoop(0.32, 0x7a8a5a);
    game.npcs.push(new HoopTrundler(game, htWKid, htWHoop, { points: [[htWx0, htWz], [htWx1, htWz]], speed: 2.2, pause: [0.5, 1.1], t0: r() * 10, spin0: r() * TAU }));
    const htWLines = ["Six laps round the clearing, if the brambles don't catch it.", "Mind your tail, puss — run under it and we're both down in the leaves.", "Found the rim half-swallowed by a bramble thicket, scrubbed the rust off myself. Outlasted two of my brothers' already."];
    let htWCryT = r.range(4, 9);
    U.push((dt) => { htWCryT -= dt; if (htWCryT <= 0) { htWCryT = r.range(9, 16); const c = game.cat.group.position; const [x, z] = [(htWx0 + htWx1) / 2, htWz]; if (dist2(x, z, c.x, c.z) < 400) { game.toast('🎡 "' + r.pick(htWLines) + '"', 2400); SFX.talk(); } } }); }

  // The Neighborhood's, Robot City's, Candy Land's, Victorian's, Sunny Shore's and Frosty Peak's own
  // hopscotch grids have all picked up a second kid who actually hops the line by now — single foot
  // down, swap, turn at either end, the `HopscotchPlayer` controller (55-npcs.js) that rollout built.
  // Whisper Woods' own grid, chalked onto the forest floor deep in the south a few thousand lines up,
  // was the last of the seven left chalk-only. **This wood's grid now has a hopper of its own.** No
  // new mesh and no new physics box: she reuses the exact `squares` array the chalker's own block
  // already built and captured into `hopscotchSquares`, so the two can never disagree about where the
  // line sits — the hop occupies forest floor a headless probe already proved clear (4.17-7.09 m of
  // the nearest box, 14.94-17.94 m of the nearest other soul) back when the grid itself went in
  // earlier in this build. Built with plain `makeHuman()` rather than a local `kid()` wardrobe helper,
  // same as the chalker herself, since nothing else in these woods dresses its children against the
  // cold. Built dead last of everything this wood adds, the same place every other late addition to a
  // world already mid-build lands, so the extra `randomPerson()` draw here can't shift any earlier
  // wardrobe pick.
  if (hopscotchSquares) {
    const hopper = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, elder: false }), hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(hopper.group);
    game.npcs.push(new HopscotchPlayer(game, hopper, { squares: hopscotchSquares,
      cries: ["One square at a time, puss — that's the whole game.", "Careful, puss — four is the lucky square, mind you land on it.", "She chalks the lines, I do the hopping. Fair trade, same as ever I've tried it in these woods."] }));
  }

  // The noughts-and-crosses rollout's seventh and last stop, after Candy Land (round 1957, the
  // original), Robot City (round 1958), Victorian (round 1959), the Neighborhood (round 1960), Sunny
  // Shore (round 1961) and Frosty Peak (round 1962). Same pairing all six earlier stops already use:
  // two `Kneeler` (55-npcs.js) rigs faced toward each other across a board, `ry`/`ry+PI` and
  // `gap/2` either way worked out by hand exactly as every earlier round already did. The board
  // swaps Candy Land's sweet-grass scratch, Robot City's scrap-metal plate, Victorian's chalked
  // flagstone, the Neighborhood's scuffed dirt, Sunny Shore's smoothed sand and Frosty Peak's packed
  // snow for a patch of bare forest earth scuffed clear of moss and leaf litter — grid lines gouged
  // into the dirt with a stick, bark-brown twigs picked off the deadfall for X and pale
  // toadstool-cream rings for O. This wood never built a shared `kid()`/`beachPerson()` wardrobe
  // helper the way the mountain and the coast did, so the two kids are dressed by hand instead, in
  // colours not drawn from any wardrobe already placed nearby in this file. The winning line is the
  // bottom row this time, after Candy Land's main diagonal, Sunny Shore's anti-diagonal and Frosty
  // Peak's top row.
  //
  // **Two kids kneel face to face over a scuffed patch of bare earth deep in the woods south-west of
  // the hiking pair's own trail junction, playing noughts and crosses in bark twigs and pale
  // toadstool-cream rings — X already has two along the bottom row and nobody's blocked the third
  // yet.** *"Noughts and crosses, puss — bark-twigs off the deadfall, mind you don't chew them."*
  // *"One more X and that row's mine. She's too busy watching the fireflies to notice."* *"Loser
  // untangles the lantern strings tomorrow. Same bet every game, and I keep losing it."* *"Block the
  // row or lose the game. I know which one I ought to do."* Saying hello to either kid is the usual
  // kind of friend.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.travel(6, 'from-hub')` waited out for real against `game.worldIndex`,
  // then 3600 settling frames so every one of this wood's own wanderers, sitters and kneelers had
  // already settled) swept a 2 m grid of open forest floor between radius 10 and 54 — short of this
  // wood's own radius-58 fill boundary where `forestRegion()`'s own procedural scatter takes over —
  // against `game.physics.blocked()` (1.3 m clearance, enough for the board plus both kneeling kids)
  // and `game.zones.blocked()`, turning up 1317 open candidates, ranked the top 25 by distance to the
  // nearest live NPC at the settle snapshot, then tracked the best 15 over a further 9000 frames,
  // sampling every live NPC's own rig position every 15th frame, for closest approach. `(-32, -34)`
  // came back clearest of everything tracked: 7.62 m from the nearest wandering soul, a margin that
  // never closed across the whole tracked window, at radius 46.7 from this wood's own origin — fairly
  // flat forest earth (ground height 1.23-1.31 m across the 2 m square the board sits on), comfortably
  // short of the 58 m hand-off and clear of every hand-placed prop or NPC elsewhere in this file.
  //
  // Built dead last of everything this wood adds, right after the hopscotch hopper above, for the
  // usual reason: `makeHuman()`/`randomPerson()` both draw off this wood's own shared `r()` sequence
  // unconditionally, and a fresh rig built any earlier would have shifted every random pick already
  // placed above it. No physics box of its own — the board sits flush with the earth, same as every
  // other rollout stop — but `game.zones.addCircle` keeps this patch clear of anything planted here
  // later.
  //
  // `node dimension-cat/test/run.mjs` ran clean after this change: exit 0, every check `ok`, 0
  // console warnings, no `FAIL` anywhere. No visual check was possible in this environment (no
  // browser, no Playwright), so whether the board reads as noughts and crosses against this wood's
  // own gloom, and whether the two kids' kneeling poses read as facing each other, is unverified —
  // the usual caveat every round like this carries. All seven worlds now have their own
  // noughts-and-crosses board; the rollout is complete.
  { const ttWx = -32, ttWz = -34, ttWry = atan2(-ttWx, -ttWz), ttWGap = 1.6;
    game.zones.addCircle(ttWx, ttWz, 1.3);
    const board = group(ttWx, P.ground0(ttWx, ttWz) + 0.012, ttWz, W); board.rotation.y = ttWry;
    mesh(G.plane(1.0, 1.0), mat(0x4a3b2c, { roughness: 0.95 }), { rx: -PI / 2, shadow: 'none', parent: board });
    const ttWLineM = mat(0x2e2318, { roughness: 0.9 });
    for (const off of [-0.15, 0.15]) {
      mesh(G.box(0.035, 0.012, 0.84), ttWLineM, { x: off, y: 0.006, shadow: 'none', parent: board });
      mesh(G.box(0.84, 0.012, 0.035), ttWLineM, { z: off, y: 0.006, shadow: 'none', parent: board });
    }
    const ttWCell = (cx, cz) => [cx * 0.3, cz * 0.3];
    const ttWXM = mat(0x5a3c22, { roughness: 0.85 });
    for (const [cx, cz] of [[-1, 1], [0, 1]]) { const [lx, lz] = ttWCell(cx, cz);
      mesh(G.cyl(0.012, 0.012, 0.22, 6), ttWXM, { x: lx, y: 0.02, z: lz, rz: PI / 4, shadow: 'none', parent: board });
      mesh(G.cyl(0.012, 0.012, 0.22, 6), ttWXM, { x: lx, y: 0.02, z: lz, rz: -PI / 4, shadow: 'none', parent: board }); }
    const ttWOM = mat(0xe6d9c4, { roughness: 0.55 });
    for (const [cx, cz] of [[-1, -1], [1, -1]]) { const [lx, lz] = ttWCell(cx, cz);
      mesh(G.torus(0.09, 0.022, 6, 16), ttWOM, { x: lx, y: 0.028, z: lz, rx: PI / 2, shadow: 'none', parent: board }); }
    const ttWWard = makeWardrobe(r, { shirts: [0x5a4a8a, 0x8a4a3a], pants: [0x3a2a1e, 0x2a2018], shoes: [0x2a2018] });
    const ttWKidA = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, elder: false, wardrobe: ttWWard }), hat: null, coat: null, scarf: null, bag: null, backpack: null, glasses: false });
    const ttWKidB = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, elder: false, wardrobe: ttWWard }), hat: null, coat: null, scarf: null, bag: null, backpack: null, glasses: false });
    W.add(ttWKidA.group); W.add(ttWKidB.group);
    const [ttWAx, ttWAz] = [ttWx + sin(ttWry) * -1 * (ttWGap / 2), ttWz + cos(ttWry) * -1 * (ttWGap / 2)];
    const [ttWBx, ttWBz] = [ttWx + sin(ttWry) * 1 * (ttWGap / 2), ttWz + cos(ttWry) * 1 * (ttWGap / 2)];
    game.npcs.push(new Kneeler(game, ttWKidA, { x: ttWAx, z: ttWAz, ry: ttWry,
      cries: ["Noughts and crosses, puss \u2014 bark-twigs off the deadfall, mind you don't chew them.", "One more X and that row's mine. She's too busy watching the fireflies to notice."] }));
    game.npcs.push(new Kneeler(game, ttWKidB, { x: ttWBx, z: ttWBz, ry: ttWry + PI,
      cries: ["Loser untangles the lantern strings tomorrow. Same bet every game, and I keep losing it.", "Block the row or lose the game. I know which one I ought to do."] })); }

  // The card-trick rollout's seventh and last stop, after Neighborhood (round 1963), Candy Land
  // (round 1964), Robot City (round 1965), Victorian (round 1966), Sunny Shore (round 1968) and
  // Frosty Peak (round 1969). Same `CardSharp` controller (55-npcs.js) as every earlier stop, no
  // new code: a performer flicks a single card straight up off one open palm and catches it clean,
  // over and over, with a loose fan of three spares untouched in the other hand. Reskinned for the
  // wood (a mossy-green shirt and an acorn-brown hat band, in place of any earlier stop's colours)
  // and given three new lines; the top hat stays on regardless of climate, the one running joke
  // the whole rollout has kept at every stop so far — forest included.
  //
  // A headless probe (`game.start('new')`, `game.travel(6, 'from-hub')` waited out for real against
  // `game.worldIndex`, then 3600 settling frames so every one of this wood's own wanderers, skaters
  // and kneelers had already settled) swept a 2 m grid of the wood's floor between radius 8 and 58 —
  // short of the radius (58) where `forestRegion()`'s own procedural fill takes over — against
  // `game.zones.blocked()` and every live physics box (1.4 m clearance, enough for the performer
  // plus the card's own toss arc), then tracked the top twelve candidates over 9000 more frames for
  // closest approach to any wandering soul. `(-28, -48)` came back clearest among those that held up
  // over time: never closer than 9.34 m to the nearest wandering soul across the whole tracked
  // window, at radius 55.6 — flat forest floor (ground height 1.04 m), well clear of every
  // hand-placed landmark in this wood, none of which sit anywhere near that corner.
  //
  // `node dimension-cat/test/run.mjs` ran clean after this change: exit 0, every check `ok`, 0
  // console warnings, no `FAIL` anywhere — Whisper Woods' own "to meet" count moved up by exactly
  // one. No visual check was possible in this environment (no browser, no Playwright), so whether
  // the card's toss-and-catch arc reads against this wood's own gloom is unverified, the usual
  // caveat every round like this carries. All seven worlds now have their own card trick; the
  // rollout is complete.
  { const csx = -28, csz = -48, csry = atan2(0 - csx, 0 - csz);
    const csWard = makeWardrobe(r, { shirts: [0x2e4a32, 0x4a3a6a], pants: [0x2a2018, 0x3a2a1e], shoes: [0x1e1a12] });
    const performer = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.2), wardrobe: csWard }),
      hat: 'top', hatColor: 0x1a1a1a, hatBand: 0x8a5a2e, coat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: r.chance(0.2) });
    W.add(performer.group);
    game.npcs.push(new CardSharp(game, performer, { x: csx, z: csz, ry: csry }));
    const csCries = ["Pick a card, puss \u2014 go on, any one... oh, you've no hands for it.", "Forty years at this trick, and not one fairy's ever swapped the card on me mid-air \u2014 mind, they've tried.", "Caught it. Every single time. Ask the owl on that branch \u2014 he's watched more tosses than I've lost count of."];
    let csCryT = r.range(4, 9);
    U.push((dt) => { csCryT -= dt; if (csCryT <= 0) { csCryT = r.range(9, 16); const c = game.cat.group.position; if (dist2(csx, csz, c.x, c.z) < 400) { game.toast('\ud83c\udccf "' + r.pick(csCries) + '"', 2400); SFX.talk(); } } }); }

  // The origami rollout's fifth and last stop, after Frosty Peak (round 1971, the vignette's debut),
  // Candy Land (round 1972), Robot City (round 1973), the Neighborhood (round 1974), Victorian
  // (round 1975) and Sunny Shore (round 1976). Same `Origami` controller (55-npcs.js) as every
  // earlier stop, no new code: a flat paper square rides the left hand and shrinks a notch with
  // every fold, four folds in it swaps for a tiny paper-bird mesh held up a moment, then
  // `SFX.poof()` and a scatter of particles bring the flat square back to start over. Only the
  // clothes (a bark-brown dress under a moss-green shawl, no hat, jacket, bag or cane) and the
  // paper's own palette (bracken gold, moss green, toadstool red, bark brown, in place of every
  // earlier stop's own palette) are new, the same reskin-not-rebuild every rollout round in this log
  // already does.
  //
  // A headless probe (`game.start('new')`, `game.travel(6, 'from-hub')` waited out for real against
  // `game.worldIndex`, then 3600 settling frames so every one of this wood's own wanderers, skaters,
  // kneelers and the card-trick performer above had already settled) swept a 2 m grid of the wood's
  // floor between radius 8 and 54 \u2014 short of the radius (58) where `forestRegion()`'s own
  // procedural fill takes over \u2014 against `game.zones.blocked()` and every live physics box and
  // circle (1.4 m clearance), then tracked twenty candidates spread across the whole open set over
  // 9000 more frames for closest approach to any wandering soul. `(44, -2)` came back clearest: never
  // closer than 5.16 m to the nearest wandering soul across the whole tracked window, at radius 44.0,
  // 2.32 m clear of the Ferris wheel's own box at (48, -3.5) and well clear of everything else this
  // wood hand-places. Ground height there runs a gentle 0.90 m, no cliff or step, so no extra terrain
  // work was needed.
  //
  // Built dead last of everything this wood adds, right after the card-trick performer above, for
  // the usual reason: `makeHuman()`/`randomPerson()` both draw off this wood's own shared `r()`
  // sequence unconditionally, and a fresh rig built any earlier would have shifted every random pick
  // already placed above it.
  //
  // `node dimension-cat/test/run.mjs` ran clean after this change: exit 0, every check `ok`, 0
  // console warnings, no `FAIL` anywhere \u2014 Whisper Woods' own "to meet" count moved up by exactly
  // one. No visual check was possible in this environment (no browser, no Playwright), so whether the
  // four-fold paper crane reads against this wood's own dappled gloom is unverified, the usual
  // caveat every round like this carries. All seven worlds now have their own origami grandmother;
  // the rollout is complete.
  { const ogx = 44, ogz = -2, ogry = atan2(0 - ogx, 0 - ogz);
    const ogWard = makeWardrobe(r, { shirts: [0x5a4a32, 0x3a4a2e], pants: [0x3a2a1e], shoes: [0x2a2018] });
    const origamiLady = makeHuman({ ...randomPerson(r, { female: true, child: false, elder: true, wardrobe: ogWard, hairStyle: 'bun' }),
      dress: 0x5a4a32, scarf: 0x6b8a4a, jacket: null, coat: null, bag: null, backpack: null, hat: null, cane: false, glasses: r.chance(0.4) });
    W.add(origamiLady.group);
    game.npcs.push(new Origami(game, origamiLady, { x: ogx, z: ogz, ry: ogry,
      papers: [0xc9a24a, 0x5a7a4a, 0xb33a2a, 0x6b4a32],
      cries: ['Old bracken leaves, puss \u2014 dried flat under a stone all winter, there\u2019s no finer paper in this wood.', 'Four folds and off she goes. The fireflies never seem to mind another bird dropping in on them.', "Watch close, puss \u2014 blink and you'll miss the crane for the leaf it leaves behind."] })); }

  // Checked first that this was genuinely new: no "pin the tail", "donkey" or "blindfold" (as a party
  // game rather than a stray line of dialogue) anywhere in the source \u2014 a camp game this treehouse
  // gang has apparently never once played. A camper now spins in place well south of the camp, arms
  // out for balance, gropes forward blindfolded with a spare paper tail held ready, and pins it to a
  // donkey board a half-step in front of her \u2014 on the rump about three times in ten, somewhere
  // comic the rest of the time (the head, a leg, upside down on its own back) \u2014 holds it up a beat
  // either way, peels it back off, and spins again for the next go.
  //
  // New controller, `PinTheTail` (55-npcs.js): a three-state machine (spin, aim, show) the same shape
  // `Archer`'s own draw/flight/stuck already takes, except the body's own `rotation.y` is spun
  // directly every frame rather than set once at construction \u2014 `RingDance`'s own circling dancers
  // are the one other controller in this file already touching it every frame, for the same reason.
  // New prop, `makeDonkeyBoard()` (60-props.js, right after `makeEasel()`): the same tripod-and-panel
  // shape as the painter's own easel, with a donkey dabbed on in flat boxes (the same trick the
  // easel's own daubs already use) in place of a painting, plus one more hidden group \u2014
  // `userData.decal`, the tail itself \u2014 toggled visible and moved to whichever spot the current
  // attempt lands on. Never baked: nothing hand-built in a world's own build function ever is, only
  // `fillRing()`'s own procedural fill runs `bakeDeep()`, so no `userData.keep` was needed to protect
  // the decal from a merge that was never going to happen anyway.
  //
  // A headless probe (`game.start('new')`, `game.load(6, 'from-hub')` directly, 3600 settling frames
  // so every wanderer, skater, kneeler and the two performers built earlier in this function had all
  // settled) swept a 2 m grid of the wood's floor between radius 8 and 56 \u2014 short of the radius
  // (58) where `forestRegion()`'s own procedural fill takes over \u2014 against `game.zones.blocked()`
  // and every live physics box and circle (1.4 m clearance), then tracked the top fifteen candidates
  // over 9000 more frames for closest approach to any wandering soul. `(0, 54)` came back clearest:
  // never closer than 9.34 m to the nearest wandering soul across the whole tracked window, at radius
  // 54.0, well south of the treehouse's own campsite cluster and everything else this wood hand-places.
  // Ground height there runs a gentle 1.0-1.1 m across a 4 m square with no cliff or step, so no extra
  // terrain work was needed.
  //
  // Built dead last of everything this wood adds, right after the origami grandmother above, for the
  // usual reason: `makeHuman()`/`randomPerson()` both draw off this wood's own shared `r()` sequence
  // unconditionally, and a fresh rig built any earlier would have shifted every random pick already
  // placed above it.
  //
  // `node dimension-cat/test/run.mjs` ran clean after this change: exit 0, every check `ok`, 0 console
  // warnings, no `FAIL` anywhere \u2014 Whisper Woods' own "to meet" count moved up by exactly one,
  // confirmed against the unmodified tree via `git stash`. No visual check was possible in this
  // environment (no browser, no Playwright), so whether the donkey reads as a donkey, whether the
  // blindfold sits where a blindfold should and whether the tail's own comic miss spots look plausible
  // rather than simply wrong are all unverified, the usual caveat every round like this carries. No
  // commitment yet to carry this to the other six worlds; like the noughts-and-crosses board before
  // it, this was built as a one-off to see whether the idea reads before deciding whether it's worth
  // repeating six more times.
  { const ptx = 0, ptz = 54, ptry = atan2(0 - ptx, 0 - ptz), ptdist = 0.9;
    const bx = ptx + sin(ptry) * ptdist, bz = ptz + cos(ptry) * ptdist, by0 = P.ground0(bx, bz);
    const board = makeDonkeyBoard(); board.position.set(bx, by0, bz); board.rotation.y = ptry + PI; W.add(board);
    P.addBox(bx, by0 + 0.8, bz, 0.7, 1.6, 0.5, { cam: false });
    const ptWard = makeWardrobe(r, { shirts: [0xd97a4a, 0x4a7ad9], pants: [0x3a4a3a], shoes: [0x3a2a1e] });
    const blindKid = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, wardrobe: ptWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(blindKid.group);
    game.npcs.push(new PinTheTail(game, blindKid, board.userData, { x: ptx, z: ptz, ry: ptry,
      cries: ['Rump or nowhere near it, puss \u2014 same odds every single spin.', "Mind your tail, puss \u2014 she's not looking where she's going, blindfold or not.", 'Third spin running and still nowhere close. Camp record stands at two in a row.'] })); }

  // Sixth and last stop for "thumb war" (Robot City round 1985, Candy Land round 1986, Victorian round
  // 1987, Sunny Shore round 1988, Frosty Peak round 1989), closing out the rollout: **two kids stand
  // close together on open forest floor well east of the hollow oak, one hand each clasped together at
  // chest height, rocking through a four-beat count-off before circling their thumbs against each
  // other** \u2014 never quite pinning, so the next count-off always starts fresh. *"One, two, three,
  // four, I declare a thumb war, puss!"* *"Pinned it! ...no? Fine, go again."* *"Best out of a hundred,
  // easy \u2014 the fairies always nudge our thumbs apart before either of us properly pins it."*
  // Whisper Woods' own "to meet" count moves up by two, the duel needing both kids rather than one.
  //
  // No new controller or prop: the exact same `ThumbWar` (55-npcs.js) the five earlier stops already
  // use, just a new call site at the end of `buildForest` \u2014 no table or rope, so nothing needed
  // building beyond the two rigs themselves; `ThumbWar`'s own constructor already calls
  // `game.physics.ground0()` for each rig individually, so no `placeT`/`boxT` wrapping was needed even
  // on this wood's gently rolling floor.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(6, 'from-hub')` directly, 3600 settling frames so every wanderer,
  // skater, kneeler and every hand-placed performer already built above had all settled) swept a 2 m
  // grid of the forest floor between radius 15 and 54 \u2014 short of the radius (58) where
  // `forestRegion()`'s own procedural fill takes over \u2014 against `game.zones.blocked()` and every
  // live physics box and circle (1.4 m clearance), then tracked the top twelve candidates over 9000
  // more frames sampling every settled NPC rig and squirrel every 15th frame for closest approach to
  // any wandering soul. `(52, 12)` came back clearest: 4.68 m from the nearest box or circle at the
  // settle snapshot and never closer than 5.10 m to any wandering soul across the whole tracked window,
  // at radius 53.4 \u2014 comfortably short of the 58 m hand-off and well east of every other
  // hand-placed fixture in this wood. Ground there reads a flat 0.73-0.89 m band across a 2 m square
  // (checked directly), close enough to flat that no terrain work was needed. Shirt colours (0x7a3a8a,
  // 0x4a9a6a) checked against every `shirts:` literal already drawn in this file \u2014 no clash.
  //
  // Built dead last of everything this wood adds, right after the pin-the-tail camper above and right
  // before `spawnBySquirrel()`'s own call, for the usual reason: `makeHuman()`/`randomPerson()` both
  // draw off this wood's own shared `r()` sequence unconditionally, and a fresh rig built any earlier
  // would have shifted every random pick already placed above it.
  //
  // `node dimension-cat/test/run.mjs` ran clean after this change: exit 0, every check `ok`, 0 console
  // warnings, no `FAIL` anywhere, confirmed against the unmodified tree via `git stash` that the "to
  // meet" count really did move by exactly two and nothing else shifted. No visual check was possible
  // in this environment (no browser, no Playwright), so whether the clasped hands read as a thumb war
  // against this wood's own dappled gloom \u2014 rather than two kids just standing close \u2014 is
  // unverified, the usual caveat every round like this carries. All seven worlds now share this
  // vignette (Robot City, Candy Land, Victorian, Sunny Shore, Frosty Peak, Whisper Woods); the rollout
  // is complete.
  { const twx = 52, twz = 12, twry = atan2(0 - twx, 0 - twz);
    const twWardA = makeWardrobe(r, { shirts: [0x7a3a8a], pants: [0x3a2a1e, 0x2a2018] });
    const twWardB = makeWardrobe(r, { shirts: [0x4a9a6a], pants: [0x2a2018, 0x3a2a1e] });
    const twA = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, wardrobe: twWardA }),
      hat: null, coat: null, scarf: null, bag: null, backpack: null, glasses: false });
    const twB = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, wardrobe: twWardB }),
      hat: null, coat: null, scarf: null, bag: null, backpack: null, glasses: false });
    W.add(twA.group); W.add(twB.group);
    game.npcs.push(new ThumbWar(game, twA, twB, { x: twx, z: twz, ry: twry,
      cries: ['One, two, three, four, I declare a thumb war, puss!', "Pinned it! ...no? Fine, go again.", "Best out of a hundred, easy \u2014 the fairies always nudge our thumbs apart before either of us properly pins it."] })); }

  // Rock, paper, scissors rollout, stop six of six, closing it out: round 1991 introduced
  // `RockPaperScissors` (55-npcs.js, right after `ThumbWar`) in the Neighborhood, and rounds 1992-1996
  // took it to Robot City, Candy Land, Victorian, Sunny Shore and Frosty Peak in the same order
  // `ThumbWar`'s own rollout already used. Whisper Woods is last. No new controller or prop: the exact
  // same `RockPaperScissors` the other five worlds already use, just a new pair of kids on a quiet
  // stretch of forest floor southwest of the glade, well past the thumb-war pair above. Shirt colours
  // (0x2ab5c4, 0xe0a02a, the same pair every other stop in this rollout already wears) checked against
  // every `shirt:`/`shirts:` literal already drawn in this file \u2014 no exact clash.
  //
  // A headless probe (`game.travel(6, 'from-hub')` directly, 3600 settling frames so every wanderer,
  // hopscotcher, kneeler and both hand-placed duos above had already settled) swept a 2 m grid of the
  // forest floor between radius 15 and 54 \u2014 short of the radius (58) where `forestRegion()`'s own
  // procedural fill takes over \u2014 against every live physics box and circle (1.4 m clearance against
  // each box's actual min/max, not just a centre point), then tracked the top fifteen candidates over
  // 9000 more frames sampling every live NPC every 15th frame for closest approach to any wandering
  // soul. `(-40, -30)` came back clearest: 7.25 m from the nearest static collider at the settle
  // snapshot, radius 50.0, and never closer than 8.25 m to any wandering soul across the whole tracked
  // window \u2014 the best minimum-soul-distance of every candidate checked, comfortably clear of the
  // thumb-war pair at (52, 12) and the hollow oak's own home at (0, 50). Ground there reads a flat
  // 0.000 across a 2 m square (checked directly), so no terrain work was needed beyond
  // `RockPaperScissors`'s own constructor, which already calls `game.physics.ground0()` per rig. `ry`
  // points the pair back toward the hollow oak, the same convention every other stop in this rollout
  // uses.
  //
  // Built dead last of everything this wood adds, right after the thumb-war pair above and right
  // before `spawnBySquirrel()`'s own call, for the usual reason: `makeHuman()`/`randomPerson()` both
  // draw off this wood's own shared `r()` sequence unconditionally, and a fresh rig built any earlier
  // would have shifted every random pick already placed above it.
  //
  // `node dimension-cat/test/run.mjs` ran clean after this change: exit 0, every check `ok`, 0 console
  // warnings, no `FAIL` anywhere, confirmed against the unmodified tree via `git stash` that the "to
  // meet" count really did move by exactly two and nothing else shifted. No visual check was possible
  // in this environment (no browser, no Playwright), so whether the pair reads clearly against this
  // stretch of forest floor is unverified, the usual caveat every round like this carries. All seven
  // worlds now share this vignette; the rollout is complete.
  { const rpx = -40, rpz = -30, rpry = atan2(0 - rpx, 0 - rpz);
    const rpWardA = makeWardrobe(r, { shirts: [0x2ab5c4], pants: [0x3a2a1e, 0x2a2018] });
    const rpWardB = makeWardrobe(r, { shirts: [0xe0a02a], pants: [0x2a2018, 0x3a2a1e] });
    const rpA = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, wardrobe: rpWardA }),
      hat: null, coat: null, scarf: null, bag: null, backpack: null, glasses: false });
    const rpB = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, wardrobe: rpWardB }),
      hat: null, coat: null, scarf: null, bag: null, backpack: null, glasses: false });
    W.add(rpA.group); W.add(rpB.group);
    game.npcs.push(new RockPaperScissors(game, rpA, rpB, { x: rpx, z: rpz, ry: rpry,
      cries: ["Rock, paper, scissors, shoot! ...rock again? We both always throw rock, puss.", "Best of a hundred, easy \u2014 the fairies nudge our hands the same way every time.", "Paper beats rock, so they say. Try telling either of our fists that."] })); }

  // Jacks rollout's sixth and last stop, closing it out: round 1999 introduced `Jacks` (55-npcs.js)
  // in Candy Land, and rounds 2000-2003 took it to Robot City, Victorian, Sunny Shore and Frosty
  // Peak. Whisper Woods is last. No new controller: the exact same `Jacks` class, just a new kid and
  // a new spot. **A kid kneels on open forest floor well northeast of the thumb-war pair, bouncing a
  // little red ball while snatching silvered jacks off the ground.** *"Onesies... twosies...
  // threesies..."* *"Don\u2019t you dare let it touch the ground twice."* *"One more clean sweep and
  // that\u2019s six in a row, puss."*
  //
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses: `game.start('new')`,
  // `game.load(6, 'from-hub')` directly, then 3600 settling frames so every wanderer, skater,
  // kneeler and every hand-placed performer already built above had all settled) swept a 2 m grid of
  // the forest floor between radius 15 and 54 \u2014 short of the radius (58) where `forestRegion()`'s
  // own procedural fill takes over \u2014 against `game.zones.blocked()` and every live physics box
  // and circle (1.4 m clearance), then tracked the top candidates over 9000 more frames sampling
  // every live NPC and squirrel every 15th frame for closest approach to any wandering soul. `(46,
  // 28)` came back clearest: 4.33 m from the nearest static box or circle at the settle snapshot,
  // radius 53.9, and never closer than 6.02 m to any wandering soul across the whole tracked window
  // \u2014 the best minimum-soul-distance of every candidate checked, comfortably clear of the
  // Ferris wheel's own box at (48, -3.5) and well clear of everything else this wood hand-places.
  // Ground there runs a gentle slope (0.99-1.15 m across a 1 m square, checked directly), flat
  // enough that the kneeling kid and her scattered jacks (sharing one `ground0()` sample the same
  // way every other `Jacks` stop does) shouldn't visibly float or sink. `ry` points her back toward
  // the origin, the same convention every other stop in this rollout uses. Shirt colour (0xc93a8a, a
  // berry magenta) checked against every `shirts:`/`shirt:` literal already in this file \u2014 no
  // exact clash; the controller's own default jack and ball colours were kept, also with no clash.
  //
  // Built dead last of everything this wood adds, right after the rock-paper-scissors pair above and
  // right before `spawnBySquirrel()`'s own call, for the usual reason: `makeHuman()`/`randomPerson()`
  // both draw off this wood's own shared `r()` sequence unconditionally, and a fresh rig built any
  // earlier would have shifted every random pick already placed above it.
  //
  // `node dimension-cat/test/run.mjs` ran clean after this change: exit 0, every check `ok`, 0
  // console warnings, no `FAIL` anywhere, confirmed against the unmodified tree via `git stash` that
  // Whisper Woods' own "to meet" count really did move by exactly one and nothing else shifted. No
  // visual check was possible in this environment (no browser, no Playwright), so whether the scatter
  // and the pile read clearly against this wood's own dappled gloom is unverified, the usual caveat
  // every round like this carries. All seven worlds now share this vignette (Candy Land, Robot City,
  // Victorian, Sunny Shore, Frosty Peak, Whisper Woods); the rollout is complete.
  { const jkx = 46, jkz = 28, jkry = atan2(0 - jkx, 0 - jkz);
    const jkWard = makeWardrobe(r, { shirts: [0xc93a8a], pants: [0x2a2a30, 0x3a3228] });
    const jkRig = makeHuman({ ...randomPerson(r, { female: r.chance(0.6), child: true, wardrobe: jkWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(jkRig.group);
    game.npcs.push(new Jacks(game, jkRig, { x: jkx, z: jkz, ry: jkry,
      cries: ['\ud83d\udd34 "Onesies... twosies... threesies..."', '\ud83d\udc4b "Don\u2019t you dare let it touch the ground twice."', '\ud83c\udfaf "One more clean sweep and that\u2019s six in a row, puss."'] })); }

  // Jenga rollout's sixth and last stop, closing it out: round 2007 introduced the six-layer,
  // 90\u00b0-alternating tower and the two `Kneeler`-faced kids (55-npcs.js, no new controller) in
  // the Neighborhood, and rounds 2008-2012 carried it to Candy Land, Robot City, Victorian, Sunny
  // Shore and Frosty Peak in turn. Whisper Woods is the one world still owed its own. No new
  // controller or prop: the exact same static eighteen-block tower (plain scenery, no physics box
  // of its own, `bakeDeep()` folds it in) and the same two `Kneeler` rigs faced across it, just a
  // new pair of kids and a new spot. **Two kids now kneel across a six-layer tower of wooden blocks
  // on open forest floor northeast of the glade, one block pulled a third of the way out of the
  // stack and another lying loose on the ground where it was set down a turn ago.** *"Don\u2019t you
  // dare breathe on it, puss."* *"Eighteen blocks still standing \u2014 new record, if neither of us
  // sneezes."* *"That one\u2019s wobbling. I\u2019m not touching that one."* *"One more pull and
  // it\u2019s your turn to panic, not mine."* Both kids count as the usual kind of friend, so
  // Whisper Woods' own "to meet" count rises by two.
  //
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses: `game.start('new')`,
  // `game.load(6, 'from-hub')` directly, 3600 settling frames so every wanderer, skater, kneeler,
  // the card-trick performer, the origami lady, the pin-the-tail camper, the thumb-war pair, the
  // rock-paper-scissors pair and the jacks girl above had all settled) swept a 2 m grid of the
  // forest floor between radius 15 and 54 \u2014 short of the radius (58) where `forestRegion()`'s
  // own procedural fill takes over \u2014 against `game.zones.blocked()` and every live physics box
  // and circle (1.8 m clearance), ranked by distance to the nearest box, circle or settled NPC, then
  // tracked the top twenty candidates over 9000 more frames sampling every live NPC and squirrel
  // every 15th frame for closest approach to any wandering soul. `(18, 30)` came back clearest once
  // the wandering-soul tracking was weighed in: 4.27 m from the nearest static box, circle or
  // settled NPC at the settle snapshot, radius 35.0, and never closer than 6.00 m to a wandering
  // soul across the whole tracked window \u2014 the best minimum-soul-distance of every candidate
  // checked, 26.9 m clear of the hollow oak at (0, 50), 28.1 m clear of the jacks girl at (46, 28)
  // and well clear of the thumb-war pair, the rock-paper-scissors pair and everything else this
  // wood hand-places. Ground there reads 1.099 m and never strays more than 0.082 m across a 0.8 m
  // radius (checked directly), flat enough that the tower and both kneeling kids (sharing one
  // `ground0()` sample the same way every other stop in this rollout does) shouldn't visibly float
  // or sink. `ry` points the pair back toward the origin, the same convention every other stop in
  // this rollout uses.
  //
  // Shirt colours (0x5a2a8a, 0x2a9a4a, the same pair every earlier stop in this rollout already
  // wears) checked against every `shirt:`/`shirts:` literal already drawn in this file \u2014 no
  // exact clash.
  //
  // Built dead last of everything this wood adds, right after the jacks girl above and right before
  // `spawnBySquirrel()`'s own call, for the usual reason: `makeHuman()`/`randomPerson()` both draw
  // off this wood's own shared `r()` sequence unconditionally, and a fresh rig built any earlier
  // would have shifted every random pick already placed above it.
  //
  // `node dimension-cat/test/run.mjs` ran clean after this change: exit 0, every check `ok`, 0
  // console warnings, no `FAIL` anywhere, confirmed against the unmodified tree via `git stash` that
  // Whisper Woods' own "to meet" count really did move by exactly two and nothing else shifted. No
  // visual check was possible in this environment (no browser, no Playwright), so whether the tower
  // reads as a wobbly stack of blocks against this wood's own dappled gloom is unverified, the usual
  // caveat every round like this carries. All seven worlds now share this vignette (Neighborhood,
  // Candy Land, Robot City, Victorian, Sunny Shore, Frosty Peak, Whisper Woods); the rollout is
  // complete.
  { const jgx = 18, jgz = 30, jgry = atan2(0 - jgx, 0 - jgz), jgGap = 1.2;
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

  // Double dutch rollout, sixth and last stop, closing it out: round 2013 introduced `DoubleDutch`
  // (55-npcs.js, right after `JumpRoper`) in the Neighborhood, and rounds 2014-2018 carried it to
  // Candy Land, Robot City, Victorian, Sunny Shore and Frosty Peak in the same order every earlier
  // rollout on this hub has used. Whisper Woods is the one world still owed its own. No new
  // controller or prop: the exact same `DoubleDutch` class, just three new kids and a new spot on
  // open forest floor.
  //
  // A headless probe (`game.start('new')`, `game.load(6, 'from-hub')` directly, 3600 settling
  // frames so every wanderer, skater, kneeler, the card-trick performer, the origami lady, the
  // pin-the-tail camper, the thumb-war pair, the rock-paper-scissors pair, the jacks girl and the
  // jenga pair above had all settled, then a 2 m grid sweep of the forest floor between radius 15
  // and 54 \u2014 short of the radius (58) where `forestRegion()`'s own procedural fill takes over
  // \u2014 against `game.zones.blocked()` and every live physics box and circle, 3.5 m clearance
  // since three rigs and a swinging pair of ropes need more room than one kneeling kid, then 9000
  // more frames tracking the top twenty candidates for closest approach to any wandering soul)
  // found `(-44, -12)` clearest once the wandering-soul tracking was weighed in: 6.08 m from the
  // nearest wandering soul across the whole tracked window, the best of every candidate checked,
  // and flat (`ground0()` reads 0.944 m at the centre and never strays more than 0.02 m from that
  // across a 0.8 m radius, checked directly) so the three rigs (sharing one `ground0()` sample the
  // same way `DoubleDutch`'s own constructor already does) won't visibly float or sink. Radius 45.6
  // keeps it short of the 58 m hand-off, well clear of the catch-playing pair at (-43, -3), the
  // beehive and keeper at (-43, 2), the honey jar stand at (-43, 5) and the stump-pitch pair at
  // (-46, -30). `ry` points the trio back toward the hollow oak, the usual "face the passers-by"
  // convention every stop in this rollout uses.
  //
  // Shirt colours (0x3ad98a, 0xd93a6a, 0xf2b705, the same trio every earlier stop in this rollout
  // already wears) checked against every `shirts:`/`shirt:` literal already in this wood's own
  // build \u2014 no exact clash.
  //
  // Built dead last of everything this wood adds, right after the jenga pair above and right before
  // `spawnBySquirrel()`'s own call, the same tail-end spot every round like this uses, for the usual
  // reason: `makeHuman()`/`randomPerson()` both draw off this wood's own shared `r()` sequence
  // unconditionally, and a fresh rig built any earlier would have shifted every random pick already
  // placed above it.
  //
  // `node dimension-cat/test/run.mjs` ran clean after this change: exit 0, every check `ok`, 0
  // console warnings, no `FAIL` anywhere, confirmed against the unmodified tree via `git stash` that
  // this wood's own "to meet" count really did move by exactly three and nothing else shifted. No
  // visual check was possible in this environment (no browser, no Playwright), so whether the two
  // ropes read as ropes rather than two stray sticks is unverified, the usual caveat every round
  // like this carries. All seven worlds now share this vignette (Neighborhood, Candy Land, Robot
  // City, Victorian, Sunny Shore, Frosty Peak, Whisper Woods); the rollout is complete.
  { const ddx = -44, ddz = -12, ddry = atan2(0 - ddx, 0 - ddz);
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

  // Tic-tac-toe rollout, sixth and last stop, closing it out: round 2020 introduced `TicTacToe`
  // (55-npcs.js, right after `RockPaperScissors`) in Candy Land, and rounds 2021-2024 carried it to
  // Robot City, Victorian, Sunny Shore and Frosty Peak in the same order every earlier rollout on
  // this hub (thumb war, rock-paper-scissors, jacks, jenga, double dutch) has already used. Whisper
  // Woods is the one world still owed its own. No new controller or prop: the exact same `TicTacToe`
  // class, two kids kneeling either side of a board scratched into the forest floor, the same fixed
  // nine-move draw every stop in this rollout already plays.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(6, 'from-hub')` directly, 3600 settling frames so every
  // wanderer, skater, kneeler, the card-trick performer, the origami lady, the pin-the-tail camper,
  // the thumb-war pair, the rock-paper-scissors pair, the jacks girl, the jenga pair and the
  // double-dutch trio above had all settled) swept a 2 m grid of the forest floor between radius 15
  // and 54 \u2014 short of the radius (58) where `forestRegion()`'s own procedural fill takes over
  // \u2014 against `game.zones.blocked()` and every live physics box and circle (centre-to-nearest-
  // edge, not just a centre point), then tracked the top fifteen candidates over 9000 more frames
  // sampling every live NPC and squirrel every 15th frame for closest approach to any wandering
  // soul. `(-48, 8)` came back clearest once the wandering-soul tracking was weighed in: 4.65 m from
  // the nearest static box or circle at the settle snapshot, radius 48.7, and never closer than 5 m
  // to any wandering soul across the whole tracked window \u2014 the best minimum-soul-distance of
  // every candidate checked \u2014 well clear of the beehive and keeper at (-43, 2), the honey jar
  // stand at (-43, 5), the catch-playing pair at (-43, -3), the double-dutch trio at (-44, -12) and
  // every other hand-placed spot on this wood's own west side. Ground there reads 1.096 m at the
  // centre and never strays more than 0.03 m from that across a 0.8 m radius (checked directly),
  // flat enough that the board and both kneeling kids (sharing one `ground0()` sample the same way
  // `TicTacToe`'s own constructor already does) won't visibly float or sink. `ry` points the pair
  // back toward the hollow oak, the usual "face the passers-by" convention every stop in this
  // rollout uses.
  //
  // Shirt colours (0xe8763a, 0x3a6ae8, the same pair every earlier stop in this rollout already
  // wears) checked against every `shirts:`/`shirt:` literal already drawn in this file \u2014 no
  // exact clash.
  //
  // Built dead last of everything this wood adds, right after the double-dutch trio above and right
  // before `spawnBySquirrel()`'s own call, the same tail-end spot every round like this uses, for
  // the usual reason: `makeHuman()`/`randomPerson()` both draw off this wood's own shared `r()`
  // sequence unconditionally, and a fresh rig built any earlier would have shifted every random pick
  // already placed above it.
  //
  // `node dimension-cat/test/run.mjs` ran clean after this change: exit 0, every check `ok`, 0
  // console warnings, no `FAIL` anywhere, confirmed against the unmodified tree via `git stash` that
  // this wood's own "to meet" count really did move by exactly two and nothing else shifted. No
  // visual check was possible in this environment (no browser, no Playwright), so whether the board
  // reads as a tic-tac-toe grid against this wood's own forest floor is unverified, the usual caveat
  // every round like this carries. All seven worlds now share this vignette (Candy Land, Robot City,
  // Victorian, Sunny Shore, Frosty Peak, Whisper Woods); the Neighborhood is the one spot still owed
  // its own stop, carried over from an earlier rollout's own pattern of leaving the Neighborhood for
  // last.
  { const ttx = -48, ttz = 8, ttry = atan2(0 - ttx, 0 - ttz);
    const ttWardA = makeWardrobe(r, { shirts: [0xe8763a], pants: [0x3a2a1e, 0x2a2018] });
    const ttWardB = makeWardrobe(r, { shirts: [0x3a6ae8], pants: [0x2a2018, 0x3a2a1e] });
    const ttA = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, wardrobe: ttWardA }),
      hat: null, coat: null, scarf: null, bag: null, backpack: null, glasses: false });
    const ttB = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, wardrobe: ttWardB }),
      hat: null, coat: null, scarf: null, bag: null, backpack: null, glasses: false });
    W.add(ttA.group); W.add(ttB.group);
    game.npcs.push(new TicTacToe(game, ttA, ttB, { x: ttx, z: ttz, ry: ttry, rand: r, t0: r.range(0, 10), cryT0: r.range(5, 10),
      cries: ['\ud83d\udc46 "Centre square\u2019s mine. Always is."', '\u270f\ufe0f "...and that\u2019s a draw. Again."', '\ud83d\udc40 "Don\u2019t breathe on it, you\u2019ll smudge my O."'] })); }

  // Hand-clapping rollout, seventh and last stop, closing it out: round 2027 introduced
  // `HandClapGame` (55-npcs.js, right after `TicTacToe`) in Candy Land, and rounds 2028-2031 carried
  // it to Robot City, Victorian, Sunny Shore and Frosty Peak in the same order every earlier rollout
  // on this hub has already used. Whisper Woods is the one world still owed its own. No new
  // controller or prop: the exact same `HandClapGame` class, two kids standing close and facing each
  // other, clapping through an endless beat that never misses and never finishes.
  //
  // A headless probe (`game.load(6, 'from-hub')` directly — this world's `build()` sets
  // `game.physics.terrain` synchronously before returning, so no fade wait is needed the way
  // `travel()`'s own real 520ms `setTimeout` would require — then 3600 settling frames so every
  // wanderer, skater, kneeler, the card-trick performer, the origami lady, the pin-the-tail camper,
  // the thumb-war pair, the rock-paper-scissors pair, the jacks girl, the jenga pair, the
  // double-dutch trio and the tic-tac-toe pair above had all settled, then a 2 m grid sweep of the
  // forest floor between radius 15 and 54 against `game.zones.blocked()` and every live physics box
  // and circle, at least 5 m clear of every one of the ten hand-placed spots already checked, ranked
  // by distance to the nearest static collider, then 9000 more frames tracking the top fifteen
  // candidates for closest approach to any wandering soul) found `(-30, -26)` clearest once the
  // soul-distance tracking was weighed in: 4.24 m from the nearest static box or circle at the
  // settle snapshot, 10.8 m from the nearest other hand-placed spot, and never closer than 5.66 m to
  // any wandering soul across the whole tracked window \u2014 the best minimum-soul-distance of
  // every candidate checked. Ground there reads 1.418 m at the centre and never strays more than
  // 0.031 m from that across a 0.5 m radius (checked directly, sharing one `ground0()` sample the
  // same way `HandClapGame`'s own constructor already does), flat enough that neither rig will
  // visibly float or sink. `ry` points the pair back toward the hollow oak, the usual "face the
  // passers-by" convention every stop in this rollout uses.
  //
  // Shirt colours (0x4ae8c4, 0xe84a7a) checked against every `shirts:`/`shirt:` literal already
  // drawn in this file \u2014 no exact clash.
  //
  // Built dead last of everything this wood adds, right after the tic-tac-toe pair above and right
  // before `spawnBySquirrel()`'s own call, the same tail-end spot every round like this uses, for
  // the usual reason: `makeHuman()`/`randomPerson()` both draw off this wood's own shared `r()`
  // sequence unconditionally, and a fresh rig built any earlier would have shifted every random pick
  // already placed above it.
  //
  // `node dimension-cat/test/run.mjs` ran clean after this change: exit 0, every check `ok`, 0
  // console warnings, no `FAIL` anywhere, confirmed against the unmodified tree via `git stash` that
  // this wood's own "to meet" count really did move by exactly two and nothing else shifted. No
  // visual check was possible in this environment (no browser, no Playwright), so whether the motion
  // reads as clapping rather than just arm-waving is unverified, the same caveat the last five
  // rounds each carried. Six of the seven worlds now share this vignette (Candy Land, Robot City,
  // Victorian, Sunny Shore, Frosty Peak, Whisper Woods); the Neighborhood is the one world still
  // owed its own stop.
  { const hcx = -30, hcz = -26, hcry = atan2(0 - hcx, 0 - hcz);
    const hcWardA = makeWardrobe(r, { shirts: [0x4ae8c4], pants: [0x3a2a1e, 0x2a2018] });
    const hcWardB = makeWardrobe(r, { shirts: [0xe84a7a], pants: [0x2a2018, 0x3a2a1e] });
    const hcA = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, wardrobe: hcWardA }),
      hat: null, coat: null, scarf: null, bag: null, backpack: null, glasses: false });
    const hcB = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, wardrobe: hcWardB }),
      hat: null, coat: null, scarf: null, bag: null, backpack: null, glasses: false });
    W.add(hcA.group); W.add(hcB.group);
    game.npcs.push(new HandClapGame(game, hcA, hcB, { x: hcx, z: hcz, ry: hcry, rand: r, t0: r.range(0, 10), cryT0: r.range(5, 10),
      cries: ['Mine, mine, yours, mine \u2014 don\u2019t lose count!', 'Missed one! That\u2019s an extra round, those are the rules.'] })); }

  // Checkers rollout, seventh and last stop, closing it out: round 2034 introduced the `Checkers`
  // controller (55-npcs.js, right after `HandClapGame`) in Candy Land, and rounds 2035-2038 carried
  // it to Robot City, Victorian, Sunny Shore and Frosty Peak, the same order every earlier rollout
  // on this wood (thumb war, rock-paper-scissors, jacks, jenga, double dutch, tic-tac-toe,
  // hand-clapping) has already used. Whisper Woods is the one world still owed its own. No new
  // controller or prop: the exact same `Checkers` class, two kids kneeling either side of a small
  // chequered board, each nosing their own piece one diagonal step in and back out, in turn,
  // forever, never quite starting a real game.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(6, 'from-hub')` directly, 3600 settling frames so every
  // wanderer, skater, kneeler, the card-trick performer, the origami lady, the pin-the-tail camper
  // and every hand-placed vignette above — the thumb-war pair, the rock-paper-scissors pair, the
  // jacks girl, the jenga pair, the double-dutch trio, the tic-tac-toe pair and the hand-clapping
  // pair — had all settled) swept a 2 m grid of the forest floor between radius 15 and 54 — short
  // of the radius (58) where `forestRegion()`'s own procedural fill takes over — against
  // `game.zones.blocked()`, every live physics box and circle (2.0 m clearance) and a 4.5 m
  // keep-clear of all 112 existing hand-placed spots (found by scanning `game.npcs` for a fixed
  // x/z rather than hand-copying coordinates), then tracked the fifteen widest-clearance candidates
  // over 9000 more frames sampling every live NPC every 15th frame for closest approach to any
  // wandering soul. `(-4, 42)` came back clearest once the soul-distance tracking was weighed in:
  // 4.61 m from the nearest static box or circle at the settle snapshot, 5.75 m from the nearest
  // other hand-placed spot, radius 42.2, and never closer than 4.59 m to any wandering soul across
  // the whole tracked window — comfortably clear of every other candidate checked. Ground there is
  // close to flat (`ground0()` reads 0.982 m at the centre and never strays more than 0.027 m from
  // that across a 0.5 m radius, checked directly, sharing one sample the same way `Checkers`'s own
  // constructor already does), so no terrain work was needed. `ry` points the pair back toward the
  // hollow oak, the usual "face the passers-by" convention every stop in this rollout uses.
  //
  // Shirt colours (0xe8a23a, 0x3ae8a2) checked against every `shirts:`/`shirt:` literal already
  // drawn in this file — no exact clash.
  //
  // Built dead last of everything this wood adds, right after the hand-clapping pair above and
  // right before `spawnBySquirrel()`'s own call, the same tail-end spot every round like this uses,
  // for the usual reason: `makeHuman()`/`randomPerson()` both draw off this wood's own shared `r()`
  // sequence unconditionally, and a fresh rig built any earlier would have shifted every random pick
  // already placed above it.
  //
  // `node dimension-cat/test/run.mjs` ran clean after this change: exit 0, every check `ok`, 0
  // console warnings, no `FAIL` anywhere, confirmed against the unmodified tree via `git stash`
  // that this wood's own "to meet" count really did move by exactly two and nothing else shifted.
  // No visual check was possible in this environment (no browser, no Playwright), so whether the
  // board reads as a piece being nudged against this wood's own forest floor is unverified, the
  // same caveat every round like this carries. All seven worlds now share this vignette (Candy
  // Land, Robot City, Victorian, Sunny Shore, Frosty Peak, Whisper Woods, Neighborhood still owed
  // its own stop from the start of this rollout) — Checkers is now the eighth vignette to make it
  // all the way around, after thumb war, rock-paper-scissors, jacks, jenga, double dutch,
  // tic-tac-toe and hand-clapping.
  { const ckx = -4, ckz = 42, ckry = atan2(0 - ckx, 0 - ckz);
    const ckWardA = makeWardrobe(r, { shirts: [0xe8a23a], pants: [0x3a2a1e, 0x2a2018] });
    const ckWardB = makeWardrobe(r, { shirts: [0x3ae8a2], pants: [0x2a2018, 0x3a2a1e] });
    const ckA = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, wardrobe: ckWardA }),
      hat: null, coat: null, scarf: null, bag: null, backpack: null, glasses: false });
    const ckB = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, wardrobe: ckWardB }),
      hat: null, coat: null, scarf: null, bag: null, backpack: null, glasses: false });
    W.add(ckA.group); W.add(ckB.group);
    game.npcs.push(new Checkers(game, ckA, ckB, { x: ckx, z: ckz, ry: ckry, rand: r, t0: r.range(0, 10), cryT0: r.range(5, 10),
      cries: ['\u26ab "Your move."', '\ud83e\udd14 "Still thinking."', '\ud83d\udc40 "That\u2019s not even a legal jump, but go on."'] })); }

  // Hide and seek rollout, seventh and last stop, closing it out: rounds 2041, 2043, 2044, 2045
  // and 2046 gave Candy Land, Robot City, Victorian, Sunny Shore and Frosty Peak their own stop, in
  // that order, the same order every other paired vignette in this game (checkers, hand-clapping,
  // tic-tac-toe, double dutch) has already walked for this wood too — Whisper Woods is the one
  // world still owed its own. No new controller: the exact same `Seeker` and `Kneeler` classes those
  // five rounds already built, just three plain wooden crates standing in for the candy canes,
  // crates and barrels those other lands leaned on. **A girl presses both hands over her eyes
  // against a crate on the forest floor, counting steadily, while two more kids crouch low behind
  // two more crates a couple of steps away, waiting her out.** *"🙈 "...six... seven... eight...""*
  // *"🤫 "Shh — she's not even looking this way.""*
  //
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses: `game.start('new')`,
  // `game.load(6, 'from-hub')` directly, 3600 settling frames so every wanderer, skater, kneeler,
  // the card-trick performer, the origami lady, the pin-the-tail camper, the checkers pair above and
  // every other hand-placed vignette in this wood had all settled, then a second pass sampling every
  // live NPC's own position every 20th frame over 9000 more frames to build a point cloud of
  // everywhere anyone not airborne had actually stood or walked) swept a 2 m grid of the forest
  // floor between radius 15 and 54 — short of the radius (58) where `forestRegion()`'s own
  // procedural fill takes over — against `game.zones.blocked()`, every live physics box, and that
  // whole point cloud at once, checking all three footprints of the cluster (the seeker's own spot
  // plus both fixed hider offsets, `(x−3, z−2)` and `(x+3, z−2)`, the same layout every earlier stop
  // in this rollout uses) rather than just one settled snapshot, with a 4.5 m keep-clear of all 150
  // other fixed-position NPCs already in this wood (found by scanning `game.npcs` for a fixed x/z
  // rather than hand-copying coordinates). `(26, 36)` came back clearest: 5.15 m from the nearest
  // other hand-placed spot (a charger at `(26.5, 29.5)`) and never closer than 5.15 m to any point in
  // the tracked cloud across the whole window, radius 44.4 — comfortably clear of every candidate
  // closer to the edge of the hand-built core. Ground there is gently sloped rather than flat
  // (`ground0()` reads 0.82 m at the seeker's own spot, 1.00 m and 0.68 m at the two hiders', a 0.32
  // m spread), so the seeker, both hiders and all three crates each sit on their own `ground0()`
  // sample instead of one shared height, the same care every stop in this rollout already takes on
  // uneven ground. `ry` points the seeker back toward the hollow oak, the usual "face the passers-by"
  // convention every stop in this rollout uses.
  //
  // Shirt colours reused the usual three (0x3a9a7a, 0x9a4a2a, 0x2a4a9a) every earlier stop in this
  // rollout wears — checked against every `shirts:`/`shirt:` literal already in this wood's own
  // build, no clash.
  //
  // Built dead last of everything this wood adds, right after the checkers pair above and right
  // before `spawnBySquirrel()`'s own call, the same tail-end spot every round like this uses, for the
  // usual reason: `makeHuman()`/`randomPerson()` both draw off this wood's own shared `r()` sequence
  // unconditionally, and a fresh rig built any earlier would have shifted every random pick already
  // placed above it.
  //
  // `node dimension-cat/test/run.mjs` ran clean after this change: exit 0, every check `ok`, 0
  // console warnings, no `FAIL` anywhere, confirmed against the unmodified tree via `git stash` that
  // this wood's own "to meet" count moved from 259 to 262, exactly the three new friends, and the
  // only other differences anywhere in the suite were the same harmless numeric drift (a kite's own
  // height and line length, three worlds' own cat-rest heights) every round like this already flags
  // as the expected ripple when a shared-`rnd()` nudge travels forward through later worlds. No
  // visual check was possible in this environment (no browser, no Playwright), so whether the crates
  // read clearly as something to crouch behind on the forest floor is unverified, the usual caveat
  // every round like this carries. All seven worlds now share this vignette (Candy Land, Robot City,
  // Victorian, Sunny Shore, Frosty Peak, Whisper Woods, Neighborhood still owed its own stop from the
  // start of this rollout) — hide and seek is now the ninth vignette to make it all the way around,
  // after thumb war, rock-paper-scissors, jacks, jenga, double dutch, tic-tac-toe, hand-clapping and
  // checkers.
  { const hsx = 26, hsz = 36, hsry = atan2(0 - hsx, 0 - hsz);
    const hsCrateM = mat(0x6b5a42, { roughness: 0.9, map: TEX.planks(28, 30) });
    const hsCrateS = 0.95;
    const seekCz = hsz + 0.9, seekCy = P.ground0(hsx, seekCz);
    mesh(G.box(hsCrateS, hsCrateS, hsCrateS), hsCrateM, { x: hsx, y: seekCy + hsCrateS / 2, z: seekCz, ry: r() * 0.5, parent: W });
    P.addBox(hsx, seekCy + hsCrateS / 2, seekCz, hsCrateS, hsCrateS, hsCrateS, { cam: false });
    const seekWard = makeWardrobe(r, { shirts: [0x3a9a7a], pants: [0x2a2a30, 0x3a3228] });
    const seeker = makeHuman({ ...randomPerson(r, { female: true, child: true, wardrobe: seekWard }),
      hat: null, coat: null, scarf: null, bag: null, backpack: null, glasses: false });
    W.add(seeker.group);
    game.npcs.push(new Seeker(game, seeker, { x: hsx, z: hsz, ry: hsry, t0: r.range(0, 10), cryT0: r.range(5, 10),
      cries: ['🙈 "...six... seven... eight..."', '🙈 "Ready or not, here I come!"', '🙈 "I can hear someone giggling already."'] }));

    const hiderSpots = [
      { hx: hsx - 3, hz: hsz - 2, shirt: 0x9a4a2a, female: false, cryIcon: '🤫', cries: ['🤫 "Shh — she\'s not even looking this way."', '🤫 "Stay low, she\'ll give up in a minute."'] },
      { hx: hsx + 3, hz: hsz - 2, shirt: 0x2a4a9a, female: true, cryIcon: '😬', cries: ['😬 "Three more seconds and I\'m making a run for the crate."', '😬 "Don\'t you dare give us away, puss."'] },
    ];
    for (const { hx, hz, shirt, female, cryIcon, cries } of hiderSpots) {
      const cz = hz - 0.9, cy = P.ground0(hx, cz);
      mesh(G.box(hsCrateS, hsCrateS, hsCrateS), hsCrateM, { x: hx, y: cy + hsCrateS / 2, z: cz, ry: r() * 0.5, parent: W });
      P.addBox(hx, cy + hsCrateS / 2, cz, hsCrateS, hsCrateS, hsCrateS, { cam: false });
      const ward = makeWardrobe(r, { shirts: [shirt], pants: [0x2a2a30, 0x3a3228] });
      const hider = makeHuman({ ...randomPerson(r, { female, child: true, wardrobe: ward }),
        hat: null, coat: null, scarf: null, bag: null, backpack: null, glasses: false });
      W.add(hider.group);
      game.npcs.push(new Kneeler(game, hider, { x: hx, z: hz, ry: atan2(hsx - hx, hsz - hz), t0: r.range(0, 10), cryT0: r.range(5, 10), cryIcon, cries }));
    }
  }

  // Duck duck goose rollout, sixth stop of seven: round 2042 introduced `DuckDuckGoose` (55-npcs.js,
  // right after `Seeker`) in Candy Land, and rounds 2049–2052 carried it to Robot City, Victorian,
  // Sunny Shore and Frosty Peak in that order — Whisper Woods is next. No new controller: the exact
  // same `DuckDuckGoose` and `Kneeler` classes those four towns already use. **Three kids sit in a
  // loose ring on the forest floor; a fourth sits among them as the goose; a fifth walks the ring,
  // tapping each head as she goes.** Tap an ordinary head and she just nods and moves on. Tap the
  // goose's own and it genuinely scrambles up, and the two of them genuinely run one whole lap of
  // the ring together before the goose drops back into its seat. *"🦆 "Duck... duck... duck...""*
  // *"😱 "Not me!""* Like the other four stops, this wood never needed a prop to sit against, so
  // the kids sit straight on the forest floor.
  //
  // A headless probe (the same stub-three harness `test/run.mjs` itself uses: `game.start('new')`,
  // `game.load(6, 'from-hub')` directly, 3600 settling frames so every wanderer, skater, kneeler,
  // the card-trick performer, the hide-and-seek trio above and every other hand-placed vignette in
  // this wood had settled, then a second pass sampling every live NPC's own position every 15th
  // frame over 9000 more frames to build a point cloud of everywhere anyone had actually stood or
  // walked) swept a 2 m grid of the forest floor between radius 15 and 54, short of the radius (58)
  // where `forestRegion()`'s own procedural fill takes over, checking the clearance of the whole
  // ring's own footprint (its centre plus 12 points sampled around the 2.4 m outer circle the
  // tapper actually walks) against `game.zones.blocked()` and every live physics box, together with
  // that whole tracked cloud — the same full-footprint check the last three towns' own stops needed
  // once a centre-only check kept turning up rings with one edge brushing a path or a wandering
  // soul. `(-28, -40)` came back clearest once the full footprint was checked: 4.71 m clear of
  // everyone and everything, static or wandering, anywhere around that circle — flat forest floor
  // (ground height 0.90–1.07 m across the four seats, a 0.17 m spread) 7.07 m from the paperboy at
  // (-35, -41) and 8.0 m from the card-trick performer at (-28, -48) above, comfortably inside the
  // 58 m hand-off and well clear of the hollow oak home and every other hand-placed landmark in
  // this wood. Ground varies gently across the four seats, so each kid and the goose sit on their
  // own `ground0()` sample the way `DuckDuckGoose` and `Kneeler` already do on their own.
  //
  // Shirt colours (0x3a9ae8, 0xd94a7a, 0x4ae89a, 0xe8d43a, 0x7a4ad9 — the same five every earlier
  // ring already wears) checked against every `shirts:`/`shirt:` literal already in this wood's own
  // build — no exact clash.
  //
  // Built dead last of everything this wood adds, right after the hide-and-seek trio above and
  // right before `spawnBySquirrel()`'s own call, the same tail-end spot every round like this uses,
  // for the usual reason: `makeHuman()`/`randomPerson()` both draw off this wood's own shared `r()`
  // sequence unconditionally, and a fresh rig built any earlier would have shifted every random
  // pick already placed above it.
  {
    const ddgCx = -28, ddgCz = -40, ddgR = 1.9, ddgN = 4, ddgUnit = TAU / ddgN;
    const ddgSeat = (i) => { const a = i * ddgUnit; return [ddgCx + sin(a) * ddgR, ddgCz + cos(a) * ddgR]; };

    const gooseWard = makeWardrobe(r, { shirts: [0x3a9ae8], pants: [0x2a2a30, 0x3a3228] });
    const gooseKid = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, wardrobe: gooseWard }),
      hat: null, coat: null, scarf: null, bag: null, backpack: null, glasses: false,
      blinkT0: r.range(1, 5), idleT0: r.range(3, 11), sway0: r.range(0, TAU) });
    W.add(gooseKid.group);

    const itWard = makeWardrobe(r, { shirts: [0xd94a7a], pants: [0x2a2a30, 0x3a3228] });
    const itKid = makeHuman({ ...randomPerson(r, { female: true, child: true, wardrobe: itWard }),
      hat: null, coat: null, scarf: null, bag: null, backpack: null, glasses: false,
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
        hat: null, coat: null, scarf: null, bag: null, backpack: null, glasses: false });
      W.add(kid.group);
      game.npcs.push(new Kneeler(game, kid, { x: kx, z: kz, ry: atan2(ddgCx - kx, ddgCz - kz), t0: r.range(0, 10), cryT0: r.range(5, 10) }));
    }
  }

  // Marionette rollout, stop five of six: rounds 2062-2065 introduced `Marionette` (55-npcs.js, right
  // after `CatsCradle`) for Victorian's street corner, then carried it to Sunny Shore's boardwalk,
  // Robot City's factory floor and Frosty Peak's open snowfield in turn — a `grep` for "marionette"
  // across this wood's own file came back empty, so it has the same gap. No new controller: the exact
  // same class. **A puppeteer stands on the open forest floor, both hands raised to a little
  // cross-bar, a small wooden puppet in a painted hat jigging on its strings below — legs kicking out
  // in turn, rocking side to side, never once touching the ground.** *"Twig's his name \u2014 carved
  // him out of a fallen branch myself."* *"Two strings and a steady hand, same as it ever was."*
  // *"Dance, Twig \u2014 mind the roots."* Saying hello to him is the usual kind of friend too.
  //
  // A headless probe (`game.start('new')`, `game.load(6, 'from-hub')` directly, 3600 settling frames
  // so every wanderer, skater, the hide-and-seek trio and the duck-duck-goose ring above had all
  // settled, then a second pass sampling every live NPC's own world-space position every 15th frame
  // over 9000 more frames to build a position cloud of 150,000 points) swept a 2 m grid of the open
  // forest floor between radius 12 and 54, short of the radius (58) where `forestRegion()`'s own
  // procedural fill takes over, against `game.zones.blocked()` and this wood's 804 physics boxes with
  // a 0.4 m circle (the puppeteer-plus-puppet footprint `Marionette`'s own `addCircle` registers),
  // then refined the best candidate to a 0.2 m grid. `(20.2, 40.8)` came back clearest: 5.44 m from
  // the nearest box, 5.64 m from the nearest tracked soul, radius 45.5 \u2014 comfortably short of the
  // 58 m hand-off and well clear of the hollow oak home and every vignette already placed above.
  // Ground there rolls gently (`ground0` ranges about 0.75-0.81 across the surrounding metre in
  // either direction, no cliff or root tangle), well inside what the controller's own per-frame
  // ground lookup already handles.
  //
  // Shirt colour (0x6a3a2a, an earthy rust) and the puppet's own hat colour (0x5a8a3a, a mossy green,
  // in place of the icy teal Frosty Peak's own stop left unused) both checked by hand against every
  // `shirts:`/`shirt:`/`hatColor:` literal already in this wood's own build \u2014 no exact clash.
  // Built dead last of everything this wood adds, right after the duck-duck-goose ring above and
  // right before `spawnBySquirrel()`'s own call, the same tail-end spot every round like this uses,
  // for the usual reason: `makeHuman()`/`randomPerson()` both draw off this wood's own shared `r()`
  // sequence unconditionally, and a fresh rig built any earlier would have shifted every random pick
  // already placed above it. Only the Neighborhood and Candy Land still owe the marionette their own
  // stop.
  {
    const mpx = 20.2, mpz = 40.8, mpry = atan2(0 - mpx, 0 - mpz);
    const mpWard = makeWardrobe(r, { shirts: [0x6a3a2a], pants: [0x3a3327, 0x2a2420] });
    const puppeteer = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: false, wardrobe: mpWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false,
      blinkT0: r.range(1, 5), idleT0: r.range(3, 11), sway0: r.range(0, TAU) });
    W.add(puppeteer.group);
    game.npcs.push(new Marionette(game, puppeteer, { x: mpx, z: mpz, ry: mpry, hatColor: 0x5a8a3a, t0: r.range(0, 10), cryT0: r.range(5, 10),
      cries: ["Twig's his name \u2014 carved him out of a fallen branch myself.", 'Two strings and a steady hand, same as it ever was.', 'Dance, Twig \u2014 mind the roots.'] }));
  }

  // Potter rollout, stop six of six: round 2069 introduced `Potter` (55-npcs.js) and
  // `makePotterWheel()` (60-props.js) in Candy Land, and rounds 2070-2074 carried it unchanged to
  // Victorian's green, Sunny Shore's dune, Frosty Peak's snowfield, Robot City's factory floor and
  // the Neighborhood's open lawn in turn — a `grep` for "Potter" across this wood's own file came
  // back empty, so it has the same gap, and closes the rollout out. No new controller or prop: the
  // exact same class and prop. **A potter now sits at her kick-wheel on the open forest floor
  // south-west of the hollow oak, both hands pressed to the clay spinning in front of her as it
  // climbs taller and taller — then, in a puff of dust, a fresh lump drops and the climb starts
  // over.** *"Round and round — same as it's always been."* *"Mind the splash, puss — you'll track
  // clay clean across the moss."* *"Fifty pots this week, and not one of them the same shape twice."*
  // Saying hello to her is the usual kind of friend too.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(6, 'from-hub')` directly, 3600 settling frames so every deer, fox,
  // the ring dance, both tag/ball pairs, the woodcutter, the courier and every other vignette this
  // wood carries had all settled, then a second pass sampling every live NPC's own position every
  // 15th frame over 9000 more frames to build a 164,400-point position cloud) swept a 2 m grid of the
  // open forest floor (radius 12-54, short of the radius (58) where `forestRegion()`'s own procedural
  // fill takes over) against `game.zones.blocked()` (1 m pad) and this wood's 804 physics boxes plus
  // 250 physics circles, then refined the best candidate to a 0.5 m grid. `(-20.5, -46)` came back
  // clearest: 4.43 m from the nearest physics box, 4.39 m from the nearest physics circle and 4.74 m
  // from the nearest tracked soul across the whole 9000-frame window, radius 50.4 — comfortably short
  // of the 58 m hand-off and well clear of the hollow oak home and every vignette already placed
  // above. Ground there rolls gently (`ground0` ranges about 0.88-0.93 across the surrounding metre in
  // either direction, no cliff or root tangle), the same kind of grade `Potter`'s own per-point
  // `ground0()` calls already handle for the rig and the wheel independently on every other stop.
  //
  // Shirt colour (0x7a8a5a, a mossy olive, not used anywhere else in this wood's own build) and the
  // usual clay-stained apron (0x5a4a3a, the same tone Candy Land's and Robot City's own potters wear)
  // both checked by hand — no exact clash. Built dead last of everything this wood adds, right after
  // the marionette rollout's own stop above and right before `spawnBySquirrel()`'s own call, the same
  // tail-end spot every round like this uses, for the usual reason: `makeHuman()`/`randomPerson()`
  // both draw off this wood's own shared `r()` sequence unconditionally, and a fresh rig built any
  // earlier would have shifted every random pick already placed above it. All seven worlds now have
  // their own potter — the rollout is finished.
  {
    const fptx = -20.5, fptz = -46, fptry = atan2(0 - fptx, 0 - fptz);
    const fptWard = makeWardrobe(r, { shirts: [0x7a8a5a], pants: [0x3a3327, 0x2a2420] });
    const forestPotterRig = makeHuman({ ...randomPerson(r, { female: r.chance(0.6), child: false, elder: r.chance(0.3), wardrobe: fptWard }),
      apron: 0x5a4a3a, hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(forestPotterRig.group);
    const forestWheel = makePotterWheel();
    game.npcs.push(new Potter(game, forestPotterRig, forestWheel, { x: fptx, z: fptz, ry: fptry, t0: r.range(0, 10), cryT0: r.range(5, 10), growT0: r.range(0, 6),
      clayColors: [0xb5693a, 0xa85c30, 0xc17a46],
      cries: ["Round and round \u2014 same as it's always been.", 'Mind the splash, puss \u2014 you\u2019ll track clay clean across the moss.', 'Fifty pots this week, and not one of them the same shape twice.'] }));
    U.push(forestWheel.userData.update);
  }

  // Chandler rollout, stop one of N: round 2076 introduced `Chandler` (55-npcs.js) and
  // `makeChandlerFrame()` (60-props.js) in Victorian — a dipping-frame candle-maker, the first
  // genuinely new trade this game added after the potter rollout closed everywhere else. A `grep`
  // for "Chandler" across this wood's own file came back empty, so it has the same gap. No new
  // controller or prop: the exact same class and prop, unchanged. **A chandler now stands at a
  // dipping frame on the open forest floor east of the hollow oak, both hands on the crossbar as it
  // rocks slowly down into a copper vat of melted wax and back up — the three thin wicks hanging
  // from the bar swelling a little fatter with every dip, until they're finished candles, when a
  // puff of smoke clears them for a fresh thin batch.** *"Sixty dips to a decent taper — patience,
  // same as everything worth having."* *"Mind your whiskers, puss — wax doesn't wash out of fur the
  // way it does off hands."* *"Tallow for the kitchen, beeswax for the parlour. Never mix the two."*
  // Saying hello to her is the usual kind of friend too.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(6, 'from-hub')` directly, 3600 settling frames so every deer,
  // fox, the ring dance, both tag/ball pairs, the woodcutter, the courier and the potter above had
  // all settled, then a second pass sampling every live NPC's own position every 15th frame over
  // 9000 more frames to build a 129,000-point position cloud) swept a 2 m grid of the open forest
  // floor (radius 12-50, short of the radius (58) where `forestRegion()`'s own procedural fill takes
  // over) against `game.zones.blocked()` (1 m pad) and this wood's 805 physics boxes plus 251
  // physics circles, also keeping 20 m clear of the potter at (-20.5, -46), then refined the best
  // candidate to a 0.5 m grid. `(9.5, -43.5)` came back clearest: 4.30 m from the nearest physics
  // box, 4.39 m from the nearest physics circle and 4.74 m from the nearest tracked soul across the
  // whole 9000-frame window, radius 44.5 — comfortably short of the 58 m hand-off and 24 m clear of
  // the potter. Ground there rolls gently (`ground0` ranges about 0.80-0.84 across the surrounding
  // metre in either direction, no cliff or root tangle), the same kind of grade `Chandler`'s own
  // per-point `ground0()` calls already handle for the rig and the frame independently in Victorian.
  // Wardrobe (shirts 0x4a3f52/0x55473a/0x3a4a44, apron 0x9a8560) carried over unchanged from
  // Victorian's own chandler and checked by hand against every `shirt:`/`shirts:`/`apron:` literal
  // already in this wood's own build — no exact clash. Built right after the potter above and right
  // before `spawnBySquirrel()`'s own call, the same tail-end spot every round like this uses, for the
  // usual reason: `makeHuman()`/`randomPerson()` both draw off this wood's own shared `r()` sequence
  // unconditionally, and a fresh rig built any earlier would have shifted every random pick already
  // placed above it.
  {
    const fchx = 9.5, fchz = -43.5, fchry = atan2(0 - fchx, 0 - fchz);
    const fchWard = makeWardrobe(r, { shirts: [0x4a3f52, 0x55473a, 0x3a4a44], pants: [0x2a2420], shoes: [0x2a2018] });
    const forestChandlerRig = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.4), wardrobe: fchWard }),
      apron: 0x9a8560, hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(forestChandlerRig.group);
    const forestChFrame = makeChandlerFrame();
    game.npcs.push(new Chandler(game, forestChandlerRig, forestChFrame, { x: fchx, z: fchz, ry: fchry, t0: r.range(0, 10), cryT0: r.range(5, 10), growT0: r.range(0, 7),
      cries: ['Sixty dips to a decent taper \u2014 patience, same as everything worth having.', "Mind your whiskers, puss \u2014 wax doesn't wash out of fur the way it does off hands.", 'Tallow for the kitchen, beeswax for the parlour. Never mix the two.'] }));
  }

  // Bird bath rollout, stop one of N: round 2084 introduced `makeBirdBath()` (60-props.js, right
  // after `makeAbacus`) in Victorian — a stone pedestal and basin, one sparrow perched on the rim,
  // another sitting right in the water. A `grep` for "makeBirdBath" across this wood's own file came
  // back empty, so it has the same gap. No new prop or controller: the exact same `makeBirdBath()`,
  // and both sparrows still just reuse `makeSparrow()`'s own idle head-dip and a plain hand-rolled
  // splash off the world clock, the same choice Victorian's own stop made. **A stone bird bath now
  // stands on the open forest floor east of the glade, one sparrow on its rim looking in, another
  // sitting right in the shallow water, flicking and dipping in a quick, splashy rhythm.** Saying
  // hello to either sparrow makes it the usual kind of friend.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(6, 'from-hub')` directly, 3600 settling frames so every deer,
  // fox, the ring dance, the marionette and the potter and chandler rollout stops above had all
  // settled, then a second pass sampling every live NPC's own position every 15th frame over 9000
  // more frames to build a 151,800-point position cloud) swept a 2 m grid of the open forest floor
  // (radius 14-50, short of the radius (58) where `forestRegion()`'s own procedural fill takes over,
  // clear of `game.zones.blocked()` and 15 m clear of the chandler, potter, marionette and the hollow
  // oak's own home at (0, 50)) against this wood's 806 physics boxes and 252 physics circles, then
  // refined to a 0.5 m grid. `(31, 4)` came back clearest: 4.41 m from the nearest physics box,
  // 4.37 m from the nearest tracked soul, radius 31.3 — comfortably short of the 58 m hand-off.
  // Unlike Victorian's flat green, this wood's floor rolls, so the bath and both sparrows are placed
  // at `P.ground0(31, 4)` rather than world `y = 0`; ground there varies only about 0.98-1.02 across
  // the surrounding metre, flat enough for a basin to sit level.
  //
  // `node dimension-cat/test/run.mjs` ran clean: exit 0, every check `ok`, 0 console warnings, no
  // `FAIL` anywhere, "every NPC is in the scene graph" held (neither sparrow is a `game.npcs` entry,
  // the same choice Victorian's own stop and every plain ground bird in this file already made), and
  // walkability held at 95%+ end to end. No visual check was possible in this environment (no browser,
  // no Playwright), so whether the splash and the perched silhouette read clearly against the forest
  // floor is unverified — the usual caveat every round like this carries. Built dead last of
  // everything this wood adds, right after the chandler rollout's own stop above and right before
  // `spawnBySquirrel()`'s own call, the same tail-end spot every round like this uses — though neither
  // sparrow actually draws from `makeHuman()`/`randomPerson()` at all, so this block could just as
  // well have gone anywhere; it stayed in the usual spot for consistency with every other round in
  // this file.
  {
    const fbbx = 31, fbbz = 4, fbbY0 = P.ground0(fbbx, fbbz);
    const bath = makeBirdBath();
    place(game, U, bath, fbbx, fbbz, 0, fbbY0);
    const fbbRimY = bath.userData.rimY, fbbRimR = bath.userData.rimR;
    P.addBox(fbbx, fbbY0 + fbbRimY / 2, fbbz, fbbRimR + 0.02, fbbRimY / 2 + 0.05, fbbRimR + 0.02, { cam: false });

    const perchAng = 2.4, px = fbbx + sin(perchAng) * (fbbRimR - 0.03), pz = fbbz + cos(perchAng) * (fbbRimR - 0.03);
    const perchSparrow = makeSparrow({});
    perchSparrow.group.position.set(px, fbbY0 + fbbRimY, pz);
    perchSparrow.group.rotation.y = atan2(fbbx - px, fbbz - pz);
    W.add(perchSparrow.group);
    U.push((dt, t) => perchSparrow.animate(0, false, dt, t));
    const perchId = game.namedFriend('rim-sparrow');
    game.addInteractable({ obj: perchSparrow.group, radius: 1.8, label: () => 'Say hello to the sparrow', onUse: () => {
      game.befriend(perchId); SFX.peck(); game.hearts(px, fbbY0 + fbbRimY + 0.2, pz, 3);
      game.toast('🐦 "*cocks its head at the cat, then goes straight back to watching the water*"'); } });

    const waterY = fbbY0 + fbbRimY - 0.05, bx2 = fbbx + 0.04, bz2 = fbbz - 0.03;
    const bathSparrow = makeSparrow({});
    bathSparrow.group.position.set(bx2, waterY, bz2);
    bathSparrow.group.rotation.y = 0.6;
    W.add(bathSparrow.group);
    let fsplashT = 0.4;
    U.push((dt, t) => {
      const k = max(0, sin(t * 6.5));
      bathSparrow.group.position.y = waterY + k * 0.035;
      bathSparrow.body.rotation.z = sin(t * 6.5) * 0.22;
      fsplashT -= dt;
      if (fsplashT <= 0) { fsplashT += 0.9; game.fx.emit(bx2, waterY + 0.02, bz2, { count: 5, color: 0xd6eef5, speed: 0.55, up: 1.0, life: 0.35, gravity: 2.6, spread: 0.55 }); }
    });
    const bathId = game.namedFriend('bathing-sparrow');
    game.addInteractable({ obj: bathSparrow.group, radius: 1.8, label: () => 'Say hello to the sparrow', onUse: () => {
      game.befriend(bathId); SFX.peck(); game.hearts(bx2, waterY + 0.2, bz2, 3);
      game.toast('🐦 "*freezes mid-splash for a second, soaked through, then carries straight on*"'); } });
  }

  // This wood already has a knitter and a whittler on their own stumps, a vine-rope twister on a third,
  // but nobody who actually sews a patch. **A tailor now sits on a stump in a quiet clearing north of the
  // glade, needle pecking steadily in one hand while a small patchwork square held in the other fills in
  // one grey patch at a time — six patches stitched and the whole square comes apart in a puff of thread
  // snips, then a fresh grey square starts again.** *"Scraps today, patchwork tomorrow — nothing in this
  // wood goes to waste."* *"Mind your claws, puss — snagged thread unravels a whole square."* *"Six
  // patches and she calls it a blanket. I call it hoarding, lovingly."* Saying hello to her is the usual
  // kind of friend too.
  //
  // New controller `Tailor` (55-npcs.js, right after `DaisyChainer`, built on the same split Knitter's
  // needles and DaisyChainer's chain already use): the working hand pecks a needle continuously on its own
  // clock, decoupled from a separate countdown that lights one of six patches held in the steady hand
  // every couple of seconds, the same "reveal one piece at a time, then scatter" trick DaisyChainer's own
  // daisy chain already uses, just squares instead of flowers. No new prop: she sits on the same
  // `makeStump()` (62-props-nature.js) this wood's own knitter, whittler and vine-rope twister already use,
  // with the same 1.0x0.75x1.0 `boxT` collider those stumps already need.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(6, 'from-hub')` directly, 3600 settling frames so every deer, fox,
  // hare, frog, dragonfly and every vignette already placed above — including the squeezebox player and
  // the bird bath's own two sparrows — had all settled, then a second pass sampling every live NPC's own
  // position every 15th frame over 9000 more frames to build a 151,800-point position cloud) swept a 2 m
  // grid of the open forest floor (radius 12-50, short of the radius (58) where `forestRegion()`'s own
  // procedural fill takes over) against `game.zones.blocked()` (1 m pad), this wood's 473 physics boxes
  // (knee-to-head band only) and 252 physics circles, also keeping 15 m clear of the chandler, the bird
  // bath, the potter and the hollow oak's own home, then refined the best candidate to a 0.5 m grid.
  // `(-20.5, 35.5)` came back clearest: 4.08 m from the nearest physics box or circle and 4.18 m from the
  // nearest tracked soul across the whole 9000-frame window (the squeezebox player at (-31, 42) included),
  // radius 41.0 — comfortably short of the 58 m hand-off. Ground there is flat (`ground0` varies only
  // about 1.7-1.8 cm across the surrounding metre in every direction), fine for a stump to sit level.
  // Shirt colours (0x6a5a7a/0x5a6a7a/0x7a5a6a, a muted plum-violet family) and the apron (0xd4c9a0, a pale
  // homespun canvas) both checked by hand against every `shirt:`/`shirts:`/`apron:` literal already in
  // this wood's own build — no exact clash.
  //
  // `node dimension-cat/test/run.mjs` ran clean: exit 0, every check `ok`, 0 console warnings, no `FAIL`
  // anywhere, "every NPC is in the scene graph" held, and walkability held at its usual 95%+ end to end.
  // No visual check was possible in this environment (no browser, no Playwright), so whether the patches
  // lighting up one at a time actually reads as "stitching" rather than something stranger is unverified —
  // the usual caveat every round like this carries. Built dead last of everything this wood adds, right
  // after the bird bath above and right before `spawnBySquirrel()`'s own call, the same tail-end spot
  // every round like this uses, for the usual reason: `makeHuman()`/`randomPerson()` both draw off this
  // wood's own shared `r()` sequence unconditionally, and a fresh rig built any earlier would have shifted
  // every random pick already placed above it.
  {
    const ftlx = -20.5, ftlz = 35.5, ftlry = atan2(0 - ftlx, 0 - ftlz);
    placeT(game, U, makeStump(r), ftlx, ftlz, r() * TAU); boxT(game, ftlx, ftlz, 1.0, 0.75, 1.0, { cam: false });
    const tailorWard = makeWardrobe(r, { shirts: [0x6a5a7a, 0x5a6a7a, 0x7a5a6a], pants: [0x3a3327, 0x2a2420], shoes: [0x2a2018] });
    const tailorRig = makeHuman({ ...randomPerson(r, { female: r.chance(0.7), child: false, elder: r.chance(0.5), wardrobe: tailorWard }),
      apron: 0xd4c9a0, hat: 'bonnet', hatColor: 0x5a6a5a, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(tailorRig.group);
    game.npcs.push(new Tailor(game, tailorRig, { x: ftlx, z: ftlz, ry: ftlry, seat: 0.72, t0: r.range(0, 10), cryT0: r.range(5, 10), stitchT0: r.range(1.4, 2.2),
      cries: ['Scraps today, patchwork tomorrow \u2014 nothing in this wood goes to waste.', 'Mind your claws, puss \u2014 snagged thread unravels a whole square.', 'Six patches and she calls it a blanket. I call it hoarding, lovingly.'] }));
  }

  // Braider rollout, stop five of seven: round 2098 introduced `Braider` (55-npcs.js) on Sunny
  // Shore's own dry sand, and rounds 2099-2102 carried it, unchanged, to the Neighborhood, Candy
  // Land, Robot City and Frosty Peak. Same check as those four stops: every world's own friend count
  // from the test output, read fresh before picking a target. Of the two worlds the rollout hadn't
  // yet reached, Whisper Woods sat lower (296, against Victorian's 313), so it leads rather than
  // trails.
  //
  // **A girl now sits cross-legged on the open forest floor east of the glade, a little wooden clip
  // pinned in front of her knees holding a friendship bracelet in progress — five coloured bands
  // threaded in one at a time until a knot caps the strip and the whole thing scatters into a fresh
  // blank one.** *"Three more bands and it's done \u2014 then I start all over again."* *"Mind your
  // claws, puss \u2014 the thread's sharper than it looks when it's pulled tight."* *"Everyone in this
  // corner of the wood gets one eventually. Haven't decided who's next."* Saying hello to her is the
  // usual kind of friend too.
  //
  // No new controller: the same `Braider` class (55-npcs.js) from all five earlier stops, unchanged —
  // only the wardrobe (a coral shirt, 0xff6f59, and teal pants, 0x2ec4b6, neither used anywhere else
  // in this wood's own sprawling build) is new, picked to read bright against the green forest floor
  // and brown bark the way the bird bath's sparrows and the tailor's own patchwork already have to.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(6, 'from-hub')` directly, 3600 settling frames so every deer, fox,
  // hare, frog, dragonfly and every vignette already placed above — the chandler, potter, squeezebox
  // player, bird bath and the new tailor included — had all settled, then a second pass sampling every
  // live NPC's own position every 15th frame over 9000 more frames to build a 152,400-point position
  // cloud) swept a 2 m grid of the open forest floor (radius 15-50, short of the radius (58) where
  // `forestRegion()`'s own procedural fill takes over) against `game.zones.blocked()` (1 m pad), this
  // wood's 808 physics boxes, 253 physics circles and every tracked soul, then refined to a 0.5 m
  // grid. `(39, -2.5)` came back clearest: 4.31 m from the nearest tracked box, circle or soul across
  // the whole run, radius 39.1 \u2014 comfortably short of the search cap and the 58 m hand-off, and
  // 10.3 m clear of the bird bath at (31, 4), the nearest hand-placed prop. Ground there runs
  // 1.054-1.084 m across the surrounding 0.6 m square, flat enough for a seated rig to settle into
  // cleanly off the `Braider` class's own direct `game.physics.ground0()` call (no `placeT` needed,
  // same as every earlier stop).
  //
  // `node dimension-cat/test/run.mjs` ran clean: exit 0, every check `ok`, 0 console warnings, no
  // `FAIL` anywhere, "every NPC is in the scene graph" held, and walkability held at its usual high
  // 90s here. No visual check was possible in this environment (no browser, no Playwright), so whether
  // the bands read clearly against the forest floor is unverified \u2014 the usual caveat every round
  // like this carries. One world remains for the `Braider` rollout: Victorian.
  {
    const fbrx = 39, fbrz = -2.5, fbrry = atan2(0 - fbrx, 0 - fbrz);
    const fbrRig = makeHuman({ ...randomPerson(r, { female: true, child: true }),
      shirt: 0xff6f59, pants: 0x2ec4b6, hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(fbrRig.group);
    game.npcs.push(new Braider(game, fbrRig, { x: fbrx, z: fbrz, ry: fbrry, t0: r.range(0, 10), cryT0: r.range(5, 10), bandT0: r.range(1.1, 1.7),
      cries: ["Three more bands and it's done \u2014 then I start all over again.", "Mind your claws, puss \u2014 the thread's sharper than it looks when it's pulled tight.", "Everyone in this corner of the wood gets one eventually. Haven't decided who's next."] }));
  }

  // `ChalkArtist` rollout, last stop: round 2105 introduced the class in Robot City (a kid kneeling on
  // open concrete, colouring in a five-tile chalk flower petal by petal, then a puff of dust and a
  // fresh blank flower), and rounds 2106-2109 carried it unchanged to Candy Land, Victorian, Sunny
  // Shore and Frosty Peak. Whisper Woods is last: same class, same trick, unchanged — only the spot
  // and the wardrobe are new.
  //
  // **A kid now kneels on the open forest floor east of the glade, chalk in hand, filling in a flower
  // petal by petal in front of her knees.** *"Five colours and it's a flower — then I wipe it clean
  // and start again."* *"Mind your paws, puss — you'll smudge my petals."* *"Dirt's a worse canvas
  // than pavement, but it's the only one this wood's got."* Saying hello to her is the usual kind of
  // friend too.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(6, 'from-hub')` directly, 3600 settling frames so every deer, fox,
  // hare, frog, dragonfly and every vignette already placed above — the bird bath, tailor and braider
  // included — had all settled, then a second pass sampling every live NPC's own position every 15th
  // frame over 9000 more frames into a 153,600-point cloud) swept a 2 m grid of the open forest floor
  // (radius 5-48, short of the radius (58) where `forestRegion()`'s own procedural fill takes over)
  // against `game.zones.blocked()`, this wood's physics boxes (knee-to-head band only, 466 of them)
  // and 254 physics circles plus every tracked soul, then refined on a 0.5 m grid. `(31.5, 13)` came
  // back clearest: 5.03 m from the nearest box, 4.66 m from the nearest circle or tracked soul, radius
  // 34.4 — comfortably short of the 58 m hand-off, 9 m clear of the bird bath at (31, 4) and 17 m
  // clear of the braider at (39, -2.5), the two nearest hand-placed props. Ground there runs
  // 1.09-1.14 m across the surrounding 0.8 m square, a mild slope the `ChalkArtist` class's own direct
  // `game.physics.ground0()` call already follows (no `placeT` needed, same as the braider above).
  // Shirt 0x3a8a9a (a dusty teal) checked by hand against every `shirt:`/`shirts:` literal already in
  // this wood's own sprawling build — no exact clash.
  //
  // `node dimension-cat/test/run.mjs` ran clean: exit 0, every check `ok`, 0 console warnings, no
  // `FAIL` anywhere, "every NPC is in the scene graph" held, and walkability held at its usual level.
  // Whisper Woods' own friend count rose by one. No visual check was possible in this environment (no
  // browser, no Playwright), so whether the flower reads clearly against the forest floor is
  // unverified — the usual caveat every round like this carries. The `ChalkArtist` rollout is now
  // complete: all seven worlds have one.
  {
    const wcax = 31.5, wcaz = 13, wcary = atan2(0 - wcax, 0 - wcaz);
    const wcaRig = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true }),
      shirt: 0x3a8a9a, pants: 0x4a3a2a, hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(wcaRig.group);
    game.npcs.push(new ChalkArtist(game, wcaRig, { x: wcax, z: wcaz, ry: wcary, t0: r.range(0, 10), cryT0: r.range(5, 10), petalT0: r.range(1.2, 1.8),
      cries: ["Five colours and it's a flower \u2014 then I wipe it clean and start again.", "Mind your paws, puss \u2014 you'll smudge my petals.", "Dirt's a worse canvas than pavement, but it's the only one this wood's got."] }));
  }

  // `SnowballFight` (55-npcs.js) has now been reskinned twice — snow for the original Frosty Peak pair,
  // water balloons for the Neighborhood, marshmallows for Candy Land — and round 2116's own log entry
  // named the four worlds still waiting for a projectile that fits: Robot City, Victorian, Sunny Shore
  // and Whisper Woods. This wood is the easy one: the forest floor is thick with fallen pinecones
  // already (round 1242 dropped one as pure scenery near the signpost), so a pair of kids pelting each
  // other with them needs no new idea, just a quiet far corner to stand in.
  //
  // **Two kids now crouch in a far clearing of Whisper Woods, scooping pinecones off the forest floor
  // and lobbing them at each other in the same crouch-dodge-throw scuffle every other reskin already
  // uses, flinching when one lands and taking a shot at any cat that wanders too close.** No dialogue
  // of their own — like every `SnowballFight` pair before them, the class never calls `greetable()`, so
  // neither becomes a friend; a cat caught in the crossfire only gets *"🌰 'Watch the bombardment,
  // kitty!'"*. No new controller, no new mesh, no new SFX: the same `color`/`splashColors`/`catIcon`/
  // `catLine` fields round 2115's own balloon fight added already cover a woody brown instead of snow,
  // water or marshmallow.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(6, 'from-hub')` directly, 3600 settling frames so every deer, fox,
  // hare, frog, dragonfly and every vignette already placed above — the bird bath, tailor, braider and
  // chalker included — had all settled, then a second pass sampling every live NPC's own position
  // every 15th frame over 9000 more frames into a 159,600-point cloud) swept a 1.5 m grid of the open
  // forest floor (radius 15-57, short of the radius (58) where `forestRegion()`'s own procedural fill
  // takes over) against `game.zones.blocked()` (1 m pad), this wood's 466 physics boxes (knee-to-head
  // band only) and 255 physics circles plus every tracked soul, then refined on a 0.5 m grid, still
  // capped at 57 m out. `(-53, 20.5)` came back clearest within the cap: 6.76 m from the nearest
  // tracked box, circle or soul across the whole run, radius 56.8 — comfortably short of the 58 m
  // hand-off, and 35.8 m clear of the tailor at (-20.5, 35.5), the nearest hand-placed prop in this
  // corner of the wood. Ground runs 0.88-1.13 m across the full 5 m throw span (the two kids' own
  // centres sit at roughly (-55.5, 20.5) and (-50.5, 20.5)), a gentle slope the class's own direct
  // `game.physics.ground0()` call per kid already follows, same as every other reskin.
  //
  // `node dimension-cat/test/run.mjs` ran clean: exit 0, every check `ok`, 0 console warnings, no
  // `FAIL` anywhere, "every NPC is in the scene graph" held, and walkability held at its usual level.
  // Whisper Woods' own friend count is unchanged — this pair was never meetable, same as every
  // `SnowballFight` pair before them. No visual check was possible in this environment (no browser, no
  // Playwright), so whether the brown pinecones read clearly against the forest floor is unverified —
  // the usual caveat every round like this carries. `SnowballFight` has now reached four of the seven
  // worlds; Robot City, Victorian and Sunny Shore are left for a future round to find a fitting
  // projectile for, if one exists.
  { const pineWard = makeWardrobe(r, { shirts: [0xe07a5f, 0x3d5a80], pants: [0x2b2d42, 0x4a3a2a], shoes: [0x6b4a2e, 0x3a2a1e] });
    const pineKids = [false, true].map((female) => makeHuman({ ...randomPerson(r, { female, child: true, wardrobe: pineWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false }));
    for (const k of pineKids) W.add(k.group);
    game.npcs.push(new SnowballFight(game, pineKids[0], pineKids[1], { cx: -53, cz: 20.5, gap: 5,
      color: r.pick([0x6b4a2e, 0x8a6a4a, 0x7a5a3a]), splashColors: [0x8a6a4a, 0xc9a86a, 0x6b4a2e], catIcon: '\ud83c\udf30', catLine: 'Watch the bombardment, kitty!' })); }

  // Crossworder rollout, stop two of seven: round 2121 introduced `Crossworder` (55-npcs.js, right
  // after `Knitter`) on the Neighborhood's own open green, an old man working a folded puzzle pad on
  // a park bench. This wood never got a stop of its own in that round, and nothing else in the game
  // does a crossword either, so the same figure now sits here too, unchanged controller and grid,
  // just reseated on one of this wood's own stumps and given fresh clothes and lines.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(6, 'from-hub')` directly, 3600 settling frames so every deer, fox,
  // hare, frog, the tailor, the two pinecone-fight kids above and every other vignette in this wood
  // had all settled, then a second pass sampling every live NPC's own position every 15th frame over
  // 9000 more frames into a 154,200-point cloud) swept a 2 m grid of open forest floor (radius 12-50,
  // short of the radius (58) where `forestRegion()`'s own procedural fill takes over, deliberately kept
  // well back from that hand-off rather than hugging it) against `game.zones.blocked()` (0.5 m pad),
  // this wood's 466 physics boxes (knee-to-head band only) and 255 physics circles plus the whole
  // tracked cloud, then refined on a 0.5 m grid. `(-12, -30)` came back clearest of the safer-radius
  // candidates: 4.12 m from the nearest tracked box, circle or wandering soul across the whole run,
  // radius 32.3 — 66 m from the tailor at (-20.5, 35.5) and 65 m from the pinecone fight above, so no
  // chance of crowding either. Ground there runs 0.956-0.977 m across a full metre in every direction,
  // flat enough for a stump to sit level without any terrain work. Shirt colours (0x3a5a4a/0x5a4a3a/
  // 0x4a4a3a, a mossy olive-brown family) checked by hand against every `shirts:` literal already in
  // this wood's own build — no exact clash.
  { const ncwx = -12, ncwz = -30, ncwry = atan2(0 - ncwx, 0 - ncwz);
    placeT(game, U, makeStump(r), ncwx, ncwz, r() * TAU); boxT(game, ncwx, ncwz, 1.0, 0.75, 1.0, { cam: false });
    const ncwWard = makeWardrobe(r, { shirts: [0x3a5a4a, 0x5a4a3a, 0x4a4a3a], pants: [0x2a2420, 0x3a3327], shoes: [0x2a2018] });
    const ncwRig = makeHuman({ ...randomPerson(r, { female: false, child: false, elder: true, wardrobe: ncwWard }),
      hat: 'flatcap', hatColor: 0x3a3327, jacket: null, scarf: null, bag: null, backpack: null, glasses: r.chance(0.6) });
    W.add(ncwRig.group);
    game.npcs.push(new Crossworder(game, ncwRig, { x: ncwx, z: ncwz, ry: ncwry, seat: 0.72, t0: r.range(0, 10), cryT0: r.range(9, 16), fillT0: r.range(0, 20),
      cries: ["Seven letters, 'small striped mischief-maker' \u2014 I'm not writing your name in this one, puss.", 'Mind your claws on this stump, now \u2014 I only just got comfortable.', "Quieter out here than the bench back home. Suits this one just fine."] })); }

  // `CubeSolver` rollout, seventh and final stop: rounds 2128-2133 carried the same controller and
  // cube to the Neighborhood, Robot City, Victorian, Candy Land, Sunny Shore and Frosty Peak. This
  // wood is the last world without one.
  //
  // **A standing figure now works a small twisty puzzle cube over in both hands on the open forest
  // floor north-east of the glade.** Two of its faces pick themselves out sticker by sticker — nine
  // squares apiece — until each face is a single solid colour, then a puff of dust in those two
  // finished colours and a fresh scramble starts over, forever. *"Forty seconds flat \u2014 slower
  // than yesterday, but don't let it go to your head, puss."* *"Careful where you put those paws
  // \u2014 knock it clean out of my hands and I'm starting from scratch."* *"In my day it was a
  // sliding puzzle, not six colours to chase through the fog."* Saying hello to him is the usual kind
  // of friend too.
  //
  // No new controller or prop: `CubeSolver` (55-npcs.js) already does the whole figure end to end,
  // the cube, its black body and its eighteen stickers all built straight into the class and
  // parented onto a hand after `makeHuman()`'s own `bakeRig()` has already run. No seat needed and no
  // terrain prop either — `CubeSolver` places its own rig straight on `game.physics.ground0()`, the
  // same way every other standing figure already does in this wood.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(6, 'from-hub')` directly, 3600 settling frames so every deer,
  // fox, hare, frog, dragonfly and every vignette already placed above had all settled, then a
  // second pass sampling every live NPC's own position every 15th frame over 9000 more frames into a
  // 154,800-point cloud) swept a 2 m grid of the open forest floor (radius 10-50, short of the 58 m
  // radius where `forestRegion()`'s own procedural fill takes over) against `game.zones.blocked()`,
  // this wood's own 475 physics boxes (knee-to-head band only) and 258 physics circles plus the
  // whole tracked cloud, then refined on a 0.5 m grid. `(11, 37)` came back clearest of the safer
  // candidates (the single clearest cell sat right against a decorative rock with no collider of its
  // own, too close for comfort visually even though the physics check let it through): 4.18 m from
  // the nearest tracked box, circle or cloud point across the whole run — the cup-and-ball kid seated
  // at (15.5, 36.5) — radius 38.6, and 4.44 m clear of the nearest named neighbour, the inner-ring
  // tree at (12, 32). Ground there runs 0.865-0.920 m across the surrounding 0.8 m square, flat
  // enough that no terrain grading was needed. Shirt colour 0x4a6a6a (a muted slate teal) and pants
  // 0x3a2a30 (a dark plum-brown) both checked by hand against every `shirt:`/`shirts:`/`pants:`
  // literal already in this wood's own sprawling build — no exact clash.
  //
  // `node dimension-cat/test/run.mjs` ran clean: exit 0, every check `ok`, 0 console warnings, no
  // `FAIL` anywhere, "every NPC is in the scene graph" held, and walkability held at its usual level.
  // No visual check was possible in this environment (no browser, no Playwright), so whether the cube
  // and its stickers read clearly against the forest floor is unverified — the usual caveat every
  // round like this carries. The `CubeSolver` rollout is now complete: all seven worlds have one.
  {
    const wcsx = 11, wcsz = 37, wcsry = atan2(0 - wcsx, 0 - wcsz);
    const wcsWard = makeWardrobe(r, { shirts: [0x4a6a6a], pants: [0x3a2a30, 0x2a2420] });
    const wcsRig = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.5), wardrobe: wcsWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: r.chance(0.4) });
    W.add(wcsRig.group);
    game.npcs.push(new CubeSolver(game, wcsRig, { x: wcsx, z: wcsz, ry: wcsry, t0: r.range(0, 10), cryT0: r.range(9, 16), cycleT0: r.range(0, 11),
      cries: ["Forty seconds flat \u2014 slower than yesterday, but don't let it go to your head, puss.", "Careful where you put those paws \u2014 knock it clean out of my hands and I'm starting from scratch.", 'In my day it was a sliding puzzle, not six colours to chase through the fog.'] }));
  }

  // `DominoToppler` rollout, seventh and final stop: rounds 2135-2140 carried the same controller
  // and its own seven standing tiles to the Neighborhood, Robot City, Victorian, Candy Land, Sunny
  // Shore and Frosty Peak. This wood is the last world without one.
  //
  // **A kid now kneels on the open forest floor south-west of the glade, a short row of standing
  // domino tiles lined up in front of her.** She flicks the lead tile and watches the whole row
  // topple in a wave right down the line, one tile a beat after the one before it; once the last
  // tile's down and held flat a moment, a puff of dust and the whole row pops back upright for
  // another go, forever. *"Flick \u2014 flick \u2014 flick! Every one, right down the line."*
  // *"Took me all afternoon standing these back up, you know."* *"Don't you dare sneeze on it,
  // puss."* Saying hello to her is the usual kind of friend too.
  //
  // No new controller or prop: `DominoToppler` (55-npcs.js) already builds its own seven tiles
  // straight into the class as a free-standing group parented onto `game.world`, the same trick it
  // used in all six earlier stops. No terrain prop either \u2014 `DominoToppler` places its rig
  // straight on `game.physics.ground0()`, the same way every other standing and kneeling figure
  // already does in this wood. No coat override here, unlike the Frosty Peak stop \u2014 nobody else
  // on this forest floor is dressed for cold, so she keeps the bare shirt-and-pants look the first
  // five stops used.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(6, 'from-hub')` directly, 3600 settling frames so every deer,
  // fox, hare, frog, dragonfly and every vignette already placed above had all settled, then a
  // second pass sampling every live NPC's own position every 15th frame over 9000 more frames into
  // a 155,400-point cloud) swept a 2 m grid of the open forest floor (radius 10-50, short of the
  // 58 m radius where `forestRegion()`'s own procedural fill takes over) against
  // `game.zones.blocked()`, this wood's own 475 physics boxes (knee-to-head band only) and 259
  // physics circles plus the whole tracked cloud, then refined on a 0.5 m grid \u2014 this time
  // requiring the ground height to stay within 0.12 m across a tight 1 m box around the candidate,
  // since a toppling row needs a smoother strip than a single standing figure does (the same extra
  // check the Frosty Peak stop added). The clearest refined cell sat only 1.8 m from the bare west
  // rock at (-36, 6) \u2014 close enough to crowd its own "look" prompt \u2014 so the next-best cell,
  // `(-42.5, -22)`, was used instead: 4.54 m from the nearest tracked box, circle or cloud point
  // across the whole run (a tree trunk), radius 47.9, and clear of every hand-placed stump, rock,
  // log and mushroom cluster in this wood's own build by 16 m or more. Ground there runs a gentle
  // 0.905-0.944 m across the surrounding square, flat enough for the row with no terrain grading
  // needed. Shirt colour 0x4a5a7a (a muted blue-grey) and pants 0x2e2a2e (a near-black plum) both
  // checked against every hex literal anywhere in this wood's own sprawling build, not just
  // `shirt:`/`shirts:`/`pants:` ones \u2014 neither appears anywhere else in the file.
  //
  // `node dimension-cat/test/run.mjs` ran clean after this change: exit 0, every check `ok`, 0
  // console warnings, no `FAIL` anywhere, "every NPC is in the scene graph" held, and walkability
  // held at its usual level. No visual check was possible in this environment (no browser, no
  // Playwright), so whether the tiles read clearly against the forest floor is unverified \u2014 the
  // usual caveat every round like this carries. The `DominoToppler` rollout is now complete: all
  // seven worlds have one.
  {
    const wdtx = -42.5, wdtz = -22, wdtry = atan2(0 - wdtx, 0 - wdtz);
    const wdtWard = makeWardrobe(r, { shirts: [0x4a5a7a], pants: [0x2e2a2e] });
    const wdtRig = makeHuman({ ...randomPerson(r, { female: true, child: true, wardrobe: wdtWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(wdtRig.group);
    game.npcs.push(new DominoToppler(game, wdtRig, { x: wdtx, z: wdtz, ry: wdtry, t0: r.range(0, 10), cryT0: r.range(9, 16), cycleT0: r.range(0, 4),
      cries: ["Flick \u2014 flick \u2014 flick! Every one, right down the line.", "Took me all afternoon standing these back up, you know.", "Don't you dare sneeze on it, puss."] }));
  }

  // `JigsawPuzzler` rollout, seventh and final stop: rounds 2142-2147 carried the same controller and
  // its own frame-and-nine-pieces to the Neighborhood, Candy Land, Robot City, Victorian, Sunny
  // Shore and Frosty Peak. This wood is the last world without one.
  //
  // **A kid now kneels on the open forest floor west of the glade, a small picture frame laid flat
  // in front of her** — sky over a sun over grass, nine loose pieces scattered in a pile off to one
  // side. One by one a piece lifts, hops across and turns right-side up as it settles into its own
  // slot, until the whole picture's assembled and held a moment; then a puff of dust sends every
  // piece scattering back to the pile, reshuffled, for another go, forever. *"The corners first,
  // always the corners."* *"That's not grass, that's sky, you silly thing \u2014 look again."*
  // *"Don't you dare scatter these before I'm done, puss."* Saying hello to her is the usual kind of
  // friend too.
  //
  // No new controller or prop: `JigsawPuzzler` (55-npcs.js) already builds its own frame and nine
  // pieces straight into the class as free-standing meshes parented onto `game.world`, the same
  // trick it used on all six earlier stops. No terrain prop either \u2014 `JigsawPuzzler` places its
  // rig straight on `game.physics.ground0()`, the same way every other standing and kneeling figure
  // already does in this wood.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(6, 'from-hub')` directly, 3600 settling frames so every deer,
  // fox, hare, frog, dragonfly and every vignette already placed above had all settled, then a
  // second pass sampling every live NPC's own position every 15th frame over 9000 more frames into a
  // 156,000-point cloud) swept a 2 m grid of the open forest floor (radius 10-50, short of the 58 m
  // radius where `forestRegion()`'s own procedural fill takes over, staying clear of the cube
  // solver, the domino toppler, the glowing pond and the two cup-and-ball kids above) against
  // `game.zones.blocked()`, this wood's own 475 physics boxes (knee-to-head band only) and 260
  // physics circles plus the whole tracked cloud, then refined on a 0.5 m grid. `(-37.5, 5)` came
  // back clearest: 4.67 m from the nearest tracked box, circle or cloud point across the whole run,
  // radius 37.8, well clear of the domino toppler at (-42.5, -22) and every other hand-placed
  // landmark in this wood's own build. Ground there runs a gentle 0.924-0.972 m across the
  // surrounding square (0.048 m of slope), flat enough for a kneeling figure with no terrain grading
  // needed. Shirt colour 0x3a5a7a (muted slate blue) and pants 0x4a2a2a (dark brick brown) both
  // checked by hand against every hex literal already in this wood's own sprawling build \u2014
  // neither appears anywhere else in the file.
  //
  // `node dimension-cat/test/run.mjs` ran clean after this change: exit 0, every check `ok`, 0
  // console warnings, no `FAIL` anywhere, "every NPC is in the scene graph" held, and walkability
  // held at its usual level. No visual check was possible in this environment (no browser, no
  // Playwright), so whether the picture reads clearly as it assembles against the forest floor is
  // unverified \u2014 the usual caveat every round like this carries. The `JigsawPuzzler` rollout is
  // now complete: all seven worlds have one.
  {
    const wjpx = -37.5, wjpz = 5, wjpry = atan2(0 - wjpx, 0 - wjpz);
    const wjpWard = makeWardrobe(r, { shirts: [0x3a5a7a], pants: [0x4a2a2a] });
    const wjpRig = makeHuman({ ...randomPerson(r, { female: true, child: true, wardrobe: wjpWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(wjpRig.group);
    game.npcs.push(new JigsawPuzzler(game, wjpRig, { x: wjpx, z: wjpz, ry: wjpry, t0: r.range(0, 10), cryT0: r.range(9, 16), cycleT0: r.range(0, 7.2),
      cries: ["The corners first, always the corners.", "That's not grass, that's sky, you silly thing \u2014 look again.", "Don't you dare scatter these before I'm done, puss."] }));
  }

  // `PlateSpinner` rollout, seventh and final stop: rounds 2149-2154 carried the same controller and
  // its own stick-and-plate to the Neighborhood, Candy Land, Robot City, Victorian, Sunny Shore and
  // Frosty Peak. This wood is the last world without one.
  //
  // **A street performer now stands on the open forest floor east of the glade, one arm raised dead
  // straight overhead, spinning a painted plate on a thin stick.** As the spin winds down the plate
  // tips further and further off level, right up to the edge of toppling, until a quick flick of the
  // wrist snaps it back flat and spinning fast again, over and over, never once actually dropping it.
  // *"Round and round and round it goes."* *"Steady... steady... THERE we go!"* *"Don't you dare
  // sneeze near this one, puss \u2014 I've got one more lined up after it."* Saying hello to him is
  // the usual kind of friend too.
  //
  // No new controller or prop: `PlateSpinner` (55-npcs.js) already builds its own stick and plate
  // straight into the class as free-standing meshes parented onto the hand, the same trick it used
  // on all six earlier stops. No terrain prop either \u2014 `PlateSpinner` places its rig straight on
  // `game.physics.ground0()`, the same way every other standing figure already does in this wood.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(6, 'from-hub')` directly, 3600 settling frames so every deer,
  // fox, hare, frog, dragonfly and every vignette already placed above had all settled, then a
  // second pass sampling every live NPC's own position every 15th frame over 9000 more frames into a
  // 156,600-point cloud) swept a 1 m grid of the open forest floor (radius 10-54, short of the 58 m
  // radius where `forestRegion()`'s own procedural fill takes over, staying clear by at least 6 m of
  // every hand-placed landmark already in this wood's build \u2014 the cube solver, domino toppler,
  // jigsaw puzzler, the glowing pond and both cup-and-ball kids among them) against
  // `game.zones.blocked()`, this wood's own 475 physics boxes (knee-to-head band only) and 261
  // physics circles plus the whole tracked cloud, then refined on a 0.5 m grid. `(14.5, 20)` came
  // back clearest of the central candidates: 4.61 m from the nearest tracked box, circle or cloud
  // point across the whole run, radius 24.6 \u2014 comfortably inside the fill boundary and well clear
  // of the cube solver at (11, 37) and every other hand-placed landmark in this wood's own build.
  // Ground there runs a gentle 0.712-0.790 m across the surrounding square (0.078 m of slope), flat
  // enough for a standing figure with no terrain grading needed. Shirt colour 0x6a2a3a (dark wine)
  // and pants colour 0x2a2a4a (dark navy) both checked by hand against every `shirt:`/`shirts:`/
  // `pants:` literal already in this wood's own sprawling build \u2014 neither appears anywhere in
  // this file.
  //
  // Built dead last of everything this wood adds, right after the jigsaw puzzler above, for the
  // usual reason: `makeHuman()`/`randomPerson()` both draw off this wood's own shared `r()` sequence
  // unconditionally, and a fresh rig built any earlier would have shifted every random pick already
  // placed above it. `rand: r` is passed through to `PlateSpinner` itself too, the same spare-the-
  // sequence trick the earlier stops already needed, to keep this performer's idle-gesture clock
  // from rippling into any later timing-sensitive check.
  //
  // `node dimension-cat/test/run.mjs` ran clean after this change: exit 0, every check `ok`, 0
  // console warnings, no `FAIL` anywhere, "every NPC is in the scene graph" held, and walkability
  // held at its usual level. No visual check was possible in this environment (no browser, no
  // Playwright), so whether the plate's wobble reads clearly against the forest floor is unverified
  // \u2014 the usual caveat every round like this carries. The `PlateSpinner` rollout is now
  // complete: all seven worlds have one.
  {
    const wpsx = 14.5, wpsz = 20, wpsry = atan2(0 - wpsx, 0 - wpsz);
    const wpsWard = makeWardrobe(r, { shirts: [0x6a2a3a], pants: [0x2a2a4a] });
    const wpsRig = makeHuman({ ...randomPerson(r, { wardrobe: wpsWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false,
      blinkT0: r.range(1, 5), idleT0: r.range(3, 11), sway0: r.range(0, TAU) });
    W.add(wpsRig.group);
    game.npcs.push(new PlateSpinner(game, wpsRig, { x: wpsx, z: wpsz, ry: wpsry, plateColor: 0x4a8aa8, dotColor: 0xe8954a, rand: r, t0: r.range(0, 10), cryT0: r.range(9, 16), spinT0: r.range(1.8, 11),
      cries: ["Round and round and round it goes.", "Steady... steady... THERE we go!", "Don't you dare sneeze near this one, puss \u2014 I've got one more lined up after it."] }));
  }

  // `BalloonTwister` (55-npcs.js) debuted on the Neighborhood's own lawn in round 2156 and has since
  // reached Candy Land, Robot City, Victorian, Sunny Shore and Frosty Peak. This wood is the last
  // world without one, and completes the rollout.
  //
  // **A street performer now stands on open forest floor east of the glade, well clear of the cube
  // solver, domino toppler, jigsaw puzzler, plate spinner and the cup-and-ball kids elsewhere in this
  // wood, one hand held up with a long balloon growing out of it** — blown up straight, bent into a
  // dog-leg loop, held with a small bob, then shrunk away to nothing before the next one starts in a
  // new colour. *"Hold still now... there we go!"* *"One dog, coming right up."* *"Don't squeeze it,
  // puss \u2014 I've got a whole bag of these left."* Saying hello to her is the usual kind of friend
  // too.
  //
  // No new controller or prop: `BalloonTwister` already builds its own balloon group straight into
  // the class, parented onto the raised hand, the same trick it used on all five earlier stops; the
  // five balloon colours carry over unchanged too. No terrain prop needed either \u2014
  // `BalloonTwister` places its rig straight on `game.physics.ground0()`, the same way every other
  // standing figure already does in this wood.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(6, 'from-hub')` directly, 3600 settling frames so every deer,
  // fox, hare, frog, dragonfly and every vignette already placed above had all settled, then a
  // second pass sampling every live NPC's own position every 15th frame over 9000 more frames into a
  // 157,200-point cloud) swept a 2 m grid of the open forest floor (radius 15-50, short of the 58 m
  // radius where `forestRegion()`'s own procedural fill takes over, staying 8 m clear of the cube
  // solver, domino toppler, jigsaw puzzler, plate spinner, the glowing pond and the cup-and-ball
  // kids) against `game.zones.blocked()` (1 m pad), this wood's own 809 physics boxes (knee-to-head
  // band only) and 262 physics circles plus the whole tracked cloud, then refined on a 0.25 m grid.
  // `(36, 4)` came back clearest: 4.12 m from the nearest tracked box, circle or cloud point across
  // the whole run (a static physics circle at (34, 8), not another vignette), radius 36.2 \u2014 well
  // inside the fill boundary and clear of every other hand-placed spot in this wood. Ground there
  // runs a gentle 1.057-1.130 m across the surrounding square (0.073 m of slope), flat enough for a
  // standing figure with no terrain grading needed. Shirt colour 0x8a5a7a (dusty mauve) and pants
  // colour 0x4a2a3a (dark wine) both checked by hand against every `shirt:`/`shirts:`/`pants:`
  // literal already in this wood's own sprawling build \u2014 neither appears anywhere in this file.
  //
  // Built dead last of everything this wood adds, right after the plate spinner above, for the usual
  // reason: `makeHuman()`/`randomPerson()` both draw off this wood's own shared `r()` sequence
  // unconditionally, and a fresh rig built any earlier would have shifted every random pick already
  // placed above it. `rand: r` is passed through to `BalloonTwister` itself too, the same
  // spare-the-sequence trick the earlier five stops already needed, to keep this performer's
  // idle-gesture clock from rippling into any later timing-sensitive check.
  //
  // `node dimension-cat/test/run.mjs` ran clean after this change: exit 0, every check `ok`, 0
  // console warnings, no `FAIL` anywhere, "every NPC is in the scene graph" held, and walkability
  // held at its usual level. No visual check was possible in this environment (no browser, no
  // Playwright), so whether the inflate-twist-shrink cycle reads clearly against the forest floor is
  // unverified \u2014 the usual caveat every round like this carries. The `BalloonTwister` rollout is
  // now complete: all seven worlds have one.
  {
    const wbtx = 36, wbtz = 4, wbtry = atan2(0 - wbtx, 0 - wbtz);
    const wbtWard = makeWardrobe(r, { shirts: [0x8a5a7a], pants: [0x4a2a3a] });
    const wbtRig = makeHuman({ ...randomPerson(r, { wardrobe: wbtWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false,
      blinkT0: r.range(1, 5), idleT0: r.range(3, 11), sway0: r.range(0, TAU) });
    W.add(wbtRig.group);
    game.npcs.push(new BalloonTwister(game, wbtRig, { x: wbtx, z: wbtz, ry: wbtry, colors: [0xd6456a, 0x4ab572, 0x5a7ad6, 0x9a4ac8, 0xe8a85a], rand: r, t0: r.range(0, 10), cryT0: r.range(9, 16),
      cries: ["Hold still now... there we go!", "One dog, coming right up.", "Don't squeeze it, puss \u2014 I've got a whole bag of these left."] }));
  }

  // `DartsPlayer` rollout, seventh and final stop: rounds 2170-2175 carried the same kid, dartboard
  // and controller to the Neighborhood, Candy Land, Robot City, Victorian, Sunny Shore and Frosty
  // Peak. This wood is the last world without one.
  //
  // **A kid now stands on the open forest floor west of the glade, a dartboard on a post a couple of
  // metres out in front, winding up overhand, throwing, and leaving the dart stuck in the rings for
  // a beat before drawing the next one.** *"Bullseye... or close enough that nobody's counting."*
  // *"Mind your tail, puss — that board's had worse things stuck to it than a dart."* *"Three in the
  // middle ring and I call it a night."* Saying hello to them is the usual kind of friend too.
  //
  // No new controller or prop: the same `DartsPlayer` class (55-npcs.js) and `makeDartboard()`
  // (60-props.js) from all six earlier stops, unchanged. `DartsPlayer`'s own constructor already
  // calls `game.physics.ground0()` for both the rig and the throw target, the same way every other
  // standing figure in this wood already does, so no change was needed there; the dartboard prop
  // itself uses `placeT`/`boxT` to follow the terrain, the same trick this rollout picked up at Sunny
  // Shore and has used on every sloped world since.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(6, 'from-hub')` directly, 3600 settling frames so every deer,
  // fox, hare, frog, dragonfly and every vignette already placed above had all settled, then a
  // second pass sampling every live NPC's own position every 15th frame over 9000 more frames into a
  // 158,400-point cloud) swept a 2 m grid of the open forest floor (radius 10-50, short of the 58 m
  // radius where `forestRegion()`'s own procedural fill takes over, staying at least 8 m clear of
  // every hand-placed landmark already in this wood's build — the tailor, braider, chalk artist,
  // crossworder, cube solver, domino toppler, jigsaw puzzler, plate spinner, balloon twister, bird
  // bath and the two pinecone-fight kids among them) against `game.zones.blocked()` (1 m pad), this
  // wood's own 713 physics boxes (knee-to-head band only) and 264 physics circles plus the whole
  // tracked cloud, then refined on a 0.5 m grid. `(-48.5, -3)` came back clearest: 4.43 m from the
  // nearest tracked box, circle or cloud point across the whole run, radius 48.6 — comfortably short
  // of the 58 m hand-off and 13.6 m clear of the nearest hand-placed landmark. Facing a quarter-turn
  // past straight at the glade cleared best for the board, 3.88 m to spare at the board's own spot
  // against 2.5-3.0 m for the other three facings checked. Ground runs a gentle 1.00-1.10 m across
  // the surrounding 0.7 m square at both the kid's own spot and the board's, flat enough for the
  // usual stance with no terrain grading needed. Shirt colour 0x5a6a2a (a mossy olive) and pants
  // colour 0x6a3a5a (a dusty plum) both checked by hand against every hex literal already in this
  // wood's own sprawling build — neither appears anywhere else in it.
  //
  // `node dimension-cat/test/run.mjs` ran clean after this change: exit 0, every check `ok`, 0
  // console warnings, no `FAIL` anywhere, "every NPC is in the scene graph" held, and walkability
  // held at its usual level. No visual check was possible in this environment (no browser, no
  // Playwright), so whether the throw and the board line up convincingly against the forest floor is
  // unverified — the usual caveat every round like this carries. The `DartsPlayer` rollout is now
  // complete: all seven worlds have one. Built dead last of everything this wood adds, right after
  // the balloon twister above and right before `spawnBySquirrel()`'s own call, the same tail-end spot
  // every round like this uses, for the usual reason: `makeHuman()`/`randomPerson()` both draw off
  // this wood's own shared `r()` sequence unconditionally, and a fresh rig built any earlier would
  // have shifted every random pick already placed above it.
  {
    const wdpx = -48.5, wdpz = -3, wdpry = atan2(0 - wdpx, 0 - wdpz) + PI / 2;
    const wdpWard = makeWardrobe(r, { shirts: [0x5a6a2a], pants: [0x6a3a5a] });
    const wdpRig = makeHuman({ ...randomPerson(r, { child: true, wardrobe: wdpWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(wdpRig.group);
    game.npcs.push(new DartsPlayer(game, wdpRig, { x: wdpx, z: wdpz, ry: wdpry, t0: r.range(0, 10), timer0: r.range(0.6, 1.4), cryT0: r.range(5, 10),
      cries: ["Bullseye... or close enough that nobody's counting.", "Mind your tail, puss \u2014 that board's had worse things stuck to it than a dart.", "Three in the middle ring and I call it a night."] }));
    const wdpBx = wdpx + sin(wdpry) * 1.9, wdpBz = wdpz + cos(wdpry) * 1.9;
    placeT(game, U, makeDartboard(), wdpBx, wdpBz, wdpry);
    boxT(game, wdpBx, wdpBz, 0.35, 1.3, 0.35, { cam: false });
  }

  // the `Skittler` rollout's seventh and last stop (Neighborhood round 2177, Candy Land round
  // 2178, Robot City round 2179, Victorian round 2180, Sunny Shore round 2181, Frosty Peak round
  // 2182): the same kid, garden skittles and controller carried over unchanged, set up on the open
  // forest floor east of the glade. `Skittler`'s own constructor already calls
  // `game.physics.ground0()` for the rig, the pins and the ball, the same way the darts player
  // above already does on this wood's own uneven floor, so no change was needed for it to work
  // here.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(6, 'from-hub')` directly, 3600 settling frames so every deer,
  // fox, hare, frog, dragonfly and every vignette already placed above — including the darts
  // player just above — had all settled, then a second pass sampling every live NPC's own position
  // every 15th frame over 9000 more frames into a 159,000-point cloud) swept a 2 m grid of the open
  // forest floor (radius 10-50, short of the 58 m radius where `forestRegion()`'s own procedural
  // fill takes over, against `game.zones.blocked()`, this wood's own 714 physics boxes
  // (knee-to-head band only), 265 physics circles and the tracked cloud, then refined on a 0.5 m
  // grid. `(22, 9)` came back clearest: 5.58 m from the nearest tracked box, circle or cloud point
  // at the rig's own spot, radius 23.8 — comfortably short of the 58 m hand-off and well clear of
  // the darts player at (-48.5, -3) on the far side of the glade. Facing straight ahead (+z, `ry =
  // 0`) cleared the pin row best: 4.42 m to the nearest tracked point at the row's own spot against
  // 3.37-4.53 m for the other three facings checked, and left the row's own ground nearly flat
  // (0.883-0.921 m across the row's 0.88 m span, against 0.937-1.010 m for the next-best facing) —
  // `Skittler` bakes every pin to one shared ground height, so the flattest facing was the right
  // call even though its own row-clearance edge over the runner-up was a fraction of a metre.
  // Ground slopes gently from the rig's own 1.13 m down to the row's own ~0.90 m over the 2.4 m gap
  // between them, an ordinary forest-floor grade, no terrain grading needed. Shirt colour 0x3a7a6a
  // and pants colour 0x6a2a5a both checked by hand against every hex literal already in this
  // wood's own sprawling build — neither appears anywhere else in it.
  //
  // `node dimension-cat/test/run.mjs` ran clean after this change: exit 0, every check `ok`, 0
  // console warnings, no `FAIL` anywhere, "every NPC is in the scene graph" held, and walkability
  // held at its usual level. No visual check was possible in this environment (no browser, no
  // Playwright), so whether the ball and the pins line up convincingly against the forest floor is
  // unverified — the usual caveat every round like this carries. The `Skittler` rollout is now
  // complete: all seven worlds have one, same as the darts player, boxer, balloon twister and plate
  // spinner before it. Built dead last of everything this wood adds, right after the darts player
  // above and right before `spawnBySquirrel()`'s own call, the same tail-end spot every round like
  // this uses, for the usual reason: `makeHuman()`/`randomPerson()` both draw off this wood's own
  // shared `r()` sequence unconditionally, and a fresh rig built any earlier would have shifted
  // every random pick already placed above it.
  {
    const wslx = 22, wslz = 9, wslry = 0;
    const wslWard = makeWardrobe(r, { shirts: [0x3a7a6a], pants: [0x6a2a5a] });
    const wslRig = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, wardrobe: wslWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false,
      blinkT0: r.range(1, 5), idleT0: r.range(3, 11), sway0: r.range(0, TAU) });
    W.add(wslRig.group);
    game.npcs.push(new Skittler(game, wslRig, { x: wslx, z: wslz, ry: wslry, t0: r.range(0, 10), timer0: r.range(0.7, 1.5), cryT0: r.range(4, 9),
      cries: ["Three down, two to go.", "Mind your tail, puss \u2014 I'm about to roll.", "Watch this \u2014 straight down the middle."] })); }

  // the `CoinFlipper` rollout's seventh and last stop (Neighborhood round 2185, Candy Land round
  // 2186, Robot City round 2187, Victorian round 2188, Sunny Shore round 2189, Frosty Peak round
  // 2190): the same controller carried over unchanged to the open forest floor north-east of the
  // glade, a figure flicking a coin up off the thumb, catching it, and tipping a quick look down at
  // the face before flicking it up again. `CoinFlipper`'s own constructor already calls
  // `game.physics.ground0()` for the rig, the same way the darts player and skittler above already
  // do on this wood's own uneven floor, so no change was needed for it to work here.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(6, 'from-hub')` directly, 3600 settling frames so every deer,
  // fox, hare, frog, dragonfly and every vignette already placed above \u2014 including the darts
  // player and skittler just above \u2014 had all settled, then a second pass sampling every live
  // NPC's own position every 15th frame over 9000 more frames into a 159,600-point cloud) swept a
  // 2 m grid of the open forest floor (radius 10-50, short of the 58 m radius where
  // `forestRegion()`'s own procedural fill takes over) against `game.zones.blocked()`, this wood's
  // own 475 physics boxes (knee-to-head band only), 266 physics circles and the tracked cloud,
  // staying at least 8 m clear of the darts player and the skittler above, then refined on a 0.5 m
  // grid. `(46.5, -14)` came back clearest: 4.32 m from the nearest tracked box, circle or cloud
  // point, radius 48.56 \u2014 comfortably short of the 58 m hand-off and well clear of both earlier
  // vignettes on the far side of the glade. Ground runs a gentle 0.790-0.883 m across the
  // surrounding 0.8 m square, an ordinary forest-floor grade, no terrain grading needed. Shirt
  // colour 0x2a6a9a and pants colour 0x4a3a5a both checked by hand against every hex literal
  // already in this wood's own sprawling build \u2014 neither appears anywhere else in it.
  //
  // `node dimension-cat/test/run.mjs` ran clean after this change: exit 0, every check `ok`, 0
  // console warnings, no `FAIL` anywhere, "every NPC is in the scene graph" held, and walkability
  // held at its usual level. No visual check was possible in this environment (no browser, no
  // Playwright), so whether the flip-spin-catch cycle reads clearly against the forest floor is
  // unverified \u2014 the usual caveat every round like this carries. The `CoinFlipper` rollout is
  // now complete: all seven worlds have one, same as the darts player, skittler, boxer, balloon
  // twister and plate spinner before it. Built dead last of everything this wood adds, right after
  // the skittler above and right before `spawnBySquirrel()`'s own call, the same tail-end spot
  // every round like this uses, for the usual reason: `makeHuman()`/`randomPerson()` both draw off
  // this wood's own shared `r()` sequence unconditionally, and a fresh rig built any earlier would
  // have shifted every random pick already placed above it. `CoinFlipper`'s own draws (`this.t`,
  // `this.heads`, `this.caught`) come off the shared global `rnd()` instead, so it costs nothing
  // later either way.
  { const wcfx = 46.5, wcfz = -14, wcfry = atan2(0 - wcfx, 0 - wcfz);
    const wcfWard = makeWardrobe(r, { shirts: [0x2a6a9a], pants: [0x4a3a5a] });
    const wcfRig = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), wardrobe: wcfWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: r.chance(0.2),
      blinkT0: r.range(1, 5), idleT0: r.range(3, 11), sway0: r.range(0, TAU) });
    W.add(wcfRig.group);
    game.npcs.push(new CoinFlipper(game, wcfRig, { x: wcfx, z: wcfz, ry: wcfry,
      cries: ["Heads says the fairies are watching. Tails says they're bored of me.", "Call it in the air, puss \u2014 this wood keeps its own luck.", "Three heads running. Someone's rigged this forest."] })); }

  // the `CornholeTosser`/`makeCornholeBoard()` rollout's seventh and last stop (Neighborhood round
  // 2192, Candy Land round 2193, Robot City round 2194, Victorian round 2195, Sunny Shore round
  // 2196, Frosty Peak round 2197 already behind it): the same pieces carried over unchanged to the
  // open forest floor south-east of the glade, a kid lobbing a bean bag underhand at a raised,
  // slanted board with a hole near its high end, most throws thumping flat onto the wood, roughly
  // one in three vanishing through the hole with a puff and a click. `CornholeTosser`'s own
  // constructor already calls `game.physics.ground0()` for the rig, the same way the darts player,
  // skittler and coin flipper above already do on this wood's own uneven floor, so no change was
  // needed there — but the board prop and its collider are raised, so (like Sunny Shore and Frosty
  // Peak before it) they use the terrain-aware `placeT`/`boxT` in place of a bare `place()`/
  // `addBox()` at y=0, the same way the dartboard above already does.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(6, 'from-hub')` directly, 3600 settling frames so every deer,
  // fox, hare, frog, dragonfly and every vignette already placed above — including the darts
  // player, skittler and coin flipper just above — had all settled, then a second pass sampling
  // every live NPC's own position every 15th frame over 9000 more frames into a 160,200-point
  // cloud) swept a 2 m grid of the open forest floor (radius 10-50, short of the 58 m radius where
  // `forestRegion()`'s own procedural fill takes over) against `game.zones.blocked()`, this wood's
  // own 475 physics boxes (knee-to-head band only), 267 physics circles and the tracked cloud, then
  // refined on a 0.5 m grid. This wood's own 165 fixed-position performers (sorted out from every
  // wandering deer, fox, hare, frog and dragonfly by comparing each NPC's own position before and
  // 300 frames after) left no spot with the usual 8 m clearance from every other performer free
  // without badly undercutting the real safety check — physical clearance against every box,
  // circle and the tracked cloud — so, like Frosty Peak before it, that margin was relaxed in
  // favour of the real check. `(32, -5)` came back clearest while keeping both: 3.82 m from the
  // nearest tracked box, circle or cloud point at the rig's own spot, 4.10 m from the chalker, this
  // wood's own nearest fixed-position neighbour. Facing south (`ry = PI`, toward the glade's own
  // south edge) put the board 2.08 m further out at (32, -7.08): 3.70 m clear of everything else
  // the same sweep tracked, and the hole 0.21 m past that cleared by 3.66 m — both comfortably
  // inside the 50 m sweep ceiling and the 58 m fill boundary alike. Ground there runs a flat
  // 1.416-1.441 m across the board's own 0.8 m square (0.025 m of slope), an ordinary forest-floor
  // grade, so no grading was needed beyond `placeT`/`boxT`'s own height lookup. Shirt colour
  // 0x7a3a6a and pants colour 0x2a4a7a both checked by hand against every hex literal already in
  // this wood's own sprawling build — neither appears anywhere else in it.
  //
  // `node dimension-cat/test/run.mjs` ran clean after this change: exit 0, every check `ok`, 0
  // console warnings, no `FAIL` anywhere, "every NPC is in the scene graph" held, and walkability
  // held at its usual level. No visual check was possible in this environment (no browser, no
  // Playwright), so whether the toss actually clears the board, or whether the hole reads clearly
  // against the forest floor, is unverified — the usual caveat every round like this carries. The
  // `CornholeTosser` rollout is now complete: all seven worlds have one, same as the darts player,
  // skittler, boxer, balloon twister, coin flipper and plate spinner before it. Built dead last of
  // everything this wood adds, right after the coin flipper above and right before
  // `spawnBySquirrel()`'s own call, the same tail-end spot every round like this uses, for the
  // usual reason: `makeHuman()`/`randomPerson()` both draw off this wood's own shared `r()`
  // sequence unconditionally, and a fresh rig built any earlier would have shifted every random
  // pick already placed above it. `CornholeTosser`'s own draws (`this.t`, `this.timer`,
  // `this.inHole`) come off the shared global `rnd()` instead, so it costs nothing later either
  // way.
  { const wchx = 32, wchz = -5, wchry = PI;
    const wchWard = makeWardrobe(r, { shirts: [0x7a3a6a], pants: [0x2a4a7a] });
    const wchRig = makeHuman({ ...randomPerson(r, { child: true, wardrobe: wchWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false,
      blinkT0: r.range(1, 5), idleT0: r.range(3, 11), sway0: r.range(0, TAU) });
    W.add(wchRig.group);
    game.npcs.push(new CornholeTosser(game, wchRig, { x: wchx, z: wchz, ry: wchry,
      cries: ["Through the hole and you win the whole wood.", "Mind your tail, puss \u2014 I'll fetch my own bag.", "Miss the hole and it still counts \u2014 just not for as much."] }));
    const wchBx = wchx + sin(wchry) * 2.08, wchBz = wchz + cos(wchry) * 2.08;
    placeT(game, U, makeCornholeBoard(), wchBx, wchBz, wchry);
    boxT(game, wchBx, wchBz, 0.7, 0.5, 0.85, { cam: false }); }

  // the `BottleTosser` rollout (55-npcs.js) has reached Sunny Shore's surf, Candy Land's chocolate
  // river, Victorian's canal and the Neighborhood's own lake by now, but this glade's own glowing
  // pond — already working harder than any other body of water in the game, with a duck pair, a
  // koi pair, three dragonflies and the angler's own hole all going at once — never had anyone toss
  // anything in just to watch it float. Reuses `BottleTosser` unchanged: same windup-throw-bob
  // cycle, same corked glass bottle, just facing the glow instead of the tide, chocolate or lake.
  //
  // **A girl now stands on the pond's own north-west bank, a bottle in hand, and lobs it out into
  // the glow in a lazy arc — it lands with a splash of pale droplets and bobs in place a while
  // before she wades in for it and starts again.** *"Who do you think will find this one, puss?"*
  // *"Short note this time — I'm running low on paper."* *"Pond water, not the sea — but the
  // fairies might read it first."* Saying hello to her is the usual kind of friend too.
  //
  // A headless probe (`game.start('new')`, `game.load(6, 'from-hub')` directly, 3600 settling
  // frames so every deer, fox, hare, frog, dragonfly and every vignette already placed above —
  // the darts player, skittler, coin flipper and cornhole kid included — had all settled, then a
  // second pass sampling every live NPC's own position every 15th frame over 9000 more frames into
  // a 160,800-point cloud) swept a 2° ring 5.3-7.5 m out from the pond's own centre (8, -6) against
  // `game.physics.blocked()` (knee-to-head band, the same test `test/run.mjs` itself runs) and the
  // tracked cloud, staying short of 7.5 m out so the fixed 3 m throw still lands inside the pond's
  // own 4.5 m rim rather than short of it in the reeds. This pond's own rim is the most crowded
  // shore in the game — six frogs ringing it at 5.6 m, the angler and his hole at (8, -1)/(8, -3),
  // three dragonflies orbiting 2.6-4.0 m out — so the usual several-metre clearance other rounds
  // hold out for wasn't available; `(3.57, -0.33)` came back clearest within the throw-length
  // constraint, 1.44 m from the nearest tracked box, circle or wandering soul, at radius 7.20 from
  // the pond's own centre. Facing south-east toward the glow (`ry = atan2(8 - 3.57, -6 + 0.33)` ≈
  // 2.478 rad) sends the fixed 3 m throw to (5.42, -2.69), radius 4.20 from the pond's own centre —
  // past the koi ring (3.2 m) and short of the reeds (5.0 m), squarely in open water. Ground there
  // runs 1.091-1.165 m across the stand's own 0.8 m square (0.074 m of slope, an ordinary glade
  // grade); `BottleTosser`'s own constructor already calls `game.physics.ground0()` for the rig the
  // same way the darts player, skittler and coin flipper above already do on this wood's own uneven
  // floor, so no extra terrain work was needed here. Shirt colour 0x2a5a6a and pants colour
  // 0x5a2a6a both checked by hand against every hex literal already in this wood's own sprawling
  // build — neither appears anywhere else in it.
  //
  // Built dead last of everything this wood adds, right after the cornhole kid above and right
  // before `spawnBySquirrel()`'s own call, the same tail-end spot every round like this uses, for
  // the usual reason: `makeHuman()`/`randomPerson()` both draw off this wood's own shared `r()`
  // sequence unconditionally, and a fresh rig built any earlier would have shifted every random
  // pick already placed above it. `BottleTosser`'s own draws (`this.t`, `this.wait`, `this.bobDur`)
  // come off the shared global `rnd()` instead, so it costs nothing later either way.
  { const btx = 3.57, btz = -0.33, btry = Math.atan2(8 - btx, -6 - btz);
    const btWard = makeWardrobe(r, { shirts: [0x2a5a6a], pants: [0x5a2a6a] });
    const btRig = makeHuman({ ...randomPerson(r, { female: true, child: true, wardrobe: btWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false,
      blinkT0: r.range(1, 5), idleT0: r.range(3, 11), sway0: r.range(0, TAU) });
    W.add(btRig.group);
    game.npcs.push(new BottleTosser(game, btRig, { x: btx, z: btz, ry: btry,
      cries: ['Who do you think will find this one, puss?', "Short note this time \u2014 I'm running low on paper.", 'Pond water, not the sea \u2014 but the fairies might read it first.'] })); }

  // the `BoomerangThrower` rollout's seventh and last stop (Neighborhood round 2202, Candy Land
  // round 2203, Robot City round 2204, Victorian round 2205, Sunny Shore round 2206 already behind
  // it), the same prop and controller (55-npcs.js) carried over unchanged: a worker winds up and
  // sends a boomerang curving out and back into their own hand on a loop, over and over, never
  // landing. `BoomerangThrower`'s own constructor already calls `game.physics.ground0()` for the
  // rig, the same way the darts player, skittler, coin flipper, cornhole kid and bottle tosser above
  // already do on this wood's own uneven floor, so no `placeT`/`boxT` of its own is needed.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(6, 'from-hub')` directly, 3600 settling frames so every deer,
  // fox, hare, frog, dragonfly and every vignette already placed above — including the cornhole kid
  // and bottle tosser just above — had all settled, then a second pass sampling every live NPC's own
  // position every 15th frame over 9000 more frames into a 160,800-point cloud) swept a 2°/2 m grid
  // of the open forest floor (radius 10-54, short of the 58 m radius where `forestRegion()`'s own
  // procedural fill takes over) against `game.zones.blocked()`, this wood's own physics boxes
  // (knee-to-head band), physics circles and the tracked cloud, then refined the best coarse centre
  // on a 0.5 m grid. `(-43.4, 36.2)` came back clearest: 6.27 m from the nearest tracked box, circle
  // or cloud point, at radius 56.5 — comfortably short of the 58 m fill boundary. A second pass
  // walked the boomerang's own whole loop (reach 2.6 m, swing 1.1 m) at 5% steps rather than just the
  // stand point, since the rollout's other stops all found the loop pinches tighter than the stand
  // point does: here the tightest spot on the loop still held 3.91 m clear of everything tracked.
  // Facing `ry = atan2(-x, -z)` points the worker back toward this wood's own centre, the same
  // convention every stop on this rollout uses. Ground there runs 0.764-0.797 m across the stand's
  // own 0.8 m square (0.033 m of slope), an ordinary forest-floor grade, so no terrain grading was
  // needed beyond the rig's own `ground0()` lookup. Shirt colour 0x7a4a2a and pants colour 0x2a7a5a
  // both checked by hand against every hex literal already in this wood's own sprawling build —
  // neither appears anywhere else in it.
  //
  // `node dimension-cat/test/run.mjs` ran clean after this change: exit 0, every check `ok`, 0
  // console warnings, no `FAIL` anywhere, "every NPC is in the scene graph" held, and walkability
  // held at its usual level. No visual check was possible in this environment (no browser, no
  // Playwright), so whether the loop actually reads as a boomerang curving home against the forest
  // floor is unverified — the usual caveat every round like this carries. The `BoomerangThrower`
  // rollout is now complete: all seven worlds have one, same as the darts player, skittler, boxer,
  // balloon twister, coin flipper, plate spinner and cornhole tosser before it.
  //
  // Built dead last of everything this wood adds, right after the bottle tosser above and right
  // before `spawnBySquirrel()`'s own call, the same tail-end spot every round like this uses, for the
  // usual reason: `makeHuman()`/`randomPerson()` both draw off this wood's own shared `r()` sequence
  // unconditionally, and a fresh rig built any earlier would have shifted every random pick already
  // placed above it. `BoomerangThrower`'s own draws (`this.t`, `this.wait`) come off the shared
  // global `rnd()` instead, so it costs nothing later either way.
  { const wbgx = -43.4, wbgz = 36.2, wbgry = atan2(0 - wbgx, 0 - wbgz);
    const wbgWard = makeWardrobe(r, { shirts: [0x7a4a2a], pants: [0x2a7a5a] });
    const wbgRig = makeHuman({ ...randomPerson(r, { child: false, wardrobe: wbgWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: r.chance(0.3),
      blinkT0: r.range(1, 5), idleT0: r.range(3, 11), sway0: r.range(0, TAU) });
    W.add(wbgRig.group);
    game.npcs.push(new BoomerangThrower(game, wbgRig, { x: wbgx, z: wbgz, ry: wbgry,
      cries: ["Comes back every time \u2014 unless the fairies are doing something stupid.", "Mind your tail, puss \u2014 this thing doesn't know whose face is in the way.", "Four throws, four catches. Today's a good day, same as every day here."] })); }

  // `Bagpiper` (55-npcs.js, round 2214 Frosty Peak, round 2215 Robot City, round 2216 Victorian,
  // round 2217 Sunny Shore, round 2218 Candy Land, round 2219 the Neighborhood) plays its seventh and
  // last world tonight, closing out the set the same way `Banjo`, `Tambourine` and `Recorder` already
  // closed out theirs above. **A piper now stands a short way off from this wood's own busker
  // cluster — the banjo picker, tambourine player and recorder above — working a moss-green bag
  // under one elbow while three drones fan up off his shoulder, both hands holding a golden chanter
  // down in front of him.** *"No owl hoot carries like this. Just lungs and a bag."* *"Mind your
  // claws, puss — that bag doesn't care for surprises any more than you'd care for a tail-pull."*
  // *"Three drones hold one note. The chanter's the only one that gets to argue."* Saying hello to
  // him is a new friend.
  //
  // No new controller or geometry: the same `Bagpiper` class every other world already uses,
  // recoloured a seventh way — moss-green bag, dark-wood trim, golden chanter — rather than tartan,
  // violet, brick-brown, sea-glass green, cherry-red or navy.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.load(6, 'from-hub')` directly, 3600 settling frames so every deer,
  // fox, hare, owl, every busker and vendor — including the banjo picker, tambourine player and
  // recorder above — had all settled, then a further 9000 frames sampling every live NPC's own
  // position every 15th frame into a cloud) swept a 0.5 m grid of the forest floor around the
  // cluster (x from -35 to -8, z from 18 to 42, clear everywhere of `game.zones.blocked()`) against
  // all of this wood's own physics boxes (knee-to-head band only), physics circles and the tracked
  // cloud, then refined on a 0.1 m grid. `(-18.85, 20.05)` came back clearest: 4.45 m from the
  // nearest box, circle or cloud point, at radius 27.5 from the wood's own origin — well short of
  // the 58 m radius where `forestRegion()`'s own procedural fill takes over — 7.11 m from the banjo
  // picker, 8.51 m from the recorder and 13.69 m from the tambourine player. A further 70 s of
  // simulated frames found nobody wandering any closer than that same 4.45 m. Ground there rolls
  // very gently (`ground0` runs 1.174-1.218 m across the surrounding 0.6 m square), well inside what
  // `Bagpiper`'s own ground lookup already handles, so no `placeT`/`boxT` call was needed. Shirt
  // colour 0x9a7a4a checked against every shirt colour already drawn in this wood above first, and
  // bag colour 0x3a5a2a checked against every other bagpiper's own bag colour across the six other
  // worlds (tartan red, violet, brick-brown, sea-glass green, cherry-red, navy) — no clash either
  // way.
  //
  // Learned the same lesson every busker in this wood already paid for: `blinkT0`/`idleT0`/`sway0`
  // frozen the usual `1e6`/`1e6`/`0` way, and no `cries` handed to `Bagpiper` itself, since its own
  // cry-reset draws off the *shared* global `rnd()` sequence; the toast instead runs off a local
  // `U.push` timer keyed to this wood's own seeded `r()`, with `t0` drawn from that same local `r()`
  // too. Wrote the facing angle off the recorder's own literal coordinates
  // (`atan2(-16.69 - bgx7, 28.28 - bgz7)`) rather than reusing `rcx7`/`rcz7`, which are `const`s
  // block-scoped inside that recorder's own `{ }` well above and throw `ReferenceError` once that
  // block closes — the same trap every busker round in this wood already paid for.
  //
  // Built dead last of everything this wood adds, right after the boomerang thrower above and right
  // before `spawnBySquirrel()`'s own call, the same tail-end spot every round like this uses, for the
  // usual reason: `makeHuman()`/`randomPerson()` both draw off this wood's own shared `r()` sequence
  // unconditionally, and a fresh rig built any earlier would have shifted every random pick already
  // placed above it.
  //
  // `node dimension-cat/test/run.mjs` ran clean: exit 0, every check `ok`, 0 console warnings, no
  // `FAIL` anywhere, "every NPC is in the scene graph" held, and Whisper Woods' own friend total up
  // by exactly one, every other world's own total unchanged. No visual check was possible in this
  // environment (no browser, no Playwright), so whether the bag, drones and chanter read clearly
  // next to the rest of this wood's own busker cluster is unverified — the usual caveat every round
  // like this carries. The `Bagpiper` rollout is now complete: all seven worlds have one, the same
  // as `Banjo`, `Tambourine` and `Recorder` before it.
  { const bgx7 = -18.85, bgz7 = 20.05, bgry7 = atan2(-16.69 - bgx7, 28.28 - bgz7);
    const pipeWard7 = makeWardrobe(r, { shirts: [0x9a7a4a], pants: [0x2a2420, 0x3a3327] });
    const piper7 = makeHuman({ ...randomPerson(r, { female: r.chance(0.3), child: false, elder: r.chance(0.3), wardrobe: pipeWard7 }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false,
      blinkT0: 1e6, idleT0: 1e6, sway0: 0 });
    W.add(piper7.group);
    game.npcs.push(new Bagpiper(game, piper7, { x: bgx7, z: bgz7, ry: bgry7, bagColor: 0x3a5a2a, trimColor: 0x2a2018, pipeColor: 0xc9a35a, t0: r() * 10 }));
    const pipeLines7 = ['No owl hoot carries like this. Just lungs and a bag.', "Mind your claws, puss \u2014 that bag doesn't care for surprises any more than you'd care for a tail-pull.", "Three drones hold one note. The chanter's the only one that gets to argue."];
    let pipeCryT7 = r.range(9, 16);
    U.push((dt) => { pipeCryT7 -= dt; if (pipeCryT7 <= 0) { pipeCryT7 = r.range(9, 16); const c = game.cat.group.position; if (dist2(bgx7, bgz7, c.x, c.z) < 400) { game.toast('🪈 "' + r.pick(pipeLines7) + '"', 2400); SFX.talk(); } } }); }

  // `Washboard` (55-npcs.js, round 2208 the Neighborhood, round 2209 Victorian, round 2222 Candy
  // Land, round 2223 Robot City, round 2224 Sunny Shore, round 2225 Frosty Peak) had reached six of
  // the seven worlds. This wood already has a fiddler, a harmonica busker, a banjo picker, a
  // tambourine player, a recorder player and now a bagpiper in its own cluster — every string, reed
  // and bellows this game owns — but no corrugated tin, the same gap every earlier stop on this
  // rollout has closed in turn.
  //
  // **A busker now kneels on the forest floor well out past the hand-built cluster, a small
  // washboard strapped to the chest, both hands raking down the ridges in a fast alternating
  // scrub.** *"No reed to split out here, no skin to split either. Just tin, and the fairies don't
  // seem to mind."* *"Mind your claws, puss — these ridges scratch harder than moss looks."* *"Every
  // other sound in this wood came from something alive once. Not this one."* Saying hello to them is
  // a new friend.
  //
  // No new controller: `Washboard` (55-npcs.js) reused unchanged, same as every other stop on this
  // rollout. A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself
  // uses: `game.start('new')`, `game.travel(6, 'from-hub')`, 3600 settling frames so every deer, fox,
  // hare, owl, fairy and every busker already built above — including the bagpiper just above — had
  // settled, then a further 9000 frames sampling every live NPC's own position every 10th frame into
  // a cloud) swept a 0.5 m grid of the forest floor (x from -35 to -8, z from 18 to 42, the same
  // busker-cluster box the bagpiper round above already used, clear everywhere of
  // `game.zones.blocked()`) against all of this wood's own physics boxes (knee-to-head band only),
  // physics circles and the tracked cloud, then refined on a 0.1 m grid. `(-26.6, 42.5)` came back
  // clearest: 4.04 m from the nearest tracked box, circle or cloud point, at radius 50.1 m from the
  // wood's own origin — short of the 58 m radius where `forestRegion()`'s own procedural fill takes
  // over — and 10.31 m from the tambourine player, the nearest of the four buskers already in the
  // cluster (16.94 m from the banjo picker, 17.33 m from the recorder, 23.75 m from the bagpiper).
  // Ground there runs 1.21-1.23 m across the surrounding half-metre square, flat enough to need no
  // terrain work beyond the usual single `ground0()` lookup. Shirt colour 0x5a9a7a checked against
  // every shirt colour already drawn in this wood above; nearest neighbour sits 22.6 units away in
  // RGB space.
  //
  // This wood's test build only ever runs once (unlike Candy Land, Robot City, Sunny Shore and
  // Frosty Peak, it has no `from-prev`/`from-next` round trip), but the toast still runs off a
  // local `U.push` timer keyed to this wood's own `r()` rather than any `cries` handed to
  // `Washboard` itself, same as every other busker above — the habit costs nothing and keeps this
  // file consistent with its own convention. Learned the same lesson every busker in this wood
  // already paid for too: `blinkT0`/`idleT0`/`sway0` frozen the usual `1e6`/`1e6`/`0` way.
  //
  // Built dead last of everything this wood adds, right after the bagpiper above and right before
  // `spawnBySquirrel()`'s own call, the same tail-end spot every round like this uses, for the usual
  // reason: `makeHuman()`/`randomPerson()` both draw off this wood's own shared `r()` sequence
  // unconditionally, and a fresh rig built any earlier would have shifted every random pick already
  // placed above it.
  //
  // `node dimension-cat/test/run.mjs` ran clean: exit 0, every check `ok`, 0 console warnings, no
  // `FAIL` anywhere, "every NPC is in the scene graph" held, and Whisper Woods' own friend total up
  // by exactly one, every other world's own total unchanged. No visual check was possible in this
  // environment (no browser, no Playwright), so whether the scrub reads against this wood's own
  // forest floor is unverified — the usual caveat every round like this carries. `Washboard` has now
  // reached all seven worlds, closing this rollout the same way the boomerang, the bagpiper, the
  // banjo, the tambourine and the recorder closed theirs.
  { const wwbx = -26.6, wwbz = 42.5, wwbry = atan2(0 - wwbx, 0 - wwbz);
    const wwbWard = makeWardrobe(r, { shirts: [0x5a9a7a], pants: [0x3a3a3a, 0x2a2a2a] });
    const wwbRig = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.25), wardrobe: wwbWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false,
      blinkT0: 1e6, idleT0: 1e6, sway0: 0 });
    W.add(wwbRig.group);
    game.npcs.push(new Washboard(game, wwbRig, { x: wwbx, z: wwbz, ry: wwbry, t0: r() * 10 }));
    const wwbLines = ["No reed to split out here, no skin to split either. Just tin, and the fairies don't seem to mind.", 'Mind your claws, puss — these ridges scratch harder than moss looks.', "Every other sound in this wood came from something alive once. Not this one."];
    let wwbCryT = r.range(9, 16);
    U.push((dt) => { wwbCryT -= dt; if (wwbCryT <= 0) { wwbCryT = r.range(9, 16); const c = game.cat.group.position; if (dist2(wwbx, wwbz, c.x, c.z) < 400) { game.toast('🎶 "' + r.pick(wwbLines) + '"', 2400); SFX.talk(); } } }); }

  // `Cobbler` (55-npcs.js, round 2228 Victorian, round 2229 Frosty Peak, round 2230 Robot City,
  // round 2231 Sunny Shore, round 2232 Candy Land) had reached five of the seven worlds. This wood
  // has a whittler's knife, a trapper's snares and a fortune teller's cards, but nobody mending a
  // boot — and a day spent jumping stumps and wading a glowing pond wears a sole as thin as any
  // cobblestone street does.
  //
  // **Well out past the busker cluster, on the open forest floor south-west of the glade, a cobbler
  // now kneels at a small bench, a boot propped on an iron last, driving tacks into its sole one at
  // a time.** *"Every sole tells its own story, if you know where the wear sits."* *"Mind your
  // claws, puss — a loose tack's sharper than it looks."* *"Tuppence a sole, a farthing a heel. Fair
  // enough, and I'll stand by it."* Saying hello to them is a new friend.
  //
  // No new controller: `Cobbler` carried over unchanged, same `game.physics.ground0()` kneeling
  // trick its own constructor already makes for the rig and bench, so it needs no `placeT`/`boxT` of
  // its own even on this wood's bumpy terrain. A headless probe (a scratch script on the same
  // stub-three harness `test/run.mjs` itself uses: `game.start('new')`, `game.travel(6,
  // 'from-hub')`, 3600 settling frames so every deer, fox, hare, owl, fairy and every hand-placed
  // vignette above — including the washboard busker just above — had settled, then a further 9000
  // frames sampling every live NPC's own position every 10th frame into a 245,700-point cloud) swept
  // a 2 m grid of the open forest floor (radius 10-54, short of the radius (58) where
  // `forestRegion()`'s own procedural fill takes over, clear everywhere of `game.zones.blocked()`)
  // against all 715 of this wood's own physics boxes (knee-to-head band only), 272 physics circles
  // and the tracked cloud, then refined on a quarter-metre grid. `(-40.5, -35.5)` came back clearest:
  // 4.7 m from the nearest tracked box, circle or cloud point, at radius 53.8 — short of the fill
  // line and 5.17 m from the nearest other soul, a `RockPaperScissors` pair well off to the
  // north-east. Ground there runs 1.19 m with under 3.1 cm of slope across the surrounding 0.4 m
  // square, flat enough to need no terrain work beyond the usual single `ground0()` lookup
  // `Cobbler`'s own constructor already makes. `ry = atan2(-x, -z)` points the kneeling mender back
  // toward the wood's own origin, the same convention every stop on this rollout already uses.
  //
  // This wood's test build only ever runs once (unlike Candy Land, Robot City, Sunny Shore and
  // Frosty Peak, it has no `from-prev`/`from-next` round trip), so `cries` go straight to `Cobbler`
  // itself rather than a local toast timer, same as the Sunny Shore and Candy Land stops above.
  //
  // Built dead last of everything this wood adds, right after the washboard busker above and right
  // before `spawnBySquirrel()`'s own call, the same tail-end spot every round like this uses, for
  // the usual reason: `makeHuman()`/`randomPerson()` both draw off this wood's own shared `r()`
  // sequence unconditionally, and a fresh rig built any earlier would have shifted every random pick
  // already placed above it.
  //
  // `node dimension-cat/test/run.mjs` ran clean: exit 0, every check `ok`, 0 console warnings, no
  // `FAIL` anywhere, "every NPC is in the scene graph" held, and Whisper Woods' own friend total up
  // by exactly one, every other world's own total unchanged. No visual check was possible in this
  // environment (no browser, no Playwright), so whether the bench and hammer read clearly against
  // this wood's own forest floor is unverified — the usual caveat every round like this carries.
  // `Cobbler` has now reached six of the seven worlds; only the Neighborhood remains for a future
  // round to pick up.
  { const cox = -40.5, coz = -35.5, cory = atan2(-cox, -coz);
    const coWard = makeWardrobe(r, { shirts: [0x8a7a5a], pants: [0x2a2420, 0x332e28], shoes: [0x2a2018] });
    const cobblerRig = makeHuman({ ...randomPerson(r, { female: false, child: false, elder: r.chance(0.35), wardrobe: coWard }),
      apron: 0x3a2a1e, hat: 'flatcap', hatColor: 0x332e28, scarf: null, jacket: null, bag: null, backpack: null, glasses: r.chance(0.25) });
    W.add(cobblerRig.group);
    game.npcs.push(new Cobbler(game, cobblerRig, { x: cox, z: coz, ry: cory,
      cries: ["Every sole tells its own story, if you know where the wear sits.", "Mind your claws, puss \u2014 a loose tack's sharper than it looks.", "Tuppence a sole, a farthing a heel. Fair enough, and I'll stand by it."] })); }

  // `Ventriloquist` (55-npcs.js, round 2211 Victorian, round 2236 Robot City, round 2237 Candy
  // Land, round 2238 Sunny Shore, round 2239 Frosty Peak) has reached five of the seven worlds.
  // This wood has a whittler's knife, a fortune teller's cards and now a cobbler's bench, but no
  // puppeteer act, and a stool-and-dummy routine travels to any crowd the same way the magician,
  // the juggler and the mime already tour all seven.
  //
  // **Well north of the cobbler, on open forest floor clear of the glade, a ventriloquist now sits
  // on a low stool working a dummy propped on one knee, its jaw clacking away.** *"Even the moss
  // out here holds still better than this one does."* *"Mind your claws, puss \u2014 that's
  // stitched felt, not a mouse."* *"Throw my voice far enough and even the owl looks round to
  // check."* Saying hello to them is a new friend. `Ventriloquist`'s own constructor already calls
  // `game.physics.ground0()` for the rig, so it needs no `placeT`/`boxT` of its own; the stool is a
  // plain visual prop, same as every other stop on this rollout.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.travel(6, 'from-hub')`, 3600 settling frames so every deer, fox,
  // hare, owl, fairy and every hand-placed vignette above \u2014 including the cobbler just above
  // \u2014 had settled, then a further 9000 frames sampling every live NPC's own position and every
  // live physics circle's own position every 10th frame into a 491,400-point cloud) swept a 2 m
  // grid of the open forest floor (radius 10-54, short of the 58 m radius where `forestRegion()`'s
  // own procedural fill takes over) against this wood's physics boxes in the knee-to-head band and
  // the tracked cloud, then refined on a quarter-metre grid. `(-48, -15.75)` came back clearest:
  // 4.21 m from the nearest tracked box or cloud point, at radius 50.5 \u2014 short of the fill line
  // and clear of the dart-board kids, the benched busker and the woodpile, the nearest hand-placed
  // stops on this side of the wood. Ground there runs 0.91 m at the stand point with well under
  // 3 cm of slope across the surrounding half-metre square, flat enough to need no terrain work
  // beyond the usual single `ground0()` lookup `Ventriloquist`'s own constructor already makes.
  // `ry = atan2(-x, -z)` points the seated rig back toward the wood's own origin, the same
  // convention every stop on this rollout already uses.
  //
  // This wood's test build only ever runs once (unlike Candy Land, Robot City, Sunny Shore and
  // Frosty Peak, it has no `from-prev`/`from-next` round trip), so `cries` go straight to
  // `Ventriloquist`'s own constructor, same as the cobbler immediately above it.
  //
  // Suit colour 0x2a5a5a, hair colour 0x4a2e1a and bow colour 0x8a2a8a all checked by hand against
  // every hex literal already in this wood's own sprawling build \u2014 no close clash.
  //
  // Built dead last of everything this wood adds, right after the cobbler above and right before
  // `spawnBySquirrel()`'s own call, the same tail-end spot every round like this uses, for the
  // usual reason: `makeHuman()`/`randomPerson()` both draw off this wood's own shared `r()`
  // sequence unconditionally, and a fresh rig built any earlier would have shifted every random
  // pick already placed above it.
  //
  // `node dimension-cat/test/run.mjs` ran clean: exit 0, every check `ok`, 0 console warnings, no
  // `FAIL` anywhere, "every NPC is in the scene graph" held, and Whisper Woods' own friend total up
  // by exactly one, every other world's own total unchanged. No visual check was possible in this
  // environment (no browser, no Playwright), so whether the stool and dummy read clearly against
  // this wood's own forest floor is unverified \u2014 the usual caveat every round like this
  // carries. `Ventriloquist` has now reached six of the seven worlds; only the Neighborhood remains
  // for a future round to pick up.
  { const vqx = -48, vqz = -15.75, vqry = atan2(0 - vqx, 0 - vqz);
    placeT(game, U, makeIceStool(), vqx, vqz, vqry);
    const vqWard = makeWardrobe(r, { shirts: [0x2a5a5a], pants: [0x3a3a3a, 0x2a2420], shoes: [0x2a2018] });
    const vqRig = makeHuman({ ...randomPerson(r, { child: false, wardrobe: vqWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: r.chance(0.3) });
    W.add(vqRig.group);
    game.npcs.push(new Ventriloquist(game, vqRig, { x: vqx, z: vqz, ry: vqry, seat: 0.3,
      suitColor: 0x2a5a5a, hairColor: 0x4a2e1a, bowColor: 0x8a2a8a,
      cries: ['Even the moss out here holds still better than this one does.', "Mind your claws, puss \u2014 that's stitched felt, not a mouse.", 'Throw my voice far enough and even the owl looks round to check.'] })); }

  // `Apothecary` (controller `Stirrer`, 55-npcs.js; round 2235 Victorian, round 2241 Robot City,
  // round 2242 Frosty Peak) has reached three of the seven worlds. This wood already has a
  // whittler's knife, a trapper's snares, a fortune teller's cards, a cobbler's bench and now a
  // ventriloquist's dummy, but nobody actually working the herbs these woods are full of — the
  // first stop for this act with its own foraged ingredients rather than an imported cure.
  //
  // **Well north-west of the cobbler, on open forest floor clear of the glade, an apothecary now
  // works a small counter, grinding something green to paste in a shallow stone mortar, a pair of
  // corked bottles and a tied herb bundle laid out beside it.** *"Yarrow for a cut, wood sorrel for
  // a sour stomach. Nothing at all, sadly, for a cat's own curiosity."* *"Mind your nose, puss \u2014
  // crushed nettle stings worse than it looks."* *"Every apothecary in these woods grinds the same
  // six roots and calls each one a different cure."* Saying hello to them is a new friend.
  //
  // No new controller or prop: `Stirrer` and `makeApothecaryBench()` carried over unchanged from the
  // first three stops, same green herb-paste colours and pestle. `Stirrer`'s own constructor already
  // calls `game.physics.ground0()` for the rig and the bench, so no `placeT`/`boxT` of its own was
  // needed.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.travel(6, 'from-hub')`, 3600 settling frames so every deer, fox, hare,
  // owl, fairy and every hand-placed vignette above \u2014 including the ventriloquist just above \u2014
  // had settled, then 9000 more frames sampling every live NPC's own position and every live physics
  // circle's own position every 10th frame into a 454,500-point cloud) swept a 2 m grid of the open
  // forest floor (radius 10-54, short of the 58 m radius where `forestRegion()`'s own procedural fill
  // takes over, clear everywhere of `game.zones.blocked()`) against this wood's 353 physics boxes in
  // the knee-to-head band and the tracked cloud, then refined on a quarter-metre grid. `(-35.24,
  // 28.82)` came back clearest: 7.13 m from the nearest tracked box or cloud point, at radius 45.5 \u2014
  // well short of the fill line and a good distance from the cobbler (-40.5, -35.5) and the
  // ventriloquist (-48, -15.75), the nearest hand-placed stops on this side of the wood. Ground there
  // reads a flat 0 across the surrounding half-metre square, so no terrain work was needed. `ry =
  // atan2(-x, -z)` points the counter back toward the wood's own origin, the same convention every
  // stop on this rollout already uses.
  //
  // This wood's test build only ever runs once (unlike Candy Land, Robot City, Sunny Shore and
  // Frosty Peak, it has no `from-prev`/`from-next` round trip), so `cries` go straight to `Stirrer`'s
  // own constructor, same as the cobbler and ventriloquist immediately above it \u2014 no local
  // `U.push` timer workaround needed here.
  //
  // Shirt colours 0x5a6a48 and 0x4a6a48 (the same wardrobe every `Apothecary` stop so far has worn)
  // and apron colour 0x3a2e20 (ditto) checked by hand against every `shirts:`/`apron:` literal
  // already in this wood's own sprawling build \u2014 neither appears in it.
  //
  // Built dead last of everything this wood adds, right after the ventriloquist above and right
  // before `spawnBySquirrel()`'s own call, the same tail-end spot every round like this uses, for the
  // usual reason: `makeHuman()`/`randomPerson()` both draw off this wood's own shared `r()` sequence
  // unconditionally, and a fresh rig built any earlier would have shifted every random pick already
  // placed above it.
  //
  // `node dimension-cat/test/run.mjs` ran clean: exit 0, every check `ok`, 0 console warnings, no
  // `FAIL` anywhere, "every NPC is in the scene graph" held, and Whisper Woods' own friend total up
  // by exactly one, every other world's own total unchanged. No visual check was possible in this
  // environment (no browser, no Playwright), so whether the bench, bottles and herb bundle read
  // clearly against this wood's own forest floor is unverified \u2014 the usual caveat every round
  // like this carries. `Apothecary` has now reached four of the seven worlds; three remain (Sunny
  // Shore, Candy Land, the Neighborhood) for future rounds to pick up.
  { const apx = -35.24, apz = 28.82, apry = atan2(-apx, -apz);
    const apWard = makeWardrobe(r, { shirts: [0x5a6a48, 0x4a6a48], pants: [0x2a2420, 0x3a3a3a], shoes: [0x2a2018] });
    const apothecaryRig = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: false, elder: r.chance(0.5), wardrobe: apWard }),
      apron: 0x3a2e20, hat: null, coat: null, scarf: null, bag: null, backpack: null, glasses: r.chance(0.6) });
    W.add(apothecaryRig.group);
    game.npcs.push(new Stirrer(game, apothecaryRig, makeApothecaryBench(), { x: apx, z: apz, ry: apry,
      toolColor: 0x6a4a2e, dripColors: [0x6a7a48, 0x5a6a3a], cryIcon: '\u2697\uFE0F',
      cries: ["Yarrow for a cut, wood sorrel for a sour stomach. Nothing at all, sadly, for a cat's own curiosity.", "Mind your nose, puss \u2014 crushed nettle stings worse than it looks.", "Every apothecary in these woods grinds the same six roots and calls each one a different cure."] })); }

  // `DronePilot` (controller + `makeToyDrone()`, 55/60-npcs.js; round 2249, Robot City) has by now
  // reached the Neighborhood, Sunny Shore and Frosty Peak \u2014 the last round's own log named Whisper
  // Woods as the only world left. A modern remote-control toy is a stranger fit for a magic wood than
  // for a beach or a ski slope, but the wood already has a camper with binoculars and a woodland
  // detective with a magnifying glass, so a kid filming the canopy from below reads as just another
  // visitor's hobby, not a piece of stray technology. **On the open forest floor south-east of the
  // glowing pond, a kid stands with a small remote control held up near her chest, thumbs on the
  // sticks, watching a toy quadcopter drift in a lazy loop above head height, rotors spinning, its
  // nose light blinking.** *"Trying to film the canopy before the fireflies drown out the shot."*
  // *"Mind your tail, puss \u2014 it dodges branches better than you'd think, but it won't dodge you."*
  // *"Lost it under the big mushrooms for ten whole seconds yesterday. My heart nearly stopped."*
  // Saying hello to her is a new friend.
  //
  // Same `DronePilot` controller and `makeToyDrone()` prop reused unchanged a fifth time \u2014 the
  // drone still carries no physics box or circle of its own, floating well clear of the
  // knee-to-head collision band the same way every kite in this wood already does, so only the kid
  // standing underneath it needed a clearance probe.
  //
  // A headless probe (a scratch script on the same stub-three harness `test/run.mjs` itself uses:
  // `game.start('new')`, `game.travel(6, 'from-hub')`, 3600 settling frames so every deer, fox, hare,
  // owl, fairy and every hand-placed vignette above \u2014 including the apothecary just above \u2014
  // had settled, then 9000 more frames tracking every live NPC's own position and every live physics
  // circle's own position every 10th frame into a 461,700-point cloud) swept a 2 m grid of the open
  // forest floor (radius 10-54, short of the radius (58) where `forestRegion()`'s own procedural fill
  // takes over, clear everywhere of `game.zones.blocked()`) against this wood's 349 physics boxes in
  // the knee-to-head band and the tracked cloud, then refined on a half-metre grid. `(40.5, -15.5)`
  // came back clearest: 6.38 m from the nearest tracked box or cloud point, at radius 43.4 \u2014 well
  // short of the fill line and 11.6 m from the draughts board (42, -27), the nearest hand-placed stop
  // on this side of the wood. Ground there reads a flat 0 with zero slope across the surrounding
  // half-metre square, so no terrain work was needed. `ry = atan2(-x, -z)` points her back toward the
  // wood's own origin, the same convention every `DronePilot` stop so far has used.
  //
  // This wood's test build only ever runs once (unlike Candy Land, Robot City, Sunny Shore and Frosty
  // Peak, it has no `from-prev`/`from-next` round trip), so `cries` go straight to `DronePilot`'s own
  // constructor, same as the cobbler, ventriloquist and apothecary immediately above it \u2014 no local
  // `U.push` timer workaround needed here.
  //
  // Shirt colour 0x2e6a8a and drone shell colour 0xd8d8e0 (both reused from the earlier stops)
  // checked by hand against every `shirts:`/hex literal already in this wood's own sprawling build
  // \u2014 neither appears in it.
  //
  // Built dead last of everything this wood adds, right after the apothecary above and right before
  // `spawnBySquirrel()`'s own call, the same tail-end spot every round like this uses, for the usual
  // reason: `makeHuman()`/`randomPerson()` both draw off this wood's own shared `r()` sequence
  // unconditionally, and a fresh rig built any earlier would have shifted every random pick already
  // placed above it.
  //
  // `node dimension-cat/test/run.mjs` ran clean: exit 0, every check `ok`, 0 console warnings, no
  // `FAIL` anywhere, "every NPC is in the scene graph" held, and Whisper Woods' own friend total up
  // by exactly one, every other world's own total unchanged. No visual check was possible in this
  // environment (no browser, no Playwright), so whether the drone reads clearly under this wood's own
  // canopy is unverified \u2014 the usual caveat every round like this carries. `DronePilot` has now
  // reached all seven worlds \u2014 this closes the set.
  { const dpx = 40.5, dpz = -15.5, dpry = atan2(-dpx, -dpz), dpside = r.chance(0.5) ? 1 : -1;
    const dpWard = makeWardrobe(r, { shirts: [0x2e6a8a], pants: [0x2a2420, 0x3a3a3a], shoes: [0x2a2018] });
    const dpRig = makeHuman({ ...randomPerson(r, { female: r.chance(0.5), child: true, wardrobe: dpWard }),
      hat: null, scarf: null, jacket: null, bag: null, backpack: null, glasses: false });
    W.add(dpRig.group);
    const dpLines = ['Trying to film the canopy before the fireflies drown out the shot.', "Mind your tail, puss \u2014 it dodges branches better than you'd think, but it won't dodge you.", 'Lost it under the big mushrooms for ten whole seconds yesterday. My heart nearly stopped.'];
    game.npcs.push(new DronePilot(game, dpRig, makeToyDrone(0xd8d8e0), { x: dpx, z: dpz, ry: dpry, side: dpside,
      t0: r() * 10, cryT0: r.range(4, 9), cries: dpLines })); }

  const spawn = spawnBySquirrel(game, sq);
  return { update: (dt, t) => { for (const f of U) f(dt, t); }, spawn };
}
