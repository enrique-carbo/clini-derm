# CliniDerm — Clinimetría Dermatológica

Aplicación web **offline-first** para registrar evaluaciones clinimétricas dermatológicas por paciente, seguir su evolución longitudinal y exportar informes en PDF o Markdown.

Los datos clínicos viven **solo en el dispositivo** (IndexedDB). No hay servidor, ni cuentas, ni transmisión de datos. Las copias de seguridad se exportan **cifradas con AES-256-GCM**.

> **Aviso clínico:** CliniDerm es una herramienta de apoyo a la decisión. Los resultados no sustituyen el juicio clínico, el diagnóstico ni el tratamiento médico.

## Qué incluye

- Registro de pacientes y visitas con historial longitudinal.
- Comparación contra la visita basal (incluye PASI 75/90) con lesiones de dermatoscopia identificadas de forma estable.
- Informes PDF y Markdown con descargo, versiones y paginación.
- Exportación CSV del historial.
- Copias de seguridad cifradas con contraseña y restauración (también acepta backups antiguos sin cifrar).
- PWA instalable: funciona sin conexión y avisa cuando hay una versión nueva, sin recargar sola.
- Interfaz en español e inglés, tema claro/oscuro/sistema.
- Borrador persistente: recargar o actualizar la app no pierde la evaluación en curso.
- Carga bajo demanda: cada calculadora y el generador de PDF se descargan solo cuando se usan. Fuentes autoalojadas y CSP en producción.

## Escalas por patología

| Patología | Escalas |
| --- | --- |
| Psoriasis | PASI, BSA, PGA, DLQI, NAPSI |
| Dermatitis atópica | EASI, SCORAD, POEM, EVA prurito, BSA, PGA, DLQI |
| Dermatoscopia | ABCD de Stolz, 7 puntos, Menzies, 3 puntos, Chaos & Clues |
| Alopecia areata | SALT, AASc, puntuación predictiva |
| Hidradenitis supurativa | IHS4, Hurley, HS-IGA, DLQI, EVA dolor |
| Urticaria crónica | UAS7, UCT, DLQI |
| Acné | GAGS, Acne IGA, DLQI |
| Vitíligo | VASI, VES, DLQI |

## Stack

- React 19 + TypeScript estricto
- Vite 8 + Tailwind CSS 4
- Zustand (slices, `persist`, selectores atómicos)
- Dexie / IndexedDB para datos clínicos
- react-i18next (carga diferida de traducciones)
- jsPDF para informes
- vite-plugin-pwa (Workbox)
- Vitest

## Requisitos

- Node.js `^20.19.0` o `>=22.12.0`
- pnpm 12 (`corepack enable` o instala pnpm)

## Puesta en marcha

```bash
pnpm install
pnpm dev
```

La app queda en `http://localhost:3000`. No requiere variables de entorno.

## Scripts

| Comando | Descripción |
| --- | --- |
| `pnpm dev` | Servidor de desarrollo con HMR. |
| `pnpm build` | Build de producción en `dist/`. |
| `pnpm preview` | Sirve el build localmente. |
| `pnpm lint` | Comprobación de tipos (`tsc --noEmit`). |
| `pnpm test` | Tests unitarios con Vitest. |
| `pnpm test:e2e` | Tests de extremo a extremo con Playwright (flujo clínico y backups). |
| `pnpm clean` | Borra `dist/` y `dev-dist/`. |

## Datos y privacidad

- **Pacientes, visitas y borrador**: IndexedDB, con el tema/idioma/perfil en `localStorage`.
- **Sin backend**: nada sale del dispositivo salvo que exportes un informe o un backup.
- **Backups cifrados**: AES-256-GCM con clave derivada por PBKDF2-HMAC-SHA256 (600.000 iteraciones) y salt/IV aleatorios. La contraseña no se almacena; **si se olvida, el archivo no se puede recuperar**.
- **Contexto seguro**: WebCrypto solo existe en HTTPS o `localhost`. Si se sirve por HTTP en una LAN, el cifrado y la generación de identificadores fallan de forma explícita.
- **Almacenamiento persistente**: se solicita con `navigator.storage.persist()`, pero el navegador decide. Si lo deniega, la app lo advierte en Copia de seguridad: mantén backups actualizados.
- Los backups son la única forma de mover datos a otro dispositivo.

## Informes y versionado

Cada informe incluye:

- Descargo de responsabilidad clínica.
- Versión de la aplicación (`package.json`, inyectada en el build) y del motor clinimétrico (`src/lib/appInfo.ts`), **selladas en cada evaluación** e impresas en el informe. El motor se sube a mano cuando cambia una fórmula, un umbral o una variante.
- Fecha de emisión y paginación.

## Documentación

- [Índice](docs/README.md)
- [Arquitectura](docs/arquitectura.md)
- [Clinimetría](docs/clinimetria.md)
- [Datos y backups](docs/datos-y-backups.md)

## Estructura

```text
src/
  components/ui/        Primitivos accesibles y agnósticos (Button, Input, Modal...)
  components/layout/    Shell, navegación, banners
  features/
    pathology/          Registro de patologías y escalas
    patients/           Pacientes, historial, backups
    reports/            PDF, Markdown, CSV, vista previa
    scales/             Calculadoras, fórmulas, tipos y tests
  db/                   Dexie, repositorio local, cifrado, backups
  hooks/                Hooks globales
  lib/                  i18n, utilidades, versiones
  locales/              Traducciones es/en
  store/                Zustand (slices y selectores)
```

## Pruebas

```bash
pnpm test
```

La suite cubre las fórmulas clinimétricas, las invariantes anatómicas, la numeración e identidad de lesiones, el estado del borrador y el cifrado. Los E2E cubren el flujo clínico y el ciclo de backup. CI ejecuta lint, tests, build y E2E en cada cambio.

## Despliegue

1. `pnpm build`
2. Sirve `dist/` por **HTTPS** (obligatorio para WebCrypto y PWA).
3. Comprueba que el service worker se registra y que la app carga sin conexión.

### Cloudflare Pages

- Rama de producción: `main`.
- Comando de instalación: `pnpm install --frozen-lockfile`.
- Comando de build: `pnpm build`.
- Directorio de salida: `dist`.
- Node: 22 (fijado en `.nvmrc`); el proyecto exige `^20.19.0 || >=22.12.0`.
- La integración con GitHub debe estar conectada en *Settings → Builds & deployments / Git connection*. Si aparece el aviso *"This project is disconnected from your Git account"*, los pushes no disparan despliegues: hay que reconectar y pulsar *Retry deployment*.

## Estado

Versión `0.1.0` (pre-release). Pendiente: cifrado en reposo (IndexedDB/localStorage) y auditoría de acceso.
