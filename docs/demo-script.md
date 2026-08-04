# Guion de demo — OKIN BreadAdvisor (60 minutos)

> Demo para el CIO de OKIN sobre Vibe Coding y desarrollo asistido por IA.

## Estructura (60 min)

| Bloque | Duración | Contenido |
|---|---|---|
| 1. Presentación del caso | 5 min | Contexto, objetivo, herramientas |
| 2. Revisión del repositorio | 10 min | GitHub, arquitectura, CI |
| 3. Ejecución de la aplicación | 5 min | Arranque, landing, navegación |
| 4. Wizard | 5 min | Configuración del establecimiento |
| 5. Recomendación | 5 min | Motor de reglas, explicabilidad |
| 6. Comparador | 5 min | Tabla comparativa |
| 7. Simulación | 5 min | Estimación de consumo |
| 8. Solicitud | 5 min | Flujo comercial |
| 9. Dashboard | 5 min | Métricas simuladas |
| 10. Comparación de herramientas | 10 min | Manus vs Copilot vs Claude vs Codex |

---

## Bloque 1 — Presentación del caso (5 min)

**Objetivo:** Contextualizar el prototipo y las herramientas de la formación.

Puntos clave:
- OKIN BreadAdvisor como caso práctico B2B real.
- El mismo caso de negocio, construido con diferentes herramientas de IA.
- Todos los datos son simulados — no hay información real de OKIN.
- El objetivo es comparar enfoques, no el producto final.

---

## Bloque 2 — Revisión del repositorio (10 min)

**Objetivo:** Mostrar GitHub como sistema de control, trazabilidad y backlog.

Mostrar:
- Estructura de ramas (`main`, `feature/manus-full-implementation`, ramas de formación).
- Pull Request draft abierta por Manus.
- Issues del backlog con criterios de aceptación.
- GitHub Actions CI en verde.
- `AGENTS.md`, `CLAUDE.md` como instrucciones para agentes.
- Estructura de directorios: dominio, aplicación, infraestructura.

---

## Bloque 3 — Ejecución de la aplicación (5 min)

```bash
npm run dev
```

Mostrar:
- Landing con aviso de prototipo permanente.
- Navegación principal.
- Diseño B2B profesional.
- Responsive en móvil.

---

## Bloque 4 — Wizard (5 min)

Completar el wizard con un perfil de ejemplo:
- Tipo: Restaurante
- País: España, mercado urbano
- Volumen: 2 servicios/día, 6 días/semana, 80 comensales
- Servicio: Menú + Desayuno
- Preferencias: Rústico + Alta rotación
- Infraestructura: Horno convección, 25 min máx, entrega diaria

Destacar:
- Validaciones en tiempo real.
- Resumen en el paso 7.
- Navegación accesible por teclado.

---

## Bloque 5 — Recomendación (5 min)

Mostrar:
- Los 3 productos recomendados con puntuación global.
- Adecuación comercial, operativa y logística.
- Razones explicadas para cada producto.
- Advertencias cuando aplica.
- Motor de reglas: funciones puras, deterministas, auditables.

Destacar:
- "¿Por qué se recomienda este producto?" → Explicabilidad.
- Puntuaciones normalizadas a 0-100.

---

## Bloque 6 — Comparador (5 min)

Seleccionar 2-3 productos y mostrar:
- Tabla comparativa con todos los atributos.
- Puntuaciones de adecuación.
- Advertencias por producto.
- Añadir/eliminar productos del comparador.

---

## Bloque 7 — Simulación (5 min)

Ajustar parámetros y mostrar:
- Unidades diarias y semanales.
- Merma estimada.
- Cajas necesarias.
- Supuestos utilizados.
- Aviso de estimación orientativa.

---

## Bloque 8 — Solicitud (5 min)

Crear una solicitud de muestra:
- Tipo: Muestra
- Empresa: "Restaurante Demo S.L."
- Productos: los recomendados
- Comentario libre

Mostrar el historial y cambio de estado.

---

## Bloque 9 — Dashboard (5 min)

Mostrar:
- KPIs principales (recomendaciones, solicitudes, conversión).
- Evolución semanal (gráfico de líneas).
- Productos más recomendados (gráfico de barras).
- Segmentos activos (gráfico de tarta).
- Distribución geográfica.
- Alternativa textual para accesibilidad.

---

## Bloque 10 — Comparación de herramientas (10 min)

| Criterio | Manus | Lovable | GitHub Copilot | Claude Code | OpenAI Codex |
|---|---|---|---|---|---|
| Autonomía | Alta | Alta | Media | Media-Alta | Media |
| Velocidad | Alta | Alta | Media | Media | Media |
| Control arquitectónico | Alto | Bajo | Alto | Alto | Medio |
| Explicabilidad | Alta | Baja | Media | Alta | Media |
| Trazabilidad Git | Alta | Baja | Alta | Alta | Media |
| Ideal para | End-to-end | MVP visual | Desarrollo incremental | Auditoría/refactor | Tareas acotadas |

Demostración en vivo:
- Mostrar la rama `feature/copilot-product-comparator` y cómo Copilot continuaría.
- Mostrar la rama `refactor/claude-domain-engine` y qué auditaría Claude Code.
- Mostrar la rama `tasks/codex-quality-improvements` y qué tareas haría Codex.
