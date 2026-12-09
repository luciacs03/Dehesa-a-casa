/* =========================================================================
   Dehesa a Casa · DATOS DE LA TIENDA
   -------------------------------------------------------------------------
   Todo lo que cambia a menudo (precios, envío, productos, preguntas) está
   en este archivo. Si en la defensa te piden cambiar un precio o un texto,
   es aquí.

   Lo que sale de la ficha del cliente: envío gratis desde 60 €, lotes de
   empresa de 45 a 120 €, 12 productores, plazo de reserva para empresas.
   Lo que NO sale de la ficha va marcado como "muestra" en la web
   (precios de cada producto, coste del envío, plazo de entrega...).
   ========================================================================= */

const TIENDA = {
  nombre: "Dehesa a Casa",
  correo: "hola@ejemplo.es",          // correo de muestra (la ficha no da contacto)
  envio: {
    gratisDesde: 60,                   // ficha: envío gratis desde 60 €
    coste: 6.9,                        // muestra: la ficha no da el coste
    plazo: "24 a 72 horas laborables"  // muestra: la ficha no da el plazo
  },
  // Idea propia 2: las empresas que reservan antes de esta fecha tienen prioridad.
  reservaEmpresas: { dia: 31, mes: 10 } // 31 de octubre
};

/* Catálogo. "muestra: true" = el precio no sale de la ficha. */
const PRODUCTOS = [
  {
    id: "jamon",
    nombre: "Jamón ibérico",
    precio: 190,
    muestra: true,
    icono: "jamon",
    corto: "Pieza entera. Llega con instrucciones de corte y conservación.",
    largo: "Pieza entera de uno de nuestros productores. Cada jamón llega con una hoja de instrucciones para cortarlo y conservarlo, que también puedes leer aquí debajo.",
    instrucciones: true
  },
  {
    id: "queso",
    nombre: "Queso de oveja",
    precio: 18,
    muestra: true,
    icono: "queso",
    corto: "Pieza de queso de un productor de la zona.",
    largo: "Pieza de queso de oveja de uno de los productores pequeños con los que trabajamos."
  },
  {
    id: "pimenton",
    nombre: "Pimentón",
    precio: 5,
    muestra: true,
    icono: "pimenton",
    corto: "Lata de pimentón de un productor de la zona.",
    largo: "Lata de pimentón de uno de los productores pequeños con los que trabajamos."
  },
  {
    id: "aceite",
    nombre: "Aceite de oliva virgen extra",
    precio: 12,
    muestra: true,
    icono: "aceite",
    corto: "Botella de aceite de un productor de la zona.",
    largo: "Botella de aceite de oliva virgen extra de uno de los productores pequeños con los que trabajamos."
  },
  {
    id: "caja",
    nombre: "Caja mensual",
    precio: 45,
    muestra: true,
    icono: "caja",
    corto: "Cada mes, una selección distinta de nuestros productores.",
    largo: "Una caja al mes con una selección distinta de nuestros productores. Se paga cada mes y la anulas cuando quieras desde «Mis pedidos».",
    suscripcion: true
  }
];

/* Lotes para empresas. 45 € y 120 € salen de la ficha; 75 € es de muestra. */
const LOTES = [
  { id: "lote45", nombre: "Lote de 45 €", precio: 45 },
  { id: "lote75", nombre: "Lote de 75 €", precio: 75, muestra: true },
  { id: "lote120", nombre: "Lote de 120 €", precio: 120 }
];

/* Decisión 1: instrucciones de corte y conservación (ficha del jamón y preguntas). */
const INSTRUCCIONES_JAMON = [
  "Colócalo en un jamonero y usa un cuchillo bien afilado.",
  "Corta lonchas muy finas, solo las que vayas a comer.",
  "Guarda la pieza a temperatura ambiente, en un sitio fresco y seco, no en la nevera.",
  "Tapa la zona de corte para que no se seque ni se oxide.",
  "Los sobres al vacío van en la nevera y, una vez abiertos, se consumen pronto."
];

