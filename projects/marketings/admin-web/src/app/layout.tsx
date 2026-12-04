import { Inter } from 'next/font/google';

import { I18nProvider } from '@admin-web/locale';

import '@admin-web/styles/theme.css';

const inter = Inter({
   display: 'swap',
   subsets: ['latin', 'vietnamese'],
   weight: ['400', '500', '600', '700'],
   variable: '--font-inter',
});

const RootLayout: AdminWeb.Router.Layout = (properties) => {
   const { children } = properties;

   return (
      <html
         lang="vi"
         className={inter.variable}
      >
         <body>
            <I18nProvider>{children}</I18nProvider>
         </body>
      </html>
   );
};

export const metadata: AdminWeb.Router.Metadata = {
   title: 'Marketing Workflow',
   description: 'Multi-team marketing campaign & Kanban workflow platform',
};

export default RootLayout;
