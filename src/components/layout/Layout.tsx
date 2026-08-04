import { NavLink } from 'react-router-dom'
import styles from './Layout.module.css'

interface LayoutProps {
  readonly children: React.ReactNode
}

const NAV_ITEMS = [
  { to: '/', label: 'Inicio', end: true },
  { to: '/configurar', label: 'Configurar' },
  { to: '/recomendaciones', label: 'Recomendaciones' },
  { to: '/comparador', label: 'Comparador' },
  { to: '/simulador', label: 'Simulador' },
  { to: '/solicitud', label: 'Solicitud' },
  { to: '/dashboard', label: 'Dashboard' },
] as const

export function Layout({ children }: LayoutProps) {
  return (
    <div className={styles.root}>
      {/* Banner de prototipo — siempre visible */}
      <div
        className={styles.simulatedBanner}
        role="banner"
        aria-label="Aviso de prototipo"
      >
        Prototipo demostrativo. Todos los productos, reglas, métricas y datos son
        simulados y no representan información comercial o técnica oficial de OKIN.
      </div>

      {/* Cabecera */}
      <header className={styles.header} role="banner">
        <div className={styles.headerInner}>
          <a href="/" className={styles.logo} aria-label="OKIN BreadAdvisor — Inicio">
            <span className={styles.logoIcon} aria-hidden="true">🍞</span>
            <span className={styles.logoText}>
              <strong>OKIN</strong> BreadAdvisor
            </span>
          </a>

          <nav aria-label="Navegación principal">
            <ul className={styles.navList} role="list">
              {NAV_ITEMS.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={'end' in item ? item.end : false}
                    className={({ isActive }) =>
                      `${styles.navLink} ${isActive ? styles.navLinkActive : ''}`
                    }
                  >
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>

      {/* Contenido principal */}
      <main id="main-content" className={styles.main} tabIndex={-1}>
        {children}
      </main>

      {/* Pie de página */}
      <footer className={styles.footer} role="contentinfo">
        <div className={styles.footerInner}>
          <p className={styles.footerText}>
            OKIN BreadAdvisor — Prototipo formativo para demostración de Vibe Coding
            y desarrollo asistido por IA.
          </p>
          <p className={styles.footerDisclaimer}>
            Todos los datos, productos y métricas son simulados.{' '}
            <strong>No representan información real de OKIN.</strong>
          </p>
        </div>
      </footer>
    </div>
  )
}
