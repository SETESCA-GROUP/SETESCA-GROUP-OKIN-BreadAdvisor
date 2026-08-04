# GitHub Copilot Instructions — OKIN BreadAdvisor

## Contexto

OKIN BreadAdvisor es un prototipo formativo. Todos los datos son simulados.

## Reglas para Copilot

- No uses `any` en TypeScript.
- No accedas a `localStorage` directamente desde React. Usa los repositorios.
- No introduzcas datos reales de OKIN.
- No conectes servicios externos.
- Mantén `isSimulated: true` en todos los datos.
- Ejecuta `npm test` antes de sugerir cambios al dominio.

## Rama de trabajo para Copilot

`feature/copilot-product-comparator`

## Tarea principal

Mejorar el comparador de productos (`src/features/product-comparison/ComparatorPage.tsx`):
- Añadir ordenación de columnas.
- Añadir filtros por familia de producto.
- Mejorar la accesibilidad de la tabla.

## Stack

React 19 + TypeScript strict + Vite + CSS Modules + React Router v7
