import type { Card, Room } from './types';
import { Deck } from './deck';

export class RoomManager {
  private deck: Deck;
  private carryOver?: Card;

  constructor(deck: Deck) {
    this.deck = deck;
  }

  /**
   * Cria uma nova sala com 4 cartas.
   * Se houver carry-over da sala anterior, ele ocupa a primeira posição.
   */
  openRoom(): Room {
    const cards: Card[] = [];
    if (this.carryOver) {
      cards.push(this.carryOver);
      this.carryOver = undefined;
    }
    const needed = 4 - cards.length;
    const drawn = this.deck.draw(needed);
    cards.push(...drawn);
    return { cards };
  }

  /**
   * Processa a escolha do jogador: 3 cartas resolvidas, 1 carregada.
   * Regra carry-over: a carta não escolhida permanece para a próxima sala.
   */
  resolveRoom(room: Room, cardsToResolve: Card[]): { remaining: Card | undefined } {
    const roomSet = new Set(room.cards.map(c => c.id));
    const resolveSet = new Set(cardsToResolve.map(c => c.id));

    for (const c of room.cards) {
      if (!resolveSet.has(c.id)) {
        this.carryOver = c;
        break;
      }
    }

    // Se todas foram resolvidas (não deveria acontecer), limpa carry
    if (!this.carryOver && room.cards.length === 3) {
      // nada
    }

    return { remaining: this.carryOver };
  }

  /**
   * Evita a sala: devolve as 4 cartas para o fundo do deck.
   * Não pode evitar duas seguidas.
   */
  avoidRoom(room: Room, deck: Deck): void {
    deck.pushToBottom(room.cards);
    // carry-over é descartado ao evitar
    this.carryOver = undefined;
  }

  getCarryOver(): Card | undefined {
    return this.carryOver;
  }
}
