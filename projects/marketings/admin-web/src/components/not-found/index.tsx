'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertTriangle, ArrowLeft } from 'lucide-react';

import { useTranslate } from '@admin-web/locale';

import { useStyle } from './use-style';

import type * as Types from './type';

export const NotFound: AdminWeb.Component<Types.Properties> = (properties) => {
   const { backHref, message } = properties;
   const router = useRouter();
   const { translate } = useTranslate({ prefix: 'components.not_found' });
   const { translate: translateRoot } = useTranslate({ prefix: '' });
   const { root } = useStyle;

   const resolvedMessage = message
      ? message.startsWith('services.') || message.startsWith('features.')
         ? translateRoot(message)
         : message
      : translate('description');

   return (
      <div className={root.wrapper}>
         <div className={root.icon_box}>
            <AlertTriangle size={22} />
         </div>
         <p className={root.description}>{resolvedMessage}</p>
         {backHref ? (
            <Link
               href={backHref}
               className={root.action}
            >
               <ArrowLeft size={15} />
               <span>{translate('retry')}</span>
            </Link>
         ) : (
            <button
               type="button"
               className={root.action}
               onClick={() => router.back()}
            >
               <ArrowLeft size={15} />
               <span>{translate('retry')}</span>
            </button>
         )}
      </div>
   );
};
