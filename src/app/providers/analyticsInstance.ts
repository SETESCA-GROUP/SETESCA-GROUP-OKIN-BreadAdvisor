/**
 * Instancia singleton del tracker de analítica.
 * Separado del contexto React para cumplir con fast-refresh.
 */
import { ConsoleAnalyticsTracker } from '../../infrastructure/analytics/tracker.ts'

export const analytics = new ConsoleAnalyticsTracker()
