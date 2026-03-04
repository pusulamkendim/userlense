# @userlense/client

Framework-agnostic auth SDK. Token yönetimi, event sistemi ve çoklu depolama adapter'ı içerir.

---

## Kurulum

```bash
pnpm add @userlense/client
```

---

## Hızlı Başlangıç

```typescript
import { createUserlenseClient } from "@userlense/client";

const client = createUserlenseClient({
  baseUrl: "https://api.example.com",
  // storage: new LocalStorageAdapter() (varsayılan)
});

// Login
const user = await client.login("user@example.com", "password");
console.log(user.plan); // "pro"

// Event dinle
client.on("session_expired", () => {
  window.location.href = "/login";
});

// Kullanım bitti — event listener'ları ve timer'ları temizle
client.destroy();
```

---

## Public API

| Metod | Parametreler | Dönüş | Açıklama |
|-------|-------------|-------|----------|
| `login(email, password)` | `string, string` | `Promise<User>` | Giriş yapar, token'ları storage'a yazar |
| `register(email, password)` | `string, string` | `Promise<User>` | Kayıt oluşturur, otomatik login yapar |
| `logout()` | — | `Promise<void>` | Çıkış yapar; HTTP hata olsa bile token'lar temizlenir |
| `refresh()` | — | `Promise<void>` | Token'ı manuel yeniler |
| `getUser()` | — | `Promise<User>` | `/api/v1/auth/me` endpoint'inden güncel kullanıcıyı çeker |
| `can(permission)` | `string` | `boolean` | JWT payload'daki `permissions` dizisini kontrol eder |
| `getState()` | — | `AuthState` | Anlık auth durumunu döndürür (senkron) |
| `on(event, handler)` | `AuthEvent, AuthEventHandler` | `void` | Event listener ekler |
| `off(event, handler)` | `AuthEvent, AuthEventHandler` | `void` | Event listener kaldırır |
| `destroy()` | — | `void` | Timer'ları ve adapter dinleyicilerini temizler |

---

## Event Listesi

| Event | Payload | Ne Zaman Tetiklenir |
|-------|---------|---------------------|
| `login` | — | `login()` veya `register()` başarılı olduğunda |
| `logout` | `{ reason?: "other_tab" }` | `logout()` çağrıldığında veya başka tab logout yaptığında |
| `token_refreshed` | — | Arka planda token yenilendiğinde |
| `token_refresh_failed` | — | Token yenileme başarısız olduğunda |
| `session_expired` | — | 401'de retry de başarısız olduğunda (token geçersiz/iptal edilmiş) |
| `permission_denied` | `{ path, method }` | Sunucu 403 döndürdüğünde |
| `limit_exceeded` | `{ reset_at? }` | Sunucu 429 döndürdüğünde |

```typescript
client.on("limit_exceeded", ({ reset_at }) => {
  console.log(`Rate limit aşıldı. Sıfırlanma: ${reset_at}`);
});

client.on("permission_denied", ({ path, method }) => {
  console.warn(`Yetkisiz istek: ${method} ${path}`);
});
```

---

## Storage Adapter'ları

### LocalStorageAdapter (varsayılan)

Tarayıcı `localStorage` kullanır. SSR-safe (sunucu tarafında no-op). Sekme senkronizasyonu içerir.

```typescript
import { createUserlenseClient, LocalStorageAdapter } from "@userlense/client";

const client = createUserlenseClient({
  baseUrl: "https://api.example.com",
  storage: new LocalStorageAdapter(), // varsayılan — açıkça belirtmek gerekmez
});
```

### MemoryAdapter

Sunucu tarafı render, testler veya sekme izolasyonu için.

```typescript
import { createUserlenseClient, MemoryAdapter } from "@userlense/client";

const client = createUserlenseClient({
  baseUrl: "https://api.example.com",
  storage: new MemoryAdapter(), // sayfa yenilenince sıfırlanır
});
```

### Özel Adapter

`TokenStorage` interface'ini implemente ederek kendi adapter'ınızı yazabilirsiniz:

```typescript
import type { TokenStorage } from "@userlense/client";

class RedisAdapter implements TokenStorage {
  getAccessToken() { /* ... */ }
  setAccessToken(token: string) { /* ... */ }
  getRefreshToken() { /* ... */ }
  setRefreshToken(token: string) { /* ... */ }
  getExpiresAt() { /* ... */ }
  setExpiresAt(ms: number) { /* ... */ }
  clear() { /* ... */ }
}
```

---

## TypeScript Tip Referansı

```typescript
interface User {
  id: string;
  email: string;
  role: "user" | "admin";
  plan: string;           // backend'den plan_type olarak gelir, SDK map'ler
  permissions: string[];  // yoksa [] kullanılır
}

interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  isLoading: boolean;    // her zaman false (client sync state döndürür)
}

interface UserlenseConfig {
  baseUrl: string;
  storage?: TokenStorage; // varsayılan: LocalStorageAdapter
}

type AuthEvent =
  | "login"
  | "logout"
  | "token_refreshed"
  | "token_refresh_failed"
  | "permission_denied"
  | "session_expired"
  | "limit_exceeded";

// Hata sınıfları
class AuthError extends Error { code: string; details?: Record<string, unknown> }
class NetworkError extends AuthError {}
class PermissionError extends AuthError {}
class LimitError extends AuthError { reset_at?: string }
class SessionExpiredError extends AuthError {}
```

---

## Backend API Beklentileri

SDK şu endpoint'leri bekler:

| Endpoint | Metod | İstek | Yanıt |
|----------|-------|-------|-------|
| `/api/v1/auth/login` | POST | `{ email, password }` | `{ success, data: { user, tokens } }` |
| `/api/v1/auth/register` | POST | `{ email, password }` | `{ success, data: { user, tokens } }` |
| `/api/v1/auth/logout` | POST | — | — |
| `/api/v1/auth/refresh` | POST | `{ refresh_token }` | `{ success, data: { tokens } }` |
| `/api/v1/auth/me` | GET | — | `User` |

Tüm başarılı yanıtlar `{ success: true, data: ... }` envelope'una sarılı olmalı.
Hata yanıtları `{ success: false, error: { code, message, details? } }` formatında döner.

---

## Bilinen Kısıtlar / v2 Roadmap

- **`getUser()` mapping**: `/api/v1/auth/me` yanıtı `plan_type` içeriyorsa `mapUser()` çağrılmaz; v2'de düzeltilecek.
- **`ensureToken` forced refresh**: 401 sonrası retry, token yerel olarak süresi dolmamışsa yeni token almayabilir; v2'de `forceRefresh()` metodu eklenecek.
- **Offline desteği yok**: Ağ yokken istek kuyruğa alınmaz; v2 roadmap'te.
- **SSR token hydration**: `LocalStorageAdapter` sunucu tarafında token okuyamaz; React paketinde `initialState` desteği v2'de gelecek.
