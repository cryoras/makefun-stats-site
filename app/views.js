// DataNusa v2 — tampilan per halaman (hash routes).
// Setiap view mengembalikan { html, mount }. Semua angka berasal dari
// data.js dan semuanya NYATA (BPS / Kemenkes / Bank Dunia); tiap bagian
// mencantumkan sumbernya. Indikator yang tidak terverifikasi tidak
// ditampilkan (lihat Tentang Data).
import { DATA, fmt, provGrowth, last } from './data.js';
import { barChart, lineChart, donutChart, hBarChart } from './charts.js';
import { animateCharts } from './anim.js';

function srcLine(text) {
  return `<p class="src">Sumber: ${text}</p>`;
}

// Kartu KPI dengan count-up anime.js: data-value = angka mentah,
// data-decimals, data-prefix, data-suffix. Teks awal sudah berisi nilai
// akhir, jadi tanpa JS pun angkanya tetap benar.
function kpi(label, value, decimals, sub, opts = {}) {
  const shown = `${opts.prefix || ''}${fmt(value, decimals)}${opts.suffix || ''}`;
  return `<article class="kpi"><p class="kpi-label">${label}</p><p class="kpi-value" data-count="1" data-value="${value}" data-decimals="${decimals}" data-prefix="${opts.prefix || ''}" data-suffix="${opts.suffix || ''}">${shown}</p><p class="kpi-sub">${sub}</p></article>`;
}

function section(title, intro, inner, src) {
  return `<section class="panel"><h2>${title}</h2>${intro ? `<p class="lede">${intro}</p>` : ''}${inner}${src ? srcLine(src) : ''}</section>`;
}

// ---- Tabel generik: klik header untuk mengurutkan, kotak cari untuk memfilter.
function tableBlock(id, cols, rows, opts = {}) {
  const head = cols.map((c) => `<th data-key="${c.key}" class="${c.num ? 'num' : ''}" scope="col" tabindex="0" title="Klik untuk mengurutkan">${c.label} <span class="sort-arrow" aria-hidden="true"></span></th>`).join('');
  return `
  <div class="table-wrap">
    ${opts.search ? `<label class="search">Cari: <input type="search" id="${id}-q" placeholder="${opts.search}" aria-label="Cari di tabel"></label>` : ''}
    <table class="data" id="${id}">
      <thead><tr>${head}</tr></thead>
      <tbody></tbody>
    </table>
    <p class="table-count" id="${id}-count"></p>
  </div>`;
}

function mountTable(root, id, cols, rows, opts = {}) {
  const table = root.querySelector(`#${id}`);
  const tbody = table.querySelector('tbody');
  const count = root.querySelector(`#${id}-count`);
  const q = root.querySelector(`#${id}-q`);
  let sortKey = opts.defaultSort || cols[0].key;
  let sortDir = opts.defaultDir || 1;
  let query = '';

  function render() {
    let list = rows.slice();
    if (query) {
      const needle = query.toLowerCase();
      list = list.filter((r) => cols.some((c) => String(c.raw ? c.raw(r) : r[c.key]).toLowerCase().includes(needle)));
    }
    list.sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      const cmp = typeof av === 'number' && typeof bv === 'number' ? av - bv : String(av).localeCompare(String(bv), 'id');
      return cmp * sortDir;
    });
    tbody.innerHTML = list
      .map((r) => `<tr>${cols.map((c) => `<td class="${c.num ? 'num' : ''}">${c.fmt ? c.fmt(r[c.key], r) : r[c.key]}</td>`).join('')}</tr>`)
      .join('');
    count.textContent = `Menampilkan ${list.length} dari ${rows.length} baris. Klik header kolom untuk mengurutkan.`;
    table.querySelectorAll('th').forEach((th) => {
      th.classList.toggle('sorted', th.dataset.key === sortKey);
      th.querySelector('.sort-arrow').textContent = th.dataset.key === sortKey ? (sortDir === 1 ? '▲' : '▼') : '';
    });
  }

  table.querySelectorAll('th').forEach((th) => {
    const toggle = () => {
      if (sortKey === th.dataset.key) sortDir *= -1;
      else {
        sortKey = th.dataset.key;
        sortDir = cols.find((c) => c.key === sortKey)?.num ? -1 : 1;
      }
      render();
    };
    th.addEventListener('click', toggle);
    th.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggle();
      }
    });
  });
  if (q) q.addEventListener('input', () => {
    query = q.value.trim();
    render();
  });
  render();
}

// ---- Tombol rentang tahun untuk grafik (dihitung dari tahun seri itu sendiri).
function rangeButtons(points) {
  const ys = points.map((p) => p.year);
  const lo = Math.min(...ys);
  const hi = Math.max(...ys);
  const mid = Math.floor((lo + hi) / 2);
  return `<div class="range" role="group" aria-label="Rentang tahun">
    <button type="button" data-range="all" class="active">${lo}–${hi}</button>
    <button type="button" data-range="${lo}-${mid}">${lo}–${mid}</button>
    <button type="button" data-range="${mid + 1}-${hi}">${mid + 1}–${hi}</button>
  </div>`;
}

