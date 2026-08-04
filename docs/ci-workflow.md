# CI Workflow — OKIN BreadAdvisor

El workflow de GitHub Actions está definido en `.github/workflows/ci.yml`.

## Pasos del pipeline

1. **Checkout** — Clona el repositorio
2. **Setup Node.js 22** — Con caché de npm
3. **Install dependencies** — `npm ci`
4. **Lint** — `npm run lint`
5. **Type check** — `npm run type-check`
6. **Test** — `npm test`
7. **Build** — `npm run build`

## Activación

- Push a `main` o `feature/manus-full-implementation`
- Pull Request hacia `main`

## Nota

El archivo `.github/workflows/ci.yml` requiere el permiso `workflows` en el conector de GitHub.
Para habilitarlo: GitHub → Settings → Applications → manus-connector → Configure → Permissions → Workflows.
