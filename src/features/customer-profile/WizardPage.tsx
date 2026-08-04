import { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../../app/providers/useApp.ts'
import { Button } from '../../components/common/Button.tsx'
import { validateCustomerProfile, validateInfrastructureProfile } from '../../domain/validation/profile.ts'
import type {
  EstablishmentType,
  ServiceType,
  ProductPreference,
  OvenType,
  LogisticsFrequency,
  MarketType,
  CustomerProfile,
  InfrastructureProfile,
} from '../../domain/models/index.ts'
import styles from './WizardPage.module.css'
import { analytics } from '../../app/providers/analyticsInstance.ts'
import { createEvent } from '../../infrastructure/analytics/tracker.ts'

// ─── Opciones de cada paso ─────────────────────────────────────────────────────

const ESTABLISHMENT_OPTIONS: Array<{ value: EstablishmentType; label: string; icon: string }> = [
  { value: 'restaurant', label: 'Restaurante', icon: '🍽️' },
  { value: 'hotel', label: 'Hotel', icon: '🏨' },
  { value: 'cafe', label: 'Cafetería', icon: '☕' },
  { value: 'catering', label: 'Catering', icon: '🚚' },
  { value: 'collective', label: 'Colectividades', icon: '🏫' },
  { value: 'retail', label: 'Retail', icon: '🛒' },
]

const COUNTRIES = [
  'España', 'Francia', 'Portugal', 'Italia', 'Alemania',
  'Reino Unido', 'Países Bajos', 'Bélgica', 'Suiza', 'Otro',
]

const MARKET_TYPES: Array<{ value: MarketType; label: string }> = [
  { value: 'urban', label: 'Urbano' },
  { value: 'suburban', label: 'Periurbano' },
  { value: 'rural', label: 'Rural' },
  { value: 'tourist', label: 'Turístico' },
  { value: 'corporate', label: 'Corporativo' },
]

const SERVICE_OPTIONS: Array<{ value: ServiceType; label: string }> = [
  { value: 'breakfast', label: 'Desayuno' },
  { value: 'menu', label: 'Menú' },
  { value: 'sandwiches', label: 'Bocadillos' },
  { value: 'burgers', label: 'Hamburguesas' },
  { value: 'fine-dining', label: 'Alta restauración' },
  { value: 'buffet', label: 'Buffet' },
]

const PREFERENCE_OPTIONS: Array<{ value: ProductPreference; label: string }> = [
  { value: 'rustic', label: 'Rústico' },
  { value: 'gourmet', label: 'Gourmet' },
  { value: 'wholegrain', label: 'Integral' },
  { value: 'clean-label', label: 'Clean Label' },
  { value: 'packaged', label: 'Embolsado' },
  { value: 'individual', label: 'Formato individual' },
  { value: 'family', label: 'Formato familiar' },
  { value: 'high-rotation', label: 'Alta rotación' },
  { value: 'premium', label: 'Diferenciación premium' },
]

const OVEN_TYPES: Array<{ value: OvenType; label: string }> = [
  { value: 'convection', label: 'Convección' },
  { value: 'deck', label: 'Solera' },
  { value: 'microwave', label: 'Microondas' },
  { value: 'combined', label: 'Combinado' },
  { value: 'none', label: 'Sin horno' },
]

const LOGISTICS_FREQUENCIES: Array<{ value: LogisticsFrequency; label: string }> = [
  { value: 'daily', label: 'Diaria' },
  { value: 'every-2-days', label: 'Cada 2 días' },
  { value: 'twice-weekly', label: '2 veces por semana' },
  { value: 'weekly', label: 'Semanal' },
]

// ─── Estado del wizard ─────────────────────────────────────────────────────────

interface WizardState {
  // Paso 1
  establishmentType: EstablishmentType | ''
  // Paso 2
  country: string
  region: string
  marketType: MarketType | ''
  // Paso 3
  dailyServices: number
  weeklyOpenDays: number
  estimatedDiners: number
  servicePoints: number
  // Paso 4
  serviceTypes: ServiceType[]
  // Paso 5
  preferences: ProductPreference[]
  // Paso 6
  ovenType: OvenType | ''
  ovenCapacityUnits: number
  freezerSpaceM3: number
  logisticsFrequency: LogisticsFrequency | ''
  availableStaff: number
  maxPrepTimeMinutes: number
}

const initialState: WizardState = {
  establishmentType: '',
  country: 'España',
  region: '',
  marketType: '',
  dailyServices: 2,
  weeklyOpenDays: 6,
  estimatedDiners: 80,
  servicePoints: 1,
  serviceTypes: [],
  preferences: [],
  ovenType: '',
  ovenCapacityUnits: 50,
  freezerSpaceM3: 2,
  logisticsFrequency: '',
  availableStaff: 3,
  maxPrepTimeMinutes: 25,
}

const TOTAL_STEPS = 7

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

export function WizardPage() {
  const navigate = useNavigate()
  const { setProfile, setWizardStep, state } = useApp()
  const [step, setStep] = useState(state.wizardStep <= TOTAL_STEPS ? state.wizardStep : 1)
  const [formState, setFormState] = useState<WizardState>(initialState)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const updateField = useCallback(
    <K extends keyof WizardState>(field: K, value: WizardState[K]) => {
      setFormState((prev) => ({ ...prev, [field]: value }))
      setErrors((prev) => {
        const next = { ...prev }
        delete next[field]
        return next
      })
    },
    []
  )

  const toggleMulti = useCallback(
    <T extends string>(field: 'serviceTypes' | 'preferences', value: T) => {
      setFormState((prev) => {
        const current = prev[field] as T[]
        const next = current.includes(value)
          ? current.filter((v) => v !== value)
          : [...current, value]
        return { ...prev, [field]: next }
      })
    },
    []
  )

  const validateStep = useCallback((): boolean => {
    const newErrors: Record<string, string> = {}

    if (step === 1 && !formState.establishmentType) {
      newErrors['establishmentType'] = 'Selecciona un tipo de establecimiento.'
    }
    if (step === 2) {
      if (!formState.country) newErrors['country'] = 'El país es obligatorio.'
      if (!formState.marketType) newErrors['marketType'] = 'Selecciona un tipo de mercado.'
    }
    if (step === 3) {
      if (formState.dailyServices <= 0) newErrors['dailyServices'] = 'Debe ser mayor que 0.'
      if (formState.weeklyOpenDays < 1 || formState.weeklyOpenDays > 7)
        newErrors['weeklyOpenDays'] = 'Entre 1 y 7 días.'
      if (formState.estimatedDiners <= 0) newErrors['estimatedDiners'] = 'Debe ser mayor que 0.'
      if (formState.servicePoints <= 0) newErrors['servicePoints'] = 'Debe ser mayor que 0.'
    }
    if (step === 4 && formState.serviceTypes.length === 0) {
      newErrors['serviceTypes'] = 'Selecciona al menos un tipo de servicio.'
    }
    if (step === 6) {
      if (!formState.ovenType) newErrors['ovenType'] = 'Selecciona un tipo de horno.'
      if (!formState.logisticsFrequency)
        newErrors['logisticsFrequency'] = 'Selecciona la frecuencia logística.'
      if (formState.availableStaff <= 0)
        newErrors['availableStaff'] = 'Debe ser mayor que 0.'
      if (formState.maxPrepTimeMinutes <= 0)
        newErrors['maxPrepTimeMinutes'] = 'Debe ser mayor que 0.'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }, [step, formState])

  const handleNext = useCallback(() => {
    if (!validateStep()) return

    analytics.track(createEvent('wizard_step_completed', { step }))

    if (step < TOTAL_STEPS) {
      const nextStep = step + 1
      setStep(nextStep)
      setWizardStep(nextStep)
    }
  }, [step, validateStep, setWizardStep])

  const handleBack = useCallback(() => {
    if (step > 1) {
      const prevStep = step - 1
      setStep(prevStep)
      setWizardStep(prevStep)
    }
  }, [step, setWizardStep])

  const handleSubmit = useCallback(() => {
    if (!formState.establishmentType || !formState.marketType ||
        !formState.ovenType || !formState.logisticsFrequency) return

    const id = generateId()

    const profile: CustomerProfile = {
      id,
      establishmentType: formState.establishmentType,
      country: formState.country,
      region: formState.region || undefined,
      marketType: formState.marketType,
      dailyServices: formState.dailyServices,
      weeklyOpenDays: formState.weeklyOpenDays,
      estimatedDiners: formState.estimatedDiners,
      servicePoints: formState.servicePoints,
      serviceTypes: formState.serviceTypes,
      preferences: formState.preferences,
      isSimulated: true,
    }

    const infrastructure: InfrastructureProfile = {
      id: generateId(),
      customerId: id,
      ovenType: formState.ovenType,
      ovenCapacityUnits: formState.ovenCapacityUnits,
      freezerSpaceM3: formState.freezerSpaceM3,
      logisticsFrequency: formState.logisticsFrequency,
      availableStaff: formState.availableStaff,
      maxPrepTimeMinutes: formState.maxPrepTimeMinutes,
      isSimulated: true,
    }

    // Validación final
    const profileValidation = validateCustomerProfile(profile)
    const infraValidation = validateInfrastructureProfile(infrastructure)

    if (!profileValidation.valid || !infraValidation.valid) {
      const allErrors = [...profileValidation.errors, ...infraValidation.errors]
      const errorMap: Record<string, string> = {}
      allErrors.forEach((e) => {
        if (e.field) errorMap[e.field] = e.message
      })
      setErrors(errorMap)
      return
    }

    setProfile(profile, infrastructure)
    analytics.track(createEvent('wizard_completed', {
      establishmentType: profile.establishmentType,
    }))
    navigate('/recomendaciones')
  }, [formState, setProfile, navigate])

  return (
    <div className={styles.page}>
      <div className="container">
        {/* Progreso */}
        <div className={styles.progressSection} aria-label="Progreso del wizard">
          <div className={styles.progressHeader}>
            <h1 className={styles.pageTitle}>Configuración del establecimiento</h1>
            <span className={styles.stepIndicator}>
              Paso {step} de {TOTAL_STEPS}
            </span>
          </div>
          <div className={styles.progressBar} role="progressbar"
            aria-valuenow={step} aria-valuemin={1} aria-valuemax={TOTAL_STEPS}
            aria-label={`Paso ${step} de ${TOTAL_STEPS}`}>
            <div
              className={styles.progressFill}
              style={{ width: `${(step / TOTAL_STEPS) * 100}%` }}
            />
          </div>
          <div className={styles.stepLabels} aria-hidden="true">
            {['Tipo', 'Mercado', 'Volumen', 'Servicio', 'Preferencias', 'Infraestructura', 'Confirmación'].map(
              (label, i) => (
                <span
                  key={label}
                  className={`${styles.stepLabel} ${i + 1 === step ? styles.stepLabelActive : ''} ${i + 1 < step ? styles.stepLabelDone : ''}`}
                >
                  {label}
                </span>
              )
            )}
          </div>
        </div>

        {/* Contenido del paso */}
        <div className={styles.stepContent}>
          {step === 1 && (
            <StepEstablishment
              value={formState.establishmentType}
              onChange={(v) => updateField('establishmentType', v)}
              error={errors['establishmentType']}
            />
          )}
          {step === 2 && (
            <StepMarket
              country={formState.country}
              region={formState.region}
              marketType={formState.marketType}
              onCountryChange={(v) => updateField('country', v)}
              onRegionChange={(v) => updateField('region', v)}
              onMarketTypeChange={(v) => updateField('marketType', v)}
              errors={errors}
            />
          )}
          {step === 3 && (
            <StepVolume
              dailyServices={formState.dailyServices}
              weeklyOpenDays={formState.weeklyOpenDays}
              estimatedDiners={formState.estimatedDiners}
              servicePoints={formState.servicePoints}
              onChange={updateField}
              errors={errors}
            />
          )}
          {step === 4 && (
            <StepServiceTypes
              selected={formState.serviceTypes}
              onToggle={(v) => toggleMulti('serviceTypes', v)}
              error={errors['serviceTypes']}
            />
          )}
          {step === 5 && (
            <StepPreferences
              selected={formState.preferences}
              onToggle={(v) => toggleMulti('preferences', v)}
            />
          )}
          {step === 6 && (
            <StepInfrastructure
              ovenType={formState.ovenType}
              ovenCapacityUnits={formState.ovenCapacityUnits}
              freezerSpaceM3={formState.freezerSpaceM3}
              logisticsFrequency={formState.logisticsFrequency}
              availableStaff={formState.availableStaff}
              maxPrepTimeMinutes={formState.maxPrepTimeMinutes}
              onChange={updateField}
              errors={errors}
            />
          )}
          {step === 7 && (
            <StepConfirmation formState={formState} />
          )}
        </div>

        {/* Navegación */}
        <div className={styles.navigation}>
          <Button
            variant="ghost"
            onClick={handleBack}
            disabled={step === 1}
            aria-label="Paso anterior"
          >
            ← Anterior
          </Button>
          {step < TOTAL_STEPS ? (
            <Button onClick={handleNext} aria-label="Siguiente paso">
              Siguiente →
            </Button>
          ) : (
            <Button onClick={handleSubmit} aria-label="Generar recomendaciones">
              Generar recomendaciones →
            </Button>
          )}
        </div>

        <p className={styles.disclaimer}>
          Datos simulados. No se envía información a servicios externos.
        </p>
      </div>
    </div>
  )
}

// ─── Componentes de cada paso ──────────────────────────────────────────────────

function StepEstablishment({
  value,
  onChange,
  error,
}: {
  value: EstablishmentType | ''
  onChange: (v: EstablishmentType) => void
  error?: string
}) {
  return (
    <fieldset className={styles.fieldset}>
      <legend className={styles.stepTitle}>
        ¿Qué tipo de establecimiento tienes?
      </legend>
      {error && <p className={styles.errorMessage} role="alert">{error}</p>}
      <div className={styles.optionGrid}>
        {ESTABLISHMENT_OPTIONS.map((opt) => (
          <label key={opt.value} className={styles.optionCard}>
            <input
              type="radio"
              name="establishmentType"
              value={opt.value}
              checked={value === opt.value}
              onChange={() => onChange(opt.value)}
              className={styles.srOnly}
            />
            <span
              className={`${styles.optionCardInner} ${value === opt.value ? styles.optionCardSelected : ''}`}
            >
              <span className={styles.optionIcon} aria-hidden="true">{opt.icon}</span>
              <span className={styles.optionLabel}>{opt.label}</span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

function StepMarket({
  country,
  region,
  marketType,
  onCountryChange,
  onRegionChange,
  onMarketTypeChange,
  errors,
}: {
  country: string
  region: string
  marketType: MarketType | ''
  onCountryChange: (v: string) => void
  onRegionChange: (v: string) => void
  onMarketTypeChange: (v: MarketType) => void
  errors: Record<string, string>
}) {
  return (
    <div className={styles.formSection}>
      <h2 className={styles.stepTitle}>Mercado y ubicación</h2>
      <div className={styles.formGrid}>
        <div className={styles.formField}>
          <label htmlFor="country" className={styles.label}>
            País <span aria-hidden="true">*</span>
          </label>
          <select
            id="country"
            value={country}
            onChange={(e) => onCountryChange(e.target.value)}
            className={styles.select}
            aria-required="true"
          >
            {COUNTRIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          {errors['country'] && (
            <p className={styles.errorMessage} role="alert">{errors['country']}</p>
          )}
        </div>

        <div className={styles.formField}>
          <label htmlFor="region" className={styles.label}>
            Región (opcional)
          </label>
          <input
            id="region"
            type="text"
            value={region}
            onChange={(e) => onRegionChange(e.target.value)}
            className={styles.input}
            placeholder="Ej: Cataluña, Madrid..."
            maxLength={100}
          />
        </div>

        <div className={styles.formField} style={{ gridColumn: '1 / -1' }}>
          <fieldset className={styles.inlineFieldset}>
            <legend className={styles.label}>
              Tipo de mercado <span aria-hidden="true">*</span>
            </legend>
            <div className={styles.radioGroup}>
              {MARKET_TYPES.map((mt) => (
                <label key={mt.value} className={styles.radioLabel}>
                  <input
                    type="radio"
                    name="marketType"
                    value={mt.value}
                    checked={marketType === mt.value}
                    onChange={() => onMarketTypeChange(mt.value)}
                  />
                  {mt.label}
                </label>
              ))}
            </div>
            {errors['marketType'] && (
              <p className={styles.errorMessage} role="alert">{errors['marketType']}</p>
            )}
          </fieldset>
        </div>
      </div>
    </div>
  )
}

function StepVolume({
  dailyServices,
  weeklyOpenDays,
  estimatedDiners,
  servicePoints,
  onChange,
  errors,
}: {
  dailyServices: number
  weeklyOpenDays: number
  estimatedDiners: number
  servicePoints: number
  onChange: <K extends keyof WizardState>(field: K, value: WizardState[K]) => void
  errors: Record<string, string>
}) {
  return (
    <div className={styles.formSection}>
      <h2 className={styles.stepTitle}>Volumen operativo</h2>
      <div className={styles.formGrid}>
        <NumberField
          id="dailyServices"
          label="Servicios diarios"
          value={dailyServices}
          min={1}
          max={10}
          onChange={(v) => onChange('dailyServices', v)}
          error={errors['dailyServices']}
          hint="Número de turnos de servicio al día"
        />
        <NumberField
          id="weeklyOpenDays"
          label="Días de apertura semanal"
          value={weeklyOpenDays}
          min={1}
          max={7}
          onChange={(v) => onChange('weeklyOpenDays', v)}
          error={errors['weeklyOpenDays']}
          hint="Entre 1 y 7 días"
        />
        <NumberField
          id="estimatedDiners"
          label="Comensales estimados por servicio"
          value={estimatedDiners}
          min={1}
          max={5000}
          onChange={(v) => onChange('estimatedDiners', v)}
          error={errors['estimatedDiners']}
        />
        <NumberField
          id="servicePoints"
          label="Puntos de servicio"
          value={servicePoints}
          min={1}
          max={50}
          onChange={(v) => onChange('servicePoints', v)}
          error={errors['servicePoints']}
          hint="Número de puntos donde se sirve pan"
        />
      </div>
    </div>
  )
}

function StepServiceTypes({
  selected,
  onToggle,
  error,
}: {
  selected: ServiceType[]
  onToggle: (v: ServiceType) => void
  error?: string
}) {
  return (
    <fieldset className={styles.fieldset}>
      <legend className={styles.stepTitle}>
        ¿Qué tipos de servicio ofreces?
      </legend>
      <p className={styles.stepHint}>Puedes seleccionar varios.</p>
      {error && <p className={styles.errorMessage} role="alert">{error}</p>}
      <div className={styles.checkGrid}>
        {SERVICE_OPTIONS.map((opt) => (
          <label key={opt.value} className={styles.checkCard}>
            <input
              type="checkbox"
              checked={selected.includes(opt.value)}
              onChange={() => onToggle(opt.value)}
              aria-label={opt.label}
            />
            <span className={`${styles.checkCardInner} ${selected.includes(opt.value) ? styles.checkCardSelected : ''}`}>
              {opt.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

function StepPreferences({
  selected,
  onToggle,
}: {
  selected: ProductPreference[]
  onToggle: (v: ProductPreference) => void
}) {
  return (
    <fieldset className={styles.fieldset}>
      <legend className={styles.stepTitle}>
        ¿Qué características de producto priorizas?
      </legend>
      <p className={styles.stepHint}>Selecciona todas las que apliquen.</p>
      <div className={styles.checkGrid}>
        {PREFERENCE_OPTIONS.map((opt) => (
          <label key={opt.value} className={styles.checkCard}>
            <input
              type="checkbox"
              checked={selected.includes(opt.value)}
              onChange={() => onToggle(opt.value)}
              aria-label={opt.label}
            />
            <span className={`${styles.checkCardInner} ${selected.includes(opt.value) ? styles.checkCardSelected : ''}`}>
              {opt.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

function StepInfrastructure({
  ovenType,
  ovenCapacityUnits,
  freezerSpaceM3,
  logisticsFrequency,
  availableStaff,
  maxPrepTimeMinutes,
  onChange,
  errors,
}: {
  ovenType: OvenType | ''
  ovenCapacityUnits: number
  freezerSpaceM3: number
  logisticsFrequency: LogisticsFrequency | ''
  availableStaff: number
  maxPrepTimeMinutes: number
  onChange: <K extends keyof WizardState>(field: K, value: WizardState[K]) => void
  errors: Record<string, string>
}) {
  return (
    <div className={styles.formSection}>
      <h2 className={styles.stepTitle}>Infraestructura disponible</h2>
      <div className={styles.formGrid}>
        <div className={styles.formField}>
          <label htmlFor="ovenType" className={styles.label}>
            Tipo de horno <span aria-hidden="true">*</span>
          </label>
          <select
            id="ovenType"
            value={ovenType}
            onChange={(e) => onChange('ovenType', e.target.value as OvenType)}
            className={styles.select}
            aria-required="true"
          >
            <option value="">Seleccionar...</option>
            {OVEN_TYPES.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
          {errors['ovenType'] && (
            <p className={styles.errorMessage} role="alert">{errors['ovenType']}</p>
          )}
        </div>

        <NumberField
          id="ovenCapacityUnits"
          label="Capacidad del horno (unidades)"
          value={ovenCapacityUnits}
          min={0}
          max={1000}
          onChange={(v) => onChange('ovenCapacityUnits', v)}
          error={errors['ovenCapacityUnits']}
          hint="Unidades de pan por horneada"
        />

        <NumberField
          id="freezerSpaceM3"
          label="Espacio de congelación (m³)"
          value={freezerSpaceM3}
          min={0}
          max={100}
          onChange={(v) => onChange('freezerSpaceM3', v)}
          error={errors['freezerSpaceM3']}
        />

        <div className={styles.formField}>
          <label htmlFor="logisticsFrequency" className={styles.label}>
            Frecuencia logística <span aria-hidden="true">*</span>
          </label>
          <select
            id="logisticsFrequency"
            value={logisticsFrequency}
            onChange={(e) => onChange('logisticsFrequency', e.target.value as LogisticsFrequency)}
            className={styles.select}
            aria-required="true"
          >
            <option value="">Seleccionar...</option>
            {LOGISTICS_FREQUENCIES.map((f) => (
              <option key={f.value} value={f.value}>{f.label}</option>
            ))}
          </select>
          {errors['logisticsFrequency'] && (
            <p className={styles.errorMessage} role="alert">{errors['logisticsFrequency']}</p>
          )}
        </div>

        <NumberField
          id="availableStaff"
          label="Personal disponible"
          value={availableStaff}
          min={1}
          max={100}
          onChange={(v) => onChange('availableStaff', v)}
          error={errors['availableStaff']}
          hint="Personas en cocina durante el servicio"
        />

        <NumberField
          id="maxPrepTimeMinutes"
          label="Tiempo máximo de preparación (min)"
          value={maxPrepTimeMinutes}
          min={5}
          max={120}
          onChange={(v) => onChange('maxPrepTimeMinutes', v)}
          error={errors['maxPrepTimeMinutes']}
          hint="Tiempo disponible para hornear"
        />
      </div>
    </div>
  )
}

function StepConfirmation({ formState }: { formState: WizardState }) {
  const establishmentLabel =
    ESTABLISHMENT_OPTIONS.find((o) => o.value === formState.establishmentType)?.label ?? '—'
  const marketLabel =
    MARKET_TYPES.find((m) => m.value === formState.marketType)?.label ?? '—'
  const ovenLabel =
    OVEN_TYPES.find((o) => o.value === formState.ovenType)?.label ?? '—'
  const logisticsLabel =
    LOGISTICS_FREQUENCIES.find((f) => f.value === formState.logisticsFrequency)?.label ?? '—'
  const serviceLabels = formState.serviceTypes
    .map((s) => SERVICE_OPTIONS.find((o) => o.value === s)?.label ?? s)
    .join(', ')
  const preferenceLabels = formState.preferences
    .map((p) => PREFERENCE_OPTIONS.find((o) => o.value === p)?.label ?? p)
    .join(', ')

  return (
    <div className={styles.formSection}>
      <h2 className={styles.stepTitle}>Resumen de configuración</h2>
      <p className={styles.stepHint}>
        Revisa los datos antes de generar las recomendaciones.
      </p>
      <div className={styles.summaryGrid}>
        <SummaryRow label="Tipo de establecimiento" value={establishmentLabel} />
        <SummaryRow label="País" value={formState.country} />
        {formState.region && <SummaryRow label="Región" value={formState.region} />}
        <SummaryRow label="Tipo de mercado" value={marketLabel} />
        <SummaryRow label="Servicios diarios" value={String(formState.dailyServices)} />
        <SummaryRow label="Días apertura/semana" value={String(formState.weeklyOpenDays)} />
        <SummaryRow label="Comensales estimados" value={String(formState.estimatedDiners)} />
        <SummaryRow label="Puntos de servicio" value={String(formState.servicePoints)} />
        <SummaryRow label="Tipos de servicio" value={serviceLabels || '—'} />
        <SummaryRow label="Preferencias" value={preferenceLabels || '—'} />
        <SummaryRow label="Tipo de horno" value={ovenLabel} />
        <SummaryRow label="Capacidad horno" value={`${formState.ovenCapacityUnits} uds`} />
        <SummaryRow label="Espacio congelación" value={`${formState.freezerSpaceM3} m³`} />
        <SummaryRow label="Frecuencia logística" value={logisticsLabel} />
        <SummaryRow label="Personal disponible" value={String(formState.availableStaff)} />
        <SummaryRow label="Tiempo máx. preparación" value={`${formState.maxPrepTimeMinutes} min`} />
      </div>
      <p className={styles.disclaimer}>
        Datos simulados. No se envía información a servicios externos.
      </p>
    </div>
  )
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className={styles.summaryRow}>
      <dt className={styles.summaryLabel}>{label}</dt>
      <dd className={styles.summaryValue}>{value}</dd>
    </div>
  )
}

function NumberField({
  id,
  label,
  value,
  min,
  max,
  onChange,
  error,
  hint,
}: {
  id: string
  label: string
  value: number
  min: number
  max: number
  onChange: (v: number) => void
  error?: string
  hint?: string
}) {
  return (
    <div className={styles.formField}>
      <label htmlFor={id} className={styles.label}>
        {label} <span aria-hidden="true">*</span>
      </label>
      {hint && <p className={styles.fieldHint}>{hint}</p>}
      <input
        id={id}
        type="number"
        value={value}
        min={min}
        max={max}
        onChange={(e) => onChange(Number(e.target.value))}
        className={styles.input}
        aria-required="true"
        aria-describedby={error ? `${id}-error` : undefined}
      />
      {error && (
        <p id={`${id}-error`} className={styles.errorMessage} role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
