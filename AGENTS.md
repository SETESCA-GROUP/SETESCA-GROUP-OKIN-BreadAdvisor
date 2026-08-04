# AGENTS.md — Instrucciones para agentes de IA

Este archivo define las reglas de trabajo para cualquier agente de IA (Manus, Claude Code, GitHub Copilot, OpenAI Codex) que opere sobre este repositorio.

## Contexto del proyecto

OKIN BreadAdvisor es un **prototipo formativo** para demostración de Vibe Coding y desarrollo asistido por IA. Todos los datos, productos, reglas y métricas son **simulados**. No contiene información real de OKIN.

## Reglas obligatorias

### Antes de modificar cualquier archivo

1. Lee este archivo completo.
2. Lee `README.md`, `CLAUDE.md` y `docs/architecture.md`.
3. Inspecciona la estructura del repositorio.
4. No trabajes directamente sobre `main`.
5. Crea una rama descriptiva antes de cualquier modificación.

### Restricciones de datos

- Todos los productos, métricas y datos deben incluir `isSimulated: true`.
- No introduzcas datos reales de OKIN (precios, clientes, recetas, algoritmos).
- No introduzcas datos personales.
- No introduzcas secretos o credenciales.

### Arquitectura

- La UI no contiene reglas de negocio.
- React no accede directamente a `localStorage`.
- El dominio no depende de React.
- El motor de recomendación usa funciones puras.
- No uses `any` en TypeScript.
- No dupliques modelos.

### Commits

Usa el formato convencional:
```
feat: descripción corta
fix: descripción corta
docs: descripción corta
test: descripción corta
refactor: descripción corta
chore: descripción corta
```

### Tests

- Mantén la cobertura del dominio ≥ 90%.
- Ejecuta `npm test` antes de hacer push.
- Ejecuta `npm run lint` y `npm run build` antes de abrir una PR.

### Pull Requests

- Abre PRs como **draft** hasta que estén listas para revisión.
- No fusiones PRs automáticamente.
- Incluye descripción detallada con cambios, tests y validaciones.

## Stack técnico

- React 19 + TypeScript strict + Vite 8
- Vitest + React Testing Library
- ESLint
- CSS Modules
- React Router v7
- Recharts

## Estructura de directorios clave

```
src/
├── app/           # Rutas, contexto, providers
├── components/    # Componentes reutilizables
├── features/      # Funcionalidades por dominio
├── domain/        # Modelos, motor de recomendación, simulación, validaciones
├── application/   # Casos de uso
├── data/          # Datos simulados JSON
├── infrastructure/# Persistencia y analítica
├── hooks/         # Custom hooks
├── test/          # Tests organizados por capa
└── styles/        # Estilos globales

docs/              # Documentación técnica y funcional
.github/           # CI, Dependabot
```

## Comandos principales

```bash
npm run dev          # Servidor de desarrollo
npm run build        # Build de producción
npm run lint         # Linting
npm run type-check   # Verificación de tipos
npm test             # Tests
npm run test:coverage # Cobertura
```
