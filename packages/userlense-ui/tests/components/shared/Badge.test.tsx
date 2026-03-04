import { describe, it, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";

afterEach(() => { cleanup(); });
import { Badge } from "../../../src/components/shared/Badge";

describe("Badge", () => {
  it("children render edilir", () => {  // BD01
    render(<Badge>pro</Badge>);
    expect(screen.getByText("pro")).toBeDefined();
  });

  it("varsayılan variant badge-neutral'dır", () => {  // BD02
    render(<Badge>x</Badge>);
    expect(screen.getByText("x").className).toContain("badge-neutral");
  });

  it("success variant sınıfı uygulanır", () => {  // BD03
    render(<Badge variant="success">x</Badge>);
    expect(screen.getByText("x").className).toContain("badge-success");
  });

  it("ek className eklenir", () => {  // BD04
    render(<Badge className="my-extra">x</Badge>);
    expect(screen.getByText("x").className).toContain("my-extra");
  });
});
