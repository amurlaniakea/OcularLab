// SPDX-FileCopyrightText: 2026 Pedro Sordo Martínez <amurlaniakea@gmail.com>
// SPDX-License-Identifier: AGPL-3.0-or-later
import { describe, it, before } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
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

  it('una lente correctora anula el error si se tiene en cuenta la distancia al vértice (±0.13 D)', () => {
    const d = 0.012; // 12 mm entre la lente y el plano principal del ojo
    for (const [L, lp] of [[26.2, 19.5], [21.8, 18.0], [25.0, 19.0], [22.5, 19.0]]) {
      const uncorrected = metricsFor(L, lp, 0).residualErrorD;
      // potencia efectiva necesaria Fe = error; potencia de la lente F = Fe / (1 + d·Fe)
      const corrective = Math.round((uncorrected / (1 + d * uncorrected)) * 4) / 4;
      if (Math.abs(corrective) <= 8) {
        const residual = metricsFor(L, lp, corrective).residualErrorD;
        assert.ok(Math.abs(residual) <= 0.13, `L=${L}: sin corregir ${uncorrected.toFixed(2)}, con ${corrective} D => ${residual.toFixed(2)}`);
      }
    }
  });

  it('efecto de la distancia al vértice: una lente de -8 D actúa como ≈ -7.3 D en el ojo', () => {
    const base = metricsFor(24, 19, 0).residualErrorD;
    const withLens = metricsFor(24, 19, -8).residualErrorD;
    const effective = base - withLens;               // potencia efectiva (D) = base - residual
    assert.ok(effective < 0 && effective > -7.7 && effective < -7.1, `efectiva ${effective.toFixed(2)} D`);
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

describe('Óptica v2: cerca, acomodación, presbicia y astigmatismo', () => {
  let app;
  before(() => { app = loadApp(); });
  const setup = (over) => {
    Object.assign(app.getState(), { axialLength: 24, lensPower: 19, correctiveD: 0, cylinderD: 0, cylCorrD: 0, demandD: 0, age: 25, accommodate: false }, over);
    return app.call('computeOpticsMetrics');
  };

  it('amplitud de acomodación (Hofstetter, media 18.5 − 0.30·edad) y nunca negativa', () => {
    assert.equal(app.call('accommodationAmplitudeD', 25), 11);
    assert.ok(Math.abs(app.call('accommodationAmplitudeD', 55) - 2.0) < 1e-9);
    assert.equal(app.call('accommodationAmplitudeD', 70), 0);
  });

  it('objeto cercano sin acomodar: ojo emétrope queda hipermétrope funcional (+demanda)', () => {
    const m = setup({ demandD: 2.5 });
    assert.ok(Math.abs(m.residualErrorD - 2.5) < 0.1, `error ${m.residualErrorD}`);
    assert.ok(m.deltaMm > 0);
  });

  it('un ojo joven acomoda y ve nítido de cerca; la presbicia (58 años) deja desenfoque', () => {
    const young = setup({ demandD: 2.5, age: 25, accommodate: true });
    assert.ok(Math.abs(young.residualErrorD) < 0.05);
    assert.ok(Math.abs(young.accommodationUsedD - 2.5) < 0.05);
    const presbyope = setup({ demandD: 2.5, age: 58, accommodate: true });
    assert.ok(presbyope.accommodationUsedD <= presbyope.accommodationAmplitudeD + 1e-9);
    assert.ok(presbyope.residualErrorD > 1.0, `error ${presbyope.residualErrorD}`);
  });

  it('una adición positiva corrige la presbicia de cerca', () => {
    const noAdd = setup({ demandD: 2.5, age: 58, accommodate: true });
    const withAdd = setup({ demandD: 2.5, age: 58, accommodate: true, correctiveD: 1.5 });
    assert.ok(Math.abs(withAdd.residualErrorD) < Math.abs(noAdd.residualErrorD) * 0.3, `${withAdd.residualErrorD} vs ${noAdd.residualErrorD}`);
  });

  it('la acomodación nunca supera la amplitud y no se usa si está desactivada', () => {
    for (const age of [10, 30, 45, 60, 70]) {
      const on = setup({ demandD: 4, age, accommodate: true });
      assert.ok(on.accommodationUsedD <= on.accommodationAmplitudeD + 1e-9);
      assert.equal(setup({ demandD: 4, age, accommodate: false }).accommodationUsedD, 0);
    }
  });

  it('astigmatismo: dos meridianos con focos distintos; equivalente esférico = media; el cilindro lo anula', () => {
    const m = setup({ cylinderD: 2.0 });
    assert.ok(Math.abs(m.astigmatismD - 2.0) < 0.05);
    assert.ok(Math.abs(m.residualVD) < 0.05 && Math.abs(m.residualHD + 2.0) < 0.1);
    assert.ok(Math.abs(m.residualErrorD - (m.residualVD + m.residualHD) / 2) < 1e-9);
    const sphereOnly = setup({ cylinderD: 2.0, correctiveD: -1.0 });
    assert.ok(sphereOnly.astigmatismD > 1.5, 'una lente esférica no corrige el astigmatismo');
    const corrected = setup({ cylinderD: 2.0, cylCorrD: -2.0 });
    assert.ok(corrected.astigmatismD < 0.1 && Math.abs(corrected.residualErrorD) < 0.1);
  });

  it('el trazado de rayos coincide con las métricas: el foco de cada meridiano cae donde dice la vergencia', () => {
    const cases = [{ axialLength: 26.2 }, { axialLength: 21.8 }, { axialLength: 24, demandD: 2.5 }, { axialLength: 24, cylinderD: 2, correctiveD: -1.5 }, { axialLength: 25, correctiveD: -3, demandD: 1 }];
    for (const c of cases) {
      const m = setup(c);
      for (const [mer, V] of [['v', m.vergenceV], ['h', m.vergenceH]]) {
        for (const hp of [-2.8, -1.4, 1.4, 2.8]) {
          const r = app.call('traceOpticsRay', hp, mer);
          assert.ok(Math.abs(r.focusS - (1336 / V)) < 1e-6, `${JSON.stringify(c)} ${mer}: ${r.focusS} vs ${1336 / V}`);
        }
      }
    }
  });

  it('un rayo paraxial emétrope de lejos llega a la retina (s = distancia a la retina)', () => {
    const m = setup({});
    const r = app.call('traceOpticsRay', 2.0, 'v');
    assert.ok(Math.abs(r.focusS - m.retinaDistanceMm) < 0.01);
  });
});

describe('Dicromacias: matrices de Machado et al. (2009) en RGB lineal', () => {
  let app;
  before(() => { app = loadApp(); });
  const tf = (rgb, mode, sev = 1) => app.call('transformRgbForPathology', ...rgb, mode, sev);

  it('las filas de cada matriz suman 1 (los acromáticos se conservan)', () => {
    const M = vm.runInContext('DICHROMACY_MATRICES', app.ctx);
    for (const mode of ['protanopia', 'deuteranopia', 'tritanopia']) {
      for (const row of M[mode]) assert.ok(Math.abs(row.reduce((a, b) => a + b, 0) - 1) < 1e-5, mode);
    }
  });

  it('valores de referencia (calculados aparte con las mismas matrices) para colores primarios, severidad 1.0', () => {
    const cases = [
      ['protanopia', [255, 0, 0], [108.79, 95.03, 0.0]],
      ['protanopia', [0, 255, 0], [255.0, 229.35, 0.0]],
      ['deuteranopia', [255, 0, 0], [163.22, 144.28, 0.0]],
      ['deuteranopia', [0, 255, 0], [238.69, 214.01, 58.44]],
      ['tritanopia', [0, 0, 255], [0.0, 107.2, 149.76]]
    ];
    for (const [mode, rgb, expected] of cases) {
      const out = tf(rgb, mode);
      out.forEach((v, i) => assert.ok(Math.abs(v - expected[i]) < 0.05, `${mode} ${rgb} canal ${i}: ${v.toFixed(2)} vs ${expected[i]}`));
    }
  });

  it('tabla de los autores: 33 matrices, cada fila suma 1 (control de transcripción) y la severidad 0 es la identidad', () => {
    const table = vm.runInContext('DICHROMACY_TABLE', app.ctx);
    for (const mode of ['protanopia', 'deuteranopia', 'tritanopia']) {
      assert.equal(table[mode].length, 11, mode);
      assert.deepEqual([...table[mode][0]], [1, 0, 0, 0, 1, 0, 0, 0, 1]);
      table[mode].forEach((m, i) => {
        for (let r = 0; r < 3; r++) assert.ok(Math.abs(m[3 * r] + m[3 * r + 1] + m[3 * r + 2] - 1) < 2e-6, `${mode} sev ${i / 10} fila ${r}`);
      });
    }
  });

  it('valores de referencia con severidades intermedias (calculados aparte con la tabla de los autores)', () => {
    const cases = [
      ['protanopia', [255, 0, 0], 0.5, [180.29, 85.88, 0.0]],
      ['deuteranopia', [0, 255, 0], 0.5, [204.59, 228.77, 45.96]],
      ['tritanopia', [0, 0, 255], 0.5, [0.0, 61.65, 223.93]],
      ['protanopia', [200, 40, 90], 0.3, [162.57, 71.0, 88.99]],
      ['deuteranopia', [200, 40, 90], 0.75, [137.02, 110.06, 86.32]],
      ['tritanopia', [30, 200, 120], 0.85, [0.0, 200.18, 170.2]],
      ['protanopia', [255, 0, 0], 1.0, [108.79, 95.03, 0.0]]
    ];
    for (const [mode, rgb, sev, expected] of cases) {
      const out = tf(rgb, mode, sev);
      out.forEach((v, i) => assert.ok(Math.abs(v - expected[i]) < 0.05, `${mode} ${rgb} sev ${sev} canal ${i}: ${v.toFixed(2)} vs ${expected[i]}`));
    }
  });

  it('entre dos severidades tabuladas la matriz se interpola linealmente', () => {
    const table = vm.runInContext('DICHROMACY_TABLE', app.ctx);
    for (const mode of ['protanopia', 'deuteranopia', 'tritanopia']) {
      const m = app.call('dichromacyMatrix', mode, 0.55);
      m.forEach((v, j) => assert.ok(Math.abs(v - (table[mode][5][j] + table[mode][6][j]) / 2) < 1e-9));
    }
  });
});
