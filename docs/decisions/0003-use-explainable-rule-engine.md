# ADR 0003 — Motor de recomendación explicable

**Estado:** Aceptado  
**Fecha:** 2025-08-04

## Contexto

El motor de recomendación debe ser auditable y explicable para el contexto formativo.

## Decisión

Implementar el motor como un conjunto de funciones puras con pesos nombrados y razones explícitas por cada regla.

## Consecuencias

- Cada recomendación incluye razones y advertencias auditables.
- Los pesos están documentados como constantes nombradas.
- No hay "números mágicos" en el código.
- Los resultados son deterministas y reproducibles.
