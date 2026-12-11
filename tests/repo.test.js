// SPDX-FileCopyrightText: 2026 Pedro Sordo Martínez <amurlaniakea@gmail.com>
// SPDX-License-Identifier: AGPL-3.0-or-later
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');

describe('Metadatos del repositorio', () => {
  it('CITATION.cff, README (insignia y BibTeX) usan el mismo DOI', () => {
    const doi = read('CITATION.cff').match(/^doi:\s*(10\.5281\/zenodo\.\d+)\s*$/m)?.[1];
    assert.ok(doi, 'CITATION.cff sin doi');
    const readme = read('README.md');
    assert.ok(readme.includes(`https://doi.org/${doi}`), 'README sin enlace al DOI');
    assert.ok(readme.includes(`doi     = {${doi}}`), 'BibTeX con otro DOI');
  });

  it('la versión de CITATION.cff coincide con la del BibTeX del README', () => {
    const v = read('CITATION.cff').match(/^version:\s*(\S+)/m)?.[1];
    assert.ok(v);
    assert.ok(read('README.md').includes(`version = {${v}}`));
  });

  it('autor con tilde en UTF-8 y licencia AGPL-3.0-or-later en CITATION.cff', () => {
    const c = read('CITATION.cff');
    assert.match(c, /family-names: "Sordo Martínez"/);
    assert.match(c, /license: AGPL-3\.0-or-later/);
  });

  it('docs/FUENTES.md: estado de revisión declarado y toda referencia [Rn] usada está definida', () => {
    const f = read('docs/FUENTES.md');
    assert.match(f, /pendiente de revisión por un profesional sanitario/);
    const defined = new Set([...f.matchAll(/^- \*\*\[(R\d+)\]\*\*/gm)].map((m) => m[1]));
    const used = new Set([...f.matchAll(/\[(R\d+)\]/g)].map((m) => m[1]));
    assert.ok(defined.size >= 8, 'faltan referencias');
    for (const id of used) assert.ok(defined.has(id), `${id} se usa pero no está definida`);
    for (const id of defined) assert.ok(used.size && [...f.matchAll(new RegExp(`\\[${id}\\]`, 'g'))].length >= 2, `${id} está definida pero no se usa`);
    assert.match(f, /10\.1109\/TVCG\.2009\.113/);
  });

  it('el README y la aplicación enlazan a docs/FUENTES.md', () => {
    assert.ok(read('README.md').includes('docs/FUENTES.md'));
    assert.ok(read('index.html').includes('docs/FUENTES.md'));
  });
});