/* Aviso de privacidad: un solo texto para la página y para los formularios. */
const PRIVACIDAD = `
  <p><strong>Responsable:</strong> Dehesa a Casa (proyecto de clase).</p>
  <p><strong>Qué datos guardamos:</strong> los productos de tu carrito y, cuando haces un pedido o una reserva, el nombre, el correo y la dirección que escribes.</p>
  <p><strong>Dónde:</strong> solo en este navegador (localStorage). No se envían a ningún servidor ni a nadie.</p>
  <p><strong>Para qué:</strong> para simular el pedido y que puedas verlo o anularlo en «Mis pedidos».</p>
  <p><strong>Cómo borrarlos:</strong> con el botón «Borrar mis datos» de la página de privacidad, cuando quieras.</p>`;

/* Preguntas frecuentes, ORDENADAS por lo que más pregunta la gente (ficha:
   de 150 mensajes, plazo de envío 30 %, conservar el jamón 20 %, lotes para
   empresa 20 %, factura 15 %, devoluciones 15 %).
   El asistente usa estas mismas respuestas: "claves" son las palabras (sin
   tildes) que lo activan. Así nunca responde algo distinto a la web. */
const PREGUNTAS = [
  {
    id: "envio",
    pregunta: "¿Cuánto tarda y cuánto cuesta el envío?",
    respuesta: `<p>El envío es <strong>gratis desde ${TIENDA.envio.gratisDesde} €</strong>. Si no llegas, cuesta ${TIENDA.envio.coste.toFixed(2).replace(".", ",")} € (precio de muestra). Llega en ${TIENDA.envio.plazo} (plazo de muestra).</p><p>Lo ves en el carrito antes de dar ningún dato.</p>`,
    claves: ["envio", "enviais", "tarda", "llega", "plazo", "cuando", "gastos", "portes", "gratis", "entrega", "dias", "horas", "mensajeria"]
  },
  {
    id: "conservar",
    pregunta: "¿Cómo corto y conservo el jamón?",
    respuesta: `<ul>${INSTRUCCIONES_JAMON.map(t => `<li>${t}</li>`).join("")}</ul><p>Cada jamón lleva estas instrucciones impresas.</p>`,
    claves: ["conserv", "cortar", "corto", "corte", "guardar", "nevera", "jamonero", "cuchillo", "loncha", "secar", "dura"]
  },
  {
    id: "empresas",
    pregunta: "¿Hacéis lotes para empresas?",
    respuesta: `<p>Sí, de ${LOTES[0].precio} a ${LOTES[LOTES.length - 1].precio} €, con factura. Si reserva antes del 31 de octubre, le apartamos el jamón y preparamos su pedido antes que los demás.</p><p><a href="#empresas">Ver lotes para empresas</a></p>`,
    claves: ["empresa", "lote", "lotes", "cesta", "regalo", "trabajadores", "equipo", "plantilla", "navidad", "corporativ"]
  },
  {
    id: "factura",
    pregunta: "¿Puedo pedir factura?",
    respuesta: `<p>Sí. Marca «Necesito factura» al hacer el pedido y te la enviamos al correo; te pediremos los datos fiscales por correo (texto de muestra).</p>`,
    claves: ["factura", "fiscal", "nif", "cif", "iva"]
  },
  {
    id: "devoluciones",
    pregunta: "¿Puedo devolver un pedido?",
    respuesta: `<p>Si llega en mal estado, avísanos en 48 horas y lo solucionamos (texto de muestra).</p>`,
    claves: ["devol", "devuelv", "roto", "mal estado", "estropeado", "reclam", "cambiar"]
  },
  {
    id: "anular",
    pregunta: "¿Cómo anulo un pedido?",
    respuesta: `<p>En <a href="#pedidos">Mis pedidos</a>, con el botón «Anular». El pedido pasa a «Anulado» y no se prepara.</p>`,
    claves: ["anular", "anulo", "cancelar", "cancelo", "baja", "equivocado", "mis pedidos"]
  },
  {
    id: "registro",
    pregunta: "¿Tengo que registrarme para comprar?",
    respuesta: `<p>No. Solo te pedimos nombre, correo y dirección para el envío.</p>`,
    claves: ["registr", "cuenta", "usuario", "contrasena", "login"]
  },
  {
    id: "caja",
    pregunta: "¿Cómo funciona la caja mensual?",
    respuesta: `<p>Cada mes te llega una selección distinta de nuestros productores por ${PRODUCTOS.find(p => p.id === "caja").precio} € al mes (precio de muestra) más el envío. La anulas cuando quieras desde «Mis pedidos».</p><p><a href="#caja">Ver la caja mensual</a></p>`,
    claves: ["caja", "suscrip", "mensual", "cada mes", "al mes"]
  }
];
