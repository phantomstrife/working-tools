'use client';

import { ArrowRight, Building2, Search, SearchX } from 'lucide-react';

import { StatusBadge } from '@admin-web/components/status-badge';

import { useLogic } from './use-logic';
import { useStyle } from './use-style';

import type * as Types from './type';

export const CompanySelector: AdminWeb.Component<Types.Properties> = (properties) => {
   const { param, func } = useLogic(properties);
   const { root, grid, empty } = useStyle;

   return (
      <section className={root.wrapper}>
         <div className={root.header}>
            <div className={root.title_group}>
               <div className={root.title_row}>
                  <h1 className={root.title}>{func.translate('directory_title')}</h1>
                  <span className={root.count_pill}>{param.companies.length}</span>
               </div>
               <p className={root.subtitle}>{func.translate('directory_subtitle')}</p>
            </div>

            <div className={root.search_box}>
               <Search
                  className={root.search_icon}
                  aria-hidden
               />
               <input
                  type="search"
                  value={param.search}
                  onChange={(e) => func.setSearch(e.target.value)}
                  placeholder={func.translate('search_placeholder')}
                  className={root.search_input}
               />
            </div>
         </div>

         {param.filteredCompanies.length === 0 ? (
            <div className={empty.card}>
               <span className={empty.icon}>
                  <SearchX className="size-5" />
               </span>
               <p className={empty.title}>{func.translate('empty_title')}</p>
               <p className={empty.desc}>{func.translate('empty_desc')}</p>
            </div>
         ) : (
            <div className={grid.wrapper}>
               {param.filteredCompanies.map((company) => (
                  <button
                     key={company.id}
                     type="button"
                     onClick={() => func.handleSelectCompany(company.id)}
                     className={grid.card}
                  >
                     <div className={grid.top}>
                        <div className={grid.brand}>
                           <span className={grid.logo_box}>
                              {company.logo_url ? (
                                 <img
                                    src={company.logo_url}
                                    alt={company.name}
                                    className={grid.logo_img}
                                 />
                              ) : (
                                 <Building2 className="size-5" />
                              )}
                           </span>
                           <div className="min-w-0">
                              <p className={grid.name}>{company.name}</p>
                              <p className={grid.meta}>
                                 {company.industry || func.translate('no_industry')}
                              </p>
                           </div>
                        </div>

                        {company.status && (
                           <StatusBadge status={company.status}>
                              {func.translate(`statuses.${company.status}`)}
                           </StatusBadge>
                        )}
                     </div>

                     <div className={grid.footer}>
                        <span className="num truncate">
                           {company.tax_code
                              ? `${func.translate('tax_prefix')}: ${company.tax_code}`
                              : func.translate('no_tax_code')}
                        </span>
                        <span className={grid.cta}>
                           {func.translate('open_workspace')}
                           <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                        </span>
                     </div>
                  </button>
               ))}
            </div>
         )}
      </section>
   );
};
