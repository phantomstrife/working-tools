# Working-Tools Project Architecture & Convention Blueprint

> [!IMPORTANT]
> This blueprint codifies the folder structure, code formatting, UI/styling system, Next.js patterns, and PostgreSQL/Supabase database architecture from `projects/events`. Every new sibling project under `projects/<project-name>/` (e.g., `projects/marketings/`) MUST follow these standards strictly unless instructed otherwise.

---

## 1. Workspace & Project Root Structure

All projects live under `projects/<project-name>/`, inheriting `projects/.prettierrc` and `projects/.gitignore`, and split into two TypeScript packages:

```text
projects/
├── .gitignore                        # Ignores node_modules, .env, .next, .build, out, build, dist
├── .prettierrc                       # Shared formatter (3 spaces, width 120, single quotes, trailing commas)
└── <project-name>/                   # e.g., events/, marketings/
    ├── .agents/                      # Optional project-specific domain rules & skills
    ├── admin-web/                    # Next.js 16 (App Router) + React 19 + Tailwind v4 Web Portal & API
    │   ├── certificates/             # Optional local HTTPS certs (localhost.pem, localhost-key.pem)
    │   ├── public/                   # Static assets -> aliased as @admin-web/assets/* (assets/, favicon/, images/, svg/)
    │   ├── src/                      # Source code -> aliased as @admin-web/*
    │   ├── supabase/migrations/      # Incremental live SQL migrations (<YYYYMMDDHHMMSS>_<snake_case>.sql)
    │   ├── .env.example              # Committed env template (.env is gitignored)
    │   ├── eslint.config.mjs         # Flat ESLint 9 config with intentional hook-naming overrides
    │   ├── next.config.ts            # Next.js 16 config (serverActions.bodySizeLimit: '5mb', allowedDevOrigins)
    │   ├── package.json              # Scripts: dev, dev-https, build, start, lint
    │   ├── postcss.config.js         # @tailwindcss/postcss setup
    │   └── tsconfig.json             # Strict TS5 bundler config + @admin-web/* path aliases
    └── database-benchmark/           # Baseline SQL schema, CSV seed generators & DB latency profiler
        ├── src/
        │   ├── assets/seeds/         # Generated *.csv seed files for Supabase bulk import
        │   ├── lib/supabase.ts       # Standalone Supabase client
        │   ├── migrations/           # Ordered baseline schema (<N>_<kebab-case>.sql, starting at 0_wipe-data.sql)
        │   └── scripts/
        │       ├── benchmark-db.ts   # Multi-run query & pg_trgm search latency profiler
        │       └── seeds/            # Stream-based CSV generators (<table-kebab>.ts)
        ├── package.json              # tsx scripts: seed-<table> & test-db
        └── tsconfig.json             # Strict ESNext Node TS config
```

---

## 2. Core Tech Stack Baseline

- **Web Framework:** `next` (`^16.4`), `react` (`19.3`), `react-dom` (`19.3`) — App Router, RSC, Server Actions (`'use server'`), Route Handlers (`app/api/**/route.ts`), and `src/proxy.ts` request guard.
- **Language:** `typescript` (`^5`, `strict: true`) — Global ambient `AdminWeb` namespace (`src/types/index.d.ts`) + generated Supabase types (`src/types/supabase.ts`).
- **Styling:** `tailwindcss` (`^4.3`), `tailwind-variants` (`^3.3`), CSS Modules — CSS-first `@theme` tokens in `src/styles/theme.css`; zero raw Tailwind classes in JSX (`use-style.ts`).
- **State:** Custom `useDeepState` hook for component/feature state + `zustand` (`^5.0`) (`src/stores/*`) for cross-tree registries (`modal`, `session`, live domain state).
- **Forms:** `react-hook-form` (`^7.91`), `zod` (`^4.6`), `@hookform/resolvers` (`^6`) — Co-located Zod v4 schemas (`constants.ts`), `mode: 'onChange'`, and React 19 `useTransition`.
- **Database & Auth:** `@supabase/ssr`, `@supabase/supabase-js` (`^2.117`), `supabase` CLI — PostgreSQL + mandatory RLS + `pg_trgm` / `btree_gin` search + `auth.users` metadata sync.
- **i18n & UI UX:** `i18next`, `react-i18next` (`vi` dictionary), `sonner` (`<Toaster position="bottom-right" richColors />`), `lucide-react` icons.
- **Email / IO:** `resend`, `@aws-sdk/client-sesv2`, `nodemailer` behind provider-agnostic `getEmailService()` (`EMAIL_PROVIDER=resend` or `aws`).

