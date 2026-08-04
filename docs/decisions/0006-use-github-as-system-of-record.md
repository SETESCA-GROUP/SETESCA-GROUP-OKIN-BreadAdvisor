# ADR 0006 — GitHub como sistema de registro

**Estado:** Aceptado  
**Fecha:** 2025-08-04

## Contexto

La formación usa múltiples herramientas de IA. Se necesita un sistema de trazabilidad común.

## Decisión

GitHub actúa como sistema de control de versiones, backlog (issues), registro de decisiones (ADRs), mecanismo de revisión (PRs) y CI (Actions).

## Consecuencias

- Trazabilidad completa de todos los cambios.
- Las herramientas de IA (Copilot, Claude Code, Codex) trabajan sobre el mismo repositorio.
- Los issues documentan el trabajo pendiente para cada herramienta.
- Las ramas de formación permiten demostraciones independientes.
