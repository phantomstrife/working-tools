import { create } from 'zustand';

import type * as Types from './type';

const INITIAL_STATE = {
   mode: 'NONE' as Types.WorkspaceMode,
   company: null,
   companies: [],
   isSuperAdmin: false,
   events: [],
   eventId: '',
   gameId: '',
   onSelectEvent: null,
   onSelectGame: null,
   onCreateEvent: null,
   onCreateGame: null,
};

export const useStoreAdminWorkspace = create<Types.Store>((set) => ({
   ...INITIAL_STATE,

   setWorkspace: (snapshot) => {
      set((prev) => ({
         ...prev,
         ...snapshot,
      }));
   },

   resetWorkspace: () => {
      set(INITIAL_STATE);
   },
}));
