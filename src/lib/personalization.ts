import type { CardElement } from '@/types/domain';

export interface ZodiacInfo {
  sign: string;
  element: Exclude<CardElement, 'Éter' | 'Lua'>;
}

export interface PersonalArcanaInfo {
  number: number;
  label: string;
}

export interface ArcanaCalculationResult {
  number: number; // 1..22
  cardId: string; // 'tarot-00' (when 22) or 'tarot-01'..'tarot-21'
  label: string;
  steps: string[];
  soulArcana?: {
    number: number;
    cardId: string;
    label: string;
    step: string;
  };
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
  22: '0 — O Louco',
};

function arcanaNumberToCardId(num: number): string {
  if (num === 22 || num === 0) return 'tarot-00';
  return `tarot-${String(num).padStart(2, '0')}`;
}

function reduceDigitsWithSteps(digitString: string): ArcanaCalculationResult {
  const steps: string[] = [];
  let currentDigits = digitString.split('').map(Number);
  let sum = currentDigits.reduce((acc, n) => acc + n, 0);
  steps.push(`${currentDigits.join(' + ')} = ${sum}`);

  while (sum > 22) {
    currentDigits = String(sum).split('').map(Number);
    sum = currentDigits.reduce((acc, n) => acc + n, 0);
    steps.push(`${currentDigits.join(' + ')} = ${sum}`);
  }

  let soulArcana: ArcanaCalculationResult['soulArcana'];
  if (sum >= 10 && sum <= 21) {
    const soulDigits = String(sum).split('').map(Number);
    const soulSum = soulDigits.reduce((acc, n) => acc + n, 0);
    soulArcana = {
      number: soulSum,
      cardId: arcanaNumberToCardId(soulSum),
      label: MAJOR_ARCANA_NAMES[soulSum] ?? `Arcano ${soulSum}`,
      step: `${soulDigits.join(' + ')} = ${soulSum}`,
    };
  }

  return {
    number: sum,
    cardId: arcanaNumberToCardId(sum),
    label: MAJOR_ARCANA_NAMES[sum] ?? `Arcano ${sum}`,
    steps,
    soulArcana,
  };
}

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

export function isSpecialWitchDate(birthDate?: string): boolean {
  return birthDate?.trim() === '2007-08-12';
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

export function calculatePersonalArcana(birthDate?: string): ArcanaCalculationResult | null {
  const parsed = parseValidBirthDate(birthDate);
  if (!parsed) return null;

  // Brazilian DDMMAAAA order so steps match e.g. 2+7+0+1+2+0+0+7 = 19
  const digits = `${String(parsed.day).padStart(2, '0')}${String(parsed.month).padStart(
    2,
    '0'
  )}${parsed.year}`;

  return reduceDigitsWithSteps(digits);
}

export function calculateYearArcana(
  birthDate?: string,
  targetYear: number = new Date().getFullYear()
): ArcanaCalculationResult | null {
  const parsed = parseValidBirthDate(birthDate);
  if (!parsed || !Number.isInteger(targetYear) || targetYear < 1900 || targetYear > 2200) {
    return null;
  }

  const digits = `${String(parsed.day).padStart(2, '0')}${String(parsed.month).padStart(
    2,
    '0'
  )}${targetYear}`;

  return reduceDigitsWithSteps(digits);
}

export interface MonthlyArcanaItem {
  month: number; // 1..12
  monthName: string;
  number: number; // 1..22
  cardId: string;
  label: string;
}

const MONTH_NAMES = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

export function calculateUniversalYearArcana(
  targetYear: number = new Date().getFullYear()
): ArcanaCalculationResult | null {
  if (!Number.isInteger(targetYear) || targetYear < 1900 || targetYear > 2200) {
    return null;
  }
  return reduceDigitsWithSteps(String(targetYear));
}

export function calculateYearChallengeArcana(
  birthDate?: string,
  targetYear: number = new Date().getFullYear()
): { number: number; cardId: string; label: string } | null {
  const personal = calculatePersonalArcana(birthDate);
  const annual = calculateYearArcana(birthDate, targetYear);
  if (!personal || !annual) return null;

  let diff = Math.abs(annual.number - personal.number);
  if (diff === 0) diff = 22;

  return {
    number: diff,
    cardId: arcanaNumberToCardId(diff),
    label: MAJOR_ARCANA_NAMES[diff] ?? `Arcano ${diff}`,
  };
}

export function calculateMonthlyArcanas(
  birthDate?: string,
  targetYear: number = new Date().getFullYear()
): MonthlyArcanaItem[] {
  const annual = calculateYearArcana(birthDate, targetYear);
  if (!annual) return [];

  return MONTH_NAMES.map((monthName, idx) => {
    const month = idx + 1;
    let sum = annual.number + month;
    while (sum > 22) {
      sum = String(sum)
        .split('')
        .reduce((acc, ch) => acc + Number(ch), 0);
    }
    return {
      month,
      monthName,
      number: sum,
      cardId: arcanaNumberToCardId(sum),
      label: MAJOR_ARCANA_NAMES[sum] ?? `Arcano ${sum}`,
    };
  });
}

export function getPersonalArcanaNumber(birthDate?: string): PersonalArcanaInfo | null {
  const result = calculatePersonalArcana(birthDate);
  if (!result) return null;
  return { number: result.number, label: result.label };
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
