import type {
  BackupPayload,
  Card,
  CardCombination,
  CardInterpretation,
  Deck,
  FavoritesData,
  LastConsultationConfig,
  Reading,
  Spread,
  UserProfile,
} from '@/types/domain';

export interface CatalogReader {
  getDecks(): Deck[];
  getDeckById(id: string): Deck | undefined;
  getDeckBySlug(slug: string): Deck | undefined;
  getSpreads(): Spread[];
  getSpreadById(id: string): Spread | undefined;
  getCardsByDeck(deckId: string): Card[];
  getCardById(cardId: string): Card | undefined;
  getAllCards(): Card[];
  getInterpretationsByDeck(deckId: string): CardInterpretation[];
  getCombinationsByDeck(deckId: string): CardCombination[];
}

export interface ReadingWriter {
  save(reading: Reading): void;
}

export interface ReadingReader {
  findById(id: string): Reading | null;
  findAll(): Reading[];
  findDailyByDate(dailyDate: string): Reading | null;
}

export interface ReadingNotesUpdater {
  updateNotes(id: string, notes: string): Reading | null;
}

export interface ReadingDeleter {
  deleteById(id: string): void;
}

export interface FavoriteRepository {
  getFavorites(): FavoritesData;
  toggleReadingFavorite(readingId: string): FavoritesData;
  toggleCardFavorite(cardId: string): FavoritesData;
  isReadingFavorite(readingId: string): boolean;
  isCardFavorite(cardId: string): boolean;
}

export interface ProfileRepository {
  getProfile(): UserProfile;
  saveProfile(profile: UserProfile): UserProfile;
  getLastConfig(): LastConsultationConfig | null;
  saveLastConfig(config: LastConsultationConfig): void;
}

export interface BackupRepository {
  exportBackup(): BackupPayload;
  importBackup(rawJson: string): { ok: true; payload: BackupPayload } | { ok: false; error: string };
  clearAll(): void;
}
