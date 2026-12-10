// SPDX-FileCopyrightText: 2026 Pedro Sordo Martínez <amurlaniakea@gmail.com>
// SPDX-License-Identifier: AGPL-3.0-or-later
//
// Carga el <script> inline de index.html en un contexto vm con un DOM mínimo,
// para poder probar las funciones reales (sin copiarlas dentro de los tests).
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const indexHtmlPath = path.resolve(here, '..', '..', 'index.html');

function stubElement() {
  const noop = () => {};
  return {
    style: {},
    dataset: {},
    value: '0',
    checked: false,
    textContent: '',
    innerHTML: '',
    className: '',
    classList: { add: noop, remove: noop, toggle: noop, contains: () => false },
    setAttribute: noop,
    getAttribute: () => null,
    addEventListener: noop,
    appendChild: noop,
    // Ancho/alto 0: las funciones de dibujo salen sin pintar (se prueba la física, no el Canvas)
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 0, height: 0 }),
    getContext: () => null,
  };
}

export function loadApp() {
  const html = fs.readFileSync(indexHtmlPath, 'utf8');
  const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
    .filter((m) => !/\bsrc\s*=/.test(m[1]) && m[2].trim())
    .map((m) => m[2]);
  assertScripts(scripts);

  const sandbox = {
    console,
    Math, Number, String, Object, Array, Map, Set, JSON, Error,
    Path2D: class {},
    setTimeout: () => 0,
    clearTimeout: () => {},
    requestAnimationFrame: () => 0,
    navigator: { language: 'es-ES' },
    document: {
      documentElement: stubElement(),
      body: stubElement(),
      getElementById: () => stubElement(),
      querySelector: () => stubElement(),
      querySelectorAll: () => [],
      createElement: () => stubElement(),
      addEventListener: () => {},
    },
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  const ctx = vm.createContext(sandbox);
  for (const code of scripts) vm.runInContext(code, ctx, { filename: 'index.html<inline-script>' });

  return {
    ctx,
    // `state` es un const de nivel superior: se lee/escribe evaluando dentro del contexto
    getState: () => vm.runInContext('state', ctx),
    call: (name, ...args) => vm.runInContext(name, ctx)(...args),
  };
}

function assertScripts(scripts) {
  if (scripts.length === 0) throw new Error('index.html no contiene <script> inline');
}
