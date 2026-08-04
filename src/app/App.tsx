import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AppProvider } from './providers/AppContext.tsx'
import { Layout } from '../components/layout/Layout.tsx'
import { LandingPage } from '../features/landing/LandingPage.tsx'
import { WizardPage } from '../features/customer-profile/WizardPage.tsx'
import { RecommendationsPage } from '../features/recommendation/RecommendationsPage.tsx'
import { ComparatorPage } from '../features/product-comparison/ComparatorPage.tsx'
import { SimulatorPage } from '../features/consumption-simulator/SimulatorPage.tsx'
import { CommercialRequestPage } from '../features/commercial-request/CommercialRequestPage.tsx'
import { DashboardPage } from '../features/dashboard/DashboardPage.tsx'
import '../styles/global.css'

function NotFound() {
  return (
    <div style={{ padding: '4rem 2rem', textAlign: 'center' }}>
      <h1>404 — Página no encontrada</h1>
      <p style={{ marginTop: '1rem', color: '#5a5a5a' }}>
        La página que buscas no existe.{' '}
        <a href="/">Volver al inicio</a>
      </p>
    </div>
  )
}

export function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <Layout>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/configurar" element={<WizardPage />} />
            <Route path="/recomendaciones" element={<RecommendationsPage />} />
            <Route path="/comparador" element={<ComparatorPage />} />
            <Route path="/simulador" element={<SimulatorPage />} />
            <Route path="/solicitud" element={<CommercialRequestPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Layout>
      </AppProvider>
    </BrowserRouter>
  )
}
