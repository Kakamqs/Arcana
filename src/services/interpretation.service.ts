import type { PersonalContext } from '@/lib/personalization';
import type {
  CardInterpretationInput,
  DeckInterpretationStrategy,
  EditorialContext,
  InterpretationResult,
} from '@/modules/strategy.interface';
import type { ReadingTheme, SystemType } from '@/types/domain';

export class InterpretationService {
  private readonly strategies = new Map<SystemType, DeckInterpretationStrategy>();

  constructor(strategies: DeckInterpretationStrategy[]) {
    for (const strategy of strategies) {
      this.strategies.set(strategy.systemType, strategy);
    }
  }

  interpret(
    systemType: SystemType,
    inputs: CardInterpretationInput[],
    theme: ReadingTheme,
    editorialData: EditorialContext,
    consultant?: PersonalContext
  ): InterpretationResult {
    const strategy = this.strategies.get(systemType);
    if (!strategy) {
      throw new Error(`Estratégia de interpretação não registrada para "${systemType}".`);
    }
    return strategy.interpret(inputs, theme, editorialData, consultant);
  }
}
