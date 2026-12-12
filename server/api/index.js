// Vercel entry: every request (/health, /api/assistant) goes to the bundled Express app.
// Keys come from the Vercel project's Environment Variables, never from the repo.
export { default } from '../dist/app.mjs';
