document.addEventListener("DOMContentLoaded", () => {
  document.documentElement.classList.add("js-ready");
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Configura aquí los números en formato internacional (LADA + número, sin + ni espacios)
  // Los botones de copia a RH y Soporte siempre aparecen tras enviar la ficha; pon aquí sus números reales
  // (si dejas el mismo número, la copia se abre en el mismo chat).
  const WA_NUMBERS = {
    principal: "524445760050",
    rh: "524445760050",
    soporte: "524445760050"
  };

  const WA_INITIAL_TEXT =
    "Hola, me interesa información para planta en Parque Industrial Logistik / SLP.";

  const CHECKLIST_STORAGE_KEY = "ad_logistik_checklist_v1";
  const CITA_STORAGE_KEY = "ad_logistik_cita_v1";

  const menuToggle = document.getElementById("menuToggle");
  const navMenu = document.getElementById("navMenu");

  const checkboxes = Array.from(document.querySelectorAll('#checklistForm input[type="checkbox"]'));
  const semaforoBadge = document.getElementById("semaforoBadge");
  const scoreText = document.getElementById("scoreText");
  const semaforoDesc = document.getElementById("semaforoDesc");
  const riskPills = Array.from(document.querySelectorAll(".semaforo-pills .pill"));
  const semaforoDetail = document.getElementById("semaforoDetail");
  const waSemaforoResumen = document.getElementById("waSemaforoResumen");
  const printPdfBtn = document.getElementById("printPdfBtn");
  const resetChecklistBtn = document.getElementById("resetChecklistBtn");

  const citaForm = document.getElementById("whatsappCitaForm");
  const panelCopias = document.getElementById("panelCopias");
  const downloadPdfBtn = document.getElementById("downloadCitaPdf");
  const clearAllBtn = document.getElementById("clearAllBtn");
  const pdfStatus = document.getElementById("pdfStatus");
  const waFallbackLink = document.getElementById("waFallbackLink");
  const textoFolio = document.getElementById("textoFolio");
  const copyButtons = Array.from(document.querySelectorAll(".wa-btn-copia"));
  const citaDraftNotice = document.getElementById("citaDraftNotice");
  const clearCitaBtn = document.getElementById("clearCitaBtn");

  const citaFields = {
    empresa: document.getElementById("empresa"),
    contacto: document.getElementById("contacto"),
    fecha: document.getElementById("fecha"),
    hora: document.getElementById("hora"),
    especialidad: document.getElementById("especialidad"),
    objetivo: document.getElementById("objetivo")
  };

  const clipboardButtons = Array.from(document.querySelectorAll(".copy-btn"));
  const yearEl = document.getElementById("yearActual");
  const qrContainer = document.getElementById("qrContainer");
  const qrDirectLink = document.getElementById("qrDirectLink");
  const printQrImg = document.getElementById("print-qr-img");
  const waLinks = Array.from(document.querySelectorAll(".js-wa-link"));
  const gaugeEl = document.querySelector(".gauge");
  const gaugeFill = document.querySelector(".gauge-fill");
  const gaugeNum = document.getElementById("gaugeNum");
  const downloadQrSvgBtn = document.getElementById("downloadQrSvg");
  const downloadQrPngBtn = document.getElementById("downloadQrPng");

  const RISK_DETAILS = {
    alto: "<strong>Riesgo Alto (Inspección STPS / REPSE):</strong> Expedientes incompletos, actas administrativas mal documentadas o contratos de servicios especializados sin entregables trazables.",
    medio: "<strong>Riesgo Medio (Contratos y RIT):</strong> Reglamento Interior de Trabajo desactualizado, cláusulas de confidencialidad débiles con proveedores o falta de constancias de capacitación.",
    bajo: "<strong>Controlado:</strong> Procesos alineados con seguimiento periódico de RH y revisión preventiva antes de auditorías o picos de contratación."
  };

  const NEUTRAL_DETAIL = "Toca un nivel para ver qué suele encontrarse en cada caso.";

  const RISK_LABELS = {
    alto: "Riesgo Alto",
    medio: "Riesgo Medio",
    bajo: "Controlado"
  };

  // Riesgo CALCULADO a partir del checklist (null = sin responder).
  // Es el único que se envía en la ficha de WhatsApp.
  let calculatedRisk = null;
  let currentScore = 0;
  let hasAnswers = false;
  let lastGeneratedMessage = "";
  let lastGeneratedFolio = "";
  let lastCita = null;

  let lastPdfBlob = null;
  function setPdfStatus(msg) {
    if (pdfStatus) pdfStatus.textContent = msg;
  }

  function buildWhatsAppUrl(phone, message) {
    const cleanPhone = String(phone || "").replace(/\D/g, "");
    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
  }

  // Abre una URL en pestaña nueva sin perder la referencia (noopener manual).
  // Devuelve false si el navegador bloqueó la ventana.
  function openExternal(url) {
    const win = window.open(url, "_blank");
    if (!win) return false;
    try {
      win.opener = null;
    } catch {
      // Ignorar
    }
    return true;
  }

  function formatPhoneDisplay(rawPhone) {
    const digits = String(rawPhone || "").replace(/\D/g, "");
    const local10 = digits.startsWith("52") && digits.length === 12 ? digits.slice(2) : digits;
    if (local10.length === 10) {
      return `${local10.slice(0, 3)} ${local10.slice(3, 6)} ${local10.slice(6)}`;
    }
    return rawPhone;
  }

  function triggerDownload(href, filename) {
    const link = document.createElement("a");
    link.href = href;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  function getQrSvgElement() {
    return qrContainer ? qrContainer.querySelector("svg") : null;
  }

  // Genera el QR como SVG. Requiere la librería qrcode-generator (cargada por CDN).
  function createQrSvg(text) {
    if (typeof qrcode !== "function") {
      return "";
    }

    // typeNumber 0 = tamaño automático según el largo de la URL; nivel de corrección "M"
    const qr = qrcode(0, "M");
    qr.addData(text);
    qr.make();

    const moduleCount = qr.getModuleCount();
    const quietZone = 2;
    const viewBoxSize = moduleCount + quietZone * 2;
    const rects = [];

    for (let r = 0; r < moduleCount; r++) {
      for (let c = 0; c < moduleCount; c++) {
        if (qr.isDark(r, c)) {
          rects.push(
            `<rect x="${c + quietZone}" y="${r + quietZone}" width="1" height="1" fill="#0f172a"/>`
          );
        }
      }
    }

    return `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 ${viewBoxSize} ${viewBoxSize}" shape-rendering="crispEdges" role="img" aria-label="Código QR de WhatsApp"><rect width="${viewBoxSize}" height="${viewBoxSize}" fill="#ffffff"/>${rects.join("")}</svg>`;
  }

  function initWhatsAppLinks() {
    const url = buildWhatsAppUrl(WA_NUMBERS.principal, WA_INITIAL_TEXT);
    waLinks.forEach((link) => {
      link.href = url;
    });
    if (qrDirectLink) {
      qrDirectLink.href = url;
    }
  }

  function initQr() {
    const url = buildWhatsAppUrl(WA_NUMBERS.principal, WA_INITIAL_TEXT);
    const svg = createQrSvg(url);
    if (qrContainer) {
      qrContainer.innerHTML = svg;
    }
    // El QR del PDF se genera igual que el de pantalla: nunca queda desfasado.
    if (svg && printQrImg) {
      printQrImg.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    }
  }

  // ---------- Menú móvil ----------
  if (menuToggle && navMenu) {
    const setMenuState = (open) => {
      navMenu.classList.toggle("is-open", open);
      menuToggle.setAttribute("aria-expanded", String(open));
    };

    menuToggle.addEventListener("click", () => {
      const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
      setMenuState(!isOpen);
    });

    navMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        setMenuState(false);
      });
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
        setMenuState(false);
        menuToggle.focus();
      }
    });

    document.addEventListener("click", (event) => {
      const target = event.target;
      if (
        target instanceof Node &&
        !navMenu.contains(target) &&
        !menuToggle.contains(target) &&
        menuToggle.getAttribute("aria-expanded") === "true"
      ) {
        setMenuState(false);
      }
    });
  }

  // ---------- Semáforo ----------
  function riskClass(riskKey) {
    if (riskKey === "alto") return "semaforo-rojo";
    if (riskKey === "medio") return "semaforo-amarillo";
    if (riskKey === "bajo") return "semaforo-verde";
    return "";
  }

  function updateSemaforoSummary() {
    if (!waSemaforoResumen) return;

    waSemaforoResumen.textContent =
      hasAnswers && calculatedRisk
        ? `${RISK_LABELS[calculatedRisk]} · ${currentScore} / 100 pts`
        : "Autodiagnóstico sin completar";

    const resumenBox = waSemaforoResumen.closest(".wa-semaforo-resumen");
    if (resumenBox) {
      resumenBox.classList.remove("semaforo-rojo", "semaforo-amarillo", "semaforo-verde");
      const cls = hasAnswers ? riskClass(calculatedRisk) : "";
      if (cls) resumenBox.classList.add(cls);
    }
  }

  // Solo cambia lo que se MUESTRA (ejemplo por nivel). No modifica el riesgo calculado.
  function showRiskDetail(riskKey) {
    const valid = Boolean(RISK_DETAILS[riskKey]);

    riskPills.forEach((pill) => {
      const isMatch = valid && pill.dataset.risk === riskKey;
      pill.classList.toggle("is-active", isMatch);
      pill.setAttribute("aria-pressed", String(isMatch));
    });

    if (semaforoDetail) {
      if (valid) {
        semaforoDetail.innerHTML = RISK_DETAILS[riskKey];
      } else {
        semaforoDetail.textContent = NEUTRAL_DETAIL;
      }
    }
  }

  function evaluateChecklist() {
    currentScore = checkboxes.reduce(
      (acc, item) => acc + (item.checked ? Number(item.dataset.weight || 0) : 0),
      0
    );
    hasAnswers = checkboxes.some((item) => item.checked);

    if (scoreText) {
      scoreText.textContent = `${currentScore} / 100 pts cubiertos`;
    }

    if (semaforoBadge) {
      semaforoBadge.classList.remove(
        "semaforo-neutro",
        "semaforo-rojo",
        "semaforo-amarillo",
        "semaforo-verde"
      );
    }

    if (!hasAnswers) {
      calculatedRisk = null;
      if (semaforoBadge) {
        semaforoBadge.classList.add("semaforo-neutro");
        semaforoBadge.textContent = "Semáforo: marca los puntos que ya cumples";
      }
      if (semaforoDesc) {
        semaforoDesc.textContent =
          "Marca las casillas de la izquierda y te mostramos tu nivel de riesgo al instante.";
      }
      showRiskDetail(null);
    } else if (currentScore <= 40) {
      calculatedRisk = "alto";
      if (semaforoBadge) {
        semaforoBadge.classList.add("semaforo-rojo");
        semaforoBadge.textContent = "Semáforo: Rojo (Riesgo alto)";
      }
      if (semaforoDesc) {
        semaforoDesc.textContent =
          "Existen puntos críticos sin respaldo documental o técnico ante STPS, REPSE o Protección Civil. Conviene priorizar el Diagnóstico Legal Preventivo de 60 minutos.";
      }
      showRiskDetail("alto");
    } else if (currentScore <= 80) {
      calculatedRisk = "medio";
      if (semaforoBadge) {
        semaforoBadge.classList.add("semaforo-amarillo");
        semaforoBadge.textContent = "Semáforo: Amarillo (Riesgo moderado)";
      }
      if (semaforoDesc) {
        semaforoDesc.textContent =
          "Cuentas con bases operativas, pero persisten huecos específicos en expedientes, actas, contratistas o protocolos de inspección que conviene cerrar.";
      }
      showRiskDetail("medio");
    } else {
      calculatedRisk = "bajo";
      if (semaforoBadge) {
        semaforoBadge.classList.add("semaforo-verde");
        semaforoBadge.textContent = "Semáforo: Verde (Control preventivo alto)";
      }
      if (semaforoDesc) {
        semaforoDesc.textContent =
          "Tu planta muestra un nivel sólido en los 5 ejes evaluados. Recomendamos validar periódicamente mediante simulacros de inspección y auditorías REPSE.";
      }
      showRiskDetail("bajo");
    }

    updateSemaforoSummary();
    updateGauge();
  }

  // ---------- Almacenamiento local ----------
  function saveChecklistState() {
    try {
      const checkedStates = checkboxes.map((box) => Boolean(box.checked));
      localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(checkedStates));
    } catch {
      // Ignora errores de almacenamiento restringido o modo privado
    }
  }

  function restoreChecklistState() {
    try {
      const raw = localStorage.getItem(CHECKLIST_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return;

      checkboxes.forEach((box, index) => {
        if (typeof parsed[index] === "boolean") {
          box.checked = parsed[index];
        }
      });
    } catch {
      // Si el JSON guardado está corrupto, no interrumpe la carga
    }
  }

  function clearChecklistState() {
    try {
      localStorage.removeItem(CHECKLIST_STORAGE_KEY);
    } catch {
      // Ignora errores de almacenamiento restringido
    }
  }

  function setDraftNoticeVisible(visible) {
    if (citaDraftNotice) {
      citaDraftNotice.style.display = visible ? "block" : "none";
    }
  }

  function saveCitaDraft() {
    try {
      const payload = {};
      let hasAnyValue = false;
      Object.entries(citaFields).forEach(([key, el]) => {
        const val = el ? el.value : "";
        payload[key] = val;
        if (val.trim() !== "") hasAnyValue = true;
      });
      localStorage.setItem(CITA_STORAGE_KEY, JSON.stringify(payload));
      setDraftNoticeVisible(hasAnyValue);
    } catch {
      // Ignora errores de almacenamiento restringido o modo privado
    }
  }

  function restoreCitaDraft() {
    try {
      const raw = localStorage.getItem(CITA_STORAGE_KEY);
      if (!raw) {
        setDraftNoticeVisible(false);
        return;
      }
      const payload = JSON.parse(raw);
      if (!payload || typeof payload !== "object") {
        setDraftNoticeVisible(false);
        return;
      }

      let hasAnyValue = false;
      Object.entries(citaFields).forEach(([key, el]) => {
        if (el && typeof payload[key] === "string") {
          el.value = payload[key];
          if (payload[key].trim() !== "") {
            hasAnyValue = true;
          }
        }
      });

      setDraftNoticeVisible(hasAnyValue);
    } catch {
      setDraftNoticeVisible(false);
    }
  }

  function clearCitaDraft(resetFormFields = false) {
    try {
      localStorage.removeItem(CITA_STORAGE_KEY);
    } catch {
      // Ignora errores de almacenamiento restringido
    }
    setDraftNoticeVisible(false);
    if (resetFormFields && citaForm) {
      citaForm.reset();
    }
  }

  // Folio de referencia (fecha + código aleatorio). No garantiza unicidad absoluta.
  function generateFolio() {
    const now = new Date();
    const yyyy = String(now.getFullYear());
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const dd = String(now.getDate()).padStart(2, "0");
    const randomCode = String(Math.floor(1000 + Math.random() * 9000));
    return `CITA-${yyyy}${mm}${dd}-${randomCode}`;
  }

  // Fecha mínima del selector = hoy (hora local)
  function setMinDate() {
    if (!citaFields.fecha) return;
    const t = new Date();
    const iso = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(
      t.getDate()
    ).padStart(2, "0")}`;
    citaFields.fecha.min = iso;
  }

  // ---------- PDF de la ficha (sin librerías externas) ----------
  // Escritor mínimo de PDF 1.4: Letter, fuentes estándar (Helvetica, Helvetica-Bold, Courier-Bold).
  const PDF_W = {
    r: [278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584],
    b: [278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584]
  };
  const PDF_PUNCT = { "–": 0x96, "—": 0x97, "‘": 0x91, "’": 0x92, "“": 0x93, "”": 0x94, "•": 0x95, "…": 0x85, "·": 0xb7 };

  function pdfCode(ch) {
    if (PDF_PUNCT[ch]) return PDF_PUNCT[ch];
    const c = ch.charCodeAt(0);
    if (c >= 32 && c <= 126) return c;
    if (c >= 160 && c <= 255) return c;
    return 63; // "?"
  }

  function pdfWidth(str, font, size) {
    if (font === "F3") return str.length * 0.6 * size;
    const table = font === "F2" ? PDF_W.b : PDF_W.r;
    let w = 0;
    for (const ch of str) {
      let code = pdfCode(ch);
      if (code > 126 || code < 32) {
        const base = ch.normalize("NFD").charAt(0);
        const bc = base.charCodeAt(0);
        code = bc >= 32 && bc <= 126 ? bc : 63;
        if (ch === "¿") code = 63;
        if (ch === "¡") code = 33;
      }
      w += (table[code - 32] || 556) * size / 1000;
    }
    return w;
  }

  function pdfWrap(str, font, size, maxW) {
    const out = [];
    String(str).split(/\r?\n/).forEach((para) => {
      const words = para.split(/\s+/).filter(Boolean);
      if (!words.length) { out.push(""); return; }
      let line = "";
      words.forEach((word) => {
        // Palabras más largas que el ancho: se parten por caracteres
        while (pdfWidth(word, font, size) > maxW) {
          let cut = word.length;
          while (cut > 1 && pdfWidth(word.slice(0, cut), font, size) > maxW) cut--;
          if (line) { out.push(line); line = ""; }
          out.push(word.slice(0, cut));
          word = word.slice(cut);
        }
        const test = line ? `${line} ${word}` : word;
        if (pdfWidth(test, font, size) <= maxW) {
          line = test;
        } else {
          out.push(line);
          line = word;
        }
      });
      if (line) out.push(line);
    });
    return out;
  }

  function pdfEsc(str) {
    let s = "";
    for (const ch of String(str)) {
      const code = pdfCode(ch);
      const c = String.fromCharCode(code);
      s += c === "(" || c === ")" || c === "\\" ? "\\" + c : c;
    }
    return s;
  }

  function formatDateMx(iso) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || "");
    return m ? `${m[3]}/${m[2]}/${m[1]}` : iso || "";
  }

  function buildCitaPdf(d) {
    const W = 612, H = 792, M = 48, BOTTOM = 70;
    const NAVY = [0.043, 0.145, 0.271], YEL = [0.961, 0.718, 0], GRAY = [0.36, 0.4, 0.46], INK = [0.1, 0.12, 0.16], LIGHT = [0.94, 0.95, 0.97];
    const RISK_COL = { alto: [0.78, 0.16, 0.16], medio: [0.85, 0.55, 0], bajo: [0.13, 0.55, 0.3], none: [0.45, 0.5, 0.56] };
    const pages = [];
    let ops, y;
    const col = (c, stroke) => `${c.map((n) => n.toFixed(3)).join(" ")} ${stroke ? "RG" : "rg"}`;
    const rect = (x, yy, w, h, c) => ops.push(`${col(c)} ${x.toFixed(2)} ${yy.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re f`);
    const text = (x, yy, s, font, size, c) =>
      ops.push(`BT ${col(c)} /${font} ${size} Tf ${x.toFixed(2)} ${yy.toFixed(2)} Td (${pdfEsc(s)}) Tj ET`);

    function newPage(first) {
      ops = [];
      pages.push(ops);
      if (first) {
        rect(0, H - 96, W, 96, NAVY);
        rect(0, H - 104, W, 8, YEL);
        text(M, H - 50, "Ficha previa de cita", "F2", 26, [1, 1, 1]);
        text(M, H - 72, "Abogados en Directo  ·  Asesoría legal y Protección Civil industrial", "F1", 10, [0.85, 0.89, 0.95]);
        y = H - 132;
      } else {
        rect(0, H - 40, W, 40, NAVY);
        rect(0, H - 44, W, 4, YEL);
        text(M, H - 26, `Ficha previa de cita  ·  ${d.folio} (continuación)`, "F2", 11, [1, 1, 1]);
        y = H - 74;
      }
    }
    function ensure(h) {
      if (y - h < BOTTOM) newPage(false);
    }
    function section(title) {
      ensure(40);
      text(M, y, title, "F2", 12, NAVY);
      rect(M, y - 6, W - 2 * M, 1.2, YEL);
      y -= 24;
    }
    function row(label, value) {
      const x = M + 120, maxW = W - M - x;
      const lines = pdfWrap(value || "—", "F1", 11, maxW);
      let i = 0;
      ensure(18);
      text(M, y, label, "F2", 9.5, GRAY);
      while (i < lines.length) {
        if (y < BOTTOM + 14) { newPage(false); }
        text(x, y, lines[i], "F1", 11, INK);
        i++;
        y -= 15;
      }
      y -= 5;
    }

    newPage(true);

    // Folio
    rect(M, y - 38, W - 2 * M, 50, LIGHT);
    rect(M, y - 38, 5, 50, YEL);
    text(M + 18, y - 2, "FOLIO DE CONSULTA", "F2", 9, GRAY);
    text(M + 18, y - 28, d.folio, "F3", 22, NAVY);
    const gen = d.generated;
    const genTxt = `Generado el ${String(gen.getDate()).padStart(2, "0")}/${String(gen.getMonth() + 1).padStart(2, "0")}/${gen.getFullYear()} a las ${String(gen.getHours()).padStart(2, "0")}:${String(gen.getMinutes()).padStart(2, "0")} h`;
    text(W - M - pdfWidth(genTxt, "F1", 9) - 12, y - 28, genTxt, "F1", 9, GRAY);
    y -= 70;

    section("Datos de la consulta");
    row("Empresa / Planta", d.empresa);
    row("Contacto", d.contacto);
    row("Fecha tentativa", formatDateMx(d.fecha));
    row("Hora tentativa", d.hora);
    row("Especialidad", d.especialidad);
    row("Objetivo", d.objetivo);
    y -= 6;

    section("Semáforo de riesgos (autodiagnóstico)");
    ensure(30);
    const riskKey = d.riskKey || "none";
    const chipTxt = d.riskKey ? `${RISK_LABELS[d.riskKey]}  ·  ${d.score}/100 pts` : "Autodiagnóstico sin completar";
    const chipW = pdfWidth(chipTxt, "F2", 11) + 24;
    rect(M, y - 7, chipW, 24, RISK_COL[riskKey]);
    text(M + 12, y, chipTxt, "F2", 11, [1, 1, 1]);
    y -= 34;
    d.items.forEach((it) => {
      ensure(18);
      const lines = pdfWrap(it.title, "F1", 10.5, W - 2 * M - 110);
      const mark = it.ok ? "Cubierto" : d.riskKey ? "Pendiente" : "Sin responder";
      rect(M, y - 1, 8, 8, it.ok ? RISK_COL.bajo : [0.8, 0.82, 0.86]);
      lines.forEach((ln, i) => {
        text(M + 16, y, ln, "F1", 10.5, INK);
        if (i === 0) text(W - M - pdfWidth(mark, "F2", 9.5), y, mark, "F2", 9.5, it.ok ? RISK_COL.bajo : GRAY);
        y -= 14;
      });
      y -= 2;
    });
    y -= 8;

    // Contacto + QR
    ensure(130);
    section("Siguiente paso");
    const boxH = 96;
    rect(M, y - boxH + 14, W - 2 * M, boxH, LIGHT);
    const infoX = M + 14;
    let iy = y - 6;
    [["WhatsApp", d.phoneDisplay], ["Correo", d.email], ["Oficina", d.address]].forEach(([k, v]) => {
      text(infoX, iy, k, "F2", 9.5, GRAY);
      pdfWrap(v, "F1", 10.5, 250).forEach((ln, i) => {
        text(infoX + 58, iy, ln, "F1", 10.5, INK);
        iy -= 14;
      });
      iy -= 6;
    });
    if (d.qrMatrix) {
      const n = d.qrMatrix.length, size = 76, cell = size / (n + 4);
      const qx = W - M - size - 12, qy = y - boxH + 14 + (boxH - size) / 2;
      rect(qx, qy, size, size, [1, 1, 1]);
      ops.push(`${col(NAVY)}`);
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          if (d.qrMatrix[r][c]) {
            ops.push(`${(qx + (c + 2) * cell).toFixed(2)} ${(qy + size - (r + 3) * cell).toFixed(2)} ${(cell + 0.15).toFixed(2)} ${(cell + 0.15).toFixed(2)} re f`);
          }
        }
      }
      const cap = "Escanea para escribirnos";
      text(qx + size / 2 - pdfWidth(cap, "F1", 7.5) / 2, qy - 10, cap, "F1", 7.5, GRAY);
    }
    y -= boxH + 10;

    ensure(28);
    pdfWrap(
      "Esta ficha es una referencia para agendar la cita. No constituye asesoría legal, dictamen ni auditoría; el resultado del autodiagnóstico es orientativo y se confirma en la sesión.",
      "F1", 8.5, W - 2 * M
    ).forEach((ln) => { text(M, y, ln, "F1", 8.5, GRAY); y -= 11; });

    // Pie de página con folio y numeración
    pages.forEach((p, i) => {
      ops = p;
      rect(M, 46, W - 2 * M, 0.8, [0.8, 0.83, 0.88]);
      text(M, 32, `Folio ${d.folio}`, "F1", 8.5, GRAY);
      const pg = `Página ${i + 1} de ${pages.length}`;
      text(W - M - pdfWidth(pg, "F1", 8.5), 32, pg, "F1", 8.5, GRAY);
    });

    // Ensamble de objetos PDF
    const objs = [];
    const add = (s) => { objs.push(s); return objs.length; };
    add("<< /Type /Catalog /Pages 2 0 R >>");
    add(""); // Pages (se llena después)
    add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>");
    add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>");
    add("<< /Type /Font /Subtype /Type1 /BaseFont /Courier-Bold /Encoding /WinAnsiEncoding >>");
    const kids = [];
    pages.forEach((p) => {
      const stream = p.join("\n");
      const contentId = objs.length + 2;
      const pageId = add(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R >> >> /Contents ${contentId} 0 R >>`);
      add(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
      kids.push(`${pageId} 0 R`);
    });
    objs[1] = `<< /Type /Pages /Kids [${kids.join(" ")}] /Count ${kids.length} >>`;
    const infoId = add(`<< /Title (${pdfEsc("Ficha previa de cita " + d.folio)}) /Author (Abogados en Directo) /Creator (abogadosendirecto) >>`);

    let pdf = "%PDF-1.4\n";
    const offsets = [];
    objs.forEach((o, i) => {
      offsets.push(pdf.length);
      pdf += `${i + 1} 0 obj\n${o}\nendobj\n`;
    });
    const xref = pdf.length;
    pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`;
    offsets.forEach((off) => { pdf += `${String(off).padStart(10, "0")} 00000 n \n`; });
    pdf += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R /Info ${infoId} 0 R >>\nstartxref\n${xref}\n%%EOF`;

    const bytes = new Uint8Array(pdf.length);
    for (let i = 0; i < pdf.length; i++) bytes[i] = pdf.charCodeAt(i) & 255;
    return new Blob([bytes], { type: "application/pdf" });
  }

  function getQrMatrix(text) {
    if (typeof qrcode !== "function") return null;
    try {
      const qr = qrcode(0, "M");
      qr.addData(text);
      qr.make();
      const n = qr.getModuleCount();
      const m = [];
      for (let r = 0; r < n; r++) {
        const row = [];
        for (let c = 0; c < n; c++) row.push(qr.isDark(r, c));
        m.push(row);
      }
      return m;
    } catch {
      return null;
    }
  }

  // ---------- Eventos ----------
  riskPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      // Solo muestra el ejemplo; no altera el resultado que se envía por WhatsApp
      showRiskDetail(pill.getAttribute("data-risk"));
    });
  });

  checkboxes.forEach((box) => {
    box.addEventListener("change", () => {
      saveChecklistState();
      evaluateChecklist();
    });
  });

  if (resetChecklistBtn) {
    resetChecklistBtn.addEventListener("click", () => {
      checkboxes.forEach((box) => {
        box.checked = false;
      });
      clearChecklistState();
      evaluateChecklist();
    });
  }

  // La hoja de impresión se controla con @media print en styles.css
  if (printPdfBtn) {
    printPdfBtn.addEventListener("click", () => {
      window.print();
    });
  }

  Object.values(citaFields).forEach((el) => {
    if (!el) return;
    el.addEventListener("input", saveCitaDraft);
    el.addEventListener("change", saveCitaDraft);
  });

  if (clearCitaBtn) {
    clearCitaBtn.addEventListener("click", () => {
      clearCitaDraft(true);
    });
  }

  if (citaForm) {
    citaForm.addEventListener("submit", (event) => {
      event.preventDefault();

      const empresa = citaFields.empresa?.value.trim() || "";
      const contacto = citaFields.contacto?.value.trim() || "";
      const fecha = citaFields.fecha?.value || "";
      const hora = citaFields.hora?.value || "";
      const especialidad = citaFields.especialidad?.value || "";
      const objetivo = citaFields.objetivo?.value.trim() || "";

      if (!empresa || !contacto || !fecha || !hora || !especialidad || !objetivo) {
        alert("Por favor completa empresa, contacto, fecha, hora, especialidad y objetivo antes de continuar.");
        return;
      }

      const folio = generateFolio();
      const totalPuntos = checkboxes.length || 5;
      const checkedCount = checkboxes.filter((cb) => cb.checked).length;

      const semaforoLine =
        hasAnswers && calculatedRisk
          ? `${RISK_LABELS[calculatedRisk]} (${currentScore}/100 pts · ${checkedCount}/${totalPuntos} puntos cubiertos)`
          : "Autodiagnóstico sin completar";

      lastGeneratedFolio = folio;
      lastGeneratedMessage = [
        "*FICHA PREVIA DE CITA · ABOGADOS EN DIRECTO*",
        `*Folio:* ${folio}`,
        `*Empresa / Planta:* ${empresa}`,
        `*Contacto:* ${contacto}`,
        `*Fecha / Hora tentativa:* ${fecha} · ${hora}`,
        `*Especialidad:* ${especialidad}`,
        `*Semáforo de Riesgos:* ${semaforoLine}`,
        `*Objetivo (máx. 2 puntos):* ${objetivo}`
      ].join("\n");

      const whatsappUrl = buildWhatsAppUrl(WA_NUMBERS.principal, lastGeneratedMessage);

      if (textoFolio) {
        textoFolio.textContent = `FOLIO: ${folio}`;
      }
      if (waFallbackLink) {
        waFallbackLink.href = whatsappUrl;
      }

      // Datos congelados al momento del envío (para el PDF y las copias)
      lastCita = {
        folio,
        empresa,
        contacto,
        fecha,
        hora,
        especialidad,
        objetivo,
        riskKey: hasAnswers && calculatedRisk ? calculatedRisk : null,
        score: currentScore,
        items: checkboxes.map((cb) => {
          const strong = cb.closest(".check-item")?.querySelector("strong");
          return { title: strong ? strong.textContent.trim() : "Punto del autodiagnóstico", ok: cb.checked };
        }),
        generated: new Date(),
        phoneDisplay: formatPhoneDisplay(WA_NUMBERS.principal),
        email: "buhojuridico@outlook.es",
        address: "Tatanacho 738, Fracc. Tangamanga, 78269, San Luis Potosí, México.",
        qrMatrix: getQrMatrix(
          buildWhatsAppUrl(WA_NUMBERS.principal, `Hola, mi folio es ${folio}`)
        )
      };
      lastPdfBlob = null;
      try {
        lastPdfBlob = buildCitaPdf(lastCita);
        setPdfStatus("PDF listo. Descárgalo y adjúntalo en el chat de WhatsApp si lo necesitas.");
      } catch (err) {
        console.error("No se pudo generar el PDF", err);
        setPdfStatus("No se pudo generar el PDF. Puedes usar los botones de copia, que llevan los mismos datos.");
      }

      // Primero se abre WhatsApp (el clic del usuario aún es válido); el enlace "ábrelo aquí" es el respaldo
      openExternal(whatsappUrl);

      // El panel (copias, PDF, borrar todo) aparece solo después del envío
      if (panelCopias) {
        panelCopias.hidden = false;
        panelCopias.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth", block: "nearest" });
      }

      clearCitaDraft(false);
    });
  }

  if (downloadPdfBtn) {
    downloadPdfBtn.addEventListener("click", () => {
      if (!lastCita) return;
      try {
        if (!lastPdfBlob) lastPdfBlob = buildCitaPdf(lastCita);
        const url = URL.createObjectURL(lastPdfBlob);
        triggerDownload(url, `Ficha-${lastCita.folio}.pdf`);
        setTimeout(() => URL.revokeObjectURL(url), 10000);
        setPdfStatus(`Descargado: Ficha-${lastCita.folio}.pdf`);
      } catch (err) {
        console.error("No se pudo descargar el PDF", err);
        setPdfStatus("No se pudo generar el PDF. Intenta de nuevo o usa los botones de copia.");
      }
    });
  }

  if (clearAllBtn) {
    clearAllBtn.addEventListener("click", () => {
      const ok = window.confirm(
        "¿Borrar todo? Se limpiarán el formulario, el autodiagnóstico y el folio de esta ficha. Si no descargaste el PDF, lo perderás."
      );
      if (!ok) return;
      clearCitaDraft(true);
      checkboxes.forEach((box) => {
        box.checked = false;
      });
      clearChecklistState();
      evaluateChecklist();
      lastGeneratedMessage = "";
      lastGeneratedFolio = "";
      lastCita = null;
      lastPdfBlob = null;
      if (panelCopias) panelCopias.hidden = true;
      if (textoFolio) textoFolio.textContent = "FOLIO: ---";
      citaForm?.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth", block: "nearest" });
    });
  }

  copyButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!lastGeneratedMessage) return;
      const isRh = btn.dataset.copia === "1";
      const targetPhone = isRh ? WA_NUMBERS.rh : WA_NUMBERS.soporte;
      const tag = isRh ? "[COPIA RH]" : "[COPIA SOPORTE]";
      const copyMessage = `${tag}\n${lastGeneratedMessage}`;

      openExternal(buildWhatsAppUrl(targetPhone, copyMessage));
    });
  });

  clipboardButtons.forEach((btn) => {
    btn.addEventListener("click", async () => {
      const valueToCopy = btn.getAttribute("data-copy-value") || "";
      if (!valueToCopy) return;

      const originalText = btn.textContent;
      let copied = false;

      if (navigator.clipboard && window.isSecureContext) {
        try {
          await navigator.clipboard.writeText(valueToCopy);
          copied = true;
        } catch {
          copied = false;
        }
      }

      if (!copied) {
        const tempInput = document.createElement("textarea");
        tempInput.value = valueToCopy;
        tempInput.setAttribute("readonly", "");
        tempInput.style.position = "absolute";
        tempInput.style.left = "-9999px";
        document.body.appendChild(tempInput);
        tempInput.select();
        try {
          copied = document.execCommand("copy");
        } catch {
          copied = false;
        }
        document.body.removeChild(tempInput);
      }

      if (copied) {
        btn.textContent = "Copiado";
        btn.classList.add("is-copied");
        setTimeout(() => {
          btn.textContent = originalText;
          btn.classList.remove("is-copied");
        }, 1800);
      }
    });
  });

  // ---------- Descargas del QR ----------
  function getQrSource() {
    const svgEl = getQrSvgElement();
    if (!svgEl) return "";
    let svgSource = new XMLSerializer().serializeToString(svgEl);
    if (!svgSource.includes('xmlns="http://www.w3.org/2000/svg"')) {
      svgSource = svgSource.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"');
    }
    return svgSource;
  }

  if (downloadQrSvgBtn) {
    downloadQrSvgBtn.addEventListener("click", () => {
      const svgSource = getQrSource();
      if (!svgSource) return;

      const blob = new Blob([svgSource], { type: "image/svg+xml;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      triggerDownload(url, "qr-whatsapp-abogados-en-directo.svg");
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
  }

  if (downloadQrPngBtn) {
    downloadQrPngBtn.addEventListener("click", () => {
      const svgSource = getQrSource();
      if (!svgSource) return;

      const svgBlob = new Blob([svgSource], { type: "image/svg+xml;charset=utf-8" });
      const svgUrl = URL.createObjectURL(svgBlob);
      const img = new Image();

      img.onerror = () => {
        URL.revokeObjectURL(svgUrl);
      };

      img.onload = () => {
        const hasFolio = Boolean(lastGeneratedFolio);
        const canvasWidth = 600;
        const canvasHeight = hasFolio ? 775 : 735;
        const qrSize = 430;
        const qrX = (canvasWidth - qrSize) / 2;
        const qrY = 112;

        const canvas = document.createElement("canvas");
        canvas.width = canvasWidth;
        canvas.height = canvasHeight;

        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, canvasWidth, canvasHeight);

          ctx.fillStyle = "#0f2942";
          ctx.font = "700 32px system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText("Abogados en Directo", canvasWidth / 2, 56);

          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(img, qrX, qrY, qrSize, qrSize);

          const formattedPhone = formatPhoneDisplay(WA_NUMBERS.principal);
          const baseInfoY = qrY + qrSize + 38;

          ctx.imageSmoothingEnabled = true;
          ctx.fillStyle = "#0f172a";
          ctx.font = "700 28px system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
          ctx.fillText(`WhatsApp: ${formattedPhone}`, canvasWidth / 2, baseInfoY);

          ctx.fillStyle = "#475569";
          ctx.font = "600 19px system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
          ctx.fillText("Parque Industrial Logistik / SLP", canvasWidth / 2, baseInfoY + 38);

          if (hasFolio) {
            ctx.fillStyle = "#b45309";
            ctx.font = "700 18px ui-monospace, SFMono-Regular, Menlo, monospace";
            ctx.fillText(`Folio: ${lastGeneratedFolio}`, canvasWidth / 2, baseInfoY + 76);
          }

          const filename = hasFolio
            ? `qr-whatsapp-${lastGeneratedFolio.toLowerCase()}.png`
            : "qr-whatsapp-abogados-en-directo.png";

          canvas.toBlob((pngBlob) => {
            if (pngBlob) {
              const pngUrl = URL.createObjectURL(pngBlob);
              triggerDownload(pngUrl, filename);
              setTimeout(() => URL.revokeObjectURL(pngUrl), 1000);
            }
          }, "image/png");
        }

        URL.revokeObjectURL(svgUrl);
      };

      img.src = svgUrl;
    });
  }

  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // ---------- Animaciones ----------
  let gaugeShown = 0;

  function animateNumber(el, from, to, duration) {
    if (!el) return;
    if (el._raf) cancelAnimationFrame(el._raf);
    if (prefersReduced || from === to) {
      el.textContent = String(to);
      return;
    }
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = String(Math.round(from + (to - from) * eased));
      el._raf = t < 1 ? requestAnimationFrame(tick) : 0;
    };
    el._raf = requestAnimationFrame(tick);
  }

  // Medidor del autodiagnóstico: el arco y el número siguen el puntaje calculado
  function updateGauge() {
    if (!gaugeEl) return;
    gaugeEl.setAttribute("data-risk", hasAnswers && calculatedRisk ? calculatedRisk : "none");
    if (gaugeFill) {
      gaugeFill.style.strokeDashoffset = String(100 - currentScore);
    }
    animateNumber(gaugeNum, gaugeShown, currentScore, 800);
    gaugeShown = currentScore;
  }

  // Aparición al hacer scroll: cada bloque se desliza a su lugar con un pequeño escalonado
  function initReveal() {
    const selector =
      ".section-head, .card, .problem-table tbody tr, .check-item, .status-panel, .timeline, .impact-panel, .impact-cta, .cred-card, .table-cta, .appointment-info, .wa-form-container, .footer-cta-bar, .footer-col";
    const items = Array.from(document.querySelectorAll(selector));

    if (!items.length) return;
    if (prefersReduced || !("IntersectionObserver" in window)) {
      document.documentElement.classList.remove("js-anim");
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          el.classList.add("is-visible");
          observer.unobserve(el);
          // Quita el retraso escalonado para que los efectos hover respondan al instante
          setTimeout(() => el.style.removeProperty("--d"), 1500);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );

    items.forEach((el) => {
      let direction = "up";
      if (el.matches(".check-item, .problem-table tbody tr")) direction = "left";
      if (el.matches(".status-panel, .wa-form-container")) direction = "right";
      if (el.matches(".impact-panel--a")) direction = "left";
      if (el.matches(".impact-panel--b")) direction = "right";
      el.setAttribute("data-reveal", direction);

      const siblings = Array.from(el.parentElement.children).filter((c) => c.matches(selector));
      const delay = Math.min(siblings.indexOf(el) * 90, 450);
      el.style.setProperty("--d", `${delay}ms`);

      observer.observe(el);
    });
  }

  // Línea de tiempo: cada cifra cuenta de 0 a su total cuando aparece su marcador
  function initTimelineCounters() {
    const timeline = document.querySelector(".timeline");
    const nums = Array.from(document.querySelectorAll(".timeline-num"));
    if (!timeline || !nums.length || prefersReduced || !("IntersectionObserver" in window)) return;

    const render = (el, value) => {
      el.textContent = `${value}${el.dataset.unit || ""}`;
    };

    // Estado inicial en cero; el valor final se muestra al terminar la cuenta
    nums.forEach((el) => render(el, 0));

    const startDelays = [350, 850, 1450]; // mismos tiempos en que aparece cada marcador
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        observer.disconnect();

        nums.forEach((el, i) => {
          const target = Number(el.dataset.count || 0);
          setTimeout(() => {
            const begin = performance.now();
            const duration = 1500;
            const tick = (now) => {
              const t = Math.min(1, (now - begin) / duration);
              const eased = 1 - Math.pow(1 - t, 3);
              render(el, Math.round(target * eased));
              if (t < 1) requestAnimationFrame(tick);
            };
            requestAnimationFrame(tick);
          }, startDelays[i] || 0);
        });
      },
      { threshold: 0.35 }
    );
    observer.observe(timeline);
  }

  // Barra fina de progreso de lectura
  function initScrollProgress() {
    const bar = document.createElement("div");
    bar.className = "scroll-progress";
    bar.setAttribute("aria-hidden", "true");
    document.body.appendChild(bar);

    let ticking = false;
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      bar.style.transform = `scaleX(${progress})`;
      ticking = false;
    };

    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(update);
        }
      },
      { passive: true }
    );
    window.addEventListener("resize", update);
    update();
  }

  // Los tiempos del hero cuentan desde cero al cargar
  function initSlaCountUp() {
    if (prefersReduced) return;
    document.querySelectorAll(".sla-item strong").forEach((el, i) => {
      const match = el.textContent.match(/\d+/);
      if (!match) return;

      const target = Number(match[0]);
      const before = el.textContent.slice(0, match.index);
      const after = el.textContent.slice(match.index + match[0].length);
      const counter = document.createElement("span");
      counter.className = "count";
      counter.textContent = "0";
      el.textContent = "";
      el.append(before, counter, after);

      setTimeout(() => animateNumber(counter, 0, target, 1100), 500 + i * 120);
    });
  }

  // ---------- Gráficas de impacto ----------
  function initImpact() {
    const impact = document.getElementById("impacto");
    if (!impact) return;

    // Datos. Actualiza UMA_DIARIA cada febrero (INEGI) y el resto cuando haya cifras nuevas.
    const UMA_DIARIA = 117.31;     // INEGI, vigente desde el 1 de febrero de 2026
    const LOST_TOTAL = 51000;      // registros REPSE cancelados en 2025 (STPS)
    const PLANNED = 38455;         // revisiones programadas 2026
    const WORKDAYS = 250;          // supuesto para el promedio diario
    const LIGHTS = 51;             // 1 cuadro = 1,000 registros
    const STRIP = 48;              // 1 cuadro = 1 hora

    const money = new Intl.NumberFormat("es-MX", {
      style: "currency",
      currency: "MXN",
      maximumFractionDigits: 0
    });
    const int = new Intl.NumberFormat("es-MX");
    const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
    const animateCharts = !prefersReduced && "IntersectionObserver" in window;

    const panelA = impact.querySelector(".impact-panel--a");
    const panelB = impact.querySelector(".impact-panel--b");
    const lightsEl = document.getElementById("lights");
    const lostCount = document.getElementById("lostCount");
    const plannedCount = document.getElementById("plannedCount");
    const perDayCount = document.getElementById("perDayCount");
    const stripEl = document.getElementById("stopStrip");
    const hoursInput = document.getElementById("stopHours");
    const rateInput = document.getElementById("ratePerHour");
    const hoursOut = document.getElementById("hoursOut");
    const lossMoney = document.getElementById("lossMoney");
    const lossHours = document.getElementById("lossHours");
    const alertEl = document.getElementById("impactAlert");
    const totalFine = document.getElementById("totalFine");
    const totalLoss = document.getElementById("totalLoss");
    const totalText = document.getElementById("totalText");
    const replayBtn = document.getElementById("replaySim");
    const scaleMax = document.getElementById("scaleMax");
    const fineRows = Array.from(impact.querySelectorAll(".fine-row"));

    if (!panelA || !panelB || !lightsEl || !stripEl) return;

    // Cuadros
    const lightCells = [];
    for (let i = 0; i < LIGHTS; i++) {
      const cell = document.createElement("span");
      cell.className = "light";
      lightsEl.appendChild(cell);
      lightCells.push(cell);
    }
    const stripCells = [];
    for (let i = 0; i < STRIP; i++) {
      const cell = document.createElement("span");
      stripEl.appendChild(cell);
      stripCells.push(cell);
    }

    // Barras de multa: los montos salen de los rangos en UMA del HTML
    const maxUma = Math.max(...fineRows.map((r) => Number(r.dataset.maxUma)));
    fineRows.forEach((row) => {
      const min = Number(row.dataset.minUma);
      const max = Number(row.dataset.maxUma);
      const range = row.querySelector(".fine-range");
      const amount = row.querySelector(".fine-amount");
      const from = (min / maxUma) * 100;
      const to = (max / maxUma) * 100;
      if (range) {
        range.style.left = `${from}%`;
        range.style.width = `${Math.max(to - from, 1.6)}%`;
      }
      if (amount) {
        amount.textContent = `${money.format(min * UMA_DIARIA)} – ${money.format(max * UMA_DIARIA)}`;
      }
    });
    if (scaleMax) scaleMax.textContent = money.format(maxUma * UMA_DIARIA);

    const sysRow = impact.querySelector('.fine-row[data-key="sys"]');
    const sysMaxFine = (sysRow ? Number(sysRow.dataset.maxUma) : 5000) * UMA_DIARIA;

    function tween(el, to, duration, delay, fmt) {
      if (!el) return;
      if (el._raf) cancelAnimationFrame(el._raf);
      const run = () => {
        const begin = performance.now();
        const tick = (now) => {
          const t = Math.min(1, (now - begin) / duration);
          const eased = 1 - Math.pow(1 - t, 3);
          el.textContent = fmt(Math.round(to * eased));
          el._raf = t < 1 ? requestAnimationFrame(tick) : 0;
        };
        el._raf = requestAnimationFrame(tick);
      };
      if (delay) setTimeout(run, delay);
      else run();
    }

    // ----- Gráfica 1: cuadros que se apagan -----
    const perDay = Math.round(PLANNED / WORKDAYS);

    function showFinalA() {
      lightCells.forEach((c) => c.classList.add("is-out"));
      lostCount.textContent = int.format(LOST_TOTAL);
      plannedCount.textContent = int.format(PLANNED);
      perDayCount.textContent = int.format(perDay);
    }

    let lightsToken = 0;
    function runLights() {
      const token = ++lightsToken;
      lightCells.forEach((c) => c.classList.remove("is-out"));
      lostCount.textContent = "0";

      const step = 42;
      const total = LIGHTS * step;
      const begin = performance.now();
      const tick = (now) => {
        if (token !== lightsToken) return;
        const e = now - begin;
        const out = Math.min(LIGHTS, Math.floor(e / step));
        lightCells.forEach((c, i) => c.classList.toggle("is-out", i < out));
        lostCount.textContent = int.format(Math.round(Math.min(1, e / total) * LOST_TOTAL));
        if (e < total) {
          requestAnimationFrame(tick);
        } else {
          lostCount.textContent = int.format(LOST_TOTAL);
        }
      };
      requestAnimationFrame(tick);

      tween(plannedCount, PLANNED, 1800, 700, (v) => int.format(v));
      tween(perDayCount, perDay, 1500, 900, (v) => int.format(v));
    }

    // ----- Gráfica 2: línea detenida, producción perdida y multas -----
    function readInputs() {
      return {
        hours: clamp(parseInt(hoursInput.value, 10) || 1, 1, STRIP),
        rate: clamp(Number(rateInput.value) || 0, 0, 100000000)
      };
    }

    function setTotal(loss) {
      const total = sysMaxFine + loss;
      totalFine.style.width = `${(sysMaxFine / total) * 100}%`;
      totalLoss.style.width = `${(loss / total) * 100}%`;
    }

    function writeTotalText(hours, rate) {
      const loss = hours * rate;
      if (rate === 0) {
        totalText.textContent = `Escribe cuánto produce tu planta por hora para ver el costo del paro. La multa máxima por seguridad y salud es ${money.format(sysMaxFine)}.`;
      } else {
        totalText.textContent = `Con la multa máxima por seguridad y salud (${money.format(sysMaxFine)}) y ${hours} h de paro (${money.format(loss)}), el golpe suma ${money.format(sysMaxFine + loss)}.`;
      }
    }

    function renderStatic() {
      const { hours, rate } = readInputs();
      hoursOut.textContent = `${hours} h`;
      stripCells.forEach((c, i) => c.classList.toggle("is-stopped", i < hours));
      lossMoney.textContent = money.format(hours * rate);
      lossHours.textContent = `${hours} h`;
      setTotal(hours * rate);
      writeTotalText(hours, rate);
    }

    function setAlertIdle() {
      alertEl.classList.remove("is-on");
      alertEl.textContent = "Línea operando con normalidad";
    }

    let simToken = 0;
    function runSim() {
      const token = ++simToken;
      const { hours, rate } = readInputs();
      hoursOut.textContent = `${hours} h`;

      // Reinicia el disparo de las barras de multa
      panelB.classList.remove("is-run");
      void panelB.offsetWidth;
      panelB.classList.add("is-run");

      if (prefersReduced) {
        renderStatic();
        return;
      }

      stripCells.forEach((c) => c.classList.remove("is-stopped"));
      lossMoney.textContent = money.format(0);
      lossHours.textContent = "0 h";
      setTotal(0);
      alertEl.textContent = "Inspección en curso: línea detenida";
      alertEl.classList.add("is-on");

      const step = clamp(2600 / hours, 45, 220); // ms por hora simulada
      const duration = hours * step;
      const begin = performance.now();

      const tick = (now) => {
        if (token !== simToken) return;
        const e = now - begin;
        const h = Math.min(hours, e / step);
        const full = Math.floor(h + 0.0001);
        stripCells.forEach((c, i) => c.classList.toggle("is-stopped", i < full));
        lossMoney.textContent = money.format(h * rate);
        lossHours.textContent = `${full} h`;
        if (e < duration) {
          requestAnimationFrame(tick);
        } else {
          renderStatic();
          setTimeout(() => {
            if (token === simToken) setAlertIdle();
          }, 900);
        }
      };
      requestAnimationFrame(tick);
    }

    // Cambios del usuario: actualiza al instante, sin repetir toda la animación
    [hoursInput, rateInput].forEach((input) => {
      input.addEventListener("input", () => {
        simToken++;
        setAlertIdle();
        renderStatic();
      });
    });
    if (replayBtn) replayBtn.addEventListener("click", runSim);

    // Arranque
    renderStatic();
    if (!animateCharts) {
      showFinalA();
      panelB.classList.add("is-run");
      return;
    }

    lostCount.textContent = "0";
    plannedCount.textContent = "0";
    perDayCount.textContent = "0";

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          observer.unobserve(entry.target);
          if (entry.target === panelA) runLights();
          else runSim();
        });
      },
      { threshold: 0.25 }
    );
    observer.observe(panelA);
    observer.observe(panelB);
  }

  // ---------- Bloque del servicio 1 ----------
  function initServiceBlock() {
    const agenda = document.getElementById("agenda");
    if (!agenda) return;
    if (prefersReduced || !("IntersectionObserver" in window)) return; // el HTML ya trae los valores finales

    const minEl = document.getElementById("agendaMin");
    const credGrid = document.querySelector(".cred-grid");
    const credNums = Array.from(document.querySelectorAll(".cred-card [data-count]"));

    if (minEl) minEl.textContent = "0";
    credNums.forEach((el) => {
      el.textContent = "0";
    });

    // Cuenta lineal: sigue el mismo ritmo que la barra de la agenda (3 s)
    function runMinutes() {
      const begin = performance.now();
      const duration = 3000;
      const tick = (now) => {
        const t = Math.min(1, (now - begin) / duration);
        if (minEl) minEl.textContent = String(Math.round(60 * t));
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }

    function runCreds() {
      credNums.forEach((el, i) => {
        const target = Number(el.dataset.count || 0);
        setTimeout(() => {
          const begin = performance.now();
          const duration = 1400;
          const tick = (now) => {
            const t = Math.min(1, (now - begin) / duration);
            el.textContent = String(Math.round(target * (1 - Math.pow(1 - t, 3))));
            if (t < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }, i * 180);
      });
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          observer.unobserve(entry.target);
          if (entry.target === agenda) {
            agenda.classList.add("is-playing");
            runMinutes();
          } else {
            runCreds();
          }
        });
      },
      { threshold: 0.3 }
    );
    observer.observe(agenda);
    if (credGrid) observer.observe(credGrid);
  }

  // ---------- Fondos animados de las secciones azules ----------
  function initBackgrounds() {
    // Rutas de los archivos (cámbialas aquí si los mueves)
    const BG_VIDEO_SRC = "vdo/empresa-5.mp4";
    const BG_PATTERN_SRC = "assets/patron-de-maya-metalica.avif";

    const CELL = 48;            // mismo tamaño que la cuadrícula del CSS
    const TRAIL_MS = 1900;      // cuánto tarda en apagarse la estela
    const SIGNAL = "245, 183, 0";

    const sections = Array.from(document.querySelectorAll("[data-bg]"));
    if (!sections.length) return;

    // Vista previa: ?bg=video | pattern | grid | none (se aplica a todas las secciones)
    const forced = new URLSearchParams(window.location.search).get("bg");
    const presets = {
      video: ["video", "grid"],
      pattern: ["pattern", "grid"],
      grid: ["grid"],
      none: []
    };

    const smallScreen = window.matchMedia("(max-width: 720px)").matches;
    const saveData = Boolean(navigator.connection && navigator.connection.saveData);

    sections.forEach((section) => {
      const tokens =
        forced && Object.prototype.hasOwnProperty.call(presets, forced)
          ? presets[forced]
          : (section.dataset.bg || "").split(/\s+/).filter(Boolean);
      if (!tokens.length) return;

      const wantsVideo = tokens.includes("video");
      const wantsPattern = tokens.includes("pattern");
      const wantsGrid = tokens.includes("grid");
      const allowVideo =
        wantsVideo &&
        !prefersReduced &&
        !saveData &&
        (!smallScreen || section.dataset.bgVideoMobile === "on");

      const layer = document.createElement("div");
      layer.className = "bgfx";
      layer.setAttribute("aria-hidden", "true");

      let hasMedia = false;
      let video = null;

      if (wantsPattern) {
        const pattern = document.createElement("div");
        pattern.className = "bgfx-pattern";
        pattern.style.backgroundImage = `url("${BG_PATTERN_SRC}")`;
        if (section.dataset.bgPatternSize) {
          pattern.style.backgroundSize = `${section.dataset.bgPatternSize} auto`;
        }
        layer.appendChild(pattern);
        hasMedia = true;
      }

      if (allowVideo) {
        video = document.createElement("video");
        video.className = "bgfx-video";
        video.muted = true;
        video.defaultMuted = true;
        video.loop = true;
        video.playsInline = true;
        video.disablePictureInPicture = true;
        video.preload = "metadata";
        video.setAttribute("muted", "");
        video.setAttribute("playsinline", "");
        video.addEventListener("loadeddata", () => video.classList.add("is-ready"));
        video.addEventListener("error", () => {
          // Si el archivo no existe o no se puede reproducir, se queda el fondo azul
          video.remove();
          video = null;
        });
        video.src = BG_VIDEO_SRC;
        layer.appendChild(video);
        hasMedia = true;
      }

      if (hasMedia) {
        const shade = document.createElement("div");
        shade.className = "bgfx-shade";
        const custom = parseFloat(section.dataset.bgShade);
        const fallback = wantsPattern && !allowVideo ? 0.6 : 0.78;
        shade.style.setProperty("--shade", String(Number.isFinite(custom) ? custom : fallback));
        layer.appendChild(shade);
      }

      let canvas = null;
      if (wantsGrid) {
        const lines = document.createElement("div");
        lines.className = "bgfx-lines";
        layer.appendChild(lines);
        if (!prefersReduced) {
          canvas = document.createElement("canvas");
          canvas.className = "bgfx-canvas";
          layer.appendChild(canvas);
        }
      }

      section.classList.add("has-bgfx");
      section.insertBefore(layer, section.firstChild);

      // El video solo se reproduce mientras la sección está en pantalla
      if (video) {
        const videoObserver = new IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            if (!video) return;
            if (entry.isIntersecting) {
              const p = video.play();
              if (p && p.catch) p.catch(() => {});
            } else {
              video.pause();
            }
          });
        });
        videoObserver.observe(section);
      }

      if (canvas) startBalls(section, canvas);
    });

    // Bolitas que recorren la cuadrícula dejando una estela que se apaga
    function startBalls(section, canvas) {
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const intensity = section.dataset.bgBalls === "soft" ? 0.45 : 0.9;
      const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
      let w = 1;
      let h = 1;
      let maxX = 0;
      let maxY = 0;

      const balls = [
        { speed: 150, wait: 0 },
        { speed: 105, wait: 1400 }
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
        balls.forEach(spawn);
      }

      function spawn(b) {
        b.gx = Math.floor(Math.random() * (maxX + 1));
        b.gy = Math.floor(Math.random() * (maxY + 1));
        b.x = b.gx * CELL + 0.5;
        b.y = b.gy * CELL + 0.5;
        b.dir = null;
        b.trail = [];
        pickNext(b);
      }

      function pickNext(b) {
        const options = [];
        dirs.forEach((d) => {
          const nx = b.gx + d[0];
          const ny = b.gy + d[1];
          if (nx < 0 || ny < 0 || nx > maxX || ny > maxY) return;
          if (b.dir && d[0] === -b.dir[0] && d[1] === -b.dir[1]) return; // sin dar la vuelta
          const straight = b.dir && d[0] === b.dir[0] && d[1] === b.dir[1];
          for (let i = 0; i < (straight ? 3 : 1); i++) options.push(d);
        });
        if (!options.length) {
          spawn(b);
          return;
        }
        const d = options[Math.floor(Math.random() * options.length)];
        b.dir = d;
        b.nx = b.gx + d[0];
        b.ny = b.gy + d[1];
        b.tx = b.nx * CELL + 0.5;
        b.ty = b.ny * CELL + 0.5;
      }

      function step(b, dt, now) {
        let dist = b.speed * dt;
        while (dist > 0) {
          const dx = b.tx - b.x;
          const dy = b.ty - b.y;
          const rem = Math.abs(dx) + Math.abs(dy);
          if (dist < rem) {
            b.x += Math.sign(dx) * dist;
            b.y += Math.sign(dy) * dist;
            dist = 0;
          } else {
            b.x = b.tx;
            b.y = b.ty;
            dist -= rem;
            b.trail.push({ x: b.x, y: b.y, t: now });
            b.gx = b.nx;
            b.gy = b.ny;
            pickNext(b);
          }
        }
        b.trail.push({ x: b.x, y: b.y, t: now });
        while (b.trail.length && now - b.trail[0].t > TRAIL_MS) b.trail.shift();
      }

      function draw(now) {
        ctx.clearRect(0, 0, w, h);
        ctx.lineWidth = 1.8;
        ctx.lineCap = "round";
        balls.forEach((b) => {
          if (b.wait > now - startTime) return;
          for (let i = 1; i < b.trail.length; i++) {
            const a = b.trail[i - 1];
            const p = b.trail[i];
            const alpha = Math.max(0, 1 - (now - p.t) / TRAIL_MS) * intensity;
            if (alpha <= 0.01) continue;
            ctx.strokeStyle = `rgba(${SIGNAL}, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(p.x, p.y);
            ctx.stroke();
          }
          ctx.save();
          ctx.shadowColor = `rgba(${SIGNAL}, 0.95)`;
          ctx.shadowBlur = 12;
          ctx.fillStyle = `rgba(255, 226, 140, ${Math.min(1, intensity + 0.2)})`;
          ctx.beginPath();
          ctx.arc(b.x, b.y, 3.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        });
      }

      let raf = 0;
      let last = 0;
      let visible = false;
      let startTime = performance.now();

      function frame(now) {
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        balls.forEach((b) => {
          if (b.wait <= now - startTime) step(b, dt, now);
        });
        draw(now);
        raf = requestAnimationFrame(frame);
      }

      function sync() {
        const shouldRun = visible && !document.hidden;
        if (shouldRun && !raf) {
          last = performance.now();
          raf = requestAnimationFrame(frame);
        } else if (!shouldRun && raf) {
          cancelAnimationFrame(raf);
          raf = 0;
        }
      }

      resize();
      if ("ResizeObserver" in window) {
        let timer = 0;
        new ResizeObserver(() => {
          clearTimeout(timer);
          timer = setTimeout(resize, 150);
        }).observe(section);
      }

      if ("IntersectionObserver" in window) {
        new IntersectionObserver((entries) => {
          visible = entries.some((e) => e.isIntersecting);
          if (visible) startTime = performance.now();
          sync();
        }).observe(section);
      } else {
        visible = true;
        sync();
      }
      document.addEventListener("visibilitychange", sync);
    }
  }

  // ---------- Franja de precaución: vista previa con ?stripe=on|static|off ----------
  function initStripeSwitch() {
    const mode = new URLSearchParams(window.location.search).get("stripe");
    if (mode === "on" || mode === "static" || mode === "off") {
      document.body.dataset.stripe = mode;
    }
  }

  // ---------- Arranque ----------
  initWhatsAppLinks();
  initQr();
  initReveal();
  initScrollProgress();
  initSlaCountUp();
  initTimelineCounters();
  initImpact();
  initServiceBlock();
  initBackgrounds();
  initStripeSwitch();
  setMinDate();
  restoreChecklistState();
  evaluateChecklist();
  restoreCitaDraft();
});
