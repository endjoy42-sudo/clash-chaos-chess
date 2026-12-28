'use client'
import { Check, KeyRound, Link2, Lock, LogIn, Mail, ShieldCheck, Unlink } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { loadProfile, saveProfile, type PlayerProfile } from '@/lib/chaos/storage'
import { cn } from '@/lib/utils'

type ProviderId = 'telegram' | 'google' | 'viber' | 'discord' | 'vk' | 'direct_id'

const PROVIDERS: { id: ProviderId; name: string; placeholder: string; color: string; icon: React.ReactNode }[] = [
  { id: 'telegram', name: 'Telegram', placeholder: '@username или TG-ID', color: 'border-sky-400/50 bg-sky-500/10 text-sky-300', icon: <svg viewBox="0 0 24 24" className="size-4 fill-current"><path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/></svg> },
  { id: 'google', name: 'Google / Почта', placeholder: 'example@gmail.com', color: 'border-rose-400/50 bg-rose-500/10 text-rose-300', icon: <Mail className="size-4" /> },
  { id: 'viber', name: 'Viber', placeholder: '+381 60 123 4567', color: 'border-purple-400/50 bg-purple-500/10 text-purple-300', icon: <svg viewBox="0 0 24 24" className="size-4 fill-current"><path d="M11.4 0C5.5 0 .8 4.4.8 10.1c0 3.1 1.4 5.9 3.7 7.8v4.3l4-2.2c.9.2 1.9.4 2.9.4 5.9 0 10.6-4.4 10.6-10.1S17.3 0 11.4 0zm1.1 13.7l-2.7-2.9-5.2 2.9 5.7-6.1 2.8 2.9 5.1-2.9-5.7 6.1z"/></svg> },
  { id: 'discord', name: 'Discord', placeholder: 'username', color: 'border-indigo-400/50 bg-indigo-500/10 text-indigo-300', icon: <svg viewBox="0 0 24 24" className="size-4 fill-current"><path d="M20.3 4.4A19.8 19.8 0 0 0 15.4 3a13 13 0 0 0-.6 1.3 18.3 18.3 0 0 0-5.6 0A13 13 0 0 0 8.6 3a19.8 19.8 0 0 0-4.9 1.4C.6 9-.2 13.5.2 18a20 20 0 0 0 6 3 14 14 0 0 0 1.3-2.1 12.6 12.6 0 0 1-2-.9l.5-.4a14.2 14.2 0 0 0 12 0l.5.4a12.6 12.6 0 0 1-2 .9A14 14 0 0 0 17.8 21a20 20 0 0 0 6-3c.5-5.2-.8-9.7-3.5-13.6zM8 15.2c-1.2 0-2.1-1.1-2.1-2.4s.9-2.4 2.1-2.4 2.2 1.1 2.1 2.4c0 1.3-.9 2.4-2.1 2.4zm8 0c-1.2 0-2.1-1.1-2.1-2.4s.9-2.4 2.1-2.4 2.2 1.1 2.1 2.4c0 1.3-.9 2.4-2.1 2.4z"/></svg> },
  { id: 'vk', name: 'ВКонтакте', placeholder: 'id12345 или @nick', color: 'border-blue-400/50 bg-blue-500/10 text-blue-300', icon: <span className="font-display text-xs font-bold">VK</span> },
  { id: 'direct_id', name: 'Прямой ID аккаунта', placeholder: 'TG-12345 или CCC-XXXX', color: 'border-amber-400/50 bg-amber-500/10 text-amber-300', icon: <KeyRound className="size-4" /> },
]

