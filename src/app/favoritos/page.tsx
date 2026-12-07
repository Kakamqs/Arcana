'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Bookmark } from 'lucide-react';
import { CardDetailModal } from '@/components/cards/CardDetailModal';
import { TarotCardVisual } from '@/components/cards/TarotCardVisual';
import { DisclaimerFooter } from '@/components/layout/DisclaimerFooter';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useFeedback } from '@/components/ui/feedback-provider';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useHydrated } from '@/lib/hooks';
import { THEME_LABELS, formatReadingDate } from '@/lib/utils';
import {
  catalogRepository,
  favoriteRepository,
  readingRepository,
} from '@/repositories/container';
import type { Card as OracleCard, FavoritesData, Reading } from '@/types/domain';

export default function FavoritosPage() {
  const hydrated = useHydrated();
  const { notify } = useFeedback();
  const [favorites, setFavorites] = useState<FavoritesData>({
    readingIds: [],
    cardIds: [],
  });
  const [readings, setReadings] = useState<Reading[]>([]);
  const [selectedCard, setSelectedCard] = useState<OracleCard | null>(null);

  useEffect(() => {
    if (!hydrated) return;
    setFavorites(favoriteRepository.getFavorites());
    setReadings(readingRepository.findAll());
  }, [hydrated]);

  const favoriteReadings = readings.filter((r) =>
    favorites.readingIds.includes(r.id)
  );
  const favoriteCards = favorites.cardIds
    .map((id) => catalogRepository.getCardById(id))
    .filter((c): c is OracleCard => Boolean(c));

  const handleToggleCardFavorite = (cardId: string) => {
    const updated = favoriteRepository.toggleCardFavorite(cardId);
    setFavorites(updated);
    const nowFav = updated.cardIds.includes(cardId);
    notify(
      nowFav ? 'Carta salva nos Favoritos' : 'Carta removida dos Favoritos',
      nowFav ? 'success' : 'info'
    );
  };

  if (!hydrated) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-12 rounded-xl bg-[#111520]" />
        <div className="h-44 rounded-xl bg-[#111520]" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header className="space-y-1.5">
        <div className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-[#60A5FA]">
          <Bookmark className="h-4 w-4" strokeWidth={1.5} />
          <span>Coleção Pessoal</span>
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#F1F5F9]">
          Favoritos
        </h1>
      </header>

      <Tabs defaultValue="readings">
        <TabsList>
          <TabsTrigger value="readings">
            Leituras Salvas ({favoriteReadings.length})
          </TabsTrigger>
          <TabsTrigger value="cards">
            Cartas Favoritas ({favoriteCards.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="readings" className="space-y-3">
          {favoriteReadings.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center space-y-3">
                <p className="text-sm text-[#94A3B8]">
                  Você ainda não favoritou nenhuma leitura.
                </p>
                <Button asChild variant="secondary" size="sm">
                  <Link href="/historico">Explorar histórico</Link>
                </Button>
              </CardContent>
            </Card>
          ) : (
            favoriteReadings.map((reading) => (
              <Card key={reading.id}>
                <CardContent className="p-4 flex items-center justify-between gap-4">
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2 text-xs">
                      <Badge variant="default">{THEME_LABELS[reading.theme]}</Badge>
                      <span className="text-[#94A3B8]">
                        {formatReadingDate(reading.createdAt)}
                      </span>
                    </div>
                    <p className="font-display text-base font-semibold text-[#F1F5F9] truncate">
                      {reading.question || reading.spreadName}
                    </p>
                  </div>
                  <Button asChild size="sm" variant="secondary">
                    <Link href={`/resultado/${reading.id}`}>
                      Abrir
                      <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>

        <TabsContent value="cards">
          {favoriteCards.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center space-y-3">
                <p className="text-sm text-[#94A3B8]">
                  Nenhuma carta favoritada ainda. Explore os baralhos para marcar suas lâminas de estudo.
                </p>
                <Button asChild variant="secondary" size="sm">
                  <Link href="/baralhos">Abrir enciclopédia</Link>
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {favoriteCards.map((card) => (
                <div key={card.id} className="flex flex-col items-center gap-2">
                  <TarotCardVisual
                    name={card.name}
                    numeral={card.numeral}
                    symbolKey={card.symbolKey}
                    imageUrl={card.imageUrl}
                    size="md"
                    onClick={() => setSelectedCard(card)}
                  />
                </div>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      <CardDetailModal
        card={selectedCard}
        open={Boolean(selectedCard)}
        onOpenChange={(open) => {
          if (!open) setSelectedCard(null);
        }}
        isFavorite={
          selectedCard ? favorites.cardIds.includes(selectedCard.id) : false
        }
        onToggleFavorite={handleToggleCardFavorite}
      />

      <DisclaimerFooter />
    </div>
  );
}
