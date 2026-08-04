/**
 * Caso de uso: Enviar solicitud comercial.
 * No conecta servicios externos. Persiste localmente.
 */

import type {
  CommercialRequest,
  CommercialRequestType,
  Result,
} from '../../domain/models/index.ts'
import type { CommercialRequestRepository } from '../../infrastructure/persistence/interfaces.ts'
import type { AnalyticsTracker } from '../../infrastructure/analytics/tracker.ts'
import { createEvent } from '../../infrastructure/analytics/tracker.ts'

export interface SubmitCommercialRequestInput {
  readonly type: CommercialRequestType
  readonly companyName: string
  readonly customerProfileId: string
  readonly selectedProductIds: string[]
  readonly comment: string
}

function generateId(): string {
  return `req-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

export function submitCommercialRequest(
  input: SubmitCommercialRequestInput,
  repository: CommercialRequestRepository,
  analytics: AnalyticsTracker
): Result<CommercialRequest> {
  if (!input.companyName.trim()) {
    return {
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'El nombre de empresa es obligatorio.',
        field: 'companyName',
      },
    }
  }

  if (input.selectedProductIds.length === 0) {
    return {
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Debe seleccionar al menos un producto.',
        field: 'selectedProductIds',
      },
    }
  }

  const request: CommercialRequest = {
    id: generateId(),
    type: input.type,
    companyName: input.companyName.trim(),
    customerProfileId: input.customerProfileId,
    selectedProductIds: input.selectedProductIds,
    comment: input.comment.trim(),
    createdAt: new Date().toISOString(),
    status: 'new',
    isSimulated: true,
  }

  const saveResult = repository.save(request)
  if (!saveResult.success) return saveResult

  analytics.track(
    createEvent('commercial_request_submitted', {
      requestType: input.type,
      productCount: input.selectedProductIds.length,
    })
  )

  return { success: true, data: request }
}
