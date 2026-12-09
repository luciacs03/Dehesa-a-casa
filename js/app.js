/* =========================================================================
   Dehesa a Casa · LÓGICA DE LA WEB
   -------------------------------------------------------------------------
   Es una web de una sola página: cada "página" es una función que devuelve
   HTML y se elige con lo que va detrás de la # en la dirección
   (#tienda, #carrito, #empresas...). Así funciona en GitHub Pages sin
   servidor y los enlaces de las publicaciones siguen valiendo.

   Índice:
     1. Utilidades
     2. Datos guardados en el navegador (carrito y pedidos)
     3. Carrito
     4. Piezas reutilizables (tarjetas, resumen...)
     5. Páginas
     6. Acciones (botones y formularios)
     7. Navegación
   ========================================================================= */
"use strict";

/* ---------- 1. Utilidades ---------- */
const $ = (selector, raiz = document) => raiz.querySelector(selector);
const eur = n => n.toLocaleString("es-ES", { style: "currency", currency: "EUR" });
const esc = texto => String(texto ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const fechaLarga = iso => new Date(iso).toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" });
const hoyISO = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };
const producto = id => PRODUCTOS.find(p => p.id === id);
const muestra = (texto = "precio de muestra") => `<span class="etiqueta">${texto}</span>`;
// Para textos de reclamo: "60 €" en vez de "60,00 €".
const eurCorto = n => Number.isInteger(n) ? `${n} €` : eur(n);

/* ---------- 2. Datos guardados en el navegador ----------
   Estructura de datos (para la defensa):
   · carrito  → { idProducto: cantidad }                     (clave dac_carrito)
   · pedidos  → lista de pedidos y reservas de lotes          (clave dac_pedidos)
       pedido: { id, tipo:"pedido", fecha, cliente:{nombre, correo, direccion},
                 lineas:[{id, nombre, precio, cantidad}], productos, envio, total,
                 pago, factura, suscripcion, origen, estado, anuladoEl }
       lotes:  { id, tipo:"lotes", fecha, empresa, correo, lote, unidades,
                 fechaEntrega, prioridad, factura, total, origen, estado, anuladoEl }
   · estado: "confirmado" | "recibida" → "anulado" al anular (no se borra:
     queda el historial). Todo se guarda en localStorage de ESTE navegador. */
const CLAVES = { carrito: "dac_carrito", pedidos: "dac_pedidos" };

function leer(clave, porDefecto) {
  try { return JSON.parse(localStorage.getItem(clave)) ?? porDefecto; } catch { return porDefecto; }
}
function guardar(clave, valor) {
  try { localStorage.setItem(clave, JSON.stringify(valor)); } catch { /* modo privado: la web sigue funcionando */ }
}

let carrito = leer(CLAVES.carrito, {});
let pedidos = leer(CLAVES.pedidos, []);
// Si un producto desaparece del catálogo, se quita del carrito guardado.
for (const id of Object.keys(carrito)) if (!producto(id) || !(carrito[id] > 0)) delete carrito[id];

/* Origen: las publicaciones de redes enlazan con ?origen=... (por ejemplo
   ?origen=lanzamiento#tienda). Se guarda en cada pedido para saber qué
   publicación ha funcionado. */
function origenActual() {
  try {
    const desdeEnlace = new URLSearchParams(location.search).get("origen");
    if (desdeEnlace) sessionStorage.setItem("dac_origen", desdeEnlace.slice(0, 40));
    return sessionStorage.getItem("dac_origen") || "directo";
  } catch { return "directo"; }
}
origenActual();

function nuevoId(prefijo) {
  const numeros = pedidos.filter(p => p.id.startsWith(prefijo)).map(p => Number(p.id.split("-")[1]) || 0);
  return `${prefijo}-${String(Math.max(0, ...numeros) + 1).padStart(4, "0")}`;
}

/* ---------- 3. Carrito ---------- */
function totales() {
  let productos = 0;
  for (const [id, cantidad] of Object.entries(carrito)) productos += producto(id).precio * cantidad;
  const { gratisDesde, coste } = TIENDA.envio;
  const envio = productos === 0 || productos >= gratisDesde ? 0 : coste;
  return { productos, envio, total: productos + envio, faltan: Math.max(0, gratisDesde - productos) };
}
const unidades = () => Object.values(carrito).reduce((a, b) => a + b, 0);

function guardarCarrito() {
  guardar(CLAVES.carrito, carrito);
  const n = unidades();
  $("#contador").textContent = n;
  $("#boton-carrito").setAttribute("aria-label", `Carrito, ${n} ${n === 1 ? "producto" : "productos"}`);
}

function anadir(id) {
  const p = producto(id);
  if (!p) return;
  if (p.suscripcion && carrito[id]) { mostrarAviso(id, "La caja mensual ya está en tu carrito."); return; }
  carrito[id] = (carrito[id] || 0) + 1;
  guardarCarrito();
  if (p.suscripcion) pintar(false); // la página de la caja cambia su botón a "ir a pagar"
  mostrarAviso(id);
}

