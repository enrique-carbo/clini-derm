# Arquitectura

## Resumen

CliniDerm es una SPA offline-first. No hay backend: el navegador es el sistema de registro. La app se sirve como PWA y guarda los datos clínicos en IndexedDB, con `localStorage` para preferencias y el borrador en curso.

```text
UI (React)
  └─ Zustand (slices + selectores)
       ├─ db/repository.ts ── Dexie ── IndexedDB
       └─ persist (localStorage: preferencias + borrador)
```

## Estructura

```text
src/
  components/ui/        Primitivos (Button, Card, Input, Modal, Select, Tabs, ConfirmDialog…)
  components/layout/    AppShell, TopBar, Sidebar, navegación móvil, banners
  features/
    pathology/          Registro de patologías y escalas disponibles
    patients/           Pacientes, historial, backups
    reports/            PDF, Markdown, CSV y vista previa
    scales/             Calculadoras, fórmulas, tipos, numeración de lesiones y tests
  db/                   Dexie, repositorio local, cifrado y backups
  hooks/                Hooks globales (online, tema, PWA, almacenamiento persistente)
  lib/                  i18n, utilidades, versiones
  locales/              Traducciones es/en por namespace
  store/                Zustand: slices, tipos y selectores atómicos
```

Regla: un componente de `features/` puede importar de `components/ui`, `lib`, `store` y `db`; los primitivos de `ui` no conocen el dominio clínico.

## Estado

- Store único en `src/store/index.ts`, compuesto por slices:
  - `settingsSlice`: tema, idioma, patología activa, perfil del facultativo.
  - `uiSlice`: vista, escala activa, modales y toast.
  - `clinicalSlice`: pacientes, evaluaciones, borrador y acciones clínicas.
  - `connectivitySlice`: estado online/offline para el aviso visual.
- Los componentes usan **selectores atómicos** (`selectDraft`, `selectPatients`…) o funciones estables del store; nunca desestructuran el store completo.
- `persist` guarda solo: tema, idioma, patología activa, paciente seleccionado, perfil y **borrador**. El resto se reconstruye desde IndexedDB.
- `version: 2` + `migrate`: descarta borradores de esquemas antiguos.

## Persistencia local

- Dexie `cliniderm_db`, versión 2:
  - `patients`: `id, recordId, fullName, updatedAt`.
  - `assessments`: `id, patientId, pathology, visitDate, updatedAt`.
  - La antigua tabla `syncQueue` se eliminó; no hay cola de sincronización.
- `src/db/repository.ts` es la única puerta de escritura a Dexie. No llames a `db.*` desde componentes.
- Al guardar una evaluación se recalcula `scores` desde el borrador y se persiste el registro completo.

## Borrador y guardado

- El borrador es la evaluación en edición. Se persiste en `localStorage`, así que recargar, cerrar el navegador o actualizar la PWA no pierde trabajo.
- `draftState.ts` distingue:
  - `hasDraftContent`: hay algo introducido (escalas, notas, lesión).
  - `hasUnsavedChanges`: el borrador difiere del registro guardado con su mismo `id`.
- Guardar:
  1. Exige paciente y al menos una escala realmente evaluada de la patología activa.
  2. Muestra un diálogo de confirmación con paciente, fecha y escalas.
  3. Nunca inventa una evaluación vacía.
- Acciones destructivas:
  - "Nueva evaluación" confirma solo si hay cambios sin guardar.
  - "Reiniciar escalas" confirma si hay escalas evaluadas.
  - Cada "Reiniciar escala" de una calculadora confirma si la escala tiene datos (`pendingScaleReset`).
  - Los registros ya guardados no se modifican.

## Interfaz y accesibilidad

- `components/ui/Modal`: atrapa el foco, respeta `autofocus`, cierra con Escape, bloquea el scroll y restaura el foco al cerrar.
- Navegación con `aria-label` traducido y objetivos táctiles de 44 px en móvil.
- El banner de actualización de la PWA usa `z-40`, por debajo de los modales (`z-50`), para no tapar sus botones en pantallas pequeñas.
- Las cabeceras de las calculadoras permiten envolver el bloque de puntuación y el botón de reinicio: evita desbordamiento horizontal en 390 px. Cubierto por `e2e/mobile.spec.ts` con emulación móvil real (`isMobile`).

## PWA

- `vite-plugin-pwa` con `registerType: 'prompt'` e `injectRegister: null`.
- El registro se hace desde `useServiceWorkerUpdate` (`virtual:pwa-register`).
- Una versión nueva muestra un banner ("Actualizar ahora / Más tarde") y **nunca recarga sola**.
- El borrador persistente hace seguro el reload, pero la decisión sigue siendo del usuario.

## i18n y tema

- `react-i18next` con backend de carga diferida; namespaces `common`, `scales`, `report`.
- Idiomas `es` (fallback) y `en`; paridad de claves obligatoria.
- Las fuentes se autoalojan en `public/fonts/` y se declaran en `index.css`: cero peticiones a servicios externos.
- CSP: en producción un plugin de Vite inyecta un `<meta>` con `script-src 'self'` y el hash del único script inline del tema; en desarrollo se aplica por cabecera con permisos relajados para HMR.
- El favicon cambia entre `logo1.svg` (claro) y `logo2.svg` (oscuro) según el tema resuelto; los iconos PWA derivan del logo claro y el manifiesto usa `#122945` / `#d5dff2`.

## Informes y versiones

- `pdfGenerator` se importa dinámicamente desde la vista previa: jsPDF/html2canvas no se descargan hasta que se pulsa "Descargar PDF".
- Las calculadoras y la barra de lesiones se registran en `features/scales/scaleComponents.ts` con `React.lazy`: solo se carga la escala abierta. Nunca las importes estáticamente en `ScaleWorkbench`.
- Todo informe incluye descargo clínico, fecha y versiones:
  - `APP_VERSION`: `package.json`, inyectada por Vite (`__APP_VERSION__`).
  - `CLINIMETRIC_ENGINE_VERSION`: `src/lib/appInfo.ts`, manual.
- Cada evaluación guarda ambas versiones al guardarse; el informe usa **las del registro** (`getAssessmentVersions`) con fallback para registros antiguos. Así un cambio de fórmula posterior no reescribe la procedencia de puntuaciones pasadas.
- El CSV y los informes son **texto plano**: contienen datos identificativos. No son backups cifrados.

## Robustez

- `ErrorBoundary` envuelve la aplicación en `main.tsx`: ante un error de render muestra un mensaje y un botón de recarga en lugar de una pantalla en blanco. Los datos guardados y el borrador persisten.

## Pruebas

- Vitest para módulos puros: fórmulas, invariantes, numeración e identidad de lesiones, estado del borrador y criptografía.
- Vitest usa `vitest.config.ts` y excluye `e2e/` (los ejecuta Playwright).
- Playwright (`e2e/clinical-flow.spec.ts`) cubre el flujo crítico: paciente → PASI → guardado → historial → PDF y el ciclo de backup cifrado → restauración.
- CI en `.github/workflows/ci.yml`: install, lint, tests, build y E2E.

## Deuda conocida

- Cifrado en reposo (IndexedDB/localStorage) y bloqueo por inactividad.
- Sin auditoría de acceso ni autenticación: la seguridad depende del dispositivo y del cifrado de disco.
