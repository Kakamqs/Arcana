import type { z } from 'zod';

export const STORAGE_KEYS = {
  PROFILE: 'arcana:v2:profile',
  READINGS: 'arcana:v2:readings',
  FAVORITES: 'arcana:v2:favorites',
  WELCOME_DISMISSED: 'arcana:v2:welcome_dismissed',
  PWA_DISMISSED: 'arcana:v2:pwa_dismissed',
  LAST_CONFIG: 'arcana:v2:last_config',
} as const;

const LEGACY_V1_KEYS = [
  'arcana:v1:profile',
  'arcana:v1:readings',
  'arcana:v1:favorites',
  'arcana:v1:welcome_dismissed',
  'arcana:v1:pwa_dismissed',
  'arcana:v1:last_config',
];

let legacyCleaned = false;

export function isBrowser(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

function purgeLegacyStorageIfNeeded(): void {
  if (legacyCleaned || !isBrowser()) return;
  legacyCleaned = true;
  try {
    LEGACY_V1_KEYS.forEach((key) => {
      window.localStorage.removeItem(key);
    });
  } catch {
    // Ignore storage errors
  }
}

export function readValidatedStorage<T>(
  key: string,
  schema: z.ZodType<T>,
  fallback: T
): T {
  purgeLegacyStorageIfNeeded();
  if (!isBrowser()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed: unknown = JSON.parse(raw);
    const result = schema.safeParse(parsed);
    if (!result.success) {
      return fallback;
    }
    return result.data;
  } catch {
    return fallback;
  }
}

export function writeStorage<T>(key: string, value: T): boolean {
  purgeLegacyStorageIfNeeded();
  if (!isBrowser()) return false;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function readFlag(key: string): boolean {
  purgeLegacyStorageIfNeeded();
  if (!isBrowser()) return false;
  try {
    return window.localStorage.getItem(key) === '1';
  } catch {
    return false;
  }
}

export function writeFlag(key: string, value: boolean): void {
  purgeLegacyStorageIfNeeded();
  if (!isBrowser()) return;
  try {
    if (value) {
      window.localStorage.setItem(key, '1');
    } else {
      window.localStorage.removeItem(key);
    }
  } catch {
    // Ignore storage quota errors
  }
}

export function clearAllArcanaStorage(): void {
  if (!isBrowser()) return;
  try {
    [...Object.values(STORAGE_KEYS), ...LEGACY_V1_KEYS].forEach((key) => {
      window.localStorage.removeItem(key);
    });
  } catch {
    // Ignore storage errors
  }
}
