import type { Deck } from '@/types/domain';

export const DECKS: Deck[] = [
  {
    id: 'tarot-classico',
    slug: 'tarot-classico',
    name: 'Tarot Rider-Waite-Smith',
    subtitle: '78 Cartas — 22 Maiores + 56 Menores',
    systemType: 'tarot',
    supportsReversed: true,
    cardCount: 78,
    description:
      'Baralho completo de 1909 com os 22 Arcanos Maiores e os 56 Arcanos Menores (Paus, Copas, Espadas e Ouros). Suporta leituras com cartas invertidas.',
    accentLabel: 'Tarot • 78 cartas • Invertidas',
  },
];
