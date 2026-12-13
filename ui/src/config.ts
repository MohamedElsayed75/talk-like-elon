/**
 * Single configurable API base URL setting.
 * Override via VITE_API_BASE_URL in ui/.env (defaults to local FastAPI server).
 */
const rawBaseUrl =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim() ||
  'http://localhost:8000';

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
