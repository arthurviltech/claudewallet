# API

Base: `http://localhost:8080`. Esquema OpenAPI en `/openapi/v1.json`, interfaz en `/scalar/v1`.

| Método | Ruta | Respuesta |
|---|---|---|
| GET, POST | `/api/accounts` | 200 / 201 |
| GET, PUT, DELETE | `/api/accounts/{id}` | 200 / 200 / 204 |
| GET, POST | `/api/categories` | 200 / 201 |
| GET, PUT, DELETE | `/api/categories/{id}` | 200 / 200 / 204 |
| GET, POST | `/api/subcategories` | 200 / 201 |
| GET, PUT, DELETE | `/api/subcategories/{id}` | 200 / 200 / 204 |
| GET, POST | `/api/transactions` | 200 / 201 |
| GET, PUT, DELETE | `/api/transactions/{id}` | 200 / 200 / 204 |
| GET | `/api/dashboard/summary` | 200 |

`GET /api/transactions` y `GET /api/dashboard/summary` aceptan `?year=2026&month=12`.
Ambos parámetros van juntos; sin ellos se usa todo el historial.
`GET /api/subcategories` acepta `?categoryId=<guid>` para filtrar por categoría.

## Payloads

```json
POST /api/accounts
{ "name": "Nómina", "type": "BANK", "initialBalance": 1500.00 }

POST /api/categories
{ "name": "Comida", "type": "EXPENSE" }

POST /api/subcategories
{ "name": "Supermercado", "categoryId": "<guid-categoria>" }

POST /api/transactions
{ "description": "Súper", "amount": 350.50, "type": "EXPENSE", "date": "2026-12-15",
  "accountId": "<guid>", "categoryId": "<guid>", "subcategoryId": "<guid-subcategoria-opcional>" }
```

`PUT` usa el mismo cuerpo. Tipos de cuenta: `CASH`, `BANK`, `CREDIT`. Tipos de movimiento: `INCOME`, `EXPENSE`.
`subcategoryId` es opcional en transacciones (`null` o ausente). Si se envía, debe pertenecer a la `categoryId` indicada y la categoría debe corresponder al `type` de la transacción.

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
