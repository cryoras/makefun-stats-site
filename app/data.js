// DataNusa v2 — data statistik Indonesia, SEMUA ANGKA NYATA dan terverifikasi.
// Setiap angka di bawah ini dikutip dari publikasi BPS (Badan Pusat Statistik),
// Kementerian Kesehatan (SSGI/SKI/Riskesdas), atau Bank Dunia (WDI).
// Diakses/diperiksa 27 November 2026. Daftar sumber lengkap ada di SOURCES
// dan di halaman "Tentang Data" (#/tentang). Angka yang tidak bisa
// diverifikasi dari sumber kredibel TIDAK dimasukkan ke situs ini —
// karena itu beberapa seri dimulai 2019/2020 dan beberapa indikator
// (mis. kematian bayi, tempat tidur RS, piramida umur) tidak ditampilkan.
//
// Konvensi: seri tahunan berbentuk [{year, value}] agar tahun yang tidak
// terverifikasi bisa dilewati tanpa mengarang nilai. Nilai turunan
// (pertumbuhan provinsi, surplus perdagangan, pekerja informal) dihitung
// dari angka terverifikasi dan diberi label "dihitung" di halaman Tentang.

export const DATA = {
  meta: {
    country: 'Indonesia',
    accessed: '27 November 2026',
    note: 'Semua angka nyata dari BPS, Kementerian Kesehatan, dan Bank Dunia. Lihat Tentang Data untuk sumber tiap angka.',
  },

  // ---- Penduduk pertengahan tahun (juta jiwa), BPS ----
  // 2020: Sensus Penduduk 2020 (270,20 jt). 2022–2024: tabel BPS
  // "Jumlah Penduduk Pertengahan Tahun". 2025: 284,44 jt (BPS, proyeksi
  // penduduk 2020–2050; dikutip UNdata). 2021 tidak dimasukkan: nilai
  // 2021 tidak terverifikasi dari sumber yang diperiksa.
  population: [
    { year: 2020, value: 270.2 },
    { year: 2022, value: 275.77 },
    { year: 2023, value: 278.7 },
    { year: 2024, value: 281.6 },
    { year: 2025, value: 284.44 },
  ],

  // ---- PDB nominal (Rp triliun, harga berlaku), BPS ----
  // 2019–2024. 2024: Rp 22.138,96 triliun (BPS, rilis 5 Feb 2025).
  gdpNominal: [
    { year: 2019, value: 15833 },
    { year: 2020, value: 15443 },
    { year: 2021, value: 16977 },
    { year: 2022, value: 19588 },
    { year: 2023, value: 20892 },
    { year: 2024, value: 22139 },
  ],

  // ---- Pertumbuhan ekonomi (% yoy), BPS ----
  gdpGrowth: [
    { year: 2019, value: 5.02 },
    { year: 2020, value: -2.07 },
    { year: 2021, value: 3.7 },
    { year: 2022, value: 5.31 },
    { year: 2023, value: 5.05 },
    { year: 2024, value: 5.03 },
    { year: 2025, value: 5.11 },
  ],

  // ---- Inflasi Desember, year-on-year (%), BPS ----
  inflationDec: [
    { year: 2019, value: 2.72 },
    { year: 2020, value: 1.68 },
    { year: 2021, value: 1.87 },
    { year: 2022, value: 5.51 },
    { year: 2023, value: 2.61 },
    { year: 2024, value: 1.57 },
    { year: 2025, value: 2.92 },
  ],

  // ---- Tingkat pengangguran terbuka, Agustus (%), BPS (Sakernas) ----
  unemploymentAug: [
    { year: 2019, value: 5.28 },
    { year: 2020, value: 7.07 },
    { year: 2021, value: 6.49 },
    { year: 2022, value: 5.86 },
    { year: 2023, value: 5.32 },
    { year: 2024, value: 4.91 },
    { year: 2025, value: 4.85 },
  ],

  // ---- Kemiskinan, Maret (%), BPS ----
  // Maret 2025: 8,47% = 23,85 juta jiwa; garis kemiskinan Rp 609.160/kapita/bulan.
  povertyMar: [
    { year: 2019, value: 9.41 },
    { year: 2020, value: 9.78 },
    { year: 2021, value: 10.14 },
    { year: 2022, value: 9.54 },
    { year: 2023, value: 9.36 },
    { year: 2024, value: 9.03 },
    { year: 2025, value: 8.47 },
  ],
  povertyMar2025: { rate: 8.47, people: 23.85, line: 609160 },
  povertySep2025: { rate: 8.25, people: 23.36 },

  // ---- IPM dan komponennya, BPS (rilis IPM, Berita Resmi Statistik) ----
  // IPM 2024: 75,02 (naik 0,63 poin dari 74,39 pada 2023). IPM 2025: 75,90.
  hdi: [
    { year: 2020, value: 72.81 },
    { year: 2021, value: 73.16 },
    { year: 2022, value: 73.77 },
    { year: 2023, value: 74.39 },
    { year: 2024, value: 75.02 },
    { year: 2025, value: 75.9 },
  ],
  lifeExpectancy: [
    { year: 2020, value: 73.37 },
    { year: 2021, value: 73.46 },
    { year: 2022, value: 73.7 },
    { year: 2023, value: 73.93 },
    { year: 2024, value: 74.15 },
    { year: 2025, value: 74.47 },
  ],
  meanSchooling: [
    { year: 2020, value: 8.48 },
    { year: 2021, value: 8.54 },
    { year: 2022, value: 8.69 },
    { year: 2023, value: 8.77 },
    { year: 2024, value: 8.85 },
    { year: 2025, value: 9.07 },
  ],
  expectedSchooling: [
    { year: 2020, value: 12.98 },
    { year: 2021, value: 13.08 },
    { year: 2022, value: 13.1 },
    { year: 2023, value: 13.15 },
    { year: 2024, value: 13.21 },
    { year: 2025, value: 13.3 },
  ],

  // ---- Stunting balita (%), Kementerian Kesehatan ----
  // 2013 & 2018: Riskesdas; 2019: SSGI; 2021–2022: SSGI; 2023: SKI;
  // 2024: SSGI (19,8%). Tahun tanpa survei nasional tidak ada nilainya —
  // grafik memakai batang per tahun survei, bukan garis kontinu.
  stunting: [
    { year: 2013, value: 37.2 },
    { year: 2018, value: 30.8 },
    { year: 2019, value: 27.7 },
    { year: 2021, value: 24.4 },
    { year: 2022, value: 21.6 },
    { year: 2023, value: 21.5 },
    { year: 2024, value: 19.8 },
  ],

  // ---- Tenaga kerja, Februari 2025, BPS (Sakernas, BRS 5 Mei 2025) ----
  labourFeb2025: {
    labourForce: 153.05, // juta orang
    unemployed: 7.28, // juta orang
    tpt: 4.76, // %
    lfpr: 70.6, // % TPAK
    formal: 40.6, // % pekerja formal
    informal: 59.4, // % pekerja informal
    agriculture: 28.54, // % pekerja di pertanian, kehutanan & perikanan
    trade: 19.26, // % pekerja di perdagangan
  },

  // ---- Perdagangan barang 2024 (US$ miliar), Bank Dunia WDI / BPS ----
  // Ekspor fob US$ 264,7 m; impor cif US$ 233,7 m; surplus US$ 31,0 m (dihitung).
  trade2024: { exports: 264.7, imports: 233.7, surplus: 31.0 },

  // ---- PDB per kapita 2024, BPS ----
  gdpPc2024: { idr: 78.62, usd: 4960.33 },

  // ---- Melek huruf 15+ (%), BPS ----
  // Satu titik terverifikasi: 2023 = 96,3%. Tidak dibuat seri tahunan.
  literacy2023: 96.3,

  // ---- TPT provinsi 2024 (%), BPS ----
  // Hanya tiga provinsi yang nilainya terverifikasi dari sumber yang
  // diperiksa. Tabel lengkap 38 provinsi: BPS, "Tingkat Pengangguran
  // Terbuka Menurut Provinsi".
  provinceTPT2024: [
    { name: 'Jawa Barat', tpt: 6.75 },
    { name: 'Banten', tpt: 6.68 },
    { name: 'Sumatera Utara', tpt: 5.6 },
  ],

  // ---- Penduduk provinsi 2023–2024 (juta jiwa), BPS ----
  // 29 dari 38 provinsi. Sembilan provinsi (Sulawesi Barat, Maluku,
  // Maluku Utara, Papua, Papua Barat, Papua Barat Daya, Papua Selatan,
  // Papua Tengah, Papua Pegunungan) tidak tercantum karena nilai 2024-nya
  // tidak terverifikasi dari sumber yang diperiksa. Pertumbuhan dihitung
  // dari kedua angka ini.
  provinces: [
    { name: 'Jawa Barat', pop2023: 49.86, pop2024: 50.35 },
    { name: 'Jawa Timur', pop2023: 41.53, pop2024: 41.81 },
    { name: 'Jawa Tengah', pop2023: 37.54, pop2024: 37.89 },
    { name: 'Sumatera Utara', pop2023: 15.39, pop2024: 15.59 },
    { name: 'Banten', pop2023: 12.31, pop2024: 12.43 },
    { name: 'DKI Jakarta', pop2023: 10.67, pop2024: 10.68 },
    { name: 'Sulawesi Selatan', pop2023: 9.36, pop2024: 9.46 },
    { name: 'Lampung', pop2023: 9.31, pop2024: 9.42 },
    { name: 'Sumatera Selatan', pop2023: 8.74, pop2024: 8.84 },
    { name: 'Riau', pop2023: 6.64, pop2024: 6.73 },
    { name: 'Sumatera Barat', pop2023: 5.76, pop2024: 5.84 },
    { name: 'Kalimantan Barat', pop2023: 5.62, pop2024: 5.7 },
    { name: 'Nusa Tenggara Timur', pop2023: 5.57, pop2024: 5.66 },
    { name: 'Nusa Tenggara Barat', pop2023: 5.56, pop2024: 5.65 },
    { name: 'Aceh', pop2023: 5.48, pop2024: 5.55 },
    { name: 'Bali', pop2023: 4.4, pop2024: 4.43 },
    { name: 'Kalimantan Selatan', pop2023: 4.22, pop2024: 4.27 },
    { name: 'Kalimantan Timur', pop2023: 3.91, pop2024: 4.05 },
    { name: 'DI Yogyakarta', pop2023: 3.74, pop2024: 3.76 },
    { name: 'Jambi', pop2023: 3.68, pop2024: 3.72 },
    { name: 'Sulawesi Tengah', pop2023: 3.09, pop2024: 3.12 },
    { name: 'Kalimantan Tengah', pop2023: 2.77, pop2024: 2.81 },
    { name: 'Sulawesi Tenggara', pop2023: 2.75, pop2024: 2.79 },
    { name: 'Sulawesi Utara', pop2023: 2.68, pop2024: 2.7 },
    { name: 'Kepulauan Riau', pop2023: 2.15, pop2024: 2.18 },
    { name: 'Bengkulu', pop2023: 2.09, pop2024: 2.11 },
    { name: 'Kepulauan Bangka Belitung', pop2023: 1.51, pop2024: 1.53 },
    { name: 'Gorontalo', pop2023: 1.21, pop2024: 1.23 },
    { name: 'Kalimantan Utara', pop2023: 0.73, pop2024: 0.74 },
  ],

  highlights: [
    { year: 2025, text: 'Penduduk pertengahan 2025 mencapai 284,44 juta jiwa (BPS, proyeksi penduduk 2020–2050).' },
    { year: 2025, text: 'Ekonomi tumbuh 5,11% pada 2025, setelah 5,03% pada 2024 (BPS).' },
    { year: 2025, text: 'Kemiskinan Maret 2025 turun ke 8,47% — 23,85 juta jiwa — terendah dalam dua dekade (BPS).' },
    { year: 2025, text: 'IPM naik ke 75,90 pada 2025; harapan hidup 74,47 tahun dan rata-rata lama sekolah 9,07 tahun (BPS).' },
    { year: 2024, text: 'PDB nominal Rp 22.139 triliun; PDB per kapita Rp 78,62 juta atau US$ 4.960,33 (BPS).' },
    { year: 2024, text: 'Stunting balita turun ke 19,8% — pertama kali di bawah 20% (SSGI 2024, Kemenkes).' },
    { year: 2024, text: 'Ekspor barang US$ 264,7 miliar, impor US$ 233,7 miliar; surplus US$ 31,0 miliar (Bank Dunia WDI / BPS).' },
  ],

  // ---- Daftar sumber (ditampilkan di halaman Tentang Data) ----
  sources: [
    { topic: 'Penduduk nasional', detail: 'Jumlah penduduk pertengahan tahun 2022–2024; Sensus Penduduk 2020 (270,20 jt); proyeksi 2025 (284,44 jt).', publisher: 'BPS — tabel "Jumlah Penduduk Pertengahan Tahun" & proyeksi penduduk 2020–2050' },
    { topic: 'PDB nominal & PDB per kapita', detail: 'PDB 2019–2024 (2024: Rp 22.138,96 triliun); PDB per kapita 2024 Rp 78,62 jt / US$ 4.960,33.', publisher: 'BPS, rilis 5 Februari 2025 (via ANTARA)' },
    { topic: 'Pertumbuhan ekonomi', detail: '2019–2025: 5,02%; −2,07%; 3,70%; 5,31%; 5,05%; 5,03%; 5,11%.', publisher: 'BPS' },
    { topic: 'Inflasi', detail: 'Inflasi Desember year-on-year 2019–2025 (2024: 1,57%; 2025: 2,92%).', publisher: 'BPS (via Jakarta Globe & Bank Indonesia)' },
    { topic: 'Pengangguran', detail: 'TPT Agustus 2019–2025 (Agustus 2025: 4,85%); Februari 2025: 4,76%, angkatan kerja 153,05 jt.', publisher: 'BPS — Sakernas, BRS No. 44/05/Th. XXVIII, 5 Mei 2025' },
    { topic: 'Kemiskinan', detail: 'Maret 2019–2025 (Maret 2025: 8,47%, 23,85 jt jiwa; garis kemiskinan Rp 609.160/kapita/bulan); September 2025: 8,25%.', publisher: 'BPS, rilis 25 Juli 2025 (via ANTARA)' },
    { topic: 'IPM, harapan hidup, lama sekolah', detail: 'IPM 2020–2025 (2024: 75,02; 2025: 75,90); harapan hidup, harapan lama sekolah, rata-rata lama sekolah per tahun.', publisher: 'BPS — Berita Resmi Statistik IPM 2024 No. 85/11/Th. XXVII, 15 Nov 2024; rilis IPM 2025' },
    { topic: 'Stunting', detail: '2013: 37,2%; 2018: 30,8%; 2019: 27,7%; 2021: 24,4%; 2022: 21,6%; 2023: 21,5%; 2024: 19,8%.', publisher: 'Kementerian Kesehatan — Riskesdas, SSGI, SKI 2023, SSGI 2024' },
    { topic: 'Perdagangan barang', detail: '2024: ekspor US$ 264,7 miliar; impor US$ 233,7 miliar (barang, US$ berjalan).', publisher: 'Bank Dunia, World Development Indicators (WDI)' },
    { topic: 'Melek huruf', detail: '2023: 96,3% penduduk usia 15+ melek huruf (satu titik terverifikasi; tanpa seri tahunan).', publisher: 'BPS — "Persentase Penduduk Buta Huruf, 2021–2023"' },
    { topic: 'Penduduk provinsi', detail: '29 provinsi, 2023–2024 (pertengahan tahun).', publisher: 'BPS (dikutip Jurnal TRANSFORMASI Vol. 21 No. 1, 2025, Tabel 2)' },
    { topic: 'Pengangguran provinsi', detail: '2024: Jawa Barat 6,75%; Banten 6,68%; Sumatera Utara 5,60% (tiga provinsi terverifikasi).', publisher: 'BPS (dikutip jurnal-jurnal 2024–2026)' },
  ],
};

// Pertumbuhan penduduk provinsi 2023→2024 (%, dihitung dari angka BPS).
export function provGrowth(p) {
  return ((p.pop2024 - p.pop2023) / p.pop2023) * 100;
}

export function fmt(n, digits = 1) {
  return n.toLocaleString('id-ID', { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

// Nilai terakhir dari sebuah seri [{year, value}].
export function last(points) {
  return points[points.length - 1];
}
