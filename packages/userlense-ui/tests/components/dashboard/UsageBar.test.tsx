import { describe, it, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { UsageBar } from "../../../src/components/dashboard/UsageBar";

afterEach(() => { cleanup(); });

describe("UsageBar", () => {
  it("label render edilir", () => {  // UB01
    render(<UsageBar label="Token Usage" used={100} limit={1000} percentage={10} />);
    expect(screen.getByText("Token Usage")).toBeDefined();
  });

  it("used / limit değerleri render edilir", () => {  // UB02
    const { container } = render(<UsageBar label="X" used="820K" limit="2M" percentage={41} />);
    const valueEl = container.querySelector(".plan-limit-value");
    expect(valueEl?.textContent).toContain("820K");
    expect(valueEl?.textContent).toContain("2M");
  });

  it("percentage 100'ü aştığında 100'e kırpılır", () => {  // UB03
    const { container } = render(
      <UsageBar label="X" used={150} limit={100} percentage={150} />,
    );
    const fill = container.querySelector(".usage-bar-fill") as HTMLElement;
    expect(fill.style.width).toBe("100%");
  });

  it("percentage doğrudan uygulanır", () => {  // UB04
    const { container } = render(
      <UsageBar label="X" used={75} limit={100} percentage={75} />,
    );
    const fill = container.querySelector(".usage-bar-fill") as HTMLElement;
    expect(fill.style.width).toBe("75%");
  });

  it("özel color uygulanır", () => {  // UB05
    const { container } = render(
      <UsageBar label="X" used={1} limit={10} percentage={10} color="#ff0000" />,
    );
    const fill = container.querySelector(".usage-bar-fill") as HTMLElement;
    expect(fill.style.background).toBe("rgb(255, 0, 0)");
  });
});
