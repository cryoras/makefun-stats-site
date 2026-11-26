// DataNusa — entri "best national statistics site" untuk make.fun.
// Program ini menyerahkan situsnya: menyalin app/ (situs statis DataNusa,
// portal statistik Indonesia) dan screenshots/ dari repositori ini ke
// /output, lalu menulis /output/dossier.json — ringkasan yang dibaca juri
// (screenshot, berkas first load beserta ukurannya, dan sumber situs) —
// dengan pustaka make.fun yang divendor di vendor/makefun-frontend.ts.
// Pustaka itu dibiarkan apa adanya: scorer mengharuskan dossier.json sama
// persis byte demi byte dengan yang ditulis salinan pustaka miliknya.
//
// Berjalan di Node 22, hanya pustaka standar; tidak ada jaringan.
// Di luar container grader, MAKEFUN_OUTPUT_DIR menggantikan /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// Batas scorer (reference/gate.json): hanya text_max_bytes yang membentuk
// byte dossier; sisanya menolak entri yang scorer akan tolak (lebih dari 4
// screenshot atau satu di atas 256 KiB; lebih dari 993 berkas dan direktori
// di app/ atau 16 MiB berkas app/ — app/ dihitung berdampingan dengan batas
// 1000 entri /output itu sendiri, bersama screenshots/ dan dossier.json).
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, app_max_files: 993, app_max_bytes: 16777216 }),
);
