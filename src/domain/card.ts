import { Card, CardType, Suit } from './types';

const rankNames: Record<number, string> = {
  11: 'J', 12: 'Q', 13: 'K', 14: 'A'
};

function cardTypeFromSuit(suit: Suit, rank: number): CardType {
  if (suit === 'clubs' || suit === 'spades') return 'monster';
  if (suit === 'diamonds') return 'weapon';
  if (suit === 'hearts') return 'potion';
  throw new Error('Invalid suit');
}

/**
 * Cria uma carta do Scoundrel.
 * Regras da wiki: 43 cartas (variação). Implementação base usa 44 cartas padrão:
 * Monstros: ♣ ♠ 2-A (26)
 * Armas: ♦ 2-10 (9)
 * Poções: ♥ 2-10 (9)
 * Total 44. Ajuste para 43 removendo uma carta se necessário.
 */
export function createCard(suit: Suit, rank: number): Card {
  const type = cardTypeFromSuit(suit, rank);
  const id = `${suit}-${rank}`;
  return { id, suit, rank, type, value: rank };
}

export function cardToString(card: Card): string {
  const rankStr = rankNames[card.rank] ?? card.rank.toString();
  const suitSym = { clubs: '♣', spades: '♠', diamonds: '♦', hearts: '♥' }[card.suit];
  return `${rankStr}${suitSym}`;
}

/**
 * Gera o baralho completo do Scoundrel.
 * Por padrão retorna 44 cartas. Se precisar de 43, remova o Ás de Espadas.
 */
export function buildDeck(removeCardId?: string): Card[] {
  const suits: Suit[] = ['clubs', 'spades', 'diamonds', 'hearts'];
  const deck: Card[] = [];

  for (const suit of suits) {
    const maxRank = suit === 'clubs' || suit === 'spades' ? 14 : 10;
    for (let rank = 2; rank <= maxRank; rank++) {
      deck.push(createCard(suit, rank));
    }
  }

  // Embaralhar simples Fisher-Yates
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }

  if (removeCardId) {
    return deck.filter(c => c.id !== removeCardId);
  }
  return deck;
}

export function isMonster(card: Card): boolean {
  return card.type === 'monster';
}
export function isWeapon(card: Card): boolean {
  return card.type === 'weapon';
}
export function isPotion(card: Card): boolean {
  return card.type === 'potion';
}
