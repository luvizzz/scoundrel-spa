import type { Card } from './types';
import { buildDeck } from './card';

export class Deck {
  private cards: Card[];
  private discard: Card[] = [];

  constructor(cards?: Card[]) {
    this.cards = cards ?? buildDeck();
  }

  draw(count: number): Card[] {
    const drawn: Card[] = [];
    for (let i = 0; i < count && this.cards.length > 0; i++) {
      drawn.push(this.cards.shift()!);
    }
    return drawn;
  }

  peek(): Card | undefined {
    return this.cards[0];
  }

  remaining(): number {
    return this.cards.length;
  }

  pushToBottom(cards: Card[]) {
    this.cards.push(...cards);
  }

  addToDiscard(cards: Card[]) {
    this.discard.push(...cards);
  }

  getDiscard(): Card[] {
    return [...this.discard];
  }

  getCards(): Card[] {
    return [...this.cards];
  }

  isEmpty(): boolean {
    return this.cards.length === 0;
  }

  /**
   * Embaralha o descarte de volta para o deck (não usado na regra padrão).
   */
  reshuffle() {
    this.cards.push(...this.discard);
    this.discard = [];
    for (let i = this.cards.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [this.cards[i], this.cards[j]] = [this.cards[j], this.cards[i]];
    }
  }
}
