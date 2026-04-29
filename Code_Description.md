# EduTech Components Analysis

This document explains what each component in `components/` does, including key props and important behavior.

## AI-First Usage (Read This First)

If your goal is low-token AI edits as the app grows, do not start from this full file.

- Primary compact context: `AI_CONTEXT_MIN.md`
- Reusable task prompt: `AI_PROMPT_TEMPLATE.md`
- Use this file only when you need deeper component-level detail.

Recommended workflow for AI assistants:

1. Read `AI_CONTEXT_MIN.md`
2. Read only task-relevant files
3. Use this file as a secondary reference for component details

## Scope

- Analyzed all files under `components/`
- Included role-based nav wrappers and shared UI primitives
- Flagged duplicate/backup files

## Frontend vs Backend (Clear Split)

This project is a full-stack Next.js app, so frontend and backend live in the same repo but serve different responsibilities.

| Layer | Frontend (UI/App) | Backend (Server/API) |
|---|---|---|
| Main location | `app/*` page UI and `components/*` | `app/api/*`, route handlers, server-side page logic |
| Auth initiation | `components/auth/AuthForm.tsx` starts email/OAuth login | Supabase Auth validates credentials and creates session |
| Session usage | Browser uses auth state and navigates user | Server reads cookies/user via Supabase server client |
| Routing | Role nav components and route transitions | `middleware.ts` and server pages protect routes |
| Data rendering | Client components render forms, cards, chat UI | Server components fetch protected data before render |
| Data mutations | Forms submit actions | API routes enforce auth, role, scope, and persist data |
| Security checks | Basic UX validation (required fields, format) | Hard checks: auth, role, school scope, rate limits |

## End-to-End Flow (Login to App Usage)

### 1) User opens app

- Entry page: `app/page.tsx`
- Frontend role:
  - Shows landing UI and CTA links
- Backend role:
  - None required for public landing

### 2) User goes to login

- Page: `app/login/page.tsx` (server-rendered page)
- Frontend role:
  - If no active session, renders `AuthForm`
- Backend role:
  - Server checks whether a user session already exists
  - If already logged in, resolves role and redirects to role area

### 3) User signs in (email/password or Google)

- Component: `components/auth/AuthForm.tsx`
- Frontend role:
  - Validates email/password format
  - Starts `signInWithPassword` or `signInWithOAuth`
  - Shows loading/errors
- Backend role:
  - Supabase Auth validates identity
  - Issues session tokens/cookies

### 4) OAuth callback + role resolution

- Route: `app/auth/callback/route.ts`
- Frontend role:
  - Browser returns from provider to callback URL
- Backend role:
  - Exchanges OAuth code for session
  - Fetches role/profile via auth utilities
  - Redirects to:
    - `super_admin` -> `/super-admin/dashboard`
    - `admin` -> `/admin/dashboard`
    - `teacher` -> `/teacher/dashboard`
    - `student` -> `/student/topics`
    - no role -> `/onboarding`

### 5) Middleware protects private routes

- File: `middleware.ts`
- Frontend role:
  - User navigation triggers route requests
- Backend role:
  - Blocks access to protected routes when auth cookie is missing
  - Redirects unauthenticated users to `/login`

### 6) Onboarding when profile is incomplete

- Page: `app/onboarding/page.tsx`
- Component: `components/auth/OnboardingForm.tsx`
- Frontend role:
  - Collects teacher or student profile data
  - Submits details and routes onward
- Backend role:
  - Stores/updates role-linked profile records (user/school/class relationships)
  - Finalizes role destination redirect

### 7) Role dashboards and daily usage

- Student area: `app/student/*`
- Teacher area: `app/teacher/*`
- Admin area: `app/admin/*`
- Super admin area: `app/super-admin/*`

Frontend role:
- Renders role-specific UI and navigation:
  - `StudentNav`, `TeacherNav`, `AdminNav`, `SuperAdminNav`
- Shows feature components:
  - Practice (`PracticeDeck`), chat (`ChatTutor`), analytics cards (`StatCard`), lists and sheets

Backend role:
- Page-level server checks for auth/role on protected pages
- API routes execute mutations:
  - create/update/delete users
  - tenant/school management
  - AI/chat endpoints
- Enforces authorization and limits (e.g., rate limiting on chat)

## Request Lifecycle (What Happens on Click)

1. User clicks an action in a frontend component (for example, create user).
2. Component submits to a backend route in `app/api/...`.
3. Backend route validates:
   - authenticated user exists
   - caller role allowed
   - scope allowed (for example, admin limited to own school)
4. Backend writes to database and returns JSON response.
5. Frontend updates UI state and/or refreshes current route.

