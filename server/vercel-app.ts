/**
 * Bundled by `npm run vercel-build` into dist/app.mjs (one ESM file), so the ayah list
 * imported from ../src works on Vercel. api/index.js serves it.
 */
import { createApp } from './index.js';

export default createApp();
