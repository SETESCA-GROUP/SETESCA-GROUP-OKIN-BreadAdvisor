/**
 * Simulador de consumo de OKIN BreadAdvisor
 *
 * Implementa fórmulas de estimación de consumo semanal.
 * Todas las fórmulas son puras y auditables.
 *
 * AVISO: Estimaciones orientativas basadas en datos simulados.
 * No representan previsiones comerciales reales.
 */

import type { ConsumptionInput, ConsumptionEstimate } from '../models/index.ts'

// ─── Constantes documentadas ───────────────────────────────────────────────────

/** Porcentaje de merma por defecto si no se especifica */
const DEFAULT_WASTE_PERCENTAGE = 5

/** Porcentaje máximo de merma aceptable */
const MAX_WASTE_PERCENTAGE = 50

/** Porcentaje mínimo de merma */
const MIN_WASTE_PERCENTAGE = 0

// ─── Validación de inputs ──────────────────────────────────────────────────────

export interface ConsumptionValidationError {
  readonly field: string
  readonly message: string
}

export function validateConsumptionInput(
  input: ConsumptionInput
): ConsumptionValidationError[] {
  const errors: ConsumptionValidationError[] = []

  if (input.dailyServices <= 0) {
    errors.push({ field: 'dailyServices', message: 'Los servicios diarios deben ser mayor que 0.' })
  }

  if (input.weeklyOpenDays <= 0 || input.weeklyOpenDays > 7) {
    errors.push({ field: 'weeklyOpenDays', message: 'Los días de apertura deben estar entre 1 y 7.' })
  }

  if (input.unitsPerService <= 0) {
    errors.push({ field: 'unitsPerService', message: 'Las unidades por servicio deben ser mayor que 0.' })
  }

  if (
    input.wastePercentage < MIN_WASTE_PERCENTAGE ||
    input.wastePercentage > MAX_WASTE_PERCENTAGE
  ) {
    errors.push({
      field: 'wastePercentage',
      message: `El porcentaje de merma debe estar entre ${MIN_WASTE_PERCENTAGE}% y ${MAX_WASTE_PERCENTAGE}%.`,
    })
  }

  return errors
}

// ─── Fórmulas de cálculo ───────────────────────────────────────────────────────

/**
 * Calcula las unidades diarias necesarias sin merma.
 */
export function calculateDailyUnits(
  dailyServices: number,
  unitsPerService: number
): number {
  return dailyServices * unitsPerService
}

/**
 * Calcula las unidades semanales sin merma.
 */
export function calculateWeeklyUnits(
  dailyUnits: number,
  weeklyOpenDays: number
): number {
  return dailyUnits * weeklyOpenDays
}

/**
 * Calcula la merma estimada en unidades.
 */
export function calculateWaste(
  weeklyUnits: number,
  wastePercentage: number
): number {
  return Math.ceil((weeklyUnits * wastePercentage) / 100)
}

/**
 * Calcula el total de unidades incluyendo merma.
 */
export function calculateTotalWithWaste(
  weeklyUnits: number,
  waste: number
): number {
  return weeklyUnits + waste
}

/**
 * Calcula el número estimado de cajas necesarias.
 */
export function calculateEstimatedBoxes(
  totalUnits: number,
  unitsPerBox: number
): number {
  if (unitsPerBox <= 0) return 0
  return Math.ceil(totalUnits / unitsPerBox)
}

// ─── Función principal ─────────────────────────────────────────────────────────

/**
 * Calcula la estimación completa de consumo para un producto y perfil dados.
 * Función pura: mismo input → mismo output.
 */
export function estimateConsumption(input: ConsumptionInput): ConsumptionEstimate {
  const wastePercentage =
    input.wastePercentage >= MIN_WASTE_PERCENTAGE &&
    input.wastePercentage <= MAX_WASTE_PERCENTAGE
      ? input.wastePercentage
      : DEFAULT_WASTE_PERCENTAGE

  const dailyUnits = calculateDailyUnits(input.dailyServices, input.unitsPerService)
  const weeklyUnits = calculateWeeklyUnits(dailyUnits, input.weeklyOpenDays)
  const estimatedWaste = calculateWaste(weeklyUnits, wastePercentage)
  const totalUnitsWithWaste = calculateTotalWithWaste(weeklyUnits, estimatedWaste)
  const estimatedBoxes = calculateEstimatedBoxes(
    totalUnitsWithWaste,
    input.product.simulatedUnitsPerBox
  )

  const assumptions: string[] = [
    `${input.dailyServices} servicio(s) diario(s) × ${input.unitsPerService} unidad(es) por servicio.`,
    `${input.weeklyOpenDays} día(s) de apertura semanal.`,
    `Merma estimada del ${wastePercentage}% sobre el total semanal.`,
    `${input.product.simulatedUnitsPerBox} unidades por caja (dato simulado).`,
    'Estimación orientativa. No representa una previsión comercial real.',
  ]

  return {
    productId: input.product.id,
    dailyUnits,
    weeklyUnits,
    estimatedWaste,
    totalUnitsWithWaste,
    estimatedBoxes,
    assumptions,
    isSimulated: true,
  }
}
