import {
  readValidatedStorage,
  STORAGE_KEYS,
  writeStorage,
} from '@/lib/storage';
import { ReadingListSchema } from '@/lib/validations';
import type {
  ReadingDeleter,
  ReadingNotesUpdater,
  ReadingReader,
  ReadingWriter,
} from '@/repositories/interfaces';
import type { Reading } from '@/types/domain';

export class LocalReadingRepository
  implements ReadingWriter, ReadingReader, ReadingNotesUpdater, ReadingDeleter
{
  findAll(): Reading[] {
    const readings = readValidatedStorage<Reading[]>(
      STORAGE_KEYS.READINGS,
      ReadingListSchema,
      []
    );
    return [...readings].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  findById(id: string): Reading | null {
    return this.findAll().find((r) => r.id === id) ?? null;
  }

  findDailyByDate(dailyDate: string): Reading | null {
    return (
      this.findAll().find(
        (r) => r.readingType === 'daily' && r.dailyDate === dailyDate
      ) ?? null
    );
  }

  save(reading: Reading): void {
    const current = this.findAll().filter((r) => r.id !== reading.id);
    writeStorage(STORAGE_KEYS.READINGS, [reading, ...current]);
  }

  updateNotes(id: string, notes: string): Reading | null {
    const current = this.findAll();
    let updated: Reading | null = null;
    const next = current.map((reading) => {
      if (reading.id !== id) return reading;
      updated = { ...reading, userNotes: notes };
      return updated;
    });
    if (updated) {
      writeStorage(STORAGE_KEYS.READINGS, next);
    }
    return updated;
  }

  deleteById(id: string): void {
    const current = this.findAll().filter((r) => r.id !== id);
    writeStorage(STORAGE_KEYS.READINGS, current);
  }
}
