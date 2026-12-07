export type SystemType = 'tarot' | 'lenormand' | 'oracle';

export type ReadingTheme = 'geral' | 'amor' | 'trabalho' | 'espiritualidade';

export type CardOrientation = 'upright' | 'reversed';

export type ReadingType = 'standard' | 'daily';

export type CardElement = 'Fogo' | 'Água' | 'Ar' | 'Terra' | 'Éter' | 'Lua';

export interface Deck {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  systemType: SystemType;
  supportsReversed: boolean;
  cardCount: number;
  description: string;
  accentLabel: string;
}

export interface SpreadPosition {
  order: number;
  label: string;
  role: string;
  description: string;
  x: number; // 0..100 for miniature layout preview
  y: number; // 0..100 for miniature layout preview
}

export interface Spread {
  id: string;
  slug: string;
  name: string;
  category: 'rapida' | 'autoconhecimento' | 'relacionamento' | 'decisao';
  cardCount: number;
  description: string;
  recommendedFor: string;
  positions: SpreadPosition[];
}

export interface Card {
  id: string;
  deckId: string;
  number: number;
  numeral: string;
  name: string;
  arcana?: 'major' | 'minor';
  suit?: 'paus' | 'copas' | 'espadas' | 'ouros';
  element: CardElement;
  archetype: string;
  keywordsUpright: string[];
  keywordsReversed: string[];
  summary: string;
  symbolKey: string;
  imageUrl?: string;
}

export interface CardInterpretation {
  cardId: string;
  theme: ReadingTheme;
  orientation: CardOrientation;
  positionRole: string; // 'default' or specific spread role
  meaning: string;
  advice: string;
}

export interface CardCombination {
  cardIds: [string, string];
  title: string;
  meaning: string;
}

export interface DrawnCard {
  cardId: string;
  cardName: string;
  cardNumeral: string;
  symbolKey: string;
  imageUrl?: string;
  element: CardElement;
  keywords: string[];
  positionOrder: number;
  positionLabel: string;
  positionRole: string;
  isReversed: boolean;
  renderedMeaning: string;
  renderedPositionNote: string;
  renderedAdvice: string;
}

export interface Reading {
  id: string;
  deckId: string;
  deckName: string;
  spreadId: string;
  spreadName: string;
  theme: ReadingTheme;
  question?: string;
  readingType: ReadingType;
  dailyDate?: string; // 'YYYY-MM-DD'
  localDateTimeLabel?: string;
  consultantName?: string;
  consultantBirthDate?: string;
  consultantSign?: string;
  allowReversed: boolean;
  interpretationVersion: string;
  cards: DrawnCard[];
  combinations: string[];
  synthesisText: string;
  userNotes: string;
  createdAt: string;
}

export type AppTheme = 'default' | 'rose';

export interface UserProfile {
  name: string;
  birthDate?: string; // 'YYYY-MM-DD' or ''
  allowReversedDefault: boolean;
  defaultDeckSlug: string;
  themePreference?: AppTheme;
}

export interface FavoritesData {
  readingIds: string[];
  cardIds: string[];
}

export interface LastConsultationConfig {
  deckId: string;
  spreadId: string;
  theme: ReadingTheme;
  allowReversed: boolean;
}

export interface BackupPayload {
  version: 1;
  exportedAt: string;
  profile: UserProfile;
  readings: Reading[];
  favorites: FavoritesData;
}
