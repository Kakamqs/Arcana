# IDEIA.MD — Visão do Produto, Auditoria Estratégica e Regras de Negócio (Local-First)

> **Projeto:** ARCANA — Oráculo da Lua  
> **Arquitetura:** 100% Frontend / Local-First (Sem Login, Sem Backend, Sem Banco Remoto)  
> **Proposta Central:** Cartomancia digital determinística (sem IA generativa), instantânea, privada por padrão e com estética minimalista em preto e azul.

---

## 1. Auditoria Estratégica (Por que Local-First?)

Remover backend, autenticação e banco de dados remoto elimina o maior ponto de atrito em aplicativos de cartomancia:
- **Zero fricção de entrada:** O usuário abre o app e faz a tiragem em segundos, sem tela de login, senha ou confirmação de e-mail.
- **Privacidade absoluta:** Perguntas pessoais e anotações do diário nunca saem do dispositivo do usuário (zero coleta de dados, zero risco de vazamento, conformidade LGPD natural).
- **Custo operacional zero e funcionamento offline:** Roda como aplicação web estática / PWA instalável com resposta imediata.
- **Diferencial mantido (Sem IA Generativa):** Motor 100% determinístico baseado em biblioteca editorial local em JSON/TypeScript.

### Pontos de Atenção Mapeados
1. **Persistência por Dispositivo:** Como o histórico fica no `localStorage` do navegador, limpar dados do navegador apaga o histórico. **Mitigação:** Oferecer botão de **Exportar / Importar Backup (JSON)** na tela de Perfil.
2. **Personalização sem Login:** O usuário pode informar apenas o **nome** (opcional) para personalizar saudações e leituras, salvo localmente.
3. **Gargalo Editorial:** Estruturar o MVP com 1 baralho completo (Tarot — 78 cartas) em arquivos JSON versionados, expandindo depois para Baralho Cigano (36 cartas) e Oráculos autorais.
4. **Contraste Preto + Azul:** Garantir leitura confortável seguindo WCAG 2.1 AA/AAA (detalhado em `ux.md` e `ihc.md`).

---

## 2. Visão Geral e Objetivos do Produto

### 2.1 Propósito
Oferecer um espaço digital silencioso, elegante e confiável para consultas de Tarot, Baralho Cigano (Lenormand) e Oráculos autorais, unindo simbologia tradicional à clareza de um produto moderno, sem anúncios invasivos e sem necessidade de conta.

### 2.2 Público-Alvo e Personas

| Persona | Perfil | Necessidade Principal (JTBD) | Dor Atual |
| :--- | :--- | :--- | :--- |
| **Marina (Iniciante Curiosa)** | 24 anos, usa o celular antes de dormir. | Tirar a Carta do Dia rápido, sem criar conta. | Apps que exigem cadastro antes de mostrar qualquer coisa. |
| **Lucas (Praticante)** | 31 anos, faz tiragens temáticas e anota reflexões. | Consultar significados confiáveis e guardar histórico no aparelho. | Textos genéricos de IA e sorteios que mudam ao recarregar a página. |
| **Camila (Estética & Privacidade)** | 28 anos, valoriza design limpo e modo escuro. | Fazer perguntas pessoais sem que fiquem salvas em servidores de terceiros. | Interfaces poluídas e preocupação com privacidade. |

---

## 3. Sistemas Oraculares Suportados

1. **Tarot (78 Cartas):** 22 Arcanos Maiores + 56 Arcanos Menores. Suporta cartas invertidas (opcional).
2. **Baralho Cigano / Lenormand (36 Cartas):** Sem cartas invertidas; foco em combinações entre cartas adjacentes.
3. **Oráculos Autorais (Modular):** Baralhos temáticos diretos, sem invertidas.

---

## 4. Funcionalidades Principais

1. **Boas-vindas Leves (Sem Login):** Campo opcional para o usuário digitar seu nome (pode pular) e já ir para a Home.
2. **Carta do Dia:** 1 carta por dia civil (baseada na data local do dispositivo).
3. **Tiragens Estruturadas (Spreads):**
   - *1 Carta (Conselho Rápido)*
   - *3 Cartas (Passado, Presente, Futuro ou Situação, Obstáculo, Conselho)*
   - *5 Cartas (Cruz Simples / Decisão)*
   - *7 Cartas (Espelho Relacional)*
   - *10 Cartas (Cruz Celta)*
4. **Biblioteca de Baralhos e Cartas:** Enciclopédia navegável com busca por nome/palavra-chave e filtros.
5. **Histórico e Diário Local:** Linha do tempo das consultas salvas no dispositivo, com campo de anotações pessoais editável.
6. **Favoritos:** Leituras e cartas marcadas para acesso rápido.
7. **Perfil Local:** Editar nome, escolher baralho padrão, ativar/desativar cartas invertidas, **Exportar/Importar dados (JSON)** e **Limpar todos os dados**.

---

## 5. Regras de Negócio Essenciais

- **RN-01 (Imutabilidade):** Uma vez sorteada e salva no `localStorage`, a consulta recebe um ID único (UUID) e suas cartas/posições/orientações nunca mudam ao recarregar a página.
- **RN-02 (Sem Repetição):** Dentro de uma mesma consulta, nenhuma carta pode ser sorteada duas vezes.
- **RN-03 (Carta do Dia):** Limitada a 1 sorteio por data local (`YYYY-MM-DD`). Acessos no mesmo dia exibem a carta já registrada.
- **RN-04 (Cartas Invertidas):** Apenas baralhos com `supportsReversed = true` podem gerar cartas invertidas, e somente se o usuário habilitar (probabilidade padrão: 30%).
- **RN-05 (Fidelidade Editorial):** O motor só combina textos cadastrados na biblioteca local (`src/data/`). Nunca usa IA generativa.
- **RN-06 (Disclaimer Ético):** Exibir de forma discreta no rodapé e na tela de resultado: *"As leituras têm caráter simbólico e reflexivo. Não substituem orientação médica, psicológica, jurídica ou financeira."*

---

## 6. Roadmap de Desenvolvimento (6 Fases Enxutas)

| Fase | Entrega | Critério de Aceite |
| :--- | :--- | :--- |
| **1** | Design System & Identidade Visual | Tokens preto/azul, fontes *Cinzel* e *Inter*, componentes base `shadcn/ui` com contraste WCAG AA. |
| **2** | Navegação & Telas | 8 rotas responsivas (Bottom Tab Bar mobile + layout desktop) e boas-vindas sem login. |
| **3** | Catálogo Editorial (JSON/TS) | Baralho de Tarot (78 cartas), tiragens e interpretações estruturadas e validadas com Zod. |
| **4** | Motor de Sorteio & Interpretação | Fisher-Yates com `crypto.getRandomValues`, motor determinístico sem IA e testes unitários (Vitest). |
| **5** | Persistência Local (Histórico/Favoritos/Perfil) | `LocalStorageRepository` com imutabilidade, Carta do Dia, notas pessoais e Exportar/Importar JSON. |
| **6** | Polimento, Acessibilidade & Deploy | Testes E2E (Playwright), auditoria Lighthouse (A11y/Performance ≥ 90), PWA básico e deploy na Vercel. |
