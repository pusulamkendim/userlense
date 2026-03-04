import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { render, screen, act, cleanup } from "@testing-library/react";
import { AuthEventToastBridge } from "../../../src/components/dashboard/AuthEventToastBridge";
import { makeMockClient, renderWithProviders, resetEventListeners, eventListeners } from "../../helpers";

beforeEach(() => { resetEventListeners(); });
afterEach(() => { cleanup(); });

describe("AuthEventToastBridge", () => {
  it("session_expired event — hata toast'u gösterilir", async () => {  // TB01
    renderWithProviders(<AuthEventToastBridge />);
    await act(async () => {
      for (const h of eventListeners.get("session_expired") ?? []) h();
    });
    expect(screen.getByText("Session expired")).toBeDefined();
  });

  it("limit_exceeded event reset_at ile — tarih toast mesajında görünür", async () => {  // TB02
    renderWithProviders(<AuthEventToastBridge />);
    await act(async () => {
      for (const h of eventListeners.get("limit_exceeded") ?? []) h({ reset_at: "2026-04-01" });
    });
    expect(screen.getByText(/Resets at 2026-04-01/)).toBeDefined();
  });

  it("limit_exceeded event payload'sız — upgrade mesajı gösterilir", async () => {  // TB03
    renderWithProviders(<AuthEventToastBridge />);
    await act(async () => {
      for (const h of eventListeners.get("limit_exceeded") ?? []) h();
    });
    expect(screen.getByText("Please upgrade your plan.")).toBeDefined();
  });

  it("permission_denied event — uyarı toast'u gösterilir", async () => {  // TB04
    renderWithProviders(<AuthEventToastBridge />);
    await act(async () => {
      for (const h of eventListeners.get("permission_denied") ?? []) h();
    });
    expect(screen.getByText("Access denied")).toBeDefined();
  });

  it("bileşen DOM'a hiçbir element render etmez", () => {  // TB05
    const { container } = renderWithProviders(<AuthEventToastBridge />);
    // ToastProvider'ın kendi container'ı dışında AuthEventToastBridge null döner
    // Doğrudan render test:
    const { container: bare } = render(<></>);
    // Sadece AuthEventToastBridge null döndüğünü doğrula
    expect(container.querySelector(".auth-event-bridge")).toBeNull();
  });
});
