import { STARS } from '../data/stars';

// The real sky over Edmonton, looking 12.5° east of north, at the moment the page is open.
export const SITE = { lat: 53.55, lon: -113.49, facing: 12.5 };
const CENTER_ALT = 35;  // view centred 35° up, so Polaris (53.5° up) sits high in the frame
const TOP_ALT = 70;     // altitude straight up the centre column that lands at the top edge
const HORIZON_Y = 0.72; // viewport fraction where the horizon sits (stars fade before it anyway)

const rad = Math.PI / 180;

// local sidereal time in degrees
export function lst(date, lon = SITE.lon) {
  const jd = date.getTime() / 86400000 + 2440587.5;
  return (((280.46061837 + 360.98564736629 * (jd - 2451545) + lon) % 360) + 360) % 360;
}

// altitude/azimuth (degrees, azimuth clockwise from north) of a star at a given sidereal time
export function altAz(ra, dec, lstDeg, lat = SITE.lat) {
  const h = (lstDeg - ra) * rad, d = dec * rad, p = lat * rad;
  const east = -Math.cos(d) * Math.sin(h);
  const north = Math.cos(p) * Math.sin(d) - Math.sin(p) * Math.cos(d) * Math.cos(h);
  const up = Math.sin(p) * Math.sin(d) + Math.cos(p) * Math.cos(d) * Math.cos(h);
  return { alt: Math.asin(up) / rad, az: ((Math.atan2(east, north) / rad) + 360) % 360 };
}

// Stereographic projection around the view centre: keeps constellation shapes honest across a wide field.
function project(alt, az) {
  const a = alt * rad, a0 = CENTER_ALT * rad, dz = (az - SITE.facing) * rad;
  const cosc = Math.sin(a0) * Math.sin(a) + Math.cos(a0) * Math.cos(a) * Math.cos(dz);
  if (cosc < -0.2) return null; // behind the viewer
  const k = 2 / (1 + cosc);
  return {
    x: k * Math.cos(a) * Math.sin(dz),
    y: k * (Math.cos(a0) * Math.sin(a) - Math.sin(a0) * Math.cos(a) * Math.cos(dz)),
  };
}

// Inverse of project(): which alt/az a point of the view shows.
export function unproject(x, y) {
  const a0 = CENTER_ALT * rad, rho = Math.hypot(x, y);
  if (rho < 1e-9) return { alt: CENTER_ALT, az: SITE.facing };
  const c = 2 * Math.atan(rho / 2);
  const alt = Math.asin(Math.cos(c) * Math.sin(a0) + (y * Math.sin(c) * Math.cos(a0)) / rho);
  const dz = Math.atan2(x * Math.sin(c), rho * Math.cos(a0) * Math.cos(c) - y * Math.sin(a0) * Math.sin(c));
  return { alt: alt / rad, az: (SITE.facing + dz / rad + 360) % 360 };
}

// alt/az back to right ascension/declination at a given sidereal time
export function equatorial(alt, az, lstDeg, lat = SITE.lat) {
  const a = alt * rad, A = az * rad, p = lat * rad;
  const dec = Math.asin(Math.sin(a) * Math.sin(p) + Math.cos(a) * Math.cos(p) * Math.cos(A));
  const h = Math.atan2(-Math.cos(a) * Math.sin(A), Math.cos(p) * Math.sin(a) - Math.sin(p) * Math.cos(a) * Math.cos(A));
  return { ra: (lstDeg - h / rad + 720) % 360, dec: dec / rad };
}

// galactic longitude/latitude (IAU J2000 pole), degrees
export function galactic(ra, dec) {
  const d = dec * rad, dG = 27.12825 * rad, da = (ra - 192.85948) * rad;
  const b = Math.asin(Math.sin(d) * Math.sin(dG) + Math.cos(d) * Math.cos(dG) * Math.cos(da));
  const l = 122.93192 - Math.atan2(Math.cos(d) * Math.sin(da), Math.sin(d) * Math.cos(dG) - Math.cos(d) * Math.sin(dG) * Math.cos(da)) / rad;
  return { l: (l + 720) % 360, b: b / rad };
}

// Milky Way glow: a band along the galactic plane, brightest toward the galactic centre, split by the
// Great Rift (the dust lane running from Cygnus, l≈80°, down through Aquila toward the centre, just north of the plane)
export function milkyWay(l, b) {
  const band = Math.exp(-((b / 6) ** 2)) * (0.4 + 0.3 * (1 + Math.cos(l * rad)));
  const u = (l + 5) % 360; // rift spans l ≈ -5..85, faded in over 15° at each end
  const rift = Math.max(0, Math.min(1, u / 15, (90 - u) / 15)) * Math.exp(-(((b - 1.5) / 2.2) ** 2));
  return Math.min(1, band * (1 - 0.75 * rift));
}

// Two bytes per sky cell (row 0 = top), the size of the sky canvas: [star brightness, Milky Way glow].
// projected units -> sky cells for a w x h canvas
function frame(w, h) {
  const span = 2 * Math.tan(((TOP_ALT - CENTER_ALT) * rad) / 2); // projected height from centre to top edge
  return { scale: (HORIZON_Y * h) / (2 * span), cy: (HORIZON_Y / 2) * h };
}

