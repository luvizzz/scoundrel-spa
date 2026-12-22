import type { GameState, Player, Room } from './types';
import { Deck } from './deck';
import { RoomManager } from './room';
import { equipWeapon, usePotion, fightMonster, isDead } from './combat';
import type { Card } from './types';
import { isMonster, isWeapon, isPotion } from './card';

export class Game {
  public state: GameState;

  constructor(initialDeck?: Card[]) {
    const deck = new Deck(initialDeck);
    const roomManager = new RoomManager(deck);
    const firstRoom = roomManager.openRoom();

    const player: Player = {
      hp: 20,
      maxHp: 20,
      potionsUsedThisRoom: false,
    };

    this.state = {
      deck: deck.getCards(),
      discard: [],
      room: firstRoom,
      player,
      score: 0,
      consecutiveAvoids: 0,
      finished: false,
    };
  }

  private resetPotionFlag() {
    this.state.player.potionsUsedThisRoom = false;
  }

  startNewRoom(): Room {
    // room manager não está exposto, simplifica: recria lógica básica
    // Para domínio puro, mantemos estado simples.
    // Esta implementação mínima assume room já gerenciado externamente.
    return this.state.room;
  }

  resolveCard(card: Card, useWeapon = true): void {
    if (this.state.finished) return;

    const player = this.state.player;

    if (isWeapon(card)) {
      this.state.player = equipWeapon(player, card);
    } else if (isPotion(card)) {
      this.state.player = usePotion(player, card);
    } else if (isMonster(card)) {
      const result = fightMonster(player, card, useWeapon);
      this.state.player = result.player;
      if (isDead(this.state.player)) {
        this.state.finished = true;
      }
    }

    // pontuação simples: +1 por monstro morto sem dano
    if (isMonster(card) && this.state.player.hp > player.hp) {
      // não
    }
  }

  /**
   * Evita a sala atual.
   * Regra: não pode evitar duas seguidas.
   */
  avoidCurrentRoom(): boolean {
    if (this.state.consecutiveAvoids >= 1) return false;
    // lógica simplificada
    this.state.consecutiveAvoids += 1;
    this.state.score -= 1; // penalidade
    return true;
  }

  finishRoom(): void {
    // reseta flag de poção para próxima sala
    this.state.player.potionsUsedThisRoom = false;
    this.state.consecutiveAvoids = 0;
  }

  getScore(): number {
    // Pontuação base: HP restante + armas equipadas - mortes?
    const hpScore = this.state.player.hp * 10;
    const weaponBonus = this.state.player.weapon ? 20 : 0;
    return this.state.score + hpScore + weaponBonus;
  }

  isGameOver(): boolean {
    return this.state.finished || this.state.deck.length === 0;
  }
}
