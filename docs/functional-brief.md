# Brief funcional — OKIN BreadAdvisor

> Prototipo demostrativo. Datos simulados.

## Problema

Los comerciales y distribuidores de productos de panificación necesitan una herramienta que les ayude a recomendar el surtido inicial más adecuado para cada tipo de establecimiento, teniendo en cuenta sus características operativas, infraestructura y preferencias.

## Usuarios objetivo

- Comerciales de OKIN.
- Distribuidores del canal HORECA.
- Clientes HORECA (restaurantes, hoteles, cafeterías, catering, colectividades, retail).
- Responsables de producto.
- Equipos de innovación.

## Casos de uso principales

1. Configurar el perfil del establecimiento (wizard 7 pasos).
2. Obtener recomendaciones de productos con explicaciones.
3. Comparar hasta 3 productos en una tabla detallada.
4. Simular el consumo semanal de un producto.
5. Generar una solicitud comercial (información, muestra, asesoramiento, co-desarrollo).
6. Consultar métricas de actividad en el dashboard.

## Alcance del prototipo

- Wizard de configuración completo (7 pasos).
- Motor de recomendación con 12 productos simulados.
- Comparador de productos.
- Simulador de consumo.
- Solicitud comercial con historial.
- Dashboard con datos simulados.

## Fuera de alcance

- Backend real.
- Autenticación de usuarios.
- Integración con ERP, CRM o catálogo real.
- Precios reales.
- Datos de clientes reales.

## Supuestos

- Todos los datos son simulados.
- El prototipo se ejecuta en el navegador sin servidor.
- Los datos persisten en localStorage del navegador.

## Restricciones

- No usar información real de OKIN.
- No introducir datos personales.
- No conectar servicios externos.
- Todos los registros deben incluir `isSimulated: true`.
