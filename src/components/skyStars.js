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

// Luminance bitmap (row 0 = top) the size of the sky canvas, one byte per cell.
export function starField(w, h, date = new Date()) {
  const out = new Uint8Array(w * h);
  const span = 2 * Math.tan(((TOP_ALT - CENTER_ALT) * rad) / 2); // projected height from centre to top edge
  const scale = (HORIZON_Y * h) / (2 * span);
  const cy = (HORIZON_Y / 2) * h;
  const t = lst(date);
  const plot = (x, y, v) => {
    if (x < 0 || y < 0 || x >= w || y >= h) return;
    const i = y * w + x;
    out[i] = Math.max(out[i], v);
  };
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
