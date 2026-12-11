// r195: how residents move. Follows one walker with the camera and captures
// 60 consecutive frames as three contact sheets (photographed as shots), and
// measures every near resident each frame: the largest turn in one frame,
// limb pops (a jump in a limb's speed over three frames), and how far the
// planted foot slides against how far the body moves. The page's clock is
// made to run 50 ms a frame, as the game's step does under software
// rendering, so code timed by either agrees, as it does at 20 fps on real
// hardware. Exposure is raised while it films, for the camera only.
//
//   HARNESS_TIMEOUT=1100 app/node_modules/.bin/electron tools/harness app/renderer/index.html tools/probes/probe-gait.js 3 <shotsDir>
(async () => {
  const wait = ms => new Promise(r => setTimeout(r, ms));
  for (let i = 0; i < 900 && !window.EMBER; i++) await wait(100);
  const E = window.EMBER; E.setPixel(1); if (E.sky) { E.sky.rain(0); E.sky.omen(0); }
  E.setWatch('labour'); await wait(4000);
  // (fair clock) Every frame is 50 ms of the page's clock as well as of the game's, so code timed
  // by the clock and code timed by the frame step agree, as they do at 20 fps on real hardware.
  { const real = performance.now.bind(performance); let virt = real(); performance.now = () => virt; const tick = () => { virt += 50; requestAnimationFrame(tick); }; requestAnimationFrame(tick); }
  const style = document.createElement('style');
  style.textContent = 'body.cap-clean *:not(canvas):not(#app):not(body):not(html){visibility:hidden!important}';
  document.head.append(style); document.body.classList.add('cap-clean');
  const V = E.villagers, P = E.player, R = E.renderer;
  const FRAMES = +(window.GAIT_FRAMES || 140), CAPTURE = 60;
  // a human walker in the open with a long path ahead
  const pick = () => V.filter(n => !n.indoors && !n.cart && !n.referenceBuild && (n.species === 1 || n.species === 2) && n.path && n.path.length - n.pathIndex > 4 && !(n.pauseLeft > 0) && !n.talking && !n.stay)
    .sort((a, b) => (b.path.length - b.pathIndex) - (a.path.length - a.pathIndex))[0];
  let hero = pick();
  for (let k = 0; k < 20 && !hero; k++) { await wait(500); hero = pick(); }
  if (!hero) return { error: 'no walker', withPath: V.filter(n => n.path).length, paused: V.filter(n => n.pauseLeft > 0).length, sp: V.filter(n => n.path).map(n => n.species + ':' + (n.path.length - n.pathIndex)).slice(0, 30) };
  const ahead = hero.path[Math.min(hero.path.length - 1, hero.pathIndex + 3)], hdx = ahead[0] - hero.g.position.x, hdz = ahead[1] - hero.g.position.z, hl = Math.hypot(hdx, hdz) || 1, side = [hdz / hl, -hdx / hl];
  const place = () => { const hx = hero.g.position.x, hz = hero.g.position.z; P.x = hx + side[0] * 3.2; P.z = hz + side[1] * 3.2; P.vy = 0; P.onGround = true; P.y = E.terrainAt(P.x, P.z);
    E.look(Math.atan2(-(hx - P.x), -(hz - P.z)), -0.2); };
  // lit for the camera only: the scene's ambient and sky light raised while it films
  const exposure = R.toneMappingExposure; R.toneMappingExposure = exposure * 3.2;
  place(); await wait(3000); place();
  const feet = n => { const out = []; for (const k of [n.parts.leftKnee, n.parts.rightKnee]) { if (!k) return null; k.updateWorldMatrix(true, false); const e = k.matrixWorld.elements, s = -(n.kitHip + k.position.y); out.push([e[4] * s + e[12], e[5] * s + e[13], e[6] * s + e[14]]); } return out; };
  const prev = new Map(), prev2 = new Map(), stats = { frames: 0, samples: 0, moving: 0, yawJumps: 0, yawMax: 0, legPops: 0, armPops: 0, slip: [], bodyStep: [] };
  const frames = [];
  let n = 0, done, lastAt = 0;
  const finished = new Promise(r => done = r);
  const orig = R.render.bind(R);
  R.render = (s, c) => {
    orig(s, c);
    // the game draws to the screen more than once a frame; sample the first
    if (R.getRenderTarget() !== null || n >= FRAMES || performance.now() === lastAt) return;
    lastAt = performance.now();
    n++; stats.frames++;
    if (n <= CAPTURE) { const W = R.domElement.width, H = R.domElement.height, c = document.createElement('canvas'); c.width = 270; c.height = 225; c.getContext('2d').drawImage(R.domElement, W / 2 - 210, H / 2 - 150, 420, 350, 0, 0, 270, 225); frames.push(c); }
    for (const v of V) {
      if (v.indoors || v.isFar || !v.parts || v.referenceBuild) continue;
      const dxp = v.g.position.x - P.x, dzp = v.g.position.z - P.z; if (dxp * dxp + dzp * dzp > 45 * 45) continue;
      const cur = { x: v.g.position.x, z: v.g.position.z, yaw: v.g.rotation.y, leg: v.parts.leftLeg.rotation.x, arm: v.parts.leftArm.rotation.x, feet: feet(v) };
      const p = prev.get(v), pp = prev2.get(v); if (p) prev2.set(v, p); prev.set(v, cur); if (!p || !pp) continue;
      stats.samples++;
      const dy = Math.abs(Math.atan2(Math.sin(cur.yaw - p.yaw), Math.cos(cur.yaw - p.yaw)));
      if (dy > .45) stats.yawJumps++; if (dy > stats.yawMax) stats.yawMax = dy;
      // a pop is a jump in a limb's speed: the second difference over three frames
      const m1 = Math.hypot(p.x - pp.x, p.z - pp.z) > .02, m2 = Math.hypot(cur.x - p.x, cur.z - p.z) > .02, kind = m1 && m2 ? 'walking' : !m1 && !m2 ? 'standing' : 'starting or stopping';
      stats.by = stats.by || {}; const b = stats.by[kind] = stats.by[kind] || { samples: 0, legPops: 0, armPops: 0 }; b.samples++;
      if (Math.abs(cur.leg - 2 * p.leg + pp.leg) > .2) { stats.legPops++; b.legPops++; }
      if (Math.abs(cur.arm - 2 * p.arm + pp.arm) > .2) { stats.armPops++; b.armPops++; }
      const body = Math.hypot(cur.x - p.x, cur.z - p.z);
      if (body > .02 && cur.feet && p.feet) {
        stats.moving++;
        const plantNow = cur.feet[0][1] < cur.feet[1][1] ? 0 : 1, plantThen = p.feet[0][1] < p.feet[1][1] ? 0 : 1;
        if (plantNow === plantThen) { const f = cur.feet[plantNow], g = p.feet[plantNow]; stats.slip.push(Math.hypot(f[0] - g[0], f[2] - g[2]) / body); stats.bodyStep.push(body); }
      }
    }
    place();
    if (n >= FRAMES) { R.render = orig; done(); }
  };
  await finished;
  R.toneMappingExposure = exposure;
  // the frames as contact sheets, 20 to a screen, for the harness to photograph
  const sheet = document.createElement('canvas'); sheet.width = 1350; sheet.height = 900; sheet.style.cssText = 'position:fixed;left:0;top:0;width:1350px;height:900px;z-index:2147483647;background:#000';
  document.body.append(sheet); const sx = sheet.getContext('2d');
  window.__gaitSheet = k => { sx.fillStyle = '#000'; sx.fillRect(0, 0, 1350, 900); for (let i = 0; i < 20; i++) { const f = frames[k * 20 + i]; if (f) sx.drawImage(f, (i % 5) * 270, Math.floor(i / 5) * 225); } };
  const med = a => { const s = [...a].sort((x, y) => x - y); return s.length ? +s[s.length >> 1].toFixed(3) : null; };
  return { hero: hero.name, frames: stats.frames, samples: stats.samples, movingSamples: stats.moving,
    yawJumpsPer1000: +(1000 * stats.yawJumps / stats.samples).toFixed(1), yawMaxPerFrame: +stats.yawMax.toFixed(2), legPopsPer1000: +(1000 * stats.legPops / stats.samples).toFixed(1), armPopsPer1000: +(1000 * stats.armPops / stats.samples).toFixed(1),
    byState: stats.by, footSlipMedian: med(stats.slip), footSlipP90: (() => { const s = [...stats.slip].sort((x, y) => x - y); return s.length ? +s[Math.floor(s.length * .9)].toFixed(3) : null; })(),
    bodySpeedMedian: stats.bodyStep.length ? +(med(stats.bodyStep) / .05).toFixed(2) : null,
    shots: [0, 1, 2].map(k => ({ name: 'gait-sheet-' + k, x: P.x, z: P.z, yaw: 0, size: [1350, 900], before: '(()=>{window.__gaitSheet(' + k + ');return new Promise(f=>setTimeout(f,300));})()' })) };
})()
