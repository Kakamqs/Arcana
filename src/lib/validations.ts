import { z } from 'zod';

export const ReadingThemeSchema = z.enum([
  'geral',
  'amor',
  'trabalho',
  'espiritualidade',
]);

export const CardElementSchema = z.enum([
  'Fogo',
  'Água',
  'Ar',
  'Terra',
  'Éter',
  'Lua',
]);

export const DrawnCardSchema = z.object({
  cardId: z.string().min(1),
  cardName: z.string().min(1),
  cardNumeral: z.string(),
  symbolKey: z.string().min(1),
  imageUrl: z.string().optional(),
  element: CardElementSchema,
  keywords: z.array(z.string()),
  positionOrder: z.number().int().min(1),
  positionLabel: z.string().min(1),
  positionRole: z.string().min(1),
  isReversed: z.boolean(),
  renderedMeaning: z.string().min(1),
  renderedPositionNote: z.string(),
  renderedAdvice: z.string().min(1),
});

export const ReadingSchema = z.object({
  id: z.string().min(1),
  deckId: z.string().min(1),
  deckName: z.string().min(1),
  spreadId: z.string().min(1),
  spreadName: z.string().min(1),
  theme: ReadingThemeSchema,
  question: z.string().optional(),
  readingType: z.enum(['standard', 'daily']),
  dailyDate: z.string().optional(),
  localDateTimeLabel: z.string().optional(),
  consultantName: z.string().optional(),
  consultantBirthDate: z.string().optional(),
  consultantSign: z.string().optional(),
  allowReversed: z.boolean(),
  interpretationVersion: z.string().min(1),
  cards: z.array(DrawnCardSchema).min(1),
  combinations: z.array(z.string()),
  synthesisText: z.string().min(1),
  userNotes: z.string(),
  createdAt: z.string().min(1),
});

export const ReadingListSchema = z.array(ReadingSchema);

export const UserProfileSchema = z.object({
  name: z.string().max(60),
  birthDate: z.string().max(10).optional().default(''),
  allowReversedDefault: z.boolean(),
  defaultDeckSlug: z.string().min(1),
  themePreference: z.enum(['default', 'rose']).optional().default('default'),
});

export const FavoritesDataSchema = z.object({
  readingIds: z.array(z.string()),
  cardIds: z.array(z.string()),
});

export const LastConsultationConfigSchema = z.object({
  deckId: z.string().min(1),
  spreadId: z.string().min(1),
  theme: ReadingThemeSchema,
  allowReversed: z.boolean(),
});

export const BackupPayloadSchema = z.object({
  version: z.literal(1),
  exportedAt: z.string().min(1),
  profile: UserProfileSchema,
  readings: ReadingListSchema,
  favorites: FavoritesDataSchema,
});

export const NewReadingInputSchema = z.object({
  deckId: z.string().min(1),
  spreadId: z.string().min(1),
  theme: ReadingThemeSchema,
  question: z.string().max(240).optional(),
  allowReversed: z.boolean(),
  readingType: z.enum(['standard', 'daily']).default('standard'),
  dailyDate: z.string().optional(),
});
