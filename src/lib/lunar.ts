export interface MoonPhaseInfo {
  name: string;
  guidance: string;
  illuminationPercent: number;
  phaseKey:
    | 'new'
    | 'waxing-crescent'
    | 'first-quarter'
    | 'waxing-gibbous'
    | 'full'
    | 'waning-gibbous'
    | 'last-quarter'
    | 'waning-crescent';
}

/**
 * Returns local calendar date in YYYY-MM-DD format.
 */
export function getLocalDateString(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatIsoDateBr(isoDate?: string): string {
  if (!isoDate) return '';
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) return isoDate;
  return `${match[3]}/${match[2]}/${match[1]}`;
}

export function formatLocalDateTime(date: Date = new Date()): string {
  const d = new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date);
  const t = new Intl.DateTimeFormat('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
  return `${d} às ${t}`;
}

export function formatLocalLongDate(date: Date = new Date()): string {
  const raw = new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(date);
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}

export function getGreeting(date: Date = new Date()): string {
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) return 'Bom dia';
  if (hour >= 12 && hour < 18) return 'Boa tarde';
  return 'Boa noite';
}

/**
 * Deterministic synodic moon phase calculation based on reference new moon (2000-01-06 18:14 UTC).
 */
export function getMoonPhase(date: Date = new Date()): MoonPhaseInfo {
  const synodicMonth = 29.53058867;
  const referenceNewMoon = Date.UTC(2000, 0, 6, 18, 14, 0);
  const diffDays = (date.getTime() - referenceNewMoon) / (1000 * 60 * 60 * 24);
  const cycle = ((diffDays % synodicMonth) + synodicMonth) % synodicMonth;
  const phaseRatio = cycle / synodicMonth;
  const illuminationPercent = Math.round(
    ((1 - Math.cos(2 * Math.PI * phaseRatio)) / 2) * 100
  );

  if (phaseRatio < 0.0625 || phaseRatio >= 0.9375) {
    return {
      name: 'Lua Nova',
      guidance: 'Momento de silêncio fértil, intenções e novos começos.',
      illuminationPercent,
      phaseKey: 'new',
    };
  }
  if (phaseRatio < 0.1875) {
    return {
      name: 'Lua Crescente',
      guidance: 'Hora de nutrir ideias e dar os primeiros passos concretos.',
      illuminationPercent,
      phaseKey: 'waxing-crescent',
    };
  }
  if (phaseRatio < 0.3125) {
    return {
      name: 'Quarto Crescente',
      guidance: 'Superar resistências iniciais com foco e decisão.',
      illuminationPercent,
      phaseKey: 'first-quarter',
    };
  }
  if (phaseRatio < 0.4375) {
    return {
      name: 'Crescente Gibosa',
      guidance: 'Ajustar detalhes e confiar no amadurecimento do processo.',
      illuminationPercent,
      phaseKey: 'waxing-gibbous',
    };
  }
  if (phaseRatio < 0.5625) {
    return {
      name: 'Lua Cheia',
      guidance: 'Clareza máxima, culminação e revelação do que estava oculto.',
      illuminationPercent,
      phaseKey: 'full',
    };
  }
  if (phaseRatio < 0.6875) {
    return {
      name: 'Minguante Gibosa',
      guidance: 'Compartilhar aprendizados e agradecer pelo ciclo vivido.',
      illuminationPercent,
      phaseKey: 'waning-gibbous',
    };
  }
  if (phaseRatio < 0.8125) {
    return {
      name: 'Quarto Minguante',
      guidance: 'Soltar excessos e encerrar pendências com serenidade.',
      illuminationPercent,
      phaseKey: 'last-quarter',
    };
  }
  return {
    name: 'Lua Balsâmica',
    guidance: 'Recolhimento, descanso e escuta intuitiva antes do novo ciclo.',
    illuminationPercent,
    phaseKey: 'waning-crescent',
  };
}
