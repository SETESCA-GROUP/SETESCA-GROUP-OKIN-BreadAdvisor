/**
 * Analítica simulada de OKIN BreadAdvisor.
 *
 * No conecta ningún proveedor real.
 * No incluye datos personales en los eventos.
 * Implementaciones: ConsoleAnalyticsTracker, InMemoryAnalyticsTracker.
 */

import type { AnalyticsEvent, AnalyticsEventName } from '../../domain/models/index.ts'

// ─── Interfaz ──────────────────────────────────────────────────────────────────

export interface AnalyticsTracker {
  track(event: AnalyticsEvent): void
}

// ─── Helpers ───────────────────────────────────────────────────────────────────

export function createEvent(
  name: AnalyticsEventName,
  properties?: Record<string, string | number | boolean>
): AnalyticsEvent {
  return {
    name,
    timestamp: new Date().toISOString(),
    properties,
  }
}

// ─── ConsoleAnalyticsTracker ───────────────────────────────────────────────────

export class ConsoleAnalyticsTracker implements AnalyticsTracker {
  track(event: AnalyticsEvent): void {
    // Solo imprime en consola, sin envío a servicios externos
    console.log('[Analytics]', event.name, {
      timestamp: event.timestamp,
      ...event.properties,
    })
  }
}

// ─── InMemoryAnalyticsTracker ──────────────────────────────────────────────────

export class InMemoryAnalyticsTracker implements AnalyticsTracker {
  private readonly events: AnalyticsEvent[] = []

  track(event: AnalyticsEvent): void {
    this.events.push(event)
  }

  getEvents(): readonly AnalyticsEvent[] {
    return this.events
  }

  getEventsByName(name: AnalyticsEventName): AnalyticsEvent[] {
    return this.events.filter((e) => e.name === name)
  }

  clear(): void {
    this.events.length = 0
  }
}

// ─── NoopAnalyticsTracker (para tests) ────────────────────────────────────────

export class NoopAnalyticsTracker implements AnalyticsTracker {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  track(_event: AnalyticsEvent): void {
    // Intencionalmente vacío
  }
}
