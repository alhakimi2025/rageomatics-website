// All calculations are planar, in metres, with grid azimuth clockwise from north.
export function inverse(a, b) {
  const east = b[0] - a[0],
    north = b[1] - a[1];
  if (east === 0 && north === 0) throw RangeError();
  return [Math.hypot(east, north), ((Math.atan2(east, north) * 180) / Math.PI + 360) % 360];
}
export function stake([east, north], angle, length) {
  const r = (angle * Math.PI) / 180;
  return [east + length * Math.sin(r), north + length * Math.cos(r)];
}
function cross(a, b, c) {
  return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
}
function intersects(a, b, c, d) {
  for (let k = 0; k < 2; k++) {
    if (Math.max(a[k], b[k]) < Math.min(c[k], d[k]) || Math.min(a[k], b[k]) > Math.max(c[k], d[k]))
      return false;
  }
  return cross(a, b, c) * cross(a, b, d) <= 0 && cross(c, d, a) * cross(c, d, b) <= 0;
}
export function parcel(text) {
  const rows = text
    .trim()
    .replace(/^\ufeff/, "")
    .split(/\r?\n/)
    .filter((line) => line.trim());
  if (/^(e|easting)[,;\s]+(n|northing)$/i.test(rows[0]?.trim())) rows.shift();
  if (rows.length < 3 || rows.length > 501) throw RangeError();
  const pts = rows.map((row) => {
    const pair = row
      .trim()
      .replace(/[٠-٩۰-۹]/g, (d) => String(d.charCodeAt(0) & 15))
      .replaceAll("٫", ".")
      .split(/\s*[,;،]\s*|\s+/);
    if (
      pair.length !== 2 ||
      pair.some((v) => !/^[-+]?(?:\d+\.?\d*|\.\d+)$/.test(v) || Math.abs(Number(v)) > 1e8)
    )
      throw RangeError();
    return pair.map(Number);
  });
  if (pts[0].every((v, i) => v === pts.at(-1)[i])) pts.pop();
  const n = pts.length;
  if (n < 3 || n > 500) throw RangeError();
  let area = 0,
    perimeter = 0;
  const legs = pts.map((a, i) => {
    const b = pts[(i + 1) % n],
      c = pts[(i + 2) % n];
    const leg = inverse(a, b);
    if (cross(a, b, c) === 0 && (a[0] - b[0]) * (c[0] - b[0]) + (a[1] - b[1]) * (c[1] - b[1]) > 0)
      throw RangeError();
    for (let j = i + 2; j < n; j++) {
      if (i === 0 && j === n - 1) continue;
      if (intersects(a, b, pts[j], pts[(j + 1) % n])) throw RangeError();
    }
    area += cross(pts[0], a, b);
    perimeter += leg[0];
    return leg;
  });
  if (!area) throw RangeError();
  return { pts, legs, area: Math.abs(area) / 2, perimeter };
}
function plan(pts) {
  const xs = pts.map((p) => p[0]),
    ys = pts.map((p) => p[1]);
  const x0 = Math.min(...xs),
    y0 = Math.min(...ys),
    w = Math.max(...xs) - x0,
    h = Math.max(...ys) - y0;
  const k = Math.min(304 / w, 155 / h);
  const points = pts.map(([x, y]) => [180 + (x - x0 - w / 2) * k, 101 - (y - y0 - h / 2) * k]);
  return `<svg viewBox="0 0 360 202" dir="ltr" aria-hidden="true"><path d="M337 40V10l-6 14 6-4 6 4-6-14" stroke="#94a3b8" fill="none"/><polygon points="${points.join(" ")}" fill="#06b6d428" stroke="#06b6d4" stroke-width="2"/>${points.length > 24 ? "" : points.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="4" fill="#ffad20"/><text x="${x + 5}" y="${y - 5}" fill="white" font-size="11">${i + 1}</text>`).join("")}</svg>`;
}
export function mountSurvey(t) {
  const unit = t("م", "m");
  const measure = (x) => x.toFixed(3) + " " + unit;
  const bearing = (x) => (Number(x.toFixed(6)) % 360).toFixed(6) + "°";
  for (const form of document.querySelectorAll(".surveyForm")) {
    const results = form.querySelector(".results"),
      plot = form.closest("section").querySelector(".plot");
    const download = form.querySelector("[data-export]");
    let csv = "";
    const num = (name) => form.elements.namedItem(name).valueAsNumber;
    function compute() {
      try {
        if (!form.checkValidity()) throw RangeError();
        let rows;
        if (download) {
          const { pts, legs, area, perimeter } = parcel(form.elements.namedItem("points").value);
          plot.innerHTML = plan(pts);
          rows = [
            [t("المساحة", "Area"), measure(area) + "²"],
            [t("بالهكتار", "Hectares"), (area / 10000).toFixed(6)],
            [t("المحيط", "Perimeter"), measure(perimeter)],
            [t("عدد الرؤوس", "Vertices"), pts.length],
          ];
          csv = [
            "Point,Easting,Northing,To,Distance_m,GridAzimuth_deg",
            ...pts.map(([e, n], i) =>
              [
                i + 1,
                e,
                n,
                ((i + 1) % pts.length) + 1,
                legs[i][0].toFixed(4),
                bearing(legs[i][1]).slice(0, -1),
              ].join(","),
            ),
          ].join("\r\n");
          download.disabled = false;
        } else {
          const a = [num("e1"), num("n1")];
          if (form.id === "inverse") {
            const [d, b] = inverse(a, [num("e2"), num("n2")]);
            rows = [
              [t("المسافة الأفقية", "Grid distance"), measure(d)],
              [t("السمت الشبكي", "Grid azimuth"), bearing(b)],
              [t("السمت العكسي", "Back azimuth"), bearing((b + 180) % 360)],
            ];
          } else {
            const [x, y] = stake(a, num("azimuth"), num("distance"));
            rows = [
              [t("شرقيات الهدف", "Target easting"), measure(x)],
              [t("شماليات الهدف", "Target northing"), measure(y)],
            ];
          }
        }
        results.innerHTML = rows
          .map(([label, v]) => `<div><span>${label}</span><bdi dir="ltr">${v}</bdi></div>`)
          .join("");
      } catch (error) {
        if (!(error instanceof RangeError)) throw error;
        if (download) {
          download.disabled = true;
          plot.replaceChildren();
        }
        results.textContent = download
          ? t(
              "راجع ترتيب الرؤوس. أدخل من 3 إلى 500 نقطة دون تكرار أو تقاطع.",
              "Enter 3–500 ordered points without repeats or crossing sides.",
            )
          : t(
              "تحقق من القيم وأدخل نقطتين مختلفتين عند حساب السمت.",
              "Check the inputs. Azimuth requires two distinct points.",
            );
      }
    }
    form.oninput = compute;
    form.onsubmit = (e) => e.preventDefault();
    form.onreset = () => requestAnimationFrame(compute);
    if (download) {
      download.onclick = () => {
        const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
        const a = document.createElement("a");
        a.href = url;
        a.download = "rageomatics-parcel.csv";
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 2000);
      };
      const file = form.querySelector("[type=file]");
      file.onchange = async () => {
        const chosen = file.files[0];
        if (!chosen) return;
        try {
          if (chosen.size > 65536) throw RangeError();
          form.elements.namedItem("points").value = await chosen.text();
          compute();
        } catch {
          form.elements.namedItem("points").value = "";
          compute();
          results.textContent = t(
            "اختر ملفًا نصيًا لا يتجاوز 64 كيلوبايت.",
            "Choose a text file up to 64 KB.",
          );
        }
        file.value = "";
      };
    }
    compute();
  }
}
