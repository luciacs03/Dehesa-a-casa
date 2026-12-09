/* =========================================================================
   Dehesa a Casa · ASISTENTE DE DUDAS (nivel 4 del encargo)
   -------------------------------------------------------------------------
   Por qué: de 150 mensajes, todos son de 5 temas (ficha) y Pablo y Rocío
   no tienen ninguna hora de noviembre a enero para contestarlos.

   Cómo funciona: no es una IA. Busca palabras clave de la pregunta en las
   PREGUNTAS de datos.js y devuelve la misma respuesta que la página de
   preguntas frecuentes. Si no encuentra nada, NO se inventa la respuesta:
   manda escribir al correo. No guarda ni envía lo que escribe el usuario.
   ========================================================================= */
"use strict";

(function () {
  const boton = document.getElementById("asistente-abrir");
  const panel = document.getElementById("asistente");
  const mensajes = document.getElementById("asistente-mensajes");
  const formulario = document.getElementById("asistente-form");
  const entrada = document.getElementById("asistente-texto");
  const sugerencias = document.getElementById("asistente-sugerencias");

  const NO_LO_SE = `<p>No tengo ese dato y prefiero no inventármelo. Escríbenos a <a href="mailto:${TIENDA.correo}">${TIENDA.correo}</a> (correo de muestra) y te contestamos.</p>`;
  const SALUDO = `<p>Hola. Respondo con la información de la tienda: envíos, cómo conservar el jamón, lotes para empresas, facturas, devoluciones y la caja mensual.</p>`;

  // Quita tildes y mayúsculas para comparar ("Envío" = "envio").
  const normalizar = texto => texto.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

  function responder(texto) {
    const t = normalizar(texto);
    if (/^\s*(hola|buenas|buenos dias|buenas tardes)\b/.test(t) && t.trim().split(/\s+/).length <= 3) return SALUDO;
    if (/\b(gracias)\b/.test(t)) return "<p>¡A ti! Si te surge otra duda, aquí estoy.</p>";
    let mejor = null;
    let puntos = 0;
    for (const pregunta of PREGUNTAS) {
      const aciertos = pregunta.claves.filter(clave => t.includes(clave)).length;
      if (aciertos > puntos) { mejor = pregunta; puntos = aciertos; }
    }
    return mejor ? mejor.respuesta : NO_LO_SE;
  }

  function anadirMensaje(html, quien) {
    const burbuja = document.createElement("div");
    burbuja.className = `mensaje mensaje-${quien}`;
    burbuja.innerHTML = html;
    mensajes.appendChild(burbuja);
    mensajes.scrollTop = mensajes.scrollHeight;
  }

  function preguntar(texto) {
    if (!texto.trim()) return;
    anadirMensaje(`<p>${esc(texto)}</p>`, "usuario");
    setTimeout(() => anadirMensaje(responder(texto), "asistente"), 250);
  }

  function abrir() {
    panel.hidden = false;
    boton.setAttribute("aria-expanded", "true");
    if (!mensajes.children.length) anadirMensaje(SALUDO, "asistente");
    entrada.focus();
  }
  function cerrar() {
    panel.hidden = true;
    boton.setAttribute("aria-expanded", "false");
    boton.focus();
  }

  // Botones rápidos con los 5 temas que más se preguntan.
  sugerencias.innerHTML = PREGUNTAS.slice(0, 5)
    .map(p => `<button type="button" class="chip" data-pregunta="${p.id}">${esc(p.pregunta)}</button>`).join("");

  boton.addEventListener("click", () => (panel.hidden ? abrir() : cerrar()));
  panel.querySelector("[data-cerrar]").addEventListener("click", cerrar);
  panel.addEventListener("keydown", e => { if (e.key === "Escape") cerrar(); });
  sugerencias.addEventListener("click", e => {
    const chip = e.target.closest("[data-pregunta]");
    if (!chip) return;
    const pregunta = PREGUNTAS.find(p => p.id === chip.dataset.pregunta);
    anadirMensaje(`<p>${esc(pregunta.pregunta)}</p>`, "usuario");
    setTimeout(() => anadirMensaje(pregunta.respuesta, "asistente"), 250);
  });
  formulario.addEventListener("submit", e => {
    e.preventDefault();
    preguntar(entrada.value);
    entrada.value = "";
  });
  // Si pulsa un enlace de una respuesta (por ejemplo "Ver lotes"), se cierra el panel.
  mensajes.addEventListener("click", e => { if (e.target.closest('a[href^="#"]')) cerrar(); });
})();
