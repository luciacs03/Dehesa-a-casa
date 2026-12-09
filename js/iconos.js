/* =========================================================================
   Dehesa a Casa · ILUSTRACIONES
   -------------------------------------------------------------------------
   Dibujos en SVG hechos a mano para la web: no hay fotos de clientes ni
   imágenes descargadas. Pesan muy poco (bueno para Lighthouse) y usan los
   colores de la marca (currentColor = el color del texto donde se ponen).
   ========================================================================= */

/* Dibujos de producto (64 × 64, trazo). */
const ICONOS = {
  jamon: `<path d="M42 18C47 25 46 38 38 47C30 56 16 58 11 50C6 42 13 33 22 28C30 24 37 22 42 18Z"/>
          <path d="M41 18L47.5 10.5C49 8.8 52.5 10.5 51.5 12.8L45 21"/>
          <path d="M44 15.5L47.5 18.5"/><path d="M16 47C22 46 30 41 34 33"/>`,
  queso: `<path d="M8 36L42 16L56 26V40L8 50Z"/><path d="M8 36L56 26"/>
          <circle cx="22" cy="40.5" r="2.5"/><circle cx="38" cy="37" r="3"/><circle cx="50" cy="34.5" r="1.8"/><circle cx="34" cy="26" r="1.8"/>`,
  pimenton: `<rect x="17" y="16" width="30" height="38" rx="3"/><rect x="15" y="11" width="34" height="6" rx="2"/>
          <path d="M17 26H47M17 46H47"/>
          <path d="M27 35C27 31 31 30 33 31C36 29 39 31 38 34C37 38 31 40 27 35Z"/><path d="M33 31C33 29 34 28 36 28"/>`,
  aceite: `<rect x="27" y="4" width="10" height="5" rx="1.5"/>
          <path d="M28 9V16C28 19 22 21 22 28V52C22 54.2 23.8 56 26 56H38C40.2 56 42 54.2 42 52V28C42 21 36 19 36 16V9"/>
          <path d="M22 32H42M22 47H42"/><path d="M32 35C34.5 37.5 35 40.5 32 43C29 40.5 29.5 37.5 32 35Z"/>`,
  caja: `<path d="M10 24L32 14L54 24V48L32 58L10 48Z"/><path d="M10 24L32 34L54 24M32 34V58"/><path d="M21 19L43 29V36"/>`
};

/* Iconos pequeños de interfaz (24 × 24, trazo). */
const SIMBOLOS = {
  camion: `<path d="M3 7h11v9H3zM14 10h4l3 3v3h-7z"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>`,
  lista: `<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>`,
  hoja: `<path d="M5 19C5 11 11 5 19 5C19 13 13 19 5 19Z"/><path d="M5 19l8-8"/>`,
  reloj: `<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>`,
  bolsa: `<path d="M5.5 8h13l-1.2 12H6.7z"/><path d="M9 10V7a3 3 0 0 1 6 0v3"/>`,
  charla: `<path d="M4 5h16v11H10l-5 4v-4H4z"/>`,
  ok: `<path d="M5 12.5l4.2 4.2L19 7"/>`,
  cerrar: `<path d="M6 6l12 12M18 6L6 18"/>`,
  candado: `<rect x="5" y="10.5" width="14" height="9.5" rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>`
};

/* Devuelve el SVG de un dibujo. "titulo" vacío = decorativo (aria-hidden). */
function dibujo(nombre, clase = "icono-producto", titulo = "") {
  const accesible = titulo ? `role="img" aria-label="${titulo}"` : `aria-hidden="true" focusable="false"`;
  return `<svg class="${clase}" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" ${accesible}>${ICONOS[nombre] || ""}</svg>`;
}

function simbolo(nombre, clase = "simbolo") {
  return `<svg class="${clase}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${SIMBOLOS[nombre] || ""}</svg>`;
}

/* Logotipo: una encina dentro de un círculo. */
const LOGO = `<svg class="logo" viewBox="0 0 40 40" aria-hidden="true" focusable="false">
  <circle cx="20" cy="20" r="18.5" fill="none" stroke="currentColor" stroke-width="1.6"/>
  <g fill="currentColor"><ellipse cx="20" cy="17.5" rx="11" ry="5"/><ellipse cx="14.5" cy="14.8" rx="6" ry="4.2"/>
  <ellipse cx="25.5" cy="14.4" rx="6.4" ry="4.4"/><ellipse cx="20" cy="11.6" rx="5.6" ry="4"/><rect x="18.8" y="19" width="2.4" height="9" rx="1"/></g>
  <path d="M8.5 28.6C14 26.8 26 26.8 31.5 28.6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
</svg>`;

/* Paisaje de dehesa para la portada: lomas y encinas. */
const ENCINA = `<rect x="-2.6" y="-2" width="5.2" height="24" rx="2"/><ellipse cx="0" cy="-4" rx="30" ry="12"/>
  <ellipse cx="-16" cy="-10" rx="16" ry="10"/><ellipse cx="15" cy="-11" rx="18" ry="11"/><ellipse cx="0" cy="-17" rx="14" ry="9"/>`;

function paisajeDehesa() {
  const arbol = (x, y, escala, color) =>
    `<g transform="translate(${x} ${y}) scale(${escala})" fill="${color}">${ENCINA}</g>`;
  return `<svg class="dehesa" viewBox="0 0 1200 210" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
    <path d="M0 118C200 80 360 90 520 110C700 132 860 70 1200 96V210H0Z" fill="#8fa596" opacity=".55"/>
    ${arbol(140, 86, .8, "#6d8a76")}${arbol(430, 86, .65, "#6d8a76")}${arbol(905, 70, .75, "#6d8a76")}${arbol(1110, 74, .6, "#6d8a76")}
    <path d="M0 150C180 118 380 130 600 146C820 162 980 120 1200 134V210H0Z" fill="#2f5541"/>
    ${arbol(255, 104, 1.05, "#203c2c")}${arbol(705, 128, .9, "#203c2c")}${arbol(1015, 108, 1.15, "#203c2c")}
    <path d="M0 182C240 164 480 172 700 180C900 188 1060 170 1200 174V210H0Z" fill="#1f3a2b"/>
  </svg>`;
}
