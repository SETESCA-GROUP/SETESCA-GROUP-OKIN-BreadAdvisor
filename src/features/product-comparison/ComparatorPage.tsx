import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../../app/providers/useApp.ts'
import { Button } from '../../components/common/Button.tsx'
import { Badge } from '../../components/common/Badge.tsx'
import { ScoreBar } from '../../components/common/ScoreBar.tsx'
import type { Product, RecommendationResult } from '../../domain/models/index.ts'
import productsData from '../../data/mock-products.json'
import styles from './ComparatorPage.module.css'
import { analytics } from '../../app/providers/analyticsInstance.ts'
import { createEvent } from '../../infrastructure/analytics/tracker.ts'

const allProducts = productsData as Product[]

const ESTABLISHMENT_LABELS: Record<string, string> = {
  restaurant: 'Restaurante', hotel: 'Hotel', cafe: 'Cafetería',
  catering: 'Catering', collective: 'Colectividades', retail: 'Retail',
}

const SERVICE_LABELS: Record<string, string> = {
  breakfast: 'Desayuno', menu: 'Menú', sandwiches: 'Bocadillos',
  burgers: 'Hamburguesas', 'fine-dining': 'Alta restauración', buffet: 'Buffet',
}

const COMPLEXITY_LABELS: Record<string, string> = {
  low: 'Baja', medium: 'Media', high: 'Alta',
}

