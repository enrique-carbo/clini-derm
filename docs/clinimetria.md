# Clinimetría

> **Aviso:** herramienta de apoyo a la decisión. Los resultados no sustituyen el juicio clínico, el diagnóstico ni el tratamiento.

## Fuente de verdad y versionado

- Las fórmulas, pesos y umbrales viven en `src/features/scales/calculators.ts`.
- La UI solo presenta datos y llama a esas funciones.
- `CLINIMETRIC_ENGINE_VERSION` (`src/lib/appInfo.ts`) debe subirse **en el mismo cambio** que altere una fórmula, un peso, un umbral o una variante de instrumento.
- Cada evaluación guarda `engineVersion` y `appVersion` en el momento del guardado. El informe imprime **las versiones del registro**, no las del código actual, para no atribuir puntuaciones antiguas a reglas nuevas (`getAssessmentVersions` en `features/reports`). Los registros anteriores a 0.1.0 usan las constantes actuales como fallback.
- Si esta tabla y el código discrepan, manda el código y hay que corregir la tabla.

## Escalas por patología

| Patología | Escala | Rango | Cálculo / nota |
| --- | --- | --- | --- |
| Psoriasis | PASI | 0.0 – 72.0 | Σ peso_región × (E+I+D) × área; pesos 0.1/0.2/0.3/0.4; E/I/D 0–4; área 0–6 |
| Psoriasis | BSA | 0 – 100 % | Suma de regiones con topes 9/18/18/18/36/1 |
| Psoriasis | PGA | 0 – 4 | Valor único |
| Psoriasis | DLQI | 0 – 30 | 10 ítems × 0–3 |
| Psoriasis | NAPSI | 0 – 80 (diana 0–8) | 10 uñas × 8 hallazgos (4 matriz + 4 lecho) |
| Dermatitis atópica | EASI | 0.0 – 72.0 | Σ peso × (E+I+Ex+L) × área; signos 0–3; área 0–6; pesos adulto 0.1/0.2/0.3/0.4 |
| Dermatitis atópica | EASI (<8 años) | 0.0 – 72.0 | Pesos 0.2/0.2/0.3/0.3 |
| Dermatitis atópica | SCORAD | 0.0 – 103.0 | A/5 + 7B/2 + C; A extensión 0–100 %, B intensidad 0–18, C prurito+sueño 0–20 |
| Dermatitis atópica | POEM | 0 – 28 | 7 ítems × 0–4 |
| Dermatitis atópica | EVA prurito | 0.0 – 10.0 | Escala analógica |
| Dermatoscopia | ABCD de Stolz | 1.00 – 8.90 | TDS = 1.3·A + 0.1·B + 0.5·C + 0.5·D |
| Dermatoscopia | 7 puntos | 0 – 10 | 3 criterios mayores ×2 + 4 menores ×1 |
| Dermatoscopia | Menzies | 0 – 9 | 9 criterios positivos; reglas benignas: simetría o color único |
| Dermatoscopia | 3 puntos | 0 – 3 | Suma de criterios |
| Dermatoscopia | Chaos & Clues | 0 – 8 | Sospechoso si hay caos y ≥1 pista |
| Alopecia areata | SALT | 0 – 100 % | Σ % afectación × peso (vértice 0.4, occipital 0.24, temporales 0.18) |
| Alopecia areata | AASc | 0 – 2 | Nivel base por SALT (≤20 / <50 / ≥50); ≥1 modificador sube un nivel |
| Alopecia areata | Predictiva | −3 – +2 | Marcadores negativos −1 (puntos negros, pelos rotos, en signo de exclamación); positivos +1 |
| Hidradenitis | IHS4 | ≥ 0 | Nódulos×1 + abscesos×2 + túneles drenantes×4 |
| Hidradenitis | Hurley | I – III | Estadio |
| Hidradenitis | HS-IGA | 0 – 5 | Valor único |
| Hidradenitis | EVA dolor | 0.0 – 10.0 | Escala analógica |
| Urticaria | UAS7 | 0 – 42 | 7 días × (habones 0–3 + prurito 0–3) |
| Urticaria | UCT | 0 – 16 | 4 ítems × 0–4 |
| Acné | GAGS | 0 – 44 | Σ factor_región × grado (0–4); factores 2/2/2/1/1/3 |
| Acné | Acne IGA | 0 – 4 | Valor único |
| Vitíligo | VASI | 0.00 – 100.00 | Σ unidades_mano × % despigmentación; topes 9/4/14/33/36/4 |
| Vitíligo | VES | 0.0 – 87.5 % | 19 áreas (pesos suman 100) × factor de grado (0, 0.025, 0.15, 0.375, 0.625, 0.875) |

## Referencias orientativas

**Revisar con el responsable clínico antes de usarlas como bibliografía formal.** El código implementa los instrumentos; las citas son una guía, no una validación.

