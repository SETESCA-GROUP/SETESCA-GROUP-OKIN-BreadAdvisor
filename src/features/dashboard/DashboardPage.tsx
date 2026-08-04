import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell, Legend,
} from 'recharts'
import { Badge } from '../../components/common/Badge.tsx'
import { Card, CardBody, CardHeader } from '../../components/common/Card.tsx'
import dashboardData from '../../data/mock-dashboard.json'
import type { DashboardData } from '../../domain/models/index.ts'
import styles from './DashboardPage.module.css'

const data = dashboardData as DashboardData

const CHART_COLORS = ['#2c4a7c', '#c17f3a', '#2e7d32', '#0277bd', '#6d4c41', '#e65100']

const TREND_ICONS: Record<string, string> = {
  up: '↑',
  down: '↓',
  stable: '→',
}

export function DashboardPage() {
  return (
    <div className={styles.page}>
      <div className="container">
        <header className={styles.pageHeader}>
          <div>
            <h1 className={styles.pageTitle}>Dashboard analítico</h1>
            <p className={styles.pageSubtitle}>
              Métricas y visualizaciones de actividad del prototipo.
            </p>
          </div>
          <Badge variant="simulated">Todos los datos son simulados</Badge>
        </header>

        {/* KPIs */}
        <section aria-labelledby="kpi-title">
          <h2 id="kpi-title" className={styles.sectionTitle}>Métricas principales</h2>
          <div className={styles.kpiGrid}>
            {data.metrics.map((metric) => (
              <div
                key={metric.id}
                className={styles.kpiCard}
                role="status"
                aria-label={`${metric.label}: ${metric.value} ${metric.unit}`}
              >
                <p className={styles.kpiLabel}>{metric.label}</p>
                <div className={styles.kpiValueRow}>
                  <span className={styles.kpiValue}>
                    {typeof metric.value === 'number' && metric.value % 1 !== 0
                      ? metric.value.toFixed(1)
                      : metric.value}
                  </span>
                  <span className={styles.kpiUnit}>{metric.unit}</span>
                </div>
                {metric.trend && (
                  <div
                    className={`${styles.kpiTrend} ${styles[`trend-${metric.trend}`]}`}
                    aria-label={`Tendencia: ${metric.trend === 'up' ? 'subida' : metric.trend === 'down' ? 'bajada' : 'estable'} ${metric.trendPercentage ?? 0}%`}
                  >
                    <span aria-hidden="true">{TREND_ICONS[metric.trend]}</span>
                    {metric.trendPercentage !== undefined && metric.trendPercentage !== 0 && (
                      <span>{Math.abs(metric.trendPercentage)}%</span>
                    )}
                  </div>
                )}
                <p className={styles.kpiSimulated}>Simulado</p>
              </div>
            ))}
          </div>
        </section>

        {/* Evolución semanal */}
        <section aria-labelledby="weekly-title" className={styles.chartSection}>
          <h2 id="weekly-title" className={styles.sectionTitle}>
            Evolución semanal (simulada)
          </h2>
          <Card elevated>
            <CardBody>
              <div className={styles.chartContainer} aria-label="Gráfico de evolución semanal">
                <ResponsiveContainer width="100%" height={280}>
                  <LineChart data={data.weeklyEvolution}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ddd5c8" />
                    <XAxis dataKey="week" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="recommendations"
                      stroke="#2c4a7c"
                      strokeWidth={2}
                      name="Recomendaciones"
                      dot={{ r: 4 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="requests"
                      stroke="#c17f3a"
                      strokeWidth={2}
                      name="Solicitudes"
                      dot={{ r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              {/* Alternativa textual */}
              <details className={styles.chartAlternative}>
                <summary>Ver datos en formato tabla</summary>
                <table className={styles.dataTable} aria-label="Evolución semanal en tabla">
                  <thead>
                    <tr>
                      <th>Semana</th>
                      <th>Recomendaciones</th>
                      <th>Solicitudes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.weeklyEvolution.map((row) => (
                      <tr key={row.week}>
                        <td>{row.week}</td>
                        <td>{row.recommendations}</td>
                        <td>{row.requests}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </details>
            </CardBody>
          </Card>
        </section>

        {/* Dos columnas: productos + segmentos */}
        <div className={styles.twoColGrid}>
          {/* Productos más recomendados */}
          <section aria-labelledby="products-title">
            <h2 id="products-title" className={styles.sectionTitle}>
              Productos más recomendados
            </h2>
            <Card elevated>
              <CardBody>
                <div className={styles.chartContainer} aria-label="Productos más recomendados">
                  <ResponsiveContainer width="100%" height={240}>
                    <BarChart data={data.topProducts} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" stroke="#ddd5c8" />
                      <XAxis type="number" tick={{ fontSize: 11 }} />
                      <YAxis
                        type="category"
                        dataKey="productName"
                        tick={{ fontSize: 11 }}
                        width={130}
                      />
                      <Tooltip />
                      <Bar dataKey="count" fill="#2c4a7c" name="Recomendaciones" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <details className={styles.chartAlternative}>
                  <summary>Ver datos en formato tabla</summary>
                  <table className={styles.dataTable}>
                    <thead><tr><th>Producto</th><th>Recomendaciones</th></tr></thead>
                    <tbody>
                      {data.topProducts.map((r) => (
                        <tr key={r.productName}><td>{r.productName}</td><td>{r.count}</td></tr>
                      ))}
                    </tbody>
                  </table>
                </details>
              </CardBody>
            </Card>
          </section>

          {/* Segmentos */}
          <section aria-labelledby="segments-title">
            <h2 id="segments-title" className={styles.sectionTitle}>
              Actividad por segmento
            </h2>
            <Card elevated>
              <CardBody>
                <div className={styles.chartContainer} aria-label="Actividad por segmento">
                  <ResponsiveContainer width="100%" height={240}>
                    <PieChart>
                      <Pie
                        data={data.segmentActivity}
                        dataKey="count"
                        nameKey="segment"
                        cx="50%"
                        cy="50%"
                        outerRadius={90}
                        label={({ name, percent }) =>
                          `${name ?? ''} ${((percent ?? 0) * 100).toFixed(0)}%`
                        }
                        labelLine={false}
                      >
                        {data.segmentActivity.map((_, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={CHART_COLORS[index % CHART_COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <details className={styles.chartAlternative}>
                  <summary>Ver datos en formato tabla</summary>
                  <table className={styles.dataTable}>
                    <thead><tr><th>Segmento</th><th>Actividad</th></tr></thead>
                    <tbody>
                      {data.segmentActivity.map((r) => (
                        <tr key={r.segment}><td>{r.segment}</td><td>{r.count}</td></tr>
                      ))}
                    </tbody>
                  </table>
                </details>
              </CardBody>
            </Card>
          </section>
        </div>

        {/* Distribución geográfica */}
        <section aria-labelledby="geo-title" className={styles.chartSection}>
          <h2 id="geo-title" className={styles.sectionTitle}>
            Distribución geográfica (simulada)
          </h2>
          <Card elevated>
            <CardHeader>
              <p className={styles.chartNote}>
                Datos ficticios para demostración. No representan distribución real.
              </p>
            </CardHeader>
            <CardBody>
              <div className={styles.geoGrid}>
                {data.geographicDistribution.map((item, index) => (
                  <div key={item.region} className={styles.geoItem}>
                    <div
                      className={styles.geoBar}
                      style={{
                        width: `${(item.count / Math.max(...data.geographicDistribution.map((d) => d.count))) * 100}%`,
                        backgroundColor: CHART_COLORS[index % CHART_COLORS.length],
                      }}
                      role="progressbar"
                      aria-valuenow={item.count}
                      aria-valuemin={0}
                      aria-valuemax={Math.max(...data.geographicDistribution.map((d) => d.count))}
                      aria-label={item.region}
                    />
                    <span className={styles.geoLabel}>{item.region}</span>
                    <span className={styles.geoCount}>{item.count}</span>
                  </div>
                ))}
              </div>
            </CardBody>
          </Card>
        </section>

        <p className={styles.disclaimer}>
          Todos los datos, métricas y gráficos son simulados y no representan
          información real de OKIN.
        </p>
      </div>
    </div>
  )
}
