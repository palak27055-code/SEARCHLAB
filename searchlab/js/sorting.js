/* SEARCHLAB – sorting. Only Bubble Sort exists in the original Java repo, so only it is implemented. */
(function (g) {
  'use strict';
  const SL = (g.SL = g.SL || {});
  function bubble(input) {
    const arr = input.slice(), n = arr.length, steps = [];
    let cmp = 0, swaps = 0;
    const push = (msg, p) => steps.push(Object.assign({ arr: arr.slice(), msg, cmp, swaps }, p));
    push('Initial array. Each pass bubbles the largest remaining value to the end.', {});
    for (let i = 0; i < n; i++) {
      let swapped = false;
      for (let j = 1; j < n - i; j++) {
        cmp++;
        if (arr[j] < arr[j - 1]) {
          const t = arr[j]; arr[j] = arr[j - 1]; arr[j - 1] = t; swaps++; swapped = true;
          push(`arr[${j}] < arr[${j - 1}]: swap them.`, { hl: [j - 1, j], sortedFrom: n - i });
        } else push(`arr[${j - 1}] ≤ arr[${j}]: already in order, no swap.`, { hl: [j - 1, j], sortedFrom: n - i });
      }
      if (!swapped) { push(`Pass ${i + 1} made no swaps, so the array is sorted. Stop early.`, { sortedFrom: 0 }); break; }
      push(`Pass ${i + 1} done: index ${n - i - 1} is in its final place.`, { sortedFrom: n - i - 1 });
    }
    const last = steps[steps.length - 1];
    last.done = true; last.sortedFrom = 0;
    return { steps, result: arr, text: `Sorted with ${cmp} comparisons and ${swaps} swaps.` };
  }
  SL.sorting = { bubble };
  if (typeof module !== 'undefined') module.exports = SL.sorting;
})(typeof window !== 'undefined' ? window : globalThis);
