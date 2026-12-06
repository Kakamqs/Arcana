import type { PersonalContext } from '@/lib/personalization';
import type {
  Card,
  CardCombination,
  CardInterpretation,
  DrawnCard,
  ReadingTheme,
  SpreadPosition,
  SystemType,
} from '@/types/domain';

export interface CardInterpretationInput {
  card: Card;
  position: SpreadPosition;
  isReversed: boolean;
}

export interface EditorialContext {
  interpretations: CardInterpretation[];
  combinations: CardCombination[];
}

export interface InterpretationResult {
  drawnCards: DrawnCard[];
  combinations: string[];
  synthesisText: string;
}

export interface DeckInterpretationStrategy {
  readonly systemType: SystemType;
  interpret(
    drawnCards: CardInterpretationInput[],
    theme: ReadingTheme,
    editorialData: EditorialContext,
    consultant?: PersonalContext
  ): InterpretationResult;
}
