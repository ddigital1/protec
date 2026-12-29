/* =========================================================
   manual-disciplinario.js — lógica exclusiva de manual-disciplinario.html
   (menú, fondos animados y franja viven en app.js)
   ========================================================= */
(function () {
  "use strict";

  // ---------- Configuración (edita aquí) ----------
  const WA_PHONE = "524445760050";
  const OFFICE_QUERY = "Av. Tatanacho 738, Fraccionamiento Tangamanga, San Luis Potosi, SLP";
  const FIRM = "Abogados en Directo";

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (id) => document.getElementById(id);
  const waUrl = (text) => "https://wa.me/" + WA_PHONE + (text ? "?text=" + encodeURIComponent(text) : "");

  // Fundamento y nivel de riesgo por situación (artículos del Reglamento de la SSPC; confirmar con la versión vigente)
  const BASE_LEGAL = {
    retardo_simple: { titulo: "1 retardo al registro de asistencia", riesgo: "bajo",
      elemento: "<strong>Art. 149, fracc. I:</strong> amonestación (llamada de atención formal). Riesgo bajo si es aislado, pero suma al historial anual." },
    retardo_servicio: { titulo: "Impuntualidad a un servicio encomendado", riesgo: "medio",
      elemento: "<strong>Art. 156, fracc. XXIII:</strong> arresto de hasta 24 horas (sanción más severa que un retardo ordinario)." },
    acumulacion_retardos: { titulo: "Más de 3 retardos en 30 días o 5 amonestaciones al año", riesgo: "alto",
      elemento: "<strong>Art. 162, fracc. XI / Art. 157, fracc. II:</strong> riesgo de suspensión sin goce de sueldo (hasta 30 días), degradación o arresto de 36 horas." },
    falta_1: { titulo: "1 día de falta injustificada", riesgo: "medio",
      elemento: "<strong>Art. 155, fracc. I:</strong> arresto hasta por 12 horas. Debe justificarse documentalmente dentro de las 24 a 48 horas (Art. 70, fracc. I)." },
    falta_2_3: { titulo: "2 o 3 faltas consecutivas, o 3 faltas en 30 días", riesgo: "alto",
      elemento: "<strong>Art. 156 I, Art. 157 I y Art. 163, fracc. II:</strong> arresto de 24 a 36 horas, o <strong>destitución / baja definitiva</strong> si acumula 3 faltas en 30 días." },
    boleta_arresto: { titulo: "Imposición de boleta de arresto", riesgo: "medio",
      elemento: "<strong>Arts. 151 a 153:</strong> obligación de cumplir las 12, 24 o 36 horas antes de impugnar. Plazo de 24 horas al salir para pedir audiencia." },
    amonestacion: { titulo: "Aplicación de amonestación formal", riesgo: "bajo",
      elemento: "<strong>Arts. 148 y 149:</strong> queda constancia en el expediente. Cinco en un año generan arresto de 36 horas." },
    incapacidades: { titulo: "Revisión administrativa de incapacidades (más de 4)", riesgo: "medio",
      elemento: "<strong>Art. 162, fracc. VII:</strong> los superiores pueden someterlas a análisis administrativo. Requiere validación institucional (IMSS, ISSSTE u Oficialía Mayor)." },
    citatorio_ai: { titulo: "Citatorio de Asuntos Internos o Comisión de Honor y Justicia", riesgo: "alto",
      elemento: "<strong>Arts. 22, 36, 162 y 163:</strong> procedimiento formal en curso que puede derivar en suspensión sin goce de sueldo o baja definitiva." }
  };

  const ANALISIS_NOTIFICACION = {
    escrito_bajo_protesta: "<strong>Defensa protegida (Art. 152):</strong> el elemento recibió y dejó a salvo su inconformidad. Falta verificar que la boleta contenga motivo exacto, artículo y hora.",
    escrito_normal: "<strong>Notificación consumada:</strong> aunque firmó sin protesta, conserva su derecho de audiencia y de recurso de rectificación dentro de las 24 horas posteriores al cumplimiento (Art. 153).",
    solo_verbal: "<strong>Posible violación al Art. 151:</strong> toda orden de arresto debe constar por escrito o ratificarse a la brevedad. Si no se ratifica, hay un posible vicio de procedimiento.",
    sin_audiencia: "<strong>Posible violación a la garantía de audiencia (Art. 148 y Art. 162, fracc. XXIII):</strong> las amonestaciones requieren audiencia sumarísima previa y las primeras 3 deben ser en privado.",
    negativa_firmar: "<strong>Atención crítica (Art. 157, fracc. XVIII y Art. 162, fracc. XV):</strong> negarse a firmar se castiga por sí solo con hasta 36 horas de arresto o suspensión por insubordinación. Conviene firmar de inmediato anotando 'Recibí bajo protesta'.",
    citatorio_oficial: "<strong>Derecho a defensa técnica (Art. 36):</strong> no se recomienda acudir a declarar sin abogado. Requiere revisión inmediata del expediente en Asuntos Internos antes de la comparecencia."
  };

  // ---------- Año del pie, WhatsApp y mapa ----------
  const year = $("yearActual");
  if (year) year.textContent = new Date().getFullYear();
  document.querySelectorAll(".js-md-wa").forEach((el) => {
    el.href = waUrl(el.dataset.wa || "");
    el.target = "_blank";
    el.rel = "noopener";
  });
  const float = $("waFloatLink");
  if (float) float.href = waUrl("Hola, tengo dudas sobre el reglamento disciplinario de la SSPC.");
  const mapa = $("btnMapa");
  if (mapa) mapa.href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(OFFICE_QUERY);

  // ---------- Hero: la tolerancia baja de 15 a 0 minutos ----------
  (function rule() {
    const card = document.querySelector(".md-rule");
    const num = $("mdRuleNum");
    if (!card || !num) return;
    if (prefersReduced || !("IntersectionObserver" in window)) { num.textContent = "0"; card.classList.add("is-zero"); return; }
    const FROM = 20;
    num.textContent = String(FROM);
    const run = () => {
      const begin = performance.now();
      const dur = 1800;
      const tick = (now) => {
        const t = Math.min(1, (now - begin) / dur);
        num.textContent = String(Math.round(FROM * (1 - (1 - Math.pow(1 - t, 3)))));
        if (t < 1) requestAnimationFrame(tick);
        else card.classList.add("is-zero");
      };
      requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting)) { io.disconnect(); setTimeout(run, 700); }
    }, { threshold: 0.4 });
    io.observe(card);
  })();

  // ---------- Barras de gravedad ----------
  document.querySelectorAll(".md-table tbody tr").forEach((tr) => {
    const m = tr.querySelector(".md-meter");
    if (m) m.style.setProperty("--lv", tr.dataset.level || "1");
  });

  // ---------- Copiar la frase "bajo protesta" ----------
  const copyBtn = $("mdCopy");
  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const text = copyBtn.dataset.copy;
      let ok = false;
      try { await navigator.clipboard.writeText(text); ok = true; } catch (e) {
        const ta = document.createElement("textarea");
        ta.value = text; document.body.appendChild(ta); ta.select();
        try { ok = document.execCommand("copy"); } catch (e2) { ok = false; }
        document.body.removeChild(ta);
      }
      copyBtn.textContent = ok ? "Copiada" : "Cópiala a mano";
      copyBtn.classList.toggle("is-done", ok);
      setTimeout(() => { copyBtn.textContent = "Copiar frase"; copyBtn.classList.remove("is-done"); }, 2200);
    });
  }

  // ---------- Casilla de aviso de privacidad ----------
  document.querySelectorAll(".md-chk").forEach((label) => {
    const input = label.querySelector("input");
    const sync = () => label.classList.toggle("is-checked", input.checked);
    input.addEventListener("change", sync);
    sync();
  });

  // ---------- Formulario ----------
  const form = $("mdForm");
  const formError = $("formError");
  const okPanel = $("okPanel");
  const fecha = $("fechaHechos");
  const pad = (n) => String(n).padStart(2, "0");
  const nowLocal = () => {
    const n = new Date();
    return n.getFullYear() + "-" + pad(n.getMonth() + 1) + "-" + pad(n.getDate()) + "T" + pad(n.getHours()) + ":" + pad(n.getMinutes());
  };
  fecha.max = nowLocal();   // el hecho no puede ser futuro

  const requiredIds = ["nombre", "telefono", "correo", "cargo", "corporacion", "turno", "sector", "fechaHechos", "situacion", "notifEstado"];
  const show = (text) => { formError.textContent = text; formError.hidden = false; };
  let folioActual = "";

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    formError.hidden = true;
    const v = (id) => $(id).value.trim();

    const missing = requiredIds.filter((id) => !v(id));
    requiredIds.forEach((id) => $(id).classList.toggle("is-invalid", missing.includes(id)));
    if (missing.length) {
      show("Completa todos los campos obligatorios marcados con *.");
      $(missing[0]).focus();
      return;
    }
    const tel = v("telefono").replace(/[\s-]/g, "");
    if (!/^\d{10}$/.test(tel)) {
      $("telefono").classList.add("is-invalid");
      show("Ingresa un teléfono celular válido a 10 dígitos.");
      $("telefono").focus();
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v("correo"))) {
      $("correo").classList.add("is-invalid");
      show("Ingresa un correo electrónico válido.");
      $("correo").focus();
      return;
    }
    const hecho = new Date(v("fechaHechos"));
    if (isNaN(hecho) || hecho > new Date()) {
      $("fechaHechos").classList.add("is-invalid");
      show("La fecha del hecho no puede ser futura.");
      $("fechaHechos").focus();
      return;
    }
    if (!$("avisoOk").checked) {
      show("Marca que leíste el aviso de privacidad para continuar.");
      $("avisoOk").focus();
      return;
    }

    if (!folioActual) folioActual = "SLP-" + new Date().getFullYear() + "-" + Math.floor(1000 + Math.random() * 9000);

    const info = BASE_LEGAL[v("situacion")];
    const notKey = v("notifEstado");
    const notTexto = $("notifEstado").options[$("notifEstado").selectedIndex].text;
    const notas = v("notas") || "Sin observaciones adicionales.";
    const ahora = new Date();
    const horas = Math.max(0, Math.floor((ahora - hecho) / 3600000));
    const sit = v("situacion");

    let riesgo = info.riesgo;
    if (notKey === "negativa_firmar" || ["citatorio_ai", "falta_2_3", "acumulacion_retardos"].includes(sit)) riesgo = "alto";
    else if (horas > 24 && riesgo === "bajo") riesgo = "medio";

    let plazo;
    if (horas <= 24) plazo = "Han pasado <strong>" + horas + " horas</strong> desde el hecho. Estás dentro de la ventana de 24 a 48 horas para entregar justificantes con acuse (Art. 70, fracc. I) o para preparar tu impugnación tras cumplir un arresto (Art. 153).";
    else if (horas <= 48) plazo = "Han pasado <strong>" + horas + " horas</strong>. Estás en el límite de 48 horas para entregar justificantes en RH y en tu área operativa con acuse de recibido.";
    else plazo = "Han pasado <strong>" + Math.floor(horas / 24) + " días (" + horas + " horas)</strong>. Los términos ordinarios de 24 y 48 horas pudieron vencer; se requiere una estrategia de defensa ante Asuntos Internos o la Comisión de Honor y Justicia.";

    const titulos = {
      alto: "Atención urgente: riesgo alto de suspensión o baja",
      medio: "Atención prioritaria: riesgo de arresto",
      bajo: "Atención preventiva: control de expediente"
    };
    const sem = $("out-semaforo");
    sem.className = "md-sem md-sem--" + riesgo;
    sem.innerHTML = titulos[riesgo] + "<span>" + plazo + "</span>";

    const fechaHechoTxt = hecho.toLocaleString("es-MX", { dateStyle: "short", timeStyle: "short" });
    const set = (id, t) => { $(id).textContent = t; };
    set("out-folio", folioActual);
    set("out-fecha-emision", "Emitido: " + ahora.toLocaleDateString("es-MX") + " " + ahora.toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" }));
    set("out-nombre", v("nombre"));
    set("out-cargo", v("cargo"));
    set("out-telefono", tel);
    set("out-correo", v("correo"));
    set("out-corporacion", v("corporacion"));
    set("out-turno-sector", v("turno") + " / " + v("sector"));
    set("out-fecha-hecho", fechaHechoTxt);
    set("out-situacion", info.titulo);
    set("out-notificacion", notTexto);
    $("out-art-elemento").innerHTML = info.elemento;
    $("out-art-autoridad").innerHTML = ANALISIS_NOTIFICACION[notKey];
    set("out-notas", notas);
    set("firma-nombre", v("cargo") + " " + v("nombre"));

    const lineas = [
      "*PRE-DIAGNÓSTICO DISCIPLINARIO SSPC SLP*",
      "*Despacho:* " + FIRM,
      "*Folio:* " + folioActual,
      "",
      "*Elemento:* " + v("nombre"),
      "*Teléfono:* " + tel,
      "*Correo:* " + v("correo"),
      "*Cargo:* " + v("cargo") + " (" + v("corporacion") + ")",
      "*Turno / sector:* " + v("turno") + " - " + v("sector"),
      "*Fecha del hecho:* " + fechaHechoTxt + " (hace " + horas + " hrs)",
      "*Situación:* " + info.titulo,
      "*Notificación:* " + notTexto,
      "*Riesgo:* " + riesgo.toUpperCase(),
      "*Notas:* " + notas,
      "*Privacidad:* aceptó el aviso de privacidad",
      "",
      "_Solicito cita y atención en el despacho con mi ficha PDF._"
    ];
    const url = waUrl(lineas.join("\n"));

    $("displayFolio").textContent = folioActual;
    $("manualWa").href = url;
    okPanel.hidden = false;
    $("resultado-ficha").hidden = false;
    okPanel.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth", block: "center" });
    window.open(url, "_blank", "noopener");
  });

  const printBtn = $("mdPrint");
  if (printBtn) printBtn.addEventListener("click", () => window.print());

  // ---------- Aparición escalonada al hacer scroll ----------
  const revealSel = [".section-head", ".md-box", ".md-step", ".md-alert", ".md-note", ".md-win", ".md-col-title", ".md-side", ".md-form", ".md-table tbody tr", ".hero-card"].join(",");
  const items = Array.from(document.querySelectorAll(revealSel)).filter((el) => !el.closest(".md-print-hide") || el.matches(".section-head, .md-side, .md-form, .md-col-title"));

  document.querySelectorAll(".md-check").forEach((ul) => {
    ul.querySelectorAll("li").forEach((li, i) => li.style.setProperty("--i", i));
  });

  if (!("IntersectionObserver" in window) || prefersReduced) {
    items.forEach((el) => el.classList.add("is-visible"));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        el.classList.add("is-visible");
        io.unobserve(el);
        setTimeout(() => el.style.removeProperty("--d"), 1600);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });

    items.forEach((el) => {
      const sibs = Array.from(el.parentElement.children).filter((c) => c.matches(revealSel));
      el.setAttribute("data-sp", el.matches(".hero-card") ? "right" : "up");
      el.style.setProperty("--d", Math.min(sibs.indexOf(el) * 110, 550) + "ms");
      io.observe(el);
    });
  }
})();