function mountRange(root, id, points, draw) {
  const box = root.querySelector(`#${id}`);
  const buttons = box.closest('section').querySelectorAll('[data-range]');
  function apply(range) {
    let pts = points;
    if (range !== 'all') {
      const [a, b] = range.split('-').map(Number);
      pts = points.filter((p) => p.year >= a && p.year <= b);
    }
    // Lebar grafik = lebar wadah sebenarnya (px), agar teks SVG tetap
    // terbaca di ponsel (viewBox 640 yang diskalakan ke 350px membuat
    // label mengecil tak terbaca — masalah v1).
    box.innerHTML = draw(pts, box.clientWidth || 640);
    buttons.forEach((b) => b.classList.toggle('active', b.dataset.range === range));
    animateCharts(box);
  }
  buttons.forEach((b) => b.addEventListener('click', () => apply(b.dataset.range)));
  apply('all');
}

const Y = (p) => String(p.year);
const SRC_BPS = 'BPS (Badan Pusat Statistik). Diperiksa 27 November 2026 — rincian tiap angka di halaman Tentang Data.';

// ================= BERANDA =================
export function viewHome() {
  const pop = last(DATA.population);
  const top5 = [...DATA.provinces].sort((a, b) => b.pop2024 - a.pop2024).slice(0, 5);
  const html = `
  <section class="hero">
    <h1>Statistik Indonesia,<br>dalam satu tempat.</h1>
    <p class="lede">DataNusa merangkum angka-angka penting Indonesia — penduduk, ekonomi, tenaga kerja, pendidikan, dan kesehatan — dalam grafik dan tabel yang bisa dijelajahi. Semua angka nyata dari BPS, Kementerian Kesehatan, dan Bank Dunia.</p>
    <p class="hero-note">Setiap angka mencantumkan sumbernya. Lihat <a href="#/tentang">Tentang data</a>.</p>
    <nav class="quick" aria-label="Jelajahi topik">
      <a href="#/populasi">Penduduk</a><a href="#/ekonomi">Ekonomi</a><a href="#/tenaga-kerja">Tenaga kerja</a>
      <a href="#/pendidikan">Pendidikan</a><a href="#/kesehatan">Kesehatan</a><a href="#/provinsi">Bandingkan provinsi</a>
    </nav>
  </section>
  <section class="kpis" aria-label="Indikator utama">
    ${kpi('Penduduk, pertengahan 2025', pop.value, 2, 'BPS, proyeksi penduduk 2020–2050', { suffix: ' jt' })}
    ${kpi('PDB 2024', last(DATA.gdpNominal).value, 0, 'PDB per kapita Rp 78,62 jt', { prefix: 'Rp ', suffix: ' trln' })}
    ${kpi('Pertumbuhan ekonomi 2025', last(DATA.gdpGrowth).value, 2, 'dari 5,03% pada 2024', { suffix: '%' })}
    ${kpi('Pengangguran, Agt 2025', last(DATA.unemploymentAug).value, 2, 'TPT Agustus (Sakernas)', { suffix: '%' })}
    ${kpi('IPM 2025', last(DATA.hdi).value, 2, 'dari 72,81 pada 2020', {})}
    ${kpi('Kemiskinan, Mar 2025', last(DATA.povertyMar).value, 2, '23,85 juta jiwa', { suffix: '%' })}
  </section>
  ${section('Penduduk 2020–2025', 'Jumlah penduduk pertengahan tahun terus tumbuh. Tahun 2021 tidak ditampilkan karena nilainya tidak terverifikasi dari sumber yang diperiksa.', `
    <div class="chart" id="home-pop"></div>
    <p class="chart-note">Dalam juta jiwa. Arahkan kursor ke batang untuk melihat nilainya.</p>`, 'BPS — Sensus Penduduk 2020; tabel "Jumlah Penduduk Pertengahan Tahun"; proyeksi penduduk 2020–2050.')}
  ${section('Provinsi terpadat, 2024', 'Lima provinsi terpadat dihuni hampir setengah penduduk Indonesia; tiga di antaranya ada di Pulau Jawa.', `
    <div class="table-wrap"><table class="data"><thead><tr><th>Provinsi</th><th class="num">Penduduk 2024 (jt)</th><th class="num">Tumbuh 2023–2024</th></tr></thead>
    <tbody>${top5.map((p) => `<tr><td>${p.name}</td><td class="num">${fmt(p.pop2024, 2)}</td><td class="num">+${fmt(provGrowth(p), 2)}%</td></tr>`).join('')}</tbody></table></div>
    <p><a href="#/populasi">Lihat semua provinsi &rarr;</a></p>`, 'BPS, jumlah penduduk menurut provinsi 2023–2024. Pertumbuhan dihitung dari kedua angka tersebut.')}
  ${section('Sorotan terbaru', 'Perkembangan yang paling menonjol dari data 2024–2025.', `
    <ul class="highlights">${DATA.highlights.map((h) => `<li><strong>${h.year}</strong> — ${h.text}</li>`).join('')}</ul>`, SRC_BPS)}
  `;
  return {
    html,
    mount(root) {
      const homePop = root.querySelector('#home-pop');
      homePop.innerHTML = barChart(
        DATA.population.map((p) => ({ label: Y(p), value: p.value, tip: `${fmt(p.value, 2)} juta jiwa` })),
        { width: homePop.clientWidth || 640, label: 'Penduduk Indonesia (juta jiwa)', fmtY: (v) => `${Math.round(v)}`, showValues: false },
      );
    },
  };
}

