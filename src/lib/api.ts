import { getUserFacingNetworkMessage } from "@/lib/apiErrors";

const API_BASE = "https://api.freeapi.app";

export const API_DEFAULT_TIMEOUT_MS = 12_000;

type ApiOptions = RequestInit & {
  timeoutMs?: number;
  retries?: number;
};

const delay = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

const parseJsonBody = async (response: Response): Promise<unknown> => {
  const text = await response.text();
  if (!text.trim()) {
    return {};
  }
  try {
    return JSON.parse(text) as unknown;
  } catch {
    throw new Error("The server returned an unexpected response. Please try again.");
  }
};

export const request = async <T>(path: string, options: ApiOptions = {}): Promise<T> => {
  const { timeoutMs = API_DEFAULT_TIMEOUT_MS, retries = 1, ...requestOptions } = options;
  let attempt = 0;
  let latestError: unknown;

  while (attempt <= retries) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(`${API_BASE}${path}`, {
        ...requestOptions,
        signal: controller.signal,
        headers: {
          "Content-Type": "application/json",
          ...(requestOptions.headers ?? {})
        }
      });

      clearTimeout(timeout);
      const json = await parseJsonBody(response);
      const record = json && typeof json === "object" ? (json as Record<string, unknown>) : {};

      if (!response.ok) {
        const serverMsg =
          typeof record.message === "string"
            ? record.message
            : typeof record.error === "string"
              ? record.error
              : undefined;
        throw new Error(serverMsg?.trim() || "We could not complete this request. Please try again.");
      }

      return (record.data ?? json) as T;
    } catch (error) {
      clearTimeout(timeout);
      latestError = error;
      if (attempt === retries) {
        break;
      }
      await delay(500 * (attempt + 1));
    }
    attempt += 1;
  }

  throw latestError instanceof Error ? latestError : new Error(getUserFacingNetworkMessage(latestError));
};
