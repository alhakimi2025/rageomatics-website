import { mountTerrain } from "./terrain.js";

const lang = document.documentElement.lang;
const ar = lang === "ar";
const t = (arabic, english) => (ar ? arabic : english);
const root = new URL("../../", import.meta.url);
const base = new URL(ar ? "./" : "en/", root);
const page = location.pathname.slice(base.pathname.length);
const $ = (s) => document.querySelector(s);
const paths = {
  arrow: "M4 12h16m-7-7 7 7-7 7",
  tiles: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  layers: "M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5",
  menu: "M3 6h18M3 12h18M3 18h18",
  close: "M5 5l14 14M19 5 5 19",
  globe: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-8 10 0 20 8-10 0-20",
  award: "M19 9a7 7 0 1 1-14 0 7 7 0 1 1 14 0M8 15l-1 7 5-3 5 3-1-7M10 9l1.5 1.5L14 7",
  home: "M2 10l10-8 10 8M5 8v13h5v-7h4v7h5V8",
  star: "M12 2l3 6.5 7 1-5 5 1.2 7L12 18l-6.2 3.5L7 14.5l-5-5 7-1z",
  road: "M8 3 3 21M16 3l5 18M12 3v3m0 4v4m0 4v3",
  water: "M2 7q2-3 5 0t5 0 5 0 5 0M2 13q2-3 5 0t5 0 5 0 5 0M2 19q2-3 5 0t5 0 5 0 5 0",
  survey: "M5 6l13-4 1 6-13 4zM12 11v11m0-11L5 22m7-11 7 11",
  parcel: "M3 3h4v4H3zM17 3h4v4h-4zM3 17h4v4H3zM17 17h4v4h-4zM5 7v10M19 7v10M7 5h10M7 19h10M7 17 17 7",
  code: "M7 6l-6 6 6 6m10-12 6 6-6 6M14 3l-4 18",
  cube: "M12 2l9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10",
  whatsapp: "M3 21l1.3-4.8A9.5 9.5 0 1 1 8 20zM8 7q-2 2 1 6t7 4l1.5-2.5-3-1.5-1.5 1q-2-1-3-3l1-1-1.5-3z",
};
function icon(name) {
  return `<svg class="icon ${name}" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
}
function shell() {
  const brand = `<a class="brand" dir="ltr" href="${base}"><svg viewBox="0 0 44 40" aria-hidden="true"><path fill="currentColor" d="M1 36 19 4h7L8 36zm12 0 14-25 16 25h-9l-7-12-7 12z"/><path fill="var(--gold)" d="M1 36Q25 21 43 34Q24 29 10 39z"/></svg>RAGEOMATICS</a>`;
  const links = [
    ["", "الرئيسية", "Home"],
    ["#services", "الخدمات", "Services"],
    ["projects/", "المشاريع", "Projects"],
    ["about.html", "من نحن", "About"],
    ["store/", "المتجر", "Store"],
    ["blog/", "المدونة", "Blog"],
  ];
  const nav = links
    .map(([url, a, e]) => `<a href="${base}${url}" data-path="${url}">${t(a, e)}</a>`)
    .join("");
  const contact = `<a class="btn" href="${base}contact.html">${t("تواصل معنا", "Contact Us")}${icon("arrow")}</a>`;
  document.body.insertAdjacentHTML(
    "afterbegin",
    `
<a class="skip" href="#content">${t("تخطَّ إلى المحتوى", "Skip to content")}</a>
<header><div class="container bar">${brand}
<nav class="wide">${nav}</nav>
<a class="language" hreflang="${t("en", "ar")}">${icon("globe")}${t("الإنجليزية", "العربية")}</a>
<div class="wide">${contact}</div>
<button id="menu" aria-controls="drawer" aria-expanded="false" aria-label="${t("القائمة", "Menu")}">${icon("menu")}</button></div></header>
<dialog id="drawer" aria-label="${t("القائمة", "Menu")}"><button class="dismiss" aria-label="${t("إغلاق", "Close")}">${icon("close")}</button><nav>${nav}${contact}</nav></dialog>`,
  );
  document.body.insertAdjacentHTML(
    "beforeend",
    `<footer><div class="container bar">${brand}<small>© ${new Date().getFullYear()} ${t("آر إي جيوماتكس. جميع الحقوق محفوظة.", "RAGEOMATICS. All rights reserved.")}</small><a href="mailto:ramzi@rageomatics.me">ramzi@rageomatics.me</a></div></footer>
<a class="quick" aria-label="${t("واتساب", "WhatsApp")}" href="https://wa.me/967771305123">${icon("whatsapp")}</a>`,
  );
  function sync() {
    $(".language").href = new URL((ar ? "en/" : "") + page + location.search + location.hash, root);
    const active =
      page.replace(/index\.html$/, "").replace(/\/.*$/, "/") ||
      (location.hash === "#services" ? "#services" : "");
    document.querySelectorAll("[data-path]").forEach((a) => {
      if (a.dataset.path === active) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
  }
  sync();
  window.addEventListener("hashchange", sync);
  const drawer = $("#drawer"),
    menu = $("#menu");
  menu.onclick = () => {
    drawer.showModal();
    menu.setAttribute("aria-expanded", true);
  };
  drawer.onclick = (e) => {
    if (e.target.closest("a,button") || e.target === drawer) drawer.close();
  };
  drawer.onclose = () => menu.setAttribute("aria-expanded", false);
  matchMedia("(min-width: 1000px)").onchange = () => drawer.close();
  document.querySelectorAll("[data-icon]").forEach((el) => (el.outerHTML = icon(el.dataset.icon)));
}
shell();

async function load(target, name, render) {
  if (!target) return;
  try {
    const response = await fetch(new URL("data/" + name + ".json", root));
    if (!response.ok) throw Error(response.status);
    render(await response.json());
  } catch (error) {
    console.error(name, error);
    if (target.tagName !== "INPUT")
      target.textContent = t(
        "تعذّر تحميل المحتوى. أعد تحميل الصفحة.",
        "Could not load content. Please reload.",
      );
  }
}
load($("#pillars"), "services", (items) => {
  $("#pillars").innerHTML = items
    .map(
      ({ slug, icon: key, [lang]: s }) =>
        `<a class="card service" href="contact.html?service=${slug}">${icon(key)}<h3>${s.title}</h3><p>${s.description}</p><span>${t("اطلب تسعيرة", "Request Quote")} ${icon("arrow")}</span></a>`,
    )
    .join("");
});
const field = $("[name=service]");
const slug = new URLSearchParams(location.search).get("service");
if (slug)
  load(field, "services", (items) => {
    if (!field.value) field.value = items.find((item) => item.slug === slug)?.[lang].title || "";
  });
load($("#posts"), "posts", (posts) => {
  $("#posts").innerHTML = posts
    .map(
      (p) =>
        `<article class="card"><h2>${p["title_" + lang]}</h2><small>${p.date} · ${p.tags[lang].join(t("، ", ", "))}</small><p>${p["excerpt_" + lang]}</p><a class="btn" href="${p["url_" + lang]}">${t("اقرأ المقال", "Read article")}</a></article>`,
    )
    .join("");
});
const categories = {
  all: t("الكل", "All"),
  civil: t("سيفيل ثري دي", "Civil 3D"),
  gis: t("نظم المعلومات والذكاء الجيومكاني", "GIS & GeoAI"),
  water: t("الهيدرولوجيا", "Hydrology"),
  survey: t("النمذجة والمساحة", "3D & Surveying"),
};
function comparison(before, after) {
  return `<div class="comparison" dir="ltr"><img src="${before}" alt=""><img src="${after}" alt=""><span>${t("قبل", "Before")}</span><span>${t("بعد", "After")}</span><b>↔</b><input type="range" value="50" aria-label="${t("مقارنة قبل وبعد", "Compare before and after")}"></div>`;
}
load($("#grid"), "projects", (items) => {
  const grid = $("#grid"),
    filters = $("#filters"),
    search = $("#q");
  const modal = document.createElement("dialog");
  modal.className = "study";
  modal.setAttribute("aria-labelledby", "study-title");
  document.body.append(modal);
  modal.onclick = (e) => {
    if (e.target === modal || e.target.closest("button")) modal.close();
  };
  function open(item) {
    const { title, description } = item[lang];
    const compare = item.comparison;
    modal.innerHTML = `<article><button class="dismiss" aria-label="${t("إغلاق", "Close")}">${icon("close")}</button>
${compare ? comparison(new URL(compare.before, root), new URL(compare.after, root)) : `<img src="${new URL(item.image, root)}" alt="">`}
<div class="details"><small>${compare ? t("رسم توضيحي لتطوير الشبكة", "Illustrative network upgrade") : t("صورة توضيحية", "Illustrative image")}</small><h2 id="study-title">${title}</h2><p>${description}</p>${item.contextImage ? `<img class="context" loading="lazy" src="${new URL(item.contextImage, root)}" alt="${t("صورة توضيحية", "Illustrative image")}">` : ""}<a class="btn" href="${base}contact.html">${t("اطلب تسعيرة", "Request Quote")}</a></div></article>`;
    const slider = modal.querySelector("input");
    if (slider)
      slider.oninput = () => slider.parentElement.style.setProperty("--cut", slider.value + "%");
    modal.showModal();
  }
  function render(category = "all") {
    const term = search?.value.trim().toLowerCase() || "";
    const shown = items.filter(
      (p) =>
        (category === "all" || category === p.category) &&
        [p[lang].title, categories[p.category], p[lang].description]
          .join(" ")
          .toLowerCase()
          .includes(term),
    );
    grid.innerHTML =
      shown
        .map(
          (p) =>
            `<button class="project card" aria-haspopup="dialog"><img loading="lazy" src="${new URL(p.image, root)}" alt=""><span><small>${categories[p.category]}</small><strong>${p[lang].title}</strong>${icon("arrow")}</span></button>`,
        )
        .join("") || t("لا توجد نتائج", "No results");
    grid.querySelectorAll("button").forEach((b, i) => (b.onclick = () => open(shown[i])));
  }
  if (filters) {
    filters.innerHTML = Object.entries(categories)
      .map(
        ([key, label]) =>
          `<button aria-pressed="${key === "all"}" data-category="${key}">${label}</button>`,
      )
      .join("");
    filters.onclick = (e) => {
      if (!e.target.matches("button")) return;
      for (const b of filters.children) b.setAttribute("aria-pressed", b === e.target);
      render(e.target.dataset.category);
    };
  }
  if (search) search.oninput = () => render();
  render();
});

if ($("#terrain")) {
  mountTerrain($("#terrain"), t, icon);
  // Keep the floating link clear of the layer switches on narrow screens.
  const tools = $(".tools"),
    quick = $(".quick");
  function avoidControls() {
    const box = tools.getBoundingClientRect();
    quick.classList.toggle(
      "lift",
      innerWidth < 1400 && box.top < innerHeight - 14 && box.bottom > innerHeight - 78,
    );
  }
  avoidControls();
  window.addEventListener("scroll", avoidControls, { passive: true });
  window.addEventListener("resize", avoidControls);
  const stack = [
    ["layers", "آرك جي آي إس برو", "ArcGIS Pro"],
    ["road", "أوتوكاد سيفيل ثري دي", "AutoCAD Civil 3D"],
    ["cube", "إنفراوركس", "InfraWorks"],
    ["tiles", "ريفيت", "Revit"],
    ["parcel", "محاكاة حركة المركبات", "Vehicle Tracking"],
    ["code", "بايثون / آرك باي / كيو تي", "Python / ArcPy / Qt"],
    ["globe", "مستقبل لايكا جي إس 18", "Leica GS18 GNSS"],
    ["survey", "المحطة الشاملة", "Total Station"],
  ];
  $("#stack").innerHTML = stack.map(([key, a, e]) => `<div>${icon(key)}${t(a, e)}</div>`).join("");
  const profiles = [
    ["أب وورك", "Upwork", "www.upwork.com/freelancers/~01417a81be10f97ca5"],
    ["لينكدإن", "LinkedIn", "www.linkedin.com/in/ramzi-al-hakimi"],
    ["فيسبوك", "Facebook", "www.facebook.com/rageomatics2026/"],
    ["يوتيوب", "YouTube", "www.youtube.com/@RAGEOMATICS"],
    ["تقييمات جوجل", "Google Reviews", "g.page/r/CYJtC5SJ8eKuEBI/review"],
    ["جيت هب", "GitHub", "github.com/alhakimi2025"],
    ["أوركيد", "ORCID", "orcid.org/0009-0000-6784-9373"],
    ["البريد الإلكتروني", "Email", "mailto:ramzi@rageomatics.me"],
  ];
  $("#profiles").innerHTML = profiles
    .map(
      ([a, e, url]) =>
        `<a href="${url.startsWith("mailto:") ? url : "https://" + url}">${t(a, e)} ${icon("arrow")}</a>`,
    )
    .join("");
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const observer = new IntersectionObserver((entries) =>
      entries.forEach(({ target, isIntersecting }) => {
        if (!isIntersecting) return;
        observer.unobserve(target);
        const start = performance.now();
        function animate(now) {
          const progress = Math.min(1, Math.max(0, (now - start) / 1000));
          target.textContent =
            Math.round(target.dataset.count * (1 - (1 - progress) ** 3)).toLocaleString("en-US") + "+";
          if (progress < 1) requestAnimationFrame(animate);
        }
        requestAnimationFrame(animate);
      }),
    );
    document.querySelectorAll("[data-count]").forEach((el) => observer.observe(el));
  }
}
document.querySelectorAll("[data-copy]").forEach(
  (btn) =>
    (btn.onclick = async () => {
      const value = $(btn.dataset.copy).textContent.trim();
      try {
        await navigator.clipboard.writeText(value);
        btn.textContent = t("تم النسخ", "Copied");
        setTimeout(() => (btn.textContent = t("نسخ", "Copy")), 1200);
      } catch {
        alert(t("انسخ الرقم يدويًا ", "Copy manually ") + value);
      }
    }),
);
if (document.body.hasAttribute("data-ads") && location.hostname === "www.rageomatics.me") {
  const script = document.createElement("script");
  script.crossOrigin = "anonymous";
  script.src =
    "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-2040195950380950";
  document.head.append(script);
}