// ================= PENDUDUK =================
export function viewPopulasi() {
  const provRows = DATA.provinces.map((p) => ({ ...p, growth: provGrowth(p) }));
  const html = `
  <h1>Penduduk</h1>
  <p class="lede">284,44 juta jiwa pada pertengahan 2025 — negara keempat terpadat di dunia. Jawa masih menjadi pulau terpadat; tiga provinsi terpadat semuanya ada di Jawa.</p>
  ${section('Pertumbuhan penduduk', 'Penduduk pertengahan tahun bertambah sekitar 3 juta jiwa setiap tahun.', `
    ${rangeButtons(DATA.population)}
    <div class="chart" id="pop-chart"></div>
    <p class="chart-note">Tahun 2021 tidak ditampilkan: nilainya tidak terverifikasi dari sumber yang diperiksa.</p>`, 'BPS — Sensus Penduduk 2020; tabel "Jumlah Penduduk Pertengahan Tahun"; proyeksi penduduk 2020–2050.')}
  ${section('Penduduk menurut provinsi, 2023–2024', 'Klik header kolom untuk mengurutkan; ketik di kotak cari untuk memfilter provinsi. Tabel ini memuat 29 dari 38 provinsi — sembilan provinsi lainnya tidak tercantum karena nilai 2024-nya tidak terverifikasi dari sumber yang diperiksa.', `
    ${tableBlock('prov-table',
      [
        { key: 'name', label: 'Provinsi' },
        { key: 'pop2023', label: 'Penduduk 2023 (jt)', num: true, fmt: (v) => fmt(v, 2) },
        { key: 'pop2024', label: 'Penduduk 2024 (jt)', num: true, fmt: (v) => fmt(v, 2) },
        { key: 'growth', label: 'Tumbuh (%)', num: true, fmt: (v) => `+${fmt(v, 2)}` },
      ],
      provRows, { search: 'nama provinsi…', defaultSort: 'pop2024', defaultDir: -1 })}`, 'BPS, jumlah penduduk menurut provinsi 2023–2024. Pertumbuhan dihitung.')}
  `;
  return {
    html,
    mount(root) {
      mountRange(root, 'pop-chart', DATA.population,
        (pts, w) => barChart(pts.map((p) => ({ label: Y(p), value: p.value, tip: `${fmt(p.value, 2)} juta jiwa`, short: fmt(p.value, 2) })), { width: w, label: 'Penduduk Indonesia (juta jiwa)', fmtY: (v) => `${Math.round(v)}`, showValues: true }));
      mountTable(root, 'prov-table', [
        { key: 'name', label: 'Provinsi' },
        { key: 'pop2023', label: 'Penduduk 2023 (jt)', num: true, fmt: (v) => fmt(v, 2) },
        { key: 'pop2024', label: 'Penduduk 2024 (jt)', num: true, fmt: (v) => fmt(v, 2) },
        { key: 'growth', label: 'Tumbuh (%)', num: true, fmt: (v) => `+${fmt(v, 2)}` },
      ], provRows, { defaultSort: 'pop2024', defaultDir: -1 });
    },
  };
}

