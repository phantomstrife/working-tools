'use client';

import { useEffect } from 'react';
import i18n from 'i18next';
import { I18nextProvider, initReactI18next, useTranslation } from 'react-i18next';
import { Toaster } from 'sonner';

import { getLocalizedLabel } from '@admin-web/constants/marketing-workflow';
import { en } from '@admin-web/locale/en';
import { vi } from '@admin-web/locale/vi';

const LOCALE_STORAGE_KEY = 'marketing_workflow_locale';

if (!i18n.isInitialized) {
   i18n.use(initReactI18next).init({
      resources: {
         en: { translation: en },
         vi: { translation: vi },
      },
      lng: 'vi',
      fallbackLng: 'en',
      interpolation: { escapeValue: false },
   });
}

export const I18nProvider: AdminWeb.Component = (properties) => {
   const { children } = properties;

   useEffect(() => {
      try {
         const saved = window.localStorage.getItem(LOCALE_STORAGE_KEY);
         if (saved === 'en' || saved === 'vi') {
            void i18n.changeLanguage(saved);
         }
      } catch {
         //
      }
   }, []);

   return (
      <I18nextProvider i18n={i18n}>
         {children}
         <Toaster
            position="bottom-right"
            richColors
         />
      </I18nextProvider>
   );
};

export function useTranslate(options: { prefix: string }) {
   const { t, i18n: instance } = useTranslation('translation', {
      keyPrefix: options.prefix,
   });

   const locale: AdminWeb.Database.SupportedLocale = instance.language?.startsWith('en') ? 'en' : 'vi';

   const setLocale = (nextLocale: AdminWeb.Database.SupportedLocale) => {
      try {
         window.localStorage.setItem(LOCALE_STORAGE_KEY, nextLocale);
      } catch {
         //
      }
      void instance.changeLanguage(nextLocale);
   };

   return {
      translate: t,
      locale,
      setLocale,
   };
}

export { getLocalizedLabel };
