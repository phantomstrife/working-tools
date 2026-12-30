import { Inter, Montserrat, Playfair_Display } from 'next/font/google';

export const fontInter = Inter({
   display: 'swap',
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
