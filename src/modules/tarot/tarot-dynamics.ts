import type { CardInterpretationInput } from '@/modules/strategy.interface';
import type { Card, CardElement, SpreadPosition } from '@/types/domain';

export interface SpreadDynamicsResult {
  contrastNotes: string[];
  arcanaBalanceSummary: string;
  missingElementNote: string | null;
}

function getPairKey(a: CardElement, b: CardElement): string {
  return a < b ? `${a}|${b}` : `${b}|${a}`;
}

const ELEMENT_PAIR_DYNAMICS: Record<string, { label: string; insight: string }> = {
  [getPairKey('Fogo', 'Água')]: {
    label: 'Contraste Fogo × Água',
    insight:
      'tensão criativa entre impulso de ação (Fogo) e sensibilidade emocional (Água); o equilíbrio vem de agir sem atropelar o que você sente.',
  },
  [getPairKey('Ar', 'Terra')]: {
    label: 'Contraste Ar × Terra',
    insight:
      'diálogo entre planos mentais (Ar) e execução concreta (Terra); ideias só ganham força quando descem para passos práticos.',
  },
  [getPairKey('Fogo', 'Ar')]: {
    label: 'Sinergia Fogo + Ar',
    insight:
      'aliança dinâmica onde clareza de pensamento (Ar) alimenta a iniciativa e a coragem (Fogo), acelerando decisões.',
  },
  [getPairKey('Água', 'Terra')]: {
    label: 'Sinergia Água + Terra',
    insight:
      'base fértil que une intuição e afeto (Água) com constância e cuidado material (Terra), favorecendo crescimento duradouro.',
  },
  [getPairKey('Ar', 'Água')]: {
    label: 'Ponte Ar × Água',
    insight:
      'encontro entre razão e sentimento; pede cuidado para não racionalizar emoções nem deixar a dúvida nublar a intuição.',
  },
  [getPairKey('Fogo', 'Terra')]: {
    label: 'Atrito Fogo × Terra',
    insight:
      'contraste entre velocidade de desejo (Fogo) e ritmo paciente de construção (Terra); exige dosar pressa com método.',
  },
};

const RANK_LABELS: Record<string, string> = {
  Ás: 'Ases (sementes de novos ciclos)',
  '2': 'cartas de número 2 (escolhas e dualidades)',
  '3': 'cartas de número 3 (expansão e criação)',
  '4': 'cartas de número 4 (estrutura e estabilidade)',
  '5': 'cartas de número 5 (atrito e virada necessária)',
  '6': 'cartas de número 6 (harmonia e troca)',
  '7': 'cartas de número 7 (avaliação e estratégia)',
  '8': 'cartas de número 8 (movimento e maestria)',
  '9': 'cartas de número 9 (maturidade e síntese pessoal)',
  '10': 'cartas de número 10 (culminação de ciclo)',
  P: 'Pajens (curiosidade e mensagens)',
  C: 'Cavaleiros (movimento e busca)',
  Ra: 'Rainhas (domínio interno e acolhimento)',
  Re: 'Reis (autoridade e direção)',
};

export function buildPositionContextNote(
  card: Card,
  position: SpreadPosition,
  isReversed: boolean
): string {
  const orientationTag = isReversed ? ' (Invertida)' : '';
  const lead = `${card.name}${orientationTag}`;

  switch (position.role) {
    case 'passado':
      return `Na raiz do passado ("${position.label}"), ${lead} mostra o que moldou o cenário atual através de ${card.keywordsUpright[0]?.toLowerCase() ?? card.archetype.toLowerCase()}.`;
    case 'presente':
      return `No ponto vivo do presente ("${position.label}"), ${lead} revela onde sua atenção precisa estar agora: ${position.description.toLowerCase()}`;
    case 'futuro':
      return `Como tendência de desdobramento ("${position.label}"), ${lead} aponta o horizonte natural caso você mantenha a postura atual.`;
    case 'obstaculo':
      return `No papel de desafio ("${position.label}"), ${lead} ilumina o ponto de atrito ou resistência que pede consciência para não travar o caminho.`;
    case 'recurso':
      return `Como força a favor ("${position.label}"), ${lead} destaca um aliado interno ou recurso prático que já sustenta seu movimento.`;
    case 'conselho':
      return `Como orientação direta ("${position.label}"), ${lead} aponta a atitude mais sábia e equilibrada para conduzir esta questão.`;
    default:
      return `Na posição "${position.label}", ${lead} dialoga diretamente com ${position.description.toLowerCase()}`;
  }
}

