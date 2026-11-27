// HomeLedger — a household budget site, handed in by this program.
//
// The site itself is plain static files in app/ (index.html, one stylesheet
// and ES modules, no build step, nothing fetched from the network), made to
// run in desktop Chrome and on a phone. This program copies app/ and
// screenshots/ from beside this file into /output and writes
// /output/dossier.json with the kit's vendored make.fun library, exactly as
// the kit's starter does. vendor/makefun-frontend.ts is the kit's copy and
// must stay byte for byte as shipped: the scorer rebuilds the dossier with
// its own copy and compares the two.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Runs on Node 22, standard library only; nothing is installed.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

// Resolve everything from this file's own directory, never from the
// process working directory: the grader may run main.ts from anywhere.
const here = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
if (!existsSync(join(here, 'app'))) {
  throw new Error('HomeLedger: app/ is missing beside main.ts — nothing to hand in.');
}
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The caps mirror the gate's own limits (see kit RULES.txt): at most 4
// screenshots of 256 KiB each, app/ at most 993 files and directories and
// 16 MiB, and the dossier text at most 160 KiB.
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
