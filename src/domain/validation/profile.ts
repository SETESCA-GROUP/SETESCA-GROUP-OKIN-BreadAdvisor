/**
 * Validaciones centralizadas para perfiles de cliente e infraestructura.
 * Todas las validaciones devuelven errores explícitos, sin excepciones.
 */

import type {
  CustomerProfile,
  InfrastructureProfile,
  DomainError,
} from '../models/index.ts'

export interface ValidationResult {
  readonly valid: boolean
  readonly errors: DomainError[]
}

// ─── Validación de CustomerProfile ────────────────────────────────────────────

export function validateCustomerProfile(
  profile: Partial<CustomerProfile>
): ValidationResult {
  const errors: DomainError[] = []

  if (!profile.establishmentType) {
    errors.push({
      code: 'VALIDATION_ERROR',
      message: 'El tipo de establecimiento es obligatorio.',
      field: 'establishmentType',
    })
  }

  if (!profile.country || profile.country.trim().length === 0) {
    errors.push({
      code: 'VALIDATION_ERROR',
      message: 'El país es obligatorio.',
      field: 'country',
    })
  }

  if (!profile.marketType) {
    errors.push({
      code: 'VALIDATION_ERROR',
      message: 'El tipo de mercado es obligatorio.',
      field: 'marketType',
    })
  }

  if (
    profile.dailyServices === undefined ||
    profile.dailyServices === null ||
    profile.dailyServices <= 0
  ) {
    errors.push({
      code: 'VALIDATION_ERROR',
      message: 'Los servicios diarios deben ser mayor que 0.',
      field: 'dailyServices',
    })
  }

  if (
    profile.weeklyOpenDays === undefined ||
    profile.weeklyOpenDays === null ||
    profile.weeklyOpenDays < 1 ||
    profile.weeklyOpenDays > 7
  ) {
    errors.push({
      code: 'VALIDATION_ERROR',
      message: 'Los días de apertura deben estar entre 1 y 7.',
      field: 'weeklyOpenDays',
    })
  }

  if (
    profile.estimatedDiners === undefined ||
    profile.estimatedDiners === null ||
    profile.estimatedDiners <= 0
  ) {
    errors.push({
      code: 'VALIDATION_ERROR',
      message: 'El número estimado de comensales debe ser mayor que 0.',
      field: 'estimatedDiners',
    })
  }

  if (
    profile.servicePoints === undefined ||
    profile.servicePoints === null ||
    profile.servicePoints <= 0
  ) {
    errors.push({
      code: 'VALIDATION_ERROR',
      message: 'El número de puntos de servicio debe ser mayor que 0.',
      field: 'servicePoints',
    })
  }

  if (!profile.serviceTypes || profile.serviceTypes.length === 0) {
    errors.push({
      code: 'VALIDATION_ERROR',
      message: 'Debe seleccionar al menos un tipo de servicio.',
      field: 'serviceTypes',
    })
  }

  return { valid: errors.length === 0, errors }
}

// ─── Validación de InfrastructureProfile ──────────────────────────────────────

export function validateInfrastructureProfile(
  profile: Partial<InfrastructureProfile>
): ValidationResult {
  const errors: DomainError[] = []

  if (!profile.ovenType) {
    errors.push({
      code: 'VALIDATION_ERROR',
      message: 'El tipo de horno es obligatorio.',
      field: 'ovenType',
    })
  }

  if (
    profile.ovenCapacityUnits === undefined ||
    profile.ovenCapacityUnits === null ||
    profile.ovenCapacityUnits < 0
  ) {
    errors.push({
      code: 'VALIDATION_ERROR',
      message: 'La capacidad del horno no puede ser negativa.',
      field: 'ovenCapacityUnits',
    })
  }

  if (
    profile.freezerSpaceM3 === undefined ||
    profile.freezerSpaceM3 === null ||
    profile.freezerSpaceM3 < 0
  ) {
    errors.push({
      code: 'VALIDATION_ERROR',
      message: 'El espacio de congelación no puede ser negativo.',
      field: 'freezerSpaceM3',
    })
  }

  if (!profile.logisticsFrequency) {
    errors.push({
      code: 'VALIDATION_ERROR',
      message: 'La frecuencia logística es obligatoria.',
      field: 'logisticsFrequency',
    })
  }

  if (
    profile.availableStaff === undefined ||
    profile.availableStaff === null ||
    profile.availableStaff <= 0
  ) {
    errors.push({
      code: 'VALIDATION_ERROR',
      message: 'El personal disponible debe ser mayor que 0.',
      field: 'availableStaff',
    })
  }

  if (
    profile.maxPrepTimeMinutes === undefined ||
    profile.maxPrepTimeMinutes === null ||
    profile.maxPrepTimeMinutes <= 0
  ) {
    errors.push({
      code: 'VALIDATION_ERROR',
      message: 'El tiempo máximo de preparación debe ser mayor que 0.',
      field: 'maxPrepTimeMinutes',
    })
  }

  return { valid: errors.length === 0, errors }
}
