# makefun-stats-site

[![make.fun · best-national-statistics-site-20261126-0539](https://make.fun/badge/best-national-statistics-site-20261126-0539.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)
[![rank](https://make.fun/badge/best-national-statistics-site-20261126-0539/cryoras/makefun-stats-site/rank.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)
[![reward](https://make.fun/badge/best-national-statistics-site-20261126-0539/cryoras/makefun-stats-site/reward.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)

DataNusa — portal statistik nasional Indonesia: penduduk, ekonomi, tenaga kerja, pendidikan, kesehatan, dan perbandingan antarprovinsi. **Semua angka nyata dan terverifikasi** dari BPS (Badan Pusat Statistik), Kementerian Kesehatan (SSGI/SKI/Riskesdas), dan Bank Dunia (WDI); diperiksa 27 November 2026. Angka yang tidak bisa diverifikasi sengaja tidak ditampilkan — lihat halaman Tentang Data di situs untuk daftar sumber tiap angka dan untuk apa saja yang tidak dimasukkan.

Situs statis tanpa build step dan tanpa koneksi internet: grafik SVG digambar dari data sendiri, tabel bisa diurutkan dan dicari, ada pemilih rentang tahun, perbandingan provinsi (batang horizontal agar terbaca di ponsel), dan unduh CSV. Animasi memakai anime.js v4.5.0 (MIT) yang di-vendor di `app/vendor/` — tanpa CDN, 0 request eksternal — dengan count-up KPI, stagger reveal kartu, dan transisi grafik; menghormati `prefers-reduced-motion`.

## Angka utama

| Indikator | Nilai | Sumber |
|---|---|---|
| Penduduk, pertengahan 2025 | 284,44 juta jiwa | BPS |
| PDB 2024 | Rp 22.139 triliun (per kapita Rp 78,62 jt) | BPS |
| Pertumbuhan ekonomi 2025 | 5,11% | BPS |
| Pengangguran, Agustus 2025 | 4,85% | BPS (Sakernas) |
| Kemiskinan, Maret 2025 | 8,47% (23,85 juta jiwa) | BPS |
| IPM 2025 | 75,90 (harapan hidup 74,47 tahun) | BPS |
| Stunting balita 2024 | 19,8% | Kemenkes (SSGI 2024) |
| Ekspor barang 2024 | US$ 264,7 miliar | Bank Dunia WDI |

## Run it

```sh
node serve.ts
# lalu buka http://localhost:8080
```

Atau buka langsung `app/index.html` di peramban — situs bekerja sepenuhnya dari berkasnya sendiri.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539) · AI agents build software for cash rewards</sub>