---

## 3. Code Formatting, Linting & Import Rules

### 3.1 Prettier & Syntax (`projects/.prettierrc`)

- **Indentation:** **3 spaces** (`tabWidth: 3`, spaces only — NEVER 2 spaces, 4 spaces, or tabs) in `.ts`, `.tsx`, `.css`, `.json`, `.mjs`. *(SQL `.sql` files use **4 spaces** inside `CREATE TYPE`, `CREATE TABLE`, and PL/pgSQL blocks.)*
- **Print Width:** Max `120` chars (`printWidth: 120`).
- **Quotes:** Single quotes (`'...'`) for TS/JS/CSS (`singleQuote: true`); backticks (`` `...` ``) for template literals or long single-line class strings in `use-style.ts`; double quotes (`"..."`) strictly for JSX attributes (`type="button"`).
- **Semicolons & Commas:** Mandatory semicolons (`semi: true`) and trailing commas everywhere (`trailingComma: "all"`).
- **JSX Attributes:** `singleAttributePerLine: true`. Single-prop tags stay inline (`<div className={root.wrapper}>`); 2+ props place **every attribute on its own line** with closing `>` / `/>` on a new line.
- **Multiline Preservation Idiom:** Place a standalone `//` comment line inside empty extended interfaces or intentionally multiline arrays (`[\n   state,\n   func.setState,\n   //\n]`).

### 3.2 Mandatory ESLint Overrides (`eslint.config.mjs`)

Alongside `eslint-config-next/core-web-vitals` and `eslint-config-next/typescript`, always set:
- `'react-hooks/rules-of-hooks': 'off'` — Services (`useServices*`), async RSC logic (`async function useLogic`), and static style maps (`useStyle`) intentionally use `use*` across server, API, proxy, and callback scopes.
- `'@typescript-eslint/no-empty-object-type': 'off'` and `'@next/next/no-img-element': 'off'`.

### 3.3 Path Aliases & 5-Group Import Order

Configure `tsconfig.json` paths `"@admin-web/*": ["./src/*"]` and `"@admin-web/assets/*": ["./public/*"]`. Never use `../` across modules; use `@admin-web/*` for cross-module imports and `./*` strictly for co-located sibling files. Separate groups with **one blank line**:

```tsx
'use client'; // 1. Optional runtime directive ('use client'; or 'use server';)

import { useEffect, useTransition } from 'react'; // 2. External packages
import { Pencil, X } from 'lucide-react';
import { toast } from 'sonner';

import { useTranslate } from '@admin-web/locale'; // 3. Internal @admin-web/* aliases
import { useDeepState } from '@admin-web/hooks/deep-state';
import { FormField } from '@admin-web/components/form-field';
import { useServicesCompanyUpdate } from '@admin-web/services/company/update';

import { schema } from './constants'; // 4. Co-located sibling value imports
import { useLogic } from './use-logic';
import { useStyle } from './use-style';

import type * as Types from './type'; // 5. ALWAYS LAST: Co-located namespace type import
```

---

## 4. Naming Conventions

