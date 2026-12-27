'use client'
import { Bell, Check, Copy, Crown, Lock, MessageSquare, Send, Swords, Trophy, UserMinus, UserPlus, Users, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { copyText } from '@/lib/chaos/clipboard'
import type { FriendItem, PlayerProfile } from '@/lib/chaos/storage'
import { cn } from '@/lib/utils'
import { UserAvatar } from './user-avatar'
import { ProfileTab } from './profile-tab'

interface IncomingReq { fromId: string; fromName: string; fromAvatar: string; fromCustomAvatar?: string; rating: number }

export function FriendsTab({ profile, onUpdate, onInvite }: { profile: PlayerProfile; onUpdate: (patch: Partial<PlayerProfile>) => void; onInvite: (friend: FriendItem) => void }) {
  const [code, setCode] = useState('')
  const [statusMsg, setStatusMsg] = useState('')
  const [copied, setCopied] = useState(false)
  const [incoming, setIncoming] = useState<IncomingReq[]>([])
  const [unreadFrom, setUnreadFrom] = useState<string[]>([])
  const [privacy, setPrivacy] = useState<'everyone' | 'friends' | 'nobody'>('everyone')
  const [selectedFriend, setSelectedFriend] = useState<FriendItem | null>(null)
  const [viewingProfile, setViewingProfile] = useState<PlayerProfile | null>(null)
  const [loadingProfile, setLoadingProfile] = useState(false)
  const [chatFriend, setChatFriend] = useState<FriendItem | null>(null)
  const [dmList, setDmList] = useState<{ id: string; from: string; text: string; at: number }[]>([])
  const [dmInput, setDmInput] = useState('')
  const profileRef = useRef(profile); profileRef.current = profile

  useEffect(() => {
    if (!selectedFriend) {
      setViewingProfile(null)
      return
    }
    let alive = true
    setLoadingProfile(true)
    fetch(`/api/profile?id=${encodeURIComponent(selectedFriend.id)}`, { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => {
        if (!alive) return
        const prof = d.profile || d
        if (prof && prof.playerId) {
          setViewingProfile(prof)
        } else {
          setViewingProfile(null)
        }
      })
      .catch(() => {})
      .finally(() => {
        if (alive) setLoadingProfile(false)
      })
    return () => { alive = false }
  }, [selectedFriend])

  useEffect(() => {
    if (!profile.friends || profile.friends.length === 0) return
    let alive = true
    async function updateFriendsProfiles() {
      const cur = profileRef.current.friends
      let changed = false
      const updated = await Promise.all(
        cur.map(async (f) => {
          if (!alive) return f
          try {
            const res = await fetch(`/api/profile?id=${encodeURIComponent(f.id)}`, { cache: 'no-store' })
            if (!res.ok) return f
            const d = await res.json()
            const prof = d.profile || d
            if (prof && prof.playerId) {
              const name = prof.name || f.name
              const avatar = prof.avatar || f.avatar
              const customAvatar = prof.customAvatar !== undefined ? prof.customAvatar : f.customAvatar
              const rating = typeof prof.trophies === 'number' ? prof.trophies : f.rating
              if (name !== f.name || avatar !== f.avatar || customAvatar !== f.customAvatar || rating !== f.rating) {
                changed = true
                return { ...f, name, avatar, customAvatar, rating }
              }
            }
          } catch {}
          return f
        })
      )
      if (changed && alive) {
        onUpdate({ friends: updated })
      }
    }
    updateFriendsProfiles()
    return () => { alive = false }
  }, [profile.friends.map(f => f.id).join(',')])

  useEffect(() => {
    let alive = true
    async function syncSocial() {
      try {
        const res = await fetch(`/api/social?id=${encodeURIComponent(profile.playerId)}&t=${Date.now()}`, { cache: 'no-store' })
        if (!res.ok || !alive) return
        const { box } = await res.json()
        if (!box) return
        setIncoming(box.incoming || [])
        setUnreadFrom(box.unreadFrom || [])
        if (box.privacy) setPrivacy(box.privacy)
        const removed = new Set<string>(box.removedIds || [])
        const current = profileRef.current.friends
        let changed = false
        const merged = current.filter((f) => { if (removed.has(f.id)) { changed = true; return false } return true })
        for (const af of box.acceptedFriends || []) if (!merged.some((m) => m.id === af.id)) { merged.unshift(af); changed = true }
        if (changed) { onUpdate({ friends: merged }); fetch('/api/social', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'ack_accepted', me: profileRef.current }) }).catch(() => {}) }
      } catch {}
    }
    syncSocial()
    const t = setInterval(syncSocial, 4000)
    return () => { alive = false; clearInterval(t) }
  }, [profile.playerId])

  useEffect(() => {
    if (!chatFriend) return
    let alive = true
    async function loadDm() {
      try {
        const res = await fetch(`/api/social?id=${encodeURIComponent(profile.playerId)}&peer=${encodeURIComponent(chatFriend!.id)}`, { cache: 'no-store' })
        if (!res.ok || !alive) return
        const d = await res.json()
        setDmList(d.msgs || [])
        setUnreadFrom((prev) => prev.filter((x) => x !== chatFriend!.id))
      } catch {}
    }
    loadDm()
    const t = setInterval(loadDm, 2500)
    return () => { alive = false; clearInterval(t) }
  }, [chatFriend, profile.playerId])

  async function sendFriendRequest(e: React.FormEvent) {
    e.preventDefault()
    const cleanId = code.trim().toUpperCase()
    if (!cleanId || cleanId === profile.playerId) return
    setStatusMsg('')
    const profRes = await fetch(`/api/profile?id=${encodeURIComponent(cleanId)}`, { cache: 'no-store' }).catch(() => null)
    const profData = profRes?.ok ? await profRes.json() : null
    const profObj = profData?.profile || profData
    if (!profObj?.playerId) { setStatusMsg('Игрок с таким ID не найден в Арене'); return }
    const reqRes = await fetch('/api/social', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'request', me: profile, targetId: cleanId }) })
    const reqData = await reqRes.json()
    if (!reqRes.ok) { setStatusMsg(reqData.error || 'Не удалось отправить заявку'); return }
    setCode('')
    setStatusMsg(`Заявка отправлена игроку ${profObj.name || cleanId}!`)
  }

  async function respondRequest(fromId: string, accept: boolean) {
    const res = await fetch('/api/social', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: accept ? 'accept' : 'decline', me: profileRef.current, targetId: fromId }) })
    if (res.ok) {
      const data = await res.json()
      const box = data.box || {}
      setIncoming(box.incoming || [])
      if (accept) {
        const added = (box.acceptedFriends || []).find((f: FriendItem) => f.id === fromId) || incoming.find((i) => i.fromId === fromId)
        const curFriends = profileRef.current.friends
        if (added && !curFriends.some((f) => f.id === fromId)) {
          const newFriend: FriendItem = {
            id: fromId,
            name: added.fromName || added.name || 'Друг',
            avatar: added.fromAvatar || added.avatar || '🤴',
            customAvatar: added.fromCustomAvatar || added.customAvatar,
            rating: added.rating || 800
          }
          onUpdate({ friends: [newFriend, ...curFriends] })
          setStatusMsg(`Вы с ${newFriend.name} теперь друзья!`)
        }
      }
    }
  }

  async function removeFriend(friendId: string) {
    onUpdate({ friends: profile.friends.filter((f) => f.id !== friendId) })
    await fetch('/api/social', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'remove', me: profile, targetId: friendId }) }).catch(() => {})
  }

  async function updatePrivacy(next: 'everyone' | 'friends' | 'nobody') {
    setPrivacy(next)
    await fetch('/api/social', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'privacy', me: profile, privacy: next }) }).catch(() => {})
  }

  async function sendDm(e: React.FormEvent) {
    e.preventDefault()
    if (!chatFriend || !dmInput.trim()) return
    const text = dmInput.trim()
    setDmInput('')
    const res = await fetch('/api/social', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'dm', me: profile, targetId: chatFriend.id, text }) })
    const data = await res.json()
    if (res.ok) setDmList(data.msgs || [])
    else setStatusMsg(data.error || 'Не удалось отправить сообщение')
  }

  const getArena = (r: number) => (r >= 2000 ? 'Легендарная Арена' : r >= 1400 ? 'Королевская Арена' : r >= 800 ? 'Костяная Яма' : 'Учебный Лагерь')

  const fallbackProfile: PlayerProfile = selectedFriend ? {
    playerId: selectedFriend.id,
    name: selectedFriend.name,
    joinedAt: '',
    avatar: selectedFriend.avatar,
    customAvatar: selectedFriend.customAvatar,
    trophies: selectedFriend.rating,
    ratings: { bullet: selectedFriend.rating, blitz: selectedFriend.rating, rapid: selectedFriend.rating, chaos: selectedFriend.rating },
    wins: 0,
    losses: 0,
    streak: 0,
    friends: [],
    history: [],
  } : {
    playerId: '',
    name: '',
    joinedAt: '',
    avatar: '🤴',
    trophies: 0,
    ratings: { bullet: 800, blitz: 800, rapid: 800, chaos: 800 },
    wins: 0,
    losses: 0,
    streak: 0,
    friends: [],
    history: [],
  }

  return (
    <section className="space-y-3.5">
      <article className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-border bg-card/90 p-3">
        <span className="flex items-center gap-2.5"><Users className="size-5 text-primary" /><span><strong className="block font-display text-sm">Твой ID: {profile.playerId}</strong><small className="text-[11px] text-muted-foreground">Поделись ID для заявок и ЛС</small></span></span>
        <Button size="sm" variant="outline" className="border-2" onClick={() => { copyText(profile.playerId).then((ok) => { setCopied(ok); setTimeout(() => setCopied(false), 1500) }) }}>{copied ? <Check className="size-4 text-emerald-400" /> : <Copy className="size-4" />}{copied ? 'Скопировано' : 'Копировать'}</Button>
      </article>

      <article className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border bg-card/85 p-3 text-xs">
        <span className="flex items-center gap-1.5 font-display text-muted-foreground"><Lock className="size-4 text-amber-400" />Приватность:</span>
        <div className="flex gap-1 rounded-xl bg-popover p-1">
          {([{ id: 'everyone', label: 'Все' }, { id: 'friends', label: 'Только друзья' }, { id: 'nobody', label: 'Никто' }] as const).map((opt) => (
            <button key={opt.id} type="button" onClick={() => updatePrivacy(opt.id)} className={cn('rounded-lg px-2.5 py-1 font-display text-[11px] transition', privacy === opt.id ? 'bg-primary text-primary-foreground' : 'text-muted-foreground')}>{opt.label}</button>
          ))}
        </div>
      </article>

      {incoming.length > 0 && (
        <article className="space-y-2 rounded-2xl border-2 border-amber-400/60 bg-amber-500/10 p-3">
          <strong className="flex items-center gap-1.5 font-display text-xs text-amber-300"><Bell className="size-4 animate-bounce" />Входящие заявки ({incoming.length})</strong>
          {incoming.map((req) => (
            <div key={req.fromId} className="flex items-center justify-between gap-2 rounded-xl border border-border bg-card p-2.5">
              <span className="flex min-w-0 items-center gap-2.5"><UserAvatar avatar={req.fromAvatar} customAvatar={req.fromCustomAvatar} size="sm" /><span className="min-w-0"><strong className="block truncate font-display text-sm">{req.fromName}</strong><small className="font-mono text-[11px] text-muted-foreground">{req.fromId} · 🏆 {req.rating}</small></span></span>
              <span className="flex gap-1.5"><Button size="sm" className="bg-emerald-500 font-display text-xs text-slate-950" onClick={() => respondRequest(req.fromId, true)}>Принять</Button><Button size="sm" variant="outline" className="text-xs" onClick={() => respondRequest(req.fromId, false)}><X className="size-3.5" /></Button></span>
            </div>
          ))}
        </article>
      )}

      <form onSubmit={sendFriendRequest} className="flex flex-col gap-2 rounded-2xl border-2 border-border bg-card/90 p-3 sm:flex-row">
        <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Введите ID игрока (CCC-...)" maxLength={16} className="flex-1 rounded-xl border border-border bg-popover px-3 py-2 font-mono text-base outline-none focus:border-primary sm:text-xs" />
        <Button type="submit" className="font-display"><UserPlus className="size-4" />Отправить заявку</Button>
      </form>
      {statusMsg && <p className="rounded-xl border border-amber-400/50 bg-amber-500/15 px-3 py-2 text-xs text-amber-200">{statusMsg}</p>}

      <ul className="space-y-2">
        {profile.friends.map((f) => {
          const hasUnread = unreadFrom.includes(f.id)
          return (
            <li key={f.id} className="flex items-center justify-between gap-2 rounded-2xl border-2 border-border bg-card/90 p-3">
              <button type="button" onClick={() => setSelectedFriend(f)} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                <UserAvatar avatar={f.avatar} customAvatar={f.customAvatar} size="sm" />
                <span className="min-w-0"><strong className="block truncate font-display text-sm hover:text-primary">{f.name}</strong><small className="block font-mono text-[11px] text-muted-foreground">{f.id} · 🏆 {f.rating}</small></span>
              </button>
              <span className="flex shrink-0 items-center gap-1.5">
                <Button size="sm" variant="outline" className={cn('relative border-2', hasUnread && 'border-amber-400 text-amber-300')} onClick={() => setChatFriend(f)}><MessageSquare className="size-4" />{hasUnread && <span className="absolute -top-1 -right-1 size-2.5 rounded-full bg-amber-400" />}</Button>
                <Button size="sm" onClick={() => onInvite(f)} className="bg-emerald-500 font-display text-slate-950 hover:bg-emerald-400"><Swords className="size-4" /></Button>
                <Button size="sm" variant="ghost" className="text-rose-400 hover:bg-rose-500/15" onClick={() => removeFriend(f.id)}><UserMinus className="size-4" /></Button>
              </span>
            </li>
          )
        })}
      </ul>

      {chatFriend && (
        <section className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <article className="flex h-[70dvh] w-full max-w-md flex-col overflow-hidden rounded-2xl border-2 border-primary bg-card shadow-2xl">
            <header className="flex items-center justify-between border-b border-border bg-popover p-3"><span className="flex items-center gap-2"><UserAvatar avatar={chatFriend.avatar} customAvatar={chatFriend.customAvatar} size="sm" /><strong className="font-display text-sm">{chatFriend.name}</strong></span><Button size="sm" variant="ghost" onClick={() => setChatFriend(null)}><X className="size-4" /></Button></header>
            <div className="flex-1 space-y-2 overflow-y-auto p-3 text-xs">{dmList.length === 0 ? <p className="py-10 text-center text-muted-foreground">Начните переписку с другом</p> : dmList.map((m) => (<div key={m.id} className={cn('flex', m.from === profile.playerId ? 'justify-end' : 'justify-start')}><span className={cn('max-w-[82%] rounded-2xl px-3 py-2 break-words', m.from === profile.playerId ? 'bg-primary text-primary-foreground' : 'bg-popover text-foreground')}>{m.text}</span></div>))}</div>
            <form onSubmit={sendDm} className="flex gap-2 border-t border-border bg-popover p-2.5"><input value={dmInput} onChange={(e) => setDmInput(e.target.value)} placeholder="Личное сообщение..." className="flex-1 rounded-xl border border-border bg-card px-3 py-2 text-base outline-none focus:border-primary sm:text-xs" /><Button type="submit" size="sm"><Send className="size-4" /></Button></form>
          </article>
        </section>
      )}

      {selectedFriend && (
        <section className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 overflow-y-auto">
          <article className="w-full max-w-2xl max-h-[95vh] overflow-y-auto rounded-2xl border-2 border-primary bg-card shadow-2xl p-4 relative">
            {loadingProfile && !viewingProfile ? (
              <div className="flex flex-col items-center justify-center py-16 space-y-4">
                <div className="size-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
                <p className="text-sm font-display text-muted-foreground">Загрузка актуального профиля {selectedFriend.name}...</p>
                <Button variant="ghost" size="sm" onClick={() => setSelectedFriend(null)}>Закрыть</Button>
              </div>
            ) : viewingProfile ? (
              <ProfileTab
                profile={viewingProfile}
                arenaName={getArena(viewingProfile.trophies)}
                readOnly
                onReview={() => {}}
                actions={
                  <div className="flex gap-2 w-full pt-3 border-t border-border">
                    <Button className="flex-1 bg-emerald-500 font-display text-slate-950 hover:bg-emerald-400" onClick={() => { const f = selectedFriend; setSelectedFriend(null); onInvite(f) }}><Swords className="size-4" />Вызвать</Button>
                    <Button variant="outline" className="flex-1" onClick={() => { const f = selectedFriend; setSelectedFriend(null); setChatFriend(f) }}><MessageSquare className="size-4" />ЛС</Button>
                    <Button variant="ghost" onClick={() => setSelectedFriend(null)}>Закрыть</Button>
                  </div>
                }
              />
            ) : (
              <div className="flex flex-col items-center justify-center py-16 space-y-4">
                <p className="text-sm font-display text-rose-400">Не удалось загрузить профиль игрока</p>
                <Button variant="ghost" size="sm" onClick={() => setSelectedFriend(null)}>Закрыть</Button>
              </div>
            )}
          </article>
        </section>
      )}
    </section>
  )
}
