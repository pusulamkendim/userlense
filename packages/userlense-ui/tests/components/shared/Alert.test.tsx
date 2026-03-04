import { describe, it, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";

afterEach(() => { cleanup(); });
import { Alert } from "../../../src/components/shared/Alert";

describe("Alert", () => {
  it("title render edilir", () => {  // A01
    render(<Alert type="error" title="Something went wrong" />);
    expect(screen.getByText("Something went wrong")).toBeDefined();
  });

  it("description sağlandığında render edilir", () => {  // A02
    render(<Alert type="error" title="Error" description="Details here" />);
    expect(screen.getByText("Details here")).toBeDefined();
  });

  it("description sağlanmadığında render edilmez", () => {  // A03
    render(<Alert type="error" title="Error" />);
    expect(screen.queryByText("Details here")).toBeNull();
  });

  it("error type için alert-error sınıfı uygulanır", () => {  // A04
    const { container } = render(<Alert type="error" title="X" />);
    expect(container.firstElementChild?.className).toContain("alert-error");
  });

  it("success type için alert-success sınıfı uygulanır", () => {  // A05
    const { container } = render(<Alert type="success" title="X" />);
    expect(container.firstElementChild?.className).toContain("alert-success");
  });

  it("children render edilir", () => {  // A06
    render(<Alert type="info" title="Info"><span data-testid="child">content</span></Alert>);
    expect(screen.getByTestId("child")).toBeDefined();
  });
});