// ================= EKONOMI =================
export function viewEkonomi() {
  const t = DATA.trade2024;
  const html = `
  <h1>Ekonomi</h1>
  <p class="lede">PDB Indonesia mencapai Rp 22.139 triliun pada 2024, dengan PDB per kapita Rp 78,62 juta. Ekonomi tumbuh 5,11% pada 2025.</p>
  <section class="kpis" aria-label="Indikator ekonomi">
    ${kpi('PDB 2024', last(DATA.gdpNominal).value, 0, 'naik dari Rp 20.892 trln (2023)', { prefix: 'Rp ', suffix: ' trln' })}
    ${kpi('PDB per kapita 2024', DATA.gdpPc2024.idr, 2, `US$ ${fmt(DATA.gdpPc2024.usd, 0)}`, { prefix: 'Rp ', suffix: ' jt' })}
    ${kpi('Ekspor barang 2024', t.exports, 1, 'Bank Dunia WDI / BPS', { prefix: 'US$ ', suffix: ' m' })}
    ${kpi('Impor barang 2024', t.imports, 1, `surplus US$ ${fmt(t.surplus, 1)} m`, { prefix: 'US$ ', suffix: ' m' })}
    ${kpi('Inflasi Des 2025', last(DATA.inflationDec).value, 2, 'year-on-year, dari 1,57% (Des 2024)', { suffix: '%' })}
    ${kpi('Kemiskinan Mar 2025', last(DATA.povertyMar).value, 2, '23,85 juta jiwa', { suffix: '%' })}
  </section>
  ${section('PDB nominal 2019–2024', 'PDB sempat turun pada 2020 saat pandemi, lalu pulih dan tumbuh di atas Rp 20.000 triliun sejak 2023.', `
    ${rangeButtons(DATA.gdpNominal)}
    <div class="chart" id="gdp-chart"></div>`, 'BPS — PDB atas dasar harga berlaku. 2024: Rp 22.138,96 triliun.')}
  ${section('Pertumbuhan ekonomi 2019–2025', 'Kontraksi −2,07% pada 2020, lalu tumbuh sekitar 5% per tahun sejak 2022.', `
    ${rangeButtons(DATA.gdpGrowth)}
    <div class="chart" id="growth-chart"></div>`, SRC_BPS)}
  ${section('Inflasi Desember (yoy) 2019–2025', 'Inflasi melonjak ke 5,51% pada Desember 2022, lalu kembali ke kisaran 1–3%. Angka ini adalah inflasi Desember year-on-year, bukan rata-rata tahunan.', `
    ${rangeButtons(DATA.inflationDec)}
    <div class="chart" id="inf-chart"></div>`, 'BPS (via Jakarta Globe & Bank Indonesia).')}
  ${section('Perdagangan barang 2024', 'Indonesia mencatat surplus perdagangan barang US$ 31,0 miliar pada 2024.', `
    <table class="data"><thead><tr><th>Arus</th><th class="num">Nilai (US$ miliar)</th></tr></thead>
    <tbody><tr><td>Ekspor (fob)</td><td class="num">${fmt(t.exports, 1)}</td></tr><tr><td>Impor (cif)</td><td class="num">${fmt(t.imports, 1)}</td></tr><tr><td><strong>Surplus (dihitung)</strong></td><td class="num"><strong>${fmt(t.surplus, 1)}</strong></td></tr></tbody></table>`, 'Bank Dunia, World Development Indicators (barang, US$ berjalan). Surplus = ekspor − impor.')}
  `;
  return {
    html,
    mount(root) {
      mountRange(root, 'gdp-chart', DATA.gdpNominal,
        (pts, w) => barChart(pts.map((p) => ({ label: Y(p), value: p.value, tip: `Rp ${fmt(p.value, 0)} triliun` })), { width: w, label: 'PDB nominal Indonesia (Rp triliun)', fmtY: (v) => `Rp ${Math.round(v).toLocaleString('id-ID')}`, padL: 74, showValues: false }));
      mountRange(root, 'growth-chart', DATA.gdpGrowth,
        (pts, w) => lineChart(pts.map((p) => ({ label: Y(p), value: p.value, tip: `${fmt(p.value, 2)}%`, short: `${fmt(p.value, 2)}%` })), { width: w, label: 'Pertumbuhan ekonomi (% yoy)', fmtY: (v) => `${v.toFixed(1)}%`, color: '#3d8b5f', showValues: true }));
      mountRange(root, 'inf-chart', DATA.inflationDec,
        (pts, w) => lineChart(pts.map((p) => ({ label: Y(p), value: p.value, tip: `${fmt(p.value, 2)}%`, short: `${fmt(p.value, 2)}%` })), { width: w, label: 'Inflasi Desember yoy (%)', fmtY: (v) => `${v.toFixed(1)}%`, color: '#d95f4b', showValues: true }));
    },
  };
}

