import { describe, it, expect, vi } from "vitest";
import { EventEmitter } from "../src/core/event-emitter";

describe("EventEmitter", () => {
  it("on() ile eklenen listener emit() ile tetiklenir", () => {
    const emitter = new EventEmitter();
    const handler = vi.fn();
    emitter.on("login", handler);
    emitter.emit("login");
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it("emit() payload'ı handler'a doğru iletir", () => {
    const emitter = new EventEmitter();
    const handler = vi.fn();
    const payload = { reason: "test-reason" };
    emitter.on("token_refreshed", handler);
    emitter.emit("token_refreshed", payload);
    expect(handler).toHaveBeenCalledWith(payload);
  });

  it("off() ile kaldırılan listener bir daha tetiklenmez", () => {
    const emitter = new EventEmitter();
    const handler = vi.fn();
    emitter.on("login", handler);
    emitter.off("login", handler);
    emitter.emit("login");
    expect(handler).not.toHaveBeenCalled();
  });

  it("Aynı event'e eklenen birden fazla listener hepsi tetiklenir", () => {
    const emitter = new EventEmitter();
    const handler1 = vi.fn();
    const handler2 = vi.fn();
    emitter.on("login", handler1);
    emitter.on("login", handler2);
    emitter.emit("login");
    expect(handler1).toHaveBeenCalledTimes(1);
    expect(handler2).toHaveBeenCalledTimes(1);
  });

  it("Farklı event'e eklenen listener tetiklenmez", () => {
    const emitter = new EventEmitter();
    const handler = vi.fn();
    emitter.on("logout", handler);
    emitter.emit("login");
    expect(handler).not.toHaveBeenCalled();
  });

  it("removeAllListeners() tüm event'lerdeki listener'ları temizler", () => {
    const emitter = new EventEmitter();
    const loginHandler = vi.fn();
    const logoutHandler = vi.fn();
    emitter.on("login", loginHandler);
    emitter.on("logout", logoutHandler);
    emitter.removeAllListeners();
    emitter.emit("login");
    emitter.emit("logout");
    expect(loginHandler).not.toHaveBeenCalled();
    expect(logoutHandler).not.toHaveBeenCalled();
  });

  it("removeAllListeners('login') sadece login listener'larını temizler, diğerleri çalışmaya devam eder", () => {
    const emitter = new EventEmitter();
    const loginHandler = vi.fn();
    const logoutHandler = vi.fn();
    emitter.on("login", loginHandler);
    emitter.on("logout", logoutHandler);
    emitter.removeAllListeners("login");
    emitter.emit("login");
    emitter.emit("logout");
    expect(loginHandler).not.toHaveBeenCalled();
    expect(logoutHandler).toHaveBeenCalledTimes(1);
  });

  it("Bir handler hata fırlatırsa sonraki handler yine de çalışır", () => {
    const emitter = new EventEmitter();
    const throwingHandler = vi.fn().mockImplementation(() => {
      throw new Error("handler error");
    });
    const nextHandler = vi.fn();
    emitter.on("login", throwingHandler);
    emitter.on("login", nextHandler);
    emitter.emit("login");
    expect(throwingHandler).toHaveBeenCalledTimes(1);
    expect(nextHandler).toHaveBeenCalledTimes(1);
  });

  it("Hiç listener yokken emit() çağrısı hata fırlatmaz", () => {
    const emitter = new EventEmitter();
    expect(() => emitter.emit("session_expired")).not.toThrow();
  });

  // Set davranışı: aynı handler referansı Set'e yalnızca bir kez eklenir.
  // Bu nedenle, aynı handler iki kez on() ile eklense bile emit() onu 1 kez çağırır.
  it("Aynı handler iki kez on() ile eklenmişse Set davranışı gereği yalnızca 1 kez çağrılır", () => {
    const emitter = new EventEmitter();
    const handler = vi.fn();
    emitter.on("login", handler);
    emitter.on("login", handler);
    emitter.emit("login");
    expect(handler).toHaveBeenCalledTimes(1);
  });
});
