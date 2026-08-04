# ADR 0002 — Separación del dominio de la UI

**Estado:** Aceptado  
**Fecha:** 2025-08-04

## Contexto

En aplicaciones React es común mezclar lógica de negocio con componentes. Esto dificulta el testing, la mantenibilidad y la sustitución de adaptadores.

## Decisión

Separar el código en capas: presentación → casos de uso → dominio → infraestructura. El dominio no importa React. React no importa localStorage.

## Consecuencias

- Las funciones del dominio son testables sin React ni jsdom.
- Los adaptadores de infraestructura son sustituibles sin modificar el dominio.
- La UI es más simple y fácil de mantener.
- Mayor verbosidad inicial, compensada por mantenibilidad a largo plazo.
