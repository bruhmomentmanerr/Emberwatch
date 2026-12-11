// r194: the houses' own households. Counts every empty cell's household (sizes,
// children, elders, names against the street's), then in the still hours stands
// on a doorstep and knocks: who answers, who is where, what the one at the
// table says, the ward named inside, and the same family on a second knock.
// Shoots the room from the door and the bed, and a smithy.
//
//   app/node_modules/.bin/electron tools/harness app/renderer/index.html tools/probes/probe-cell-folk.js 3 <shotsDir>
(async () => {
  const wait = ms => new Promise(r => setTimeout(r, ms));
  for (let i = 0; i < 900 && !window.EMBER; i++) await wait(100);
  const E = window.EMBER; E.setPixel(1); if (E.sky) { E.sky.rain(0); E.sky.omen(0); }
  await wait(2500);
  const errors = []; addEventListener('error', e => errors.push(String(e.message)));
  const C = E.cells, V = E.villagers, out = {};
  const empty = C.doors.filter(r => !(r.residents || []).length);
  const plans = empty.map(r => C.folk(r));
  const sizes = {}; for (const p of plans) sizes[p.length] = (sizes[p.length] || 0) + 1;
  const names = plans.flat().map(p => p.name), streetNames = new Set(V.map(n => n.name));
  out.emptyCells = empty.length; out.bySize = sizes; out.folk = names.length;
  out.children = plans.flat().filter(p => p.child).length; out.elders = plans.flat().filter(p => p.elder).length;
  out.sameAsStreet = names.filter(n => streetNames.has(n)).length;
  out.duplicateInHouse = plans.filter(p => new Set(p.map(q => q.name)).size !== p.length).length;
  out.sample = plans.slice(0, 4).map(p => p.map(q => q.name + (q.child ? ' (child)' : q.elder ? ' (elder)' : '')).join(', '));
  // the still hours: a knock at an empty home with three, and at a smithy
  E.setWatch('still'); await wait(1500);
  const toasts = []; const toastEl = document.getElementById('gameToast');
  const home = empty.find(r => !r.cell.trade && C.folk(r).length === 3 && C.folk(r).some(p => p.child));
  const smithy = empty.find(r => r.cell.trade === 'forges' && C.folk(r).length === 2);
  E.player.x = home.outsideX; E.player.z = home.outsideZ; E.player.y = E.terrainAt(home.outsideX, home.outsideZ); await wait(6000);
  const t0 = performance.now(); C.knock(home); out.buildMs = Math.round(performance.now() - t0);
  await wait(2000); toasts.push(toastEl ? toastEl.textContent : '(no toast element)');
  out.home = { id: home.id, name: home.name, inside: E.player.y > 300, folk: (home.cell.folk || []).map(f => ({ name: f.name, visible: f.g.visible, pose: f.pose, offer: f.offer && f.offer.label })) };
  // stand by the table and see what the offer is
  const sitter = home.cell.folk[1];
  E.player.x = sitter.offer.x + .9; E.player.z = sitter.offer.z + .3; await wait(1500);
  const hint = document.querySelector('#interactHint span'); out.offerAtTable = hint ? hint.textContent : null;
  sitter.offer.act(); await wait(500); toasts.push(toastEl ? toastEl.textContent : '');
  out.toasts = toasts;
  out.banner = (document.getElementById('wayfinderWard')||{}).textContent; out.wardOutside = E.diagnostics().player.ward;
  // leave, knock again: hidden, then the same people
  C.leave(home); out.hiddenAfterLeave = home.cell.folk.every(f => !f.g.visible); await wait(1500);
  C.knock(home); out.sameOnSecondKnock = home.cell.folk.map(f => f.name).join(', ') === out.home.folk.map(f => f.name).join(', ') && home.cell.folk.every(f => f.g.visible);
  C.leave(home);
  C.knock(smithy); await wait(500);
  out.smithy = { id: smithy.id, folk: smithy.cell.folk.map(f => f.name + ' ' + f.pose + ' ' + (f.offer && f.offer.label)) };
  const knockJs = (leave, knock) => `(()=>{const C=EMBER.cells,a=C.doors.find(d=>d.id==='${leave}'),b=C.doors.find(d=>d.id==='${knock}');C.leave(a);C.knock(b);return new Promise(f=>setTimeout(f,1500));})()`;
  const bedSpot = home.cell.spots[2], bx = bedSpot[0], bz = bedSpot[1], cxm = home.cx + (home.cx - bx) * .25, czm = home.cz + .6;
  const shots = [
    { name: 'folk-home', x: home.cx, z: home.cz + home.d / 2 - .55, y: 400, yaw: 0, pitch: -0.3, fov: 90, size: [960, 540], before: knockJs(smithy.id, home.id) },
    { name: 'folk-home-bed', x: cxm, z: czm, y: 400, yaw: Math.atan2(-(bx - cxm), -(bz - czm)), pitch: -0.42, fov: 80, size: [960, 540], before: '(()=>new Promise(f=>setTimeout(f,300)))()' },
    { name: 'folk-smithy', x: smithy.cx - .4, z: smithy.cz + smithy.d / 2 - .55, y: 400, yaw: 0, pitch: -0.25, fov: 90, size: [960, 540], before: knockJs(home.id, smithy.id) }];
  out.errors = errors;
  return { ...out, shots };
})()
