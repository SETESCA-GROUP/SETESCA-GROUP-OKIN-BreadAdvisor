/**
 * Adaptadores localStorage para OKIN BreadAdvisor.
 *
 * Gestiona serialización, errores y aislamiento de React.
 * Todos los adaptadores son sustituibles por implementaciones reales
 * (Supabase, API REST, etc.) sin modificar la capa de aplicación.
 *
 * Futura integración documentada: ver docs/architecture.md#persistence
 */

import type {
  CustomerProfile,
  InfrastructureProfile,
  RecommendationResult,
  CommercialRequest,
  Result,
  DomainError,
} from '../../domain/models/index.ts'
import type {
  CustomerProfileRepository,
  RecommendationRepository,
  CommercialRequestRepository,
} from './interfaces.ts'

// ─── Claves de almacenamiento ──────────────────────────────────────────────────

const STORAGE_KEYS = {
  CUSTOMER_PROFILE: 'okin_ba_customer_profile',
  INFRASTRUCTURE: 'okin_ba_infrastructure',
  RECOMMENDATIONS: 'okin_ba_recommendations',
  COMMERCIAL_REQUESTS: 'okin_ba_commercial_requests',
} as const

// ─── Helpers ───────────────────────────────────────────────────────────────────

function storageError(message: string): Result<never> {
  const error: DomainError = { code: 'STORAGE_ERROR', message }
  return { success: false, error }
}

function safeSet(key: string, value: unknown): Result<void> {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return { success: true, data: undefined }
  } catch (e) {
    return storageError(`Error al guardar en localStorage: ${String(e)}`)
  }
}

function safeGet<T>(key: string): Result<T | null> {
  try {
    const raw = localStorage.getItem(key)
    if (raw === null) return { success: true, data: null }
    return { success: true, data: JSON.parse(raw) as T }
  } catch (e) {
    return storageError(`Error al leer de localStorage: ${String(e)}`)
  }
}

function safeRemove(key: string): Result<void> {
  try {
    localStorage.removeItem(key)
    return { success: true, data: undefined }
  } catch (e) {
    return storageError(`Error al eliminar de localStorage: ${String(e)}`)
  }
}

// ─── LocalStorageCustomerProfileRepository ────────────────────────────────────

export class LocalStorageCustomerProfileRepository
  implements CustomerProfileRepository
{
  save(
    profile: CustomerProfile,
    infrastructure: InfrastructureProfile
  ): Result<void> {
    const profileResult = safeSet(STORAGE_KEYS.CUSTOMER_PROFILE, profile)
    if (!profileResult.success) return profileResult

    const infraResult = safeSet(STORAGE_KEYS.INFRASTRUCTURE, infrastructure)
    if (!infraResult.success) return infraResult

    return { success: true, data: undefined }
  }

  load(): Result<{
    profile: CustomerProfile
    infrastructure: InfrastructureProfile
  } | null> {
    const profileResult = safeGet<CustomerProfile>(STORAGE_KEYS.CUSTOMER_PROFILE)
    if (!profileResult.success) return profileResult

    const infraResult = safeGet<InfrastructureProfile>(STORAGE_KEYS.INFRASTRUCTURE)
    if (!infraResult.success) return infraResult

    if (profileResult.data === null || infraResult.data === null) {
      return { success: true, data: null }
    }

    return {
      success: true,
      data: {
        profile: profileResult.data,
        infrastructure: infraResult.data,
      },
    }
  }

  clear(): Result<void> {
    const r1 = safeRemove(STORAGE_KEYS.CUSTOMER_PROFILE)
    if (!r1.success) return r1
    return safeRemove(STORAGE_KEYS.INFRASTRUCTURE)
  }
}

// ─── LocalStorageRecommendationRepository ─────────────────────────────────────

export class LocalStorageRecommendationRepository
  implements RecommendationRepository
{
  save(results: RecommendationResult[]): Result<void> {
    return safeSet(STORAGE_KEYS.RECOMMENDATIONS, results)
  }

  load(): Result<RecommendationResult[] | null> {
    return safeGet<RecommendationResult[]>(STORAGE_KEYS.RECOMMENDATIONS)
  }

  clear(): Result<void> {
    return safeRemove(STORAGE_KEYS.RECOMMENDATIONS)
  }
}

// ─── LocalStorageCommercialRequestRepository ──────────────────────────────────

export class LocalStorageCommercialRequestRepository
  implements CommercialRequestRepository
{
  save(request: CommercialRequest): Result<void> {
    const loadResult = this.loadAll()
    if (!loadResult.success) return loadResult

    const existing = loadResult.data
    const updated = [...existing, request]
    return safeSet(STORAGE_KEYS.COMMERCIAL_REQUESTS, updated)
  }

  loadAll(): Result<CommercialRequest[]> {
    const result = safeGet<CommercialRequest[]>(STORAGE_KEYS.COMMERCIAL_REQUESTS)
    if (!result.success) return result
    return { success: true, data: result.data ?? [] }
  }

  updateStatus(
    id: string,
    status: CommercialRequest['status']
  ): Result<void> {
    const loadResult = this.loadAll()
    if (!loadResult.success) return loadResult

    const updated = loadResult.data.map((r) =>
      r.id === id ? { ...r, status } : r
    )
    return safeSet(STORAGE_KEYS.COMMERCIAL_REQUESTS, updated)
  }

  delete(id: string): Result<void> {
    const loadResult = this.loadAll()
    if (!loadResult.success) return loadResult

    const updated = loadResult.data.filter((r) => r.id !== id)
    return safeSet(STORAGE_KEYS.COMMERCIAL_REQUESTS, updated)
  }

  clear(): Result<void> {
    return safeRemove(STORAGE_KEYS.COMMERCIAL_REQUESTS)
  }
}
