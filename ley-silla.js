document.addEventListener("DOMContentLoaded", () => {
  const WA_PHONE = "524445760050";
  const WA_BASE = "https://wa.me/";
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const UMA_DIARIA = 117.31; // UMA 2026 (INEGI). Actualizar cada febrero.

  const money = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 });
  const $ = (id) => document.getElementById(id);

  // Cifras que "ruedan" hasta su nuevo valor (directo si hay movimiento reducido)
  function tween(from, to, dur, onFrame) {
    if (prefersReduced || from === to) { onFrame(to); return 0; }
    const t0 = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - t0) / dur);
      const e = 1 - Math.pow(1 - p, 3);
      onFrame(from + (to - from) * e);
      if (p < 1) id = requestAnimationFrame(step);
    };
    let id = requestAnimationFrame(step);
    return id;
  }

  // ---------------- Cotizador Express Ley Silla 2027 ----------------
  // Precios propuestos (editar aquí). "market" = referencia de mercado alto en SLP.
  const SILLA_PLANS = {
    express: {
      label: "Paquete Express · Validación PC + Política de Pausas + RIT",
      items: [
        "Validación de Protección Civil: rutas de evacuación, anchos de pasillo y ubicación de sillas",
        "Política de pausas: 10 minutos cada 2.5 horas, con rol de descansos por área",
        "Acuerdo con las personas trabajadoras sobre dónde y cómo descansan, inscrito en el RIT (paso final del Anexo Único)",
        "Actualización del Reglamento Interior de Trabajo (RIT) con la regulación de pausas",
        "Dictamen ejecutivo de 1 página y carpeta lista para inspección"
      ],
      pyme: { min: 14900, max: 18900, marketMin: 19500, marketMax: 25000 },
      grande: { min: 21900, max: 27900, marketMin: 28000, marketMax: 36000, extra: "Cobertura de varios turnos y recorrido en todas las naves" }
    },
    blindaje: {
      label: "Blindaje Integral PC + Legal · Anexo Único + PIPC + NOM-030 + DC-3",
      items: [
        "Estudio puesto por puesto siguiendo el Anexo Único: quién puede trabajar sentado, dónde hay espacio para el asiento y cómo se organizan las pausas",
        "Fundamentación técnica de por qué un puesto no puede realizarse sentado ni admite asiento en el puesto (líneas continuas)",
        "Actualización del PIPC y croquis con zonas de descanso y señalética",
        "Integración en el diagnóstico NOM-030 y en las la Comisión de Seguridad e Higiene",
        "Reforma del RIT, formatos de entrega con valor probatorio y constancias DC-3"
      ],
      pyme: { min: 26900, max: 34900, marketMin: 34500, marketMax: 45000 },
      grande: { min: 39900, max: 52900, marketMin: 51000, marketMax: 68000, extra: "Cobertura de varios turnos y recorrido en todas las naves" }
    }
  };
  const SILLA_DC3 = { price: 4800, market: 6500, item: "Taller presencial de Ergonomía y Pausas Activas (DC-3 STPS)" };
  const sillaState = { nivel: "express", escala: "pyme", dc3: false };
  const sillaOptions = Array.from(document.querySelectorAll("[data-silla-nivel]"));
  const sillaScaleBtns = Array.from(document.querySelectorAll("[data-silla-escala]"));
  const sillaPrice = $("sillaPriceDisplay");
  const sillaMarket = $("sillaMarketDisplay");
  const sillaList = $("sillaIncludedList");
  const sillaDc3El = $("extraSillaDc3");
  let sillaShown = { min: 0, max: 0 };
  let sillaRange = "";
  let sillaTweens = [];

  function renderSilla() {
    const plan = SILLA_PLANS[sillaState.nivel];
    const tier = plan[sillaState.escala];
    let min = tier.min, max = tier.max, mMin = tier.marketMin, mMax = tier.marketMax;
    const items = [...plan.items];
    if (tier.extra) items.push(tier.extra);
    if (sillaState.dc3) {
      min += SILLA_DC3.price; max += SILLA_DC3.price;
      mMin += SILLA_DC3.market; mMax += SILLA_DC3.market;
      items.push("Adicional: " + SILLA_DC3.item);
    }
    sillaRange = money.format(min) + " - " + money.format(max) + " MXN pago único";
    if (sillaPrice) {
      sillaTweens.forEach(cancelAnimationFrame);
      const from = { ...sillaShown };
      const paint = (a, b) => {
        sillaPrice.innerHTML = money.format(Math.round(a)) + " – " + money.format(Math.round(b)) + " <small>MXN pago único</small>";
      };
      if (prefersReduced || (from.min === 0 && from.max === 0)) {
        paint(min, max);
      } else {
        const t0 = performance.now(), DUR = 550;
        const step = (now) => {
          const p = Math.min(1, (now - t0) / DUR), e = 1 - Math.pow(1 - p, 3);
          paint(from.min + (min - from.min) * e, from.max + (max - from.max) * e);
          if (p < 1) sillaTweens = [requestAnimationFrame(step)];
        };
        sillaTweens = [requestAnimationFrame(step)];
      }
      sillaShown = { min, max };
    }
    if (sillaMarket) {
      sillaMarket.innerHTML = "Promedio mercado alto SLP: <s>" + money.format(mMin) + " – " + money.format(mMax) + " MXN</s>";
    }
    if (sillaList) sillaList.innerHTML = items.map((i) => "<li>" + i + "</li>").join("");
    sillaCurrent = { label: plan.label, extras: sillaState.dc3 ? [SILLA_DC3.item] : [] };
  }
  let sillaCurrent = { label: "", extras: [] };

  sillaOptions.forEach((opt) => {
    opt.addEventListener("click", () => {
      sillaOptions.forEach((o) => o.classList.remove("is-selected"));
      opt.classList.add("is-selected");
      const radio = opt.querySelector("input[type='radio']");
      if (radio) radio.checked = true;
      sillaState.nivel = opt.dataset.sillaNivel;
      renderSilla();
    });
  });
  sillaScaleBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      sillaScaleBtns.forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      sillaState.escala = btn.dataset.sillaEscala;
      renderSilla();
    });
  });
  if (sillaDc3El) {
    sillaDc3El.addEventListener("change", (e) => {
      sillaState.dc3 = e.target.checked;
      renderSilla();
    });
  }

  const sendSillaBtn = $("sendSillaWaBtn");
  if (sendSillaBtn) {
    sendSillaBtn.addEventListener("click", () => {
      const empresaEl = $("sillaEmpresa"), contactoEl = $("sillaContacto");
      const empresa = empresaEl ? empresaEl.value.trim() : "";
      const contacto = contactoEl ? contactoEl.value.trim() : "";
      if (!empresa || !contacto) {
        alert("Por favor escribe el nombre de la Empresa/Planta y tu Nombre y Cargo para apartar la tarifa promocional.");
        (!empresa ? empresaEl : contactoEl)?.focus();
        return;
      }
      const d = new Date();
      const folio = "SIL-" + d.getFullYear() + String(d.getMonth() + 1).padStart(2, "0") + String(d.getDate()).padStart(2, "0") + "-" + Math.floor(1000 + Math.random() * 9000);
      const msg = [
        "SOLICITUD TARIFA PROMOCIONAL LEY SILLA 2027 · ABOGADOS EN DIRECTO & PC",
        "Folio: " + folio,
        "Empresa / Planta: " + empresa,
        "Solicitante: " + contacto,
        "Paquete: " + sillaCurrent.label,
        "Tamaño de planta: " + (sillaState.escala === "pyme" ? "PyME (hasta 100 colaboradores)" : "Mediana / Grande (más de 100 o varios turnos)"),
        sillaCurrent.extras.length ? "Adicionales: " + sillaCurrent.extras.join(", ") : "",
        "Inversión estimada: " + sillaRange + " (+ IVA)",
        "",
        "Quiero apartar la tarifa promocional y agendar el recorrido en planta."
      ].filter(Boolean).join("\n");
      window.open(WA_BASE + WA_PHONE + "?text=" + encodeURIComponent(msg), "_blank", "noopener");
    });
  }

  // ---------------- Simulador de exposición ----------------
  // Rango legal de multas laborales: 50 a 5,000 UMA (LFT arts. 994 y 1002). Las disposiciones de las sillas
  // no indican qué fracción aplica ni cómo se gradúa, por eso el rango es el mismo en todos los escenarios
  // y lo que cambia es la lectura. No inventar subrangos sin fuente oficial.
  const SIM_SCENARIOS = {
    omision: {
      min: 50, max: 5000,
      note: "Rango legal de multas laborales: 50 a 5,000 UMAS (arts. 994 y 1002 LFT). Las disposiciones no dicen cuál aplica ni cómo se gradúa: queda a la apreciación de la autoridad, que debe fundar y motivar su decisión."
    },
    rutas: {
      min: 50, max: 5000,
      note: "Con sillas sin validar rutas, además de la multa STPS puede haber observación o suspensión por Protección Civil, con paro de línea hasta liberar las salidas."
    },
    reincidencia: {
      min: 50, max: 5000,
      note: "Con antecedentes o queja previa, la autoridad puede ponderarlos al fijar el monto. Llegar con tu criterio documentado cambia la conversación y, si la multa no está fundada, abre la vía de impugnación."
    }
  };
  const simOps = $("simOperadores"), simOpsOut = $("simOperadoresOut"), simEsc = $("simEscenario");
  const simRango = $("simMultaRango"), simSillas = $("simSillasMin"), simNota = $("simNotaLegal");
  let simShown = { min: 0, max: 0, sillas: 0 }, simRaf = 0;

  function renderSim() {
    if (!simOps || !simEsc) return;
    const n = Number(simOps.value) || 0;
    const sc = SIM_SCENARIOS[simEsc.value] || SIM_SCENARIOS.omision;
    const min = sc.min * UMA_DIARIA, max = sc.max * UMA_DIARIA;
    // 10 min de pausa por cada 2.5 h de pie = 10/160 del tiempo en descanso; con descansos escalonados y margen x2
    const sillas = Math.max(2, Math.ceil(n * (10 / 160) * 2));
    if (simOpsOut) simOpsOut.textContent = n + " operadores";
    if (simNota) simNota.textContent = sc.note;
    const from = { ...simShown };
    const paint = (a, b, c) => {
      if (simRango) simRango.textContent = money.format(Math.round(a)) + " – " + money.format(Math.round(b));
      if (simSillas) simSillas.textContent = Math.round(c) + " sillas / puntos";
    };
    cancelAnimationFrame(simRaf);
    if (prefersReduced || (from.min === 0 && from.max === 0)) {
      paint(min, max, sillas);
    } else {
      const t0 = performance.now(), DUR = 600;
      const step = (now) => {
        const p = Math.min(1, (now - t0) / DUR), e = 1 - Math.pow(1 - p, 3);
        paint(from.min + (min - from.min) * e, from.max + (max - from.max) * e, from.sillas + (sillas - from.sillas) * e);
        if (p < 1) simRaf = requestAnimationFrame(step);
      };
      simRaf = requestAnimationFrame(step);
    }
    simShown = { min, max, sillas };
    if (simRango) {
      simRango.classList.remove("is-bump");
      void simRango.offsetWidth;
      if (!prefersReduced) simRango.classList.add("is-bump");
    }
  }
  if (simOps) simOps.addEventListener("input", renderSim);
  if (simEsc) simEsc.addEventListener("change", renderSim);

  const yearEl = $("yearActual");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  const waFloat = $("waFloatLink");
  if (waFloat) {
    waFloat.href = WA_BASE + WA_PHONE + "?text=" + encodeURIComponent("Hola, me interesa implementar la Ley Silla 2027 en mi planta en SLP.");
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

  function initQuoteReveal() {
    const items = Array.from(
      document.querySelectorAll(".section-head, .card, .cost-card, .ambig-card, .ambig-note, .quote-step, .cred-card, .footer-cta-bar, .hero-card")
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



  renderSilla();
  renderSim();
  initQuoteReveal();
  initCostCounters();
  initStripeSwitch();
  initGridBackgrounds();
});
