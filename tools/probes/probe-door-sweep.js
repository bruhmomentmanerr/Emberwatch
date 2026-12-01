// r193: the door sweep. Every house cell built, checked, entered, left and
// released (EMBER.cells.selfTest, which leaves nothing built behind); every other
// door's record checked where it stands. Returns pass and fail counts, the
// failing doors by reason, and the cells' sizes in triangles, lamps, colliders,
// free floor and floor reached from the door. Takes about four minutes under
// software rendering.
//
//   HARNESS_TIMEOUT=1400 app/node_modules/.bin/electron tools/harness app/renderer/index.html tools/probes/probe-door-sweep.js 5
(async () => {
  const wait = ms => new Promise(r => setTimeout(r, ms));
  for (let i = 0; i < 900 && !window.EMBER; i++) await wait(100);
  const E = window.EMBER; E.setPixel(1); if (E.sky) { E.sky.rain(0); E.sky.omen(0); }
  await wait(2500);
  const C = E.cells, test = C.selfTest, all = E.doors || [];
  const builtBefore = C.built.length, t0 = performance.now();
  const results = [];
  for (let i = 0; i < C.doors.length; i++) { results.push(test(C.doors[i])); if (i % 40 === 39) await wait(0); }
  const cellMs = performance.now() - t0;
  const others = all.filter(r => r.kind !== 'cell');
  for (const r of others) results.push(test(r));
  const fails = results.filter(r => r.fail.length), byMsg = {};
  for (const r of fails) for (const m of r.fail) (byMsg[m] = byMsg[m] || []).push(r.id);
  const cells = results.filter(r => r.kind === 'cell'), num = k => cells.map(r => r[k]).filter(Number.isFinite).sort((a, b) => a - b);
  const stat = k => { const v = num(k); return v.length ? { min: v[0], median: v[v.length >> 1], max: v[v.length - 1] } : null; };
  const kinds = {}; for (const r of others) kinds[r.kind] = (kinds[r.kind] || 0) + 1;
  return {
    cells: cells.length, others: others.length, otherKinds: kinds, interiorDoors: all.length,
    passed: results.length - fails.length, failed: fails.length,
    byMessage: Object.fromEntries(Object.entries(byMsg).map(([m, ids]) => [m, { n: ids.length, ids: ids.slice(0, 12) }])),
    tris: stat('tris'), lamps: stat('lamps'), colliders: stat('colliders'), floorFree: stat('floorFree'), reached: stat('reached'),
    builtBefore, builtAfter: C.built.length, cellMs: Math.round(cellMs),
    cramped: cells.filter(r => r.cramped).length, residents: C.doors.reduce((s, r) => s + (r.residents || []).length, 0)
  };
})()
