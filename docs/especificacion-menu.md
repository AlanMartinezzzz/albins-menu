# Especificación — Menú QR de smooths

Fecha: 2026-12-09 · Estado: versión 1 hecha (`menu/index.html`), se va a ordenar y pulir el diseño.

## Objetivo

El cliente escanea un QR en el mostrador, ve los sabores de forma llamativa y moderna, elige uno y
**ve cómo queda su smooth al agregarle toppings mientras el precio cambia en vivo**.

## Producto

Smooth/granizado de fruta en vaso plástico transparente con pajilla de madera (ver foto de referencia
en `assets/fotos/`). El vaso del menú es un dibujo SVG que imita ese producto.

## Sabores (9)

Fresa, Oreo, Vainilla, Coco, Piña, Frutas, Moca, Chocolate, Mango. Colores y descripciones en
`menu/js/config.js` (fondo pastel `s`, tinta `k`, helado `j`/`j2`, detalle del vaso `detail`).

## Precios y reglas de toppings

- Solo: **Q4.00**
- Con chocolate: **Q4.50**
- Con chocolate + manía o anicillo: **Q5.00**
- Manía y anicillo van sobre el chocolate: al elegir cualquiera de los dos, el chocolate se activa solo
  y se muestra "incluido".
- Quitar el chocolate quita también manía y anicillo.
- Manía + anicillo juntos: **Q5.00** (pendiente de confirmar por el dueño).
- Los toppings elegidos se mantienen al cambiar de sabor.

## Diseño y comportamiento (versión 2, 2026-12-10)

- Paleta pastel sobre crema #FFF8F1, texto ciruela #3A2540; títulos en Fredoka, cuerpo con fuente del sistema.
- Fotos reales recortadas (`menu/img/`) en carrusel, tarjetas y detalle; el dibujo queda para lo que aún no tiene foto.
- Vaso SVG fiel a la foto: cono transparente, granizado con cristalitos, paleta de madera con el nombre del sabor.
- Portada con carrusel coverflow (Helados / Chocos), panel que se expande al bajar, cuadrícula de sabores con barra fija "¿Cómo lo quieres?" que cambia los precios, y diálogo nativo por sabor.
- Solo se animan transform y opacity; todo se pausa fuera de pantalla o con la pestaña oculta.
- Debe verse bien en 320, 390 y 768 px de ancho sin desplazamiento horizontal.

## Pendientes del dueño

- Nombre real del negocio (hoy dice "Mi Smooth").
- Tamaños de vaso.
- Forma de pedir (WhatsApp, en persona…).
- Confirmar precio de manía + anicillo juntos.
- Foto del producto para `assets/fotos/`.
