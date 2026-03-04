# @userlense/ui

React component library for Userlense — auth pages, dashboard, profile, settings, and theme system.

## Installation

```bash
pnpm add @userlense/ui @userlense/react @userlense/client
```

> Peer deps: `react ^18 || ^19`, `react-dom ^18 || ^19`

## Setup

### 1. Import styles

```tsx
// In your app entry (e.g. app/layout.tsx or main.tsx)
import "@userlense/ui/styles";          // required — CSS tokens + component styles
import "@userlense/ui/reset";           // optional — box-sizing reset + body + scrollbar
```

### 2. Load fonts (optional)

```tsx
import { loadUserlenseFonts } from "@userlense/ui";
loadUserlenseFonts(); // injects DM Sans + DM Mono via Google Fonts
```

### 3. Wrap with providers

```tsx
import { AuthProvider } from "@userlense/react";
import { ToastProvider, UserlenseTheme, AuthEventToastBridge } from "@userlense/ui";
import { createUserlenseClient } from "@userlense/client";

const client = createUserlenseClient({ baseUrl: "https://api.example.com" });

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <UserlenseTheme theme="light">
      <AuthProvider client={client}>
        <ToastProvider>
          <AuthEventToastBridge />
          {children}
        </ToastProvider>
      </AuthProvider>
    </UserlenseTheme>
  );
}
```

## Components

### Auth

```tsx
import { LoginPage, RegisterPage } from "@userlense/ui";

<LoginPage
  onSuccess={() => router.push("/dashboard")}
  onNavigateRegister={() => router.push("/register")}
  onForgotPassword={() => router.push("/forgot")}
  showSocial
  socialProviders={["google", "github"]}
  onSocialLogin={(provider) => signIn(provider)}
/>

<RegisterPage
  onSuccess={() => router.push("/dashboard")}
  onNavigateLogin={() => router.push("/login")}
  showNameFields
  termsUrl="/terms"
  privacyUrl="/privacy"
/>
```

### Dashboard

```tsx
import { DashboardLayout } from "@userlense/ui";
import type { StatItem, ActivityItem, TableColumn } from "@userlense/ui";

const columns: TableColumn[] = [
  { key: "user", header: "User" },
  { key: "action", header: "Action" },
  { key: "date", header: "Date" },
];

<DashboardLayout
  stats={stats}
  activity={activity}
  tableColumns={columns}
  tableRows={rows}
  usage={usage}
  onUnauthenticated={() => router.push("/login")}
  onNavigate={(target) => router.push(`/${target}`)}
/>
```

### Theme

```tsx
import { UserlenseTheme } from "@userlense/ui";

// Light / dark / system
<UserlenseTheme theme="system">
  <App />
</UserlenseTheme>

// Override individual tokens
<UserlenseTheme tokens={{ "--accent": "#6366f1", "--radius": "8px" }}>
  <App />
</UserlenseTheme>
```

### Shared primitives

```tsx
import { Button, Input, Badge, Alert, Modal, Avatar } from "@userlense/ui";
import { Toggle } from "@userlense/ui";
import { Icon } from "@userlense/ui";
```

## CSS Token Reference

All tokens are CSS custom properties on `:root`. Override them via `UserlenseTheme` or your own CSS:

| Token | Default (light) |
|---|---|
| `--bg` | `#fafaf9` |
| `--surface` | `#ffffff` |
| `--accent` | `#18181b` |
| `--text-primary` | `#1a1917` |
| `--text-secondary` | `#706f6b` |
| `--font` | `'DM Sans', sans-serif` |
| `--radius` | `10px` |

Dark mode tokens activate automatically when the nearest ancestor has `data-theme="dark"`.

## Build

```bash
pnpm build      # ESM + CJS + DTS + CSS → dist/
pnpm typecheck  # tsc --noEmit
pnpm test       # vitest run
```