## Authentication and Authorization Checkpoints

- `middleware.ts`: coarse route protection using auth cookies.
- Server pages (dashboard/onboarding/login): validate user and redirect as needed.
- API routes: strict auth + role + scope checks before mutation.
- `lib/auth.ts`: role resolution and inactive-account handling for route decisions.

## Frontend Map (Where UI Logic Lives)

- Layout and pages: `app/layout.tsx`, `app/*/page.tsx`
- Role navigation wrappers:
  - `components/student/StudentNav.tsx`
  - `components/teacher/TeacherNav.tsx`
  - `components/admin/AdminNav.tsx`
  - `components/admin/SuperAdminNav.tsx`
- Feature UI:
  - Auth: `components/auth/*`
  - Admin management: `components/admin/*`
  - Learning UX: `components/chat/*`, `components/student/*`, `components/teacher/*`
  - Shared primitives: `components/ui/*`

## Backend Map (Where Server Logic Lives)

- Route protection: `middleware.ts`
- Auth callback and redirects: `app/auth/callback/route.ts`
- API handlers: `app/api/**/*`
- Server utilities and integrations:
  - `lib/auth.ts`
  - `lib/supabase-server.ts`
  - `lib/rate-limit.ts`
  - other service modules in `lib/*`
- Data model/schema: `supabase/schema.sql`

## From Login to "Other" Areas (Quick Path Summary)

- Login -> role detected -> redirected to role home
- Role home -> uses matching bottom nav -> enters each feature screen
- Feature screen actions -> call backend API -> backend validates and persists -> frontend refreshes or updates

In short: UI and API are co-located in one project, but responsibilities are cleanly split between client experience and server trust/security.

## Components by Folder

### components/admin

#### `AdminListManager.tsx`
- Purpose: Renders and manages a list of admins with inline edits and delete flow.
- Key props: `admins: AdminSnapshot[]`
- Behavior:
  - Inline editing for admin fields
  - Update/delete through super-admin API routes
  - Uses `ConfirmDialog` for destructive actions

#### `AdminNav.tsx`
- Purpose: Admin role navigation wrapper.
- Key props: none (wraps `BottomNav` with static items)
- Behavior:
  - Shows tabs for admin sections (overview/users/school/teachers)

#### `SchoolClassesManager.tsx`
- Purpose: CRUD UI for school classes.
- Key props: `schoolId`, `classes`
- Behavior:
  - Create/update/delete class entries
  - Persists via admin school classes API
  - Uses confirmation before delete

#### `SchoolSubjectsManager.tsx`
- Purpose: CRUD UI for school subjects.
- Key props: `schoolId`, `subjects`
- Behavior:
  - Create/update/delete subject entries
  - Persists via admin school subjects API
  - Uses confirmation before delete

#### `SuperAdminNav.tsx`
- Purpose: Super-admin role navigation wrapper.
- Key props: none (wraps `BottomNav`)
- Behavior:
  - Shows tabs for super-admin sections (overview/schools/admins/teachers)

#### `TenantListManager.tsx`
- Purpose: Manage tenant (school) list with edit, status, and delete controls.
- Key props: `tenants: TenantSnapshot[]`
- Behavior:
  - Inline tenant updates
  - Active/inactive status toggling
  - Delete flow with confirmations

#### `TenantProfileForm.tsx`
- Purpose: Edit a tenant/school profile.
- Key props: `schoolId`, `adminName`, `adminEmail`, `schoolName`, `city`
- Behavior:
  - Updates tenant profile data via admin tenant update API
  - Keeps admin email read-only

#### `TenantUsersManager.tsx`
- Purpose: Manage users inside a tenant (teachers/students).
- Key props: `title`, `users: ManagedUser[]`
- Behavior:
  - Toggle active status
  - Edit fields and delete users
  - Uses confirmation dialog for delete

#### `UserCreateForm.tsx`
- Purpose: Create users in two modes: admin creation or school-user creation.
- Key props: `mode`, `schoolLocked`, `schoolId`, `classes`, `subjects`
- Behavior:
  - Role-aware fields and validation
  - Calls different APIs depending on mode
  - Returns temp password on success in creation flows

### components/auth

#### `AuthForm.tsx`
- Purpose: Main login form.
- Key props: none
- Behavior:
  - Email/password validation
  - Handles auth errors and disabled-account checks
  - Supports provider toggles (Google/email) via env flags

#### `OnboardingForm.tsx`
- Purpose: Post-auth onboarding for role-specific profile data.
- Key props: `defaultRole`, `email`, `userId`
- Behavior:
  - Teacher/student conditional fields
  - Saves onboarding/profile details and routes forward

