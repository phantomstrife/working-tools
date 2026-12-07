# Marketing Workflow (`projects/marketings`) — Project Status & Continuation Handoff

> [!IMPORTANT]
> Feed this document (alongside `projects/marketings/.agents/1.database.md` and `2.web-basic.md`) to any AI session to resume work immediately without re-scanning the entire repository.
> Global coding, styling, folder, and SQL conventions are codified in `.agents/rules/project-blueprint.md` (auto-loaded across the workspace).

---

## 1. Non-Negotiable Engineering Conventions Summary

1. **Formatting (`projects/.prettierrc`):** **3 spaces** (`tabWidth: 3`), `printWidth: 120`, single quotes (`'...'`), double quotes in JSX (`"..."`), semicolons required, trailing commas `"all"`, `singleAttributePerLine: true`.
2. **Zero Raw Tailwind in JSX:** `index.tsx` MUST NEVER contain inline Tailwind utility strings (`className="flex ..."` is forbidden). All styles live in co-located `use-style.ts` (`tv` / `cx` from `tailwind-variants`) using `@theme` tokens in `src/styles/theme.css` (`neutral-*`, `primary-*`, `secondary-*`, `success-*`, `warning-*`, `error-*`, `info-*`, `question-*`, `utility-*`, `text-10`..`text-72`, `p-primary`, `p-secondary`, `rounded-primary`, `rounded-secondary`).
3. **Co-Located Module Anatomy:** Separate `index.tsx` (view only, accepts `(properties)` — never `props`), `use-logic.ts` (returns `{ state, param, func }`), `use-style.ts`, `constants.ts` (Zod v4 schemas), and `type.ts`.
4. **React Compiler ESLint Compatibility (Next.js 16):**
   - Use `useWatch({ control: form.control })` from `'react-hook-form'` instead of `form.watch()`.
   - Do not call `setState(...)` synchronously inside `useEffect`.
5. **5-Group Import Order:** (1) `'use client'` / `'use server'`, (2) external packages, (3) `@admin-web/*` aliases (never `../`), (4) `./*` sibling value imports, (5) `import type * as Types from './type';` LAST.
6. **Result Monad:** Never use raw `try/catch` in UI, adapters, or services — use `trycatchAsync` / `trycatchSync`.
7. **App Router 1-Line Re-Exports:** Files in `src/app/` (except root `src/app/layout.tsx` and `src/app/api/**/route.ts`) MUST be 1-line `.ts` re-exports pointing to `@admin-web/layouts/*`, `@admin-web/routes/*`, or `@admin-web/features/*`.
8. **Database Migrations & Seeds:** Split per-table SQL migrations live strictly in `database-benchmark/src/migrations/<N>_<kebab-case>.sql` (zero monolithic files, zero `INSERT` seeds in migrations). All seed generators and CSVs live in `database-benchmark/src/scripts/seeds/` and `src/assets/seeds/`.

---

## 2. Phase 1 Status (`1.database.md`) — 100% COMPLETE

- **13 Split SQL Migrations (`database-benchmark/src/migrations/`):**
   - `0_wipe-data.sql` through `12_task-attachment.sql` covering all 11 tables (`account`, `team`, `team_account`, `master_option`, `kanban_column`, `team_kanban_column`, `kanban_transition`, `submission`, `sticky_note`, `task`, `task_attachment`), 3 enums (`account_role`, `master_option_category`, `storage_provider_type`), strict RLS (including zero `member` access on `sticky_note`), Jira no-backing `enforce_task_update_rules()` trigger, and auth metadata sync triggers.
- **Seed Scripts & CSVs:** `seed-defaults.ts` (`npm run seed-defaults` -> 5 default Kanban columns, 5 Jira transitions, 23 bilingual master options) plus benchmark generators and `benchmark-db.ts`.
- **Core Foundation (`admin-web/src/`):** `types/supabase.ts`, `types/index.d.ts`, `constants/marketing-workflow/`, and `services/account/current/` (`getCurrentAccount` / `useServicesAccountCurrent`).

---

## 3. Phase 2 Status (`2.web-basic.md`) — 100% COMPLETE

