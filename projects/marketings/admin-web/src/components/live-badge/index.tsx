'use client';

import { useTranslate } from '@admin-web/locale';

import { useStyle } from './use-style';

import type * as Types from './type';

export const LiveBadge: AdminWeb.Component<Types.Properties> = (properties) => {
   const { status, className } = properties;
   const { translate } = useTranslate({
      prefix: 'components.live_badge',
   });

   const styles = useStyle.root({ status });

   return (
      <span
         title={translate(`tooltip.${status}`)}
         className={styles.wrapper({ className })}
      >
         <span className={styles.dot()} />
         <span>{translate(`label.${status}`)}</span>
      </span>
   );
};
