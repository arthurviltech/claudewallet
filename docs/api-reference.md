# API

Base: `http://localhost:8080`. Esquema OpenAPI en `/openapi/v1.json`, interfaz en `/scalar/v1`.

| Método | Ruta | Respuesta |
|---|---|---|
| GET, POST | `/api/accounts` | 200 / 201 |
| GET, PUT, DELETE | `/api/accounts/{id}` | 200 / 200 / 204 |
| PATCH | `/api/accounts/{id}/default` | 200 |
| GET, POST | `/api/categories` | 200 / 201 |
| GET, PUT, DELETE | `/api/categories/{id}` | 200 / 200 / 204 |
| GET, POST | `/api/subcategories` | 200 / 201 |
| GET, PUT, DELETE | `/api/subcategories/{id}` | 200 / 200 / 204 |
| GET, POST | `/api/transactions` | 200 / 201 |
| GET, PUT, DELETE | `/api/transactions/{id}` | 200 / 200 / 204 |
| GET | `/api/dashboard/summary` | 200 |
| GET | `/api/export/zip` | 200 (`application/zip`) |

`GET /api/transactions` y `GET /api/dashboard/summary` aceptan `?year=2026&month=12`.
Ambos parámetros van juntos; sin ellos se usa todo el historial.
`GET /api/subcategories` acepta `?categoryId=<guid>` para filtrar por categoría.

## Payloads

```json
POST /api/accounts
{ "name": "Nómina", "type": "BANK", "initialBalance": 1500.00, "isDefault": true }

PATCH /api/accounts/{id}/default
→ { "id": "<guid>", "name": "Nómina", "type": "BANK", "initialBalance": 1500.00, "isDefault": true }

POST /api/categories
{ "name": "Comida", "type": "EXPENSE", "icon": "Restaurant", "color": "#E67E22" }

POST /api/subcategories
{ "name": "Supermercado", "categoryId": "<guid-categoria>", "icon": null, "color": null }

POST /api/transactions
{ "description": "Súper", "amount": 350.50, "type": "EXPENSE", "date": "2026-12-15",
  "accountId": "<guid>", "categoryId": "<guid>", "subcategoryId": "<guid-subcategoria-opcional>" }
```

`PUT` usa el mismo cuerpo. Tipos de cuenta: `CASH`, `BANK`, `CREDIT`. Tipos de movimiento: `INCOME`, `EXPENSE`.
`subcategoryId` es opcional en transacciones (`null` o ausente). Si se envía, debe pertenecer a la `categoryId` indicada y la categoría debe corresponder al `type` de la transacción.

### Cuenta por defecto (`isDefault`)

- `bool` en `AccountRequest`/`AccountResponse`; opcional en las peticiones.
- Solo puede existir **una** cuenta con `isDefault: true`. Al crear, actualizar (`PUT`) o llamar a `PATCH /api/accounts/{id}/default`, se desmarca automáticamente la anterior en la misma transacción (respaldado además por un índice único parcial en SQLite).
- Si se crea la primera cuenta sin enviar `isDefault`, queda marcada como predeterminada.

### Apariencia de categorías y subcategorías (`icon`, `color`)

- `Category`: `icon` y `color` son obligatorios en la respuesta (por defecto `"Payments"` y `"#14505C"`). `icon` sigue `^[A-Z][A-Za-z0-9]{0,63}$` (nombre PascalCase de Material Icon) y `color` `#RRGGBB` (se normaliza a mayúsculas).
- `Subcategory`: `icon` y `color` son opcionales (`null` = heredar de la categoría padre). La respuesta incluye además `effectiveIcon` y `effectiveColor` ya resueltos.
- Validación de dominio: valores de `icon` o `color` inválidos devuelven `400`.

### Exportación ZIP

`GET /api/export/zip` genera en memoria `claudewallet-export-YYYY-MM-DD.zip` (`Content-Disposition: attachment`), con un CSV independiente por entidad en **UTF-8 con BOM** (compatible con Excel) y escape RFC 4180 (comas, comillas dobles y saltos de línea):

| Archivo | Columnas |
|---|---|
| `accounts.csv` | `Id,Name,Type,InitialBalance,IsDefault` |
| `categories.csv` | `Id,Name,Type,Icon,Color` |
| `subcategories.csv` | `Id,Name,CategoryId,CategoryName,Icon,Color,EffectiveIcon,EffectiveColor` |
| `transactions.csv` | `Id,Date,Description,Type,Amount,AccountId,AccountName,CategoryId,CategoryName,Icon,Color,SubcategoryId,SubcategoryName,SubcategoryIcon,SubcategoryColor` |

Los montos se exportan como decimal exacto con dos lugares y separador `.` (`350.50`).

```json
GET /api/dashboard/summary
{ "totalBalance": 1149.50, "totalIncome": 0, "totalExpense": 350.50,
  "accounts": [{ "accountId": "<guid>", "name": "Nómina", "type": "BANK", "balance": 1149.50 }] }
```

## Errores (`ProblemDetails`)

| Código | Causa |
|---|---|
| 400 | Validación de entrada o regla de negocio |
| 404 | Id inexistente, incluidos `accountId`, `categoryId` y `subcategoryId` |
| 500 | Error inesperado (el detalle queda solo en el log) |

```json
{ "title": "Solicitud inválida", "status": 400, "detail": "El monto debe ser mayor que 0." }
```

Los errores de Data Annotations incluyen además el objeto `errors` por campo.
