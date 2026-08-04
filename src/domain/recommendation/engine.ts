/**
 * Motor de recomendación de OKIN BreadAdvisor
 *
 * Implementa un sistema de reglas explicable con funciones puras.
 * Todos los pesos están nombrados y documentados.
 * Todos los resultados son deterministas y auditables.
 *
 * AVISO: Datos y reglas simulados. No representan algoritmos reales de OKIN.
 */

import type {
  Product,
  RecommendationInput,
  RecommendationResult,
  RecommendationScore,
  RecommendationReason,
  RecommendationWarning,
} from '../models/index.ts'

// ─── Pesos del motor (documentados, sin números mágicos) ──────────────────────

const WEIGHTS = {
  /** Compatibilidad del producto con el tipo de establecimiento */
  ESTABLISHMENT_MATCH: 30,
  /** Compatibilidad con los tipos de servicio seleccionados */
  SERVICE_MATCH: 25,
  /** Coincidencia con las preferencias del cliente */
  PREFERENCE_MATCH: 20,
  /** Adecuación de la complejidad operativa a la infraestructura */
  OPERATIONAL_FIT: 15,
  /** Adecuación logística a la frecuencia de entrega */
  LOGISTICAL_FIT: 10,
} as const

const TOTAL_WEIGHT = Object.values(WEIGHTS).reduce((a, b) => a + b, 0) // 100

/** Umbral mínimo de puntuación para incluir un producto en recomendaciones */
const MIN_SCORE_THRESHOLD = 20

/** Tiempo máximo de preparación que se considera "bajo" (minutos) */
const LOW_PREP_TIME_THRESHOLD = 20

/** Tiempo máximo de preparación que se considera "medio" (minutos) */
const MEDIUM_PREP_TIME_THRESHOLD = 30

// ─── Funciones auxiliares ──────────────────────────────────────────────────────

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

function normalizeScore(raw: number, max: number): number {
  if (max === 0) return 0
  return clamp((raw / max) * 100, 0, 100)
}

// ─── Reglas individuales ───────────────────────────────────────────────────────

function scoreEstablishmentMatch(
  input: RecommendationInput,
  product: Product
): RecommendationReason {
  const matches = product.recommendedEstablishments.includes(
    input.customerProfile.establishmentType
  )
  const score = matches ? WEIGHTS.ESTABLISHMENT_MATCH : 0

  return {
    ruleId: 'establishment-match',
    ruleName: 'Compatibilidad con establecimiento',
    score,
    explanation: matches
      ? `El producto está recomendado para establecimientos de tipo "${input.customerProfile.establishmentType}".`
      : `El producto no está optimizado para establecimientos de tipo "${input.customerProfile.establishmentType}".`,
  }
}

function scoreServiceMatch(
  input: RecommendationInput,
  product: Product
): RecommendationReason {
  const selectedServices = input.customerProfile.serviceTypes
  if (selectedServices.length === 0) {
    return {
      ruleId: 'service-match',
      ruleName: 'Compatibilidad con servicio',
      score: WEIGHTS.SERVICE_MATCH / 2,
      explanation: 'No se han especificado tipos de servicio. Puntuación parcial aplicada.',
    }
  }

  const matchCount = selectedServices.filter((s) =>
    product.recommendedServices.includes(s)
  ).length

  const rawScore = matchCount / selectedServices.length
  const score = Math.round(rawScore * WEIGHTS.SERVICE_MATCH)

  return {
    ruleId: 'service-match',
    ruleName: 'Compatibilidad con servicio',
    score,
    explanation:
      matchCount > 0
        ? `El producto es compatible con ${matchCount} de ${selectedServices.length} servicio(s) seleccionado(s).`
        : 'El producto no es compatible con ninguno de los servicios seleccionados.',
  }
}

function scorePreferenceMatch(
  input: RecommendationInput,
  product: Product
): RecommendationReason {
  const selectedPreferences = input.customerProfile.preferences
  if (selectedPreferences.length === 0) {
    return {
      ruleId: 'preference-match',
      ruleName: 'Coincidencia de preferencias',
      score: WEIGHTS.PREFERENCE_MATCH / 2,
      explanation: 'No se han especificado preferencias. Puntuación parcial aplicada.',
    }
  }

  const matchCount = selectedPreferences.filter((p) =>
    product.preferences.includes(p)
  ).length

  const rawScore = matchCount / selectedPreferences.length
  const score = Math.round(rawScore * WEIGHTS.PREFERENCE_MATCH)

  return {
    ruleId: 'preference-match',
    ruleName: 'Coincidencia de preferencias',
    score,
    explanation:
      matchCount > 0
        ? `El producto coincide con ${matchCount} de ${selectedPreferences.length} preferencia(s) seleccionada(s).`
        : 'El producto no coincide con las preferencias seleccionadas.',
  }
}

