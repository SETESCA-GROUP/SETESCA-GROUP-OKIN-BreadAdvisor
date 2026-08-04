# OKIN BreadAdvisor

[![CI](https://github.com/SETESCA-GROUP/SETESCA-GROUP-OKIN-BreadAdvisor/actions/workflows/ci.yml/badge.svg)](https://github.com/SETESCA-GROUP/SETESCA-GROUP-OKIN-BreadAdvisor/actions/workflows/ci.yml)

> **Prototipo demostrativo.** Todos los productos, reglas, métricas y datos son simulados y no representan información comercial o técnica oficial de OKIN.

## Objetivo

OKIN BreadAdvisor es un configurador B2B que ayuda a comerciales y clientes HORECA a seleccionar un surtido inicial de productos de panificación mediante reglas explicables y datos simulados. Sirve como caso práctico para una formación sobre Vibe Coding y desarrollo asistido por IA.

## Herramientas de la formación

| Herramienta | Rol en la formación |
|---|---|
| **Manus** | Ejecución autónoma end-to-end y documentación |
| **GitHub Copilot** | Desarrollo interactivo basado en issues |
| **Claude Code** | Auditoría profunda, refactorización y revisión |
| **OpenAI Codex** | Tareas de ingeniería acotadas y paralelizables |
| **Lovable** | Creación rápida del MVP visual |
| **GitHub** | Control de versiones, trazabilidad y CI |

## Funcionalidades

1. **Landing inicial** — Presentación del producto y público objetivo.
2. **Wizard de configuración** — 7 pasos para definir el perfil del establecimiento.
3. **Motor de recomendación** — Selecciona los 3 productos más adecuados con explicaciones.
4. **Comparador** — Tabla comparativa de hasta 3 productos.
5. **Simulador de consumo** — Estimación de unidades semanales y cajas.
6. **Solicitud comercial** — Generación de solicitudes de información, muestra, asesoramiento o co-desarrollo.
7. **Dashboard analítico** — Métricas y visualizaciones simuladas.

## Stack técnico

| Elemento | Tecnología |
|---|---|
| Framework | React 19 + TypeScript strict |
| Build | Vite 8 |
| Testing | Vitest + React Testing Library |
| Linting | ESLint |
| Estilos | CSS Modules |
| Routing | React Router v7 |
| Gráficos | Recharts |
| Persistencia | localStorage (adaptadores desacoplados) |
| CI | GitHub Actions |

## Arquitectura

```
Presentación (React)
    ↓
Casos de uso (src/application/)
    ↓
Dominio (src/domain/)
    ↓
Interfaces de infraestructura
    ↓
Adaptadores locales (localStorage)
```

## Instalación

```bash
git clone https://github.com/SETESCA-GROUP/SETESCA-GROUP-OKIN-BreadAdvisor.git
cd SETESCA-GROUP-OKIN-BreadAdvisor
npm install
npm run dev
```

## Comandos

```bash
npm run dev           # Servidor de desarrollo (http://localhost:5173)
npm run build         # Build de producción
npm run lint          # Linting con ESLint
npm run type-check    # Verificación de tipos TypeScript
npm test              # Tests con Vitest
npm run test:coverage # Cobertura de tests
```

## Testing

Los tests están organizados en tres capas:

- **Unitarios** (`src/test/domain/`) — Motor de recomendación, simulador, validaciones.
- **Infraestructura** (`src/test/infrastructure/`) — Repositorios localStorage.
- **Aplicación** (`src/test/application/`) — Casos de uso.

Objetivo de cobertura: ≥ 90% en el dominio.

## Datos simulados

Todos los datos son ficticios. Todos los registros incluyen `isSimulated: true`.

## Estrategia Git

| Rama | Propósito |
|---|---|
| `main` | Rama principal protegida |
| `feature/manus-full-implementation` | Implementación completa por Manus |
| `demo/manus-baseline` | Baseline para demostraciones |
| `feature/copilot-product-comparator` | Preparada para GitHub Copilot |
| `refactor/claude-domain-engine` | Preparada para Claude Code |
| `tasks/codex-quality-improvements` | Preparada para OpenAI Codex |

## Estado del proyecto

Implementación inicial completa por Manus. Lista para demostraciones formativas.

## Limitaciones

- Sin backend real (datos en localStorage).
- Sin autenticación de usuarios.
- Sin integración con servicios externos.
- Datos y reglas 100% simulados.

## Evolución futura

- Integración con Supabase para persistencia real.
- Autenticación con Microsoft 365.
- Conexión con catálogo real de productos.
- API REST para integración con ERP/CRM.

Ver `docs/handoff.md` para detalles de continuación.