function cambiarCantidad(id, cambio) {
  const p = producto(id);
  if (!p || !carrito[id]) return;
  carrito[id] += cambio;
  if (p.suscripcion) carrito[id] = Math.min(carrito[id], 1);
  if (carrito[id] <= 0) delete carrito[id];
  guardarCarrito();
  pintar(false);
}

/* Aviso que aparece al añadir: enseña el envío al momento (decisión 2). */
let temporizadorAviso;
function mostrarAviso(id, mensaje) {
  const p = producto(id);
  const t = totales();
  const caja = $("#aviso-carrito");
  caja.innerHTML = `
    <div class="aviso-cabecera">${simbolo("ok", "simbolo simbolo-ok")}
      <p><strong>${mensaje ? esc(mensaje) : `Añadido: ${esc(p.nombre)}`}</strong></p>
      <button class="boton-icono" type="button" data-accion="cerrar-aviso" aria-label="Cerrar aviso">${simbolo("cerrar")}</button>
    </div>
    <p class="aviso-envio">Llevas ${eur(t.productos)}. ${t.faltan > 0 ? `Te faltan <strong>${eur(t.faltan)}</strong> para el envío gratis.` : "<strong>Tienes envío gratis.</strong>"}</p>
    <div class="aviso-acciones">
      <button class="boton boton-secundario" type="button" data-accion="cerrar-aviso">Seguir comprando</button>
      <a class="boton boton-compra" href="#carrito">Ver carrito</a>
    </div>`;
  clearTimeout(temporizadorAviso);
  clearTimeout(temporizadorOcultar);
  caja.hidden = false;
  void caja.offsetWidth; // fuerza al navegador a pintarlo antes de animarlo
  caja.classList.add("visible");
  document.body.classList.add("con-aviso");
  temporizadorAviso = setTimeout(cerrarAviso, 9000);
}
let temporizadorOcultar;
function cerrarAviso() {
  const caja = $("#aviso-carrito");
  clearTimeout(temporizadorAviso);
  caja.classList.remove("visible");
  document.body.classList.remove("con-aviso");
  clearTimeout(temporizadorOcultar);
  temporizadorOcultar = setTimeout(() => { caja.hidden = true; }, 250);
}

/* ---------- 4. Piezas reutilizables ---------- */
const textoEnvio = () =>
  `Envío gratis desde ${eurCorto(TIENDA.envio.gratisDesde)}; si no, ${eur(TIENDA.envio.coste)} ${muestra("muestra")}. Llega en ${TIENDA.envio.plazo} ${muestra("muestra")}.`;

function tarjetaProducto(p) {
  return `<article class="tarjeta">
    <a class="tarjeta-imagen fondo-${p.icono}" href="#p-${p.id}" tabindex="-1" aria-hidden="true">${dibujo(p.icono)}</a>
    <div class="tarjeta-cuerpo">
      <h3><a href="#p-${p.id}">${esc(p.nombre)}</a></h3>
      <p>${esc(p.corto)}</p>
      <p class="precio">${eur(p.precio)}${p.suscripcion ? "<small> al mes</small>" : ""} ${p.muestra ? muestra() : ""}</p>
      ${p.suscripcion
        ? `<a class="boton boton-compra" href="#caja">Ver la caja mensual</a>`
        : `<button class="boton boton-compra" type="button" data-accion="anadir" data-id="${p.id}">Añadir al carrito</button>`}
    </div>
  </article>`;
}

const rejillaProductos = (lista = PRODUCTOS.filter(p => !p.suscripcion)) =>
  `<div class="rejilla-productos">${lista.map(tarjetaProducto).join("")}</div>`;

const listaInstrucciones = () =>
  `<ol class="instrucciones">${INSTRUCCIONES_JAMON.map(t => `<li>${esc(t)}</li>`).join("")}</ol>`;

function bloquePrivacidad() {
  return `<div class="privacidad-form">
    <label class="casilla"><input type="checkbox" name="privacidad" required> He leído y acepto el aviso de privacidad</label>
    <details class="aviso-plegable"><summary>Leer el aviso de privacidad aquí</summary>${PRIVACIDAD}</details>
  </div>`;
}

function barraEnvio(t) {
  const porcentaje = Math.min(100, Math.round((t.productos / TIENDA.envio.gratisDesde) * 100));
  return `<div class="envio-progreso">
    <p>${t.faltan > 0 ? `Te faltan <strong>${eur(t.faltan)}</strong> para el envío gratis.` : `<strong>Tienes envío gratis.</strong>`}</p>
    <div class="barra" role="progressbar" aria-label="Camino al envío gratis" aria-valuemin="0" aria-valuemax="${TIENDA.envio.gratisDesde}" aria-valuenow="${Math.min(t.productos, TIENDA.envio.gratisDesde)}"><span style="width:${porcentaje}%"></span></div>
  </div>`;
}

