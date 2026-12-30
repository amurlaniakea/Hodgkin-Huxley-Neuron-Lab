/* SPDX-FileCopyrightText: 2026 Pedro Sordo Martínez <amurlaniakea@gmail.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later */
'use strict';
let cache = {};
function chart(id, series, xmax, lo, hi, unit) {
  const [x, w, h] = ctx(id), X = t => 40 + t / xmax * (w - 48), Y = v => h - 20 - (v - lo) / (hi - lo) * (h - 38);
  x.fillStyle = css('--soft'); x.strokeStyle = css('--line');
  for (let i = 0; i <= 4; i++) {
    const v = lo + (hi - lo) * i / 4;
    x.beginPath(); x.moveTo(40, Y(v)); x.lineTo(w, Y(v)); x.stroke();
    x.fillText(Math.round(v), 4, Y(v) + 4); x.fillText(Math.round(xmax * i / 4), X(xmax * i / 4) - (i === 4 ? 14 : 4), h - 5);
  }
  x.fillText(unit, 44, 12); x.fillText('t (ms)', w - 42, 12);
  for (const [pts, key, color] of series) {
    x.strokeStyle = css(color); x.lineWidth = 2; x.beginPath();
    pts.forEach((q, i) => x[i ? 'lineTo' : 'moveTo'](X(q.t), Y(q[key]))); x.stroke();
  }
}
function lab() {
  const s = params(), vc = +$('vcv').value, gap = +$('gap').value, id = [s.na, s.k, s.temp, vc, gap].join();
  if (cache.id !== id) cache = { id, c: clamp({ ...s, vc }), p: twoPulse({ na: s.na, k: s.k, temp: s.temp, gap }) };
  const peak = Math.ceil(Math.max(100, ...cache.c.map(q => Math.max(Math.abs(q.na), Math.abs(q.k)))) / 100) * 100;
  chart('clamp', [[cache.c, 'na', '--na'], [cache.c, 'k', '--k']], 15, -peak, peak, 'I (µA/cm²): Na⁺, K⁺');
  chart('pulse', [[cache.p.out, 'v', '--volt']], 40, -90, 60, 'V (mV)');
  $('ovc').textContent = vc; $('ogap').textContent = gap;
  $('pcount').textContent = `${T.spikes[lang]}: ${cache.p.spikes} / 2`;
  $('quiet').hidden = s.I !== 0;
}
for (const id of ['vcv', 'gap', 'zoom', 'onlyhh']) $(id).oninput = () => draw();
status(); draw();
