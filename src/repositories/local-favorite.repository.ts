import {
  readValidatedStorage,
  STORAGE_KEYS,
  writeStorage,
} from '@/lib/storage';
import { FavoritesDataSchema } from '@/lib/validations';
import type { FavoriteRepository } from '@/repositories/interfaces';
import type { FavoritesData } from '@/types/domain';

const DEFAULT_FAVORITES: FavoritesData = {
  readingIds: [],
  cardIds: [],
};

export class LocalFavoriteRepository implements FavoriteRepository {
  getFavorites(): FavoritesData {
    return readValidatedStorage<FavoritesData>(
      STORAGE_KEYS.FAVORITES,
      FavoritesDataSchema,
      DEFAULT_FAVORITES
    );
  }

  toggleReadingFavorite(readingId: string): FavoritesData {
    const current = this.getFavorites();
    const exists = current.readingIds.includes(readingId);
    const next: FavoritesData = {
      ...current,
      readingIds: exists
        ? current.readingIds.filter((id) => id !== readingId)
        : [readingId, ...current.readingIds],
    };
    writeStorage(STORAGE_KEYS.FAVORITES, next);
    return next;
  }

  toggleCardFavorite(cardId: string): FavoritesData {
    const current = this.getFavorites();
    const exists = current.cardIds.includes(cardId);
    const next: FavoritesData = {
      ...current,
      cardIds: exists
        ? current.cardIds.filter((id) => id !== cardId)
        : [cardId, ...current.cardIds],
    };
    writeStorage(STORAGE_KEYS.FAVORITES, next);
    return next;
  }

  isReadingFavorite(readingId: string): boolean {
    return this.getFavorites().readingIds.includes(readingId);
  }

  isCardFavorite(cardId: string): boolean {
    return this.getFavorites().cardIds.includes(cardId);
  }
}
