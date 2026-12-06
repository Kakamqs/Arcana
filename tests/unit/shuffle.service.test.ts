import { describe, expect, it } from 'vitest';
import {
  SeededRandomProvider,
  WebCryptoRandomProvider,
} from '@/lib/crypto-random';
import { ShuffleService } from '@/services/shuffle.service';

const MAJOR_ARCANA_IDS = Array.from({ length: 22 }, (_, i) => `tarot-${i}`);

describe('WebCryptoRandomProvider', () => {
  it('generates integers strictly within [min, maxExclusive)', () => {
    const rng = new WebCryptoRandomProvider();
    for (let i = 0; i < 2000; i++) {
      const n = rng.nextInt(0, 22);
      expect(Number.isInteger(n)).toBe(true);
      expect(n).toBeGreaterThanOrEqual(0);
      expect(n).toBeLessThan(22);
    }
  });

  it('throws on invalid bounds', () => {
    const rng = new WebCryptoRandomProvider();
    expect(() => rng.nextInt(5, 5)).toThrow();
    expect(() => rng.nextInt(10, 2)).toThrow();
  });
});

describe('ShuffleService', () => {
  it('executes 10,000 draws with WebCryptoRandomProvider with zero duplicate cards', () => {
    const service = new ShuffleService(new WebCryptoRandomProvider());

    for (let i = 0; i < 10_000; i++) {
      const picks = service.drawCards(MAJOR_ARCANA_IDS, {
        count: 10,
        allowReversed: true,
        deckSupportsReversed: true,
      });

      expect(picks).toHaveLength(10);
      const uniqueIds = new Set(picks.map((p) => p.cardId));
      expect(uniqueIds.size).toBe(10);
    }
  });

  it('executes 10,000 draws with SeededRandomProvider with zero duplicate cards', () => {
    const service = new ShuffleService(new SeededRandomProvider(42));

    for (let i = 0; i < 10_000; i++) {
      const picks = service.drawCards(MAJOR_ARCANA_IDS, {
        count: 5,
        allowReversed: true,
        deckSupportsReversed: true,
      });

      expect(picks).toHaveLength(5);
      const uniqueIds = new Set(picks.map((p) => p.cardId));
      expect(uniqueIds.size).toBe(5);
    }
  });

  it('produces 0% reversed cards when allowReversed is false', () => {
    const service = new ShuffleService(new WebCryptoRandomProvider());
    for (let i = 0; i < 500; i++) {
      const picks = service.drawCards(MAJOR_ARCANA_IDS, {
        count: 5,
        allowReversed: false,
        deckSupportsReversed: true,
      });
      expect(picks.every((p) => p.isReversed === false)).toBe(true);
    }
  });

  it('produces 0% reversed cards when deckSupportsReversed is false', () => {
    const service = new ShuffleService(new WebCryptoRandomProvider());
    for (let i = 0; i < 500; i++) {
      const picks = service.drawCards(MAJOR_ARCANA_IDS, {
        count: 5,
        allowReversed: true,
        deckSupportsReversed: false,
      });
      expect(picks.every((p) => p.isReversed === false)).toBe(true);
    }
  });

  it('produces approximately 30% reversed cards over 10,000 single draws', () => {
    const service = new ShuffleService(new WebCryptoRandomProvider());
    let reversedCount = 0;
    const iterations = 10_000;

    for (let i = 0; i < iterations; i++) {
      const [pick] = service.drawCards(MAJOR_ARCANA_IDS, {
        count: 1,
        allowReversed: true,
        deckSupportsReversed: true,
        reversedProbability: 0.3,
      });
      if (pick.isReversed) reversedCount++;
    }

    const ratio = reversedCount / iterations;
    expect(ratio).toBeGreaterThanOrEqual(0.27);
    expect(ratio).toBeLessThanOrEqual(0.33);
  });

  it('throws when requested count exceeds deck size or is non-positive', () => {
    const service = new ShuffleService(new SeededRandomProvider(1));
    expect(() =>
      service.drawCards(MAJOR_ARCANA_IDS, {
        count: 23,
        allowReversed: true,
        deckSupportsReversed: true,
      })
    ).toThrow();
    expect(() =>
      service.drawCards(MAJOR_ARCANA_IDS, {
        count: 0,
        allowReversed: true,
        deckSupportsReversed: true,
      })
    ).toThrow();
  });
});
