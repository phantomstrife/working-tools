'use client';

import { Building2, CircleAlert } from 'lucide-react';

import { CopyButton } from '@admin-web/components/copy-button';
import { StatusBadge } from '@admin-web/components/status-badge';
import { CompanyEditForm } from '@admin-web/features/company/edit-form';

import { useLogic } from './use-logic';
import { useStyle } from './use-style';

import type * as Types from './type';

export const CompanyInfoCard: AdminWeb.Component<Types.Properties> = (properties) => {
   const { state, func } = useLogic(properties);
   const { root, header, completeness, fields } = useStyle;

   const profileFields: Types.ProfileField[] = [
      {
         key: 'industry',
         label: func.translate('industry'),
         value: state.company.industry,
      },
      {
         key: 'tax_code',
         label: func.translate('tax_code'),
         value: state.company.tax_code,
         copyable: true,
      },
      {
         key: 'contact_person',
         label: func.translate('contact_person'),
         value: state.company.contact_person,
      },
      {
         key: 'contact_email',
         label: func.translate('contact_email'),
         value: state.company.contact_email,
         copyable: true,
      },
      {
         key: 'contact_phone',
         label: func.translate('contact_phone'),
         value: state.company.contact_phone,
         copyable: true,
      },
      {
         key: 'address',
         label: func.translate('contact_address'),
         value: state.company.address,
      },
   ];

   const missingFields = profileFields.filter((field) => !field.value?.trim());
   const filledCount = profileFields.length - missingFields.length;

   return (
      <section className={root.wrapper}>
         <div className={header.wrapper}>
            <div className={header.left}>
               <span className={header.logo_box}>
                  {state.company.logo_url ? (
                     <img
                        src={state.company.logo_url}
                        className={header.logo_img}
                        width={48}
                        height={48}
                        alt={state.company.name}
                     />
                  ) : (
                     <Building2
                        className={header.logo_icon}
                        aria-hidden
                     />
                  )}
               </span>
               <div className={header.title_group}>
                  <h2 className={header.name}>{state.company.name}</h2>
                  <StatusBadge
                     className="w-fit"
                     status={state.company.status ?? 'SUSPENDED'}
                  >
                     {func.translate(`statuses.${state.company.status ?? 'SUSPENDED'}`)}
                  </StatusBadge>
               </div>
            </div>

            <CompanyEditForm
               company={state.company}
               triggerLabel={func.translate('update')}
               onUpdate={func.handleCompanyUpdated}
            />
         </div>

         {missingFields.length > 0 && (
            <div className={completeness.banner}>
               <div className={completeness.left}>
                  <CircleAlert
                     className={completeness.icon}
                     aria-hidden
                  />
                  <div className="min-w-0">
                     <p className={completeness.title}>
                        {func.translate('completeness_title', {
                           filled: filledCount,
                           total: profileFields.length,
                        })}
                     </p>
                     <p className={completeness.desc}>
                        {func.translate('completeness_missing', {
                           fields: missingFields.map((f) => f.label.toLowerCase()).join(', '),
                        })}
                     </p>
                  </div>
               </div>

               <CompanyEditForm
                  variant="primary"
                  className="self-start sm:self-auto"
                  company={state.company}
                  triggerLabel={func.translate('complete_action')}
                  onUpdate={func.handleCompanyUpdated}
               />
            </div>
         )}

         <dl className={fields.grid}>
            {profileFields.map((field) => {
               const hasValue = Boolean(field.value?.trim());

               return (
                  <div
                     key={field.key}
                     className={fields.item({ spanFull: Boolean(field.spanFull) })}
                  >
                     <dt className={fields.label}>{field.label}</dt>
                     <dd className={fields.value({ isEmpty: !hasValue })}>
                        <span className="truncate">{hasValue ? field.value : func.translate('not_specified')}</span>
                        {field.copyable && hasValue && field.value && <CopyButton value={field.value} />}
                     </dd>
                  </div>
               );
            })}
         </dl>
      </section>
   );
};
