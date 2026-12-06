'use client';

import React from 'react';
import { TarotCardVisual } from '@/components/cards/TarotCardVisual';
import { catalogRepository } from '@/repositories/container';
import type { DrawnCard } from '@/types/domain';

interface SpreadTableProps {
  spreadId: string;
  deckName: string;
  cards: DrawnCard[];
  activeIndex: number;
  isCardViewActive: boolean;
  onSelectCard: (index: number) => void;
}

export function SpreadTable({
  spreadId,
  deckName,
  cards,
  activeIndex,
  isCardViewActive,
  onSelectCard,
}: SpreadTableProps) {
  const renderSlot = (index: number, size: 'xs' | 'sm' | 'md' = 'sm') => {
    const card = cards[index];
    if (!card) return null;
    const isSelected = isCardViewActive && index === activeIndex;

    return (
      <div
        key={`${card.cardId}-${card.positionOrder}`}
        className="flex flex-col items-center gap-1"
      >
        <TarotCardVisual
          name={card.cardName}
          numeral={card.cardNumeral}
          symbolKey={card.symbolKey}
          imageUrl={
            card.imageUrl ?? catalogRepository.getCardById(card.cardId)?.imageUrl
          }
          isReversed={card.isReversed}
          positionLabel={card.positionLabel}
          size={size}
          active={isSelected}
          onClick={() => onSelectCard(index)}
        />
        <span className="max-w-[96px] text-center text-[10px] sm:text-[11px] font-medium leading-tight text-[#60A5FA]">
          {card.positionOrder}. {card.positionLabel}
        </span>
      </div>
    );
  };

  const renderLayout = () => {
    // 1 Carta
    if (cards.length === 1) {
      return <div className="flex justify-center py-2">{renderSlot(0, 'md')}</div>;
    }

    // 3 Cartas (Linha do Tempo / Situação-Obstáculo-Conselho)
    if (cards.length === 3) {
      return (
        <div className="grid grid-cols-3 items-start justify-items-center gap-2 sm:gap-5 py-2">
          {renderSlot(0, 'sm')}
          {renderSlot(1, 'sm')}
          {renderSlot(2, 'sm')}
        </div>
      );
    }

    // 5 Cartas (Cruz Simples: 0=Núcleo, 1=A Favor, 2=Desafio, 3=Base Oculta, 4=Direção)
    if (spreadId === 'cruz-simples' && cards.length === 5) {
      return (
        <div className="mx-auto grid max-w-md grid-cols-3 items-center justify-items-center gap-2.5 sm:gap-4 py-2">
          <div />
          {renderSlot(4, 'xs')}
          <div />

          {renderSlot(1, 'xs')}
          {renderSlot(0, 'xs')}
          {renderSlot(2, 'xs')}

          <div />
          {renderSlot(3, 'xs')}
          <div />
        </div>
      );
    }

    // 7 Cartas (Espelho Relacional)
    if (spreadId === 'espelho-relacional' && cards.length === 7) {
      return (
        <div className="mx-auto grid max-w-lg grid-cols-3 items-start justify-items-center gap-2.5 sm:gap-4 py-2">
          {renderSlot(0, 'xs')}
          {renderSlot(2, 'xs')}
          {renderSlot(1, 'xs')}

          <div />
          {renderSlot(3, 'xs')}
          <div />

          {renderSlot(4, 'xs')}
          {renderSlot(6, 'xs')}
          {renderSlot(5, 'xs')}
        </div>
      );
    }

    // 10 Cartas (Cruz Celta: Cruz 3x3 à esquerda + Bastão 4 cartas à direita)
    if (spreadId === 'cruz-celta' && cards.length === 10) {
      return (
        <div className="flex flex-col lg:flex-row items-center justify-center gap-6 py-2">
          {/* Cruz */}
          <div className="grid grid-cols-3 items-center justify-items-center gap-2 sm:gap-3">
            <div />
            {renderSlot(4, 'xs')}
            <div />

            {renderSlot(3, 'xs')}
            <div className="flex flex-col items-center gap-2">
              {renderSlot(0, 'xs')}
              {renderSlot(1, 'xs')}
            </div>
            {renderSlot(5, 'xs')}

            <div />
            {renderSlot(2, 'xs')}
            <div />
          </div>

          {/* Bastão (vertical no desktop, 4 colunas no mobile) */}
          <div className="grid grid-cols-4 lg:grid-cols-1 items-start justify-items-center gap-2 sm:gap-3 border-t lg:border-t-0 lg:border-l border-[#1E293B] pt-4 lg:pt-0 lg:pl-6">
            {renderSlot(9, 'xs')}
            {renderSlot(8, 'xs')}
            {renderSlot(7, 'xs')}
            {renderSlot(6, 'xs')}
          </div>
        </div>
      );
    }

    // Fallback genérico em grade responsiva
    return (
      <div className="flex flex-wrap items-start justify-center gap-3 sm:gap-4 py-2">
        {cards.map((_, idx) => renderSlot(idx, 'sm'))}
      </div>
    );
  };

  return (
    <section aria-label="Mesa da tiragem">
      <div
        className="relative overflow-hidden rounded-2xl border border-[#2563EB]/35 bg-[#0B0E17] p-4 sm:p-6 shadow-[inset_0_0_48px_rgba(37,99,235,0.12)]"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 45%, rgba(59, 130, 246, 0.12) 0%, rgba(11, 14, 23, 0.96) 70%)',
        }}
      >
        {/* Subtle inner geometric table border */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2.5 rounded-xl border border-[#60A5FA]/15"
        />

        <div className="relative z-10 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#94A3B8] border-b border-[#1E293B]/80 pb-2.5">
            <span className="font-medium text-[#93C5FD]">
              Mesa de Leitura • Toque em uma carta para focar
            </span>
            <span>{deckName.split(' — ')[0]}</span>
          </div>

          {renderLayout()}
        </div>
      </div>
    </section>
  );
}