const ESTADOS = {
  confirmado: ["Confirmado", "estado-ok"],
  recibida: ["Reserva recibida", "estado-ok"],
  anulado: ["Anulado", "estado-anulado"]
};
const insigniaEstado = estado => { const [texto, clase] = ESTADOS[estado] || [estado, ""]; return `<span class="estado ${clase}">${texto}</span>`; };

/* ---------- 5. Páginas ----------
   Cada página devuelve { titulo, html }. El título va a la pestaña del navegador. */
const PAGINAS = {
  inicio: () => ({
    titulo: "",
    html: `
    <section class="portada">
      <div class="contenedor portada-in">
      <div class="portada-texto">
        <h1><span class="antetitulo">Jamón, quesos, pimentón y aceite de Extremadura</span>
          Doce productores pequeños, una sola tienda: la dehesa en tu mesa</h1>
        <p class="entradilla">Rocío trata con los productores y Pablo prepara cada envío. Tú ves lo que cuesta y cuándo llega antes de dar ningún dato.</p>
        <div class="acciones">
          <a class="boton boton-compra boton-grande" href="#tienda">Ver productos</a>
          <a class="boton boton-secundario boton-grande" href="#empresas">Lotes para empresas</a>
        </div>
      </div>
      <div class="bodegon" aria-hidden="true">
        ${["jamon", "queso", "aceite", "pimenton"].map(i => `<div class="fondo-${i}">${dibujo(i)}</div>`).join("")}
      </div>
      </div>
      ${paisajeDehesa()}
    </section>

    <section class="banda-verde" aria-label="Por qué comprar aquí">
      <ul class="contenedor ventajas">
        <li>${simbolo("camion")}<h2>Envío gratis desde ${eurCorto(TIENDA.envio.gratisDesde)}</h2><p>Y si no llegas, ves lo que cuesta antes de dar tus datos.</p></li>
        <li>${simbolo("lista")}<h2>Tu jamón, bien cuidado</h2><p>Cada jamón llega con instrucciones de corte y conservación.</p></li>
        <li>${simbolo("hoja")}<h2>Solo comida de la dehesa</h2><p>Sin recuerdos ni regalos: solo lo que hacen nuestros 12 productores.</p></li>
      </ul>
    </section>

    <section class="seccion contenedor">
      <div class="seccion-cabecera"><h2>Nuestros productos</h2><a class="enlace-flecha" href="#tienda">Ver toda la tienda</a></div>
      ${rejillaProductos()}
    </section>

    <section class="seccion contenedor dos-columnas">
      <article class="bloque bloque-crema">
        <div class="bloque-dibujo">${dibujo("caja")}</div>
        <h2>Caja mensual: la dehesa, todo el año</h2>
        <p>Cada mes, una selección distinta de nuestros productores. La anulas cuando quieras.</p>
        <a class="boton boton-secundario" href="#caja">Ver la caja mensual</a>
      </article>
      <article class="bloque bloque-crema">
        <div class="bloque-dibujo">${dibujo("aceite")}</div>
        <h2>¿Lo pruebas antes que nadie?</h2>
        <p>De febrero a octubre, algunos pedidos llevan una muestra de lo nuevo de nuestros productores.</p>
        <a class="boton boton-secundario" href="#novedades">Lo nuevo de nuestros productores</a>
      </article>
    </section>

    <section class="banda-verde banda-empresas">
      <div class="contenedor empresas-aviso">
        <div><p class="antetitulo">Para empresas</p>
          <h2>¿Regalos de Navidad para su equipo?</h2>
          <p>Reserve antes del 31 de octubre: le apartamos el jamón y preparamos su pedido antes que los demás.</p></div>
        <a class="boton boton-claro" href="#empresas">Ver lotes para empresas</a>
      </div>
    </section>

    <section class="seccion contenedor quienes">
      <div class="quienes-logo">${LOGO}</div>
      <div><h2>Quiénes somos</h2>
        <p>Somos Pablo y Rocío. Rocío trata con los 12 productores pequeños con los que trabajamos y Pablo prepara cada envío.</p>
        <p class="lema">«El jamón bueno no se rebaja».</p></div>
    </section>`
  }),

  tienda: () => ({
    titulo: "Tienda",
    html: `<div class="contenedor pagina">
      <header class="pagina-cabecera"><h1>Tienda</h1>
        <p class="entradilla">Todo viene de 12 productores pequeños de Extremadura. ${textoEnvio()}</p></header>
      ${rejillaProductos()}
      <a class="tienda-caja" href="#caja">${dibujo("caja")}<span><strong>Caja mensual</strong> Una selección distinta cada mes, ${eur(producto("caja").precio)} al mes ${muestra()}</span></a>
    </div>`
  }),

  producto: id => {
    const p = producto(id);
    if (!p) return PAGINAS.noEncontrada();
    if (p.suscripcion) return PAGINAS.caja();
    return {
      titulo: p.nombre,
      html: `<div class="contenedor pagina">
        <nav class="migas" aria-label="Estás en"><a href="#tienda">Tienda</a> <span aria-hidden="true">›</span> <span>${esc(p.nombre)}</span></nav>
        <div class="ficha">
          <div class="ficha-imagen fondo-${p.icono}">${dibujo(p.icono, "icono-producto", "Dibujo de " + p.nombre)}</div>
          <div class="ficha-texto">
            <h1>${esc(p.nombre)}</h1>
            <p class="precio precio-grande">${eur(p.precio)} ${p.muestra ? muestra() : ""}</p>
            <p>${esc(p.largo)}</p>
            <button class="boton boton-compra boton-grande" type="button" data-accion="anadir" data-id="${p.id}">Añadir al carrito</button>
            <div class="caja-envio">${simbolo("reloj")}<p>${textoEnvio()}</p></div>
          </div>
        </div>
        ${p.instrucciones ? `<section class="seccion-estrecha"><h2>Cómo cortar y conservar el jamón</h2>${listaInstrucciones()}<p class="nota">Estas instrucciones van impresas con cada jamón.</p></section>` : ""}
      </div>`
    };
  },

  caja: () => {
    const p = producto("caja");
    const enCarrito = Boolean(carrito.caja);
    return {
      titulo: "Caja mensual",
      html: `<div class="contenedor pagina">
        <div class="ficha">
          <div class="ficha-imagen fondo-caja">${dibujo("caja", "icono-producto", "Dibujo de la caja mensual")}</div>
          <div class="ficha-texto">
            <p class="antetitulo">Suscripción</p>
            <h1>Caja mensual</h1>
            <p class="precio precio-grande">${eur(p.precio)}<small> al mes</small> ${muestra()}</p>
            <p>${esc(p.largo)}</p>
            ${enCarrito
              ? `<a class="boton boton-compra boton-grande" href="#carrito">Ya está en tu carrito: ir a pagar</a>`
              : `<button class="boton boton-compra boton-grande" type="button" data-accion="anadir" data-id="caja">Suscribirme a la caja</button>`}
            <div class="caja-envio">${simbolo("camion")}<p>Como la caja cuesta menos de ${eurCorto(TIENDA.envio.gratisDesde)}, cada envío cuesta ${eur(TIENDA.envio.coste)} ${muestra("muestra")}. Si la juntas con otros productos hasta ${eurCorto(TIENDA.envio.gratisDesde)}, el primer envío es gratis.</p></div>
          </div>
        </div>
        <section class="seccion-estrecha"><h2>Cómo funciona</h2>
          <ol class="pasos">
            <li><strong>Te suscribes</strong> desde aquí, sin registrarte.</li>
            <li><strong>Cada mes</strong> te llega una selección distinta de nuestros productores.</li>
            <li><strong>La anulas cuando quieras</strong> desde «Mis pedidos».</li>
          </ol>
          <p class="nota">El contenido y el precio de la caja son de muestra.</p>
        </section>
      </div>`
    };
  },

  novedades: () => ({
    titulo: "Lo nuevo de nuestros productores",
    html: `<div class="contenedor pagina">
      <header class="pagina-cabecera"><h1>Lo nuevo de nuestros productores</h1>
        <p class="entradilla">Cuando uno de nuestros productores consigue un producto mejor, metemos una muestra pequeña en algunos pedidos para que la pruebes antes de que salga a la venta.</p></header>
      <ol class="pasos pasos-horizontal">
        <li><strong>Un productor mejora</strong> uno de sus productos.</li>
        <li><strong>De febrero a octubre</strong>, algunos pedidos llevan una muestra.</li>
        <li><strong>Si te gusta</strong>, lo encuentras aquí cuando sale a la venta.</li>
      </ol>
      <article class="bloque bloque-crema novedad">
        <div class="bloque-dibujo">${dibujo("aceite")}</div>
        <div><span class="etiqueta">Ejemplo de muestra</span>
          <h2>Aceite de una nueva cosecha</h2>
          <p>Aquí contaremos quién lo hace y qué tiene de especial.</p></div>
      </article>
      <p class="nota">Las muestras se envían de febrero a octubre, hasta agotar existencias. No se envían de noviembre a enero ni son de jamón.</p>
      <p><a class="boton boton-secundario" href="#tienda">Ver la tienda</a></p>
    </div>`
  }),

  empresas: () => {
    const { dia, mes } = TIENDA.reservaEmpresas;
    return {
      titulo: "Lotes para empresas",
      html: `<div class="contenedor pagina">
        <header class="pagina-cabecera"><p class="antetitulo">Para empresas</p><h1>Lotes de Navidad para su equipo</h1>
          <p class="entradilla">Lotes de ${eurCorto(LOTES[0].precio)} a ${eurCorto(LOTES[LOTES.length - 1].precio)} con productos de nuestros 12 productores. Puede solicitar factura.</p></header>
        <div class="destacado">
          <h2>Reserve antes del ${dia} de ${nombreMes(mes)}</h2>
          <p>Le apartamos el jamón y preparamos sus lotes antes que los demás pedidos.</p>
          <p class="nota">La fecha de entrega que indique es una preferencia, no una fecha garantizada.</p>
        </div>
        <h2>Elija su lote</h2>
        <ul class="lotes">${LOTES.map(l => `<li><h3>${esc(l.nombre)}</h3><p class="nota">Precio por lote ${l.muestra ? muestra() : ""}</p></li>`).join("")}</ul>

        <form class="formulario" data-form="lotes" novalidate>
          <h2>Solicite su reserva</h2>
          <div class="campos-2">
            <label>Empresa<input name="empresa" autocomplete="organization" required maxlength="80"></label>
            <label>Correo de contacto<input name="correo" type="email" autocomplete="email" required maxlength="80"></label>
            <label>Lote<select name="lote">${LOTES.map(l => `<option value="${l.id}">${esc(l.nombre)}${l.muestra ? " (muestra)" : ""}</option>`).join("")}</select></label>
            <label>Número de lotes<input name="unidades" type="number" inputmode="numeric" min="1" max="500" value="10" required></label>
            <label>Fecha de entrega preferida<input name="fechaEntrega" type="date" min="${hoyISO()}" required></label>
          </div>
          <label class="casilla"><input type="checkbox" name="factura" checked> Necesitamos factura</label>
          <p class="total-lotes" id="total-lotes" role="status"></p>
          ${bloquePrivacidad()}
          <p class="error-form" role="alert" hidden></p>
          <button class="boton boton-compra boton-grande" type="submit">Solicitar la reserva</button>
        </form>
      </div>`
    };
  },

  preguntas: () => ({
    titulo: "Preguntas frecuentes",
    html: `<div class="contenedor pagina pagina-estrecha">
      <header class="pagina-cabecera"><h1>Preguntas frecuentes</h1>
        <p class="entradilla">Ordenadas por lo que más nos preguntáis.</p></header>
      <div class="preguntas">${PREGUNTAS.map((q, i) => `<details ${i === 0 ? "open" : ""}><summary>${esc(q.pregunta)}</summary><div class="respuesta">${q.respuesta}</div></details>`).join("")}</div>
      <p class="nota">¿No está tu duda? Pregunta al asistente (abajo a la derecha) o escríbenos a <a href="mailto:${TIENDA.correo}">${TIENDA.correo}</a> ${muestra("correo de muestra")}.</p>
    </div>`
  }),

  carrito: () => {
    const lineas = Object.entries(carrito);
    if (!lineas.length) {
      return { titulo: "Carrito", html: `<div class="contenedor pagina pagina-estrecha vacio">
        ${simbolo("bolsa", "simbolo simbolo-grande")}<h1>Tu carrito está vacío</h1>
        <p>Envío gratis desde ${eurCorto(TIENDA.envio.gratisDesde)}.</p><a class="boton boton-compra boton-grande" href="#tienda">Ir a la tienda</a></div>` };
    }
    const t = totales();
    return {
      titulo: "Carrito",
      html: `<div class="contenedor pagina">
        <header class="pagina-cabecera"><h1>Tu pedido</h1><p class="entradilla">No hace falta registrarse.</p></header>
        <div class="carrito-rejilla">
          <div class="carrito-lineas">
            <ul class="lineas">${lineas.map(([id, cantidad]) => {
              const p = producto(id);
              return `<li class="linea">
                <div class="linea-imagen fondo-${p.icono}">${dibujo(p.icono)}</div>
                <div class="linea-texto"><a href="#p-${p.id}">${esc(p.nombre)}</a>
                  <span class="nota">${eur(p.precio)}${p.suscripcion ? " al mes" : " la unidad"}</span></div>
                <div class="cantidad">
                  <button type="button" class="boton-icono" data-accion="menos" data-id="${id}" aria-label="Quitar un ${esc(p.nombre)}">−</button>
                  <span aria-live="polite">${cantidad}</span>
                  <button type="button" class="boton-icono" data-accion="mas" data-id="${id}" aria-label="Añadir otro ${esc(p.nombre)}" ${p.suscripcion ? "disabled" : ""}>+</button>
                </div>
                <strong class="linea-total">${eur(p.precio * cantidad)}</strong>
              </li>`;
            }).join("")}</ul>
            <a class="enlace-flecha enlace-volver" href="#tienda">Seguir comprando</a>
          </div>

          <!-- Decisión 2: el envío, el total y el plazo se ven ANTES de pedir datos -->
          <aside class="resumen" aria-label="Resumen del pedido">
            <h2>Resumen</h2>
            <dl>
              <div><dt>Productos</dt><dd>${eur(t.productos)}</dd></div>
              <div><dt>Envío</dt><dd>${t.envio ? eur(t.envio) + " " + muestra("muestra") : "Gratis"}</dd></div>
              <div class="resumen-total"><dt>Total</dt><dd>${eur(t.total)}</dd></div>
            </dl>
            ${barraEnvio(t)}
            <p class="con-icono resumen-plazo">${simbolo("reloj")}<span>Llega en ${TIENDA.envio.plazo} ${muestra("muestra")}</span></p>
          </aside>

            <form class="formulario carrito-form" data-form="pedido" novalidate>
              <h2>Tus datos para el envío</h2>
              <label>Nombre y apellidos<input name="nombre" autocomplete="name" required maxlength="80"></label>
              <label>Correo<input name="correo" type="email" autocomplete="email" required maxlength="80">
                <span class="ayuda">Para mandarte la confirmación (simulada).</span></label>
              <label>Dirección completa<input name="direccion" autocomplete="street-address" required maxlength="160">
                <span class="ayuda">Calle, número, código postal y ciudad.</span></label>
              <label class="casilla"><input type="checkbox" name="factura"> Necesito factura</label>

              <fieldset class="pago">
                <legend>Forma de pago <span class="etiqueta">simulado</span></legend>
                ${["Tarjeta", "Bizum", "Transferencia"].map((m, i) => `<label class="opcion"><input type="radio" name="pago" value="${m}" ${i === 0 ? "checked" : ""}> ${m}</label>`).join("")}
                <p class="ayuda">${simbolo("candado")} Es una simulación: no se cobra nada y no te pedimos datos bancarios.</p>
              </fieldset>

              ${bloquePrivacidad()}
              <p class="error-form" role="alert" hidden></p>
              <button class="boton boton-compra boton-grande boton-ancho" type="submit">Pagar ${eur(t.total)} y confirmar <span class="nota-boton">(pago simulado)</span></button>
            </form>
        </div>
      </div>`
    };
  },

  confirmacion: id => {
    const p = pedidos.find(x => x.id === id);
    if (!p) return PAGINAS.noEncontrada();
    if (p.tipo === "lotes") {
      const { dia, mes } = TIENDA.reservaEmpresas;
      return {
        titulo: "Reserva recibida",
        html: `<div class="contenedor pagina pagina-estrecha confirmacion">
          ${simbolo("ok", "simbolo simbolo-grande simbolo-ok")}
          <h1>Hemos recibido su reserva ${esc(p.id)}</h1>
          <p class="entradilla">${p.unidades} × ${esc(p.lote)} para ${esc(p.empresa)}. Total estimado: <strong>${eur(p.total)}</strong>.</p>
          <div class="destacado destacado-suave">${p.prioridad
            ? `<p><strong>Su reserva tiene prioridad:</strong> le apartamos el jamón y prepararemos su pedido antes que los demás.</p>`
            : `<p>Esta solicitud llega después del ${dia} de ${nombreMes(mes)}, así que se preparará por orden de llegada. <strong>Para la próxima Navidad, reserve antes del ${dia} de ${nombreMes(mes)} y tendrá prioridad.</strong></p>`}</div>
          <p>Fecha de entrega preferida: ${fechaLarga(p.fechaEntrega)}. Le escribiremos a ${esc(p.correo)} (simulado).</p>
          <div class="acciones"><a class="boton boton-secundario" href="#pedidos">Ver mis pedidos</a><a class="boton boton-secundario" href="#inicio">Volver al inicio</a></div>
        </div>`
      };
    }
    const llevaJamon = p.lineas.some(l => l.id === "jamon");
    return {
      titulo: "Pedido confirmado",
      html: `<div class="contenedor pagina pagina-estrecha confirmacion">
        ${simbolo("ok", "simbolo simbolo-grande simbolo-ok")}
        <h1>¡Gracias, ${esc(p.cliente.nombre.split(" ")[0])}! Tu pedido ${esc(p.id)} está confirmado</h1>
        <p class="entradilla">Pago simulado con ${esc(p.pago)}: no se ha cobrado nada. Te mandaríamos la confirmación a ${esc(p.cliente.correo)}.</p>
        <div class="bloque bloque-crema">
          <ul class="lista-simple">${p.lineas.map(l => `<li><span>${l.cantidad} × ${esc(l.nombre)}</span><span>${eur(l.precio * l.cantidad)}</span></li>`).join("")}
            <li><span>Envío</span><span>${p.envio ? eur(p.envio) : "Gratis"}</span></li>
            <li class="resumen-total"><span>Total</span><span>${eur(p.total)}</span></li></ul>
          <p class="con-icono">${simbolo("reloj")}<span>Envío a ${esc(p.cliente.direccion)}. Llega en ${TIENDA.envio.plazo} ${muestra("muestra")}</span></p>
          ${p.suscripcion ? `<p>Incluye la suscripción a la caja mensual. Puedes anularla en «Mis pedidos».</p>` : ""}
          ${llevaJamon ? `<p>Tu jamón llevará las <a href="#p-jamon">instrucciones de corte y conservación</a>.</p>` : ""}
        </div>
        <div class="acciones"><a class="boton boton-secundario" href="#pedidos">Ver o anular mis pedidos</a><a class="boton boton-secundario" href="#tienda">Seguir comprando</a></div>
      </div>`
    };
  },

  pedidos: () => ({
    titulo: "Mis pedidos",
    html: `<div class="contenedor pagina pagina-estrecha">
      <header class="pagina-cabecera"><h1>Mis pedidos</h1>
        <p class="entradilla">Pedidos y reservas hechos desde este navegador.</p></header>
      ${pedidos.length ? `<ul class="pedidos">${[...pedidos].reverse().map(p => `
        <li class="pedido">
          <div class="pedido-cabecera"><div><strong>${esc(p.id)}</strong> · ${fechaLarga(p.fecha)}</div>${insigniaEstado(p.estado)}</div>
          <p>${p.tipo === "lotes"
            ? `Reserva de empresa: ${p.unidades} × ${esc(p.lote)} para ${esc(p.empresa)}${p.prioridad ? ` <span class="etiqueta">con prioridad</span>` : ""}`
            : esc(p.lineas.map(l => `${l.cantidad} × ${l.nombre}`).join(", "))}</p>
          <div class="pedido-pie"><strong>${eur(p.total)}</strong>
            ${p.estado === "anulado"
              ? `<span class="nota">Anulado el ${fechaLarga(p.anuladoEl)}</span>`
              : `<button class="boton boton-secundario boton-pequeno" type="button" data-accion="anular" data-id="${esc(p.id)}">${p.suscripcion ? "Anular pedido y suscripción" : p.tipo === "lotes" ? "Anular reserva" : "Anular pedido"}</button>`}
          </div>
        </li>`).join("")}</ul>`
        : `<p>Todavía no hay pedidos en este navegador.</p><a class="boton boton-compra" href="#tienda">Ir a la tienda</a>`}
    </div>`
  }),

  privacidad: () => ({
    titulo: "Aviso de privacidad",
    html: `<div class="contenedor pagina pagina-estrecha">
      <header class="pagina-cabecera"><h1>Aviso de privacidad</h1></header>
      <div class="texto-legal">${PRIVACIDAD}</div>
      <button class="boton boton-secundario" type="button" data-accion="borrar-datos">Borrar mis datos de este navegador</button>
      ${unidades() ? `<p><a class="enlace-flecha enlace-volver" href="#carrito">Volver al carrito</a></p>` : ""}
    </div>`
  }),

  noEncontrada: () => ({
    titulo: "Página no encontrada",
    html: `<div class="contenedor pagina pagina-estrecha vacio"><h1>No encontramos esa página</h1>
      <p>Puede que el enlace esté mal escrito.</p><a class="boton boton-secundario" href="#inicio">Ir al inicio</a></div>`
  })
};

