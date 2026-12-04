# Producción de Cursos Virtuales — Proceso y Seguimiento

Aplicación web que digitaliza y automatiza el **proceso industrial de producción
y montaje de cursos virtuales** (plataforma Moodle), a partir de los datos reales
del documento de planeación. Funciona 100% en el navegador, sin servidor.

## Cómo usarla

Abre `index.html` en el navegador. Los datos del proceso ya vienen **precargados**;
no hay que importar nada. El avance se guarda solo en el navegador.

La app tiene 5 pestañas:

1. **Resumen** — KPIs (avance global, etapas completadas, entregas, horas de
   acompañamiento, duración), alertas automáticas y gráficos.
2. **Flujo del proceso** — las 8 etapas reales del proceso; mueve el control de cada
   etapa para registrar su avance. El flujo marca sola la etapa en curso y las
   completadas.
3. **Calculadora de esfuerzo** — define n.º de cursos, unidades y factor de recursos;
   calcula automáticamente las horas de contenido y de acompañamiento. Incluye la
   comparación **Escenario actual vs. Escenario 1** (optimización) y la producción a escala.
4. **Entregas del asesor** — los 8 procesos de entrega con sus tiempos; marca los
   realizados y la app suma las horas (total 17,75 h).
5. **Catálogo de recursos** — tiempos de esfuerzo del asesor por tipo de recurso.

Botones: **Generar reporte** (ver, imprimir/PDF o descargar `.html`),
**Exportar Excel** (4 hojas: flujo, entregas, recursos, escenarios) y
**Reiniciar avance**.

## Qué automatiza

- **Flujo del proceso**: 8 etapas (Presentación → Unidades 1/2/3 → Adecuación HTML →
  Revisión → Implementación → Cierre) con avance y estado automáticos.
- **Cálculo de esfuerzo**: a partir de los tiempos reales por recurso (catálogo) y
  del acompañamiento del asesor (17,75 h/curso), escala por cursos y unidades.
- **Escenarios de optimización**: Experto temático 216 h / 27 días (actual) vs.
  120 h / 15 días (Escenario 1) → ahorro del 44 % y 12 días, calculado solo.
- **Seguimiento de entregas**: suma de minutos/horas de los 8 procesos (total 1065 min).
- **Alertas**: etapa en curso, etapas completadas, progreso de entregas y avisos de
  inconsistencia (p. ej. acompañamiento completo con contenido incompleto).
- **Reportes** imprimibles/descargables y **exportación a Excel**.

## Datos (editable en `datos.js`)

Todos los valores del proceso están en `datos.js`, extraídos del PDF:
parámetros del curso, escenarios por rol, etapas y actividades, catálogo de recursos
con minutos de esfuerzo, los 8 procesos de entrega y la producción a escala.
Si algún número cambia, edítalo ahí y la app se actualiza sola.

## Archivos

- `index.html` — estructura y pestañas.
- `styles.css` — estilos.
- `datos.js` — **datos reales del proceso** (fuente única de verdad).
- `app.js` — lógica: cálculos, flujo, alertas, reportes, exportación.
