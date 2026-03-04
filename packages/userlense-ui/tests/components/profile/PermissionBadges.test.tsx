import { describe, it, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";

afterEach(() => { cleanup(); });
import { PermissionBadges } from "../../../src/components/profile/PermissionBadges";

describe("PermissionBadges", () => {
  it("her permission bir badge olarak render edilir", () => {  // PB01
    const { container } = render(
      <PermissionBadges permissions={["read", "write"]} />,
    );
    const badges = container.querySelectorAll(".badge-neutral");
    expect(badges.length).toBe(2);
  });

  it("varsayılan başlık 'Active Permissions'tir", () => {  // PB02
    render(<PermissionBadges permissions={[]} />);
    expect(screen.getByText("Active Permissions")).toBeDefined();
  });

  it("özel title prop'u render edilir", () => {  // PB03
    render(<PermissionBadges permissions={[]} title="My Perms" />);
    expect(screen.getByText("My Perms")).toBeDefined();
  });

  it("boş permissions listesinde badge render edilmez", () => {  // PB04
    const { container } = render(<PermissionBadges permissions={[]} />);
    expect(container.querySelectorAll(".badge-neutral").length).toBe(0);
  });

  it("her permission badge monospace font style ile render edilir", () => {  // PB05
    const { container } = render(
      <PermissionBadges permissions={["analysis:create"]} />,
    );
    const badge = container.querySelector(".badge-neutral") as HTMLElement;
    expect(badge.style.fontFamily).toContain("var(--font-mono)");
  });
});