function nombreMes(numero) {
  return new Date(2000, numero - 1, 1).toLocaleDateString("es-ES", { month: "long" });
}

/* ---------- 6. Acciones ---------- */
document.addEventListener("click", evento => {
  const boton = evento.target.closest("[data-accion]");
  if (!boton) return;
  const { accion, id } = boton.dataset;
  if (accion === "anadir") anadir(id);
  if (accion === "mas") cambiarCantidad(id, +1);
  if (accion === "menos") cambiarCantidad(id, -1);
  if (accion === "cerrar-aviso") cerrarAviso();
  if (accion === "anular") anular(id);
  if (accion === "borrar-datos") borrarDatos();
});

// Total estimado de los lotes mientras se rellena el formulario.
document.addEventListener("input", evento => {
  const form = evento.target.closest('[data-form="lotes"]');
  if (form) actualizarTotalLotes(form);
});

function actualizarTotalLotes(form) {
  const lote = LOTES.find(l => l.id === form.lote.value);
  const n = Math.max(0, Math.floor(Number(form.unidades.value) || 0));
  $("#total-lotes").innerHTML = n ? `Total estimado: <strong>${eur(n * lote.precio)}</strong> (${n} × ${eur(lote.precio)})` : "";
}

document.addEventListener("submit", evento => {
  const form = evento.target.closest("[data-form]");
  if (!form) return;
  evento.preventDefault();
  if (!validar(form)) return;
  if (form.dataset.form === "pedido") confirmarPedido(form);
  if (form.dataset.form === "lotes") solicitarLotes(form);
});

