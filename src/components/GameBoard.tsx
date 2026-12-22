import { useEffect, useState } from 'react'
import { buildDeck, cardToString } from '../domain/card'
import type { Card } from '../domain/types'

export function GameBoard() {
  const [deck, setDeck] = useState<Card[]>([])
  const [room, setRoom] = useState<Card[]>([])
  const [hp, setHp] = useState(20)
  const [weapon, setWeapon] = useState<Card | null>(null)
  const [limit, setLimit] = useState<number | null>(null)

  useEffect(() => {
    const d = buildDeck()
    setDeck(d)
    setRoom(d.slice(0,4))
  }, [])

  return (
    <div style={{fontFamily:'system-ui', padding:24}}>
      <header style={{display:'flex', justifyContent:'space-between', marginBottom:24}}>
        <h1 style={{margin:0}}>🃏 Scoundrel</h1>
        <div style={{display:'flex', gap:16, fontWeight:700}}>
          <span>HP {hp}/20</span>
          <span>Arma {weapon ? cardToString(weapon) : '—'}</span>
          <span>Limite {limit ?? '—'}</span>
        </div>
      </header>

      <div style={{display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:12}}>
        {room.map((c,i)=>(
          <div key={i} style={{border:'2px solid #333', borderRadius:12, padding:24, textAlign:'center', fontSize:24}}>{cardToString(c)}</div>
        ))}
      </div>

      <div style={{marginTop:24, display:'flex', gap:12}}>
        <button>Evitar sala</button>
        <button>Enfrentar</button>
      </div>
    </div>
  )
}