// ================= TENAGA KERJA =================
export function viewTenagaKerja() {
  const l = DATA.labourFeb2025;
  const other = 100 - l.agriculture - l.trade; // sisa lapangan usaha (dihitung)
  const html = `
  <h1>Tenaga kerja</h1>
  <p class="lede">Angkatan kerja 153,05 juta orang pada Februari 2025. Pengangguran 4,76% pada Februari 2025 dan 4,85% pada Agustus 2025 — tetapi 59,4% pekerja masih berada di sektor informal.</p>
  <section class="kpis" aria-label="Indikator tenaga kerja">
    ${kpi('Angkatan kerja Feb 2025', l.labourForce, 2, 'TPAK 70,60%', { suffix: ' jt' })}
    ${kpi('Pengangguran Feb 2025', l.tpt, 2, '7,28 jt orang menganggur', { suffix: '%' })}
    ${kpi('Pekerja formal', l.formal, 1, 'pekerja informal 59,4%', { suffix: '%' })}
    ${kpi('Pekerja di pertanian', l.agriculture, 2, 'lapangan kerja terbesar', { suffix: '%' })}
  </section>
  ${section('Tingkat pengangguran terbuka (Agustus)', 'Pengangguran melonjak ke 7,07% pada 2020, lalu turun setiap tahun hingga 4,85% pada Agustus 2025.', `
    ${rangeButtons(DATA.unemploymentAug)}
    <div class="chart" id="unemp-chart"></div>`, 'BPS — Sakernas (Agustus). Februari 2025: 4,76% (BRS No. 44/05/Th. XXVIII, 5 Mei 2025).')}
  ${section('Pekerja menurut lapangan usaha, Februari 2025', 'Pertanian masih menyerap pekerja terbanyak, disusul perdagangan. "Lainnya" adalah sisa dari kedua pangsa tersebut (dihitung).', `
    <div class="chart-narrow">${donutChart([
      { name: 'Pertanian, kehutanan & perikanan', share: l.agriculture },
      { name: 'Perdagangan', share: l.trade },
      { name: 'Lapangan usaha lainnya (sisa, dihitung)', share: Math.round(other * 100) / 100 },
    ], { label: 'Pekerja menurut lapangan usaha, Februari 2025', center: '153,05 jt', centerSub: 'angkatan kerja' })}</div>
    <ul class="legend"><li><span class="dot"></span>Pertanian — ${fmt(l.agriculture, 2)}%</li><li><span class="dot"></span>Perdagangan — ${fmt(l.trade, 2)}%</li><li><span class="dot"></span>Lainnya (sisa) — ${fmt(other, 2)}%</li></ul>`, 'BPS — Sakernas Februari 2025 (BRS 5 Mei 2025).')}
  ${section('Pengangguran menurut provinsi, 2024', 'Hanya tiga provinsi yang nilainya terverifikasi dari sumber yang diperiksa. Tabel lengkap 38 provinsi diterbitkan BPS ("Tingkat Pengangguran Terbuka Menurut Provinsi").', `
    <table class="data"><thead><tr><th>Provinsi</th><th class="num">TPT 2024 (%)</th></tr></thead>
    <tbody>${DATA.provinceTPT2024.map((p) => `<tr><td>${p.name}</td><td class="num">${fmt(p.tpt, 2)}</td></tr>`).join('')}</tbody></table>
    <p class="hint">Nasional Agustus 2024: 4,91% — ketiga provinsi di atas berada di atas rata-rata nasional.</p>`, 'BPS (dikutip jurnal-jurnal 2024–2026).')}
  `;
  return {
    html,
    mount(root) {
      mountRange(root, 'unemp-chart', DATA.unemploymentAug,
        (pts, w) => lineChart(pts.map((p) => ({ label: Y(p), value: p.value, tip: `${fmt(p.value, 2)}%`, short: `${fmt(p.value, 2)}%` })), { width: w, label: 'Tingkat pengangguran terbuka, Agustus (%)', fmtY: (v) => `${v.toFixed(1)}%`, color: '#d95f4b', showValues: true }));
    },
  };
}

// ================= PENDIDIKAN =================
export function viewPendidikan() {
  const html = `
  <h1>Pendidikan</h1>
  <p class="lede">Rata-rata lama sekolah penduduk 25+ mencapai 9,07 tahun pada 2025 dan harapan lama sekolah 13,30 tahun. IPM naik ke 75,90 pada 2025.</p>
  <section class="kpis" aria-label="Indikator pendidikan">
    ${kpi('Rata-rata lama sekolah 2025', last(DATA.meanSchooling).value, 2, 'penduduk 25+, dari 8,48 thn (2020)', { suffix: ' thn' })}
    ${kpi('Harapan lama sekolah 2025', last(DATA.expectedSchooling).value, 2, 'dari 12,98 thn (2020)', { suffix: ' thn' })}
    ${kpi('IPM 2025', last(DATA.hdi).value, 2, 'dari 72,81 pada 2020', {})}
    ${kpi('Melek huruf 15+, 2023', DATA.literacy2023, 1, 'satu titik terverifikasi (BPS)', { suffix: '%' })}
  </section>
  ${section('Rata-rata lama sekolah 2020–2025', 'Penduduk usia 25 tahun ke atas rata-rata bersekolah 9,07 tahun pada 2025 — setara tamat SMP.', `
    ${rangeButtons(DATA.meanSchooling)}
    <div class="chart" id="rls-chart"></div>`, 'BPS — komponen IPM (BRS IPM 2024 & rilis IPM 2025).')}
  ${section('Harapan lama sekolah 2020–2025', 'Anak usia 7 tahun pada 2025 diharapkan bersekolah 13,30 tahun.', `
    ${rangeButtons(DATA.expectedSchooling)}
    <div class="chart" id="hls-chart"></div>`, 'BPS — komponen IPM.')}
  ${section('Indeks Pembangunan Manusia 2020–2025', 'IPM naik dari 72,81 (2020) menjadi 75,90 (2025).', `
    ${rangeButtons(DATA.hdi)}
    <div class="chart" id="hdi-chart"></div>`, 'BPS — BRS IPM 2024 No. 85/11/Th. XXVII, 15 November 2024; rilis IPM 2025.')}
  `;
  return {
    html,
    mount(root) {
      mountRange(root, 'rls-chart', DATA.meanSchooling,
        (pts, w) => lineChart(pts.map((p) => ({ label: Y(p), value: p.value, tip: `${fmt(p.value, 2)} tahun`, short: fmt(p.value, 2) })), { width: w, label: 'Rata-rata lama sekolah (tahun)', fmtY: (v) => `${v.toFixed(1)}`, showValues: true }));
      mountRange(root, 'hls-chart', DATA.expectedSchooling,
        (pts, w) => lineChart(pts.map((p) => ({ label: Y(p), value: p.value, tip: `${fmt(p.value, 2)} tahun`, short: fmt(p.value, 2) })), { width: w, label: 'Harapan lama sekolah (tahun)', fmtY: (v) => `${v.toFixed(1)}`, showValues: true }));
      mountRange(root, 'hdi-chart', DATA.hdi,
        (pts, w) => lineChart(pts.map((p) => ({ label: Y(p), value: p.value, tip: `${fmt(p.value, 2)}`, short: fmt(p.value, 2) })), { width: w, label: 'IPM', fmtY: (v) => `${v.toFixed(0)}`, color: '#3d8b5f', showValues: true }));
    },
  };
}

