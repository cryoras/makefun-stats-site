// DataNusa — grafik SVG murni (tanpa pustaka). Semua grafik digambar dari
// data.js dan memakai palet situs: teal #0b5563, amber #e8a317, turunan teal.

const C = {
  teal: '#0b5563',
  tealLight: '#2e7d8c',
  tealPale: '#bcd9de',
  amber: '#e8a317',
  amberDark: '#c47f0a',
  coral: '#d95f4b',
  green: '#3d8b5f',
  grey: '#8aa0a6',
  grid: '#e3ecee',
  text: '#33454b',
  muted: '#6b7f85',
};

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
}

function svgOpen(w, h, label) {
  return `<svg viewBox="0 0 ${w} ${h}" width="100%" role="img" aria-label="${esc(label)}" preserveAspectRatio="xMidYMid meet">`;
}

function niceMax(v) {
  const p = 10 ** Math.floor(Math.log10(v));
  const f = v / p;
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p;
}

function axisLabels(w, h, pad, max, steps, fmtY) {
  let s = '';
  for (let i = 0; i <= steps; i++) {
    const v = (max * i) / steps;
    const y = h - pad.b - ((h - pad.t - pad.b) * i) / steps;
    s += `<line x1="${pad.l}" y1="${y}" x2="${w - pad.r}" y2="${y}" stroke="${C.grid}" stroke-width="1"/>`;
    s += `<text x="${pad.l - 6}" y="${y + 4}" text-anchor="end" font-size="11" fill="${C.muted}">${fmtY(v)}</text>`;
  }
  return s;
}

// Grafik batang vertikal. points: [{label, value}]
export function barChart(points, opts = {}) {
  const w = opts.width || 640;
  const h = opts.height || 300;
  const pad = { t: 14, r: 12, b: 30, l: opts.padL || 52 };
  const max = niceMax(Math.max(...points.map((p) => p.value)) * 1.08);
  const fmtY = opts.fmtY || ((v) => String(Math.round(v)));
  const color = opts.color || C.teal;
  const bw = (w - pad.l - pad.r) / points.length;
  let s = svgOpen(w, h, opts.label || 'Grafik batang');
  s += axisLabels(w, h, pad, max, 4, fmtY);
  points.forEach((p, i) => {
    const bh = ((h - pad.t - pad.b) * p.value) / max;
    const x = pad.l + i * bw + bw * 0.18;
    const y = h - pad.b - bh;
    s += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(bw * 0.64).toFixed(1)}" height="${bh.toFixed(1)}" rx="3" fill="${p.color || color}"><title>${esc(p.label)}: ${esc(p.tip || p.value)}</title></rect>`;
    s += `<text x="${(pad.l + i * bw + bw / 2).toFixed(1)}" y="${h - 10}" text-anchor="middle" font-size="11" fill="${C.text}">${esc(p.label)}</text>`;
    if (opts.showValues) {
      s += `<text x="${(pad.l + i * bw + bw / 2).toFixed(1)}" y="${(y - 5).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="600" fill="${C.teal}">${esc(p.short ?? p.tip ?? p.value)}</text>`;
    }
  });
  return s + '</svg>';
}

// Grafik garis. points: [{label, value}]
export function lineChart(points, opts = {}) {
  const w = opts.width || 640;
  const h = opts.height || 300;
  const pad = { t: 16, r: 14, b: 30, l: 52 };
  const vals = points.map((p) => p.value);
  const lo = Math.min(...vals);
  const hi = Math.max(...vals);
  const span = hi - lo || 1;
  const max = hi + span * 0.15;
  const min = lo < 0 ? lo - span * 0.25 : Math.max(0, lo - span * 0.25);
  const fmtY = opts.fmtY || ((v) => String(Math.round(v * 10) / 10));
  const color = opts.color || C.amberDark;
  const x = (i) => pad.l + (i * (w - pad.l - pad.r)) / (points.length - 1);
  const y = (v) => h - pad.b - ((v - min) * (h - pad.t - pad.b)) / (max - min);
  let s = svgOpen(w, h, opts.label || 'Grafik garis');
  const steps = 4;
  for (let i = 0; i <= steps; i++) {
    const v = min + ((max - min) * i) / steps;
    const yy = y(v);
    s += `<line x1="${pad.l}" y1="${yy}" x2="${w - pad.r}" y2="${yy}" stroke="${C.grid}" stroke-width="1"/>`;
    s += `<text x="${pad.l - 6}" y="${yy + 4}" text-anchor="end" font-size="11" fill="${C.muted}">${fmtY(v)}</text>`;
  }
  const path = points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join(' ');
  s += `<path d="${path}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>`;
  points.forEach((p, i) => {
    s += `<circle cx="${x(i).toFixed(1)}" cy="${y(p.value).toFixed(1)}" r="4" fill="#fff" stroke="${color}" stroke-width="2"><title>${esc(p.label)}: ${esc(p.tip || p.value)}</title></circle>`;
    if (opts.showValues) {
      s += `<text x="${x(i).toFixed(1)}" y="${(y(p.value) - 9).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="600" fill="${C.teal}">${esc(p.short ?? p.tip ?? p.value)}</text>`;
    }
    s += `<text x="${x(i).toFixed(1)}" y="${h - 10}" text-anchor="middle" font-size="11" fill="${C.text}">${esc(p.label)}</text>`;
  });
  return s + '</svg>';
}

