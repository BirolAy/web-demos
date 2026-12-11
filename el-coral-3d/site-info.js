// All shop details in one place. main.js fills them into the page.
// Address confirmed by Birol (2026-12-11). Hours, rating and Instagram come from
// El Coral's Google listing and Instagram (@elcoral.atelier); confirm before going live.

const SHOP = {
  address: "C. de Leonardo Torres Quevedo, 23-25 · 50010 Zaragoza",
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=El+Coral+Calle+Leonardo+Torres+Quevedo+23+Zaragoza",
  mapsEmbed: "https://www.google.com/maps?q=El+Coral+Pasteleria+Calle+Leonardo+Torres+Quevedo+23+Zaragoza&output=embed",
  instagram: "https://www.instagram.com/elcoral.atelier/",
  rating: "4,6",
  reviewCount: 177,

  // day: 0 = domingo … 6 = sábado. Empty = closed.
  hours: [
    { day: 1, label: "Lunes",     slots: [] },
    { day: 2, label: "Martes",    slots: ["08:30–14:30", "17:00–20:00"] },
    { day: 3, label: "Miércoles", slots: ["08:30–14:30", "17:00–20:00"] },
    { day: 4, label: "Jueves",    slots: ["08:30–14:30", "17:00–20:00"] },
    { day: 5, label: "Viernes",   slots: ["08:30–14:30", "17:00–20:00"] },
    { day: 6, label: "Sábado",    slots: ["08:30–14:30"] },
    { day: 0, label: "Domingo",   slots: ["08:30–14:30"] },
  ],

  // Order form. Left empty on purpose: while the key is empty the form runs in
  // DEMO MODE (shows what it would send, sends nothing). To go live, create a free
  // key at web3forms.com with the shop's inbox and paste it here.
  web3formsKey: "",
};
