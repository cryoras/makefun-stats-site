// DataNusa — animasi dengan anime.js v4.5.0 (MIT), di-vendor di
// app/vendor/anime.esm.min.js (bukan CDN: 0 request eksternal).
// Dipakai: stagger reveal kartu/panel, count-up angka KPI, transisi grafik
// saat grafik digambar ulang (rentang tahun / banding provinsi).
// Hanya transform/opacity. Menghormati prefers-reduced-motion.
// Modul dimuat dinamis: kalau anime gagal dimuat, situs tetap berjalan
// tanpa animasi (teks KPI sudah berisi nilai akhir di HTML).
let animePromise = null;

function loadAnime() {
  if (!animePromise) animePromise = import('./vendor/anime.esm.min.js').catch(() => null);
  return animePromise;
}

function reducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function fmtNum(v, d) {
  return v.toLocaleString('id-ID', { minimumFractionDigits: d, maximumFractionDigits: d });
}

// Animasi saat halaman (route) selesai dirender.
export async function animateView(root) {
  const a = await loadAnime();
  if (!a || reducedMotion()) return;
  const { animate, stagger } = a;
  animate(root.querySelectorAll('.kpi, .panel, .hero'), {
    opacity: [0, 1],
    y: [14, 0],
    duration: 550,
    delay: stagger(55),
    ease: 'outCubic',
  });
  animateCharts(root);
  root.querySelectorAll('[data-count]').forEach((el) => {
    const target = parseFloat(el.dataset.value);
    const dec = parseInt(el.dataset.decimals || '1', 10);
    const prefix = el.dataset.prefix || '';
    const suffix = el.dataset.suffix || '';
    if (!Number.isFinite(target)) return;
    const obj = { v: 0 };
    animate(obj, {
      v: target,
      duration: 900,
      ease: 'outQuad',
      onUpdate: () => {
        el.textContent = prefix + fmtNum(obj.v, dec) + suffix;
      },
    });
  });
}

// Transisi grafik (dipanggil juga saat grafik digambar ulang).
export async function animateCharts(scope) {
  const a = await loadAnime();
  if (!a || reducedMotion()) return;
  const svgs = scope.querySelectorAll ? scope.querySelectorAll('.chart svg') : [];
  if (svgs.length) {
    a.animate(svgs, {
      opacity: [0, 1],
      y: [8, 0],
      duration: 500,
      delay: a.stagger(70),
      ease: 'outCubic',
    });
  }
}
