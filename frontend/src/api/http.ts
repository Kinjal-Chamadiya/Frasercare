import { ApiError } from "./errors";

export type RequestFn = <T>(path: string, init?: RequestInit) => Promise<T>;

let tokenProvider: () => Promise<string | null> = async () => null;

export function setAccessTokenProvider(provider: () => Promise<string | null>): void {
  tokenProvider = provider;
}

async function errorFromResponse(response: Response): Promise<ApiError> {
  try {
    const body = (await response.json()) as { title?: unknown; detail?: unknown; errors?: unknown };
    if (typeof body.detail === "string" && body.detail.trim()) return new ApiError(response.status, body.detail);
    if (typeof body.title === "string" && body.title.trim()) return new ApiError(response.status, body.title);
    if (body.errors && typeof body.errors === "object") {
      const messages = Object.values(body.errors)
        .flatMap((value) => (Array.isArray(value) ? value : []))
        .filter((value): value is string => typeof value === "string");
      if (messages.length > 0) return new ApiError(response.status, messages.join(" "));
    }
  } catch {
    return new ApiError(response.status, `The prescription API returned ${response.status}.`);
  }
  return new ApiError(response.status, `The prescription API returned ${response.status}.`);
}

export const apiRequest: RequestFn = async <T>(path: string, init?: RequestInit): Promise<T> => {
  const base = import.meta.env.VITE_API_BASE_URL?.trim().replace(/\/$/, "");
  if (!base) throw new ApiError(0, "The API base URL is not configured.");

  const headers = new Headers(init?.headers);
  headers.set("Accept", "application/json");
  if (init?.body !== undefined) headers.set("Content-Type", "application/json");

  const token = await tokenProvider();
  if (!token) {
    throw new ApiError(401, "Sign in with Microsoft Entra ID before using the prescription API.");
  }
  headers.set("Authorization", `Bearer ${token}`);

  let response: Response;
  try {
    response = await fetch(`${base}${path}`, { ...init, headers });
  } catch {
    throw new ApiError(0, "The prescription API could not be reached.");
  }

  if (!response.ok) throw await errorFromResponse(response);
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
};