// ================= KESEHATAN =================
export function viewKesehatan() {
  const html = `
  <h1>Kesehatan</h1>
  <p class="lede">Harapan hidup (komponen IPM BPS) mencapai 74,47 tahun pada 2025. Stunting balita turun ke 19,8% pada 2024 — pertama kali di bawah 20%.</p>
  <section class="kpis" aria-label="Indikator kesehatan">
    ${kpi('Harapan hidup 2025', last(DATA.lifeExpectancy).value, 2, 'dari 73,37 thn (2020)', { suffix: ' thn' })}
    ${kpi('Stunting balita 2024', last(DATA.stunting).value, 1, 'dari 37,2% pada 2013', { suffix: '%' })}
    ${kpi('IPM 2025', last(DATA.hdi).value, 2, 'dimensi hidup sehat & layak', {})}
    ${kpi('Kemiskinan Mar 2025', last(DATA.povertyMar).value, 2, '23,85 juta jiwa', { suffix: '%' })}
  </section>
  ${section('Harapan hidup 2020–2025', 'Umur harapan hidup saat lahir (metode IPM BPS) naik hampir 1,1 tahun dalam lima tahun. Angka ini berbeda dari estimasi PBB (UN WPP) karena metodenya berbeda — situs ini memakai angka BPS.', `
    ${rangeButtons(DATA.lifeExpectancy)}
    <div class="chart" id="life-chart"></div>`, 'BPS — komponen IPM (BRS IPM 2024 & rilis IPM 2025).')}
  ${section('Stunting balita, tahun survei', 'Prevalensi stunting turun dari 37,2% (2013) menjadi 19,8% (2024). Grafik memakai batang per tahun survei karena survei tidak dilakukan setiap tahun dan metodenya berubah (Riskesdas → SSGI → SKI → SSGI).', `
    <div class="chart" id="stunt-chart"></div>
    <p class="chart-note">2013 &amp; 2018: Riskesdas; 2019, 2021, 2022, 2024: SSGI; 2023: SKI. Perbandingan antar tahun survei perlu memperhatikan perbedaan metode.</p>`, 'Kementerian Kesehatan — Riskesdas 2013/2018, SSGI 2019/2021/2022/2024, SKI 2023.' )}
  `;
  return {
    html,
    mount(root) {
      mountRange(root, 'life-chart', DATA.lifeExpectancy,
        (pts, w) => lineChart(pts.map((p) => ({ label: Y(p), value: p.value, tip: `${fmt(p.value, 2)} tahun`, short: fmt(p.value, 2) })), { width: w, label: 'Harapan hidup (tahun)', fmtY: (v) => `${v.toFixed(1)}`, color: '#3d8b5f', showValues: true }));
      const stuntBox = root.querySelector('#stunt-chart');
      stuntBox.innerHTML = barChart(
        DATA.stunting.map((p) => ({ label: Y(p), value: p.value, tip: `${fmt(p.value, 1)}%`, short: `${fmt(p.value, 1)}%` })),
        { width: stuntBox.clientWidth || 640, label: 'Stunting balita (%)', fmtY: (v) => `${Math.round(v)}%`, color: '#c47f0a', showValues: true });
    },
  };
}

