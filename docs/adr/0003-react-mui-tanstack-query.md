# 0003. React, Vite, MUI y TanStack Query

- **Estado:** Aceptada
- **Fecha:** 2026-12-25

## Contexto
Se necesita una SPA responsiva con datos del servidor siempre al día.

## Decisión
React con TypeScript y Vite, Material UI y TanStack Query. Cada mutación invalida las queries.

## Alternativas consideradas
Angular; Redux Toolkit; Tailwind.

## Consecuencias
Poco estado manual y componentes consistentes. El bundle supera 500 kB y conviene dividirlo más adelante.
