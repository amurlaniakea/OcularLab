# OcularLab — Laboratorio Visual del Ojo Humano

> «Tecnósfera al servicio de la Biósfera.» — «La Paz Es El Camino.»

[![Tests](https://github.com/amurlaniakea/OcularLab/actions/workflows/test.yml/badge.svg)](https://github.com/amurlaniakea/OcularLab/actions/workflows/test.yml)
[![Licencia: AGPL-3.0-or-later](https://img.shields.io/badge/licencia-AGPL--3.0--or--later-blue.svg)](LICENSE)

**Demo:** https://amurlaniakea.github.io/OcularLab/ · ES / EN / FR · un solo `index.html`, sin dependencias ni peticiones externas.

OcularLab es una herramienta educativa interactiva para estudiantes de medicina, enfermería, optometría y ciencias de la visión.

> **Aviso.** Usa modelos simplificados con fines didácticos. No sirve para diagnosticar ni tratar, ni sustituye una exploración oftalmológica u optométrica.

## Estaciones

1. **Anatomía sagital interactiva** — corte del globo ocular con capas disecables, selección por clic y ficha histológica, fisiológica y clínica de cada estructura.
2. **Óptica y refracción** — ojo reducido con longitud axial, potencia del cristalino y lente correctora; error refractivo en dioptrías, posición del foco y trazado de rayos.
3. **Patologías y visión del color** — comparador antes/después con severidad ajustable: protanopía, deuteranopía, tritanopía, cataratas, glaucoma y degeneración macular.

## Modelo y límites (para docentes)

- **Óptica.** Ojo reducido de lente delgada: potencia necesaria `P = n′ / d`, con `n′ = 1,336` y `d` = distancia del segundo plano principal a la retina. El ojo de referencia (24,0 mm; córnea 40 D + cristalino 19 D = 59 D) es emétrope por construcción (error 0 D). Convención clínica: miopía < 0, hipermetropía > 0. Se ignoran la distancia al vértice de la lente, la acomodación y el astigmatismo real; el preset «presbicia» solo reduce la potencia del cristalino, sin objeto cercano.
- **Color.** Las dicromacias usan matrices lineales aproximadas aplicadas directamente a valores sRGB (sin linealizar), por lo que son orientativas.
- **Contenido médico.** Las fichas no citan fuentes y no han sido revisadas por un profesional sanitario; revísalas antes de usarlas como material evaluable.

## Ejecutar y probar

```bash
python3 -m http.server 8000        # http://localhost:8000
node --test tests/*.test.js        # Node 20 o 22
```

Los tests cargan el `<script>` real de `index.html` y comprueban la física (emetropía = 0 D, signos, ≈ 2,5 D por mm de longitud axial, corrección con lente), las simulaciones de color (los grises no cambian en dicromacia, canales en [0, 255]) y la integridad del contenido (claves ES/EN/FR idénticas, cero recursos remotos).

## Cómo citar

Ver [`CITATION.cff`](CITATION.cff) (GitHub ofrece «Cite this repository»).

## Licencia

AGPL-3.0-or-later — ver [`LICENSE`](LICENSE).

© 2026 Pedro Sordo Martínez · [MagoPredator SPAIN](https://dev.to/magopredator)

---

**EN.** OcularLab is a zero-dependency, trilingual (ES/EN/FR) teaching lab for ocular anatomy, refractive optics and visual-pathology simulation. It uses simplified models and is not a diagnostic tool. Run `node --test tests/*.test.js` to test (Node 20/22).
