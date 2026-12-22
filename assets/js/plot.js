import { parcel } from "./survey.js";

// Local WGS84 tangent plane at the first corner, for small parcel estimates.
export function measure(points) {
  const rad = Math.PI / 180,
    [lat, lon] = points[0];
  const e2 = 0.00669437999014,
    w = 1 - e2 * Math.sin(lat * rad) ** 2;
  const east = (6378137 * Math.cos(lat * rad)) / Math.sqrt(w);
  const north = (6378137 * (1 - e2)) / w ** 1.5;
  const grid = points.map(([y, x]) => [(x - lon) * rad * east, (y - lat) * rad * north]);
  if (grid.some((p) => Math.hypot(...p) > 20000)) throw RangeError();
  if (points.length >= 3)
    return parcel(grid.map((p) => p.map((v) => v.toFixed(4)).join(",")).join("\n"));
}

export function mountPlot(form, t) {
  const el = (id) => form.querySelector("#" + id);
  const details = el("plot"),
    message = el("plotAlert"),
    result = el("measurement");
  const attachment = form.elements.namedItem("parcel_wgs84");
  const site = form.elements.namedItem("location"),
    extent = form.elements.namedItem("extent");
  const L = window.L;
  let map,
    layer,
    points = [],
    autoSite = "",
    autoExtent = "";
  function render(stats) {
    layer?.clearLayers();
    if (points.length > 1) {
      const draw = stats ? L.polygon : L.polyline;
      draw(points, {
        color: "#082b50",
        weight: 4,
        fillColor: "#06b6d4",
        fillOpacity: 0.36,
        interactive: false,
      }).addTo(layer);
    }
    points.forEach((p) =>
      L.circleMarker(p, {
        radius: 6,
        color: "#070b14",
        fillColor: "#f59e0b",
        fillOpacity: 1,
        weight: 2,
        interactive: false,
      }).addTo(layer),
    );
    el("undo").disabled = el("clearPlot").disabled = attachment.disabled = !points.length;
    const coords = points.map((p) => p.map((v) => v.toFixed(6)).join(", "));
    const area = stats ? stats.area.toFixed(2) + t(" م²", " m²") : "";
    const summary = stats
      ? t("المساحة التقريبية ", "Estimated area ") +
        area +
        " · " +
        (stats.area / 10000).toFixed(4) +
        t(" هكتار · المحيط ", " ha · Perimeter ") +
        stats.perimeter.toFixed(2) +
        t(" م", " m")
      : "";
    if (!site.value || site.value === autoSite) site.value = autoSite = coords[0] || "";
    if (!extent.value || extent.value === autoExtent) extent.value = autoExtent = area;
    attachment.value = points.length
      ? [
          summary,
          "WGS84 (lat, lon)",
          ...coords,
          "https://www.google.com/maps?q=" + coords[0].replace(" ", ""),
        ]
          .filter(Boolean)
          .join("\n")
      : "";
    message.textContent = "";
    result.textContent = points.length
      ? (summary || t("أضف ثلاث نقاط على الأقل لحساب المساحة", "Add at least three points for area")) +
        " · " +
        points.length +
        "/30"
      : "";
    if (points.length) {
      const last = document.createElement("bdi");
      last.dir = "ltr";
      last.textContent = coords.at(-1);
      result.append(document.createElement("br"), last);
    }
  }
  function add({ lat, lng }) {
    const p = [lat, lng].map((v) => Number(v.toFixed(6)));
    if (points.length >= 30 || points.some((q) => q[0] === p[0] && q[1] === p[1])) {
      message.textContent = t(
        "اختر نقطة مختلفة. الحد الأقصى 30 نقطة.",
        "Choose a distinct point. Maximum 30 points.",
      );
      return;
    }
    const next = [...points, p];
    let stats;
    try {
      stats = measure(next);
    } catch {
      message.textContent = t(
        "تحقق من ترتيب الزوايا وتجنب التقاطع. أقصى بعد عن البداية 20 كم.",
        "Avoid crossing edges or aligned corners. Stay within 20 km of the first point.",
      );
      return;
    }
    points = next;
    render(stats);
  }
  function clear() {
    points = [];
    render();
  }
  form.addEventListener("reset", clear);
  details.ontoggle = () => {
    if (!details.open) return;
    if (map) {
      map.invalidateSize();
      return;
    }
    if (!L) {
      message.textContent = t(
        "تعذر فتح الخريطة. اكتب الموقع يدويًا.",
        "Map unavailable. Enter the location manually.",
      );
      return;
    }
    map = L.map(el("parcelMap"), {
      scrollWheelZoom: false,
      doubleClickZoom: false,
      zoomControl: false,
      maxBounds: [
        [-85, -180],
        [85, 180],
      ],
      minZoom: 3,
      maxZoom: 21,
    }).setView([15.46, 45.326], 13);
    L.control
      .zoom({ zoomInTitle: t("تكبير", "Zoom in"), zoomOutTitle: t("تصغير", "Zoom out") })
      .addTo(map);
    map.attributionControl.setPrefix(false);
    const tiles = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxNativeZoom: 19,
      maxZoom: 21,
      noWrap: true,
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map);
    tiles.on("tileerror", () => {
      message.textContent = t(
        "تعذر تحميل جزء من الخريطة. يمكنك إدخال الموقع يدويًا.",
        "Some tiles could not load. You can enter the site manually.",
      );
    });
    layer = L.layerGroup().addTo(map);
    map.on("click", (event) => add(event.latlng));
    el("vertex").onclick = () => add(map.getCenter());
    el("undo").onclick = () => {
      points.pop();
      render(points.length ? measure(points) : undefined);
    };
    el("clearPlot").onclick = clear;
    el("locate").onclick = () => {
      const failed = () => {
        message.textContent = t(
          "تعذر تحديد موقعك. حرّك الخريطة يدويًا.",
          "Location unavailable. Pan the map manually.",
        );
      };
      if (!navigator.geolocation) return failed();
      message.textContent = t("جارٍ تحديد الموقع…", "Locating…");
      navigator.geolocation.getCurrentPosition(
        ({ coords }) => {
          map.setView([coords.latitude, coords.longitude], 18);
          message.textContent =
            t(
              "اضغط «أضف نقطة المركز» لاعتماد موقعك. دقة الجهاز نحو ",
              "Use Add centre point to include this location. Device accuracy about ",
            ) +
            Math.round(coords.accuracy) +
            t(" م", " m");
        },
        failed,
        { enableHighAccuracy: true, timeout: 12000 },
      );
    };
  };
}
