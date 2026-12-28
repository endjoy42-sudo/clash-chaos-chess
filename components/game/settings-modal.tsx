'use client'
import { ImagePlus, Palette, Trash2, X } from 'lucide-react'
import { useRef, useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { ARENA_BACKGROUNDS, type ArenaBgId, BOARD_THEMES, type BoardThemeId, FLAIRS, type GameSettings, SOUND_THEMES } from '@/lib/chaos/settings'
import { compressImage, loadProfile, saveProfile, type PlayerProfile } from '@/lib/chaos/storage'
import { cn } from '@/lib/utils'

export function SettingsModal({
  open,
  onClose,
  settings,
  onChange,
  mode = 'visual',
}: {
  open: boolean
  onClose: () => void
  settings: GameSettings
  onChange: (patch: Partial<GameSettings>) => void
  mode?: 'visual' | 'game'
}) {
  const bgInputRef = useRef<HTMLInputElement>(null)
  const [profile, setProfile] = useState<PlayerProfile>(() => loadProfile())
  const [clickCount, setClickCount] = useState(0)
  const [targetId, setTargetId] = useState('')
  const [tagText, setTagText] = useState('СОЗДАТЕЛЬ')
  const [tagColor, setTagColor] = useState('#eab308')
  const [statusMsg, setStatusMsg] = useState('')
  const [showAllEffects, setShowAllEffects] = useState(false)
  const [dragPhrase, setDragPhrase] = useState<string | null>(null)
  const [dragFromSlot, setDragFromSlot] = useState<number | null>(null)
  const defSlots = ["Удачи! 🍀", "Отличный ход! 👏", "Ну и ну! 😲", "Хорошая игра! 🤝", "Спасибо! 👑", "Упс! 😅"]
  const chatSlots = Array.from({ length: 6 }, (_, i) => settings.quickPhrases?.[i] ?? defSlots[i])
  const extraPhrases = ["GGWP", "Watch demo", ...defSlots]

  useEffect(() => {
    if (open) {
      setProfile(loadProfile())
    }
  }, [open])

  const isCreator = profile.roleTag?.text === 'СОЗДАТЕЛЬ'
  const showCreator = mode === 'game' && (clickCount >= 5 || isCreator)

  if (!open) return null

  async function handleCustomBg(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const dataUrl = await compressImage(file, 1080, 1920, 0.78)
      onChange({ arenaBg: 'custom', customBg: dataUrl })
    } catch {}
  }

  return (
    <section className="fixed inset-0 z-50 flex items-center justify-center bg-popover/90 p-3 tma-safe-top tma-safe-bottom backdrop-blur-xs">
      <article className="flex max-h-[88dvh] w-full max-w-lg flex-col rounded-2xl border-2 border-primary bg-card p-4 shadow-2xl">
        <header className="flex items-center justify-between border-b border-border pb-3">
          <span className="flex items-center gap-2">
            <Palette className="size-5 text-primary" />
            <h2 className="font-display text-lg cursor-pointer select-none" onClick={() => setClickCount((c) => c + 1)}>
              {mode === 'visual' ? 'Темы, фигуры и звук' : 'Настройки игры'}
            </h2>
          </span>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="size-5" />
          </Button>
        </header>

        <section className="mt-3 flex-1 space-y-4 overflow-y-auto pr-1 text-xs">
          {mode === 'visual' && (
            <>
              <article className="space-y-2">
                <strong className="block font-display text-sm">Тема шахматной доски</strong>
                <ul className="grid grid-cols-2 gap-2">
                  {(Object.keys(BOARD_THEMES) as BoardThemeId[]).map((id) => {
                    const t = BOARD_THEMES[id]
                    return (
                      <li key={id}>
                        <button
                          type="button"
                          onClick={() => onChange({ boardTheme: id })}
                          className={cn(
                            'flex w-full items-center gap-2.5 rounded-xl border-2 p-2.5 text-left transition',
                            settings.boardTheme === id ? 'border-primary bg-primary/15' : 'border-border bg-popover/60',
                          )}
                        >
                          <span className="grid size-7 shrink-0 grid-cols-2 overflow-hidden rounded border border-black/40">
                            <span style={{ background: t.light }} />
                            <span style={{ background: t.dark }} />
                            <span style={{ background: t.dark }} />
                            <span style={{ background: t.light }} />
                          </span>
                          <span className="font-semibold text-foreground">{t.name}</span>
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </article>

              <article className="space-y-2">
                <div className="flex items-center justify-between">
                  <strong className="font-display text-sm">Фон приложения и арены</strong>
                  <input ref={bgInputRef} type="file" accept="image/*" onChange={handleCustomBg} className="hidden" />
                  <Button size="sm" variant="outline" className="h-7 border-primary/60 text-[11px]" onClick={() => bgInputRef.current?.click()}>
                    <ImagePlus className="size-3.5 text-primary" />
                    Свой фон из галереи
                  </Button>
                </div>

                <ul className="grid grid-cols-2 gap-2">
                  {(Object.keys(ARENA_BACKGROUNDS) as ArenaBgId[])
                    .filter((id) => id !== 'custom' || Boolean(settings.customBg))
                    .map((id) => {
                      const bg = ARENA_BACKGROUNDS[id]
                      const isCustom = id === 'custom'
                      return (
                        <li key={id}>
                          <button
                            type="button"
                            onClick={() => onChange({ arenaBg: id })}
                            className={cn(
                              'flex w-full items-center gap-2 rounded-xl border-2 p-2.5 text-left transition',
                              settings.arenaBg === id ? 'border-primary bg-primary/15' : 'border-border bg-popover/60',
                            )}
                          >
                            <span
                              className="size-6 shrink-0 rounded-md border border-white/20 bg-slate-900 bg-cover bg-center"
                              style={
                                isCustom && settings.customBg
                                  ? { backgroundImage: `url(${settings.customBg})` }
                                  : { background: bg.style || undefined }
                              }
                            />
                            <span className="min-w-0 flex-1 truncate font-semibold text-foreground">{bg.name}</span>
                          </button>
                        </li>
                      )
                    })}
                </ul>

                {settings.arenaBg === 'custom' && settings.customBg && (
                  <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-popover/70 px-3 py-2">
                    <span className="shrink-0 text-muted-foreground">Затемнение: {settings.bgDim}%</span>
                    <input
                      type="range"
                      min={15}
                      max={100}
                      value={settings.bgDim}
                      onChange={(e) => onChange({ bgDim: Number(e.target.value) })}
                      className="w-full accent-amber-400"
                    />
                    <button
                      type="button"
                      title="Удалить свой фон"
                      onClick={() => onChange({ arenaBg: 'default', customBg: undefined })}
                      className="text-rose-400 hover:text-rose-300"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                )}
              </article>

              <article className="space-y-2">
                <strong className="block font-display text-sm">Звуковая тема</strong>
                <ul className="grid grid-cols-3 gap-2">
                  {SOUND_THEMES.map((st) => (
                    <li key={st.id}>
                      <button type="button" onClick={() => onChange({ soundTheme: st.id })} className={cn('flex w-full flex-col rounded-xl border-2 p-2 text-left transition', settings.soundTheme === st.id ? 'border-primary bg-primary/15' : 'border-border bg-popover/60')}>
                        <span className="font-semibold text-foreground">{st.label}</span>
                        <small className="text-[10px] text-muted-foreground">{st.desc}</small>
                      </button>
                    </li>
                  ))}
                </ul>
              </article>

              <article className="space-y-2.5 border-t border-border pt-3"><strong className="block font-display text-sm">Эффекты при перетаскивании</strong><div className="relative"><div className={cn("grid grid-cols-2 gap-2", !showAllEffects && "max-h-[215px] overflow-hidden")}>
                  <button
                    type="button"
                    onClick={() => onChange({ sandevistan: false })}
                    className={cn(
                      'flex flex-col overflow-hidden rounded-xl border-2 text-center transition',
                      !settings.sandevistan
                        ? 'border-primary bg-primary/15 text-foreground'
                        : 'border-border bg-transparent text-muted-foreground',
                    )}
                  >
                    <div className="flex h-16 w-full items-center justify-center border-b border-border/50 bg-transparent">
                      <span className="text-xs opacity-40">Без эффекта</span>
                    </div>
                    <span className="p-1.5 font-display text-[11px]">Обычный</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onChange({ sandevistan: true, trailStyle: 'sandevistan' })}
                    className={cn(
                      'group flex flex-col overflow-hidden rounded-xl border-2 text-center transition',
                      settings.sandevistan && settings.trailStyle === 'sandevistan'
                        ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                        : 'border-border bg-popover/60 text-foreground',
                    )}
                  >
                    <div className="relative h-16 w-full overflow-hidden border-b border-border/50 bg-emerald-950">
                      <img src="/cards/sandevistan.png" alt="Сандевистан" className="size-full object-cover" />
                    </div>
                    <span className="p-1.5 font-display text-[11px]">Сандевистан</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onChange({ sandevistan: true, trailStyle: 'crimson' })}
                    className={cn(
                      'group flex flex-col overflow-hidden rounded-xl border-2 text-center transition',
                      settings.sandevistan && (settings.trailStyle ?? 'crimson') === 'crimson'
                        ? 'border-rose-500 bg-rose-950/60 text-rose-200'
                        : 'border-border bg-popover/60 text-foreground',
                    )}
                  >
                    <div className="relative h-16 w-full overflow-hidden border-b border-border/50 bg-[#1a0408]">
                      <img
                        src="/cards/crimson.png"
                        alt="Кинг Кримсон"
                        onError={(e) => {
                          const el = e.currentTarget as HTMLImageElement
                          if (!el.dataset.fb) { el.dataset.fb = '1'; el.src = '/cards/sandevistan.png'; el.style.filter = 'hue-rotate(195deg) saturate(1.6) brightness(0.75)' }
                        }}
                        className="size-full object-cover"
                      />
                    </div>
                    <span className="p-1.5 font-display text-[11px]">Кинг Кримсон</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onChange({ sandevistan: true, trailStyle: 'emperor' })}
                    className={cn(
                      'group flex flex-col overflow-hidden rounded-xl border-2 text-center transition',
                      settings.sandevistan && settings.trailStyle === 'emperor'
                        ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                        : 'border-border bg-popover/60 text-foreground',
                    )}
                  >
                    <div className="relative flex h-20 w-full items-center justify-center overflow-hidden border-b border-border/50 bg-amber-950/50"><img src="/cards/emperor.png" alt="Нимб Императора" className="h-full w-full object-cover object-[50%_22%]" /></div>
                    <span className="p-1.5 font-display text-[11px]">Нимб Императора</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onChange({ sandevistan: true, trailStyle: 'pucci' })}
                    className={cn(
                      'group flex flex-col overflow-hidden rounded-xl border-2 text-center transition',
                      settings.sandevistan && settings.trailStyle === 'pucci'
                        ? 'border-amber-300 bg-amber-500/20 text-amber-100'
                        : 'border-border bg-popover/60 text-foreground',
                    )}
                  >
                    <div className="relative h-16 w-full overflow-hidden border-b border-border/50 bg-slate-900">
                      <img
                        src="/cards/pucci.png"
                        alt="Made in Heaven"
                        onError={(e) => {
                          const el = e.currentTarget as HTMLImageElement
                          if (!el.dataset.fb) { el.dataset.fb = '1'; el.src = '/cards/sandevistan.png'; el.style.filter = 'sepia(0.8) brightness(1.1) contrast(1.1)' }
                        }}
                        className="size-full object-cover"
                      />
                    </div>
                    <span className="p-1.5 font-display text-[11px]">Made in Heaven</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onChange({ sandevistan: true, trailStyle: 'gravity' })}
                    className={cn(
                      'group flex flex-col overflow-hidden rounded-xl border-2 text-center transition',
                      settings.sandevistan && settings.trailStyle === 'gravity'
                        ? 'border-indigo-400 bg-indigo-500/20 text-indigo-200'
                        : 'border-border bg-popover/60 text-foreground',
                    )}
                  >
                    <div className="relative flex h-20 w-full items-center justify-center overflow-hidden border-b border-border/50 bg-indigo-950/70">
                      <span className="text-2xl drop-shadow-[0_0_12px_rgba(56,189,248,0.9)]">♾️</span>
                    </div>
                    <span className="p-1.5 font-display text-[11px]">Бесконечность</span></button></div>{!showAllEffects && <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-card via-card/85 to-transparent" />}</div><button type="button" onClick={() => setShowAllEffects(v => !v)} className="w-full rounded-xl border border-amber-400/50 bg-popover/90 py-2 font-display text-xs text-amber-300">{showAllEffects ? "Свернуть эффекты ▲" : "Развернуть все эффекты ▼"}</button></article><article className="space-y-2.5 border-t border-border pt-3"><strong className="block font-display text-sm">Чат</strong>
                <div className="flex flex-col items-center gap-3 rounded-2xl border border-amber-400/40 bg-popover/70 p-3">
                  <div className="relative size-64 rounded-full border-2 border-amber-400/70 bg-slate-950/92 shadow-xl">
                    <svg viewBox="0 0 256 256" className="absolute inset-0 size-full">
                      {ANGLES.map((a, i) => {
                        const s = ((a - 30) * Math.PI) / 180, e = ((a + 30) * Math.PI) / 180
                        return <path key={i} d={`M ${128 + Math.cos(s)*30} ${128 + Math.sin(s)*30} L ${128 + Math.cos(s)*122} ${128 + Math.sin(s)*122} A 122 122 0 0 1 ${128 + Math.cos(e)*122} ${128 + Math.sin(e)*122} L ${128 + Math.cos(e)*30} ${128 + Math.sin(e)*30} A 30 30 0 0 0 ${128 + Math.cos(s)*30} ${128 + Math.sin(s)*30} Z`} fill={dragPhrase ? "rgba(245, 158, 11, 0.18)" : "rgba(30, 41, 59, 0.45)"} stroke="rgba(251, 191, 36, 0.35)" strokeWidth="1.5" />
                      })}
                      <circle cx="128" cy="128" r="28" fill="#0f172a" stroke="#f59e0b" strokeWidth="2" />
                    </svg>
                    <span className="absolute inset-0 flex items-center justify-center font-display text-[10px] text-amber-300">Чат</span>
                    {ANGLES.map((a, i) => {
                      const r = (a * Math.PI) / 180
                      const val = chatSlots[i]
                      return (
                        <button
                          key={i}
                          type="button"
                          draggable={Boolean(val)}
                          onDragStart={() => { if (val) { setDragPhrase(val); setDragFromSlot(i) } }}
                          onDragOver={(e) => e.preventDefault()}
                          onDrop={() => {
                            if (!dragPhrase) return
                            const n = [...chatSlots]
                            if (dragFromSlot !== null) n[dragFromSlot] = n[i]
                            n[i] = dragPhrase
                            onChange({ quickPhrases: n })
                            setDragPhrase(null); setDragFromSlot(null)
                          }}
                          onClick={() => {
                            const n = [...chatSlots]
                            if (dragPhrase) {
                              if (dragFromSlot !== null) n[dragFromSlot] = n[i]
                              n[i] = dragPhrase
                              onChange({ quickPhrases: n })
                              setDragPhrase(null); setDragFromSlot(null)
                            } else if (val) {
                              n[i] = ""
                              onChange({ quickPhrases: n })
                            }
                          }}
                          style={{ left: 128 + Math.cos(r) * 80, top: 128 + Math.sin(r) * 80, transform: "translate(-50%, -50%)" }}
                          className={cn("absolute w-20 rounded-lg px-1 py-1 text-center font-display text-[11px] leading-tight transition", dragPhrase ? "ring-1 ring-amber-400 bg-amber-500/20 text-amber-200 animate-pulse" : val ? "text-slate-100 hover:bg-rose-500/20" : "border border-dashed border-amber-400/40 text-amber-400/50")}
                        >
                          {val || "+ пусто"}
                        </button>
                      )
                    })}
                  </div>
                  <div
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => {
                      if (dragFromSlot !== null) {
                        const n = [...chatSlots]; n[dragFromSlot] = ""
                        onChange({ quickPhrases: n })
                        setDragPhrase(null); setDragFromSlot(null)
                      }
                    }}
                    className="flex min-h-[42px] w-full flex-wrap justify-center gap-1.5 rounded-xl border border-dashed border-amber-400/30 p-2"
                  >
                    {EXTRA_PHRASES.filter((p) => !chatSlots.includes(p)).map((p) => (
                      <button
                        key={p}
                        type="button"
                        draggable
                        onDragStart={() => { setDragPhrase(p); setDragFromSlot(null) }}
                        onClick={() => { setDragFromSlot(null); setDragPhrase((v) => (v === p ? null : p)) }}
                        className={cn("rounded-xl border-2 px-3 py-1.5 font-display text-xs transition select-none", dragPhrase === p ? "border-amber-400 bg-amber-500/25 text-amber-200 scale-105" : "border-amber-500/50 bg-slate-800/90 text-slate-100")}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>
              </article>
            </>
          )}

          {mode === 'game' && (
            <article className="space-y-2">
              <label className="flex cursor-pointer items-center justify-between rounded-xl border border-border bg-popover/60 p-3">
                <span>Предходы (Premoves) во время хода соперника</span>
                <input
                  type="checkbox"
                  checked={settings.premoves}
                  onChange={(e) => onChange({ premoves: e.target.checked })}
                  className="size-4 accent-amber-400"
                />
              </label>
              <label className="flex cursor-pointer items-center justify-between rounded-xl border border-border bg-popover/60 p-3">
                <span>Автоматически превращать пешку в Ферзя</span>
                <input
                  type="checkbox"
                  checked={settings.autoQueen}
                  onChange={(e) => onChange({ autoQueen: e.target.checked })}
                  className="size-4 accent-amber-400"
                />
              </label>

              {showCreator && (
                <div className="mt-4 space-y-2.5 rounded-xl border-2 border-amber-500/50 bg-amber-500/10 p-3">
                  <strong className="block font-display text-sm text-amber-400">Панель Создателя</strong>
                  <div className="space-y-2">
                    <div>
                      <label className="mb-1 block text-[11px] text-muted-foreground">ID игрока (цель)</label>
                      <input
                        type="text"
                        value={targetId}
                        onChange={(e) => setTargetId(e.target.value.toUpperCase())}
                        placeholder="CCC-XXXX"
                        className="w-full rounded-lg border border-border bg-popover px-2.5 py-1.5 text-xs text-foreground uppercase"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] text-muted-foreground">Текст тега (пусто для сброса)</label>
                      <input
                        type="text"
                        value={tagText}
                        onChange={(e) => setTagText(e.target.value)}
                        placeholder="СОЗДАТЕЛЬ"
                        className="w-full rounded-lg border border-border bg-popover px-2.5 py-1.5 text-xs text-foreground"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] text-muted-foreground">Цвет тега</label>
                      <div className="flex items-center gap-2">
                        {['#ef4444', '#eab308', '#06b6d4', '#ec4899', '#10b981'].map((c) => (
                          <button
                            key={c}
                            type="button"
                            onClick={() => setTagColor(c)}
                            className={cn('size-6 rounded-full border-2 transition', tagColor === c ? 'border-white scale-110' : 'border-transparent')}
                            style={{ background: c }}
                          />
                        ))}
                        <button
                          type="button"
                          onClick={() => setTagColor('chroma')}
                          className={cn('h-6 px-2 rounded-full border-2 text-[10px] font-bold text-white transition role-tag-chroma', tagColor === 'chroma' ? 'border-white scale-105' : 'border-transparent')}
                          title="Хрома"
                        >
                          🌈 Хрома
                        </button>
                        <input
                          type="color"
                          value={tagColor.startsWith('#') ? tagColor : '#eab308'}
                          onChange={(e) => setTagColor(e.target.value)}
                          className="size-7 cursor-pointer rounded border border-border bg-popover"
                        />
                      </div>
                    </div>
                    <Button
                      size="sm"
                      className="w-full bg-amber-500 font-display text-slate-950 hover:bg-amber-400"
                      onClick={async () => {
                        if (!targetId.trim()) return
                        try {
                          const res = await fetch('/api/profile', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                              action: 'set_role_tag',
                              adminId: profile.playerId,
                              secret: 'CHAOS_CREATOR_777',
                              targetId: targetId.trim(),
                              roleTag: tagText.trim() ? { text: tagText.trim(), color: tagColor } : null,
                            }),
                          })
                          const data = await res.json()
                          if (data.ok) {
                            setStatusMsg('Тег успешно обновлен!')
                            if (targetId.trim() === profile.playerId) {
                              const updated = { ...profile, roleTag: tagText.trim() ? { text: tagText.trim(), color: tagColor } : null }
                              saveProfile(updated)
                              setProfile(updated)
                            }
                          } else {
                            setStatusMsg('Ошибка при обновлении тега')
                          }
                        } catch {
                          setStatusMsg('Ошибка сети')
                        }
                        setTimeout(() => setStatusMsg(''), 3000)
                      }}
                    >
                      Выдать / Снять тег
                    </Button>
                  </div>
                </div>
              )}
              {statusMsg && <p className="text-center text-[11px] font-medium text-amber-400">{statusMsg}</p>}
            </article>
          )}
        </section>

        <footer className="mt-3 flex justify-end border-t border-border pt-3">
          <Button onClick={onClose} className="font-display">
            Готово
          </Button>
        </footer>
      </article>
    </section>
  )
}
