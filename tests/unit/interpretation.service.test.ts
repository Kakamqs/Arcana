import { describe, expect, it } from 'vitest';
import { TarotInterpretationStrategy } from '@/modules/tarot/tarot.strategy';
import { StaticCatalogRepository } from '@/repositories/static-catalog.repository';
import { InterpretationService } from '@/services/interpretation.service';

describe('InterpretationService', () => {
  const catalog = new StaticCatalogRepository();
  const service = new InterpretationService([new TarotInterpretationStrategy()]);

  it('resolves deterministic Tarot Major Arcana upright & reversed meanings and combinations', () => {
    const tarotCards = catalog.getCardsByDeck('tarot-classico');
    const spread = catalog.getSpreadById('tres-cartas-tempo')!;
    const card0 = tarotCards.find((c) => c.id === 'tarot-00')!;
    const card1 = tarotCards.find((c) => c.id === 'tarot-01')!;
    const card2 = tarotCards.find((c) => c.id === 'tarot-02')!;

    const result = service.interpret(
      'tarot',
      [
        { card: card0, position: spread.positions[0], isReversed: false },
        { card: card1, position: spread.positions[1], isReversed: true },
        { card: card2, position: spread.positions[2], isReversed: false },
      ],
      'trabalho',
      {
        interpretations: catalog.getInterpretationsByDeck('tarot-classico'),
        combinations: catalog.getCombinationsByDeck('tarot-classico'),
      }
    );

    expect(result.drawnCards).toHaveLength(3);
    expect(result.drawnCards[0].imageUrl).toBe('/cards/tarot/tarot-00.jpg');
    expect(result.drawnCards[1].isReversed).toBe(true);
    expect(result.drawnCards[0].renderedMeaning.length).toBeGreaterThan(20);
    expect(result.combinations.length).toBeGreaterThanOrEqual(1);
    expect(result.synthesisText.length).toBeGreaterThan(30);
  });

  it('resolves deterministic Minor Arcana meanings across all 78 cards', () => {
    const tarotCards = catalog.getCardsByDeck('tarot-classico');
    const spread = catalog.getSpreadById('uma-carta')!;
    const aceOfCups = tarotCards.find((c) => c.id === 'tarot-cups-01')!;

    expect(tarotCards).toHaveLength(78);

    const result = service.interpret(
      'tarot',
      [{ card: aceOfCups, position: spread.positions[0], isReversed: false }],
      'amor',
      {
        interpretations: catalog.getInterpretationsByDeck('tarot-classico'),
        combinations: catalog.getCombinationsByDeck('tarot-classico'),
      }
    );

    expect(result.drawnCards[0].imageUrl).toBe('/cards/tarot/tarot-cups-01.jpg');
    expect(result.drawnCards[0].renderedMeaning.length).toBeGreaterThan(20);
    expect(result.synthesisText).toContain(aceOfCups.name);
  });
});