- **Security, Proxy & Role Shells:** Server-only `adapters/supabase/admin.ts`, lazy `adapters/supabase/browser.ts` (`getBrowserClient()`), `src/proxy.ts`, `routes/constants.ts`, `layouts/authorize`, `layouts/workspace`, `layouts/admin-shell`, `layouts/leader-shell`, and `layouts/member-shell`.
- **Complete Bilingual Dictionaries (`en` & `vi`):** `src/locale/en/index.ts`, `src/locale/vi/index.ts`, `src/locale/index.tsx`.
- **Super Admin Dashboard (`/admin/*`):**
   - Overview (`features/admin/overview` + `AdminSubNav`)
   - Module A — Account & Role Manager (`/admin/accounts` -> `features/admin/account-manager`)
   - Module B — Team & Membership Manager (`/admin/teams` -> `features/admin/team-manager`)
   - Module C — Dynamic Master Options Manager (`/admin/master-options` -> `features/admin/master-options-manager`)
   - Module D — Global Kanban Columns & Transition Rules (`/admin/kanban` -> `features/admin/kanban-manager`)
- **Team Workflow Configurator (`/leader/workflow` & `/admin/teams/[teamId]/workflow`):** `features/workflow/team-configurator` supporting column selection/reorder, single `is_initial`, one-click Apply Default Global Columns, and team transition overrides vs. inherited global rules.
- **Member Home & Fallback:** `features/member/home-overview`, `components/not-found`, plus all `src/routes/*` compositions and 1-line `src/app/*` re-exports.

---

## 4. Phase 3 Status (Storage Upload Adapters & Task Attachments) — 100% COMPLETE

- **Provider-Agnostic Storage Adapter (`src/adapters/storage/`):**
   - `index.ts` (`getStorageService(overrideProvider?)`, `getStorageConfigSummary()`), `constants.ts` (`STORAGE_LIMITS`, `sanitizeFileName`, `buildTaskAttachmentStorageKey`, `buildExternalAttachmentKey`, `validateAttachmentMeta`), `type.ts`, `supabase.ts` (Supabase Storage via `getAdminClient().storage`), and `s3.ts` (`@aws-sdk/client-s3` + `@aws-sdk/s3-request-presigner`, with optional `AWS_S3_ENDPOINT` / `AWS_S3_FORCE_PATH_STYLE`).
   - Supports per-record `overrideProvider` so legacy attachments remain downloadable/deletable even after switching `STORAGE_PROVIDER` between `'supabase'` and `'s3'`.
- **HTTP Utilities (`src/utilities/http/`):** `readBearerToken`, `corsPreflight`, `corsJson`, `resolveErrorStatus`.
- **Storage Diagnostics & Admin Overview Integration:**
   - `services/storage/health/` (`useServicesStorageHealth`) & `services/storage/ensure-bucket/` (`useServicesStorageEnsureBucket` — 1-click private bucket creation for Supabase Storage).
   - Integrated into `AdminOverview` (`/admin`) showing active provider, bucket/region, max upload size, live Test Connection check, and conditional Create Private Bucket action.
- **Task Attachment Services (`src/services/task-attachment/`):**
   - `helpers.ts` (`assertCanAccessTask`, `enrichTaskAttachments`, `isValidExternalUrl`)
   - `list/` (`useServicesTaskAttachmentList`)
   - `presign-upload/` (`useServicesTaskAttachmentPresignUpload` — up to 50 MB direct upload)
   - `register/` (`useServicesTaskAttachmentRegister` — registers uploaded file key or external `http(s)` deliverable URL under RLS)
   - `sign-download/` (`useServicesTaskAttachmentSignDownload` — fresh signed download URL or external URL)
   - `delete/` (`useServicesTaskAttachmentDelete` — DB-first RLS delete followed by storage object cleanup)
   - `upload-browser/` (`useServicesTaskAttachmentUploadBrowser` — presigned direct upload via `uploadToSignedUrl` / S3 `PUT`, with automatic `/api/task-attachments/upload` fallback for files <= 10 MB)
- **API Route Handlers (`src/app/api/task-attachments/`):**
   - `POST /api/task-attachments/upload` (server-proxied `multipart/form-data` up to 10 MB with automatic storage rollback if DB insert fails)
   - `GET /api/task-attachments/[attachmentId]/download` (RLS-enforced `302` redirect or `?format=json` signed URL response)
