export type Attendant = AdminWeb.Features.GameLuckyDraw.CheckIn.Attendant & {
   updated_at?: string | null;
};
export type Check_In_Method = AdminWeb.Database.Check_In_Method;

export type Method_Filter = 'ALL' | 'QR_SCAN' | 'MANUAL_SEARCH';

export interface Live_Stats_Snapshot {
   checkedInCount: number;
   totalCount: number;
   isRealtimeConnected: boolean;
}

export interface ImperativeHandle {
   manualRefresh: () => Promise<void>;
}

export interface Properties {
   ref?: React.Ref<ImperativeHandle>;
   gameId: string;
   isActive?: boolean;
   hideStats?: boolean;
   onStatsChange?: (snapshot: Live_Stats_Snapshot) => void;
   className?: string;
}

export interface Virtual_Item {
   attendant: Attendant;
   top: number;
   height: number;
   isFreshArrival: boolean;
   hasExtraRow: boolean;
}

export interface State {
   totalCount: number;
   checkedInCount: number;
   items: Attendant[];
   hasMore: boolean;
   isInitialLoading: boolean;
   isLoadingMore: boolean;
   isRealtimeConnected: boolean;
   isSoundEnabled: boolean;
   searchKeyword: string;
   methodFilter: Method_Filter;
   onlyHasRepresentative: boolean;
   onlyAccommodation: boolean;
   onlyHasSale: boolean;
   scrollTop: number;
   viewportHeight: number;
   unreadAboveCount: number;
   freshArrivalMap: Record<string, number>;
   nowTick: number;
}