export function analyzeSpreadDynamics(
  inputs: CardInterpretationInput[]
): SpreadDynamicsResult {
  const contrastNotes: string[] = [];

  // 1. Elemental contrast / synergy across adjacent pairs
  const seenPairKeys = new Set<string>();
  for (let i = 0; i < inputs.length - 1; i++) {
    const left = inputs[i];
    const right = inputs[i + 1];
    const elA = left.card.element;
    const elB = right.card.element;

    if (elA === elB) {
      const sameKey = `SAME|${elA}`;
      if (!seenPairKeys.has(sameKey)) {
        seenPairKeys.add(sameKey);
        contrastNotes.push(
          `Reforço Elemental (${elA}): ${left.card.name} e ${right.card.name} concentram energia de ${elA} em sequência, intensificando esse tema na mesa.`
        );
      }
    } else {
      const key = getPairKey(elA, elB);
      const dynamic = ELEMENT_PAIR_DYNAMICS[key];
      if (dynamic && !seenPairKeys.has(key)) {
        seenPairKeys.add(key);
        contrastNotes.push(
          `${dynamic.label} (${left.card.name} ↔ ${right.card.name}): ${dynamic.insight}`
        );
      }
    }
  }

  // 2. Polarity contrast (Normal x Invertida)
  const uprightCards = inputs.filter((i) => !i.isReversed);
  const reversedCards = inputs.filter((i) => i.isReversed);
  if (uprightCards.length > 0 && reversedCards.length > 0) {
    const firstUp = uprightCards[0];
    const firstRev = reversedCards[0];
    contrastNotes.push(
      `Contraste de Polaridade: ${firstUp.card.name} (Normal em "${firstUp.position.label}") atua de forma aberta, enquanto ${firstRev.card.name} (Invertida em "${firstRev.position.label}") pede ajuste interno antes de avançar.`
    );
  }

  // 3. Numerology / Court rank resonance (Minor Arcana)
  const rankCounts = new Map<string, string[]>();
  for (const item of inputs) {
    if (item.card.arcana === 'minor') {
      const list = rankCounts.get(item.card.numeral) ?? [];
      list.push(item.card.name);
      rankCounts.set(item.card.numeral, list);
    }
  }
  for (const [numeral, names] of rankCounts.entries()) {
    if (names.length >= 2) {
      const rankDesc = RANK_LABELS[numeral] ?? `cartas de grau ${numeral}`;
      contrastNotes.push(
        `Ressonância Numérica (${names.join(' + ')}): A repetição de ${rankDesc} enfatiza um padrão recorrente nesta leitura.`
      );
    }
  }

  // 4. Arcana Balance (Major vs Minor)
  const majorCount = inputs.filter((i) => i.card.arcana === 'major').length;
  const minorCount = inputs.length - majorCount;
  let arcanaBalanceSummary = '';
  if (inputs.length === 1) {
    arcanaBalanceSummary =
      majorCount === 1
        ? 'Arcano Maior em destaque, apontando uma lição arquetípica importante.'
        : 'Arcano Menor em destaque, trazendo orientação prática para o cotidiano.';
  } else if (majorCount > minorCount) {
    arcanaBalanceSummary = `Predominância de Arcanos Maiores (${majorCount} de ${inputs.length}), indicando forças estruturais e viradas de ciclo profundas.`;
  } else if (minorCount > majorCount) {
    arcanaBalanceSummary = `Predominância de Arcanos Menores (${minorCount} de ${inputs.length}), mostrando que o desfecho depende sobretudo de escolhas práticas do dia a dia.`;
  } else {
    arcanaBalanceSummary = `Equilíbrio exato entre Arcanos Maiores e Menores, unindo propósito de ciclo e ação cotidiana.`;
  }

  // 5. Missing Element Insight (for spreads >= 3 cards)
  let missingElementNote: string | null = null;
  if (inputs.length >= 3) {
    const present = new Set(inputs.map((i) => i.card.element));
    const coreElements: Array<{ el: CardElement; hint: string }> = [
      { el: 'Terra', hint: 'ancoragem prática, rotina e paciência material' },
      { el: 'Água', hint: 'escuta emocional e acolhimento afetivo' },
      { el: 'Ar', hint: 'distanciamento lúcido e diálogo objetivo' },
      { el: 'Fogo', hint: 'coragem de iniciativa e movimento' },
    ];
    const missing = coreElements.filter((c) => !present.has(c.el));
    if (missing.length > 0 && missing.length < 4) {
      const firstMissing = missing[0];
      missingElementNote = `Elemento ausente na mesa: ${firstMissing.el} — lembre-se de incluir ${firstMissing.hint} para equilibrar a situação.`;
    }
  }

  return {
    contrastNotes: contrastNotes.slice(0, 4),
    arcanaBalanceSummary,
    missingElementNote,
  };
}
