// Illustrative terrain centered near Marib. Geographic readout follows the pointer.
export function mountTerrain(host, t, icon) {
  const layers = [
    ["route", "المسار", "Alignment"],
    ["relief", "التضاريس", "Terrain"],
    ["gridlines", "الشبكة", "Grid"],
  ];
  host.innerHTML = `<div class="hud">${icon("layers")}<strong>${t("لوحة التحكم الجيومكانية", "Geospatial Command Panel")}</strong><small>${t("تفاعلي", "Live")}</small></div>
<div class="map" dir="ltr">
<svg class="scene" viewBox="0 0 640 400" preserveAspectRatio="none" role="img" aria-label="${t("نموذج توضيحي لمسار طريق", "Illustrative terrain and road alignment")}">
<defs>
<pattern id="mesh" width="64" height="64" patternUnits="userSpaceOnUse"><path d="M64 0H0V64" fill="none" stroke="#92d9ea" opacity=".32"/><path d="M0 5V0H5" fill="none" stroke="#9be8f2"/></pattern>
<path id="axis" d="M-8 361 Q47 353 94 297 C171 206 211 288 296 211 S330 92 454 113 S555 79 654 32"/>
</defs>
<image id="relief" href="${new URL("../terrain.svg", import.meta.url)}" width="640" height="400"/>
<rect id="gridlines" width="640" height="400" fill="url(#mesh)"/>
<g id="route">
<g fill="none" stroke-linecap="round"><use href="#axis" stroke="#091320" stroke-width="12"/><use href="#axis" stroke="#ffae20" stroke-width="6"/><use class="flow" href="#axis" stroke="white" stroke-width="2" stroke-dasharray="12 16"/></g>
${[
  [94, 297, "0+000"],
  [296, 211, "1+250"],
  [454, 113, "2+500"],
]
  .map(
    ([x, y, label], i) =>
      `<g transform="translate(${x} ${y})"><circle r="17" stroke="#ffb42e" fill="#f59e0b33"/><circle r="7" fill="#071322" stroke="#fff" stroke-width="3"/><path d="M0 ${i === 2 ? 17 : -17}v${i === 2 ? 18 : -18}" stroke="#ffbf5a"/><g transform="translate(0 ${i === 2 ? 51 : -51})"><rect x="-41" y="-16" width="82" height="32" rx="5" fill="#071322" stroke="#bc893d"/><text y="6" fill="#ffbe48" text-anchor="middle" font-size="17" font-family="monospace">${label}</text></g></g>`,
  )
  .join("")}
</g>
</svg>
<div class="north">${t("ش", "N")}<svg viewBox="0 0 20 26"><path fill="white" d="M10 0 0 26l10-6z"/><path fill="#06b6d4" d="M10 0v20l10 6z"/></svg></div>
<output aria-live="off"></output>
</div>
<div class="tools"><bdi dir="ltr">WGS84 / UTM 38N</bdi><div>${layers.map(([id, a, e]) => `<button aria-pressed="true" aria-controls="${id}">${t(a, e)}</button>`).join("")}</div></div>`;
  const map = host.querySelector(".map");
  function read(x, y) {
    map.querySelector("output").textContent =
      (15.46 - y * 0.024).toFixed(5) +
      "° " +
      t("ش", "N") +
      "   " +
      (45.29 + x * 0.04).toFixed(5) +
      "° " +
      t("ق", "E");
  }
  read(0.5, 0.5);
  map.onpointermove = (e) => {
    const rect = map.getBoundingClientRect();
    read((e.clientX - rect.left) / rect.width, (e.clientY - rect.top) / rect.height);
  };
  for (const button of host.querySelectorAll("button")) {
    button.onclick = () => {
      const on = button.getAttribute("aria-pressed") === "true";
      button.setAttribute("aria-pressed", !on);
      document.getElementById(button.getAttribute("aria-controls")).style.display = on ? "none" : "";
    };
  }
}
