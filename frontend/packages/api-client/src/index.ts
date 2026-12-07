import type {
  ApiProblem,
  AuditLogEntry,
  AuthUser,
  BookingStatus,
  BookingSummary,
  CreateBookingRequest,
  DashboardSummary,
  LoginResponse,
  MachineSummary,
  PageResponse,
  SiteSettings,
} from "@kushwaha/types";

export class ApiError extends Error {
  readonly status: number;
  readonly problem: ApiProblem | null;

  constructor(status: number, problem: ApiProblem | null, message?: string) {
    super(message ?? problem?.title ?? `Request failed with status ${status}`);
    this.name = "ApiError";
    this.status = status;
    this.problem = problem;
  }

  /** Field-level validation messages, if the server returned any. */
  get fieldErrors(): Record<string, string> {
    return this.problem?.errors ?? {};
  }
}

export interface ApiClientOptions {
  /** Empty string means same-origin (Next.js rewrite proxies /api/v1 to the API). */
  baseUrl?: string;
  /** Returns the current access token, or null when signed out. */
  getAccessToken?: () => string | null;
  /** Called once on 401; return a fresh access token or null to give up. */
  refreshAccessToken?: () => Promise<string | null>;
  fetchImpl?: typeof fetch;
}

export interface ListParams {
  page?: number;
  size?: number;
  sort?: string;
  q?: string;
}

function toQuery(params: Record<string, string | number | boolean | undefined | null>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue;
    search.set(key, String(value));
  }
  const qs = search.toString();
  return qs ? `?${qs}` : "";
}

export function createApiClient(options: ApiClientOptions = {}) {
  const baseUrl = (options.baseUrl ?? "").replace(/\/$/, "");
  const doFetch = options.fetchImpl ?? fetch;

  async function request<T>(
    path: string,
    init: RequestInit & { skipAuth?: boolean; retryOn401?: boolean } = {},
  ): Promise<T> {
    const { skipAuth, retryOn401 = true, headers, ...rest } = init;
    const finalHeaders = new Headers(headers);
    if (!finalHeaders.has("Accept")) finalHeaders.set("Accept", "application/json");
    if (rest.body && !finalHeaders.has("Content-Type")) {
      finalHeaders.set("Content-Type", "application/json");
    }
    const token = skipAuth ? null : options.getAccessToken?.() ?? null;
    if (token) finalHeaders.set("Authorization", `Bearer ${token}`);

    const response = await doFetch(`${baseUrl}${path}`, {
      ...rest,
      headers: finalHeaders,
      credentials: "include",
      cache: "no-store",
    });

    if (response.status === 401 && retryOn401 && !skipAuth && options.refreshAccessToken) {
      const renewed = await options.refreshAccessToken();
      if (renewed) return request<T>(path, { ...init, retryOn401: false });
    }

    if (!response.ok) {
      let problem: ApiProblem | null = null;
      try {
        problem = (await response.json()) as ApiProblem;
      } catch {
        problem = null;
      }
      throw new ApiError(response.status, problem);
    }

    if (response.status === 204) return undefined as T;
    const text = await response.text();
    return (text ? JSON.parse(text) : undefined) as T;
  }

  return {
    request,

    auth: {
      login: (email: string, password: string) =>
        request<LoginResponse>("/api/v1/auth/login", {
          method: "POST",
          body: JSON.stringify({ email, password }),
          skipAuth: true,
        }),
      refresh: () =>
        request<LoginResponse>("/api/v1/auth/refresh", {
          method: "POST",
          skipAuth: true,
          retryOn401: false,
        }),
      logout: () => request<void>("/api/v1/auth/logout", { method: "POST", skipAuth: true }),
      me: () => request<AuthUser>("/api/v1/auth/me"),
    },

    public: {
      site: () => request<SiteSettings>("/api/v1/public/site", { skipAuth: true }),
      machines: (params: ListParams = {}) =>
        request<PageResponse<MachineSummary>>(`/api/v1/public/machines${toQuery({ ...params })}`, {
          skipAuth: true,
        }),
      machine: (id: string) =>
        request<MachineSummary>(`/api/v1/public/machines/${id}`, { skipAuth: true }),
      createBooking: (payload: CreateBookingRequest) =>
        request<BookingSummary>("/api/v1/public/bookings", {
          method: "POST",
          body: JSON.stringify(payload),
          skipAuth: true,
        }),
    },

    admin: {
      summary: () => request<DashboardSummary>("/api/v1/admin/dashboard/summary"),
      bookings: (params: ListParams & { status?: BookingStatus } = {}) =>
        request<PageResponse<BookingSummary>>(`/api/v1/admin/bookings${toQuery({ ...params })}`),
      booking: (id: string) => request<BookingSummary>(`/api/v1/admin/bookings/${id}`),
      updateBookingStatus: (id: string, status: BookingStatus, note?: string) =>
        request<BookingSummary>(`/api/v1/admin/bookings/${id}/status`, {
          method: "PATCH",
          body: JSON.stringify({ status, note }),
        }),
      machines: (params: ListParams = {}) =>
        request<PageResponse<MachineSummary>>(`/api/v1/admin/machines${toQuery({ ...params })}`),
      users: (params: ListParams = {}) =>
        request<PageResponse<AuthUser>>(`/api/v1/admin/users${toQuery({ ...params })}`),
      auditLogs: (params: ListParams = {}) =>
        request<PageResponse<AuditLogEntry>>(`/api/v1/admin/audit-logs${toQuery({ ...params })}`),
    },
  };
}

export type ApiClient = ReturnType<typeof createApiClient>;
