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
    expect(result.drawnCards[0].renderedMeaning.length).toBeGreaterThan(40);
    expect(result.synthesisText).toContain(aceOfCups.name);
  });

  it('detects elemental contrast (Fogo x Água), polarity contrast, and repeated rank resonance', () => {
    const tarotCards = catalog.getCardsByDeck('tarot-classico');
    const spread = catalog.getSpreadById('tres-cartas-conselho')!;
    const aceOfWands = tarotCards.find((c) => c.id === 'tarot-wands-01')!; // Fogo, Ás
    const aceOfCups = tarotCards.find((c) => c.id === 'tarot-cups-01')!; // Água, Ás
    const aceOfSwords = tarotCards.find((c) => c.id === 'tarot-swords-01')!; // Ar, Ás

    const result = service.interpret(
      'tarot',
      [
        { card: aceOfWands, position: spread.positions[0], isReversed: false },
        { card: aceOfCups, position: spread.positions[1], isReversed: true },
        { card: aceOfSwords, position: spread.positions[2], isReversed: false },
      ],
      'geral',
      {
        interpretations: catalog.getInterpretationsByDeck('tarot-classico'),
        combinations: catalog.getCombinationsByDeck('tarot-classico'),
      }
    );

    const joined = result.combinations.join(' | ');
    expect(joined).toContain('Contraste Fogo × Água');
    expect(joined).toContain('Contraste de Polaridade');
    expect(joined).toContain('Ressonância Numérica');
    expect(result.synthesisText).toContain('Elemento ausente na mesa: Terra');
  });

  it('detects elemental synergy (Fogo + Ar) across adjacent cards', () => {
    const tarotCards = catalog.getCardsByDeck('tarot-classico');
    const spread = catalog.getSpreadById('tres-cartas-tempo')!;
    const sun = tarotCards.find((c) => c.id === 'tarot-19')!; // Fogo
    const star = tarotCards.find((c) => c.id === 'tarot-17')!; // Ar
    const world = tarotCards.find((c) => c.id === 'tarot-21')!; // Terra

    const result = service.interpret(
      'tarot',
      [
        { card: sun, position: spread.positions[0], isReversed: false },
        { card: star, position: spread.positions[1], isReversed: false },
        { card: world, position: spread.positions[2], isReversed: false },
      ],
      'geral',
      {
        interpretations: catalog.getInterpretationsByDeck('tarot-classico'),
        combinations: catalog.getCombinationsByDeck('tarot-classico'),
      }
    );

    const joined = result.combinations.join(' | ');
    expect(joined).toContain('Sinergia Fogo + Ar');
    expect(joined).toContain('Contraste Ar × Terra');
  });
});
