import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

function focalLengthMeters(powerDiopters) {
  assert.ok(Number.isFinite(powerDiopters) && powerDiopters !== 0, 'Power must be non-zero finite');
  return 1 / powerDiopters;
}

function powerFromFocalMeters(focalMeters) {
  assert.ok(Number.isFinite(focalMeters) && focalMeters > 0, 'Focal length must be positive finite');
  return 1 / focalMeters;
}

function refractiveErrorDiopters(axialLengthMm, totalPowerDiopters, refractiveIndex = 1.336) {
  const axialMeters = axialLengthMm / 1000;
  const requiredPower = refractiveIndex / axialMeters;
  return Number((requiredPower - totalPowerDiopters).toFixed(2));
}

function clampChannel(val) {
  return Math.max(0, Math.min(255, Math.round(val)));
}

function applyColorDeficiency([r, g, b], mode) {
  let matrix;
  switch (mode) {
    case 'protanopia':
      matrix = [
        [0.567, 0.433, 0.0],
        [0.558, 0.442, 0.0],
        [0.0, 0.242, 0.758],
      ];
      break;
    case 'deuteranopia':
      matrix = [
        [0.625, 0.375, 0.0],
        [0.7, 0.3, 0.0],
        [0.0, 0.3, 0.7],
      ];
      break;
    case 'tritanopia':
      matrix = [
        [0.95, 0.05, 0.0],
        [0.0, 0.433, 0.567],
        [0.0, 0.475, 0.525],
      ];
      break;
    case 'achromatopsia': {
      const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      const c = clampChannel(lum);
      return [c, c, c];
    }
    default:
      return [clampChannel(r), clampChannel(g), clampChannel(b)];
  }

  return [
    clampChannel(matrix[0][0] * r + matrix[0][1] * g + matrix[0][2] * b),
    clampChannel(matrix[1][0] * r + matrix[1][1] * g + matrix[1][2] * b),
    clampChannel(matrix[2][0] * r + matrix[2][1] * g + matrix[2][2] * b),
  ];
}

function applyCataractFilter([r, g, b], severity) {
  const s = Math.max(0, Math.min(1, severity));
  const veil = [235, 224, 190];
  const contrastFactor = 1 - 0.55 * s;
  const mid = 128;

  return [0, 1, 2].map((i) => {
    const ch = [r, g, b][i];
    const contrasted = mid + (ch - mid) * contrastFactor;
    return clampChannel(contrasted * (1 - s * 0.65) + veil[i] * (s * 0.65));
  });
}

function visualFieldFactor(dx, dy, pathology, radiusNorm = 0.35) {
  const dist = Math.hypot(dx, dy);
  if (pathology === 'glaucoma') {
    if (dist <= radiusNorm) return 1;
    const falloff = Math.max(0, 1 - (dist - radiusNorm) / Math.max(0.05, 1.4 - radiusNorm));
    return Number(falloff.toFixed(4));
  }
  if (pathology === 'dmae') {
    if (dist >= radiusNorm) return 1;
    const t = dist / Math.max(0.05, radiusNorm);
    return Number((t * t).toFixed(4));
  }
  return 1;
}

describe('OcularLab — Óptica y Refracción', () => {
  it('convierte correctamente entre potencia en dioptrías y distancia focal en metros', () => {
    assert.equal(focalLengthMeters(2), 0.5);
    assert.equal(powerFromFocalMeters(0.25), 4);
    assert.ok(Math.abs(focalLengthMeters(60) - 1 / 60) < 1e-12);
  });

  it('detecta miopía cuando la longitud axial es mayor que la emétrope', () => {
    const emmetropeErr = refractiveErrorDiopters(22.27, 60.0, 1.336);
    assert.ok(Math.abs(emmetropeErr) <= 0.1);

    const myopicErr = refractiveErrorDiopters(25.5, 60.0, 1.336);
    assert.ok(myopicErr < -5, `Expected strong myopic error, got ${myopicErr}`);
  });

  it('detecta hipermetropía cuando la longitud axial es corta para la potencia del ojo', () => {
    const hyperopicErr = refractiveErrorDiopters(19.5, 60.0, 1.336);
    assert.ok(hyperopicErr > 5, `Expected hyperopic error, got ${hyperopicErr}`);
  });

  it('rechaza potencias nulas o longitudes focales no positivas', () => {
    assert.throws(() => focalLengthMeters(0));
    assert.throws(() => powerFromFocalMeters(0));
    assert.throws(() => powerFromFocalMeters(-1));
  });
});

describe('OcularLab — Filtros de Patologías y Campo Visual', () => {
  it('mantiene los canales RGB dentro del rango [0, 255] en todas las deficiencias de color', () => {
    const samples = [
      [0, 0, 0],
      [255, 255, 255],
      [255, 0, 0],
      [0, 255, 0],
      [0, 0, 255],
      [148, 82, 219],
    ];
    const modes = ['protanopia', 'deuteranopia', 'tritanopia', 'achromatopsia'];

    for (const pixel of samples) {
      for (const mode of modes) {
        const out = applyColorDeficiency(pixel, mode);
        assert.equal(out.length, 3);
        for (const ch of out) {
          assert.ok(Number.isInteger(ch) && ch >= 0 && ch <= 255, `Invalid channel ${ch} for ${mode}`);
        }
      }
    }
  });

  it('produce píxeles idénticos en los tres canales para acromatopsia', () => {
    const [r, g, b] = applyColorDeficiency([200, 90, 40], 'achromatopsia');
    assert.equal(r, g);
    assert.equal(g, b);
  });

  it('reduce el contraste y acerca hacia el velo con severidad de catarata creciente', () => {
    const dark = [20, 20, 20];
    const bright = [240, 240, 240];

    const c0Dark = applyCataractFilter(dark, 0);
    const c1Dark = applyCataractFilter(dark, 1);
    const c1Bright = applyCataractFilter(bright, 1);

    assert.deepEqual(c0Dark, dark);
    assert.ok(c1Dark[0] > dark[0], 'Cataract should raise dark pixel value via veil');
    assert.ok(c1Bright[0] < bright[0], 'Cataract should lower very bright pixel value via veil/contrast');
  });

  it('modela efecto túnel en glaucoma y escotoma central en DMAE', () => {
    assert.equal(visualFieldFactor(0, 0, 'glaucoma', 0.35), 1);
    assert.equal(visualFieldFactor(0, 0, 'dmae', 0.35), 0);

    const glauPeripheral = visualFieldFactor(0.9, 0.9, 'glaucoma', 0.35);
    const dmaePeripheral = visualFieldFactor(0.9, 0.9, 'dmae', 0.35);

    assert.ok(glauPeripheral < 0.3, `Expected peripheral loss in glaucoma, got ${glauPeripheral}`);
    assert.equal(dmaePeripheral, 1, 'Expected intact peripheral vision in DMAE');
  });
});
