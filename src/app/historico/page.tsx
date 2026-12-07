'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Clock, Search, Sparkles, Trash2 } from 'lucide-react';
import { DisclaimerFooter } from '@/components/layout/DisclaimerFooter';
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
import { useFeedback } from '@/components/ui/feedback-provider';
import { Input } from '@/components/ui/input';
import { useHydrated } from '@/lib/hooks';
import { THEME_LABELS, formatReadingDate } from '@/lib/utils';
import { readingRepository } from '@/repositories/container';
import type { Reading, ReadingTheme } from '@/types/domain';

export default function HistoricoPage() {
  const hydrated = useHydrated();
  const { notify } = useFeedback();
  const [readings, setReadings] = useState<Reading[]>([]);
  const [query, setQuery] = useState('');
  const [themeFilter, setThemeFilter] = useState<'todos' | ReadingTheme>('todos');
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  useEffect(() => {
    if (!hydrated) return;
    setReadings(readingRepository.findAll());
  }, [hydrated]);

  const filteredReadings = useMemo(() => {
    const q = query.trim().toLowerCase();
    return readings.filter((r) => {
      if (themeFilter !== 'todos' && r.theme !== themeFilter) return false;
      if (!q) return true;
      return (
        r.spreadName.toLowerCase().includes(q) ||
        (r.question?.toLowerCase().includes(q) ?? false) ||
        r.cards.some((c) => c.cardName.toLowerCase().includes(q)) ||
        r.userNotes.toLowerCase().includes(q)
      );
    });
  }, [readings, themeFilter, query]);

  const handleConfirmDelete = () => {
    if (!deleteTargetId) return;
    readingRepository.deleteById(deleteTargetId);
    setReadings(readingRepository.findAll());
    setDeleteTargetId(null);
    notify('Leitura removida do histórico', 'info');
  };

  if (!hydrated) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-12 rounded-xl bg-[#111520]" />
        <div className="h-32 rounded-xl bg-[#111520]" />
        <div className="h-32 rounded-xl bg-[#111520]" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-[#60A5FA]">
            <Clock className="h-4 w-4" strokeWidth={1.5} />
            <span>Diário Local</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#F1F5F9]">
            Histórico de Leituras
          </h1>
        </div>

        <Button asChild size="sm">
          <Link href="/consulta/nova">
            <Sparkles className="h-3.5 w-3.5" strokeWidth={1.5} />
            Nova Consulta
          </Link>
        </Button>
      </header>

      {/* Filters */}
      <div className="space-y-3">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]"
            strokeWidth={1.5}
          />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por pergunta, carta ou anotação..."
            className="pl-10"
            aria-label="Buscar no histórico"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            aria-label="Filtrar por tema"
            value={themeFilter}
            onChange={(e) => setThemeFilter(e.target.value as 'todos' | ReadingTheme)}
            className="h-9 rounded-lg border border-[#1E293B] bg-[#111520] px-3 text-xs text-[#F1F5F9]"
          >
            <option value="todos">Todos os temas</option>
            {(Object.keys(THEME_LABELS) as ReadingTheme[]).map((t) => (
              <option key={t} value={t}>
                {THEME_LABELS[t]}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Readings List */}
      {filteredReadings.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center space-y-4">
            <p className="font-display text-lg text-[#F1F5F9]">
              {readings.length === 0
                ? 'Seu diário oracular ainda está em branco'
                : 'Nenhuma consulta corresponde aos filtros'}
            </p>
            <p className="text-sm text-[#94A3B8] max-w-md mx-auto">
              {readings.length === 0
                ? 'Suas tiragens ficam guardadas com privacidade total apenas neste navegador.'
                : 'Tente limpar a busca ou selecionar outro baralho.'}
            </p>
            {readings.length === 0 && (
              <Button asChild>
                <Link href="/consulta/nova">Fazer primeira consulta</Link>
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {filteredReadings.map((reading) => (
            <Card key={reading.id} className="hover:border-[#3B82F6]/45 transition-colors">
              <CardContent className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <Link href={`/resultado/${reading.id}`} className="flex-1 min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <Badge variant="default">{THEME_LABELS[reading.theme]}</Badge>
                    {reading.readingType === 'daily' && (
                      <Badge variant="secondary">Carta do Dia</Badge>
                    )}
                    <span className="text-[#94A3B8]">
                      {formatReadingDate(reading.createdAt)}
                    </span>
                  </div>

                  <h2 className="font-display text-base font-semibold text-[#F1F5F9] truncate">
                    {reading.question || reading.spreadName}
                  </h2>

                  <p className="text-xs text-[#94A3B8] truncate">
                    {reading.deckName.split(' — ')[0]} •{' '}
                    {reading.cards
                      .map((c) => `${c.cardName}${c.isReversed ? ' (Inv.)' : ''}`)
                      .join(', ')}
                  </p>
                </Link>

                <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="Excluir leitura"
                    onClick={() => setDeleteTargetId(reading.id)}
                  >
                    <Trash2 className="h-4 w-4 text-[#94A3B8] hover:text-red-300" strokeWidth={1.5} />
                  </Button>
                  <Button asChild size="sm" variant="secondary">
                    <Link href={`/resultado/${reading.id}`}>
                      Abrir
                      <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={Boolean(deleteTargetId)}
        onOpenChange={(open) => {
          if (!open) setDeleteTargetId(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Excluir consulta?</DialogTitle>
            <DialogDescription>
              Esta ação remove apenas esta leitura do armazenamento local deste dispositivo.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setDeleteTargetId(null)}>
              Cancelar
            </Button>
            <Button variant="danger" onClick={handleConfirmDelete}>
              Excluir leitura
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <DisclaimerFooter />
    </div>
  );
}
