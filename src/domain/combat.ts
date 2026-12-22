import type { Card, Player } from './types';
import { isMonster, isWeapon, isPotion } from './card';

export interface CombatResult {
  success: boolean;
  damageTaken: number;
  message: string;
  player: Player;
}

/**
 * Regras de combate Scoundrel:
 * - Arma obrigatória para enfrentar monstros? Na regra base, pode socar.
 * - Regra arma gasta: após matar monstro, arma só pode ser usada contra monstros <= valor do último morto.
 * - Max 1 poção/turno (sala), HP teto 20.
 */
export function equipWeapon(player: Player, weapon: Card): Player {
  if (!isWeapon(weapon)) throw new Error('Card is not a weapon');
  // Equipando nova arma descarta arma anterior e seu histórico
  return {
    ...player,
    weapon,
    weaponMaxKillValue: undefined,
    potionsUsedThisRoom: false,
  };
}

export function usePotion(player: Player, potion: Card): Player {
  if (!isPotion(potion)) throw new Error('Card is not a potion');
  if (player.potionsUsedThisRoom) {
    // max 1 poção por sala
    return player;
  }
  const heal = potion.value;
  const newHp = Math.min(player.maxHp, player.hp + heal);
  return {
    ...player,
    hp: newHp,
    potionsUsedThisRoom: true,
  };
}

export function fightMonster(player: Player, monster: Card, useWeapon: boolean = true): CombatResult {
  if (!isMonster(monster)) throw new Error('Card is not a monster');

  if (!useWeapon || !player.weapon) {
    // soco desarmado
    const damage = monster.value;
    const newHp = player.hp - damage;
    return {
      success: false,
      damageTaken: damage,
      message: `Socou ${monster.id} e tomou ${damage} de dano`,
      player: { ...player, hp: newHp },
    };
  }

  const weapon = player.weapon;
  // regra arma gasta: só pode usar se monstro <= último valor morto (ou sem histórico)
  const maxKill = player.weaponMaxKillValue;
  if (maxKill !== undefined && monster.value > maxKill) {
    // arma muito fraca, não pode usar
    const damage = monster.value - weapon.value;
    const dmgTaken = Math.max(0, damage);
    const newHp = player.hp - dmgTaken;
    return {
      success: false,
      damageTaken: dmgTaken,
      message: `Arma ${weapon.id} não pode enfrentar monstro ${monster.id} > ${maxKill}. Tomou ${dmgTaken}`,
      player: { ...player, hp: newHp },
    };
  }

  const netDamage = Math.max(0, monster.value - weapon.value);
  const newHp = player.hp - netDamage;
  const newMaxKill = monster.value;

  // Atualiza limite da arma
  const updatedPlayer: Player = {
    ...player,
    hp: newHp,
    weaponMaxKillValue: newMaxKill,
  };

  const success = netDamage === 0;
  return {
    success,
    damageTaken: netDamage,
    message: `Usou ${weapon.id} contra ${monster.id}, dano ${netDamage}`,
    player: updatedPlayer,
  };
}

/**
 * Verifica se jogador morreu.
 */
export function isDead(player: Player): boolean {
  return player.hp <= 0;
}
