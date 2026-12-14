/**
 * Single configurable API base URL setting.
 * Development uses Vite's same-origin /api proxy by default.
 * Override via VITE_API_BASE_URL in ui/.env when the backend is elsewhere.
 */
const rawBaseUrl =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim() ||
  (import.meta.env.DEV ? '/api' : 'http://localhost:8000');

export const API_BASE_URL = rawBaseUrl.replace(/\/+$/, '');

export const GENERATION_DEFAULTS = {
  temperature: 0.7,
  temperatureMin: 0,
  temperatureMax: 1.5,
  temperatureStep: 0.05,
  maxNewTokens: 160,
  maxNewTokensMin: 16,
  maxNewTokensMax: 512,
  maxNewTokensStep: 16,
} as const;
