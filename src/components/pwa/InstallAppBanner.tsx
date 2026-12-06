'use client';

import React, { useEffect, useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePwa } from '@/components/pwa/PwaProvider';
import { Button } from '@/components/ui/button';
import { readFlag, STORAGE_KEYS, writeFlag } from '@/lib/storage';

export function InstallAppBanner() {
  const { isInstalled, canPromptInstall, promptInstall, openGuide } = usePwa();
  const [dismissed, setDismissed] = useState(true);

  useEffect(() => {
    setDismissed(readFlag(STORAGE_KEYS.PWA_DISMISSED));
  }, []);

  if (isInstalled || dismissed) {
    return null;
  }

  const handleDismiss = () => {
    writeFlag(STORAGE_KEYS.PWA_DISMISSED, true);
    setDismissed(true);
  };

  return (
    <section
      aria-label="Instalar aplicativo no celular"
      className="relative rounded-xl border border-[#2563EB]/40 bg-[#111520] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
    >
      <div className="flex items-start gap-3 pr-6">
        <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#1E293B] bg-[#181E2E] text-[#60A5FA]">
          <Smartphone className="h-4 w-4" strokeWidth={1.5} />
        </div>
        <div>
          <p className="text-sm font-medium text-[#F1F5F9]">
            Leve o ARCANA no seu celular (PWA)
          </p>
          <p className="text-xs text-[#94A3B8] mt-0.5 leading-relaxed">
            Instale na tela inicial para abrir como app nativo e consultar mesmo sem internet.
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <Button
          size="sm"
          onClick={() => (canPromptInstall ? promptInstall() : openGuide())}
        >
          <Download className="h-3.5 w-3.5" strokeWidth={1.5} />
          {canPromptInstall ? 'Instalar App' : 'Como instalar'}
        </Button>
      </div>

      <button
        type="button"
        onClick={handleDismiss}
        aria-label="Dispensar aviso de instalação"
        className="absolute right-2.5 top-2.5 rounded-md p-1 text-[#94A3B8] hover:bg-[#181E2E] hover:text-[#F1F5F9] cursor-pointer"
      >
        <X className="h-4 w-4" strokeWidth={1.5} />
      </button>
    </section>
  );
}
