export interface RandomNumberGenerator {
  nextInt(min: number, maxExclusive: number): number;
}

/**
 * Cryptographically secure uniform integer generator using Web Crypto API
 * with rejection sampling to eliminate modulo bias.
 */
export class WebCryptoRandomProvider implements RandomNumberGenerator {
  nextInt(min: number, maxExclusive: number): number {
    if (!Number.isInteger(min) || !Number.isInteger(maxExclusive)) {
      throw new Error('Os limites devem ser números inteiros.');
    }
    const range = maxExclusive - min;
    if (range <= 0) {
      throw new Error('Intervalo inválido para sorteio.');
    }
    if (range === 1) {
      return min;
    }

    const maxUint32 = 0xffffffff;
    const limit = maxUint32 - ((maxUint32 + 1) % range);
    const buffer = new Uint32Array(1);

    let value: number;
    do {
      globalThis.crypto.getRandomValues(buffer);
      value = buffer[0];
    } while (value > limit);

    return min + (value % range);
  }
}

/**
 * Deterministic Mulberry32 PRNG strictly for reproducible unit tests.
 */
export class SeededRandomProvider implements RandomNumberGenerator {
  private state: number;

  constructor(seed: number = 1337) {
    this.state = seed >>> 0;
  }

  private nextUint32(): number {
    let t = (this.state += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return (t ^ (t >>> 14)) >>> 0;
  }

  nextInt(min: number, maxExclusive: number): number {
    if (!Number.isInteger(min) || !Number.isInteger(maxExclusive)) {
      throw new Error('Os limites devem ser números inteiros.');
    }
    const range = maxExclusive - min;
    if (range <= 0) {
      throw new Error('Intervalo inválido para sorteio.');
    }
    if (range === 1) {
      return min;
    }

    const maxUint32 = 0xffffffff;
    const limit = maxUint32 - ((maxUint32 + 1) % range);
    let value: number;
    do {
      value = this.nextUint32();
    } while (value > limit);

    return min + (value % range);
  }
}
