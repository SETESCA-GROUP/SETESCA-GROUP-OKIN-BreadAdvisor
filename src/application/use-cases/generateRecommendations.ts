/**
 * Caso de uso: Generar recomendaciones de productos.
 * Orquesta el motor de recomendación, el repositorio y la analítica.
 */

import type {
  RecommendationInput,
  RecommendationResult,
  Product,
  Result,
} from '../../domain/models/index.ts'
import { getTopRecommendations } from '../../domain/recommendation/engine.ts'
import type { RecommendationRepository } from '../../infrastructure/persistence/interfaces.ts'
import type { AnalyticsTracker } from '../../infrastructure/analytics/tracker.ts'
import { createEvent } from '../../infrastructure/analytics/tracker.ts'

const DEFAULT_RECOMMENDATION_LIMIT = 3

export interface GenerateRecommendationsInput {
  readonly recommendationInput: RecommendationInput
  readonly products: Product[]
  readonly limit?: number
}

export function generateRecommendations(
  input: GenerateRecommendationsInput,
  repository: RecommendationRepository,
  analytics: AnalyticsTracker
): Result<RecommendationResult[]> {
  if (input.products.length === 0) {
    return {
      success: false,
      error: {
        code: 'EMPTY_CATALOG',
        message: 'El catálogo de productos está vacío.',
      },
    }
  }

  const limit = input.limit ?? DEFAULT_RECOMMENDATION_LIMIT

  const results = getTopRecommendations(
    input.recommendationInput,
    input.products,
    limit
  )

  const saveResult = repository.save(results)
  if (!saveResult.success) {
    // Advertencia no bloqueante: los resultados se devuelven aunque no se persistan
    console.warn('[GenerateRecommendations] No se pudieron persistir los resultados:', saveResult.error.message)
  }

  analytics.track(
    createEvent('recommendation_generated', {
      productCount: results.length,
      establishmentType: input.recommendationInput.customerProfile.establishmentType,
    })
  )

  return { success: true, data: results }
}
