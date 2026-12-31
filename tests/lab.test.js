/* SPDX-FileCopyrightText: 2026 Pedro Sordo Martínez <amurlaniakea@gmail.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later */
'use strict';
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs');
const { init, simulate, propagate } = require('../js/model.js');
const T = require('../js/i18n.js');
test('reposo estable', () => { assert.ok(Math.abs(simulate({ I: 0 }).out.at(-1).v + 65) < 0.5); assert.ok(init().h > 0.5); });
test('disparo repetitivo y todo o nada', () => {
  assert.ok(simulate({ I: 10 }).spikes >= 2);
  assert.strictEqual(simulate({ I: 1 }).spikes, 0);
});
test('sin Na+ (TTX) no hay impulso', () => assert.strictEqual(simulate({ na: 0 }).spikes, 0));
test('LIF bajo reobase no dispara', () => assert.strictEqual(simulate({ I: 2 }).lifSpikes, 0));
test('velocidad de conducción plausible', () => {
  const v = propagate().velocity; assert.ok(v > 10 && v < 15, `v=${v}`);
  assert.strictEqual(propagate({ na: 0 }).velocity, null);
});
test('tres idiomas completos y todas las claves existen', () => {
  for (const [k, v] of Object.entries(T)) assert.ok(v.length === 3 && v.every(Boolean), k);
  for (const m of fs.readFileSync('index.html', 'utf8').matchAll(/data-i18n="(\w+)"/g)) assert.ok(T[m[1]], m[1]);
});
test('SPDX y autoría', () => {
  for (const f of ['index.html', 'css/styles.css', 'js/model.js', 'js/i18n.js', 'js/app.js', 'js/aula.js', 'js/visual.js', 'js/lab.js', 'js/quiz.js']) {
    const s = fs.readFileSync(f, 'utf8');
    assert.match(s, /SPDX-License-Identifier: AGPL-3\.0-or-later/); assert.match(s, /Pedro Sordo Martínez/);
  }
});
test('los experimentos guiados hacen lo que explican', () => {
  const { PRESETS } = require('../js/model.js');
  const r = PRESETS.map(p => simulate({ ...p, na: p.na / 100, k: p.k / 100 }));
  assert.deepStrictEqual([0, 1, 2, 4].map(i => r[i].spikes), [0, 0, 1, 0]);
  assert.ok(r[3].spikes >= 2);
  const width = x => x.out.filter(q => q.v > -20).length;
  assert.ok(width(r[5]) > width(r[2]));
});
test('los estados de canal suman 1', () => {
  const { channelStates } = require('../js/model.js');
  for (const q of simulate({ I: 10 }).out) {
    const { na, k } = channelStates(q);
    for (const s of [na, k]) {
      assert.ok(Math.abs(Object.values(s).reduce((a, b) => a + b) - 1) < 1e-9);
      assert.ok(Object.values(s).every(f => f >= -1e-9 && f <= 1 + 1e-9));
    }
  }
});
test('temperatura: ~18,8 m/s a 18,5 °C (cálculo de 1952)', () => {
  const v = propagate({ temp: 18.5 }).velocity; assert.ok(v > 17 && v < 20.5, `v=${v}`);
});
test('pinza de voltaje: Na+ transitorio, K+ sostenido, Na+ nulo en ENa', () => {
  const { clamp } = require('../js/model.js'), c = clamp({ vc: 0 });
  const peak = Math.min(...c.map(q => q.na)), end = c[1190];
  assert.ok(peak < -500 && end.na > peak / 10 && end.k > 500);
  assert.ok(clamp({ vc: 50 }).slice(250, 1100).every(q => Math.abs(q.na) < 1e-6));
});
test('periodo refractario', () => {
  const { twoPulse } = require('../js/model.js');
  assert.strictEqual(twoPulse({ gap: 4 }).spikes, 1); assert.strictEqual(twoPulse({ gap: 20 }).spikes, 2);
});
test('cuestionario: cada pregunta tiene tres opciones y una respuesta válida', () => {
  const list = fs.readFileSync('js/quiz.js', 'utf8').match(/ANSWERS = \[([^\]]+)\]/)[1].split(',').map(Number);
  list.forEach((good, i) => { assert.ok(good >= 0 && good < 3); for (const k of [`z${i}`, `z${i}o0`, `z${i}o1`, `z${i}o2`]) assert.ok(T[k], k); });
});
