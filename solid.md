# SOLID.MD — Engenharia de Software, Princípios SOLID e Padrões (Local-First)

> Diretrizes de código limpo em **TypeScript** para o **ARCANA — Oráculo da Lua**. Mesmo rodando 100% no navegador, manter **SOLID** garante zero acoplamento ao `localStorage` — se no futuro você quiser adicionar backend/sync, basta trocar a implementação dos repositórios sem tocar nas telas nem nos motores.

---

## 1. S — Single Responsibility Principle (Responsabilidade Única)

Cada módulo tem um único motivo para mudar:
- `ShuffleService`: **Apenas** embaralha IDs e define orientação via `RandomNumberGenerator` injetado.
- `InterpretationService`: **Apenas** resolve textos determinísticos e combinações a partir do catálogo editorial.
- `ReadingService`: **Apenas** orquestra o fluxo de criação de leitura (valida → sorteia → interpreta → persiste).
- `DailyCardService`: **Apenas** gerencia a regra de 1 carta por data local (`YYYY-MM-DD`).

---

## 2. O — Open/Closed Principle (Aberto/Fechado)

Usar o padrão **Strategy** para isolar regras de Tarot, Baralho Cigano e Oráculos, evitando `if/else` espalhados pelo código:

```typescript
export interface DeckInterpretationStrategy {
  readonly systemType: 'tarot' | 'lenormand' | 'oracle';
  interpret(
    drawnCards: CardInterpretationInput[],
    theme: string,
    editorialData: EditorialContext
  ): InterpretationResult;
}
```
Adicionar um novo sistema (ex.: Runas) exige apenas criar e registrar uma nova Strategy, sem modificar o `InterpretationService`.

---

## 3. L — Liskov Substitution Principle (Substituição de Liskov)

- Todas as `DeckInterpretationStrategy` honram o mesmo contrato: sempre retornam textos para todas as cartas (com fallback seguro), `combinationNotes` como array (nunca `null`) e `synthesis` não-vazia.
- `WebCryptoRandomProvider` (produção no browser) e `SeededRandomProvider` (testes no Vitest) implementam `RandomNumberGenerator` retornando inteiros estritamente em `[min, maxExclusive)`.

---

## 4. I — Interface Segregation Principle (Segregação de Interfaces)

Interfaces pequenas orientadas ao caso de uso em `src/repositories/interfaces.ts`:

```typescript
export interface ReadingWriter {
  save(reading: Reading): void;
}

export interface ReadingReader {
  findById(id: string): Reading | null;
  findAll(): Reading[];
  findDailyByDate(dailyDate: string): Reading | null;
}

export interface ReadingNotesUpdater {
  updateNotes(id: string, notes: string): void;
}
```
Assim, o componente de edição de notas só enxerga `ReadingNotesUpdater` — estruturalmente impossível sobrescrever cartas sorteadas.

---

## 5. D — Dependency Inversion Principle (Inversão de Dependência)

Os serviços em `src/services/` **nunca acessam `window.localStorage` diretamente**. Eles recebem as interfaces de repositório no construtor:

```typescript
export class ReadingService {
  constructor(
    private readonly catalogRepo: CatalogReader,
    private readonly readingRepo: ReadingWriter,
    private readonly shuffleService: ShuffleService,
    private readonly interpretationService: InterpretationService
  ) {}
}
```
**Benefícios imediatos:**
1. Testes unitários no Vitest rodam em milissegundos usando `InMemoryReadingRepository` e `SeededRandomProvider`.
2. Se um dia quiser sincronizar em nuvem, basta criar `RemoteReadingRepository` implementando a mesma interface.

---

## 6. Checklist de Code Review

- [ ] Algum arquivo em `src/services/` ou `src/modules/` acessa `window.localStorage` ou `next/*` diretamente? *(Se sim, refatorar com DIP).*
- [ ] Existe `Math.random()` no sorteio? *(Proibido — usar `WebCryptoRandomProvider`).*
- [ ] Leituras do `localStorage` passam por validação Zod com fallback seguro?
- [ ] Contraste WCAG AA (4.5:1) e navegação por teclado respeitados na UI?
- [ ] Testes unitários no Vitest atualizados e passando?
