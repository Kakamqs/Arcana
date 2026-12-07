'use client';

import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  HelpCircle,
  RotateCcw,
  Shuffle,
  Sparkles,
} from 'lucide-react';
import { CardBackArtwork } from '@/components/cards/CardArtwork';
import { WitchDedicationBanner } from '@/components/brand/WitchDedicationBanner';
import { DisclaimerFooter } from '@/components/layout/DisclaimerFooter';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { BirthDateInput } from '@/components/ui/birth-date-input';
import { useFeedback } from '@/components/ui/feedback-provider';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Switch } from '@/components/ui/switch';
import { useHydrated } from '@/lib/hooks';
import { isSpecialWitchDate } from '@/lib/personalization';
import { THEME_LABELS, cn } from '@/lib/utils';
import {
  catalogRepository,
  profileRepository,
  readingService,
} from '@/repositories/container';
import type { LastConsultationConfig, ReadingTheme } from '@/types/domain';

const QUESTION_SUGGESTIONS = [
  'O que preciso observar hoje?',
  'Qual energia cerca este relacionamento?',
  'Qual o próximo passo profissional?',
  'O que precisa ser encerrado neste ciclo?',
];

const THEMES: ReadingTheme[] = ['geral', 'amor', 'trabalho', 'espiritualidade'];

function NovaConsultaContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const hydrated = useHydrated();
  const prefersReducedMotion = useReducedMotion();
  const { notify, tap } = useFeedback();

  const decks = catalogRepository.getDecks();
  const spreads = catalogRepository.getSpreads();

  const selectedDeck = decks[0];

  const [step, setStep] = useState<'config' | 'draw'>('config');
  const [spreadId, setSpreadId] = useState<string>('tres-cartas-tempo');
  const [theme, setTheme] = useState<ReadingTheme>('geral');
  const [question, setQuestion] = useState<string>('');
  const [consultantName, setConsultantName] = useState<string>('');
  const [consultantBirthDate, setConsultantBirthDate] = useState<string>('');
  const [allowReversed, setAllowReversed] = useState<boolean>(true);
  const [lastConfig, setLastConfig] = useState<LastConsultationConfig | null>(null);

  const [isShuffling, setIsShuffling] = useState(false);
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
  const [drawError, setDrawError] = useState<string | null>(null);

  useEffect(() => {
    if (!hydrated) return;

    const profile = profileRepository.getProfile();
    const savedLast = profileRepository.getLastConfig();
    setLastConfig(savedLast);

    const paramSpread = searchParams.get('spread');

    const initialSpread =
      (paramSpread && catalogRepository.getSpreadById(paramSpread)?.id) ||
      'tres-cartas-tempo';

    setSpreadId(initialSpread);
    setAllowReversed(profile.allowReversedDefault);
    setConsultantName(profile.name ?? '');
    setConsultantBirthDate(profile.birthDate ?? '');
  }, [hydrated, searchParams]);

  const selectedSpread = useMemo(
    () => catalogRepository.getSpreadById(spreadId) ?? spreads[0],
    [spreadId, spreads]
  );

  const deckCards = useMemo(
    () => catalogRepository.getCardsByDeck(selectedDeck.id),
    [selectedDeck.id]
  );

  const effectiveAllowReversed =
    selectedDeck.supportsReversed ? allowReversed : false;

  const handleRepeatLast = () => {
    if (!lastConfig) return;
    setSpreadId(lastConfig.spreadId);
    setTheme(lastConfig.theme);
    setAllowReversed(lastConfig.allowReversed);
    notify('Última configuração restaurada', 'info');
  };

  const handleProceedToDraw = () => {
    tap();
    setSelectedIndices([]);
    setStep('draw');

    if (prefersReducedMotion) {
      setIsShuffling(false);
      return;
    }

    setIsShuffling(true);
    window.setTimeout(() => {
      setIsShuffling(false);
    }, 1100);
  };

  const handleToggleSlot = (index: number) => {
    if (isShuffling) return;

    if (selectedIndices.includes(index)) {
      setSelectedIndices((prev) => prev.filter((i) => i !== index));
      return;
    }

    if (selectedIndices.length >= selectedSpread.cardCount) return;

    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(15);
    }

    setSelectedIndices((prev) => [...prev, index]);
  };

  const handleFinalizeReading = () => {
    setDrawError(null);
    try {
      profileRepository.saveLastConfig({
        deckId: selectedDeck.id,
        spreadId: selectedSpread.id,
        theme,
        allowReversed: effectiveAllowReversed,
      });

      const reading = readingService.createReading({
        deckId: selectedDeck.id,
        spreadId: selectedSpread.id,
        theme,
        question: question.trim() || undefined,
        allowReversed: effectiveAllowReversed,
        readingType: 'standard',
        consultantName: consultantName.trim() || undefined,
        consultantBirthDate: consultantBirthDate.trim() || undefined,
      });

      router.push(`/resultado/${reading.id}`);
    } catch (err) {
      setDrawError(
        err instanceof Error
          ? err.message
          : 'Não foi possível concluir o sorteio. Tente outra combinação.'
      );
    }
  };

  if (!hydrated) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-12 rounded-xl bg-[#111520]" />
        <div className="h-96 rounded-2xl bg-[#111520]" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-widest text-[#60A5FA]">
            {step === 'config' ? 'Passo 1 de 2 • Intenção' : 'Passo 2 de 2 • Escolha das Cartas'}
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#F1F5F9]">
            Nova Consulta
          </h1>
        </div>

        {step === 'config' && lastConfig && (
          <Button variant="secondary" size="sm" onClick={handleRepeatLast}>
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
            Repetir última configuração
          </Button>
        )}

        {step === 'draw' && (
          <Button variant="ghost" size="sm" onClick={() => setStep('config')}>
            <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
            Voltar e ajustar
          </Button>
        )}
      </header>

      {step === 'config' ? (
        <div className="space-y-6">
          {/* Spread Selector */}
          <Card>
            <CardContent className="p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-base font-medium text-[#F1F5F9]">
                  1. Escolha a Tiragem
                </h2>
                <span className="text-xs text-[#60A5FA]">
                  {selectedDeck.name} (78 cartas)
                </span>
              </div>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {spreads.map((s) => {
                  const active = s.id === selectedSpread.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        tap();
                        setSpreadId(s.id);
                      }}
                      aria-pressed={active}
                      className={cn(
                        'flex w-full min-w-0 overflow-hidden items-center justify-between gap-3 rounded-xl border p-3.5 text-left transition-colors cursor-pointer',
                        active
                          ? 'border-[#3B82F6] bg-[#181E2E]'
                          : 'border-[#1E293B] bg-[#090B10] hover:border-[#3B82F6]/45'
                      )}
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-[#F1F5F9] truncate">
                          {s.name}
                        </p>
                        <p className="text-xs text-[#94A3B8] truncate">
                          {s.recommendedFor}
                        </p>
                      </div>
                      <Badge variant={active ? 'default' : 'secondary'} className="shrink-0">
                        {s.cardCount}
                      </Badge>
                    </button>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Theme & Optional Question */}
          <Card>
            <CardContent className="p-5 space-y-5">
              <div className="space-y-3">
                <h2 className="font-display text-base font-medium text-[#F1F5F9]">
                  2. Tema e Intenção
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {THEMES.map((t) => {
                    const active = theme === t;
                    return (
                      <button
                        key={t}
                        type="button"
                        onClick={() => {
                          tap();
                          setTheme(t);
                        }}
                        aria-pressed={active}
                        className={cn(
                          'rounded-xl border px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer',
                          active
                            ? 'border-[#3B82F6] bg-[#3B82F6]/20 text-[#93C5FD]'
                            : 'border-[#1E293B] bg-[#090B10] text-[#94A3B8] hover:text-[#F1F5F9]'
                        )}
                      >
                        {THEME_LABELS[t]}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2.5">
                <label
                  htmlFor="question-input"
                  className="block text-sm font-medium text-[#F1F5F9]"
                >
                  Sua pergunta ou foco (opcional)
                </label>
                <Input
                  id="question-input"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="Ex.: O que preciso enxergar com mais clareza nesta decisão?"
                  maxLength={240}
                />
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {QUESTION_SUGGESTIONS.map((suggestion) => {
                    const active = question === suggestion;
                    return (
                      <button
                        key={suggestion}
                        type="button"
                        onClick={() => {
                          tap();
                          setQuestion(suggestion);
                        }}
                        aria-pressed={active}
                        className={cn(
                          'max-w-full whitespace-normal text-left rounded-full border px-3 py-1 text-xs transition-all duration-100 active:scale-[0.98] cursor-pointer',
                          active
                            ? 'border-[#3B82F6] bg-[#3B82F6]/20 text-[#F1F5F9]'
                            : 'border-[#1E293B] bg-[#090B10] text-[#94A3B8] hover:border-[#60A5FA]/50 hover:text-[#F1F5F9]'
                        )}
                      >
                        {suggestion}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Personalization: Optional Name & Birth Date */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl border border-[#1E293B] bg-[#090B10] p-3.5 min-w-0 max-w-full overflow-hidden">
                <div className="min-w-0 max-w-full space-y-1.5">
                  <label
                    htmlFor="consultant-name"
                    className="block break-words text-xs font-medium text-[#94A3B8]"
                  >
                    Nome da pessoa (opcional)
                  </label>
                  <Input
                    id="consultant-name"
                    value={consultantName}
                    onChange={(e) => setConsultantName(e.target.value)}
                    placeholder="Seu nome ou de quem consulta"
                    maxLength={60}
                  />
                </div>
                <div className="min-w-0 max-w-full space-y-1.5">
                  <label
                    htmlFor="consultant-birthdate"
                    className="block break-words text-xs font-medium text-[#94A3B8]"
                  >
                    Data de nascimento (DD/MM/AAAA)
                  </label>
                  <BirthDateInput
                    id="consultant-birthdate"
                    value={consultantBirthDate}
                    onChange={setConsultantBirthDate}
                  />
                </div>
              </div>

              {isSpecialWitchDate(consultantBirthDate) && <WitchDedicationBanner compact />}

              {/* Reversed Cards Toggle + Contextual Help Popover */}
              <div className="flex items-center justify-between gap-4 rounded-xl border border-[#1E293B] bg-[#090B10] p-3.5">
                <div className="flex items-center gap-2">
                  <div>
                    <p className="text-sm font-medium text-[#F1F5F9]">
                      Permitir cartas invertidas
                    </p>
                    <p className="text-xs text-[#94A3B8]">
                      {selectedDeck.supportsReversed
                        ? 'Adiciona nuances internas (30% de probabilidade).'
                        : 'Este baralho utiliza apenas leitura direta.'}
                    </p>
                  </div>

                  <Popover>
                    <PopoverTrigger asChild>
                      <button
                        type="button"
                        aria-label="Entender cartas invertidas"
                        className="rounded-full p-1 text-[#60A5FA] hover:bg-[#181E2E] cursor-pointer"
                      >
                        <HelpCircle className="h-4 w-4" strokeWidth={1.5} />
                      </button>
                    </PopoverTrigger>
                    <PopoverContent>
                      Cartas invertidas não indicam algo &ldquo;negativo&rdquo;, mas sim uma energia bloqueada, adiada ou vivida no plano interno que pede atenção antes de se manifestar fora.
                    </PopoverContent>
                  </Popover>
                </div>

                <Switch
                  checked={effectiveAllowReversed}
                  onCheckedChange={setAllowReversed}
                  disabled={!selectedDeck.supportsReversed}
                  aria-label="Permitir cartas invertidas"
                />
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end">
            <Button size="lg" onClick={handleProceedToDraw} className="w-full sm:w-auto">
              Ir para o embaralhamento
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Status Bar (Nielsen #1) */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#1E293B] bg-[#111520] p-4">
            <div className="space-y-0.5">
              <p className="text-xs text-[#94A3B8]">
                {selectedDeck.name.split(' — ')[0]} • {selectedSpread.name}
              </p>
              <p
                aria-live="polite"
                className="text-sm font-semibold text-[#60A5FA]"
              >
                {isShuffling
                  ? 'Embaralhando com entropia criptográfica...'
                  : `${selectedIndices.length} de ${selectedSpread.cardCount} ${
                      selectedSpread.cardCount === 1 ? 'carta escolhida' : 'cartas escolhidas'
                    }`}
              </p>
            </div>

            <div className="flex items-center gap-2">
              {isShuffling ? (
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => setIsShuffling(false)}
                >
                  Pular ritual
                </Button>
              ) : (
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={handleFinalizeReading}
                >
                  <Shuffle className="h-3.5 w-3.5" strokeWidth={1.5} />
                  Sortear automaticamente
                </Button>
              )}
            </div>
          </div>

          {/* Shuffle Ritual or Horizontal Scroll-Snap Carousel (Fitts' Law >= 88x140px) */}
          {isShuffling ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-[#1E293B] bg-[#111520] py-16 px-4 text-center space-y-5">
              <div className="relative h-36 w-24">
                {[0, 1, 2].map((layer) => (
                  <motion.div
                    key={layer}
                    animate={{
                      x: layer === 1 ? [-12, 12, -12] : [10, -10, 10],
                      rotate: layer === 1 ? [-4, 4, -4] : [3, -3, 3],
                    }}
                    transition={{
                      repeat: Infinity,
                      duration: 0.75,
                      ease: 'easeInOut',
                    }}
                    className="absolute inset-0 rounded-xl border border-[#2563EB]/50 bg-[#0D111A] p-1 shadow-xl"
                  >
                    <CardBackArtwork />
                  </motion.div>
                ))}
              </div>
              <p className="text-sm text-[#94A3B8]">
                Concentre-se na sua pergunta enquanto as lâminas se alinham...
              </p>
            </div>
          ) : (
            <div className="space-y-4 w-full min-w-0 overflow-hidden">
              <p className="text-xs text-[#94A3B8]">
                Deslize horizontalmente e toque em{' '}
                <strong className="text-[#F1F5F9]">{selectedSpread.cardCount}</strong>{' '}
                {selectedSpread.cardCount === 1 ? 'carta' : 'cartas'} ou use{' '}
                <strong className="text-[#60A5FA]">Sortear automaticamente</strong>.
              </p>

              <div
                role="group"
                aria-label="Carrossel de cartas para escolha"
                className="scroll-snap-x flex gap-3 overflow-x-auto pb-4 pt-2 px-1"
              >
                {deckCards.map((_, index) => {
                  const isSelected = selectedIndices.includes(index);
                  const limitReached =
                    selectedIndices.length >= selectedSpread.cardCount;
                  const disabled = !isSelected && limitReached;

                  return (
                    <button
                      key={index}
                      type="button"
                      onClick={() => handleToggleSlot(index)}
                      disabled={disabled}
                      aria-pressed={isSelected}
                      aria-label={`Carta fechada posição ${index + 1}${
                        isSelected ? ', selecionada' : ''
                      }`}
                      className={cn(
                        'scroll-snap-item relative shrink-0 w-[92px] h-[144px] rounded-xl border bg-[#0D111A] p-1 transition-all cursor-pointer',
                        isSelected
                          ? 'border-[#3B82F6] -translate-y-2 ring-2 ring-[#3B82F6]/60 shadow-[0_0_20px_rgba(59,130,246,0.35)]'
                          : 'border-[#1E293B] hover:border-[#60A5FA]/60 hover:-translate-y-1',
                        disabled && 'opacity-35 pointer-events-none'
                      )}
                    >
                      <CardBackArtwork />
                      {isSelected && (
                        <span className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#3B82F6] text-[#F1F5F9] shadow">
                          <Check className="h-3 w-3" strokeWidth={2.5} />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {drawError && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-800/60 bg-red-950/40 p-3 text-xs text-red-200"
                >
                  {drawError}
                </div>
              )}

              <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-2">
                <Button
                  size="lg"
                  disabled={selectedIndices.length !== selectedSpread.cardCount}
                  onClick={handleFinalizeReading}
                  className="w-full sm:w-auto"
                >
                  <Sparkles className="h-4 w-4" strokeWidth={1.5} />
                  Revelar Tiragem ({selectedIndices.length}/{selectedSpread.cardCount})
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      <DisclaimerFooter />
    </div>
  );
}

export default function NovaConsultaPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-6 animate-pulse">
          <div className="h-12 rounded-xl bg-[#111520]" />
          <div className="h-96 rounded-2xl bg-[#111520]" />
        </div>
      }
    >
      <NovaConsultaContent />
    </Suspense>
  );
}
