/**
 * Contexto global de la aplicación OKIN BreadAdvisor.
 * Gestiona el estado del wizard, recomendaciones y solicitudes.
 * React no accede directamente a localStorage: usa los repositorios.
 */

import {
  createContext,
  useReducer,
  useCallback,
  type ReactNode,
} from 'react'
import type {
  CustomerProfile,
  InfrastructureProfile,
  RecommendationResult,
  CommercialRequest,
  Product,
} from '../../domain/models/index.ts'
import { LocalStorageCustomerProfileRepository } from '../../infrastructure/persistence/localStorage.ts'
import { LocalStorageRecommendationRepository } from '../../infrastructure/persistence/localStorage.ts'
import { LocalStorageCommercialRequestRepository } from '../../infrastructure/persistence/localStorage.ts'

// ─── Repositorios singleton ──────────────────────────────────────────────────────────────────────────────

const profileRepo = new LocalStorageCustomerProfileRepository()
const recommendationRepo = new LocalStorageRecommendationRepository()
const requestRepo = new LocalStorageCommercialRequestRepository()

// ─── Estado ────────────────────────────────────────────────────────────────────

export interface AppState {
  readonly customerProfile: CustomerProfile | null
  readonly infrastructureProfile: InfrastructureProfile | null
  readonly recommendations: RecommendationResult[]
  readonly selectedForComparison: string[]
  readonly commercialRequests: CommercialRequest[]
  readonly wizardStep: number
}

const initialState: AppState = {
  customerProfile: null,
  infrastructureProfile: null,
  recommendations: [],
  selectedForComparison: [],
  commercialRequests: [],
  wizardStep: 1,
}

// ─── Acciones ──────────────────────────────────────────────────────────────────

type AppAction =
  | { type: 'SET_PROFILE'; profile: CustomerProfile; infrastructure: InfrastructureProfile }
  | { type: 'SET_RECOMMENDATIONS'; results: RecommendationResult[] }
  | { type: 'TOGGLE_COMPARISON'; productId: string }
  | { type: 'CLEAR_COMPARISON' }
  | { type: 'ADD_REQUEST'; request: CommercialRequest }
  | { type: 'UPDATE_REQUEST_STATUS'; id: string; status: CommercialRequest['status'] }
  | { type: 'SET_WIZARD_STEP'; step: number }
  | { type: 'RESET' }

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_PROFILE':
      return {
        ...state,
        customerProfile: action.profile,
        infrastructureProfile: action.infrastructure,
      }
    case 'SET_RECOMMENDATIONS':
      return { ...state, recommendations: action.results }
    case 'TOGGLE_COMPARISON': {
      const isSelected = state.selectedForComparison.includes(action.productId)
      if (isSelected) {
        return {
          ...state,
          selectedForComparison: state.selectedForComparison.filter(
            (id) => id !== action.productId
          ),
        }
      }
      if (state.selectedForComparison.length >= 3) return state
      return {
        ...state,
        selectedForComparison: [...state.selectedForComparison, action.productId],
      }
    }
    case 'CLEAR_COMPARISON':
      return { ...state, selectedForComparison: [] }
    case 'ADD_REQUEST':
      return {
        ...state,
        commercialRequests: [...state.commercialRequests, action.request],
      }
    case 'UPDATE_REQUEST_STATUS':
      return {
        ...state,
        commercialRequests: state.commercialRequests.map((r) =>
          r.id === action.id ? { ...r, status: action.status } : r
        ),
      }
    case 'SET_WIZARD_STEP':
      return { ...state, wizardStep: action.step }
    case 'RESET':
      return initialState
    default:
      return state
  }
}

// ─── Contexto ──────────────────────────────────────────────────────────────────

export interface AppContextValue {
  readonly state: AppState
  readonly setProfile: (
    profile: CustomerProfile,
    infrastructure: InfrastructureProfile
  ) => void
  readonly setRecommendations: (results: RecommendationResult[]) => void
  readonly toggleComparison: (productId: string) => void
  readonly clearComparison: () => void
  readonly addRequest: (request: CommercialRequest) => void
  readonly updateRequestStatus: (
    id: string,
    status: CommercialRequest['status']
  ) => void
  readonly setWizardStep: (step: number) => void
  readonly reset: () => void
  readonly getProductById: (products: Product[], id: string) => Product | undefined
}

export const AppContext = createContext<AppContextValue | null>(null)

// ─── Provider ──────────────────────────────────────────────────────────────────

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState, (init) => {
    // Cargar datos persistidos al inicializar
    const profileResult = profileRepo.load()
    const requestsResult = requestRepo.loadAll()
    const recsResult = recommendationRepo.load()

    return {
      ...init,
      customerProfile:
        profileResult.success && profileResult.data
          ? profileResult.data.profile
          : null,
      infrastructureProfile:
        profileResult.success && profileResult.data
          ? profileResult.data.infrastructure
          : null,
      recommendations:
        recsResult.success && recsResult.data ? recsResult.data : [],
      commercialRequests:
        requestsResult.success ? requestsResult.data : [],
    }
  })

  const setProfile = useCallback(
    (profile: CustomerProfile, infrastructure: InfrastructureProfile) => {
      profileRepo.save(profile, infrastructure)
      dispatch({ type: 'SET_PROFILE', profile, infrastructure })
    },
    []
  )

  const setRecommendations = useCallback((results: RecommendationResult[]) => {
    recommendationRepo.save(results)
    dispatch({ type: 'SET_RECOMMENDATIONS', results })
  }, [])

  const toggleComparison = useCallback((productId: string) => {
    dispatch({ type: 'TOGGLE_COMPARISON', productId })
  }, [])

  const clearComparison = useCallback(() => {
    dispatch({ type: 'CLEAR_COMPARISON' })
  }, [])

  const addRequest = useCallback((request: CommercialRequest) => {
    requestRepo.save(request)
    dispatch({ type: 'ADD_REQUEST', request })
  }, [])

  const updateRequestStatus = useCallback(
    (id: string, status: CommercialRequest['status']) => {
      requestRepo.updateStatus(id, status)
      dispatch({ type: 'UPDATE_REQUEST_STATUS', id, status })
    },
    []
  )

  const setWizardStep = useCallback((step: number) => {
    dispatch({ type: 'SET_WIZARD_STEP', step })
  }, [])

  const reset = useCallback(() => {
    profileRepo.clear()
    recommendationRepo.clear()
    dispatch({ type: 'RESET' })
  }, [])

  const getProductById = useCallback(
    (products: Product[], id: string) => products.find((p) => p.id === id),
    []
  )

  return (
    <AppContext.Provider
      value={{
        state,
        setProfile,
        setRecommendations,
        toggleComparison,
        clearComparison,
        addRequest,
        updateRequestStatus,
        setWizardStep,
        reset,
        getProductById,
      }}
    >
      {children}
    </AppContext.Provider>
  )
}

// Hook useApp — ver useApp.ts (separado para fast-refresh)
