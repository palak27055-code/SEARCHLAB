/* SEARCHLAB – input parsing and prerequisite checks. */
(function (g) {
  'use strict';
  const SL = (g.SL = g.SL || {});
  const INT = /^[+-]?\d{1,9}$/;
  function parseArray(text) {
    const parts = String(text).split(/[,\s]+/).filter(Boolean);
    if (!parts.length) return { error: 'The array is empty. Enter integers separated by commas, e.g. 4, 8, 15, 16.' };
    const bad = parts.find(p => !INT.test(p));
    if (bad !== undefined) return { error: `"${bad}" is not a whole number. Use integers only, separated by commas.` };
    if (parts.length > 40) return { error: 'Use at most 40 elements so the visualization stays readable.' };
    return { arr: parts.map(Number) };
  }
  function parseTarget(text) {
    const s = String(text).trim();
    return INT.test(s) ? { target: Number(s) } : { error: 'Target must be a whole number, e.g. 23 or -4.' };
  }
  const nonDec = a => a.every((v, i) => i === 0 || a[i - 1] <= v);
  const nonInc = a => a.every((v, i) => i === 0 || a[i - 1] >= v);
  function isMountain(a) {
    if (a.length < 3) return false;
    let i = 0;
    while (i + 1 < a.length && a[i] < a[i + 1]) i++;
    if (i === 0 || i === a.length - 1) return false;
    while (i + 1 < a.length && a[i] > a[i + 1]) i++;
    return i === a.length - 1;
  }
  // needs: 'none' | 'sorted' | 'sortedAny' | 'mountain'. Returns '' when valid.
  function check(needs, arr) {
    if (needs === 'sorted' && !nonDec(arr)) return 'This algorithm needs an array sorted in ascending order (duplicates allowed). Sort it first or use "Random".';
    if (needs === 'sortedAny' && !nonDec(arr) && !nonInc(arr)) return 'Order-agnostic search needs a fully ascending or fully descending array.';
    if (needs === 'mountain' && !isMountain(arr)) return 'A mountain array has at least 3 elements, strictly increases to a peak, then strictly decreases (e.g. 1, 3, 5, 4, 2).';
    return '';
  }
  SL.validate = { parseArray, parseTarget, check, isMountain };
  if (typeof module !== 'undefined') module.exports = SL.validate;
})(typeof window !== 'undefined' ? window : globalThis);