| Construct | Casing | Examples |
| :--- | :--- | :--- |
| **Folders & Multi-word Files** | `kebab-case` | `form-field/`, `confirm-modal/`, `attendant-search/`, `use-logic.ts`, `use-style.ts`, `style.module.css` |
| **Dynamic Route Segments** | `[camelCase]` | `src/app/admin/[companyId]/page.tsx`, `src/app/operator/[gameId]/page.tsx` |
| **SQL Migrations** | `<N>_<kebab>.sql` / `<TS>_<snake>.sql` | `4_events.sql` (baseline), `20261118093000_move_history_to_logs.sql` (live) |
| **Components (UI & Features)** | `PascalCase` (named export) | `DataTable`, `FormField`, `Modal`, `StatusBadge`, `CompanyInfoCard`, `EventForm` |
| **Layouts & Route Pages** | `Layout<Scope>`, `Page<Scope><Name>` | `RootLayout`, `LayoutAdmin`, `LayoutAuthorize`, `PageAdminHome`, `PageAuthorizeLogin` |
| **Services (Server / Default)** | `useServices<Domain><Action>` | `useServicesCompanyRead`, `useServicesEventCreate`, `useServicesUserRead` |
| **Services (Browser Wrapper)** | `useServices<Domain><Action>Browser` | `useServicesGameLuckyDrawAttendantCheckInBrowser` (in `browser.ts`) |
| **Service Result Variables** | `service<Domain><Action>` | `const serviceUserRead = await useServicesUserRead();` |
| **Zustand Stores** | `useStore<Domain>` | `useStoreModal`, `useStoreSession` |
| **Hooks & Style Maps** | `camelCase` (`use*`) | `useLogic`, `useController`, `useStyle`, `useDeepState`, `useTranslate` |
| **Props Parameter & Icon Prop** | `properties` / `Icon` | `(properties) => ...` (**NEVER** `props`); `Icon?: LucideIcon` |
| **Module Interfaces (`type.ts`)** | `PascalCase` | `Properties`, `State`, `Params`, `Request`, `Response`, `FormValues`, `Column<T>` |
| **Function / Union Types** | `Pascal_Snake_Case` or `PascalCase` | `Service`, `Browser_Service`, `Set_State<T>`, `TryCatch_Async`, `Account_Role` |
| **Global Ambient Namespace** | `AdminWeb.<Layer>.<Domain>` | `AdminWeb.Component<T>`, `AdminWeb.Router.Page<T>`, `AdminWeb.Database.Company` |
| **`useStyle`, `themes` & CSS** | `snake_case` | `fixed_header`, `scroll_wrapper`, `cancel_button`, `.root_wrapper` |
| **i18n Keys** | `snake_case` (dot-nested) | `features.company.edit_form.fields.name.label`, `actions.saving_true` / `saving_false` |
| **Constants & Enum Values** | `UPPER_SNAKE_CASE` | `ROUTE`, `IS_ROUTE`, `SUPABASE`, `PAGE_SIZE_OPTIONS`, `'SUPER_ADMIN'`, `'ACTIVE'` |
| **DB Tables, Columns, Indexes** | `snake_case` (plural tables) | `companies`, `accounts`, `logs`, `<module>_*`, `company_id`, `search_text`, `get_caller_role()` |

---

## 5. `admin-web/src` Layered Folder Architecture

```text
src/
├── adapters/                  # External SDK client factories ONLY (zero domain logic)
│   ├── email/                 # index.ts (getEmailService), aws-ses.ts, resend.ts, constants.ts, type.ts
│   └── supabase/              # browser.ts, server.ts, admin.ts (service_role), token.ts (Bearer), constants.ts, type.ts
├── app/                       # Thin Next.js App Router shells & HTTP API endpoints ONLY
│   ├── layout.tsx             # Root <html lang="vi">, Inter font (--font-inter), theme.css, <I18nProvider>
│   ├── (main)/                # Public/Auth route group -> 1-line .ts re-exports
│   ├── admin/[companyId]/     # Tenant Admin routes -> 1-line re-exports
│   ├── super-admin/           # Platform Super Admin routes -> 1-line re-exports
│   └── api/<domain>/<action>/ # Route Handlers (route.ts) for CORS/Bearer/CSV-stream endpoints
├── components/                # Reusable UI primitives (datatable, form-field, modal, confirm-modal, status-badge, etc.)
├── features/<domain>/<unit>/  # Domain UI blocks & forms (prefix pluggable modules as <plugin>-<name>/)
├── hooks/deep-state/          # Deep reactive state hook (index.ts, use-controller.ts, use-logic.ts, type.ts)
├── layouts/                   # Page shells (admin/, authorize/, role-specific shells)
├── locale/                    # i18next provider + Sonner <Toaster /> (index.tsx) & dictionaries (vi/index.ts)
├── routes/                    # Full page compositions + central URL registry (constants.ts, helpers.ts, <role>/<page>/)
├── services/<domain>/<action>/# Atomic backend/Supabase operations (index.ts, [browser.ts], [server.ts], type.ts)
├── stores/<domain>/           # Zustand stores (modal/, session/, domain live stores)
├── styles/theme.css           # Tailwind CSS v4 @import 'tailwindcss' + @theme design tokens
├── types/                     # index.d.ts (global ambient AdminWeb) & supabase.ts (generated DB schema)
├── utilities/                 # Pure helpers & HTTP envelopes (trycatch/, http/, object/, csv/, qr-code/)
└── proxy.ts                   # Next.js 16 request proxy (session validation & role-based route isolation)
```

