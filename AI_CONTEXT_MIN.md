# EduTech AI Context (Minimal Tokens)

Use this file as the first context for any AI task in this repo.
Goal: enough architecture + conventions to make safe changes without scanning the full codebase.

## 1) Stack and Shape

- Framework: Next.js App Router (single repo, full-stack)
- Language: TypeScript
- Auth/DB: Supabase
- Styling: Tailwind
- Pattern: server pages + client components + route handlers under app/api

## 2) Repo Map (High Value)

- UI pages: app/*
- API backend: app/api/*
- Shared components: components/*
- Shared logic/services: lib/*
- Route protection: middleware.ts
- DB schema reference: supabase/schema.sql

## 3) Core User Journey

1. Public landing: app/page.tsx
2. Login page: app/login/page.tsx
3. Auth form: components/auth/AuthForm.tsx
4. OAuth callback/session exchange: app/auth/callback/route.ts
5. Role resolution + redirect: lib/auth.ts
6. Missing role: app/onboarding/page.tsx + components/auth/OnboardingForm.tsx
7. Role homes:
   - student -> /student/topics
   - teacher -> /teacher/dashboard
   - admin -> /admin/dashboard
   - super_admin -> /super-admin/dashboard

## 4) Frontend vs Backend Split

Frontend responsibilities
- Render role UIs and navs
- Validate form input for UX
- Trigger fetch/actions to app/api routes
- Update UI after API response

Backend responsibilities
- Validate auth/session
- Enforce role and school scope
- Persist mutations
- Return trusted data to pages/components
- Apply rate limiting for sensitive routes

## 5) Role Areas and Primary Components

Student
- Routes: app/student/*
- Components: StudentNav, PracticeDeck, ChatTutor, BadgePill

Teacher
- Routes: app/teacher/*
- Components: TeacherNav, GenerateForm, StudentDetailsSheet, StatCard, HeatmapStrip

Admin
- Routes: app/admin/*
- Components: AdminNav, UserCreateForm, TenantUsersManager, TenantProfileForm, SchoolClassesManager, SchoolSubjectsManager

Super Admin
- Routes: app/super-admin/*
- Components: SuperAdminNav, AdminListManager, TenantListManager

Shared UI primitives
- BottomNav, BottomSheet, ConfirmDialog, PageLoader, OfflineBanner, InstallPrompt, SignOutButton

## 6) Important Guardrails

- Protected routing is enforced in middleware.ts
- API routes must re-check auth/role/scope (never trust client role)
- Admin scope rule: admin can only mutate data for own school
- Keep mutations in app/api and shared checks in lib/*
- Use server-side redirects for auth/role gating when possible

## 7) Data/Entity Mental Model

- users: identity + role + active status
- schools (tenants): organization boundary
- classes/subjects: school-owned learning structure
- student/teacher records: linked to school/class

## 8) API Design Pattern (Expected)

For new route handlers under app/api:
1. Parse input
2. Auth check (get user/session)
3. Role check
4. Scope check (school ownership when needed)
5. Execute DB/service action
6. Return JSON with clear error message and status code

## 9) Safe Change Playbook

When adding a feature
1. Add/adjust UI in components + page
2. Add backend route in app/api
3. Add role/scope checks
4. Wire frontend fetch to backend route
5. Ensure redirect/nav paths stay role-correct

When editing auth flow
1. Check login page
2. Check callback route
3. Check lib/auth role resolver
4. Check middleware redirects
5. Validate onboarding fallback

When editing admin workflows
1. Confirm actor role is admin or super_admin
2. Confirm school scope restrictions
3. Keep destructive actions behind ConfirmDialog
4. Refresh/rehydrate UI after mutations

## 10) Known Cleanup

- Legacy backup file exists: components/auth/AuthForm.tsx.bak
- Prefer deleting it to avoid AI confusion and duplicate logic reads

## 11) Token-Efficient Prompt Snippet

Paste this before a coding task:

"Use AI_CONTEXT_MIN.md as the source of truth. Do not scan unrelated files. Only open files directly relevant to this task. Preserve existing role/scope auth behavior, and keep frontend/backend split consistent with this document."
