# Helados — proyecto

Mini empresa de helados de vaso. Por ahora el foco es el **menú digital con QR**: una sola página animada (carrusel coverflow de helados y chocos, panel que se expande, cuadrícula de sabores y diálogo de detalle).

## Orden de carpetas

```
Helados/
├── README.md                  ← este archivo
├── menu/                      ← la página del menú (lo que abre el QR)
│   ├── index.html
│   ├── css/menu.css
│   └── js/                    ← app.js (página), config.js (datos), cup.js (vaso SVG),
│                                 pricing.js (precios), ring.js (matemática del coverflow),
│                                 choco.js (dibujo de los chocos)
├── assets/
│   └── fotos/                 ← fotos reales del producto (vasos, sabores)
├── tests/                     ← pruebas automáticas
├── package.json
└── docs/
    ├── especificacion-menu.md ← qué debe hacer el menú (sabores, precios, reglas)
    └── superpowers/plans/     ← planes de trabajo paso a paso
```

## Datos rápidos

- Precio base: **Q4.00** · con chocolate: **Q4.50** · con chocolate + manía o anicillo: **Q5.00** · Hawaiana (limón y pepita, sin chocolate): **Q5.00**
- Negocio: **Albin's** (logo en `menu/index.html`, símbolo `#logo`)
- Sabores (11): Fresa, Oreo, Vainilla, Coco, Piña, Frutas, Moca, Chocolate, Mango, Mora, Manía
- Extras: chocolate; encima va manía **o** anicillo. Piña y Mango admiten **Hawaiana** (limón y pepita)
- Chocos (7): Chocobanano **Q3.00**, Chocopan **Q2.00**; Chocosandía, Chocopapaya, Chocofresa, Chocopiña y Chococo **Q5.00**, solos o con chocolate (mismo precio). Manía o anicillo encima: **+Q0.50**
- Ver todos los dibujos juntos: http://localhost:8080/sabores.html
- Pendiente: descripción de Manía, tamaños, forma de pedir (`order` en `menu/js/config.js`; vacío = no se muestra) y fotos del anicillo (vaso y chocos), de la Hawaiana, de Chocofresa sola, de Chocosandía y Chocopapaya con chocolate, y de Chocopiña, Chocopan y Chocopapaya con manía (mientras tanto se ven como dibujo). Para poner una foto de sabor: guárdala en `menu/img/` (recortada sin fondo, WebP, 600×800, base del vaso abajo al centro) y escribe su ruta en `photo` del sabor, por ejemplo `photo:"img/fresa.webp"`; se ve en el carrusel, la tarjeta y el detalle
- Versión publicada (privada hasta que se comparta): https://claude.ai/artifact/GrnMaM5sjVQuqtEV6vJt9g

## Ver el menú en tu computadora

No basta con hacer doble clic en `menu/index.html`: el navegador bloquea los archivos del menú y se ve una pantalla rosa vacía. Hay que abrirlo con un mini servidor:

1. Abre una terminal dentro de la carpeta `Helados`.
2. Escribe `python -m http.server 8080 -d menu` y presiona Enter.
3. Abre http://localhost:8080 en el navegador.

Alternativa: `npx serve menu`.

Pruebas: `npm test`

## Cómo está armada la página

1. **Portada**: carrusel coverflow con selector Helados / Chocos (11 vasos o 7 chocos): avanza solo, se arrastra, muestra precio, contador "03 / 11", barra de progreso y la lista completa para saltar a cualquiera; tocar la tarjeta del centro abre su detalle, una vuelta cada 30 s. Se gira con flechas o arrastrando con el dedo. El texto "Elige tu sabor" se desliza al bajar.
2. **Panel**: al bajar, una tarjeta del color del sabor activo crece hasta llenar la pantalla, con partículas de hielo y confeti.
3. **Menú**: cuadrícula con los 11 sabores (2 columnas en celular, 3 en tableta, 4 en computadora). Arriba, la barra fija **"¿Cómo lo quieres?"** (Solo, Con chocolate, Chocolate + manía, Chocolate + anicillo, Hawaiana) cambia el precio de todas las tarjetas; con Hawaiana solo se muestran Piña y Mango. Las tarjetas quedan centradas. El dibujo del vaso muestra lo elegido (cúpula de chocolate, manía, anicillo o limón con pepita). Cada tarjeta abre su diálogo con esa opción ya marcada (Escape o ✕ para cerrar).
4. **Chocos**: misma cuadrícula y barra "¿Cómo lo quieres?" (Con chocolate, + manía, + anicillo); el dibujo muestra el topping elegido. La portada tiene botones "Ver helados" y "Ver chocos".
5. **Cierre**: cómo pedir (cuando se llene), logo, sello circular y "Volver arriba".

Con "reducir movimiento" activado no hay giro automático ni partículas, y todo se maneja con flechas. Si la parte animada falla, el menú y los diálogos siguen funcionando.
