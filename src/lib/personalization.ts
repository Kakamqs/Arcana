import type { CardElement } from '@/types/domain';

export interface ZodiacInfo {
  sign: string;
  element: Exclude<CardElement, 'Éter' | 'Lua'>;
}

export interface PersonalArcanaInfo {
  number: number;
  label: string;
}

export interface PersonalContext {
  name?: string;
  birthDate?: string;
  sign?: string;
  element?: string;
  personalArcana?: string;
}

const MAJOR_ARCANA_NAMES: Record<number, string> = {
  1: 'I — O Mago',
  2: 'II — A Sacerdotisa',
  3: 'III — A Imperatriz',
  4: 'IV — O Imperador',
  5: 'V — O Hierofante',
  6: 'VI — Os Enamorados',
  7: 'VII — O Carro',
  8: 'VIII — A Força',
  9: 'IX — O Eremita',
  10: 'X — A Roda da Fortuna',
  11: 'XI — A Justiça',
  12: 'XII — O Enforcado',
  13: 'XIII — A Morte',
  14: 'XIV — A Temperança',
  15: 'XV — O Diabo',
  16: 'XVI — A Torre',
  17: 'XVII — A Estrela',
  18: 'XVIII — A Lua',
  19: 'XIX — O Sol',
  20: 'XX — O Julgamento',
  21: 'XXI — O Mundo',
  22: '0/XXII — O Louco',
};

function parseValidBirthDate(birthDate?: string): { year: number; month: number; day: number } | null {
  if (!birthDate) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(birthDate.trim());
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;

  const probe = new Date(Date.UTC(year, month - 1, day));
  if (
    probe.getUTCFullYear() !== year ||
    probe.getUTCMonth() + 1 !== month ||
    probe.getUTCDate() !== day
  ) {
    return null;
  }

  return { year, month, day };
}

export function getZodiacInfo(birthDate?: string): ZodiacInfo | null {
  const parsed = parseValidBirthDate(birthDate);
  if (!parsed) return null;
  const { month, day } = parsed;

  if ((month === 3 && day >= 21) || (month === 4 && day <= 19)) {
    return { sign: 'Áries', element: 'Fogo' };
  }
  if ((month === 4 && day >= 20) || (month === 5 && day <= 20)) {
    return { sign: 'Touro', element: 'Terra' };
  }
  if ((month === 5 && day >= 21) || (month === 6 && day <= 20)) {
    return { sign: 'Gêmeos', element: 'Ar' };
  }
  if ((month === 6 && day >= 21) || (month === 7 && day <= 22)) {
    return { sign: 'Câncer', element: 'Água' };
  }
  if ((month === 7 && day >= 23) || (month === 8 && day <= 22)) {
    return { sign: 'Leão', element: 'Fogo' };
  }
  if ((month === 8 && day >= 23) || (month === 9 && day <= 22)) {
    return { sign: 'Virgem', element: 'Terra' };
  }
  if ((month === 9 && day >= 23) || (month === 10 && day <= 22)) {
    return { sign: 'Libra', element: 'Ar' };
  }
  if ((month === 10 && day >= 23) || (month === 11 && day <= 21)) {
    return { sign: 'Escorpião', element: 'Água' };
  }
  if ((month === 11 && day >= 22) || (month === 12 && day <= 21)) {
    return { sign: 'Sagitário', element: 'Fogo' };
  }
  if ((month === 12 && day >= 22) || (month === 1 && day <= 19)) {
    return { sign: 'Capricórnio', element: 'Terra' };
  }
  if ((month === 1 && day >= 20) || (month === 2 && day <= 18)) {
    return { sign: 'Aquário', element: 'Ar' };
  }
  return { sign: 'Peixes', element: 'Água' };
}

export function getPersonalArcanaNumber(birthDate?: string): PersonalArcanaInfo | null {
  const parsed = parseValidBirthDate(birthDate);
  if (!parsed) return null;

  const digits = `${parsed.year}${String(parsed.month).padStart(2, '0')}${String(
    parsed.day
  ).padStart(2, '0')}`;
  let sum = digits.split('').reduce((acc, ch) => acc + Number(ch), 0);

  while (sum > 22) {
    sum = String(sum)
      .split('')
      .reduce((acc, ch) => acc + Number(ch), 0);
  }

  return {
    number: sum,
    label: MAJOR_ARCANA_NAMES[sum] ?? `Arcano ${sum}`,
  };
}

export function buildPersonalContext(
  name?: string,
  birthDate?: string
): PersonalContext | undefined {
  const trimmedName = name?.trim() || undefined;
  const trimmedBirth = birthDate?.trim() || undefined;
  const zodiac = getZodiacInfo(trimmedBirth);
  const arcana = getPersonalArcanaNumber(trimmedBirth);

  if (!trimmedName && !zodiac && !arcana) {
    return undefined;
  }

  return {
    name: trimmedName,
    birthDate: zodiac ? trimmedBirth : undefined,
    sign: zodiac?.sign,
    element: zodiac?.element,
    personalArcana: arcana?.label,
  };
}
