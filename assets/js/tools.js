import { toUTM, fromUTM, slope, volume } from "./engineering.js";

export function mountTools(t) {
  const unit = t("م", "m");
  const format = (x, d = 3) =>
    x !== 0 && Math.abs(x) < 10 ** -d
      ? x.toExponential(3)
      : new Intl.NumberFormat("en-US", { maximumFractionDigits: d, useGrouping: false }).format(x);
  // Small schematics use only validated numeric inputs.
  function draw(form, markup) {
    const svg = form.closest("section").querySelector(".schematic");
    svg.innerHTML = markup;
    svg.style.display = markup ? "block" : "none";
  }
  function locationPlot(zone, lat, lon) {
    const x = 24 + (252 * (lon - 42)) / 12,
      y = 112 - (lat * 90) / 84;
    return `<rect x="${zone === 38 ? 24 : 150}" y="22" width="126" height="90" fill="#06b6d42c"/>
<path d="M24 22H276V112H24ZM150 22V112M87 22V112M213 22V112" stroke="#5b869c" fill="none" stroke-dasharray="3 3"/>
<text x="87" y="15">38N</text><text x="213" y="15">39N</text>
<path d="M${x} 22V112M24 ${y}H276" stroke="#06b6d4"/>
<circle cx="${x}" cy="${y}" r="5" fill="#f59e0b"/>`;
  }
  function gradePlot(s) {
    const height = 36 * Math.sign(s.rise) * Math.min(1, Math.abs(s.grade) / 12);
    return `<path d="M24 ${65 + height}H276V${65 - height}Z" fill="#06b6d420" stroke="#06b6d4" stroke-dasharray="4 3"/>
<path d="M24 ${65 + height}L276 ${65 - height}" stroke="#f59e0b" stroke-width="3"/>
<text x="150" y="45">${Number(s.grade.toPrecision(5))}%</text>`;
  }
  function volumePlot(w, top, h) {
    const k = Math.min(220 / Math.max(top, w), 72 / h),
      a = (w * k) / 2,
      b = (top * k) / 2,
      d = (h * k) / 2;
    return `<path d="M${150 - b} ${65 - d}h${2 * b}L${150 + a} ${65 + d}h${-2 * a}Z" fill="#06b6d42a" stroke="#f59e0b" stroke-width="2"/>
<path d="M28 ${65 - d}v${2 * d}" stroke="#06b6d4" stroke-dasharray="3 2"/>
<text x="150" y="${56 - d}">${top}</text><text x="150" y="${120}">${w}</text><text x="28" y="65" transform="rotate(-90 28 65)">${h}</text>`;
  }
  function calculate(form) {
    const input = (name) => form.elements.namedItem(name);
    const number = (name) => input(name).valueAsNumber;
    const result = form.querySelector(".results");
    const inverse = form.id === "coordinates" && input("direction").value === "inverse";
    const trapezoid = form.id === "volume" && input("shape").value === "trapezoid";
    if (form.id === "coordinates") {
      for (const key of ["lat", "lon", "east", "north"]) {
        const hidden = ["lat", "lon"].includes(key) === inverse;
        input(key).disabled = hidden;
        input(key).closest("label").hidden = hidden;
      }
    }
    if (form.id === "volume") {
      input("top").disabled = !trapezoid;
      input("top").closest("label").hidden = !trapezoid;
    }
    try {
      if (!form.checkValidity()) throw RangeError();
      let rows;
      if (form.id === "coordinates") {
        const zone = +input("zone").value;
        const [a, b] = inverse
          ? fromUTM(number("east"), number("north"), zone)
          : toUTM(number("lat"), number("lon"), zone);
        draw(form, locationPlot(zone, inverse ? a : number("lat"), inverse ? b : number("lon")));
        const values = inverse ? [a.toFixed(8), b.toFixed(8)] : [a.toFixed(3), b.toFixed(3)];
        input(inverse ? "lat" : "east").value = values[0];
        input(inverse ? "lon" : "north").value = values[1];
        rows = inverse
          ? [
              [t("خط العرض", "Latitude"), values[0] + "°"],
              [t("خط الطول", "Longitude"), values[1] + "°"],
            ]
          : [
              [t("الشرقيات", "Easting"), values[0] + " " + unit],
              [t("الشماليات", "Northing"), values[1] + " " + unit],
            ];
      } else if (form.id === "grade") {
        const s = slope(number("start"), number("end"), number("run"));
        draw(form, gradePlot(s));
        rows = [
          [t("الميل", "Grade"), format(s.grade, 6) + "%"],
          [
            t("رأسي إلى أفقي", "Vertical to horizontal"),
            s.rise === 0 ? t("أفقي", "Level") : "1 : " + format(s.ratio, 6),
          ],
          [t("فرق المنسوب", "Elevation change"), format(s.rise) + " " + unit],
          [t("المسافة الأفقية", "Horizontal distance"), format(s.run) + " " + unit],
          [t("المسافة المائلة", "Slope distance"), format(s.length) + " " + unit],
        ];
      } else {
        const w = number("bottom"),
          h = number("depth");
        draw(form, volumePlot(w, trapezoid ? number("top") : w, h));
        const v = volume(w, trapezoid ? number("top") : w, h, number("length"), number("count"));
        rows = [
          [t("مساحة المقطع الواحد", "Single section area"), format(v.area) + " " + unit + "²"],
          [t("الحجم الكلي", "Total volume"), format(v.total) + " " + unit + "³"],
        ];
      }
      result.innerHTML = rows
        .map(([label, value]) => `<div><span>${label}</span><bdi dir="ltr">${value}</bdi></div>`)
        .join("");
    } catch (error) {
      draw(form, "");
      if (!(error instanceof RangeError)) throw error;
      result.textContent =
        form.id === "coordinates"
          ? t("تحقق من القيم والنطاق المحدد.", "Check coordinates and selected zone.")
          : t("تحقق من القيم والوحدات المطلوبة.", "Check the required values and units.");
    }
  }
  document.querySelectorAll(".calculator").forEach((form) => {
    form
      .closest("section")
      .querySelector(".calcIntro")
      .insertAdjacentHTML(
        "beforeend",
        '<svg class="schematic" aria-hidden="true" dir="ltr" viewBox="0 0 300 130"></svg>',
      );
    form.oninput = () => calculate(form);
    form.onsubmit = (e) => {
      e.preventDefault();
      calculate(form);
    };
    form.onreset = () => requestAnimationFrame(() => calculate(form));
    calculate(form);
  });
}
