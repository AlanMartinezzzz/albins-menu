# Especificación — Menú QR de smooths

Fecha: 2026-12-09 · Estado: versión 1 hecha (`menu/index.html`), se va a ordenar y pulir el diseño.

## Objetivo

El cliente escanea un QR en el mostrador, ve los sabores de forma llamativa y moderna, elige uno y
**ve cómo queda su smooth al agregarle toppings mientras el precio cambia en vivo**.

## Producto

Smooth/granizado de fruta en vaso plástico transparente con pajilla de madera (ver foto de referencia
en `assets/fotos/`). El vaso del menú es un dibujo SVG que imita ese producto.

## Sabores (10)

| Clave | Nombre | Fondo | Tinta | Fruta / detalle |
| --- | --- | --- | --- | --- |
| fresa | Fresa | #FFD3D9 | #7C1626 | 🍓 / 🍓 |
| oreo | Oreo | #2C2A2E | #F3EEE6 | 🍪 / 🥛 |
| coco | Coco | #F2E9DA | #4A3527 | 🥥 / 🌴 |
| vainilla | Vainilla | #FFF0C7 | #6B4A12 | 🍦 / 🌼 |
| mocca | Mocca | #6E4A3A | #FBEBDD | ☕ / 🍫 |
| pina | Piña | #FFE680 | #5A4400 | 🍍 / 🧊 |
| mango | Mango | #FFB84D | #5A2600 | 🥭 / 🧊 |
| chocolate | Chocolate | #3B2219 | #F6DCC6 | 🍫 / 🍪 |
| mora | Mora | #4A1E4E | #F8E0F4 | 🫐 / 🍇 |
| frutas | Frutas | #FF8D7E | #4A1010 | mezcla 🍓🍍🥭🍉🍇🍌🫐 |

## Precios y reglas de toppings

- Solo: **Q4.00**
- Con chocolate: **Q4.50**
- Con chocolate + manía o anicillo: **Q5.00**
- Manía y anicillo van sobre el chocolate: al elegir cualquiera de los dos, el chocolate se activa solo
  y se muestra "incluido".
- Quitar el chocolate quita también manía y anicillo.
- Manía + anicillo juntos: **Q5.00** (pendiente de confirmar por el dueño).
- Los toppings elegidos se mantienen al cambiar de sabor.

## Diseño y comportamiento

- Una pantalla por sabor: fondo de color, nombre gigante en serif (Instrument Serif) detrás del vaso,
  5 frutas flotando y 2 frutas borrosas en las orillas.
- Arriba: marca, pestañas de sabores (con subrayado del seleccionado), botón "Nosotros".
- Abajo: flechas, panel "Tu smooth" (precio grande + combinación + botones de toppings), "Ver sabor".
- Cambio de sabor: pestañas, flechas, teclado (← →) y deslizar el dedo (> 45 px horizontal).
- Transición de cortina de 970 ms con la curva definida; con movimiento reducido el cambio es inmediato.
- Cambio automático cada 3.5 s; se pausa 12 s tras cambiar sabor, 30 s tras tocar un topping,
  6 s tras cerrar un panel, y mientras un panel está abierto o la pestaña está oculta.
- Paneles: "Ver sabor" (vaso, nombre, nota, descripción, precios) y "Nosotros" (presentación).
  Se cierran con botón, Escape o tocando fuera.
- Móvil primero: debe verse bien en 390×844, 320×640, 768×1024 y 844×390.

## Pendientes del dueño

- Nombre real del negocio (hoy dice "Mi Smooth").
- Confirmar precio de manía + anicillo juntos.
- Foto del producto para `assets/fotos/`.
