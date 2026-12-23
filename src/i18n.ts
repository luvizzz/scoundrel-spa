export type Lang = 'en' | 'pt';

export const translations = {
  en: {
    title: '🃏 Scoundrel',
    hp: 'HP',
    weapon: 'Weapon',
    limit: 'Limit',
    avoidButton: 'Avoid room',
    faceButton: 'Face',
    selectPrompt: 'Select cards to face',
    gameOverTitle: '🃏 Scoundrel',
    gameOverMsg: 'Game finished. Deck exhausted.',
    logAvoid: 'Room avoided',
    logAvoidStreak: "Can't avoid twice in a row",
    equip: 'Equipped',
    potionUsed: 'Used potion',
    potionIgnored: 'Potion ignored (1/turn)',
    cardType: {
      monster: 'monster',
      weapon: 'weapon',
      potion: 'potion',
    },
    combat: {
      unarmed: 'Punched {monster} and took {damage} damage',
      weaponTooWeak: 'Weapon {weapon} cannot face monster {monster} > {maxKill}. Took {damage}',
      fight: 'Used {weapon} against {monster}, damage {damage}',
    },
  },
  pt: {
    title: '🃏 Scoundrel',
    hp: 'HP',
    weapon: 'Arma',
    limit: 'Limite',
    avoidButton: 'Evitar sala',
    faceButton: 'Enfrentar',
    selectPrompt: 'Selecione as cartas para enfrentar',
    gameOverTitle: '🃏 Scoundrel',
    gameOverMsg: 'Jogo finalizado. Deck esgotado.',
    logAvoid: 'Sala evitada',
    logAvoidStreak: 'Não pode evitar duas vezes seguidas',
    equip: 'Equipou',
    potionUsed: 'Usou poção',
    potionIgnored: 'Poção ignorada (1/turno)',
    cardType: {
      monster: 'monstro',
      weapon: 'arma',
      potion: 'poção',
    },
    combat: {
      unarmed: 'Socou {monster} e tomou {damage} de dano',
      weaponTooWeak: 'Arma {weapon} não pode enfrentar monstro {monster} > {maxKill}. Tomou {damage}',
      fight: 'Usou {weapon} contra {monster}, dano {damage}',
    },
  },
};

export const suitNames = {
  en: {
    clubs: 'clubs',
    spades: 'spades',
    diamonds: 'diamonds',
    hearts: 'hearts',
  },
  pt: {
    clubs: 'paus',
    spades: 'espadas',
    diamonds: 'ouros',
    hearts: 'copas',
  },
};

const rankNames: Record<number, string> = {
  11: 'J', 12: 'Q', 13: 'K', 14: 'A',
};

export function formatCard(card: { rank: number; suit: keyof typeof suitNames.en }, lang: Lang): string {
  const rankStr = rankNames[card.rank] ?? card.rank.toString();
  const suitName = suitNames[lang][card.suit];
  // Keep symbol for visual consistency, append translated name
  const suitSym = { clubs: '♣', spades: '♠', diamonds: '♦', hearts: '♥' }[card.suit];
  return `${rankStr}${suitSym} ${suitName}`;
}

export function t(keyPath: string, lang: Lang): string {
  const parts = keyPath.split('.');
  let cur: any = translations[lang];
  for (const p of parts) {
    cur = cur?.[p];
  }
  return cur ?? keyPath;
}
