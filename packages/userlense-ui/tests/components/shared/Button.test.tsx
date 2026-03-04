import { describe, it, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { Button } from "../../../src/components/shared/Button";

afterEach(() => { cleanup(); });

describe("Button", () => {
  it("children render edilir", () => {  // B01
    render(<Button>Click me</Button>);
    expect(screen.getByRole("button").textContent).toContain("Click me");
  });

  it("varsayılan olarak btn-primary sınıfı uygulanır", () => {  // B02
    render(<Button>X</Button>);
    expect(screen.getByRole("button").className).toContain("btn-primary");
  });

  it("belirtilen variant sınıfı uygulanır", () => {  // B03
    render(<Button variant="danger">X</Button>);
    expect(screen.getByRole("button").className).toContain("btn-danger");
  });

  it("loading=true olduğunda button disabled olur", () => {  // B04
    render(<Button loading>X</Button>);
    expect(screen.getByRole("button").hasAttribute("disabled")).toBe(true);
  });

  it("loading=true olduğunda spinner render edilir", () => {  // B05
    const { container } = render(<Button loading>X</Button>);
    expect(container.querySelector(".spinner")).not.toBeNull();
  });

  it("fullWidth btn-full sınıfını ekler", () => {  // B06
    render(<Button fullWidth>X</Button>);
    expect(screen.getByRole("button").className).toContain("btn-full");
  });

  it("className içinde boş string segment olmaz", () => {  // B07
    render(<Button>X</Button>);
    const cls = screen.getByRole("button").className;
    expect(cls).not.toContain("  ");
    expect(cls.trim()).toBe(cls);
  });

  it("disabled prop aktarılır", () => {  // B08
    render(<Button disabled>X</Button>);
    expect(screen.getByRole("button").hasAttribute("disabled")).toBe(true);
  });
});
