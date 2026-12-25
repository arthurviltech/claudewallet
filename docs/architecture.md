# Arquitectura

```mermaid
flowchart LR
  UI[React] -->|HTTP JSON| Api
  Api --> Application
  Api -->|composición| Infrastructure
  Infrastructure --> Domain
  Application --> Domain
  Infrastructure --> DB[(SQLite)]
```

## Reglas de dependencia
- `Domain` no referencia ningún proyecto ni paquete.
- `Application` solo referencia `Domain`: DTOs y casos de uso.
- `Infrastructure` implementa las interfaces de repositorio de `Domain` con EF Core.
- `Api` compone las dependencias, expone controladores y traduce errores. Las entidades nunca salen de la API.

## Invariantes
| Elemento | Regla |
|---|---|
| Money | Máximo 2 decimales y ±1 billón (10^12) de entrada. Puede ser negativo (saldos) |
| Monto de transacción | Mayor que 0 |
| Textos | Obligatorios; nombre ≤ 80, descripción ≤ 200 |
| Fecha | Entre 1900 y 2100 |
| Transacción y categoría | Mismo tipo (ingreso o gasto) |
| Cuenta de efectivo | Saldo inicial no negativo |
| Borrado | No se elimina una cuenta o categoría con transacciones |
| Categoría con transacciones | No cambia de tipo |

## Balances
`saldo de cuenta = saldo inicial + ingresos - gastos`. El total es la suma de las cuentas.
El filtro por mes del dashboard afecta ingresos y gastos; los saldos son siempre los actuales.
En cuentas `CREDIT`, una deuda se representa con saldo negativo.
