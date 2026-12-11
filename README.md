# OcularLab — Laboratorio Visual del Ojo Humano

> «Tecnósfera al servicio de la Biósfera.» — «La Paz Es El Camino.»

[![Tests](https://github.com/amurlaniakea/OcularLab/actions/workflows/test.yml/badge.svg)](https://github.com/amurlaniakea/OcularLab/actions/workflows/test.yml)
[![Licencia: AGPL-3.0-or-later](https://img.shields.io/badge/licencia-AGPL--3.0--or--later-blue.svg)](LICENSE)
[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.25078179.svg)](https://doi.org/10.5281/zenodo.25078179)

**Demo:** https://amurlaniakea.github.io/OcularLab/ · ES / EN / FR · un solo `index.html`, sin dependencias ni peticiones externas.

![OcularLab: corte horizontal del globo ocular con rótulos, capas disecables y ficha de la estructura seleccionada](docs/captura-ocularlab.png)

OcularLab es una herramienta educativa interactiva para estudiantes de medicina, enfermería, optometría y ciencias de la visión.

> **Aviso.** Usa modelos simplificados con fines didácticos. No sirve para diagnosticar ni tratar, ni sustituye una exploración oftalmológica u optométrica.

## Estaciones

1. **Anatomía ocular interactiva** — corte horizontal del globo (ojo derecho, vista superior) con proporciones reales en mm, capas disecables, selección por clic y ficha histológica, fisiológica y clínica de cada estructura (incluye humor acuoso y cuerpo ciliar).
2. **Óptica y refracción** — ojo con longitud axial, potencia del cristalino, lente esférica y cilíndrica, distancia del objeto y edad; error refractivo en dioptrías, posición del foco, círculo de desenfoque y trazado de rayos por meridiano.
3. **Patologías y visión del color** — comparador antes/después con severidad ajustable: protanopía, deuteranopía, tritanopía, cataratas, glaucoma y degeneración macular.

## Modelo y límites (para docentes)

- **Óptica.** Ojo reducido en aproximación paraxial: vergencia necesaria `P = n′ / d`, con `n′ = 1,336` y `d` = distancia del segundo plano principal a la retina. El ojo de referencia (24,0 mm; córnea 40 D + cristalino 19 D = 59 D) es emétrope por construcción (error 0 D). Convención clínica: miopía < 0, hipermetropía > 0; se informa el equivalente esférico. Incluye: lente correctora a 12 mm del ojo (con efecto de la distancia al vértice), objeto a distancia finita, acomodación limitada por la edad (amplitud media de Hofstetter, 18,5 − 0,30 × edad) y astigmatismo regular con dos meridianos (intervalo de Sturm). No incluye aberraciones, difracción ni variación de la pupila.
- **Color.** Dicromacias con las matrices de Machado, Oliveira y Fernandes (2009, *IEEE TVCG* 15(6):1291-1298), con la tabla de severidades 0,1-1,0 de los autores y aplicadas en RGB lineal; con severidad menor que 1,0 simulan tricromacia anómala. No sustituye a una prueba diagnóstica de visión del color.
- **Contenido médico.** Las fichas aún no están contrastadas con fuentes ni han sido revisadas por un profesional sanitario. Consulta [`docs/FUENTES.md`](docs/FUENTES.md): referencias verificadas, qué datos están contrastados y cuáles siguen pendientes.

## Ejecutar y probar

```bash
python3 -m http.server 8000        # http://localhost:8000
node --test tests/*.test.js        # Node 20 o 22
```

Los tests cargan el `<script>` real de `index.html` y comprueban la geometría anatómica (limbo 11,7 mm, continuidad córnea-esclera), la física (emetropía = 0 D, signos, ≈ 2,5 D por mm de longitud axial, corrección con lente y distancia al vértice, acomodación, presbicia, astigmatismo, coincidencia del trazado de rayos con las métricas), las simulaciones de color (los grises no cambian en dicromacia, canales en [0, 255]) y la integridad del contenido (claves ES/EN/FR idénticas, cero recursos remotos).

## Cómo citar

GitHub ofrece «Cite this repository» a partir de [`CITATION.cff`](CITATION.cff). Para citar **todas las versiones** usa el DOI de concepto [`10.5281/zenodo.25078179`](https://doi.org/10.5281/zenodo.25078179); la versión v0.2.0 tiene el DOI [`10.5281/zenodo.25078180`](https://doi.org/10.5281/zenodo.25078180).

```bibtex
@software{sordo_martinez_ocularlab_2026,
  author  = {Sordo Martínez, Pedro},
  title   = {{OcularLab — Laboratorio Visual del Ojo Humano}},
  year    = {2026},
  version = {0.2.0},
  doi     = {10.5281/zenodo.25078179},
  url     = {https://github.com/amurlaniakea/OcularLab},
  license = {AGPL-3.0-or-later}
}
```

## Licencia

AGPL-3.0-or-later — ver [`LICENSE`](LICENSE).

© 2026 Pedro Sordo Martínez · [MagoPredator SPAIN](https://dev.to/magopredator)

---

**EN.** OcularLab is a zero-dependency, trilingual (ES/EN/FR) teaching lab for ocular anatomy, refractive optics and visual-pathology simulation. It uses simplified models and is not a diagnostic tool. Run `node --test tests/*.test.js` to test (Node 20/22).
