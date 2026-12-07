'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Calendar, Sparkles, Star, Sun } from 'lucide-react';
import { CardDetailModal } from '@/components/cards/CardDetailModal';
import { TarotCardVisual } from '@/components/cards/TarotCardVisual';
import { DisclaimerFooter } from '@/components/layout/DisclaimerFooter';
import { Badge } from '@/components/ui/badge';
import { BirthDateInput } from '@/components/ui/birth-date-input';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useHydrated } from '@/lib/hooks';
import {
  calculatePersonalArcana,
  calculateYearArcana,
  getZodiacInfo,
} from '@/lib/personalization';
import { catalogRepository, favoriteRepository, profileRepository } from '@/repositories/container';
import type { Card as OracleCard } from '@/types/domain';

export default function ArcanoPessoalPage() {
  const hydrated = useHydrated();
  const currentYear = new Date().getFullYear();
  const yearOptions = [
    currentYear - 1,
    currentYear,
    currentYear + 1,
    currentYear + 2,
  ];

  const [birthDate, setBirthDate] = useState<string>('');
  const [targetYear, setTargetYear] = useState<number>(currentYear);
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
  const zodiac = useMemo(() => getZodiacInfo(birthDate), [birthDate]);

  const personalCard = personalResult
    ? catalogRepository.getCardById(personalResult.cardId)
    : undefined;
  const yearCard = yearResult
    ? catalogRepository.getCardById(yearResult.cardId)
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

  const handleToggleFavorite = (cardId: string) => {
    setFavoriteIds(favoriteRepository.toggleCardFavorite(cardId).cardIds);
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
          <span>Numerologia do Tarot</span>
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#F1F5F9]">
          Veja Seu Arcano &amp; Arcano do Ano
        </h1>
        <p className="reading-prose text-sm text-[#94A3B8]">
          Descubra qual Arcano Maior rege sua personalidade e qual energia guia o seu ano pela soma tradicional dos dígitos da sua data de nascimento (ex.: 27/01/2007 → 2+7+0+1+2+0+0+7 = 19).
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
            <span className="block text-sm font-medium text-[#F1F5F9]">
              Ano para previsão (Arcano do Ano)
            </span>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Selecionar ano">
              {yearOptions.map((y) => (
                <button
                  key={y}
                  type="button"
                  onClick={() => setTargetYear(y)}
                  aria-pressed={targetYear === y}
                  className={`rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                    targetYear === y
                      ? 'border-[#3B82F6] bg-[#3B82F6]/20 text-[#93C5FD]'
                      : 'border-[#1E293B] bg-[#090B10] text-[#94A3B8] hover:text-[#F1F5F9]'
                  }`}
                >
                  {y}
                </button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {!personalResult || !personalCard || !yearResult || !yearCard ? (
        <Card>
          <CardContent className="p-8 text-center space-y-3">
            <Calendar className="mx-auto h-8 w-8 text-[#60A5FA]" strokeWidth={1.5} />
            <p className="font-display text-lg text-[#F1F5F9]">
              Digite uma data de nascimento válida
            </p>
            <p className="text-sm text-[#94A3B8] max-w-md mx-auto">
              Informe os 8 dígitos no formato DD/MM/AAAA (por exemplo, 27/01/2007) para calcular a soma passo a passo e revelar suas cartas.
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

                <div className="flex-1 min-w-0 space-y-3">
                  <div>
                    <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#F1F5F9]">
                      {personalResult.label}
                    </h2>
                    <p className="text-xs text-[#60A5FA] mt-0.5">
                      {personalCard.archetype}
                    </p>
                  </div>

                  {/* Sum Breakdown */}
                  <div className="rounded-xl border border-[#1E293B] bg-[#090B10] p-3.5 space-y-1">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                      Cálculo da sua data
                    </p>
                    {personalResult.steps.map((step) => (
                      <p key={step} className="font-mono text-xs sm:text-sm text-[#93C5FD] break-words">
                        {step}
                      </p>
                    ))}
                    {personalResult.soulArcana && (
                      <p className="text-xs text-[#94A3B8] pt-1">
                        <strong className="text-[#F1F5F9]">Arcano da Alma:</strong>{' '}
                        {personalResult.soulArcana.step} →{' '}
                        <span className="text-[#60A5FA]">
                          {personalResult.soulArcana.label}
                        </span>
                      </p>
                    )}
                  </div>

                  <p className="reading-prose text-sm sm:text-base text-[#F1F5F9]">
                    {personalCard.summary}
                  </p>

                  {personalBlocks?.geral && (
                    <p className="reading-prose text-sm text-[#94A3B8]">
                      {personalBlocks.geral.meaning}
                    </p>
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
          <Card className="border-[#2563EB]/40">
            <CardContent className="p-5 sm:p-7 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Badge variant="default">
                  <Sun className="h-3 w-3" strokeWidth={1.5} />
                  Seu Arcano de {targetYear}
                </Badge>
                <span className="text-xs text-[#94A3B8]">
                  Tendência e lição central do ano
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
                      Regência anual para {targetYear}
                    </p>
                  </div>

                  {/* Year Sum Breakdown */}
                  <div className="rounded-xl border border-[#1E293B] bg-[#090B10] p-3.5 space-y-1">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                      Cálculo de {targetYear} (Dia + Mês + {targetYear})
                    </p>
                    {yearResult.steps.map((step) => (
                      <p key={step} className="font-mono text-xs sm:text-sm text-[#93C5FD] break-words">
                        {step}
                      </p>
                    ))}
                  </div>

                  {yearBlocks && (
                    <div className="grid gap-3 sm:grid-cols-2 text-sm">
                      {yearBlocks.geral && (
                        <div className="rounded-xl border border-[#1E293B] bg-[#090B10] p-3.5 space-y-1">
                          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#60A5FA]">
                            Como será o ano (Geral)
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

                  <div className="pt-1">
                    <Button asChild>
                      <Link href="/consulta/nova">
                        <Sparkles className="h-4 w-4" strokeWidth={1.5} />
                        Aprofundar com uma tiragem de cartas
                      </Link>
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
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
