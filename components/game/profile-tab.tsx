'use client'
import { Award, Camera, Check, Clock, Copy, Crown, Flame, ImagePlus, Pencil, Sparkles, Swords, TrendingUp, Trophy, Users, Zap } from 'lucide-react'
import { useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { compressAvatar, compressImage, type PlayerProfile, type SavedMatch } from '@/lib/chaos/storage'
import { copyText } from '@/lib/chaos/clipboard'
import { cn } from '@/lib/utils'
import { UserAvatar } from './user-avatar'

const AVATAR_PRESETS = ['🤴', '👸', '⚔️', '💀', '👺', '🧙‍♂️', '🏹', '💣', '🐉', '👑']
type ChartMode = 'chaos' | 'rapid' | 'blitz' | 'bullet'

export function ProfileTab({
  profile,
  flair = '👑',
  arenaName,
  onUpdate,
  onReview,
  readOnly = false,
  actions,
}: {
  profile: PlayerProfile
  flair?: string
  arenaName: string
  onUpdate?: (patch: Partial<PlayerProfile>) => void
  onReview?: (match: SavedMatch) => void
  readOnly?: boolean
  actions?: React.ReactNode
}) {
  const [editing, setEditing] = useState(false)
  const [nameInput, setNameInput] = useState(profile.name)
  const [bioInput, setBioInput] = useState(profile.bio ?? '')
  const [copied, setCopied] = useState(false)
  const [chartMode, setChartMode] = useState<ChartMode>('chaos')
  const [loadIdInput, setLoadIdInput] = useState('')
  const [loadError, setLoadError] = useState<string | null>(null)
  const [loadLoading, setLoadLoading] = useState(false)
  const [showAllHistory, setShowAllHistory] = useState(false)
  const avatarInputRef = useRef<HTMLInputElement>(null)
  const bannerInputRef = useRef<HTMLInputElement>(null)

  const totalGames = profile.wins + profile.losses
  const draws = (profile.history || []).filter((m) => m.winner === 'draw').length
  const totalAll = Math.max(totalGames + draws, (profile.history || []).length)
  const winPct = totalAll > 0 ? Math.round((profile.wins / totalAll) * 100) : 0
  const drawPct = totalAll > 0 ? Math.round((draws / totalAll) * 100) : 0
  const lossPct = totalAll > 0 ? Math.max(0, 100 - winPct - drawPct) : 0

  async function handleAvatarFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const dataUrl = await compressAvatar(file)
      onUpdate?.({ customAvatar: dataUrl })
    } catch {}
  }

  async function handleBannerFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const dataUrl = await compressImage(file, 900, 420, 0.8)
      onUpdate?.({ customBanner: dataUrl })
    } catch {}
  }

  async function handleLoadProfileById() {
    const id = loadIdInput.trim().toUpperCase()
    if (!id) return
    setLoadLoading(true)
    setLoadError(null)
    try {
      const res = await fetch(`/api/profile?id=${encodeURIComponent(id)}`)
      const data = await res.json()
      if (!res.ok) {
        setLoadError(data.error || 'Профиль не найден')
        setLoadLoading(false)
        return
      }
      const prof = data.profile || data
      if (prof && prof.playerId) {
        onUpdate?.(prof)
        setEditing(false)
        setLoadIdInput('')
      } else {
        setLoadError('Неверный формат профиля')
      }
    } catch {
      setLoadError('Ошибка соединения')
    } finally {
      setLoadLoading(false)
    }
  }

  const tcFilter = chartMode === 'bullet' ? '1m' : chartMode === 'blitz' ? '3m' : chartMode === 'rapid' ? '10m' : 'none'
  const currentElo = profile.ratings?.[chartMode] ?? 800
  const modeMatches = (profile.history || []).filter((m) => (m.timeControl ?? 'none') === tcFilter).slice(0, 14).reverse()
  const eloSeries = (() => {
    const pts: number[] = []
    let cursor = currentElo
    for (let i = modeMatches.length - 1; i >= 0; i--) {
      pts.unshift(cursor)
      cursor = Math.max(100, cursor - (modeMatches[i].trophyDelta || 0))
    }
    pts.unshift(cursor)
    if (pts.length === 1) pts.push(currentElo)
    return pts
  })()
  const peakElo = Math.max(currentElo, ...eloSeries)
  const minElo = Math.min(...eloSeries) - 15
  const maxElo = Math.max(...eloSeries) + 15
  const svgPoints = eloSeries
    .map((val, i) => {
      const x = (i / Math.max(1, eloSeries.length - 1)) * 300
      const y = 76 - ((val - minElo) / Math.max(1, maxElo - minElo)) * 64
      return `${x.toFixed(1)},${y.toFixed(1)}`
    })
    .join(' ')

  const modeIcon = (tc?: string) => {
    if (tc === '1m') return <span title="Пуля" className="text-amber-400">🚀</span>
    if (tc === '3m') return <Zap className="size-4 text-yellow-400" />
    if (tc === '10m') return <Clock className="size-4 text-emerald-400" />
    return <Crown className="size-4 text-chaos" />
  }

  return (
    <section className="mx-auto w-full max-w-5xl space-y-4 lg:pt-4">
      <article className="overflow-hidden rounded-2xl border-2 border-border bg-card shadow-[0_6px_0_rgb(0_0_0/0.35)]">
        <div
          className="relative h-28 w-full bg-gradient-to-r from-blue-950 via-indigo-900 to-purple-950 bg-cover bg-center sm:h-40 lg:h-52"
          style={profile.customBanner ? { backgroundImage: `url(${profile.customBanner})` } : undefined}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-card via-card/25 to-transparent" />
          {!readOnly && (
            <>
              <input ref={bannerInputRef} type="file" accept="image/*" onChange={handleBannerFile} className="hidden" />
              <button
                type="button"
                onClick={() => bannerInputRef.current?.click()}
                className="absolute top-2.5 right-2.5 flex items-center gap-1.5 rounded-xl border border-white/25 bg-black/65 px-2.5 py-1.5 font-display text-[11px] text-white transition hover:bg-black/85"
              >
                <ImagePlus className="size-3.5 text-amber-300" />
                Сменить баннер
              </button>
            </>
          )}
        </div>

        <div className="relative z-10 px-4 pb-4">
          <div className="-mt-10 flex items-end justify-between gap-3">
            <div className="relative z-20">
              <div className="rounded-2xl border-4 border-card bg-popover shadow-lg">
                <UserAvatar avatar={profile.avatar} customAvatar={profile.customAvatar} size="lg" />
              </div>
              <span className="absolute right-0 bottom-0 size-3.5 rounded-full border-2 border-card bg-emerald-400" />
              {!readOnly && (
                <>
                  <input ref={avatarInputRef} type="file" accept="image/*" onChange={handleAvatarFile} className="hidden" />
                  <button
                    type="button"
                    onClick={() => avatarInputRef.current?.click()}
                    title="Загрузить фото"
                    className="absolute -top-1 -right-1 flex size-7 items-center justify-center rounded-full border border-border bg-popover text-primary shadow"
                  >
                    <Camera className="size-3.5" />
                  </button>
                </>
              )}
            </div>

            <div className="flex gap-1.5">
              <Button
                size="sm"
                variant="outline"
                className="border-2 text-xs"
                onClick={() => {
                  navigator.clipboard?.writeText(profile.playerId)
                  setCopied(true)
                  setTimeout(() => setCopied(false), 1500)
                }}
              >
                {copied ? <Check className="size-3.5 text-emerald-400" /> : <Copy className="size-3.5" />}
                {profile.playerId}
              </Button>
              {!readOnly && (
                <Button size="sm" variant="outline" className="border-2" onClick={() => setEditing((e) => !e)}>
                  <Pencil className="size-3.5" />
                </Button>
              )}
            </div>
          </div>

          <div className="mt-2.5">
            {!readOnly && editing ? (
              <div className="space-y-3 rounded-xl border border-border bg-popover p-3">
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    onUpdate?.({ name: nameInput.trim() || profile.name, bio: bioInput.trim() })
                    setEditing(false)
                  }}
                  className="space-y-2"
                >
                  <div className="font-display text-xs text-muted-foreground uppercase tracking-wider">Редактирование профиля</div>
                  <input value={nameInput} onChange={(e) => setNameInput(e.target.value)} maxLength={20} placeholder="Никнейм" className="w-full rounded-lg border border-border bg-card px-2.5 py-1.5 font-display text-sm outline-none focus:border-primary" />
                  <input value={bioInput} onChange={(e) => setBioInput(e.target.value)} maxLength={50} placeholder="Девиз или статус..." className="w-full rounded-lg border border-border bg-card px-2.5 py-1 text-xs outline-none focus:border-primary" />
                  <div className="flex flex-wrap gap-1">
                    {AVATAR_PRESETS.map((av) => (
                      <button key={av} type="button" onClick={() => onUpdate?.({ avatar: av, customAvatar: undefined })} className={cn('rounded-lg border p-1.5 text-base', profile.avatar === av && !profile.customAvatar ? 'border-primary bg-primary/20' : 'border-border bg-card')}>
                        {av}
                      </button>
                    ))}
                  </div>
                  <Button type="submit" size="sm" className="font-display">Сохранить</Button>
                </form>

                <div className="border-t border-border pt-2.5 space-y-2">
                  <div className="font-display text-xs text-muted-foreground uppercase tracking-wider">Войти по ID с другого устройства</div>
                  <div className="flex gap-2">
                    <input
                      value={loadIdInput}
                      onChange={(e) => setLoadIdInput(e.target.value)}
                      placeholder="CCC-XXXX"
                      className="w-full rounded-lg border border-border bg-card px-2.5 py-1.5 font-mono text-xs uppercase outline-none focus:border-primary"
                    />
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      disabled={loadLoading}
                      onClick={handleLoadProfileById}
                      className="font-display text-xs shrink-0"
                    >
                      {loadLoading ? 'Загрузка...' : 'Загрузить'}
                    </Button>
                  </div>
                  {loadError && <p className="text-[11px] text-rose-400">{loadError}</p>}
                </div>
              </div>
            ) : (
              <>
                <h2 className="flex items-center gap-1.5 font-display text-xl text-foreground">
                  <span>{profile.name}</span>
                  <span className="rounded-md border border-amber-400/40 bg-amber-500/15 px-1.5 py-0.5 text-sm">{flair}</span>
                  {profile.roleTag && (
                    <span
                      className={cn(
                        'inline-flex items-center rounded-md border px-1.5 py-0.5 text-[10px] font-display font-bold uppercase tracking-wider',
                        profile.roleTag.color === 'chroma'
                          ? 'role-tag-chroma text-white shadow-[0_2px_4px_rgb(0_0_0/0.4)] border-white/30'
                          : 'border-current'
                      )}
                      style={
                        profile.roleTag.color !== 'chroma'
                          ? {
                              backgroundColor: `${profile.roleTag.color}25`,
                              borderColor: profile.roleTag.color,
                              color: profile.roleTag.color,
                            }
                          : undefined
                      }
                    >
                      {profile.roleTag.text}
                    </span>
                  )}
                </h2>
                <p className="text-xs text-muted-foreground">{profile.bio || (!readOnly ? '+ Добавь свой девиз в редактировании профиля' : '')}</p>
              </>
            )}
          </div>

          <div className="mt-3 grid grid-cols-3 gap-2 border-t border-border/70 pt-3 text-xs">
            <div><strong className="block font-display">{profile.joinedAt || '—'}</strong><small className="text-[11px] text-muted-foreground">В Арене с</small></div>
            <div><strong className="block font-display">{profile.friends?.length || 0}</strong><small className="text-[11px] text-muted-foreground">Друзья</small></div>
            <div><strong className="block font-display text-amber-300">🏆 {profile.trophies}</strong><small className="text-[11px] text-muted-foreground">{arenaName}</small></div>
          </div>
        </div>
      </article>

      <article className="space-y-3 rounded-2xl border-2 border-border bg-card p-4 shadow-[0_5px_0_rgb(0_0_0/0.35)]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-2">
            <TrendingUp className="size-4 text-emerald-400" />
            <h3 className="font-display text-sm">Статистика и Динамика Эло</h3>
          </span>
          <div className="flex gap-1 rounded-xl bg-popover p-1 text-[11px]">
            {([
              { id: 'chaos', label: 'Хаос' },
              { id: 'rapid', label: 'Рапид' },
              { id: 'blitz', label: 'Блиц' },
              { id: 'bullet', label: 'Пуля' },
            ] as { id: ChartMode; label: string }[]).map((m) => (
              <button key={m.id} type="button" onClick={() => setChartMode(m.id)} className={cn('rounded-lg px-2 py-1 font-display transition', chartMode === m.id ? 'bg-primary text-primary-foreground' : 'text-muted-foreground')}>
                {m.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-xl border border-border bg-popover p-2">
            <small className="block text-[10px] text-muted-foreground">Текущий Эло</small>
            <strong className="font-display text-lg text-foreground">{currentElo}</strong>
          </div>
          <div className="rounded-xl border border-border bg-popover p-2">
            <small className="block text-[10px] text-muted-foreground">Пик за всё время</small>
            <strong className="font-display text-lg text-amber-300">{peakElo}</strong>
          </div>
          <div className="rounded-xl border border-border bg-popover p-2">
            <small className="block text-[10px] text-muted-foreground">Серия побед</small>
            <strong className="flex items-center justify-center gap-1 font-display text-lg text-orange-400"><Flame className="size-4" />{profile.streak}</strong>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-popover/80 p-3">
          <svg viewBox="0 0 300 84" className="h-24 w-full overflow-visible">
            <defs>
              <linearGradient id="eloFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#34d399" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#34d399" stopOpacity="0" />
              </linearGradient>
            </defs>
            <polygon points={`0,84 ${svgPoints} 300,84`} fill="url(#eloFill)" />
            <polyline fill="none" stroke="#34d399" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" points={svgPoints} />
          </svg>
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between text-[11px] font-semibold">
            <span className="text-emerald-400">Победы: {profile.wins} ({winPct}%)</span>
            <span className="text-slate-400">Ничьи: {draws} ({drawPct}%)</span>
            <span className="text-rose-400">Поражения: {profile.losses} ({lossPct}%)</span>
          </div>
          <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-popover">
            <span style={{ width: `${winPct}%` }} className="bg-emerald-500" />
            <span style={{ width: `${drawPct}%` }} className="bg-slate-500" />
            <span style={{ width: `${lossPct}%` }} className="bg-rose-500" />
          </div>
        </div>
      </article>

      <article className="grid grid-cols-4 gap-2">
        <div className="flex flex-col items-center rounded-2xl border-2 border-border bg-card p-2.5 text-center">
          <span className="text-xl">🚀</span>
          <strong className="mt-0.5 font-display text-lg">{profile.ratings?.bullet ?? 800}</strong>
          <small className="text-[11px] text-muted-foreground">Пуля</small>
        </div>
        <div className="flex flex-col items-center rounded-2xl border-2 border-border bg-card p-2.5 text-center">
          <Zap className="size-6 text-yellow-400" />
          <strong className="mt-0.5 font-display text-lg">{profile.ratings?.blitz ?? 800}</strong>
          <small className="text-[11px] text-muted-foreground">Блиц</small>
        </div>
        <div className="flex flex-col items-center rounded-2xl border-2 border-border bg-card p-2.5 text-center">
          <Clock className="size-6 text-emerald-400" />
          <strong className="mt-0.5 font-display text-lg">{profile.ratings?.rapid ?? 800}</strong>
          <small className="text-[11px] text-muted-foreground">Рапид</small>
        </div>
        <div className="flex flex-col items-center rounded-2xl border-2 border-chaos/50 bg-card p-2.5 text-center">
          <Trophy className="size-6 text-amber-400" />
          <strong className="mt-0.5 font-display text-lg text-amber-300">{profile.ratings?.chaos ?? 800}</strong>
          <small className="text-[11px] text-muted-foreground">Хаос</small>
        </div>
      </article>

      <article className="space-y-2 rounded-2xl border-2 border-border bg-card p-4 shadow-[0_5px_0_rgb(0_0_0/0.35)]">
        <div className="flex items-center justify-between">
          <h3 className="flex items-center gap-2 font-display text-base">
            <Swords className="size-4 text-primary" />
            История Партий
            <span className="rounded-md bg-popover px-2 py-0.5 font-mono text-xs text-muted-foreground">{profile.history?.length || 0}</span>
          </h3>
          <small className="text-xs text-muted-foreground">Анализ</small>
        </div>
        {(!profile.history || profile.history.length === 0) ? (
          <p className="rounded-xl border border-dashed border-border bg-popover/50 p-4 text-center text-xs text-muted-foreground">
            Пока нет сыгранных партий.
          </p>
        ) : (
          <>
            <ul className="divide-y divide-border/60">
              {(profile.history || []).slice(0, 5).map((m) => {
                const won = m.winner === 'w'
                const lost = m.winner === 'b'
                return (
                  <li key={m.id}>
                    <button type="button" onClick={() => onReview?.(m)} className="flex w-full items-center justify-between gap-2.5 py-2.5 text-left transition hover:bg-popover/50">
                      <span className="flex min-w-0 items-center gap-2.5">
                        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-popover">{modeIcon(m.timeControl)}</span>
                        <span className="min-w-0">
                          <strong className="block truncate text-sm text-foreground">{m.opponent}</strong>
                          <small className="block text-[11px] text-muted-foreground">{m.date} · {m.trophyDelta >= 0 ? `+${m.trophyDelta}` : m.trophyDelta} 🏆</small>
                        </span>
                      </span>
                      <span className="flex shrink-0 items-center gap-2">
                        <span className={cn('flex size-6 items-center justify-center rounded font-mono text-xs font-bold', won ? 'bg-emerald-400 text-slate-950' : lost ? 'bg-rose-500 text-white' : 'bg-slate-400 text-slate-950')}>
                          {won ? '+' : lost ? '−' : '='}
                        </span>
                        <span className="flex items-center gap-1 rounded-lg border border-cyan-400/40 bg-cyan-500/15 px-2 py-1 font-display text-[11px] text-cyan-300">
                          <Sparkles className="size-3" />Разбор
                        </span>
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
            {profile.history.length > 5 && (
              <div className="pt-2 text-center">
                <Button variant="outline" size="sm" onClick={() => setShowAllHistory(true)} className="w-full border-2 font-display text-xs">
                  Подробнее ({profile.history.length})
                </Button>
              </div>
            )}
          </>
        )}
      </article>

      {showAllHistory && (
        <section className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <article className="flex h-[80dvh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border-2 border-primary bg-card shadow-2xl p-4">
            <header className="flex items-center justify-between border-b border-border pb-3 mb-2">
              <h3 className="font-display text-base flex items-center gap-2">
                <Swords className="size-4 text-primary" />
                Все сыгранные партии ({profile.history?.length || 0})
              </h3>
              <Button size="sm" variant="ghost" onClick={() => setShowAllHistory(false)}>Закрыть</Button>
            </header>
            <div className="flex-1 overflow-y-auto pr-1">
              <ul className="divide-y divide-border/60">
                {(profile.history || []).map((m) => {
                  const won = m.winner === 'w'
                  const lost = m.winner === 'b'
                  return (
                    <li key={m.id}>
                      <button type="button" onClick={() => { setShowAllHistory(false); onReview?.(m) }} className="flex w-full items-center justify-between gap-2.5 py-2.5 text-left transition hover:bg-popover/50">
                        <span className="flex min-w-0 items-center gap-2.5">
                          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-popover">{modeIcon(m.timeControl)}</span>
                          <span className="min-w-0">
                            <strong className="block truncate text-sm text-foreground">{m.opponent}</strong>
                            <small className="block text-[11px] text-muted-foreground">{m.date} · {m.trophyDelta >= 0 ? `+${m.trophyDelta}` : m.trophyDelta} 🏆</small>
                          </span>
                        </span>
                        <span className="flex shrink-0 items-center gap-2">
                          <span className={cn('flex size-6 items-center justify-center rounded font-mono text-xs font-bold', won ? 'bg-emerald-400 text-slate-950' : lost ? 'bg-rose-500 text-white' : 'bg-slate-400 text-slate-950')}>
                            {won ? '+' : lost ? '−' : '='}
                          </span>
                          <span className="flex items-center gap-1 rounded-lg border border-cyan-400/40 bg-cyan-500/15 px-2 py-1 font-display text-[11px] text-cyan-300">
                            <Sparkles className="size-3" />Разбор
                          </span>
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>
            <div className="border-t border-border pt-3 mt-2 text-center">
              <Button variant="outline" size="sm" onClick={() => setShowAllHistory(false)} className="w-full">Закрыть</Button>
            </div>
          </article>
        </section>
      )}

      {actions && <div className="pt-2">{actions}</div>}
    </section>
  )
}
