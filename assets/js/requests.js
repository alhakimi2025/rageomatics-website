import { mountPlot } from "./plot.js";
const whatsapp = "https://wa.me/967771305123?text=";
export function mountQuote(form, services, t) {
  // The in-form WhatsApp action takes over while visible on narrow screens.
  const quick = document.querySelector(".quick");
  const observer = new IntersectionObserver(([entry]) =>
    quick.classList.toggle("covered", entry.isIntersecting),
  );
  observer.observe(form.querySelector("#share"));
  const service = form.elements.namedItem("service");
  for (const { slug, title } of services) service.add(new Option(title, slug));
  const selected = new URLSearchParams(location.search).get("service");
  if (services.some((s) => s.slug === selected)) service.value = selected;
  const capture = form.querySelector("#capture");
  function updateBrief() {
    const satellite = service.value === "high-res-images";
    capture.hidden = capture.disabled = !satellite && service.value !== "aerial";
    form.querySelector("#satNote").hidden = !satellite;
    form.querySelector("#airNote").hidden = satellite;
  }
  service.onchange = updateBrief;
  form.addEventListener("reset", () => requestAnimationFrame(updateBrief));
  updateBrief();
  const status = form.querySelector("[role=status]");
  mountPlot(form, t);
  const submit = form.querySelector("[type=submit]");
  const key = form.elements.namedItem("access_key").value.trim();
  const configured = key && key !== "YOUR_WEB3FORMS_ACCESS_KEY";
  const fallback = t(
    "الإرسال الإلكتروني غير مفعّل حاليًا. استخدم واتساب أو البريد المباشر.",
    "Online submission is not configured yet. Use WhatsApp or email us directly.",
  );
  submit.disabled = !configured;
  if (!configured) {
    status.textContent = fallback;
  }
  // Keep one correspondence reference across retries and WhatsApp for this draft.
  let reference;
  function draftReference() {
    if (!reference) {
      const bytes = crypto.getRandomValues(new Uint8Array(6));
      reference =
        "RAG-" +
        Array.from(bytes, (b) => b.toString(16).padStart(2, "0"))
          .join("")
          .toUpperCase();
    }
    return reference;
  }
  form.querySelector("#share").onclick = () => {
    const lines = [t("طلب عرض سعر", "Request for quotation"), draftReference()];
    for (const label of form.querySelectorAll("label")) {
      const field = label.control;
      if (field.matches(":disabled") || !field.value.trim()) continue;
      const value = field === service ? field.selectedOptions[0].textContent : field.value.trim();
      lines.push(label.firstChild.textContent.trim().replace(/\s*\*$/, "") + " — " + value);
    }
    const plot = form.elements.namedItem("parcel_wgs84");
    if (!plot.disabled) lines.push(plot.value);
    window.open(whatsapp + encodeURIComponent(lines.join("\n")), "_blank", "noopener,noreferrer");
  };
  form.onsubmit = async (event) => {
    event.preventDefault();
    if (!configured || submit.disabled || form.elements.namedItem("botcheck").checked) return;
    submit.disabled = true;
    status.textContent = t("جارٍ الإرسال…", "Sending…");
    const data = new FormData(form);
    const id = draftReference();
    data.set("reference", id);
    data.set("subject", `[${id}] ${data.get("subject")}`);
    data.set("service", service.selectedOptions[0].textContent);
    data.set("message", data.get("notes")?.trim() || data.get("service"));
    data.delete("notes");
    try {
      const res = await fetch(form.action, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: data,
        signal: AbortSignal.timeout(30000),
      });
      if (!res.ok || !(await res.json()).success) throw Error();
      status.textContent =
        t("تم إرسال طلبك بنجاح. احتفظ برقم المتابعة ", "Request sent. Save your reference ") + id;
      reference = undefined;
      form.reset();
    } catch {
      status.textContent =
        t(
          "تعذّر تأكيد الإرسال. أعد المحاولة أو استخدم واتساب مع رقم المتابعة ",
          "Could not confirm submission. Retry or use WhatsApp with reference ",
        ) + id;
    } finally {
      submit.disabled = false;
    }
  };
}
export function mountCheckout(product, t) {
  const receipt = document.getElementById("receipt");
  const template = new URL(receipt.href).searchParams.get("text");
  const slug = new URLSearchParams(location.search).get("product");
  if ([...product.options].some((o) => o.value === slug)) product.value = slug;
  function update() {
    const label = product.value ? product.selectedOptions[0].textContent : "";
    receipt.href =
      whatsapp +
      encodeURIComponent(template.replace(t("المنتج:", "Product:"), (match) => match + " " + label));
    const inquiry = document.getElementById("inquire");
    if (inquiry) {
      const text = encodeURIComponent(
        "Please confirm international payment and delivery options.\nProduct: " + label + "\nCountry: ",
      );
      inquiry.href = whatsapp + text;
      document.getElementById("mail").href =
        "mailto:ramzi@rageomatics.me?subject=International%20order&body=" + text;
    }
  }
  product.onchange = update;
  update();
}
