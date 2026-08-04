# Motor de recomendación — OKIN BreadAdvisor

> Datos y reglas simulados. No representan algoritmos reales de OKIN.

## Descripción

El motor de recomendación es un sistema de reglas explicable implementado como funciones puras en `src/domain/recommendation/engine.ts`. Dado un perfil de cliente e infraestructura, selecciona y ordena los productos más adecuados.

## Pesos documentados

| Regla | Peso | Descripción |
|---|---|---|
| `ESTABLISHMENT_MATCH` | 30 | Compatibilidad con el tipo de establecimiento |
| `SERVICE_MATCH` | 25 | Compatibilidad con los tipos de servicio |
| `PREFERENCE_MATCH` | 20 | Coincidencia con las preferencias del cliente |
| `OPERATIONAL_FIT` | 15 | Adecuación operativa (tiempo, complejidad) |
| `LOGISTICAL_FIT` | 10 | Adecuación logística (frecuencia, fit del producto) |
| **Total** | **100** | |

## Funciones principales

```typescript
scoreProduct(input, product)        // Puntuación de un producto
rankProducts(input, products)       // Ordenación de todos los productos
explainRecommendation(input, product) // Explicación textual
getTopRecommendations(input, products, limit) // Top N recomendaciones
```

## Resultado de cada recomendación

```typescript
interface RecommendationResult {
  product: Product
  totalScore: number      // 0-100
  commercialFit: number   // 0-100 (establishment + service + preference)
  operationalFit: number  // 0-100 (operational)
  logisticalFit: number   // 0-100 (logistical)
  reasons: RecommendationReason[]
  warnings: RecommendationWarning[]
  isSimulated: true
}
```

## Advertencias generadas

| Código | Condición | Severidad |
|---|---|---|
| `BAKE_TIME_EXCEEDED` | Tiempo de horneado > máximo configurado | warning |
| `HIGH_COMPLEXITY_LOW_STAFF` | Complejidad alta + staff < 3 | warning |
| `LOW_LOGISTICAL_FIT` | Fit logístico bajo + entrega semanal | info |
| `PREMIUM_HIGH_VOLUME` | Producto premium + > 200 comensales | info |

## Límites y riesgos

- El umbral mínimo de puntuación es 20/100. Productos por debajo no se recomiendan.
- Ninguna regla monopoliza la puntuación (máximo 30 puntos por regla).
- Los resultados son deterministas: mismo input → mismo output.
- Los pesos son fijos y no se aprenden de datos reales.

## Tests

Ver `src/test/domain/recommendation.test.ts` para los casos de prueba, incluyendo:
- Empates en puntuación.
- Catálogo vacío.
- Inputs incompletos.
- Preferencias contradictorias.
- Límites de volumen.
- Explicaciones.
