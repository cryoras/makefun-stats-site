// DataNusa — data statistik Indonesia (angka ilustrasi / estimasi).
// Semua angka adalah ESTIMASI ILUSTRATIF yang konsisten antar halaman,
// disusun menyerupai besaran publikasi BPS agar masuk akal, BUKAN angka resmi.
// Setiap tampilan di situs menautkan kembali ke angka-angka di file ini,
// sehingga nilai yang sama selalu tampil sama di semua halaman.

export const DATA = {
  meta: {
    country: 'Indonesia',
    years: [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025],
    note: 'Angka ilustrasi (estimasi). Bukan data resmi BPS.',
    source: 'Estimasi ilustratif berdasarkan besaran publikasi BPS',
  },

  // Seri tahunan nasional 2015-2025
  yearly: {
    population: [255.6, 258.7, 261.9, 265.0, 268.1, 271.1, 273.9, 276.7, 279.4, 281.6, 283.5], // juta jiwa
    gdp: [11541, 12407, 13588, 14839, 15834, 15434, 16976, 19588, 20892, 22139, 23250], // Rp triliun (nominal)
    inflation: [3.35, 3.02, 3.61, 3.13, 2.72, 1.68, 1.87, 5.51, 2.61, 1.57, 1.90], // % yoy
    unemployment: [6.18, 5.61, 5.50, 5.34, 5.28, 7.07, 6.49, 5.86, 5.32, 4.91, 4.85], // % angkatan kerja
    poverty: [11.22, 10.86, 10.64, 9.82, 9.22, 10.19, 10.14, 9.57, 9.36, 9.03, 8.90], // % penduduk
    literacy: [95.2, 95.4, 95.6, 95.8, 96.0, 96.2, 96.5, 96.8, 97.1, 97.5, 97.9], // % penduduk 15+
    lifeExpectancy: [71.1, 71.3, 71.5, 71.7, 71.9, 72.0, 72.2, 72.4, 72.6, 72.8, 73.0], // tahun
    schooling: [8.3, 8.4, 8.5, 8.6, 8.7, 8.8, 8.9, 9.1, 9.3, 9.5, 9.6], // rata-rata lama sekolah (tahun)
    labourForce: [122.4, 125.4, 128.1, 131.0, 133.6, 135.0, 139.9, 143.7, 146.6, 150.0, 153.0], // juta orang
    infantMortality: [21.5, 21.0, 20.4, 19.8, 19.2, 18.6, 18.0, 17.4, 16.8, 16.3, 15.8], // per 1.000 kelahiran hidup
    stunting: [37.2, 35.4, 33.8, 31.0, 27.7, 26.4, 24.4, 23.0, 21.6, 20.8, 19.8], // % balita
    bedsPer10k: [10.8, 11.1, 11.4, 11.8, 12.2, 12.6, 13.0, 13.4, 13.7, 14.0, 14.2], // tempat tidur RS per 10.000 penduduk
  },

  // Angka kunci 2025 (semua konsisten dengan seri di atas)
  key2025: {
    population: 283.5,
    gdp: 23250,
    gdpPerCapita: 82.0, // Rp juta
    unemployment: 4.85,
    lifeExpectancy: 73.0,
    literacy: 97.9,
    poverty: 8.9,
    inflation: 1.9,
    labourForce: 153.0,
    exports: 264, // US$ miliar
    imports: 235, // US$ miliar
    infantMortality: 15.8,
    stunting: 19.8,
    bedsPer10k: 14.2,
    schooling: 9.6,
  },

  // Pangsa PDB menurut lapangan usaha, 2025 (%)
  sectors: [
    { name: 'Industri pengolahan', share: 18.9 },
    { name: 'Perdagangan', share: 13.0 },
    { name: 'Pertanian, kehutanan & perikanan', share: 12.5 },
    { name: 'Konstruksi', share: 10.0 },
    { name: 'Pertambangan & penggalian', share: 9.5 },
    { name: 'Transportasi & pergudangan', share: 5.6 },
    { name: 'Informasi & komunikasi', share: 4.4 },
    { name: 'Jasa keuangan & asuransi', share: 4.2 },
    { name: 'Jasa lainnya', share: 21.9 },
  ],

  // Pekerja menurut lapangan usaha, 2025 (%)
  employment: [
    { name: 'Pertanian', share: 27.5 },
    { name: 'Perdagangan', share: 19.5 },
    { name: 'Industri pengolahan', share: 14.2 },
    { name: 'Jasa kemasyarakatan & lainnya', share: 21.0 },
    { name: 'Konstruksi', share: 8.0 },
    { name: 'Lainnya', share: 9.8 },
  ],
  formalShare: 40.2, // % pekerja formal; sisanya informal 59,8%

  // Struktur umur penduduk 2025 (%)
  ageGroups: [
    { group: '0–14', male: 12.4, female: 11.9 },
    { group: '15–24', male: 8.6, female: 8.2 },
    { group: '25–39', male: 12.5, female: 12.0 },
    { group: '40–54', male: 9.2, female: 9.0 },
    { group: '55–64', male: 4.5, female: 4.6 },
    { group: '65+', male: 3.2, female: 3.9 },
  ],

  // Angka partisipasi sekolah (APS) 2025 (%)
  education: [
    { level: 'SD / sederajat', aps: 99.2 },
    { level: 'SMP / sederajat', aps: 96.4 },
    { level: 'SMA / sederajat', aps: 82.1 },
    { level: 'Perguruan tinggi', aps: 34.8 },
  ],
  universityStudents: 9.8, // juta mahasiswa aktif 2025 (estimasi)

  // 12 provinsi: populasi (juta, 2025), luas (km2), PDB per kapita (Rp juta),
  // pengangguran (%), melek huruf (%), harapan hidup (tahun)
  provinces: [
    { name: 'Jawa Barat', pop: 49.9, area: 35378, gdpPc: 62.4, unemp: 7.20, literacy: 98.1, life: 73.2 },
    { name: 'Jawa Timur', pop: 41.8, area: 47803, gdpPc: 68.9, unemp: 4.40, literacy: 97.2, life: 73.8 },
    { name: 'Jawa Tengah', pop: 37.9, area: 32801, gdpPc: 55.1, unemp: 5.00, literacy: 97.0, life: 74.1 },
    { name: 'Sumatera Utara', pop: 15.6, area: 72981, gdpPc: 72.3, unemp: 5.90, literacy: 98.4, life: 72.5 },
    { name: 'Banten', pop: 12.4, area: 9663, gdpPc: 78.5, unemp: 7.40, literacy: 98.6, life: 72.9 },
    { name: 'DKI Jakarta', pop: 10.7, area: 664, gdpPc: 322.5, unemp: 6.20, literacy: 99.6, life: 75.2 },
    { name: 'Sulawesi Selatan', pop: 9.5, area: 46717, gdpPc: 69.7, unemp: 4.90, literacy: 96.8, life: 72.8 },
    { name: 'Lampung', pop: 9.4, area: 34624, gdpPc: 54.2, unemp: 4.40, literacy: 97.8, life: 73.0 },
    { name: 'Sumatera Selatan', pop: 9.0, area: 91592, gdpPc: 74.8, unemp: 4.60, literacy: 98.0, life: 72.1 },
    { name: 'Riau', pop: 6.9, area: 87024, gdpPc: 142.0, unemp: 4.30, literacy: 98.9, life: 73.5 },
    { name: 'Kalimantan Timur', pop: 3.9, area: 129066, gdpPc: 271.0, unemp: 5.20, literacy: 98.7, life: 74.0 },
    { name: 'Papua', pop: 1.1, area: 319036, gdpPc: 78.0, unemp: 4.00, literacy: 80.5, life: 66.4 },
  ],

  highlights: [
    { year: 2025, text: 'Penduduk Indonesia mencapai 283,5 juta jiwa, tumbuh 0,7% dari 2024.' },
    { year: 2025, text: 'PDB menembus Rp 23.250 triliun; PDB per kapita Rp 82,0 juta.' },
    { year: 2025, text: 'Tingkat pengangguran terbuka turun ke 4,85%, terendah dalam satu dekade.' },
    { year: 2025, text: 'Harapan hidup mencapai 73,0 tahun; angka kematian bayi 15,8 per 1.000 kelahiran.' },
    { year: 2025, text: 'Prevalensi stunting turun ke 19,8%, dari 37,2% pada 2015.' },
    { year: 2024, text: 'Inflasi 2024 tercatat 1,57%, terendah sejak 2015.' },
  ],
};

// Kepadatan penduduk (jiwa/km2) dihitung dari populasi dan luas.
export function density(p) {
  return Math.round((p.pop * 1e6) / p.area);
}

// Nilai seri tahunan untuk indikator tertentu.
export function series(key) {
  return DATA.meta.years.map((y, i) => ({ year: y, value: DATA.yearly[key][i] }));
}

export function fmt(n, digits = 1) {
  return n.toLocaleString('id-ID', { minimumFractionDigits: digits, maximumFractionDigits: digits });
}
