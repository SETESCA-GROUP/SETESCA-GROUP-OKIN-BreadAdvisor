import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../../app/providers/useApp.ts'
import { Button } from '../../components/common/Button.tsx'
import { Badge } from '../../components/common/Badge.tsx'
import { ScoreBar } from '../../components/common/ScoreBar.tsx'
import { Card, CardHeader, CardBody, CardFooter } from '../../components/common/Card.tsx'
import { getTopRecommendations } from '../../domain/recommendation/engine.ts'
import type { RecommendationResult } from '../../domain/models/index.ts'
import productsData from '../../data/mock-products.json'
import type { Product } from '../../domain/models/index.ts'
import styles from './RecommendationsPage.module.css'
import { analytics } from '../../app/providers/analyticsInstance.ts'
import { createEvent } from '../../infrastructure/analytics/tracker.ts'

const products = productsData as Product[]

export function RecommendationsPage() {
  const navigate = useNavigate()
  const { state, setRecommendations, toggleComparison } = useApp()

  const recommendations = useMemo<RecommendationResult[]>(() => {
    if (!state.customerProfile || !state.infrastructureProfile) return []

    const results = getTopRecommendations(
      {
        customerProfile: state.customerProfile,
        infrastructureProfile: state.infrastructureProfile,
      },
      products,
      3
    )
    setRecommendations(results)
    return results
  }, [state.customerProfile, state.infrastructureProfile, setRecommendations])

  if (!state.customerProfile || !state.infrastructureProfile) {
    return (
      <div className={styles.emptyState}>
        <div className="container">
          <h1>Sin perfil configurado</h1>
          <p>Completa el wizard de configuración para obtener recomendaciones.</p>
          <Button onClick={() => navigate('/configurar')}>
            Ir a configuración →
          </Button>
        </div>
      </div>
    )
  }

  if (recommendations.length === 0) {
    return (
      <div className={styles.emptyState}>
        <div className="container">
          <h1>Sin recomendaciones</h1>
          <p>No se encontraron productos compatibles con el perfil configurado.</p>
          <Button onClick={() => navigate('/configurar')}>
            Revisar configuración
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className={styles.page}>
      <div className="container">
        <header className={styles.pageHeader}>
          <div>
            <h1 className={styles.pageTitle}>Recomendaciones para tu establecimiento</h1>
            <p className={styles.pageSubtitle}>
              Basadas en el perfil de{' '}
              <strong>{state.customerProfile.establishmentType}</strong> en{' '}
              <strong>{state.customerProfile.country}</strong>.
              {' '}Datos simulados.
            </p>
          </div>
          <Button variant="secondary" onClick={() => navigate('/configurar')}>
            Modificar perfil
          </Button>
        </header>

        {state.selectedForComparison.length > 0 && (
          <div className={styles.comparisonBar} role="status" aria-live="polite">
            <span>
              {state.selectedForComparison.length} producto(s) seleccionado(s) para comparar
            </span>
            <Button
              size="sm"
              onClick={() => navigate('/comparador')}
              aria-label="Ir al comparador de productos"
            >
              Ver comparador →
            </Button>
          </div>
        )}

        <div className={styles.grid}>
          {recommendations.map((rec, index) => (
            <RecommendationCard
              key={rec.product.id}
              result={rec}
              rank={index + 1}
              isSelectedForComparison={state.selectedForComparison.includes(rec.product.id)}
              onToggleComparison={() => {
                toggleComparison(rec.product.id)
                analytics.track(createEvent('product_selected', { productId: rec.product.id }))
              }}
              onSimulate={() => navigate('/simulador', { state: { productId: rec.product.id } })}
              onRequest={() => navigate('/solicitud', { state: { productIds: [rec.product.id] } })}
            />
          ))}
        </div>

        <div className={styles.actions}>
          <Button
            variant="secondary"
            onClick={() => navigate('/comparador')}
            disabled={state.selectedForComparison.length < 2}
            aria-label={
              state.selectedForComparison.length < 2
                ? 'Selecciona al menos 2 productos para comparar'
                : 'Ir al comparador'
            }
          >
            Comparar seleccionados ({state.selectedForComparison.length})
          </Button>
          <Button onClick={() => navigate('/solicitud')}>
            Generar solicitud comercial →
          </Button>
        </div>

        <p className={styles.disclaimer}>
          Estimación orientativa basada en datos simulados. No representa una
          recomendación comercial real de OKIN.
        </p>
      </div>
    </div>
  )
}

// ─── Tarjeta de recomendación ──────────────────────────────────────────────────

interface RecommendationCardProps {
  readonly result: RecommendationResult
  readonly rank: number
  readonly isSelectedForComparison: boolean
  readonly onToggleComparison: () => void
  readonly onSimulate: () => void
  readonly onRequest: () => void
}

function RecommendationCard({
  result,
  rank,
  isSelectedForComparison,
  onToggleComparison,
  onSimulate,
  onRequest,
}: RecommendationCardProps) {
  const { product } = result

  return (
    <Card as="article" elevated className={styles.card}>
      <CardHeader>
        <div className={styles.cardHeaderRow}>
          <div className={styles.rankBadge} aria-label={`Recomendación número ${rank}`}>
            #{rank}
          </div>
          <div className={styles.cardTitleGroup}>
            <h2 className={styles.productName}>{product.name}</h2>
            <p className={styles.productFamily}>
              {product.family} · {product.format}
            </p>
          </div>
          <div className={styles.totalScore} aria-label={`Puntuación total: ${result.totalScore}`}>
            <span className={styles.scoreNumber}>{result.totalScore}</span>
            <span className={styles.scoreLabel}>/100</span>
          </div>
        </div>
      </CardHeader>

      <CardBody>
        <p className={styles.productDescription}>{product.description}</p>

        {/* Puntuaciones */}
        <div className={styles.scores}>
          <ScoreBar label="Adecuación comercial" score={result.commercialFit} />
          <ScoreBar label="Adecuación operativa" score={result.operationalFit} />
          <ScoreBar label="Adecuación logística" score={result.logisticalFit} />
        </div>

        {/* Razones principales */}
        <div className={styles.reasons}>
          <h3 className={styles.sectionLabel}>Por qué se recomienda</h3>
          <ul className={styles.reasonsList}>
            {result.reasons
              .filter((r) => r.score > 0)
              .sort((a, b) => b.score - a.score)
              .slice(0, 3)
              .map((reason) => (
                <li key={reason.ruleId} className={styles.reasonItem}>
                  <span className={styles.reasonIcon} aria-hidden="true">✓</span>
                  <span>{reason.explanation}</span>
                </li>
              ))}
          </ul>
        </div>

        {/* Advertencias */}
        {result.warnings.length > 0 && (
          <div className={styles.warnings} role="alert">
            <h3 className={styles.sectionLabel}>Advertencias</h3>
            {result.warnings.map((w) => (
              <div key={w.code} className={`${styles.warning} ${styles[`warning-${w.severity}`]}`}>
                {w.message}
              </div>
            ))}
          </div>
        )}

        {/* Etiquetas */}
        <div className={styles.tags} aria-label="Etiquetas del producto">
          {product.commercialTags.map((tag) => (
            <Badge key={tag} variant="default">{tag}</Badge>
          ))}
          <Badge variant="simulated">Simulado</Badge>
        </div>
      </CardBody>

      <CardFooter>
        <div className={styles.cardActions}>
          <label className={styles.compareToggle}>
            <input
              type="checkbox"
              checked={isSelectedForComparison}
              onChange={onToggleComparison}
              aria-label={`${isSelectedForComparison ? 'Quitar' : 'Añadir'} ${product.name} al comparador`}
            />
            <span>{isSelectedForComparison ? '✓ En comparador' : 'Añadir a comparador'}</span>
          </label>
          <div className={styles.cardButtons}>
            <Button variant="secondary" size="sm" onClick={onSimulate}>
              Simular consumo
            </Button>
            <Button size="sm" onClick={onRequest}>
              Solicitar →
            </Button>
          </div>
        </div>
      </CardFooter>
    </Card>
  )
}
