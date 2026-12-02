# SpeedParadigm: gestor de proyectos

App de gestión de proyectos construida por un equipo de 3 agentes de IA (Codex).

**App en producción:** https://proyecto-speed-paradigm.vercel.app

**Usuario de prueba:** `[email demo]` · **Contraseña:** `[contraseña demo]`

## Funciones
- Registro, login y logout (Supabase Auth)
- Proyectos: crear, ver, editar y borrar
- Tareas por proyecto con estado, fecha límite y responsable
- Calendario mensual con las fechas límite
- Comentarios por proyecto y tablón compartido de notas

## Stack
Next.js (App Router) · TypeScript · Supabase (Auth + Postgres con RLS) · Vitest · Vercel

## El equipo de agentes
| Agente | Archivo | Rol |
|---|---|---|
| Orquestador | `AGENTS.md` | Reparte el trabajo y no programa |
| Develop | `agentes/develop.md` (+ `.codex/agents/develop.toml`) | Programa |
| Testing | `agentes/testing.md` (+ `.codex/agents/testing.toml`) | Revisa contra `DIRECTRICES.md` y devuelve fallos |

`DIRECTRICES.md` recoge las reglas que Develop debe cumplir. El flujo es: Develop implementa → Testing revisa → si hay fallos vuelven a Develop, hasta `RESULTADO: PASS` (máximo 5 rondas). Cada ronda queda en `docs/iteraciones.md`.

## Base de datos
El esquema, las políticas RLS y los permisos están en `supabase/schema.sql`.

## Ejecutarlo en local
1. `npm install`
2. Copia `.env.example` a `.env.local` y rellena `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
3. `npm run dev`
4. Tests: `npm test`

## Limitaciones conocidas
- Aún no se pueden invitar miembros a un proyecto, así que cada proyecto tiene un único miembro. Las políticas de la base de datos ya están preparadas para varios.
- Los tests automáticos no usan la base de datos real: dos fallos (URL de Supabase y permisos de las tablas) los encontré probando a mano. Están documentados en `docs/iteraciones.md`.