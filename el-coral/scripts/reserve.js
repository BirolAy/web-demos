/* =============================================================
   reserve.js — the "Reservar" section: pick a roscón or a cake,
   filling, size, day, shop and your details. Sends an email
   (or shows "Modo demo" while there's no Web3Forms key).
   Uses esc(), imgHTML() and flag() from main.js, sendEmail() from mailer.js.
   ============================================================= */
(function () {
  const form = document.getElementById("reserve-form");
  const R = SHOP.reserve;
  if (!form || !R) return;

  // A row of iOS-style choices (radio buttons that look like a segmented control)
  const seg = (name, values) =>
    values.map((v, i) => `<label class="seg__opt"><input type="radio" name="${name}" value="${esc(v)}"${i === 0 ? " checked" : ""}><span>${esc(v)}</span></label>`).join("");

  form.querySelector("[data-res-items]").innerHTML = R.items
    .map(
      (it, i) => `
      <label class="pick">
        <input type="radio" name="product" value="${esc(it.id)}"${i === 0 ? " checked" : ""}>
        <span class="pick__img">${imgHTML(it.img, it.alt, { w: 700, h: 420 })}</span>
        <span class="pick__body"><strong>${esc(it.name)}</strong><span>${esc(it.desc)}</span></span>
        <span class="pick__check" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>
      </label>`
    )
    .join("");
  form.querySelector("[data-res-sizes]").innerHTML = seg("size", R.sizes);
  form.querySelector("[data-res-shops]").innerHTML = seg("shop", R.shops);

  // Earliest pickup: tomorrow (local date, not UTC)
  const dateInput = form.elements.date;
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  dateInput.min = iso(tomorrow);
  const maxDate = new Date();
  maxDate.setDate(maxDate.getDate() + 60);
  dateInput.max = iso(maxDate);

  const fillingStep = form.querySelector("[data-res-filling]");
  const current = () => R.items.find((it) => it.id === form.elements.product.value) || R.items[0];

  // Show the filling step only for items that have fillings, and renumber the steps
  function syncItem() {
    const it = current();
    const has = it.fillings.length > 0;
    fillingStep.hidden = !has;
    if (has) form.querySelector("[data-res-fillings]").innerHTML = seg("filling", it.fillings);
    form.querySelectorAll("[data-step-n]").forEach((el, i) => (el.textContent = i + (has ? 3 : 2)));
    summary();
  }

  const status = form.querySelector("[data-res-status]");
  const sumEl = form.querySelector("[data-res-summary]");
  const prettyDate = (v) => (v ? new Date(v + "T12:00").toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" }) : "");

  function summary() {
    const f = form.elements;
    const parts = [current().name, !fillingStep.hidden && f.filling ? f.filling.value.toLowerCase() : "", `${f.size.value} personas`, prettyDate(f.date.value), f.shop.value ? `en ${f.shop.value}` : ""];
    sumEl.textContent = parts.filter(Boolean).join(" · ");
  }

  function validate() {
    const f = form.elements;
    const d = f.date.value;
    const dateOk = !!d && d >= dateInput.min && d <= dateInput.max && SHOP.hours[new Date(d + "T12:00").getDay()].length > 0;
    const checks = {
      date: dateOk,
      name: f.name.value.trim().length >= 2,
      phone: f.phone.value.replace(/\D/g, "").length >= 9,
    };
    Object.entries(checks).forEach(([k, ok]) => flag(form.querySelector(`[data-rfield="${k}"]`), !ok));
    const consentOk = f.consent.checked;
    flag(form.querySelector(".switch"), !consentOk);
    f.consent.setAttribute("aria-invalid", String(!consentOk));
    return Object.values(checks).every(Boolean) && consentOk;
  }

  form.addEventListener("change", (e) => {
    if (e.target.name === "product") syncItem();
    else summary();
  });
  form.addEventListener("input", (e) => {
    const box = e.target.closest("[data-rfield], .switch");
    if (box) flag(box, false);
  });

  const btn = form.querySelector("[data-res-submit]");
  const label = form.querySelector("[data-res-label]");
  const demo = form.querySelector("[data-res-demo]");
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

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

    const f = form.elements;
    const lines = [
      `Pedido: ${current().name}`,
      !fillingStep.hidden && f.filling ? `Relleno: ${f.filling.value}` : "",
      `Personas: ${f.size.value}`,
      `Recogida: ${prettyDate(f.date.value)} en ${f.shop.value}`,
      `Nombre: ${f.name.value.trim()}`,
      `Teléfono: ${f.phone.value.trim()}`,
      f.note.value.trim() ? `Nota: ${f.note.value.trim()}` : "",
    ].filter(Boolean);
    const subject = `${R.subject} · ${SHOP.name}`;

    btn.dataset.state = "loading";
    btn.disabled = true;
    label.textContent = "Reservando…";
    try {
      const isBot = f.website.value !== "";
      const [result] = await Promise.all([
        isBot ? Promise.resolve({ demo: false }) : sendEmail({ subject, fromName: f.name.value.trim(), message: lines.join("\n"), fields: { name: f.name.value.trim(), phone: f.phone.value.trim() } }),
        wait(900),
      ]);
      btn.dataset.state = "done";
      label.textContent = "¡Reservado!";
      if (result.demo) {
        status.textContent = "Modo demo: no se ha enviado nada todavía.";
        demo.innerHTML = `<strong>Esto es lo que recibiría la pastelería</strong>${esc(lines.join("\n"))}`;
        demo.classList.add("is-shown");
      } else {
        status.textContent = "¡Reservado! Te llamamos para confirmar el precio.";
      }
      form.reset();
      syncItem();
      await wait(2400);
    } catch (err) {
      status.textContent = err.message || "No se pudo enviar. Llámanos por teléfono.";
      status.classList.add("is-error");
    } finally {
      btn.dataset.state = "idle";
      btn.disabled = false;
      label.textContent = "Reservar gratis";
    }
  });

  // Phones: hide the bottom "Reservar" bar while the form itself is on screen
  const bar = document.querySelector(".callbar");
  if (bar && "IntersectionObserver" in window) {
    new IntersectionObserver(([e]) => bar.classList.toggle("is-away", e.isIntersecting), { threshold: 0.15 }).observe(form);
  }

  syncItem();
})();
