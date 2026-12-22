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
    // simple: take next 4 from deck
    const next = deck.slice(start, start+4)
    if (carry && next.length < 4) next.push(carry)
    setRoom(next.slice(0,4))
    setSelected([])
    setPotionsUsed(false)
  }

  const fight = () => {
    if (selected.length !== 3) { setLog(l=>[...l,'Selecione 3 cartas']); return }
    const chosen = selected.map(i=>room[i])
    const weapons = chosen.filter(c=>c.type==='weapon')
    const monsters = chosen.filter(c=>c.type==='monster')
    const potions = chosen.filter(c=>c.type==='potion')
    
    // weapon handling
    let newWeapon = weapon
    if (weapons.length>0) {
      const w = weapons[0]
      // discard previous weapon monsters? simplify
      newWeapon = w
      setWeaponLimit(w.value)
      setLog(l=>[...l,`Equipou ${cardToString(w)}`])
    }
    // potion
    if (potions.length>0 && !potionsUsed) {
      const heal = Math.min(20, hp + potions[0].value)
      setHp(heal)
      setPotionsUsed(true)
      setLog(l=>[...l,`Usou poção ${cardToString(potions[0])} +${potions[0].value} HP`])
    }
    // combat
    let damage = 0
    monsters.forEach(m=>{
      const canKill = weapon && weaponLimit !== null && m.value <= weaponLimit
      if (canKill) {
        setLog(l=>[...l,`Matou ${cardToString(m)} com ${cardToString(weapon!)}`])
      } else {
        damage += m.value
      }
    })
    setHp(h=>Math.max(0,h-damage))
    setLog(l=>[...l,`Recebeu ${damage} de dano`])
    setWeapon(newWeapon)
    // advance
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

      <div style={{display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:12}}>
        {room.map((c,i)=> {
          const sel = selected.includes(i)
          return (
            <div key={i} onClick={()=>toggleSelect(i)} style={{border:`3px solid ${sel?'#7aa2ff':'#333'}`, borderRadius:12, padding:24, textAlign:'center', fontSize:28, cursor:'pointer', background:sel?'#1a2333':'#11151c'}}>
              {cardToString(c)}
              <div style={{fontSize:12, opacity:0.7}}>{c.type}</div>
            </div>
          )
        })}
      </div>

      <div style={{marginTop:24, display:'flex', gap:12, flexWrap:'wrap'}}>
        <button onClick={avoid} disabled={avoidStreak>=1}>Evitar sala</button>
        <button onClick={fight} disabled={selected.length!==3}>Enfrentar</button>
      </div>

      <div style={{marginTop:16, fontSize:14, color:'#aaa', maxHeight:120, overflow:'auto'}}>
        {log.slice(-10).map((l,i)=><div key={i}>• {l}</div>)}
      </div>
    </div>
  )
}
