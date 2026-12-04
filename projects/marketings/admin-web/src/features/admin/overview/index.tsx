'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

import { AdminSubNav } from '@admin-web/features/admin/sub-nav';

import { useLogic } from './use-logic';
import { useStyle } from './use-style';

import type * as Types from './type';

export const AdminOverview: AdminWeb.Component<Types.Properties> = (properties) => {
   const { param, func } = useLogic(properties);
   const { root, header, stats, modules } = useStyle;

   return (
      <div className={root.wrapper}>
         <AdminSubNav />

         <div className={header.wrapper}>
            <h1 className={header.title}>{func.translate('title')}</h1>
            <p className={header.subtitle}>{func.translate('subtitle')}</p>
         </div>

         <div className={stats.grid}>
            {param.statCards.map((card) => {
               const IconComponent = card.Icon;

               return (
                  <div
                     key={card.key}
                     className={stats.card}
                  >
                     <div className={stats.content}>
                        <span className={stats.label}>{card.label}</span>
                        <span className={stats.value}>{card.value}</span>
                        <span className={stats.subtext}>{card.subtext}</span>
                     </div>
                     <div className={stats.icon_box}>
                        <IconComponent size={20} />
                     </div>
                  </div>
               );
            })}
         </div>

         <div className={modules.grid}>
            {param.moduleCards.map((card) => {
               const IconComponent = card.Icon;

               return (
                  <Link
                     key={card.key}
                     href={card.href}
                     className={modules.card}
                  >
                     <div className={modules.top}>
                        <div className={modules.icon_box}>
                           <IconComponent size={20} />
                        </div>
                        <div className={modules.body}>
                           <h2 className={modules.title}>{card.title}</h2>
                           <p className={modules.description}>{card.description}</p>
                        </div>
                     </div>
                     <div className={modules.footer}>
                        <span className={modules.link_label}>
                           {func.translate('cards.open_module')}
                           <ArrowRight size={15} />
                        </span>
                     </div>
                  </Link>
               );
            })}
         </div>
      </div>
   );
};
