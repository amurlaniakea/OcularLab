# Fuentes, verificación y límites del contenido

**Estado de revisión: pendiente de revisión por un profesional sanitario** (medicina, oftalmología u optometría).
OcularLab es una herramienta educativa con modelos simplificados; no sirve para diagnosticar ni tratar.

Fecha de la última comprobación de fuentes: **2026-12-11**.

## Cómo leer las tablas

| Estado | Significado |
|---|---|
| **Contrastado** | El valor se comparó con la fuente indicada (rango o cifra). |
| **Aproximado** | Simplificación didáctica declarada; el valor real difiere o varía mucho entre personas. |
| **Pendiente** | Aún no se ha contrastado con una fuente. No lo uses como dato de referencia. |
| **Ilustrativo** | Efecto gráfico cualitativo, sin parametrizar con datos clínicos. |

## Referencias

- **[R1]** Machado GM, Oliveira MM, Fernandes LAF. A Physiologically-based Model for Simulation of Color Vision Deficiency. *IEEE Trans Vis Comput Graph.* 2009;15(6):1291-1298. doi:[10.1109/TVCG.2009.113](https://doi.org/10.1109/TVCG.2009.113)
- **[R2]** Machado GM, Oliveira MM, Fernandes LAF. Matrices de simulación precalculadas (Tabla 1), página del grupo, UFRGS: <https://www.inf.ufrgs.br/~oliveira/pubs_files/CVD_Simulation/CVD_Simulation.html> (consultada 2026-12-11).
- **[R3]** Hofstetter HW. Useful age-amplitude formula. *Optom World.* 1950;38:42-45. (Fórmula confirmada en fuentes secundarias; el artículo original no se ha consultado.)
- **[R4]** Le Grand Y, El Hage SG. *Physiological Optics.* Springer Series in Optical Sciences, vol. 13. Berlín: Springer; 1980. ISBN 978-3-540-09919-2. doi:[10.1007/978-3-540-39053-4](https://doi.org/10.1007/978-3-540-39053-4) (referencia de óptica del ojo y esquemas de ojo; no consultada página a página).
- **[R5]** American Academy of Ophthalmology. *Basic and Clinical Science Course (BCSC), Sección 2: Fundamentals and Principles of Ophthalmology*, edición 2024-2025. ISBN 978-1-68104-784-3. (Referencia recomendada; no consultada página a página.)
- **[R6]** American Academy of Ophthalmology. *BCSC, Sección 3: Clinical Optics and Vision Rehabilitation*, edición 2024-2025. ISBN 978-1-68104-785-0. (Referencia recomendada; no consultada página a página.)
- **[R7]** AAO EyeWiki. *Eye in Numbers*. <https://eyewiki.aao.org/Eye_in_Numbers> (consultada 2026-12-11).
- **[R8]** Masoudi A, Ahmadzadeh H. Cornea Anatomy. IntechOpen; 2026. doi:[10.5772/intechopen.1018651](https://doi.org/10.5772/intechopen.1018651) (capítulo en línea; consultada 2026-12-11).

## Geometría anatómica (estación 1)

| Dato en OcularLab | Valor usado | Fuente | Estado |
|---|---|---|---|
| Longitud axial del ojo adulto | 24,0 mm | [R7] (23-25 mm) | Contrastado |
| Radios de la córnea (anterior / posterior) | 7,8 mm / 6,5 mm (el dibujo usa 6,65 mm) | [R8] | Contrastado (el dibujo suaviza el radio posterior) |
| Índices de refracción | córnea 1,376; humor acuoso y vítreo 1,336 | [R8] | Contrastado |
| Espesor corneal central | 0,55 mm | [R7] (≈ 540 µm), [R8] (≈ 0,5 mm) | Contrastado |
| Espesor corneal hacia el limbo | ≈ 0,8-1,2 mm en el dibujo | [R7] (0,7-1,0 mm), [R8] (≈ 0,65-0,7 mm) | Aproximado (las superficies esféricas exageran la periferia) |
| Diámetro corneal / limbal | 11,7 mm (semicuerda 5,85 mm) | [R8] (11-12 mm), [R7] (11-12,5 mm según la medida) | Contrastado (dentro del rango) |
| Profundidad de la cámara anterior | 3,1 mm | [R7] (≈ 3 mm) | Contrastado (≈) |
| Volumen del humor acuoso | 0,25 mL | [R7] (260 µL) | Contrastado |
| Espesor del iris | 0,4 mm | [R7] (0,35-0,45 mm) | Contrastado |
| Espesor de la esclerótica | 0,6 mm | [R7] (0,3-0,6 mm según la zona) | Aproximado (valor máximo, por legibilidad) |
| Diámetro del cristalino | 9,2 mm | [R7] (adulto 8,5-9,7 mm) | Contrastado |
| Potencia e índice del cristalino | ≈ 19 D; n ≈ 1,4 | [R7] (≈ 20 D; n ≈ 1,4) | Contrastado (≈) |
| Espesor del cristalino y radios (10 mm / 6 mm) | 3,8 mm; 9,4 mm y 6,0 mm en el dibujo | — | Pendiente |
| Papila 15° nasal, fóvea 5° temporal, ora serrata a 48°, coroides 0,35 mm, retina 0,3 mm, procesos ciliares y zónula | — | — | Pendiente (ilustrativo) |
| Presión intraocular normal (ficha del humor acuoso) | 10-21 mmHg | — | Pendiente |

## Óptica (estación 2)

| Dato en OcularLab | Valor usado | Fuente | Estado |
|---|---|---|---|
| Ojo reducido | n′ = 1,336; ojo de referencia de 59 D y 24 mm; desplazamiento del plano principal calibrado en 1,36 mm | [R4], [R6] (convención) | Aproximado (derivado para que el ojo de referencia sea emétrope) |
| Potencias | córnea 40 D + cristalino 19 D | — | Aproximado: la bibliografía sitúa la córnea en torno a 43 D y el ojo completo en ≈ 60 D; aquí se agrupan en 59 D, sin equivalencia estructura a estructura |
| ≈ 2,5 D por milímetro de longitud axial | resultado del modelo | — | Pendiente de cita (los tests lo comprueban entre 2,0 y 3,2 D/mm) |
| Lente correctora a 12 mm del plano principal | F / (1 − d·F) | [R6] | Aproximado (derivación paraxial estándar, comprobada con trazado de rayos en los tests) |
| Amplitud de acomodación | 18,5 − 0,30 × edad (D) | [R3] | Contrastado (fórmula); es una media poblacional con gran dispersión |
| Astigmatismo | regular, meridianos vertical y horizontal fijos | [R4] | Aproximado (sin eje oblicuo) |

## Visión del color y patologías (estación 3)

| Dato en OcularLab | Valor usado | Fuente | Estado |
|---|---|---|---|
| Matrices de protanopía, deuteranopía y tritanopía | las 30 matrices con severidades 0,1-1,0 de la Tabla 1 | [R1], [R2] | Contrastado: transcritas y comparadas con [R2]; los tests comprueban que cada fila suma 1 y valores de referencia calculados aparte |
| Severidad menor que 1,0 | tricromacia anómala (protanomalía, deuteranomalía, tritanomalía) | [R1] | Contrastado |
| Cataratas, glaucoma y degeneración macular | velo y pérdida de contraste, viñeteado, escotoma central | — | Ilustrativo |
| Escena de prueba (optotipo, rejilla de Amsler) | — | — | Ilustrativo (el optotipo no está calibrado a una escala de agudeza real) |

## Fichas descriptivas (histología, fisiología, clínica)

Las fichas de las 11 estructuras (córnea, humor acuoso, iris, cuerpo ciliar y zónula, cristalino, humor vítreo, esclerótica, coroides, retina, mácula y fóvea, nervio óptico) tienen estado **Pendiente**: aún no se contrastaron frase a frase con una fuente. Para esa revisión se recomienda la sección 2 del BCSC de la AAO [R5] (fundamentos) y las secciones 8, 9, 10, 11 y 12 (enfermedades externas y córnea; uveítis; glaucoma; cristalino y catarata; retina y vítreo), que no se han consultado para este repositorio.

## Límites conocidos

- Los modelos no incluyen aberraciones, difracción ni cambios del tamaño de la pupila.
- Ver con una simulación no equivale a la experiencia de una persona con esa condición.
- Las simulaciones del color no sustituyen a una prueba diagnóstica de visión del color.
- Las cifras de una persona concreta pueden diferir mucho de los valores medios.

## Cómo proponer una corrección

Abre una *issue* en <https://github.com/amurlaniakea/OcularLab/issues> indicando el dato, la fuente (con DOI, ISBN o enlace) y, si procede, la página.
