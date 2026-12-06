import type { RandomNumberGenerator } from '@/lib/crypto-random';

export interface ShuffledPick {
  cardId: string;
  isReversed: boolean;
}

export interface ShuffleDrawOptions {
  count: number;
  allowReversed: boolean;
  deckSupportsReversed: boolean;
  reversedProbability?: number;
}

export class ShuffleService {
  constructor(private readonly rng: RandomNumberGenerator) {}

  drawCards(cardIds: string[], options: ShuffleDrawOptions): ShuffledPick[] {
    const {
      count,
      allowReversed,
      deckSupportsReversed,
      reversedProbability = 0.3,
    } = options;

    if (!Number.isInteger(count) || count <= 0) {
      throw new Error('A quantidade de cartas deve ser maior que zero.');
    }

    const uniqueIds = Array.from(new Set(cardIds));
    if (count > uniqueIds.length) {
      throw new Error(
        `Quantidade solicitada (${count}) excede o total de cartas únicas no baralho (${uniqueIds.length}).`
      );
    }

    // Fisher-Yates shuffle
    const pool = [...uniqueIds];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = this.rng.nextInt(0, i + 1);
      const temp = pool[i];
      pool[i] = pool[j];
      pool[j] = temp;
    }

    const canReverse = allowReversed && deckSupportsReversed;
    const threshold = Math.round(reversedProbability * 1000);

    return pool.slice(0, count).map((cardId) => {
      const isReversed = canReverse ? this.rng.nextInt(0, 1000) < threshold : false;
      return { cardId, isReversed };
    });
  }
}
