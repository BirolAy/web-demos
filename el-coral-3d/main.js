// ---------- Elements ----------
const loader = document.getElementById("loader");
const burger = document.getElementById("navBurger");
const navLinks = document.getElementById("navLinks");
const pages = [...document.querySelectorAll(".page")];
const pageNames = pages.map((p) => p.dataset.page);

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const T = reduceMotion
  ? { minShow: 200, enter: 200, hold: 50, leave: 300 }
  : { minShow: 700, enter: 600, hold: 120, leave: 1000 };

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let busy = true;            // stays true until the first loader has gone
let firstLoadDone = false;

// ---------- Shop details from site-info.js ----------
document.querySelectorAll("[data-shop]").forEach((el) => { el.textContent = SHOP[el.dataset.shop]; });
document.querySelectorAll("[data-shop-href]").forEach((el) => { el.href = SHOP[el.dataset.shopHref]; });
document.querySelectorAll("[data-shop-src]").forEach((el) => { el.dataset.src = SHOP[el.dataset.shopSrc]; });

// Opening hours list + today's hours in the footer
const today = new Date().getDay();
const slotsText = (slots) => (slots.length ? slots.join(" · ") : "Cerrado");
document.getElementById("hours").innerHTML = SHOP.hours.map((h) =>
  `<dt class="${h.day === today ? "is-today" : ""}">${h.label}</dt>` +
  `<dd class="${h.day === today ? "is-today" : ""}">${slotsText(h.slots)}</dd>`).join("");
const todayHours = SHOP.hours.find((h) => h.day === today);
document.getElementById("footerToday").textContent = `Hoy: ${slotsText(todayHours.slots)}`;

// ---------- Pages ----------
function setPage(name) {
  pages.forEach((p) => p.classList.toggle("is-active", p.dataset.page === name));
  markNav(name);
  document.title = name === "inicio"
    ? "El Coral · Pastelería Obrador en Zaragoza"
    : `${navLinks.querySelector(`[data-page-link="${name}"]`).textContent} · El Coral`;
  if (name === "contacto" && firstLoadDone) loadMap();
}

// the map only loads once Contacto is open, and never holds up the first loader
function loadMap() {
  document.querySelectorAll("iframe[data-src]").forEach((f) => { if (!f.src) f.src = f.dataset.src; });
}

function markNav(name) {
  navLinks.querySelectorAll(".nav__link").forEach((a) => {
    const on = a.dataset.pageLink === name;
    a.classList.toggle("is-active", on);
    if (on) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
}

function pageFromHash() {
  const name = location.hash.slice(1);
  return pageNames.includes(name) ? name : "inicio";
}

// ---------- Cover animations ----------
function play(cls, ms) {
  loader.classList.remove("is-shown", "is-entering", "is-leaving");
  void loader.offsetWidth;                 // restart the animation
  loader.classList.add(cls);
  return wait(ms);
}

async function coverIn() {
  document.body.classList.add("is-loading");
  await play("is-entering", T.enter);
  loader.classList.replace("is-entering", "is-shown");
}

async function coverOut() {
  await play("is-leaving", T.leave);
  loader.classList.remove("is-leaving");
  document.body.classList.remove("is-loading");
}

async function goTo(name, push = true) {
  closeMenu();
  const current = pages.find((p) => p.classList.contains("is-active"))?.dataset.page;
  if (busy || name === current) return;
  busy = true;

  markNav(name);                           // nav block turns pink straight away
  await coverIn();
  setPage(name);
  if (push) history.pushState(null, "", "#" + name);
  window.scrollTo(0, 0);
  turnCake();
  await wait(T.hold);
  await nextFrame();                       // new page is drawn before the cover moves
  await coverOut();
  document.getElementById("pages").focus({ preventScroll: true });
  busy = false;
  // Back/Forward pressed mid-transition: catch up with the URL
  const wanted = location.hash.slice(1) || "inicio";
  if (pageNames.includes(wanted) && wanted !== name) goTo(wanted, false);
}

document.querySelectorAll("[data-page-link]").forEach((link) => {
  link.addEventListener("click", (e) => {
    e.preventDefault();
    goTo(link.dataset.pageLink);
  });
});
window.addEventListener("popstate", () => {
  const hash = location.hash.slice(1);
  if (hash && !pageNames.includes(hash)) return;   // e.g. the skip link's #pages
  goTo(pageFromHash(), false);
});

// ---------- Mobile menu ----------
function closeMenu() {
  burger.setAttribute("aria-expanded", "false");
  burger.setAttribute("aria-label", "Abrir menú");
  navLinks.classList.remove("is-open");
}
burger.addEventListener("click", () => {
  const open = burger.getAttribute("aria-expanded") !== "true";
  burger.setAttribute("aria-expanded", String(open));
  burger.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
  navLinks.classList.toggle("is-open", open);
});
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeMenu(); });

