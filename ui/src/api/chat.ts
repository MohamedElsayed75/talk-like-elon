import { API_BASE_URL } from '../config';

export interface ChatRequest {
  question: string;
  temperature: number;
  max_new_tokens: number;
  seed?: number;
}

export interface ChatResponse {
  answer: string;
  latency_ms: number;
}

export class ChatApiError extends Error {
  readonly status?: number;
  readonly isNetworkError: boolean;

  constructor(message: string, options?: { status?: number; isNetworkError?: boolean }) {
    super(message);
    this.name = 'ChatApiError';
    this.status = options?.status;
    this.isNetworkError = options?.isNetworkError ?? false;
  }
}

interface FastApiValidationItem {
  loc?: Array<string | number>;
  msg?: string;
}

function extractErrorMessage(body: unknown, status: number): string {
  if (body && typeof body === 'object') {
    const detail = (body as { detail?: unknown }).detail;
    if (typeof detail === 'string' && detail.trim()) {
      return detail.trim();
    }
    if (Array.isArray(detail) && detail.length > 0) {
      const messages = detail
        .map((item) => {
          const entry = item as FastApiValidationItem;
          const field = Array.isArray(entry.loc) ? entry.loc.slice(1).join('.') : '';
          return field && entry.msg ? `${field}: ${entry.msg}` : entry.msg;
        })
        .filter((msg): msg is string => Boolean(msg));
      if (messages.length > 0) {
        return messages.join('; ');
      }
    }
    const message = (body as { message?: unknown }).message;
    if (typeof message === 'string' && message.trim()) {
      return message.trim();
    }
  }
  return `The server returned HTTP ${status}.`;
}

export async function postChat(
  payload: ChatRequest,
  signal?: AbortSignal,
): Promise<ChatResponse> {
  const endpoint = `${API_BASE_URL}/chat`;

  let response: Response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
      signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    throw new ChatApiError(
      `Unable to reach the backend at ${API_BASE_URL}. Confirm the FastAPI server is running, CORS is enabled for this origin, and VITE_API_BASE_URL is configured correctly.`,
      { isNetworkError: true },
    );
  }

  let data: unknown = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    try {
      data = await response.json();
    } catch {
      data = null;
    }
  } else {
    const text = await response.text().catch(() => '');
    if (text.trim()) {
      data = { detail: text.trim() };
    }
  }

  if (!response.ok) {
    throw new ChatApiError(extractErrorMessage(data, response.status), {
      status: response.status,
    });
  }

  if (
    !data ||
    typeof data !== 'object' ||
    typeof (data as { answer?: unknown }).answer !== 'string'
  ) {
    throw new ChatApiError(
      'Received an unexpected response format from /chat (expected JSON with "answer" and "latency_ms").',
      { status: response.status },
    );
  }

  const rawLatency = (data as { latency_ms?: unknown }).latency_ms;
  const latencyMs =
    typeof rawLatency === 'number' && Number.isFinite(rawLatency) ? rawLatency : 0;

  return {
    answer: (data as { answer: string }).answer,
    latency_ms: latencyMs,
  };
}
