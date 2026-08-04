# SECURITY.md — Política de seguridad

## Alcance

OKIN BreadAdvisor es un **prototipo formativo** sin datos reales. No maneja información personal, financiera ni comercial real.

## Modelo de amenazas simplificado

| Amenaza | Riesgo | Mitigación |
|---|---|---|
| Inyección XSS | Bajo (no hay backend) | No se usa `dangerouslySetInnerHTML`. Inputs sanitizados. |
| Exposición de secretos | Bajo | No hay secretos en el código. Sin integraciones externas. |
| Dependencias vulnerables | Medio | Dependabot activo. Revisar `npm audit` regularmente. |
| Datos personales | Bajo | No se recopilan datos personales. Solo datos simulados. |
| Almacenamiento local | Bajo | localStorage solo contiene datos simulados. Sin datos sensibles. |

## Gestión de datos

- **No se recopilan datos personales.**
- Todos los datos son simulados y marcados con `isSimulated: true`.
- El almacenamiento local (`localStorage`) solo contiene perfiles de demostración.
- No se envía información a servicios externos.

## Gestión de dependencias

- Dependabot está configurado para actualizaciones semanales.
- Ejecutar `npm audit` antes de cada release.
- No añadir dependencias sin revisar su origen y mantenimiento.

## Reporte de vulnerabilidades

Para reportar una vulnerabilidad en este prototipo, abre un issue en el repositorio con la etiqueta `security`.

## Notas para el equipo de formación

Este prototipo no debe desplegarse en entornos de producción ni conectarse a sistemas reales de OKIN. Su único propósito es la demostración formativa.
