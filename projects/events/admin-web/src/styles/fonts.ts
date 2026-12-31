import { Be_Vietnam_Pro, Inter, JetBrains_Mono, Montserrat, Playfair_Display } from 'next/font/google';

export const fontBeVietnamPro = Be_Vietnam_Pro({
   display: 'swap',
   subsets: ['latin', 'vietnamese'],
   weight: ['400', '500', '600', '700'],
   variable: '--font-be-vietnam-pro',
});

export const fontJetBrainsMono = JetBrains_Mono({
   display: 'swap',
   preload: false,
   subsets: ['latin', 'vietnamese'],
   weight: ['400', '500', '600', '700'],
   variable: '--font-jetbrains-mono',
});

export const fontInter = Inter({
   display: 'swap',
   preload: false,
   subsets: ['latin', 'vietnamese'],
   style: ['normal', 'italic'],
   variable: '--font-inter',
});

export const fontMontserrat = Montserrat({
   display: 'swap',
   preload: false,
   subsets: ['latin', 'vietnamese'],
   style: ['normal', 'italic'],
   variable: '--font-montserrat',
});

export const fontPlayfairDisplay = Playfair_Display({
   display: 'swap',
   preload: false,
   subsets: ['latin', 'vietnamese'],
   style: ['normal', 'italic'],
   variable: '--font-playfair-display',
});
