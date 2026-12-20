export const GAME_WIDTH = 960;
export const GAME_HEIGHT = 540;
export const TILE_SIZE = 32;

export const PHYSICS = {
  GRAVITY: 1250,
  PLAYER_WALK_SPEED: 235,
  PLAYER_RUN_SPEED: 315,
  PLAYER_JUMP_VELOCITY: -545,
  PLAYER_JUMP_CUT: 0.48,
  PLAYER_MAX_FALL: 760,
  COYOTE_TIME_MS: 115,
  JUMP_BUFFER_MS: 125,
  ATTACK_DURATION_MS: 260,
  ATTACK_COOLDOWN_MS: 310,
  ATTACK_ACTIVE_START_MS: 55,
  ATTACK_ACTIVE_END_MS: 190,
  INVULN_DURATION_MS: 1150,
  KNOCKBACK_X: 250,
  KNOCKBACK_Y: -270,
  PLAYER_MAX_HP: 100,
  PLAYER_START_LIVES: 3,
} as const;

export const SCORES = {
  COIN: 50,
  POTION: 75,
  CRATE: 25,
  SKELETON_WARRIOR: 150,
  SKELETON_ARCHER: 180,
  DARK_WITCH: 260,
  BOSS_WITCH: 1500,
  LEVEL_CLEAR: 500,
  CHECKPOINT: 100,
} as const;

export const COLORS = {
  GOLD: 0xf4c95d,
  GOLD_HEX: '#f4c95d',
  CREAM_HEX: '#f5ecd7',
  CRIMSON: 0xd64545,
  CRIMSON_HEX: '#e05555',
  PURPLE: 0x9b59d0,
  PURPLE_HEX: '#b374e8',
  EMERALD: 0x4ad68c,
  EMERALD_HEX: '#4ad68c',
  PANEL_BG: 0x120d21,
  PANEL_BORDER: 0x5c4b7d,
  DARK_BG: 0x090710,
} as const;

export const TEXT_PT = {
  TITLE: 'THE CURSED KINGDOM',
  SUBTITLE: 'O Reino Amaldiçoado',
  PLAY: 'JOGAR',
  INSTRUCTIONS: 'INSTRUÇÕES',
  CREDITS: 'CREDITOS',
  BACK: 'VOLTAR',
  CONTINUE: 'CONTINUAR',
  RESTART_LEVEL: 'REINICIAR FASE',
  RESTART_GAME: 'TENTAR NOVAMENTE',
  PLAY_AGAIN: 'JOGAR NOVAMENTE',
  MENU: 'MENU PRINCIPAL',
  PAUSE: 'PAUSADO',
  GAME_OVER: 'FIM DE JOGO',
  DEFEAT_MSG: 'A maldição consumiu o cavaleiro...',
  VICTORY: 'VITÓRIA!',
  VICTORY_MSG: 'A bruxa Malvória foi derrotada e a luz retornou ao reino!',
  CHECKPOINT: 'CHECKPOINT ALCANÇADO!',
  POTION_HEAL: '+35 VIDA',
  LEVEL_PREFIX: 'FASE',
  BOSS_NAME: 'MALVÓRIA, A BRUXA AMALDIÇOADA',
  AUDIO_ON: 'SOM: LIG',
  AUDIO_OFF: 'SOM: DES',
  CONTROLS_SHORT: 'A/D ou Setas: Mover | Shift: Correr | Espaço/W: Pular | J/X: Espada | ESC: Pausa',
  STORY_INTRO: [
    'Outrora pacífico, o reino caiu sob a maldição da bruxa Malvória.',
    'Os mortos despertaram nas florestas, cemitérios e corredores do castelo.',
    'Avance, cavaleiro, e liberte estas terras da escuridão!',
  ],
  BOSS_INTRO: [
    'Malvória: "Tolo mortal! Ousou invadir o meu castelo?"',
    'Cavaleiro: "Vim quebrar a sua maldição e libertar o meu povo!"',
  ],
} as const;
