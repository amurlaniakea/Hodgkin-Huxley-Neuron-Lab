/* SPDX-FileCopyrightText: 2026 Pedro Sordo Martínez <amurlaniakea@gmail.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later */
'use strict';
const P = { C: 1, gNa: 120, gK: 36, gL: 0.3, ENa: 50, EK: -77, EL: -54.387, rest: -65 };
// x/(1-e^(-x/y)) with its limit at x=0
const vtrap = (x, y) => Math.abs(x / y) < 1e-6 ? y + x / 2 : x / (1 - Math.exp(-x / y));
function rates(v) {
  return {
    am: 0.1 * vtrap(v + 40, 10), bm: 4 * Math.exp(-(v + 65) / 18),
    ah: 0.07 * Math.exp(-(v + 65) / 20), bh: 1 / (1 + Math.exp(-(v + 35) / 10)),
    an: 0.01 * vtrap(v + 55, 10), bn: 0.125 * Math.exp(-(v + 65) / 80)
  };
}
function init() {
  const r = rates(P.rest);
  return { v: P.rest, m: r.am / (r.am + r.bm), h: r.ah / (r.ah + r.bh), n: r.an / (r.an + r.bn) };
}
// One Euler step; k = fraction of channels available (TTX lowers na, TEA lowers k)
function step(s, I, dt, k = { na: 1, k: 1 }) {
  const r = rates(s.v);
  const gNa = P.gNa * k.na * s.m ** 3 * s.h, gK = P.gK * k.k * s.n ** 4;
  const ion = gNa * (s.v - P.ENa) + gK * (s.v - P.EK) + P.gL * (s.v - P.EL);
  s.v += dt * (I - ion) / P.C;
  dt *= k.phi ?? 1; // Q10 speeds up the gates, not the capacitor
  s.m += dt * (r.am * (1 - s.m) - r.bm * s.m);
  s.h += dt * (r.ah * (1 - s.h) - r.bh * s.h);
  s.n += dt * (r.an * (1 - s.n) - r.bn * s.n);
  return s;
}
const phi = temp => 3 ** ((temp - 6.3) / 10);
// Single compartment HH next to a leaky integrate-and-fire neuron, same stimulus
function simulate({ I = 10, dur = 30, total = 50, na = 1, k = 1, temp = 6.3, dt = 0.01 } = {}) {
  const s = init(), out = [], lif = { v: -65, ref: 0 };
  let spikes = 0, lifSpikes = 0, above = false;
  const every = Math.round(0.1 / dt);
  for (let i = 0; i <= Math.round(total / dt); i++) {
    const t = i * dt, Iin = t >= 5 && t < 5 + dur ? I : 0;
    step(s, Iin, dt, { na, k, phi: phi(temp) });
    if (s.v > 0 && !above) { spikes++; above = true; } else if (s.v < -30) above = false;
    let fired = false;
    if (lif.ref > 0) lif.ref -= dt;
    else {
      lif.v += dt * (Iin - P.gL * (lif.v + 65)) / P.C;
      if (lif.v >= -55) { fired = true; lifSpikes++; lif.v = -70; lif.ref = 2; }
    }
    if (i % every === 0 || fired) out.push({ t, I: Iin, v: s.v, m: s.m, h: s.h, n: s.n, lif: fired ? 30 : lif.v });
  }
  return { out, spikes, lifSpikes };
}
// Cable equation along a squid axon (radius 238 µm, Ri 35.4 Ω·cm, 6.3 °C)
function propagate({ na = 1, k = 1, N = 100, dx = 0.05, I = 10, dur = 0.5, temp = 6.3, total = 20, dt = 0.002 } = {}) {
  const D = 1000 * 0.0238 / (2 * 35.4), cells = Array.from({ length: N }, init);
  const frames = [], arrival = Array(N).fill(null), every = Math.round(0.05 / dt);
  for (let i = 0; i <= Math.round(total / dt); i++) {
    const v = cells.map(c => c.v), t = i * dt;
    for (let j = 0; j < N; j++) {
      const axial = D * ((v[j - 1] ?? v[j]) - 2 * v[j] + (v[j + 1] ?? v[j])) / (dx * dx);
      step(cells[j], axial + (j < 5 && t < dur ? I * 20 : 0), dt, { na, k, phi: phi(temp) });
      if (arrival[j] === null && cells[j].v > 0) arrival[j] = t;
    }
    if (i % every === 0) frames.push(cells.map(c => c.v));
  }
  const a = arrival[30], b = arrival[70];
  return { frames, velocity: a !== null && b !== null ? 40 * dx / (b - a) * 10 : null }; // m/s
}
// Voltage clamp: V is imposed, only the gates evolve
function clamp({ vc = 0, na = 1, k = 1, temp = 6.3, dt = 0.01 } = {}) {
  const s = init(), out = [];
  for (let i = 0; i <= 1500; i++) {
    const t = i * dt, v = t >= 2 && t < 12 ? vc : P.rest, r = rates(v), f = dt * phi(temp);
    s.m += f * (r.am * (1 - s.m) - r.bm * s.m);
    s.h += f * (r.ah * (1 - s.h) - r.bh * s.h);
    s.n += f * (r.an * (1 - s.n) - r.bn * s.n);
    out.push({ t, v, na: P.gNa * na * s.m ** 3 * s.h * (v - P.ENa), k: P.gK * k * s.n ** 4 * (v - P.EK) });
  }
  return out;
}
// Two 1 ms pulses separated by gap ms
function twoPulse({ gap = 10, I = 15, na = 1, k = 1, temp = 6.3, dt = 0.01 } = {}) {
  const s = init(), out = [];
  let spikes = 0, above = false;
  for (let i = 0; i <= 4000; i++) {
    const t = i * dt, on = (t >= 2 && t < 3) || (t >= 2 + gap && t < 3 + gap);
    step(s, on ? I : 0, dt, { na, k, phi: phi(temp) });
    if (s.v > 0 && !above) { spikes++; above = true; } else if (s.v < -30) above = false;
    out.push({ t, v: s.v });
  }
  return { out, spikes };
}
// Fraction of channels in each state
const channelStates = s => {
  const open = s.m ** 3 * s.h;
  return { na: { open, inact: 1 - s.h, closed: s.h - open }, k: { open: s.n ** 4, closed: 1 - s.n ** 4 } };
};
// Guided-class experiments
const PRESETS = [[0,30,100,100],[2,45,100,100],[10,1,100,100],[10,45,100,100],[10,30,15,100],[10,1,100,20]]
  .map(([I, dur, na, k]) => ({ I, dur, na, k }));
if (typeof module !== 'undefined') module.exports = { clamp, twoPulse, channelStates, PRESETS, P, rates, init, step, simulate, propagate };
