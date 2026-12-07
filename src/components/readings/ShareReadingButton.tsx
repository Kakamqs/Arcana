'use client';

import React, { useEffect, useState } from 'react';
import { Copy, Download, Share2, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useFeedback } from '@/components/ui/feedback-provider';
import { useAppTheme } from '@/components/ui/theme-provider';
import {
  formatReadingShareText,
  generateShareReadingImage,
} from '@/lib/share-reading-card';
import type { Reading } from '@/types/domain';

interface ShareReadingButtonProps {
  reading: Reading;
  variant?: 'default' | 'secondary' | 'outline';
  size?: 'default' | 'sm' | 'lg';
  label?: string;
}

export function ShareReadingButton({
  reading,
  variant = 'secondary',
  size = 'sm',
  label = 'Compartilhar',
}: ShareReadingButtonProps) {
  const { theme } = useAppTheme();
  const { notify, tap } = useFeedback();
  const [open, setOpen] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [blob, setBlob] = useState<Blob | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleOpen = async () => {
    tap();
    setOpen(true);
    setGenerating(true);
    try {
      const generated = await generateShareReadingImage(reading, theme);
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
      setBlob(generated);
      setPreviewUrl(URL.createObjectURL(generated));
    } catch {
      notify('Não foi possível gerar a imagem da tiragem', 'error');
    } finally {
      setGenerating(false);
    }
  };

  const handleDownload = () => {
    if (!previewUrl) return;
    const link = document.createElement('a');
    link.href = previewUrl;
    link.download = `arcana-${reading.spreadId}.png`;
    link.click();
    notify('Imagem salva no dispositivo', 'success');
  };

  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(formatReadingShareText(reading));
      notify('Resumo copiado para compartilhar', 'success');
    } catch {
      notify('Não foi possível copiar o texto', 'error');
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator === 'undefined' || typeof navigator.share !== 'function') {
      handleDownload();
      return;
    }

    const shareText = formatReadingShareText(reading);
    try {
      if (blob) {
        const file = new File([blob], `arcana-${reading.spreadId}.png`, {
          type: 'image/png',
        });
        const navWithFiles = navigator as Navigator & {
          canShare?: (data: ShareData) => boolean;
        };
        if (
          typeof navWithFiles.canShare === 'function' &&
          navWithFiles.canShare({ files: [file] })
        ) {
          await navigator.share({
            title: `ARCANA — ${reading.spreadName}`,
            text: `Minha tiragem no ARCANA: ${reading.spreadName}`,
            files: [file],
          });
          notify('Tiragem compartilhada', 'success');
          return;
        }
      }

      await navigator.share({
        title: `ARCANA — ${reading.spreadName}`,
        text: shareText,
      });
      notify('Tiragem compartilhada', 'success');
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') return;
      handleDownload();
    }
  };

  return (
    <>
      <Button type="button" variant={variant} size={size} onClick={handleOpen}>
        <Share2 className="h-3.5 w-3.5" strokeWidth={1.5} />
        {label}
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-[#60A5FA]" strokeWidth={1.5} />
              Compartilhar Tiragem
            </DialogTitle>
            <DialogDescription>
              Cartão visual gerado localmente com suas cartas e a síntese da leitura.
            </DialogDescription>
          </DialogHeader>

          <div className="rounded-xl border border-[#1E293B] bg-[#090B10] p-2 flex items-center justify-center min-h-[260px]">
            {generating ? (
              <p className="text-xs text-[#94A3B8] animate-pulse">
                Preparando cartão da tiragem...
              </p>
            ) : previewUrl ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={previewUrl}
                alt={`Resumo visual da tiragem ${reading.spreadName}`}
                className="max-h-[48dvh] w-auto rounded-lg object-contain"
              />
            ) : (
              <p className="text-xs text-[#94A3B8]">
                Prévia indisponível. Você ainda pode copiar o resumo em texto.
              </p>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <Button
              type="button"
              onClick={handleNativeShare}
              disabled={generating}
              className="flex-1"
            >
              <Share2 className="h-4 w-4" strokeWidth={1.5} />
              Enviar
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={handleDownload}
              disabled={generating || !previewUrl}
            >
              <Download className="h-4 w-4" strokeWidth={1.5} />
              Baixar
            </Button>
            <Button type="button" variant="outline" onClick={handleCopyText}>
              <Copy className="h-4 w-4" strokeWidth={1.5} />
              Copiar texto
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
