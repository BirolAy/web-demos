/* =============================================================
   config.js — ALL of the shop's data lives in this one file.
   To make a new demo: copy the starter folder, then change
   ONLY this file (plus the <title>/description in index.html
   and the preset line at the top of index.html).
   Anything marked TODO is a placeholder until the shop approves.
   Leave an "img" empty ("") and the page shows a neat grey box
   instead, so you can build first and add photos later.
   ============================================================= */

const SHOP = {
  // ---------- Basics ----------
  name: "El Coral · Pastelería Obrador",
  shortName: "El Coral",
  type: "Pastelería y obrador",
  address: "C. de Leonardo Torres Quevedo, 23-25, 50010 Zaragoza",
  area: "Delicias, Zaragoza",
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=El+Coral+Calle+Leonardo+Torres+Quevedo+23+Zaragoza",

  // TEST NUMBER — not real. The real one is 976 04 11 48: swap it in only once El Coral approves the site.
  phone: "976 00 00 00",
  phoneLink: "tel:+34976000000",
  instagram: "https://www.instagram.com/elcoral.atelier/",

  colors: { accent: "", accentDark: "" }, // the "coral" preset in site.css already has their pink

  rating: { score: "4,6", count: 177 },

  // ---------- Hero ----------
  hero: {
    eyebrow: "Pastelería artesana desde 1984",
    title: "Un escaparate\nque enamora.",
    text: "Tartas, pasteles y bollería hechos cada día en nuestro obrador. Clásicos de toda la vida y creaciones nuevas cada temporada, en Delicias y en el Actur.",
    img: "images/hero.webp",
    alt: "El escaparate de El Coral, lleno de pasteles de colores sobre fondo rosa",
    cta: "Ver lo que hacemos",
  },

  highlights: [
    { big: "1984", label: "haciendo dulces en Zaragoza" },
    { big: "2 tiendas", label: "Delicias y Actur" },
    { big: "4,6 ★", label: "177 opiniones en Google" },
  ],

  // ---------- Products (no prices: they're not published, so none are invented) ----------
  services: {
    eyebrow: "Nuestro obrador",
    title: "Lo que más os gusta",
    intro: "Todo se hace en nuestro obrador, cada día. Esto es solo una parte: pásate a ver la vitrina.",
    note: "Precios en tienda. Muchas tartas también por encargo.",
    items: [
      { name: "Palmera de chocolate", desc: "Crujiente por fuera, irresistible por dentro. También de pistacho, de coco y con otros rellenos.", price: "", img: "images/palmera.webp", alt: "Palmera en forma de corazón bañada en chocolate" },
      { name: "Tartas", desc: "De chocolate, de frutos rojos, de crema… Enteras en la vitrina o por encargo para tu celebración.", price: "", img: "images/tartas.webp", alt: "Tartas de varios sabores en estanterías sobre fondo rosa" },
      { name: "Pasteles individuales", desc: "Mousses con sabores que cambian con la temporada, como limón o mojito.", price: "", img: "images/mousses.webp", alt: "Dos pasteles individuales con forma de limón, uno amarillo y uno verde" },
      { name: "Bollería del día", desc: "Croissants recién horneados, rellenos de pistacho, de chocolate y más. Para una pausa con café.", price: "", img: "images/croissants.webp", alt: "Croissants decorados con crema de pistacho y con chocolate" },
      { name: "Pastelitos variados", desc: "Una vitrina llena de pasteles para todos los gustos. Ideal para una celebración improvisada.", price: "", img: "images/pastelitos.webp", alt: "Bandeja de pastelitos variados con red velvet y crema" },
      { name: "Clásicos de siempre", desc: "Bocaditos de nata, brevas de crema y roscones, como toda la vida.", price: "", img: "images/vitrina-tartas.webp", alt: "Vitrina rosa con tartas y pasteles clásicos" },
    ],
  },

  // ---------- About ----------
  about: {
    eyebrow: "Nosotros",
    title: "Pastelería de barrio. Con alma de atelier.",
    text: [
      "El Coral endulza Zaragoza desde 1984. Empezamos en Delicias, cerca de la estación, y hoy también nos encuentras en el Actur.",
      "Mantenemos lo bueno de siempre (la crema pastelera, la nata, las palmeras) y cada temporada probamos sabores nuevos.",
    ],
    facts: ["Obrador propio", "Tartas por encargo", "Dos tiendas en Zaragoza"],
    quote: { text: "Pastelería clásica de toda la vida en la ciudad con elaboración artesanal. Productos excelentes elaborados a diario.", who: "Juan U., en Google" },
    img1: "images/vitrina.webp", alt1: "Vitrina de El Coral con tartas y pasteles",
    img2: "images/bollo.webp", alt2: "Bollo relleno de nata con una cereza encima",
  },

  // ---------- Gallery: their seasonal specials ----------
  gallery: [
    { img: "images/tarta-tropical.webp", alt: "Tarta de mango y maracuyá decorada con frutos rojos" },
    { img: "images/pilar.webp", alt: "Tarta de hojaldre con crema y nata para las Fiestas del Pilar" },
    { img: "images/torrijas.webp", alt: "Dos torrijas sobre una pizarra" },
  ],

  // ---------- Reviews: real Google reviews, first name + initial ----------
  reviews: [
    { name: "Belén C.", text: "Fui el otro día a por una tarta para el cumple de mi madre, la chica que me atendió fue muy maja y me explicó los sabores y precios de las tartas con mucha paciencia y amabilidad. Me llevé una y la verdad que las recomiendo mucho." },
    { name: "María", text: "No hay mejor pastelería en toda Zaragoza!! Todo lo que tienen es un espectáculo. Ofrecen una gran variedad de productos y todos están riquísimos. Las palmeras de coco y las brevas de crema son únicas!" },
    { name: "Miriam P.", text: "Perfecto! Encargamos una tarta personalizada. Buenísima! Y decorada con mucho gusto. Además muy amables. Un sitio de 10!" },
    { name: "Beatriz M.", text: "Si te gustan y saboreas los pasteles tienes que probar la enorme variedad que tienen aquí, para mí de los mejores de Zaragoza, una crema pastelera para chuparse los dedos, las tartas... recomendable al 100%!!" },
    { name: "Ma J.", text: "Pequeña pastelería de barrio en cuyo interior encierra sutiles y deliciosos sabores. La mejor pastelería del barrio de Delicias." },
  ],

  // ---------- Opening hours (Delicias shop, from Google) ----------
  hours: {
    0: [["08:30", "14:30"]],
    1: [],
    2: [["08:30", "14:30"], ["17:00", "20:00"]],
    3: [["08:30", "14:30"], ["17:00", "20:00"]],
    4: [["08:30", "14:30"], ["17:00", "20:00"]],
    5: [["08:30", "14:30"], ["17:00", "20:00"]],
    6: [["08:30", "14:30"]],
  },
  placeNote: "También en el Actur: C. de Ildefonso Manuel Gil, 33. Horario de la tienda de Delicias.",

  // ---------- Contact form ----------
  contact: {
    title: "¿Una tarta para tu celebración?",
    text: "Cuéntanos para cuándo la quieres y para cuántas personas, y te llamamos.",
    placeholder: "Por ejemplo: una tarta de chocolate para 10 personas, para el sábado.",
    subject: "Nuevo encargo desde la web",
  },

  email: {
    to: "solarparadoxx01@gmail.com",
    web3formsKey: "", // empty = demo mode
  },

  legal: {
    activity: "pastelería y obrador",
    updated: "7 de diciembre de 2026",
  },
};