// Diagram donat. parts: [{name, share}]
export function donutChart(parts, opts = {}) {
  const size = opts.size || 300;
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 14;
  const inner = r * 0.62;
  const palette = [C.teal, C.amber, C.tealLight, C.coral, C.green, C.grey];
  let s = svgOpen(size, size, opts.label || 'Diagram donat');
  let a0 = -Math.PI / 2;
  parts.forEach((p, i) => {
    const a1 = a0 + (p.share / 100) * Math.PI * 2;
    const large = a1 - a0 > Math.PI ? 1 : 0;
    const x0 = cx + r * Math.cos(a0);
    const y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1);
    const y1 = cy + r * Math.sin(a1);
    const xi1 = cx + inner * Math.cos(a1);
    const yi1 = cy + inner * Math.sin(a1);
    const xi0 = cx + inner * Math.cos(a0);
    const yi0 = cy + inner * Math.sin(a0);
    s += `<path d="M${x0.toFixed(1)},${y0.toFixed(1)} A${r},${r} 0 ${large} 1 ${x1.toFixed(1)},${y1.toFixed(1)} L${xi1.toFixed(1)},${yi1.toFixed(1)} A${inner},${inner} 0 ${large} 0 ${xi0.toFixed(1)},${yi0.toFixed(1)} Z" fill="${p.color || palette[i % palette.length]}"><title>${esc(p.name)}: ${p.share}%</title></path>`;
    a0 = a1;
  });
  s += `<text x="${cx}" y="${cy - 4}" text-anchor="middle" font-size="26" font-weight="700" fill="${C.teal}">${esc(opts.center || '')}</text>`;
  s += `<text x="${cx}" y="${cy + 18}" text-anchor="middle" font-size="12" fill="${C.muted}">${esc(opts.centerSub || '')}</text>`;
  return s + '</svg>';
}

// (Piramida penduduk v1 dihapus di v2: struktur umur tidak terverifikasi
// dari sumber yang diperiksa, jadi tidak ditampilkan.)

// Batang horizontal: label provinsi lengkap di kiri, batang ke kanan.
// Dipakai halaman bandingkan-provinsi agar tidak terpotong di layar ponsel
// (masalah v1: label provinsi pada groupedBars vertikal terpotong/sempit).
// labels: nama lengkap; values: angka; setiap baris setinggi rowH.
export function hBarChart(labels, values, opts = {}) {
  const rowH = opts.rowH || 34;
  const labelW = opts.labelW || 132;
  const w = opts.width || 640;
  const fs = opts.fontSize || 12;
  const h = labels.length * rowH + 34;
  const pad = { t: 8, r: 44, b: 26, l: labelW };
  const max = niceMax(Math.max(...values) * 1.08);
  const color = opts.color || C.teal;
  const fmtV = opts.fmtV || ((v) => String(Math.round(v)));
  let s = svgOpen(w, h, opts.label || 'Grafik batang horizontal');
  labels.forEach((lab, i) => {
    const y = pad.t + i * rowH;
    const bw = ((w - pad.l - pad.r) * values[i]) / max;
    const cy = y + rowH / 2;
    s += `<text x="${pad.l - 8}" y="${cy + 4}" text-anchor="end" font-size="${fs}" fill="${C.text}">${esc(lab)}</text>`;
    s += `<rect class="hbar" x="${pad.l}" y="${y + 5}" width="${Math.max(1, bw).toFixed(1)}" height="${rowH - 12}" rx="3" fill="${color}"><title>${esc(lab)}: ${esc(fmtV(values[i]))}</title></rect>`;
    s += `<text x="${(pad.l + Math.max(1, bw) + 6).toFixed(1)}" y="${cy + 4}" font-size="${fs}" font-weight="700" fill="${C.teal}">${esc(fmtV(values[i]))}</text>`;
  });
  s += `<text x="${pad.l}" y="${h - 8}" font-size="11" fill="${C.muted}">${esc(opts.foot || '')}</text>`;
  return s + '</svg>';
}

// Batang berkelompok untuk perbandingan provinsi.
// series: [{name, values:[...]}] untuk indikator yang sama, labels: nama provinsi.
export function groupedBars(labels, series, opts = {}) {
  const w = opts.width || 640;
  const h = opts.height || 320;
  const pad = { t: 36, r: 12, b: 34, l: 52 };
  const max = niceMax(Math.max(...series.flatMap((s) => s.values)) * 1.1);
  const fmtY = opts.fmtY || ((v) => String(Math.round(v)));
  const palette = [C.teal, C.amber, C.coral, C.green];
  const gw = (w - pad.l - pad.r) / labels.length;
  const bw = Math.min(34, (gw * 0.8) / series.length);
  let s = svgOpen(w, h, opts.label || 'Perbandingan antar provinsi');
  s += axisLabels(w, h, pad, max, 4, fmtY);
  labels.forEach((lab, i) => {
    const gx = pad.l + i * gw;
    series.forEach((ser, j) => {
      const val = ser.values[i];
      const bh = ((h - pad.t - pad.b) * val) / max;
      const x = gx + (gw - bw * series.length) / 2 + j * bw;
      s += `<rect x="${x.toFixed(1)}" y="${(h - pad.b - bh).toFixed(1)}" width="${bw}" height="${bh.toFixed(1)}" rx="2" fill="${palette[j % palette.length]}"><title>${esc(ser.name)} — ${esc(lab)}: ${val}</title></rect>`;
    });
    s += `<text x="${(gx + gw / 2).toFixed(1)}" y="${h - 12}" text-anchor="middle" font-size="11" fill="${C.text}">${esc(lab)}</text>`;
  });
  // legenda
  let lx = pad.l;
  series.forEach((ser, j) => {
    s += `<rect x="${lx}" y="2" width="12" height="12" rx="2" fill="${palette[j % palette.length]}"/>`;
    s += `<text x="${lx + 17}" y="12" font-size="12" fill="${C.text}">${esc(ser.name)}</text>`;
    lx += 17 + ser.name.length * 7 + 22;
  });
  return s + '</svg>';
}
