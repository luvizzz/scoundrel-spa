# Plano de Implementação – Scoundrel SPA

## Visão
SPA solo roguelike baseada nas regras oficiais da wiki (Book Jogos, página 23). Hosting em Cloudflare Pages, código aberto no GitHub, link público no Hub.

## Repositório
- GitHub: `luvizzz/scoundrel-spa` (público)
- Branch principal: `main`
- Deploy: Cloudflare Pages conectado ao repo → produção em `scoundrel-spa.pages.dev`

## Stack & Critérios
**Linguagem:** TypeScript (tipagem estrita, regras legíveis)
**Framework:** React 18 + Vite (SPA rápida, HMR, bundle pequeno)
**Estilo:** TailwindCSS (UI agradável sem CSS manual)
**Testes:** Vitest + Testing Library (lógica pura isolada)
**Estado:** Zustand ou useReducer (estado de jogo determinístico)
**Armazenamento:** localStorage para high scores / seed de run
**Sem backend:** regras 100% client-side → deploy estático ideal para Cloudflare Pages

Critérios de escolha:
- Legibilidade das regras > performance extrema
- Zero dependência servidor → custo zero e escala infinita
- Ecossistema TypeScript facilita modelar `Card`, `Weapon`, `Monster`, `Room`, `GameState`
- Vite + React padrão da comunidade → onboarding fácil

## Arquitetura do Sistema
```
src/
  domain/          # regras puras, sem UI
    deck.ts        # construção 43 cartas, embaralhamento
    card.ts        # tipos Monster/Weapon/Potion, valores
    room.ts        # criação sala 4 cartas, carry-over
    combat.ts      # dano, regra arma que gasta, limite poção
    game.ts        # loop, evitar sala, pontuação, fim de run
    types.ts       # tipos TypeScript
  app/             # estado React
    store.ts       # Zustand / reducer
  ui/              # componentes React
    GameBoard.tsx  # HP, arma, pilha de monstros
    RoomView.tsx   # 4 cartas clicáveis
    Controls.tsx   # Evitar / Enfrentar
    ScoreModal.tsx
  styles/
  main.tsx
```
Separação clara: `domain` testável isoladamente, sem DOM. UI apenas renderiza estado e despacha ações.

## Regras de Negócio – Mapeamento
- Setup: remover coringas, figuras vermelhas, ases vermelhos → 43 cartas
- Valores: Paus/Espadas = Monster (J11 Q12 K13 A14), Ouros = Weapon, Copas = Potion
- Sala: 4 cartas, 3 escolhidas, 1 carrega
- Arma obrigatória, descarte anterior com monstros
- Max 1 poção/turno, HP teto 20
- Regra arma gasta: após matar monstro, arma só serve contra ≤ último morto
- Evitar: não pode duas seguidas
- Pontuação: morte = vida - soma monstros restantes; vitória = vida restante

Tudo implementado em `domain/` com funções puras e testes.

## Mockup da Tela
Layout single page:
- Top bar: Logo Scoundrel | HP 20/20 | Arma: — | Score run
- Área central: 4 cartas em linha, grande, com backs visíveis antes de virar. Carta carregada da sala anterior aparece destacada "carry".
- Painel de arma: ilustração da arma atual + pilha de monstros mortos sobre ela com contador de limite.
- Ações: botões "Evitar sala" (desabilitado se última ação foi evitar) e "Enfrentar" → seleção de 3 cartas.
- Rodapé: botão Nova Run, Histórico, Regras (modal com texto da wiki).

Estética: dark theme, cards com suíte/valor, animações sutis de flip, tipografia monospace para HP.

## Deploy Cloudflare Pages
1. Conectar repo GitHub no dashboard Cloudflare → Pages → Create project
2. Build command: `npm run build`, Output: `dist`
3. Variáveis: nenhuma
4. Preview por PR, produção em main
5. Custom domain opcional: `scoundrel.luvizotto.dev`

## Hub
Adicionar serviço no Hub (porta 8888):
POST /api/services com name="Scoundrel", url="https://scoundrel-spa.pages.dev", icon="🃏", category="Jogos", description="Roguelike solo de cartas", open=true

## Entregáveis Próximos
- [ ] Scaffold Vite React TS + Tailwind
- [ ] Implementar domain + testes
- [ ] UI mockup funcional
- [ ] Deploy Pages + link Hub
- [ ] README com regras e como jogar

## Riscos
- Embaralhamento determinístico para replay/seed
- Regra da arma que gasta precisa de histórico por arma, não só valor atual
- Evitar duas salas seguidas → estado de última ação

## Referência Regras
Wiki BookStack: Book Jogos id 22, página 23 "Scoundrel — roguelike solo com baralho comum". Regras oficiais PDF: http://www.stfj.net/art/2011/Scoundrel.pdf
