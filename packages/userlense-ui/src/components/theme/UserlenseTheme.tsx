import { useEffect, useState } from "react";
import type { CSSProperties, ReactNode } from "react";

export interface UserlenseThemeProps {
  children: ReactNode;
  /** Override individual CSS tokens. Keys are CSS variable names (with or without leading `--`). */
  tokens?: Partial<Record<string, string>>;
  /** Color scheme. "system" follows the OS preference via prefers-color-scheme. Defaults to "light". */
  theme?: "light" | "dark" | "system";
}

function getSystemTheme(): "light" | "dark" {
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

/**
 * Wraps your app (or a subtree) with Userlense theme tokens.
 *
 * ```tsx
 * <UserlenseTheme theme="dark" tokens={{ "--accent": "#6366f1" }}>
 *   <App />
 * </UserlenseTheme>
 * ```
 */
export function UserlenseTheme({ children, theme = "light", tokens }: UserlenseThemeProps) {
  const [resolvedTheme, setResolvedTheme] = useState<"light" | "dark">(
    theme === "system" ? getSystemTheme() : theme,
  );

  useEffect(() => {
    if (theme !== "system") {
      setResolvedTheme(theme);
      return;
    }

    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    setResolvedTheme(mq.matches ? "dark" : "light");

    const handler = (e: MediaQueryListEvent) => {
      setResolvedTheme(e.matches ? "dark" : "light");
    };
    mq.addEventListener("change", handler);
    return () => {
      mq.removeEventListener("change", handler);
    };
  }, [theme]);

  const cssVars: Record<string, string> = {};
  if (tokens !== undefined) {
    for (const [key, value] of Object.entries(tokens)) {
      if (value !== undefined) {
        cssVars[key.startsWith("--") ? key : `--${key}`] = value;
      }
    }
  }

  return (
    <div data-theme={resolvedTheme} style={cssVars as CSSProperties}>
      {children}
    </div>
  );
}
