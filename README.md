# The Cursed Kingdom (O Reino Amaldiçoado)

## Visão Geral do Projeto

**The Cursed Kingdom** é um jogo de plataforma 2D de fantasia medieval sombria em pixel art 16-bit, inspirado em clássicos do gênero e executado diretamente no navegador.

- **Título:** The Cursed Kingdom (*O Reino Amaldiçoado*)
- **Gênero:** Plataforma 2D / Ação / Fantasia Medieval
- **Descrição:** Um reino outrora pacífico caiu sob a maldição da bruxa **Malvória**, que despertou os mortos e corrompeu florestas, cemitérios e corredores do castelo. O jogador controla um cavaleiro medieval armado com espada e escudo que precisa superar armadilhas, derrotar criaturas amaldiçoadas e enfrentar Malvória na batalha final.
- **Principais características de gameplay:**
  - 3 fases jogáveis com biomas e camadas de parallax próprias (*A Floresta Esquecida*, *O Cemitério Amaldiçoado* e *O Castelo da Bruxa*).
  - Movimentação responsiva com caminhada, corrida, pulo variável, *coyote time* e *jump buffer*.
  - Combate corpo a corpo com arco de corte da espada, *hitstop*, knockback, números de dano flutuantes e invulnerabilidade temporária.
  - 3 tipos de inimigos comuns e 1 chefe final com múltiplos padrões de ataque e barra de vida dedicada.
  - Sistema persistente de salvamento em `localStorage`, seleção de fases, tela de conclusão de fase e reinício apenas da fase atual em caso de derrota.
  - Efeitos sonoros e trilhas temáticas geradas via Web Audio API, com opção de silenciar.
  - Suporte a teclado e controles de toque para dispositivos móveis.

---

## Tecnologias Utilizadas

Com base nas dependências e na implementação real do projeto (`package.json`):

