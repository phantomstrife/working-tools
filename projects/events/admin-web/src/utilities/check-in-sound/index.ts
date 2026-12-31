const CHECK_IN_SOUND_SRC = '/sounds/check-in.wav';

let sharedAudioContext: AudioContext | null = null;
let decodedAudioBuffer: AudioBuffer | null = null;
let bufferLoadingPromise: Promise<AudioBuffer | null> | null = null;
let cachedAudioTemplate: HTMLAudioElement | null = null;

function getAudioContext(): AudioContext | null {
   if (typeof window === 'undefined') {
      return null;
   }

   const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

   if (!AudioContextClass) {
      return null;
   }

   if (!sharedAudioContext || sharedAudioContext.state === 'closed') {
      sharedAudioContext = new AudioContextClass();
   }

   return sharedAudioContext;
}

function loadDecodedBuffer(ctx: AudioContext): Promise<AudioBuffer | null> {
   if (decodedAudioBuffer) {
      return Promise.resolve(decodedAudioBuffer);
   }

   if (bufferLoadingPromise) {
      return bufferLoadingPromise;
   }

   bufferLoadingPromise = fetch(CHECK_IN_SOUND_SRC)
      .then((response) => {
         if (!response.ok) {
            throw new Error('Failed to load check-in sound');
         }

         return response.arrayBuffer();
      })
      .then((arrayBuffer) => ctx.decodeAudioData(arrayBuffer))
      .then((buffer) => {
         decodedAudioBuffer = buffer;
         return buffer;
      })
      .catch(() => {
         bufferLoadingPromise = null;
         return null;
      });

   return bufferLoadingPromise;
}

function playBufferNode(ctx: AudioContext, buffer: AudioBuffer): void {
   const source = ctx.createBufferSource();
   source.buffer = buffer;
   source.connect(ctx.destination);
   source.start(0);
}

function playHtmlAudioFallback(): void {
   try {
      if (typeof window === 'undefined' || typeof Audio === 'undefined') {
         return;
      }

      if (!cachedAudioTemplate) {
         cachedAudioTemplate = new Audio(CHECK_IN_SOUND_SRC);
         cachedAudioTemplate.preload = 'auto';
         cachedAudioTemplate.load();
      }

      const instance = cachedAudioTemplate.cloneNode(true) as HTMLAudioElement;
      instance.volume = 1;
      void instance.play().catch(() => {
         // Ignore autoplay restrictions when user hasn't interacted with the page yet
      });
   } catch {
      // Ignore audio playback errors in restricted environments
   }
}

/**
 * Call synchronously inside a direct user click/tap handler to unlock Web Audio playback
 * so notifications keep playing reliably even when the tab is in the background or another app is focused.
 */
export function unlockCheckInSound(): void {
   try {
      const ctx = getAudioContext();
      if (!ctx) {
         return;
      }

      if (ctx.state === 'suspended') {
         void ctx.resume().catch(() => undefined);
      }

      // Play a 1-sample silent buffer to mark this AudioContext as user-activated in Safari/WebKit
      const silentBuffer = ctx.createBuffer(1, 1, 22050);
      const silentSource = ctx.createBufferSource();
      silentSource.buffer = silentBuffer;
      silentSource.connect(ctx.destination);
      silentSource.start(0);

      void loadDecodedBuffer(ctx);
   } catch {
      // Ignore Web Audio API errors in restricted environments
   }
}

export function playCheckInSound(): void {
   try {
      const ctx = getAudioContext();
      if (!ctx) {
         playHtmlAudioFallback();
         return;
      }

      if (ctx.state === 'suspended') {
         void ctx.resume().catch(() => undefined);
      }

      if (decodedAudioBuffer) {
         playBufferNode(ctx, decodedAudioBuffer);
         return;
      }

      void loadDecodedBuffer(ctx).then((buffer) => {
         if (buffer) {
            try {
               if (ctx.state === 'suspended') {
                  void ctx.resume().catch(() => undefined);
               }
               playBufferNode(ctx, buffer);
               return;
            } catch {
               // Fall through to HTMLAudioElement fallback
            }
         }

         playHtmlAudioFallback();
      });
   } catch {
      playHtmlAudioFallback();
   }
}
