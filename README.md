# Helados — proyecto

Mini empresa de smooths y helados de fruta. Por ahora el foco es el **menú digital con QR**.

## Orden de carpetas

```
Helados/
├── README.md                  ← este archivo
├── menu/                      ← la página del menú (lo que abre el QR)
│   ├── index.html
│   ├── css/menu.css
│   └── js/                    ← app.js, config.js, cup.js, pricing.js, wipe.js
├── assets/
│   └── fotos/                 ← fotos reales del producto (vasos, sabores)
├── tests/                     ← pruebas automáticas
├── package.json
└── docs/
    ├── especificacion-menu.md ← qué debe hacer el menú (sabores, precios, reglas)
    └── superpowers/plans/     ← planes de trabajo paso a paso
```

## Datos rápidos

- Precio base: **Q4.00** · con chocolate: **Q4.50** · con chocolate + manía o anicillo: **Q5.00**
- Sabores: Fresa, Oreo, Coco, Vainilla, Mocca, Piña, Mango, Chocolate, Mora, Frutas
- Versión publicada (privada hasta que se comparta): https://claude.ai/artifact/GrnMaM5sjVQuqtEV6vJt9g

## Ver el menú en tu computadora

No basta con hacer doble clic en `menu/index.html`: el navegador bloquea los archivos del menú y se ve una pantalla rosa vacía. Hay que abrirlo con un mini servidor:

1. Abre una terminal dentro de la carpeta `Helados`.
2. Escribe `python -m http.server 8080 -d menu` y presiona Enter.
3. Abre http://localhost:8080 en el navegador.

Alternativa: `npx serve menu`.

Pruebas: `npm test`
