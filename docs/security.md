# Seguridad — OKIN BreadAdvisor

> Prototipo formativo sin datos reales.

## Modelo de amenazas simplificado

| Amenaza | Probabilidad | Impacto | Mitigación |
|---|---|---|---|
| XSS | Baja | Bajo | Sin `dangerouslySetInnerHTML`. Inputs sanitizados. |
| Exposición de secretos | Muy baja | Bajo | Sin secretos en el código. Sin integraciones. |
| Dependencias vulnerables | Media | Medio | Dependabot activo. `npm audit` en CI. |
| Datos personales | Muy baja | Bajo | No se recopilan datos personales. |
| Almacenamiento local | Baja | Bajo | Solo datos simulados en localStorage. |

## Controles implementados

- Validación de inputs en el dominio (`src/domain/validation/`).
- Sin uso de `dangerouslySetInnerHTML`.
- Sin secretos en el código fuente.
- Permisos mínimos en GitHub Actions (`permissions: contents: read`).
- Dependabot configurado para actualizaciones semanales.

## Gestión de datos

No se recopilan ni procesan datos personales. Todos los datos son simulados y marcados con `isSimulated: true`.

## Gestión de dependencias

```bash
npm audit          # Auditoría de dependencias
npm audit fix      # Corrección automática
```

Dependabot revisa las dependencias semanalmente y abre PRs automáticas.
