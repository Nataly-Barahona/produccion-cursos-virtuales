/* =========================================================================
   App de Producción de Cursos Virtuales.
   Usa los datos reales de datos.js. Guarda el avance en localStorage.
   ========================================================================= */

const STORAGE_KEY = "produccion_cursos_v1";
const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);

/** Estado persistente: avance por etapa (0-100) y entregas marcadas. */
let estado = {
  avanceEtapas: {},   // id de etapa -> % avance
  entregasHechas: {}, // índice de proceso -> bool
};
let chartEtapas = null;
let chartEscenarios = null;

/* ----------------------------- Persistencia ---------------------------- */
function guardar() { localStorage.setItem(STORAGE_KEY, JSON.stringify(estado)); }
function cargar() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) estado = Object.assign(estado, JSON.parse(raw));
  } catch (e) { console.warn("Estado no cargado:", e); }
  // Inicializa etapas sin valor previo.
  for (const et of ETAPAS_PROCESO) {
    if (estado.avanceEtapas[et.id] == null) estado.avanceEtapas[et.id] = 0;
  }
}

/* ------------------------------ Cálculos ------------------------------- */

function avanceGlobal() {
  const vals = ETAPAS_PROCESO.map((e) => estado.avanceEtapas[e.id] || 0);
  return Math.round(vals.reduce((s, v) => s + v, 0) / vals.length);
}

function estadoEtapa(id) {
  const a = estado.avanceEtapas[id] || 0;
  if (a >= 100) return "completada";
  if (a > 0) return "activa";
  return "pendiente";
}

/** Primera etapa no completada = etapa "en curso" del flujo. */
function etapaEnCurso() {
  return ETAPAS_PROCESO.find((e) => (estado.avanceEtapas[e.id] || 0) < 100);
}

function minutosEntregasHechas() {
  return PROCESOS_ENTREGA.reduce((s, p, i) => s + (estado.entregasHechas[i] ? p.minutos : 0), 0);
}

/** Calcula esfuerzo estimado del asesor según cantidades (calculadora). */
function calcularEsfuerzo(cursos, unidades, factor) {
  // Suma de minutos del catálogo como base por unidad de contenido.
  const minutosPorUnidad = CATALOGO_RECURSOS.reduce((s, r) => s + r.minutosAsesor, 0);
  const minutosContenido = minutosPorUnidad * unidades * factor * cursos;
  const minutosAcompanamiento = TOTAL_MINUTOS_ASESOR * cursos;
  return {
    minutosContenido,
    minutosAcompanamiento,
    horasContenido: +(minutosContenido / 60).toFixed(2),
    horasAcompanamiento: +(minutosAcompanamiento / 60).toFixed(2),
    horasTotal: +((minutosContenido + minutosAcompanamiento) / 60).toFixed(2),
  };
}

/* ------------------------------ Alertas -------------------------------- */
function generarAlertas() {
  const alertas = [];
  const g = avanceGlobal();
  const enCurso = etapaEnCurso();

  if (enCurso) {
    alertas.push({ tipo: "info", icono: "▶️", texto: `Etapa en curso: <b>${enCurso.nombre}</b> (${estado.avanceEtapas[enCurso.id] || 0}%).` });
  } else {
    alertas.push({ tipo: "ok", icono: "✅", texto: "Todas las etapas del proceso están completadas." });
  }

  for (const et of ETAPAS_PROCESO) {
    const a = estado.avanceEtapas[et.id] || 0;
    if (a === 100) alertas.push({ tipo: "ok", icono: "✔️", texto: `<b>${et.nombre}</b> completada.` });
  }

  const entregas = PROCESOS_ENTREGA.filter((_, i) => estado.entregasHechas[i]).length;
  const minHechos = minutosEntregasHechas();
  alertas.push({
    tipo: entregas === PROCESOS_ENTREGA.length ? "ok" : "warn",
    icono: "📋",
    texto: `Entregas del asesor: <b>${entregas}/${PROCESOS_ENTREGA.length}</b> · ${(minHechos / 60).toFixed(2)} h de ${(TOTAL_MINUTOS_ASESOR / 60).toFixed(2)} h.`,
  });

  if (g < 100 && entregas === PROCESOS_ENTREGA.length) {
    alertas.push({ tipo: "warn", icono: "⚠️", texto: "Acompañamiento completo pero el contenido aún no está al 100%." });
  }
  return alertas;
}

