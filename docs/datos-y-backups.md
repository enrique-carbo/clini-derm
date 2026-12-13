# Datos y backups

## Dónde viven los datos

| Almacén | Contenido | Clave |
| --- | --- | --- |
| IndexedDB (`cliniderm_db`, Dexie v2) | Pacientes y evaluaciones | `patients`, `assessments` |
| `localStorage` | Preferencias, paciente activo, perfil y **borrador en curso** | `cliniderm-settings` (Zustand `persist`, versión 2) |
| `localStorage` | Idioma detectado por i18n | `cliniderm-lang` |

- No hay backend, cuentas ni sincronización remota.
- La base local **no está cifrada**. La confidencialidad en el dispositivo depende del cifrado de disco y del bloqueo de sesión del sistema operativo.
- El borrador también vive en `localStorage`; contiene datos clínicos mientras haya una evaluación en edición.

## Ciclo de vida

- **Paciente**: alta/edición desde el modal; eliminarlo borra en cascada sus evaluaciones.
- **Evaluación**: se guarda solo con paciente y al menos una escala evaluada de la patología activa. Los `scores` se recalculan y se sellan con `engineVersion`/`appVersion`. En dermatoscopia se asigna `lesionId`/`lesionNumber`; los registros legacy se migran al primer guardado.
- **Borrador**: se conserva al recargar; "Nueva evaluación" lo reinicia (con confirmación si hay cambios sin guardar).
- **Importación**: modo `merge` (añade/actualiza por `id`) o `replace` (vacía pacientes y evaluaciones y carga el backup).

## Formato del backup cifrado

La exportación genera un sobre JSON:

```json
{
  "app": "cliniderm",
  "format": "cliniderm-encrypted-backup",
  "encryption": {
    "version": 1,
    "algorithm": "AES-GCM",
    "kdf": "PBKDF2",
    "hash": "SHA-256",
    "iterations": 600000,
    "salt": "<base64>",
    "iv": "<base64>"
  },
  "payload": "<base64 del JSON cifrado>"
}
```

- El payload contiene el backup completo (`patients`, `assessments`, `schemaVersion`, `exportedAt`).
- **AES-256-GCM**: confidencialidad e integridad; una contraseña incorrecta o un archivo manipulado no descifran.
- **PBKDF2-HMAC-SHA256** con 600.000 iteraciones, salt aleatorio de 16 bytes e IV de 12 bytes por exportación.
- Contraseña mínima: 8 caracteres. **No se almacena en ningún sitio.**
- Nombre de archivo: `cliniderm-backup-YYYY-MM-DD.encrypted.json`.

### Importación

- Detecta automáticamente sobres cifrados y backups antiguos en texto plano.
- Los backups antiguos siguen siendo compatibles.
- Un archivo cifrado pide la contraseña; si es incorrecta, muestra un error explícito.
- Se valida el esquema y la forma de cada paciente/evaluación antes de escribir.

## Lo que NO está cifrado

- La base IndexedDB y el borrador en `localStorage`.
- Los informes **PDF y Markdown** y la exportación **CSV**: son texto plano con datos identificativos. No son backups; trátalos como documentos clínicos.
- El nombre del archivo de backup no incluye datos del paciente, pero el contenido sí (cifrado).

## Contexto seguro y almacenamiento

- `crypto.subtle` solo existe en **HTTPS o localhost**. Servir la app por HTTP en una LAN impide cifrar y también rompe `crypto.randomUUID()`.
- `navigator.storage.persist()` se solicita al abrir la app, pero el navegador puede denegarlo. Si lo deniega, el modal de backup muestra un aviso: el navegador podría liberar espacio y borrar la base local.
- Instalar la PWA y usar el navegador con regularidad mejora las probabilidades de que el almacenamiento persistente se conceda, pero no lo garantiza.

## Buenas prácticas operativas

1. Exportar un backup cifrado al final de cada jornada (o tras cada alta relevante).
2. Guardar el archivo fuera del dispositivo (servidor del centro, unidad cifrada).
3. Usar una contraseña robusta y gestionada por el centro; recordar que **no hay recuperación**.
4. Probar la restauración periódicamente en un navegador de prueba.
5. Activar cifrado de disco y bloqueo de sesión en el equipo.
6. No enviar informes PDF/Markdown/CSV por canales no seguros.
7. Antes de cambiar de dispositivo, exportar e importar el backup; no hay sincronización.

## Recuperación y límites

- **Contraseña olvidada = backup irrecuperable.** No hay servidor ni clave de recuperación.
- Borrar los datos del navegador elimina la base local y el borrador.
- No hay autenticación ni auditoría: cualquiera con acceso al perfil del navegador y al equipo puede abrir la app.
- En equipos compartidos, el cifrado en reposo (nivel 2) y el bloqueo por inactividad siguen pendientes.
- Sustituir la base con un backup `replace` no borra los backups antiguos que ya hayas exportado; su retención es responsabilidad del centro.
