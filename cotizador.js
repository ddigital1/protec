document.addEventListener("DOMContentLoaded", () => {
  const WA_PHONE = "524445760050";
  const WA_BASE = "https://wa.me/";
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const PRICING_TABLE = {
    iguala: {
      pyme: {
        legal: {
          min: 18500,
          max: 24000,
          marketMin: 25000,
          marketMax: 35000,
          label: "Iguala Mensual · Soporte Legal (PyME Industrial)",
          items: [
            "Consultoría laboral preventiva ilimitada y atención a RH",
            "Revisión y blindaje de contratos de proveedores y REPSE",
            "2 visitas presenciales al mes en Parque Logistik / SLP",
            "Atención urgente en sitio (< 60 min) ante inspecciones STPS"
          ]
        },
        pc: {
          min: 7500,
          max: 11500,
          marketMin: 10000,
          marketMax: 16000,
          label: "Iguala Mensual · Protección Civil y Brigadas (PyME)",
          items: [
            "Actualización continua del Programa Interno (PIPC) con registro CEPC",
            "Capacitación trimestral de brigadas con constancias oficiales DC-3",
            "Supervisión de bitácoras, extintores y señalética NOMs-STPS",
            "Acompañamiento técnico ante visitas de inspección PC"
          ]
        },
        ambos: {
          min: 22100,
          max: 30100,
          marketMin: 35000,
          marketMax: 51000,
          label: "Iguala Mensual Integral · Legal + Protección Civil (PyME)",
          items: [
            "Todo el alcance de Soporte Legal Corporativo y Laboral",
            "Todo el mantenimiento anual de Protección Civil y brigadas DC-3",
            "Dupla en sitio (< 60 min) ante inspecciones STPS o Protección Civil",
            "Tablero trimestral de cumplimiento cruzado para Gerencia y RH"
          ]
        }
      },
      grande: {
        legal: {
          min: 30000,
          max: 42000,
          marketMin: 40000,
          marketMax: 60000,
          label: "Iguala Mensual · Soporte Legal (Planta +100 colab.)",
          items: [
            "Auditoría mensual cruzada de expedientes REPSE (SAT/IMSS/INFONAVIT)",
            "Elaboración de actas administrativas con valor probatorio y RIT",
            "4 visitas presenciales al mes y mesa de trabajo con RH/Compras",
            "Intervención inmediata (< 60 min) en accidentes o inspecciones"
          ]
        },
        pc: {
          min: 12000,
          max: 18500,
          marketMin: 16000,
          marketMax: 24000,
          label: "Iguala Mensual · Protección Civil (Planta +100 colab.)",
          items: [
            "Gestión integral PIPC multianual y análisis de riesgos por proceso",
            "Programa anual de capacitación a brigadas industriales (DC-3 STPS)",
            "Coordinación de simulacros generales y atención a observaciones CEPC",
            "Alineación documental con Comisiones Mixtas y NOM-004 / NOM-005"
          ]
        },
        ambos: {
          min: 35700,
          max: 51400,
          marketMin: 56000,
          marketMax: 84000,
          label: "Iguala Mensual Integral · Legal + Protección Civil (Planta Grande)",
          items: [
            "Cobertura jurídica total + gestión integral de Protección Civil",
            "Defensa conjunta abogado + especialista PC ante inspecciones sorpresa",
            "Blindaje de contratistas en maniobras de alto riesgo dentro de nave",
            "Descuento preferencial del 15% integrado en una sola factura"
          ]
        }
      }
    },
    evento: {
      pyme: {
        legal: {
          min: 16000,
          max: 25000,
          marketMin: 22000,
          marketMax: 35000,
          label: "Por Evento / Paquete Cerrado · Legal (PyME)",
          items: [
            "Auditoría documental específica (REPSE, STPS o paquete de contratos)",
            "Entrega de dictamen ejecutivo de 1 página con Semáforo de Riesgos",
            "Protocolo de recepción de inspectores para caseta y RH",
            "Tarifa cerrada sin cobros sorpresa por hora"
          ]
        },
        pc: {
          min: 28000,
          max: 38000,
          marketMin: 35000,
          marketMax: 50000,
          label: "Por Proyecto Anual · Programa Interno PC (PyME)",
          items: [
            "Elaboración completa de PIPC con firma de corresponsabilidad CEPC SLP",
            "Análisis de riesgos de incendio y vulnerabilidad en nave",
            "Gestión de trámite hasta obtención de Visto Bueno oficial",
            "1 capacitación básica de brigadas con constancias DC-3"
          ]
        },
        ambos: {
          min: 37400,
          max: 53500,
          marketMin: 57000,
          marketMax: 85000,
          label: "Proyecto Integral · PIPC Anual + Blindaje Legal (PyME)",
          items: [
            "Programa Interno de Protección Civil completo con Visto Bueno CEPC",
            "Auditoría legal REPSE/STPS + actualización de Reglamento Interior",
            "Concordancia documental entre Comisiones Mixtas y Protección Civil",
            "Ahorro del 15% al contratar ambos proyectos en conjunto"
          ]
        }
      },
      grande: {
        legal: {
          min: 28000,
          max: 45000,
          marketMin: 38000,
          marketMax: 65000,
          label: "Por Evento / Auditoría Profunda · Legal (Planta Grande)",
          items: [
            "Auditoría exhaustiva de contratistas REPSE y cumplimiento STPS",
            "Reingeniería de contratos de servicios especializados y deslindes",
            "Atención jurídica específica ante procedimiento administrativo",
            "Plan de remediación en 3 pasos priorizados por nivel de multa"
          ]
        },
        pc: {
          min: 42000,
          max: 55000,
          marketMin: 55000,
          marketMax: 75000,
          label: "Por Proyecto Anual · PIPC Industrial (Planta +100 colab.)",
          items: [
            "PIPC integral para nave industrial de gran escala ante CEPC SLP",
            "Estudios de grado de riesgo de incendio (NOM-002-STPS) y planos",
            "Formación de brigadas multifuncionales con registro STPS (DC-3)",
            "Coordinación y evaluación oficial de simulacro de evacuación"
          ]
        },
        ambos: {
          min: 59500,
          max: 85000,
          marketMin: 93000,
          marketMax: 140000,
          label: "Proyecto Llave en Mano · PIPC + Blindaje Legal (Planta Grande)",
          items: [
            "PIPC autorizado ante CEPC + Auditoría integral STPS/REPSE",
            "Simulacro conjunto de inspección autoridad en piso incluido",
            "Blindaje legal de actas, permisos de trabajo peligroso y brigadas",
            "Ahorro del 15% sobre honorarios individuales"
          ]
        }
      }
    }
  };

  const state = {
    service: "ambos",
    mode: "iguala",
    scale: "pyme",
    extraSimulacro: false,
    extraClinica: false,
    extraLeySilla: false
  };

  const money = new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
    maximumFractionDigits: 0
  });

  const serviceOptions = Array.from(document.querySelectorAll(".service-option"));
  const modeBtns = Array.from(document.querySelectorAll(".mode-btn"));
  const scaleBtns = Array.from(document.querySelectorAll(".scale-btn"));
  const extraSimulacroEl = document.getElementById("extraSimulacro");
  const extraClinicaEl = document.getElementById("extraClinica");
  const extraLeySillaEl = document.getElementById("extraLeySilla");

  const summaryModeTag = document.getElementById("summaryModeTag");
  const discountBadge = document.getElementById("discountBadge");
  const priceRangeDisplay = document.getElementById("priceRangeDisplay");
  const marketRefDisplay = document.getElementById("marketRefDisplay");
  const includedList = document.getElementById("includedList");

  const quoteEmpresaEl = document.getElementById("quoteEmpresa");
  const quoteSolicitanteEl = document.getElementById("quoteSolicitante");
  const downloadQuotePdfBtn = document.getElementById("downloadQuotePdfBtn");
  const sendQuoteWaBtn = document.getElementById("sendQuoteWaBtn");
  const quoteFolioBar = document.getElementById("quoteFolioBar");
  const quoteFolioBadge = document.getElementById("quoteFolioBadge");
  const quotePdfStatus = document.getElementById("quotePdfStatus");

  let currentFolio = "";

  function getOrCreateQuoteFolio() {
    if (!currentFolio) {
      const now = new Date();
      const yyyy = String(now.getFullYear());
      const mm = String(now.getMonth() + 1).padStart(2, "0");
      const dd = String(now.getDate()).padStart(2, "0");
      const rand = Math.floor(1000 + Math.random() * 9000);
      currentFolio = "COT-" + yyyy + mm + dd + "-" + rand;
    }
    return currentFolio;
  }

  // Precio: las cifras "ruedan" hasta el nuevo valor (directo si hay movimiento reducido)
  let currentRangeText = "";
  let shownMin = 0, shownMax = 0, priceRaf = 0;
  function paintPrice(a, b, suffix) {
    priceRangeDisplay.innerHTML =
      money.format(Math.round(a)) + " – " + money.format(Math.round(b)) + " <small>MXN " + suffix + "</small>";
  }
  function renderPrice(minTotal, maxTotal, suffix) {
    if (!priceRangeDisplay) return;
    cancelAnimationFrame(priceRaf);
    if (prefersReduced || (shownMin === 0 && shownMax === 0)) {
      shownMin = minTotal; shownMax = maxTotal;
      paintPrice(minTotal, maxTotal, suffix);
      return;
    }
    const fromMin = shownMin, fromMax = shownMax, t0 = performance.now(), DUR = 550;
    const step = (now) => {
      const p = Math.min(1, (now - t0) / DUR);
      const e = 1 - Math.pow(1 - p, 3);
      shownMin = fromMin + (minTotal - fromMin) * e;
      shownMax = fromMax + (maxTotal - fromMax) * e;
      paintPrice(shownMin, shownMax, suffix);
      if (p < 1) priceRaf = requestAnimationFrame(step);
    };
    priceRaf = requestAnimationFrame(step);
  }

  function renderQuote() {
    const plan = PRICING_TABLE[state.mode][state.scale][state.service];
    let minTotal = plan.min;
    let maxTotal = plan.max;
    let marketMin = plan.marketMin;
    let marketMax = plan.marketMax;

    const extras = [];
    if (state.extraSimulacro) {
      minTotal += 6500;
      maxTotal += 6500;
      marketMin += 9000;
      marketMax += 9000;
      extras.push("Simulacro de inspección sorpresa en piso (2 horas)");
    }
    if (state.extraClinica) {
      minTotal += 4500;
      maxTotal += 4500;
      marketMin += 7000;
      marketMax += 7000;
      extras.push("Clínica de Salud Jurídica mensual para colaboradores");
    }
    if (state.extraLeySilla) {
      minTotal += 11900;
      maxTotal += 11900;
      marketMin += 16500;
      marketMax += 16500;
      extras.push("Implementación Ley Silla (Dictamen PC rutas, Anexo Único, RIT y NOM-030)");
    }

    const suffix = state.mode === "iguala" ? "/ mes" : "proyecto";
    if (summaryModeTag) {
      summaryModeTag.textContent =
        state.mode === "iguala" ? "IGUALA MENSUAL ESTIMADA" : "PAGO POR EVENTO / PROYECTO";
    }
    if (discountBadge) {
      discountBadge.hidden = state.service !== "ambos";
    }
    currentRangeText = money.format(minTotal) + " - " + money.format(maxTotal) + " MXN " + suffix;
    renderPrice(minTotal, maxTotal, suffix);
    if (marketRefDisplay) {
      marketRefDisplay.innerHTML =
        "Referencia mercado alto SLP: <s>" + money.format(marketMin) + " – " + money.format(marketMax) + " MXN</s>";
    }
    if (includedList) {
      const allItems = [...plan.items, ...extras];
      includedList.innerHTML = allItems.map((item) => "<li>" + item + "</li>").join("");
    }
  }

