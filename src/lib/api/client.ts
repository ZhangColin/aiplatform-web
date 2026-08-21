import { ApiError, type FieldError } from "./api-error";

/** 后端统一信封（aiplatform-server ADR-0001）。实际字段以首个对接 issue 首跑 gen:api 实测为准。 */
export type ApiResponse<T> = {
  code?: string;
  message?: string;
  data: T;
  errors?: FieldError[];
  requestId?: string;
};

/** 分页响应，page 为 1 基。原样返回，不再拆 items。 */
export type PageResponse<T> = {
  items: T[];
  total: number;
  page: number;
  size: number;
};

type QueryValue = string | number | boolean;

type RequestOptions = {
  signal?: AbortSignal;
  /** URL query 参数，undefined / 空数组 的键会被丢弃。 */
  query?: Record<string, QueryValue | QueryValue[] | undefined>;
};

type MutateOptions = RequestOptions & {
  method: "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
};

/** 401 全局出口的并发去重：整页跳转期间可能并发触发多个 401。spec 0004 §3。 */
let redirecting = false;

function redirectToLogin() {
  if (redirecting) return;
  redirecting = true;
  const returnTo = encodeURIComponent(
    window.location.pathname + window.location.search,
  );
  // 有意整页跳而非 client router：会话过期需丢弃全部内存态。spec 0004 §3
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
  window.location.href = `/auth/login?returnTo=${returnTo}`;
}

function buildUrl(path: string, query: MutateOptions["query"]) {
  const url = new URL(`/api${path}`, window.location.origin);
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value === undefined) continue;
    for (const v of Array.isArray(value) ? value : [value]) {
      url.searchParams.append(key, String(v));
    }
  }
  return url;
}

async function request<T>(path: string, options: RequestOptions & { method: string; body?: unknown }): Promise<T> {
  const { method, body, signal, query } = options;
  const res = await fetch(buildUrl(path, query), {
    method,
    headers: body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal,
  });

  if (!res.ok) {
    const payload: ApiResponse<unknown> | null = await res.json().catch(() => null);
    if (res.status === 401) {
      // 一个出口、零分支：无 toast、无确认，整页跳 BFF 登录并带 returnTo 回跳。
      redirectToLogin();
    }
    throw new ApiError({
      status: res.status,
      code: payload?.code,
      message: payload?.message,
      errors: payload?.errors,
      requestId: payload?.requestId ?? res.headers.get("x-request-id") ?? undefined,
    });
  }

  if (res.status === 204) return undefined as T;
  const payload: unknown = await res.json();
  // 统一解包：信封 ApiResponse → data（分页端点的 data 即 PageResponse，原样返回）；
  // 无信封的裸 JSON 按原样返回。
  return payload !== null && typeof payload === "object" && "data" in payload
    ? (payload as ApiResponse<T>).data
    : (payload as T);
}

/** 唯一网络出口：一律相对路径 /api/*（next.config.ts rewrite → 后端，同源 cookie 自动携带）。 */
export const api = {
  get: <T>(path: string, options?: RequestOptions) =>
    request<T>(path, { ...options, method: "GET" }),
  post: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>(path, { ...options, method: "POST", body }),
  put: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>(path, { ...options, method: "PUT", body }),
  patch: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>(path, { ...options, method: "PATCH", body }),
  delete: <T>(path: string, options?: RequestOptions) =>
    request<T>(path, { ...options, method: "DELETE" }),
};
