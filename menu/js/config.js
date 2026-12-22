/* =========================================================
   CONFIGURACIÓN — cambia aquí el nombre, precios y sabores
   ========================================================= */
export const CONFIG = {
  brand: "Albin's",
  about: "Somos un pequeño emprendimiento de smooths y helados de fruta. Licuamos cada vaso al momento con fruta, hielo y mucho cariño, para que tengas algo fresco y rico a buen precio.",
  prices: { base: 4.00, choco: 4.50, topping: 5.00, hawaiana: 5.00 },  // solo · con chocolate · con chocolate + manía o anicillo · hawaiana (vaso completo)
  chocoPrices: { base: 5.00, extra: 0.50 },  // chocos: ya traen chocolate · + manía o anicillo
  whatsapp: "4453-7757",   // número para pedidos (8 dígitos = Guatemala); vacío = no se muestran los botones
  hoja: "https://docs.google.com/spreadsheets/d/e/2PACX-1vRYdLLK7g_XRElylegmwKYMnj-Y390qrgh-YgKardIIUUCLAkkK3kean1WPEAyxwsw3j640-N1KrqWe/pubhtml",   // enlace de Archivo → Compartir → Publicar en la Web; vacío = todo disponible
  order: ""   // otra nota de cómo pedir (horario, dirección…): pendiente; vacío = no se muestra
};

/* s = color de fondo (llena la portada) · k = tinta · j/j2 = helado arriba/abajo · sp = vetas y volumen
   detail = fruit | nuts | cookie | flakes | swirl | plain · bits = colores de trocitos
   hawaiana = admite el extra Hawaiana (limón y pepita)
   photo = foto real recortada sin fondo, 600×800; sin ella se usa el dibujo
   ing = a lo que sabe, al pie del vaso en la carta (imagen de referencia hecha con IA, recortada sin fondo)
   photoHawa = imagen de referencia (IA) de la versión Hawaiana */
export const FLAVORS = [
  { key:"oreo", star:"Solo, con chocolate, manía o anicillo",      name:"Oreo",      s:"#CDC1E0", k:"#2F2A38", j:"#E9E5EC", j2:"#BDB4C3", sp:"#6F6577",
    detail:"cookie", bits:["#2B2630","#3D3542","#1F1B22"],
    copy:"Cremoso y lleno de galleta.",
    photo:"img/oreo.webp", ing:"img/ing-oreo.webp" },
  { key:"fresa",     name:"Fresa",     s:"#FFA6B7", k:"#5E1A30", j:"#F5A3B5", j2:"#DD6683", sp:"#B23A58",
    detail:"fruit",  bits:["#C42F4E","#E2506E","#A8203F"],
    copy:"Con trocitos de fresa.",
    photo:"img/fresa.webp", ing:"img/ing-fresa.webp" },
  { key:"vainilla",  name:"Vainilla",  s:"#FFDC8F", k:"#54400F", j:"#FFF2CF", j2:"#EDD28E", sp:"#C9A85A",
    detail:"plain",  bits:[],
    copy:"Suave, dulce y cremosa.",
    photo:"img/vainilla.webp", ing:"img/ing-vainilla.webp" },
  { key:"coco",      name:"Coco",      s:"#BDE3F7", k:"#1F3D57", j:"#FAF8F3", j2:"#D5E2EC", sp:"#8DAAC2",
    detail:"flakes", bits:["#BFDDF2"],
    copy:"Sabor a playa.",
    photo:"img/coco.webp", ing:"img/ing-coco.webp" },
  { key:"pina",      name:"Piña",      hawaiana:true, s:"#FFE98A", k:"#574200", j:"#FFE89A", j2:"#F6CF55", sp:"#D9A520",
    detail:"fruit",  bits:["#F2B300","#FFD447","#E39E00"],
    copy:"Dulce, jugosa y tropical.",
    photo:"img/pina.webp", ing:"img/ing-pina.webp", photoHawa:"img/pina-hawaiana.webp" },
  { key:"frutas",    name:"Frutas",    s:"#FFB9A3", k:"#621F16", j:"#FFB4A3", j2:"#EF7F6C", sp:"#C2483A",
    detail:"fruit",  bits:["#D63A55","#F2B300","#F2871C","#7A3C8C","#4FAE5C"],
    copy:"¡Una fiesta de frutas!",
    photo:"img/frutas.webp", ing:"img/ing-frutas.webp" },
  { key:"moca",      name:"Moca",      s:"#E3C4A3", k:"#4A2E1C", j:"#E8D1BA", j2:"#C9A283", sp:"#8E6247",
    detail:"swirl",  bits:[],
    copy:"Café con chocolate, bien frío.",
    photo:"img/moca.webp", ing:"img/ing-moca.webp" },
  { key:"chocolate", name:"Chocolate", s:"#DFB8A2", k:"#3E2116", j:"#C79E88", j2:"#946655", sp:"#5E3628",
    detail:"swirl",  bits:[],
    copy:"Intenso y cremoso.",
    photo:"img/chocolate.webp", ing:"img/ing-chocolate.webp" },
  { key:"mango",     name:"Mango",     hawaiana:true, s:"#FFC978", k:"#663008", j:"#FFCC8F", j2:"#F8A452", sp:"#D27A22",
    detail:"fruit",  bits:["#F2871C","#FFB040","#E06F0A"],
    copy:"Como recién cortado.",
    photo:"img/mango.webp", ing:"img/ing-mango.webp", photoHawa:"img/mango-hawaiana.webp" },
  { key:"mora",      name:"Mora",      s:"#D9B2E6", k:"#3F1A4A", j:"#C48BC2", j2:"#874486", sp:"#55204F",
    detail:"fruit",  bits:["#3B1240","#5A1F5E","#7A2E73"],
    copy:"Entre dulce y ácida.",
    photo:"img/mora.webp", ing:"img/ing-mora.webp" },
  { key:"mania",     name:"Manía",     s:"#EDCF9C", k:"#4D3015", j:"#EBD3AE", j2:"#CFA673", sp:"#9A6A35",
    detail:"nuts",   bits:["#C48A4A","#D9A562","#A8702F"],
    copy:"",   // descripción pendiente
    photo:"img/mania.webp", ing:"img/ing-mania.webp" }
];

