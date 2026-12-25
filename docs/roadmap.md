# Roadmap

Orden sugerido; cada fase debería tener su ADR.

1. **CI/CD:** GitHub Actions con `dotnet test`, `npm test`, `npm run build` y construcción de imágenes.
2. **Migraciones y PostgreSQL:** migraciones EF Core, proveedor Npgsql, `numeric(18,2)` en lugar de centavos, script de traspaso de datos y servicio `db` en Compose.
3. **Autenticación JWT:** entidad `User`, `UserId` en los agregados, filtros globales por usuario y HTTPS. Hasta entonces, no expongas la app a internet.
4. **Presupuestos mensuales:** agregado `Budget` (categoría, año, mes, límite) y avance en el dashboard.
5. **Transacciones recurrentes:** agregado `RecurringTransaction` y `BackgroundService` idempotente.
6. **Exportación CSV/Excel:** endpoint que reutilice el filtro por periodo y neutralice fórmulas en textos.

Mejoras técnicas: paginación, agregaciones en base de datos para el resumen, transferencias entre cuentas y división del bundle del frontend.
