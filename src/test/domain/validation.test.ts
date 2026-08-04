import { describe, it, expect } from 'vitest'
import {
  validateCustomerProfile,
  validateInfrastructureProfile,
} from '../../domain/validation/profile.ts'
import type { CustomerProfile, InfrastructureProfile } from '../../domain/models/index.ts'

const validProfile: CustomerProfile = {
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

const validInfra: InfrastructureProfile = {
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

describe('validateCustomerProfile', () => {
  it('válida un perfil correcto', () => {
    const result = validateCustomerProfile(validProfile)
    expect(result.valid).toBe(true)
    expect(result.errors).toHaveLength(0)
  })

  it('rechaza perfil sin tipo de establecimiento', () => {
    const result = validateCustomerProfile({ ...validProfile, establishmentType: undefined as never })
    expect(result.valid).toBe(false)
    expect(result.errors.some((e) => e.field === 'establishmentType')).toBe(true)
  })

  it('rechaza perfil sin país', () => {
    const result = validateCustomerProfile({ ...validProfile, country: '' })
    expect(result.valid).toBe(false)
    expect(result.errors.some((e) => e.field === 'country')).toBe(true)
  })

  it('rechaza servicios diarios <= 0', () => {
    const result = validateCustomerProfile({ ...validProfile, dailyServices: 0 })
    expect(result.valid).toBe(false)
    expect(result.errors.some((e) => e.field === 'dailyServices')).toBe(true)
  })

  it('rechaza días de apertura fuera de rango', () => {
    const r1 = validateCustomerProfile({ ...validProfile, weeklyOpenDays: 0 })
    const r2 = validateCustomerProfile({ ...validProfile, weeklyOpenDays: 8 })
    expect(r1.valid).toBe(false)
    expect(r2.valid).toBe(false)
  })

  it('rechaza sin tipos de servicio', () => {
    const result = validateCustomerProfile({ ...validProfile, serviceTypes: [] })
    expect(result.valid).toBe(false)
    expect(result.errors.some((e) => e.field === 'serviceTypes')).toBe(true)
  })

  it('devuelve múltiples errores cuando hay varios problemas', () => {
    const result = validateCustomerProfile({
      ...validProfile,
      country: '',
      dailyServices: 0,
      serviceTypes: [],
    })
    expect(result.errors.length).toBeGreaterThan(1)
  })
})

describe('validateInfrastructureProfile', () => {
  it('válida una infraestructura correcta', () => {
    const result = validateInfrastructureProfile(validInfra)
    expect(result.valid).toBe(true)
    expect(result.errors).toHaveLength(0)
  })

  it('rechaza sin tipo de horno', () => {
    const result = validateInfrastructureProfile({ ...validInfra, ovenType: undefined as never })
    expect(result.valid).toBe(false)
    expect(result.errors.some((e) => e.field === 'ovenType')).toBe(true)
  })

  it('rechaza capacidad de horno negativa', () => {
    const result = validateInfrastructureProfile({ ...validInfra, ovenCapacityUnits: -1 })
    expect(result.valid).toBe(false)
    expect(result.errors.some((e) => e.field === 'ovenCapacityUnits')).toBe(true)
  })

  it('rechaza sin frecuencia logística', () => {
    const result = validateInfrastructureProfile({ ...validInfra, logisticsFrequency: undefined as never })
    expect(result.valid).toBe(false)
    expect(result.errors.some((e) => e.field === 'logisticsFrequency')).toBe(true)
  })

  it('rechaza personal <= 0', () => {
    const result = validateInfrastructureProfile({ ...validInfra, availableStaff: 0 })
    expect(result.valid).toBe(false)
    expect(result.errors.some((e) => e.field === 'availableStaff')).toBe(true)
  })

  it('rechaza tiempo máximo de preparación <= 0', () => {
    const result = validateInfrastructureProfile({ ...validInfra, maxPrepTimeMinutes: 0 })
    expect(result.valid).toBe(false)
    expect(result.errors.some((e) => e.field === 'maxPrepTimeMinutes')).toBe(true)
  })
})
