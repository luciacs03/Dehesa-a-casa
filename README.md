# Dehesa a Casa · web de la fase 1

Tienda online de jamón, quesos, pimentón y aceite de 12 pequeños productores de Extremadura. Trabajo de clase (caso práctico, fase 1): **los precios, plazos y el pago son de muestra o simulados**.

Web publicada: https://luciacs03.github.io/Dehesa-a-casa/

## Qué se puede hacer

- Comprar de principio a fin: añadir al carrito, ver el envío y el plazo antes de dar datos, pagar (simulado) y recibir la confirmación con número de pedido.
- Suscribirse a la caja mensual y anularla desde «Mis pedidos».
- Reservar lotes para empresas (con prioridad si se reserva antes del 31 de octubre).
- Ver y anular pedidos en «Mis pedidos».
- Preguntar al asistente de dudas, que responde con la información de la tienda y no se inventa lo que no sabe.

## Estructura

```
index.html        Estructura de la página, título y descripción para Google
css/estilos.css   Colores, tipografía y diseño (primero el móvil)
js/datos.js       Precios, envío, productos, lotes y preguntas frecuentes  ← lo que más se cambia
js/iconos.js      Dibujos en SVG (productos, logotipo y paisaje)
js/app.js         Páginas, carrito, pedidos, reservas de empresa y navegación
js/asistente.js   Asistente de dudas
favicon.svg       Icono de la pestaña
```

## Dónde se guardan los datos

En el `localStorage` del navegador de quien compra (claves `dac_carrito` y `dac_pedidos`). No hay servidor: nada sale del navegador. Al anular, el pedido no se borra: cambia su estado a «anulado». Desde «Aviso de privacidad» se puede borrar todo.

## Enlaces para las publicaciones

Cada publicación lleva `?origen=` para saber de dónde viene cada pedido:

- Lanzamiento: `https://luciacs03.github.io/Dehesa-a-casa/?origen=lanzamiento#tienda`
- Muestras: `https://luciacs03.github.io/Dehesa-a-casa/?origen=muestras#novedades`
- Empresas: `https://luciacs03.github.io/Dehesa-a-casa/?origen=empresas#empresas`

