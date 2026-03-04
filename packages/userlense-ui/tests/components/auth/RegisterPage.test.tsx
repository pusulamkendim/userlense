import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, act, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { RegisterPage } from "../../../src/components/auth/RegisterPage";
import { makeMockClient, renderWithProviders, resetEventListeners } from "../../helpers";

beforeEach(() => { resetEventListeners(); });
afterEach(() => { cleanup(); });

describe("RegisterPage", () => {
  it("showNameFields=true olduğunda isim alanları görünür", () => {  // RP01
    renderWithProviders(<RegisterPage showNameFields />);
    expect(screen.getByPlaceholderText("John")).toBeDefined();
    expect(screen.getByPlaceholderText("Doe")).toBeDefined();
  });

  it("showNameFields=false olduğunda isim alanları görünmez", () => {  // RP02
    renderWithProviders(<RegisterPage showNameFields={false} />);
    expect(screen.queryByPlaceholderText("John")).toBeNull();
  });

  it("şifre eşleşmezse hata gösterilir", async () => {  // RP03
    renderWithProviders(<RegisterPage showNameFields={false} />);
    await userEvent.type(screen.getByPlaceholderText("you@company.com"), "a@b.com");
    await userEvent.type(screen.getByPlaceholderText("At least 8 characters"), "Password1!");
    await userEvent.type(screen.getByPlaceholderText("Re-enter your password"), "Different1!");
    await act(async () => {
      screen.getByRole("button", { name: "Create account" }).click();
    });
    expect(screen.getByText("Passwords do not match.")).toBeDefined();
  });

  it("şifre 8 karakterden kısaysa hata gösterilir", async () => {  // RP04
    renderWithProviders(<RegisterPage showNameFields={false} />);
    await userEvent.type(screen.getByPlaceholderText("you@company.com"), "a@b.com");
    await userEvent.type(screen.getByPlaceholderText("At least 8 characters"), "short");
    await userEvent.type(screen.getByPlaceholderText("Re-enter your password"), "short");
    await act(async () => {
      screen.getByRole("button", { name: "Create account" }).click();
    });
    expect(screen.getByText("Must be at least 8 characters.")).toBeDefined();
  });

  it("terms checkbox işaretlenmeden submit — hata gösterilir", async () => {  // RP05
    renderWithProviders(<RegisterPage showNameFields={false} />);
    await userEvent.type(screen.getByPlaceholderText("you@company.com"), "a@b.com");
    await userEvent.type(screen.getByPlaceholderText("At least 8 characters"), "Password1!");
    await userEvent.type(screen.getByPlaceholderText("Re-enter your password"), "Password1!");
    await act(async () => {
      screen.getByRole("button", { name: "Create account" }).click();
    });
    expect(screen.getByText("You must accept the terms.")).toBeDefined();
  });

  it("geçerli form submit — register doğru argümanlarla çağrılır", async () => {  // RP06
    const client = makeMockClient();
    renderWithProviders(<RegisterPage showNameFields={false} />, client);
    await userEvent.type(screen.getByPlaceholderText("you@company.com"), "new@example.com");
    await userEvent.type(screen.getByPlaceholderText("At least 8 characters"), "Password1!");
    await userEvent.type(screen.getByPlaceholderText("Re-enter your password"), "Password1!");
    await userEvent.click(screen.getByRole("checkbox"));
    await act(async () => {
      screen.getByRole("button", { name: "Create account" }).click();
    });
    expect(client.register).toHaveBeenCalledWith("new@example.com", "Password1!");
  });

  it("şifre girilince PasswordStrength gösterilir", async () => {  // RP07
    const { container } = renderWithProviders(<RegisterPage showNameFields={false} />);
    await userEvent.type(screen.getByPlaceholderText("At least 8 characters"), "Password1!");
    expect(container.querySelector(".strength-fill")).not.toBeNull();
  });

  it("şifreler eşleşince check ikonu görünür", async () => {  // RP08
    renderWithProviders(<RegisterPage showNameFields={false} />);
    await userEvent.type(screen.getByPlaceholderText("At least 8 characters"), "Password1!");
    await userEvent.type(screen.getByPlaceholderText("Re-enter your password"), "Password1!");
    // confirmMatch === true → Icon.Check render edilir (svg veya uygun element)
    const confirmWrap = screen.getByPlaceholderText("Re-enter your password").closest(".form-input-wrap");
    expect(confirmWrap).not.toBeNull();
    // Input success-input sınıfını alır
    expect(screen.getByPlaceholderText("Re-enter your password").className).toContain("success-input");
  });
});
