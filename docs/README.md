# Documentación de CliniDerm

Documentación mínima y viva del proyecto. Si el código y estos documentos discrepan, **manda el código**: actualiza el documento en el mismo cambio.

## Índice

- [Arquitectura](arquitectura.md) — capas, estado, persistencia y convenciones.
- [Clinimetría](clinimetria.md) — escalas, fórmulas, rangos, invariantes y versionado.
- [Datos y backups](datos-y-backups.md) — almacenamiento local, cifrado y recuperación.

## Principios

1. **Offline-first real.** Los datos clínicos viven en el dispositivo. No hay servidor ni sincronización remota.
2. **Una única fuente de verdad para las fórmulas:** `src/features/scales/calculators.ts`.
3. **Nada de sincronización simulada.** Si no existe un backend, la UI no debe decir "sincronizado".
4. **Todo texto visible pasa por i18n** (`es` / `en`), incluidos los `aria-label`.
5. **Un cambio de fórmula sube la versión del motor clinimétrico.**
6. **Los datos de salud no salen del dispositivo** salvo por una exportación explícita del usuario.

## Convenciones

- Documentación en español; código, nombres de tipos y mensajes de commit en inglés cuando sean técnicos.
- Fechas de visita en ISO (`YYYY-MM-DD`), timestamps en ISO 8601.
- Los documentos describen el estado actual, no aspiraciones. Lo pendiente va en "Deuda conocida".
