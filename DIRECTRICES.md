# Directrices (Develop debe cumplirlas)

1. `npm run lint`, `npx tsc --noEmit`, `npm test` y `npm run build` pasan sin errores.
2. Ninguna clave, token o contraseña en el código ni en el repo. Solo `process.env`.
3. `.env*.local` está en .gitignore y existe `.env.example`.
4. Sin `any` ni `@ts-ignore`.
5. Toda funcionalidad nueva tiene al menos un test.
6. Row Level Security activada en todas las tablas (projects, project_members, tasks, comments, board_notes). Solo los miembros de un proyecto pueden ver y editar sus datos.
7. Formularios con validación y mensajes de error visibles.
8. Estados de carga y de error en todas las vistas que consultan datos.
9. Accesibilidad básica: labels en inputs, alt en imágenes, botones con texto.
10. Sin `console.log` en el código final.
11. La clave `service_role` de Supabase nunca se usa en el cliente ni se escribe en el repo.
12. Todo texto tiene contraste suficiente sobre su fondo (mínimo 4.5:1) tanto en tema claro como oscuro
