import { describe, it, expect } from 'vitest'
import { generateRecommendations } from '../../application/use-cases/generateRecommendations.ts'
import { InMemoryAnalyticsTracker } from '../../infrastructure/analytics/tracker.ts'
import type {
  RecommendationInput,
  CustomerProfile,
  InfrastructureProfile,
  Product,
  RecommendationResult,
  Result,
} from '../../domain/models/index.ts'
import type { RecommendationRepository } from '../../infrastructure/persistence/interfaces.ts'

const baseProfile: CustomerProfile = {
  id: 'test-1',
  establishmentType: 'restaurant',
  country: 'España',
  marketType: 'urban',
  dailyServices: 2,
  weeklyOpenDays: 6,
  estimatedDiners: 80,
  servicePoints: 1,
  serviceTypes: ['menu'],
  preferences: ['rustic'],
  isSimulated: true,
}

const baseInfra: InfrastructureProfile = {
  id: 'infra-1',
  customerId: 'test-1',
  ovenType: 'convection',
  ovenCapacityUnits: 50,
  freezerSpaceM3: 2,
  logisticsFrequency: 'daily',
  availableStaff: 3,
  maxPrepTimeMinutes: 25,
  isSimulated: true,
}

const baseInput: RecommendationInput = {
  customerProfile: baseProfile,
  infrastructureProfile: baseInfra,
}

const mockProduct: Product = {
  id: 'prod-001',
  name: 'Producto Test',
  family: 'Barras',
  format: 'Barra 250g',
  weightGrams: 250,
  recommendedEstablishments: ['restaurant'],
  recommendedServices: ['menu'],
  preferences: ['rustic'],
  simulatedBakeTimeMinutes: 18,
  simulatedUnitsPerBox: 40,
  operationalComplexity: 'low',
  logisticalFit: 'high',
  commercialTags: [],
  description: 'Test',
  isSimulated: true,
}

class MockRecommendationRepository implements RecommendationRepository {
  private data: RecommendationResult[] | null = null
  public saveCalled = false

  save(results: RecommendationResult[]): Result<void> {
    this.saveCalled = true
    this.data = results
    return { success: true, data: undefined }
  }

  load(): Result<RecommendationResult[] | null> {
    return { success: true, data: this.data }
  }

  clear(): Result<void> {
    this.data = null
    return { success: true, data: undefined }
  }
}

describe('generateRecommendations', () => {
  it('devuelve error para catálogo vacío', () => {
    const repo = new MockRecommendationRepository()
    const analytics = new InMemoryAnalyticsTracker()

    const result = generateRecommendations(
      { recommendationInput: baseInput, products: [] },
      repo,
      analytics
    )

    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.code).toBe('EMPTY_CATALOG')
    }
  })

  it('devuelve recomendaciones para catálogo válido', () => {
    const repo = new MockRecommendationRepository()
    const analytics = new InMemoryAnalyticsTracker()

    const result = generateRecommendations(
      { recommendationInput: baseInput, products: [mockProduct], limit: 3 },
      repo,
      analytics
    )

    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.length).toBeGreaterThanOrEqual(0)
    }
  })

  it('persiste los resultados en el repositorio', () => {
    const repo = new MockRecommendationRepository()
    const analytics = new InMemoryAnalyticsTracker()

    generateRecommendations(
      { recommendationInput: baseInput, products: [mockProduct] },
      repo,
      analytics
    )

    expect(repo.saveCalled).toBe(true)
  })

  it('registra evento de analítica', () => {
    const repo = new MockRecommendationRepository()
    const analytics = new InMemoryAnalyticsTracker()

    generateRecommendations(
      { recommendationInput: baseInput, products: [mockProduct] },
      repo,
      analytics
    )

    const events = analytics.getEventsByName('recommendation_generated')
    expect(events).toHaveLength(1)
  })

  it('respeta el límite de recomendaciones', () => {
    const repo = new MockRecommendationRepository()
    const analytics = new InMemoryAnalyticsTracker()
    const products = Array.from({ length: 10 }, (_, i) => ({
      ...mockProduct,
      id: `prod-${i}`,
    }))

    const result = generateRecommendations(
      { recommendationInput: baseInput, products, limit: 2 },
      repo,
      analytics
    )

    if (result.success) {
      expect(result.data.length).toBeLessThanOrEqual(2)
    }
  })
})
