# Estrategia de testing — OKIN BreadAdvisor

## Pirámide de tests

```
        ┌──────────────────┐
        │  Integración (1) │  Flujo principal end-to-end
        ├──────────────────┤
        │  Aplicación (5)  │  Casos de uso
        ├──────────────────┤
        │  Infraestructura │  Repositorios localStorage
        │       (11)       │
        ├──────────────────┤
        │  Dominio (35)    │  Motor, simulador, validaciones
        └──────────────────┘
```

## Cobertura actual

| Capa | Tests | Estado |
|---|---|---|
| Dominio (motor) | 22 | ✓ Pasando |
| Dominio (simulador) | 20 | ✓ Pasando |
| Dominio (validaciones) | 13 | ✓ Pasando |
| Infraestructura | 11 | ✓ Pasando |
| Aplicación | 5 | ✓ Pasando |
| **Total** | **71** | **✓ Todos pasando** |

## Objetivo de cobertura

- Dominio: ≥ 90%.
- Aplicación global: cobertura razonable y justificada.
- Todos los caminos críticos cubiertos.

## Casos críticos cubiertos

- Motor de recomendación: empates, catálogo vacío, inputs incompletos, preferencias contradictorias.
- Simulador: merma 0%, valores fuera de rango, determinismo.
- Validaciones: múltiples errores simultáneos, campos obligatorios.
- Repositorios: CRUD completo, datos vacíos, limpieza.

## Comandos

```bash
npm test                # Ejecutar todos los tests
npm run test:watch      # Modo watch
npm run test:coverage   # Con reporte de cobertura
```

## Deuda pendiente

- Tests de componentes React (Wizard, RecommendationsPage, etc.).
- Tests de integración del flujo completo.
