/* SEARCHLAB – UI layer. Reads steps from algorithm modules and renders them; contains no algorithm logic. */
(function () {
  'use strict';
  const { catalog, validate: V, Player, searching: S, sorting: B } = SL;
  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  let algo = null, player = null, filter = 'All', query = '';

  // ---------- landing + explorer ----------
  const cats = ['All', ...new Set(catalog.map(a => a.cat))];
  $('#facts').innerHTML = `<div><b>${catalog.length}</b><span>algorithms</span></div><div><b>${cats.length - 1}</b><span>categories: ${cats.slice(1).join(', ')}</span></div><div><b>${new Set(catalog.map(a => a.java.split(' ')[0])).size}</b><span>Java files mapped</span></div>`;
  $('#heroDemo').innerHTML = [2, 5, 8, 13, 21, 34, 55].map((v, i) => `<div class="cell ${i === 3 ? 'mid' : i < 3 ? 'out' : 'in'}"><span class="i">${i}</span><span class="v">${v}</span><span class="m">${i === 3 ? 'mid' : ''}</span></div>`).join('');
  $('#chips').innerHTML = cats.map(c => `<button class="chip${c === filter ? ' on' : ''}" data-c="${c}">${c}</button>`).join('');
  function renderList() {
    const items = catalog.filter(a => (filter === 'All' || a.cat === filter) && a.name.toLowerCase().includes(query));
    $('#list').innerHTML = items.map(a => `<button class="item${algo && algo.id === a.id ? ' on' : ''}" data-id="${a.id}"><b>${a.name}</b><small>${a.java}</small></button>`).join('') || '<p class="mut">No algorithm matches.</p>';
  }
  $('#chips').onclick = e => { if (e.target.dataset.c) { filter = e.target.dataset.c; document.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c.dataset.c === filter)); renderList(); } };
  $('#q').oninput = e => { query = e.target.value.trim().toLowerCase(); renderList(); };
  $('#list').onclick = e => { const b = e.target.closest('.item'); if (b) select(b.dataset.id); };

  function select(id) {
    algo = catalog.find(a => a.id === id);
    $('#work').hidden = false; $('#empty').hidden = true;
    $('#wTitle').textContent = algo.name; $('#wJava').textContent = algo.java;
    $('#tgtWrap').hidden = !algo.tgt;
    $('#learn').innerHTML = [['What it does', algo.what], ['When to use it', algo.use], ['Common mistakes', algo.mistakes], ['Edge cases', algo.edge], ['Related', algo.related]].map(([k, v]) => `<p><b>${k}:</b> ${esc(v)}</p>`).join('');
    $('#pseudo').textContent = algo.how;
    const t = algo.time;
    $('#theory').innerHTML = `<dt>Best</dt><dd>${t.best}</dd><dt>Average</dt><dd>${t.avg}</dd><dt>Worst</dt><dd>${t.worst}</dd><dt>Space</dt><dd>${t.space}</dd><dt>Needs</dt><dd>${{ none: 'nothing', sorted: 'ascending order', sortedAny: 'sorted (either way)', mountain: 'mountain shape' }[algo.needs]}</dd>`;
    renderList(); loadExample();
  }
  function loadExample() { $('#arrIn').value = algo.ex[0].join(', '); if (algo.tgt) $('#tgtIn').value = algo.ex[1]; load(); }

  // ---------- input ----------
  function randomArray(n) {
    const rnd = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1)), asc = (a, b) => a - b;
    if (algo.needs === 'mountain') {
      n = Math.max(3, n); const v = [...new Set(Array.from({ length: n * 4 }, () => rnd(-30, 99)))].sort(asc).slice(-n), top = v.pop();
      const p = 1 + Math.floor(Math.random() * Math.max(1, v.length - 1)), rest = v.sort(() => Math.random() - .5);
      return [...rest.slice(0, p).sort(asc), top, ...rest.slice(p).sort((x, y) => y - x)];
    }
    const a = Array.from({ length: n }, () => rnd(-20, 40));
    if (algo.needs === 'sorted') a.sort(asc); else if (algo.needs === 'sortedAny' && Math.random() < .5) a.sort(asc); else if (algo.needs === 'sortedAny') a.sort((x, y) => y - x);
    return a;
  }
  $('#rand').onclick = () => {
    const n = Math.min(40, Math.max(1, parseInt($('#sizeIn').value) || 12)), a = randomArray(n);
    $('#arrIn').value = a.join(', '); if (algo.tgt) $('#tgtIn').value = a[Math.floor(Math.random() * a.length)]; load();
  };
  $('#example').onclick = loadExample; $('#load').onclick = load;
  $('#arrIn').onkeydown = $('#tgtIn').onkeydown = e => { if (e.key === 'Enter') load(); };

  function load() {
    if (player) player.pause();
    const err = m => { $('#err').textContent = m; return false; };
    const pa = V.parseArray($('#arrIn').value); if (pa.error) return err(pa.error);
    let target; if (algo.tgt) { const pt = V.parseTarget($('#tgtIn').value); if (pt.error) return err(pt.error); target = pt.target; }
    const bad = V.check(algo.needs, pa.arr); if (bad) return err(bad);
    err('');
    const out = algo.run(pa.arr.slice(), target); // copy: the parsed input is never mutated
    player = new Player(out.steps, draw); player.setSpeed(speedMs()); player.goto(0);
  }

  // ---------- rendering ----------
  function draw(step, idx, p) {
    const last = p.steps.length - 1;
    $('#cells').innerHTML = step.arr.map((v, i) => {
      const c = ['cell'];
      if (step.start !== undefined) c.push(i >= step.start && i <= step.end ? 'in' : 'out');
      if (step.hl && step.hl.includes(i)) c.push('cur');
      if (step.mid === i) c.push('mid');
      if (step.sortedFrom !== undefined && i >= step.sortedFrom) c.push('sorted');
      if (step.done && step.found === i) c.push('found');
      const tags = [step.start === i ? 'S' : '', step.mid === i ? 'M' : '', step.end === i ? 'E' : ''].join('');
      return `<div class="${c.join(' ')}"><span class="i">${i}</span><span class="v">${v}</span><span class="m">${tags}</span></div>`;
    }).join('');
    $('#msg').textContent = step.msg;
    $('#obs').innerHTML = `<dt>Step</dt><dd>${idx} / ${last}</dd><dt>Comparisons</dt><dd>${step.cmp}</dd>` + (algo.cat === 'Sorting' ? `<dt>Swaps</dt><dd>${step.swaps}</dd>` : '') + `<dt>Array size</dt><dd>${step.arr.length}</dd><dt>Status</dt><dd>${step.done ? 'finished' : p.playing ? 'running' : 'paused'}</dd>`;
    $('#play').textContent = p.playing ? 'Pause' : 'Play';
    $('#prev').disabled = idx === 0; $('#next').disabled = idx === last;
  }
  const speedMs = () => 1100 - Number($('#speed').value) * 100;
  $('#play').onclick = () => player && (player.playing ? player.pause() : player.play());
  $('#next').onclick = () => player && (player.pause(), player.next());
  $('#prev').onclick = () => player && (player.pause(), player.prev());
  $('#reset').onclick = () => player && player.reset();
  $('#restart').onclick = () => player && player.restart();
  $('#all').onclick = () => player && player.runAll();
  $('#speed').oninput = () => player && player.setSpeed(speedMs());

  // ---------- comparison (real counts on identical copies) ----------
  function compare() {
    const n = 24, base = Array.from({ length: n }, () => Math.floor(Math.random() * 90) - 20).sort((a, b) => a - b);
    const present = base[Math.floor(Math.random() * n)], absent = 1000;
    const row = (name, f) => `<tr><td>${name}</td><td>${f(present).cmp}</td><td>${f(absent).cmp}</td></tr>`;
    const cmpOf = fn => t => fn(base.slice(), t).steps.at(-1);
    const shapes = { 'Random': base.slice().sort(() => Math.random() - .5), 'Already sorted': base.slice(), 'Reverse sorted': base.slice().reverse(), 'Many duplicates': base.map(v => v % 4) };
    $('#cmp').innerHTML = `<table><tr><th>Search on a sorted array of ${n}</th><th>Comparisons (target present: ${present})</th><th>Comparisons (target absent)</th></tr>${row('Linear Search', cmpOf(S.linear))}${row('Binary Search', cmpOf(S.binary))}</table>
    <table><tr><th>Bubble Sort, ${n} elements</th><th>Comparisons</th><th>Swaps</th></tr>${Object.entries(shapes).map(([k, a]) => { const s = B.bubble(a).steps.at(-1); return `<tr><td>${k}</td><td>${s.cmp}</td><td>${s.swaps}</td></tr>`; }).join('')}</table>
    <p class="note">Only Bubble Sort exists in your repo, so sorting is compared across input shapes rather than across algorithms. Add more sorts to Sorting/ and they can join this table.</p>`;
  }
  $('#cmpRun').onclick = compare; compare(); renderList();
})();
