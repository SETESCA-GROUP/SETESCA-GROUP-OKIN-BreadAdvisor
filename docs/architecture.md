# Arquitectura — OKIN BreadAdvisor

> Prototipo demostrativo. Datos simulados.

## Capas

```
┌─────────────────────────────────────────────────────────────────┐
│  Presentación (React + CSS Modules)                             │
│  src/features/, src/components/, src/app/                       │
├─────────────────────────────────────────────────────────────────┤
│  Casos de uso (src/application/)                                │
│  generateRecommendations, submitCommercialRequest               │
├─────────────────────────────────────────────────────────────────┤
│  Dominio (src/domain/)                                          │
│  Modelos, motor de recomendación, simulación, validaciones      │
├─────────────────────────────────────────────────────────────────┤
│  Interfaces de infraestructura                                  │
│  CustomerProfileRepository, RecommendationRepository, etc.      │
├─────────────────────────────────────────────────────────────────┤
│  Adaptadores locales (src/infrastructure/)                      │
│  LocalStorageCustomerProfileRepository, ConsoleAnalyticsTracker │
└─────────────────────────────────────────────────────────────────┘
```

## Principios

- **La UI no contiene reglas de negocio.** Los componentes React solo renderizan y delegan.
- **React no accede directamente a `localStorage`.** Usa los repositorios a través del contexto.
- **El dominio no depende de React.** Las funciones del dominio son puras y testables sin React.
- **El motor de recomendación usa funciones puras.** Mismo input → mismo output, siempre.
- **Los adaptadores son sustituibles.** Cambiar de localStorage a Supabase no requiere modificar el dominio.

## Flujo de información

```
Usuario → Wizard (React) → AppContext → CustomerProfileRepository (localStorage)
                                     ↓
                              generateRecommendations (use-case)
                                     ↓
                              getTopRecommendations (domain)
                                     ↓
                              scoreProduct × N (domain, pura)
                                     ↓
                              RecommendationResult[] → RecommendationsPage (React)
```

## Persistencia

### Estado actual (demo)

Todos los datos se persisten en `localStorage` mediante adaptadores desacoplados:

- `LocalStorageCustomerProfileRepository`
- `LocalStorageRecommendationRepository`
- `LocalStorageCommercialRequestRepository`

### Futura integración con Supabase (no implementada)

Para migrar a Supabase:
1. Crear `SupabaseCustomerProfileRepository` que implemente `CustomerProfileRepository`.
2. Sustituir la instancia en `AppContext.tsx`.
3. No modificar ningún componente React ni ninguna función del dominio.

## Testing

Ver `docs/testing-strategy.md`.

## Integraciones futuras

| Integración | Estado | Notas |
|---|---|---|
| Supabase | No implementada | Ver interfaces en `src/infrastructure/persistence/interfaces.ts` |
| Microsoft 365 Auth | No implementada | Requiere Azure AD app registration |
| ERP/CRM | No implementada | Requiere API REST del cliente |
| Analytics real | No implementada | Ver `AnalyticsTracker` interface |
| Servicios de correo | No implementada | Para notificaciones de solicitudes |
