'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, Search, Sparkles } from 'lucide-react';
import { CardDetailModal } from '@/components/cards/CardDetailModal';
import { TarotCardVisual } from '@/components/cards/TarotCardVisual';
import { DisclaimerFooter } from '@/components/layout/DisclaimerFooter';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useFeedback } from '@/components/ui/feedback-provider';
import { Input } from '@/components/ui/input';
import { useHydrated } from '@/lib/hooks';
import { catalogRepository, favoriteRepository } from '@/repositories/container';
import type { Card as OracleCard } from '@/types/domain';

export default function BaralhoDetailPage() {
  const params = useParams<{ slug: string }>();
  const hydrated = useHydrated();
  const { notify } = useFeedback();
  const [query, setQuery] = useState('');
  const [elementFilter, setElementFilter] = useState<string>('todos');
  const [selectedCard, setSelectedCard] = useState<OracleCard | null>(null);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);

  const deck = catalogRepository.getDeckBySlug(params.slug);
  const cards = useMemo(
    () => (deck ? catalogRepository.getCardsByDeck(deck.id) : []),
    [deck]
  );

  useEffect(() => {
    if (!hydrated) return;
    setFavoriteIds(favoriteRepository.getFavorites().cardIds);
  }, [hydrated]);

  const elements = useMemo(
    () => ['todos', ...Array.from(new Set(cards.map((c) => c.element)))],
    [cards]
  );

  const filteredCards = useMemo(() => {
    const q = query.trim().toLowerCase();
    return cards.filter((card) => {
      if (elementFilter !== 'todos' && card.element !== elementFilter) {
        return false;
      }
      if (!q) return true;
      return (
        card.name.toLowerCase().includes(q) ||
        card.numeral.toLowerCase().includes(q) ||
        card.archetype.toLowerCase().includes(q) ||
        card.keywordsUpright.some((kw) => kw.toLowerCase().includes(q))
      );
    });
  }, [cards, elementFilter, query]);

  const handleToggleFavorite = (cardId: string) => {
    const updated = favoriteRepository.toggleCardFavorite(cardId);
    setFavoriteIds(updated.cardIds);
    const nowFav = updated.cardIds.includes(cardId);
    notify(
      nowFav ? 'Carta salva nos Favoritos' : 'Carta removida dos Favoritos',
      nowFav ? 'success' : 'info'
    );
  };

  if (!deck) {
    return (
      <div className="rounded-2xl border border-[#1E293B] bg-[#111520] p-8 text-center space-y-4">
        <h1 className="font-display text-xl text-[#F1F5F9]">Baralho não encontrado</h1>
        <Button asChild variant="secondary">
          <Link href="/baralhos">Voltar aos baralhos</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/baralhos"
          className="inline-flex items-center gap-1.5 text-sm text-[#60A5FA] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
          Todos os baralhos
        </Link>

        <Button asChild size="sm">
          <Link href={`/consulta/nova?deck=${deck.id}`}>
            <Sparkles className="h-3.5 w-3.5" strokeWidth={1.5} />
            Consultar com este baralho
          </Link>
        </Button>
      </div>

      <header className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="default">{deck.cardCount} cartas</Badge>
          <Badge variant="secondary">{deck.accentLabel}</Badge>
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#F1F5F9]">
          {deck.name}
        </h1>
        <p className="text-sm text-[#94A3B8] max-w-2xl leading-relaxed">
          {deck.description}
        </p>
      </header>

      {/* Search & Element Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]"
            strokeWidth={1.5}
          />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por nome, numeral ou palavra-chave..."
            className="pl-10"
            aria-label="Buscar cartas"
          />
        </div>

        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filtrar por elemento">
          {elements.map((el) => (
            <button
              key={el}
              type="button"
              onClick={() => setElementFilter(el)}
              aria-pressed={elementFilter === el}
              className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                elementFilter === el
                  ? 'border-[#3B82F6] bg-[#3B82F6]/20 text-[#93C5FD]'
                  : 'border-[#1E293B] bg-[#111520] text-[#94A3B8] hover:text-[#F1F5F9]'
              }`}
            >
              {el === 'todos' ? 'Todos' : el}
            </button>
          ))}
        </div>
      </div>

      {/* Cards Grid */}
      {filteredCards.length === 0 ? (
        <div className="rounded-xl border border-[#1E293B] bg-[#111520] p-8 text-center">
          <p className="text-sm text-[#94A3B8]">
            Nenhuma carta encontrada para &ldquo;{query}&rdquo;.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {filteredCards.map((card) => (
            <div key={card.id} className="flex flex-col items-center gap-2">
              <TarotCardVisual
                name={card.name}
                numeral={card.numeral}
                symbolKey={card.symbolKey}
                imageUrl={card.imageUrl}
                size="md"
                onClick={() => setSelectedCard(card)}
              />
              <p className="text-[11px] text-[#94A3B8] text-center">
                {card.keywordsUpright.slice(0, 2).join(' • ')}
              </p>
            </div>
          ))}
        </div>
      )}

      <CardDetailModal
        card={selectedCard}
        open={Boolean(selectedCard)}
        onOpenChange={(open) => {
          if (!open) setSelectedCard(null);
        }}
        isFavorite={selectedCard ? favoriteIds.includes(selectedCard.id) : false}
        onToggleFavorite={handleToggleFavorite}
      />

      <DisclaimerFooter />
    </div>
  );
}
