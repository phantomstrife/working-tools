const CHECK_IN_SOUND_SRC = '/sounds/check-in.wav';

let cachedAudioTemplate: HTMLAudioElement | null = null;

function getAudioTemplate(): HTMLAudioElement | null {
   if (typeof window === 'undefined' || typeof Audio === 'undefined') {
      return null;
   }

   if (!cachedAudioTemplate) {
      cachedAudioTemplate = new Audio(CHECK_IN_SOUND_SRC);
      cachedAudioTemplate.preload = 'auto';
      cachedAudioTemplate.load();
   }

   return cachedAudioTemplate;
}

export function playCheckInSound(): void {
   try {
      const template = getAudioTemplate();
      if (!template) {
         return;
      }

      const instance = template.cloneNode(true) as HTMLAudioElement;
      instance.volume = 1;
      void instance.play().catch(() => {
         // Ignore autoplay restrictions when user hasn't interacted with the page yet
      });
   } catch {
      // Ignore audio playback errors in restricted environments
   }
}
