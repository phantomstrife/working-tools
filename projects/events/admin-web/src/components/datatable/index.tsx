'use client';

import { ArrowDown, ArrowUp, Check, ChevronLeft, ChevronRight, Columns3, Search, X } from 'lucide-react';

import { PAGE_SIZE_OPTIONS, SKELETONS } from '@admin-web/components/datatable/constants';

import { useLogic } from './use-logic';
import { useStyle } from './use-style';
import type * as Types from './type';

export const DataTable = <T,>(properties: Types.Properties<T>) => {
   const { className, compact = false, searchTool, filterTools = [] } = properties;

   const { columnMenuRef, param, func } = useLogic(properties);
   const { root, header, toolbar, table, pagination } = useStyle;

   const showToolbar = Boolean(searchTool) || filterTools.length > 0 || param.hasColumnToggle;

   return (
      <div className={root.wrapper({ className })}>
         <div className={header.wrapper}>
            <div className={header.title.wrapper}>
               <h3 className={header.title.text}>{param.title}</h3>
               <span className={header.title.badge}>{param.totalCount}</span>
               {param.hasBatchSelect && param.selectedCount > 0 && (
                  <span className={header.title.selected_badge}>
                     {func.translate('selected_count', { count: param.selectedCount })}
                     <button
                        type="button"
                        aria-label="Clear selection"
                        className={header.title.clear_button}
                        onClick={func.handleClearSelection}
                     >
                        <X className={header.title.clear_icon} />
                     </button>
                  </span>
               )}
            </div>
            {param.tools.length > 0 && (
               <div className={header.tools.wrapper}>
                  {param.tools.map((action) => {
                     const IconComponent = action.icon;
                     const isDisabled =
                        Boolean(action.disabled) || (Boolean(action.batchSelect) && param.selectedCount === 0);
                     const label =
                        action.batchSelect && param.selectedCount > 0
                           ? `${action.label} (${param.selectedCount})`
                           : action.label;

                     return (
                        <button
                           key={action.key}
                           type="button"
                           disabled={isDisabled}
                           onClick={() => func.handleToolClick(action)}
                           className={header.tools.button({
                              variant: action.variant ?? 'secondary',
                              disabled: isDisabled,
                           })}
                        >
                           {IconComponent && <IconComponent className={header.tools.icon} />}
                           <span className={header.tools.label}>{label}</span>
                        </button>
                     );
                  })}
               </div>
            )}
         </div>

         {showToolbar && (
            <div className={toolbar.wrapper}>
               {searchTool && (
                  <div className={toolbar.search.wrapper}>
                     <Search className={toolbar.search.icon} />
                     <input
                        type="search"
                        className={toolbar.search.input}
                        placeholder={searchTool.placeholder ?? func.translate('search_placeholder')}
                        onChange={searchTool.onChange}
                     />
                  </div>
               )}

               {filterTools.length > 0 && (
                  <div className={toolbar.filter.wrapper}>
                     {filterTools.map((tool, index) => (
                        <select
                           key={`datatable-filter-${index}`}
                           className={toolbar.filter.select}
                           onChange={tool.onChange}
                        >
                           <option value="">{func.translate('all_records')}</option>
                           {tool.options.map((item) => (
                              <optgroup
                                 key={`datable-option-group-${item.label}`}
                                 label={item.label}
                              >
                                 {item.options.map((option) => (
                                    <option
                                       key={option.value}
                                       value={option.value}
                                    >
                                       {option.label}
                                    </option>
                                 ))}
                              </optgroup>
                           ))}
                        </select>
                     ))}
                  </div>
               )}

               {param.hasColumnToggle && (
                  <div
                     ref={columnMenuRef}
                     className={toolbar.columns.wrapper}
                  >
                     <button
                        type="button"
                        aria-expanded={param.isColumnMenuOpen}
                        onClick={func.handleToggleColumnMenu}
                        className={toolbar.columns.trigger({ hasHidden: param.hasCustomColumnConfig })}
                     >
                        <Columns3 className="size-4 shrink-0" />
                        <span>{func.translate('columns_toggle')}</span>
                        <span className={toolbar.columns.count_pill}>
                           {param.visibleDataColumnCount}/{param.totalDataColumnCount}
                        </span>
                     </button>

                     {param.isColumnMenuOpen && (
                        <div className={toolbar.columns.popover}>
                           <div className={toolbar.columns.popover_header}>
                              <span className={toolbar.columns.popover_title}>
                                 {func.translate('columns_menu_title')}
                              </span>
                              <button
                                 type="button"
                                 disabled={!param.hasCustomColumnConfig}
                                 onClick={func.handleResetColumns}
                                 className={toolbar.columns.reset_btn}
                              >
                                 {func.translate('columns_reset')}
                              </button>
                           </div>

                           <div className={toolbar.columns.list}>
                              {param.toggleableColumns.map((col, index) => {
                                 const canHide = col.hideable ?? true;
                                 const isChecked = !canHide || !param.hiddenColumnsMap[col.key];
                                 const isLastVisible = canHide && isChecked && param.visibleDataColumnCount <= 1;
                                 const isFirst = index === 0;
                                 const isLast = index === param.toggleableColumns.length - 1;
                                 const colLabel =
                                    col.label ?? (typeof col.header === 'string' ? col.header : col.key);

                                 return (
                                    <div
                                       key={col.key}
                                       className={toolbar.columns.row}
                                    >
                                       <button
                                          type="button"
                                          role="menuitemcheckbox"
                                          aria-checked={isChecked}
                                          disabled={!canHide || isLastVisible}
                                          onClick={() => func.handleToggleColumn(col.key)}
                                          className={toolbar.columns.toggle_btn}
                                       >
                                          <span className={toolbar.columns.item_left}>
                                             <span className={toolbar.columns.check_box({ checked: isChecked })}>
                                                <Check className="size-3 stroke-[2.5]" />
                                             </span>
                                             <span className="truncate">{colLabel}</span>
                                          </span>
                                          {!canHide && (
                                             <span className={toolbar.columns.pinned_tag}>
                                                {func.translate('columns_pinned')}
                                             </span>
                                          )}
                                       </button>

                                       <div className={toolbar.columns.order_group}>
                                          <button
                                             type="button"
                                             disabled={isFirst}
                                             title={func.translate('column_move_up')}
                                             aria-label={`${func.translate('column_move_up')}: ${colLabel}`}
                                             onClick={() => func.handleMoveColumn(col.key, 'up')}
                                             className={toolbar.columns.order_btn}
                                          >
                                             <ArrowUp className="size-3.5" />
                                          </button>
                                          <button
                                             type="button"
                                             disabled={isLast}
                                             title={func.translate('column_move_down')}
                                             aria-label={`${func.translate('column_move_down')}: ${colLabel}`}
                                             onClick={() => func.handleMoveColumn(col.key, 'down')}
                                             className={toolbar.columns.order_btn}
                                          >
                                             <ArrowDown className="size-3.5" />
                                          </button>
                                       </div>
                                    </div>
                                 );
                              })}
                           </div>
                        </div>
                     )}
                  </div>
               )}
            </div>
         )}

         <div className={table.scroll_wrapper({ compact })}>
            <table className={table.wrapper}>
               <thead className={table.head.wrapper}>
                  <tr>
                     {param.hasBatchSelect && (
                        <th className={table.head.checkbox_th}>
                           <input
                              ref={(element) => {
                                 if (element) {
                                    element.indeterminate = param.isSomeCurrentPageSelected;
                                 }
                              }}
                              type="checkbox"
                              aria-label="Select all rows on current page"
                              checked={param.isAllCurrentPageSelected}
                              disabled={param.isSelectAllDisabled}
                              onChange={func.handleToggleAll}
                              className={table.checkbox({ disabled: param.isSelectAllDisabled })}
                           />
                        </th>
                     )}
                     {param.visibleColumns.map((column) => (
                        <th
                           key={`datatable-column-${column.key}`}
                           className={table.head.th({ align: column.align })}
                        >
                           {column.header}
                        </th>
                     ))}
                  </tr>
               </thead>
               <tbody className={table.body.wrapper}>
                  {param.isLoading &&
                     SKELETONS.map((_, index) => (
                        <tr
                           key={`datatable-skeleton-${index}`}
                           className={table.body.tr()}
                        >
                           {param.hasBatchSelect && (
                              <td className={table.body.checkbox_td}>
                                 <div className={table.checkbox_skeleton} />
                              </td>
                           )}
                           {param.visibleColumns.map((column) => (
                              <td
                                 key={`datatable-skeleton-${index}-column-${column.key}`}
                                 className={table.body.td({ align: column.align })}
                              >
                                 <div className={table.skeleton} />
                              </td>
                           ))}
                        </tr>
                     ))}

                  {!param.isLoading && param.displayData.length === 0 && (
                     <tr>
                        <td
                           key="datatable-column-empty-state"
                           colSpan={param.totalColumns}
                           className={table.empty_state({ compact })}
                        >
                           {func.translate('no_record')}
                        </td>
                     </tr>
                  )}

                  {!param.isLoading &&
                     param.displayData.length > 0 &&
                     param.displayData.map((row, rowIndex) => {
                        const rowKey = func.resolveRowKey(row, rowIndex);
                        const isRowSelected = param.hasBatchSelect ? param.selectedSet.has(rowKey) : false;

                        return (
                           <tr
                              key={rowKey}
                              className={table.body.tr({ selected: isRowSelected })}
                           >
                              {param.hasBatchSelect && (
                                 <td className={table.body.checkbox_td}>
                                    <input
                                       type="checkbox"
                                       aria-label={`Select row ${rowIndex + 1}`}
                                       checked={isRowSelected}
                                       onChange={() => func.handleToggleRow(row, rowIndex)}
                                       className={table.checkbox()}
                                    />
                                 </td>
                              )}
                              {param.visibleColumns.map((column) => {
                                 const raw = (row as Record<string, unknown>)[column.key];
                                 const value = raw !== null && raw !== undefined && raw !== '' ? String(raw) : '—';

                                 return (
                                    <td
                                       key={column.key}
                                       className={table.body.td({
                                          align: column.align,
                                          emphasis: Boolean(column.emphasis),
                                       })}
                                    >
                                       {column.render ? column.render(row, rowIndex) : value}
                                    </td>
                                 );
                              })}
                           </tr>
                        );
                     })}
               </tbody>
            </table>
         </div>

         <div className={pagination.wrapper}>
            <span className={pagination.summary}>
               {func.translate('sumary', {
                  start: param.rangeStart,
                  end: param.rangeEnd,
                  total: param.totalCount,
               })}
            </span>
            <div className={pagination.control.wrapper}>
               <select
                  value={param.pageSize}
                  onChange={func.handleLimitChange}
                  className={pagination.control.limit_select}
                  aria-label="Rows per page"
               >
                  {PAGE_SIZE_OPTIONS.map((size) => (
                     <option
                        key={size}
                        value={size}
                     >
                        {size} / {func.translate('page_unit')}
                     </option>
                  ))}
               </select>
               <div className={pagination.control.nav_wrapper}>
                  <button
                     type="button"
                     className={pagination.control.page_button({
                        disabled: param.isPrevDisabled,
                     })}
                     disabled={param.isPrevDisabled}
                     onClick={() => func.handlePageChange(param.safePage - 1)}
                  >
                     <ChevronLeft className={pagination.control.icon} />
                  </button>
                  <span className={pagination.control.page_indicator}>
                     {param.safePage} / {param.totalPages}
                  </span>
                  <button
                     type="button"
                     className={pagination.control.page_button({
                        disabled: param.isNextDisabled,
                     })}
                     disabled={param.isNextDisabled}
                     onClick={() => func.handlePageChange(param.safePage + 1)}
                  >
                     <ChevronRight className={pagination.control.icon} />
                  </button>
               </div>
            </div>
         </div>
      </div>
   );
};
