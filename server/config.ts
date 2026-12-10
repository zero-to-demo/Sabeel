/** All settings come from environment variables. Secrets never leave the server. */
const num = (v: string | undefined, d: number) => (v && Number.isFinite(Number(v)) ? Number(v) : d);

export const config = {
  port: num(process.env.PORT, 8787),
  geminiKey: process.env.GEMINI_API_KEY ?? '',
  geminiModel: process.env.GEMINI_MODEL || 'gemini-flash-lite-latest',
  qafUrl: process.env.QAF_API_URL || 'https://api.qaf.ai/v1',
  qafKey: process.env.QAF_API_KEY ?? '',
  allowedOrigins: (process.env.ALLOWED_ORIGINS ?? '').split(',').map((s) => s.trim()).filter(Boolean),
  limits: {
    perIpPerHour: num(process.env.LIMIT_PER_IP_PER_HOUR, 10),
    perIpPerDay: num(process.env.LIMIT_PER_IP_PER_DAY, 30),
    globalPerDay: num(process.env.LIMIT_GLOBAL_PER_DAY, 200),
    qafPerWeek: num(process.env.LIMIT_QAF_PER_WEEK, 2000),
  },
};