- **[Phaser 3](https://phaser.io/)** (`^3.88.2`) — motor de jogos 2D, física Arcade, gerenciamento de cenas, animações e câmera.
- **[TypeScript](https://www.typescriptlang.org/)** (`^5.7.3`) — tipagem estática em modo `strict`.
- **[Vite](https://vite.dev/)** (`^6.2.0`) — servidor de desenvolvimento e empacotamento de produção.
- **HTML5 & CSS3** — estrutura da aplicação, layout responsivo e interface dos controles de toque.
- **Canvas 2D API** — geração procedural de spritesheets, tilesets, cenários e camadas de parallax em pixel art.
- **Web Audio API** — síntese procedural de efeitos sonoros e trilhas musicais temáticas.
- **Web Storage API (`localStorage`)** — persistência de progresso da campanha, recordes e preferência de áudio.
- **Google Fonts** (`Cinzel`, `Press Start 2P`, `VT323`) — tipografia retrô e medieval carregada em `index.html`.

---

## Funcionalidades Implementadas

### Movimentação e Combate do Jogador
- Guerreiro medieval com animações de `idle`, `walk`, `run`, `jump`, `fall`, `attack`, `hurt` e `death`.
- Física ajustada com *coyote time* (`115 ms`), *jump buffer* (`125 ms`) e corte de altura ao soltar o botão de pulo.
- Ataque com espada usando *hitbox* sincronizada ao arco visual (`slash_fx`), breve congelamento de impacto (*hitstop*), faíscas e recuo (*knockback*) em inimigos.
- Invulnerabilidade temporária (`1150 ms`) com efeito de piscar após receber dano.

### Inimigos e Comportamentos
- **Esqueleto Guerreiro (`SkeletonWarrior`):** patrulha plataformas respeitando limites configurados, persegue o jogador quando próximo e desfere golpes de espada enferrujada.
- **Esqueleto Arqueiro (`SkeletonArcher`):** mantém posição, mira na direção do jogador e dispara flechas com tempo de recarga e animação de tensão do arco.
- **Bruxa Sombria (`DarkWitch`):** flutua acima do chão com aura roxa de partículas, varia sua distância de forma imprevisível e lança orbes mágicos direcionados.

### Batalha Final (Chefe)
- **Malvória, a Bruxa Amaldiçoada (`BossWitch`):** encontrada na sala do trono da Fase 3, com arena selada por barreira mágica, diálogo introdutório, barra de vida na HUD e 3 fases escalonadas com:
  1. Leque de orbes amaldiçoados direcionados.
  2. Teleporte entre lados da arena com retaliação mágica.
  3. Chuva arcana com feixes verticais de aviso.
  4. Invocação de Esqueletos Guerreiros de reforço (limitados a até 2 ativos simultaneamente).

### Progressão de Fases e Objetos Interativos
- **Fase 1 — A Floresta Esquecida:** vãos, plataforma móvel, espinhos, moedas escondidas, caixas/barris destrutíveis, Esqueletos Guerreiros e checkpoint.
- **Fase 2 — O Cemitério Amaldiçoado:** Esqueletos Guerreiros, Esqueletos Arqueiros, introdução à Bruxa Sombria, plataformas que desmoronam e reaparecem, espinhos e checkpoint.
- **Fase 3 — O Castelo da Bruxa:** corredores góticos, armadilhas mágicas periódicas (feixes rúnicos), múltiplos inimigos, checkpoint antes da arena e confronto final contra Malvória.
- **Colecionáveis e Checkpoints:** moedas (`+50 pts`), poções de vida (`+35 vida`, `+75 pts`), caixas e barris destrutíveis que liberam moedas ou poções, e braseiros de checkpoint que salvam o ponto de retorno dentro da fase e curam parte da vida caso ela esteja baixa.

### Sistema de Vida e Vidas
- O jogador possui barra de **Vida (`100/100`)** e **3 vidas** (exibidas como corações na HUD).
- Ao perder toda a vida restando vidas extras, o jogador retorna ao último checkpoint ativado (ou ao início da fase) com `100%` de vida.
- Ao perder todas as vidas, a tela de **Fim de Jogo** exibe o nome da fase atual e permite escolher entre **Tentar novamente** (reinicia apenas aquela fase do início, com `100%` de vida, resetando inimigos, colecionáveis, armadilhas e eventos, preservando a progressão salva) ou **Menu Principal**.
- **Restauração de vida entre fases:** ao iniciar qualquer fase — por *Novo Jogo*, *Continuar*, *Selecionar Fase*, *Próxima Fase* ou reinício após derrota/pausa — a vida é sempre restaurada para `100%`, com estados de dano/invulnerabilidade limpos e barra de vida atualizada imediatamente.

### Sistema de Salvamento e Seleção de Fases
- Menu principal com **Novo Jogo**, **Continuar**, **Selecionar Fase**, **Instruções** e **Créditos**, além do botão de áudio e badge de recorde / campanha concluída.
- **Novo Jogo:** reinicia a progressão da campanha para a Fase 1, atualiza o salvamento e preserva o recorde geral (`highScore`).
- **Continuar:** retoma diretamente da última fase salva/desbloqueada com `100%` de vida.
- **Selecionar Fase:** lista as 3 fases com indicação visual clara de status (**CONCLUÍDA**, **DESBLOQUEADA** ou **BLOQUEADA**). Fases bloqueadas permanecem inacessíveis.
- **Conclusão de Fase (`LevelCompleteScene`):** exibida ao completar as Fases 1 e 2, marcando a fase como concluída, desbloqueando a próxima, salvando automaticamente e exibindo as estatísticas.
- **Vitória (`VictoryScene`):** exibida após derrotar Malvória na Fase 3, salvando a conclusão final da campanha e desbloqueando o acesso livre às 3 fases.

---

## Estrutura do Projeto

```text
THE CURSED KINGDOM/
├── index.html                        # Ponto de entrada HTML, fontes e botões touch
├── package.json                      # Dependências e scripts npm
├── tsconfig.json                     # Configuração do TypeScript (strict)
├── vite.config.ts                    # Configuração do Vite (base './', porta 5173)
├── README.md                         # Documentação do projeto
└── src/
    ├── main.ts                       # Inicialização do Phaser.Game e registro de cenas
    ├── styles/
    │   └── main.css                  # Estilos responsivos e overlay dos controles mobile
    ├── config/
    │   └── constants.ts              # Dimensões, física, pontuações, cores e textos PT-BR
    ├── types/
    │   └── game.ts                   # Tipos de fases, inimigos, HUD e transições de cena
    ├── storage/
    │   └── SaveManager.ts            # Salvamento em LocalStorage, validação e factory de run
    ├── audio/
    │   └── SoundManager.ts           # Sintetizador Web Audio API (SFX, trilhas e mute)
    ├── graphics/
    │   ├── PixelArt.ts               # Helpers de rasterização pixel art em Canvas
    │   ├── SpriteGenerator.ts        # Spritesheets dos personagens, itens e projéteis
    │   ├── TileGenerator.ts          # Tilesets, plataformas, props e fundos parallax
    │   └── AssetManager.ts           # Registro de texturas e animações no Phaser
    ├── entities/
    │   ├── Player.ts                 # Física, controles, combate e animações do guerreiro
    │   ├── Objects.ts                # Plataformas móveis/caindo, armadilhas e destrutíveis
    │   └── enemies/
    │       ├── BaseEnemy.ts          # Classe base (HP, dano, barra mini, morte)
    │       ├── SkeletonWarrior.ts    # IA de patrulha, perseguição e ataque corpo a corpo
    │       ├── SkeletonArcher.ts     # IA de disparo de flechas com recarga
    │       ├── DarkWitch.ts          # IA flutuante e conjuração de orbes roxos
    │       └── BossWitch.ts          # Chefe final Malvória com múltiplos padrões
    ├── levels/
    │   ├── index.ts                  # Exportação ordenada das fases
    │   ├── level1Forest.ts           # Fase 1 — A Floresta Esquecida
    │   ├── level2Graveyard.ts        # Fase 2 — O Cemitério Amaldiçoado
    │   └── level3Castle.ts           # Fase 3 — O Castelo da Bruxa
    ├── ui/
    │   ├── HUD.ts                    # Barra de vida, vidas, moedas, pontos, chefe e toasts
    │   ├── TouchControls.ts          # Controles de toque para dispositivos móveis
    │   └── DialogueOverlay.ts        # Caixa de diálogo em Português com avanço manual/auto
    └── scenes/
        ├── BootScene.ts              # Tela de carregamento e build procedural dos assets
        ├── MenuScene.ts              # Menu principal e modais (Fases, Instruções, Créditos)
        ├── GameScene.ts              # Loop principal, colisões, combate, áudio e eventos
        ├── PauseScene.ts             # Overlay de pausa (Continuar, Reiniciar Fase, Som, Menu)
        ├── LevelCompleteScene.ts     # Tela de conclusão de fase e desbloqueio da próxima
        ├── GameOverScene.ts          # Tela de derrota com reinício da fase atual
        └── VictoryScene.ts           # Tela final de vitória após derrotar Malvória
```

---

## Instalação e Execução

Certifique-se de ter **Node.js** e **npm** instalados.

1. **Clonar o repositório** (caso esteja usando Git):
   ```bash
   git clone <url-do-repositorio>
   cd "THE CURSED KINGDOM"
   ```
   Se já estiver com os arquivos localmente, basta abrir a pasta `THE CURSED KINGDOM` no terminal.

2. **Instalar as dependências:**
   ```bash
   npm install
   ```

3. **Executar o servidor de desenvolvimento:**
   ```bash
   npm run dev
   ```
   Acesse o endereço exibido no terminal (configurado para `http://localhost:5173`).

4. **Gerar a build de produção** (inclui verificação de tipos TypeScript):
   ```bash
   npm run build
   ```

5. **Pré-visualizar a build de produção:**
   ```bash
   npm run preview
   ```

---

## Controles

### Teclado (Desktop)
| Ação | Tecla(s) |
| --- | --- |
| Mover para a esquerda | `A` ou `←` |
| Mover para a direita | `D` ou `→` |
| Correr | `Shift` |
| Pular | `W`, `↑` ou `Espaço` |
| Atacar com espada | `J` ou `X` |
| Avançar diálogo | `Enter` ou `Espaço` (ou clique na caixa) |
| Pausar / Retomar | `ESC` |

### Toque (Dispositivos Móveis)
Os botões na tela são exibidos automaticamente em dispositivos com suporte a toque durante o gameplay:
- **`◀` / `▶`**: mover para a esquerda / direita.
- **`CORRER`**: manter pressionado para correr.
- **`⚔`**: atacar com a espada.
- **`▲`**: pular.
- **`PAUSAR` / `SOM`** na HUD superior direita.

---

## Sistema de Salvamento (`localStorage`)

O progresso do jogador é gerenciado por [SaveManager.ts](src/storage/SaveManager.ts) usando a chave exata:

- **Chave principal de salvamento:** `the_cursed_kingdom_save_v1`
- **Chave de preferência de áudio:** `tck_muted` (`"1"` para silenciado, `"0"` para ativo)
- **Chave legada migrada automaticamente (se existir):** `tck_highscore`

### Dados salvos em `the_cursed_kingdom_save_v1`
```json
{
  "version": 1,
  "highestUnlockedLevel": 1,
  "lastLevelIndex": 1,
  "completedLevels": [0],
  "campaignCompleted": false,
  "hasStartedCampaign": true,
  "highScore": 1250,
  "lastScore": 1250,
  "totalCoins": 18,
  "totalEnemiesDefeated": 5,
  "bestScoresByLevel": {
    "0": 1250
  },
  "updatedAt": "2026-12-20T23:00:00.000Z"
}
```

### Segurança e integridade
- Toda leitura e escrita é protegida com `try/catch` para evitar falhas caso o `localStorage` esteja indisponível ou bloqueado.
- Dados ausentes, inválidos ou corrompidos passam por sanitização (`sanitize()`), restaurando valores padrão seguros e garantindo consistência (ex.: `lastLevelIndex <= highestUnlockedLevel` e fases seguintes desbloqueadas quando a anterior consta em `completedLevels`).
- O salvamento ocorre automaticamente ao concluir cada fase, ao derrotar o chefe final, ao iniciar um novo jogo e ao bater o recorde.

### Como resetar a campanha salva
- **Pelo jogo:** clique em **NOVO JOGO** no Menu Principal (reinicia a campanha para a Fase 1, mantendo apenas o recorde geral `highScore`).
- **Pelo navegador (reset total, incluindo recorde):** abra o DevTools (`F12`), vá em *Application → Local Storage* (ou *Console*) e execute:
  ```js
  localStorage.removeItem('the_cursed_kingdom_save_v1');
  localStorage.removeItem('tck_highscore');
  ```
  Depois recarregue a página.

---

## Notas de Desenvolvimento

- **Fonte única de verdade para início de fase:** a função `buildLevelRunData()` em `src/storage/SaveManager.ts` é utilizada por todos os fluxos (`MenuScene`, `GameScene`, `LevelCompleteScene`, `GameOverScene` e `VictoryScene`) para garantir que toda fase sempre comece com `100%` de vida (`PHYSICS.PLAYER_MAX_HP`), `3` vidas (`PHYSICS.PLAYER_START_LIVES`) e sem checkpoint residual.
- **Snapshot para reinício justo:** ao entrar em uma fase, `GameScene` guarda `levelStartSnapshot` com a pontuação, moedas, inimigos derrotados e tempo acumulados antes da fase. Se o jogador perder ou escolher *Reiniciar Fase*, esses valores são restaurados para evitar duplicação de pontos ou colecionáveis.
- **Adicionando novas fases:** crie um novo arquivo em `src/levels/` seguindo a interface `LevelDef` (`src/types/game.ts`) e adicione-o ao array `LEVELS` em `src/levels/index.ts`. O `SaveManager`, a tela de seleção de fases e o fluxo de desbloqueio adaptam-se automaticamente ao tamanho de `LEVELS`.
- **Assets 100% em código:** todos os gráficos e sons são gerados em tempo de execução por `SpriteGenerator`, `TileGenerator` e `SoundManager`, sem necessidade de arquivos externos de imagem ou áudio.

---

## Melhorias Futuras (Planejadas)

Os recursos abaixo **ainda não estão implementados**, estando planejados para futuras versões:

- Sistema de conquistas desbloqueáveis persistidas no salvamento.
- Múltiplos slots de salvamento (ex.: Slot 1, Slot 2, Slot 3).
- Novas fases intermediárias e variação de inimigos/armadilhas.
- Habilidades adicionais para o cavaleiro (ex.: esquiva/dash, defesa com escudo ou ataque carregado).
- Tela dedicada de configurações de volume (separando trilha musical e efeitos sonoros).
- Suporte a controle físico (Gamepad API).

---

## Licença

Nenhuma licença de código aberto foi definida ou configurada neste projeto até o momento (`package.json` está marcado como `"private": true`). Todos os direitos sobre o código e os assets originais permanecem reservados ao autor do repositório até que uma licença específica seja escolhida e adicionada.