/* ------------------------------- Render -------------------------------- */

function renderKPIs() {
  const g = avanceGlobal();
  const completadas = ETAPAS_PROCESO.filter((e) => estadoEtapa(e.id) === "completada").length;
  const entregas = PROCESOS_ENTREGA.filter((_, i) => estado.entregasHechas[i]).length;
  const minHechos = minutosEntregasHechas();

  const tarjetas = [
    { label: "Avance global", value: g + "%", barra: g },
    { label: "Etapas completadas", value: `${completadas}/${ETAPAS_PROCESO.length}` },
    { label: "Entregas asesor", value: `${entregas}/${PROCESOS_ENTREGA.length}` },
    { label: "Horas acompañamiento", value: (minHechos / 60).toFixed(2), sub: `de ${(TOTAL_MINUTOS_ASESOR / 60).toFixed(2)} h` },
    { label: "Duración del curso", value: PARAMETROS.duracionDias, sub: "días" },
  ];
  $("#kpiGrid").innerHTML = tarjetas.map((t) => `
    <div class="kpi">
      <div class="label">${t.label}</div>
      <div class="value">${t.value}</div>
      ${t.sub ? `<div class="sub">${t.sub}</div>` : ""}
      ${t.barra != null ? `<div class="bar"><span style="width:${t.barra}%"></span></div>` : ""}
    </div>`).join("");
}

function renderAlertas() {
  $("#alertsList").innerHTML = generarAlertas().map((a) =>
    `<li class="alert ${a.tipo}"><span>${a.icono}</span><span>${a.texto}</span></li>`).join("");
}

function colorEstado(e) {
  return { completada: "#22c55e", activa: "#3b82f6", pendiente: "#64748b" }[e];
}

function renderFlujo() {
  const enCurso = etapaEnCurso();
  $("#flow").innerHTML = ETAPAS_PROCESO.map((et, i) => {
    const a = estado.avanceEtapas[et.id] || 0;
    const est = estadoEtapa(et.id);
    const esActiva = enCurso && enCurso.id === et.id;
    const cls = est === "completada" ? "completada" : esActiva ? "activa" : "";
    return `
      <div class="flow-step ${cls}">
        <span class="step-num">${i + 1}</span>
        <div class="step-name">${et.nombre}</div>
        <div class="step-meta">${et.bloque} · ${et.items.length} ítems</div>
        <div class="step-bar"><span style="width:${a}%;background:${colorEstado(est)}"></span></div>
        <input type="range" min="0" max="100" step="5" value="${a}" data-etapa="${et.id}">
        <div class="step-pct">${a}%</div>
      </div>`;
  }).join("");

  $$('#flow input[type=range]').forEach((inp) => {
    inp.addEventListener("input", () => {
      estado.avanceEtapas[inp.dataset.etapa] = parseInt(inp.value, 10);
      guardar();
      render();
    });
  });
}

function renderEtapasDetalle() {
  $("#etapasDetalle").innerHTML = ETAPAS_PROCESO.map((et) => `
    <details class="etapa-det">
      <summary>${et.nombre} <span class="muted">(${et.bloque})</span></summary>
      <ul>${et.items.map((it) => `<li>${it}</li>`).join("")}</ul>
    </details>`).join("");
}

function renderCalculadora() {
  const cursos = Math.max(1, parseInt($("#calcCursos").value, 10) || 1);
  const unidades = Math.max(1, parseInt($("#calcUnidades").value, 10) || 1);
  const factor = Math.max(1, parseInt($("#calcFactor").value, 10) || 1);
  const r = calcularEsfuerzo(cursos, unidades, factor);
  $("#calcResultado").innerHTML = `
    <div class="rbox"><div class="l">Esfuerzo en contenido</div><div class="v">${r.horasContenido} h</div></div>
    <div class="rbox"><div class="l">Acompañamiento (asesor)</div><div class="v">${r.horasAcompanamiento} h</div></div>
    <div class="rbox"><div class="l">Total estimado</div><div class="v">${r.horasTotal} h</div></div>
    <div class="rbox"><div class="l">Días estimados (8 h/día)</div><div class="v">${Math.ceil(r.horasTotal / 8)}</div></div>`;
}

