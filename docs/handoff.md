# Handoff — OKIN BreadAdvisor

> Documento de entrega para el equipo de formación.

## Estado final

La implementación de Manus está completa. El prototipo incluye:

- Wizard de configuración de 7 pasos.
- Motor de recomendación explicable con funciones puras.
- Vista de recomendaciones con puntuaciones y razones.
- Comparador de hasta 3 productos.
- Simulador de consumo semanal.
- Solicitud comercial con historial.
- Dashboard con métricas simuladas.
- Persistencia desacoplada (localStorage).
- Analítica simulada (consola).
- 71 tests pasando (dominio, infraestructura, aplicación).
- CI configurado (GitHub Actions).
- Documentación completa.

## Decisiones tomadas

| Decisión | Justificación |
|---|---|
| CSS Modules en lugar de Tailwind | Especificado en el documento. Más ligero y sin dependencias de utilidades. |
| React Router v7 | Estándar para SPA multi-página con React. |
| Recharts para gráficos | Ligero, sin backend, compatible con React 19. |
| Funciones puras en el dominio | Testabilidad, determinismo y explicabilidad. |
| localStorage con adaptadores | Permite sustituir por Supabase sin modificar el dominio. |

## Limitaciones conocidas

- Sin backend real.
- Sin autenticación.
- Sin integración con servicios externos.
- El bundle es grande (~700KB) por Recharts; se puede optimizar con code splitting.
- Los tests de componentes React están pendientes (requieren más tiempo).

## Deuda técnica pendiente

- Tests de componentes React (Wizard, RecommendationsPage, etc.).
- Code splitting para reducir el bundle inicial.
- Accesibilidad: revisar focus management en el wizard.
- Internacionalización (i18n) si se necesita multiidioma.

## Próximas fases

### Fase 2 — Integración con datos reales

1. Crear `SupabaseCustomerProfileRepository`.
2. Conectar con catálogo real de productos.
3. Añadir autenticación con Microsoft 365.

### Fase 3 — Analítica real

1. Implementar `PosthogAnalyticsTracker` o similar.
2. Conectar eventos de analítica.

## Cómo continuar con GitHub Copilot

1. Abre la rama `feature/copilot-product-comparator`.
2. Revisa el issue correspondiente en GitHub.
3. Usa Copilot Chat para implementar mejoras al comparador.
4. Sigue las instrucciones de `AGENTS.md`.

## Cómo continuar con Claude Code

1. Abre la rama `refactor/claude-domain-engine`.
2. Lee `CLAUDE.md` para las instrucciones específicas.
3. Usa Claude Code para auditar y refactorizar el motor de recomendación.
4. Ejecuta `npm test` antes de hacer commit.

## Cómo continuar con OpenAI Codex

1. Abre la rama `tasks/codex-quality-improvements`.
2. Asigna tareas acotadas: testing, accesibilidad, observabilidad.
3. Cada tarea debe ser independiente y verificable con `npm test`.

## Cómo reproducir la demo

```bash
# Clonar el repositorio
git clone https://github.com/SETESCA-GROUP/SETESCA-GROUP-OKIN-BreadAdvisor.git
cd SETESCA-GROUP-OKIN-BreadAdvisor

# Instalar dependencias
npm install

# Iniciar la aplicación
npm run dev

# Abrir http://localhost:5173
```

Flujo de demo:
1. Landing → "Iniciar configuración"
2. Wizard: completar los 7 pasos
3. Recomendaciones: revisar los 3 productos
4. Comparador: seleccionar 2-3 productos
5. Simulador: ajustar parámetros
6. Solicitud: crear una solicitud de muestra
7. Dashboard: revisar métricas simuladas
