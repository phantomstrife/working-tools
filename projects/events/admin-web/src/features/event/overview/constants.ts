import type * as Types from './type';

export const WORKSPACE_TABS: readonly { id: Types.WorkspaceTab; labelKey: string }[] = [
   { id: 'overview', labelKey: 'tabs.overview' },
   { id: 'guests', labelKey: 'tabs.guests' },
   { id: 'prizes', labelKey: 'tabs.prizes' },
   { id: 'staff', labelKey: 'tabs.staff' },
   { id: 'company', labelKey: 'tabs.company' },
];

export const WORKSPACE_STORAGE_PREFIX = 'admin-web:workspace:selection:v1:';

export const INITIAL_METRICS: Types.MetricsSnapshot = {
   checkedInCount: 0,
   totalGuestsCount: 0,
   prizeCount: 0,
   staffCount: 0,
   isSyncing: false,
};

export function isValidTab(raw: string | null | undefined): raw is Types.WorkspaceTab {
   return WORKSPACE_TABS.some((t) => t.id === raw);
}

export function pickPreferredEvent(events: Types.Events, preferredId?: string | null): Types.Event | null {
   if (events.length === 0) {
      return null;
   }

   if (preferredId) {
      const exact = events.find((item) => item.id === preferredId);
      if (exact) {
         return exact;
      }
   }

   return (
      events.find((item) => item.status === 'ONGOING') ??
      events.find((item) => item.status === 'UPCOMING') ??
      events[0] ??
      null
   );
}

export function pickPreferredGame(games: Types.Game[], preferredId?: string | null): Types.Game | null {
   if (games.length === 0) {
      return null;
   }

   if (preferredId) {
      const exact = games.find((item) => item.id === preferredId);
      if (exact) {
         return exact;
      }
   }

   return (
      games.find((item) => item.status === 'LIVE') ??
      games.find((item) => item.status === 'READY') ??
      games[0] ??
      null
   );
}
