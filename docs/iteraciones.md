# Registro de iteraciones

- Paso 0 | Ronda 1 | Fallos: el cliente de navegador pasaba process.env entero; Next.js solo inserta NEXT_PUBLIC_* con acceso directo. | Resultado: FAIL
- Paso 0 | Ronda 2 | Fallos: ninguno. | Resultado: PASS
- Paso 1 | Ronda 1 | Fallos: ninguno. | Resultado: PASS- Paso 2 | Ronda 1 | Fallos: Falta estado de carga en la ruta de inicio que consulta projects | Resultado: FAIL (correcci�n solicitada)
- Paso 2 | Ronda 2 | Fallos: Ninguno | Resultado: PASS
- Paso 2 | Prueba manual | Fallos: crear y listar proyectos devolvían 403 (permission denied for table); faltaban los GRANT al rol authenticated y los tests no lo detectaban al no usar la base de datos real. | Resultado: corregido con SQL
