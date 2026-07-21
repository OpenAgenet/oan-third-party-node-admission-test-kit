// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

export type HttpEvidence = {
  url: string;
  method: string;
  status?: number;
  ok: boolean;
  durationMs: number;
  error?: string;
  responsePreview?: string;
};

export async function getWithEvidence(url: string, timeoutMs: number): Promise<HttpEvidence> {
  const started = Date.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { method: "GET", signal: controller.signal });
    const text = await response.text();
    return {
      url,
      method: "GET",
      status: response.status,
      ok: response.ok,
      durationMs: Date.now() - started,
      responsePreview: text.slice(0, 2000),
    };
  } catch (error) {
    return {
      url,
      method: "GET",
      ok: false,
      durationMs: Date.now() - started,
      error: error instanceof Error ? error.message : String(error),
    };
  } finally {
    clearTimeout(timer);
  }
}