export function AccountLinkCard({ onProfileLoaded }: { onProfileLoaded?: (p: PlayerProfile) => void }) {
  const [profile, setProfile] = useState<PlayerProfile & { linkedAccounts?: Record<string, string>; hasPassword?: boolean }>(() => loadProfile() as any)
  const [tab, setTab] = useState<'link' | 'login'>('link')
  const [activeId, setActiveId] = useState<ProviderId | null>(null)
  const [inputVal, setInputVal] = useState('')
  const [pwdVal, setPwdVal] = useState('')
  const [pwdEdit, setPwdEdit] = useState(false)
  const [newPwd, setNewPwd] = useState('')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)

  async function savePwd() {
    if (newPwd.trim().length < 4) { setMsg('Пароль минимум 4 символа'); return }
    setBusy(true); setMsg('')
    try {
      const r = await fetch('/api/profile', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'set_password', playerId: profile.playerId, password: newPwd.trim() }) })
      const d = await r.json()
      if (d.ok) { const next = { ...profile, hasPassword: true }; saveProfile(next); setProfile(next); setPwdEdit(false); setNewPwd(''); setMsg('✅ Пароль задан!') }
      else setMsg(d.error || 'Ошибка')
    } catch { setMsg('Ошибка сети') }
    setBusy(false)
  }

  async function handleSave(pId: ProviderId) {
    const val = inputVal.trim(), pwd = pwdVal.trim()
    if (!val) return
    setBusy(true); setMsg('')
    try {
      if (tab === 'login' || pId === 'direct_id') {
        const res = await fetch('/api/profile', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'login', provider: pId, handle: val, password: pwd }) })
        const data = await res.json()
        if (!res.ok || !data.profile?.playerId) { setMsg(data.error || 'Ошибка входа'); setBusy(false); return }
        saveProfile(data.profile); setProfile(data.profile); onProfileLoaded?.(data.profile)
        setActiveId(null); setInputVal(''); setPwdVal(''); setMsg(`✅ Вход: ${data.profile.name}!`)
      } else {
        const res = await fetch('/api/profile', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'link_account', playerId: profile.playerId, provider: pId, handle: val, password: pwd }) })
        const data = await res.json()
        if (data.ok) { const next = { ...profile, linkedAccounts: data.linkedAccounts, hasPassword: true }; saveProfile(next); setProfile(next); setActiveId(null); setInputVal(''); setPwdVal(''); setMsg('✅ Привязано!') }
        else setMsg(data.error || 'Ошибка')
      }
    } catch { setMsg('Ошибка сети') }
    setBusy(false)
  }

  async function handleUnlink(pId: ProviderId) {
    setBusy(true)
    try {
      const res = await fetch('/api/profile', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'unlink_account', playerId: profile.playerId, provider: pId }) })
      const data = await res.json()
      if (data.ok) { const next = { ...profile, linkedAccounts: data.linkedAccounts }; saveProfile(next); setProfile(next) }
    } catch {}
    setBusy(false)
  }

  return (
    <div className="space-y-2 border-t border-border pt-3">
      <div className="flex items-center justify-between gap-2">
        <strong className="font-display text-sm">Привязка и вход в аккаунт</strong>
        <div className="flex rounded-xl border border-border bg-popover p-0.5 text-[11px]">
          <button type="button" onClick={() => { setTab('link'); setActiveId(null); setMsg('') }} className={cn('rounded-lg px-2 py-1 font-display', tab === 'link' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground')}>Привязать</button>
          <button type="button" onClick={() => { setTab('login'); setActiveId(null); setMsg('') }} className={cn('rounded-lg px-2 py-1 font-display', tab === 'login' ? 'bg-emerald-500 text-slate-950' : 'text-muted-foreground')}>Войти</button>
        </div>
      </div>
      <div className="space-y-1.5 rounded-xl border border-border bg-popover/80 px-3 py-2 text-xs">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate font-display">{profile.name} <small className="font-mono text-muted-foreground">({profile.playerId})</small></span>
          <button type="button" onClick={() => setPwdEdit((v) => !v)} className={cn('flex items-center gap-1 rounded-md px-2 py-0.5 font-display text-[10px]', profile.hasPassword ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300')}>
            {profile.hasPassword ? <><ShieldCheck className="size-3" />Пароль задан</> : <><Lock className="size-3" />Задать пароль</>}
          </button>
        </div>
        {pwdEdit && (
          <div className="flex gap-1.5 pt-1">
            <input type="password" value={newPwd} onChange={(e) => setNewPwd(e.target.value)} placeholder="Новый пароль (мин. 4 симв.)" className="min-w-0 flex-1 rounded-lg border border-border bg-card px-2.5 py-1 text-xs outline-none focus:border-primary" />
            <Button size="sm" disabled={busy} onClick={savePwd} className="h-7 bg-amber-400 font-display text-xs text-slate-950"><Check className="size-3.5" /></Button>
          </div>
        )}
      </div>
      <div className="space-y-1.5">
        {PROVIDERS.map((p) => {
          const linkedVal = profile.linkedAccounts?.[p.id]
          const isOpen = activeId === p.id
          const needPwd = tab === 'login' || p.id === 'direct_id' || !profile.hasPassword
          return (
            <div key={p.id} className="rounded-xl border border-border bg-popover/60 p-2">
              <div className="flex items-center justify-between gap-2">
                <span className="flex min-w-0 items-center gap-2.5">
                  <span className={cn('flex size-8 shrink-0 items-center justify-center rounded-lg border', p.color)}>{p.icon}</span>
                  <span className="min-w-0"><strong className="block font-display text-xs">{p.name}</strong>{linkedVal && tab === 'link' && <small className="block truncate font-mono text-[10px] text-emerald-300">{linkedVal}</small>}</span>
                </span>
                {tab === 'link' && linkedVal && p.id !== 'direct_id' ? (
                  <button type="button" disabled={busy} onClick={() => handleUnlink(p.id)} className="flex items-center gap-1 rounded-lg border border-rose-500/40 bg-rose-500/10 px-2 py-1 text-[11px] text-rose-300"><Unlink className="size-3" />Отвязать</button>
                ) : (
                  <button type="button" onClick={() => { setActiveId(isOpen ? null : p.id); setInputVal(linkedVal || ''); setPwdVal('') }} className={cn('flex items-center gap-1 rounded-lg border px-2.5 py-1 font-display text-[11px]', tab === 'login' || p.id === 'direct_id' ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-300' : 'border-primary/50 bg-primary/15 text-primary')}>
                    {tab === 'login' || p.id === 'direct_id' ? <><LogIn className="size-3" />Войти</> : <><Link2 className="size-3" />Привязать</>}
                  </button>
                )}
              </div>
              {isOpen && (
                <div className="mt-2 space-y-1.5">
                  <input value={inputVal} onChange={(e) => setInputVal(e.target.value)} placeholder={p.placeholder} className="w-full rounded-lg border border-border bg-card px-2.5 py-1.5 text-xs outline-none focus:border-primary" />
                  <div className="flex gap-1.5">
                    {needPwd && <input type="password" value={pwdVal} onChange={(e) => setPwdVal(e.target.value)} placeholder={tab === 'login' || p.id === 'direct_id' ? 'Пароль от аккаунта' : 'Придумайте пароль'} className="min-w-0 flex-1 rounded-lg border border-border bg-card px-2.5 py-1.5 text-xs outline-none focus:border-primary" />}
                    <Button size="sm" disabled={busy} onClick={() => handleSave(p.id)} className={cn('h-8 bg-emerald-500 font-display text-xs text-slate-950', !needPwd && 'w-full')}><Check className="size-3.5" />{tab === 'login' || p.id === 'direct_id' ? 'Войти' : 'Сохранить'}</Button>
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
      {msg && <p className="rounded-lg border border-amber-400/40 bg-amber-500/15 px-2.5 py-1.5 text-center text-[11px] text-amber-200">{msg}</p>}
    </div>
  )
}