### components/brand

#### `Logo.tsx`
- Purpose: Brand logo and title display.
- Key props: `compact?: boolean`
- Behavior:
  - Full or compact rendering mode
  - Uses brand image asset and text lockup

### components/charts

#### `HeatmapStrip.tsx`
- Purpose: Horizontal heatmap-style topic performance strip.
- Key props: `items: { topic; studentsBelow40; trend }[]`
- Behavior:
  - Scrollable compact cards for topic-level risk/trend signals

### components/chat

#### `ChatTutor.tsx`
- Purpose: Student-facing tutor chat UI.
- Key props: none
- Behavior:
  - Renders threaded messages and quick action chips
  - Handles input/send interaction
  - Includes mock/demo chat behavior pattern

### components/student

#### `BadgePill.tsx`
- Purpose: Small badge/pill label UI.
- Key props: `label: string`
- Behavior:
  - Styled inline token for achievements/tags

#### `PracticeDeck.tsx`
- Purpose: Quiz/practice card experience.
- Key props: `questions: QuizQuestion[]`
- Behavior:
  - Option selection with immediate correctness feedback
  - Explanation and XP reward display
  - Advances through question deck

#### `StudentNav.tsx`
- Purpose: Student role navigation wrapper.
- Key props: none (wraps `BottomNav`)
- Behavior:
  - Shows student routes (chat/topics/practice/progress)

### components/teacher

#### `GenerateForm.tsx`
- Purpose: Teacher tool to generate AI learning assets.
- Key props: none
- Behavior:
  - Collects subject/grade/output selections
  - Supports generation options like explanation/quiz/image/video

#### `StatCard.tsx`
- Purpose: Reusable metric card.
- Key props: `label`, `value`, `hint`
- Behavior:
  - Displays KPI-style stats in dashboards

#### `StudentDetailsSheet.tsx`
- Purpose: Student list with drill-down details in a bottom sheet.
- Key props: `students: StudentSnapshot[]`
- Behavior:
  - Click item to open detail sheet
  - Shows score, XP, badges, and struggle areas
  - Uses shared `BottomSheet`

#### `TeacherNav.tsx`
- Purpose: Teacher role navigation wrapper.
- Key props: none (wraps `BottomNav`)
- Behavior:
  - Shows teacher routes (dashboard/generate/students/library)

### components/ui

#### `BottomNav.tsx`
- Purpose: Shared fixed bottom navigation primitive.
- Key props: `items: { href; label; icon }[]`
- Behavior:
  - Route-aware active tab highlighting
  - Reused by all role nav wrappers

#### `BottomSheet.tsx`
- Purpose: Reusable modal sheet from bottom.
- Key props: `open`, `onClose`, `title`, `children`
- Behavior:
  - Backdrop + close interaction
  - Slide-up sheet pattern for details/actions

#### `ConfirmDialog.tsx`
- Purpose: Confirmation dialog for destructive or sensitive actions.
- Key props:
  - `open`, `title`, `description`
  - `confirmLabel`, `cancelLabel`
  - `confirmTone: "danger" | "primary"`
  - `onConfirm`, `onCancel`
- Behavior:
  - Reused across admin CRUD flows

#### `InstallPrompt.tsx`
- Purpose: PWA install prompt handler.
- Key props: none
- Behavior:
  - Listens for `beforeinstallprompt`
  - Uses dismiss/cooldown logic in local storage
  - Handles iOS edge case UX

#### `OfflineBanner.tsx`
- Purpose: Network offline indicator.
- Key props: none
- Behavior:
  - Reacts to browser online/offline events
  - Shows banner only when offline

#### `PageLoader.tsx`
- Purpose: Full-page loading UI.
- Key props: `title?`, `message?`
- Behavior:
  - Centered spinner + text defaults for route loading states

#### `PullToRefresh.tsx`
- Purpose: Manual refresh trigger wrapper.
- Key props: `children`
- Behavior:
  - Triggers page reload with transient loading state

#### `SignOutButton.tsx`
- Purpose: Sign-out action UI.
- Key props: none
- Behavior:
  - Calls Supabase sign-out
  - Redirects user to login after completion

## Notable Findings

- Backup file found: `components/auth/AuthForm.tsx.bak`
  - This appears to be an old/backup copy and can be removed to reduce confusion.

## Suggested Next Cleanup

1. Remove `components/auth/AuthForm.tsx.bak` if no longer needed.
2. Add this document to `README.md` as a "Component Reference" link.
3. Optionally split this file into:
   - `docs/components-admin.md`
   - `docs/components-learning.md`
   - `docs/components-ui.md`
for easier long-term maintenance.
