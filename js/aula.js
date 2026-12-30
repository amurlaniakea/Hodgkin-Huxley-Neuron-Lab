/* SPDX-FileCopyrightText: 2026 Pedro Sordo Martínez <amurlaniakea@gmail.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later */
'use strict';
let curve;
function aula(p, i) {
  const s = params();
  for (const q of data.out) {
    q.iNa = P.gNa * s.na * q.m ** 3 * q.h * (q.v - P.ENa);
    q.iK = P.gK * s.k * q.n ** 4 * (q.v - P.EK);
    q.iL = P.gL * (q.v - P.EL);
  }
  const peak = Math.ceil(Math.max(50, ...data.out.map(q => Math.max(Math.abs(q.iNa), Math.abs(q.iK)))) / 100) * 100;
  plot('curr', [['iNa', '--na'], ['iK', '--k'], ['iL', '--soft']], -peak, peak, p.t);
  const dv = p.v - data.out[Math.max(0, i - 2)].v;
  const key = dv > 1 ? 'up' : dv < -1 && p.v > -65 ? 'down' : p.v < -68 ? 'under' : 'rest';
  $('phase').dataset.i18n = key; $('phase').textContent = T[key][lang];
  $('scrub').max = data.out.length - 1; $('scrub').value = i;
  fiPlot(s);
  if (typeof visual === 'function') visual(p);
}
function fiPlot(s) {
  const id = s.na + '/' + s.k + '/' + s.temp;
  if (!curve || curve.id !== id) {
    curve = { id, pts: Array.from({ length: 21 }, (_, j) => {
      const r = simulate({ I: j * 2, dur: 200, total: 205, na: s.na, k: s.k, temp: s.temp });
      return [j * 2, r.spikes * 5, r.lifSpikes * 5];
    }) };
  }
  const [x, w, h] = ctx('fi'), max = Math.max(50, ...curve.pts.flatMap(q => q.slice(1, $('onlyhh').checked ? 2 : 3)));
  const X = I => 36 + I / 40 * (w - 46), Y = f => h - 20 - f / max * (h - 34);
  x.fillStyle = css('--soft');
  for (const I of [0, 10, 20, 30]) x.fillText(I, X(I), h - 5);
  x.fillText('µA/cm²', w - 48, h - 5); x.fillText(max + ' Hz', 2, 12); x.fillText('0', 20, h - 20);
  ($('onlyhh').checked ? [[1, '--volt']] : [[1, '--volt'], [2, '--lif']]).forEach(([col, color]) => {
    x.strokeStyle = css(color); x.lineWidth = 2; x.beginPath();
    curve.pts.forEach((q, j) => x[j ? 'lineTo' : 'moveTo'](X(q[0]), Y(q[col]))); x.stroke();
  });
  x.strokeStyle = css('--ink'); x.lineWidth = 1; x.beginPath(); x.moveTo(X(s.I), 10); x.lineTo(X(s.I), h - 20); x.stroke();
}
function lesson(n) {
  for (const [key, val] of Object.entries(PRESETS[n])) $(key).value = val;
  [...$('lessons').children].forEach((b, j) => b.setAttribute('aria-pressed', j === n));
  $('story').dataset.i18n = 'l' + (n + 1); $('story').textContent = T['l' + (n + 1)][lang];
  $('temp').value = 6.3; running = true; update(true);
}
PRESETS.forEach((_, n) => {
  const b = document.createElement('button');
  b.dataset.i18n = `l${n + 1}t`; b.textContent = T[b.dataset.i18n][lang]; b.onclick = () => lesson(n);
  $('lessons').append(b);
});
$('scrub').oninput = e => { running = false; frame = +e.target.value; draw(); };
$('csv').onclick = () => {
  const cols = ['t', 'I', 'v', 'm', 'h', 'n', 'iNa', 'iK', 'iL', 'lif'];
  const text = [cols.join(','), ...data.out.map(q => cols.map(c => q[c].toFixed(4)).join(','))].join('\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv' })); a.download = 'hodgkin-huxley.csv'; a.click();
};
draw();
