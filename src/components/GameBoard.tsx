import { useEffect, useState } from 'react'
import { buildDeck, cardToString } from '../domain/card'
import type { Card } from '../domain/types'

export function GameBoard() {
  const [deck, setDeck] = useState<Card[]>([])
  const [room, setRoom] = useState<Card[]>([])
  const [selected, setSelected] = useState<number[]>([])
  const [hp, setHp] = useState(20)
  const [weapon, setWeapon] = useState<Card | null>(null)
  const [weaponLimit, setWeaponLimit] = useState<number | null>(null)
  const [potionsUsed, setPotionsUsed] = useState(false)
  const [avoidStreak, setAvoidStreak] = useState(0)
  const [log, setLog] = useState<string[]>([])

  useEffect(() => {
    const d = buildDeck()
    setDeck(d)
    setRoom(d.slice(0,4))
  }, [])

  const toggleSelect = (i:number) => {
    if (selected.includes(i)) {
      setSelected(selected.filter(x=>x!==i))
    } else if (selected.length < 3) {
      setSelected([...selected, i])
    }
  }

  const nextRoom = (carry?: Card) => {
    const start = deck.length
    const next = deck.slice(start, start+4)
    if (carry && next.length < 4) next.push(carry)
    setRoom(next.slice(0,4))
    setSelected([])
    setPotionsUsed(false)
    setAvoidStreak(0)
  }

  const fight = () => {
    if (selected.length !== 3) { setLog(l=>[...l,'Selecione 3 cartas']); return }
    const chosen = selected.map(i=>room[i])
    
    let currentWeapon = weapon
    let currentLimit = weaponLimit
    let currentHp = hp
    let potionsUsedLocal = potionsUsed
    const actions: string[] = []

    for (const c of chosen) {
      if (c.type === 'weapon') {
        currentWeapon = c
        currentLimit = c.value
        actions.push(`Equipou ${cardToString(c)}`)
      } else if (c.type === 'potion') {
        if (!potionsUsedLocal) {
          currentHp = Math.min(20, currentHp + c.value)
          potionsUsedLocal = true
          actions.push(`Usou poção ${cardToString(c)} +${c.value} HP`)
        } else {
          actions.push(`Poção ${cardToString(c)} ignorada (1/turno)`)
        }
      } else if (c.type === 'monster') {
        const canKill = currentWeapon && currentLimit !== null && c.value <= currentLimit
        if (canKill) {
          actions.push(`Matou ${cardToString(c)} com ${cardToString(currentWeapon)}`)
        } else {
          currentHp = Math.max(0, currentHp - c.value)
          actions.push(`Recebeu ${c.value} de dano de ${cardToString(c)}`)
        }
      }
    }

    setHp(currentHp)
    setWeapon(currentWeapon)
    setWeaponLimit(currentLimit)
    setPotionsUsed(potionsUsedLocal)
    setLog(l=>[...l, ...actions])
    
    const carry = room.find((_,i)=>!selected.includes(i))
    nextRoom(carry)
  }

  const avoid = () => {
    if (avoidStreak>=1) { setLog(l=>[...l,'Não pode evitar duas vezes seguidas']); return }
    setAvoidStreak(1)
    const carry = room.find((_,i)=>!selected.includes(i))
    nextRoom(carry)
  }

  return (
    <div style={{fontFamily:'system-ui', padding:24, maxWidth:1000, margin:'0 auto'}}>
      <header style={{display:'flex', justifyContent:'space-between', marginBottom:24, flexWrap:'wrap', gap:12}}>
        <h1 style={{margin:0}}>🃏 Scoundrel</h1>
        <div style={{display:'flex', gap:16, fontWeight:700, flexWrap:'wrap'}}>
          <span>HP {hp}/20</span>
          <span>Arma {weapon ? cardToString(weapon) : '—'}</span>
          <span>Limite {weaponLimit ?? '—'}</span>
        </div>
      </header>

      <div style={{display:'grid', gridTemplateColumns:'repeat(2,1fr)', gap:12}}>
        {room.map((c,i)=> {
          const selIndex = selected.indexOf(i)
          const sel = selIndex !== -1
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
// redeploy trigger
