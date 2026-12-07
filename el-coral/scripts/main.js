/* =============================================================
   main.js — builds the page from config.js (SHOP).
   You should NOT need to edit this file for a new demo:
   change scripts/config.js instead.
   Also used by legal.html (it just skips the parts that aren't there).
   ============================================================= */

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

// Escape text before putting it into HTML
function esc(text) {
  return String(text).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

// "hero.title" -> SHOP.hero.title
const pick = (path) => path.split(".").reduce((obj, key) => (obj == null ? obj : obj[key]), SHOP);

// An <img>, or a grey "Foto" box when the photo isn't ready yet
function imgHTML(src, alt, { w = 1200, h = 900, eager = false, srcset = "", sizes = "" } = {}) {
  if (!src) return `<div class="ph-img" role="img" aria-label="Foto pendiente"><span>Foto</span></div>`;
  const load = eager ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"';
  const resp = srcset ? ` srcset="${esc(srcset)}" sizes="${esc(sizes)}"` : "";
  return `<img src="${esc(src)}"${resp} width="${w}" height="${h}" ${load} alt="${esc(alt || "")}">`;
}

/* ---------- 1. Colours + simple text/links ---------- */
function fillBasics() {
  // optional brand colours from config
  const c = SHOP.colors || {};
  if (c.accent) document.documentElement.style.setProperty("--accent", c.accent);
  if (c.accentDark) document.documentElement.style.setProperty("--accent-dark", c.accentDark);

  // data-s="path": text from config. Empty value -> hide the element.
  $$("[data-s]").forEach((el) => {
    const value = pick(el.dataset.s);
    if (value) el.textContent = value;
    else el.hidden = true;
  });

  // data-href="phone" | "maps" | "instagram"
  const links = { phone: SHOP.phoneLink, maps: SHOP.mapsUrl, instagram: SHOP.instagram };
  $$("[data-href]").forEach((a) => (a.href = links[a.dataset.href] || "#"));
  if (!SHOP.instagram) $$("[data-instagram-item]").forEach((el) => (el.hidden = true));

  // Google rating
  const r = SHOP.rating || {};
  $$("[data-rating]").forEach((el) => (el.textContent = r.score));
  $$("[data-rating-count]").forEach((el) => (el.textContent = r.count));
  if (!r.count) $$("[data-rating-badge]").forEach((el) => (el.hidden = true));

  $$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));
  const msg = $("[data-placeholder]");
  if (msg && SHOP.contact) msg.placeholder = SHOP.contact.placeholder;
}

/* ---------- 2. Photos (hero + about) ---------- */
function fillImages() {
  const slots = {
    hero: [SHOP.hero?.img, SHOP.hero?.alt, { w: 1400, h: 1050, eager: true, srcset: SHOP.hero?.srcset, sizes: "(max-width: 960px) 100vw, 50vw" }],
    about1: [SHOP.about?.img1, SHOP.about?.alt1, { w: 800, h: 1000 }],
    about2: [SHOP.about?.img2, SHOP.about?.alt2, { w: 900, h: 700 }],
  };
  $$("[data-img]").forEach((box) => {
    const s = slots[box.dataset.img];
    if (s) box.innerHTML = imgHTML(...s);
  });
}

/* ---------- 3. Lists: highlights, services, about, gallery ---------- */
function fillLists() {
  const hl = $("[data-highlights]");
  if (hl) hl.innerHTML = SHOP.highlights.map((h) => `<li><strong>${esc(h.big)}</strong><span>${esc(h.label)}</span></li>`).join("");

  const svc = $("[data-services]");
  if (svc) {
    svc.innerHTML = SHOP.services.items
      .map((it) => {
        const price = formatPrice(it.price);
        return `
      <article class="item rv">
        <div class="item__img">${imgHTML(it.img, it.alt, { w: 700, h: 525 })}</div>
        <div class="item__body">
          <div class="item__top"><h3>${esc(it.name)}</h3>${price ? `<span class="item__price">${esc(price)}</span>` : ""}</div>
          ${it.desc ? `<p>${esc(it.desc)}</p>` : ""}
        </div>
      </article>`;
      })
      .join("");
  }

  const text = $("[data-about-text]");
  if (text) text.innerHTML = SHOP.about.text.map((p) => `<p>${esc(p)}</p>`).join("");
  const facts = $("[data-about-facts]");
  if (facts) facts.innerHTML = SHOP.about.facts.map((f) => `<li>${esc(f)}</li>`).join("");
  const quote = $("[data-quote]");
  if (quote && !SHOP.about.quote?.text) quote.hidden = true;

  const gal = $("[data-gallery]");
  if (gal && SHOP.gallery.length) {
    gal.innerHTML = SHOP.gallery.map((g) => `<figure class="rv">${imgHTML(g.img, g.alt, { w: 700, h: 700 })}</figure>`).join("");
    $("[data-gallery-section]").hidden = false;
  }
}