// ================= BANDINGKAN PROVINSI =================
export function viewProvinsi() {
  const defaults = ['Jawa Barat', 'Jawa Timur', 'DKI Jakarta'];
  const indicators = [
    { key: 'pop2024', label: 'Penduduk 2024 (juta jiwa)', short: 'Penduduk 2024 (jt)', fmt: (v) => fmt(v, 2), fmtV: (v) => fmt(v, 2) },
    { key: 'pop2023', label: 'Penduduk 2023 (juta jiwa)', short: 'Penduduk 2023 (jt)', fmt: (v) => fmt(v, 2), fmtV: (v) => fmt(v, 2) },
    { key: 'growth', label: 'Pertumbuhan 2023–2024 (%)', short: 'Tumbuh (%)', fmt: (v) => `+${fmt(v, 2)}`, fmtV: (v) => `+${fmt(v, 2)}%` },
  ];
  const rows = DATA.provinces.map((p) => ({ ...p, growth: provGrowth(p) }));
  const html = `
  <h1>Bandingkan provinsi</h1>
  <p class="lede">Pilih 2 sampai 4 provinsi, lalu pilih indikatornya. Grafik dan tabel di bawah berubah mengikuti pilihan Anda. Grafik memakai batang horizontal dengan nama provinsi lengkap agar tetap terbaca di layar ponsel.</p>
  <section class="panel">
    <h2>Pilih provinsi</h2>
    <div class="checks" id="prov-checks">
      ${rows.map((p) => `<label class="check"><input type="checkbox" value="${p.name}" ${defaults.includes(p.name) ? 'checked' : ''}> ${p.name}</label>`).join('')}
    </div>
    <label class="select-label">Indikator:
      <select id="prov-indicator">
        ${indicators.map((ind, i) => `<option value="${ind.key}" ${i === 0 ? 'selected' : ''}>${ind.label}</option>`).join('')}
      </select>
    </label>
    <p class="hint" id="prov-hint"></p>
    <div class="chart" id="prov-chart"></div>
    <div id="prov-table-wrap"></div>
    ${srcLine('BPS, jumlah penduduk menurut provinsi 2023–2024. Pertumbuhan dihitung dari kedua angka tersebut.')}
  </section>
  `;
  return {
    html,
    mount(root) {
      const chartBox = root.querySelector('#prov-chart');
      const tableWrap = root.querySelector('#prov-table-wrap');
      const hint = root.querySelector('#prov-hint');
      const select = root.querySelector('#prov-indicator');
      const boxes = [...root.querySelectorAll('#prov-checks input')];

      function selected() {
        return boxes.filter((b) => b.checked).map((b) => rows.find((p) => p.name === b.value));
      }
      function render() {
        const sel = selected();
        const ind = indicators.find((i) => i.key === select.value);
        if (sel.length < 2) {
          hint.textContent = 'Pilih minimal 2 provinsi untuk membandingkan.';
          chartBox.innerHTML = '';
          tableWrap.innerHTML = '';
          return;
        }
        if (sel.length > 4) {
          hint.textContent = 'Maksimal 4 provinsi. Hapus centang salah satu provinsi.';
          return;
        }
        hint.textContent = `${sel.length} provinsi dibandingkan — ${ind.label}.`;
        const cw = chartBox.clientWidth || 640;
        chartBox.innerHTML = hBarChart(
          sel.map((p) => p.name),
          sel.map((p) => p[ind.key]),
          { width: cw, labelW: cw < 480 ? 112 : 150, rowH: 38, label: `Perbandingan provinsi: ${ind.label}`, fmtV: ind.fmtV, foot: ind.label },
        );
        // Kolom ketiga memberi konteks tanpa menduplikasi kolom indikator.
        const ctxKey = ind.key === 'pop2024' ? 'pop2023' : 'pop2024';
        const ctxLabel = ind.key === 'pop2024' ? 'Penduduk 2023 (jt)' : 'Penduduk 2024 (jt)';
        tableWrap.innerHTML = `<div class="table-wrap"><table class="data"><thead><tr><th>Provinsi</th><th class="num">${ind.short}</th><th class="num">${ctxLabel}</th></tr></thead>
          <tbody>${sel.map((p) => `<tr><td>${p.name}</td><td class="num">${ind.fmt(p[ind.key])}</td><td class="num">${fmt(p[ctxKey], 2)}</td></tr>`).join('')}</tbody></table></div>`;
        animateCharts(chartBox);
      }
      boxes.forEach((b) => b.addEventListener('change', render));
      select.addEventListener('change', render);
      render();
    },
  };
}

