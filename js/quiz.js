/* SPDX-FileCopyrightText: 2026 Pedro Sordo Martínez <amurlaniakea@gmail.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later */
'use strict';
const ANSWERS = [0, 1, 2, 1, 0, 2];
function tagged(el, key) { el.dataset.i18n = key; el.textContent = T[key][lang]; return el; }
ANSWERS.forEach((good, i) => {
  const box = document.createElement('fieldset'), msg = document.createElement('p');
  msg.setAttribute('aria-live', 'polite');
  box.append(tagged(document.createElement('legend'), 'z' + i));
  for (let j = 0; j < 3; j++) {
    const b = tagged(document.createElement('button'), `z${i}o${j}`);
    b.onclick = () => { tagged(msg, j === good ? 'ok' : 'no'); box.className = j === good ? 'right' : 'wrong'; };
    box.append(b);
  }
  box.append(msg); $('quizbox').append(box);
});
