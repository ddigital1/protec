/* =========================================================
   decreto0706.js — lógica exclusiva de decreto0706.html
   (menú, fondos animados y franja viven en app.js)
   ========================================================= */
(function () {
  "use strict";

  // ---------- Configuración (edita aquí) ----------
  const WA_PHONE = "524445760050";
  const WA_BASE = "https://wa.me/";
  const OFFICE_QUERY = "Av. Tatanacho 738, Fraccionamiento Tangamanga, San Luis Potosi, SLP";
  const DEADLINE = "2027-01-15";                 // último día de recepción de expedientes y citas
  const BLOCKED_DATES = ["2026-12-31", "2027-01-01", "2027-01-02", "2027-01-03", "2027-01-04"];
  const REOPEN_TEXT = "Elige a partir del martes 5 de enero.";
  const TITLE_TEXT = "Defiende tus derechos laborales y tu carrera policial";

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (id) => document.getElementById(id);
  const waUrl = (text) => WA_BASE + WA_PHONE + (text ? "?text=" + encodeURIComponent(text) : "");

  // ---------- Año del pie, WhatsApp y mapa ----------
  const year = $("yearActual");
  if (year) year.textContent = new Date().getFullYear();

  document.querySelectorAll(".js-dp-wa").forEach((el) => {
    el.href = waUrl(el.dataset.wa || "");
    el.target = "_blank";
    el.rel = "noopener";
  });
  const float = $("waFloatLink");
  if (float) float.href = waUrl("Hola, tengo dudas sobre el Decreto 0706 y mi expediente.");
  const mapa = $("btnMapa");
  if (mapa) mapa.href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(OFFICE_QUERY);

  // ---------- Título que se escribe solo ----------
  // Escribe letra por letra con cursor; al terminar el cursor parpadea 4 veces y vuelve a empezar.
  (function typewriter() {
    const h1 = $("dpTitle");
    if (!h1 || prefersReduced) return;           // con movimiento reducido se queda el texto completo
    const out = h1.querySelector(".dp-type-text");
    const caret = h1.querySelector(".dp-caret");
    if (!out || !caret) return;

    const TYPE_MS = 62;       // velocidad de escritura
    const BLINKS = 4;         // parpadeos al final
    const BLINK_MS = 380;     // duración de cada mitad del parpadeo
    const HOLD_MS = 500;      // pausa antes de parpadear y antes de reiniciar
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));

    h1.classList.add("is-typing");
    (async function loop() {
      for (;;) {
        out.textContent = "";
        caret.classList.remove("is-off");
        await wait(450);
        for (let i = 1; i <= TITLE_TEXT.length; i++) {
          out.textContent = TITLE_TEXT.slice(0, i);
          await wait(TYPE_MS + (TITLE_TEXT[i - 1] === " " ? 25 : 0));
        }
        await wait(HOLD_MS);
        for (let b = 0; b < BLINKS; b++) {
          caret.classList.add("is-off");
          await wait(BLINK_MS);
          caret.classList.remove("is-off");
          await wait(BLINK_MS);
        }
        await wait(HOLD_MS);
      }
    })();
  })();

  // ---------- Cuenta regresiva a la fecha límite ----------
  (function countdown() {
    const card = document.querySelector(".dp-deadline");
    const num = $("dpDaysNum");
    const label = $("dpDaysLabel");
    if (!card || !num || !label) return;

    const [y, m, d] = DEADLINE.split("-").map(Number);
    const today = new Date();
    const t0 = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const days = Math.round((new Date(y, m - 1, d) - t0) / 86400000);

    if (days < 0) {
      num.textContent = "Cerrado";
      label.textContent = "";
      card.classList.add("is-closed");
      return;
    }
    if (days <= 7) card.classList.add("is-urgent");
    const unit = days === 1 ? "día" : "días";
    if (days === 0) { num.textContent = "Hoy"; label.textContent = "es el último día"; return; }
    label.textContent = days === 1 ? "día restante" : "días restantes";
    if (prefersReduced) { num.textContent = String(days); return; }

    // El número cuenta de 0 al total cuando la tarjeta es visible
    num.textContent = "0";
    const run = () => {
      const begin = performance.now();
      const dur = 1400;
      const tick = (now) => {
        const t = Math.min(1, (now - begin) / dur);
        num.textContent = String(Math.round(days * (1 - Math.pow(1 - t, 3))));
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((es) => {
        if (es.some((e) => e.isIntersecting)) { io.disconnect(); setTimeout(run, 400); }
      }, { threshold: 0.4 });
      io.observe(card);
    } else {
      num.textContent = String(days);
    }
    label.setAttribute("data-unit", unit);
  })();

  // ---------- Acordeón de preguntas ----------
  document.querySelectorAll(".dp-acc").forEach((item) => {
    const btn = item.querySelector(".dp-acc-btn");
    btn.addEventListener("click", () => {
      const open = !item.classList.contains("is-open");
      document.querySelectorAll(".dp-acc").forEach((other) => {
        other.classList.remove("is-open");
        other.querySelector(".dp-acc-btn").setAttribute("aria-expanded", "false");
      });
      if (open) {
        item.classList.add("is-open");
        btn.setAttribute("aria-expanded", "true");
      }
    });
  });

  // ---------- Documentos: marca visual ----------
  document.querySelectorAll(".dp-chk").forEach((label) => {
    const input = label.querySelector("input");
    const sync = () => label.classList.toggle("is-checked", input.checked);
    input.addEventListener("change", sync);
    sync();
  });

  // ---------- Fecha de la cita ----------
  const fechaInput = $("fechaCita");
  const dateError = $("dateError");
  const dateWarning = $("dateWarning");
  const formError = $("formError");

  const pad = (n) => String(n).padStart(2, "0");
  const now = new Date();
  fechaInput.min = now.getFullYear() + "-" + pad(now.getMonth() + 1) + "-" + pad(now.getDate());

  const show = (el, text) => { el.textContent = text; el.hidden = false; };
  const hide = (el) => { el.hidden = true; };

  function validateDate(dStr) {
    hide(dateError);
    hide(dateWarning);
    if (!dStr) return false;
    if (dStr > DEADLINE) {
      show(dateError, "Fecha fuera de plazo: la fecha límite de recepción es el 15 de enero de 2027.");
      return false;
    }
    if (dStr < fechaInput.min) {
      show(dateError, "Esa fecha ya pasó. Elige una fecha a partir de hoy.");
      return false;
    }
    if (BLOCKED_DATES.includes(dStr)) {
      show(dateError, "Fecha inhábil: del 31/12/2026 al 04/01/2027 no hay recepción. " + REOPEN_TEXT);
      return false;
    }
    const p = dStr.split("-").map(Number);
    const dow = new Date(p[0], p[1] - 1, p[2]).getDay();
    if (dow === 0 || dow === 6) {
      show(dateError, "Sábados y domingos cerrado. Selecciona un día de lunes a viernes.");
      return false;
    }
    if (dow === 4 || dow === 5) {
      show(dateWarning, "Nota operativa: jueves y viernes aumenta la carga de operativos de fin de semana. Confirma que tu turno te permita acudir.");
    }
    return true;
  }
  fechaInput.addEventListener("change", (e) => {
    if (!validateDate(e.target.value)) e.target.value = "";
  });

  // ---------- Envío: folio + WhatsApp ----------
  const form = $("amparoForm");
  const okPanel = $("okPanel");
  const requiredIds = ["nombre", "grado", "municipio", "adscripcion", "nomina", "domicilio", "telefono", "correo", "fechaCita", "bloqueHorario"];

  requiredIds.forEach((id) => {
    $(id).addEventListener("input", () => $(id).classList.remove("is-invalid"));
    $(id).addEventListener("change", () => $(id).classList.remove("is-invalid"));
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    hide(formError);
    const v = (id) => $(id).value.trim();

    const missing = requiredIds.filter((id) => !v(id));
    requiredIds.forEach((id) => $(id).classList.toggle("is-invalid", missing.includes(id)));
    if (missing.length) {
      show(formError, "Completa todos los campos obligatorios marcados con (*).");
      $(missing[0]).focus();
      return;
    }
    if (!/^\d{10}$/.test(v("telefono"))) {
      $("telefono").classList.add("is-invalid");
      show(formError, "Ingresa un teléfono celular válido a 10 dígitos.");
      $("telefono").focus();
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v("correo"))) {
      $("correo").classList.add("is-invalid");
      show(formError, "Ingresa un correo electrónico válido.");
      $("correo").focus();
      return;
    }
    if (!validateDate(v("fechaCita"))) { fechaInput.focus(); return; }
    if (document.querySelectorAll(".doc-check:checked").length < 4) {
      show(formError, "Marca los 4 documentos PDF en el checklist antes de continuar.");
      return;
    }

    const folio = "SLP-0706-" + Math.floor(1000 + Math.random() * 9000);
    const f = v("fechaCita").split("-");
    const fechaMex = f[2] + "/" + f[1] + "/" + f[0];

    const lineas = [
      "*REGISTRO AMPARO DECRETO 0706 - SLP*",
      "*FOLIO ÚNICO:* " + folio,
      "",
      "*DATOS DEL ELEMENTO:*",
      "• *Nombre:* " + v("nombre"),
      "• *Grado/Puesto:* " + v("grado"),
      "• *Municipio:* " + v("municipio"),
      "• *Adscripción:* " + v("adscripcion"),
      "• *No. Nómina:* " + v("nomina"),
      "• *Domicilio:* " + v("domicilio"),
      "• *Teléfono:* " + v("telefono"),
      "• *Correo:* " + v("correo"),
      "",
      "*CITA AGENDADA (Av. Tatanacho #738):*",
      "• *Fecha:* " + fechaMex,
      "• *Bloque:* " + v("bloqueHorario"),
      "",
      "*DOCUMENTOS LISTOS:*",
      "✅ 1. Recibo CFDI",
      "✅ 2. Nombramiento / Grado",
      "✅ 3. INE y Credencial CUIP",
      "✅ 4. Constancia CUP / C3",
      "",
      "_(Adjunto a continuación mis 4 archivos en PDF para revisión previa)_"
    ];
    const url = waUrl(lineas.join("\n"));

    $("displayFolio").textContent = folio;
    $("manualWa").href = url;
    okPanel.hidden = false;
    okPanel.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth", block: "center" });
    window.open(url, "_blank", "noopener");
  });

  // ---------- Aparición escalonada al hacer scroll ----------
  const revealSel = [
    ".section-head", ".dp-box", ".dp-step", ".dp-col-title", ".dp-acc",
    ".dp-form", ".hero-card"
  ].join(",");
  const items = Array.from(document.querySelectorAll(revealSel));

  document.querySelectorAll(".dp-check").forEach((ul) => {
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