/* Chocos: fruta (o pan) en palito, sola o bañada en chocolate.
   star = tarjeta grande en la carta, con esa frase · shape = forma del dibujo · c/c2 = color de la fruta (claro/oscuro)
   price = precio propio con chocolate (si no, chocoPrices.base) · extra = lo que suma manía o anicillo (si no, chocoPrices.extra)
   photos = imágenes de referencia hechas con IA, por versión (solo = sin chocolate, choco = con chocolate, mani = + manía, anis = + anicillo); lo que falte se dibuja */
export const CHOCOS = [
  { key:"banano", star:"Solo, con chocolate, manía o anicillo", name:"Chocobanano", price:3.00, extra:0, shape:"banano", s:"#FFD35C", k:"#54400F", c:"#FBE7A1", c2:"#E9C65A",
    photos:{ solo:"img/choco-banano-solo.webp", choco:"img/choco-banano-choco.webp", mani:"img/choco-banano-mani.webp", anis:"img/choco-banano-anis.webp" } },
  { key:"sandia", name:"Chocosandía", shape:"sandia", s:"#FFA5AF", k:"#5E1A30", c:"#F4707F", c2:"#D9465C",
    photos:{ solo:"img/choco-sandia-solo.webp", choco:"img/choco-sandia-choco.webp", mani:"img/choco-sandia-mani.webp", anis:"img/choco-sandia-anis.webp" } },
  { key:"papaya", name:"Chocopapaya", shape:"papaya", s:"#FFB07A", k:"#663008", c:"#FBA466", c2:"#E87A30",
    photos:{ solo:"img/choco-papaya-solo.webp", choco:"img/choco-papaya-choco.webp", mani:"img/choco-papaya-mani.webp", anis:"img/choco-papaya-anis.webp" } },
  { key:"fresa",  name:"Chocofresa",  shape:"fresa",  s:"#FFA6B7", k:"#621F16", c:"#EC5068", c2:"#C42F4E",
    photos:{ solo:"img/choco-fresa-solo.webp", choco:"img/choco-fresa-choco.webp", mani:"img/choco-fresa-mani.webp", anis:"img/choco-fresa-anis.webp" } },
  { key:"pina",   name:"Chocopiña",   shape:"pina",   s:"#FFE066", k:"#574200", c:"#FFDA57", c2:"#EDB400",
    photos:{ solo:"img/choco-pina-solo.webp", choco:"img/choco-pina-choco.webp", mani:"img/choco-pina-mani.webp", anis:"img/choco-pina-anis.webp" } },
  { key:"pan",    name:"Chocopan",    price:2.00,    shape:"pan",    s:"#EBC596", k:"#4A2E1C", c:"#EBC285", c2:"#C9934B",
    photos:{ solo:"img/choco-pan-solo.webp", choco:"img/choco-pan-choco.webp", mani:"img/choco-pan-mani.webp", anis:"img/choco-pan-anis.webp" } },
  { key:"coco",   name:"Chococo",     shape:"coco",   s:"#A9DCF5", k:"#1F3D57", c:"#FFFFFF", c2:"#E4DCCD",
    photos:{ solo:"img/choco-coco-solo.webp", choco:"img/choco-coco-choco.webp", mani:"img/choco-coco-mani.webp", anis:"img/choco-coco-anis.webp" } }
];
