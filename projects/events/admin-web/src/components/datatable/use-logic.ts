import { useCallback, useEffect, useMemo, useRef } from 'react';

import { useDeepState } from '@admin-web/hooks/deep-state';
import { useTranslate } from '@admin-web/locale';

import { PAGE_SIZE_OPTIONS } from './constants';

import type * as Types from './type';

const COLUMN_STORAGE_PREFIX = 'admin-web:datatable-columns:v1:';

function buildDefaultHiddenMap<T>(columns: Types.Column<T>[]): Record<string, boolean> {
   const map: Record<string, boolean> = {};
   for (const col of columns) {
      const canHide = col.hideable ?? col.key !== 'actions';
      if (canHide && col.defaultHidden) {
         map[col.key] = true;
      }
   }
   return map;
}

function resolveOrderedColumns<T>(dataColumns: Types.Column<T>[], orderKeys: string[]): Types.Column<T>[] {
   if (orderKeys.length === 0) {
      return dataColumns;
   }

   const byKey = new Map<string, Types.Column<T>>();
   for (const col of dataColumns) {
      byKey.set(col.key, col);
   }

   const ordered: Types.Column<T>[] = [];
   const visited = new Set<string>();

   for (const key of orderKeys) {
      const col = byKey.get(key);
      if (col && !visited.has(key)) {
         ordered.push(col);
         visited.add(key);
      }
   }

   for (const col of dataColumns) {
      if (!visited.has(col.key)) {
         ordered.push(col);
      }
   }

   return ordered;
}

