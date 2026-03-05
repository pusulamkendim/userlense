import {
  NetworkError,
  AuthError,
  PermissionError,
  LimitError,
  SessionExpiredError,
} from "../core/types";
import type { EventEmitter } from "../core/event-emitter";

export interface RequestOptions {
  method: string;
  path: string;
  body?: unknown;
  skipAuth?: boolean;
}

export class HttpWrapper {
  readonly baseUrl: string;

  constructor(
    baseUrl: string,
    private readonly getToken: () => string | null,
    private readonly ensureToken: () => Promise<void>,
    private readonly emitter: EventEmitter,
  ) {
    this.baseUrl = baseUrl;
  }

  async request<T>(options: RequestOptions): Promise<T> {
    return this.doRequest<T>(options, false);
  }

  private async doRequest<T>(options: RequestOptions, isRetry: boolean): Promise<T> {
    if (options.skipAuth !== true) {
      await this.ensureToken();
    }

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };

    if (options.skipAuth !== true) {
      const token = this.getToken();
      if (token !== null) {
        headers["Authorization"] = `Bearer ${token}`;
      }
    }

    const init: RequestInit = { method: options.method, headers };
    if (options.body !== undefined) {
      init.body = JSON.stringify(options.body);
    }

    const response = await fetch(`${this.baseUrl}${options.path}`, init);

    if (response.status === 401 && options.skipAuth !== true) {
      if (isRetry) {
        this.emitter.emit("session_expired");
        throw new SessionExpiredError("Session expired");
      }
      await this.ensureToken();
      return this.doRequest<T>(options, true);
    }

    if (response.status === 403) {
      const raw: unknown = await response.json().catch(() => null);
      const errorData: Record<string, unknown> =
        typeof raw === "object" && raw !== null ? (raw as Record<string, unknown>) : {};
      const message =
        typeof errorData["message"] === "string" ? errorData["message"] : "Permission denied";
      this.emitter.emit("permission_denied", { path: options.path, method: options.method });
      throw new PermissionError(message, errorData);
    }

    if (response.status === 429) {
      const raw: unknown = await response.json().catch(() => null);
      const errorData: Record<string, unknown> =
        typeof raw === "object" && raw !== null ? (raw as Record<string, unknown>) : {};
      const errObj =
        typeof errorData["error"] === "object" && errorData["error"] !== null
          ? (errorData["error"] as Record<string, unknown>)
          : {};
      const details =
        typeof errObj["details"] === "object" && errObj["details"] !== null
          ? (errObj["details"] as Record<string, unknown>)
          : {};
      const resetAt = typeof details["reset_at"] === "string" ? details["reset_at"] : undefined;
      const message =
        typeof errObj["message"] === "string" ? errObj["message"] : "Rate limit exceeded";
      if (resetAt !== undefined) {
        this.emitter.emit("limit_exceeded", { reset_at: resetAt });
      } else {
        this.emitter.emit("limit_exceeded");
      }
      throw new LimitError(message, resetAt, errorData);
    }

    if (!response.ok) {
      const raw: unknown = await response.json().catch(() => null);
      const errorData: Record<string, unknown> =
        typeof raw === "object" && raw !== null ? (raw as Record<string, unknown>) : {};
      // Support both our envelope format { error: { message } } and FastAPI's { detail }
      const errObj =
        typeof errorData["error"] === "object" && errorData["error"] !== null
          ? (errorData["error"] as Record<string, unknown>)
          : {};
      const message =
        typeof errObj["message"] === "string"
          ? errObj["message"]
          : typeof errorData["message"] === "string"
          ? errorData["message"]
          : typeof errorData["detail"] === "string"
          ? errorData["detail"]
          : `HTTP ${response.status}`;
      const code =
        typeof errObj["code"] === "string" ? errObj["code"] : undefined;
      if (code !== undefined) {
        throw new AuthError(message, code, errorData);
      }
      throw new NetworkError(message, errorData);
    }

    if (response.status === 204) {
      return undefined as T;
    }

    const raw: unknown = await response.json();

    if (typeof raw === "object" && raw !== null && "success" in raw) {
      const envelope = raw as {
        success: boolean;
        data?: unknown;
        error?: { code: string; message: string; details?: Record<string, unknown> };
      };
      if (envelope.success === true) {
        return envelope.data as T;
      }
      const err = envelope.error;
      throw new AuthError(
        err?.message ?? "Unknown error",
        err?.code ?? "UNKNOWN_ERROR",
        err?.details,
      );
    }

    return raw as T;
  }
}