function renderEscenarios() {
  const exp = ESCENARIOS.filter((e) => e.rol === "Experto temático");
  $("#tablaEscenarios").innerHTML = `
    <thead><tr><th>Rol</th><th>Escenario</th><th>Horas</th><th>Días</th><th>Horas/día</th></tr></thead>
    <tbody>${ESCENARIOS.map((e) => `
      <tr><td>${e.rol}</td><td>${e.escenario}</td><td>${e.horas}</td>
      <td>${e.dias ?? "-"}</td><td>${e.horasDia ?? "-"}</td></tr>`).join("")}</tbody>`;

  if (exp.length >= 2) {
    const actual = exp.find((e) => e.escenario.includes("actual"));
    const opt = exp.find((e) => e.escenario.includes("1"));
    const ahorroH = actual.horas - opt.horas;
    const ahorroD = (actual.dias || 0) - (opt.dias || 0);
    const pct = Math.round((ahorroH / actual.horas) * 100);
    $("#ahorroTexto").innerHTML =
      `Optimización (Escenario 1): <b>-${ahorroH} h</b> (${pct}% menos) y <b>-${ahorroD} días</b> para el experto temático.`;
  }
}

function renderEscala() {
  $("#tablaEscala").innerHTML = `
    <thead><tr><th>Duración (días)</th><th>Cursos a cargo</th><th>Total horas (10 cursos)</th></tr></thead>
    <tbody>${PRODUCCION_ESCALA.map((p) =>
      `<tr><td>${p.duracionDias}</td><td>${p.cursosACargo}</td><td>${p.totalHoras10Cursos}</td></tr>`).join("")}</tbody>`;
}

function renderEntregas() {
  const total = TOTAL_MINUTOS_ASESOR;
  let acum = 0;
  const filas = PROCESOS_ENTREGA.map((p, i) => {
    const hecho = !!estado.entregasHechas[i];
    if (hecho) acum += p.minutos;
    return `<tr>
      <td><input type="checkbox" data-entrega="${i}" ${hecho ? "checked" : ""}></td>
      <td>${p.nombre}</td>
      <td>${p.minutos} min</td>
      <td>${(p.minutos / 60).toFixed(2)} h</td>
      <td><span class="badge ${hecho ? "hecho" : "pend"}">${hecho ? "Hecho" : "Pendiente"}</span></td>
    </tr>`;
  }).join("");
  $("#tablaEntregas").innerHTML = `
    <thead><tr><th></th><th>Proceso de entrega</th><th>Minutos</th><th>Horas</th><th>Estado</th></tr></thead>
    <tbody>${filas}</tbody>
    <tfoot><tr>
      <td></td><td><b>Total</b></td>
      <td><b>${total} min</b></td><td><b>${(total / 60).toFixed(2)} h</b></td>
      <td><b>${(acum / 60).toFixed(2)} h hechas</b></td>
    </tr></tfoot>`;

  $$('#tablaEntregas input[type=checkbox]').forEach((chk) => {
    chk.addEventListener("change", () => {
      estado.entregasHechas[chk.dataset.entrega] = chk.checked;
      guardar();
      render();
    });
  });
}

function renderRecursos() {
  const q = ($("#buscarRecurso").value || "").toLowerCase();
  const filas = CATALOGO_RECURSOS
    .filter((r) => r.recurso.toLowerCase().includes(q))
    .map((r) => `<tr>
      <td>${r.recurso}</td><td>${r.extension}</td>
      <td>${r.minutosAsesor} min</td>
      <td><span class="badge ${r.nivel}">${r.nivel}</span></td>
    </tr>`).join("");
  $("#tablaRecursos").innerHTML = `
    <thead><tr><th>Recurso</th><th>Extensión</th><th>Esfuerzo asesor</th><th>Dedicación</th></tr></thead>
    <tbody>${filas}</tbody>`;
}