export function starField(w, h, date = new Date()) {
  const out = new Uint8Array(w * h * 2);
  const { scale, cy } = frame(w, h);
  const t = lst(date);
  const plot = (x, y, v) => {
    if (x < 0 || y < 0 || x >= w || y >= h) return;
    const i = (y * w + x) * 2;
    out[i] = Math.max(out[i], v);
  };
  // Milky Way, sampled every cell above the horizon
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const { alt, az } = unproject((x - w / 2) / scale, (cy - y) / scale);
      if (alt <= 0) continue;
      const { ra, dec } = equatorial(alt, az, t);
      const g = galactic(ra, dec);
      // atmospheric extinction: fade out over the last 15° above the horizon, which curves up at the screen edges
      const e = Math.min(1, alt / 15), fade = e * e * (3 - 2 * e);
      out[(y * w + x) * 2 + 1] = Math.round(255 * milkyWay(g.l, g.b) * fade);
    }
  }
  for (let i = 0; i < STARS.length; i += 3) {
    const { alt, az } = altAz(STARS[i], STARS[i + 1], t);
    if (alt < 0) continue;
    const p = project(alt, az);
    if (!p) continue;
    const x = Math.round(w / 2 + p.x * scale), y = Math.round(cy - p.y * scale);
    const mag = STARS[i + 2];
    const v = Math.round(255 * Math.min(1, Math.max(0.45, 1.1 - mag * 0.14)));
    plot(x, y, v);
    if (mag < 1.5) { // the brightest few get a small cross so they read as anchors
      const s = v >> 1;
      plot(x + 1, y, s); plot(x - 1, y, s); plot(x, y + 1, s); plot(x, y - 1, s);
    }
  }
  return out;
}

