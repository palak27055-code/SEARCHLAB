/* SEARCHLAB – searching algorithms. Each run(arr, target) returns {steps, result, text}.
   The input array is never mutated; every step stores its own snapshot. */
(function (g) {
  'use strict';
  const SL = (g.SL = g.SL || {});

  // Recorder: collects immutable step snapshots plus running counters.
  function rec(arr) {
    const steps = [], st = { cmp: 0, swaps: 0 };
    const push = (msg, p) => steps.push(Object.assign({ arr: arr.slice(), msg, cmp: st.cmp, swaps: st.swaps }, p));
    push('Initial array. Press Next or Play.', {});
    return { steps, st, push };
  }
  function finish(r, result, text, found) {
    r.push(text, { done: true, found: found === undefined ? -1 : found });
    return { steps: r.steps, result, text };
  }

  // Shared binary-search loop (ports BinarySearch / OrderAgnostic / StartEnd).
  // dir = 1 ascending, -1 descending. mode: 'find' | 'first' | 'last'.
  function bs(r, arr, t, o) {
    o = o || {};
    let s = o.lo === undefined ? 0 : o.lo, e = o.hi === undefined ? arr.length - 1 : o.hi;
    const dir = o.dir || 1, mode = o.mode || 'find';
    let ans = -1;
    while (s <= e) {
      const m = s + ((e - s) >> 1), v = arr[m];
      r.st.cmp++;
      const at = { start: s, end: e, mid: m, hl: [m] };
      if (v === t) {
        ans = m;
        if (mode === 'find') { r.push(`arr[${m}] = ${v} equals ${t}. Found at index ${m}.`, at); return { ans, s, e }; }
        if (mode === 'first') { r.push(`arr[${m}] = ${v} matches. Save index ${m}, but an earlier duplicate may exist, so search the left half (end = mid − 1).`, at); e = m - 1; }
        else { r.push(`arr[${m}] = ${v} matches. Save index ${m}, but a later duplicate may exist, so search the right half (start = mid + 1).`, at); s = m + 1; }
      } else {
        const left = dir === 1 ? t < v : t > v; // which side can still contain the target
        const why = `${v} is ${v > t ? 'greater' : 'less'} than ${t}` + (dir === -1 ? ' (array is descending, so the direction flips)' : '');
        r.push(`arr[${m}]: ${why}. ` + (left ? 'Discard the right half (end = mid − 1).' : 'Discard the left half (start = mid + 1).'), at);
        if (left) e = m - 1; else s = m + 1;
      }
    }
    return { ans, s, e };
  }

  function linear(arr, t) {
    const r = rec(arr); let ans = -1;
    for (let i = 0; i < arr.length; i++) {
      r.st.cmp++;
      const hit = arr[i] === t;
      r.push(hit ? `arr[${i}] = ${t}. Found.` : `arr[${i}] = ${arr[i]} ≠ ${t}. Move to the next element.`, { hl: [i] });
      if (hit) { ans = i; break; }
    }
    return finish(r, ans, ans >= 0 ? `Found ${t} at index ${ans} after ${r.st.cmp} comparisons.` : `${t} is not in the array (${r.st.cmp} comparisons).`, ans);
  }
  function binary(arr, t) {
    const r = rec(arr), { ans } = bs(r, arr, t);
    return finish(r, ans, ans >= 0 ? `Found ${t} at index ${ans}.` : `Interval is empty, so ${t} is not present.`, ans);
  }
  function orderAgnostic(arr, t) {
    const r = rec(arr), asc = arr[0] < arr[arr.length - 1];
    r.push(`arr[0] = ${arr[0]} ${asc ? '<' : '≥'} arr[last] = ${arr[arr.length - 1]}, so the array is treated as ${asc ? 'ascending' : 'descending'}.`, { hl: [0, arr.length - 1] });
    const { ans } = bs(r, arr, t, { dir: asc ? 1 : -1 });
    return finish(r, ans, ans >= 0 ? `Found ${t} at index ${ans}.` : `${t} is not present.`, ans);
  }
  function ceiling(arr, t) {
    const r = rec(arr), { ans, s } = bs(r, arr, t);
    const idx = ans >= 0 ? ans : s < arr.length ? s : -1;
    return finish(r, idx, idx >= 0 ? `Ceiling of ${t} is ${arr[idx]} at index ${idx}` + (ans < 0 ? ' (the final value of start).' : ' (exact match).') : `${t} is larger than every element, so there is no ceiling.`, idx);
  }
  function floor(arr, t) {
    const r = rec(arr), { ans, e } = bs(r, arr, t);
    const idx = ans >= 0 ? ans : e;
    return finish(r, idx, idx >= 0 ? `Floor of ${t} is ${arr[idx]} at index ${idx}` + (ans < 0 ? ' (the final value of end).' : ' (exact match).') : `${t} is smaller than every element, so there is no floor.`, idx);
  }
  function firstLast(arr, t, wantCount) {
    const r = rec(arr);
    r.push('Pass 1: find the FIRST occurrence (keep searching left after a match).', {});
    const f = bs(r, arr, t, { mode: 'first' }).ans;
    r.push('Pass 2: find the LAST occurrence (keep searching right after a match).', {});
    const l = bs(r, arr, t, { mode: 'last' }).ans;
    if (wantCount) { const c = f < 0 ? 0 : l - f + 1; return finish(r, c, f < 0 ? `${t} is absent, so the count is 0.` : `count = last − first + 1 = ${l} − ${f} + 1 = ${c}.`, f); }
    return finish(r, [f, l], f < 0 ? `${t} is absent: [-1, -1].` : `First = ${f}, last = ${l}.`, f);
  }
  const count = (a, t) => firstLast(a, t, true);

  // Range doubling on a FINITE array that stands in for an "infinite" one (bounds-checked).
  function infinite(arr, t) {
    const r = rec(arr), n = arr.length;
    let s = 0, e = Math.min(1, n - 1);
    while (e < n - 1 && t > arr[e]) {
      r.st.cmp++;
      r.push(`${t} > arr[${e}] = ${arr[e]}, so the target is beyond this box. Double the range.`, { start: s, end: e, hl: [e] });
      const size = e - s + 1; s = e + 1; e = Math.min(e + size * 2, n - 1);
    }
    r.push(`Range [${s}, ${e}] may contain the target. Now run binary search inside it.`, { start: s, end: e });
    const { ans } = bs(r, arr, t, { lo: s, hi: e });
    return finish(r, ans, ans >= 0 ? `Found ${t} at index ${ans}.` : `${t} is not present.`, ans);
  }

  function peakCore(r, arr) {
    let s = 0, e = arr.length - 1;
    while (s < e) {
      const m = s + ((e - s) >> 1); r.st.cmp++;
      const at = { start: s, end: e, mid: m, hl: [m, m + 1] };
      if (arr[m] > arr[m + 1]) { r.push(`arr[${m}] = ${arr[m]} > arr[${m + 1}] = ${arr[m + 1]}: descending slope. Peak is at mid or to its left (end = mid).`, at); e = m; }
      else { r.push(`arr[${m}] = ${arr[m]} < arr[${m + 1}] = ${arr[m + 1]}: ascending slope. Peak is to the right (start = mid + 1).`, at); s = m + 1; }
    }
    return s;
  }
  function peak(arr) {
    const r = rec(arr), p = peakCore(r, arr);
    r.push(`start = end = ${p}`, { start: p, end: p, mid: p });
    return finish(r, p, `Peak is ${arr[p]} at index ${p}.`, p);
  }
  function mountainSearch(arr, t) {
    const r = rec(arr), p = peakCore(r, arr);
    r.push(`Peak found at index ${p}. Search the ascending part [0, ${p}] first.`, { start: 0, end: p, mid: p });
    let ans = bs(r, arr, t, { lo: 0, hi: p, dir: arr[0] < arr[p] ? 1 : -1 }).ans;
    if (ans < 0 && p + 1 < arr.length) {
      r.push(`Not in the ascending part. Search the descending part [${p + 1}, ${arr.length - 1}].`, { start: p + 1, end: arr.length - 1 });
      ans = bs(r, arr, t, { lo: p + 1, hi: arr.length - 1, dir: -1 }).ans;
    }
    return finish(r, ans, ans >= 0 ? `Found ${t} at index ${ans}.` : `${t} is not in the mountain array.`, ans);
  }

  SL.searching = { linear, binary, orderAgnostic, ceiling, floor, firstLast, count, infinite, peak, mountainSearch };
  if (typeof module !== 'undefined') module.exports = SL.searching;
})(typeof window !== 'undefined' ? window : globalThis);
