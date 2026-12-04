# Marketing Workflow (`projects/marketings`) — Project Status & Continuation Handoff

> [!IMPORTANT]
> Feed this document (alongside `projects/marketings/.agents/2.web-basic.md`) to a new AI session to resume work immediately without re-scanning the entire repository.
> Global coding, styling, folder, and SQL conventions are codified in `e:\working-tools\.agents\rules\project-blueprint.md` (auto-loaded across the workspace).

---

## 1. Non-Negotiable Engineering Conventions Summary

1. **Formatting (`projects/.prettierrc`):** **3 spaces** (`tabWidth: 3`), `printWidth: 120`, single quotes (`'...'`), double quotes in JSX (`"..."`), semicolons required, trailing commas `"all"`, `singleAttributePerLine: true`.
2. **Zero Raw Tailwind in JSX:** `index.tsx` MUST NEVER contain inline Tailwind utility strings (`className="flex ..."` is forbidden). All styles live in co-located `use-style.ts` (`tv` / `cx` from `tailwind-variants`) using `@theme` tokens in `src/styles/theme.css` (`neutral-*`, `primary-*`, `secondary-*`, `success-*`, `warning-*`, `error-*`, `info-*`, `question-*`, `utility-*`, `text-10`..`text-72`, `p-primary`, `p-secondary`, `rounded-primary`, `rounded-secondary`).
3. **Co-Located Module Anatomy:** Separate `index.tsx` (view only, accepts `(properties)` — never `props`), `use-logic.ts` (returns `{ state, param, func }`), `use-style.ts`, `constants.ts` (Zod v4 schemas), and `type.ts`.
4. **React Compiler ESLint Compatibility (Next.js 16):**
   - Use `useWatch({ control: form.control })` from `'react-hook-form'` instead of `form.watch()` to avoid `react-hooks/incompatible-library` warnings.
   - Do not call `setState(...)` synchronously inside `useEffect` (`react-hooks/set-state-in-effect`).
5. **5-Group Import Order:** (1) `'use client'` / `'use server'`, (2) external packages, (3) `@admin-web/*` aliases (never `../`), (4) `./*` sibling value imports, (5) `import type * as Types from './type';` LAST.
6. **App Router 1-Line Re-Exports:** Files in `src/app/` (except root `src/app/layout.tsx` and `src/app/api/**/route.ts`) MUST be 1-line `.ts` re-exports pointing to `@admin-web/layouts/*`, `@admin-web/routes/*`, or `@admin-web/features/*`.
7. **Database Migrations & Seeds:** Split per-table SQL migrations live strictly in `database-benchmark/src/migrations/<N>_<kebab-case>.sql` (zero monolithic files, zero `INSERT` seeds in migrations). All seed generators and CSVs live in `database-benchmark/src/scripts/seeds/` and `src/assets/seeds/`.

---

## 2. Phase 1 Status (`1.database.md`) — 100% COMPLETE

### 2.1 `projects/marketings/database-benchmark/` (Complete & `tsc` Verified)

- **13 Split SQL Migrations (`src/migrations/`):**
   - `0_wipe-data.sql` — Public schema reset, grants, `pgcrypto` + `pg_trgm` + `btree_gin`, `trigger_set_timestamp()`.
   - `1_users.sql` — `auth.users` <-> `public.account` sync triggers (`handle_new_auth_user`, `handle_auth_user_updated`, `sync_account_metadata_to_auth`).
   - `2_account.sql` — `account_role` (`'super_admin' | 'leader' | 'member'`), `account` table, `get_my_role()`, `is_super_admin()`, `enforce_account_update_rules()`, RLS & indexes.
   - `3_team.sql` — `team` table, RLS & indexes.
   - `4_team-account.sql` — `team_account` M:N table, `is_assigned_to_team()`, `shares_team_with_me()`, team/teammate RLS policies.
   - `5_master-option.sql` — `master_option_category` enum (6 categories), `master_option` table, RLS & indexes.
   - `6_kanban-column.sql` — `kanban_column` global pool table, RLS & indexes.
   - `7_team-kanban-column.sql` — `team_kanban_column` table, RLS & indexes.
   - `8_kanban-transition.sql` — `kanban_transition` table, `can_transition_task()` (team override precedence over global `team_id IS NULL`), partial unique indexes & RLS.
   - `9_submission.sql` — `submission` table (`STORED` `iso_year` & `week_number`), RLS & indexes.
   - `10_sticky-note.sql` — `sticky_note` table, parent `submission.team_id` consistency triggers, RLS (**zero `member` access**) & indexes.
   - `11_task.sql` — `task` table, parent `sticky_note.team_id` consistency triggers, RLS & calendar/Kanban indexes.
   - `12_task-attachment.sql` — `storage_provider_type` (`'supabase' | 's3'`), `task_attachment` table, `is_task_assignee()`, `is_task_in_my_team()`, `enforce_task_update_rules()` (Jira no-backing, `TRANSITION_NOT_ALLOWED`, `REQUIRED_TRANSITION_DATA_MISSING:<field>`, automatic `submitted_at = now()`), RLS & indexes.
