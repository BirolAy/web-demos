/* =============================================================
   boot.js — runs first, before the page is drawn.
   1. Marks the page as "JavaScript is on" so scroll reveals can hide things.
   2. Loads ONLY the fonts the chosen preset needs
      (the preset is the data-preset="..." line at the top of each HTML page).
   ============================================================= */
(function () {
  const root = document.documentElement;
  root.classList.add("js");

  // preset -> Google Fonts families (display font + Inter for body text)
  const FONTS = {
    cafe: "family=Fraunces:opsz,wght@9..144,600;9..144,800&family=Inter:wght@400;500;600&display=swap",
    bar: "family=Bricolage+Grotesque:opsz,wght@12..96,700;12..96,800&family=Inter:wght@400;500;600&display=swap",
    coral: "family=Cormorant+Garamond:wght@600;700&family=Great+Vibes&family=Inter:wght@400;500;600&display=swap",
    barber: "family=Oswald:wght@500;700&family=Inter:wght@400;500;600&display=swap",
  };
  const preset = FONTS[root.dataset.preset] ? root.dataset.preset : "cafe";

  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = "https://fonts.googleapis.com/css2?" + FONTS[preset];
  document.head.appendChild(link);
})();
