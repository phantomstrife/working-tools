'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
   Building2,
   Calendar,
   Check,
   ChevronDown,
   ChevronsUpDown,
   Gamepad2,
   Plus,
   Search,
   X,
} from 'lucide-react';

import { useTranslate } from '@admin-web/locale';
import { ROUTE } from '@admin-web/routes/constants';
import { useStoreAdminWorkspace } from '@admin-web/stores/admin-workspace';

type OpenMenu = 'company' | 'event' | 'game' | 'mobile_sheet' | null;
type MobileSection = 'company' | 'event' | 'game';

const EVENT_STATUS_DOT: Record<string, string> = {
   ONGOING: 'bg-live',
   UPCOMING: 'bg-info',
   DRAFT: 'bg-warning',
   COMPLETED: 'bg-muted-foreground/50',
   CANCELLED: 'bg-destructive',
};

const GAME_STATUS_DOT: Record<string, string> = {
   LIVE: 'bg-live',
   READY: 'bg-info',
   PENDING: 'bg-warning',
   FINISHED: 'bg-muted-foreground/50',
};

export function ContextSwitcher() {
   const router = useRouter();
   const pathname = usePathname();
   const containerRef = useRef<HTMLDivElement>(null);

   const [openMenu, setOpenMenu] = useState<OpenMenu>(null);
   const [mobileSection, setMobileSection] = useState<MobileSection>('event');
   const [companySearch, setCompanySearch] = useState('');

   const { translate } = useTranslate({ prefix: 'layouts.admin' });

   const mode = useStoreAdminWorkspace((s) => s.mode);
   const company = useStoreAdminWorkspace((s) => s.company);
   const companies = useStoreAdminWorkspace((s) => s.companies);
   const isSuperAdmin = useStoreAdminWorkspace((s) => s.isSuperAdmin);
   const events = useStoreAdminWorkspace((s) => s.events);
   const eventId = useStoreAdminWorkspace((s) => s.eventId);
   const gameId = useStoreAdminWorkspace((s) => s.gameId);
   const onSelectEvent = useStoreAdminWorkspace((s) => s.onSelectEvent);
   const onSelectGame = useStoreAdminWorkspace((s) => s.onSelectGame);
   const onCreateEvent = useStoreAdminWorkspace((s) => s.onCreateEvent);
   const onCreateGame = useStoreAdminWorkspace((s) => s.onCreateGame);

   const canSwitchCompany = isSuperAdmin && companies.length > 0;

   const filteredCompanies = useMemo(() => {
      const q = companySearch.trim().toLowerCase();
      if (!q) {
         return companies;
      }
      return companies.filter((item) => item.name.toLowerCase().includes(q));
   }, [companies, companySearch]);

   const closeAllMenus = () => {
      setOpenMenu(null);
      setCompanySearch('');
   };

   useEffect(() => {
      if (!openMenu) {
         return;
      }

      const handlePointerDown = (event: MouseEvent) => {
         if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
            closeAllMenus();
         }
      };

      const handleKeyDown = (event: KeyboardEvent) => {
         if (event.key === 'Escape') {
            closeAllMenus();
         }
      };

      document.addEventListener('mousedown', handlePointerDown);
      document.addEventListener('keydown', handleKeyDown);

      return () => {
         document.removeEventListener('mousedown', handlePointerDown);
         document.removeEventListener('keydown', handleKeyDown);
      };
   }, [openMenu]);

   if (mode === 'NONE') {
      const fallbackTitle = pathname.startsWith(ROUTE.OPERATOR.HOME)
         ? translate('navigation.items.operator')
         : pathname.startsWith(ROUTE.SUPER_ADMIN.HOME)
           ? translate('navigation.items.company')
           : translate('navigation.items.dashboard');

      return (
         <div className="flex min-w-0 items-center gap-2 text-sm font-medium text-foreground">
            <span className="truncate">{fallbackTitle}</span>
         </div>
      );
   }

   if (mode === 'SUPER_ADMIN_DIRECTORY') {
      return (
         <div
            ref={containerRef}
            className="flex min-w-0 flex-1 items-center"
         >
            <div className="relative min-w-0 max-w-full">
               <button
                  type="button"
                  onClick={() => setOpenMenu((prev) => (prev === 'company' ? null : 'company'))}
                  className="inline-flex h-9 max-w-full sm:max-w-72 items-center gap-2 rounded-lg border border-border bg-background px-3 text-xs sm:text-sm font-medium text-foreground transition-colors hover:bg-muted cursor-pointer"
               >
                  <Building2 className="size-4 shrink-0 text-primary" />
                  <span className="truncate">{translate('company_switcher.placeholder')}</span>
                  <ChevronDown className="size-3.5 shrink-0 text-muted-foreground" />
               </button>

               {openMenu === 'company' && companies.length > 0 && (
                  <div className="fixed inset-x-3 top-15 z-50 overflow-hidden rounded-xl border border-border bg-popover shadow-lg sm:absolute sm:inset-x-auto sm:left-0 sm:top-full sm:mt-1.5 sm:w-76">
                     <div className="border-b border-border px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                        {translate('company_switcher.label')} ({companies.length})
                     </div>
                     {companies.length > 6 && (
                        <div className="border-b border-border p-2">
                           <div className="flex h-8 items-center gap-2 rounded-md border border-input bg-background px-2.5">
                              <Search className="size-3.5 shrink-0 text-muted-foreground" />
                              <input
                                 type="search"
                                 value={companySearch}
                                 onChange={(e) => setCompanySearch(e.target.value)}
                                 placeholder={translate('context_switcher.search_company')}
                                 className="w-full min-w-0 bg-transparent text-xs text-foreground placeholder:text-muted-foreground"
                              />
                           </div>
                        </div>
                     )}
                     <div className="max-h-72 overflow-y-auto p-1">
                        {filteredCompanies.map((item) => (
                           <button
                              key={item.id}
                              type="button"
                              onClick={() => {
                                 closeAllMenus();
                                 router.push(ROUTE.ADMIN.HOME(item.id));
                              }}
                              className="flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-2 text-left text-sm text-foreground transition-colors hover:bg-accent hover:text-accent-foreground cursor-pointer"
                           >
                              <span className="truncate font-medium">{item.name}</span>
                           </button>
                        ))}
                     </div>
                  </div>
               )}
            </div>
         </div>
      );
   }

   const selectedEvent = events.find((item) => item.id === eventId) ?? null;
   const games = selectedEvent?.games ?? [];
   const selectedGame = games.find((item) => item.id === gameId) ?? null;

   const activeEventDot =
      (selectedEvent?.status ? EVENT_STATUS_DOT[selectedEvent.status] : undefined) ??
      'bg-muted-foreground/40';
   const activeGameDot =
      (selectedGame?.status ? GAME_STATUS_DOT[selectedGame.status] : undefined) ??
      'bg-muted-foreground/40';

   const handleOpenMobileSheet = () => {
      if (openMenu === 'mobile_sheet') {
         closeAllMenus();
         return;
      }
      setMobileSection(events.length > 0 ? 'event' : canSwitchCompany ? 'company' : 'event');
      setOpenMenu('mobile_sheet');
   };

   return (
      <div
         ref={containerRef}
         className="flex min-w-0 flex-1 items-center"
      >
         {/* =====================================================================
             1. MOBILE & PHABLET (< 768px): Unified Compact Workspace Pill + Sheet
            ===================================================================== */}
         <div className="flex min-w-0 flex-1 md:hidden">
            <button
               type="button"
               onClick={handleOpenMobileSheet}
               aria-expanded={openMenu === 'mobile_sheet'}
               className="flex h-10 w-full min-w-0 items-center justify-between gap-2 rounded-lg border border-border bg-background px-2.5 py-1 text-left transition-colors hover:bg-muted cursor-pointer"
            >
               <div className="min-w-0 flex-1">
                  {company && (
                     <p className="flex items-center gap-1 text-[10px] font-medium leading-tight text-muted-foreground">
                        <Building2 className="size-2.5 shrink-0 text-primary" />
                        <span className="truncate">{company.name}</span>
                     </p>
                  )}
                  <p className="flex items-center gap-1.5 text-xs font-semibold leading-snug text-foreground">
                     <span className={`size-1.5 shrink-0 rounded-full ${activeEventDot}`} />
                     <span className="truncate">
                        {selectedEvent ? selectedEvent.name : translate('context_switcher.no_event')}
                        {selectedGame ? ` · ${selectedGame.name}` : ''}
                     </span>
                  </p>
               </div>
               <ChevronsUpDown className="size-3.5 shrink-0 text-muted-foreground" />
            </button>

            {openMenu === 'mobile_sheet' && (
               <>
                  <div
                     className="fixed inset-0 top-14 z-40 bg-foreground/20 backdrop-blur-[1px]"
                     onClick={closeAllMenus}
                  />
                  <div
                     role="dialog"
                     aria-label={translate('context_switcher.workspace_title')}
                     className="fixed inset-x-3 top-15.5 z-50 flex max-h-[calc(100dvh-5rem)] flex-col overflow-hidden rounded-2xl border border-border bg-popover shadow-xl"
                  >
                     {/* Sheet Header */}
                     <div className="flex items-center justify-between border-b border-border px-3.5 py-2.5">
                        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                           {translate('context_switcher.workspace_title')}
                        </span>
                        <button
                           type="button"
                           aria-label="Đóng"
                           onClick={closeAllMenus}
                           className="inline-flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
                        >
                           <X className="size-4" />
                        </button>
                     </div>

                     {/* Segmented Section Tabs (Company / Event / Game) */}
                     <div className="grid auto-cols-fr grid-flow-col gap-1 border-b border-border bg-muted/50 p-1.5">
                        {canSwitchCompany && (
                           <button
                              type="button"
                              onClick={() => setMobileSection('company')}
                              className={`flex flex-col items-start rounded-lg px-2.5 py-1.5 text-left transition-colors cursor-pointer min-w-0 ${
                                 mobileSection === 'company'
                                    ? 'bg-card text-foreground shadow-2xs'
                                    : 'text-muted-foreground hover:text-foreground'
                              }`}
                           >
                              <span className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider opacity-75">
                                 <Building2 className="size-3 shrink-0" />
                                 {translate('context_switcher.company_tab')}
                              </span>
                              <span className="w-full truncate text-xs font-medium">
                                 {company?.name ?? '—'}
                              </span>
                           </button>
                        )}

                        <button
                           type="button"
                           onClick={() => setMobileSection('event')}
                           className={`flex flex-col items-start rounded-lg px-2.5 py-1.5 text-left transition-colors cursor-pointer min-w-0 ${
                              mobileSection === 'event'
                                 ? 'bg-card text-foreground shadow-2xs'
                                 : 'text-muted-foreground hover:text-foreground'
                           }`}
                        >
                           <span className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider opacity-75">
                              <Calendar className="size-3 shrink-0" />
                              {translate('context_switcher.event_tab')} ({events.length})
                           </span>
                           <span className="w-full truncate text-xs font-medium">
                              {selectedEvent?.name ?? translate('context_switcher.no_event')}
                           </span>
                        </button>

                        {selectedEvent && (
                           <button
                              type="button"
                              onClick={() => setMobileSection('game')}
                              className={`flex flex-col items-start rounded-lg px-2.5 py-1.5 text-left transition-colors cursor-pointer min-w-0 ${
                                 mobileSection === 'game'
                                    ? 'bg-card text-foreground shadow-2xs'
                                    : 'text-muted-foreground hover:text-foreground'
                              }`}
                           >
                              <span className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider opacity-75">
                                 <Gamepad2 className="size-3 shrink-0" />
                                 {translate('context_switcher.game_tab')} ({games.length})
                              </span>
                              <span className="w-full truncate text-xs font-medium">
                                 {selectedGame?.name ?? translate('context_switcher.no_game')}
                              </span>
                           </button>
                        )}
                     </div>

                     {/* Active Section Body */}
                     {mobileSection === 'company' && canSwitchCompany && (
                        <>
                           {companies.length > 5 && (
                              <div className="border-b border-border p-2">
                                 <div className="flex h-9 items-center gap-2 rounded-lg border border-input bg-background px-3">
                                    <Search className="size-4 shrink-0 text-muted-foreground" />
                                    <input
                                       type="search"
                                       value={companySearch}
                                       onChange={(e) => setCompanySearch(e.target.value)}
                                       placeholder={translate('context_switcher.search_company')}
                                       className="w-full min-w-0 bg-transparent text-sm text-foreground placeholder:text-muted-foreground"
                                    />
                                 </div>
                              </div>
                           )}
                           <div className="max-h-72 overflow-y-auto p-1.5">
                              {filteredCompanies.map((item) => {
                                 const active = item.id === company?.id;
                                 return (
                                    <button
                                       key={item.id}
                                       type="button"
                                       onClick={() => {
                                          closeAllMenus();
                                          if (!active) {
                                             router.push(ROUTE.ADMIN.HOME(item.id));
                                          }
                                       }}
                                       className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-left text-sm transition-colors cursor-pointer ${
                                          active
                                             ? 'bg-accent font-semibold text-accent-foreground'
                                             : 'text-foreground hover:bg-muted'
                                       }`}
                                    >
                                       <span className="line-clamp-2">{item.name}</span>
                                       {active && <Check className="size-4 shrink-0 text-primary" />}
                                    </button>
                                 );
                              })}
                           </div>
                        </>
                     )}

                     {mobileSection === 'event' && (
                        <>
                           <div className="max-h-72 overflow-y-auto p-1.5">
                              {events.length === 0 ? (
                                 <p className="px-3 py-6 text-center text-sm text-muted-foreground">
                                    {translate('context_switcher.empty_events')}
                                 </p>
                              ) : (
                                 events.map((item) => {
                                    const active = item.id === selectedEvent?.id;
                                    const dotTone =
                                       (item.status ? EVENT_STATUS_DOT[item.status] : undefined) ??
                                       'bg-muted-foreground/40';
                                    return (
                                       <button
                                          key={item.id}
                                          type="button"
                                          onClick={() => {
                                             onSelectEvent?.(item.id);
                                             if ((item.games?.length ?? 0) > 1) {
                                                setMobileSection('game');
                                             } else {
                                                closeAllMenus();
                                             }
                                          }}
                                          className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-left text-sm transition-colors cursor-pointer ${
                                             active
                                                ? 'bg-accent font-semibold text-accent-foreground'
                                                : 'text-foreground hover:bg-muted'
                                          }`}
                                       >
                                          <span className="flex min-w-0 items-center gap-2.5">
                                             <span className={`size-2 shrink-0 rounded-full ${dotTone}`} />
                                             <span className="line-clamp-2">{item.name}</span>
                                          </span>
                                          {active && <Check className="size-4 shrink-0 text-primary" />}
                                       </button>
                                    );
                                 })
                              )}
                           </div>
                           {onCreateEvent && (
                              <div className="border-t border-border p-1.5">
                                 <button
                                    type="button"
                                    onClick={() => {
                                       closeAllMenus();
                                       onCreateEvent();
                                    }}
                                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-accent/60 px-3 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-accent cursor-pointer"
                                 >
                                    <Plus className="size-4 shrink-0" />
                                    <span>{translate('context_switcher.create_event')}</span>
                                 </button>
                              </div>
                           )}
                        </>
                     )}

                     {mobileSection === 'game' && selectedEvent && (
                        <>
                           <div className="max-h-72 overflow-y-auto p-1.5">
                              {games.length === 0 ? (
                                 <p className="px-3 py-6 text-center text-sm text-muted-foreground">
                                    {translate('context_switcher.empty_games')}
                                 </p>
                              ) : (
                                 games.map((item) => {
                                    const active = item.id === selectedGame?.id;
                                    const dotTone =
                                       (item.status ? GAME_STATUS_DOT[item.status] : undefined) ??
                                       'bg-muted-foreground/40';
                                    return (
                                       <button
                                          key={item.id}
                                          type="button"
                                          onClick={() => {
                                             closeAllMenus();
                                             onSelectGame?.(item.id);
                                          }}
                                          className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-left text-sm transition-colors cursor-pointer ${
                                             active
                                                ? 'bg-accent font-semibold text-accent-foreground'
                                                : 'text-foreground hover:bg-muted'
                                          }`}
                                       >
                                          <span className="flex min-w-0 items-center gap-2.5">
                                             <span className={`size-2 shrink-0 rounded-full ${dotTone}`} />
                                             <span className="line-clamp-2">{item.name}</span>
                                          </span>
                                          {active && <Check className="size-4 shrink-0 text-primary" />}
                                       </button>
                                    );
                                 })
                              )}
                           </div>
                           {onCreateGame && (
                              <div className="border-t border-border p-1.5">
                                 <button
                                    type="button"
                                    onClick={() => {
                                       closeAllMenus();
                                       onCreateGame();
                                    }}
                                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-accent/60 px-3 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-accent cursor-pointer"
                                 >
                                    <Plus className="size-4 shrink-0" />
                                    <span>{translate('context_switcher.create_game')}</span>
                                 </button>
                              </div>
                           )}
                        </>
                     )}
                  </div>
               </>
            )}
         </div>

         {/* =====================================================================
             2. TABLET & DESKTOP (>= 768px): Fluid Breadcrumb Selectors (min-w-0)
            ===================================================================== */}
         <div className="hidden min-w-0 flex-1 items-center gap-1.5 md:flex lg:gap-2">
            {/* Company Switcher / Indicator */}
            {canSwitchCompany ? (
               <>
                  <div className="relative min-w-0 max-w-44 lg:max-w-52 xl:max-w-60">
                     <button
                        type="button"
                        onClick={() => setOpenMenu((prev) => (prev === 'company' ? null : 'company'))}
                        aria-expanded={openMenu === 'company'}
                        title={company?.name ?? translate('company_switcher.placeholder')}
                        className="inline-flex h-9 w-full min-w-0 items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-xs lg:text-sm font-medium text-foreground transition-colors hover:bg-muted cursor-pointer"
                     >
                        <Building2 className="size-3.5 shrink-0 text-primary lg:size-4" />
                        <span className="min-w-0 flex-1 truncate text-left">
                           {company?.name ?? translate('company_switcher.placeholder')}
                        </span>
                        <ChevronDown className="size-3.5 shrink-0 text-muted-foreground" />
                     </button>

                     {openMenu === 'company' && (
                        <div className="absolute left-0 top-full z-50 mt-1.5 w-76 overflow-hidden rounded-xl border border-border bg-popover shadow-lg">
                           <div className="border-b border-border px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                              {translate('company_switcher.label')} ({companies.length})
                           </div>
                           {companies.length > 6 && (
                              <div className="border-b border-border p-2">
                                 <div className="flex h-8 items-center gap-2 rounded-md border border-input bg-background px-2.5">
                                    <Search className="size-3.5 shrink-0 text-muted-foreground" />
                                    <input
                                       type="search"
                                       value={companySearch}
                                       onChange={(e) => setCompanySearch(e.target.value)}
                                       placeholder={translate('context_switcher.search_company')}
                                       className="w-full min-w-0 bg-transparent text-xs text-foreground placeholder:text-muted-foreground"
                                    />
                                 </div>
                              </div>
                           )}
                           <div className="max-h-72 overflow-y-auto p-1">
                              {filteredCompanies.map((item) => {
                                 const active = item.id === company?.id;
                                 return (
                                    <button
                                       key={item.id}
                                       type="button"
                                       onClick={() => {
                                          closeAllMenus();
                                          if (!active) {
                                             router.push(ROUTE.ADMIN.HOME(item.id));
                                          }
                                       }}
                                       className={`flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-2 text-left text-sm transition-colors cursor-pointer ${
                                          active
                                             ? 'bg-accent font-medium text-accent-foreground'
                                             : 'text-foreground hover:bg-muted'
                                       }`}
                                    >
                                       <span className="truncate">{item.name}</span>
                                       {active && <Check className="size-4 shrink-0 text-primary" />}
                                    </button>
                                 );
                              })}
                           </div>
                        </div>
                     )}
                  </div>
                  <span
                     className="shrink-0 text-muted-foreground/45"
                     aria-hidden
                  >
                     /
                  </span>
               </>
            ) : (
               company && (
                  <>
                     <div
                        title={company.name}
                        className="hidden min-w-0 max-w-44 items-center gap-1.5 rounded-lg bg-muted/70 px-2.5 py-1.5 text-xs font-medium text-muted-foreground xl:inline-flex"
                     >
                        <Building2 className="size-3.5 shrink-0 text-primary" />
                        <span className="truncate text-foreground">{company.name}</span>
                     </div>
                     <span
                        className="hidden shrink-0 text-muted-foreground/45 xl:inline"
                        aria-hidden
                     >
                        /
                     </span>
                  </>
               )
            )}

            {/* Event Switcher */}
            <div className="relative min-w-0 max-w-52 lg:max-w-60 xl:max-w-72">
               <button
                  type="button"
                  onClick={() => setOpenMenu((prev) => (prev === 'event' ? null : 'event'))}
                  aria-expanded={openMenu === 'event'}
                  title={selectedEvent ? selectedEvent.name : translate('context_switcher.no_event')}
                  className="inline-flex h-9 w-full min-w-0 items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-xs lg:text-sm font-medium text-foreground transition-colors hover:bg-muted cursor-pointer"
               >
                  <Calendar className="size-3.5 shrink-0 text-muted-foreground lg:size-4" />
                  {selectedEvent && <span className={`size-1.5 shrink-0 rounded-full ${activeEventDot}`} />}
                  <span className="min-w-0 flex-1 truncate text-left">
                     {selectedEvent ? selectedEvent.name : translate('context_switcher.no_event')}
                  </span>
                  <ChevronDown className="size-3.5 shrink-0 text-muted-foreground" />
               </button>

               {openMenu === 'event' && (
                  <div className="absolute left-0 top-full z-50 mt-1.5 w-76 overflow-hidden rounded-xl border border-border bg-popover shadow-lg">
                     <div className="border-b border-border px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                        {translate('context_switcher.event_heading')} ({events.length})
                     </div>
                     <div className="max-h-72 overflow-y-auto p-1">
                        {events.length === 0 ? (
                           <p className="px-2.5 py-3 text-xs text-muted-foreground">
                              {translate('context_switcher.empty_events')}
                           </p>
                        ) : (
                           events.map((item) => {
                              const active = item.id === selectedEvent?.id;
                              const dotTone =
                                 (item.status ? EVENT_STATUS_DOT[item.status] : undefined) ??
                                 'bg-muted-foreground/40';
                              return (
                                 <button
                                    key={item.id}
                                    type="button"
                                    onClick={() => {
                                       closeAllMenus();
                                       onSelectEvent?.(item.id);
                                    }}
                                    className={`flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-2 text-left text-sm transition-colors cursor-pointer ${
                                       active
                                          ? 'bg-accent font-medium text-accent-foreground'
                                          : 'text-foreground hover:bg-muted'
                                    }`}
                                 >
                                    <span className="flex min-w-0 items-center gap-2">
                                       <span className={`size-2 shrink-0 rounded-full ${dotTone}`} />
                                       <span className="truncate">{item.name}</span>
                                    </span>
                                    {active && <Check className="size-4 shrink-0 text-primary" />}
                                 </button>
                              );
                           })
                        )}
                     </div>
                     {onCreateEvent && (
                        <div className="border-t border-border p-1">
                           <button
                              type="button"
                              onClick={() => {
                                 closeAllMenus();
                                 onCreateEvent();
                              }}
                              className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-sm font-medium text-primary transition-colors hover:bg-accent cursor-pointer"
                           >
                              <Plus className="size-4 shrink-0" />
                              <span>{translate('context_switcher.create_event')}</span>
                           </button>
                        </div>
                     )}
                  </div>
               )}
            </div>

            {/* Game Switcher */}
            {selectedEvent && (
               <>
                  <span
                     className="shrink-0 text-muted-foreground/45"
                     aria-hidden
                  >
                     /
                  </span>
                  <div className="relative min-w-0 max-w-44 lg:max-w-52 xl:max-w-64">
                     <button
                        type="button"
                        onClick={() => setOpenMenu((prev) => (prev === 'game' ? null : 'game'))}
                        aria-expanded={openMenu === 'game'}
                        title={selectedGame ? selectedGame.name : translate('context_switcher.no_game')}
                        className="inline-flex h-9 w-full min-w-0 items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-xs lg:text-sm font-medium text-foreground transition-colors hover:bg-muted cursor-pointer"
                     >
                        <Gamepad2 className="size-3.5 shrink-0 text-muted-foreground lg:size-4" />
                        {selectedGame && <span className={`size-1.5 shrink-0 rounded-full ${activeGameDot}`} />}
                        <span className="min-w-0 flex-1 truncate text-left">
                           {selectedGame ? selectedGame.name : translate('context_switcher.no_game')}
                        </span>
                        <ChevronDown className="size-3.5 shrink-0 text-muted-foreground" />
                     </button>

                     {openMenu === 'game' && (
                        <div className="absolute right-0 xl:left-0 xl:right-auto top-full z-50 mt-1.5 w-76 overflow-hidden rounded-xl border border-border bg-popover shadow-lg">
                           <div className="border-b border-border px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                              {translate('context_switcher.game_heading')} ({games.length})
                           </div>
                           <div className="max-h-72 overflow-y-auto p-1">
                              {games.length === 0 ? (
                                 <p className="px-2.5 py-3 text-xs text-muted-foreground">
                                    {translate('context_switcher.empty_games')}
                                 </p>
                              ) : (
                                 games.map((item) => {
                                    const active = item.id === selectedGame?.id;
                                    const dotTone =
                                       (item.status ? GAME_STATUS_DOT[item.status] : undefined) ??
                                       'bg-muted-foreground/40';
                                    return (
                                       <button
                                          key={item.id}
                                          type="button"
                                          onClick={() => {
                                             closeAllMenus();
                                             onSelectGame?.(item.id);
                                          }}
                                          className={`flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-2 text-left text-sm transition-colors cursor-pointer ${
                                             active
                                                ? 'bg-accent font-medium text-accent-foreground'
                                                : 'text-foreground hover:bg-muted'
                                          }`}
                                       >
                                          <span className="flex min-w-0 items-center gap-2">
                                             <span className={`size-2 shrink-0 rounded-full ${dotTone}`} />
                                             <span className="truncate">{item.name}</span>
                                          </span>
                                          {active && <Check className="size-4 shrink-0 text-primary" />}
                                       </button>
                                    );
                                 })
                              )}
                           </div>
                           {onCreateGame && (
                              <div className="border-t border-border p-1">
                                 <button
                                    type="button"
                                    onClick={() => {
                                       closeAllMenus();
                                       onCreateGame();
                                    }}
                                    className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-sm font-medium text-primary transition-colors hover:bg-accent cursor-pointer"
                                 >
                                    <Plus className="size-4 shrink-0" />
                                    <span>{translate('context_switcher.create_game')}</span>
                                 </button>
                              </div>
                           )}
                        </div>
                     )}
                  </div>
               </>
            )}
         </div>
      </div>
   );
}