/* ---------- 4. Opening hours + "abierto ahora" ---------- */
function fillHours() {
  const today = new Date().getDay();
  const groups = groupedHours();
  const list = $("[data-hours]");
  if (list) {
    list.innerHTML = groups
      .map((g) => `<li class="${g.days.includes(today) ? "is-today" : ""}"><span>${esc(g.label)}</span><span>${esc(g.range)}</span></li>`)
      .join("");
  }
  const foot = $("[data-footer-hours]");
  if (foot) foot.innerHTML = groups.map((g) => `<li><span>${esc(g.label)}</span><span>${esc(g.range)}</span></li>`).join("");

  const open = $("[data-open]");
  if (open) {
    const now = isOpenNow();
    open.classList.toggle("is-open", now);
    open.querySelector("span").textContent = now ? "Abierto ahora" : "Cerrado ahora";
  }
}

/* ---------- 5. Reviews carousel (snap scroll + arrows) ---------- */
function fillReviews() {
  const track = $("[data-carousel]");
  if (!track) return;
  const stars = '<svg class="star" aria-hidden="true"><use href="#i-star"/></svg>'.repeat(5);
  track.innerHTML = SHOP.reviews
    .map(
      (r) => `
    <article class="review">
      <span class="review__stars" role="img" aria-label="5 de 5 estrellas">${stars}</span>
      <p class="review__text">«${esc(r.text)}»</p>
      <p class="review__who"><span class="review__av" aria-hidden="true">${esc(r.name.charAt(0))}</span>${esc(r.name)}</p>
    </article>`
    )
    .join("");

  const step = () => (track.querySelector(".review")?.offsetWidth || 320) + 18;
  const behavior = reduceMotion ? "auto" : "smooth";
  $("[data-car-prev]").addEventListener("click", () => track.scrollBy({ left: -step(), behavior }));
  $("[data-car-next]").addEventListener("click", () => track.scrollBy({ left: step(), behavior }));

  // Moves on by itself every few seconds (back to the start at the end); pauses while you hover, touch or tab into it.
  if (reduceMotion) return;
  let paused = false;
  setInterval(() => {
    if (paused || document.hidden) return;
    const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
    track.scrollTo({ left: atEnd ? 0 : track.scrollLeft + step(), behavior: "smooth" });
  }, 3800);
  const box = track.closest("section");
  const pause = () => (paused = true);
  const resume = () => (paused = false);
  box.addEventListener("pointerenter", pause);
  box.addEventListener("pointerleave", resume);
  box.addEventListener("focusin", pause);
  box.addEventListener("focusout", resume);
  track.addEventListener("touchstart", pause, { passive: true });
  track.addEventListener("touchend", () => setTimeout(resume, 4000), { passive: true });
}

/* ---------- 6. Top bar: mobile menu + shadow on scroll ---------- */
function initMenu() {
  const bar = $("[data-topbar]");
  const btn = $("[data-menu]");
  if (!bar) return;
  const onScroll = () => bar.classList.toggle("is-scrolled", window.scrollY > 8);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
  if (!btn) return;

  const setOpen = (open) => {
    bar.classList.toggle("is-open", open);
    btn.setAttribute("aria-expanded", String(open));
    btn.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
  };
  btn.addEventListener("click", () => setOpen(!bar.classList.contains("is-open")));
  bar.querySelectorAll(".nav a").forEach((a) => a.addEventListener("click", () => setOpen(false)));
  document.addEventListener("keydown", (e) => e.key === "Escape" && setOpen(false));
  document.addEventListener("click", (e) => !bar.contains(e.target) && setOpen(false));
}

/* ---------- 7. Scroll reveals (fade + rise once, staggered) ---------- */
function initReveal() {
  const items = $$(".rv");
  // small stagger for items that sit next to each other
  items.forEach((el) => {
    const i = Array.prototype.indexOf.call(el.parentElement.children, el);
    el.style.setProperty("--d", Math.min(i, 5) * 0.07 + "s");
  });
  if (!("IntersectionObserver" in window)) return items.forEach((el) => el.classList.add("in"));
  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => e.isIntersecting && (e.target.classList.add("in"), io.unobserve(e.target))),
    { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
  );
  items.forEach((el) => io.observe(el));
}

