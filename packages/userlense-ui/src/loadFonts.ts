const FONTS_URL =
  "https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,300&family=DM+Mono:wght@400;500&display=swap";

/**
 * Injects the Userlense default fonts (DM Sans + DM Mono) via Google Fonts.
 * Safe to call multiple times — idempotent.
 * No-op in SSR environments.
 */
export function loadUserlenseFonts(): void {
  if (typeof document === "undefined") return;
  const id = "userlense-fonts";
  if (document.getElementById(id) !== null) return;
  const link = document.createElement("link");
  link.id = id;
  link.rel = "stylesheet";
  link.href = FONTS_URL;
  document.head.appendChild(link);
}
