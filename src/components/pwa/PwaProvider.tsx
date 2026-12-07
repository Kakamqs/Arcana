'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { Download, X } from 'lucide-react';
import { InstallPwaModal } from '@/components/pwa/InstallPwaModal';
import { Button } from '@/components/ui/button';
import { readFlag, STORAGE_KEYS, writeFlag } from '@/lib/storage';

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt(): Promise<void>;
}

interface PwaContextValue {
  canPromptInstall: boolean;
  isInstalled: boolean;
  isIos: boolean;
  promptInstall: () => Promise<void>;
  openGuide: () => void;
}

const PwaContext = createContext<PwaContextValue>({
  canPromptInstall: false,
  isInstalled: false,
  isIos: false,
  promptInstall: async () => {},
  openGuide: () => {},
});

export function usePwa() {
  return useContext(PwaContext);
}

export function PwaProvider({ children }: { children: React.ReactNode }) {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIos, setIsIos] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [autoToastVisible, setAutoToastVisible] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const ua = window.navigator.userAgent;
    const iosDetected =
      /iPad|iPhone|iPod/.test(ua) &&
      !(window as unknown as { MSStream?: unknown }).MSStream;
    setIsIos(iosDetected);

    const standaloneMatch =
      window.matchMedia('(display-mode: standalone)').matches ||
      Boolean((window.navigator as unknown as { standalone?: boolean }).standalone);
    setIsInstalled(standaloneMatch);

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {
        // Ignore registration failure in unsupported environments
      });
    }

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      if (!standaloneMatch && !readFlag(STORAGE_KEYS.PWA_DISMISSED)) {
        setAutoToastVisible(true);
      }
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      setAutoToastVisible(false);
      setGuideOpen(false);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const promptInstall = useCallback(async () => {
    if (!deferredPrompt) {
      setGuideOpen(true);
      return;
    }
    setAutoToastVisible(false);
    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    if (choice.outcome === 'accepted') {
      setIsInstalled(true);
    }
    setDeferredPrompt(null);
  }, [deferredPrompt]);

  const dismissAutoToast = () => {
    writeFlag(STORAGE_KEYS.PWA_DISMISSED, true);
    setAutoToastVisible(false);
  };

  const openGuide = useCallback(() => {
    setGuideOpen(true);
  }, []);

  return (
    <PwaContext.Provider
      value={{
        canPromptInstall: Boolean(deferredPrompt),
        isInstalled,
        isIos,
        promptInstall,
        openGuide,
      }}
    >
      {children}

      {/* Auto-surfacing 1-tap native install toast when browser emits beforeinstallprompt */}
      {autoToastVisible && !isInstalled && Boolean(deferredPrompt) && (
        <div
          role="region"
          aria-label="Instalar aplicativo ARCANA"
          className="fixed bottom-24 right-4 left-4 md:left-auto md:bottom-6 md:right-6 md:w-88 z-50 rounded-2xl border border-[#3B82F6]/60 bg-[#111520]/95 p-3.5 shadow-2xl backdrop-blur-md"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#F1F5F9]">
                Instalar ARCANA no aparelho
              </p>
              <p className="text-[11px] text-[#94A3B8]">
                Acesso direto da tela inicial, mesmo offline.
              </p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <Button size="sm" onClick={promptInstall}>
                <Download className="h-3.5 w-3.5" strokeWidth={1.5} />
                Instalar
              </Button>
              <button
                type="button"
                onClick={dismissAutoToast}
                aria-label="Fechar aviso de instalação"
                className="rounded-lg p-1.5 text-[#94A3B8] hover:bg-[#181E2E] hover:text-[#F1F5F9] cursor-pointer"
              >
                <X className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>
          </div>
        </div>
      )}

      <InstallPwaModal
        open={guideOpen}
        onOpenChange={setGuideOpen}
        isIos={isIos}
        canPromptInstall={Boolean(deferredPrompt)}
        onPromptInstall={promptInstall}
      />
    </PwaContext.Provider>
  );
}
