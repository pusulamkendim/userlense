# @userlense/react

`@userlense/client` için React binding'leri. Context, hook'lar ve permission kontrolü içerir.

---

## Kurulum

```bash
pnpm add @userlense/react @userlense/client
```

**Peer bağımlılıklar:** React 18+

---

## AuthProvider Kurulumu

Uygulamanızın kök bileşenine `AuthProvider` ekleyin:

```tsx
import { createUserlenseClient } from "@userlense/client";
import { AuthProvider } from "@userlense/react";

const client = createUserlenseClient({
  baseUrl: "https://api.example.com",
});

export default function App() {
  return (
    <AuthProvider client={client}>
      <Router />
    </AuthProvider>
  );
}
```

`AuthProvider` mount sırasında `client.getUser()` çağırır. Bu çağrı başarısız olursa (token yok veya hatalı) `isAuthenticated: false` state'e geçilir — hata fırlatılmaz.

---

## useAuth Örneği

```tsx
import { useAuth } from "@userlense/react";

export function LoginPage() {
  const { login, isLoading, error } = useAuth();

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const email = (form.elements.namedItem("email") as HTMLInputElement).value;
    const password = (form.elements.namedItem("password") as HTMLInputElement).value;
    await login(email, password);
  }

  return (
    <form onSubmit={handleSubmit}>
      <input name="email" type="email" />
      <input name="password" type="password" />
      <button type="submit" disabled={isLoading}>Giriş</button>
      {error && <p>{error.message}</p>}
    </form>
  );
}
```

```tsx
import { useAuth } from "@userlense/react";

export function Dashboard() {
  const { user, isAuthenticated, logout } = useAuth();

  if (!isAuthenticated) return <p>Giriş yapılmamış.</p>;

  return (
    <div>
      <p>Hoşgeldin, {user?.email}</p>
      <p>Plan: {user?.plan}</p>
      <button onClick={logout}>Çıkış</button>
    </div>
  );
}
```

### useAuth Dönüş Değerleri

| Alan | Tip | Açıklama |
|------|-----|----------|
| `user` | `User \| null` | Giriş yapan kullanıcı, yoksa `null` |
| `isAuthenticated` | `boolean` | Kullanıcı oturum açmış mı |
| `isLoading` | `boolean` | İlk `getUser()` isteği devam ederken `true` |
| `error` | `Error \| null` | Son `login()` hatası |
| `login(email, password)` | `(string, string) => Promise<void>` | Giriş — hata state'e yazılır, fırlatılmaz |
| `logout()` | `() => Promise<void>` | Çıkış |
| `can(permission)` | `(string) => boolean` | Permission kontrolü |

---

## usePermission Örneği

```tsx
import { usePermission } from "@userlense/react";

export function AdminPanel() {
  const canManageUsers = usePermission("users:manage");

  if (!canManageUsers) {
    return <p>Bu sayfaya erişim yetkiniz yok.</p>;
  }

  return <UserManagement />;
}
```

`usePermission(permission)` — `can(permission)` metodunu çağıran kısa yol hook'u. Boolean döndürür.

---

## Hydration Davranışı Notu

`AuthProvider` mount olduğunda `isLoading: true` state'i ile başlar ve `client.getUser()` tamamlanana kadar bu şekilde kalır:

```tsx
export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();

  // Hydration tamamlanana kadar bekle
  if (isLoading) return <Spinner />;

  if (!isAuthenticated) return <Navigate to="/login" />;

  return <>{children}</>;
}
```

**SSR notu:** `LocalStorageAdapter` sunucu tarafında token okuyamaz. SSR yapıyorsanız `MemoryAdapter` kullanın veya ilk render'da `isLoading: true` olacağını dikkate alın.

---

## AuthProvider Olmadan Kullanım

`useAuth` veya `usePermission` hook'ları `AuthProvider` dışında çağrılırsa hata fırlatır:

```
Error: useAuth must be used within an AuthProvider
```
