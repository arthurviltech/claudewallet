# 0004. Subcategorías como entidad dependiente de categoría

- **Estado:** Aceptada
- **Fecha:** 2026-12-26

## Contexto
ClaudeWallet necesita clasificar transacciones con más granularidad sin perder la estructura actual de categorías por tipo (`INCOME`/`EXPENSE`). El MVP ya usa categorías obligatorias en transacciones y no debe romper el filtro por mes ni la semántica de balances.

## Decisión
Se modela `Subcategory` como entidad de dominio propia, asociada a una `Category` por `CategoryId` (relación obligatoria). Invariantes clave:
- nombre obligatorio y acotado (máximo 80, igual que categoría);
- la subcategoría siempre pertenece a una categoría existente;
- una transacción puede tener `SubcategoryId` opcional, pero si se envía debe pertenecer a la misma categoría de la transacción;
- no se permite eliminar una subcategoría con transacciones asociadas;
- no se permite mover una subcategoría a otra categoría si ya tiene transacciones (evita inconsistencias históricas);
- no se permite cambiar el tipo de una categoría si tiene subcategorías.

Persistencia: tabla `Subcategories` con FK a `Categories` (`Restrict`) e índice por `CategoryId`. `Transactions` agrega `SubcategoryId` nullable con FK `Restrict`. Se mantiene SQLite con `EnsureCreated()` (sin migraciones en este MVP).

API: nuevo recurso `/api/subcategories` (CRUD, con filtro opcional `?categoryId=`). `TransactionRequest/Response` incluyen `subcategoryId` opcional.

Frontend: nueva pantalla CRUD de subcategorías y selector opcional de subcategoría en transacciones, filtrado por categoría/tipo seleccionado; TanStack Query invalida queries globalmente (patrón existente) para mantener consistencia.

## Alternativas consideradas
- **Value object embebido en Category (lista interna)**: simplifica lectura, pero complica CRUD/API y edición independiente.
- **Solo texto libre en Transaction**: no garantiza consistencia ni reutilización.
- **Permitir mover subcategoría con transacciones y reescribir histórico**: más flexible, pero riesgoso para trazabilidad/auditoría.

## Consecuencias
- Mejor clasificación y validación de datos (integridad referencial y de dominio).
- Más superficie de API/UI y un campo adicional en transacciones.
- Requiere recrear la BD local SQLite cuando se usa `EnsureCreated()` y el esquema cambia (impacto de desarrollo, no de prod en este alcance).
