/* =========================================================
   CONFIGURACIÓN — cambia aquí el nombre, precios y sabores
   ========================================================= */
export const CONFIG = {
  brand: "Mi Smooth",
  about: "Somos un pequeño emprendimiento de smooths y helados de fruta. Licuamos cada vaso al momento con fruta, hielo y mucho cariño, para que tengas algo fresco y rico a buen precio.",
  prices: { base: 4.00, choco: 4.50, topping: 5.00 }   // solo · con chocolate · con chocolate + manía/anicillo
};

/* f = fruta principal · d = detalle (posiciones 1,4,6,7) */
export const FLAVORS = [
  { key:"fresa",     name:"Fresa",     s:"#FFD3D9", k:"#7C1626", j:"#E8526A", j2:"#C02A45", sp:"#8E1A2F", f:"🍓", d:"🍓",
    note:"Fresa · Dulce · Refrescante", copy:"Fresas licuadas con hielo, con trocitos de fruta que se sienten en cada sorbo. El clásico que nunca falla." },
  { key:"oreo",      name:"Oreo",      s:"#2C2A2E", k:"#F3EEE6", j:"#E9E3DA", j2:"#C9C0B4", sp:"#1C1A1A", f:"🍪", d:"🥛",
    note:"Galleta · Crema · Cacao", copy:"Base cremosa con galleta Oreo triturada: suave, dulce y con pedacitos crujientes de galleta negra." },
  { key:"coco",      name:"Coco",      s:"#F2E9DA", k:"#4A3527", j:"#FBF7EF", j2:"#E7DCC9", sp:"#B79C7C", f:"🥥", d:"🌴",
    note:"Coco · Cremoso · Tropical", copy:"Coco cremoso con hojuelas suaves, sabor a playa y vacaciones en un solo vaso." },
  { key:"vainilla",  name:"Vainilla",  s:"#FFF0C7", k:"#6B4A12", j:"#F8EBC0", j2:"#EAD48E", sp:"#9C7A3A", f:"🍦", d:"🌼",
    note:"Vainilla · Suave · Dulce", copy:"Vainilla suave y cremosa, perfecta sola o con chocolate y anicillo encima." },
  { key:"mocca",     name:"Mocca",     s:"#6E4A3A", k:"#FBEBDD", j:"#C69A78", j2:"#9C6D4E", sp:"#4A2A1A", f:"☕", d:"🍫",
    note:"Café · Cacao · Cremoso", copy:"Café con un toque de chocolate, frío y cremoso. Para los que necesitan energía con sabor." },
  { key:"pina",      name:"Piña",      s:"#FFE680", k:"#5A4400", j:"#F7D54A", j2:"#E5B81E", sp:"#B98A0A", f:"🍍", d:"🧊",
    note:"Piña · Tropical · Jugosa", copy:"Piña dulce y jugosa licuada con hielo, refrescante y con su toque ácido natural." },
  { key:"mango",     name:"Mango",     s:"#FFB84D", k:"#5A2600", j:"#FFA526", j2:"#E9800E", sp:"#B85A00", f:"🥭", d:"🧊",
    note:"Mango · Maduro · Dulce", copy:"Mango maduro, espeso y dulcísimo. Sabe a mango recién cortado." },
  { key:"chocolate", name:"Chocolate", s:"#3B2219", k:"#F6DCC6", j:"#7A4630", j2:"#552C1A", sp:"#2A140B", f:"🍫", d:"🍪",
    note:"Cacao · Intenso · Cremoso", copy:"Chocolate intenso y cremoso. Si le agregas manía queda como un chocobanano en vaso." },
  { key:"mora",      name:"Mora",      s:"#4A1E4E", k:"#F8E0F4", j:"#A33A7C", j2:"#6E1E55", sp:"#2E0A26", f:"🫐", d:"🍇",
    note:"Mora · Silvestre · Ácida", copy:"Moras licuadas con su color profundo y un sabor entre dulce y ácido que refresca." },
  { key:"frutas",    name:"Frutas",    s:"#FF8D7E", k:"#4A1010", j:"#F0605E", j2:"#CC3A3F", sp:"#7A1420", f:"🍉", d:"🍓",
    mix:["🍓","🍍","🥭","🍉","🍇","🍌","🫐"],
    note:"Mixto · Tropical · Frutal", copy:"Una mezcla de frutas de temporada: fresa, piña, mango y más. Cada vaso es una fiesta." }
];
