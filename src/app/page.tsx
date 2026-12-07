'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Clock,
  Moon,
  Sparkles,
  Star,
  Sun,
} from 'lucide-react';
import { TarotCardVisual } from '@/components/cards/TarotCardVisual';
import { WitchDedicationBanner } from '@/components/brand/WitchDedicationBanner';
import { DisclaimerFooter } from '@/components/layout/DisclaimerFooter';
import { InstallAppBanner } from '@/components/pwa/InstallAppBanner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { BirthDateInput } from '@/components/ui/birth-date-input';
import { useFeedback } from '@/components/ui/feedback-provider';
import { Input } from '@/components/ui/input';
import { useAppTheme } from '@/components/ui/theme-provider';
import { useHydrated } from '@/lib/hooks';
import {
  formatIsoDateBr,
  formatLocalDateTime,
  formatLocalLongDate,
  getGreeting,
  getLocalDateString,
  getMoonPhase,
} from '@/lib/lunar';
import {
  calculatePersonalArcana,
  getZodiacInfo,
  isSpecialWitchDate,
} from '@/lib/personalization';
import { readFlag, STORAGE_KEYS, writeFlag } from '@/lib/storage';
import { THEME_LABELS, formatReadingDate } from '@/lib/utils';
import {
  catalogRepository,
  dailyCardService,
  profileRepository,
  readingRepository,
} from '@/repositories/container';
import type { Reading, UserProfile } from '@/types/domain';