// Sun position, low-precision almanac formulae (good to ~0.01°, far finer than one sky cell).
export function sunPosition(date = new Date()) {
  const n = date.getTime() / 86400000 + 2440587.5 - 2451545;
  const L = 280.46 + 0.9856474 * n;
  const g = (357.528 + 0.9856003 * n) * rad;
  const lam = (L + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * rad;
  const eps = (23.439 - 0.0000004 * n) * rad;
  const ra = ((Math.atan2(Math.cos(eps) * Math.sin(lam), Math.cos(lam)) / rad) + 360) % 360;
  const dec = Math.asin(Math.sin(eps) * Math.sin(lam)) / rad;
  return altAz(ra, dec, lst(date));
}

// Sky colour by sun altitude (degrees). Every stop keeps the light type readable: no stop is a bright daytime sky.
const STOPS = [
  { alt: -18, zenith: [0.05, 0.06, 0.16], horizon: [0.13, 0.15, 0.36], glow: [0.30, 0.16, 0.42], glowAmt: 0.18, stars: 1 },   // night
  { alt: -10, zenith: [0.08, 0.10, 0.27], horizon: [0.23, 0.26, 0.60], glow: [0.62, 0.17, 0.40], glowAmt: 0.45, stars: 0.95 }, // nautical twilight
  { alt: -4, zenith: [0.30, 0.50, 0.60], horizon: [0.23, 0.26, 0.60], glow: [0.88, 0.14, 0.29], glowAmt: 0.85, stars: 0.6 },   // blue hour: the original dusk
  { alt: 3, zenith: [0.26, 0.44, 0.60], horizon: [0.55, 0.24, 0.42], glow: [0.95, 0.38, 0.27], glowAmt: 0.9, stars: 0.15 },    // golden hour
  { alt: 12, zenith: [0.10, 0.22, 0.52], horizon: [0.22, 0.40, 0.62], glow: [0.55, 0.62, 0.80], glowAmt: 0.3, stars: 0 },      // day: deep cobalt
  { alt: 60, zenith: [0.08, 0.20, 0.50], horizon: [0.20, 0.42, 0.64], glow: [0.50, 0.64, 0.82], glowAmt: 0.22, stars: 0 },
];
const mixArr = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

// Everything the shader needs about the light right now. glowX is where the sun's glow meets the horizon
// in viewport units: 0.5 straight ahead (12.5°), west to the left, east to the right, pinned just off-screen when behind.
export function skyLight(sun) {
  const i = STOPS.findIndex(s => s.alt > sun.alt); // first stop above the sun; -1 = above them all
  const hi = i === -1 ? STOPS[STOPS.length - 1] : STOPS[i];
  const lo = i > 0 ? STOPS[i - 1] : hi;
  const t = lo === hi ? 0 : (sun.alt - lo.alt) / (hi.alt - lo.alt);
  const rel = ((sun.az - SITE.facing + 540) % 360) - 180;
  return {
    zenith: mixArr(lo.zenith, hi.zenith, t),
    horizon: mixArr(lo.horizon, hi.horizon, t),
    glow: mixArr(lo.glow, hi.glow, t),
    glowAmt: lo.glowAmt + (hi.glowAmt - lo.glowAmt) * t,
    stars: lo.stars + (hi.stars - lo.stars) * t,
    glowX: Math.min(1.3, Math.max(-0.3, 0.5 + rel / 140)),
  };
}

// ?sun=-8,250 previews a sun altitude and azimuth instead of the real one
export function currentSun(date = new Date()) {
  const q = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('sun');
  if (q) {
    const [alt, az] = q.split(',').map(Number);
    if (Number.isFinite(alt)) return { alt, az: Number.isFinite(az) ? az : 270 };
  }
  return sunPosition(date);
}

// Moon, low-precision (~0.5°, plenty at this cell size): position plus illuminated fraction from its elongation.
export function moonPosition(date = new Date()) {
  const d = date.getTime() / 86400000 + 2440587.5 - 2451545;
  const M = (134.963 + 13.064993 * d) * rad, F = (93.272 + 13.22935 * d) * rad;
  const lon = (218.316 + 13.176396 * d + 6.289 * Math.sin(M)) * rad, lat = 5.128 * Math.sin(F) * rad;
  const eps = 23.439 * rad;
  const ra = Math.atan2(Math.sin(lon) * Math.cos(eps) - Math.tan(lat) * Math.sin(eps), Math.cos(lon)) / rad;
  const dec = Math.asin(Math.sin(lat) * Math.cos(eps) + Math.cos(lat) * Math.sin(eps) * Math.sin(lon)) / rad;
  const g = (357.528 + 0.9856003 * d) * rad;
  const sunLon = (280.46 + 0.9856474 * d + 1.915 * Math.sin(g)) * rad;
  const k = (1 - Math.cos(lat) * Math.cos(lon - sunLon)) / 2;
  return { ...altAz((ra + 360) % 360, dec, lst(date)), k };
}

// ?moon=30,40,0.6 previews a moon altitude, azimuth and illuminated fraction
export function currentMoon(date = new Date()) {
  const q = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('moon');
  if (q) {
    const [alt, az, k] = q.split(',').map(Number);
    if ([alt, az, k].every(Number.isFinite)) return { alt, az, k };
  }
  return moonPosition(date);
}

const toVec = ({ alt, az }) => [Math.cos(alt * rad) * Math.sin(az * rad), Math.cos(alt * rad) * Math.cos(az * rad), Math.sin(alt * rad)];

// Where the moon sits on a w x h sky canvas (cells, GL y-up), its radius, lit fraction, and the screen direction of
// the sun, which its bright limb faces. null when it is below the horizon or out of frame.
export function moonView(moon, sun, w, h) {
  if (moon.alt < 2) return null;
  const { scale, cy } = frame(w, h);
  const at = p => p && { x: w / 2 + p.x * scale, y: h - (cy - p.y * scale) };
  const m = at(project(moon.alt, moon.az));
  if (!m || m.x < -10 || m.x > w + 10 || m.y > h + 10) return null;
  // a point a step along the great circle toward the sun gives the limb direction
  const a = toVec(moon), b = toVec(sun);
  const v = a.map((x, i) => x * 0.97 + b[i] * 0.03), n = Math.hypot(...v);
  const t = at(project(Math.asin(v[2] / n) / rad, ((Math.atan2(v[0], v[1]) / rad) + 360) % 360)) || m;
  const dx = t.x - m.x, dy = t.y - m.y, dl = Math.hypot(dx, dy) || 1;
  // ponytail: drawn ~6x true size, a true-scale moon would be two cells
  return { x: m.x, y: m.y, r: Math.max(6, Math.round(h * 0.05)), k: moon.k, dir: [dx / dl, dy / dl] };
}

// Edmonton's weather right now, from Open-Meteo (no key): puffy = low/mid cloud cover, wispy = high (cirrus), both 0..1,
// and the wind as a drift direction across the view. ?clouds=puffy,wispy previews; any failure means a clear, still sky.
export async function weather() {
  const q = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('clouds');
  const clamp = v => Math.min(1, Math.max(0, v));
  const wind = (from, kmh) => {
    const rel = (from + 180 - SITE.facing) * rad; // clouds travel away from where the wind blows from
    return [Math.sin(rel) * kmh, Math.cos(rel) * kmh];
  };
  if (q) {
    const [puffy, wispy = 0] = q.split(',').map(Number);
    if (Number.isFinite(puffy)) return { puffy: clamp(puffy), wispy: clamp(wispy || 0), wind: wind(247, 12) };
  }
  try {
    const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${SITE.lat}&longitude=${SITE.lon}&current=cloud_cover_low,cloud_cover_mid,cloud_cover_high,wind_speed_10m,wind_direction_10m`);
    const c = (await r.json())?.current ?? {};
    const pct = v => (Number.isFinite(v) ? clamp(v / 100) : 0);
    return {
      puffy: Math.max(pct(c.cloud_cover_low), pct(c.cloud_cover_mid)),
      wispy: pct(c.cloud_cover_high),
      wind: wind(Number(c.wind_direction_10m) || 0, Number(c.wind_speed_10m) || 0),
    };
  } catch {
    return { puffy: 0, wispy: 0, wind: [0, 0] };
  }
}
