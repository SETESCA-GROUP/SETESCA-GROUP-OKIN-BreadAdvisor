import { describe, it, expect, beforeEach } from 'vitest'
import {
  LocalStorageCustomerProfileRepository,
  LocalStorageRecommendationRepository,
  LocalStorageCommercialRequestRepository,
} from '../../infrastructure/persistence/localStorage.ts'
import type {
  CustomerProfile,
  InfrastructureProfile,
  CommercialRequest,
} from '../../domain/models/index.ts'

// jsdom proporciona localStorage en el entorno de test

const mockProfile: CustomerProfile = {
  id: 'profile-test',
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

const mockInfra: InfrastructureProfile = {
  id: 'infra-test',
  customerId: 'profile-test',
  ovenType: 'convection',
  ovenCapacityUnits: 50,
  freezerSpaceM3: 2,
  logisticsFrequency: 'daily',
  availableStaff: 3,
  maxPrepTimeMinutes: 25,
  isSimulated: true,
}

const mockRequest: CommercialRequest = {
  id: 'req-test-1',
  type: 'information',
  companyName: 'Empresa Test',
  customerProfileId: 'profile-test',
  selectedProductIds: ['prod-001'],
  comment: 'Test comment',
  createdAt: new Date().toISOString(),
  status: 'new',
  isSimulated: true,
}

describe('LocalStorageCustomerProfileRepository', () => {
  let repo: LocalStorageCustomerProfileRepository

  beforeEach(() => {
    localStorage.clear()
    repo = new LocalStorageCustomerProfileRepository()
  })

  it('guarda y carga el perfil correctamente', () => {
    const saveResult = repo.save(mockProfile, mockInfra)
    expect(saveResult.success).toBe(true)

    const loadResult = repo.load()
    expect(loadResult.success).toBe(true)
    if (loadResult.success && loadResult.data) {
      expect(loadResult.data.profile.id).toBe(mockProfile.id)
      expect(loadResult.data.infrastructure.id).toBe(mockInfra.id)
    }
  })

  it('devuelve null cuando no hay datos guardados', () => {
    const result = repo.load()
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data).toBeNull()
    }
  })

  it('limpia los datos correctamente', () => {
    repo.save(mockProfile, mockInfra)
    repo.clear()

    const result = repo.load()
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data).toBeNull()
    }
  })
})

describe('LocalStorageRecommendationRepository', () => {
  let repo: LocalStorageRecommendationRepository

  beforeEach(() => {
    localStorage.clear()
    repo = new LocalStorageRecommendationRepository()
  })

  it('devuelve null cuando no hay recomendaciones guardadas', () => {
    const result = repo.load()
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data).toBeNull()
    }
  })

  it('limpia los datos correctamente', () => {
    repo.save([])
    repo.clear()

    const result = repo.load()
    if (result.success) {
      expect(result.data).toBeNull()
    }
  })
})

describe('LocalStorageCommercialRequestRepository', () => {
  let repo: LocalStorageCommercialRequestRepository

  beforeEach(() => {
    localStorage.clear()
    repo = new LocalStorageCommercialRequestRepository()
  })

  it('devuelve array vacío cuando no hay solicitudes', () => {
    const result = repo.loadAll()
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data).toHaveLength(0)
    }
  })

  it('guarda y carga solicitudes correctamente', () => {
    repo.save(mockRequest)
    const result = repo.loadAll()

    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data).toHaveLength(1)
      expect(result.data[0]?.id).toBe(mockRequest.id)
    }
  })

  it('acumula múltiples solicitudes', () => {
    const req2: CommercialRequest = { ...mockRequest, id: 'req-test-2' }
    repo.save(mockRequest)
    repo.save(req2)

    const result = repo.loadAll()
    if (result.success) {
      expect(result.data).toHaveLength(2)
    }
  })

  it('actualiza el estado de una solicitud', () => {
    repo.save(mockRequest)
    repo.updateStatus(mockRequest.id, 'contacted')

    const result = repo.loadAll()
    if (result.success) {
      expect(result.data[0]?.status).toBe('contacted')
    }
  })

  it('elimina una solicitud por id', () => {
    repo.save(mockRequest)
    repo.delete(mockRequest.id)

    const result = repo.loadAll()
    if (result.success) {
      expect(result.data).toHaveLength(0)
    }
  })

  it('limpia todas las solicitudes', () => {
    repo.save(mockRequest)
    repo.clear()

    const result = repo.loadAll()
    if (result.success) {
      expect(result.data).toHaveLength(0)
    }
  })
})