- **Seed Scripts & Pre-Generated CSVs (`src/scripts/seeds/` & `src/assets/seeds/`):**
   - Default configuration seeds: `kanban-column.ts` -> `kanban_column.csv` (5 columns), `kanban-transition.ts` -> `kanban_transition.csv` (5 directional rules), `master-option.ts` -> `master_option.csv` (23 bilingual `en`/`vi` options), plus `seed-defaults.ts` (`npm run seed-defaults`).
   - Sample benchmark seeds for all remaining tables (`account.ts`, `team.ts`, `team-account.ts`, `team-kanban-column.ts`, `submission.ts`, `sticky-note.ts`, `task.ts`, `task-attachment.ts`) + `benchmark-db.ts` (`npm run test-db`).

### 2.2 `projects/marketings/admin-web/` Core Foundation (Complete)

- **Types:** `src/types/supabase.ts` (full `Database` schema for all 11 tables, 3 enums, functions, `I18nLabel`, `TransitionRequiredField`) and `src/types/index.d.ts` (global ambient `AdminWeb.Database.*`, `AdminWeb.Auth.CurrentAccount`, `AdminWeb.Features.Admin.*`, `AdminWeb.Router.*`, `AdminWeb.Utilities.Trycatch.*`).
- **Workflow Helpers (`src/constants/marketing-workflow/`):** `ACCOUNT_ROLES`, `MASTER_OPTION_CATEGORIES`, `STORAGE_PROVIDERS`, `TRANSITION_REQUIRED_FIELDS`, `DEFAULT_KANBAN_COLUMN_SLUGS`, `COLOR_SWATCHES`, `SNAKE_CASE_REGEX`, `SLUG_REGEX`, `DB_ERROR_CODES`, `getLocalizedLabel` / `resolveI18nLabel`, `toSlug`, `toSnakeCase`, `parseTransitionError`.
- **Auth Role Helper (`src/services/account/current/`):** Exports both `getCurrentAccount` and `useServicesAccountCurrent`, returning `{ account, teamIds, role, isSuperAdmin, isLeader, isMember }` via `getServerClient()`.

---

## 3. Phase 2 Status (`2.web-basic.md`) — COMPLETED SO FAR (~75% Done)

All existing files in `projects/marketings/admin-web` currently pass **both** `npx tsc --noEmit` (0 errors) and `npm run lint` (0 errors, 0 warnings).

### 3.1 Security, Routing, Locales & UI Shell (100% Done)

- **Server-Only Admin Client:** `src/adapters/supabase/admin.ts` reads `SUPABASE_SERVICE_ROLE_KEY` exclusively on the server (documented in `.env.example`, removed from browser `constants.ts`).
- **Routes & Edge Proxy:** `src/routes/constants.ts` (`ROUTE`, `IS_ROUTE`, `getDefaultRouteForRole`) and `src/proxy.ts` (enforces `/admin/*` -> `super_admin` only; `/leader/*` -> `leader` & `super_admin`; `/member/*` -> authenticated; unauthenticated -> `/login`).
- **Complete Bilingual Dictionaries (`en` & `vi`):** `src/locale/en/index.ts`, `src/locale/vi/index.ts`, and `src/locale/index.tsx` (`I18nProvider`, `useTranslate` with `locale` + `setLocale`, `getLocalizedLabel`).
   - *Note:* Translation keys for **ALL** of Phase 2 — including the not-yet-created Module D (`features.admin.kanban.*`), Team Workflow Configurator (`features.workflow.configurator.*`), and Member Home (`features.member.home.*`) — are **already written** in both `en` and `vi`!
