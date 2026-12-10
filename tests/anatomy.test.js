// SPDX-FileCopyrightText: 2026 Pedro Sordo Martínez <amurlaniakea@gmail.com>
// SPDX-License-Identifier: AGPL-3.0-or-later
import { describe, it, before } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { loadApp } from './helpers/load-app.js';

describe('Anatomía: geometría del globo ocular (buildEyeGeometry)', () => {
  let app;
  before(() => { app = loadApp(); });
  const geom = (L = 24) => app.call('buildEyeGeometry', L);
  const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: ${a} vs ${b} (±${tol})`);

  it('ojo estándar: longitud axial 24 mm, limbo ≈ 11.7 mm, globo de ≈ 23 mm de diámetro', () => {
    const g = geom(24);
    near(g.axialLength, 24, 1e-9, 'longitud axial');
    near(2 * g.a, 11.7, 0.05, 'diámetro limbal');
    assert.ok(2 * g.Rg > 22.5 && 2 * g.Rg < 24.0, `diámetro del globo ${2 * g.Rg}`);
  });

  it('la esfera escleral pasa por el polo posterior y por el limbo (continuidad córnea-esclera)', () => {
    for (const L of [20, 22, 24, 26, 28]) {
      const g = geom(L);
      near(g.xc - g.Rg, -L, 1e-9, `polo posterior L=${L}`);
      const rLimbus = Math.hypot(g.xj - g.xc, g.a);
      near(rLimbus, g.Rg, 1e-6, `limbo sobre la esfera L=${L}`);
    }
  });

  it('segmento anterior con valores medios: espesor corneal 0.55 mm, cámara anterior 3.1 mm, cristalino ≈ 3.8 mm', () => {
    const g = geom(24);
    near(g.tCornea, 0.55, 1e-9, 'espesor corneal');
    near(g.aqueousDepth, 3.1, 1e-9, 'profundidad de la cámara anterior');
    near(g.lensThickness, 3.8, 0.05, 'espesor del cristalino');
    near(g.Ra, 9.4, 1.0, 'radio anterior del cristalino (≈ 10 mm)');
    near(g.Rp, 6.0, 0.3, 'radio posterior del cristalino (≈ 6 mm)');
  });

  it('el cristalino queda detrás del vértice corneal y delante de la retina; las superficies se unen en el ecuador', () => {
    const g = geom(24);
    assert.ok(g.lensAntX < -g.tCornea && g.lensPostX > g.pole);
    const xAnt = g.lensAntCenterX + Math.sqrt(g.Ra ** 2 - g.lensHalfDiameter ** 2);
    const xPost = g.lensPostCenterX - Math.sqrt(g.Rp ** 2 - g.lensHalfDiameter ** 2);
    near(xAnt, g.xe1, 1e-6, 'ecuador anterior');
    near(xPost, g.xe2, 1e-6, 'ecuador posterior');
  });

  it('el catálogo anatómico incluye humor acuoso y cuerpo ciliar con ficha ES/EN/FR', () => {
    const data = vm.runInContext('ANATOMY_DATA', app.ctx);
    for (const id of ['aqueous', 'ciliary', 'cornea', 'iris', 'lens', 'vitreous', 'sclera', 'choroid', 'retina', 'fovea', 'opticNerve']) {
      assert.ok(data[id], `falta ${id}`);
      for (const l of ['es', 'en', 'fr']) assert.ok(data[id].name[l] && data[id].histology[l] && data[id].physiology[l] && data[id].clinical[l], `${id}.${l}`);
    }
  });
});
