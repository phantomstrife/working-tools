'use client';

import Link from 'next/link';

import { useLogic } from './use-logic';
import { useStyle } from './use-style';

export const AdminSubNav: AdminWeb.Component<object> = () => {
   const { param, func } = useLogic();
   const { root, tab } = useStyle;

   return (
      <nav
         className={root.wrapper}
         aria-label="Admin navigation"
      >
         {param.tabs.map((item) => {
            const { wrapper, icon } = tab({ active: item.active });
            const IconComponent = item.Icon;

            return (
               <Link
                  key={item.key}
                  href={item.href}
                  className={wrapper()}
               >
                  <IconComponent className={icon()} />
                  <span>{func.translate(item.key)}</span>
               </Link>
            );
         })}
      </nav>
   );
};
