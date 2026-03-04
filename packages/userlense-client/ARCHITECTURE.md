# @userlense/client — Mimari Referans

---

## Backend API Listesi

| Method | Endpoint | Client Metodu | Açıklama |
|--------|----------|---------------|----------|
| `POST` | `/api/v1/auth/register` | `register()` | Kayıt — auth response döner |
| `POST` | `/api/v1/auth/login` | `login()` | Giriş — auth response döner |
| `POST` | `/api/v1/auth/logout` | `logout()` | Logout — no body, `Authorization: Bearer` required, returns 204 |
| `POST` | `/api/v1/auth/refresh` | `doRefresh()` (private) | Token yenileme — body: `{ refresh_token }` |
| `GET`  | `/api/v1/auth/me` | `getUser()` | Oturum bilgisi |

---

## Backend → Client Mapping

### `POST /login` ve `POST /register` — `BackendAuthResponse`

Envelope açıldıktan sonra `data = { user: RawBackendUser, tokens: {...} }`:

```
RawBackendUser              →   User (this.currentUser)
────────────────────────────────────────────────────────
id           (string)       →   id
email        (string)       →   email
role         (union)        →   role
plan_type    (string)       →   plan          ← isim değişiyor (mapUser)
permissions? (string[])     →   permissions   (default: [])
is_verified                 →   ❌ drop

tokens.access_token         →   TokenManager → storage
tokens.refresh_token        →   TokenManager → storage
tokens.expires_in           →   TokenManager → storage (Date.now() + s*1000)
tokens.token_type           →   ❌ drop
```

### `GET /me` — Direkt `User` formatı

```
data = { id, email, role, plan, permissions }
  ↓
mapUser() çağrılmaz — direkt this.currentUser atanır
plan field'ı backend'den doğrudan "plan" olarak gelir
```

### `POST /refresh`

```
İstek body:  { refresh_token: string }
Yanıt data:  { access_token, refresh_token, token_type, expires_in }
             (tokens direkt data'da, iç içe değil)
```

---

## HttpWrapper İş Süreci

```
request(options)
   ↓
doRequest(isRetry=false)
   ├── skipAuth !== true → ensureToken()  (gerekirse /refresh tetikler)
   ├── Header: Content-Type: application/json
   ├── Header: Authorization: Bearer <token>  (skipAuth değilse)
   ↓
fetch(baseUrl + path)
   ↓
┌─ 401 + isRetry=false → ensureToken() → doRequest(isRetry=true)
│    └─ 401 tekrar     → session_expired emit → SessionExpiredError
├─ 403  → permission_denied emit → PermissionError
├─ 429  → limit_exceeded emit (reset_at?) → LimitError
├─ !ok  → NetworkError
├─ 204  → undefined döner
└─ ok   → JSON parse
           ├─ "success" in raw (envelope)
           │    ├─ success=true  → envelope.data döner
           │    └─ success=false → AuthError(code, message, details)
           └─ düz JSON → direkt T olarak döner
```

---

## Token Refresh Akışı

```
ensureValidToken()
   ↓
isExpired()?  →  expiresAt - 30s eşiği
   ├── hayır → return (token geçerli)
   └── evet  → refreshPromise kilit kontrolü
                ├── null → doRefresh() başlat, refreshPromise'e ata
                └── var  → aynı promise'i bekle (paralel istek koruması)
                     ↓
               POST /api/v1/auth/refresh
                     ↓
               setTokens(tokens)
                 ├── storage.setAccessToken
                 ├── storage.setRefreshToken
                 ├── storage.setExpiresAt
                 └── scheduleRefresh()  (expire-30s sonra setTimeout)
```

**Tetiklenme senaryoları:**

| Senaryo | Nasıl |
|---------|-------|
| Manuel | `client.refresh()` → `ensureValidToken()` |
| Otomatik | `scheduleRefresh()` — expire olmadan 30s önce |
| HTTP isteğinde | Her `doRequest()` başında `ensureToken()` |

---

## this.currentUser Yapısı

```typescript
interface User {
  id:          string            // backend: id
  email:       string            // backend: email
  role:        "user" | "admin"  // backend: role
  plan:        string            // backend: plan_type (login) / plan (me)
  permissions: string[]          // backend: permissions ?? []
}
```

**Lifecycle:**

| Durum | Değer |
|-------|-------|
| constructor | `null` |
| `login()` / `register()` | `mapUser(data.user)` sonucu |
| `getUser()` | `/me` response'u direkt |
| `logout()` | `null` |

---

## mapUser Akışı

```
login() / register()
   ↓
POST /api/v1/auth/login|register
   ↓
BackendAuthResponse (envelope açılmış)
   ↓
handleAuthResponse(data)
   ├── tokenManager.setTokens(data.tokens)
   ├── mapUser(data.user)
   │     plan_type → plan
   │     permissions ?? []
   │     is_verified → drop
   ├── this.currentUser = user
   ├── eventEmitter.emit("login")
   └── return user

getUser()  ← mapUser() ÇAĞRILMAZ
   ↓
GET /api/v1/auth/me
   ↓
this.currentUser = response  (direkt atama)
```

---

## Hata Sınıfları

| Sınıf | Tetikleyen | code |
|-------|-----------|------|
| `SessionExpiredError` | 401 + retry başarısız | `SESSION_EXPIRED` |
| `PermissionError` | 403 | `PERMISSION_DENIED` |
| `LimitError` | 429 | `LIMIT_EXCEEDED` |
| `NetworkError` | diğer !ok status | `NETWORK_ERROR` |
| `AuthError` (base) | envelope `success: false` | BE'den gelen code |

> BE `200 OK` + `success: false` dönmez — HTTP status code hata sınıfının tek kaynağıdır.