function scoreOperationalFit(
  input: RecommendationInput,
  product: Product
): RecommendationReason {
  const maxPrepTime = input.infrastructureProfile.maxPrepTimeMinutes
  const bakeTime = product.simulatedBakeTimeMinutes
  const complexity = product.operationalComplexity

  // Verificar tiempo de preparación
  const timeOk = bakeTime === 0 || bakeTime <= maxPrepTime
  const complexityScore =
    complexity === 'low' ? 1 : complexity === 'medium' ? 0.7 : 0.4

  let score: number
  let explanation: string

  if (!timeOk) {
    score = 0
    explanation = `El tiempo de horneado simulado (${bakeTime} min) supera el máximo disponible (${maxPrepTime} min).`
  } else if (bakeTime === 0) {
    score = Math.round(complexityScore * WEIGHTS.OPERATIONAL_FIT)
    explanation = `Producto sin horneado requerido. Complejidad operativa: ${complexity}.`
  } else if (bakeTime <= LOW_PREP_TIME_THRESHOLD) {
    score = Math.round(complexityScore * WEIGHTS.OPERATIONAL_FIT)
    explanation = `Tiempo de horneado bajo (${bakeTime} min). Complejidad operativa: ${complexity}.`
  } else if (bakeTime <= MEDIUM_PREP_TIME_THRESHOLD) {
    score = Math.round(complexityScore * WEIGHTS.OPERATIONAL_FIT * 0.8)
    explanation = `Tiempo de horneado moderado (${bakeTime} min). Complejidad operativa: ${complexity}.`
  } else {
    score = Math.round(complexityScore * WEIGHTS.OPERATIONAL_FIT * 0.6)
    explanation = `Tiempo de horneado elevado (${bakeTime} min). Complejidad operativa: ${complexity}.`
  }

  return {
    ruleId: 'operational-fit',
    ruleName: 'Adecuación operativa',
    score,
    explanation,
  }
}

function scoreLogisticalFit(
  input: RecommendationInput,
  product: Product
): RecommendationReason {
  const frequency = input.infrastructureProfile.logisticsFrequency
  const productFit = product.logisticalFit

  // Mapeo de frecuencia logística a necesidad de reposición
  const frequencyScore: Record<string, number> = {
    daily: 1,
    'every-2-days': 0.8,
    'twice-weekly': 0.6,
    weekly: 0.4,
  }

  const productFitScore: Record<string, number> = {
    high: 1,
    medium: 0.7,
    low: 0.4,
  }

  const freqVal = frequencyScore[frequency] ?? 0.5
  const prodVal = productFitScore[productFit] ?? 0.5

  // Compatibilidad: alta frecuencia + alta adecuación = máxima puntuación
  const combined = (freqVal + prodVal) / 2
  const score = Math.round(combined * WEIGHTS.LOGISTICAL_FIT)

  return {
    ruleId: 'logistical-fit',
    ruleName: 'Adecuación logística',
    score,
    explanation: `Frecuencia logística "${frequency}" con adecuación del producto "${productFit}".`,
  }
}

// ─── Generación de advertencias ────────────────────────────────────────────────

function generateWarnings(
  input: RecommendationInput,
  product: Product
): RecommendationWarning[] {
  const warnings: RecommendationWarning[] = []

  // Advertencia: tiempo de horneado supera el máximo
  if (
    product.simulatedBakeTimeMinutes > 0 &&
    product.simulatedBakeTimeMinutes > input.infrastructureProfile.maxPrepTimeMinutes
  ) {
    warnings.push({
      code: 'BAKE_TIME_EXCEEDED',
      message: `El tiempo de horneado simulado (${product.simulatedBakeTimeMinutes} min) supera el tiempo máximo de preparación configurado (${input.infrastructureProfile.maxPrepTimeMinutes} min).`,
      severity: 'warning',
    })
  }

  // Advertencia: complejidad alta con poco personal
  if (
    product.operationalComplexity === 'high' &&
    input.infrastructureProfile.availableStaff < 3
  ) {
    warnings.push({
      code: 'HIGH_COMPLEXITY_LOW_STAFF',
      message: 'Este producto tiene complejidad operativa alta. Se recomienda disponer de al menos 3 personas en cocina.',
      severity: 'warning',
    })
  }

  // Advertencia: adecuación logística baja con entrega semanal
  if (
    product.logisticalFit === 'low' &&
    input.infrastructureProfile.logisticsFrequency === 'weekly'
  ) {
    warnings.push({
      code: 'LOW_LOGISTICAL_FIT',
      message: 'La adecuación logística del producto es baja para una frecuencia de entrega semanal. Puede requerir mayor espacio de almacenamiento.',
      severity: 'info',
    })
  }

  // Advertencia: producto premium con volumen muy alto
  if (
    product.preferences.includes('premium') &&
    input.customerProfile.estimatedDiners > 200
  ) {
    warnings.push({
      code: 'PREMIUM_HIGH_VOLUME',
      message: 'Producto premium con volumen de comensales elevado. Evalúe el impacto en costes operativos.',
      severity: 'info',
    })
  }

  return warnings
}

