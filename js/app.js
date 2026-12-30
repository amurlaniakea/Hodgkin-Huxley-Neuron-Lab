/* SPDX-FileCopyrightText: 2026 Pedro Sordo Martínez <amurlaniakea@gmail.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later */
'use strict';
const $ = id => document.getElementById(id);
const L = ['es', 'en', 'fr'];
let lang = 0, data, cable, frame = 0, running = !matchMedia('(prefers-reduced-motion: reduce)').matches;
const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const params = () => ({ I: +$('I').value, dur: +$('dur').value, na: $('na').value / 100, k: $('k').value / 100, temp: +$('temp').value });
function ctx(id) {
  const c = $(id), r = devicePixelRatio || 1, w = c.clientWidth, h = c.clientHeight, x = c.getContext('2d');
  c.width = w * r; c.height = h * r; x.scale(r, r); x.font = '12px system-ui';
  return [x, w, h];
}
function plot(id, lines, lo, hi, cursor) {
  const [x, w, h] = ctx(id), X = t => 34 + t / 50 * (w - 40), Y = v => h - 18 - (v - lo) / (hi - lo) * (h - 28);
  x.strokeStyle = css('--line'); x.fillStyle = css('--soft');
  for (let i = 0; i <= 4; i++) {
    const v = lo + (hi - lo) * i / 4;
    x.beginPath(); x.moveTo(34, Y(v)); x.lineTo(w, Y(v)); x.stroke(); x.fillText(+v.toFixed(2), 2, Y(v) + 4);
    x.fillText(i * 12.5 + (i === 4 ? '' : ' ms'), X(i * 12.5) - (i === 4 ? 14 : 0), h - 3);
  }
  for (const [key, color] of lines) {
    x.strokeStyle = css(color); x.lineWidth = 2; x.beginPath();
    data.out.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](X(p.t), Y(p[key]))); x.stroke();
  }
  x.fillText({ volt: 'V (mV)', gates: 'm, h, n (0–1)', curr: 'I (µA/cm²)' }[id], 40, 12);
  x.strokeStyle = css('--ink'); x.lineWidth = 1; x.beginPath(); x.moveTo(X(cursor), 0); x.lineTo(X(cursor), h - 18); x.stroke();
}
function membrane(p) {
  const [x, w, h] = ctx('memb'), top = h * .36, bot = h * .64;
  x.fillStyle = css('--lipid'); x.fillRect(0, top, w, bot - top);
  x.fillStyle = css('--soft'); x.fillText(T.out[lang], 8, 16); x.fillText(T.ins[lang], 8, h - 8);
  x.textAlign = 'right'; x.fillStyle = css('--ink'); x.font = '22px Georgia'; x.fillText(p.v.toFixed(0) + ' mV', w - 8, h - 10); x.font = '13px system-ui';
  const chans = [['Na⁺', '--na', p.m ** 3 * p.h * params().na, -1], ['K⁺', '--k', p.n ** 4 * params().k, 1]];
  for (let i = 0; i < 6; i++) {
    const [name, color, open, dir] = chans[i % 2], cx = w * (i + .5) / 6;
    const gap = 3 + Math.min(1, open * 2.5) * 14, flow = Math.min(1, open * 2.5);
    x.fillStyle = css(color); x.fillRect(cx - gap / 2 - 10, top - 6, 10, bot - top + 12); x.fillRect(cx + gap / 2, top - 6, 10, bot - top + 12);
    x.textAlign = 'center'; x.fillText(name, cx, dir < 0 ? top - 14 : bot + 22);
    for (let j = 0; j < 4; j++) {
      let u = (frame / 40 + j / 4) % 1; if (j / 4 > flow || flow < .04) u = j / 14;
      const y = dir < 0 ? h * .08 + u * h * .8 : h * .92 - u * h * .8;
      x.beginPath(); x.arc(cx + (j % 2 ? 2 : -2), y, 3.5, 0, 7); x.fill();
    }
  }
  x.textAlign = 'left';
}
function axon() {
  const [x, w, h] = ctx('axon'), f = cable.frames, i = Math.floor(frame / 2) % f.length, v = f[i];
  v.forEach((u, j) => {
    const a = Math.max(0, Math.min(1, (u + 75) / 110));
    x.fillStyle = `hsl(${220 - 180 * a} 80% ${28 + 34 * a}%)`; x.fillRect(j * w / v.length, h - 36, w / v.length + 1, 30);
  });
  x.strokeStyle = css('--volt'); x.lineWidth = 2; x.beginPath();
  v.forEach((u, j) => x[j ? 'lineTo' : 'moveTo'](j * w / (v.length - 1), (h - 48) * (1 - (u + 90) / 140))); x.stroke();
  x.fillStyle = css('--soft'); x.fillText((i * .05).toFixed(2) + ' ms', 6, 14);
}
function draw() {
  const i = frame % data.out.length, p = data.out[i];
  membrane(p); axon();
  plot('volt', [['v', '--volt'], ['lif', '--lif']], $('zoom').checked ? -80 : -90, $('zoom').checked ? -40 : 60, p.t);
  plot('gates', [['m', '--na'], ['h', '--lif'], ['n', '--k']], 0, 1, p.t);
  if (typeof aula === 'function') aula(p, i);
}
function status() {
  $('count').textContent = `${T.spikes[lang]}: HH ${data.spikes} · LIF ${data.lifSpikes}`;
  $('vel').textContent = cable.velocity ? `${T.vel[lang]}: ${cable.velocity.toFixed(1)} m/s` : T.noprop[lang];
  for (const id of ['I', 'dur', 'na', 'k', 'temp']) $('o' + id).textContent = $(id).value + (id === 'na' || id === 'k' ? ' %' : '');
}
function update(channels) {
  data = simulate(params()); if (channels) cable = propagate(params()); frame = 0; status(); draw();
}
function setLang(code) {
  lang = Math.max(0, L.indexOf(code)); document.documentElement.lang = L[lang];
  document.querySelectorAll('[data-i18n]').forEach(e => e.textContent = T[e.dataset.i18n][lang]);
  $('lang').value = L[lang]; document.title = T.title[lang];
}
setLang(navigator.language.slice(0, 2)); update(true);
$('lang').onchange = e => { setLang(e.target.value); status(); draw(); };
$('theme').onclick = () => { const d = document.documentElement; d.dataset.theme = d.dataset.theme === 'light' ? 'dark' : 'light'; draw(); };
$('play').onclick = () => { running = !running; };
for (const id of ['I', 'dur', 'na', 'k', 'temp']) $(id).oninput = () => update(false);
for (const id of ['I', 'dur', 'na', 'k', 'temp']) $(id).onchange = () => update(true);
addEventListener('resize', draw);
let last = 0;
requestAnimationFrame(function loop(now) {
  if (running && now - last > +$('speed').value) { frame++; last = now; draw(); }
  requestAnimationFrame(loop);
});
