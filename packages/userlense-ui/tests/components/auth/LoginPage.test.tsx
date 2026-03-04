import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, act, waitFor, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { LoginPage } from "../../../src/components/auth/LoginPage";
import { makeMockClient, renderWithProviders, resetEventListeners } from "../../helpers";

beforeEach(() => { resetEventListeners(); });
afterEach(() => { cleanup(); });

describe("LoginPage", () => {
  it("email ve password input'ları render edilir", () => {  // LP01
    renderWithProviders(<LoginPage />);
    expect(screen.getByPlaceholderText("you@company.com")).toBeDefined();
    expect(screen.getByPlaceholderText("........")).toBeDefined();
  });

  it("Sign in butonu render edilir", () => {  // LP02
    renderWithProviders(<LoginPage />);
    expect(screen.getByRole("button", { name: "Sign in" })).toBeDefined();
  });

  it("boş submit — email hatası gösterilir", async () => {  // LP03
    renderWithProviders(<LoginPage />);
    await act(async () => {
      screen.getByRole("button", { name: "Sign in" }).click();
    });
    expect(screen.getByText("Email is required.")).toBeDefined();
  });

  it("geçersiz email formatı — format hatası gösterilir", async () => {  // LP04
    renderWithProviders(<LoginPage />);
    await userEvent.type(screen.getByPlaceholderText("you@company.com"), "notanemail");
    await act(async () => {
      screen.getByRole("button", { name: "Sign in" }).click();
    });
    expect(screen.getByText("Enter a valid email address.")).toBeDefined();
  });

  it("şifre boşken hata gösterilir", async () => {  // LP05
    renderWithProviders(<LoginPage />);
    await userEvent.type(screen.getByPlaceholderText("you@company.com"), "a@b.com");
    await act(async () => {
      screen.getByRole("button", { name: "Sign in" }).click();
    });
    expect(screen.getByText("Password is required.")).toBeDefined();
  });

  it("geçerli form submit — login doğru argümanlarla çağrılır", async () => {  // LP06
    const client = makeMockClient();
    renderWithProviders(<LoginPage />, client);
    await userEvent.type(screen.getByPlaceholderText("you@company.com"), "a@b.com");
    await userEvent.type(screen.getByPlaceholderText("........"), "secret123");
    await act(async () => {
      screen.getByRole("button", { name: "Sign in" }).click();
    });
    expect(client.login).toHaveBeenCalledWith("a@b.com", "secret123");
  });

  it("onNavigateRegister sağlandığında Sign up linki görünür ve çalışır", async () => {  // LP07
    const cb = vi.fn();
    renderWithProviders(<LoginPage onNavigateRegister={cb} />);
    screen.getByText("Sign up").click();
    expect(cb).toHaveBeenCalledTimes(1);
  });

  it("showSocial=false olunca sosyal butonlar görünmez", () => {  // LP08
    renderWithProviders(<LoginPage showSocial={false} />);
    expect(screen.queryByText("Continue with Google")).toBeNull();
    expect(screen.queryByText("Continue with GitHub")).toBeNull();
  });

  it("sosyal buton tıklanınca onSocialLogin çağrılır", async () => {  // LP09
    const cb = vi.fn();
    renderWithProviders(<LoginPage onSocialLogin={cb} />);
    await act(async () => {
      screen.getByText("Continue with Google").click();
    });
    expect(cb).toHaveBeenCalledWith("google");
  });

  it("özel title ve subtitle render edilir", () => {  // LP11
    renderWithProviders(<LoginPage title="Hello" subtitle="Welcome" />);
    expect(screen.getByText("Hello")).toBeDefined();
    expect(screen.getByText("Welcome")).toBeDefined();
  });
});
