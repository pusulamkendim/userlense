import { describe, it, expect, afterEach } from "vitest";
import { render, cleanup } from "@testing-library/react";

afterEach(() => { cleanup(); });
import { PasswordStrength, getPasswordStrength } from "../../../src/components/auth/PasswordStrength";

describe("getPasswordStrength", () => {
  it("kısa ve basit şifre Very weak döner", () => {  // PS02
    expect(getPasswordStrength("abc").label).toBe("Very weak");
  });

  it("8 karakter küçük harf + rakam Weak döner", () => {  // PS03
    // length>=8(+1), digit(+1) = 2
    expect(getPasswordStrength("abcdefgh1").label).toBe("Weak");
  });

  it("8 karakter karışık harf + rakam Fair döner", () => {  // PS04
    // length>=8(+1), upper(+1), digit(+1) = 3
    expect(getPasswordStrength("Abcdef12").label).toBe("Fair");
  });

  it("uzun karışık özel karakter Very strong döner", () => {  // PS05
    // length>=8(+1), length>=12(+1), upper(+1), digit(+1), special(+1) = 5
    expect(getPasswordStrength("Abcdefghij1!").label).toBe("Very strong");
  });

  it("skor 4 için genişlik 80% olur", () => {  // PS06
    // length>=8(+1), upper(+1), digit(+1), special(+1) = 4
    expect(getPasswordStrength("Abcdef1!").width).toBe("80%");
  });
});

describe("PasswordStrength bileşeni", () => {
  it("boş şifrede null render edilir", () => {  // PS01
    const { container } = render(<PasswordStrength password="" />);
    expect(container.firstChild).toBeNull();
  });

  it("şifre girilince strength-fill görünür", () => {  // PS07
    const { container } = render(<PasswordStrength password="Abcdef1!" />);
    expect(container.querySelector(".strength-fill")).not.toBeNull();
  });
});
