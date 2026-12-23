import { useEffect, useState } from 'react'
import { buildDeck, cardToString } from '../domain/card'
import { equipWeapon, usePotion, fightMonster } from '../domain/combat'
import type { Card, Player } from '../domain/types'

export function GameBoard() {
  const [deck, setDeck] = useState<Card[]>([])
  const [deckPos, setDeckPos] = useState(0)
  const [room, setRoom] = useState<Card[]>([])
  const [selected, setSelected] = useState<number[]>([])
  const [player, setPlayer] = useState<Player>({ hp: 20, maxHp: 20, potionsUsedThisRoom: false })
  const [avoidStreak, setAvoidStreak] = useState(0)
  const [log, setLog] = useState<string[]>([])

  useEffect(() => {
    const d = buildDeck()
    setDeck(d)
    setDeckPos(0)
    setRoom(d.slice(0,4))
  }, [])

  const drawRoomFromDeck = (deckArr: Card[], pos: number, carry?: Card | null) => {
    const newRoom: Card[] = []
    if (carry) newRoom.push(carry)
    const need = 4 - newRoom.length
    const drawn = deckArr.slice(pos, pos + need)
    newRoom.push(...drawn)
    while (newRoom.length < 4) newRoom.push({ id:'empty', suit:'spades', rank:0, type:'monster', value:0 } as any)
    return { room: newRoom, newPos: pos + drawn.length }
  }

  const advanceAfterFace = (carry: Card | null) => {
    setDeck((prevDeck) => {
      const pos = deckPos
      const { room: newRoom, newPos } = drawRoomFromDeck(prevDeck, pos + 4, carry)
      setRoom(newRoom)
      setDeckPos(newPos)
      return prevDeck
    })
    setSelected([])
    setPlayer(p => ({ ...p, potionsUsedThisRoom: false }))
    setAvoidStreak(0)
  }

  const advanceAfterAvoid = () => {
    setDeck((prevDeck) => {
      const pos = deckPos
      const roomCards = prevDeck.slice(pos, pos + 4)
      const remaining = prevDeck.slice(pos + 4)
      const newDeck = [...prevDeck.slice(0, pos), ...remaining, ...roomCards]
      const { room: newRoom, newPos } = drawRoomFromDeck(newDeck, pos, null)
      setRoom(newRoom)
      setDeckPos(newPos)
      return newDeck
    })
    setSelected([])
    setPlayer(p => ({ ...p, potionsUsedThisRoom: false }))
    // keep avoidStreak = 1 to block next avoid
  }

  const toggleSelect = (i:number) => {
    if (selected.includes(i)) {
      setSelected(selected.filter(x=>x!==i))
    } else if (selected.length < 3) {
      setSelected([...selected, i])
    }
  }

  const fight = () => {
    if (selected.length !== 3) { setLog(l=>[...l,'Selecione 3 cartas']); return }
    let currentPlayer = { ...player }
    const actions: string[] = []
    for (const idx of selected) {
      const c = room[idx]
      if (c.type === 'weapon') {
        currentPlayer = equipWeapon(currentPlayer, c)
        actions.push(`Equipou ${cardToString(c)}`)
      } else if (c.type === 'potion') {
        const beforeHp = currentPlayer.hp
        currentPlayer = usePotion(currentPlayer, c)
        if (currentPlayer.hp > beforeHp) {
          actions.push(`Usou poção ${cardToString(c)} +${c.value} HP`)
        } else {
          actions.push(`Poção ${cardToString(c)} ignorada (1/turno)`)
        }
      } else if (c.type === 'monster') {
        const res = fightMonster(currentPlayer, c, true)
        currentPlayer = res.player
        actions.push(res.message)
      }
    }
    setPlayer(currentPlayer)
    setLog(l=>[...l, ...actions])
    const nextCarry = room.find((_,i)=>!selected.includes(i)) || null
    advanceAfterFace(nextCarry)
  }

  const avoid = () => {
    if (avoidStreak>=1) { setLog(l=>[...l,'Não pode evitar duas vezes seguidas']); return }
    setAvoidStreak(1)
    advanceAfterAvoid()
  }

  return (
    <div style={{fontFamily:'system-ui', padding:24, maxWidth:1000, margin:'0 auto'}}>
      <header style={{display:'flex', justifyContent:'space-between', marginBottom:24, flexWrap:'wrap', gap:12}}>
        <h1 style={{margin:0}}>🃏 Scoundrel</h1>
        <div style={{display:'flex', gap:16, fontWeight:700, flexWrap:'wrap'}}>
          <span>HP {player.hp}/{player.maxHp}</span>
          <span>Arma {player.weapon ? cardToString(player.weapon) : '—'}</span>
          <span>Limite {player.weaponMaxKillValue ?? '—'}</span>
        </div>
      </header>

      <div style={{display:'grid', gridTemplateColumns:'repeat(2,1fr)', gap:12}}>
        {room.map((c,i)=> {
          const selIndex = selected.indexOf(i)
          const sel = selIndex !== -1
          if (c.rank === 0) return null
          return (
            <div key={i} onClick={()=>toggleSelect(i)} style={{position:'relative', border:`3px solid ${sel?'#7aa2ff':'#333'}`, borderRadius:12, padding:24, textAlign:'center', fontSize:28, cursor:'pointer', background:sel?'#1a2333':'#11151c'}}>
              {sel && <div style={{position:'absolute', top:8, left:8, background:'#7aa2ff', color:'#000', fontWeight:900, fontSize:12, padding:'2px 6px', borderRadius:8}}>{selIndex+1}</div>}
              {cardToString(c)}
              <div style={{fontSize:12, opacity:0.7}}>{c.type}</div>
            </div>
          )
        })}
      </div>

      <div style={{marginTop:24, display:'flex', gap:12, flexWrap:'wrap'}}>
        <button onClick={avoid} disabled={avoidStreak>=1}>Evitar sala</button>
        <button onClick={fight} disabled={selected.length!==3}>Enfrentar ({selected.length}/3)</button>
      </div>

      <div style={{marginTop:16, fontSize:14, color:'#aaa', maxHeight:120, overflow:'auto'}}>
        {log.slice(-10).map((l,i)=><div key={i}>• {l}</div>)}
      </div>
    </div>
  )
}
