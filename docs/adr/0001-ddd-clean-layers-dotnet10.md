# 0001. DDD en capas con .NET 10 y Money

- **Estado:** Aceptada
- **Fecha:** 2026-12-25

## Contexto
El manejo de dinero exige exactitud y el proyecto crecerá en reglas.

## Decisión
Capas Domain, Application, Infrastructure y Api. Montos en el Value Object Money sobre decimal; admite negativos para saldos y Money.Positive protege los movimientos.

## Alternativas consideradas
Un solo proyecto CRUD; Money solo positivo (obligaría a usar decimal suelto en los saldos).

## Consecuencias
Dominio probable sin infraestructura, a cambio de más archivos y mapeos.
