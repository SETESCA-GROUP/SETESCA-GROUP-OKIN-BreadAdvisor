import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useApp } from '../../app/providers/useApp.ts'
import { Button } from '../../components/common/Button.tsx'
import { Badge } from '../../components/common/Badge.tsx'
import { Card, CardBody } from '../../components/common/Card.tsx'
import { submitCommercialRequest } from '../../application/use-cases/submitCommercialRequest.ts'
import { LocalStorageCommercialRequestRepository } from '../../infrastructure/persistence/localStorage.ts'
import type { CommercialRequestType, CommercialRequest } from '../../domain/models/index.ts'
import productsData from '../../data/mock-products.json'
import type { Product } from '../../domain/models/index.ts'
import styles from './CommercialRequestPage.module.css'
import { analytics } from '../../app/providers/analyticsInstance.ts'

const allProducts = productsData as Product[]
const requestRepo = new LocalStorageCommercialRequestRepository()

const REQUEST_TYPES: Array<{ value: CommercialRequestType; label: string; description: string }> = [
  { value: 'information', label: 'Información', description: 'Solicitar información técnica o comercial' },
  { value: 'sample', label: 'Muestra', description: 'Solicitar muestras para evaluación' },
  { value: 'advisory', label: 'Asesoramiento', description: 'Solicitar asesoramiento personalizado' },
  { value: 'co-development', label: 'Co-desarrollo', description: 'Proponer un proyecto de co-desarrollo' },
]

const STATUS_LABELS: Record<CommercialRequest['status'], string> = {
  new: 'Nueva',
  'under-review': 'En revisión',
  contacted: 'Contactada',
  closed: 'Cerrada',
}

const STATUS_VARIANTS: Record<CommercialRequest['status'], 'primary' | 'warning' | 'success' | 'default'> = {
  new: 'primary',
  'under-review': 'warning',
  contacted: 'success',
  closed: 'default',
}

