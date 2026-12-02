/* SEARCHLAB – reusable step player. Works on any array of step snapshots. */
(function (g) {
  'use strict';
  const SL = (g.SL = g.SL || {});
  class Player {
    constructor(steps, onChange) { this.steps = steps; this.idx = 0; this.speed = 600; this.timer = null; this.onChange = onChange || function () {}; }
    get step() { return this.steps[this.idx]; }
    get playing() { return this.timer !== null; }
    get atEnd() { return this.idx >= this.steps.length - 1; }
    _emit() { this.onChange(this.step, this.idx, this); }
    goto(i) { this.idx = Math.max(0, Math.min(this.steps.length - 1, i)); this._emit(); }
    next() { this.goto(this.idx + 1); }
    prev() { this.goto(this.idx - 1); }
    tick() { this.next(); if (this.atEnd) this.pause(); }
    play() {
      if (this.playing) return;
      if (this.atEnd) this.idx = 0;
      this.timer = setInterval(() => this.tick(), this.speed);
      this._emit();
    }
    pause() { if (this.timer !== null) { clearInterval(this.timer); this.timer = null; } this._emit(); }
    reset() { this.pause(); this.goto(0); }       // back to the untouched input, paused
    restart() { this.reset(); this.play(); }       // back to start and play again
    runAll() { this.pause(); this.goto(this.steps.length - 1); }
    setSpeed(ms) { this.speed = ms; if (this.playing) { clearInterval(this.timer); this.timer = setInterval(() => this.tick(), ms); } }
  }
  SL.Player = Player;
  if (typeof module !== 'undefined') module.exports = Player;
})(typeof window !== 'undefined' ? window : globalThis);