serviceOptions.forEach((opt) => {
opt.addEventListener("click", () => {
serviceOptions.forEach((o) => o.classList.remove("is-selected"));
opt.classList.add("is-selected");
const radio = opt.querySelector("input[type='radio']");
if (radio) radio.checked = true;
state.service = opt.dataset.service;
renderQuote();
});
});
modeBtns.forEach((btn) => {
btn.addEventListener("click", () => {
modeBtns.forEach((b) => b.classList.remove("is-active"));
btn.classList.add("is-active");
state.mode = btn.dataset.mode;
renderQuote();
});
});
scaleBtns.forEach((btn) => {
btn.addEventListener("click", () => {
scaleBtns.forEach((b) => b.classList.remove("is-active"));
btn.classList.add("is-active");
state.scale = btn.dataset.scale;
renderQuote();
});
});
if (extraSimulacroEl) {
extraSimulacroEl.addEventListener("change", (e) => {
state.extraSimulacro = e.target.checked;
renderQuote();
});
}
if (extraClinicaEl) {
extraClinicaEl.addEventListener("change", (e) => {
state.extraClinica = e.target.checked;
renderQuote();
});
}
if (extraLeySillaEl) {
extraLeySillaEl.addEventListener("change", (e) => {
state.extraLeySilla = e.target.checked;
renderQuote();
});
}
// ---------- Generación de PDF con Logo, Membrete, Folio y QR ----------
function loadLogoJpegBytes(src) {
return new Promise((resolve) => {
const img = new Image();
img.crossOrigin = "anonymous";
img.onload = () => {
try {
const canvas = document.createElement("canvas");
const size = 140;
canvas.width = size;
canvas.height = size;
const ctx = canvas.getContext("2d");
ctx.fillStyle = "#0b2545";
ctx.fillRect(0, 0, size, size);
ctx.drawImage(img, 0, 0, size, size);
const dataUrl = canvas.toDataURL("image/jpeg", 0.92);
const bin = atob(dataUrl.split(",")[1]);
const bytes = new Uint8Array(bin.length);
for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
resolve({ bytes, w: size, h: size });
} catch {
resolve(null);
}
};
img.onerror = () => resolve(null);
img.src = src;
});
}
function pdfEscText(str) {
const map = { "–": "-", "—": "-", "·": "-", "•": "-" };
let out = "";
for (const ch of String(str)) {
const mapped = map[ch] || ch;
const code = mapped.charCodeAt(0);
const safe = (code >= 32 && code <= 126) || (code >= 160 && code <= 255) ? mapped : "?";
out += safe === "(" || safe === ")" || safe === "\\" ? "\\" + safe : safe;
}
return out;
}
function wrapLines(text, maxChars) {
const words = String(text).split(/\s+/);
const lines = [];
let current = "";
words.forEach((w) => {
const test = current ? current + " " + w : w;
if (test.length <= maxChars) {
current = test;
} else {
if (current) lines.push(current);
current = w;
}
});
if (current) lines.push(current);
return lines;
}
function getQuoteQrMatrix(text) {
if (typeof qrcode !== "function") return null;
try {
const qr = qrcode(0, "M");
qr.addData(text);
qr.make();
const n = qr.getModuleCount();
const matrix = [];
for (let r = 0; r < n; r++) {
const row = [];
for (let c = 0; c < n; c++) row.push(qr.isDark(r, c));
matrix.push(row);
}
return matrix;
} catch {
return null;
}
}
function latin1(str) {
  const out = new Uint8Array(str.length);
  for (let i = 0; i < str.length; i++) out[i] = str.charCodeAt(i) & 255;
  return out;
}
async function generateCotizacionPdf(data) {
const logo = await loadLogoJpegBytes("assets/logo-leon.png");
const qrMsg = "Hola, reviso la cotización preliminar con folio " + data.folio + " para " + data.empresa + ".";
const waQrText = WA_BASE + WA_PHONE + "?text=" + encodeURIComponent(qrMsg);
const qrMatrix = getQuoteQrMatrix(waQrText);
const W = 612, H = 792, M = 46;
const ops = [];
const rect = (x, y, w, h, r, g, b) =>
ops.push(r + " " + g + " " + b + " rg " + x.toFixed(1) + " " + y.toFixed(1) + " " + w.toFixed(1) + " " + h.toFixed(1) + " re f");
const txt = (x, y, str, font, size, r, g, b) =>
ops.push("BT " + r + " " + g + " " + b + " rg /" + font + " " + size + " Tf " + x.toFixed(1) + " " + y.toFixed(1) + " Td (" + pdfEscText(str) + ") Tj ET");
// 1. Membrete superior Navy + Franja Amarilla
rect(0, H - 102, W, 102, 0.043, 0.145, 0.271);
rect(0, H - 108, W, 6, 0.961, 0.718, 0.0);
let titleX = M;
if (logo) {
ops.push("q 64 0 0 64 " + M + " " + (H - 83) + " cm /Im1 Do Q");
titleX = M + 78;
} else {
// Respaldo si el logo no se puede leer (p. ej. página abierta con doble clic como archivo local)
rect(M, H - 83, 64, 64, 0.961, 0.718, 0.0);
txt(M + 32 - 15.5, H - 59, "AD", "F2", 24, 0.043, 0.145, 0.271);
titleX = M + 78;
}
txt(titleX, H - 44, "ABOGADOS EN DIRECTO & PROTECCIÓN CIVIL", "F2", 16, 1, 1, 1);
txt(titleX, H - 62, "Firmas Asociadas Soluciones Jurídicas · Corredor Industrial SLP / Logistik", "F1", 9.5, 0.85, 0.89, 0.95);
txt(titleX, H - 77, "Tel / WhatsApp: 444 576 0050  |  Correo: buhojuridico@outlook.es", "F1", 9, 0.961, 0.718, 0.0);
// 2. Caja de Folio y Fecha
let y = H - 130;
rect(M, y - 34, W - 2 * M, 44, 0.94, 0.95, 0.97);
rect(M, y - 34, 5, 44, 0.961, 0.718, 0.0);
txt(M + 14, y - 6, "COTIZACIÓN PRELIMINAR DE SERVICIOS · FOLIO:", "F2", 8.5, 0.35, 0.4, 0.46);
txt(M + 14, y - 25, data.folio, "F3", 16, 0.043, 0.145, 0.271);
const fechaStr = "Emisión: " + data.fechaEmision + "  |  Vigencia: 15 días naturales";
txt(W - M - 215, y - 22, fechaStr, "F1", 8.5, 0.35, 0.4, 0.46);
// 3. Datos del Solicitante
y -= 58;
txt(M, y, "DATOS DEL SOLICITANTE", "F2", 11, 0.043, 0.145, 0.271);
rect(M, y - 5, W - 2 * M, 1.2, 0.961, 0.718, 0.0);
y -= 21;
txt(M, y, "Empresa / Planta:", "F2", 9.5, 0.35, 0.4, 0.46);
txt(M + 135, y, data.empresa, "F2", 10, 0.08, 0.1, 0.14);
y -= 16;
txt(M, y, "Solicitado por:", "F2", 9.5, 0.35, 0.4, 0.46);
txt(M + 135, y, data.solicitante, "F1", 10, 0.08, 0.1, 0.14);
y -= 16;
txt(M, y, "Cobertura operativa:", "F2", 9.5, 0.35, 0.4, 0.46);
txt(M + 135, y, "Parque Industrial Logistik (Villa de Reyes) y Zona Industrial SLP", "F1", 10, 0.08, 0.1, 0.14);
// 4. Propuesta Económica Estimada
y -= 28;
txt(M, y, "CONFIGURACIÓN Y ESTIMADO ECONÓMICO", "F2", 11, 0.043, 0.145, 0.271);
rect(M, y - 5, W - 2 * M, 1.2, 0.961, 0.718, 0.0);
y -= 22;
txt(M, y, "Esquema seleccionado:", "F2", 9.5, 0.35, 0.4, 0.46);
txt(M + 135, y, data.esquema, "F2", 10, 0.043, 0.145, 0.271);
y -= 18;
rect(M, y - 34, W - 2 * M, 42, 0.043, 0.145, 0.271);
txt(M + 14, y - 9, "INVERSIÓN ESTIMADA (ANTES DE IVA):", "F2", 8.5, 0.85, 0.89, 0.95);
txt(M + 14, y - 26, data.rangoPrecio, "F2", 14.5, 0.961, 0.718, 0.0);
if (data.descuentoAplicado) {
txt(W - M - 165, y - 23, "INCLUYE 15% DTO. DUPLA", "F2", 9, 0.55, 0.95, 0.65);
}
y -= 52;
// 5. Alcance Técnico y Jurídico Incluido
txt(M, y, "ALCANCE PRELIMINAR INCLUIDO", "F2", 11, 0.043, 0.145, 0.271);
rect(M, y - 5, W - 2 * M, 1.2, 0.961, 0.718, 0.0);
y -= 18;
data.alcances.forEach((item) => {
const wrapped = wrapLines(item, 84);
wrapped.forEach((line, idx) => {
if (idx === 0) rect(M + 2, y + 1, 6, 6, 0.961, 0.718, 0.0);
txt(M + 15, y, line, "F1", 9.2, 0.12, 0.15, 0.2);
y -= 13;
});
y -= 2;
});
// 6. Bloque de Validación + Código QR Vectorial
y -= 8;
const qrBoxH = 92;
rect(M, y - qrBoxH + 10, W - 2 * M, qrBoxH, 0.94, 0.95, 0.97);
txt(M + 12, y - 5, "SIGUIENTE PASO Y VALIDACIÓN EN SITIO", "F2", 9.5, 0.043, 0.145, 0.271);
const stepNotes = [
"1. Este documento es un estimado previo para análisis interno de Compras / RH / EHS.",
"2. Agende su Diagnóstico Preventivo de 60 min (sin costo) para afinar m², riesgo y plantilla.",
"3. No incluye pagos de derechos oficiales, dictámenes DRO/UVIE, equipo ni litigios."
];
let sy = y - 20;
stepNotes.forEach((sn) => {
wrapLines(sn, qrMatrix ? 66 : 86).forEach((ln) => {
txt(M + 12, sy, ln, "F1", 8.2, 0.25, 0.3, 0.36);
sy -= 11.5;
});
});
if (qrMatrix) {
const n = qrMatrix.length;
const qrSize = 68;
const cell = qrSize / (n + 4);
const qx = W - M - qrSize - 14;
const qy = y - qrBoxH + 22;
rect(qx, qy, qrSize, qrSize, 1, 1, 1);
ops.push("0.043 0.145 0.271 rg");
for (let r = 0; r < n; r++) {
for (let c = 0; c < n; c++) {
if (qrMatrix[r][c]) {
const rx = (qx + (c + 2) * cell).toFixed(2);
const ry = (qy + qrSize - (r + 3) * cell).toFixed(2);
const cw = (cell + 0.15).toFixed(2);
ops.push(rx + " " + ry + " " + cw + " " + cw + " re f");
}
}
}
txt(qx - 4, qy - 9, "Escanea para validar folio", "F2", 7.2, 0.043, 0.145, 0.271);
}
// Pie de página
rect(M, 42, W - 2 * M, 0.8, 0.8, 0.83, 0.88);
txt(M, 29, "Folio: " + data.folio + "  ·  Oficina: Tatanacho 738, Fracc. Tangamanga, San Luis Potosí, S.L.P.", "F1", 8, 0.4, 0.45, 0.5);
// Ensamble binario del PDF 1.4
const stream = ops.join("\n");
const objs = [];
const add = (s) => { objs.push(s); return objs.length; };
add("<< /Type /Catalog /Pages 2 0 R >>");
add("<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
const xObjRes = logo ? "/XObject << /Im1 7 0 R >>" : "";
add("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 " + W + " " + H + "] /Resources << /Font << /F1 4 0 R /F2 5 0 R /F3 6 0 R >> " + xObjRes + " >> /Contents " + (logo ? 8 : 7) + " 0 R >>");
add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>");
add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>");
add("<< /Type /Font /Subtype /Type1 /BaseFont /Courier-Bold /Encoding /WinAnsiEncoding >>");
let binaryParts = [];
let pdfHeader = "%PDF-1.4\n";
const offsets = [];
let currentLen = pdfHeader.length;
binaryParts.push(latin1(pdfHeader));
const pushStringObj = (index, content) => {
offsets.push(currentLen);
const chunk = index + " 0 obj\n" + content + "\nendobj\n";
const encoded = latin1(chunk);
binaryParts.push(encoded);
currentLen += encoded.length;
};
objs.forEach((o, idx) => pushStringObj(idx + 1, o));
if (logo) {
offsets.push(currentLen);
const imgHead = "7 0 obj\n<< /Type /XObject /Subtype /Image /Width " + logo.w + " /Height " + logo.h + " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length " + logo.bytes.length + " >>\nstream\n";
const imgFoot = "\nendstream\nendobj\n";
const hBytes = latin1(imgHead);
const fBytes = latin1(imgFoot);
binaryParts.push(hBytes, logo.bytes, fBytes);
currentLen += hBytes.length + logo.bytes.length + fBytes.length;
}
const contentIdx = logo ? 8 : 7;
pushStringObj(contentIdx, "<< /Length " + stream.length + " >>\nstream\n" + stream + "\nendstream");
const xrefPos = currentLen;
let xref = "xref\n0 " + (contentIdx + 1) + "\n0000000000 65535 f \n";
offsets.forEach((off) => {
xref += String(off).padStart(10, "0") + " 00000 n \n";
});
xref += "trailer\n<< /Size " + (contentIdx + 1) + " /Root 1 0 R >>\nstartxref\n" + xrefPos + "\n%%EOF";
binaryParts.push(latin1(xref));
return new Blob(binaryParts, { type: "application/pdf" });
}
function validateAndGetQuoteData() {
const empresa = quoteEmpresaEl ? quoteEmpresaEl.value.trim() : "";
const solicitante = quoteSolicitanteEl ? quoteSolicitanteEl.value.trim() : "";
if (!empresa || !solicitante) {
alert("Por favor ingresa el nombre de la Empresa/Planta y tu Nombre y Cargo para personalizar el membrete y folio de la cotización.");
if (!empresa && quoteEmpresaEl) quoteEmpresaEl.focus();
else if (quoteSolicitanteEl) quoteSolicitanteEl.focus();
return null;
}
const plan = PRICING_TABLE[state.mode][state.scale][state.service];
const folio = getOrCreateQuoteFolio();
const now = new Date();
const fechaEmision =
String(now.getDate()).padStart(2, "0") + "/" +
String(now.getMonth() + 1).padStart(2, "0") + "/" +
now.getFullYear();
const alcances = [...plan.items];
if (state.extraSimulacro) alcances.push("Adicional: Simulacro de inspección sorpresa en piso (2 horas)");
if (state.extraClinica) alcances.push("Adicional: Clínica de Salud Jurídica mensual para colaboradores");
if (state.extraLeySilla) alcances.push("Adicional: Implementación Ley Silla (Dictamen PC rutas, Anexo Único, RIT y NOM-030)");
if (quoteFolioBar && quoteFolioBadge) {
quoteFolioBar.hidden = false;
quoteFolioBadge.textContent = "FOLIO: " + folio;
}
return {
folio,
fechaEmision,
empresa,
solicitante,
esquema: plan.label,
rangoPrecio: currentRangeText,
descuentoAplicado: state.service === "ambos",
alcances
};
}
// Botón 1: Descargar PDF
if (downloadQuotePdfBtn) {
downloadQuotePdfBtn.addEventListener("click", async () => {
const data = validateAndGetQuoteData();
if (!data) return;
const originalTxt = downloadQuotePdfBtn.textContent;
downloadQuotePdfBtn.textContent = "Generando PDF con membrete...";
downloadQuotePdfBtn.disabled = true;
try {
const blob = await generateCotizacionPdf(data);
const url = URL.createObjectURL(blob);
const a = document.createElement("a");
a.href = url;
a.download = "Cotizacion-" + data.folio + "-" + data.empresa.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9]+/g, "_").slice(0, 20) + ".pdf";
document.body.appendChild(a);
a.click();
document.body.removeChild(a);
setTimeout(() => URL.revokeObjectURL(url), 10000);
if (quotePdfStatus) {
quotePdfStatus.textContent = "PDF descargado (" + data.folio + "). Listo para compartir con Compras/Dirección.";
}
} catch (err) {
console.error(err);
alert("Hubo un problema al generar el PDF. Intenta nuevamente.");
} finally {
downloadQuotePdfBtn.textContent = originalTxt;
downloadQuotePdfBtn.disabled = false;
}
});
}
// Botón 2: Enviar solicitud por WhatsApp
if (sendQuoteWaBtn) {
sendQuoteWaBtn.addEventListener("click", () => {
const data = validateAndGetQuoteData();
if (!data) return;
const extrasElegidos = [];
if (state.extraSimulacro) extrasElegidos.push("Simulacro 2h");
if (state.extraClinica) extrasElegidos.push("Clínica Salud Jurídica");
if (state.extraLeySilla) extrasElegidos.push("Implementación Ley Silla");
const msg = [
"SOLICITUD DE COTIZACIÓN PREVIA · ABOGADOS EN DIRECTO & PC",
"Folio: " + data.folio,
"Empresa / Planta: " + data.empresa,
"Solicitante: " + data.solicitante,
"Esquema: " + data.esquema,
extrasElegidos.length ? "Adicionales: " + extrasElegidos.join(", ") : "",
"Rango estimado: " + data.rangoPrecio + " (+ IVA)",
"",
"Generé mi cotización preliminar y me gustaría agendar el diagnóstico en planta para afinar el alcance."
].filter(Boolean).join("\n");
const waUrl = WA_BASE + WA_PHONE + "?text=" + encodeURIComponent(msg);
window.open(waUrl, "_blank", "noopener");
});
}
// Menú móvil
const menuToggle = document.getElementById("menuToggle");
const navMenu = document.getElementById("navMenu");
if (menuToggle && navMenu) {
menuToggle.addEventListener("click", () => {
const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
navMenu.classList.toggle("is-open", !isOpen);
menuToggle.setAttribute("aria-expanded", String(!isOpen));
});
}
// Fondo animado de cuadrícula con bolitas
function initGridBackgrounds() {
if (prefersReduced) return;
const CELL = 48;
const TRAIL_MS = 1900;
const SIGNAL = "245, 183, 0";
document.querySelectorAll("[data-bg='grid']").forEach((section) => {
const layer = document.createElement("div");
layer.className = "bgfx";
layer.setAttribute("aria-hidden", "true");
const lines = document.createElement("div");
lines.className = "bgfx-lines";
const canvas = document.createElement("canvas");
canvas.className = "bgfx-canvas";
layer.appendChild(lines);
layer.appendChild(canvas);
section.classList.add("has-bgfx");
section.insertBefore(layer, section.firstChild);
const ctx = canvas.getContext("2d");
if (!ctx) return;
const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
let w = 1, h = 1, maxX = 0, maxY = 0;
const balls = [
{ speed: 140, wait: 0 },
{ speed: 100, wait: 1200 }
].map((cfg) => ({ ...cfg, x: 0, y: 0, gx: 0, gy: 0, nx: 0, ny: 0, tx: 0, ty: 0, dir: null, trail: [] }));
function resize() {
const dpr = Math.min(2, window.devicePixelRatio || 1);
w = Math.max(1, section.clientWidth);
h = Math.max(1, section.clientHeight);
canvas.width = Math.round(w * dpr);
canvas.height = Math.round(h * dpr);
ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
maxX = Math.max(1, Math.floor((w - 1) / CELL));
maxY = Math.max(1, Math.floor((h - 1) / CELL));
balls.forEach((b) => {
b.gx = Math.floor(Math.random() * (maxX + 1));
b.gy = Math.floor(Math.random() * (maxY + 1));
b.x = b.gx * CELL + 0.5;
b.y = b.gy * CELL + 0.5;
b.trail = [];
pickNext(b);
});
}
function pickNext(b) {
const options = [];
dirs.forEach((d) => {
const nx = b.gx + d[0], ny = b.gy + d[1];
if (nx < 0 || ny < 0 || nx > maxX || ny > maxY) return;
if (b.dir && d[0] === -b.dir[0] && d[1] === -b.dir[1]) return;
options.push(d);
});
const d = options[Math.floor(Math.random() * options.length)] || (b.dir ? [-b.dir[0], -b.dir[1]] : dirs[0]);
b.dir = d;
b.nx = b.gx + d[0];
b.ny = b.gy + d[1];
b.tx = b.nx * CELL + 0.5;
b.ty = b.ny * CELL + 0.5;
}
resize();
let lastW = section.clientWidth;
window.addEventListener("resize", () => {
if (section.clientWidth === lastW) return;
lastW = section.clientWidth;
resize();
});
let onScreen = true;
if ("IntersectionObserver" in window) {
new IntersectionObserver((en) => { onScreen = en[0].isIntersecting; }).observe(section);
}
let last = performance.now();
const startTime = last;
function frame(now) {
const dt = Math.min(0.05, (now - last) / 1000);
last = now;
if (!onScreen) { requestAnimationFrame(frame); return; }
ctx.clearRect(0, 0, w, h);
ctx.lineWidth = 1.8;
balls.forEach((b) => {
if (b.wait > now - startTime) return;
let dist = b.speed * dt;
while (dist > 0) {
const dx = b.tx - b.x, dy = b.ty - b.y;
const rem = Math.abs(dx) + Math.abs(dy);
if (dist < rem) {
b.x += Math.sign(dx) * dist;
b.y += Math.sign(dy) * dist;
dist = 0;
} else {
b.x = b.tx; b.y = b.ty; dist -= rem;
b.trail.push({ x: b.x, y: b.y, t: now });
b.gx = b.nx; b.gy = b.ny;
pickNext(b);
}
}
b.trail.push({ x: b.x, y: b.y, t: now });
while (b.trail.length && now - b.trail[0].t > TRAIL_MS) b.trail.shift();
for (let i = 1; i < b.trail.length; i++) {
const alpha = Math.max(0, 1 - (now - b.trail[i].t) / TRAIL_MS) * 0.85;
ctx.strokeStyle = "rgba(" + SIGNAL + ", " + alpha.toFixed(3) + ")";
ctx.beginPath();
ctx.moveTo(b.trail[i - 1].x, b.trail[i - 1].y);
ctx.lineTo(b.trail[i].x, b.trail[i].y);
ctx.stroke();
}
ctx.fillStyle = "rgba(255, 226, 140, 1)";
ctx.beginPath();
ctx.arc(b.x, b.y, 3.2, 0, Math.PI * 2);
ctx.fill();
});
requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
});
}
const yearEl = document.getElementById("yearActual");
if (yearEl) yearEl.textContent = String(new Date().getFullYear());
const waFloat = document.getElementById("waFloatLink");
if (waFloat) {
waFloat.href =
WA_BASE + WA_PHONE + "?text=" + encodeURIComponent("Hola, me interesa una cotización para mi planta en SLP.");
}
  function initQuoteReveal() {
    const items = Array.from(
      document.querySelectorAll(".section-head, .card, .cost-card, .quote-step, .cred-card, .footer-cta-bar, .hero-card")
    );
    if (prefersReduced || !("IntersectionObserver" in window)) {
      document.documentElement.classList.remove("js-anim");
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (!en.isIntersecting) return;
          en.target.classList.add("is-visible");
          io.unobserve(en.target);
          setTimeout(() => { en.target.style.removeProperty("--d"); en.target.classList.add("is-settled"); }, 1500);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );
    items.forEach((el) => {
      el.setAttribute("data-reveal", el.matches(".hero-card") ? "right" : "up");
      const sib = Array.from(el.parentElement.children).filter((c) => items.includes(c));
      el.style.setProperty("--d", Math.min(sib.indexOf(el) * 90, 450) + "ms");
      io.observe(el);
    });
  }

  function initCredCounters() {
    const nums = Array.from(document.querySelectorAll(".cred-big strong"));
    const grid = document.querySelector(".cred-grid");
    if (!nums.length || !grid) return;
    const parsed = nums.map((el) => {
      const m = /^(\D*?)(\d+)(\D*)$/.exec(el.textContent.trim());
      return m ? { el, pre: m[1], target: parseInt(m[2], 10), post: m[3] } : null;
    }).filter(Boolean);
    if (prefersReduced || !("IntersectionObserver" in window)) return;
    parsed.forEach((n) => { n.el.textContent = n.pre + "0" + n.post; });
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      io.disconnect();
      parsed.forEach((n, i) => {
        const t0 = performance.now() + i * 180, DUR = 1700;
        const step = (now) => {
          const p = Math.min(1, Math.max(0, (now - t0) / DUR));
          const e = 1 - Math.pow(1 - p, 3);
          n.el.textContent = n.pre + Math.round(n.target * e) + n.post;
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });
    }, { threshold: 0.35 });
    io.observe(grid);
  }

  // Interruptor de las franjas amarillas: <body data-stripe="on | static | off">; vista previa con ?stripe=off
  function initStripeSwitch() {
    const mode = new URLSearchParams(window.location.search).get("stripe");
    if (mode === "on" || mode === "static" || mode === "off") document.body.dataset.stripe = mode;
  }

  // Cifras de costo: cuentan de 0 al total cuando la tarjeta entra en pantalla
  function initCostCounters() {
    const cards = Array.from(document.querySelectorAll(".cost-card"));
    if (!cards.length || prefersReduced || !("IntersectionObserver" in window)) return;
    const fmt = new Intl.NumberFormat("es-MX");
    cards.forEach((card) => {
      card.querySelectorAll(".count-up").forEach((el) => { el.textContent = "0"; });
    });
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const card = en.target;
        io.unobserve(card);
        card.querySelectorAll(".count-up").forEach((el, i) => {
          const to = Number(el.dataset.to) || 0;
          const t0 = performance.now() + 250 + i * 350;
          const DUR = to > 1000000 ? 2400 : 1700;
          const step = (now) => {
            const p = Math.min(1, Math.max(0, (now - t0) / DUR));
            const e = 1 - Math.pow(1 - p, 4);
            el.textContent = fmt.format(Math.round(to * e));
            if (p < 1) requestAnimationFrame(step);
            else el.closest(".cost-figure-num").classList.add("is-done");
          };
          requestAnimationFrame(step);
        });
      });
    }, { threshold: 0.4 });
    cards.forEach((c) => io.observe(c));
  }

  renderQuote();
  initQuoteReveal();
  initCostCounters();
  initCredCounters();
  initStripeSwitch();
  initGridBackgrounds();
});
