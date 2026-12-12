// ---------- Elements ----------
const loader = document.getElementById("loader");
const burger = document.getElementById("navBurger");
const navLinks = document.getElementById("navLinks");
const pages = [...document.querySelectorAll(".page")];

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const T = reduceMotion
  ? { minShow: 200, enter: 200, hold: 50, leave: 300 }
  : { minShow: 700, enter: 600, hold: 120, leave: 1000 };

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const nextFrame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
let busy = true;            // stays true until the first loader has gone
let firstLoadDone = false;

// ---------- Shop details from site-info.js ----------
document.querySelectorAll("[data-shop]").forEach((el) => { el.textContent = SHOP[el.dataset.shop]; });
document.querySelectorAll("[data-shop-href]").forEach((el) => { el.href = SHOP[el.dataset.shopHref]; });
document.querySelectorAll("[data-shop-src]").forEach((el) => { el.dataset.src = SHOP[el.dataset.shopSrc]; });

// Opening hours list + today's hours in the footer
const today = new Date().getDay();
const slotsText = (slots) => (slots.length ? slots.join(" · ") : "Cerrado");
SHOP.hours.forEach((h) => {
  const dt = document.createElement("dt");
  const dd = document.createElement("dd");
  dt.textContent = h.label;
  dd.textContent = slotsText(h.slots);
  if (h.day === today) dt.className = dd.className = "is-today";
  document.getElementById("hours").append(dt, dd);
});
document.getElementById("footerToday").textContent =
  `Hoy: ${slotsText(SHOP.hours.find((h) => h.day === today).slots)}`;

// ---------- Pages ----------
// "menu" is a page, "galeria" is a part of a page. Anything else is not ours.
function resolve(hash) {
  if (!hash) return { page: pages[0], part: null };
  const el = document.getElementById(hash);
  const page = el?.closest(".page");
  return page ? { page, part: el === page ? null : el } : null;
}
const here = () => resolve(location.hash.slice(1)) || { page: pages[0], part: null };

function setPage(page) {
  pages.forEach((p) => p.classList.toggle("is-active", p === page));
  markNav(page);
  document.title = page === pages[0]
    ? "El Coral · Pastelería Obrador en Zaragoza"
    : `${page.querySelector("h1").textContent} · El Coral`;
  if (page.id === "ubicacion" && firstLoadDone) loadMap();
}

// the map only loads once Ubicación is open, and never holds up the first loader
function loadMap() {
  document.querySelectorAll("iframe[data-src]").forEach((f) => { if (!f.src) f.src = f.dataset.src; });
}

