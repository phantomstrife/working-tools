import { I18nProvider } from '@admin-web/locale';
import {
   fontBeVietnamPro,
   fontInter,
   fontJetBrainsMono,
   fontMontserrat,
   fontPlayfairDisplay,
} from '@admin-web/styles/fonts';

import '@admin-web/styles/theme.css';

const RootLayout: AdminWeb.Router.Layout = (properties) => {
   const { children } = properties;

   return (
      <html
         lang="vi"
         className={`${fontBeVietnamPro.variable} ${fontJetBrainsMono.variable} ${fontInter.variable} ${fontMontserrat.variable} ${fontPlayfairDisplay.variable}`}
      >
         <body>
            <I18nProvider>{children}</I18nProvider>
         </body>
      </html>
   );
};

export const metadata: AdminWeb.Router.Metadata = {
   title: 'Bảng điều khiển | Event Tools',
   description: 'Quản trị sự kiện, check-in trực tiếp, khách mời, giải thưởng và nhân sự.',
   icons: {
      icon: [
         { url: '/favicon/favicon.ico' },
         { url: '/favicon/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
         { url: '/favicon/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      ],
      apple: '/favicon/apple-touch-icon.png',
   },
   manifest: '/favicon/site.webmanifest',
};

export default RootLayout;
