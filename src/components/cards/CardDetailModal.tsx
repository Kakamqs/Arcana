'use client';

import React from 'react';
import Image from 'next/image';
import { Bookmark, Sparkles } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CardFrontSymbol } from '@/components/cards/CardArtwork';
import { catalogRepository } from '@/repositories/container';
import type { Card } from '@/types/domain';

interface CardDetailModalProps {
  card: Card | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isFavorite: boolean;
  onToggleFavorite: (cardId: string) => void;
}

export function CardDetailModal({
  card,
  open,
  onOpenChange,
  isFavorite,
  onToggleFavorite,
}: CardDetailModalProps) {
  if (!card) return null;

  const interpretations = catalogRepository
    .getInterpretationsByDeck(card.deckId)
    .filter((i) => i.cardId === card.id);

  const uprightGeral = interpretations.find(
    (i) => i.orientation === 'upright' && i.theme === 'geral'
  );
  const reversedGeral = interpretations.find(
    (i) => i.orientation === 'reversed' && i.theme === 'geral'
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <div className="flex items-center gap-2 text-xs text-[#60A5FA] mb-1">
            <span>{card.numeral}</span>
            <span>•</span>
            <span>Elemento {card.element}</span>
          </div>
          <DialogTitle>{card.name}</DialogTitle>
          <DialogDescription>{card.archetype}</DialogDescription>
        </DialogHeader>

        <div className="flex flex-col sm:flex-row gap-4 items-center sm:items-start rounded-xl border border-[#1E293B] bg-[#090B10] p-4">
          {card.imageUrl ? (
            <div className="relative aspect-[7/12] w-32 sm:w-36 shrink-0 overflow-hidden rounded-md border border-[#2563EB]/40 bg-[#090B10]">
              <Image
                src={card.imageUrl}
                alt={card.name}
                fill
                sizes="160px"
                className="object-contain bg-[#090B10]"
              />
            </div>
          ) : (
            <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-xl border border-[#2563EB]/30 bg-[#111520]">
              <CardFrontSymbol symbolKey={card.symbolKey} className="w-16 h-16" />
            </div>
          )}
          <div className="space-y-3">
            <p className="text-sm text-[#F1F5F9] leading-[1.65]">{card.summary}</p>
            <div className="flex flex-wrap gap-1.5">
              {card.keywordsUpright.map((kw) => (
                <Badge key={kw} variant="default">
                  {kw}
                </Badge>
              ))}
            </div>
          </div>
        </div>

        {uprightGeral && (
          <div className="space-y-1.5">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#60A5FA]">
              Sentido Normal (Geral)
            </h4>
            <p className="text-sm text-[#F1F5F9] leading-[1.65]">
              {uprightGeral.meaning}
            </p>
            <p className="text-xs text-[#94A3B8] italic">
              Conselho: {uprightGeral.advice}
            </p>
          </div>
        )}

        {reversedGeral && (
          <div className="space-y-1.5 rounded-xl border border-[#818CF8]/25 bg-[#181E2E]/60 p-3.5">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#A5B4FC]">
                Carta Invertida
              </h4>
              <div className="flex flex-wrap gap-1">
                {card.keywordsReversed.slice(0, 2).map((kw) => (
                  <Badge key={kw} variant="reversed">
                    {kw}
                  </Badge>
                ))}
              </div>
            </div>
            <p className="text-sm text-[#F1F5F9] leading-[1.65]">
              {reversedGeral.meaning}
            </p>
          </div>
        )}

        <div className="flex items-center justify-between pt-2 border-t border-[#1E293B]">
          <span className="inline-flex items-center gap-1.5 text-xs text-[#94A3B8]">
            <Sparkles className="h-3.5 w-3.5 text-[#60A5FA]" strokeWidth={1.5} />
            Catálogo editorial local
          </span>
          <Button
            variant={isFavorite ? 'default' : 'secondary'}
            size="sm"
            onClick={() => onToggleFavorite(card.id)}
          >
            <Bookmark className="h-3.5 w-3.5" strokeWidth={1.5} />
            {isFavorite ? 'Nos Favoritos' : 'Favoritar Carta'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
