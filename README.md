# Helados — proyecto

Mini empresa de helados de vaso. Por ahora el foco es el **menú digital con QR**: una sola página animada (carrusel de helados y chocos, cuadrícula de sabores y diálogo de detalle).

## Orden de carpetas

```
Helados/
├── README.md                  ← este archivo
├── menu/                      ← la página del menú (lo que abre el QR)
│   ├── index.html
│   ├── css/menu.css
│   └── js/                    ← app.js (página), config.js (datos), cup.js (vaso SVG),
│                                 pricing.js (precios), ring.js (matemática del carrusel),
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
- Chocos (7): Chocobanano **Q3.00**, Chocopan **Q2.00**; Chocosandía, Chocopapaya, Chocofresa, Chocopiña y Chococo **Q5.00**, solos o con chocolate (mismo precio). Manía o anicillo encima: **+Q0.50**, menos en el Chocobanano, que vale **Q3.00** en todo
- Lo que hoy no hay: en una hoja de Google con los nombres en la columna A, escribe "no" en la columna B (también sirve "no hay", "n", "se acabó" o "agotado"; vacío = sí hay). La hoja se queda privada: solo se publica una copia de lectura (Archivo → Compartir → Publicar en la Web, pestaña Hoja 1, CSV) y ese enlace va en `hoja` de `menu/js/config.js`. Sin hoja o sin conexión, todo sale disponible.
- Pendiente: descripción de Manía, tamaños y otra nota para pedir (`order`). El WhatsApp de pedidos es `whatsapp`; ambos están en `menu/js/config.js` (vacío = no se muestra). Los 7 chocos, el helado con chocolate, manía o anicillo y la Hawaiana usan imágenes de referencia hechas con IA (`menu/img/choco-<fruta>-<solo|choco|mani|anis>.webp`, `con-<chocolate|mania|anicillo>.webp`, `pina-hawaiana.webp`, `mango-hawaiana.webp`). Para poner una foto de sabor: guárdala en `menu/img/` (recortada sin fondo, WebP, 600×800, base del vaso abajo al centro) y escribe su ruta en `photo` del sabor, por ejemplo `photo:"img/fresa.webp"`; se ve en el carrusel, la tarjeta y el detalle
- Versión publicada (privada hasta que se comparta): https://claude.ai/artifact/GrnMaM5sjVQuqtEV6vJt9g

## Ver el menú en tu computadora

No basta con hacer doble clic en `menu/index.html`: el navegador bloquea los archivos del menú y se ve una pantalla rosa vacía. Hay que abrirlo con un mini servidor:

1. Abre una terminal dentro de la carpeta `Helados`.
2. Escribe `python -m http.server 8080 -d menu` y presiona Enter.
3. Abre http://localhost:8080 en el navegador.

Alternativa: `npx serve menu`.

Pruebas: `npm test`

## Cómo está armada la página

1. **Portada**: carrusel con selector Chocos / Helados (abre en Chocos, con el Chocobanano): cambia solo cada 4.5 segundos (espera 10 si el cliente lo usa) y se arrastra o se mueve con flechas. "Agregar a mi pedido" (o tocar el producto) pregunta "¿Cómo lo quieres?": solo, con chocolate, con manía, con anicillo y, en Piña y Mango, hawaiana, cada una con foto, precio y su cuenta con − y +. Se piden varias de una vez y se cierra con "Listo": cada uno cae en la bolsa y la barra enseña lo agregado con "Ver pedido".
2. **Chocos**: cuadrícula con el Chocobanano en grande, solo y bañado (`star` en `config.js` es la frase que lleva). Cada choco se ve solo con su precio; al tocarlo hace la misma pregunta (Escape o ✕ para cerrar).
3. **Helados**: misma cuadrícula y forma de elegir, con los 11 sabores; el Oreo va de primero y en grande (`star`). Cada vaso lleva al pie a lo que sabe (`ing` en `config.js`, imágenes de referencia hechas con IA).
4. **Pedido desde la pared**: con `?aqui=1` en el enlace no hay WhatsApp ni entrega; el cliente escribe su nombre y enseña la pantalla con su pedido y el total. El pedido no le llega a nadie: hay que ver su teléfono.
5. **Barra fija** abajo (Chocos, Helados, Mi pedido): lleva a cada sección desde cualquier parte.
   **Mi pedido**: junta varios productos con cantidades, es solo a domicilio: pregunta en dónde se lo entregan (un solo cuadro: colonia y una referencia, sirve para cualquier lugar), deja editar o eliminar cada producto y abre WhatsApp con todo escrito. Después aparece "Toca enviar en WhatsApp", porque el pedido no llega hasta que el cliente lo envía. El lugar de entrega queda guardado solo en el teléfono del cliente para la próxima vez. No cobra ni guarda nada en internet. Pendiente: costo de envío, zonas y compra mínima.
6. **Cierre**: cómo pedir (cuando se llene), logo animado, "Helados cremosos y chocobananos artesanales", WhatsApp, "Volver arriba", avisos y crédito.

Estilo heladería: al cambiar de sabor una ola de su color cubre la portada, con el nombre gigante detrás del producto, parado sobre una barra de chocolate (los chocos van clavados por el palito) que escurre hacia la lista. El carrusel va de frente y sin 3D: girar una foto plana la hace ver borrosa.

Con "reducir movimiento" activado no hay giro automático ni partículas, y todo se maneja con flechas. Si la parte animada falla, el menú y los diálogos siguen funcionando.
