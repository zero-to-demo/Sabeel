// Builds .hf-space/, the folder you push to a Hugging Face Space.
// Run from the repo root:  node scripts/prepareHuggingFace.mjs
// It copies only what the Ask server needs. It never copies server/.env or node_modules.
import { cpSync, existsSync, mkdirSync, rmSync } from 'node:fs';

const out = '.hf-space';
if (existsSync(out)) rmSync(out, { recursive: true, force: true });
mkdirSync(`${out}/src/data`, { recursive: true });
mkdirSync(`${out}/src/types`, { recursive: true });

cpSync('deploy/huggingface/Dockerfile', `${out}/Dockerfile`);
cpSync('deploy/huggingface/README.md', `${out}/README.md`);
cpSync('server', `${out}/server`, {
  recursive: true,
  filter: (src) => !/(^|[\\/])(node_modules|\.env)([\\/]|$)/.test(src) || /\.env\.example$/.test(src),
});
cpSync('src/types/content.ts', `${out}/src/types/content.ts`);
cpSync('src/data/ayahs.ts', `${out}/src/data/ayahs.ts`);

console.log(`Ready: ${out}/  (no keys inside). Push this folder to your Space.`);
