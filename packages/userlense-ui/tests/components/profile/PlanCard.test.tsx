import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";

afterEach(() => { cleanup(); });
import { PlanCard } from "../../../src/components/profile/PlanCard";
import type { UsageEntry, SubscriptionInfo } from "../../../src/components/profile/PlanCard";

describe("PlanCard", () => {
  it("planName render edilir", () => {  // PC01
    render(<PlanCard planName="pro" />);
    expect(screen.getByText("pro")).toBeDefined();
  });

  it("onBillingPortalClick sağlandığında Billing Portal butonu görünür ve çalışır", () => {  // PC02
    const cb = vi.fn();
    render(<PlanCard planName="pro" onBillingPortalClick={cb} />);
    const btn = screen.getByRole("button", { name: "Billing Portal" });
    btn.click();
    expect(cb).toHaveBeenCalledTimes(1);
  });

  it("onBillingPortalClick sağlanmadığında Billing Portal butonu görünmez", () => {  // PC03
    render(<PlanCard planName="free" />);
    expect(screen.queryByRole("button", { name: "Billing Portal" })).toBeNull();
  });

  it("onUpgradeClick sağlandığında Upgrade Plan butonu görünür ve çalışır", () => {  // PC04
    const cb = vi.fn();
    render(<PlanCard planName="free" onUpgradeClick={cb} />);
    const btn = screen.getByRole("button", { name: "Upgrade Plan" });
    btn.click();
    expect(cb).toHaveBeenCalledTimes(1);
  });

  it("her usage entry için UsageBar render edilir", () => {  // PC05
    const usage: UsageEntry[] = [
      { label: "Tokens", used: 100, limit: 1000, percentage: 10 },
      { label: "Videos", used: 2, limit: 10, percentage: 20 },
    ];
    render(<PlanCard planName="pro" usage={usage} />);
    expect(screen.getByText("Tokens")).toBeDefined();
    expect(screen.getByText("Videos")).toBeDefined();
  });

  it("subscription bilgisi sağlandığında nextBilling render edilir", () => {  // PC06
    const sub: SubscriptionInfo = {
      status: "active",
      nextBilling: "Apr 1, 2026",
      amount: "$29/mo",
    };
    render(<PlanCard planName="pro" subscription={sub} />);
    expect(screen.getByText("Apr 1, 2026")).toBeDefined();
  });

  it("headerExtra içeriği render edilir", () => {  // PC07
    render(
      <PlanCard
        planName="pro"
        headerExtra={<span data-testid="extra">custom-content</span>}
      />,
    );
    expect(screen.getByTestId("extra")).toBeDefined();
  });
});
