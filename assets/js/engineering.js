// WGS84 transverse Mercator, Krüger series through fourth order in third flattening.
// Only the standard northern 38 and 39 strips are supported, excluding Svalbard exceptions.
const rad = Math.PI / 180;
const f = 1 / 298.257223563;
const e = Math.sqrt(f * (2 - f));
const n = f / (2 - f);
const scale = ((0.9996 * 6378137) / (1 + n)) * (1 + n ** 2 / 4 + n ** 4 / 64);
const alpha = [
  n / 2 - (2 * n ** 2) / 3 + (5 * n ** 3) / 16 + (41 * n ** 4) / 180,
  (13 * n ** 2) / 48 - (3 * n ** 3) / 5 + (557 * n ** 4) / 1440,
  (61 * n ** 3) / 240 - (103 * n ** 4) / 140,
  (49561 * n ** 4) / 161280,
];
const beta = [
  n / 2 - (2 * n ** 2) / 3 + (37 * n ** 3) / 96 - n ** 4 / 360,
  n ** 2 / 48 + n ** 3 / 15 - (437 * n ** 4) / 1440,
  (17 * n ** 3) / 480 - (37 * n ** 4) / 840,
  (4397 * n ** 4) / 161280,
];
function series(x, y, terms, sign) {
  let north = x,
    east = y;
  terms.forEach((c, i) => {
    const k = 2 * (i + 1);
    north += sign * c * Math.sin(k * x) * Math.cosh(k * y);
    east += sign * c * Math.cos(k * x) * Math.sinh(k * y);
  });
  return [north, east];
}
function central(zone) {
  if (zone !== 38 && zone !== 39) throw RangeError();
  return zone * 6 - 183;
}
function check(lat, offset) {
  if (!(lat >= 0 && lat <= 84 && Math.abs(offset) <= 3)) throw RangeError();
}
export function toUTM(lat, lon, zone) {
  const offset = lon - central(zone);
  check(lat, offset);
  const phi = lat * rad,
    lambda = offset * rad;
  const psi = Math.asinh(Math.tan(phi)) - e * Math.atanh(e * Math.sin(phi));
  const [north, east] = series(
    Math.atan2(Math.sinh(psi), Math.cos(lambda)),
    Math.atanh(Math.sin(lambda) / Math.cosh(psi)),
    alpha,
    1,
  );
  return [500000 + scale * east, scale * north];
}
export function fromUTM(easting, northing, zone) {
  const meridian = central(zone);
  if (!(easting >= 166000 && easting <= 834000 && northing >= 0 && northing <= 9330000))
    throw RangeError();
  const [x, y] = series(northing / scale, (easting - 500000) / scale, beta, -1);
  const psi = Math.atanh(Math.sin(x) / Math.cosh(y));
  let phi = Math.atan(Math.sinh(psi));
  for (let i = 0; i < 7; i++) phi = Math.atan(Math.sinh(psi + e * Math.atanh(e * Math.sin(phi))));
  const lat = phi / rad,
    offset = Math.atan2(Math.sinh(y), Math.cos(x)) / rad;
  // Allow rounded millimetre inputs at zone edges.
  if (lat > 84.00000001 || Math.abs(offset) > 3.0000001) throw RangeError();
  return [Math.min(84, lat), meridian + Math.max(-3, Math.min(3, offset))];
}
export function slope(start, end, run) {
  if (!(run > 0)) throw RangeError();
  const rise = end - start;
  return {
    rise,
    run,
    grade: (100 * rise) / run,
    ratio: rise === 0 ? Infinity : run / Math.abs(rise),
    length: Math.hypot(run, rise),
  };
}
export function volume(bottom, top, depth, length, count) {
  if (![bottom, top, depth, length, count].every((v) => v > 0) || !Number.isSafeInteger(count))
    throw RangeError();
  const area = ((bottom + top) * depth) / 2;
  return { area, total: area * length * count };
}
