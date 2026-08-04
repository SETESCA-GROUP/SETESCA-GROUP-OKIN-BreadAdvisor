/**
 * Interfaces de repositorio para persistencia desacoplada.
 * React no accede directamente a localStorage.
 * Los adaptadores gestionan serialización y errores.
 */

import type {
  CustomerProfile,
  InfrastructureProfile,
  RecommendationResult,
  CommercialRequest,
  Result,
} from '../../domain/models/index.ts'

export interface CustomerProfileRepository {
  save(profile: CustomerProfile, infrastructure: InfrastructureProfile): Result<void>
  load(): Result<{ profile: CustomerProfile; infrastructure: InfrastructureProfile } | null>
  clear(): Result<void>
}

export interface RecommendationRepository {
  save(results: RecommendationResult[]): Result<void>
  load(): Result<RecommendationResult[] | null>
  clear(): Result<void>
}

export interface CommercialRequestRepository {
  save(request: CommercialRequest): Result<void>
  loadAll(): Result<CommercialRequest[]>
  updateStatus(id: string, status: CommercialRequest['status']): Result<void>
  delete(id: string): Result<void>
  clear(): Result<void>
}