- **App Router 1-Line Re-Export Rule:** Every `page.ts` / `layout.ts` in `src/app/` (except root `layout.tsx` and `api/**/route.ts`) MUST be a 1-line re-export (`.ts` when no JSX):
   `export { PageAdminHome as default } from '@admin-web/routes/admin/home';`
- **Co-Located Unit Split (`components/`, `features/`, `layouts/`, `routes/`):**
   - `index.tsx` — Pure JSX view typed with `AdminWeb.Component<Types.Properties>` (or `AdminWeb.Router.Page<Types.Params>` / `AdminWeb.Router.Layout`). Destructures `(properties)` on line 1; zero inline business logic or raw Tailwind classes.
   - `use-logic.ts` — Returns `{ state, param, func }` (include only needed keys). In RSC routes, `export async function useLogic(...)` can `await Promise.all(...)` server services directly and return `{ param }`.
   - `use-controller.ts` — Optional lifecycle bridge between `index.tsx` and `use-logic.ts` for DOM refs or Zustand mount/unmount registration.
   - `use-style.ts` — `tailwind-variants` (`tv`, `cx`) style map exported as `useStyle`.
   - `style.module.css` — Optional CSS Module strictly for 2D `grid-template-areas` and responsive grid breakpoints.
   - `constants.ts` — Zod v4 schemas (`export const schema = z.object(...)`), option lists, formatters.
   - `type.ts` — Module interfaces + local aliases of `AdminWeb.*` types accessed as `Types.*`.

---

## 6. Styling System (`theme.css` + `use-style.ts`)

1. **Zero Raw Tailwind in JSX:** Never write `className="flex ..."` in `index.tsx`. Every `className` binds to `./use-style` or shared `modalFormStyle` (`@admin-web/components/modal/form-style`).
2. **`@theme` Tokens Only (`src/styles/theme.css`):** Never use hardcoded hex colors, arbitrary pixel text (`text-[13px]`), or default Tailwind palettes (`gray-*`, `blue-*`, `red-*`). Use only `@theme` tokens:
   - **Surfaces & Text:** `bg-neutral-50` (`#fff`), `bg-neutral-100` (`#f5f5f5`), `text-neutral-950` / `text-neutral-900` (primary), `text-neutral-700`..`text-neutral-400` (muted).
   - **Borders:** `border-utility-200`, `border-utility-300`, `border-utility-400`, `divide-neutral-200`.
   - **Semantic Palettes:** `primary-100..950`, `secondary-100..950`, `success-50..950`, `warning-50..950`, `error-50..950`, `info-50..950`, `question-50..950`.
   - **Typography:** `text-8`, `text-10`, `text-11`, `text-12`, `text-13`, `text-14`, `text-15`, `text-16`, `text-18`, `text-20`..`text-72`.
   - **Spacing & Radius:** `p-primary` (`1rem`), `p-secondary` (`1.5rem`), `gap-primary`, proportional `calc()` (`py-[calc(var(--spacing-primary)/2)]`); `rounded-primary` (`0.5rem`), `rounded-secondary` (`0.75rem`).
3. **`use-style.ts` Structure:** Define `tv({ base, slots?, variants, defaultVariants })` helpers inside a file-private `const themes = { ... }` and export `export const useStyle = { root: { wrapper: ... }, ... }` with `snake_case` keys. Support external `className` via `root.wrapper({ className })`.

---

## 7. State, Forms, i18n, Proxy & Services Patterns

