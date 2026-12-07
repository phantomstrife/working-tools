'use client';

import Link from 'next/link';
import { ArrowRight, HardDrive, Loader2, PlusCircle, RefreshCw } from 'lucide-react';

import { AdminSubNav } from '@admin-web/features/admin/sub-nav';

import { useLogic } from './use-logic';
import { useStyle } from './use-style';

import type * as Types from './type';

export const AdminOverview: AdminWeb.Component<Types.Properties> = (properties) => {
   const { state, param, func } = useLogic(properties);
   const { root, header, stats, modules, storage } = useStyle;

   const canEnsureSupabaseBucket =
      param.storageSummary.provider === 'supabase' &&
      param.storageSummary.configured &&
      Boolean(state.health?.bucketMissing);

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

         <section className={storage.card}>
            <div className={storage.top}>
               <div className={storage.heading_group}>
                  <div className={storage.icon_box}>
                     <HardDrive size={20} />
                  </div>
                  <div>
                     <h2 className={storage.title}>{func.translate('storage.title')}</h2>
                     <p className={storage.subtitle}>{func.translate('storage.subtitle')}</p>
                  </div>
               </div>

               <div className={storage.actions}>
                  <span className={storage.badge({ tone: param.storageTone })}>{param.storageStatusLabel}</span>

                  {canEnsureSupabaseBucket && (
                     <button
                        type="button"
                        disabled={state.isEnsuringBucket}
                        className={storage.button({
                           variant: 'primary',
                           disabled: state.isEnsuringBucket,
                        })}
                        onClick={() => void func.handleEnsureSupabaseBucket()}
                     >
                        {state.isEnsuringBucket ? (
                           <Loader2
                              size={14}
                              className={storage.spinner}
                           />
                        ) : (
                           <PlusCircle size={14} />
                        )}
                        {func.translate(`storage.ensure_bucket_${state.isEnsuringBucket}`)}
                     </button>
                  )}

                  <button
                     type="button"
                     disabled={state.isCheckingHealth}
                     className={storage.button({
                        variant: 'secondary',
                        disabled: state.isCheckingHealth,
                     })}
                     onClick={() => void func.handleCheckStorageHealth()}
                  >
                     {state.isCheckingHealth ? (
                        <Loader2
                           size={14}
                           className={storage.spinner}
                        />
                     ) : (
                        <RefreshCw size={14} />
                     )}
                     {func.translate(`storage.test_connection_${state.isCheckingHealth}`)}
                  </button>
               </div>
            </div>

            <div className={storage.meta_grid}>
               <div className={storage.meta_item}>
                  <span className={storage.meta_label}>{func.translate('storage.provider_label')}</span>
                  <span className={storage.meta_value}>
                     {func.translate(`storage.provider_${param.storageSummary.provider}`)}
                  </span>
               </div>
               <div className={storage.meta_item}>
                  <span className={storage.meta_label}>{func.translate('storage.bucket_label')}</span>
                  <span className={storage.meta_value}>
                     {param.storageSummary.bucket || func.translate('storage.not_configured')}
                     {param.storageSummary.region ? ` (${param.storageSummary.region})` : ''}
                  </span>
               </div>
               <div className={storage.meta_item}>
                  <span className={storage.meta_label}>{func.translate('storage.limit_label')}</span>
                  <span className={storage.meta_value}>
                     {func.translate('storage.limit_value', { sizeMb: param.maxFileSizeMb })}
                  </span>
               </div>
            </div>

            {param.storageSummary.missingEnv.length > 0 && (
               <p className={storage.message_box}>
                  {func.translate('storage.missing_env_note', {
                     vars: param.storageSummary.missingEnv.join(', '),
                  })}
               </p>
            )}

            {state.health && !state.health.ok && state.health.message && (
               <p className={storage.message_box}>{state.health.message}</p>
            )}
         </section>
      </div>
   );
};
