import { describe, expect, it } from 'vitest';
import { SeededRandomProvider } from '@/lib/crypto-random';
import {
  buildPersonalContext,
  calculateMonthlyArcanas,
  calculatePersonalArcana,
  calculateUniversalYearArcana,
  calculateYearArcana,
  calculateYearChallengeArcana,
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

  it('computes exact digit sum steps for 27/01/2007 (19 - O Sol) and year 2026 (20 - O Julgamento)', () => {
    const personal = calculatePersonalArcana('2007-01-27');
    expect(personal).not.toBeNull();
    expect(personal!.number).toBe(19);
    expect(personal!.cardId).toBe('tarot-19');
    expect(personal!.steps).toEqual(['2 + 7 + 0 + 1 + 2 + 0 + 0 + 7 = 19']);
    expect(personal!.soulArcana?.number).toBe(10);
    expect(personal!.soulArcana?.cardId).toBe('tarot-10');

    const year2026 = calculateYearArcana('2007-01-27', 2026);
    expect(year2026).not.toBeNull();
    expect(year2026!.number).toBe(20);
    expect(year2026!.cardId).toBe('tarot-20');
    expect(year2026!.steps).toEqual(['2 + 7 + 0 + 1 + 2 + 0 + 2 + 6 = 20']);
  });

  it('handles multi-step reduction (>22) and maps 22 to tarot-00', () => {
    // 29/09/1999 => 2+9+0+9+1+9+9+9 = 48 => 4+8 = 12
    const reduced = calculatePersonalArcana('1999-09-29');
    expect(reduced?.steps).toEqual([
      '2 + 9 + 0 + 9 + 1 + 9 + 9 + 9 = 48',
      '4 + 8 = 12',
    ]);
    expect(reduced?.number).toBe(12);
    expect(reduced?.cardId).toBe('tarot-12');

    // 28/09/1903 => 2+8+0+9+1+9+0+3 = 32? Wait: 28/09/1930 => 2+8+0+9+1+9+3+0 = 32 => 5. For 22: 29/09/1902 => 2+9+0+9+1+9+0+2 = 32. 19/09/1903 => 1+9+0+9+1+9+0+3 = 32. 29/09/2000 => 2+9+0+9+2+0+0+0 = 22
    const fool = calculatePersonalArcana('2000-09-29');
    expect(fool?.number).toBe(22);
    expect(fool?.cardId).toBe('tarot-00');
  });

  it('computes universal year, growth challenge, and 12 monthly arcanas', () => {
    const univ = calculateUniversalYearArcana(2026);
    expect(univ?.number).toBe(10);
    expect(univ?.cardId).toBe('tarot-10');

    const challenge = calculateYearChallengeArcana('2007-01-27', 2026);
    expect(challenge?.number).toBe(1); // |20 - 19| = 1
    expect(challenge?.cardId).toBe('tarot-01');

    const months = calculateMonthlyArcanas('2007-01-27', 2026);
    expect(months).toHaveLength(12);
    expect(months[0].monthName).toBe('Janeiro');
    expect(months[0].number).toBe(21); // 20 + 1 = 21
    expect(months[2].number).toBe(5); // 20 + 3 = 23 -> 2 + 3 = 5
    expect(months.every((m) => m.number >= 1 && m.number <= 22)).toBe(true);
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