// Turns the red error state of one field on/off
function flag(box, bad) {
  box.classList.toggle("is-invalid", bad);
  const input = box.querySelector("input, textarea");
  const err = box.querySelector(".field__err");
  if (!input) return;
  input.setAttribute("aria-invalid", String(bad));
  if (bad && err) input.setAttribute("aria-describedby", err.id);
  else input.removeAttribute("aria-describedby");
}

/* ---------- 8. Contact form (demo mode until a Web3Forms key exists) ---------- */
function initForm() {
  const form = document.getElementById("contact-form");
  if (!form) return;
  const btn = form.querySelector("[data-submit]");
  const label = form.querySelector("[data-submit-label]");
  const status = form.querySelector("[data-status]");
  const demo = form.querySelector("[data-demo]");
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  // true when everything is filled in correctly
  function validate() {
    const checks = [
      form.elements.name.value.trim().length >= 2,
      form.elements.phone.value.replace(/\D/g, "").length >= 9,
      form.elements.message.value.trim().length >= 5,
    ];
    form.querySelectorAll("[data-field]").forEach((f, i) => flag(f, !checks[i]));
    const consentOk = form.elements.consent.checked;
    flag(form.querySelector(".switch"), !consentOk);
    form.elements.consent.setAttribute("aria-invalid", String(!consentOk));
    return checks.every(Boolean) && consentOk;
  }

  // clear the red state as soon as the person fixes something
  form.addEventListener("input", (e) => {
    const box = e.target.closest("[data-field], .switch");
    if (box) flag(box, false);
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (btn.dataset.state === "loading") return;
    status.textContent = "";
    status.classList.remove("is-error");
    demo.classList.remove("is-shown");

    if (!validate()) {
      status.textContent = "Revisa los campos marcados.";
      status.classList.add("is-error");
      form.querySelector("[aria-invalid=true]")?.focus();
      return;
    }

    const data = {
      name: form.elements.name.value.trim(),
      phone: form.elements.phone.value.trim(),
      message: form.elements.message.value.trim(),
    };
    const subject = `${SHOP.contact.subject} · ${SHOP.name}`;
    btn.dataset.state = "loading";
    btn.disabled = true;
    label.textContent = "Enviando…";

    try {
      const isBot = form.elements.website.value !== ""; // honeypot: real people never fill it
      const [result] = await Promise.all([
        isBot
          ? Promise.resolve({ demo: false })
          : sendEmail({
              subject,
              fromName: data.name,
              message: `Nombre: ${data.name}\nTeléfono: ${data.phone}\n\n${data.message}`,
              fields: { name: data.name, phone: data.phone },
            }),
        wait(900),
      ]);

      btn.dataset.state = "done";
      label.textContent = "Enviado";
      if (result.demo) {
        status.textContent = "Modo demo: no se ha enviado nada todavía.";
        demo.innerHTML = `<strong>Esto es lo que recibiría la pastelería</strong>Asunto: ${esc(subject)}\nNombre: ${esc(data.name)}\nTeléfono: ${esc(data.phone)}\nMensaje: ${esc(data.message)}`;
        demo.classList.add("is-shown");
      } else {
        status.textContent = "¡Recibido! Te llamamos en cuanto lo veamos.";
      }
      form.reset();
      await wait(2400);
    } catch (err) {
      status.textContent = err.message || "No se pudo enviar. Llámanos por teléfono.";
      status.classList.add("is-error");
    } finally {
      btn.dataset.state = "idle";
      btn.disabled = false;
      label.textContent = "Enviar";
    }
  });
}

/* ---------- 9. Phones: photo rows slide by themselves (CSS); a hidden copy makes the loop seamless ---------- */
function initSlideRows() {
  $$("[data-services], [data-gallery]").forEach((row) => {
    Array.from(row.children).forEach((el) => {
      const copy = el.cloneNode(true);
      copy.className = el.className.replace(/\brv\b/, "") + " is-copy";
      copy.setAttribute("aria-hidden", "true");
      copy.querySelectorAll("img").forEach((img) => (img.alt = ""));
      row.appendChild(copy);
    });
  });
}

/* ---------- Start ---------- */
fillBasics();
fillImages();
fillLists();
initSlideRows();
fillHours();
fillReviews();
initMenu();
initReveal();
initForm();