- **Reusable Deliverable Uploader UI (`src/components/task-attachment-uploader/`):**
   - `TaskAttachmentUploader` supporting drag-and-drop multi-file uploads, External Link attachments, provider badges (`Supabase` / `AWS S3` / `Link`), signed downloads, role-aware deletion, and `compact` mode ready for Phase 6 Kanban transition popups (`required_fields: ['attachment']`).

---

## 5. Phase 4 Status (Member Work Submissions & Leader Review) — 100% COMPLETE

- **Backend Services (`src/services/submission/`):**
   - `list/` (`useServicesSubmissionList` — supports `'member'` & `'leader'` modes, loads active teams, dynamic `master_option` bundles for `brand` / `member_role` / `submit_type` / `submission_status`, submitter info, and `sticky_note` counts strictly for `leader`/`super_admin`).
   - `save/` (`useServicesSubmissionSave` — enforces RLS-aligned role rules: `member` creates/edits own submissions in assigned teams without altering review status; `leader` updates team submissions & review status; `super_admin` manages all; validates `master_option` category integrity).
   - `update-status/` (`useServicesSubmissionUpdateStatus` — quick 1-click review status updates for `leader` & `super_admin`).
   - `delete/` (`useServicesSubmissionDelete` — strictly `super_admin` only).
- **Shared Feature UI (`src/features/submission/manager/`):**
   - `SubmissionManager` shared across `/member/submissions` (`mode="member"`) and `/leader/submissions` (`mode="leader"`).
   - Features KPI summary strip (total, upcoming 14-day D-Days, ISO weeks, initial-queue count), **Table View** (`DataTable` with multi-filter bar) + **ISO Week Grouped View**, live ISO Week preview when picking D-Day, inline Leader status review selector, Detail modal, zero-hardcode bilingual Create/Edit modal, and `super_admin` delete confirmation.
- **Routes, App Router Re-Exports & Navigation:**
   - `/member/submissions` (`src/app/member/submissions/page.ts` -> `src/routes/member/submissions/index.tsx`)
   - `/leader/submissions` (`src/app/leader/submissions/page.ts` -> `src/routes/leader/submissions/index.tsx`)
   - Sidebar links added in `LayoutWorkspace` (`member_submissions` for `member`, `leader_submissions` for `leader` + `super_admin`) + quick CTA link in `MemberHomeOverview`.

---

## 6. Phase 5 Status (Sticky Notes — Step 3 Leader Brainstorm & Task Breakdown) — 100% COMPLETE

