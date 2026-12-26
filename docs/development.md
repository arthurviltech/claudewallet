# Desarrollo

## Local o Docker
- **Local:** recarga rápida. La API escucha en 8080 y Vite en 5173. La base queda en `backend/src/ClaudeWallet.Api/data/`.
- **Docker Compose:** entorno cercano a producción. La base vive en el volumen `claudewallet-data`.

## Variables
| Variable | Uso | Valor por defecto |
|---|---|---|
| `Database__Directory` | Carpeta de `claudewallet.db` | `data` |
| `Cors__Origin` | Orígenes extra, separados por coma | vacío (`localhost:5173` siempre) |
| `CLAUDEWALLET_API_URL` | URL de la API (se fija al compilar) | `http://localhost:8080` |
| `VITE_CURRENCY` | Moneda para mostrar montos (solo local) | `MXN` |

## Pruebas
`cd backend && dotnet test` y `cd frontend && npm test`.

## Esquema
Se usa `EnsureCreated()`, que no altera una base existente. Antes del primer cambio de modelo, adopta migraciones de EF Core (la base creada así debe recrearse o marcarse con una línea base).

## Convenciones
- Reglas de negocio en `Domain`; los controladores solo delegan.
- Montos siempre `decimal` dentro de `Money`; nunca `float` ni `double`. El navegador solo los muestra y envía.
- DTOs como `record`; `async` con `CancellationToken`.
- TypeScript estricto; peticiones solo mediante los hooks de `hooks/`.