function renderGraficos() {
  if (chartEtapas) chartEtapas.destroy();
  chartEtapas = new Chart($("#chartEtapas"), {
    type: "bar",
    data: {
      labels: ETAPAS_PROCESO.map((e) => e.nombre),
      datasets: [{ label: "Avance %", data: ETAPAS_PROCESO.map((e) => estado.avanceEtapas[e.id] || 0), backgroundColor: "#2563eb", borderRadius: 4 }],
    },
    options: { indexAxis: "y", scales: { x: { max: 100, ticks: { color: "#94a3b8" } }, y: { ticks: { color: "#94a3b8", font: { size: 10 } } } }, plugins: { legend: { display: false } } },
  });

  const exp = ESCENARIOS.filter((e) => e.rol === "Experto temático");
  if (chartEscenarios) chartEscenarios.destroy();
  chartEscenarios = new Chart($("#chartEscenarios"), {
    type: "bar",
    data: {
      labels: exp.map((e) => e.escenario),
      datasets: [{ label: "Horas", data: exp.map((e) => e.horas), backgroundColor: ["#ef4444", "#22c55e"], borderRadius: 4 }],
    },
    options: { scales: { y: { ticks: { color: "#94a3b8" } }, x: { ticks: { color: "#94a3b8" } } }, plugins: { legend: { display: false } } },
  });
}

function render() {
  renderKPIs();
  renderAlertas();
  renderFlujo();
  renderEtapasDetalle();
  renderCalculadora();
  renderEscenarios();
  renderEscala();
  renderEntregas();
  renderRecursos();
  renderGraficos();
}

/* ------------------------------ Reporte -------------------------------- */
function generarReporte() {
  const g = avanceGlobal();
  const fecha = new Date().toLocaleString("es-CO");
  const entregas = PROCESOS_ENTREGA.filter((_, i) => estado.entregasHechas[i]).length;
  const minHechos = minutosEntregasHechas();
  const alertas = generarAlertas();

  const filasEtapas = ETAPAS_PROCESO.map((e) =>
    `<tr><td>${e.nombre}</td><td>${e.bloque}</td><td>${estado.avanceEtapas[e.id] || 0}%</td></tr>`).join("");
  const filasEntregas = PROCESOS_ENTREGA.map((p, i) =>
    `<tr><td>${p.nombre}</td><td>${p.minutos} min</td><td>${estado.entregasHechas[i] ? "Hecho" : "Pendiente"}</td></tr>`).join("");
  const listaAlertas = alertas.map((a) => `<li>${a.icono} ${a.texto}</li>`).join("");

  return `
    <p><em>Generado automáticamente el ${fecha}.</em></p>
    <div class="report-kpis">
      <div class="rk"><div class="l">Avance global</div><div class="v">${g}%</div></div>
      <div class="rk"><div class="l">Entregas asesor</div><div class="v">${entregas}/${PROCESOS_ENTREGA.length}</div></div>
      <div class="rk"><div class="l">Horas acompañamiento</div><div class="v">${(minHechos / 60).toFixed(2)} h</div></div>
      <div class="rk"><div class="l">Duración</div><div class="v">${PARAMETROS.duracionDias} días</div></div>
    </div>
    <h3>Avance por etapa</h3>
    <table><thead><tr><th>Etapa</th><th>Bloque</th><th>Avance</th></tr></thead><tbody>${filasEtapas}</tbody></table>
    <h3>Entregas del asesor</h3>
    <table><thead><tr><th>Proceso</th><th>Tiempo</th><th>Estado</th></tr></thead><tbody>${filasEntregas}</tbody></table>
    <h3>Alertas</h3>
    <ul>${listaAlertas}</ul>`;
}

