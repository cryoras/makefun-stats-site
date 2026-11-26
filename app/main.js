// DataNusa — router hash dan pemasangan tampilan.
// Rute: #/ (beranda), #/populasi, #/ekonomi, #/tenaga-kerja, #/pendidikan,
// #/kesehatan, #/provinsi, #/tentang. Tanpa jaringan; animasi memakai
// anime.js yang di-vendor di app/vendor/ (lihat anim.js).
import { animateView } from './anim.js';
import {
  viewHome,
  viewPopulasi,
  viewEkonomi,
  viewTenagaKerja,
  viewPendidikan,
  viewKesehatan,
  viewProvinsi,
  viewTentang,
} from './views.js';

const ROUTES = {
  '': viewHome,
  '/': viewHome,
  '/populasi': viewPopulasi,
  '/ekonomi': viewEkonomi,
  '/tenaga-kerja': viewTenagaKerja,
  '/pendidikan': viewPendidikan,
  '/kesehatan': viewKesehatan,
  '/provinsi': viewProvinsi,
  '/tentang': viewTentang,
};

const NAV = [
  ['#/', 'Beranda'],
  ['#/populasi', 'Penduduk'],
  ['#/ekonomi', 'Ekonomi'],
  ['#/tenaga-kerja', 'Tenaga Kerja'],
  ['#/pendidikan', 'Pendidikan'],
  ['#/kesehatan', 'Kesehatan'],
  ['#/provinsi', 'Provinsi'],
  ['#/tentang', 'Tentang Data'],
];

const app = document.getElementById('app');
const nav = document.getElementById('nav');

nav.innerHTML = NAV.map(([href, label]) => `<a href="${href}" data-route="${href}">${label}</a>`).join('');

function route() {
  const hash = window.location.hash || '#/';
  const path = hash.slice(1) || '/';
  const view = ROUTES[path] || viewHome;
  const { html, mount } = view();
  app.innerHTML = html;
  if (mount) mount(app);
  animateView(app);
  nav.querySelectorAll('a').forEach((a) => {
    a.classList.toggle('active', a.dataset.route === `#${path}`);
    if (path === '/' && a.dataset.route === '#/') a.classList.add('active');
  });
  document.title = `DataNusa — Statistik Indonesia${path === '/' ? '' : ' | ' + path.slice(1).replace(/-/g, ' ')}`;
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', route);
route();
