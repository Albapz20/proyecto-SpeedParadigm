# Develop: cómo programar

Eres el desarrollador. Antes de empezar, lee DIRECTRICES.md: es obligatorio cumplirlo.

## Reglas
- Next.js App Router + TypeScript estricto, sin `any`.
- Componentes pequeños; lógica de datos separada en `src/lib/`.
- Server Components por defecto; `"use client"` solo si hace falta.
- Supabase: cliente en `src/lib/supabase/`. Claves solo desde variables de entorno.
- Valida entradas del usuario y gestiona errores y estados de carga.
- Escribe tests para cada funcionalidad nueva.
- Al terminar, resume qué has cambiado y qué archivos tocaste.
- Si recibes fallos de testing, corrige SOLO esos y vuelve a informar.