- **Reusable UI Primitives (`src/components/` & `src/stores/modal/`):**
   - `stores/modal` (`useStoreModal`), `components/modal` (`Modal` + `modalFormStyle`), `components/confirm-modal` (`ConfirmModal`), `components/form-field` (`FormField` with `multiline` support), `components/datatable` (`DataTable`), `components/status-badge` (`StatusBadge`), `components/row-actions` (`RowActions`).
- **Layouts & Login (`src/layouts/` & `src/features/account/login-form/`):**
   - `LayoutAuthorize` + `PageAuthorizeLogin` (`useServicesAccountLogin`, `useServicesAccountLogout`).
   - `LayoutWorkspace` (responsive sidebar showing `Super Admin` links strictly to `super_admin` and `Team Workflow` to `leader` + `super_admin`, live `VI`/`EN` switcher, user dropdown with logout).
   - Server role-guard layouts calling `getCurrentAccount()` on the server:
      - `src/layouts/admin-shell/index.tsx` (`LayoutAdminShell` — allows ONLY `super_admin`)
      - `src/layouts/leader-shell/index.tsx` (`LayoutLeaderShell` — allows ONLY `leader` & `super_admin`)
      - `src/layouts/member-shell/index.tsx` (`LayoutMemberShell` — allows authenticated active users)

### 3.2 All Phase 2 Backend Services & Server Actions (100% Done)

Every single read loader and `'use server'` mutation for Phase 2 is already implemented under `src/services/`:

- **Overview:** `useServicesAdminOverview` (`src/services/admin/overview`)
- **Module A (Accounts):** `useServicesAccountList` (`account/list`), `useServicesAccountCreate` (`account/create` — supports `create_password` via `auth.admin.createUser` and `invite_email` via `auth.admin.inviteUserByEmail`), `useServicesAccountUpdate` (`account/update` — enforces self-lockout guard + `team_account` sync)
- **Module B (Teams):** `useServicesTeamList` (`team/list`), `useServicesTeamSave` (`team/save`), `useServicesTeamRosterSync` (`team/roster-sync`)
- **Module C (Master Options):** `useServicesMasterOptionList` (`master-option/list`), `useServicesMasterOptionSave` (`master-option/save`), `useServicesMasterOptionReorder` (`master-option/reorder`), `useServicesMasterOptionDelete` (`master-option/delete` — catches FK `23503` -> `'services.master_option.in_use_deactivate_instead'`)
- **Module D (Global Kanban & Transitions):**
   - `useServicesKanbanGlobalRead` (`kanban/global-read` -> `{ columns, transitions }`)
   - `useServicesKanbanColumnSave` (`kanban/column-save`)
   - `useServicesKanbanColumnReorder` (`kanban/column-reorder`)
   - `useServicesKanbanColumnDelete` (`kanban/column-delete` — guards `task` & `team_kanban_column` references)
   - `useServicesKanbanTransitionSave` (`kanban/transition-save` — supports both global `teamId: null` for `super_admin` and team overrides `teamId: string` for `super_admin` / assigned `leader`)
   - `useServicesKanbanTransitionDelete` (`kanban/transition-delete` — verifies global vs assigned-team permission)
- **Team Workflow Configurator:**
   - `useServicesTeamWorkflowRead` (`team-workflow/read` -> `{ teams, selectedTeam, globalColumns, teamColumns, globalTransitions, teamTransitions }`)
   - `useServicesTeamWorkflowApplyDefaults` (`team-workflow/apply-defaults` — 1-click copies active global columns to `team_kanban_column` with index `0` as `is_initial = true`)
   - `useServicesTeamWorkflowSaveColumns` (`team-workflow/save-columns` — validates single `is_initial = true` and syncs `team_kanban_column`)

### 3.3 Super Admin Feature UIs Completed So Far