// ================= TENTANG =================
export function viewTentang() {
  const html = `
  <h1>Tentang data</h1>
  <p class="lede">DataNusa menampilkan <strong>angka nyata yang bisa diverifikasi</strong> dari BPS (Badan Pusat Statistik), Kementerian Kesehatan, dan Bank Dunia. Tidak ada angka karangan di situs ini. Semua angka diperiksa pada <strong>27 November 2026</strong>.</p>
  ${section('Metodologi', 'Setiap indikator disusun dari satu sumber data yang sama (app/data.js), sehingga angka yang sama selalu tampil sama di semua halaman. Grafik digambar langsung dari data itu dengan SVG, tanpa memuat apa pun dari internet.', `
    <ul class="bullets">
      <li><strong>Satuan:</strong> penduduk dalam juta jiwa, PDB dalam Rp triliun nominal (harga berlaku), PDB per kapita dalam Rp juta, inflasi/pengangguran/kemiskinan dalam persen.</li>
      <li><strong>Inflasi</strong> adalah inflasi Desember year-on-year (BPS), bukan rata-rata tahunan.</li>
      <li><strong>Pengangguran</strong> adalah Tingkat Pengangguran Terbuka (TPT) Agustus dari Sakernas, kecuali bila disebut Februari 2025.</li>
      <li><strong>Kemiskinan</strong> adalah persentase penduduk miskin Maret (garis kemiskinan nasional BPS).</li>
      <li><strong>Harapan hidup, lama sekolah, dan IPM</strong> memakai metode IPM BPS — berbeda dari estimasi PBB (UN WPP), jadi jangan dibandingkan langsung dengan angka PBB.</li>
      <li><strong>Stunting</strong> memakai tahun survei saja (2013, 2018, 2019, 2021–2024); metode survei berubah antar tahun (Riskesdas, SSGI, SKI).</li>
      <li><strong>Nilai turunan yang dihitung:</strong> pertumbuhan penduduk provinsi, surplus perdagangan (ekspor − impor), dan pangsa "lapangan usaha lainnya" (100% − pertanian − perdagangan). Ketiganya diberi label "dihitung".</li>
      <li><strong>Yang sengaja tidak ditampilkan:</strong> angka yang tidak terverifikasi dari sumber kredibel — antara lain penduduk 2021, piramida umur, angka kematian bayi, tempat tidur RS, angka partisipasi sekolah, dan 9 provinsi yang nilai 2024-nya belum terverifikasi. Situs ini lebih kecil, tetapi semua angkanya nyata.</li>
    </ul>`)}
  ${section('Sumber tiap angka', 'Daftar lengkap sumber yang dipakai situs ini.', `
    <div class="table-wrap"><table class="data"><thead><tr><th>Indikator</th><th>Detail</th><th>Penerbit / publikasi</th></tr></thead>
    <tbody>${DATA.sources.map((s) => `<tr><td>${s.topic}</td><td>${s.detail}</td><td>${s.publisher}</td></tr>`).join('')}</tbody></table></div>
    <p class="hint">Diperiksa 27 November 2026. Tautan: BPS — <a href="https://www.bps.go.id/id/statistics-table/2/NTQzIzI%3D/tingkat-pengangguran-terbukamenurut-provinsi.html">TPT menurut provinsi</a>; Kemenkes — <a href="https://www.badankebijakan.kemkes.go.id/en/angka-stunting-2024-turun/">SSGI 2024: stunting turun ke 19,8%</a>.</p>`)}
  ${section('Unduh data (CSV)', 'Unduh angka-angka yang dipakai situs ini. Berkas dibuat langsung di peramban Anda dari data situs — tidak ada unduhan dari server.', `
    <p><button type="button" class="btn" id="dl-yearly">Unduh seri tahunan (CSV)</button>
    <button type="button" class="btn" id="dl-prov">Unduh data provinsi 2023–2024 (CSV)</button></p>
    <p class="hint" id="dl-status" role="status"></p>`)}
  ${section('Cara mengutip', 'Untuk keperluan belajar atau prototipe, kutip situs ini sebagai berikut.', `
    <blockquote>DataNusa — Portal Statistik Indonesia. Angka dari BPS, Kementerian Kesehatan, dan Bank Dunia; diperiksa 27 November 2026. Lihat halaman ini untuk sumber tiap angka.</blockquote>`)}
  ${section('Tentang DataNusa', 'DataNusa dibuat sebagai entri lomba situs statistik nasional: situs statis yang bekerja sepenuhnya dari berkasnya sendiri, tanpa pelacak dan tanpa koneksi internet. Animasi memakai anime.js v4.5.0 (MIT) yang di-vendor di app/vendor/ — tidak ada CDN.', `
    <p>Semua halaman, grafik, dan tabel di situs ini berjalan tanpa server dan tanpa pustaka eksternal.</p>`)}
  `;
  return {
    html,
    mount(root) {
      const status = root.querySelector('#dl-status');
      function download(name, csv) {
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = name;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 1000);
        status.textContent = `Berkas ${name} dibuat — periksa folder unduhan Anda.`;
      }
      root.querySelector('#dl-yearly').addEventListener('click', () => {
        const get = (arr, y) => {
          const p = arr.find((q) => q.year === y);
          return p ? String(p.value) : '';
        };
        const head = 'tahun,penduduk_juta,pdb_nominal_rp_triliun,pertumbuhan_ekonomi_persen,inflasi_desember_yoy_persen,pengangguran_agustus_persen,kemiskinan_maret_persen,ipm,harapan_hidup_tahun,rata_rata_lama_sekolah_tahun,harapan_lama_sekolah_tahun,stunting_persen';
        const lines = [];
        for (let y = 2019; y <= 2025; y++) {
          lines.push([y, get(DATA.population, y), get(DATA.gdpNominal, y), get(DATA.gdpGrowth, y), get(DATA.inflationDec, y), get(DATA.unemploymentAug, y), get(DATA.povertyMar, y), get(DATA.hdi, y), get(DATA.lifeExpectancy, y), get(DATA.meanSchooling, y), get(DATA.expectedSchooling, y), get(DATA.stunting, y)].join(','));
        }
        download('datanusa-seri-tahunan.csv', `${head}\n${lines.join('\n')}\n`);
      });
      root.querySelector('#dl-prov').addEventListener('click', () => {
        const head = 'provinsi,penduduk_2023_juta,penduduk_2024_juta,pertumbuhan_persen_dihitung';
        const lines = DATA.provinces.map((p) => [p.name, p.pop2023, p.pop2024, provGrowth(p).toFixed(2)].join(','));
        download('datanusa-provinsi-2023-2024.csv', `${head}\n${lines.join('\n')}\n`);
      });
    },
  };
}