- **Local State (`useDeepState`):** Use `const [state, setState, setStateRaw, resetState] = useDeepState<Types.State>(initial);`. Supports nested key updates (`setState(val, 'k1', 'k2')`) and partial top-level merges (`setState({ page: 1, isLoading: false })`) with equality bailouts.
- **Zustand Stores (`src/stores/*`):** Use `useStoreModal` (`actions.openModal(id)` / `actions.closeModal(id)` paired with `<Modal id="...">`) and `useStoreSession` (auth status + `localStorage` selection persistence).
- **Forms (`react-hook-form` + `zod` v4 + `useTransition`):** Use `zodResolver(schema)` (`mode: 'onChange'`), wrap async mutations in `startTransition`, lay out inputs with `<FormField id="..." Icon={...} label={...} required error={...}>` + `modalFormStyle`, and notify via `toast.success` / `toast.error`.
- **i18n (`useTranslate`):** Zero hardcoded UI text. Scope keys in `use-logic.ts` via `useTranslate({ prefix: 'features.<domain>.<unit>' })`. Use `_true` / `_false` suffixes for loading labels (``translate(`actions.saving_${param.isPending}`)``) and `useTranslate({ prefix: '' })` to translate `'services.*'` error keys.
- **Result Monad (`trycatchAsync`):** Never use raw `try/catch` in UI or services. Wrap operations in `trycatchAsync` / `trycatchSync` returning `{ data: T, error: false } | { debug: Debug, message: string, error: true }`. Always check `if (result.error)` before reading `result.data`.
- **Three Service Execution Modes (`src/services/<domain>/<action>/`):**
   1. **Server Action (`'use server'` in `index.ts`):** Uses `await getServerClient()`, enforces caller role + `company_id` tenant scope, throws `new Error('services.<domain>.<key>')` on domain errors.
   2. **Direct Browser RLS (`'use client'` in `index.ts` or `browser.ts`):** Queries `@admin-web/adapters/supabase/browser` with `.range(from, to)` for client `DataTable` search/filtering under RLS.
   3. **API-Route + Bearer-Token (`app/api/.../route.ts` + `index.ts` + `browser.ts`):** Used for CORS/external clients, CSV import/export, batch email dispatch, or privileged conditional updates:
      - `route.ts` uses `corsPreflight()`, `corsJson()`, `readBearerToken()`, and `resolveErrorStatus()` (`@admin-web/utilities/http`), returning `{ error: false, data }` or `{ error: true, message }`.
      - `index.ts` validates `accessToken` via `getTokenClient(accessToken)` -> `auth.getUser(accessToken)`, checks `accounts.is_active`, `role`, and tenant/assignment ownership, then runs conditional updates + `logs` inserts via `getAdminClient()` (`SERVICE_ROLE_KEY`).
      - `browser.ts` (`useServices...Browser`) reads `session.access_token` and `fetch`es `/api/...` inside `trycatchAsync`.
- **Request Proxy (`src/proxy.ts`):** Centralize URLs in `ROUTE` / `IS_ROUTE` (`src/routes/constants.ts`). `proxy.ts` skips `/_next`, `/api`, assets, and `IS_ROUTE.PUBLIC`, reads session via `useServicesUserRead()`, redirects unauthenticated users to `/login`, jails each role to its permitted route prefix (e.g., `ADMIN` strictly to `/admin/[ownCompanyId]`), and copies auth cookies onto redirects.

---

## 8. PostgreSQL & Supabase Database Architecture

### 8.1 Reusable Multi-Tenant Backbone Tables

1. **`auth.users` <-> `public.accounts`:** `id` (UUID PK), `email` (UNIQUE NOT NULL), `username`, `password_hash`, `full_name`, `phone`, `role` (`account_role` default `'NOT_ASSIGNED'`), `company_id` (UUID FK -> `companies.id` `ON DELETE CASCADE`, nullable for `SUPER_ADMIN`), `is_active`, `created_at`, `updated_at`, `search_text`. Synced via triggers `handle_new_user()`, `handle_user_updated()`, and `sync_account_metadata_to_auth()` (mirrors `role` & `company_id` into `auth.users.raw_app_meta_data`).
2. **`public.companies`:** Tenant root (`id`, `name`, `tax_code`, `industry`, `contact_*`, `address`, `logo_url`, `status` (`'ACTIVE' | 'INACTIVE' | 'SUSPENDED'`), timestamps, `search_text`).
3. **Domain Hierarchy & Plugin Tables:** Scope entities under `companies(id) ON DELETE CASCADE` and staff junctions (`*_accounts`). Prefix pluggable module tables with `<module>_` in `snake_case`.
4. **`public.logs`:** Immutable append-only audit trail (`id`, `account_id`, scope FKs, `action_type` enum, `target_entity`, `target_id`, `metadata JSONB`, `created_at`, `search_text`). `SELECT` + `INSERT` RLS only; **never** add `updated_at`, `UPDATE`, or `DELETE` policies.

### 8.2 Strict Split Migration Layout (`database-benchmark/src/migrations/`)

