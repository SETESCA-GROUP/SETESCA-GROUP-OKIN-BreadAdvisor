# Modelo de datos — OKIN BreadAdvisor

> Todos los datos son simulados. Ver `src/domain/models/index.ts`.

## Entidades principales

| Entidad | Descripción |
|---|---|
| `CustomerProfile` | Perfil del establecimiento (tipo, mercado, volumen, servicios, preferencias) |
| `InfrastructureProfile` | Infraestructura disponible (horno, congelación, logística, personal) |
| `Product` | Producto de panificación simulado |
| `RecommendationResult` | Resultado de una recomendación con puntuaciones y razones |
| `ConsumptionEstimate` | Estimación de consumo semanal |
| `CommercialRequest` | Solicitud comercial (información, muestra, asesoramiento, co-desarrollo) |
| `DashboardData` | Métricas y visualizaciones simuladas |

## Enumeraciones

| Tipo | Valores |
|---|---|
| `EstablishmentType` | restaurant, hotel, cafe, catering, collective, retail |
| `ServiceType` | breakfast, menu, sandwiches, burgers, fine-dining, buffet |
| `ProductPreference` | rustic, gourmet, wholegrain, clean-label, packaged, individual, family, high-rotation, premium |
| `OvenType` | convection, deck, microwave, none, combined |
| `LogisticsFrequency` | daily, every-2-days, twice-weekly, weekly |
| `CommercialRequestType` | information, sample, advisory, co-development |
| `CommercialRequestStatus` | new, under-review, contacted, closed |

## Campo isSimulated

Todos los registros de datos incluyen `isSimulated: true` como campo obligatorio. Esto garantiza que ningún dato pueda confundirse con información real.

## Catálogo simulado

12 productos ficticios en `src/data/mock-products.json`:
- Barra Rústica Norte, Hogaza Selección, Mini Gourmet, Integral Campo
- Panecillo Hotel, Bocadillo Urbano, Burger Artesana, Rústico Buffet
- Familiar Tradición, Premium Origen, Clean Selection, Gran Reserva Rústica
