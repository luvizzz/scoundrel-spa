import { useEffect, useState } from 'react'
import { buildDeck } from './domain/card'
import { cardToString } from './domain/card'
import './App.css'

function App() {
  const [deckSize, setDeckSize] = useState(0)
  const [room, setRoom] = useState<string[]>([])

  useEffect(() => {
    const deck = buildDeck()
    setDeckSize(deck.length)
    // Simular primeira sala: 4 primeiras cartas
    const firstFour = deck.slice(0,4).map(cardToString)
    setRoom(firstFour)
  }, [])

  return (
    <div style={{fontFamily:'system-ui', padding:24, maxWidth:900, margin:'0 auto'}}>
      <h1>🃏 Scoundrel SPA</h1>
      <p>Deck oficial: {deckSize} cartas</p>
      <h2>Sala atual</h2>
      <div style={{display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:12}}>
        {room.map((c,i)=>(
          <div key={i} style={{border:'2px solid #333', borderRadius:12, padding:24, textAlign:'center', fontSize:24}}>{c}</div>
        ))}
      </div>
      <p style={{marginTop:24, color:'#666'}}>Domínio integrado. Próximo passo: estado de jogo completo com HP, arma e combate.</p>
    </div>
  )
}

export default App
