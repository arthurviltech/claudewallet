# 0002. SQLite como persistencia inicial

- **Estado:** Aceptada
- **Fecha:** 2026-12-25

## Contexto
Uso de un solo usuario sin servidor de base de datos.

## Decisión
SQLite en claudewallet.db, carpeta configurable y volumen Docker. Money se guarda como centavos enteros. EnsureCreated al iniciar.

## Alternativas consideradas
PostgreSQL desde el inicio; decimal como TEXT.

## Consecuencias
Despliegue simple y sin pérdida de precisión. Escrituras concurrentes limitadas. Se requerirán migraciones al cambiar el esquema.
