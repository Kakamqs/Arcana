import { describe, expect, it } from 'vitest';
import { SeededRandomProvider } from '@/lib/crypto-random';
import { TarotInterpretationStrategy } from '@/modules/tarot/tarot.strategy';
import type { ReadingReader, ReadingWriter } from '@/repositories/interfaces';
import { StaticCatalogRepository } from '@/repositories/static-catalog.repository';
import { DailyCardService } from '@/services/daily-card.service';
import { InterpretationService } from '@/services/interpretation.service';
import { ReadingService } from '@/services/reading.service';
import { ShuffleService } from '@/services/shuffle.service';
import type { Reading } from '@/types/domain';

class InMemoryReadingRepository implements ReadingWriter, ReadingReader {
  private items: Reading[] = [];

  save(reading: Reading): void {
    this.items = [reading, ...this.items.filter((r) => r.id !== reading.id)];
  }

  findById(id: string): Reading | null {
    return this.items.find((r) => r.id === id) ?? null;
  }

  findAll(): Reading[] {
    return [...this.items];
  }

  findDailyByDate(dailyDate: string): Reading | null {
    return (
      this.items.find(
        (r) => r.readingType === 'daily' && r.dailyDate === dailyDate
      ) ?? null
    );
  }
}

describe('ReadingService & DailyCardService', () => {
  const createFixture = () => {
    const catalog = new StaticCatalogRepository();
    const repo = new InMemoryReadingRepository();
    const shuffle = new ShuffleService(new SeededRandomProvider(99));
    const interpretation = new InterpretationService([
      new TarotInterpretationStrategy(),
    ]);
    let seq = 0;
    const readingService = new ReadingService(
      catalog,
      repo,
      shuffle,
      interpretation,
      () => `reading-${++seq}`
    );
    const dailyService = new DailyCardService(repo, readingService);
    return { repo, readingService, dailyService };
  };

  it('creates and persists an immutable reading', () => {
    const { repo, readingService } = createFixture();
    const created = readingService.createReading({
      deckId: 'tarot-classico',
      spreadId: 'tres-cartas-tempo',
      theme: 'amor',
      question: 'Como está meu momento afetivo?',
      allowReversed: true,
    });

    const loaded = repo.findById(created.id);
    expect(loaded).not.toBeNull();
    expect(loaded?.cards).toHaveLength(3);
    expect(loaded?.cards.map((c) => c.cardId)).toEqual(
      created.cards.map((c) => c.cardId)
    );
  });

  it('returns the exact same daily card on repeated calls for the same localDate', () => {
    const { dailyService } = createFixture();
    const first = dailyService.getOrCreateDailyCard('2026-12-06', 'tarot-classico', true);
    const second = dailyService.getOrCreateDailyCard('2026-12-06', 'tarot-classico', true);

    expect(second.id).toBe(first.id);
    expect(second.cards[0].cardId).toBe(first.cards[0].cardId);
    expect(second.cards[0].isReversed).toBe(first.cards[0].isReversed);

    const nextDay = dailyService.getOrCreateDailyCard('2026-12-07', 'tarot-classico', true);
    expect(nextDay.id).not.toBe(first.id);
  });
});
