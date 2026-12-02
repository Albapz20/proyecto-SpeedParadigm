# Registro de iteraciones

- Paso 0 | Ronda 1 | Fallos: el cliente de navegador pasaba process.env entero; Next.js solo inserta NEXT_PUBLIC_* con acceso directo. | Resultado: FAIL
- Paso 0 | Ronda 2 | Fallos: ninguno. | Resultado: PASS
- Paso 1 | Ronda 1 | Fallos: ninguno. | Resultado: PASS
- Paso 2 | Ronda 1 | Fallos: falta estado de carga en la ruta de inicio que consulta projects. | Resultado: FAIL
- Paso 2 | Ronda 2 | Fallos: ninguno. | Resultado: PASS
- Paso 2 | Prueba manual | Fallos: crear y listar proyectos devolvían 403 (permission denied for table); faltaban los GRANT al rol authenticated y los tests no lo detectaban al no usar la base de datos real. | Resultado: corregido con SQL (ver supabase/schema.sql)
- Paso 3 | Ronda 1 | Fallos: la validación aceptaba fechas inexistentes (2025-02-31). | Resultado: FAIL
- Paso 3 | Ronda 2 | Fallos: ninguno. | Resultado: PASS
- Paso 3 | Ronda 3 | Fallos: ninguno; ajuste de estados visibles de carga, error y estado vacío. | Resultado: PASS
- Paso 3 | Prueba manual | Fallos: el selector de estado no mostraba el estado actual, el formulario de edición borraba el responsable y se mostraba el ID de usuario en vez de un nombre. | Resultado: corregido en una ronda adicional
- Paso 3 | Ronda 4 (corrección tras prueba manual) | Fallos: ninguno. | Resultado: PASS- Paso selector estado tarea | Ronda 1 | Fallos: ninguno. | Resultado: PASS
- Paso 4 Calendario | Ronda 1 | Fallos: el estado vacío solo aparece si no hay tareas en ningún mes; debe depender del mes visible. | Resultado: FAIL
- Paso 4 Calendario | Ronda 2 | Fallos: ninguno. | Resultado: PASS
- Paso 4 Calendario visual | Ronda 1 | Fallos: ninguno. | Resultado: PASS
- Paso 5 Comentarios y tablón | Ronda 1 | Fallos: el estado deshabilitado reduce el contraste del texto del botón por debajo de 4.5:1. | Resultado: FAIL
- Paso 5 Comentarios y tablón | Ronda 2 | Fallos: ninguno. | Resultado: PASS
