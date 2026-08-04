# ADR 0001 — Uso de React + TypeScript + Vite

**Estado:** Aceptado  
**Fecha:** 2025-08-04

## Contexto

Se necesita un stack para construir una SPA B2B demostrativa con múltiples vistas, estado compartido y lógica de negocio separada de la UI.

## Decisión

Usar React 19 con TypeScript en modo `strict`, Vite como bundler y Vitest para testing.

## Alternativas consideradas

| Alternativa | Motivo de descarte |
|---|---|
| Next.js | Innecesario para una demo sin SSR ni backend |
| Vue 3 | Menor familiaridad en el equipo de formación |
| Angular | Demasiado opinionado para una demo formativa |
| Svelte | Menor ecosistema de herramientas de IA |

## Consecuencias

- TypeScript strict garantiza que no se use `any` y que los modelos sean correctos.
- Vite proporciona HMR rápido y build optimizado.
- Vitest permite tests unitarios sin configuración adicional.
- El stack es compatible con GitHub Copilot, Claude Code y Codex.
