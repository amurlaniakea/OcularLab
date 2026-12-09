# OcularLab — Laboratorio Visual del Ojo Humano

> *«Tecnósfera al servicio de la Biósfera.» — «La Paz Es El Camino.»*

**OcularLab** es una plataforma educativa interactiva, de código abierto y sin dependencias externas (`0-deps`), diseñada para estudiantes de medicina, optometría y ciencias de la visión sobre HTML5 Canvas 2D.

- **Demo en vivo:** https://amurlaniakea.github.io/OcularLab/
- **Repositorio:** https://github.com/amurlaniakea/OcularLab
- **Autor / Blog:** MagoPredator SPAIN — https://dev.to/magopredator (`amurlaniakea`)
- **Licencia:** `AGPL-3.0-or-later`

## Módulos y pruebas

- **Estaciones:** Anatomía ocular interactiva, óptica y refracción (`computeOpticsMetrics`, `applyOpticsPreset`, `renderOpticsCanvas`) y filtros patológicos (`transformRgbForPathology`, `renderPathologyCanvas`).
- **Pruebas:** `node --test --test-reporter=spec` (automatizadas en `.github/workflows/test.yml`).
- **Servidor local:** `python3 -m http.server 8000`
