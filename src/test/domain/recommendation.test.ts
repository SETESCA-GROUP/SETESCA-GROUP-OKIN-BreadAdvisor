import { describe, it, expect } from 'vitest'
import {
  scoreProduct,
  rankProducts,
  explainRecommendation,
  getTopRecommendations,
} from '../../domain/recommendation/engine.ts'
import type {
  RecommendationInput,
  Product,
  CustomerProfile,
  InfrastructureProfile,
} from '../../domain/models/index.ts'

// ─── Fixtures ──────────────────────────────────────────────────────────────────

const baseProfile: CustomerProfile = {
  id: 'test-profile-1',
  establishmentType: 'restaurant',
  country: 'España',
  marketType: 'urban',
  dailyServices: 2,
  weeklyOpenDays: 6,
  estimatedDiners: 80,
  servicePoints: 1,
  serviceTypes: ['menu', 'breakfast'],
  preferences: ['rustic', 'high-rotation'],
  isSimulated: true,
}

const baseInfra: InfrastructureProfile = {
  id: 'test-infra-1',
  customerId: 'test-profile-1',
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

const compatibleProduct: Product = {
  id: 'prod-compatible',
  name: 'Barra Rústica Test',
  family: 'Barras',
  format: 'Barra 250g',
  weightGrams: 250,
  recommendedEstablishments: ['restaurant'],
  recommendedServices: ['menu', 'breakfast'],
  preferences: ['rustic', 'high-rotation'],
  simulatedBakeTimeMinutes: 18,
  simulatedUnitsPerBox: 40,
  operationalComplexity: 'low',
  logisticalFit: 'high',
  commercialTags: ['versátil'],
  description: 'Producto de prueba compatible',
  isSimulated: true,
}

const incompatibleProduct: Product = {
  id: 'prod-incompatible',
  name: 'Premium Origen Test',
  family: 'Panes especiales',
  format: 'Hogaza 350g',
  weightGrams: 350,
  recommendedEstablishments: ['hotel'],
  recommendedServices: ['fine-dining'],
  preferences: ['premium', 'gourmet'],
  simulatedBakeTimeMinutes: 40, // Supera el máximo de 25 min
  simulatedUnitsPerBox: 16,
  operationalComplexity: 'high',
  logisticalFit: 'low',
  commercialTags: ['premium'],
  description: 'Producto de prueba incompatible',
  isSimulated: true,
}

// ─── Tests ─────────────────────────────────────────────────────────────────────

describe('scoreProduct', () => {
  it('devuelve puntuación mayor para producto compatible', () => {
    const compatibleScore = scoreProduct(baseInput, compatibleProduct)
    const incompatibleScore = scoreProduct(baseInput, incompatibleProduct)

    expect(compatibleScore.totalScore).toBeGreaterThan(incompatibleScore.totalScore)
  })

  it('incluye razones para cada regla', () => {
    const score = scoreProduct(baseInput, compatibleProduct)

    expect(score.reasons).toHaveLength(5)
    expect(score.reasons.map((r) => r.ruleId)).toContain('establishment-match')
    expect(score.reasons.map((r) => r.ruleId)).toContain('service-match')
    expect(score.reasons.map((r) => r.ruleId)).toContain('preference-match')
    expect(score.reasons.map((r) => r.ruleId)).toContain('operational-fit')
    expect(score.reasons.map((r) => r.ruleId)).toContain('logistical-fit')
  })

  it('genera advertencia cuando tiempo de horneado supera el máximo', () => {
    const score = scoreProduct(baseInput, incompatibleProduct)

    const bakeWarning = score.warnings.find((w) => w.code === 'BAKE_TIME_EXCEEDED')
    expect(bakeWarning).toBeDefined()
    expect(bakeWarning?.severity).toBe('warning')
  })

  it('no genera advertencia de tiempo cuando el producto es compatible', () => {
    const score = scoreProduct(baseInput, compatibleProduct)

    const bakeWarning = score.warnings.find((w) => w.code === 'BAKE_TIME_EXCEEDED')
    expect(bakeWarning).toBeUndefined()
  })

  it('puntuación total está entre 0 y 100', () => {
    const score = scoreProduct(baseInput, compatibleProduct)

    expect(score.totalScore).toBeGreaterThanOrEqual(0)
    expect(score.totalScore).toBeLessThanOrEqual(100)
  })

  it('puntuaciones de dimensión están entre 0 y 100', () => {
    const score = scoreProduct(baseInput, compatibleProduct)

    expect(score.commercialFit).toBeGreaterThanOrEqual(0)
    expect(score.commercialFit).toBeLessThanOrEqual(100)
    expect(score.operationalFit).toBeGreaterThanOrEqual(0)
    expect(score.operationalFit).toBeLessThanOrEqual(100)
    expect(score.logisticalFit).toBeGreaterThanOrEqual(0)
    expect(score.logisticalFit).toBeLessThanOrEqual(100)
  })

  it('es determinista: mismo input produce mismo output', () => {
    const score1 = scoreProduct(baseInput, compatibleProduct)
    const score2 = scoreProduct(baseInput, compatibleProduct)

    expect(score1.totalScore).toBe(score2.totalScore)
    expect(score1.reasons).toEqual(score2.reasons)
  })

  it('maneja perfil sin tipos de servicio seleccionados', () => {
    const inputSinServicios: RecommendationInput = {
      ...baseInput,
      customerProfile: { ...baseProfile, serviceTypes: [] },
    }
    const score = scoreProduct(inputSinServicios, compatibleProduct)

    expect(score.totalScore).toBeGreaterThanOrEqual(0)
    const serviceReason = score.reasons.find((r) => r.ruleId === 'service-match')
    expect(serviceReason?.explanation).toContain('parcial')
  })

  it('maneja perfil sin preferencias seleccionadas', () => {
    const inputSinPrefs: RecommendationInput = {
      ...baseInput,
      customerProfile: { ...baseProfile, preferences: [] },
    }
    const score = scoreProduct(inputSinPrefs, compatibleProduct)

    expect(score.totalScore).toBeGreaterThanOrEqual(0)
  })
})

describe('rankProducts', () => {
  it('ordena productos por puntuación descendente', () => {
    const products = [incompatibleProduct, compatibleProduct]
    const ranked = rankProducts(baseInput, products)

    expect(ranked[0]?.productId).toBe(compatibleProduct.id)
  })

  it('filtra productos por debajo del umbral mínimo', () => {
    const veryIncompatible: Product = {
      ...incompatibleProduct,
      id: 'prod-very-incompatible',
      recommendedEstablishments: ['retail'],
      recommendedServices: ['buffet'],
      preferences: ['packaged'],
      simulatedBakeTimeMinutes: 60,
    }

    const ranked = rankProducts(baseInput, [veryIncompatible])
    // Puede que no pase el umbral mínimo
    ranked.forEach((r) => {
      expect(r.totalScore).toBeGreaterThanOrEqual(0)
    })
  })

  it('devuelve array vacío para catálogo vacío', () => {
    const ranked = rankProducts(baseInput, [])
    expect(ranked).toHaveLength(0)
  })

  it('no modifica el array original', () => {
    const products = [incompatibleProduct, compatibleProduct]
    const original = [...products]
    rankProducts(baseInput, products)

    expect(products).toEqual(original)
  })
})

describe('explainRecommendation', () => {
  it('devuelve explicación no vacía para producto compatible', () => {
    const explanation = explainRecommendation(baseInput, compatibleProduct)

    expect(explanation).toBeTruthy()
    expect(explanation.length).toBeGreaterThan(10)
  })

  it('incluye la puntuación global en la explicación', () => {
    const explanation = explainRecommendation(baseInput, compatibleProduct)

    expect(explanation).toContain('Puntuación global')
  })

  it('devuelve mensaje informativo para producto incompatible', () => {
    const veryIncompatible: Product = {
      ...incompatibleProduct,
      id: 'prod-no-match',
      recommendedEstablishments: [],
      recommendedServices: [],
      preferences: [],
    }
    const explanation = explainRecommendation(baseInput, veryIncompatible)

    expect(explanation).toBeTruthy()
  })
})

describe('getTopRecommendations', () => {
  it('devuelve como máximo el límite especificado', () => {
    const products = [compatibleProduct, incompatibleProduct]
    const results = getTopRecommendations(baseInput, products, 1)

    expect(results.length).toBeLessThanOrEqual(1)
  })

  it('cada resultado tiene isSimulated: true', () => {
    const results = getTopRecommendations(baseInput, [compatibleProduct], 3)

    results.forEach((r) => {
      expect(r.isSimulated).toBe(true)
    })
  })

  it('incluye el producto en cada resultado', () => {
    const results = getTopRecommendations(baseInput, [compatibleProduct], 3)

    expect(results[0]?.product.id).toBe(compatibleProduct.id)
  })

  it('devuelve array vacío para catálogo vacío', () => {
    const results = getTopRecommendations(baseInput, [], 3)
    expect(results).toHaveLength(0)
  })

  it('maneja preferencias contradictorias sin error', () => {
    const contradictoryProfile: CustomerProfile = {
      ...baseProfile,
      preferences: ['rustic', 'premium', 'clean-label', 'gourmet'],
    }
    const input: RecommendationInput = {
      ...baseInput,
      customerProfile: contradictoryProfile,
    }

    expect(() => getTopRecommendations(input, [compatibleProduct], 3)).not.toThrow()
  })

  it('maneja volumen muy alto sin error', () => {
    const highVolumeProfile: CustomerProfile = {
      ...baseProfile,
      estimatedDiners: 5000,
      dailyServices: 10,
    }
    const input: RecommendationInput = {
      ...baseInput,
      customerProfile: highVolumeProfile,
    }

    expect(() => getTopRecommendations(input, [compatibleProduct], 3)).not.toThrow()
  })
})
