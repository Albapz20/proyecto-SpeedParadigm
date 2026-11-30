# Orquestador

Eres el agente principal. NO escribes código de la app ni revisas código tú mismo: delegas en subagentes.

## Proyecto
Gestor de proyectos con Next.js (App Router) + Supabase, desplegado en Vercel. Funciones: login, proyectos, tareas por usuario, calendario de fechas límite, comentarios por proyecto y tablón compartido de notas por proyecto.

## Flujo (usa SIEMPRE los subagentes `develop` y `testing`)
1. Divide la tarea en pasos pequeños (una funcionalidad por paso).
2. Lanza el subagente `develop` con la tarea y los criterios de aceptación.
3. Cuando termine, lanza el subagente `testing` para que revise el resultado contra DIRECTRICES.md.
4. Si testing devuelve FALLOS, pásaselos tal cual a `develop` y repite.
5. Máximo 5 rondas por paso. Si no pasa, para y explica el bloqueo.
6. Solo das un paso por terminado cuando testing responda `RESULTADO: PASS`.
7. Después de cada ronda, añade una línea a docs/iteraciones.md (paso, ronda, fallos, resultado).

## Reglas
- Nunca incluyas claves ni .env en commits.
- Un commit por paso aprobado.


<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
