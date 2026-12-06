import { DECKS } from '@/data/decks';
import { SPREADS } from '@/data/spreads';
import tarotCardsRaw from '@/data/tarot/cards.json';
import tarotInterpretationsRaw from '@/data/tarot/interpretations.json';
import tarotCombinationsRaw from '@/data/tarot/combinations.json';
import type { CatalogReader } from '@/repositories/interfaces';
import type {
  Card,
  CardCombination,
  CardInterpretation,
  Deck,
  Spread,
} from '@/types/domain';

const TAROT_CARDS = tarotCardsRaw as Card[];
const TAROT_INTERPRETATIONS = tarotInterpretationsRaw as CardInterpretation[];
const TAROT_COMBINATIONS = tarotCombinationsRaw as CardCombination[];

export class StaticCatalogRepository implements CatalogReader {
  getDecks(): Deck[] {
    return DECKS;
  }

  getDeckById(id: string): Deck | undefined {
    return DECKS.find((d) => d.id === id);
  }

  getDeckBySlug(slug: string): Deck | undefined {
    return DECKS.find((d) => d.slug === slug);
  }

  getSpreads(): Spread[] {
    return SPREADS;
  }

  getSpreadById(id: string): Spread | undefined {
    return SPREADS.find((s) => s.id === id);
  }

  getCardsByDeck(deckId: string): Card[] {
    return TAROT_CARDS.filter((c) => c.deckId === deckId);
  }

  getCardById(cardId: string): Card | undefined {
    return TAROT_CARDS.find((c) => c.id === cardId);
  }

  getAllCards(): Card[] {
    return TAROT_CARDS;
  }

  getInterpretationsByDeck(deckId: string): CardInterpretation[] {
    if (deckId === 'tarot-classico') return TAROT_INTERPRETATIONS;
    return [];
  }

  getCombinationsByDeck(deckId: string): CardCombination[] {
    if (deckId === 'tarot-classico') return TAROT_COMBINATIONS;
    return [];
  }
}
