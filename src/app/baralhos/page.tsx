'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, Sparkles } from 'lucide-react';
import { CardBackArtwork } from '@/components/cards/CardArtwork';
import { DisclaimerFooter } from '@/components/layout/DisclaimerFooter';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { catalogRepository } from '@/repositories/container';

export default function BaralhosPage() {
  const deck = catalogRepository.getDecks()[0];

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <div className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-[#60A5FA]">
          <BookOpen className="h-4 w-4" strokeWidth={1.5} />
          <span>Enciclopédia Simbólica</span>
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#F1F5F9]">
          Baralho Oficial
        </h1>
        <p className="text-sm text-[#94A3B8] max-w-2xl leading-relaxed">
          Explore as 78 cartas ilustradas do Tarot Rider-Waite-Smith (1909), com significados normais, invertidos e palavras-chave em português.
        </p>
      </header>

      {deck && (
        <Card className="border-[#2563EB]/40">
          <CardContent className="p-6 sm:p-8 flex flex-col sm:flex-row items-center sm:items-start gap-6">
            <div className="h-36 w-24 shrink-0 rounded-md border border-[#2563EB]/45 bg-[#090B10] p-1">
              <CardBackArtwork />
            </div>

            <div className="flex-1 space-y-4 text-center sm:text-left">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <Badge variant="default">{deck.cardCount} cartas</Badge>
                <Badge variant="secondary">{deck.accentLabel}</Badge>
              </div>

              <div className="space-y-1.5">
                <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#F1F5F9]">
                  {deck.name}
                </h2>
                <p className="text-xs text-[#60A5FA]">{deck.subtitle}</p>
              </div>

              <p className="reading-prose text-sm text-[#94A3B8]">
                {deck.description}
              </p>

              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 pt-1">
                <Button asChild>
                  <Link href={`/baralhos/${deck.slug}`}>
                    Estudar as 78 cartas
                    <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
                  </Link>
                </Button>
                <Button asChild variant="secondary">
                  <Link href="/consulta/nova">
                    <Sparkles className="h-4 w-4" strokeWidth={1.5} />
                    Iniciar Nova Consulta
                  </Link>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <DisclaimerFooter />
    </div>
  );
}
