import { useState, useMemo } from 'react'
import { useLocation } from 'react-router-dom'
import { useApp } from '../../app/providers/useApp.ts'
import { Button } from '../../components/common/Button.tsx'
import { Card, CardBody } from '../../components/common/Card.tsx'
import { estimateConsumption } from '../../domain/simulation/consumption.ts'
import type { Product, ConsumptionInput } from '../../domain/models/index.ts'
import productsData from '../../data/mock-products.json'
import styles from './SimulatorPage.module.css'
import { analytics } from '../../app/providers/analyticsInstance.ts'
import { createEvent } from '../../infrastructure/analytics/tracker.ts'

const allProducts = productsData as Product[]

export function SimulatorPage() {
  const location = useLocation()
  const { state } = useApp()

  const initialProductId =
    (location.state as { productId?: string } | null)?.productId ??
    state.recommendations[0]?.product.id ??
    allProducts[0]?.id ??
    ''

  const [selectedProductId, setSelectedProductId] = useState(initialProductId)
  const [dailyServices, setDailyServices] = useState(
    state.customerProfile?.dailyServices ?? 2
  )
  const [weeklyOpenDays, setWeeklyOpenDays] = useState(
    state.customerProfile?.weeklyOpenDays ?? 6
  )
  const [unitsPerService, setUnitsPerService] = useState(10)
  const [wastePercentage, setWastePercentage] = useState(5)

  const selectedProduct = allProducts.find((p) => p.id === selectedProductId)

  const estimate = useMemo(() => {
    if (!selectedProduct) return null

    const input: ConsumptionInput = {
      product: selectedProduct,
      dailyServices,
      weeklyOpenDays,
      unitsPerService,
      wastePercentage,
    }

    const result = estimateConsumption(input)
    analytics.track(createEvent('simulation_completed', {
      productId: selectedProduct.id,
      weeklyUnits: result.weeklyUnits,
    }))
    return result
  }, [selectedProduct, dailyServices, weeklyOpenDays, unitsPerService, wastePercentage])

  return (
    <div className={styles.page}>
      <div className="container">
        <header className={styles.pageHeader}>
          <h1 className={styles.pageTitle}>Simulador de consumo</h1>
          <p className={styles.pageSubtitle}>
            Estimación orientativa basada en datos simulados. No representa una
            previsión comercial real.
          </p>
        </header>

        <div className={styles.layout}>
          {/* Panel de configuración */}
          <Card elevated className={styles.configPanel}>
            <CardBody>
              <h2 className={styles.panelTitle}>Parámetros de simulación</h2>

              <div className={styles.formGroup}>
                <label htmlFor="product-select" className={styles.label}>
                  Producto
                </label>
                <select
                  id="product-select"
                  value={selectedProductId}
                  onChange={(e) => setSelectedProductId(e.target.value)}
                  className={styles.select}
                  aria-required="true"
                >
                  {allProducts.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>

              <SimulatorField
                id="daily-services"
                label="Servicios diarios"
                value={dailyServices}
                min={1}
                max={10}
                onChange={setDailyServices}
              />
              <SimulatorField
                id="weekly-days"
                label="Días de apertura semanal"
                value={weeklyOpenDays}
                min={1}
                max={7}
                onChange={setWeeklyOpenDays}
              />
              <SimulatorField
                id="units-per-service"
                label="Unidades por servicio"
                value={unitsPerService}
                min={1}
                max={1000}
                onChange={setUnitsPerService}
                hint="Unidades de pan por servicio"
              />
              <SimulatorField
                id="waste-pct"
                label="Porcentaje de merma (%)"
                value={wastePercentage}
                min={0}
                max={50}
                onChange={setWastePercentage}
                hint="Estimación de merma sobre el total"
              />

              {selectedProduct && (
                <div className={styles.productInfo}>
                  <p className={styles.productInfoLabel}>Unidades por caja (simulado)</p>
                  <p className={styles.productInfoValue}>
                    {selectedProduct.simulatedUnitsPerBox} uds
                  </p>
                  <p className={styles.productInfoLabel}>Tiempo de horneado (simulado)</p>
                  <p className={styles.productInfoValue}>
                    {selectedProduct.simulatedBakeTimeMinutes === 0
                      ? 'Sin horneado'
                      : `${selectedProduct.simulatedBakeTimeMinutes} min`}
                  </p>
                </div>
              )}
            </CardBody>
          </Card>

          {/* Panel de resultados */}
          <div className={styles.resultsPanel}>
            {estimate ? (
              <>
                <div className={styles.metricsGrid}>
                  <MetricCard
                    label="Unidades diarias"
                    value={estimate.dailyUnits}
                    unit="uds/día"
                  />
                  <MetricCard
                    label="Unidades semanales"
                    value={estimate.weeklyUnits}
                    unit="uds/semana"
                    highlight
                  />
                  <MetricCard
                    label="Merma estimada"
                    value={estimate.estimatedWaste}
                    unit="uds"
                    variant="warning"
                  />
                  <MetricCard
                    label="Total con merma"
                    value={estimate.totalUnitsWithWaste}
                    unit="uds"
                  />
                  <MetricCard
                    label="Cajas estimadas"
                    value={estimate.estimatedBoxes}
                    unit="cajas/semana"
                    highlight
                    variant="primary"
                  />
                </div>

                <Card className={styles.assumptionsCard}>
                  <CardBody>
                    <h3 className={styles.assumptionsTitle}>Supuestos utilizados</h3>
                    <ul className={styles.assumptionsList}>
                      {estimate.assumptions.map((a, i) => (
                        <li key={i} className={styles.assumptionItem}>{a}</li>
                      ))}
                    </ul>
                  </CardBody>
                </Card>
              </>
            ) : (
              <div className={styles.noProduct}>
                <p>Selecciona un producto para ver la estimación.</p>
              </div>
            )}
          </div>
        </div>

        <p className={styles.disclaimer}>
          Estimación orientativa basada en datos simulados. No representa una
          previsión comercial real de OKIN.
        </p>
      </div>
    </div>
  )
}

function SimulatorField({
  id,
  label,
  value,
  min,
  max,
  onChange,
  hint,
}: {
  id: string
  label: string
  value: number
  min: number
  max: number
  onChange: (v: number) => void
  hint?: string
}) {
  return (
    <div className={styles.formGroup}>
      <label htmlFor={id} className={styles.label}>{label}</label>
      {hint && <p className={styles.hint}>{hint}</p>}
      <div className={styles.numberInputRow}>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => onChange(Math.max(min, value - 1))}
          aria-label={`Reducir ${label}`}
        >
          −
        </Button>
        <input
          id={id}
          type="number"
          value={value}
          min={min}
          max={max}
          onChange={(e) => onChange(Number(e.target.value))}
          className={styles.numberInput}
          aria-label={label}
        />
        <Button
          variant="secondary"
          size="sm"
          onClick={() => onChange(Math.min(max, value + 1))}
          aria-label={`Aumentar ${label}`}
        >
          +
        </Button>
      </div>
    </div>
  )
}

function MetricCard({
  label,
  value,
  unit,
  highlight = false,
  variant = 'default',
}: {
  label: string
  value: number
  unit: string
  highlight?: boolean
  variant?: 'default' | 'warning' | 'primary'
}) {
  return (
    <div
      className={`${styles.metricCard} ${highlight ? styles.metricHighlight : ''} ${styles[`metric-${variant}`]}`}
      role="status"
      aria-label={`${label}: ${value} ${unit}`}
    >
      <p className={styles.metricLabel}>{label}</p>
      <p className={styles.metricValue}>{value.toLocaleString('es-ES')}</p>
      <p className={styles.metricUnit}>{unit}</p>
    </div>
  )
}