/* ---------- Small shared helpers ---------- */

const DAY_NAMES = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];

// "08:30" -> 510 (minutes since midnight)
function toMinutes(hhmm) {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

// 11.5 -> "11,50 €", text stays text, "" stays ""
function formatPrice(value) {
  if (typeof value !== "number") return value || "";
  return new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" }).format(value);
}

// [["09:00","14:00"],["17:00","20:30"]] -> "09:00–14:00 · 17:00–20:30"
function formatHours(ranges) {
  if (!ranges.length) return "Cerrado";
  return ranges.map(([a, b]) => `${a}–${b}`).join(" · ");
}

// Is the shop open right now? (visitor's clock; fine for a local shop)
function isOpenNow(date = new Date()) {
  const now = date.getHours() * 60 + date.getMinutes();
  return SHOP.hours[date.getDay()].some(([a, b]) => now >= toMinutes(a) && now < toMinutes(b));
}

// Groups days with the same hours: [{ label: "Lunes – Viernes", range: "08:00–20:00", days: [1..5] }]
function groupedHours() {
  const order = [1, 2, 3, 4, 5, 6, 0]; // week starts on Monday
  const groups = [];
  order.forEach((d) => {
    const range = formatHours(SHOP.hours[d]);
    const last = groups[groups.length - 1];
    if (last && last.range === range) last.days.push(d);
    else groups.push({ range, days: [d] });
  });
  return groups.map((g) => ({
    range: g.range,
    days: g.days,
    label: g.days.length === 1 ? DAY_NAMES[g.days[0]] : `${DAY_NAMES[g.days[0]]} – ${DAY_NAMES[g.days[g.days.length - 1]]}`,
  }));
}