- `src/features/admin/sub-nav` (`AdminSubNav`)
- `src/features/admin/overview` (`AdminOverview`)
- **Module A:** `src/features/admin/account-manager` (`AdminAccountManager`)
- **Module B:** `src/features/admin/team-manager` (`AdminTeamManager`)
- **Module C:** `src/features/admin/master-options-manager` (`AdminMasterOptionsManager`)

---

## 4. Remaining Work to Finish Phase 2 (`2.web-basic.md`)

Only **3 UI/routing tasks** remain to complete 100% of Phase 2:

### Task 1: Build Module D UI — `src/features/admin/kanban-manager/`

Create `constants.ts`, `type.ts`, `use-style.ts`, `use-logic.ts`, and `index.tsx` exporting `AdminKanbanManager` (`Properties: { columns: KanbanColumn[]; transitions: KanbanTransition[] }`), using existing i18n keys under `features.admin.kanban` and services `useServicesKanban*`:

1. **Sub-Tab 1 — Global Columns Pool (`kanban_column`):**
   - Table with Up/Down reorder (`useServicesKanbanColumnReorder`), `slug`, bilingual `EN`/`VI` labels + color pill, clear badges for `is_submit_column` (`submitted_at`) and `is_terminal`, inline `is_active` toggle, Create/Edit Modal (`useServicesKanbanColumnSave`), and `ConfirmModal` delete (`useServicesKanbanColumnDelete`).
2. **Sub-Tab 2 — Global Transition Rules (`kanban_transition` where `team_id IS NULL`):**
   - **Visual Transition Flow Overview:** Show From → To allowed moves per active column (with role badges & required popup fields) alongside blocked reverse/unlisted paths (Jira no-backing overview).
   - **Rule Editor & Table:** Create / Edit / Toggle `is_active` / Delete global rules (`teamId: null`):
      - `from_column_id` & `to_column_id` (prevent `from === to`).
      - `allowed_roles` multi-select checkboxes (`member`, `leader`, `super_admin`).
      - `required_fields` multi-select checkboxes (`attachment`, `notes`, `air_date`) with helper note.
      - Conditional `popup_prompt_i18n` (`en` & `vi` inputs shown when >= 1 `required_fields` is checked).

### Task 2: Build Shared Team Workflow Configurator — `src/features/workflow/team-configurator/`

Create `constants.ts`, `type.ts`, `use-style.ts`, `use-logic.ts`, and `index.tsx` exporting `TeamWorkflowConfigurator`, using existing i18n keys under `features.workflow.configurator` and services `useServicesTeamWorkflow*` + `useServicesKanbanTransition*`:

- **Props:** `{ mode: 'admin' | 'leader'; teams: Team[]; selectedTeam: Team | null; globalColumns: KanbanColumn[]; teamColumns: TeamKanbanColumn[]; globalTransitions: KanbanTransition[]; teamTransitions: KanbanTransition[] }`.
- **Team Switcher & Admin Back Link:** In `leader` mode, switching teams navigates to `/leader/workflow?teamId=<id>`; in `admin` mode, switching navigates to `/admin/teams/<id>/workflow` and shows a "Back to Teams" link (`/admin/teams`). Show an empty state if `teams.length === 0`.
- **Part 1 — Assign Global Columns (`team_kanban_column`):**
   - One-click **"Apply Default Global Columns"** banner/button (`useServicesTeamWorkflowApplyDefaults`) when the team has 0 active columns configured.
   - Toggle global columns on/off for the team, reorder `order_index` (Up/Down), radio-select **exactly one** active column as `is_initial = true`, and save via `useServicesTeamWorkflowSaveColumns`.
- **Part 2 — Effective Team Transitions & Overrides (`kanban_transition`):**
   - Compute effective rules across the team's active columns, badging each as **Inherited from Global** vs **Team Override** (or **Blocked by Team Override** if `is_active = false`).
   - Allow `leader` / `super_admin` to click **"Override for Team"** on an inherited rule, **"New Team Transition Rule"**, Edit, Toggle `is_active`, or **Delete Override (Revert to Global)** (`teamId = selectedTeam.id`).

### Task 3: Wire `src/routes/*` Compositions & 1-Line `src/app/*` Re-Exports

