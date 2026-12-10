// SPDX-FileCopyrightText: 2026 Pedro Sordo Martínez <amurlaniakea@gmail.com>
// SPDX-License-Identifier: AGPL-3.0-or-later
import { describe, it, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { loadApp } from './helpers/load-app.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const html = fs.readFileSync(path.resolve(here, '..', 'index.html'), 'utf8');
const LANGS = ['es', 'en', 'fr'];

describe('Contenido trilingüe e integridad de index.html', () => {
  let app;
  before(() => { app = loadApp(); });
  const read = (name) => vm.runInContext(name, app.ctx);

  it('I18N: ES, EN y FR tienen exactamente las mismas claves (anidadas incluidas)', () => {
    const flatten = (o, pre = '') => Object.entries(o).flatMap(([k, v]) =>
      v && typeof v === 'object' ? flatten(v, `${pre}${k}.`) : [`${pre}${k}`]);
    const I18N = read('I18N');
    const sets = LANGS.map((l) => new Set(flatten(I18N[l])));
    for (let i = 1; i < sets.length; i++) {
      assert.deepEqual([...sets[0]].filter((k) => !sets[i].has(k)), [], `faltan en ${LANGS[i]}`);
      assert.deepEqual([...sets[i]].filter((k) => !sets[0].has(k)), [], `sobran en ${LANGS[i]}`);
    }
  });

  it('ANATOMY_DATA y PATHOLOGY_DETAILS: todos los textos existen y no están vacíos en ES/EN/FR', () => {
    const check = (obj, label) => {
      for (const [id, item] of Object.entries(obj)) {
        const walk = (v, trail) => {
          if (v && typeof v === 'object' && LANGS.every((l) => l in v)) {
            for (const l of LANGS) assert.ok(String(v[l]).trim().length > 3, `${label}.${id}.${trail}.${l} vacío`);
          } else if (v && typeof v === 'object') {
            for (const [k, w] of Object.entries(v)) walk(w, `${trail}.${k}`);
          }
        };
        walk(item, '');
      }
    };
    check(read('ANATOMY_DATA'), 'ANATOMY_DATA');
    check(read('PATHOLOGY_DETAILS'), 'PATHOLOGY_DETAILS');
  });

  it('cada botón de patología tiene su ficha', () => {
    const details = read('PATHOLOGY_DETAILS');
    for (const m of html.matchAll(/data-path="([a-z]+)"/g)) assert.ok(details[m[1]], `sin ficha: ${m[1]}`);
  });

  it('cero dependencias remotas: ningún <script src>, <link href> ni recurso http(s) cargado', () => {
    assert.equal(/<script[^>]+\bsrc\s*=/i.test(html), false);
    assert.equal(/<link[^>]+\bhref\s*=\s*["']https?:/i.test(html.replace(/<link[^>]+rel=["']canonical["'][^>]*>/i, '')), false);
    assert.equal(/@import\s+url\(\s*["']?https?:/i.test(html), false);
    assert.equal(/\bsrc\s*=\s*["']https?:/i.test(html), false);
  });

  it('metadatos y accesibilidad básicos: lang, viewport, description, noscript, canvas con nombre', () => {
    assert.match(html, /<html[^>]+lang="es"/);
    assert.match(html, /name="viewport"/);
    assert.match(html, /name="description"/);
    assert.match(html, /<noscript>/);
    for (const m of html.matchAll(/<canvas\b[^>]*>/g)) assert.match(m[0], /aria-label(ledby)?=/, m[0]);
  });

  it('licencia y aviso educativo presentes (SPDX, copyright, descargo en los tres idiomas)', () => {
    assert.match(html, /SPDX-License-Identifier: AGPL-3\.0-or-later/);
    assert.match(html, /Pedro Sordo Martínez/);
    const I18N = read('I18N');
    for (const l of LANGS) assert.ok(I18N[l].footerDisclaimer?.length > 40, `descargo ausente en ${l}`);
    assert.match(html, /id="footer-disclaimer"/);
    assert.match(html, /rel="noopener me"/);
  });
});
