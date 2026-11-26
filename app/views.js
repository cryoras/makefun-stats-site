// DataNusa — tampilan per halaman (hash routes).
// Setiap view mengembalikan { html, mount } — mount memasang kontrol
// (urutkan tabel, filter cari, pilih rentang tahun, bandingkan provinsi)
// setelah HTML dimasukkan ke <main>. Semua angka berasal dari data.js.
import { DATA, series, fmt, density } from './data.js';
import { barChart, lineChart, donutChart, pyramid, groupedBars } from './charts.js';

const SRC = `<p class="src">Sumber: ${DATA.meta.source}, 2015–2025. ${DATA.meta.note}</p>`;

function kpi(label, value, sub) {
  return `<article class="kpi"><p class="kpi-label">${label}</p><p class="kpi-value">${value}</p><p class="kpi-sub">${sub}</p></article>`;
}

function section(title, intro, inner) {
  return `<section class="panel"><h2>${title}</h2>${intro ? `<p class="lede">${intro}</p>` : ''}${inner}${SRC}</section>`;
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
    const col = cols.find((c) => c.key === sortKey);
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
    void col;
  }

  table.querySelectorAll('th').forEach((th) => {
    const toggle = () => {
      if (sortKey === th.dataset.key) sortDir *= -1;
      else {
        sortKey = th.dataset.key;
        // Kolom angka: klik pertama menampilkan nilai terbesar dulu.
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

// ---- Tombol rentang tahun untuk grafik.
function rangeButtons(id) {
  return `<div class="range" role="group" aria-label="Rentang tahun">
    <button type="button" data-range="all" class="active">2015–2025</button>
    <button type="button" data-range="2015-2020">2015–2020</button>
    <button type="button" data-range="2021-2025">2021–2025</button>
  </div>`;
}

function mountRange(root, id, points, draw) {
  const box = root.querySelector(`#${id}`);
  // Tombol hanya yang satu kelompok dengan grafik ini (satu <section>).
  const buttons = box.closest('section').querySelectorAll(`[data-range]`);
  function apply(range) {
    let pts = points;
    if (range === '2015-2020') pts = points.filter((p) => p.year <= 2020);
    if (range === '2021-2025') pts = points.filter((p) => p.year >= 2021);
    box.innerHTML = draw(pts);
    buttons.forEach((b) => b.classList.toggle('active', b.dataset.range === range));
  }
  buttons.forEach((b) => b.addEventListener('click', () => apply(b.dataset.range)));
  apply('all');
}

const Y = (p) => String(p.year);
const TIP = (u) => (v) => `${fmt(v)} ${u}`;

// ================= BERANDA =================
export function viewHome() {
  const k = DATA.key2025;
  const top5 = [...DATA.provinces].sort((a, b) => b.pop - a.pop).slice(0, 5);
  const html = `
  <section class="hero">
    <h1>Statistik Indonesia,<br>dalam satu tempat.</h1>
    <p class="lede">DataNusa merangkum angka-angka penting Indonesia — penduduk, ekonomi, tenaga kerja, pendidikan, dan kesehatan — dalam grafik dan tabel yang bisa dijelajahi, 2015 sampai 2025.</p>
    <p class="hero-note">Semua angka di situs ini adalah estimasi ilustratif, bukan data resmi. Lihat <a href="#/tentang">Tentang data</a>.</p>
    <nav class="quick" aria-label="Jelajahi topik">
      <a href="#/populasi">Penduduk</a><a href="#/ekonomi">Ekonomi</a><a href="#/tenaga-kerja">Tenaga kerja</a>
      <a href="#/pendidikan">Pendidikan</a><a href="#/kesehatan">Kesehatan</a><a href="#/provinsi">Bandingkan provinsi</a>
    </nav>
  </section>
  <section class="kpis" aria-label="Indikator utama 2025">
    ${kpi('Penduduk 2025', `${fmt(k.population)} jt`, 'tumbuh 0,7% dari 2024')}
    ${kpi('PDB 2025', `Rp ${fmt(k.gdp, 0)} trln`, `Rp ${fmt(k.gdpPerCapita)} jt per kapita`)}
    ${kpi('Pengangguran', `${fmt(k.unemployment, 2)}%`, 'terendah dalam satu dekade')}
    ${kpi('Harapan hidup', `${fmt(k.lifeExpectancy)} thn`, 'naik dari 71,1 thn (2015)')}
    ${kpi('Melek huruf 15+', `${fmt(k.literacy)}%`, 'dari 95,2% pada 2015')}
    ${kpi('Kemiskinan', `${fmt(k.poverty)}%`, 'dari 11,22% pada 2015')}
  </section>
  ${section('Penduduk 2015–2025', 'Jumlah penduduk terus tumbuh, tetapi laju pertumbuhannya melambat dari sekitar 1,2% per tahun menjadi 0,7%.', `
    <div class="chart" id="home-pop"></div>
    <p class="chart-note">Dalam juta jiwa. Arahkan kursor ke batang untuk melihat nilainya.</p>`)}
  ${section('Provinsi terpadat', 'Lima provinsi terpadat dihuni hampir setengah penduduk Indonesia; tiga di antaranya ada di Pulau Jawa.', `
    <table class="data"><thead><tr><th>Provinsi</th><th class="num">Penduduk (jt)</th><th class="num">Kepadatan (jiwa/km²)</th></tr></thead>
    <tbody>${top5.map((p) => `<tr><td>${p.name}</td><td class="num">${fmt(p.pop)}</td><td class="num">${density(p).toLocaleString('id-ID')}</td></tr>`).join('')}</tbody></table>
    <p><a href="#/populasi">Lihat semua provinsi &rarr;</a></p>`)}
  ${section('Sorotan terbaru', 'Perkembangan yang paling menonjol dari data 2024–2025.', `
    <ul class="highlights">${DATA.highlights.map((h) => `<li><strong>${h.year}</strong> — ${h.text}</li>`).join('')}</ul>`)}
  `;
  return {
    html,
    mount(root) {
      root.querySelector('#home-pop').innerHTML = barChart(
        series('population').map((p) => ({ label: Y(p), value: p.value, tip: `${fmt(p.value)} juta jiwa` })),
        { label: 'Penduduk Indonesia 2015–2025', fmtY: (v) => `${Math.round(v)}`, showValues: false },
      );
    },
  };
}

// ================= PENDUDUK =================
export function viewPopulasi() {
  const provRows = DATA.provinces.map((p) => ({ ...p, dens: density(p) }));
  const html = `
  <h1>Penduduk</h1>
  <p class="lede">283,5 juta jiwa pada 2025 — negara keempat terpadat di dunia. Jawa masih menjadi pulau terpadat, sementara Papua paling jarang penduduknya.</p>
  ${section('Pertumbuhan penduduk', 'Penduduk bertambah sekitar 2–3 juta jiwa setiap tahun, dengan laju yang perlahan menurun.', `
    ${rangeButtons('pop-range')}
    <div class="chart" id="pop-chart"></div>`)}
  ${section('Piramida penduduk 2025', 'Penduduk usia produktif (15–64 tahun) mencapai 69% dari total — bonus demografi yang masih berjalan.', `
    <div class="chart">${pyramid(DATA.ageGroups)}</div>
    <p class="chart-note">Persen dari total penduduk. Biru: laki-laki, kuning: perempuan.</p>`)}
  ${section('Penduduk menurut provinsi', 'Klik header kolom untuk mengurutkan; ketik di kotak cari untuk memfilter provinsi.', `
    ${tableBlock('prov-table',
      [
        { key: 'name', label: 'Provinsi' },
        { key: 'pop', label: 'Penduduk (jt)', num: true, fmt: (v) => fmt(v) },
        { key: 'area', label: 'Luas (km²)', num: true, fmt: (v) => v.toLocaleString('id-ID') },
        { key: 'dens', label: 'Kepadatan (jiwa/km²)', num: true, fmt: (v) => v.toLocaleString('id-ID') },
      ],
      provRows, { search: 'nama provinsi…', defaultSort: 'pop', defaultDir: -1 })}`)}
  `;
  return {
    html,
    mount(root) {
      mountRange(root, 'pop-chart', series('population').map((p) => ({ ...p, label: Y(p), tip: `${fmt(p.value)} juta jiwa`, short: fmt(p.value) })),
        (pts) => lineChart(pts.map((p) => ({ label: Y(p), value: p.value, tip: p.tip, short: p.short })), { label: 'Penduduk Indonesia', fmtY: (v) => `${Math.round(v)} jt`, showValues: true }));
      mountTable(root, 'prov-table', [
        { key: 'name', label: 'Provinsi' },
        { key: 'pop', label: 'Penduduk (jt)', num: true, fmt: (v) => fmt(v) },
        { key: 'area', label: 'Luas (km²)', num: true, fmt: (v) => v.toLocaleString('id-ID') },
        { key: 'dens', label: 'Kepadatan (jiwa/km²)', num: true, fmt: (v) => v.toLocaleString('id-ID') },
      ], provRows, { defaultSort: 'pop', defaultDir: -1 });
    },
  };
}

// ================= EKONOMI =================
export function viewEkonomi() {
  const k = DATA.key2025;
  const html = `
  <h1>Ekonomi</h1>
  <p class="lede">PDB Indonesia mencapai Rp 23.250 triliun pada 2025. Industri pengolahan tetap menjadi penyumbang terbesar, diikuti perdagangan dan pertanian.</p>
  <section class="kpis" aria-label="Indikator ekonomi 2025">
    ${kpi('PDB 2025', `Rp ${fmt(k.gdp, 0)} trln`, 'naik 5,0% dari 2024')}
    ${kpi('PDB per kapita', `Rp ${fmt(k.gdpPerCapita)} jt`, 'sekitar US$ 5.100')}
    ${kpi('Ekspor', `US$ ${fmt(k.exports, 0)} m`, 'barang, 2025')}
    ${kpi('Impor', `US$ ${fmt(k.imports, 0)} m`, `surplus US$ ${fmt(k.exports - k.imports, 0)} m`)}
    ${kpi('Inflasi 2025', `${fmt(k.inflation)}%`, 'dari 5,51% pada 2022')}
    ${kpi('Kemiskinan', `${fmt(k.poverty)}%`, '25,2 juta jiwa')}
  </section>
  ${section('PDB 2015–2025', 'PDB sempat turun pada 2020 saat pandemi, lalu pulih dan tumbuh di atas Rp 20.000 triliun sejak 2023.', `
    ${rangeButtons('gdp-range')}
    <div class="chart" id="gdp-chart"></div>`)}
  ${section('PDB menurut lapangan usaha, 2025', 'Jasa lainnya mencakup pemerintahan, kesehatan, dan pendidikan; industri pengolahan tetap yang terbesar.', `
    <div class="chart" id="sector-chart"></div>
    <table class="data"><thead><tr><th>Lapangan usaha</th><th class="num">Pangsa PDB</th></tr></thead>
    <tbody>${DATA.sectors.map((s) => `<tr><td>${s.name}</td><td class="num">${fmt(s.share)}%</td></tr>`).join('')}</tbody></table>`)}
  ${section('Inflasi 2015–2025', 'Inflasi melonjak ke 5,51% pada 2022, lalu kembali ke kisaran 1–3%.', `
    ${rangeButtons('inf-range')}
    <div class="chart" id="inf-chart"></div>`)}
  `;
  return {
    html,
    mount(root) {
      mountRange(root, 'gdp-chart', series('gdp').map((p) => ({ ...p, label: Y(p), tip: `Rp ${fmt(p.value, 0)} triliun` })),
        (pts) => barChart(pts.map((p) => ({ label: Y(p), value: p.value, tip: p.tip, short: p.short })), { label: 'PDB Indonesia', fmtY: (v) => `Rp ${Math.round(v).toLocaleString('id-ID')}`, padL: 74, showValues: false }));
      root.querySelector('#sector-chart').innerHTML = barChart(
        DATA.sectors.map((s) => ({ label: s.name.split(' ')[0], value: s.share, tip: `${s.name}: ${fmt(s.share)}%`, short: `${fmt(s.share)}%` })),
        { label: 'Pangsa PDB menurut lapangan usaha 2025', fmtY: (v) => `${Math.round(v)}%`, showValues: true });
      mountRange(root, 'inf-chart', series('inflation').map((p) => ({ ...p, label: Y(p), tip: `${fmt(p.value, 2)}%`, short: `${fmt(p.value, 2)}%` })),
        (pts) => lineChart(pts.map((p) => ({ label: Y(p), value: p.value, tip: p.tip, short: p.short })), { label: 'Inflasi Indonesia', fmtY: (v) => `${v.toFixed(1)}%`, color: '#d95f4b', showValues: true }));
    },
  };
}

// ================= TENAGA KERJA =================
export function viewTenagaKerja() {
  const k = DATA.key2025;
  const html = `
  <h1>Tenaga kerja</h1>
  <p class="lede">Angkatan kerja 153,0 juta orang pada 2025. Pengangguran turun ke 4,85%, tetapi hampir 60% pekerja masih berada di sektor informal.</p>
  <section class="kpis" aria-label="Indikator tenaga kerja 2025">
    ${kpi('Angkatan kerja', `${fmt(k.labourForce)} jt`, 'dari 122,4 jt pada 2015')}
    ${kpi('Pengangguran', `${fmt(k.unemployment, 2)}%`, '7,4 jt orang menganggur')}
    ${kpi('Pekerja formal', `${fmt(DATA.formalShare)}%`, 'pekerja informal 59,8%')}
    ${kpi('Pertanian', `${fmt(DATA.employment[0].share)}%`, 'lapangan kerja terbesar')}
  </section>
  ${section('Tingkat pengangguran terbuka', 'Pengangguran melonjak ke 7,07% pada 2020, lalu turun setiap tahun hingga 4,85% pada 2025.', `
    ${rangeButtons('unemp-range')}
    <div class="chart" id="unemp-chart"></div>`)}
  ${section('Pekerja menurut lapangan usaha, 2025', 'Pertanian masih menyerap pekerja terbanyak, disusul jasa dan perdagangan.', `
    <div class="chart-narrow">${donutChart(DATA.employment, { label: 'Pekerja menurut lapangan usaha 2025', center: '153,0 jt', centerSub: 'pekerja' })}</div>
    <ul class="legend">${DATA.employment.map((s) => `<li><span class="dot"></span>${s.name} — ${fmt(s.share)}%</li>`).join('')}</ul>`)}
  ${section('Pengangguran menurut provinsi', 'Banten dan Jawa Barat mencatat pengangguran tertinggi; Papua dan Riau terendah di antara 12 provinsi ini.', `
    ${tableBlock('unemp-table',
      [
        { key: 'name', label: 'Provinsi' },
        { key: 'unemp', label: 'Pengangguran (%)', num: true, fmt: (v) => fmt(v, 2) },
        { key: 'pop', label: 'Penduduk (jt)', num: true, fmt: (v) => fmt(v) },
      ],
      DATA.provinces, { search: 'nama provinsi…', defaultSort: 'unemp', defaultDir: -1 })}`)}
  `;
  return {
    html,
    mount(root) {
      mountRange(root, 'unemp-chart', series('unemployment').map((p) => ({ ...p, label: Y(p), tip: `${fmt(p.value, 2)}%`, short: `${fmt(p.value, 2)}%` })),
        (pts) => lineChart(pts.map((p) => ({ label: Y(p), value: p.value, tip: p.tip, short: p.short })), { label: 'Tingkat pengangguran terbuka', fmtY: (v) => `${v.toFixed(1)}%`, color: '#d95f4b', showValues: true }));
      mountTable(root, 'unemp-table', [
        { key: 'name', label: 'Provinsi' },
        { key: 'unemp', label: 'Pengangguran (%)', num: true, fmt: (v) => fmt(v, 2) },
        { key: 'pop', label: 'Penduduk (jt)', num: true, fmt: (v) => fmt(v) },
      ], DATA.provinces, { defaultSort: 'unemp', defaultDir: -1 });
    },
  };
}

// ================= PENDIDIKAN =================
export function viewPendidikan() {
  const k = DATA.key2025;
  const html = `
  <h1>Pendidikan</h1>
  <p class="lede">Melek huruf penduduk usia 15+ mencapai 97,9% pada 2025 dan rata-rata lama sekolah 9,6 tahun. Tantangan terbesar ada di jenjang SMA dan perguruan tinggi.</p>
  <section class="kpis" aria-label="Indikator pendidikan 2025">
    ${kpi('Melek huruf 15+', `${fmt(k.literacy)}%`, 'dari 95,2% pada 2015')}
    ${kpi('Rata-rata lama sekolah', `${fmt(k.schooling)} thn`, 'dari 8,3 thn pada 2015')}
    ${kpi('APS SMA', `${fmt(DATA.education[2].aps)}%`, 'usia 16–18 tahun')}
    ${kpi('Mahasiswa aktif', `${fmt(DATA.universityStudents)} jt`, 'perguruan tinggi')}
  </section>
  ${section('Melek huruf 2015–2025', 'Kenaikan stabil sekitar 0,2–0,4 poin per tahun, didorong program keaksaraan dan wajib belajar.', `
    ${rangeButtons('lit-range')}
    <div class="chart" id="lit-chart"></div>`)}
  ${section('Rata-rata lama sekolah', 'Anak Indonesia kini rata-rata bersekolah 9,6 tahun — setara tamat SMP dan satu tahun SMA.', `
    ${rangeButtons('sch-range')}
    <div class="chart" id="sch-chart"></div>`)}
  ${section('Angka partisipasi sekolah (APS) 2025', 'Hampir semua anak bersekolah di jenjang SD dan SMP; partisipasi turun di SMA dan perguruan tinggi.', `
    <div class="chart" id="aps-chart"></div>
    <table class="data"><thead><tr><th>Jenjang</th><th class="num">APS 2025</th></tr></thead>
    <tbody>${DATA.education.map((e) => `<tr><td>${e.level}</td><td class="num">${fmt(e.aps)}%</td></tr>`).join('')}</tbody></table>`)}
  ${section('Melek huruf menurut provinsi', 'DKI Jakarta tertinggi (99,6%); Papua jauh di bawah rata-rata nasional (80,5%).', `
    ${tableBlock('lit-table',
      [
        { key: 'name', label: 'Provinsi' },
        { key: 'literacy', label: 'Melek huruf (%)', num: true, fmt: (v) => fmt(v) },
        { key: 'life', label: 'Harapan hidup (thn)', num: true, fmt: (v) => fmt(v) },
      ],
      DATA.provinces, { search: 'nama provinsi…', defaultSort: 'literacy', defaultDir: -1 })}`)}
  `;
  return {
    html,
    mount(root) {
      mountRange(root, 'lit-chart', series('literacy').map((p) => ({ ...p, label: Y(p), tip: `${fmt(p.value)}%`, short: `${fmt(p.value)}%` })),
        (pts) => lineChart(pts.map((p) => ({ label: Y(p), value: p.value, tip: p.tip, short: p.short })), { label: 'Melek huruf 15+', fmtY: (v) => `${v.toFixed(1)}%`, showValues: true }));
      mountRange(root, 'sch-chart', series('schooling').map((p) => ({ ...p, label: Y(p), tip: `${fmt(p.value)} tahun` })),
        (pts) => barChart(pts.map((p) => ({ label: Y(p), value: p.value, tip: p.tip, short: fmt(p.value) })), { label: 'Rata-rata lama sekolah', fmtY: (v) => `${v.toFixed(1)}`, showValues: true }));
      root.querySelector('#aps-chart').innerHTML = barChart(
        DATA.education.map((e) => ({ label: e.level.split(' ')[0], value: e.aps, tip: `${e.level}: ${fmt(e.aps)}%`, short: `${fmt(e.aps)}%` })),
        { label: 'Angka partisipasi sekolah 2025', fmtY: (v) => `${Math.round(v)}%`, showValues: true });
      mountTable(root, 'lit-table', [
        { key: 'name', label: 'Provinsi' },
        { key: 'literacy', label: 'Melek huruf (%)', num: true, fmt: (v) => fmt(v) },
        { key: 'life', label: 'Harapan hidup (thn)', num: true, fmt: (v) => fmt(v) },
      ], DATA.provinces, { defaultSort: 'literacy', defaultDir: -1 });
    },
  };
}

// ================= KESEHATAN =================
export function viewKesehatan() {
  const k = DATA.key2025;
  const html = `
  <h1>Kesehatan</h1>
  <p class="lede">Harapan hidup 73,0 tahun pada 2025. Kematian bayi dan stunting terus menurun, tetapi kesenjangan antarprovinsi masih lebar.</p>
  <section class="kpis" aria-label="Indikator kesehatan 2025">
    ${kpi('Harapan hidup', `${fmt(k.lifeExpectancy)} thn`, 'dari 71,1 thn pada 2015')}
    ${kpi('Kematian bayi', `${fmt(k.infantMortality)}`, 'per 1.000 kelahiran hidup')}
    ${kpi('Stunting', `${fmt(k.stunting)}%`, 'dari 37,2% pada 2015')}
    ${kpi('Tempat tidur RS', `${fmt(k.bedsPer10k)}`, 'per 10.000 penduduk')}
  </section>
  ${section('Harapan hidup 2015–2025', 'Naik hampir dua tahun dalam satu dekade, seiring membaiknya gizi, sanitasi, dan akses layanan kesehatan.', `
    ${rangeButtons('life-range')}
    <div class="chart" id="life-chart"></div>`)}
  ${section('Kematian bayi dan stunting', 'Keduanya turun konsisten. Stunting turun hampir separuh sejak 2015, dari 37,2% menjadi 19,8%.', `
    ${rangeButtons('imr-range')}
    <div class="chart" id="imr-chart"></div>
    <div class="chart" id="stunt-chart"></div>`)}
  ${section('Kesehatan menurut provinsi', 'DKI Jakarta mencatat harapan hidup tertinggi (75,2 tahun); Papua terendah (66,4 tahun) dan melek huruf terendah.', `
    ${tableBlock('health-table',
      [
        { key: 'name', label: 'Provinsi' },
        { key: 'life', label: 'Harapan hidup (thn)', num: true, fmt: (v) => fmt(v) },
        { key: 'literacy', label: 'Melek huruf (%)', num: true, fmt: (v) => fmt(v) },
        { key: 'gdpPc', label: 'PDB/kapita (Rp jt)', num: true, fmt: (v) => fmt(v) },
      ],
      DATA.provinces, { search: 'nama provinsi…', defaultSort: 'life', defaultDir: -1 })}`)}
  `;
  return {
    html,
    mount(root) {
      mountRange(root, 'life-chart', series('lifeExpectancy').map((p) => ({ ...p, label: Y(p), tip: `${fmt(p.value)} tahun`, short: fmt(p.value) })),
        (pts) => lineChart(pts.map((p) => ({ label: Y(p), value: p.value, tip: p.tip, short: p.short })), { label: 'Harapan hidup', fmtY: (v) => `${v.toFixed(1)}`, color: '#3d8b5f', showValues: true }));
      mountRange(root, 'imr-chart', series('infantMortality').map((p) => ({ ...p, label: Y(p), tip: `${fmt(p.value)} per 1.000`, short: fmt(p.value) })),
        (pts) => lineChart(pts.map((p) => ({ label: Y(p), value: p.value, tip: p.tip, short: p.short })), { label: 'Kematian bayi per 1.000 kelahiran hidup', fmtY: (v) => `${Math.round(v)}`, color: '#d95f4b', showValues: true }));
      root.querySelector('#stunt-chart').innerHTML = barChart(
        series('stunting').map((p) => ({ label: Y(p), value: p.value, tip: `${fmt(p.value)}%` })),
        { label: 'Stunting balita (%)', fmtY: (v) => `${Math.round(v)}%`, color: '#c47f0a', showValues: false });
      mountTable(root, 'health-table', [
        { key: 'name', label: 'Provinsi' },
        { key: 'life', label: 'Harapan hidup (thn)', num: true, fmt: (v) => fmt(v) },
        { key: 'literacy', label: 'Melek huruf (%)', num: true, fmt: (v) => fmt(v) },
        { key: 'gdpPc', label: 'PDB/kapita (Rp jt)', num: true, fmt: (v) => fmt(v) },
      ], DATA.provinces, { defaultSort: 'life', defaultDir: -1 });
    },
  };
}

// ================= BANDINGKAN PROVINSI =================
export function viewProvinsi() {
  const defaults = ['Jawa Barat', 'Jawa Timur', 'DKI Jakarta'];
  const indicators = [
    { key: 'pop', label: 'Penduduk (juta jiwa)', fmt: (v) => fmt(v), fmtY: (v) => `${Math.round(v)}` },
    { key: 'gdpPc', label: 'PDB per kapita (Rp juta)', fmt: (v) => fmt(v), fmtY: (v) => `${Math.round(v)}` },
    { key: 'unemp', label: 'Pengangguran (%)', fmt: (v) => fmt(v, 2), fmtY: (v) => `${v.toFixed(1)}%` },
    { key: 'literacy', label: 'Melek huruf (%)', fmt: (v) => fmt(v), fmtY: (v) => `${v.toFixed(0)}%` },
    { key: 'life', label: 'Harapan hidup (tahun)', fmt: (v) => fmt(v), fmtY: (v) => `${v.toFixed(0)}` },
  ];
  const html = `
  <h1>Bandingkan provinsi</h1>
  <p class="lede">Pilih 2 sampai 4 provinsi, lalu pilih indikatornya. Grafik dan tabel di bawah berubah mengikuti pilihan Anda.</p>
  <section class="panel">
    <h2>Pilih provinsi</h2>
    <div class="checks" id="prov-checks">
      ${DATA.provinces.map((p) => `<label class="check"><input type="checkbox" value="${p.name}" ${defaults.includes(p.name) ? 'checked' : ''}> ${p.name}</label>`).join('')}
    </div>
    <label class="select-label">Indikator:
      <select id="prov-indicator">
        ${indicators.map((ind, i) => `<option value="${ind.key}" ${i === 0 ? 'selected' : ''}>${ind.label}</option>`).join('')}
      </select>
    </label>
    <p class="hint" id="prov-hint"></p>
    <div class="chart" id="prov-chart"></div>
    <div id="prov-table-wrap"></div>
    ${SRC}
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
        return boxes.filter((b) => b.checked).map((b) => DATA.provinces.find((p) => p.name === b.value));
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
        hint.textContent = `${sel.length} provinsi dibandingkan — ${ind.label}, 2025.`;
        chartBox.innerHTML = groupedBars(
          sel.map((p) => p.name.replace('Jawa ', 'J. ').replace('Sumatera ', 'Sum. ').replace('Sulawesi ', 'Sul. ').replace('Kalimantan ', 'Kal. ')),
          [{ name: ind.label, values: sel.map((p) => p[ind.key]) }],
          { label: `Perbandingan provinsi: ${ind.label}`, fmtY: ind.fmtY },
        );
        tableWrap.innerHTML = `<table class="data"><thead><tr><th>Provinsi</th><th class="num">${ind.label}</th><th class="num">Penduduk (jt)</th><th class="num">Kepadatan</th></tr></thead>
          <tbody>${sel.map((p) => `<tr><td>${p.name}</td><td class="num">${ind.fmt(p[ind.key])}</td><td class="num">${fmt(p.pop)}</td><td class="num">${density(p).toLocaleString('id-ID')}</td></tr>`).join('')}</tbody></table>`;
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
  <p class="lede">DataNusa adalah situs peraga statistik nasional. Semua angka di situs ini adalah <strong>estimasi ilustratif</strong> — disusun agar besarannya masuk akal dan konsisten antar halaman, tetapi <strong>bukan data resmi</strong> dan tidak boleh dikutip sebagai data BPS atau pemerintah.</p>
  ${section('Metodologi', 'Setiap indikator disusun sebagai seri tahunan 2015–2025 dan nilai provinsi 2025 dari satu sumber data yang sama (app/data.js), sehingga angka yang sama selalu tampil sama di semua halaman. Grafik digambar langsung dari data itu dengan SVG, tanpa memuat apa pun dari internet.', `
    <ul class="bullets">
      <li><strong>Satuan:</strong> penduduk dalam juta jiwa, PDB dalam Rp triliun nominal, PDB per kapita dalam Rp juta, inflasi/pengangguran/kemiskinan/melek huruf dalam persen.</li>
      <li><strong>Kepadatan</strong> dihitung dari populasi dibagi luas wilayah provinsi.</li>
      <li><strong>Surplus perdagangan</strong> 2025 = ekspor US$ 264 miliar dikurangi impor US$ 235 miliar.</li>
      <li><strong>Pekerja informal</strong> = 100% dikurangi pangsa pekerja formal 40,2%.</li>
    </ul>`)}
  ${section('Unduh data (CSV)', 'Unduh angka-angka yang dipakai situs ini. Berkas dibuat langsung di peramban Anda dari data situs — tidak ada unduhan dari server.', `
    <p><button type="button" class="btn" id="dl-yearly">Unduh seri tahunan 2015–2025 (CSV)</button>
    <button type="button" class="btn" id="dl-prov">Unduh data provinsi 2025 (CSV)</button></p>
    <p class="hint" id="dl-status" role="status"></p>`)}
  ${section('Cara mengutip', 'Untuk keperluan belajar atau prototipe, kutip situs ini sebagai berikut.', `
    <blockquote>DataNusa — Portal Statistik Indonesia. Angka ilustratif (estimasi), 2015–2025. Diakses 2026. Bukan data resmi BPS.</blockquote>`)}
  ${section('Tentang DataNusa', 'DataNusa dibuat sebagai entri lomba situs statistik nasional: situs statis yang bekerja sepenuhnya dari berkasnya sendiri, tanpa pelacak dan tanpa koneksi internet.', `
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
        const keys = ['population', 'gdp', 'inflation', 'unemployment', 'poverty', 'literacy', 'lifeExpectancy', 'schooling', 'labourForce', 'infantMortality', 'stunting', 'bedsPer10k'];
        const head = ['tahun', ...keys].join(',');
        const lines = DATA.meta.years.map((y, i) => [y, ...keys.map((k) => DATA.yearly[k][i])].join(','));
        download('datanusa-seri-tahunan-2015-2025.csv', `${head}\n${lines.join('\n')}\n`);
      });
      root.querySelector('#dl-prov').addEventListener('click', () => {
        const head = 'provinsi,penduduk_juta,luas_km2,kepadatan_jiwa_per_km2,pdb_per_kapita_rp_juta,pengangguran_persen,melek_huruf_persen,harapan_hidup_tahun';
        const lines = DATA.provinces.map((p) => [p.name, p.pop, p.area, density(p), p.gdpPc, p.unemp, p.literacy, p.life].join(','));
        download('datanusa-provinsi-2025.csv', `${head}\n${lines.join('\n')}\n`);
      });
    },
  };
}

export { TIP };