/* Validación con mensajes en castellano y el foco en el primer error. */
function validar(form) {
  const error = $(".error-form", form);
  const malos = [...form.elements].filter(c => c.willValidate && !c.checkValidity());
  form.querySelectorAll("[aria-invalid]").forEach(c => c.removeAttribute("aria-invalid"));
  if (!malos.length) { error.hidden = true; return true; }
  malos.forEach(c => c.setAttribute("aria-invalid", "true"));
  const primero = malos[0];
  const usted = form.dataset.form === "lotes"; // decisión 3: en la página de empresas, de usted
  const nombre = primero.type === "checkbox"
    ? (usted ? "Acepte" : "Acepta") + " el aviso de privacidad"
    : `${usted ? "Revise" : "Revisa"} «${primero.closest("label").firstChild.textContent.trim()}»`;
  error.textContent = `${nombre} para continuar.`;
  error.hidden = false;
  primero.focus();
  return false;
}

function confirmarPedido(form) {
  const datos = new FormData(form);
  const t = totales();
  const boton = $('button[type="submit"]', form);
  boton.disabled = true;
  boton.textContent = "Procesando el pago simulado…";
  const pedido = {
    id: nuevoId("DAC"),
    tipo: "pedido",
    fecha: new Date().toISOString(),
    cliente: { nombre: datos.get("nombre").trim(), correo: datos.get("correo").trim(), direccion: datos.get("direccion").trim() },
    lineas: Object.entries(carrito).map(([id, cantidad]) => ({ id, nombre: producto(id).nombre, precio: producto(id).precio, cantidad })),
    productos: t.productos, envio: t.envio, total: t.total,
    pago: datos.get("pago"),
    factura: datos.get("factura") === "on",
    suscripcion: Boolean(carrito.caja),
    origen: origenActual(),
    estado: "confirmado"
  };
  // Pequeña espera para que se note el "pago"; no se envía nada a ningún sitio.
  setTimeout(() => {
    pedidos.push(pedido);
    guardar(CLAVES.pedidos, pedidos);
    carrito = {};
    guardarCarrito();
    location.hash = "pedido-" + pedido.id;
  }, 700);
}

