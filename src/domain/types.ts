export type Suit = 'clubs' | 'spades' | 'diamonds' | 'hearts';

export type CardType = 'monster' | 'weapon' | 'potion';

export interface Card {
  id: string;
  suit: Suit;
  rank: number; // 2-14 (11 J, 12 Q, 13 K, 14 A)
  type: CardType;
  value: number; // same as rank for monster/weapon/potion
}

export interface Room {
  cards: Card[]; // always up to 4
  carryOver?: Card;
}

export interface Player {
  hp: number;
  maxHp: number;
  weapon?: Card; // equipped weapon
  weaponMaxKillValue?: number; // last monster defeated with this weapon, limits next use
  potionsUsedThisRoom: boolean;
}

export interface GameState {
  deck: Card[];
  discard: Card[];
  room: Room;
  player: Player;
  score: number;
  consecutiveAvoids: number;
  finished: boolean;
}
