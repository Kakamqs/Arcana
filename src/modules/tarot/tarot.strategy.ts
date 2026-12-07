import type { PersonalContext } from '@/lib/personalization';
import type {
  CardInterpretationInput,
  DeckInterpretationStrategy,
  EditorialContext,
  InterpretationResult,
} from '@/modules/strategy.interface';
import {
  analyzeSpreadDynamics,
  buildPositionContextNote,
} from '@/modules/tarot/tarot-dynamics';
import type {
  CardCombination,
  CardInterpretation,
  CardOrientation,
  DrawnCard,
  ReadingTheme,
} from '@/types/domain';

function resolveInterpretation(
  cardId: string,
  theme: ReadingTheme,
  orientation: CardOrientation,
  positionRole: string,
  interpretations: CardInterpretation[]
): CardInterpretation | undefined {
  return (
    interpretations.find(
      (i) =>
        i.cardId === cardId &&
        i.theme === theme &&
        i.orientation === orientation &&
        i.positionRole === positionRole
    ) ??
    interpretations.find(
      (i) =>
        i.cardId === cardId &&
        i.theme === theme &&
        i.orientation === orientation &&
        i.positionRole === 'default'
    ) ??
    interpretations.find(
      (i) =>
        i.cardId === cardId &&
        i.theme === 'geral' &&
        i.orientation === orientation &&
        i.positionRole === 'default'
    ) ??
    interpretations.find((i) => i.cardId === cardId)
  );
}

function findMatchingCombinations(
  cardIds: string[],
  combinations: CardCombination[]
): string[] {
  const found: string[] = [];
  const seen = new Set<string>();

  for (let i = 0; i < cardIds.length; i++) {
    for (let j = i + 1; j < cardIds.length; j++) {
      const a = cardIds[i];
      const b = cardIds[j];
      const match = combinations.find(
        (c) =>
          (c.cardIds[0] === a && c.cardIds[1] === b) ||
          (c.cardIds[0] === b && c.cardIds[1] === a)
      );
      if (match && !seen.has(match.title)) {
        seen.add(match.title);
        found.push(`${match.title}: ${match.meaning}`);
      }
    }
  }
  return found;
}

export class TarotInterpretationStrategy implements DeckInterpretationStrategy {
  readonly systemType = 'tarot' as const;

  interpret(
    inputs: CardInterpretationInput[],
    theme: ReadingTheme,
    editorialData: EditorialContext,
    consultant?: PersonalContext
  ): InterpretationResult {
    const drawnCards: DrawnCard[] = inputs.map(({ card, position, isReversed }) => {
      const orientation: CardOrientation = isReversed ? 'reversed' : 'upright';
      const entry = resolveInterpretation(
        card.id,
        theme,
        orientation,
        position.role,
        editorialData.interpretations
      );

      const keywords = isReversed
        ? card.keywordsReversed.length > 0
          ? card.keywordsReversed
          : card.keywordsUpright
        : card.keywordsUpright;

      return {
        cardId: card.id,
        cardName: card.name,
        cardNumeral: card.numeral,
        symbolKey: card.symbolKey,
        imageUrl: card.imageUrl,
        element: card.element,
        keywords,
        positionOrder: position.order,
        positionLabel: position.label,
        positionRole: position.role,
        isReversed,
        renderedMeaning: entry?.meaning ?? card.summary,
        renderedPositionNote: buildPositionContextNote(card, position, isReversed),
        renderedAdvice:
          entry?.advice ??
          'Observe o símbolo central desta carta com calma antes de agir.',
      };
    });

    const curatedCombinations = findMatchingCombinations(
      inputs.map((i) => i.card.id),
      editorialData.combinations
    );

    const dynamics = analyzeSpreadDynamics(inputs);
    const combinations = Array.from(
      new Set([...curatedCombinations, ...dynamics.contrastNotes])
    );

    const elementCounts = new Map<string, number>();
    let reversedCount = 0;
    for (const c of drawnCards) {
      elementCounts.set(c.element, (elementCounts.get(c.element) ?? 0) + 1);
      if (c.isReversed) reversedCount++;
    }

    const dominantElement =
      [...elementCounts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'Ar';

    const themeLabelMap: Record<ReadingTheme, string> = {
      geral: 'visão geral',
      amor: 'vida afetiva e vínculos',
      trabalho: 'trabalho e decisões práticas',
      espiritualidade: 'espiritualidade e autoconhecimento',
    };

    const firstCard = drawnCards[0];
    const lastCard = drawnCards[drawnCards.length - 1];
    const reversedSummary =
      reversedCount === 0
        ? 'Todas as cartas surgiram na posição normal, indicando fluxo direto e energia disponível para ação consciente.'
        : reversedCount === drawnCards.length
          ? 'A presença integral de cartas invertidas pede introspecção, revisão interna e ajustes cuidadosos antes de avançar.'
          : `Há ${reversedCount} carta(s) invertida(s), sinalizando pontos de atenção interna que contrastam e equilibram o movimento externo.`;

    const arcSentence =
      drawnCards.length > 1
        ? `A narrativa abre com ${firstCard.cardName}${firstCard.isReversed ? ' (Invertida)' : ''} em "${firstCard.positionLabel}" e converge para ${lastCard.cardName}${lastCard.isReversed ? ' (Invertida)' : ''} em "${lastCard.positionLabel}". `
        : `A leitura concentra-se em ${firstCard.cardName}${firstCard.isReversed ? ' (Invertida)' : ''}. `;

    const personalPrefix = consultant?.name
      ? consultant.sign
        ? `Para ${consultant.name} (${consultant.sign}, elemento ${consultant.element}): `
        : `Para ${consultant.name}: `
      : consultant?.sign
        ? `Para o perfil de ${consultant.sign} (${consultant.element}): `
        : '';

    const elementAffinity =
      consultant?.element && consultant.element === dominantElement
        ? ` Há sintonia direta com o seu elemento natal (${consultant.element}).`
        : '';

    const missingNote = dynamics.missingElementNote
      ? ` ${dynamics.missingElementNote}`
      : '';

    const synthesisText =
      `${personalPrefix}Leitura dedicada ao tema ${themeLabelMap[theme]}, marcada pela predominância do elemento ${dominantElement}.${elementAffinity} ` +
      `${dynamics.arcanaBalanceSummary} ` +
      arcSentence +
      `${reversedSummary}${missingNote} ` +
      `Como síntese prática, ${lastCard.cardName} orienta: ${lastCard.renderedAdvice}`;

    return {
      drawnCards,
      combinations,
      synthesisText,
    };
  }
}
