# CLAUDE.md — Instrucciones para Claude Code

## Contexto

Este repositorio contiene OKIN BreadAdvisor, un prototipo formativo para demostración de Vibe Coding y desarrollo asistido por IA. Lee `AGENTS.md` para las reglas generales.

## Tareas habituales para Claude Code

### Auditoría del dominio

La rama `refactor/claude-domain-engine` está preparada para que Claude Code audite y refactorice el motor de recomendación (`src/domain/recommendation/engine.ts`).

Áreas de interés:
- Verificar que las funciones son puras y deterministas.
- Revisar que los pesos están correctamente documentados.
- Proponer mejoras en la explicabilidad de las recomendaciones.
- Identificar casos edge no cubiertos por los tests.

### Revisión de arquitectura

Revisa que se cumplen los principios de `docs/architecture.md`:
- Separación de capas (presentación → casos de uso → dominio → infraestructura).
- No hay dependencias circulares.
- Los adaptadores son sustituibles.

### Análisis de cobertura

```bash
npm run test:coverage
```

Identifica qué partes del dominio tienen cobertura insuficiente y propone tests adicionales.

### Refactorización del motor

Si propones cambios al motor de recomendación:
1. Documenta la decisión en `docs/decisions/`.
2. Mantén la interfaz pública (`scoreProduct`, `rankProducts`, `explainRecommendation`, `getTopRecommendations`).
3. Actualiza los tests correspondientes.
4. Verifica que `npm test` pasa antes de hacer commit.

## Restricciones

- No introduzcas dependencias externas sin justificarlas.
- No conectes servicios externos (Supabase, APIs, analytics reales).
- Mantén `isSimulated: true` en todos los datos.
- No trabajes directamente sobre `main`.