function solicitarLotes(form) {
  const datos = new FormData(form);
  const lote = LOTES.find(l => l.id === datos.get("lote"));
  const unidadesLote = Math.floor(Number(datos.get("unidades")));
  const ahora = new Date();
  const { dia, mes } = TIENDA.reservaEmpresas;
  const limite = new Date(ahora.getFullYear(), mes - 1, dia, 23, 59, 59);
  const reserva = {
    id: nuevoId("EMP"),
    tipo: "lotes",
    fecha: ahora.toISOString(),
    empresa: datos.get("empresa").trim(),
    correo: datos.get("correo").trim(),
    lote: lote.nombre,
    unidades: unidadesLote,
    fechaEntrega: datos.get("fechaEntrega"),
    prioridad: ahora <= limite,        // idea propia 2: reservar antes del 31 de octubre
    factura: datos.get("factura") === "on",
    total: unidadesLote * lote.precio,
    origen: origenActual(),
    estado: "recibida"
  };
  pedidos.push(reserva);
  guardar(CLAVES.pedidos, pedidos);
  location.hash = "pedido-" + reserva.id;
}

function anular(id) {
  const p = pedidos.find(x => x.id === id);
  if (!p || p.estado === "anulado") return;
  if (!confirm(`¿Seguro que quieres anular ${p.id}? No se puede deshacer.`)) return;
  p.estado = "anulado";
  p.anuladoEl = new Date().toISOString();
  guardar(CLAVES.pedidos, pedidos);
  pintar(false);
}

