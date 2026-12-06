import type { ReadingReader } from '@/repositories/interfaces';
import type { ReadingService } from '@/services/reading.service';
import type { Reading } from '@/types/domain';

export class DailyCardService {
  constructor(
    private readonly readingReader: ReadingReader,
    private readonly readingService: ReadingService
  ) {}

  getTodayCard(localDate: string): Reading | null {
    return this.readingReader.findDailyByDate(localDate);
  }

  getOrCreateDailyCard(
    localDate: string,
    deckId: string = 'tarot-classico',
    allowReversed: boolean = true,
    consultant?: { name?: string; birthDate?: string }
  ): Reading {
    const existing = this.readingReader.findDailyByDate(localDate);
    if (existing) {
      return existing;
    }

    return this.readingService.createReading({
      deckId,
      spreadId: 'uma-carta',
      theme: 'geral',
      question: 'Qual é a energia e o conselho para o meu dia hoje?',
      allowReversed,
      readingType: 'daily',
      dailyDate: localDate,
      consultantName: consultant?.name,
      consultantBirthDate: consultant?.birthDate,
    });
  }
}
