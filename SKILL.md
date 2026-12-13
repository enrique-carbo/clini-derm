# CliniDerm — Guía del proyecto

Reglas prácticas para trabajar en este repositorio. Si el código y esta guía discrepan, manda el código; corrige la guía en el mismo cambio.

## Comandos

```bash
pnpm install
pnpm dev       # http://localhost:3000
pnpm lint      # tsc --noEmit
pnpm test      # Vitest
pnpm test:e2e  # Playwright (necesita `pnpm exec playwright install chromium`)
pnpm build
pnpm preview
```

Node `^20.19.0` o `>=22.12.0`. Gestor: pnpm 12. Sin variables de entorno.

## Arquitectura

- SPA React 19 + TypeScript estricto, Vite 8, Tailwind 4.
- `components/ui`: primitivos agnósticos (Button, Input, Modal, ConfirmDialog…). No conocen el dominio clínico.
- `features/*`: módulos autocontenidos (pathology, patients, reports, scales).
- `store/`: Zustand con slices (`settings`, `ui`, `clinical`, `connectivity`) y selectores atómicos.
- `features/scales/scaleComponents.ts`: registro `lazy` de calculadoras; **no importarlas estáticamente** en `ScaleWorkbench`.
- `db/`: Dexie + repositorio local. **Ningún componente escribe directamente en Dexie.**
- `lib/`: i18n, utilidades y versiones.
- `hooks/`: hooks globales.
- No metas lógica de negocio en componentes de layout.
- El generador de PDF se importa dinámicamente desde `ReportPreviewModal`; jsPDF/html2canvas no deben entrar en el bundle inicial.
- Las fuentes están en `public/fonts/` y la CSP se inyecta en el build de producción (hash del script inline del tema). No reintroduzcas recursos externos.

## Estado

- Store único en `src/store/index.ts`.
- Usa selectores atómicos (`selectDraft`, `selectPatients`…) o funciones estables del store. No desestructurar el store completo.
- `persist` guarda solo preferencias, perfil, paciente activo y borrador. No añadas datos derivados ni funciones.
- El borrador se conserva entre recargas. Si cambias su forma, sube la versión de `persist` y añade migración.

## Reglas clínicas

- Fórmulas, pesos y umbrales: **solo** en `src/features/scales/calculators.ts`.
- Un cambio de fórmula, peso, umbral o variante de instrumento exige:
  1. Tests de cálculo e invariantes.
  2. Actualizar `docs/clinimetria.md`.
  3. Subir `CLINIMETRIC_ENGINE_VERSION` en `src/lib/appInfo.ts`.
- Cada evaluación guarda `engineVersion`/`appVersion` al guardarse; los informes leen las versiones del registro (`getAssessmentVersions`). Nunca imprimas solo la versión actual del código.
- En dermatoscopia la lesión se identifica con `lesionId`; la etiqueta es solo presentación. Usa `isSameLesion` para comparar con el basal, nunca texto directo.
- No inventes evaluaciones: `saveDraftAssessment` solo guarda escalas realmente evaluadas y de la patología activa.
- Mantén los rangos de `pdfGenerator`/`markdownGenerator` sincronizados con las fórmulas.
- Variantes documentadas (VASI por unidades mano, Menzies con regla benigna, EASI 0–72) no se cambian sin decisión clínica explícita.

## Datos y privacidad

- Offline-first real: no hay backend. **No reintroduzcas una cola de sincronización ficticia** ni textos de "sincronizado".
- IndexedDB guarda pacientes/evaluaciones; `localStorage` guarda preferencias y el borrador.
- Las exportaciones de backup son cifradas (AES-256-GCM + PBKDF2). No añadas una exportación en claro sin una razón de peso y sin aviso explícito.
- PDF, Markdown y CSV son texto plano con datos identificativos: no son backups.
- WebCrypto y `crypto.randomUUID()` requieren HTTPS o localhost. No prometas funcionamiento por HTTP en LAN.
- No registres datos clínicos en consola, analítica ni servicios externos.

## Guardado y acciones destructivas

- Guardar exige paciente + al menos una escala evaluada; muestra diálogo de confirmación.
- "Nueva evaluación" solo confirma si `hasUnsavedChanges`; "Reiniciar escalas" confirma si hay escalas evaluadas.
- Los registros ya guardados no se modifican al reiniciar el borrador.
- Cualquier nueva acción destructiva debe usar `ConfirmDialog`.

## UI, i18n y accesibilidad

- Ningún texto visible hardcodeado: usa `react-i18next` (namespaces `common`, `scales`, `report`).
- Mantén paridad exacta de claves entre `es` y `en`.
- Usa variables CSS semánticas (`--surface-*`, `--text-*`, `--border-*`, `--accent`); nada de colores sueltos.
- Objetivos táctiles de 44 px en móvil, `aria-pressed`/`aria-selected` donde corresponda y foco visible.
- `ErrorBoundary` envuelve la app en `main.tsx`: muestra un mensaje y botón de recarga ante errores de render; no elimines el mensaje de recuperación del borrador.
- Los modales deben poder cerrarse con Escape y con el botón; el foco atrapado sigue pendiente (deuda conocida).
- Respeta `prefers-reduced-motion`.

## Informes

- Incluyen paciente, fecha, resultados, descargo clínico, `APP_VERSION` y `CLINIMETRIC_ENGINE_VERSION`.
- `APP_VERSION` viene de `package.json` vía `__APP_VERSION__` (Vite `define`); no la hardcodees.
- El PDF dibuja el pie (descargo, nota y paginación) en **todas** las páginas.

## Pruebas y calidad

- `pnpm lint` y `pnpm test` deben pasar antes de terminar.
- Tests actuales: fórmulas/invariantes, numeración e identidad de lesiones, estado del borrador, cifrado y E2E del flujo clínico (Playwright). Para lógica nueva, extrae módulos puros y testéalos; evita tests que dependan de Dexie o del DOM.
- No uses `any` ni `@ts-ignore`; el proyecto está libre de ambos.
- Mantén los cambios pequeños y revisables.

## Documentación

- `docs/README.md`: índice y principios.
- `docs/arquitectura.md`: capas, estado, persistencia.
- `docs/clinimetria.md`: escalas, fórmulas, bandas y versionado.
- `docs/datos-y-backups.md`: almacenamiento, cifrado y recuperación.
- Actualiza la documentación en el mismo commit que el cambio de comportamiento.

## Deuda conocida

- Cifrado en reposo y bloqueo por inactividad.
- Sin autenticación ni auditoría.
- Accesibilidad del `Modal`: focus trap y foco inicial/restaurado.
- Confirmación en "Reiniciar escala" de cada calculadora.
- Tests de store, backups e informes; ampliar E2E a todas las patologías.

## Evita

- Añadir dependencias de Google AI/GenAI mientras no se usen.
- Volver a mezclar gestión de pacientes con acciones de evaluación.
- Guardar PHI en servicios externos o logs.
- Cambiar fórmulas sin tests, documentación y versión del motor.
