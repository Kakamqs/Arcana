'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Calendar, Compass, Moon, Sparkles, Star, Sun } from 'lucide-react';
import { CardDetailModal } from '@/components/cards/CardDetailModal';
import { TarotCardVisual } from '@/components/cards/TarotCardVisual';
import { WitchDedicationBanner } from '@/components/brand/WitchDedicationBanner';
import { DisclaimerFooter } from '@/components/layout/DisclaimerFooter';
import { Badge } from '@/components/ui/badge';
import { BirthDateInput } from '@/components/ui/birth-date-input';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useFeedback } from '@/components/ui/feedback-provider';
import { useHydrated } from '@/lib/hooks';
import {
  calculateMonthlyArcanas,
  calculatePersonalArcana,
  calculateUniversalYearArcana,
  calculateYearArcana,
  calculateYearChallengeArcana,
  getZodiacInfo,
  isSpecialWitchDate,
} from '@/lib/personalization';
import {
  catalogRepository,
  favoriteRepository,
  profileRepository,
} from '@/repositories/container';
import type { Card as OracleCard } from '@/types/domain';

export default function ArcanoPessoalPage() {
  const hydrated = useHydrated();
  const { notify, tap } = useFeedback();
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;
  const yearOptions = [
    currentYear - 1,
    currentYear,
    currentYear + 1,
    currentYear + 2,
  ];

  const [birthDate, setBirthDate] = useState<string>('');
  const [targetYear, setTargetYear] = useState<number>(currentYear);
  const [selectedMonth, setSelectedMonth] = useState<number>(currentMonth);
  const [selectedCard, setSelectedCard] = useState<OracleCard | null>(null);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);

  useEffect(() => {
    if (!hydrated) return;
    const profile = profileRepository.getProfile();
    if (profile.birthDate) {
      setBirthDate(profile.birthDate);
    }
    setFavoriteIds(favoriteRepository.getFavorites().cardIds);
  }, [hydrated]);

  const personalResult = useMemo(
    () => calculatePersonalArcana(birthDate),
    [birthDate]
  );
  const yearResult = useMemo(
    () => calculateYearArcana(birthDate, targetYear),
    [birthDate, targetYear]
  );
  const universalYearResult = useMemo(
    () => calculateUniversalYearArcana(targetYear),
    [targetYear]
  );
  const challengeResult = useMemo(
    () => calculateYearChallengeArcana(birthDate, targetYear),
    [birthDate, targetYear]
  );
  const monthlyList = useMemo(
    () => calculateMonthlyArcanas(birthDate, targetYear),
    [birthDate, targetYear]
  );
  const zodiac = useMemo(() => getZodiacInfo(birthDate), [birthDate]);

  const personalCard = personalResult
    ? catalogRepository.getCardById(personalResult.cardId)
    : undefined;
  const soulCard = personalResult?.soulArcana
    ? catalogRepository.getCardById(personalResult.soulArcana.cardId)
    : undefined;
  const yearCard = yearResult
    ? catalogRepository.getCardById(yearResult.cardId)
    : undefined;
  const universalCard = universalYearResult
    ? catalogRepository.getCardById(universalYearResult.cardId)
    : undefined;
  const challengeCard = challengeResult
    ? catalogRepository.getCardById(challengeResult.cardId)
    : undefined;

  const activeMonthItem =
    monthlyList.find((m) => m.month === selectedMonth) ?? monthlyList[0];
  const activeMonthCard = activeMonthItem
    ? catalogRepository.getCardById(activeMonthItem.cardId)
    : undefined;

  const interpretations = catalogRepository.getInterpretationsByDeck('tarot-classico');

  const getCardReadingBlocks = (cardId?: string) => {
    if (!cardId) return null;
    const byTheme = (theme: 'geral' | 'amor' | 'trabalho' | 'espiritualidade') =>
      interpretations.find(
        (i) =>
          i.cardId === cardId &&
          i.theme === theme &&
          i.orientation === 'upright'
      );
    return {
      geral: byTheme('geral'),
      amor: byTheme('amor'),
      trabalho: byTheme('trabalho'),
      espiritualidade: byTheme('espiritualidade'),
    };
  };

  const personalBlocks = getCardReadingBlocks(personalCard?.id);
  const yearBlocks = getCardReadingBlocks(yearCard?.id);
  const universalBlocks = getCardReadingBlocks(universalCard?.id);
  const challengeBlocks = getCardReadingBlocks(challengeCard?.id);
  const monthBlocks = getCardReadingBlocks(activeMonthCard?.id);

  const handleToggleFavorite = (cardId: string) => {
    const updated = favoriteRepository.toggleCardFavorite(cardId);
    setFavoriteIds(updated.cardIds);
    const nowFav = updated.cardIds.includes(cardId);
    notify(
      nowFav ? 'Carta salva nos Favoritos' : 'Carta removida dos Favoritos',
      nowFav ? 'success' : 'info'
    );
  };

  if (!hydrated) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-14 rounded-xl bg-[#111520]" />
        <div className="h-44 rounded-2xl bg-[#111520]" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <div className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-[#60A5FA]">
          <Star className="h-4 w-4" strokeWidth={1.5} />
          <span>Ciclos &amp; Regências</span>
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#F1F5F9]">
          Veja Seu Arcano &amp; Previsões do Ano
        </h1>
        <p className="reading-prose text-sm text-[#94A3B8]">
          Descubra o Arcano Maior que acompanha a sua essência, a regência do seu ano, o desafio de crescimento e o mapa mês a mês do seu ciclo.
        </p>
      </header>

      {/* Birth Date & Target Year Controls */}
      <Card>
        <CardContent className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
          <div className="min-w-0 max-w-full space-y-2">
            <label
              htmlFor="arcano-birthdate"
              className="block break-words text-sm font-medium text-[#F1F5F9]"
            >
              Data de nascimento (DD/MM/AAAA)
            </label>
            <BirthDateInput
              id="arcano-birthdate"
              value={birthDate}
              onChange={setBirthDate}
            />
          </div>

          <div className="min-w-0 max-w-full space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="block text-sm font-medium text-[#F1F5F9]">
                Ano da previsão
              </span>
              <span className="text-xs font-medium text-[#60A5FA]" aria-live="polite">
                Exibindo {targetYear}
              </span>
            </div>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Selecionar ano">
              {yearOptions.map((y) => (
                <button
                  key={y}
                  type="button"
                  onClick={() => {
                    tap();
                    setTargetYear(y);
                  }}
                  aria-pressed={targetYear === y}
                  className={`rounded-lg border px-3.5 py-2 text-xs font-medium transition-all duration-100 active:scale-95 cursor-pointer ${
                    targetYear === y
                      ? 'border-[#3B82F6] bg-[#3B82F6]/25 text-[#F1F5F9] shadow-[0_0_16px_rgba(59,130,246,0.35)]'
                      : 'border-[#1E293B] bg-[#090B10] text-[#94A3B8] hover:border-[#3B82F6]/50 hover:text-[#F1F5F9]'
                  }`}
                >
                  {y}
                </button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {isSpecialWitchDate(birthDate) && <WitchDedicationBanner compact />}

      {!personalResult || !personalCard || !yearResult || !yearCard ? (
        <Card>
          <CardContent className="p-8 text-center space-y-3">
            <Calendar className="mx-auto h-8 w-8 text-[#60A5FA]" strokeWidth={1.5} />
            <p className="font-display text-lg text-[#F1F5F9]">
              Informe sua data de nascimento
            </p>
            <p className="text-sm text-[#94A3B8] max-w-md mx-auto">
              Digite sua data no formato DD/MM/AAAA para revelar seu Arcano Pessoal, a previsão anual, o desafio do ciclo e os 12 meses de {targetYear}.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {/* 1. Arcano Pessoal */}
          <Card className="border-[#2563EB]/40">
            <CardContent className="p-5 sm:p-7 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Badge variant="default">
                  <Star className="h-3 w-3" strokeWidth={1.5} />
                  Seu Arcano Pessoal
                </Badge>
                {zodiac && (
                  <Badge variant="secondary">
                    {zodiac.sign} • Elemento {zodiac.element}
                  </Badge>
                )}
              </div>

              <div className="flex flex-col sm:flex-row gap-6 items-center sm:items-start">
                <div className="shrink-0">
                  <TarotCardVisual
                    name={personalCard.name}
                    numeral={personalCard.numeral}
                    symbolKey={personalCard.symbolKey}
                    imageUrl={personalCard.imageUrl}
                    size="md"
                    onClick={() => setSelectedCard(personalCard)}
                  />
                </div>

                <div className="flex-1 min-w-0 space-y-3.5">
                  <div>
                    <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#F1F5F9]">
                      {personalResult.label}
                    </h2>
                    <p className="text-xs text-[#60A5FA] mt-0.5">
                      {personalCard.archetype}
                    </p>
                  </div>

                  <p className="reading-prose text-sm sm:text-base text-[#F1F5F9]">
                    {personalCard.summary}
                  </p>

                  {personalBlocks?.geral && (
                    <p className="reading-prose text-sm text-[#94A3B8]">
                      {personalBlocks.geral.meaning}
                    </p>
                  )}

                  {personalResult.soulArcana && soulCard && (
                    <div className="rounded-xl border border-[#1E293B] bg-[#090B10] p-3.5 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#60A5FA]">
                          Arcano da Alma Complementar
                        </p>
                        <p className="font-display text-sm font-semibold text-[#F1F5F9] mt-0.5">
                          {personalResult.soulArcana.label}
                        </p>
                        <p className="text-xs text-[#94A3B8] mt-0.5">
                          {soulCard.summary}
                        </p>
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setSelectedCard(soulCard)}
                        className="shrink-0"
                      >
                        Ver carta
                      </Button>
                    </div>
                  )}

                  <div className="flex flex-wrap gap-1.5">
                    {personalCard.keywordsUpright.map((kw) => (
                      <Badge key={kw} variant="secondary">
                        {kw}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 2. Arcano do Ano */}
          <motion.div
            key={`year-${targetYear}`}
            initial={{ opacity: 0.45, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
          >
          <Card className="border-[#2563EB]/40">
            <CardContent className="p-5 sm:p-7 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Badge variant="default">
                  <Sun className="h-3 w-3" strokeWidth={1.5} />
                  Seu Arcano de {targetYear}
                </Badge>
                <span className="text-xs text-[#94A3B8]">
                  Tendência e lição central do seu ano pessoal
                </span>
              </div>

              <div className="flex flex-col sm:flex-row gap-6 items-center sm:items-start">
                <div className="shrink-0">
                  <TarotCardVisual
                    name={yearCard.name}
                    numeral={yearCard.numeral}
                    symbolKey={yearCard.symbolKey}
                    imageUrl={yearCard.imageUrl}
                    size="md"
                    onClick={() => setSelectedCard(yearCard)}
                  />
                </div>

                <div className="flex-1 min-w-0 space-y-4">
                  <div>
                    <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#F1F5F9]">
                      {yearResult.label}
                    </h2>
                    <p className="text-xs text-[#60A5FA] mt-0.5">
                      {yearCard.archetype} • Regência anual para {targetYear}
                    </p>
                  </div>

                  {yearBlocks && (
                    <div className="grid gap-3 sm:grid-cols-2 text-sm">
                      {yearBlocks.geral && (
                        <div className="rounded-xl border border-[#1E293B] bg-[#090B10] p-3.5 space-y-1">
                          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#60A5FA]">
                            Clima Geral
                          </h3>
                          <p className="text-[#F1F5F9]/90 leading-relaxed">
                            {yearBlocks.geral.meaning}
                          </p>
                        </div>
                      )}
                      {yearBlocks.amor && (
                        <div className="rounded-xl border border-[#1E293B] bg-[#090B10] p-3.5 space-y-1">
                          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#60A5FA]">
                            Amor &amp; Vínculos
                          </h3>
                          <p className="text-[#F1F5F9]/90 leading-relaxed">
                            {yearBlocks.amor.meaning}
                          </p>
                        </div>
                      )}
                      {yearBlocks.trabalho && (
                        <div className="rounded-xl border border-[#1E293B] bg-[#090B10] p-3.5 space-y-1">
                          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#60A5FA]">
                            Trabalho &amp; Projetos
                          </h3>
                          <p className="text-[#F1F5F9]/90 leading-relaxed">
                            {yearBlocks.trabalho.meaning}
                          </p>
                        </div>
                      )}
                      {yearBlocks.espiritualidade && (
                        <div className="rounded-xl border border-[#1E293B] bg-[#090B10] p-3.5 space-y-1">
                          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#60A5FA]">
                            Caminho Interior
                          </h3>
                          <p className="text-[#F1F5F9]/90 leading-relaxed">
                            {yearBlocks.espiritualidade.meaning}
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {yearBlocks?.geral && (
                    <div className="rounded-xl border border-[#2563EB]/30 bg-[#181E2E] p-4 space-y-1">
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-[#93C5FD]">
                        Conselho para {targetYear}
                      </h3>
                      <p className="text-sm text-[#F1F5F9] leading-relaxed">
                        {yearBlocks.geral.advice}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
          </motion.div>

          {/* 3. Clima Coletivo & Desafio do Ano */}
          {universalYearResult && universalCard && challengeResult && challengeCard && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardContent className="p-5 space-y-4">
                  <Badge variant="secondary">
                    <Compass className="h-3 w-3" strokeWidth={1.5} />
                    Ano Universal {targetYear}
                  </Badge>
                  <div className="flex items-start gap-4">
                    <div className="shrink-0">
                      <TarotCardVisual
                        name={universalCard.name}
                        numeral={universalCard.numeral}
                        symbolKey={universalCard.symbolKey}
                        imageUrl={universalCard.imageUrl}
                        size="sm"
                        showCaption={false}
                        onClick={() => setSelectedCard(universalCard)}
                      />
                    </div>
                    <div className="min-w-0 space-y-1.5">
                      <h3 className="font-display text-base font-semibold text-[#F1F5F9]">
                        {universalYearResult.label}
                      </h3>
                      <p className="text-xs text-[#60A5FA]">
                        Energia coletiva do ano
                      </p>
                      <p className="text-xs sm:text-sm text-[#94A3B8] leading-relaxed">
                        {universalBlocks?.geral?.meaning ?? universalCard.summary}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-5 space-y-4">
                  <Badge variant="secondary">
                    <Moon className="h-3 w-3" strokeWidth={1.5} />
                    Desafio de Crescimento ({targetYear})
                  </Badge>
                  <div className="flex items-start gap-4">
                    <div className="shrink-0">
                      <TarotCardVisual
                        name={challengeCard.name}
                        numeral={challengeCard.numeral}
                        symbolKey={challengeCard.symbolKey}
                        imageUrl={challengeCard.imageUrl}
                        size="sm"
                        showCaption={false}
                        onClick={() => setSelectedCard(challengeCard)}
                      />
                    </div>
                    <div className="min-w-0 space-y-1.5">
                      <h3 className="font-display text-base font-semibold text-[#F1F5F9]">
                        {challengeResult.label}
                      </h3>
                      <p className="text-xs text-[#60A5FA]">
                        O ponto de amadurecimento deste ciclo
                      </p>
                      <p className="text-xs sm:text-sm text-[#94A3B8] leading-relaxed">
                        {challengeBlocks?.geral?.advice ?? challengeCard.summary}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* 4. Mapa dos 12 Meses (Mês Pessoal) */}
          {monthlyList.length === 12 && activeMonthItem && activeMonthCard && (
            <Card className="border-[#2563EB]/35">
              <CardContent className="p-5 sm:p-7 space-y-5">
                <div className="space-y-1">
                  <Badge variant="default">
                    <Calendar className="h-3 w-3" strokeWidth={1.5} />
                    Previsão Mês a Mês ({targetYear})
                  </Badge>
                  <h2 className="font-display text-xl font-semibold text-[#F1F5F9]">
                    Energia de Cada Mês do Seu Ano
                  </h2>
                  <p className="text-xs text-[#94A3B8]">
                    Selecione um mês para ver o Arcano regente e o foco recomendado.
                  </p>
                </div>

                <div
                  className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2"
                  role="group"
                  aria-label="Selecionar mês"
                >
                  {monthlyList.map((m) => {
                    const active = m.month === activeMonthItem.month;
                    return (
                      <button
                        key={m.month}
                        type="button"
                        onClick={() => {
                          tap();
                          setSelectedMonth(m.month);
                        }}
                        aria-pressed={active}
                        className={`rounded-xl border px-2.5 py-2 text-left transition-all duration-100 active:scale-95 cursor-pointer ${
                          active
                            ? 'border-[#3B82F6] bg-[#3B82F6]/25 text-[#F1F5F9] shadow-[0_0_14px_rgba(59,130,246,0.3)]'
                            : 'border-[#1E293B] bg-[#090B10] text-[#94A3B8] hover:border-[#3B82F6]/50 hover:text-[#F1F5F9]'
                        }`}
                      >
                        <p className="text-[11px] font-semibold text-[#60A5FA]">
                          {m.monthName.slice(0, 3)}
                        </p>
                        <p className="text-xs font-medium truncate">
                          {m.label.split(' — ')[1] ?? m.label}
                        </p>
                      </button>
                    );
                  })}
                </div>

                <motion.div
                  key={`month-${targetYear}-${activeMonthItem.month}`}
                  initial={{ opacity: 0.45, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.18 }}
                  className="flex flex-col sm:flex-row gap-5 items-center sm:items-start rounded-xl border border-[#1E293B] bg-[#090B10] p-4 sm:p-5"
                >
                  <div className="shrink-0">
                    <TarotCardVisual
                      name={activeMonthCard.name}
                      numeral={activeMonthCard.numeral}
                      symbolKey={activeMonthCard.symbolKey}
                      imageUrl={activeMonthCard.imageUrl}
                      size="sm"
                      onClick={() => setSelectedCard(activeMonthCard)}
                    />
                  </div>
                  <div className="flex-1 min-w-0 space-y-2.5">
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wider text-[#60A5FA]">
                        {activeMonthItem.monthName} de {targetYear}
                      </p>
                      <h3 className="font-display text-lg sm:text-xl font-semibold text-[#F1F5F9]">
                        {activeMonthItem.label}
                      </h3>
                    </div>
                    <p className="reading-prose text-sm text-[#F1F5F9]/90">
                      {monthBlocks?.geral?.meaning ?? activeMonthCard.summary}
                    </p>
                    {monthBlocks?.geral?.advice && (
                      <p className="text-xs text-[#93C5FD]">
                        Conselho do mês: {monthBlocks.geral.advice}
                      </p>
                    )}
                  </div>
                </motion.div>

                <div className="flex justify-end pt-1">
                  <Button asChild>
                    <Link href="/consulta/nova">
                      <Sparkles className="h-4 w-4" strokeWidth={1.5} />
                      Aprofundar com uma tiragem de cartas
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      <CardDetailModal
        card={selectedCard}
        open={Boolean(selectedCard)}
        onOpenChange={(open) => {
          if (!open) setSelectedCard(null);
        }}
        isFavorite={selectedCard ? favoriteIds.includes(selectedCard.id) : false}
        onToggleFavorite={handleToggleFavorite}
      />

      <DisclaimerFooter />
    </div>
  );
}
