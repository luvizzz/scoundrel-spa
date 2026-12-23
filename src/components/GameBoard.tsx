import { useEffect, useState, useRef } from 'react'
import { equipWeapon, usePotion, fightMonster, isDead } from '../domain/combat'
import type { Card, Player } from '../domain/types'
import { Deck } from '../domain/deck'
import { RoomManager } from '../domain/room'
import { formatCard, t, Lang } from '../i18n'

export function GameBoard() {
  const deckRef = useRef<Deck | null>(null)
  const roomMgrRef = useRef<RoomManager | null>(null)

  const [lang, setLang] = useState<Lang>('en')
  const [room, setRoom] = useState<Card[]>([])
  const [selected, setSelected] = useState<number[]>([])
  const [player, setPlayer] = useState<Player>({ hp: 20, maxHp: 20, potionsUsedThisRoom: false })
  const [avoidStreak, setAvoidStreak] = useState(0)
  const [log, setLog] = useState<string[]>([])
  const [gameOver, setGameOver] = useState(false)

  useEffect(() => {
    const saved = localStorage.getItem('scoundrel-lang') as Lang | null
    if (saved === 'en' || saved === 'pt') setLang(saved)
  }, [])

  useEffect(() => {
    localStorage.setItem('scoundrel-lang', lang)
  }, [lang])

  useEffect(() => {
    const deck = new Deck()
    const roomMgr = new RoomManager(deck)
    deckRef.current = deck
    roomMgrRef.current = roomMgr
    const firstRoom = roomMgr.openRoom()
    setRoom(firstRoom.cards)
  }, [])



  const toggleSelect = (i:number) => {
    if (isDead(player) || gameOver) return
    const maxSelect = room.length >= 4 ? 3 : room.length
    if (selected.includes(i)) {
      setSelected(selected.filter(x=>x!==i))
    } else if (selected.length < maxSelect) {
      setSelected([...selected, i])
    }
  }

  const fight = () => {
    const maxSelect = room.length >= 4 ? 3 : room.length
    if (selected.length !== maxSelect || selected.length === 0) { setLog(l=>[...l, t('selectPrompt', lang)]); return }
    if (isDead(player)) { setGameOver(true); return }
    let currentPlayer = { ...player }
    const actions: string[] = []
    const roomCards = [...room]
    const cardsToResolve: Card[] = []
    let died = false
    for (const idx of selected) {
      if (died) break
      const c = roomCards[idx]
      cardsToResolve.push(c)
      if (c.type === 'weapon') {
        currentPlayer = equipWeapon(currentPlayer, c)
        actions.push(`${t('equip', lang)} ${formatCard(c, lang)}`)
      } else if (c.type === 'potion') {
        const beforeHp = currentPlayer.hp
        currentPlayer = usePotion(currentPlayer, c)
        if (currentPlayer.hp > beforeHp) {
          actions.push(`${t('potionUsed', lang)} ${formatCard(c, lang)} +${c.value} HP`)
        } else {
          actions.push(`${t('potionIgnored', lang)} ${formatCard(c, lang)}`)
        }
        if (isDead(currentPlayer)) died = true
      } else if (c.type === 'monster') {
        const res = fightMonster(currentPlayer, c, true)
        currentPlayer = res.player
        const tmpl = t(`combat.${res.kind}`, lang)
        const monsterStr = formatCard(res.monster, lang)
        const weaponStr = res.weapon ? formatCard(res.weapon, lang) : ''
        const msg = tmpl
          .replace('{monster}', monsterStr)
          .replace('{weapon}', weaponStr)
          .replace('{damage}', String(res.damageTaken))
          .replace('{maxKill}', String(res.maxKill ?? ''))
        actions.push(msg)
        if (isDead(currentPlayer)) died = true
      }
    }
    setPlayer(currentPlayer)
    setLog(l=>[...l, ...actions])

    if (died || isDead(currentPlayer)) {
      setGameOver(true)
      setSelected([])
      return
    }

    const roomMgr = roomMgrRef.current
    if (roomMgr) {
      // resolve room to set carry over
      const roomObj = { cards: roomCards }
      roomMgr.resolveRoom(roomObj, cardsToResolve)
      // advance to next room
      const nextRoom = roomMgr.openRoom()
      setRoom(nextRoom.cards)
      if (nextRoom.cards.length === 0) setGameOver(true)
    }
    setSelected([])
    setPlayer(p => ({ ...p, potionsUsedThisRoom: false }))
    setAvoidStreak(0)
  }

  const avoid = () => {
    if (avoidStreak >= 1) { setLog(l=>[...l, t('logAvoidStreak', lang)]); return }
    const roomMgr = roomMgrRef.current
    const deck = deckRef.current
    if (!roomMgr || !deck) return
    // move current room cards to bottom of deck
    roomMgr.avoidRoom({ cards: room }, deck)
    // draw new room without carry over
    const newRoom = roomMgr.openRoom()
    setRoom(newRoom.cards)
    if (newRoom.cards.length === 0) setGameOver(true)
    setSelected([])
    setPlayer(p => ({ ...p, potionsUsedThisRoom: false }))
    setAvoidStreak(1)
    setLog(l=>[...l, t('logAvoid', lang)])
  }

  if (gameOver) {
    return <div style={{padding:24}}><h1>{t('gameOverTitle', lang)}</h1><p>{t('gameOverMsg', lang)}</p></div>
  }

  return (
    <div style={{fontFamily:'system-ui', padding:24, maxWidth:1000, margin:'0 auto'}}>
      <header style={{display:'flex', justifyContent:'space-between', marginBottom:24, flexWrap:'wrap', gap:12}}>
        <div style={{display:'flex', alignItems:'center', gap:12}}>
          <h1 style={{margin:0}}>{t('title', lang)}</h1>
          <button onClick={()=>setLang(lang==='en'?'pt':'en')} style={{fontSize:14, padding:'4px 8px', borderRadius:8, border:'1px solid #555', background:'#222', color:'#fff', cursor:'pointer'}}>
            {lang==='en' ? '🇬🇧 EN' : '🇧🇷 PT'}
          </button>
        </div>
        <div style={{display:'flex', gap:16, fontWeight:700, flexWrap:'wrap'}}>
          <span>{t('hp', lang)} {player.hp}/{player.maxHp}</span>
          <span>{t('weapon', lang)} {player.weapon ? formatCard(player.weapon, lang) : '—'}</span>
          <span>{t('limit', lang)} {player.weaponMaxKillValue ?? '—'}</span>
        </div>
      </header>

      <div style={{display:'grid', gridTemplateColumns:'repeat(2,1fr)', gap:12}}>
        {room.map((c,i)=> {
          const selIndex = selected.indexOf(i)
          const sel = selIndex !== -1
          return (
            <div key={c.id+ i} onClick={()=>toggleSelect(i)} style={{position:'relative', border:`3px solid ${sel?'#7aa2ff':'#333'}`, borderRadius:12, padding:24, textAlign:'center', fontSize:28, cursor:'pointer', background:sel?'#1a2333':'#11151c'}}>
              {sel && <div style={{position:'absolute', top:8, left:8, background:'#7aa2ff', color:'#000', fontWeight:900, fontSize:12, padding:'2px 6px', borderRadius:8}}>{selIndex+1}</div>}
              {formatCard(c, lang)}
              <div style={{fontSize:12, opacity:0.7}}>{t(`cardType.${c.type}`, lang)}</div>
            </div>
          )
        })}
      </div>

      <div style={{marginTop:24, display:'flex', gap:12, flexWrap:'wrap'}}>
        <button onClick={avoid} disabled={avoidStreak>=1 || room.length===0 || isDead(player)}>{t('avoidButton', lang)}</button>
        <button onClick={fight} disabled={(() => { const maxSelect = room.length >=4 ?3:room.length; return selected.length!==maxSelect || selected.length===0 || isDead(player) })()}>{t('faceButton', lang)} ({selected.length}/{room.length >=4 ?3:room.length})</button>
      </div>

      <div style={{marginTop:16, fontSize:14, color:'#aaa', maxHeight:120, overflow:'auto'}}>
        {log.slice(-10).map((l,i)=><div key={i}>• {l}</div>)}
      </div>
    </div>
  )
}
