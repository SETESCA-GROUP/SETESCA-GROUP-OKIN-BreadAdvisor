/**
 * Modelos de dominio de OKIN BreadAdvisor
 *
 * AVISO: Todos los tipos, reglas y datos son simulados y no representan
 * información comercial o técnica oficial de OKIN.
 */

// ─── Enumeraciones base ────────────────────────────────────────────────────────

export type EstablishmentType =
  | 'restaurant'
  | 'hotel'
  | 'cafe'
  | 'catering'
  | 'collective'
  | 'retail'

export type ServiceType =
  | 'breakfast'
  | 'menu'
  | 'sandwiches'
  | 'burgers'
  | 'fine-dining'
  | 'buffet'

export type ProductPreference =
  | 'rustic'
  | 'gourmet'
  | 'wholegrain'
  | 'clean-label'
  | 'packaged'
  | 'individual'
  | 'family'
  | 'high-rotation'
  | 'premium'

export type OvenType =
  | 'convection'
  | 'deck'
  | 'microwave'
  | 'none'
  | 'combined'

export type LogisticsFrequency =
  | 'daily'
  | 'every-2-days'
  | 'twice-weekly'
  | 'weekly'

export type MarketType =
  | 'urban'
  | 'suburban'
  | 'rural'
  | 'tourist'
  | 'corporate'

export type CommercialRequestType =
  | 'information'
  | 'sample'
  | 'advisory'
  | 'co-development'

export type CommercialRequestStatus =
  | 'new'
  | 'under-review'
  | 'contacted'
  | 'closed'

export type OperationalComplexity = 'low' | 'medium' | 'high'
export type LogisticalFit = 'low' | 'medium' | 'high'

// ─── Perfil del cliente ────────────────────────────────────────────────────────

export interface CustomerProfile {
  readonly id: string
  readonly establishmentType: EstablishmentType
  readonly country: string
  readonly region?: string
  readonly marketType: MarketType
  readonly dailyServices: number
  readonly weeklyOpenDays: number
  readonly estimatedDiners: number
  readonly servicePoints: number
  readonly serviceTypes: ServiceType[]
  readonly preferences: ProductPreference[]
  readonly isSimulated: true
}

export interface InfrastructureProfile {
  readonly id: string
  readonly customerId: string
  readonly ovenType: OvenType
  readonly ovenCapacityUnits: number
  readonly freezerSpaceM3: number
  readonly logisticsFrequency: LogisticsFrequency
  readonly availableStaff: number
  readonly maxPrepTimeMinutes: number
  readonly isSimulated: true
}

// ─── Producto simulado ─────────────────────────────────────────────────────────

export interface Product {
  readonly id: string
  readonly name: string
  readonly family: string
  readonly format: string
  readonly weightGrams: number
  readonly recommendedEstablishments: EstablishmentType[]
  readonly recommendedServices: ServiceType[]
  readonly preferences: ProductPreference[]
  readonly simulatedBakeTimeMinutes: number
  readonly simulatedUnitsPerBox: number
  readonly operationalComplexity: OperationalComplexity
  readonly logisticalFit: LogisticalFit
  readonly commercialTags: string[]
  readonly description: string
  readonly isSimulated: true
}

export interface ProductCompatibility {
  readonly productId: string
  readonly establishmentType: EstablishmentType
  readonly compatibilityScore: number
  readonly notes: string
}

// ─── Motor de recomendación ────────────────────────────────────────────────────

export interface RecommendationInput {
  readonly customerProfile: CustomerProfile
  readonly infrastructureProfile: InfrastructureProfile
}

export interface RecommendationRule {
  readonly id: string
  readonly name: string
  readonly weight: number
  readonly description: string
}

export interface RecommendationReason {
  readonly ruleId: string
  readonly ruleName: string
  readonly score: number
  readonly explanation: string
}

export interface RecommendationWarning {
  readonly code: string
  readonly message: string
  readonly severity: 'info' | 'warning' | 'critical'
}

export interface RecommendationScore {
  readonly productId: string
  readonly commercialFit: number
  readonly operationalFit: number
  readonly logisticalFit: number
  readonly totalScore: number
  readonly reasons: RecommendationReason[]
  readonly warnings: RecommendationWarning[]
}

export interface RecommendationResult {
  readonly product: Product
  readonly totalScore: number
  readonly commercialFit: number
  readonly operationalFit: number
  readonly logisticalFit: number
  readonly reasons: RecommendationReason[]
  readonly warnings: RecommendationWarning[]
  readonly isSimulated: true
}

// ─── Simulador de consumo ──────────────────────────────────────────────────────

export interface ConsumptionInput {
  readonly product: Product
  readonly dailyServices: number
  readonly weeklyOpenDays: number
  readonly unitsPerService: number
  readonly wastePercentage: number
}

export interface ConsumptionEstimate {
  readonly productId: string
  readonly dailyUnits: number
  readonly weeklyUnits: number
  readonly estimatedWaste: number
  readonly totalUnitsWithWaste: number
  readonly estimatedBoxes: number
  readonly assumptions: string[]
  readonly isSimulated: true
}

// ─── Solicitud comercial ───────────────────────────────────────────────────────

export interface CommercialRequest {
  readonly id: string
  readonly type: CommercialRequestType
  readonly companyName: string
  readonly customerProfileId: string
  readonly selectedProductIds: string[]
  readonly comment: string
  readonly createdAt: string
  readonly status: CommercialRequestStatus
  readonly isSimulated: true
}

// ─── Dashboard ────────────────────────────────────────────────────────────────

export interface DashboardMetric {
  readonly id: string
  readonly label: string
  readonly value: number
  readonly unit: string
  readonly trend?: 'up' | 'down' | 'stable'
  readonly trendPercentage?: number
  readonly isSimulated: true
}

export interface DashboardData {
  readonly metrics: DashboardMetric[]
  readonly topProducts: Array<{ productName: string; count: number }>
  readonly segmentActivity: Array<{ segment: string; count: number }>
  readonly geographicDistribution: Array<{ region: string; count: number }>
  readonly weeklyEvolution: Array<{ week: string; recommendations: number; requests: number }>
  readonly isSimulated: true
}

// ─── Analítica ────────────────────────────────────────────────────────────────

export type AnalyticsEventName =
  | 'wizard_started'
  | 'wizard_step_completed'
  | 'wizard_completed'
  | 'recommendation_generated'
  | 'product_selected'
  | 'comparison_opened'
  | 'simulation_completed'
  | 'commercial_request_submitted'

export interface AnalyticsEvent {
  readonly name: AnalyticsEventName
  readonly timestamp: string
  readonly properties?: Record<string, string | number | boolean>
}

// ─── Errores de dominio ────────────────────────────────────────────────────────

export type DomainErrorCode =
  | 'INVALID_PROFILE'
  | 'EMPTY_CATALOG'
  | 'INSUFFICIENT_DATA'
  | 'STORAGE_ERROR'
  | 'VALIDATION_ERROR'

export interface DomainError {
  readonly code: DomainErrorCode
  readonly message: string
  readonly field?: string
}

export type Result<T> =
  | { readonly success: true; readonly data: T }
  | { readonly success: false; readonly error: DomainError }