export default function HomePage() {
  const hydrated = useHydrated();
  const { notify } = useFeedback();
  const { theme, setTheme } = useAppTheme();
  const [profile, setProfile] = useState<UserProfile>({
    name: '',
    birthDate: '',
    allowReversedDefault: true,
    defaultDeckSlug: 'tarot-classico',
  });
  const [dailyReading, setDailyReading] = useState<Reading | null>(null);
  const [lastReading, setLastReading] = useState<Reading | null>(null);
  const [welcomeOpen, setWelcomeOpen] = useState(false);
  const [nameDraft, setNameDraft] = useState('');
  const [birthDateDraft, setBirthDateDraft] = useState('');
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    if (!hydrated) return;
    const loadedProfile = profileRepository.getProfile();
    setProfile(loadedProfile);
    setNameDraft(loadedProfile.name);
    setBirthDateDraft(loadedProfile.birthDate ?? '');

    const currentNow = new Date();
    setNow(currentNow);
    const todayStr = getLocalDateString(currentNow);
    const todayCard = dailyCardService.getTodayCard(todayStr);
    setDailyReading(todayCard);

    const allReadings = readingRepository.findAll();
    const latest = allReadings.find((r) => r.id !== todayCard?.id) ?? allReadings[0] ?? null;
    setLastReading(latest);

    const dismissed = readFlag(STORAGE_KEYS.WELCOME_DISMISSED);
    if (!dismissed && !loadedProfile.name) {
      setWelcomeOpen(true);
    }

    let activeDateStr = todayStr;
    const timer = window.setInterval(() => {
      const nextNow = new Date();
      setNow(nextNow);
      const nextDateStr = getLocalDateString(nextNow);
      if (nextDateStr !== activeDateStr) {
        activeDateStr = nextDateStr;
        setDailyReading(dailyCardService.getTodayCard(nextDateStr));
      }
    }, 30_000);

    return () => window.clearInterval(timer);
  }, [hydrated]);

  const handleDrawDailyCard = () => {
    const currentNow = new Date();
    const todayStr = getLocalDateString(currentNow);
    const deck =
      catalogRepository.getDeckBySlug(profile.defaultDeckSlug) ??
      catalogRepository.getDecks()[0];
    const reading = dailyCardService.getOrCreateDailyCard(
      todayStr,
      deck.id,
      profile.allowReversedDefault,
      {
        name: profile.name,
        birthDate: profile.birthDate,
      }
    );
    setDailyReading(reading);
    notify('Carta do Dia revelada e salva para hoje', 'success');
  };

  const handleSaveWelcomeName = (e: React.FormEvent) => {
    e.preventDefault();
    const allowedRose = isSpecialWitchDate(birthDateDraft);
    const effectiveTheme = allowedRose ? theme : 'default';
    if (!allowedRose && theme !== 'default') {
      setTheme('default');
    }
    const saved = profileRepository.saveProfile({
      ...profile,
      name: nameDraft.trim(),
      birthDate: birthDateDraft,
      themePreference: effectiveTheme,
    });
    setProfile(saved);
    writeFlag(STORAGE_KEYS.WELCOME_DISMISSED, true);
    setWelcomeOpen(false);
    notify('Boas-vindas salvas neste dispositivo', 'success');
  };

  const handleSkipWelcome = () => {
    writeFlag(STORAGE_KEYS.WELCOME_DISMISSED, true);
    setWelcomeOpen(false);
  };

  const moon = getMoonPhase(now);
  const greeting = getGreeting(now);
  const localLongDate = formatLocalLongDate(now);
  const localClockLabel = formatLocalDateTime(now);
  const profileZodiac = getZodiacInfo(profile.birthDate);
  const profileArcana = calculatePersonalArcana(profile.birthDate);
  const quickSpreads = catalogRepository.getSpreads().slice(0, 3);
  const dailyCard = dailyReading?.cards[0];

  if (!hydrated) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-16 rounded-xl bg-[#111520]" />
        <div className="h-64 rounded-2xl bg-[#111520]" />
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="h-32 rounded-xl bg-[#111520]" />
          <div className="h-32 rounded-xl bg-[#111520]" />
          <div className="h-32 rounded-xl bg-[#111520]" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Optional Light Welcome Modal (No Login) */}
      <Dialog open={welcomeOpen} onOpenChange={setWelcomeOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Boas-vindas ao ARCANA</DialogTitle>
            <DialogDescription>
              Sem cadastro, sem senha e 100% privado no seu dispositivo. Como prefere ser chamado(a)?
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSaveWelcomeName} className="min-w-0 max-w-full space-y-4">
            <div className="min-w-0 max-w-full space-y-1.5">
              <label htmlFor="welcome-name" className="block break-words text-xs font-medium text-[#94A3B8]">
                Nome ou apelido (opcional)
              </label>
              <Input
                id="welcome-name"
                value={nameDraft}
                onChange={(e) => setNameDraft(e.target.value)}
                placeholder="Ex.: Kauã"
                maxLength={60}
                autoFocus
              />
            </div>
            <div className="min-w-0 max-w-full space-y-1.5">
              <label htmlFor="welcome-birthdate" className="block break-words text-xs font-medium text-[#94A3B8]">
                Data de nascimento (opcional — DD/MM/AAAA)
              </label>
              <BirthDateInput
                id="welcome-birthdate"
                value={birthDateDraft}
                onChange={(val) => {
                  setBirthDateDraft(val);
                  if (isSpecialWitchDate(val)) {
                    setTheme('rose');
                  } else if (theme === 'rose') {
                    setTheme('default');
                  }
                }}
              />
            </div>
            {isSpecialWitchDate(birthDateDraft) && <WitchDedicationBanner compact />}
            <div className="flex items-center justify-end gap-2">
              <Button type="button" variant="ghost" onClick={handleSkipWelcome}>
                Pular
              </Button>
              <Button type="submit">Continuar</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Greeting & Lunar Phase */}
      <section className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-[#60A5FA]">
            {localLongDate} • {localClockLabel}
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#F1F5F9]">
            {greeting}
            {profile.name ? `, ${profile.name}` : ''}
          </h1>
          {profileZodiac && (
            <p className="mt-1 text-xs text-[#94A3B8]">
              {profileZodiac.sign} • Elemento {profileZodiac.element}
            </p>
          )}
        </div>

        <div className="inline-flex items-center gap-2.5 self-start rounded-xl border border-[#1E293B] bg-[#111520] px-3.5 py-2">
          <Moon className="h-4 w-4 text-[#60A5FA]" strokeWidth={1.5} />
          <div className="text-xs">
            <span className="font-medium text-[#F1F5F9]">{moon.name}</span>
            <span className="mx-1.5 text-[#94A3B8]">•</span>
            <span className="text-[#94A3B8]">{moon.illuminationPercent}% iluminada</span>
          </div>
        </div>
      </section>

      {/* Carta do Dia Hero */}
      <section aria-labelledby="carta-do-dia-title">
        <Card className="overflow-hidden border-[#2563EB]/40 bg-gradient-to-br from-[#111520] via-[#111520] to-[#162038]">
          <CardContent className="p-6 sm:p-8">
            <div className="flex flex-col md:flex-row items-center gap-6 md:gap-8">
              <div className="shrink-0">
                {dailyCard ? (
                  <Link href={`/resultado/${dailyReading.id}`}>
                    <TarotCardVisual
                      name={dailyCard.cardName}
                      numeral={dailyCard.cardNumeral}
                      symbolKey={dailyCard.symbolKey}
                      imageUrl={
                        dailyCard.imageUrl ??
                        catalogRepository.getCardById(dailyCard.cardId)?.imageUrl
                      }
                      isReversed={dailyCard.isReversed}
                      isRevealed={true}
                      size="md"
                    />
                  </Link>
                ) : (
                  <TarotCardVisual
                    name="Carta do Dia"
                    numeral="★"
                    symbolKey="moon"
                    isRevealed={false}
                    size="md"
                    onClick={handleDrawDailyCard}
                  />
                )}
              </div>

              <div className="flex-1 text-center md:text-left space-y-3">
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
                  <Badge variant="default">
                    <Sun className="h-3 w-3" strokeWidth={1.5} />
                    Carta do Dia • {formatIsoDateBr(dailyReading?.dailyDate ?? getLocalDateString(now))}
                  </Badge>
                  {(dailyReading?.consultantName || profile.name) && (
                    <Badge variant="secondary">
                      Para {dailyReading?.consultantName || profile.name}
                      {dailyReading?.consultantSign || profileZodiac?.sign
                        ? ` • ${dailyReading?.consultantSign || profileZodiac?.sign}`
                        : ''}
                    </Badge>
                  )}
                  <span className="text-xs text-[#94A3B8]">{moon.guidance}</span>
                </div>

                {dailyCard && dailyReading ? (
                  <>
                    <h2
                      id="carta-do-dia-title"
                      className="font-display text-xl sm:text-2xl font-semibold text-[#F1F5F9]"
                    >
                      {dailyCard.cardNumeral} — {dailyCard.cardName}
                    </h2>
                    <p className="reading-prose text-sm sm:text-base text-[#F1F5F9]/90">
                      {dailyCard.renderedMeaning}
                    </p>
                    <p className="text-xs text-[#60A5FA]">
                      Conselho: {dailyCard.renderedAdvice}
                    </p>
                    <p className="text-[11px] text-[#94A3B8]">
                      Salva neste dispositivo para o dia de hoje • Nova carta disponível às 00:00.
                    </p>
                    <div className="pt-2">
                      <Button asChild variant="secondary">
                        <Link href={`/resultado/${dailyReading.id}`}>
                          Abrir leitura completa e notas
                          <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
                        </Link>
                      </Button>
                    </div>
                  </>
                ) : (
                  <>
                    <h2
                      id="carta-do-dia-title"
                      className="font-display text-xl sm:text-2xl font-semibold text-[#F1F5F9]"
                    >
                      Qual energia guia o seu dia?
                    </h2>
                    <p className="reading-prose text-sm sm:text-base text-[#94A3B8]">
                      Tire 1 carta única para hoje. Ela permanece registrada no seu dispositivo durante todo o dia para reflexão.
                    </p>
                    <div className="pt-2">
                      <Button size="lg" onClick={handleDrawDailyCard}>
                        <Sparkles className="h-4 w-4" strokeWidth={1.5} />
                        Revelar Carta do Dia
                      </Button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* PWA Install Banner */}
      <InstallAppBanner />

      {/* Seu Arcano & Arcano do Ano Shortcut */}
      <section aria-label="Cálculo do Arcano Pessoal e do Ano">
        <Link
          href="/arcano"
          className="group flex items-center justify-between gap-4 rounded-xl border border-[#1E293B] bg-[#111520] p-4 transition-colors hover:border-[#3B82F6]/60 hover:bg-[#181E2E]"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#2563EB]/40 bg-[#181E2E] text-[#60A5FA]">
              <Star className="h-5 w-5" strokeWidth={1.5} />
            </div>
            <div className="min-w-0">
              <p className="font-display text-sm sm:text-base font-semibold text-[#F1F5F9] truncate">
                Veja Seu Arcano &amp; Previsão de {now.getFullYear()}
              </p>
              <p className="text-xs text-[#94A3B8] truncate">
                {profileArcana
                  ? `Seu Arcano Pessoal: ${profileArcana.label} • Toque para ver seu ano`
                  : 'Descubra seu Arcano Pessoal e do Ano somando sua data de nascimento'}
              </p>
            </div>
          </div>
          <ArrowRight
            className="h-4 w-4 shrink-0 text-[#60A5FA] transition-transform group-hover:translate-x-0.5"
            strokeWidth={1.5}
          />
        </Link>
      </section>

      {/* 3 Quick Spreads (Hick's Law) */}
      <section aria-labelledby="tiragens-rapidas-title" className="space-y-4">
        <div className="flex items-center justify-between">
          <h2
            id="tiragens-rapidas-title"
            className="font-display text-lg font-semibold text-[#F1F5F9]"
          >
            Tiragens Rápidas
          </h2>
          <Link
            href="/tiragens"
            className="text-xs font-medium text-[#60A5FA] hover:underline inline-flex items-center gap-1"
          >
            Ver todas
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          {quickSpreads.map((spread) => (
            <Link
              key={spread.id}
              href={`/consulta/nova?spread=${spread.id}`}
              className="group block rounded-xl border border-[#1E293B] bg-[#111520] p-4 transition-colors hover:border-[#3B82F6]/60 hover:bg-[#181E2E]"
            >
              <div className="flex items-center justify-between mb-2">
                <Badge variant="secondary">{spread.cardCount} {spread.cardCount === 1 ? 'carta' : 'cartas'}</Badge>
                <ArrowRight
                  className="h-4 w-4 text-[#94A3B8] transition-transform group-hover:translate-x-0.5 group-hover:text-[#60A5FA]"
                  strokeWidth={1.5}
                />
              </div>
              <h3 className="font-display text-base font-medium text-[#F1F5F9]">
                {spread.name}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#94A3B8]">
                {spread.description}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Last Reading Shortcut */}
      {lastReading && (
        <section aria-labelledby="ultima-leitura-title" className="space-y-3">
          <h2
            id="ultima-leitura-title"
            className="font-display text-lg font-semibold text-[#F1F5F9]"
          >
            Última Consulta Salva
          </h2>
          <Link
            href={`/resultado/${lastReading.id}`}
            className="flex items-center justify-between gap-4 rounded-xl border border-[#1E293B] bg-[#111520] p-4 hover:border-[#3B82F6]/60 transition-colors"
          >
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#94A3B8]">
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5 text-[#60A5FA]" strokeWidth={1.5} />
                  {formatReadingDate(lastReading.createdAt)}
                </span>
                <span>•</span>
                <span className="text-[#60A5FA]">{THEME_LABELS[lastReading.theme]}</span>
              </div>
              <p className="truncate font-medium text-sm text-[#F1F5F9]">
                {lastReading.question || lastReading.spreadName}
              </p>
              <p className="truncate text-xs text-[#94A3B8]">
                {lastReading.cards.map((c) => c.cardName).join(' • ')}
              </p>
            </div>
            <ArrowRight className="h-4 w-4 shrink-0 text-[#60A5FA]" strokeWidth={1.5} />
          </Link>
        </section>
      )}

      <DisclaimerFooter />
    </div>
  );
}
