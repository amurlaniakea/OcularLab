// SPDX-FileCopyrightText: 2026 Pedro Sordo Martínez <amurlaniakea@gmail.com>
// SPDX-License-Identifier: AGPL-3.0-or-later
import { describe, it, before } from 'node:test';
import assert from 'node:assert/strict';
import { loadApp } from './helpers/load-app.js';

describe('Óptica: modelo de ojo reducido (computeOpticsMetrics)', () => {
  let app;
  before(() => { app = loadApp(); });

  const metricsFor = (axialLength, lensPower, correctiveD = 0) => {
    Object.assign(app.getState(), { axialLength, lensPower, correctiveD });
    return app.call('computeOpticsMetrics');
  };

  it('el ojo de referencia (24.0 mm, 40 D + 19 D) es emétrope: error 0 D y foco sobre la retina', () => {
    const m = metricsFor(24.0, 19.0);
    assert.ok(Math.abs(m.residualErrorD) < 0.05, `error residual = ${m.residualErrorD}`);
    assert.ok(Math.abs(m.deltaMm) < 0.05, `deltaMm = ${m.deltaMm}`);
    assert.equal(Math.round(m.totalPower * 10) / 10, 59.0);
  });

  it('ojo largo => miopía (error < 0, foco delante de la retina)', () => {
    const m = metricsFor(26.2, 19.5);
    assert.ok(m.residualErrorD < -3, `error = ${m.residualErrorD}`);
    assert.ok(m.deltaMm < 0);
  });

  it('ojo corto => hipermetropía (error > 0, foco detrás de la retina)', () => {
    const m = metricsFor(21.8, 18.0);
    assert.ok(m.residualErrorD > 3, `error = ${m.residualErrorD}`);
    assert.ok(m.deltaMm > 0);
  });

  it('1 mm de longitud axial equivale a unas 2–3.2 D (regla clínica ~2.5–3 D/mm)', () => {
    const a = metricsFor(24.0, 19.0).residualErrorD;
    const b = metricsFor(25.0, 19.0).residualErrorD;
    const perMm = a - b;
    assert.ok(perMm > 2.0 && perMm < 3.2, `${perMm.toFixed(2)} D/mm`);
  });

  it('el error residual disminuye de forma monótona al alargar el ojo', () => {
    let prev = Infinity;
    for (let L = 20; L <= 28; L += 0.5) {
      const e = metricsFor(L, 19.0).residualErrorD;
      assert.ok(e < prev, `no monótono en L=${L}`);
      prev = e;
    }
  });

  it('una lente correctora del signo y potencia adecuados anula el error (±0.13 D)', () => {
    for (const [L, lp] of [[26.2, 19.5], [21.8, 18.0], [25.0, 19.0], [22.5, 19.0]]) {
      const uncorrected = metricsFor(L, lp, 0).residualErrorD;
      const corrective = Math.max(-8, Math.min(8, Math.round(uncorrected * 4) / 4));
      const residual = metricsFor(L, lp, corrective).residualErrorD;
      // el control admite ±8 D; si el caso cae fuera, no se exige anularlo
      if (Math.abs(uncorrected) <= 8) {
        assert.ok(Math.abs(residual) <= 0.13, `L=${L}: sin corregir ${uncorrected.toFixed(2)}, con ${corrective} D => ${residual.toFixed(2)}`);
      }
    }
  });

  it('lente negativa en miopía reduce |error|; lente positiva en hipermetropía también', () => {
    const myope = metricsFor(26.2, 19.5, 0).residualErrorD;
    const myopeNeg = metricsFor(26.2, 19.5, -2).residualErrorD;
    assert.ok(Math.abs(myopeNeg) < Math.abs(myope));
    const hyper = metricsFor(21.8, 18.0, 0).residualErrorD;
    const hyperPos = metricsFor(21.8, 18.0, 2).residualErrorD;
    assert.ok(Math.abs(hyperPos) < Math.abs(hyper));
  });

  it('el signo del error coincide con el de deltaMm en todo el rango de los controles', () => {
    for (let L = 20; L <= 28; L += 1) {
      for (let lp = 12; lp <= 28; lp += 4) {
        const m = metricsFor(L, lp, 0);
        if (Math.abs(m.residualErrorD) > 0.3) {
          assert.equal(Math.sign(m.residualErrorD), Math.sign(m.deltaMm), `L=${L} lp=${lp}`);
        }
      }
    }
  });
});

describe('Patologías: transformRgbForPathology', () => {
  let app;
  before(() => { app = loadApp(); });
  const tf = (rgb, mode, sev) => app.call('transformRgbForPathology', ...rgb, mode, sev);

  it('con severidad 0 devuelve el color original en todos los modos', () => {
    for (const mode of ['normal', 'protanopia', 'deuteranopia', 'tritanopia', 'cataract', 'glaucoma', 'amd']) {
      const out = tf([120, 60, 200], mode, 0);
      out.forEach((v, i) => assert.ok(Math.abs(v - [120, 60, 200][i]) < 1e-9, `${mode}`));
    }
  });

  it('los grises (acromáticos) no cambian en las simulaciones de dicromacia', () => {
    for (const mode of ['protanopia', 'deuteranopia', 'tritanopia']) {
      for (const g of [0, 64, 128, 200, 255]) {
        const out = tf([g, g, g], mode, 1);
        out.forEach((v) => assert.ok(Math.abs(v - g) < 1, `${mode} gris ${g} -> ${out}`));
      }
    }
  });

  it('los canales permanecen en [0, 255] (cataratas y dicromacias, todo el rango de severidad)', () => {
    for (const mode of ['protanopia', 'deuteranopia', 'tritanopia', 'cataract']) {
      for (const sev of [0, 0.25, 0.55, 1]) {
        for (const rgb of [[0, 0, 0], [255, 255, 255], [255, 0, 0], [0, 255, 0], [0, 0, 255], [220, 38, 38]]) {
          tf(rgb, mode, sev).forEach((v) => assert.ok(v >= -1e-9 && v <= 255 + 1e-9, `${mode} sev=${sev} ${rgb} -> ${v}`));
        }
      }
    }
  });

  it('en protanopía y deuteranopía rojo y verde puros pierden separación cromática', () => {
    const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    const red = [220, 38, 38];
    const green = [22, 163, 74];
    const normal = dist(red, green);
    for (const mode of ['protanopia', 'deuteranopia']) {
      assert.ok(dist(tf(red, mode, 1), tf(green, mode, 1)) < normal * 0.6, mode);
    }
  });

  it('cataratas: el contraste (distancia entre negro y blanco) baja al crecer la severidad', () => {
    let prev = Infinity;
    for (const sev of [0, 0.25, 0.5, 0.75, 1]) {
      const lo = tf([0, 0, 0], 'cataract', sev);
      const hi = tf([255, 255, 255], 'cataract', sev);
      const range = hi[1] - lo[1];
      assert.ok(range < prev, `sev=${sev}`);
      prev = range;
    }
  });
});
