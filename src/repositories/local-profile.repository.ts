import {
  clearAllArcanaStorage,
  readValidatedStorage,
  STORAGE_KEYS,
  writeStorage,
} from '@/lib/storage';
import {
  BackupPayloadSchema,
  FavoritesDataSchema,
  LastConsultationConfigSchema,
  ReadingListSchema,
  UserProfileSchema,
} from '@/lib/validations';
import type { BackupRepository, ProfileRepository } from '@/repositories/interfaces';
import type {
  BackupPayload,
  LastConsultationConfig,
  UserProfile,
} from '@/types/domain';

export const DEFAULT_PROFILE: UserProfile = {
  name: '',
  birthDate: '',
  allowReversedDefault: true,
  defaultDeckSlug: 'tarot-classico',
  themePreference: 'default',
};

export class LocalProfileRepository implements ProfileRepository, BackupRepository {
  getProfile(): UserProfile {
    return readValidatedStorage<UserProfile>(
      STORAGE_KEYS.PROFILE,
      UserProfileSchema,
      DEFAULT_PROFILE
    );
  }

  saveProfile(profile: UserProfile): UserProfile {
    const parsed = UserProfileSchema.safeParse(profile);
    const sanitized = parsed.success ? parsed.data : DEFAULT_PROFILE;
    writeStorage(STORAGE_KEYS.PROFILE, sanitized);
    return sanitized;
  }

  getLastConfig(): LastConsultationConfig | null {
    return readValidatedStorage<LastConsultationConfig | null>(
      STORAGE_KEYS.LAST_CONFIG,
      LastConsultationConfigSchema.nullable(),
      null
    );
  }

  saveLastConfig(config: LastConsultationConfig): void {
    const parsed = LastConsultationConfigSchema.safeParse(config);
    if (parsed.success) {
      writeStorage(STORAGE_KEYS.LAST_CONFIG, parsed.data);
    }
  }

  exportBackup(): BackupPayload {
    const profile = this.getProfile();
    const readings = readValidatedStorage(
      STORAGE_KEYS.READINGS,
      ReadingListSchema,
      []
    );
    const favorites = readValidatedStorage(
      STORAGE_KEYS.FAVORITES,
      FavoritesDataSchema,
      { readingIds: [], cardIds: [] }
    );

    return {
      version: 1,
      exportedAt: new Date().toISOString(),
      profile,
      readings,
      favorites,
    };
  }

  importBackup(
    rawJson: string
  ): { ok: true; payload: BackupPayload } | { ok: false; error: string } {
    try {
      const parsedJson: unknown = JSON.parse(rawJson);
      const validation = BackupPayloadSchema.safeParse(parsedJson);
      if (!validation.success) {
        return {
          ok: false,
          error: 'Arquivo de backup inválido. Seus dados atuais foram mantidos.',
        };
      }

      const payload = validation.data;
      writeStorage(STORAGE_KEYS.PROFILE, payload.profile);
      writeStorage(STORAGE_KEYS.READINGS, payload.readings);
      writeStorage(STORAGE_KEYS.FAVORITES, payload.favorites);

      return { ok: true, payload };
    } catch {
      return {
        ok: false,
        error: 'Arquivo de backup inválido. Seus dados atuais foram mantidos.',
      };
    }
  }

  clearAll(): void {
    clearAllArcanaStorage();
  }
}