export function ComparatorPage() {
  const navigate = useNavigate()
  const { state, toggleComparison, clearComparison } = useApp()

  const [localSelected, setLocalSelected] = useState<string[]>(
    state.selectedForComparison
  )

  const selectedProducts = localSelected
    .map((id) => allProducts.find((p) => p.id === id))
    .filter((p): p is Product => p !== undefined)

  const recommendationMap = new Map<string, RecommendationResult>()
  state.recommendations.forEach((rec: RecommendationResult) => {
    recommendationMap.set(rec.product.id, rec)
  })

  const handleRemove = (productId: string) => {
    setLocalSelected((prev) => prev.filter((id) => id !== productId))
    toggleComparison(productId)
  }

  const handleAddProduct = (productId: string) => {
    if (localSelected.length >= 3) return
    if (localSelected.includes(productId)) return
    setLocalSelected((prev) => [...prev, productId])
    toggleComparison(productId)
    analytics.track(createEvent('comparison_opened', { productId }))
  }

  const availableToAdd = allProducts.filter(
    (p) => !localSelected.includes(p.id)
  )

  return (
    <div className={styles.page}>
      <div className="container">
        <header className={styles.pageHeader}>
          <div>
            <h1 className={styles.pageTitle}>Comparador de productos</h1>
            <p className={styles.pageSubtitle}>
              Compara hasta 3 productos simultáneamente. Datos simulados.
            </p>
          </div>
          <div className={styles.headerActions}>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => { clearComparison(); setLocalSelected([]) }}
              disabled={localSelected.length === 0}
            >
              Limpiar selección
            </Button>
            <Button variant="secondary" onClick={() => navigate('/recomendaciones')}>
              ← Volver
            </Button>
          </div>
        </header>

        {/* Selector de productos adicionales */}
        {localSelected.length < 3 && (
          <div className={styles.addSection}>
            <label htmlFor="add-product" className={styles.addLabel}>
              Añadir producto al comparador:
            </label>
            <select
              id="add-product"
              className={styles.addSelect}
              onChange={(e) => {
                if (e.target.value) handleAddProduct(e.target.value)
                e.target.value = ''
              }}
              defaultValue=""
            >
              <option value="" disabled>Seleccionar producto...</option>
              {availableToAdd.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
        )}

        {selectedProducts.length < 2 ? (
          <div className={styles.emptyState}>
            <p>Selecciona al menos 2 productos para comparar.</p>
            <Button onClick={() => navigate('/recomendaciones')}>
              Ir a recomendaciones
            </Button>
          </div>
        ) : (
          <div className={styles.tableWrapper}>
            <table className={styles.table} aria-label="Comparación de productos">
              <caption className={styles.tableCaption}>
                Comparación de {selectedProducts.length} productos simulados
              </caption>
              <thead>
                <tr>
                  <th scope="col" className={styles.rowHeader}>Característica</th>
                  {selectedProducts.map((p) => (
                    <th key={p.id} scope="col" className={styles.productHeader}>
                      <div className={styles.productHeaderContent}>
                        <span className={styles.productHeaderName}>{p.name}</span>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemove(p.id)}
                          aria-label={`Eliminar ${p.name} del comparador`}
                          className={styles.removeButton}
                        >
                          ✕
                        </Button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <CompareRow
                  label="Familia"
                  values={selectedProducts.map((p) => p.family)}
                />
                <CompareRow
                  label="Formato"
                  values={selectedProducts.map((p) => p.format)}
                />
                <CompareRow
                  label="Peso"
                  values={selectedProducts.map((p) => `${p.weightGrams}g`)}
                />
                <CompareRow
                  label="Establecimientos"
                  values={selectedProducts.map((p) =>
                    p.recommendedEstablishments
                      .map((e) => ESTABLISHMENT_LABELS[e] ?? e)
                      .join(', ')
                  )}
                />
                <CompareRow
                  label="Servicios"
                  values={selectedProducts.map((p) =>
                    p.recommendedServices
                      .map((s) => SERVICE_LABELS[s] ?? s)
                      .join(', ')
                  )}
                />
                <CompareRow
                  label="Tiempo horneado (sim.)"
                  values={selectedProducts.map((p) =>
                    p.simulatedBakeTimeMinutes === 0
                      ? 'Sin horneado'
                      : `${p.simulatedBakeTimeMinutes} min`
                  )}
                />
                <CompareRow
                  label="Uds por caja (sim.)"
                  values={selectedProducts.map((p) => `${p.simulatedUnitsPerBox} uds`)}
                />
                <CompareRow
                  label="Complejidad operativa"
                  values={selectedProducts.map((p) => COMPLEXITY_LABELS[p.operationalComplexity] ?? p.operationalComplexity)}
                />
                <CompareRow
                  label="Adecuación logística"
                  values={selectedProducts.map((p) => COMPLEXITY_LABELS[p.logisticalFit] ?? p.logisticalFit)}
                />

                {/* Puntuaciones de recomendación si están disponibles */}
                {selectedProducts.some((p) => recommendationMap.has(p.id)) && (
                  <>
                    <tr className={styles.sectionRow}>
                      <td colSpan={selectedProducts.length + 1} className={styles.sectionRowLabel}>
                        Puntuaciones de adecuación (simuladas)
                      </td>
                    </tr>
                    <tr>
                      <th scope="row" className={styles.rowHeader}>Adecuación comercial</th>
                      {selectedProducts.map((p) => {
                        const rec = recommendationMap.get(p.id)
                        return (
                          <td key={p.id} className={styles.cell}>
                            {rec ? (
                              <ScoreBar label="" score={rec.commercialFit} showValue />
                            ) : (
                              <span className={styles.noData}>—</span>
                            )}
                          </td>
                        )
                      })}
                    </tr>
                    <tr>
                      <th scope="row" className={styles.rowHeader}>Adecuación operativa</th>
                      {selectedProducts.map((p) => {
                        const rec = recommendationMap.get(p.id)
                        return (
                          <td key={p.id} className={styles.cell}>
                            {rec ? (
                              <ScoreBar label="" score={rec.operationalFit} showValue />
                            ) : (
                              <span className={styles.noData}>—</span>
                            )}
                          </td>
                        )
                      })}
                    </tr>
                    <tr>
                      <th scope="row" className={styles.rowHeader}>Adecuación logística</th>
                      {selectedProducts.map((p) => {
                        const rec = recommendationMap.get(p.id)
                        return (
                          <td key={p.id} className={styles.cell}>
                            {rec ? (
                              <ScoreBar label="" score={rec.logisticalFit} showValue />
                            ) : (
                              <span className={styles.noData}>—</span>
                            )}
                          </td>
                        )
                      })}
                    </tr>
                  </>
                )}

                <tr>
                  <th scope="row" className={styles.rowHeader}>Etiquetas</th>
                  {selectedProducts.map((p) => (
                    <td key={p.id} className={styles.cell}>
                      <div className={styles.tagCell}>
                        {p.commercialTags.map((tag) => (
                          <Badge key={tag} variant="default">{tag}</Badge>
                        ))}
                      </div>
                    </td>
                  ))}
                </tr>

                {/* Advertencias */}
                {selectedProducts.some((p) => {
                  const rec = recommendationMap.get(p.id)
                  return rec && rec.warnings.length > 0
                }) && (
                  <tr>
                    <th scope="row" className={styles.rowHeader}>Advertencias</th>
                    {selectedProducts.map((p) => {
                      const rec = recommendationMap.get(p.id)
                      return (
                        <td key={p.id} className={styles.cell}>
                          {rec && rec.warnings.length > 0 ? (
                            <ul className={styles.warningList}>
                              {rec.warnings.map((w) => (
                                <li key={w.code} className={styles.warningItem}>
                                  {w.message}
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <span className={styles.noWarnings}>Sin advertencias</span>
                          )}
                        </td>
                      )
                    })}
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        <p className={styles.disclaimer}>
          Comparación basada en datos simulados. No representa información
          técnica o comercial real de OKIN.
        </p>
      </div>
    </div>
  )
}

function CompareRow({
  label,
  values,
}: {
  label: string
  values: string[]
}) {
  return (
    <tr>
      <th scope="row" className={styles.rowHeader}>{label}</th>
      {values.map((value, i) => (
        <td key={i} className={styles.cell}>{value}</td>
      ))}
    </tr>
  )
}
