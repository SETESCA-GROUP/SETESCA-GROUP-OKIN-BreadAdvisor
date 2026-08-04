import { useNavigate } from 'react-router-dom'
import { Button } from '../../components/common/Button.tsx'
import styles from './LandingPage.module.css'

const TARGET_AUDIENCE = [
  { icon: '🏪', label: 'Comerciales' },
  { icon: '🚚', label: 'Distribuidores' },
  { icon: '🍽️', label: 'Clientes HORECA' },
  { icon: '📦', label: 'Responsables de producto' },
  { icon: '💡', label: 'Equipos de innovación' },
]

const FEATURES = [
  {
    title: 'Configuración guiada',
    description: 'Wizard de 7 pasos para definir el perfil de tu establecimiento, infraestructura y preferencias.',
  },
  {
    title: 'Recomendaciones explicadas',
    description: 'Motor de reglas transparente que selecciona los 3 productos más adecuados y explica cada decisión.',
  },
  {
    title: 'Comparador de productos',
    description: 'Compara hasta 3 productos en una tabla detallada con métricas comerciales, operativas y logísticas.',
  },
  {
    title: 'Simulador de consumo',
    description: 'Estima unidades semanales, merma y cajas necesarias a partir de tu volumen operativo.',
  },
  {
    title: 'Solicitud comercial',
    description: 'Genera solicitudes de información, muestra, asesoramiento o co-desarrollo en un solo flujo.',
  },
  {
    title: 'Dashboard analítico',
    description: 'Visualiza métricas simuladas de actividad, productos más recomendados y distribución geográfica.',
  },
]

export function LandingPage() {
  const navigate = useNavigate()

  return (
    <div className={styles.page}>
      {/* Hero */}
      <section className={styles.hero} aria-labelledby="hero-title">
        <div className={styles.heroContent}>
          <div className={styles.heroBadge} aria-label="Categoría del producto">
            Configurador B2B de Panificación
          </div>
          <h1 id="hero-title" className={styles.heroTitle}>
            Encuentra el pan ideal
            <br />
            <span className={styles.heroAccent}>para tu establecimiento</span>
          </h1>
          <p className={styles.heroSubtitle}>
            OKIN BreadAdvisor analiza el perfil de tu negocio y te recomienda
            los productos de panificación más adecuados, explicando cada decisión
            con criterios claros y auditables.
          </p>
          <div className={styles.heroActions}>
            <Button
              size="lg"
              onClick={() => navigate('/configurar')}
              aria-label="Iniciar configuración del establecimiento"
            >
              Iniciar configuración →
            </Button>
            <Button
              variant="secondary"
              size="lg"
              onClick={() => navigate('/dashboard')}
            >
              Ver dashboard
            </Button>
          </div>
          <p className={styles.heroDisclaimer}>
            Prototipo demostrativo. Datos simulados.
          </p>
        </div>

        <div className={styles.heroVisual} aria-hidden="true">
          <div className={styles.heroCard}>
            <div className={styles.heroCardHeader}>
              <span className={styles.heroCardIcon}>🍞</span>
              <div>
                <div className={styles.heroCardTitle}>Barra Rústica Norte</div>
                <div className={styles.heroCardSubtitle}>Recomendación #1</div>
              </div>
            </div>
            <div className={styles.heroCardScores}>
              <div className={styles.heroCardScore}>
                <span>Comercial</span>
                <div className={styles.heroCardBar}>
                  <div className={styles.heroCardBarFill} style={{ width: '88%' }} />
                </div>
                <span>88</span>
              </div>
              <div className={styles.heroCardScore}>
                <span>Operativo</span>
                <div className={styles.heroCardBar}>
                  <div className={styles.heroCardBarFill} style={{ width: '92%' }} />
                </div>
                <span>92</span>
              </div>
              <div className={styles.heroCardScore}>
                <span>Logístico</span>
                <div className={styles.heroCardBar}>
                  <div className={styles.heroCardBarFill} style={{ width: '85%' }} />
                </div>
                <span>85</span>
              </div>
            </div>
            <div className={styles.heroCardSimulated}>Datos simulados</div>
          </div>
        </div>
      </section>

      {/* Público objetivo */}
      <section className={styles.audience} aria-labelledby="audience-title">
        <div className="container">
          <h2 id="audience-title" className={styles.sectionTitle}>
            Diseñado para profesionales del canal B2B
          </h2>
          <ul className={styles.audienceList} role="list">
            {TARGET_AUDIENCE.map((item) => (
              <li key={item.label} className={styles.audienceItem}>
                <span className={styles.audienceIcon} aria-hidden="true">
                  {item.icon}
                </span>
                <span className={styles.audienceLabel}>{item.label}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Funcionalidades */}
      <section className={styles.features} aria-labelledby="features-title">
        <div className="container">
          <h2 id="features-title" className={styles.sectionTitle}>
            Funcionalidades del prototipo
          </h2>
          <div className={styles.featuresGrid}>
            {FEATURES.map((feature) => (
              <article key={feature.title} className={styles.featureCard}>
                <h3 className={styles.featureTitle}>{feature.title}</h3>
                <p className={styles.featureDescription}>{feature.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* CTA final */}
      <section className={styles.cta} aria-labelledby="cta-title">
        <div className="container">
          <h2 id="cta-title" className={styles.ctaTitle}>
            Empieza en menos de 5 minutos
          </h2>
          <p className={styles.ctaSubtitle}>
            Configura el perfil de tu establecimiento y obtén recomendaciones
            personalizadas con explicaciones detalladas.
          </p>
          <Button
            size="lg"
            onClick={() => navigate('/configurar')}
            aria-label="Comenzar la configuración del establecimiento"
          >
            Comenzar ahora →
          </Button>
        </div>
      </section>
    </div>
  )
}
