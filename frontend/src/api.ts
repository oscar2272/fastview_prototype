export async function api<T>(path: string, method = "GET", payload?: object): Promise<T> {
  const csrf = document.cookie.split("; ").find(cookie => cookie.startsWith("csrftoken="))?.slice("csrftoken=".length);
  const headers: Record<string, string> = {};
  if (method !== "GET" && csrf) headers["X-CSRFToken"] = csrf;
  if (payload) headers["Content-Type"] = "application/json";

  const response = await fetch(path, {
    method,
    headers,
    body: payload ? JSON.stringify(payload) : undefined,
  });
  if (!response.ok) {
    const error = await response.json().catch(() => null);
    throw new Error(error?.error ?? error?.title?.[0] ?? "요청을 처리할 수 없어요. 다시 시도해 주세요.");
  }
  return await response.json() as T;
}
