Actúa como un Arquitecto de Software Senior especializado en Frontend moderno (React, TypeScript y Tailwind CSS). Necesito diseñar la estructura base (boilerplate) y las reglas de arquitectura para una aplicación web con los siguientes requisitos técnicos y de diseño:

### 1. Stack Tecnológico y Core
- **Framework:** React 19+ con TypeScript estricto (`strict: true`).
- **Build Tool:** Vite.
- **Estilos:** Tailwind CSS (usando variables CSS semánticas para escalabilidad).
- **Gestión de Estado (Zustand):** Zustand v5+ como única fuente de verdad para el estado global y de sesión, estructurado mediante el **patrón Slices** para modularidad, con selectores atómicos (evitando re-renders innecesarios) y middlewares (`persist`, `devtools`).
- **Offline-First & Persistencia:** PWA configurada (`vite-plugin-pwa`) con Service Workers para caché de assets. Integración híbrida de persistencia: Zustand `persist` conectado a `localStorage` para preferencias rápidas (tema, idioma) e **IndexedDB (Dexie.js)** como almacenamiento principal de datos complejos, sincronizado reactivamente con los stores de Zustand.
- **Internacionalización (i18n):** `react-i18next` configurado con carga diferida (lazy loading) de namespaces, detección de idioma del navegador y soporte inicial para Español (`es`) e Inglés (`en`). Ningún texto visible debe estar hardcodeado en los componentes.

### 2. Diseño Minimalista y Sistema de Temas (Light / Dark)
- **Estética:** Minimalista, funcional, con alto contraste, espaciado generoso y jerarquía visual clara. Evitar sombras pesadas o decoración innecesaria; priorizar bordes sutiles (`1px`) y superficies bien diferenciadas.
- **Theming:** Soporte completo para modo Claro, Oscuro y preferencia del Sistema, gestionado desde un slice de Zustand, persistido y aplicado sin parpadeo inicial (FOUC) mediante variables CSS en `:root` y `.dark` (ej. `--surface-base`, `--surface-raised`, `--text-primary`, `--border-subtle`, `--accent`).

### 3. Arquitectura de Componentes y Estado Escalable
Organiza el proyecto bajo una arquitectura modular orientada a funcionalidades (*Feature-based architecture* + *Atomic/UI primitives*):
- `src/components/ui/`: Primitivos reutilizables, accesibles (ARIA) y agnósticos al negocio (Button, Input, Card, Modal, Select).
- `src/features/`: Módulos autocontenidos con sus propios componentes, hooks, tipos, traducciones y slices locales si aplica.
- `src/store/`: Store central de Zustand compuesto por slices independientes (`uiSlice`, `settingsSlice`, `syncSlice`), con sus selectores tipados.
- `src/db/`: Configuración de Dexie/IndexedDB y capa de sincronización con Zustand.
- `src/hooks/`: Custom hooks globales (ej. `useOnlineStatus`, `useThemeEffect`).
- `src/lib/`: Cliente i18n y utilidades (`cn` con `clsx` + `tailwind-merge`).
- `src/locales/`: Archivos JSON estructurados por idioma y namespace.

### 4. Entregables esperados en tu respuesta
1. **Árbol de directorios completo** y justificación breve de cada carpeta.
2. **Arquitectura de Zustand:** Código ejemplo del store principal combinando al menos 2 slices (`settingsSlice` para tema/idioma y un slice de dominio/datos con cola de sincronización offline) usando selectores optimizados.
3. **Configuración de CSS / Tailwind** mostrando las variables semánticas para Light y Dark mode.
4. **Configuración base de i18n y puente Offline-First** (Zustand + Dexie + `useOnlineStatus`).
5. **Ejemplo de un componente UI primitivo** (ej. `Button.tsx` o `Card.tsx`) y un componente conectado al store.
6. **Reglas de oro (Coding Guidelines)** específicas para Zustand (ej. uso de selectores, evitar desestructurar el store completo) y escalabilidad.

Asegúrate de que todo el código sea limpio, tipado, sin dependencias innecesarias y listo para producción.

