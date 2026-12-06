# UX.MD — Experiência do Usuário, Design System e Arquitetura de Telas

> **Direção Visual Aprovada:** Identidade **ARCANA** (símbolo geométrico carta + lua crescente, tipografia *Cinzel*) aliada à interface editorial minimalista em **Preto Obsidiana + Azul Cobalto/Safira** com linhas finas e constelações discretas.

---

## 1. Auditoria de UX (Fricções e Soluções)

1. **Entrada Sem Atrito (Sem Login):** Ao abrir pela primeira vez, nada de formulários de cadastro. Apenas um banner/modal leve e pulável: *"Como prefere ser chamado(a)?"* (1 campo de nome + botão *"Continuar"* / *"Pular"*).
2. **Ritual vs. Velocidade:** Ritual breve e tátil (~1,5s) com opção explícita de **"Sortear automaticamente"** para quem quer agilidade.
3. **Ansiedade de Tela em Branco na Pergunta:** Pergunta opcional com *chips* clicáveis de sugestão (*"O que preciso observar hoje?"*, *"Qual energia cerca este relacionamento?"*, *"Qual o próximo passo profissional?"*).
4. **Revelação Progressiva em Tiragens Grandes (5 a 10 cartas):** Mostrar o mapa visual da tiragem no topo e abrir o texto interpretativo de uma carta por vez (`← Anterior` / `Próxima →`) + aba de `Síntese`.
5. **Contraste no Tema Preto e Azul:** Separar azuis profundos (bordas/botões) de azuis luminosos e off-white frio (textos) para leitura longa sem cansaço visual.

---

## 2. Design System — ARCANA (Preto & Azul)

### 2.1 Paleta de Cores (Tokens Semânticos)

| Token | Hex | Uso Recomendado | Contraste sobre `#090B10` |
| :--- | :--- | :--- | :--- |
| `--bg-base` | `#090B10` | Fundo principal (Preto Obsidiana) | — |
| `--bg-surface` | `#111520` | Cards, modais, barras de navegação | — |
| `--bg-elevated` | `#181E2E` | Hover de cards, inputs ativos | — |
| `--border-subtle` | `#1E293B` | Divisórias finas e contornos passivos | — |
| `--border-accent` | `#2563EB` | Borda de carta selecionada / foco | — |
| `--accent-primary` | `#3B82F6` | Botões primários, ícones ativos | ~5.4:1 (AA) |
| `--accent-soft` | `#60A5FA` | Links, badges, texto azul legível | ~8.2:1 (AAA) |
| `--accent-glow` | `#93C5FD` | Detalhes estelares, foco de teclado | ~11.8:1 (AAA) |
| `--text-primary` | `#F1F5F9` | Títulos e texto principal de leitura | ~17.5:1 (AAA) |
| `--text-secondary` | `#94A3B8` | Subtítulos, metadados, datas | ~7.1:1 (AAA) |
| `--status-reversed` | `#818CF8` | Badge discreto de "Carta Invertida" | ~6.5:1 (AA) |

### 2.2 Tipografia
- **Display / Marca / Nome das Cartas:** `Cinzel` (`400`, `500`, `600`) com `letter-spacing: 0.06em`.
- **Interface & Leitura Longa:** `Inter` (`400`, `500`, `600`), corpo em `16px`, `line-height: 1.65`, largura máxima `65ch`.

### 2.3 Geometria e Superfícies
- **Cartas:** Proporção `2:3`, cantos `rounded-xl` (`12px`), moldura interna fina (`1px solid rgba(96, 165, 250, 0.25)`).
- **Iconografia:** Estilo *line-art* fino (`stroke-width: 1.5px`).

---

## 3. Navegação (Mobile-First)

### Bottom Tab Bar (Mobile — 5 pontos)
1. **Início** — Home + Carta do Dia
2. **Baralhos** — Enciclopédia e estudo de cartas
3. **Consultar** *(Botão central circular elevado com estrela azul)* — Nova Consulta
4. **Histórico** — Consultas salvas e Favoritos
5. **Perfil** — Nome, preferências e Backup JSON

### Desktop
- Sidebar esquerda minimalista (`240px`) ou header superior limpo com os mesmos destinos + atalho direto para **Favoritos**.

---

## 4. Detalhamento das 8 Telas

1. **Home (`/`):** Saudação personalizada (ex.: *"Boa noite, Kauã"* se informou nome) + fase da lua atual + Card Hero da **Carta do Dia** + 3 tiragens rápidas + atalho para última leitura.
2. **Tiragens (`/tiragens`):** Catálogo filtrado por intenção com miniatura do layout de posições e quantidade de cartas.
3. **Baralhos (`/baralhos` e `/baralhos/[slug]`):** Lista de baralhos + enciclopédia com busca instantânea por nome/palavra-chave.
4. **Nova Consulta (`/consulta/nova`):** Fluxo em 3 passos (Intenção/Tema/Pergunta opcional → Ritual de embaralhamento e carrossel horizontal de escolha → Transição para resultado).
5. **Resultado (`/resultado/[id]`):** Palco da tiragem com miniaturas + painel focado por carta (`Anterior`/`Próxima`) + combinações encontradas + síntese final + diário de anotações pessoais + disclaimer ético.
6. **Histórico (`/historico`):** Timeline local com busca e filtros por baralho/tema + *Empty State* acolhedor.
7. **Favoritos (`/favoritos`):** Abas de **Leituras Salvas** e **Cartas Favoritas**.
8. **Perfil (`/perfil`):** Editar nome, baralho padrão, toggle de cartas invertidas, aviso transparente de armazenamento local, **Exportar Backup (JSON)**, **Importar Backup (JSON)** e **Limpar dados locais**.

---

## 5. Micro-Interações (Framer Motion) e Tom de Voz
- **Flip 3D:** `rotateY: 0 → 180` (`550ms`, `cubic-bezier(0.22, 1, 0.36, 1)`).
- **Respeito a `prefers-reduced-motion`:** Troca 3D por fade suave.
- **Tom de Voz:** Sereno, claro, simbólico sem ser piegas ou determinista.