| Escala | Referencia |
| --- | --- |
| PASI | Fredriksson & Pettersson, 1978 |
| DLQI | Finlay & Khan, 1994 |
| NAPSI | Rich & Scher, 2003 |
| EASI | Hanifin et al., 2001 |
| SCORAD | European Task Force on Atopic Dermatitis, 1993 |
| POEM | Charman et al., 2002 |
| ABCD de Stolz | Stolz et al., 1994 |
| 7 puntos | Argenziano et al., 1998 |
| Menzies | Menzies et al., 1996 |
| SALT | Olsen et al., 2004 |
| IHS4 | Zouboulis et al., 2017 |
| Hurley | Hurley, 1959 |
| GAGS | Doshi et al., 1997 |

**Pendiente de verificación:** BSA, PGA, EVA (prurito y dolor), 3 puntos, Chaos & Clues, AASc, puntuación predictiva de alopecia areata, HS-IGA, UAS7, UCT, Acne IGA y VES.

## Bandas de severidad

Implementadas en `getSeverityLevel`. Si cambias una, actualiza esta tabla y sube la versión del motor.

| Escala | Bandas |
| --- | --- |
| PASI | 0 aclarado · <10 leve · <20 moderado · ≥20 grave |
| BSA | 0 · <3 leve · ≤10 moderado · >10 grave |
| DLQI | ≤1 nada · ≤5 pequeño · ≤10 moderado · ≤20 muy grande · >20 extremadamente grande |
| NAPSI | 0 · ≤15 leve · ≤40 moderado · >40 grave |
| EASI | 0 · ≤1 mínimo · ≤7 leve · ≤21 moderado · ≤50 grave · >50 muy grave |
| SCORAD | 0 · <25 leve · ≤50 moderado · >50 grave |
| POEM | ≤2 aclarado · ≤7 leve · ≤16 moderado · ≤24 grave · >24 muy grave |
| IHS4 | 0 · ≤3 leve · ≤10 moderado · >10 grave |
| SALT | 0 · ≤20 leve · <50 moderado · ≥50 grave |
| GAGS | 0 · ≤18 leve · ≤30 moderado · ≤38 grave · >38 muy grave |
| UAS7 | 0 · ≤6 bien controlada · ≤15 leve · ≤27 moderada · >27 grave |
| UCT | 16 control total · ≥12 bien controlada · <12 mal controlada |
| VASI / VES | 0 · <5 leve · <25 moderado · ≥25 grave |
| ABCD Stolz | <4.75 benigno · 4.75–5.45 seguimiento · >5.45 alta sospecha |
| 7 puntos | <3 bajo riesgo · ≥3 sospechoso |
| 3 puntos | <2 benigno · ≥2 sospechoso |

## Variantes y decisiones documentadas

- **Identidad de lesión**: cada lesión tiene `lesionId` estable y un `lesionNumber`; la etiqueta puede renombrarse sin romper la comparación con el basal (`isSameLesion`). Los registros antiguos se migran al primer guardado, agrupando por etiqueta.
- **VASI** usa el modelo de unidades mano (9/4/14/33/36/4), no la distribución porcentual clásica 10/20/30/40. El T-VASI va de 0 a 100. La **F-VASI** que muestra el informe es el subtotal de cabeza/cuello (máximo 9 en este modelo), no un porcentaje facial independiente.
- **Menzies**: si se cumple una regla benigna, `computeSummaryScores` guarda 0 aunque existan criterios positivos, para reflejar el resultado del cribado. Es un comportamiento conocido: no conserva el conteo positivo en el resumen.
- **PASI**: el total se calcula con los valores en crudo y se redondea a 1 decimal; los subtotales se redondean solo para visualización.
- **EASI**: los signos son 0–3 (no 0–4) y el área 0–6. El máximo es 72, no 144.
- **SCORAD**: la extensión A llega a 100 %, pero el total máximo es ~103 por la fórmula.
- **NAPSI**: el modo diana puntúa una sola uña (0–8); el total suma las 10 (0–80).
- **BSA**: los topes regionales suman exactamente 100 %.

## Checklist para cambiar o añadir una escala

1. Tipos en `src/features/scales/types.ts`.
2. Fórmula y constantes en `calculators.ts`; exporta `createEmpty…` si aplica.
3. Acción en `clinicalSlice` que marque `evaluatedScales`.
4. UI en `features/scales`, con textos en `locales/es|en/scales.json`.
5. Rango en `pdfGenerator` y `markdownGenerator`.
6. Tests de fórmula e invariantes (máximo, clampings, sumas).
7. Actualizar esta tabla y `docs/arquitectura.md` si cambia el flujo.
8. Subir `CLINIMETRIC_ENGINE_VERSION`.
