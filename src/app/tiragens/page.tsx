'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Compass } from 'lucide-react';
import { DisclaimerFooter } from '@/components/layout/DisclaimerFooter';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { catalogRepository } from '@/repositories/container';
import type { Spread } from '@/types/domain';

const CATEGORIES: Array<{ id: 'todas' | Spread['category']; label: string }> = [
  { id: 'todas', label: 'Todas' },
  { id: 'rapida', label: 'Rápidas' },
  { id: 'decisao', label: 'Decisão' },
  { id: 'relacionamento', label: 'Relacionamento' },
  { id: 'autoconhecimento', label: 'Autoconhecimento' },
];

export default function TiragensPage() {
  const [selectedCategory, setSelectedCategory] =
    useState<'todas' | Spread['category']>('todas');

  const spreads = catalogRepository.getSpreads();
  const filtered =
    selectedCategory === 'todas'
      ? spreads
      : spreads.filter((s) => s.category === selectedCategory);

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <div className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-[#60A5FA]">
          <Compass className="h-4 w-4" strokeWidth={1.5} />
          <span>Estruturas de Leitura</span>
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#F1F5F9]">
          Catálogo de Tiragens
        </h1>
        <p className="text-sm text-[#94A3B8] max-w-2xl leading-relaxed">
          Escolha o formato mais adequado à sua pergunta — de um conselho imediato de 1 carta à leitura profunda da Cruz Celta.
        </p>
      </header>

      {/* Filter Chips */}
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar por intenção">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setSelectedCategory(cat.id)}
            aria-pressed={selectedCategory === cat.id}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              selectedCategory === cat.id
                ? 'border-[#3B82F6] bg-[#3B82F6]/20 text-[#93C5FD]'
                : 'border-[#1E293B] bg-[#111520] text-[#94A3B8] hover:text-[#F1F5F9]'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Spread Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {filtered.map((spread) => (
          <Card key={spread.id} className="flex min-w-0 flex-col justify-between overflow-hidden">
            <CardContent className="p-5 space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 flex-1 space-y-1.5">
                  <Badge variant="default">
                    {spread.cardCount} {spread.cardCount === 1 ? 'carta' : 'cartas'}
                  </Badge>
                  <h2 className="font-display text-lg font-semibold text-[#F1F5F9]">
                    {spread.name}
                  </h2>
                </div>

                {/* Miniature Geometric Spread Preview */}
                <div
                  className="relative h-20 w-24 shrink-0 rounded-lg border border-[#1E293B] bg-[#090B10]"
                  aria-hidden="true"
                >
                  {spread.positions.map((pos) => (
                    <span
                      key={pos.order}
                      style={{
                        left: `${pos.x}%`,
                        top: `${pos.y}%`,
                        transform: 'translate(-50%, -50%)',
                      }}
                      className="absolute h-4 w-2.5 rounded-[2px] border border-[#60A5FA]/70 bg-[#2563EB]/25"
                    />
                  ))}
                </div>
              </div>

              <p className="text-sm text-[#F1F5F9]/90 leading-relaxed">
                {spread.description}
              </p>

              <p className="text-xs text-[#94A3B8]">
                <strong className="text-[#60A5FA] font-medium">Indicado para:</strong>{' '}
                {spread.recommendedFor}
              </p>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {spread.positions.map((pos) => (
                  <span
                    key={pos.order}
                    className="rounded-md border border-[#1E293B] bg-[#090B10] px-2 py-0.5 text-[11px] text-[#94A3B8]"
                  >
                    {pos.order}. {pos.label}
                  </span>
                ))}
              </div>

              <div className="pt-2">
                <Button asChild className="w-full">
                  <Link href={`/consulta/nova?spread=${spread.id}`}>
                    Iniciar esta tiragem
                    <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <DisclaimerFooter />
    </div>
  );
}
