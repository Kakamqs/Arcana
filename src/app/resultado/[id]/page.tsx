'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Layers,
  RotateCcw,
  Save,
  Sparkles,
} from 'lucide-react';
import { TarotCardVisual } from '@/components/cards/TarotCardVisual';
import { DisclaimerFooter } from '@/components/layout/DisclaimerFooter';
import { ShareReadingButton } from '@/components/readings/ShareReadingButton';
import { SpreadTable } from '@/components/readings/SpreadTable';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useFeedback } from '@/components/ui/feedback-provider';
import { Textarea } from '@/components/ui/textarea';
import { useHydrated } from '@/lib/hooks';
import { formatIsoDateBr } from '@/lib/lunar';
import { THEME_LABELS, formatReadingDate } from '@/lib/utils';
import { favoriteRepository, readingRepository, catalogRepository } from '@/repositories/container';
import type { Reading } from '@/types/domain';

export default function ResultadoPage() {
  const params = useParams<{ id: string }>();
  const hydrated = useHydrated();
  const { notify, tap } = useFeedback();

  const [reading, setReading] = useState<Reading | null>(null);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [viewMode, setViewMode] = useState<'card' | 'synthesis'>('card');
  const [isFavorite, setIsFavorite] = useState(false);
  const [notes, setNotes] = useState('');
  const [notesSaved, setNotesSaved] = useState(false);

  useEffect(() => {
    if (!hydrated) return;
    const found = readingRepository.findById(params.id);
    setReading(found);
    if (found) {
      setNotes(found.userNotes);
      setIsFavorite(favoriteRepository.isReadingFavorite(found.id));
    }
  }, [hydrated, params.id]);

  const handleToggleFavorite = () => {
    if (!reading) return;
    const updated = favoriteRepository.toggleReadingFavorite(reading.id);
    const nowFav = updated.readingIds.includes(reading.id);
    setIsFavorite(nowFav);
    notify(
      nowFav ? 'Leitura salva nos Favoritos' : 'Leitura removida dos Favoritos',
      nowFav ? 'success' : 'info'
    );
  };

  const handleSaveNotes = () => {
    if (!reading) return;
    const updated = readingRepository.updateNotes(reading.id, notes);
    if (updated) {
      setReading(updated);
      setNotesSaved(true);
      notify('Anotação salva neste dispositivo', 'success');
      window.setTimeout(() => setNotesSaved(false), 2000);
    }
  };

  if (!hydrated) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-14 rounded-xl bg-[#111520]" />
        <div className="h-44 rounded-2xl bg-[#111520]" />
        <div className="h-72 rounded-2xl bg-[#111520]" />
      </div>
    );
  }

  if (!reading) {
    return (
      <div className="rounded-2xl border border-[#1E293B] bg-[#111520] p-8 text-center space-y-4">
        <h1 className="font-display text-xl font-semibold text-[#F1F5F9]">
          Consulta não encontrada neste dispositivo
        </h1>
        <p className="text-sm text-[#94A3B8] max-w-md mx-auto">
          Como o ARCANA é 100% local-first, leituras ficam salvas apenas no navegador onde foram sorteadas.
        </p>
        <Button asChild>
          <Link href="/consulta/nova">Iniciar Nova Consulta</Link>
        </Button>
      </div>
    );
  }

  const currentCard = reading.cards[activeIndex] ?? reading.cards[0];

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="default">
              <CheckCircle2 className="h-3 w-3" strokeWidth={1.5} />
              Salvo neste dispositivo
            </Badge>
            <Badge variant="secondary">{THEME_LABELS[reading.theme]}</Badge>
            {reading.dailyDate && (
              <Badge variant="secondary">Carta do Dia • {formatIsoDateBr(reading.dailyDate)}</Badge>
            )}
            {(reading.consultantName || reading.consultantSign) && (
              <Badge variant="secondary">
                {reading.consultantName ?? 'Consulente'}
                {reading.consultantSign ? ` • ${reading.consultantSign}` : ''}
              </Badge>
            )}
            <span className="text-xs text-[#94A3B8]">
              {reading.localDateTimeLabel ?? formatReadingDate(reading.createdAt)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <ShareReadingButton reading={reading} />
            <Button
              variant={isFavorite ? 'default' : 'secondary'}
              size="sm"
              onClick={handleToggleFavorite}
            >
              <Bookmark className="h-3.5 w-3.5" strokeWidth={1.5} />
              {isFavorite ? 'Favoritada' : 'Favoritar'}
            </Button>
          </div>
        </div>

        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#F1F5F9]">
          {reading.spreadName}
        </h1>
        {reading.question && (
          <p className="text-sm text-[#93C5FD] italic">
            &ldquo;{reading.question}&rdquo;
          </p>
        )}
      </header>

      {/* Spread Table (Visual Table Layout of Drawn Cards) */}
      <SpreadTable
        spreadId={reading.spreadId}
        deckName={reading.deckName}
        cards={reading.cards}
        activeIndex={activeIndex}
        isCardViewActive={viewMode === 'card'}
        onSelectCard={(idx) => {
          tap();
          setActiveIndex(idx);
          setViewMode('card');
        }}
      />

      {/* Progressive Navigation Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant={viewMode === 'card' ? 'default' : 'secondary'}
            onClick={() => setViewMode('card')}
          >
            <Layers className="h-3.5 w-3.5" strokeWidth={1.5} />
            Carta {activeIndex + 1} de {reading.cards.length}
          </Button>
          <Button
            size="sm"
            variant={viewMode === 'synthesis' ? 'default' : 'secondary'}
            onClick={() => setViewMode('synthesis')}
          >
            <Sparkles className="h-3.5 w-3.5" strokeWidth={1.5} />
            Síntese &amp; Contrastes
          </Button>
        </div>

        {viewMode === 'card' && reading.cards.length > 1 && (
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              disabled={activeIndex === 0}
              onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
            >
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
              Anterior
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={activeIndex === reading.cards.length - 1}
              onClick={() =>
                setActiveIndex((i) => Math.min(reading.cards.length - 1, i + 1))
              }
            >
              Próxima
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
            </Button>
          </div>
        )}
      </div>

      {/* Focused Interpretation Panel (Miller Chunking: 4 blocks) */}
      {viewMode === 'card' && currentCard ? (
        <Card className="border-[#2563EB]/35">
          <CardContent className="p-5 sm:p-7 space-y-6">
            <div className="flex flex-col sm:flex-row gap-6 items-center sm:items-start">
              <div className="shrink-0">
                <TarotCardVisual
                  name={currentCard.cardName}
                  numeral={currentCard.cardNumeral}
                  symbolKey={currentCard.symbolKey}
                  imageUrl={
                    currentCard.imageUrl ??
                    catalogRepository.getCardById(currentCard.cardId)?.imageUrl
                  }
                  isReversed={currentCard.isReversed}
                  positionLabel={currentCard.positionLabel}
                  size="md"
                />
              </div>

              <div className="flex-1 space-y-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-medium uppercase tracking-wider text-[#60A5FA]">
                      Posição {currentCard.positionOrder} • {currentCard.positionLabel}
                    </span>
                    {currentCard.isReversed && (
                      <Badge variant="reversed">
                        <RotateCcw className="h-3 w-3" strokeWidth={1.5} />
                        Invertida
                      </Badge>
                    )}
                  </div>
                  <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#F1F5F9]">
                    {currentCard.cardNumeral} — {currentCard.cardName}
                  </h2>
                </div>

                {/* Block 1: Keywords */}
                <div className="space-y-1.5">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
                    Palavras-chave
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {currentCard.keywords.map((kw) => (
                      <Badge key={kw} variant="secondary">
                        {kw}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Block 2: Meaning */}
                <div className="space-y-1.5">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#60A5FA]">
                    Significado
                  </h3>
                  <p className="reading-prose text-base text-[#F1F5F9]">
                    {currentCard.renderedMeaning}
                  </p>
                </div>

                {/* Block 3: Position Context */}
                <div className="space-y-1.5">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#60A5FA]">
                    Na posição
                  </h3>
                  <p className="reading-prose text-sm text-[#94A3B8]">
                    {currentCard.renderedPositionNote}
                  </p>
                </div>

                {/* Block 4: Advice */}
                <div className="rounded-xl border border-[#2563EB]/30 bg-[#181E2E] p-4 space-y-1">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#93C5FD]">
                    Conselho
                  </h3>
                  <p className="reading-prose text-sm text-[#F1F5F9]">
                    {currentCard.renderedAdvice}
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="border-[#2563EB]/35">
          <CardContent className="p-5 sm:p-7 space-y-5">
            <div className="space-y-2">
              <h2 className="font-display text-xl font-semibold text-[#F1F5F9]">
                Síntese da Tiragem
              </h2>
              <p className="reading-prose text-base text-[#F1F5F9]">
                {reading.synthesisText}
              </p>
            </div>

            {reading.combinations.length > 0 && (
              <div className="space-y-2.5 pt-2 border-t border-[#1E293B]">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#60A5FA]">
                  Contrastes &amp; Combinações da Mesa
                </h3>
                <ul className="space-y-2">
                  {reading.combinations.map((combo) => (
                    <li
                      key={combo}
                      className="rounded-lg border border-[#1E293B] bg-[#090B10] p-3 text-sm text-[#F1F5F9] leading-relaxed"
                    >
                      {combo}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="pt-2 border-t border-[#1E293B] flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-[#94A3B8]">
                Quer mostrar sua tiragem para alguém?
              </span>
              <ShareReadingButton
                reading={reading}
                variant="default"
                label="Compartilhar síntese"
              />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Personal Notes (Only editable field after immutable draw) */}
      <Card>
        <CardContent className="p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="reading-notes"
              className="font-display text-base font-medium text-[#F1F5F9]"
            >
              Anotações Pessoais
            </label>
            {notesSaved && (
              <span className="text-xs text-[#60A5FA]">Anotação salva localmente</span>
            )}
          </div>
          <Textarea
            id="reading-notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Registre suas percepções, sentimentos ou acontecimentos ligados a esta consulta..."
          />
          <div className="flex justify-end">
            <Button size="sm" variant="secondary" onClick={handleSaveNotes}>
              <Save className="h-3.5 w-3.5" strokeWidth={1.5} />
              Salvar anotação
            </Button>
          </div>
        </CardContent>
      </Card>

      <DisclaimerFooter />
    </div>
  );
}
