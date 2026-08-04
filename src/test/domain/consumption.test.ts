import { describe, it, expect } from 'vitest'
import {
  estimateConsumption,
  calculateDailyUnits,
  calculateWeeklyUnits,
  calculateWaste,
  calculateTotalWithWaste,
  calculateEstimatedBoxes,
  validateConsumptionInput,
} from '../../domain/simulation/consumption.ts'
import type { ConsumptionInput, Product } from '../../domain/models/index.ts'

const mockProduct: Product = {
  id: 'prod-test',
  name: 'Producto Test',
  family: 'Test',
  format: 'Test 250g',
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

const baseInput: ConsumptionInput = {
  product: mockProduct,
  dailyServices: 2,
  weeklyOpenDays: 6,
  unitsPerService: 10,
  wastePercentage: 5,
}

describe('calculateDailyUnits', () => {
  it('calcula correctamente las unidades diarias', () => {
    expect(calculateDailyUnits(2, 10)).toBe(20)
    expect(calculateDailyUnits(3, 15)).toBe(45)
    expect(calculateDailyUnits(1, 100)).toBe(100)
  })

  it('devuelve 0 si servicios es 0', () => {
    expect(calculateDailyUnits(0, 10)).toBe(0)
  })
})

describe('calculateWeeklyUnits', () => {
  it('calcula correctamente las unidades semanales', () => {
    expect(calculateWeeklyUnits(20, 6)).toBe(120)
    expect(calculateWeeklyUnits(50, 7)).toBe(350)
  })
})

describe('calculateWaste', () => {
  it('calcula la merma correctamente', () => {
    expect(calculateWaste(100, 5)).toBe(5)
    expect(calculateWaste(100, 10)).toBe(10)
    expect(calculateWaste(120, 5)).toBe(6)
  })

  it('redondea hacia arriba', () => {
    expect(calculateWaste(100, 3)).toBe(3) // 3% de 100 = 3
    expect(calculateWaste(101, 3)).toBe(4) // 3% de 101 = 3.03 → ceil = 4
  })

  it('devuelve 0 para merma 0%', () => {
    expect(calculateWaste(100, 0)).toBe(0)
  })
})

describe('calculateTotalWithWaste', () => {
  it('suma correctamente unidades y merma', () => {
    expect(calculateTotalWithWaste(100, 5)).toBe(105)
    expect(calculateTotalWithWaste(120, 10)).toBe(130)
  })
})

describe('calculateEstimatedBoxes', () => {
  it('calcula cajas correctamente', () => {
    expect(calculateEstimatedBoxes(40, 40)).toBe(1)
    expect(calculateEstimatedBoxes(41, 40)).toBe(2)
    expect(calculateEstimatedBoxes(80, 40)).toBe(2)
  })

  it('redondea hacia arriba', () => {
    expect(calculateEstimatedBoxes(41, 40)).toBe(2)
  })

  it('devuelve 0 si unitsPerBox es 0', () => {
    expect(calculateEstimatedBoxes(100, 0)).toBe(0)
  })
})

describe('validateConsumptionInput', () => {
  it('no devuelve errores para input válido', () => {
    const errors = validateConsumptionInput(baseInput)
    expect(errors).toHaveLength(0)
  })

  it('devuelve error para servicios diarios <= 0', () => {
    const errors = validateConsumptionInput({ ...baseInput, dailyServices: 0 })
    expect(errors.some((e) => e.field === 'dailyServices')).toBe(true)
  })

  it('devuelve error para días de apertura fuera de rango', () => {
    const errors1 = validateConsumptionInput({ ...baseInput, weeklyOpenDays: 0 })
    const errors2 = validateConsumptionInput({ ...baseInput, weeklyOpenDays: 8 })
    expect(errors1.some((e) => e.field === 'weeklyOpenDays')).toBe(true)
    expect(errors2.some((e) => e.field === 'weeklyOpenDays')).toBe(true)
  })

  it('devuelve error para unidades por servicio <= 0', () => {
    const errors = validateConsumptionInput({ ...baseInput, unitsPerService: 0 })
    expect(errors.some((e) => e.field === 'unitsPerService')).toBe(true)
  })

  it('devuelve error para porcentaje de merma fuera de rango', () => {
    const errors1 = validateConsumptionInput({ ...baseInput, wastePercentage: -1 })
    const errors2 = validateConsumptionInput({ ...baseInput, wastePercentage: 51 })
    expect(errors1.some((e) => e.field === 'wastePercentage')).toBe(true)
    expect(errors2.some((e) => e.field === 'wastePercentage')).toBe(true)
  })
})

describe('estimateConsumption', () => {
  it('calcula estimación completa correctamente', () => {
    const result = estimateConsumption(baseInput)

    expect(result.productId).toBe(mockProduct.id)
    expect(result.dailyUnits).toBe(20) // 2 servicios × 10 unidades
    expect(result.weeklyUnits).toBe(120) // 20 × 6 días
    expect(result.estimatedWaste).toBe(6) // 5% de 120
    expect(result.totalUnitsWithWaste).toBe(126) // 120 + 6
    expect(result.estimatedBoxes).toBe(4) // ceil(126/40) = 4
    expect(result.isSimulated).toBe(true)
  })

  it('incluye supuestos en el resultado', () => {
    const result = estimateConsumption(baseInput)
    expect(result.assumptions.length).toBeGreaterThan(0)
  })

  it('es determinista', () => {
    const r1 = estimateConsumption(baseInput)
    const r2 = estimateConsumption(baseInput)

    expect(r1.weeklyUnits).toBe(r2.weeklyUnits)
    expect(r1.estimatedBoxes).toBe(r2.estimatedBoxes)
  })

  it('maneja merma 0% correctamente', () => {
    const result = estimateConsumption({ ...baseInput, wastePercentage: 0 })
    expect(result.estimatedWaste).toBe(0)
    expect(result.totalUnitsWithWaste).toBe(result.weeklyUnits)
  })

  it('usa merma por defecto para valores fuera de rango', () => {
    const resultNegative = estimateConsumption({ ...baseInput, wastePercentage: -5 })
    const resultOver = estimateConsumption({ ...baseInput, wastePercentage: 100 })

    // Deben usar el valor por defecto (5%) en lugar del valor inválido
    expect(resultNegative.estimatedWaste).toBeGreaterThan(0)
    expect(resultOver.estimatedWaste).toBeGreaterThan(0)
  })
})