export function useLogic<T>(properties: Types.Properties<T>) {
   const {
      title,
      totalCount = 0,
      rowKey,
      columnStorageKey,
      tools = [],
      data = [],
      columns = [],
      pagination,
      isLoading = false,
   } = properties;

   const columnMenuRef = useRef<HTMLDivElement>(null);

   const { translate } = useTranslate({
      prefix: 'components.datatable',
   });

   const [state, setState] = useDeepState<Types.State<T>>({
      page: pagination ? pagination.page : 1,
      pageSize: pagination ? pagination.pageSize : PAGE_SIZE_OPTIONS[0],
      selectedMap: {},
      hiddenColumnsMap: buildDefaultHiddenMap(columns),
      columnOrder: [],
      isColumnMenuOpen: false,
   });

   const persistColumnPreferences = useCallback(
      (nextHiddenMap: Record<string, boolean>, nextOrder: string[]) => {
         if (!columnStorageKey || typeof window === 'undefined') {
            return;
         }

         try {
            const hiddenKeys = Object.keys(nextHiddenMap).filter((key) => Boolean(nextHiddenMap[key]));
            window.localStorage.setItem(
               `${COLUMN_STORAGE_PREFIX}${columnStorageKey}`,
               JSON.stringify({
                  hiddenKeys,
                  columnOrder: nextOrder,
               }),
            );
         } catch {
            // Ignore storage quota / private mode errors
         }
      },
      [columnStorageKey],
   );

   useEffect(() => {
      if (!columnStorageKey || typeof window === 'undefined') {
         return;
      }

      try {
         const raw = window.localStorage.getItem(`${COLUMN_STORAGE_PREFIX}${columnStorageKey}`);
         if (!raw) {
            return;
         }

         const parsed = JSON.parse(raw) as { hiddenKeys?: unknown; columnOrder?: unknown };

         const allowedHideableKeys = new Set(
            columns.filter((col) => col.hideable ?? col.key !== 'actions').map((col) => col.key),
         );
         const allowedOrderKeys = new Set(
            columns.filter((col) => col.key !== 'actions').map((col) => col.key),
         );

         const restoredMap: Record<string, boolean> = {};
         if (Array.isArray(parsed?.hiddenKeys)) {
            for (const item of parsed.hiddenKeys) {
               if (typeof item === 'string' && allowedHideableKeys.has(item)) {
                  restoredMap[item] = true;
               }
            }
         }

         const restoredOrder: string[] = [];
         if (Array.isArray(parsed?.columnOrder)) {
            for (const item of parsed.columnOrder) {
               if (typeof item === 'string' && allowedOrderKeys.has(item)) {
                  restoredOrder.push(item);
               }
            }
         }

         setState({
            hiddenColumnsMap: restoredMap,
            columnOrder: restoredOrder,
         });
      } catch {
         // Ignore malformed storage data
      }
   }, [columnStorageKey, columns, setState]);

   useEffect(() => {
      if (!state.isColumnMenuOpen) {
         return;
      }

      const handlePointerDown = (event: MouseEvent) => {
         if (columnMenuRef.current && !columnMenuRef.current.contains(event.target as Node)) {
            setState({ isColumnMenuOpen: false });
         }
      };

      const handleKeyDown = (event: KeyboardEvent) => {
         if (event.key === 'Escape') {
            setState({ isColumnMenuOpen: false });
         }
      };

      document.addEventListener('mousedown', handlePointerDown);
      document.addEventListener('keydown', handleKeyDown);

      return () => {
         document.removeEventListener('mousedown', handlePointerDown);
         document.removeEventListener('keydown', handleKeyDown);
      };
   }, [setState, state.isColumnMenuOpen]);

   const hasColumnToggle = Boolean(columnStorageKey);

   const baseDataColumns = useMemo(
      () => columns.filter((col) => col.key !== 'actions'),
      [columns],
   );

   const actionColumns = useMemo(
      () => columns.filter((col) => col.key === 'actions'),
      [columns],
   );

   const toggleableColumns = useMemo(
      () =>
         hasColumnToggle
            ? resolveOrderedColumns(baseDataColumns, state.columnOrder)
            : baseDataColumns,
      [baseDataColumns, hasColumnToggle, state.columnOrder],
   );

   const isCustomOrder = useMemo(() => {
      if (!hasColumnToggle || state.columnOrder.length === 0) {
         return false;
      }
      return toggleableColumns.some((col, index) => col.key !== baseDataColumns[index]?.key);
   }, [baseDataColumns, hasColumnToggle, state.columnOrder.length, toggleableColumns]);

   const visibleColumns = useMemo(() => {
      if (!hasColumnToggle) {
         return columns;
      }

      const visibleDataCols = toggleableColumns.filter((col) => {
         const canHide = col.hideable ?? true;
         if (!canHide) {
            return true;
         }
         return !state.hiddenColumnsMap[col.key];
      });

      return [...visibleDataCols, ...actionColumns];
   }, [actionColumns, columns, hasColumnToggle, state.hiddenColumnsMap, toggleableColumns]);

   const hiddenColumnCount = useMemo(
      () =>
         toggleableColumns.filter(
            (col) => (col.hideable ?? true) && Boolean(state.hiddenColumnsMap[col.key]),
         ).length,
      [state.hiddenColumnsMap, toggleableColumns],
   );

   const visibleDataColumnCount = toggleableColumns.length - hiddenColumnCount;
   const hasCustomColumnConfig = hiddenColumnCount > 0 || isCustomOrder;

   const handleToggleColumnMenu = useCallback(() => {
      setState({ isColumnMenuOpen: !state.isColumnMenuOpen });
   }, [setState, state.isColumnMenuOpen]);

   const handleToggleColumn = useCallback(
      (columnKey: string) => {
         const targetCol = columns.find((col) => col.key === columnKey);
         if (!targetCol || !(targetCol.hideable ?? targetCol.key !== 'actions')) {
            return;
         }

         const isCurrentlyHidden = Boolean(state.hiddenColumnsMap[columnKey]);

         // Keep at least 1 data column visible
         if (!isCurrentlyHidden && visibleDataColumnCount <= 1) {
            return;
         }

         const nextMap = { ...state.hiddenColumnsMap };
         if (isCurrentlyHidden) {
            delete nextMap[columnKey];
         } else {
            nextMap[columnKey] = true;
         }

         setState({ hiddenColumnsMap: nextMap });
         persistColumnPreferences(nextMap, state.columnOrder);
      },
      [
         columns,
         persistColumnPreferences,
         setState,
         state.columnOrder,
         state.hiddenColumnsMap,
         visibleDataColumnCount,
      ],
   );

   const handleMoveColumn = useCallback(
      (columnKey: string, direction: 'up' | 'down') => {
         const currentOrder = toggleableColumns.map((col) => col.key);
         const currentIndex = currentOrder.indexOf(columnKey);
         if (currentIndex === -1) {
            return;
         }

         const targetIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
         if (targetIndex < 0 || targetIndex >= currentOrder.length) {
            return;
         }

         const nextOrder = [...currentOrder];
         const [moved] = nextOrder.splice(currentIndex, 1);
         nextOrder.splice(targetIndex, 0, moved);

         setState({ columnOrder: nextOrder });
         persistColumnPreferences(state.hiddenColumnsMap, nextOrder);
      },
      [persistColumnPreferences, setState, state.hiddenColumnsMap, toggleableColumns],
   );

   const handleResetColumns = useCallback(() => {
      const nextMap = buildDefaultHiddenMap(columns);
      const nextOrder: string[] = [];
      setState({
         hiddenColumnsMap: nextMap,
         columnOrder: nextOrder,
      });
      persistColumnPreferences(nextMap, nextOrder);
   }, [columns, persistColumnPreferences, setState]);

   const hasBatchSelect = useMemo(() => tools.some((tool) => Boolean(tool.batchSelect)), [tools]);

   const resolveRowKey = useCallback(
      (row: T, fallbackIndex = 0): string => {
         if (typeof rowKey === 'function') {
            return rowKey(row);
         }

         if (typeof rowKey === 'string' && row && typeof row === 'object' && rowKey in row) {
            return String((row as Record<string, unknown>)[rowKey]);
         }

         if (row && typeof row === 'object' && 'id' in row && (row as Record<string, unknown>).id !== undefined) {
            return String((row as Record<string, unknown>).id);
         }

         return `datatable-row-${fallbackIndex}`;
      },
      [rowKey],
   );

   const currentPage = pagination ? pagination.page : state.page;
   const currentPageSize = pagination ? pagination.pageSize : state.pageSize;

   const totalPages = Math.max(1, Math.ceil(totalCount / currentPageSize));
   const safePage = Math.min(currentPage, totalPages);

   const displayData = useMemo(() => {
      if (pagination) {
         return data;
      }

      const start = (safePage - 1) * currentPageSize;
      return data.slice(start, start + currentPageSize);
   }, [data, pagination, safePage, currentPageSize]);

   const selectedKeys = useMemo(() => Object.keys(state.selectedMap), [state.selectedMap]);
   const selectedSet = useMemo(() => new Set(selectedKeys), [selectedKeys]);

   const currentPageEntries = useMemo(() => {
      if (!hasBatchSelect) {
         return [];
      }

      return displayData.map((row, index) => ({
         key: resolveRowKey(row, index),
         row,
      }));
   }, [displayData, hasBatchSelect, resolveRowKey]);

   const isAllCurrentPageSelected =
      currentPageEntries.length > 0 && currentPageEntries.every((entry) => selectedSet.has(entry.key));

   const isSomeCurrentPageSelected =
      !isAllCurrentPageSelected && currentPageEntries.some((entry) => selectedSet.has(entry.key));

   const handleToggleAll = () => {
      if (!hasBatchSelect) {
         return;
      }

      const nextMap = { ...state.selectedMap };

      if (isAllCurrentPageSelected) {
         currentPageEntries.forEach((entry) => {
            delete nextMap[entry.key];
         });
      } else {
         currentPageEntries.forEach((entry) => {
            nextMap[entry.key] = entry.row;
         });
      }

      setState({
         selectedMap: nextMap,
      });
   };

   const handleToggleRow = (row: T, index: number) => {
      if (!hasBatchSelect) {
         return;
      }

      const key = resolveRowKey(row, index);
      const nextMap = { ...state.selectedMap };

      if (key in nextMap) {
         delete nextMap[key];
      } else {
         nextMap[key] = row;
      }

      setState({
         selectedMap: nextMap,
      });
   };

   const handleClearSelection = useCallback(() => {
      setState({
         selectedMap: {},
      });
   }, [setState]);

   const handleToolClick = (action: Types.Tool<T>) => {
      if (action.batchSelect) {
         const selectedRows = Object.values(state.selectedMap);

         if (selectedRows.length === 0) {
            return;
         }

         void action.onClick(selectedRows, handleClearSelection);
         return;
      }

      action.onClick();
   };

   const handleLimitChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
      const nextSize = Number(event.target.value);

      setState({
         page: 1,
         pageSize: nextSize,
      });

      pagination?.onPageSizeChange?.(nextSize);
   };

   const handlePageChange = (nextPage: number) => {
      if (nextPage < 1 || nextPage > totalPages || nextPage === safePage) {
         return;
      }

      setState({
         page: nextPage,
      });

      pagination?.onPageChange?.(nextPage);
   };

   return {
      columnMenuRef,
      param: {
         title,
         tools,
         displayData,
         visibleColumns,
         toggleableColumns,
         hasColumnToggle,
         isColumnMenuOpen: state.isColumnMenuOpen,
         hiddenColumnsMap: state.hiddenColumnsMap,
         hiddenColumnCount,
         hasCustomColumnConfig,
         visibleDataColumnCount,
         totalDataColumnCount: toggleableColumns.length,
         totalCount,
         totalPages,
         totalColumns: visibleColumns.length + (hasBatchSelect ? 1 : 0),
         safePage,
         pageSize: currentPageSize,
         rangeStart: totalCount === 0 ? 0 : (safePage - 1) * currentPageSize + 1,
         rangeEnd: Math.min(totalCount, safePage * currentPageSize),
         isLoading,
         isPrevDisabled: isLoading || safePage <= 1,
         isNextDisabled: isLoading || safePage >= totalPages,
         hasBatchSelect,
         selectedSet,
         selectedCount: selectedKeys.length,
         isAllCurrentPageSelected,
         isSomeCurrentPageSelected,
         isSelectAllDisabled: isLoading || currentPageEntries.length === 0,
      },
      func: {
         translate,
         resolveRowKey,
         handleToolClick,
         handleLimitChange,
         handlePageChange,
         handleToggleAll,
         handleToggleRow,
         handleClearSelection,
         handleToggleColumnMenu,
         handleToggleColumn,
         handleMoveColumn,
         handleResetColumns,
      },
   };
}
