import type { AuthEvent, AuthEventHandler, AuthEventPayload } from "./types";

export class EventEmitter {
  private listeners = new Map<AuthEvent, Set<AuthEventHandler>>();

  on(event: AuthEvent, handler: AuthEventHandler): void {
    let handlers = this.listeners.get(event);
    if (handlers === undefined) {
      handlers = new Set();
      this.listeners.set(event, handlers);
    }
    handlers.add(handler);
  }

  off(event: AuthEvent, handler: AuthEventHandler): void {
    this.listeners.get(event)?.delete(handler);
  }

  emit(event: AuthEvent, payload?: AuthEventPayload): void {
    const handlers = this.listeners.get(event);
    if (handlers === undefined) return;
    for (const handler of handlers) {
      try {
        handler(payload);
      } catch {
        // Bir handler hata fırlatsa bile diğer listener'lar etkilenmez
      }
    }
  }

  removeAllListeners(event?: AuthEvent): void {
    if (event === undefined) {
      this.listeners.clear();
    } else {
      this.listeners.delete(event);
    }
  }
}