function descargarReporte() {
  const doc = `<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"><title>Reporte producción de curso</title>
    <style>body{font-family:system-ui,Arial,sans-serif;max-width:880px;margin:24px auto;padding:0 16px;color:#111}
    h1{font-size:1.4rem}h3{margin-top:22px}table{width:100%;border-collapse:collapse;font-size:.9rem}
    th,td{border:1px solid #ccc;padding:6px 8px;text-align:left}
    .report-kpis{display:flex;flex-wrap:wrap;gap:10px}.report-kpis .rk{background:#f1f5f9;border-radius:8px;padding:10px 14px;min-width:120px}
    .report-kpis .l{color:#555;font-size:.75rem}.report-kpis .v{font-size:1.3rem;font-weight:700}ul{line-height:1.6}</style></head>
    <body><h1>Reporte — Producción de curso virtual</h1>${generarReporte()}</body></html>`;
  const blob = new Blob([doc], { type: "text/html" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "reporte_produccion_" + new Date().toISOString().slice(0, 10) + ".html";
  a.click();
  URL.revokeObjectURL(url);
}

/* ------------------------------ Exportar ------------------------------- */
function exportarExcel() {
  const wb = XLSX.utils.book_new();

  const hojaEtapas = XLSX.utils.json_to_sheet(ETAPAS_PROCESO.map((e) => ({
    Etapa: e.nombre, Bloque: e.bloque, "Avance %": estado.avanceEtapas[e.id] || 0, "N.º ítems": e.items.length,
  })));
  XLSX.utils.book_append_sheet(wb, hojaEtapas, "Flujo");

  const hojaEntregas = XLSX.utils.json_to_sheet(PROCESOS_ENTREGA.map((p, i) => ({
    Proceso: p.nombre, Minutos: p.minutos, Horas: +(p.minutos / 60).toFixed(2), Estado: estado.entregasHechas[i] ? "Hecho" : "Pendiente",
  })));
  XLSX.utils.book_append_sheet(wb, hojaEntregas, "Entregas");

  const hojaRecursos = XLSX.utils.json_to_sheet(CATALOGO_RECURSOS.map((r) => ({
    Recurso: r.recurso, Extensión: r.extension, "Minutos asesor": r.minutosAsesor, Dedicación: r.nivel,
  })));
  XLSX.utils.book_append_sheet(wb, hojaRecursos, "Recursos");

  const hojaEsc = XLSX.utils.json_to_sheet(ESCENARIOS.map((e) => ({
    Rol: e.rol, Escenario: e.escenario, Horas: e.horas, Días: e.dias ?? "", "Horas/día": e.horasDia ?? "",
  })));
  XLSX.utils.book_append_sheet(wb, hojaEsc, "Escenarios");

  XLSX.writeFile(wb, "produccion_curso_seguimiento.xlsx");
}

/* ------------------------------- Eventos ------------------------------- */
function initEventos() {
  // Pestañas.
  $$(".tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      $$(".tab").forEach((t) => t.classList.remove("activa"));
      $$(".panel").forEach((p) => p.classList.remove("activa"));
      tab.classList.add("activa");
      $("#panel-" + tab.dataset.tab).classList.add("activa");
    });
  });

  ["calcCursos", "calcUnidades", "calcFactor"].forEach((id) =>
    $("#" + id).addEventListener("input", renderCalculadora));
  $("#buscarRecurso").addEventListener("input", renderRecursos);

  $("#btnExportar").addEventListener("click", exportarExcel);
  $("#btnReporte").addEventListener("click", () => {
    $("#reporteBody").innerHTML = generarReporte();
    $("#reporteModal").hidden = false;
  });
  $("#btnCerrarReporte").addEventListener("click", () => { $("#reporteModal").hidden = true; });
  $("#reporteModal").addEventListener("click", (e) => { if (e.target.id === "reporteModal") $("#reporteModal").hidden = true; });
  $("#btnImprimir").addEventListener("click", () => window.print());
  $("#btnDescargarReporte").addEventListener("click", descargarReporte);

  $("#btnReiniciar").addEventListener("click", () => {
    if (confirm("¿Reiniciar todo el avance y las entregas?")) {
      estado = { avanceEtapas: {}, entregasHechas: {} };
      for (const et of ETAPAS_PROCESO) estado.avanceEtapas[et.id] = 0;
      guardar();
      render();
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  cargar();
  initEventos();
  render();
});
