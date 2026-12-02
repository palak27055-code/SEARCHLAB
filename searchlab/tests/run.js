// Run with: node tests/run.js  (no dependencies)
const path = require('path'), j = f => require(path.join(__dirname, '..', 'js', f));
const S = j('searching.js'), B = j('sorting.js'), V = j('validate.js'), Player = j('engine.js'), catalog = j('catalog.js');
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL:', m); } };
const rnd = (n, lo, hi) => Array.from({ length: n }, () => lo + Math.floor(Math.random() * (hi - lo + 1)));
const asc = (a, b) => a - b;
const lastIdx = (a, t) => a.lastIndexOf(t);

for (let k = 0; k < 400; k++) {
  const n = 1 + Math.floor(Math.random() * 15), a = rnd(n, -20, 20).sort(asc), t = Math.random() < .5 ? a[Math.floor(Math.random() * n)] : Math.floor(Math.random() * 61) - 30;
  const frozen = Object.freeze(a.slice()), tag = `${JSON.stringify(a)} t=${t}`;
  const lin = S.linear(frozen, t).result; ok(lin === a.indexOf(t), 'linear ' + tag);
  const b = S.binary(frozen, t).result; ok(b === -1 ? !a.includes(t) : a[b] === t, 'binary ' + tag);
  const d = a.slice().reverse(), oa = S.orderAgnostic(a, t).result, od = S.orderAgnostic(d, t).result;
  ok(oa === -1 ? !a.includes(t) : a[oa] === t, 'orderAgnostic asc ' + tag);
  ok(od === -1 ? !a.includes(t) : d[od] === t, 'orderAgnostic desc ' + tag);
  const c = S.ceiling(a, t).result, ce = a.find(x => x >= t);
  ok(ce === undefined ? c === -1 : a[c] === ce, 'ceiling ' + tag);
  const f = S.floor(a, t).result, fl = [...a].reverse().find(x => x <= t);
  ok(fl === undefined ? f === -1 : a[f] === fl, 'floor ' + tag);
  ok(JSON.stringify(S.firstLast(a, t).result) === JSON.stringify([a.indexOf(t), lastIdx(a, t)]), 'firstLast ' + tag);
  ok(S.count(a, t).result === a.filter(x => x === t).length, 'count ' + tag);
  const inf = S.infinite(a, t).result; ok(inf === -1 ? !a.includes(t) : a[inf] === t, 'infinite ' + tag);
  ok(JSON.stringify(a) === JSON.stringify(frozen), 'input not mutated');
}
// Mountain arrays (distinct values, interior peak)
for (let k = 0; k < 300; k++) {
  const n = 3 + Math.floor(Math.random() * 12), pool = [...new Set(rnd(n * 3, -50, 60))].sort(asc).slice(-n);
  if (pool.length < 3) continue;
  const top = pool.pop(), p = 1 + Math.floor(Math.random() * (pool.length - 1 || 1));
  const rest = pool.sort(() => Math.random() - .5), m = [...rest.slice(0, p).sort(asc), top, ...rest.slice(p).sort((x, y) => y - x)];
  if (!V.isMountain(m)) continue;
  ok(S.peak(m).result === m.indexOf(top), 'peak ' + m);
  const t = Math.random() < .6 ? m[Math.floor(Math.random() * m.length)] : 999;
  const r = S.mountainSearch(m, t).result; ok(r === m.indexOf(t), 'mountainSearch ' + m + ' t=' + t);
}
// Bubble sort
for (let k = 0; k < 200; k++) {
  const a = rnd(Math.floor(Math.random() * 16), -9, 9), r = B.bubble(a);
  ok(JSON.stringify(r.result) === JSON.stringify(a.slice().sort(asc)), 'bubble ' + a);
  ok(r.steps[r.steps.length - 1].done === true, 'bubble last step done');
}
ok(B.bubble([1, 2, 3, 4, 5]).steps.at(-1).cmp === 4, 'bubble best case n-1 comparisons');
ok(B.bubble([5, 4, 3, 2, 1]).steps.at(-1).swaps === 10, 'bubble worst case n(n-1)/2 swaps');
// Edge cases from the Java review
ok(S.infinite([5], 5).result === 0, 'infinite one element (Java crashed)');
ok(S.infinite([3, 5, 7], 999).result === -1, 'infinite target beyond max (Java looped forever)');
ok(S.infinite([3, 5, 7, 9, 10, 90, 100, 130, 140, 160, 170], 100).result === 6, 'infinite target 100 (Java returned 8)');
ok(S.ceiling([1, 3], 77).result === -1, 'ceiling above max returns -1');
ok(S.binary([7], 7).result === 0 && S.binary([7], 8).result === -1, 'one-element binary');
// Validation
ok(V.parseArray('').error && V.parseArray('1, a, 3').error && V.parseArray('1.5').error, 'bad arrays rejected');
ok(V.parseArray(' -3, 0 ,4,4 ').arr.join() === '-3,0,4,4', 'negatives, spaces and duplicates parse');
ok(V.parseTarget('x').error && V.parseTarget('-4').target === -4, 'target parsing');
ok(V.check('sorted', [3, 1]) && !V.check('sorted', [1, 1, 2]), 'sorted prerequisite');
ok(!V.check('sortedAny', [3, 2, 1]) && V.check('sortedAny', [1, 3, 2]), 'order-agnostic prerequisite');
ok(!V.check('mountain', [1, 3, 2]) && V.check('mountain', [1, 2, 3]) && V.check('mountain', [1, 2]), 'mountain prerequisite');
ok(catalog.every(c => c.run && c.time.avg && c.ex), 'catalog complete');
catalog.forEach(c => { const r = c.run(c.ex[0].slice(), c.ex[1]); ok(r.steps.length > 1 && r.steps.at(-1).done, 'catalog example runs: ' + c.id); });
// Player: next / prev / reset / pause / restart / run all
(async () => {
  const steps = S.binary([1, 2, 3, 4, 5, 6, 7], 7).steps, seen = [], p = new Player(steps, (s, i) => seen.push(i));
  p.next(); p.next(); ok(p.idx === 2, 'next'); p.prev(); ok(p.idx === 1, 'prev'); p.prev(); p.prev(); ok(p.idx === 0, 'prev clamps at 0');
  p.runAll(); ok(p.atEnd, 'run all'); p.next(); ok(p.idx === steps.length - 1, 'next clamps at end');
  p.reset(); ok(p.idx === 0 && !p.playing && JSON.stringify(p.step.arr) === '[1,2,3,4,5,6,7]', 'reset restores input');
  p.setSpeed(10); p.play(); ok(p.playing, 'play'); await new Promise(r => setTimeout(r, 25)); p.pause();
  const at = p.idx; ok(!p.playing && at > 0, 'pause'); await new Promise(r => setTimeout(r, 40)); ok(p.idx === at, 'pause really stops playback');
  p.play(); await new Promise(r => setTimeout(r, 150)); ok(p.atEnd && !p.playing, 'playback ends and stops');
  p.restart(); ok(p.playing && p.idx <= 1, 'restart'); p.pause();
  console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})();
