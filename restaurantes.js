/* =========================================================
   restaurantes.js — lógica exclusiva de restaurantes.html
   (menú, fondos animados y franja viven en app.js)
   ========================================================= */
(function () {
  "use strict";

  const WA_PHONE = "524445760050";
  const WA_BASE = "https://wa.me/";
  const MAPS_QUERY = "Av. Tatanacho 738, Fraccionamiento Tangamanga, San Luis Potosi, SLP";
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const waUrl = (text, phone) => {
    const base = WA_BASE + (phone || WA_PHONE);
    return text ? base + "?text=" + encodeURIComponent(text) : base;
  };

  // ---------- Año del pie ----------
  const year = document.getElementById("yearActual");
  if (year) year.textContent = new Date().getFullYear();

  // ---------- WhatsApp y mapa ----------
  document.querySelectorAll(".js-rs-wa").forEach((el) => {
    el.setAttribute("href", waUrl(el.dataset.wa || "", el.dataset.waPhone));
    el.setAttribute("target", "_blank");
    el.setAttribute("rel", "noopener");
  });
  const float = document.getElementById("waFloatLink");
  if (float) {
    float.href = waUrl("Hola, solicito información para la Revisión Preventiva Gratuita de documentos de mi restaurante.");
  }
  const mapa = document.getElementById("linkMapaDespacho");
  if (mapa) {
    mapa.href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(MAPS_QUERY);
  }

  // ---------- Borradores: pestañas y copiar ----------
  const tabs = Array.from(document.querySelectorAll(".rs-tab"));
  const panels = Array.from(document.querySelectorAll(".rs-tpl"));
  function selectTab(tab, focus) {
    tabs.forEach((t) => {
      const on = t === tab;
      t.classList.toggle("is-active", on);
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.tabIndex = on ? 0 : -1;
    });
    panels.forEach((p) => {
      const on = p.id === tab.dataset.tpl;
      p.classList.toggle("is-active", on);
      p.hidden = !on;
    });
    if (focus) tab.focus();
  }
  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => selectTab(tab));
    tab.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      e.preventDefault();
      const next = tabs[(i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length];
      selectTab(next, true);
    });
  });

  const copyBtn = document.getElementById("btnCopiar");
  if (copyBtn) {
    const label = copyBtn.textContent;
    copyBtn.addEventListener("click", async () => {
      const active = document.querySelector(".rs-tpl.is-active");
      if (!active) return;
      const text = active.innerText;
      let ok = false;
      try {
        await navigator.clipboard.writeText(text);
        ok = true;
      } catch (e) {
        // Respaldo para navegadores o contextos sin permiso de portapapeles
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        try { ok = document.execCommand("copy"); } catch (err) { ok = false; }
        ta.remove();
      }
      copyBtn.textContent = ok ? "Formato copiado al portapapeles" : "No se pudo copiar: selecciona el texto manualmente";
      copyBtn.classList.toggle("is-done", ok);
      setTimeout(() => { copyBtn.textContent = label; copyBtn.classList.remove("is-done"); }, 2400);
    });
  }

  // ---------- Aparición escalonada al hacer scroll ----------
  const revealSel = [
    ".rs-context", ".rs-step", ".rs-table-wrap", ".rs-level", ".rs-banner",
    ".rs-timeline", ".rs-time", ".rs-templates", ".rs-dir", ".rs-aviso",
    ".hero-card",
    ".section-head"
  ].join(",");
  const items = Array.from(document.querySelectorAll(revealSel));

  // Numera los elementos de listas y puntos para escalonar las animaciones
  document.querySelectorAll(".rs-check, .rs-yes, .rs-no").forEach((ul) => {
    ul.querySelectorAll("li").forEach((li, i) => li.style.setProperty("--i", i));
  });
  document.querySelectorAll(".rs-time").forEach((el, i) => el.style.setProperty("--n", i));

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

  // ---------- Hoja imprimible: protocolo de puerta ----------
  function imprimirProtocolo() {
    const w = window.open("", "_blank");
    if (!w) {
      alert("Por favor permite las ventanas emergentes en tu navegador para generar el PDF imprimible.");
      return;
    }
    const html = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <title>Protocolo de puerta ante inspecciones - SLP</title>
  <style>
    @page { size: letter; margin: 0.45in; }
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: Arial, Helvetica, sans-serif; }
    body { color: #1E293B; font-size: 10pt; line-height: 1.38; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .header { background: #0F2942; color: #FFF; padding: 12px 16px; border-bottom: 5px solid #F5B700; display: flex; justify-content: space-between; align-items: center; }
    .header h1 { font-size: 14pt; }
    .header span { background: #F5B700; color: #0F2942; padding: 4px 10px; font-size: 8pt; font-weight: bold; border-radius: 4px; }
    .rule { background: #FFF4CC; border-left: 5px solid #F5B700; padding: 8px 12px; margin: 10px 0; font-size: 9.2pt; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 10px; }
    .box { border: 1px solid #CBD5E1; border-top: 3px solid #0F2942; border-radius: 4px; padding: 9px 11px; }
    .box h2 { font-size: 10pt; color: #0F2942; border-bottom: 1px solid #E2E8F0; padding-bottom: 4px; margin-bottom: 5px; }
    ul { padding-left: 16px; font-size: 9pt; }
    li { margin-bottom: 4px; }
    .script-box { background: #F8FAFC; border: 1px dashed #0F2942; padding: 8px 10px; font-size: 8.8pt; margin-bottom: 10px; border-radius: 4px; }
    table { width: 100%; border-collapse: collapse; font-size: 8.6pt; margin-bottom: 10px; }
    th { background: #0F2942; color: #FFF; padding: 6px 8px; text-align: left; }
    td { border: 1px solid #CBD5E1; padding: 6px 8px; vertical-align: top; }
    .footer-print { background: #0F2942; color: #E2E8F0; padding: 8px 12px; font-size: 8.2pt; border-radius: 4px; display: flex; justify-content: space-between; gap: 10px; }
    .footer-print strong { color: #F5B700; }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <h1>PROTOCOLO DE PUERTA ANTE INSPECCIONES · SLP</h1>
      <small>Guía rápida de actuación para gerentes y encargados de turno</small>
    </div>
    <span>PEGAR EN CAJA / OFICINA</span>
  </div>

  <div class="rule">
    <strong>REGLA DE ORO (ART. 16 CONSTITUCIONAL):</strong> Ningún inspector puede entrar sin <strong>orden escrita en original, fundada y motivada</strong>. La policía <strong>NO</strong> tiene facultades para pedir licencias, revisar cocinas ni levantar actas administrativas.
  </div>

  <div class="grid">
    <div class="box">
      <h2>1. Contención y grabación (minuto 0)</h2>
      <ul>
        <li>Solo el gerente o encargado atiende en la entrada.</li>
        <li><strong>Graba en video y audio desde el inicio:</strong> es tu derecho legal grabar a servidores públicos en funciones.</li>
        <li>Respalda de inmediato las grabaciones del sistema CCTV.</li>
        <li>Mantén la calma; nunca opongas resistencia física.</li>
      </ul>
    </div>
    <div class="box">
      <h2>2. Verificación documental (minuto 1)</h2>
      <ul>
        <li>Exige y fotografía la <strong>orden de visita original</strong> (firma autógrafa, fecha de hoy, nombre, domicilio exacto y objeto específico). <em>No valen simples "oficios de comisión".</em></li>
        <li>Exige y fotografía las <strong>credenciales vigentes</strong> de los inspectores.</li>
      </ul>
    </div>
    <div class="box">
      <h2>3. Límites a policía / Guardia Civil</h2>
      <ul>
        <li>Pregunta al mando su nombre, cargo, motivo y número de unidad.</li>
        <li>Deja grabado que es un <strong>restaurante familiar sin violencia</strong> y solicita que los elementos armados permanezcan en el exterior.</li>
      </ul>
    </div>
    <div class="box">
      <h2>4. Testigos y cierre del acta</h2>
      <ul>
        <li>Nombra <strong>2 testigos</strong> para acompañar todo el recorrido.</li>
        <li>Entrega <strong>solo copias simples</strong>, nunca permisos originales.</li>
        <li>Antes de firmar, exige escribir en el acta si hubo intimidación, falta de orden o policías sin identificarse. Exige tu copia autógrafa.</li>
      </ul>
    </div>
  </div>

  <div class="script-box">
    <strong>FRASES CLAVE PARA DECIR EN VIDEO:</strong><br>
    • <em>Si no traen orden escrita:</em> "Con fundamento en el artículo 16 Constitucional, no autorizo el ingreso por falta de mandamiento escrito fundado y motivado."<br>
    • <em>Para asentar en el acta al finalizar:</em> "Se hace constar bajo protesta que durante la diligencia ingresaron elementos armados sin identificarse generando intimidación, reservándose los derechos legales."
  </div>

  <table>
    <thead>
      <tr>
        <th style="width:22%;">Autoridad</th>
        <th style="width:39%;">SÍ puede hacer</th>
        <th style="width:39%;">NO puede hacer</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Inspectores</strong><br>(Coepris / PC / Comercio)</td>
        <td>Revisar únicamente lo indicado en la orden escrita y levantar acta ante 2 testigos.</td>
        <td>Entrar sin orden escrita dirigida a tu local, revisar áreas no autorizadas o pedir dádivas.</td>
      </tr>
      <tr>
        <td><strong>Policía / Guardia Civil</strong></td>
        <td>Actuar en flagrancia/emergencia o resguardar el exterior si hay solicitud formal.</td>
        <td>Entrar con armas largas y rostros cubiertos sin reporte violento, ni pedir documentos del negocio.</td>
      </tr>
    </tbody>
  </table>

  <div class="footer-print">
    <div><strong>Directorio SLP:</strong> CANIRAC: 444 226 4722 · CEDH SLP: 444 198 5000 / 800 263 9955 · Emergencias: 911</div>
    <div><strong>Revisión preventiva gratuita:</strong> Abogados en Directo · Av. Tatanacho 738 · WA: <strong>444 576 0050</strong></div>
  </div>

  <script>
    window.onload = function () {
      setTimeout(function () { window.print(); }, 250);
    };
  <\/script>
</body>
</html>`;
    w.document.open();
    w.document.write(html);
    w.document.close();
  }

  const printBtn = document.getElementById("btnImprimir");
  if (printBtn) printBtn.addEventListener("click", imprimirProtocolo);
})();
