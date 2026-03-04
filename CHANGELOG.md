# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

All packages (`@userlense/client`, `@userlense/react`, `@userlense/ui`) share the same version number and are released together.

## Breaking Change Checklist

A **MAJOR** bump is required when any of the following change:

- A public export is removed or renamed from any package
- A public function, hook, or component signature changes incompatibly
- `UserlenseConfig` loses or renames a field
- `AuthEvent` values are removed or renamed
- Error class names or `code` string values change
- Minimum supported React version changes

Use `pnpm version:major` for breaking changes, `pnpm version:minor` for new features, `pnpm version:patch` for bug fixes.

---

## [Unreleased]

## [0.1.0] - 2026-03-04

### Added
- `UserlenseClient` with JWT token management, proactive refresh, and cross-tab sync
- `TokenManager` with promise deduplication and 30s pre-expiry refresh
- `LocalStorageAdapter` and `SessionStorageAdapter`
- `AuthProvider`, `useAuth`, `usePermission` React hooks
- `LoginForm`, `PermissionGate` UI components
- OpenAPI-derived type aliases: `ApiUserResponse`, `ApiAuthResponse`, `ApiTokenResponse`
- Configurable `authPath` (defaults to `/api/v1/auth`)
- `AuthError`, `NetworkError`, `PermissionError`, `LimitError`, `SessionExpiredError`, `UnauthorizedError`
