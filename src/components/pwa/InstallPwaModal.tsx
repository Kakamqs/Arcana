'use client';

import React from 'react';
import { MoreVertical, Share, Smartphone, PlusSquare, Download } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

interface InstallPwaModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isIos: boolean;
  canPromptInstall: boolean;
  onPromptInstall: () => Promise<void>;
}

export function InstallPwaModal({
  open,
  onOpenChange,
  isIos,
  canPromptInstall,
  onPromptInstall,
}: InstallPwaModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Smartphone className="h-5 w-5 text-[#60A5FA]" strokeWidth={1.5} />
            Instalar ARCANA no Celular
          </DialogTitle>
          <DialogDescription>
            Adicione o Oráculo da Lua à tela inicial do seu aparelho para abrir em tela cheia e consultar mesmo offline.
          </DialogDescription>
        </DialogHeader>

        {canPromptInstall && (
          <div className="rounded-xl border border-[#2563EB]/40 bg-[#181E2E] p-4 space-y-3">
            <p className="text-sm text-[#F1F5F9]">
              Seu navegador permite instalação direta em um toque:
            </p>
            <Button onClick={onPromptInstall} className="w-full">
              <Download className="h-4 w-4" strokeWidth={1.5} />
              Instalar aplicativo agora
            </Button>
          </div>
        )}

        <div className="space-y-4 text-sm">
          <div
            className={`rounded-xl border p-4 space-y-2.5 ${
              isIos
                ? 'border-[#3B82F6]/60 bg-[#181E2E]'
                : 'border-[#1E293B] bg-[#090B10]'
            }`}
          >
            <p className="font-medium text-[#60A5FA]">iPhone / iPad (Safari)</p>
            <ol className="space-y-2 text-[#94A3B8] list-decimal list-inside">
              <li className="leading-relaxed">
                Toque no ícone <strong className="text-[#F1F5F9]">Compartilhar</strong>{' '}
                <Share className="inline h-3.5 w-3.5 text-[#60A5FA]" /> na barra inferior do Safari.
              </li>
              <li className="leading-relaxed">
                Role a lista e escolha{' '}
                <strong className="text-[#F1F5F9]">Adicionar à Tela de Início</strong>{' '}
                <PlusSquare className="inline h-3.5 w-3.5 text-[#60A5FA]" />.
              </li>
              <li className="leading-relaxed">
                Confirme tocando em <strong className="text-[#F1F5F9]">Adicionar</strong>.
              </li>
            </ol>
          </div>

          <div
            className={`rounded-xl border p-4 space-y-2.5 ${
              !isIos
                ? 'border-[#3B82F6]/60 bg-[#181E2E]'
                : 'border-[#1E293B] bg-[#090B10]'
            }`}
          >
            <p className="font-medium text-[#60A5FA]">Android (Chrome / Edge)</p>
            <ol className="space-y-2 text-[#94A3B8] list-decimal list-inside">
              <li className="leading-relaxed">
                Toque no menu <MoreVertical className="inline h-3.5 w-3.5 text-[#60A5FA]" /> no canto superior direito do navegador.
              </li>
              <li className="leading-relaxed">
                Selecione <strong className="text-[#F1F5F9]">Instalar aplicativo</strong> ou{' '}
                <strong className="text-[#F1F5F9]">Adicionar à tela inicial</strong>.
              </li>
              <li className="leading-relaxed">
                Confirme para criar o ícone do ARCANA no seu celular.
              </li>
            </ol>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
