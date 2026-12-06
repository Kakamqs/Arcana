import { formatLocalDateTime } from '@/lib/lunar';
import { buildPersonalContext } from '@/lib/personalization';
import type { CatalogReader, ReadingWriter } from '@/repositories/interfaces';
import type { InterpretationService } from '@/services/interpretation.service';
import type { ShuffleService } from '@/services/shuffle.service';
import type { Reading, ReadingTheme, ReadingType } from '@/types/domain';

export interface CreateReadingInput {
  deckId: string;
  spreadId: string;
  theme: ReadingTheme;
  question?: string;
  allowReversed: boolean;
  readingType?: ReadingType;
  dailyDate?: string;
  consultantName?: string;
  consultantBirthDate?: string;
}

export class ReadingService {
  constructor(
    private readonly catalogRepo: CatalogReader,
    private readonly readingWriter: ReadingWriter,
    private readonly shuffleService: ShuffleService,
    private readonly interpretationService: InterpretationService,
    private readonly idGenerator: () => string,
    private readonly nowProvider: () => Date = () => new Date()
  ) {}

  createReading(input: CreateReadingInput): Reading {
    const deck = this.catalogRepo.getDeckById(input.deckId);
    if (!deck) {
      throw new Error(`Baralho "${input.deckId}" não encontrado.`);
    }

    const spread = this.catalogRepo.getSpreadById(input.spreadId);
    if (!spread) {
      throw new Error(`Tiragem "${input.spreadId}" não encontrada.`);
    }

    const deckCards = this.catalogRepo.getCardsByDeck(deck.id);
    if (deckCards.length < spread.cardCount) {
      throw new Error(
        `O baralho "${deck.name}" não possui cartas suficientes para esta tiragem.`
      );
    }

    const picks = this.shuffleService.drawCards(
      deckCards.map((c) => c.id),
      {
        count: spread.cardCount,
        allowReversed: input.allowReversed,
        deckSupportsReversed: deck.supportsReversed,
      }
    );

    const cardMap = new Map(deckCards.map((c) => [c.id, c]));
    const inputs = picks.map((pick, index) => {
      const card = cardMap.get(pick.cardId);
      const position = spread.positions[index];
      if (!card || !position) {
        throw new Error('Erro interno ao mapear carta sorteada para posição.');
      }
      return {
        card,
        position,
        isReversed: pick.isReversed,
      };
    });

    const personalContext = buildPersonalContext(
      input.consultantName,
      input.consultantBirthDate
    );

    const editorialResult = this.interpretationService.interpret(
      deck.systemType,
      inputs,
      input.theme,
      {
        interpretations: this.catalogRepo.getInterpretationsByDeck(deck.id),
        combinations: this.catalogRepo.getCombinationsByDeck(deck.id),
      },
      personalContext
    );

    const now = this.nowProvider();
    const trimmedQuestion = input.question?.trim();
    const reading: Reading = {
      id: this.idGenerator(),
      deckId: deck.id,
      deckName: deck.name,
      spreadId: spread.id,
      spreadName: spread.name,
      theme: input.theme,
      question: trimmedQuestion ? trimmedQuestion : undefined,
      readingType: input.readingType ?? 'standard',
      dailyDate: input.dailyDate,
      localDateTimeLabel: formatLocalDateTime(now),
      consultantName: personalContext?.name,
      consultantBirthDate: personalContext?.birthDate,
      consultantSign: personalContext?.sign,
      allowReversed: input.allowReversed && deck.supportsReversed,
      interpretationVersion: '1.0.0',
      cards: editorialResult.drawnCards,
      combinations: editorialResult.combinations,
      synthesisText: editorialResult.synthesisText,
      userNotes: '',
      createdAt: now.toISOString(),
    };

    this.readingWriter.save(reading);
    return reading;
  }
}