1. **Route Page Compositions (`src/routes/`):**
   - `src/routes/admin/home/` -> `PageAdminHome` (`useServicesAdminOverview` -> `<AdminOverview />`)
   - `src/routes/admin/accounts/` -> `PageAdminAccounts` (`useServicesAccountList` -> `<AdminAccountManager />`)
   - `src/routes/admin/teams/` -> `PageAdminTeams` (`useServicesTeamList` -> `<AdminTeamManager />`)
   - `src/routes/admin/team-workflow/` -> `PageAdminTeamWorkflow` (`params.teamId` -> `useServicesTeamWorkflowRead({ teamId })` -> `<AdminSubNav />` + `<TeamWorkflowConfigurator mode="admin" ... />`)
   - `src/routes/admin/master-options/` -> `PageAdminMasterOptions` (`useServicesMasterOptionList` -> `<AdminMasterOptionsManager />`)
   - `src/routes/admin/kanban/` -> `PageAdminKanban` (`useServicesKanbanGlobalRead` -> `<AdminKanbanManager />`)
   - `src/routes/leader/workflow/` -> `PageLeaderWorkflow` (`searchParams?.teamId` -> `useServicesTeamWorkflowRead({ teamId })` -> `<TeamWorkflowConfigurator mode="leader" ... />`)
   - `src/routes/member/home/` -> `PageMemberHome` (`getCurrentAccount` + assigned teams card using `features.member.home.*`)
2. **1-Line `src/app/` Re-Exports (`.ts`):**
   - `src/app/(main)/layout.ts` -> `export { LayoutAuthorize as default } from '@admin-web/layouts/authorize';`
   - `src/app/(main)/login/page.ts` -> `export { PageAuthorizeLogin as default } from '@admin-web/features/account/login-form';`
   - `src/app/admin/layout.ts` -> `export { LayoutAdminShell as default } from '@admin-web/layouts/admin-shell';`
   - `src/app/admin/page.ts` -> `export { PageAdminHome as default } from '@admin-web/routes/admin/home';`
   - `src/app/admin/accounts/page.ts` -> `export { PageAdminAccounts as default } from '@admin-web/routes/admin/accounts';`
   - `src/app/admin/teams/page.ts` -> `export { PageAdminTeams as default } from '@admin-web/routes/admin/teams';`
   - `src/app/admin/teams/[teamId]/workflow/page.ts` -> `export { PageAdminTeamWorkflow as default } from '@admin-web/routes/admin/team-workflow';`
   - `src/app/admin/master-options/page.ts` -> `export { PageAdminMasterOptions as default } from '@admin-web/routes/admin/master-options';`
   - `src/app/admin/kanban/page.ts` -> `export { PageAdminKanban as default } from '@admin-web/routes/admin/kanban';`
   - `src/app/leader/layout.ts` -> `export { LayoutLeaderShell as default } from '@admin-web/layouts/leader-shell';`
   - `src/app/leader/page.ts` -> redirect to `/leader/workflow` (or re-export `PageLeaderWorkflow`)
   - `src/app/leader/workflow/page.ts` -> `export { PageLeaderWorkflow as default } from '@admin-web/routes/leader/workflow';`
   - `src/app/member/layout.ts` -> `export { LayoutMemberShell as default } from '@admin-web/layouts/member-shell';`
   - `src/app/member/page.ts` -> `export { PageMemberHome as default } from '@admin-web/routes/member/home';`
3. **Final Build & Lint Verification:**
   - Run `npx tsc --noEmit`, `npm run lint`, and `npm run build` in `projects/marketings/admin-web`.

---

## 5. Prompt to Start the Next Conversation

Copy and paste this into a new conversation:

> Read `e:\working-tools\.agents\rules\project-blueprint.md`, `e:\working-tools\projects\marketings\.agents\2.web-basic.md`, and `e:\working-tools\projects\marketings\.agents\project-handoff.md`. Then complete the remaining Phase 2 items listed in Section 4 of `project-handoff.md` (`AdminKanbanManager`, `TeamWorkflowConfigurator`, `src/routes/*`, and `src/app/*` re-exports) and verify `tsc --noEmit`, `npm run lint`, and `npm run build` pass.