function markNav(page) {
  navLinks.querySelectorAll(".nav__link").forEach((a) => {
    const on = a.hash === `#${page.id}`;
    a.classList.toggle("is-active", on);
    if (on) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
}

function scrollToPart(part, smooth) {
  const behavior = smooth && !reduceMotion ? "smooth" : "instant";
  if (part) part.scrollIntoView({ behavior });
  else window.scrollTo({ top: 0, behavior });
}

// keyboard and screen-reader users continue from where the page took them
function focusOn(el) {
  el.tabIndex = -1;
  el.focus({ preventScroll: true });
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
  document.body.classList.add("is-covered");       // entrance animations rewind behind the cover
}

async function coverOut() {
  document.body.classList.remove("is-covered");    // ...and play as it leaves
  await play("is-leaving", T.leave);
  loader.classList.remove("is-leaving");
  document.body.classList.remove("is-loading");
}

async function goTo(hash, push = true) {
  const target = resolve(hash);
  closeMenu();
  if (busy || !target) return;
  const { page, part } = target;
  if (push && location.hash !== `#${hash}`) history.pushState(null, "", `#${hash}`);

  if (page.classList.contains("is-active")) {   // same page: glide to the part
    focusOn(part || page);
    scrollToPart(part, push);
    return;
  }

  busy = true;
  markNav(page);                           // the nav block fills straight away
  await coverIn();
  setPage(page);
  scrollToPart(part, false);
  turnCake();
  await wait(T.hold);
  await nextFrame();                       // new page is drawn before the cover moves
  await coverOut();
  focusOn(part || page);
  busy = false;
  // Back/Forward pressed mid-transition: catch up with the URL
  if (here().page !== page) goTo(location.hash.slice(1), false);
}

document.querySelectorAll('a[href^="#"]:not(.skip)').forEach((link) => {
  link.addEventListener("click", (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;   // opening a new tab still works
    e.preventDefault();
    goTo(link.hash.slice(1));
  });
});
window.addEventListener("popstate", () => goTo(location.hash.slice(1), false));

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
const START_ANGLE = -14;    // the name card faces you at the start
const TURNS = 1;            // one slow full spin over the pinned hero scroll
const RADIUS = matchMedia("(max-width: 820px)").matches ? "100%" : "110%";   // closer camera = bigger cake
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

// ---------- Things rise in as you scroll ----------
document.documentElement.classList.add("js");
const seen = new IntersectionObserver((entries) => {
  entries.filter((e) => e.isIntersecting).forEach((e, i) => {
    e.target.style.setProperty("--wait", `${Math.min(i, 5) * 70}ms`);
    e.target.classList.add("is-in");
    seen.unobserve(e.target);
  });
});
document.querySelectorAll(".reveal").forEach((el) => seen.observe(el));

// ---------- Moving things: gallery strip and turning cake ----------
const strip = document.getElementById("strip");
const spin = document.getElementById("spin");
if (reduceMotion) {
  spin.removeAttribute("auto-rotate");
} else {
  [...strip.children].forEach((photo) => {       // a second copy makes the loop seamless
    const copy = photo.cloneNode(true);
    copy.tabIndex = -1;
    copy.setAttribute("aria-hidden", "true");
    strip.append(copy);
  });
}
document.querySelectorAll("[data-pause]").forEach((btn) => btn.addEventListener("click", () => {
  const paused = btn.getAttribute("aria-pressed") !== "true";
  btn.setAttribute("aria-pressed", String(paused));
  if (btn.dataset.pause === "strip") strip.classList.toggle("is-paused", paused);
  else spin.toggleAttribute("auto-rotate", !paused);
}));

// ---------- Buttons: the light follows the pointer ----------
document.querySelectorAll(".btn").forEach((btn) => btn.addEventListener("pointermove", (e) => {
  const r = btn.getBoundingClientRect();
  btn.style.setProperty("--x", `${e.clientX - r.x}px`);
  btn.style.setProperty("--y", `${e.clientY - r.y}px`);
}));

// ---------- Tap a photo to see it big ----------
const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightboxImg");
document.addEventListener("click", (e) => {
  const img = e.target.closest(".zoom")?.querySelector("img");
  if (!img) return;
  lightboxImg.src = img.src;
  lightboxImg.alt = img.alt;
  const r = img.getBoundingClientRect();
  lightbox.showModal();
  const box = lightbox.getBoundingClientRect();    // centre stays put while it is scaled down
  const cx = box.x + box.width / 2, cy = box.y + box.height / 2;
  lightbox.style.transformOrigin = `calc(50% + ${r.x + r.width / 2 - cx}px) calc(50% + ${r.y + r.height / 2 - cy}px)`;
});
document.getElementById("lightboxClose").addEventListener("click", () => lightbox.close());
lightbox.addEventListener("click", (e) => { if (e.target === lightbox) lightbox.close(); });

// ---------- Contact form (demo mode until SHOP.web3formsKey is set) ----------
const form = document.getElementById("orderForm");
const statusEl = document.getElementById("formStatus");
const sendBtn = form.querySelector("[type=submit]");

function say(text, isError = false) {
  statusEl.textContent = text;
  statusEl.classList.toggle("is-error", isError);
}

// Pickup day: from tomorrow, and never on a day the shop is closed (see SHOP.hours)
const dateInput = document.getElementById("pickupDate");
const tomorrow = new Date();
tomorrow.setDate(tomorrow.getDate() + 1);
dateInput.min = tomorrow.toLocaleDateString("sv-SE");   // YYYY-MM-DD in local time, not UTC
function closedDay() {
  if (!dateInput.value) return null;
  const day = new Date(`${dateInput.value}T12:00`).getDay();
  return SHOP.hours.find((h) => h.day === day && !h.slots.length) || null;
}

// Photos: shrunk in the browser before sending. Redrawing them also removes hidden
// data such as the place where the photo was taken.
const MAX_PHOTOS = 3;
const photoInput = document.getElementById("photoInput");
const photoList = document.getElementById("photoList");
const photoStatus = document.getElementById("photoStatus");
let photos = [];                           // [{ blob, url }]

async function shrink(file) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const pen = canvas.getContext("2d");
  pen.fillStyle = "#fff";                  // see-through pictures get a white background
  pen.fillRect(0, 0, canvas.width, canvas.height);
  pen.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((ok, no) => canvas.toBlob((b) => (b ? ok(b) : no(new Error("empty"))), "image/jpeg", 0.82));
}

function showPhotos(note) {
  photoList.replaceChildren(...photos.map((photo, i) => {
    const li = document.createElement("li");
    const img = document.createElement("img");
    const btn = document.createElement("button");
    img.src = photo.url;
    img.alt = `Foto ${i + 1}`;
    btn.type = "button";
    btn.textContent = "×";
    btn.setAttribute("aria-label", `Quitar foto ${i + 1}`);
    btn.addEventListener("click", () => {
      URL.revokeObjectURL(photo.url);
      photos = photos.filter((p) => p !== photo);
      showPhotos();
      photoInput.focus();
    });
    li.append(img, btn);
    return li;
  }));
  photoStatus.textContent = note || (photos.length ? `${photos.length} de ${MAX_PHOTOS} fotos` : `Hasta ${MAX_PHOTOS} fotos`);
}

photoInput.addEventListener("change", async () => {
  const files = [...photoInput.files];
  photoInput.value = "";                   // the same photo can be picked again later
  photoInput.disabled = sendBtn.disabled = true;
  let note = "";
  for (const file of files) {
    if (photos.length >= MAX_PHOTOS) { note = `Máximo ${MAX_PHOTOS} fotos`; break; }
    try {
      const blob = await shrink(file);
      photos.push({ blob, url: URL.createObjectURL(blob) });
    } catch {
      note = "Esa foto no se puede abrir. Prueba con JPG o PNG";
    }
  }
  photoInput.disabled = sendBtn.disabled = false;
  showPhotos(note);
});

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const required = [...form.querySelectorAll("[required]")];
  // spaces alone do not count as an answer
  const closed = closedDay();
  const bad = required.filter((el) => !el.checkValidity() || !el.value.trim() || (el === dateInput && closed));
  required.forEach((el) => {
    if (bad.includes(el)) el.setAttribute("aria-invalid", "true");
    else el.removeAttribute("aria-invalid");
  });
  if (bad.length) {
    bad[0].focus();
    let msg = "Revisa los campos marcados, por favor.";
    if (bad[0].type === "checkbox") msg = "Activa el permiso para que podamos responderte.";
    else if (bad[0] === dateInput && closed) msg = `Ese día está cerrado (${closed.label.toLowerCase()}). Elige otro, por favor.`;
    else if (bad[0] === dateInput && dateInput.value) msg = "Elige un día a partir de mañana, por favor.";
    say(msg, true);
    return;
  }

  if (!SHOP.web3formsKey) {
    say("Modo demo: no se ha enviado nada.");
    return;
  }

  sendBtn.disabled = true;                 // one tap, one message
  say("Enviando…");
  try {
    const body = new FormData(form);
    body.append("access_key", SHOP.web3formsKey);
    body.append("subject", "Nuevo encargo web · El Coral");
    photos.forEach((p, i) => body.append("attachment", p.blob, `foto-${i + 1}.jpg`));
    const res = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { Accept: "application/json" },
      body,
    });
    if (!res.ok) throw new Error(res.status);
    form.reset();
    photos.forEach((p) => URL.revokeObjectURL(p.url));
    photos = [];
    showPhotos();
    say("Gracias. Hemos recibido tu mensaje y te responderemos pronto.");
  } catch {
    say("No se ha podido enviar. Inténtalo de nuevo o escríbenos por Instagram.", true);
  }
  sendBtn.disabled = false;
});

// ---------- First load ----------
history.scrollRestoration = "manual";     // every page starts at the top
setPage(here().page);
turnCake();                               // apply the zoom right away
const started = performance.now();
const cakeReady = () => (cake.loaded ? Promise.resolve()
  : new Promise((r) => cake.addEventListener("load", r, { once: true })));

window.addEventListener("load", async () => {
  const left = T.minShow - (performance.now() - started);
  if (left > 0) await wait(left);
  // the cake's first draw is heavy: let it happen behind the cover, not during the exit
  if (here().page === pages[0]) await Promise.race([cakeReady(), wait(4000)]);
  scrollToPart(here().part, false);
  await nextFrame();
  await coverOut();
  firstLoadDone = true;
  busy = false;
  if (here().page.id === "ubicacion") loadMap();
});