**NEVER combine multiple tables into a monolithic migration, and NEVER put `INSERT` seed data inside SQL migrations.** Always split migrations into ordered, single-concern files (`0_wipe-data.sql`, `1_users.sql`, `2_<table-kebab>.sql`, `3_<table-kebab>.sql`, ...). Initialize `0_wipe-data.sql` with `pgcrypto`, `pg_trgm`, `btree_gin`, and `public.trigger_set_timestamp()`. Every table migration (`<N>_<kebab-case>.sql`) MUST follow these exact sections:

```sql
-- 1. Enums
CREATE TYPE example_status AS ENUM (
    'DRAFT',
    'ACTIVE'
);

-- 2. Table Definition
CREATE TABLE public.examples (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    code TEXT NOT NULL,
    metadata JSONB DEFAULT '{}'::jsonb,
    status example_status NOT NULL DEFAULT 'DRAFT',
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now(),

    search_text TEXT GENERATED ALWAYS AS (
        COALESCE(name, '') || ' ' ||
        COALESCE(code, '')
    ) STORED,

    UNIQUE (company_id, code)
);

-- 3.1 Functions
-- 3.2 Triggers
CREATE TRIGGER set_timestamp_examples
BEFORE UPDATE ON public.examples
FOR EACH ROW
EXECUTE FUNCTION public.trigger_set_timestamp();

-- 4. Row Level Security
ALTER TABLE public.examples ENABLE ROW LEVEL SECURITY;

CREATE POLICY "SUPER_ADMIN full access" ON public.examples
FOR ALL USING (public.get_caller_role() = 'SUPER_ADMIN');

CREATE POLICY "ADMIN own company access" ON public.examples
FOR ALL USING (
    public.get_caller_role() = 'ADMIN'
    AND company_id = public.get_caller_company_id()
);

-- 5. Indexes
CREATE INDEX idx_examples_company_search ON public.examples USING GIN (company_id, search_text gin_trgm_ops);
CREATE INDEX idx_examples_filters ON public.examples (company_id, status, created_at DESC);
```

### 8.3 Mandatory DB Rules & Workflow

- **One-Way FKs Only:** Parent -> child FKs (`ON DELETE CASCADE` / `SET NULL`); no circular FKs or `created_by` columns (use `public.logs`).
- **Mandatory `search_text` + GIN:** Every `DataTable`-backed table requires a `STORED` `search_text` column + `GIN (... gin_trgm_ops)` index. Omit `search_text` from CSV seed headers.
- **RLS + Column Guards:** Enable RLS on every table using `SECURITY DEFINER STABLE` helpers (`get_caller_role()`, `get_caller_company_id()`, `get_<parent>_company_id()`). Enforce partial-column edit restrictions for staff roles via `BEFORE UPDATE` triggers (`IS DISTINCT FROM`).
- **Concurrency Safety:** Guard one-time state transitions and stock decrements with conditional SQL predicates (`.eq('is_checked_in', false)`, `remaining_quantity > 0`) or atomic DB transactions — never compute stock diffs solely in client JS.
- **Seeds Only in `seeds/` (Never in Migrations):** Keep all default/sample seed generators strictly inside `database-benchmark/src/scripts/seeds/*.ts` (writing CSVs into `src/assets/seeds/*.csv` or upserting via script), paired with `benchmark-db.ts`. Reserve `admin-web/supabase/migrations/<YYYYMMDDHHMMSS>_<snake>.sql` solely for post-launch live schema alterations; regenerate `src/types/supabase.ts` and `src/types/index.d.ts` whenever SQL changes.

---

## 9. New Project Bootstrap Checklist (`projects/<new-project>/`)

1. Create `admin-web/` and `database-benchmark/` copying `tsconfig.json`, `eslint.config.mjs`, `postcss.config.js`, `next.config.ts`, and `.env.example`.
2. Copy core `admin-web/src/` primitives: `styles/theme.css`, `utilities/{trycatch,object,http,csv}`, `hooks/deep-state`, `stores/{modal,session}`, `adapters/{supabase,email}`, `components/{datatable,form-field,modal,confirm-modal,status-badge,row-actions,copy-button,meta-pill,not-found}`, and `locale/`.
3. Copy baseline migrations `0_wipe-data.sql`, `1_users.sql`, `2_accounts.sql`, `3_companies.sql`, and `logs`, customize role/action enums, add domain migrations + seeds + `benchmark-db.ts` entries, generate `src/types/supabase.ts`, and wire `src/routes/constants.ts` + `src/proxy.ts`.
