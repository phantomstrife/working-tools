'use client';

import Link from 'next/link';
import { ArrowRight, CalendarDays, ClipboardList, Kanban, UsersRound } from 'lucide-react';

import { ROUTE } from '@admin-web/routes/constants';

import { useLogic } from './use-logic';
import { useStyle } from './use-style';

import type * as Types from './type';

export const MemberHomeOverview: AdminWeb.Component<Types.Properties> = (properties) => {
   const { param, func } = useLogic(properties);
   const { root, header, teams } = useStyle;

   return (
      <div className={root.wrapper}>
         <section className={header.card}>
            <div className={header.text}>
               <h1 className={header.title}>{func.translate('title')}</h1>
               <p className={header.subtitle}>{func.translate('subtitle', { name: param.fullName })}</p>
            </div>
            <div className={header.actions}>
               <Link
                  href={ROUTE.MEMBER.SUBMISSIONS}
                  className={header.cta_link}
               >
                  <ClipboardList size={16} />
                  <span>{func.translate('open_submissions')}</span>
                  <ArrowRight size={15} />
               </Link>
               <Link
                  href={ROUTE.MEMBER.KANBAN}
                  className={header.secondary_link}
               >
                  <Kanban size={16} />
                  <span>{func.translate('open_kanban')}</span>
               </Link>
               <Link
                  href={ROUTE.MEMBER.CALENDAR}
                  className={header.secondary_link}
               >
                  <CalendarDays size={16} />
                  <span>{func.translate('open_calendar')}</span>
               </Link>
            </div>
         </section>

         <section className={teams.card}>
            <div className={teams.heading_row}>
               <UsersRound size={18} />
               <h2>{func.translate('teams_label', { count: param.teams.length })}</h2>
            </div>

            {param.teams.length === 0 ? (
               <p className={teams.empty}>{func.translate('no_teams')}</p>
            ) : (
               <div className={teams.grid}>
                  {param.teams.map((team) => (
                     <div
                        key={team.id}
                        className={teams.item}
                     >
                        <div className={teams.item_top}>
                           <span className={teams.item_name}>{team.name}</span>
                           <span className={teams.item_slug}>{team.slug}</span>
                        </div>
                        {team.description && <p className={teams.item_desc}>{team.description}</p>}
                     </div>
                  ))}
               </div>
            )}
         </section>
      </div>
   );
};
