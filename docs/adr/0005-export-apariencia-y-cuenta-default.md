# 0005. Exportación ZIP, apariencia visual y cuenta predeterminada

- **Estado:** Aceptada
- **Fecha:** 2026-12-26

## Contexto
El usuario necesita (1) respaldar/migrar sus datos en un formato legible por Excel, (2) identificar visualmente categorías y subcategorías con íconos y colores en tablas y formularios, y (3) evitar elegir en cada transacción la cuenta habitual. La BD SQLite actual se crea con `EnsureCreated()`, que no modifica esquemas existentes, por lo que añadir columnas no puede romper `claudewallet.db`.

## Decisión
- **Exportación:** `ExportService` (Application) construye un `ExportArchive` con un CSV por entidad usando `Csv.Escape` (RFC 4180) y montos decimales exactos; `ExportArchive.ToZip()` genera el ZIP en memoria con `MemoryStream` + `ZipArchive`, escribiendo cada CSV en UTF-8 con BOM. `GET /api/export/zip` devuelve el archivo `claudewallet-export-YYYY-MM-DD.zip`. El frontend lo descarga usando `CLAUDEWALLET_API_URL` y reporta fallos en Snackbar.
- **Apariencia:** `Category` exige `Icon` (nombre PascalCase de Material Icon) y `Color` (`#RRGGBB`, normalizado a mayúsculas), con defaults `Payments` / `#14505C` para no forzar al cliente. `Subcategory.Icon`/`Color` son nullable: `null` hereda de la categoría padre (`EffectiveIcon`/`EffectiveColor` expuestos en la API). Frontend: catálogo tipado `iconCatalog.ts` (78 íconos + paleta), selector visual con búsqueda y swatches, y selector de transacción en 2 pasos (drill-down + búsqueda en vivo + opción general + Volver).
- **Cuenta default:** `Account.IsDefault` con unicidad garantizada por `AccountService` (un único `SaveChangesAsync` desmarca la anterior en la misma transacción) y reforzada en SQLite con índice único parcial `WHERE "IsDefault" = 1`. Endpoint `PATCH /api/accounts/{id}/default` además de `POST`/`PUT`. El formulario de nueva transacción preselecciona la cuenta default.
- **Evolución del esquema:** `DatabaseInitializer.Initialize` llama a `EnsureCreated()` (que no crea tablas faltantes si la BD ya tiene alguna) y luego crea condicionalmente las tablas ausentes (p. ej. `Subcategories` en BD previas a ADR 0004), aplica `ALTER TABLE ADD COLUMN` consultando `PRAGMA table_info` y crea los índices con `IF NOT EXISTS`. Rellena valores seguros: primera cuenta como default si ninguna lo está, categorías existentes con ícono/color sugeridos por nombre (solo cuando ambos están vacíos, para no sobrescribir elecciones explícitas) y subcategorías heredando (`NULL`). No se borra ni se recrea ninguna tabla; la operación es idempotente y conserva los GUID existentes sin importar su casing.

## Alternativas consideradas
- **Adoptar migraciones EF Core completas**: requiere baseline sobre una BD creada con `EnsureCreated()` y más infraestructura; se pospone hasta que el esquema crezca, manteniendo la evolución incremental comprobada por pruebas de integración de esquema.
- **Recrear la BD al cambiar el modelo**: destruiría los datos existentes.
- **Una sola columna `Icon`/`Color` en categorías sin subcategorías independientes**: ya se descartó en ADR 0004; se conserva herencia opcional para no duplicar apariencia.
- **Múltiples cuentas default o bandera solo en el frontend**: permitiría inconsistencias al crear transacciones.

## Consecuencias
- Las respuestas de `accounts`, `categories` y `subcategories` incorporan nuevos campos; los clientes antiguos que ignoran campos extra siguen funcionando.
- CSV con BOM y escape RFC 4180 asegura compatibilidad con Excel en español (comas y acentos).
- Catálogo de 78 íconos importados individualmente mantiene tree-shaking; el bundle crece moderadamente.
- La unicidad de cuenta default se valida tanto en dominio/servicio como en SQLite.
