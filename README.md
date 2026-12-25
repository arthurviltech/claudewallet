# claudewallet

MVP de finanzas personales: cuentas, categorías, transacciones y dashboard.
Backend en ASP.NET Core (.NET 10, DDD, SQLite) y frontend en React (Vite, TypeScript, MUI, TanStack Query).

## Con Docker Compose

```bash
docker compose up --build
docker compose down        # conserva los datos
docker compose down -v     # borra la base de datos
```

- App: http://localhost:5173
- API (documentación Scalar): http://localhost:8080/scalar/v1

## En local

Requisitos: .NET 10 SDK y Node.js 22.

```bash
cd backend
dotnet run --project src/ClaudeWallet.Api
dotnet test

cd frontend      # en otra terminal
npm install
npm run dev
npm test
```

## Documentación

- [Arquitectura](docs/architecture.md)
- [Referencia de la API](docs/api-reference.md)
- [Desarrollo](docs/development.md)
- [Roadmap](docs/roadmap.md)
- [Índice de ADRs](docs/adr/README.md): [plantilla](docs/adr/0000-template.md), [0001 DDD](docs/adr/0001-ddd-clean-layers-dotnet10.md), [0002 SQLite](docs/adr/0002-sqlite-persistence-strategy.md), [0003 Frontend](docs/adr/0003-react-mui-tanstack-query.md)
