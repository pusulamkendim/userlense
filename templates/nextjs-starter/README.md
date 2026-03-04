# Userlense — Next.js Starter

Full-stack auth starter template using the Userlense SDK. Includes login, register, dashboard, profile, and settings pages — wired up and ready to customise.

## Quick Start (5 minutes)

### 1. Install dependencies

```bash
pnpm install
```

### 2. Configure your API URL

```bash
cp .env.example .env.local
# Edit .env.local and set NEXT_PUBLIC_API_URL to your backend
```

### 3. Run the dev server

```bash
pnpm dev
# → http://localhost:3000
```

That's it. Visit `/login` to start.

---

## Project Structure

```
app/
├── (auth)/
│   ├── login/page.tsx       ← LoginPage component
│   └── register/page.tsx    ← RegisterPage component
├── (app)/
│   ├── dashboard/page.tsx   ← DashboardLayout with stats + table + activity
│   ├── profile/page.tsx     ← ProfileHeader + PlanCard + PermissionBadges
│   └── settings/page.tsx    ← SettingsView with config-driven sections
├── layout.tsx               ← Root layout wrapping with Providers
└── providers.tsx            ← AuthProvider + ToastProvider + UserlenseTheme
lib/
└── userlense.ts             ← createUserlenseClient setup
```

## Customisation Guide

### Change the theme

In [app/providers.tsx](app/providers.tsx):

```tsx
// Light (default) | dark | system (follows OS)
<UserlenseTheme theme="system">

// Override specific tokens
<UserlenseTheme theme="light" tokens={{ "--accent": "#6366f1", "--radius": "8px" }}>
```

### Add your logo

```tsx
import { UserlenseTheme } from "@userlense/ui";

<DashboardLayout
  logo={<img src="/logo.svg" alt="Logo" height={24} />}
  appName="Acme Corp"
/>
```

### Customise sidebar navigation

In [app/(app)/dashboard/page.tsx](app/(app)/dashboard/page.tsx):

```tsx
const sidebarItems: SidebarNavItem[] = [
  { id: "overview",  label: "Overview",  icon: <Icon.Home /> },
  { id: "users",     label: "Users",     icon: <Icon.User /> },
  { id: "analytics", label: "Analytics", icon: <Icon.BarChart /> },
  { id: "settings",  label: "Settings",  icon: <Icon.Settings />, badge: "New" },
];

<DashboardLayout sidebarItems={sidebarItems} ... />
```

### Replace demo data with real API data

```tsx
// Example: fetch stats from your API using SWR or React Query
import useSWR from "swr";

const fetcher = (url: string) => fetch(url).then(r => r.json());

export default function Dashboard() {
  const { data: stats } = useSWR<StatItem[]>("/api/stats", fetcher);
  const { data: activity } = useSWR<ActivityItem[]>("/api/activity", fetcher);

  return (
    <DashboardLayout
      stats={stats ?? []}
      activity={activity ?? []}
      ...
    />
  );
}
```

### Add social login

```tsx
// Wire up to your OAuth provider (e.g. NextAuth, Lucia, Auth.js)
<LoginPage
  onSocialLogin={(provider) => {
    // Redirect to OAuth handler route
    router.push(`/api/auth/${provider}`);
  }}
/>
```

### Protect routes with middleware

Create `middleware.ts` at the project root:

```ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const PUBLIC_PATHS = ["/login", "/register", "/forgot-password"];

export function middleware(req: NextRequest) {
  const token = req.cookies.get("auth_token");
  const isPublic = PUBLIC_PATHS.some((p) => req.nextUrl.pathname.startsWith(p));

  if (!token && !isPublic) {
    return NextResponse.redirect(new URL("/login", req.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next|favicon.ico|api).*)"],
};
```

---

## Component API Reference

### `<LoginPage>`

| Prop | Type | Default | Description |
|---|---|---|---|
| `onSuccess` | `() => void` | — | Called after successful login |
| `onNavigateRegister` | `() => void` | — | Called when "Sign up" link is clicked |
| `onForgotPassword` | `() => void` | — | Called when "Forgot password" is clicked |
| `onSocialLogin` | `(p: "google"\|"github") => void` | — | Social button handler |
| `showSocial` | `boolean` | `true` | Show/hide social login buttons |
| `socialProviders` | `("google"\|"github")[]` | both | Which providers to show |
| `logo` | `ReactNode` | Userlense mark | Custom logo slot |
| `title` | `string` | `"Welcome back"` | Page heading |
| `subtitle` | `string` | `"Sign in to your account"` | Page subheading |

### `<RegisterPage>`

| Prop | Type | Default | Description |
|---|---|---|---|
| `onSuccess` | `() => void` | — | Called after successful registration |
| `onNavigateLogin` | `() => void` | — | Called when "Sign in" link is clicked |
| `showNameFields` | `boolean` | `true` | Show first/last name inputs |
| `termsUrl` | `string` | — | Terms of Service URL |
| `privacyUrl` | `string` | — | Privacy Policy URL |

### `<DashboardLayout>`

| Prop | Type | Description |
|---|---|---|
| `sidebarItems` | `SidebarNavItem[]` | Nav items (default: Overview/Activity/Profile/Settings) |
| `stats` | `StatItem[]` | Stats cards data |
| `activity` | `ActivityItem[]` | Activity feed data |
| `tableColumns` | `TableColumn[]` | Table column definitions |
| `tableRows` | `Record<string, unknown>[]` | Table row data |
| `usage` | `UsageEntry[]` | Usage bar data in profile tab |
| `onUnauthenticated` | `() => void` | Called when user is not logged in |
| `onNavigate` | `(target: string) => void` | Navigation events |
| `logo` | `ReactNode` | Custom sidebar logo |
| `appName` | `string` | App name in sidebar (default: `"Userlense"`) |

### `<SettingsView>`

| Prop | Type | Description |
|---|---|---|
| `addToast` | `AddToastOptions => void` | From `useToast()` |
| `sections` | `SettingsSectionConfig[]` | Config-driven sections (replaces built-in UI) |
| `onChangePassword` | `() => void` | Password change handler |
| `onManageSessions` | `() => void` | Session management handler |

### `<UserlenseTheme>`

| Prop | Type | Default | Description |
|---|---|---|---|
| `theme` | `"light"\|"dark"\|"system"` | `"light"` | Color scheme |
| `tokens` | `Partial<Record<string, string>>` | — | CSS variable overrides |

---

## CSS Tokens

Import in your entry point:

```ts
import "@userlense/ui/styles";  // required — all component styles
import "@userlense/ui/reset";   // optional — box-sizing + body reset
```

Key tokens you can override via `UserlenseTheme`:

| Token | Light default | Dark default |
|---|---|---|
| `--bg` | `#fafaf9` | `#0f0e0d` |
| `--surface` | `#ffffff` | `#1a1917` |
| `--accent` | `#18181b` | `#f5f4f0` |
| `--text-primary` | `#1a1917` | `#f5f4f0` |
| `--font` | `'DM Sans', sans-serif` | same |
| `--radius` | `10px` | same |
