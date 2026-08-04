# ADR 0004 — Persistencia local para la demo

**Estado:** Aceptado  
**Fecha:** 2025-08-04

## Contexto

La demo no requiere backend real. Se necesita persistencia entre navegaciones.

## Decisión

Usar localStorage mediante adaptadores desacoplados que implementan interfaces de repositorio.

## Consecuencias

- Sin dependencias de backend para la demo.
- Los adaptadores son sustituibles por Supabase sin modificar el dominio.
- Los datos persisten entre recargas de página.
- Limitación: datos solo en el navegador del usuario.