function borrarDatos() {
  if (!confirm("Se borrarán tu carrito y tus pedidos de este navegador. ¿Continuar?")) return;
  carrito = {};
  pedidos = [];
  ["carro", "pedidos", CLAVES.carrito, CLAVES.pedidos].forEach(k => { try { localStorage.removeItem(k); } catch { /* nada */ } });
  guardarCarrito();
  location.hash = "inicio";
}

/* ---------- 7. Navegación ---------- */
const TITULO_BASE = document.title;

function rutaActual() {
  return decodeURIComponent(location.hash.slice(1)) || "inicio";
}

function pintar(moverFoco = true) {
  const ruta = rutaActual();
  let pagina;
  if (ruta.startsWith("p-")) pagina = PAGINAS.producto(ruta.slice(2));
  else if (ruta.startsWith("pedido-")) pagina = PAGINAS.confirmacion(ruta.slice(7));
  else if (Object.hasOwn(PAGINAS, ruta) && !["producto", "confirmacion", "noEncontrada"].includes(ruta)) pagina = PAGINAS[ruta]();
  else pagina = PAGINAS.noEncontrada();

  const principal = $("#contenido");
  principal.innerHTML = pagina.html;
  document.title = pagina.titulo ? `${pagina.titulo} | ${TIENDA.nombre}` : TITULO_BASE;

  // Menú: marca la sección en la que estás.
  const seccion = ruta.startsWith("p-") ? "tienda" : ruta;
  document.querySelectorAll(".menu a").forEach(a => {
    if (a.getAttribute("href") === "#" + seccion) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });

  const formLotes = $('[data-form="lotes"]');
  if (formLotes) actualizarTotalLotes(formLotes);

  if (moverFoco) {
    window.scrollTo(0, 0);
    const titulo = $("h1", principal);
    if (titulo) { titulo.setAttribute("tabindex", "-1"); titulo.focus({ preventScroll: true }); }
  }
}

window.addEventListener("hashchange", () => { cerrarAviso(); pintar(true); });

// Enlace "Saltar al contenido" sin cambiar la # (que es la que elige la página).
$(".saltar").addEventListener("click", evento => { evento.preventDefault(); $("#contenido").focus(); });

// Arranque
$("#franja-texto").innerHTML = `Envío gratis desde ${eurCorto(TIENDA.envio.gratisDesde)}<span class="solo-ancho"> · Ves el coste y el plazo antes de dar tus datos</span>`;
$("#marca-logo").innerHTML = LOGO;
$("#icono-carrito").innerHTML = simbolo("bolsa");
guardarCarrito();
pintar(false);
