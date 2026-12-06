# ARQUITETURA.MD — Arquitetura 100% Frontend / Local-First

> **Stack:** Next.js (App Router / Export ou Static) + React + TypeScript (`strict: true`) + Tailwind CSS + shadcn/ui + Framer Motion + Zod + Vitest + Playwright + Vercel.  
> **Sem Backend / Sem Login / Sem Supabase:** Todos os dados de catálogo são estáticos (bundle local) e todos os dados do usuário ficam no navegador (`localStorage` com camada de repositório isolada).

---

## 1. Visão Geral da Arquitetura

```text
[ Browser / PWA (100% Client-Side) ]
   ├── UI Layer (Next.js App Router + Tailwind + shadcn/ui + Framer Motion)
   ├── Core Domain Services (Camada Pura / Testável):
   │     ├── ShuffleService (Web Crypto API: crypto.getRandomValues)
   │     ├── InterpretationService (Motor determinístico sem IA)
   │     ├── ReadingService (Orquestrador de consulta imutável)
   │     └── DailyCardService (1 carta por data local YYYY-MM-DD)
   ├── Static Catalog Layer (src/data/):
   │     ├── decks.json
   │     ├── spreads.json
   │     ├── tarot-cards.json
   │     ├── tarot-interpretations.json
   │     └── card-combinations.json
   └── Local Persistence Layer (src/repositories/):
         ├── LocalProfileRepository (nome, baralho padrão, invertidas)
         ├── LocalReadingRepository (histórico imutável + notas)
         └── LocalFavoriteRepository (leituras e cartas favoritas)
                  │
                  ▼
         [ window.localStorage ] (+ Export/Import JSON)
```

---

## 2. Estrutura de Pastas

```text
oraculo-da-lua/
├── public/
│   ├── images/
│   ├── cards/
│   │   ├── tarot/
│   │   ├── lenormand/
│   │   └── oracle/
│   └── icons/
├── src/
│   ├── app/
│   │   ├── layout.tsx              # Fontes (Cinzel + Inter), Tema Dark fixo
│   │   ├── page.tsx                # Home (Carta do Dia + Acesso Rápido)
│   │   ├── tiragens/page.tsx       # Catálogo de spreads
│   │   ├── baralhos/
│   │   │   ├── page.tsx            # Lista de baralhos
│   │   │   └── [slug]/page.tsx     # Enciclopédia de cartas
│   │   ├── consulta/
│   │   │   └── nova/page.tsx       # Fluxo guiado + ritual de sorteio
│   │   ├── resultado/
│   │   │   └── [id]/page.tsx       # Resultado imutável lido do localStorage
│   │   ├── historico/page.tsx      # Timeline + filtros locais
│   │   ├── favoritos/page.tsx      # Leituras e cartas salvas
│   │   └── perfil/page.tsx         # Nome, preferências, Export/Import JSON
│   ├── components/
│   │   ├── layout/                 # Header, BottomNav, Container
│   │   ├── cards/                  # TarotCard, CardFlip3D, CardDetailModal
│   │   ├── readings/               # SpreadCanvas, ShuffleRitual, InterpretationBlock
│   │   └── ui/                     # shadcn/ui customizado
│   ├── data/                       # Catálogo editorial estático (sem banco)
│   │   ├── decks.ts
│   │   ├── spreads.ts
│   │   ├── tarot/
│   │   │   ├── cards.json
│   │   │   ├── interpretations.json
│   │   │   └── combinations.json
│   │   └── lenormand/
│   ├── modules/
│   │   ├── tarot/                  # Strategy de interpretação do Tarot
│   │   ├── lenormand/              # Strategy do Baralho Cigano
│   │   └── oracle/                 # Strategy de Oráculos
│   ├── services/
│   │   ├── shuffle.service.ts
│   │   ├── reading.service.ts
│   │   ├── interpretation.service.ts
│   │   └── daily-card.service.ts
│   ├── repositories/               # Interfaces + implementações LocalStorage
│   │   ├── interfaces.ts
│   │   ├── local-reading.repository.ts
│   │   ├── local-favorite.repository.ts
│   │   ├── local-profile.repository.ts
│   │   └── static-catalog.repository.ts
│   ├── lib/
│   │   ├── crypto-random.ts        # Wrapper para window.crypto.getRandomValues
│   │   ├── storage.ts              # Helper seguro para localStorage (SSR-safe + Zod)
│   │   ├── validations.ts          # Schemas Zod
│   │   └── utils.ts
│   └── types/
├── tests/
│   ├── unit/
│   └── e2e/
├── package.json
└── README.md
```