- **Strict Zero-Member Isolation:** Route `/leader/sticky-notes` sits inside `LayoutLeaderShell` + `proxy.ts`, sidebar entry is rendered solely for `leader` and `super_admin`, and PostgreSQL RLS grants zero `member` policies on `sticky_note`.
- **Backend Services (`src/services/sticky-note/`):**
   - `list/` (`useServicesStickyNoteList` — loads teams, parent submissions, `content_format` & `sticky_note_status` options, sticky notes, child task summaries, team rosters, and initial `team_kanban_column` per team).
   - `save/` (`useServicesStickyNoteSave` — enforces `leader` `submission_id IS NOT NULL` + team match, allows standalone `submission_id = NULL` for `super_admin`, maps DB parent-consistency and task-immutability trigger errors).
   - `toggle-check/` (`useServicesStickyNoteToggleCheck`), `update-status/` (`useServicesStickyNoteUpdateStatus`), `delete/` (`useServicesStickyNoteDelete`).
   - `create-task/` (`useServicesStickyNoteCreateTask` — converts/spawns 1+ `task` rows directly into the team's `is_initial = true` Kanban column with `deadline >= start_date` validation and auto-incremented `position`).
- **Leader Brainstorm UI (`src/features/sticky-note/board/`):**
   - `StickyNoteBoard` with **Brainstorm Cards View** + **Table View**, KPI summary strip, parent-submission filter banner (`?submissionId=<id>`), 1-click check toggle, inline status dropdown, Create/Edit modal, **Spawn Kanban Task modal** (showing already-spawned tasks + pre-filled task form + workflow readiness link), and cascade delete confirmation.
- **Routes & Cross-Module Links:**
   - `/leader/sticky-notes` (`src/app/leader/sticky-notes/page.ts` -> `src/routes/leader/sticky-notes/index.tsx`)
   - Clickable Sticky Notes count badges in `/leader/submissions` jump directly to `/leader/sticky-notes?submissionId=<id>`.

---

## 7. Phase 6 Status (Kanban Board UI — Steps 4, 5 & 6) — 100% COMPLETE

- **Backend Services (`src/services/task/`):**
   - `board-read/` (`useServicesTaskBoardRead` — loads role-scoped teams, ordered `team_kanban_column`s joined with `kanban_column`, effective `kanban_transition` rules with team-override precedence, `task` cards with attachment counts, and `roster` + `stickyNotes` strictly in `leader` mode).
   - `transition/` (`useServicesTaskTransition` — updates `column_id` / `position` / optional `notes` & `air_date` without touching member-restricted fields, parses PostgreSQL trigger errors `TRANSITION_NOT_ALLOWED`, `REQUIRED_TRANSITION_DATA_MISSING:<field>`, and `MEMBER_FIELD_UPDATE_FORBIDDEN`, and surfaces DB-stamped `submitted_at`).
   - `save/` (`useServicesTaskSave` — full task create/edit for `leader` & `super_admin`, plus safe `notes`/`air_date` update for `member`).
   - `delete/` (`useServicesTaskDelete` — `leader` assigned team & `super_admin`).
- **Kanban Board Feature (`src/features/kanban/board/`):**
   - `KanbanBoard` shared across `/leader/kanban` (`mode="leader"`) and `/member/kanban` (`mode="member"`).
   - Real-time HTML5 drag-and-drop highlighting allowed target columns and visibly locking disallowed columns (**Jira no-backing**), plus one-click permitted **Move →** buttons on every card and detail modal.
   - **Data-Gated Transition Modal:** Opens automatically whenever an allowed rule defines `required_fields` (`attachment`, `notes`, `air_date`), displaying bilingual `popup_prompt_i18n`, live requirement checklist, and embedded `<TaskAttachmentUploader compact />` for direct Supabase/S3 deliverable uploads before moving!
   - **Task Detail & Deliverables Modal:** Full task metadata, overdue & `submitted_at` badges, editable notes, live `<TaskAttachmentUploader />`, quick moves, and `leader`/`super_admin` Edit & Delete modals.
- **Routes & Navigation:**
   - `/leader/kanban` (`src/app/leader/kanban/page.ts` -> `src/routes/leader/kanban/index.tsx`)
   - `/member/kanban` (`src/app/member/kanban/page.ts` -> `src/routes/member/kanban/index.tsx`)
   - Sidebar links added in `LayoutWorkspace` (`member_kanban`, `leader_kanban`) + CTA link in `MemberHomeOverview`.

---

## 8. Phase 7 Status (3-Date Production & Air-Date Calendar View) — 100% COMPLETE

- **Backend Service (`src/services/task/calendar-read/`):**
   - `useServicesTaskCalendarRead` (`{ mode: 'member' | 'leader', teamId?, month? }`) computes the Mon–Sun ISO calendar grid window and fetches overlapping tasks via PostgREST `.or(...)` across BOTH production spans (`start_date <= rangeEnd AND deadline >= rangeStart`) AND distinct air dates (`air_date BETWEEN rangeStart AND rangeEnd`), enriching assignee, Kanban column badge, attachment count, and (strictly in `leader` mode) parent `sticky_note` / `submission` / `brand`.
   - All task mutations (`task/save`, `task/transition`, `task/delete`, `sticky-note/create-task`) revalidate `/leader/calendar` and `/member/calendar`.
- **Calendar Feature UI (`src/features/calendar/schedule/`):**
   - `ProductionCalendar` shared across `/leader/calendar` (`mode="leader"`) and `/member/calendar` (`mode="member"`).
   - **Month Grid View** (Mon–Sun with ISO Week column `W<nn>`, continuous color-coded `start_date → deadline` production bars with deadline flags & overdue alerts, plus distinct cyan/info `Radio` **Air Date** indicator pills, layer toggles, and Day Overflow modal) + **Chronological Agenda View**.
   - KPI summary strip (tasks in view, deadlines & overdue count, scheduled air dates, completed count) and filters (Team, Search, Kanban Column, Assignee, Brand).
   - **Task Schedule Detail Modal:** Side-by-side 3-date display (`Start Date`, `Deadline`, `Air Date`), live inline **Update Air Date** editor, embedded `<TaskAttachmentUploader compact />`, and direct link to Kanban Board.
- **Routes & Navigation:**
   - `/leader/calendar` (`src/app/leader/calendar/page.ts` -> `src/routes/leader/calendar/index.tsx`)
   - `/member/calendar` (`src/app/member/calendar/page.ts` -> `src/routes/member/calendar/index.tsx`)
   - Sidebar links added in `LayoutWorkspace` (`member_calendar`, `leader_calendar`) + CTA link in `MemberHomeOverview`.

---

## 9. Phase 8 Status (Live Realtime Sync — Option 2 Broadcast + Delta Patching + Optimistic UI) — 100% COMPLETE

- **Server-Side HTTP Broadcast Adapter (`src/adapters/realtime/`):**
   - `index.ts`, `constants.ts`, `type.ts` — Uses Supabase Realtime REST Broadcast (`POST /realtime/v1/api/broadcast`) via `SUPABASE_SERVICE_ROLE_KEY`, consuming **zero server WebSocket connections** and **zero Postgres WAL/RLS fan-out CPU** on the Free Tier.
   - Emits only minimal non-sensitive delta/signal payloads (`task_moved`, `task_air_date_updated`, `task_attachment_changed`, `sticky_note_checked`, `sticky_note_status_updated`, `submission_status_updated`, plus `*_sync` for structural changes) to role-isolated topics (`wf-team-<teamId>` for leaders/super_admin, `wf-member-<accountId>` for members — members never receive `sticky_note` events).
   - Wired into all workflow Server Actions (`task/{transition,save,delete}`, `task-attachment/{register,delete}` + `/api/task-attachments/upload`, `sticky-note/{save,toggle-check,update-status,delete,create-task}`, `submission/{save,update-status,delete}`, `team-workflow/{save-columns,apply-defaults}`, `kanban/{transition-save,transition-delete}`).
- **Client Realtime Hook & Live Indicator (`src/hooks/realtime-sync/`, `src/components/live-badge/`):**
   - `useRealtimeSync` multiplexes channels over the browser Supabase WebSocket, auto-disconnects hidden tabs after 60s (`visibilitychange` idle guard to protect the 200-connection free quota), and auto-reconnects + resyncs on tab focus or `online` recovery.
   - `LiveBadge` displays animated `Live` / `Connecting` / `Reconnecting` / `Idle` status across all 4 live workspaces.
- **Optimistic UI & In-Memory Delta Patching (0 Extra DB Queries on Frequent Actions):**
   - `KanbanBoard`: 0 ms optimistic drag-and-drop with automatic rollback on DB rejection; live in-memory patching for `task_moved`, `task_air_date_updated`, `task_attachment_changed`; debounced refresh on `task_sync` / `workflow_sync`.
   - `ProductionCalendar`: live in-memory patching for `task_air_date_updated`, `task_moved`, `task_attachment_changed`.
   - `StickyNoteBoard`: 0 ms optimistic Check/Status toggles + live in-memory patching for `sticky_note_checked` and `sticky_note_status_updated`.
   - `SubmissionManager`: 0 ms optimistic review status changes + live in-memory patching for `submission_status_updated`.
- **Optional Private Channel RLS:** `database-benchmark/src/migrations/13_realtime-broadcast-rls.sql` ready if toggling `NEXT_PUBLIC_REALTIME_PRIVATE_CHANNELS=true`.

---

## 10. Phase 9 Status (Product Refinements — Dynamic Roles, Free-Text Submissions, Drag-Only Kanban, Jira-Grade Tasks) — 100% COMPLETE

- **Incremental Live SQL Migration (Manual Execution by User):**
   - `admin-web/supabase/migrations/20261206030000_dynamic_roles_freetext_submissions_jira_tasks.sql` — Idempotent migration that adds:
     - `public.workspace_role` (with system-fixed `super_admin` + customizable `leader`, `member`, and any custom roles like `qa`, `reviewer`, `manager`) + capability flags (`can_view_team_tasks`, `can_manage_team_tasks`, `can_access_sticky_notes`, `can_manage_workflow`), `account.role_code`, and `kanban_transition.allowed_roles TEXT[]` + capability-driven RLS.
     - Free-text `submission.{brand_name, member_role_name, submit_type_name}` (with backfill from `master_option` and relaxed nullable legacy FK columns).
     - Jira-grade `task` fields (`task_number`, per-team sequential `task_key` e.g. `MKT-12`, `priority`, `task_type`, `labels TEXT[]`, `reviewer_id`, `estimated_hours`, `checklist JSONB`) + 5 transition gates (`attachment`, `notes`, `air_date`, `checklist_complete`, `reviewer`).
     - `public.task_comment` table with RLS & indexes for Jira-style task comments and transition notes.
- **Dynamic Account Role Manager (`/admin/roles`):**
   - `services/role/{list,save,delete}` + `features/admin/role-manager` + `routes/admin/roles` + 1-line `app/admin/roles/page.ts`.
   - Includes 1-click presets (`qa`, `reviewer`, `manager`), capability toggles, bilingual labels, badge color swatches, and system-fixed `super_admin` protection.
   - Wired dynamically into `AdminAccountManager`, `AdminKanbanManager`, `TeamWorkflowConfigurator`, `LayoutWorkspace`, `LayoutLeaderShell`, and `proxy.ts`.
- **Free-Text Submissions (`brand_name`, `member_role_name`, `submit_type_name`):**
   - `SubmissionManager` & `services/submission/{list,save}` replaced fixed dropdowns with member free-text inputs + HTML5 `<datalist>` suggestions and dynamic filters; `AdminMasterOptionsManager` focuses on `content_format`, `sticky_note_status`, and `submission_status` with a free-text notice.
   - `ProductionCalendar` & `services/task/calendar-read` updated to filter/display free-text `brandName`, `task_key`, `priority`, and `reviewer`.
- **Jira-Grade Kanban Board (Drag-and-Drop Only + Visible Edit/Delete + Subtasks + Comments):**
   - Removed all quick-move buttons from task cards and Task Detail modal — transitions strictly use HTML5 drag-and-drop.
   - Added visible `Pencil` (Edit) and `Trash2` (Delete) buttons directly on task cards (for managers) in addition to the Task Detail modal footer.
   - Added a **Zero-Transition-Rules Warning Banner** whenever a board has 0 active transition rules, linking directly to workflow rule configuration.
   - Added `services/task-comment/{list,create,delete}` + full Jira metadata on cards & modals: Ticket Key (`MKT-12`), Task Type, Priority, Labels, Reviewer, Estimated Hours, interactive Subtasks / Checklist, Comments / Activity thread (with transition notes auto-logged), Priority/Type toolbar filters, 5 transition gates (`attachment`, `notes`, `air_date`, `checklist_complete`, `reviewer`), and Realtime Broadcast sync (`task_comment_changed`, `task_checklist_updated`).

---

## 11. Project Completion Summary

All 9 phases of **Marketing Workflow (`projects/marketings`)** are 100% implemented and verified (`tsc --noEmit`, `npm run lint`, `npm run build`, and convention audit):
1. **Phase 1:** 13+ split SQL migrations, strict RLS, triggers, seeds & TypeScript foundation.
2. **Phase 2:** Super Admin Dashboard (Accounts, Teams, Dynamic Master Options, Global Kanban & Transitions) + Team Workflow Configurator.
3. **Phase 3:** Provider-agnostic Storage Adapters (`supabase` & `s3`), Task Attachment API/services, reusable `TaskAttachmentUploader`, and Admin storage diagnostics.
4. **Phase 4:** Member Work Submissions & Leader Review (`/member/submissions`, `/leader/submissions`).
5. **Phase 5:** Leader-only Brainstorm Sticky Notes & Task Breakdown (`/leader/sticky-notes`).
6. **Phase 6:** Role-scoped Kanban Board with Jira no-backing drag-and-drop & data-gated transition popups (`/leader/kanban`, `/member/kanban`).
7. **Phase 7:** 3-Date Production & Air-Date Calendar (`/leader/calendar`, `/member/calendar`).
8. **Phase 8:** Jira-like Live Realtime Sync via Supabase Broadcast, in-memory delta patching, optimistic UI, and free-tier idle-tab connection guard.
9. **Phase 9:** Dynamic Account Roles (`/admin/roles`), Free-Text Submissions, Drag-and-Drop Only Kanban with visible Edit/Delete, and Jira-grade Task Cards/Detail (Ticket Keys, Priority, Type, Labels, Subtasks, Comments, Reviewer, Estimated Hours, 5 Transition Gates).
