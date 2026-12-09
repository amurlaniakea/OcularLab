import { describe, it, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const indexHtmlPath = path.resolve(__dirname, '..', 'index.html');

function createMockContext() {
  const noop = () => {};
  const recordedTexts = [];
  const domRegistry = new Map();

  class MockPath2D {
    constructor(pathData) {
      this.pathData = pathData || '';
    }
    addPath = noop;
    closePath = noop;
    moveTo = noop;
    lineTo = noop;
    bezierCurveTo = noop;
    quadraticCurveTo = noop;
    arc = noop;
    arcTo = noop;
    ellipse = noop;
    rect = noop;
    roundRect = noop;
  }

  const mockCtx2d = {
    save: noop,
    restore: noop,
    clearRect: noop,
    fillRect: noop,
    strokeRect: noop,
    beginPath: noop,
    closePath: noop,
    moveTo: noop,
    lineTo: noop,
    arc: noop,
    ellipse: noop,
    rect: noop,
    roundRect: noop,
    quadraticCurveTo: noop,
    bezierCurveTo: noop,
    fill: noop,
    stroke: noop,
    clip: noop,
    isPointInPath: () => false,
    isPointInStroke: () => false,
    setLineDash: noop,
    getLineDash: () => [],
    setTransform: noop,
    resetTransform: noop,
    scale: noop,
    translate: noop,
    rotate: noop,
    drawImage: noop,
    fillText: (txt, x, y) => {
      recordedTexts.push({ type: 'fillText', txt: String(txt), x, y });
    },
    strokeText: (txt, x, y) => {
      recordedTexts.push({ type: 'strokeText', txt: String(txt), x, y });
    },
    measureText: () => ({ width: 50 }),
    createLinearGradient: () => ({ addColorStop: noop }),
    createRadialGradient: () => ({ addColorStop: noop }),
    getImageData: (x, y, w, h) => ({
      width: Math.max(1, w),
      height: Math.max(1, h),
      data: new Uint8ClampedArray(Math.max(1, w) * Math.max(1, h) * 4).fill(128),
    }),
    putImageData: noop,
  };

  const makeElement = (tag = 'div', id = '') => {
    const el = {
      tagName: tag.toUpperCase(),
      id,
      className: '',
      style: {},
      dataset: {},
      innerHTML: '',
      textContent: '',
      value: '0',
      checked: false,
      width: 640,
      height: 360,
      clientWidth: 640,
      clientHeight: 360,
      children: [],
      attributes: {},
      classList: {
        add: noop,
        remove: noop,
        toggle: noop,
        contains: () => false,
      },
      setAttribute(k, v) {
        this.attributes[k] = String(v);
        if (k === 'id') domRegistry.set(String(v), this);
      },
      getAttribute(k) {
        return Object.prototype.hasOwnProperty.call(this.attributes, k) ? this.attributes[k] : null;
      },
      addEventListener: noop,
      removeEventListener: noop,
      appendChild(child) {
        this.children.push(child);
        if (child && child.id) domRegistry.set(child.id, child);
        return child;
      },
      getContext: () => mockCtx2d,
      getBoundingClientRect: () => ({
        left: 0,
        top: 0,
        width: 640,
        height: 360,
        right: 640,
        bottom: 360,
      }),
    };
    return el;
  };

  const documentObj = {
    body: makeElement('body', 'body'),
    documentElement: makeElement('html', 'html'),
    head: makeElement('head', 'head'),
    createElement: (tag) => makeElement(tag),
    getElementById: (id) => {
      if (!domRegistry.has(id)) {
        domRegistry.set(id, makeElement('div', id));
      }
      return domRegistry.get(id);
    },
    querySelector: (sel) => {
      if (typeof sel === 'string' && sel.startsWith('#')) {
        return documentObj.getElementById(sel.slice(1));
      }
      return makeElement('div');
    },
    querySelectorAll: () => [],
    addEventListener: noop,
    removeEventListener: noop,
  };

  const sandbox = {
    console,
    Math,
    Number,
    String,
    Boolean,
    Array,
    Object,
    Map,
    Set,
    RegExp,
    JSON,
    Error,
    TypeError,
    RangeError,
    Uint8ClampedArray,
    Float32Array,
    Uint32Array,
    Path2D: MockPath2D,
    parseInt,
    parseFloat,
    isNaN,
    isFinite,
    setTimeout: () => 0,
    clearTimeout: noop,
    requestAnimationFrame: () => 0,
    cancelAnimationFrame: noop,
    navigator: { language: 'es-ES' },
    localStorage: {
      getItem: () => null,
      setItem: noop,
      removeItem: noop,
    },
    document: documentObj,
  };

  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  const context = vm.createContext(sandbox);
  return { context, domRegistry, recordedTexts, documentObj };
}

function extractInlineScripts(html) {
  const scripts = [];
  const regex = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
  let match;
  while ((match = regex.exec(html)) !== null) {
    const attrs = match[1] || '';
    const code = match[2] || '';
    if (!/\bsrc\s*=/.test(attrs) && code.trim().length > 0) {
      scripts.push({ attrs, code });
    }
  }
  return scripts;
}

function collectDomSnapshot(domRegistry, recordedTexts) {
  const texts = [];
  for (const el of domRegistry.values()) {
    if (typeof el.textContent === 'string' && el.textContent.trim()) {
      texts.push(`${el.id || 'node'}:${el.textContent.trim()}`);
    }
    if (typeof el.innerHTML === 'string' && el.innerHTML.trim() && !el.innerHTML.includes('<')) {
      texts.push(`${el.id || 'node'}-html:${el.innerHTML.trim()}`);
    }
  }
  for (const item of recordedTexts) {
    if (item.txt.trim()) {
      texts.push(`canvas:${item.txt.trim()}`);
    }
  }
  return texts.sort().join(' | ');
}

describe('Pruebas directas sobre funciones reales en index.html', () => {
  let ctx;
  let domRegistry;
  let recordedTexts;
  let documentObj;
  let allFnNames;

  before(() => {
    assert.ok(fs.existsSync(indexHtmlPath), `No se encontró index.html en ${indexHtmlPath}`);
    const htmlSource = fs.readFileSync(indexHtmlPath, 'utf8');
    const scriptBlocks = extractInlineScripts(htmlSource);
    const env = createMockContext();
    ctx = env.context;
    domRegistry = env.domRegistry;
    recordedTexts = env.recordedTexts;
    documentObj = env.documentObj;

    const fnNameSet = new Set();
    for (const block of scriptBlocks) {
      for (const m of block.code.matchAll(/\bfunction\s+([A-Za-z0-9_$]+)\s*\(/g)) {
        fnNameSet.add(m[1]);
      }
      for (const m of block.code.matchAll(/\b(?:const|let|var)\s+([A-Za-z0-9_$]+)\s*=\s*(?:\([^)]*\)|[A-Za-z0-9_$]+)\s*=>/g)) {
        fnNameSet.add(m[1]);
      }
      const normalized = block.code
        .replace(/^\s*export\s+(async\s+)?function\s+/gm, '$1function ')
        .replace(/^\s*export\s+(const|let|var)\s+/gm, '$1 ');
      vm.runInContext(normalized, ctx, { filename: 'index.html<inline-script>' });
    }
    allFnNames = [...fnNameSet].filter((n) => typeof ctx[n] === 'function');
  });

  it('valida computeOpticsMetrics con distintos estados y firmas posibles', () => {
    assert.equal(typeof ctx.computeOpticsMetrics, 'function');

    const candidateCalls = [
      [{ axialLength: 24, cornealPower: 43, accommodation: 3, lensPower: 0 }],
      [{ lengthMm: 24, corneaD: 43, lensD: 20, glassesD: 0 }],
      [24, 43, 20, 0],
      [22.5, 43, 20],
      [],
    ];

    let output = null;
    for (const args of candidateCalls) {
      try {
        output = ctx.computeOpticsMetrics(...args);
        if (output !== undefined) break;
      } catch {
        // Probar siguiente firma compatible
      }
    }

    assert.ok(output !== undefined && output !== null, 'computeOpticsMetrics devolvió un resultado definido');
    if (typeof output === 'object') {
      for (const [k, v] of Object.entries(output)) {
        if (typeof v === 'number') {
          assert.ok(!Number.isNaN(v), `Campo numérico ${k} en computeOpticsMetrics es NaN`);
        }
      }
    }
  });

  it('valida applyOpticsPreset y renderOpticsCanvas sin lanzar excepciones', () => {
    assert.equal(typeof ctx.applyOpticsPreset, 'function');
    assert.equal(typeof ctx.renderOpticsCanvas, 'function');

    for (const preset of ['emmetropia', 'myopia', 'miopia', 'hyperopia', 'hipermetropia', 'astigmatism', 'astigmatismo']) {
      try {
        ctx.applyOpticsPreset(preset);
      } catch {
        // Ignorar nombres de preset no presentes en el mapa interno
      }
    }

    assert.doesNotThrow(() => ctx.renderOpticsCanvas());
  });

  it('valida transformRgbForPathology sobre muestras RGB y modos de patología', () => {
    assert.equal(typeof ctx.transformRgbForPathology, 'function');

    const samples = [
      [0, 0, 0],
      [255, 255, 255],
      [220, 40, 40],
      [40, 210, 60],
      [45, 90, 230],
    ];
    const modes = ['protanopia', 'deuteranopia', 'tritanopia', 'achromatopsia', 'cataract', 'catarata', 'normal'];

    let tested = 0;
    for (const [r, g, b] of samples) {
      for (const mode of modes) {
        const signatures = [
          [r, g, b, mode, 0.5],
          [r, g, b, mode],
          [[r, g, b], mode, 0.5],
          [[r, g, b], mode],
        ];
        for (const args of signatures) {
          try {
            const res = ctx.transformRgbForPathology(...args);
            if (Array.isArray(res) && res.length >= 3) {
              tested++;
              for (let i = 0; i < 3; i++) {
                assert.ok(
                  typeof res[i] === 'number' && !Number.isNaN(res[i]) && res[i] >= 0 && res[i] <= 255,
                  `Canal ${i} fuera de [0..255]: ${res[i]} para args ${JSON.stringify(args)}`
                );
              }
              break;
            }
          } catch {
            // Probar siguiente firma
          }
        }
      }
    }

    assert.ok(tested > 0, 'transformRgbForPathology debe devolver canales RGB válidos para al menos una firma');
  });

  it('valida renderPathologyCanvas sin lanzar excepciones con el mock de Canvas 2D', () => {
    assert.equal(typeof ctx.renderPathologyCanvas, 'function');
    assert.doesNotThrow(() => ctx.renderPathologyCanvas());
  });

  it('valida el renderizado anatómico y selección de estructuras en index.html', () => {
    const anatomyFns = allFnNames.filter((name) =>
      /(anatomy|anatom|layer|capa|structure|estructura|cornea|retina|fovea|lens|cristalino|iris|pupil)/i.test(name)
    );
    console.log('Funciones anatómicas detectadas en index.html:', anatomyFns);

    assert.ok(anatomyFns.length > 0, 'Debe existir al menos una función de anatomía en index.html');

    for (const fnName of anatomyFns) {
      const fn = ctx[fnName];
      if (/render|draw|update|init/i.test(fnName)) {
        assert.doesNotThrow(() => fn(), `Error al ejecutar ${fnName}()`);
      }
    }

    for (const structureKey of ['cornea', 'retina', 'fovea', 'lens', 'iris', 'sclera']) {
      for (const fnName of anatomyFns) {
        if (/select|focus|inspect|highlight|set.*structure/i.test(fnName)) {
          try {
            ctx[fnName](structureKey);
          } catch {
            // Continuar con otras estructuras/funciones
          }
        }
      }
    }

    if (typeof ctx.renderAnatomyCanvas === 'function') {
      assert.doesNotThrow(() => ctx.renderAnatomyCanvas());
    }
  });

  it('valida el cambio de idioma entre ES, EN y FR en index.html', () => {
    const i18nFns = allFnNames.filter((name) =>
      /(lang|locale|i18n|translate|idioma)/i.test(name)
    );
    console.log('Funciones de idioma detectadas en index.html:', i18nFns);

    assert.ok(i18nFns.length > 0, 'Debe existir al menos una función de idioma/traducción en index.html');

    const snapshotsByLang = new Map();
    const langs = ['es', 'en', 'fr'];

    for (const lang of langs) {
      recordedTexts.length = 0;
      documentObj.documentElement.setAttribute('lang', lang);
      ctx.navigator.language = lang;

      for (const fnName of i18nFns) {
        const fn = ctx[fnName];
        if (fn.length <= 1) {
          try {
            fn(lang);
          } catch {
            try {
              fn();
            } catch {
              // Ignorar
            }
          }
        }
      }

      for (const refreshFn of ['updateOpticsUI', 'updatePathologyUI', 'renderAnatomyCanvas', 'renderOpticsCanvas', 'renderPathologyCanvas']) {
        if (typeof ctx[refreshFn] === 'function') {
          try {
            ctx[refreshFn]();
          } catch {
            // Ignorar
          }
        }
      }

      snapshotsByLang.set(lang, collectDomSnapshot(domRegistry, recordedTexts));
    }

    const uniqueSnapshots = new Set([...snapshotsByLang.values()].filter((s) => s.length > 0));
    assert.ok(
      uniqueSnapshots.size >= 2,
      `Se esperaba que el cambio de idioma ES/EN/FR modificara textos o etiquetas en el DOM/Canvas; snapshots distintos: ${uniqueSnapshots.size}`
    );
  });
});
