BLOK 1 — Form Logic’i Custom Hook’a Taşı
Amaç
LoginPage ve RegisterPage içindeki:
form state
validation
loading
submit logic
UI’dan ayrılacak.
Çıktı
useLoginForm.ts
useRegisterForm.ts
AI CODER PROMPT
Refactor the existing LoginPage component.

Goals:
1) Extract all form-related logic into a new hook called useLoginForm.
2) The hook must manage:
   - form state (email, password)
   - validation
   - loading state
   - handleChange
   - handleSubmit
3) The hook must accept dependencies as arguments:
   - login function
   - onSuccess callback (optional)
4) The hook must use try/finally for loading safety.
5) The hook must return:
   {
     form,
     errors,
     loading,
     handleChange,
     handleSubmit
   }

The LoginPage component must become a thin container:
- It should only handle useAuth, useToast, and success side effects.
- It should render a presentational LoginForm component.
- No business logic should remain in LoginPage.

Use functional state updates.
Fix useEffect dependency arrays properly.
Do not change the visual markup.
Aynısını Register için de ayrı prompt olarak kullan.
🔷 BLOK 2 — Presentational Component Ayır
Amaç
UI ile logic tamamen ayrılacak.
Çıktı
LoginForm.tsx
RegisterForm.tsx
AI CODER PROMPT
Create a presentational component called LoginForm.

Requirements:
1) It must be completely stateless.
2) It must receive all data via props:
   - form
   - errors
   - loading
   - onChange
   - onSubmit
   - onForgotPassword
   - socialProviders
   - onSocialLogin
3) It must not import or use any hooks.
4) It must not import useAuth or useToast.
5) It must not contain validation logic.
6) It must not manage state internally.

It should only render UI and call the provided callbacks.

Preserve all existing UI structure and classNames.
🔷 BLOK 3 — Auth Layout Abstraction
Amaç
Login & Register duplication azaltılacak.
Çıktı
AuthCard.tsx
AuthDivider.tsx
SocialButton.tsx
AI CODER PROMPT
Create reusable layout components for the auth UI kit.

1) AuthCard:
   - Props: logo, title, subtitle, error, children
   - Renders consistent auth page layout
   - Displays error alert if provided

2) AuthDivider:
   - Props: label
   - Renders the divider UI used between form and social login

3) SocialButton:
   - Props: provider ("google" | "github"), onClick
   - Uses centralized provider icon mapping
   - No inline duplication of icons or labels

Refactor LoginPage and RegisterPage to use these components.

Do not change visual behavior.
Remove duplicated JSX.
🔷 BLOK 4 — Loading & Error Hardening
Amaç
Production güvenliği.
AI CODER PROMPT
Audit the LoginPage and RegisterPage components.

Fix the following issues:

1) Wrap all async submit handlers with try/finally.
2) Ensure loading state cannot remain stuck on error.
3) Fix useEffect dependency arrays (include addToast, onSuccess, etc).
4) Replace direct state spreading with functional updates.
5) Ensure error state resets on new submit attempt.
6) Prevent duplicate submit while loading.

Do not alter UI layout.
Focus strictly on robustness and correctness.
🔷 BLOK 5 — Accessibility Upgrade
Amaç
SDK kalitesinde erişilebilirlik.
AI CODER PROMPT
Upgrade LoginForm and RegisterForm for accessibility compliance.

Requirements:

1) Wrap fields inside a proper <form> element.
2) Support submit via Enter key.
3) Use button type="submit".
4) Add aria-invalid on invalid inputs.
5) Connect error messages with aria-describedby.
6) Replace clickable <span> elements with semantic <button>.
7) Ensure checkbox has accessible labeling.
8) Ensure social buttons have accessible labels.

Do not change visual design.
Focus on semantic correctness and ARIA improvements.
🔷 BLOK 6 — Password Policy Backend Alignment
Amaç
Strength meter backend policy ile uyumlu hale gelecek.
AI CODER PROMPT
Refactor getPasswordStrength to support dynamic password policies.

Requirements:

1) Accept a second argument: policy object:
   {
     minLength: number,
     requireUppercase: boolean,
     requireNumber: boolean,
     requireSpecial: boolean
   }

2) Score must be calculated dynamically from policy.
3) Remove hardcoded thresholds.
4) Remove non-null assertions.
5) Keep it a pure function.
6) Do not add React hooks inside it.

Prepare it for future backend-driven password policy.
🔷 BLOK 7 — Theme Token Refactor
Amaç
White-label SaaS hazır hale getirmek.
AI CODER PROMPT
Refactor PasswordStrength component to remove hardcoded colors.

Requirements:

1) Replace all hex color values with theme tokens:
   var(--auth-error)
   var(--auth-warning)
   var(--auth-success)

2) Component must not assume specific colors.
3) Do not inline hex values.
4) Keep the component stateless.
5) Ensure backward compatibility if tokens are missing.

Do not change width logic.
🔷 BLOK 8 — i18n Hazırlık
Amaç
Strings externalizable olacak.
AI CODER PROMPT
Refactor LoginPage and RegisterPage to accept a `strings` prop.

Requirements:

1) All static text must be removed from internal constants.
2) Provide default strings fallback.
3) Component must support full override via props.
4) Do not change layout structure.
5) Ensure TypeScript typing is strict and complete.

Goal: Make the auth UI fully translatable.
🔷 BLOK 9 — Final Auth Component Abstraction
Amaç
Tek entry point.
AI CODER PROMPT
Create a unified <Auth /> component.

Requirements:

1) Props:
   - mode: "login" | "register"
   - onSuccess
   - onNavigate
   - strings
   - socialProviders
   - logo

2) It should internally render LoginPage or RegisterPage.
3) No duplication allowed.
4) Keep strict typing.
5) Preserve full customization.

Goal: Single high-level component for consumers.
🔥 Önerilen Uygulama Sırası
BLOK 1 (logic extraction)
BLOK 2 (presentational split)
BLOK 3 (layout abstraction)
BLOK 4 (hardening)
BLOK 5 (a11y)
BLOK 6 (policy)
BLOK 7 (theme)
BLOK 8 (i18n)
BLOK 9 (final composition)