export function CommercialRequestPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { state, addRequest, updateRequestStatus } = useApp()

  const initialProductIds =
    (location.state as { productIds?: string[] } | null)?.productIds ??
    state.selectedForComparison

  const [requestType, setRequestType] = useState<CommercialRequestType>('information')
  const [companyName, setCompanyName] = useState('')
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>(initialProductIds)
  const [comment, setComment] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitted, setSubmitted] = useState(false)
  const [activeTab, setActiveTab] = useState<'new' | 'history'>('new')

  const toggleProduct = (productId: string) => {
    setSelectedProductIds((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    )
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setErrors({})

    const result = submitCommercialRequest(
      {
        type: requestType,
        companyName,
        customerProfileId: state.customerProfile?.id ?? 'demo',
        selectedProductIds,
        comment,
      },
      requestRepo,
      analytics
    )

    if (!result.success) {
      if (result.error.field) {
        setErrors({ [result.error.field]: result.error.message })
      }
      return
    }

    addRequest(result.data)
    setSubmitted(true)
    setCompanyName('')
    setComment('')
    setSelectedProductIds([])
  }

  return (
    <div className={styles.page}>
      <div className="container">
        <header className={styles.pageHeader}>
          <h1 className={styles.pageTitle}>Solicitud comercial</h1>
          <p className={styles.pageSubtitle}>
            Genera una solicitud de información, muestra, asesoramiento o co-desarrollo.
            Datos simulados — no se envía información a servicios externos.
          </p>
        </header>

        <div className={styles.tabs} role="tablist">
          <button
            role="tab"
            aria-selected={activeTab === 'new'}
            className={`${styles.tab} ${activeTab === 'new' ? styles.tabActive : ''}`}
            onClick={() => setActiveTab('new')}
          >
            Nueva solicitud
          </button>
          <button
            role="tab"
            aria-selected={activeTab === 'history'}
            className={`${styles.tab} ${activeTab === 'history' ? styles.tabActive : ''}`}
            onClick={() => setActiveTab('history')}
          >
            Historial ({state.commercialRequests.length})
          </button>
        </div>

        {activeTab === 'new' && (
          <>
            {submitted && (
              <div className={styles.successBanner} role="alert" aria-live="polite">
                ✓ Solicitud registrada correctamente (simulado). Puedes ver el historial en la pestaña correspondiente.
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>
              <div className={styles.formLayout}>
                {/* Tipo de solicitud */}
                <Card elevated>
                  <CardBody>
                    <h2 className={styles.sectionTitle}>Tipo de solicitud</h2>
                    <div className={styles.typeGrid}>
                      {REQUEST_TYPES.map((rt) => (
                        <label key={rt.value} className={styles.typeCard}>
                          <input
                            type="radio"
                            name="requestType"
                            value={rt.value}
                            checked={requestType === rt.value}
                            onChange={() => setRequestType(rt.value)}
                            className={styles.srOnly}
                          />
                          <span
                            className={`${styles.typeCardInner} ${requestType === rt.value ? styles.typeCardSelected : ''}`}
                          >
                            <span className={styles.typeLabel}>{rt.label}</span>
                            <span className={styles.typeDescription}>{rt.description}</span>
                          </span>
                        </label>
                      ))}
                    </div>
                  </CardBody>
                </Card>

                {/* Datos del solicitante */}
                <Card elevated>
                  <CardBody>
                    <h2 className={styles.sectionTitle}>Datos del solicitante</h2>
                    <div className={styles.formGroup}>
                      <label htmlFor="company-name" className={styles.label}>
                        Empresa / Nombre de demostración <span aria-hidden="true">*</span>
                      </label>
                      <input
                        id="company-name"
                        type="text"
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        className={styles.input}
                        placeholder="Ej: Restaurante Demo S.L."
                        maxLength={200}
                        aria-required="true"
                        aria-describedby={errors['companyName'] ? 'company-error' : undefined}
                      />
                      {errors['companyName'] && (
                        <p id="company-error" className={styles.errorMessage} role="alert">
                          {errors['companyName']}
                        </p>
                      )}
                    </div>

                    {state.customerProfile && (
                      <div className={styles.profileSummary}>
                        <p className={styles.profileLabel}>Perfil vinculado:</p>
                        <p className={styles.profileValue}>
                          {state.customerProfile.establishmentType} · {state.customerProfile.country}
                        </p>
                      </div>
                    )}
                  </CardBody>
                </Card>

                {/* Productos */}
                <Card elevated>
                  <CardBody>
                    <h2 className={styles.sectionTitle}>Productos de interés</h2>
                    {errors['selectedProductIds'] && (
                      <p className={styles.errorMessage} role="alert">
                        {errors['selectedProductIds']}
                      </p>
                    )}
                    <div className={styles.productGrid}>
                      {allProducts.map((p) => (
                        <label key={p.id} className={styles.productCheckCard}>
                          <input
                            type="checkbox"
                            checked={selectedProductIds.includes(p.id)}
                            onChange={() => toggleProduct(p.id)}
                            aria-label={p.name}
                          />
                          <span
                            className={`${styles.productCheckInner} ${selectedProductIds.includes(p.id) ? styles.productCheckSelected : ''}`}
                          >
                            <span className={styles.productCheckName}>{p.name}</span>
                            <span className={styles.productCheckFamily}>{p.family}</span>
                          </span>
                        </label>
                      ))}
                    </div>
                  </CardBody>
                </Card>

                {/* Comentario */}
                <Card elevated>
                  <CardBody>
                    <h2 className={styles.sectionTitle}>Comentario adicional</h2>
                    <textarea
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      className={styles.textarea}
                      placeholder="Describe tus necesidades específicas, preguntas o contexto adicional..."
                      rows={4}
                      maxLength={1000}
                      aria-label="Comentario adicional"
                    />
                    <p className={styles.charCount}>{comment.length}/1000</p>
                  </CardBody>
                </Card>

                <div className={styles.formActions}>
                  <Button
                    variant="ghost"
                    type="button"
                    onClick={() => navigate('/recomendaciones')}
                  >
                    ← Volver
                  </Button>
                  <Button type="submit" size="lg">
                    Registrar solicitud →
                  </Button>
                </div>
              </div>
            </form>
          </>
        )}

        {activeTab === 'history' && (
          <RequestHistory
            requests={state.commercialRequests}
            onUpdateStatus={updateRequestStatus}
          />
        )}

        <p className={styles.disclaimer}>
          Solicitudes simuladas. No se envía información a servicios externos.
        </p>
      </div>
    </div>
  )
}

function RequestHistory({
  requests,
  onUpdateStatus,
}: {
  requests: CommercialRequest[]
  onUpdateStatus: (id: string, status: CommercialRequest['status']) => void
}) {
  if (requests.length === 0) {
    return (
      <div className={styles.emptyHistory}>
        <p>No hay solicitudes registradas aún.</p>
      </div>
    )
  }

  return (
    <div className={styles.historyList}>
      {[...requests].reverse().map((req) => {
        const products = req.selectedProductIds
          .map((id) => allProducts.find((p) => p.id === id)?.name ?? id)
          .join(', ')

        return (
          <Card key={req.id} className={styles.historyCard}>
            <CardBody>
              <div className={styles.historyHeader}>
                <div>
                  <h3 className={styles.historyCompany}>{req.companyName}</h3>
                  <p className={styles.historyMeta}>
                    {new Date(req.createdAt).toLocaleDateString('es-ES')} ·{' '}
                    {REQUEST_TYPES.find((t) => t.value === req.type)?.label ?? req.type}
                  </p>
                </div>
                <Badge variant={STATUS_VARIANTS[req.status]}>
                  {STATUS_LABELS[req.status]}
                </Badge>
              </div>
              <p className={styles.historyProducts}>
                <strong>Productos:</strong> {products}
              </p>
              {req.comment && (
                <p className={styles.historyComment}>{req.comment}</p>
              )}
              <div className={styles.historyActions}>
                <label htmlFor={`status-${req.id}`} className={styles.statusLabel}>
                  Estado:
                </label>
                <select
                  id={`status-${req.id}`}
                  value={req.status}
                  onChange={(e) =>
                    onUpdateStatus(req.id, e.target.value as CommercialRequest['status'])
                  }
                  className={styles.statusSelect}
                  aria-label={`Estado de la solicitud de ${req.companyName}`}
                >
                  <option value="new">Nueva</option>
                  <option value="under-review">En revisión</option>
                  <option value="contacted">Contactada</option>
                  <option value="closed">Cerrada</option>
                </select>
              </div>
            </CardBody>
          </Card>
        )
      })}
    </div>
  )
}
