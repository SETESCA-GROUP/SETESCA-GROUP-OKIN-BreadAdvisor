/**
 * Hook useApp — separado del contexto para cumplir con fast-refresh.
 */
import { useContext } from 'react'
import { AppContext } from './AppContext.tsx'
import type { AppContextValue } from './AppContext.tsx'

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext)
  if (!ctx) {
    throw new Error('useApp must be used within AppProvider')
  }
  return ctx
}
