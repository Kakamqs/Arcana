import { describe, expect, it } from 'vitest';
import { SeededRandomProvider } from '@/lib/crypto-random';
import {
  buildPersonalContext,
  getPersonalArcanaNumber,
  getZodiacInfo,
} from '@/lib/personalization';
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

describe('Personalization helpers', () => {
  it('computes zodiac sign & element from YYYY-MM-DD', () => {
    expect(getZodiacInfo('1998-04-10')).toEqual({ sign: 'Áries', element: 'Fogo' });
    expect(getZodiacInfo('1995-11-05')).toEqual({ sign: 'Escorpião', element: 'Água' });
    expect(getZodiacInfo('invalid-date')).toBeNull();
    expect(getZodiacInfo('2001-02-30')).toBeNull();
  });

  it('reduces birth date digits into a valid Major Arcana number (1..22)', () => {
    const arcana = getPersonalArcanaNumber('1998-04-10');
    expect(arcana).not.toBeNull();
    expect(arcana!.number).toBeGreaterThanOrEqual(1);
    expect(arcana!.number).toBeLessThanOrEqual(22);
  });

  it('builds PersonalContext cleanly when name and/or birthDate are provided', () => {
    const ctx = buildPersonalContext('Kauã', '1998-04-10');
    expect(ctx?.name).toBe('Kauã');
    expect(ctx?.sign).toBe('Áries');
    expect(ctx?.element).toBe('Fogo');
    expect(buildPersonalContext('', '')).toBeUndefined();
  });
});

describe('Personalized ReadingService & DailyCardService', () => {
  const createFixture = () => {
    const catalog = new StaticCatalogRepository();
    const repo = new InMemoryReadingRepository();
    const shuffle = new ShuffleService(new SeededRandomProvider(2026));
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
    return { readingService, dailyService };
  };

  it('weaves consultant name and zodiac sign into deterministic synthesis', () => {
    const { readingService } = createFixture();
    const reading = readingService.createReading({
      deckId: 'tarot-classico',
      spreadId: 'tres-cartas-tempo',
      theme: 'geral',
      allowReversed: true,
      consultantName: 'Marina',
      consultantBirthDate: '1998-04-10',
    });

    expect(reading.consultantName).toBe('Marina');
    expect(reading.consultantSign).toBe('Áries');
    expect(reading.localDateTimeLabel).toBeTruthy();
    expect(reading.synthesisText).toContain('Marina');
    expect(reading.synthesisText).toContain('Áries');
  });

  it('binds daily card to localDate and consultant info while keeping daily idempotency', () => {
    const { dailyService } = createFixture();
    const daily = dailyService.getOrCreateDailyCard(
      '2026-12-06',
      'tarot-classico',
      true,
      { name: 'Kauã', birthDate: '1998-04-10' }
    );

    expect(daily.dailyDate).toBe('2026-12-06');
    expect(daily.consultantName).toBe('Kauã');
    expect(daily.consultantSign).toBe('Áries');
    expect(daily.synthesisText).toContain('Kauã');

    const sameDayAgain = dailyService.getOrCreateDailyCard(
      '2026-12-06',
      'tarot-classico',
      true,
      { name: 'Outro Nome', birthDate: '1990-01-01' }
    );
    expect(sameDayAgain.id).toBe(daily.id);
    expect(sameDayAgain.cards[0].cardId).toBe(daily.cards[0].cardId);
  });
});