// ---------- 3D cake turns as you scroll ----------
const cake = document.getElementById("cake");
const track = document.getElementById("heroTrack");
const START_ANGLE = -30;
const TURNS = 1;            // one slow full spin over the pinned hero scroll
const RADIUS = matchMedia("(max-width: 820px)").matches ? "78%" : "100%";   // closer camera = bigger cake on phones
let ticking = false;

function turnCake() {
  ticking = false;
  if (!track.offsetParent) return;         // home page not showing
  const scrollable = track.offsetHeight - window.innerHeight;
  const done = Math.min(Math.max((window.scrollY - track.offsetTop) / scrollable, 0), 1);
  cake.cameraOrbit = `${START_ANGLE + done * 360 * TURNS}deg 72deg ${RADIUS}`;
}
window.addEventListener("scroll", () => {
  if (!ticking) { ticking = true; requestAnimationFrame(turnCake); }
}, { passive: true });
turnCake();                                // apply the phone zoom right away

// ---------- Gallery: tap a photo to see it big ----------
const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightboxImg");
document.getElementById("gallery").addEventListener("click", (e) => {
  const img = e.target.closest(".gallery__item")?.querySelector("img");
  if (!img) return;
  lightboxImg.src = img.src;
  lightboxImg.alt = img.alt;
  lightbox.showModal();
});
document.getElementById("lightboxClose").addEventListener("click", () => lightbox.close());
lightbox.addEventListener("click", (e) => { if (e.target === lightbox) lightbox.close(); });

// ---------- Order form (demo mode until SHOP.web3formsKey is set) ----------
const form = document.getElementById("orderForm");
const statusEl = document.getElementById("formStatus");
const dateInput = document.getElementById("pickupDate");
const tomorrow = new Date(Date.now() + 864e5);
dateInput.min = tomorrow.toLocaleDateString("sv-SE");   // YYYY-MM-DD in local time, not UTC

function say(text, kind) {
  statusEl.textContent = text;
  statusEl.className = "form__status" + (kind ? ` is-${kind}` : "");
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  form.querySelectorAll("[aria-invalid]").forEach((el) => el.removeAttribute("aria-invalid"));
  // closed on Mondays: mark it before checking, so a fixed date clears the old error
  const isMonday = dateInput.value && new Date(dateInput.value + "T12:00").getDay() === 1;
  dateInput.setCustomValidity(isMonday ? "closed" : "");
  const bad = [...form.querySelectorAll("[required]")].filter((el) => !el.checkValidity());

  if (bad.length) {
    bad.forEach((el) => el.setAttribute("aria-invalid", "true"));
    bad[0].focus();
    say(dateInput.validity.customError
      ? "Los lunes estamos cerrados: elige otro día de recogida."
      : "Revisa los campos marcados, por favor.", "error");
    return;
  }

  const data = Object.fromEntries(new FormData(form));
  if (!SHOP.web3formsKey) {
    say(`Modo demo: no se ha enviado nada. Encargo de ${data.nombre} para el ${data.fecha} (${data.tipo}, ${data.raciones} raciones).`, "ok");
    return;
  }

  say("Enviando…");
  try {
    const res = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ access_key: SHOP.web3formsKey, subject: "Nuevo encargo web · El Coral", ...data }),
    });
    if (!res.ok) throw new Error(res.status);
    form.reset();
    say("Gracias. Hemos recibido tu encargo y te responderemos pronto.", "ok");
  } catch {
    say("No se ha podido enviar. Inténtalo de nuevo o escríbenos por Instagram.", "error");
  }
});

// ---------- First load ----------
history.scrollRestoration = "manual";     // every page starts at the top
setPage(pageFromHash());
const started = performance.now();
const nextFrame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
const cakeReady = () => (cake.loaded ? Promise.resolve()
  : new Promise((r) => cake.addEventListener("load", r, { once: true })));

window.addEventListener("load", async () => {
  const left = T.minShow - (performance.now() - started);
  if (left > 0) await wait(left);
  // the cake's first draw is heavy: let it happen behind the cover, not during the exit
  if (pageFromHash() === "inicio") await Promise.race([cakeReady(), wait(4000)]);
  await nextFrame();
  await coverOut();
  firstLoadDone = true;
  busy = false;
  if (pageFromHash() === "contacto") loadMap();
});
