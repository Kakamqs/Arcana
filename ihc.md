# IHC.MD — Interação Humano-Computador, Heurísticas e Acessibilidade

> Fundamentos de **IHC** aplicados ao **ARCANA — Oráculo da Lua** (versão Local-First) para garantir ergonomia móvel, baixa carga cognitiva e conformidade **WCAG 2.1 AA/AAA**.

---

## 1. Avaliação Heurística de Nielsen (10 Heurísticas)

| # | Heurística | Risco no App | Solução Obrigatória |
| :--- | :--- | :--- | :--- |
| **1** | **Visibilidade do status do sistema** | Usuário não sabe quantas cartas faltam escolher ou se a leitura foi salva localmente. | Contador fixo (*"2 de 3 cartas escolhidas"*) e selo discreto *"Salvo neste dispositivo"*. |
| **2** | **Correspondência com o mundo real** | Jargões em inglês (`spread`, `upright`, `reversed`). | Termos naturais em PT-BR (*Tiragem*, *Normal*, *Invertida*, *Baralho Cigano*). |
| **3** | **Controle e liberdade** | Usuário quer voltar passo ou pular animação. | Botão `Voltar` antes da confirmação, *"Sortear automaticamente"* e edição livre de notas. |
| **4** | **Consistência e padrões** | Ícones místicos abstratos sem rótulo. | Ícone *line-art* sempre acompanhado de rótulo textual curto na navegação. |
| **5** | **Prevenção de erros** | Ativar invertidas no Baralho Cigano ou apagar histórico sem querer. | Desabilitar toggle de invertidas quando o baralho não suporta; modal de confirmação dupla para *"Limpar dados locais"*. |
| **6** | **Reconhecimento vs. memorização** | Esquecer o papel da carta ao ler o texto. | Manter rótulo da posição (*"Posição 3 • Conselho"*) e miniatura visíveis junto ao texto. |
| **7** | **Flexibilidade e eficiência** | Repetir sempre o mesmo baralho e tema. | Salvar preferências no Perfil local e oferecer atalho *"Repetir última configuração"*. |
| **8** | **Estética e design minimalista** | Poluição visual esotérica e fontes rebuscadas em texto longo. | Fundo `#090B10`, *Cinzel* só em títulos, *Inter* para leitura, foco visual único por bloco. |
| **9** | **Recuperação de erros** | `localStorage` cheio ou JSON de importação inválido. | Validação Zod na importação com mensagem clara (*"Arquivo de backup inválido. Seus dados atuais foram mantidos."*). |
| **10** | **Ajuda e documentação** | Dúvida sobre cartas invertidas ou como perguntar. | Popover contextual (`?`) explicando o conceito sem sair da tela. |

---

## 2. Princípios de Don Norman

- **Affordance:** Cartas viradas para baixo têm borda sutil iluminada, elevação no hover e cursor `pointer`.
- **Signifiers:** Carta ativa no resultado recebe borda azul `2px solid #3B82F6` + marcador inferior.
- **Mapeamento Natural:** Tiragem de 3 cartas (*Passado → Presente → Futuro*) segue fluxo esquerda-para-direita.
- **Restrições (Constraints):** Ao atingir o limite $N$ de cartas escolhidas, as demais ficam esmaecidas (`opacity: 0.35`, `pointer-events: none`).
- **Feedback Imediato:** Resposta visual em `< 100ms` + vibração tátil leve (`navigator.vibrate(15)`) quando suportada.

---

## 3. Leis Cognitivas e Motoras

- **Lei de Fitts (Mobile):** Nunca empilhar 78 cartas em leque apertado. Usar **carrossel horizontal com `scroll-snap`** onde cada carta tem tamanho mínimo `88px × 140px` (acima dos `44×44px` mínimos). Ações principais posicionadas na zona do polegar (terço inferior).
- **Lei de Hick:** Limitar a Home a 3 tiragens rápidas e a Nova Consulta a 4 temas claros.
- **Lei de Miller & Chunking:** Quebrar a interpretação em 4 blocos curtos: *Palavras-chave*, *Significado*, *Na posição* e *Conselho*.
- **Gestalt:** Agrupamento por proximidade (carta + rótulo da posição no mesmo card) e figura-fundo limpa.

---

## 4. Acessibilidade (WCAG 2.1 AA / Meta AAA)

- **Contraste Preto + Azul:**
  - `#F1F5F9` sobre `#090B10` = **17.5:1** (AAA)
  - `#94A3B8` sobre `#090B10` = **7.1:1** (AAA)
  - `#60A5FA` sobre `#090B10` = **8.2:1** (AAA)
  - Proibido texto azul escuro (`#1E3A8A`) ou cinza escuro (`#475569`) sobre fundo preto.
- **Semântica e ARIA:**
  - Cartas no sorteio são `<button>` com `aria-label` e `aria-pressed`.
  - Cartas reveladas anunciam posição, nome e orientação: `aria-label="Posição 2, Obstáculo: A Torre, carta invertida"`.
  - Contadores dinâmicos usam `aria-live="polite"`.
- **Teclado e Movimento Reduzido:**
  - `focus-visible:ring-2 focus-visible:ring-blue-400` em todos os elementos interativos.
  - Hook `useReducedMotion()` desliga rotações 3D quando o usuário prefere movimento reduzido.
- **Independência de Cor:** Carta invertida usa rotação `180°` + badge textual `Invertida`; carta selecionada usa borda mais espessa + ícone.

---

## 5. Testes de Usabilidade (Meta SUS ≥ 80)

Validar com 5 a 8 usuários antes do lançamento:
1. Abrir o app pela primeira vez e tirar a Carta do Dia em `< 20s` (sem login).
2. Fazer tiragem de 3 cartas sobre "Trabalho" em `< 60s`.
3. Identificar carta invertida e ler o conselho (100% de compreensão).
4. Recarregar a página e confirmar que a leitura permaneceu intacta no Histórico.
5. Exportar backup JSON na tela de Perfil sem erros.