// ─── Funciones principales exportadas ─────────────────────────────────────────

/**
 * Calcula la puntuación de un producto para un perfil dado.
 * Función pura: mismo input → mismo output.
 */
export function scoreProduct(
  input: RecommendationInput,
  product: Product
): RecommendationScore {
  const reasons: RecommendationReason[] = [
    scoreEstablishmentMatch(input, product),
    scoreServiceMatch(input, product),
    scorePreferenceMatch(input, product),
    scoreOperationalFit(input, product),
    scoreLogisticalFit(input, product),
  ]

  const warnings = generateWarnings(input, product)

  const totalScore = reasons.reduce((sum, r) => sum + r.score, 0)

  // Puntuaciones por dimensión (normalizadas a 0-100)
  const establishmentReason = reasons.find((r) => r.ruleId === 'establishment-match')
  const serviceReason = reasons.find((r) => r.ruleId === 'service-match')
  const preferenceReason = reasons.find((r) => r.ruleId === 'preference-match')
  const operationalReason = reasons.find((r) => r.ruleId === 'operational-fit')
  const logisticalReason = reasons.find((r) => r.ruleId === 'logistical-fit')

  const commercialFit = normalizeScore(
    (establishmentReason?.score ?? 0) + (serviceReason?.score ?? 0) + (preferenceReason?.score ?? 0),
    WEIGHTS.ESTABLISHMENT_MATCH + WEIGHTS.SERVICE_MATCH + WEIGHTS.PREFERENCE_MATCH
  )

  const operationalFit = normalizeScore(
    operationalReason?.score ?? 0,
    WEIGHTS.OPERATIONAL_FIT
  )

  const logisticalFit = normalizeScore(
    logisticalReason?.score ?? 0,
    WEIGHTS.LOGISTICAL_FIT
  )

  return {
    productId: product.id,
    commercialFit: Math.round(commercialFit),
    operationalFit: Math.round(operationalFit),
    logisticalFit: Math.round(logisticalFit),
    totalScore: normalizeScore(totalScore, TOTAL_WEIGHT),
    reasons,
    warnings,
  }
}

/**
 * Ordena los productos por puntuación descendente.
 * Función pura: no modifica el array original.
 */
export function rankProducts(
  input: RecommendationInput,
  products: Product[]
): RecommendationScore[] {
  return products
    .map((product) => scoreProduct(input, product))
    .filter((score) => score.totalScore >= MIN_SCORE_THRESHOLD)
    .sort((a, b) => b.totalScore - a.totalScore)
}

/**
 * Genera una explicación textual de por qué se recomienda un producto.
 * Función pura.
 */
export function explainRecommendation(
  input: RecommendationInput,
  product: Product
): string {
  const score = scoreProduct(input, product)
  const topReasons = [...score.reasons]
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .filter((r) => r.score > 0)

  if (topReasons.length === 0) {
    return 'Este producto no presenta compatibilidad significativa con el perfil configurado.'
  }

  const lines = topReasons.map((r) => `• ${r.explanation}`)
  return `Puntuación global: ${Math.round(score.totalScore)}/100\n\n${lines.join('\n')}`
}

/**
 * Devuelve los N mejores productos recomendados con su resultado completo.
 * Función pura.
 */
export function getTopRecommendations(
  input: RecommendationInput,
  products: Product[],
  limit: number
): RecommendationResult[] {
  const ranked = rankProducts(input, products)
  const top = ranked.slice(0, limit)

  return top.map((score) => {
    const product = products.find((p) => p.id === score.productId)
    if (!product) {
      throw new Error(`Product not found: ${score.productId}`)
    }
    return {
      product,
      totalScore: Math.round(score.totalScore),
      commercialFit: score.commercialFit,
      operationalFit: score.operationalFit,
      logisticalFit: score.logisticalFit,
      reasons: score.reasons,
      warnings: score.warnings,
      isSimulated: true as const,
    }
  })
}
