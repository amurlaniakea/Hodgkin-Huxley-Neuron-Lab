/* SPDX-FileCopyrightText: 2026 Pedro Sordo Martínez <amurlaniakea@gmail.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later */
'use strict';
let chosen = null;
function angle() {
  if (chosen === null) return;
  const e = $('angle'), key = $('level').value + (chosen + 1);
  e.dataset.i18n = key; e.textContent = T[key][lang];
}
function neuron() {
  const [x, w, h] = ctx('cell'), mid = h / 2, f = cable.frames, v = f[Math.floor(frame / 2) % f.length];
  const col = u => { const a = Math.max(0, Math.min(1, (u + 75) / 110)); return `hsl(${210 - 170 * a} 85% ${38 + 25 * a}%)`; };
  const x0 = 100, len = w - x0 - 60;
  const line = (a, b, c, d, width, color) => { x.strokeStyle = color; x.lineWidth = width; x.lineCap = 'round'; x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke(); };
  for (const [dx, dy] of [[8, 25], [30, 8], [10, h - 40], [34, h - 18], [4, mid]]) line(58, mid, dx, dy, 4, col(v[0]));
  v.forEach((u, j) => line(x0 + j * len / v.length, mid, x0 + (j + 1) * len / v.length, mid, 14, col(u)));
  line(70, mid, x0, mid, 18, col(v[0]));
  for (const dy of [-40, -14, 14, 40]) {
    line(x0 + len, mid, w - 16, mid + dy, 3, col(v[v.length - 1]));
    x.fillStyle = col(v[v.length - 1]); x.beginPath(); x.arc(w - 16, mid + dy, 6, 0, 7); x.fill();
  }
  x.fillStyle = col(v[0]); x.beginPath(); x.arc(58, mid, 28, 0, 7); x.fill();
  x.fillStyle = css('--soft'); x.textAlign = 'center';
  for (let cm = 0; cm <= 5; cm++) x.fillText(cm + (cm === 5 ? ' cm' : ''), x0 + cm * len / 5, mid + 30);
  x.textAlign = 'left';
}
function states(p) {
  const [x, w, h] = ctx('states'), s = channelStates(p), avail = params();
  [['Na⁺', s.na, avail.na, '--na'], ['K⁺', s.k, avail.k, '--k']].forEach(([name, st, a, color], side) => {
    const left = side * w / 2 + 12, nOpen = Math.round(st.open * a * 100), nIn = Math.round((st.inact || 0) * a * 100), n = Math.round(a * 100);
    for (let i = 0; i < 100; i++) {
      const cx = left + (i % 20) * (w / 2 - 24) / 20 + 5, cy = 34 + Math.floor(i / 20) * 28;
      x.beginPath(); x.arc(cx, cy, 5, 0, 7);
      if (i >= n) { x.strokeStyle = css('--line'); x.lineWidth = 1; x.stroke(); continue; }
      x.fillStyle = css(i < nOpen ? color : i < nOpen + nIn ? '--lif' : '--lipid'); x.fill();
    }
    x.fillStyle = css('--ink');
    x.fillText(`${name}  ${T.open[lang]} ${nOpen}` + (st.inact === undefined ? '' : ` · ${T.inact[lang]} ${nIn}`) + ` · ${T.closed[lang]} ${n - nOpen - nIn}`, left, 16);
  });
}
function visual(p) {
  neuron(); states(p);
  if (typeof lab === 'function') lab();
  $('read').textContent = `t = ${p.t.toFixed(1)} ms · V = ${p.v.toFixed(1)} mV · I = ${p.I} · m = ${p.m.toFixed(2)} · h = ${p.h.toFixed(2)} · n = ${p.n.toFixed(2)} · Na⁺ = ${p.iNa.toFixed(0)} · K⁺ = ${p.iK.toFixed(0)} µA/cm²`;
}
for (const id of ['volt', 'gates', 'curr']) $(id).onpointermove = $(id).onpointerdown = e => {
  const time = Math.max(0, Math.min(50, (e.offsetX - 34) / ($(id).clientWidth - 40) * 50));
  const i = data.out.findIndex(q => q.t >= time);
  running = false; frame = i < 0 ? data.out.length - 1 : i; draw();
};
$('level').onchange = angle;
[...$('lessons').children].forEach((b, n) => b.addEventListener('click', () => { chosen = n; angle(); }));
setLang(L[lang]); status(); draw();