---

## 3. Modelo de Dados Local (TypeScript + Zod)

Todos os dados salvos no `localStorage` são validados com **Zod** na leitura para evitar quebra caso o usuário tenha dados antigos ou corrompidos.

### Chaves no `localStorage` (com versionamento)
- `arcana:v1:profile` → `{ name: string, allowReversedDefault: boolean, defaultDeckSlug: string }`
- `arcana:v1:readings` → `Reading[]` (array ordenado por `createdAt` desc)
- `arcana:v1:favorites` → `{ readingIds: string[], cardIds: string[] }`

### Entidades Principais
```typescript
export interface DrawnCard {
  cardId: string;
  positionOrder: number;
  positionLabel: string;
  positionRole: string;
  isReversed: boolean;
  renderedMeaning: string;
  renderedAdvice: string;
}

export interface Reading {
  id: string; // crypto.randomUUID()
  deckId: string;
  spreadId: string;
  theme: 'geral' | 'amor' | 'trabalho' | 'espiritualidade';
  question?: string;
  readingType: 'standard' | 'daily';
  dailyDate?: string; // 'YYYY-MM-DD' no fuso local
  allowReversed: boolean;
  interpretationVersion: string;
  cards: DrawnCard[];
  combinations: string[];
  synthesisText: string;
  userNotes: string; // único campo editável após criação
  createdAt: string; // ISO string
}
```

---

## 4. Algoritmo de Sorteio (Client-Side Criptograficamente Seguro)

Usa **Fisher-Yates** com `window.crypto.getRandomValues()` (Web Crypto API) com *rejection sampling* para eliminar viés de módulo — sem `Math.random()`.

```typescript
// src/lib/crypto-random.ts
export interface RandomNumberGenerator {
  nextInt(min: number, maxExclusive: number): number;
}

export class WebCryptoRandomProvider implements RandomNumberGenerator {
  nextInt(min: number, maxExclusive: number): number {
    const range = maxExclusive - min;
    if (range <= 0) throw new Error('Intervalo inválido');

    const maxUint32 = 0xffffffff;
    const limit = maxUint32 - ((maxUint32 + 1) % range);
    const buffer = new Uint32Array(1);

    let value: number;
    do {
      globalThis.crypto.getRandomValues(buffer);
      value = buffer[0];
    } while (value > limit);

    return min + (value % range);
  }
}
```

---

## 5. Motor de Interpretação Determinístico (Sem IA)

Cadeia de resolução por especificidade (Fallback Hierarchy) consultando `src/data/`:
1. **Exata:** `(cardId, theme, orientation, positionRole)`
2. **Fallback 1:** `(cardId, theme, orientation, 'default')`
3. **Fallback 2:** `(cardId, 'geral', orientation, 'default')`
4. **Combinações:** Gera pares ordenados `(cardA, cardB)` e busca em `combinations.json`.
5. **Síntese:** Compõe resumo final determinístico combinando predominância de arcanos/elementos + combinações encontradas + conselho da carta final.

---

## 6. Imutabilidade e Hidratação Segura no Next.js

- Como `localStorage` só existe no navegador (`typeof window !== 'undefined'`), todos os componentes que leem histórico/perfil usam um hook seguro (`useHydrated`) exibindo um skeleton minimalista durante o primeiro frame para evitar erros de *hydration mismatch*.
- Ao acessar `/resultado/[id]`, o app lê a leitura salva no `localStorage`. Dar refresh na página **nunca** dispara um novo sorteio.
- Se o `id` não existir no dispositivo, exibe tela limpa de *Empty State* com botão para iniciar uma nova consulta.

---

## 7. Testes e Deploy

- **Vitest (Unitários):** 10.000 execuções do `ShuffleService` garantindo 0 repetições, testes da cadeia de fallback do `InterpretationService` e testes de `LocalReadingRepository` (com mock de storage).
- **Playwright (E2E):** Fluxo completo de sorteio → reload da página comprovando imutabilidade → edição de nota pessoal → exportação de backup JSON.
- **Deploy:** Build estático/edge na **Vercel** (zero variáveis de ambiente sensíveis necessárias).
