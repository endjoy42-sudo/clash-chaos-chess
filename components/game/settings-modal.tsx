'use client'
import { ImagePlus, Palette, Trash2, X } from 'lucide-react'
import { useRef, useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { ARENA_BACKGROUNDS, type ArenaBgId, BOARD_THEMES, type BoardThemeId, FLAIRS, type GameSettings, SOUND_THEMES } from '@/lib/chaos/settings'
import { compressImage, loadProfile, saveProfile, type PlayerProfile } from '@/lib/chaos/storage'
import { cn } from '@/lib/utils'

function SandevistanPreview() {
  return (
    <svg
      viewBox="0 0 96 60"
      className="h-12 w-[76px] shrink-0 overflow-hidden rounded-lg border border-cyan-200/50 shadow-[0_0_14px_rgba(45,212,191,0.25)]"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="sandevistan-bg" x1="0" y1="0" x2="96" y2="60" gradientUnits="userSpaceOnUse">
          <stop stopColor="#17133B" />
          <stop offset="0.52" stopColor="#102A4A" />
          <stop offset="1" stopColor="#12352D" />
        </linearGradient>
        <linearGradient id="sandevistan-trail" x1="12" y1="42" x2="79" y2="18" gradientUnits="userSpaceOnUse">
          <stop stopColor="#A855F7" />
          <stop offset="0.5" stopColor="#22D3EE" />
          <stop offset="1" stopColor="#A3E635" />
        </linearGradient>
        <filter id="sandevistan-glow" x="-30%" y="-60%" width="160%" height="220%">
          <feGaussianBlur stdDeviation="2.2" />
        </filter>
      </defs>
      <rect width="96" height="60" fill="url(#sandevistan-bg)" />
      <path d="M0 13H96M0 27H96M0 41H96M0 55H96M12 0V60M24 0V60M36 0V60M48 0V60M60 0V60M72 0V60M84 0V60" stroke="#7DD3FC" strokeOpacity=".12" />
      <path d="M0 14H12V28H0ZM24 28H36V42H24ZM48 14H60V28H48ZM72 28H84V42H72Z" fill="#67E8F9" fillOpacity=".12" />
      <path d="M10 43C25 39 28 30 39 31C51 32 56 23 72 23" stroke="#A855F7" strokeWidth="9" strokeLinecap="round" opacity=".5" filter="url(#sandevistan-glow)" />
      <path d="M10 43C25 39 28 30 39 31C51 32 56 23 72 23" stroke="url(#sandevistan-trail)" strokeWidth="4" strokeLinecap="round" opacity=".8" />
      <path d="M12 48L25 43M18 53L31 47M31 37L42 33M43 29L54 25M56 31L67 27" stroke="#A5F3FC" strokeWidth="1.2" strokeLinecap="round" opacity=".8" />
      <g transform="translate(13 24) scale(.34)" fill="#C084FC" opacity=".42">
        <circle cx="24" cy="8" r="4" />
        <path d="M21 14H27C27 17 27 19 29.5 21.5L34 30C35.1 31.7 34.3 33 32.5 33H15.5C13.7 33 12.9 31.7 14 30L18.5 21.5C21 19 21 17 21 14Z" />
        <path d="M15 34H33C34.6 34 35.5 35.2 35.5 36.5S34.4 39 33 39H15C13.6 39 12.5 37.8 12.5 36.5S13.4 34 15 34Z" />
      </g>
      <g transform="translate(31 16) scale(.4)" fill="#67E8F9" opacity=".55">
        <circle cx="24" cy="8" r="4" />
        <path d="M21 14H27C27 17 27 19 29.5 21.5L34 30C35.1 31.7 34.3 33 32.5 33H15.5C13.7 33 12.9 31.7 14 30L18.5 21.5C21 19 21 17 21 14Z" />
        <path d="M15 34H33C34.6 34 35.5 35.2 35.5 36.5S34.4 39 33 39H15C13.6 39 12.5 37.8 12.5 36.5S13.4 34 15 34Z" />
      </g>
      <g transform="translate(48 9) scale(.46)" fill="#A3E635" opacity=".62">
        <circle cx="24" cy="8" r="4" />
        <path d="M21 14H27C27 17 27 19 29.5 21.5L34 30C35.1 31.7 34.3 33 32.5 33H15.5C13.7 33 12.9 31.7 14 30L18.5 21.5C21 19 21 17 21 14Z" />
        <path d="M15 34H33C34.6 34 35.5 35.2 35.5 36.5S34.4 39 33 39H15C13.6 39 12.5 37.8 12.5 36.5S13.4 34 15 34Z" />
      </g>
      <g transform="translate(67 3) scale(.52)" fill="#F0FDFA" stroke="#A3E635" strokeWidth="1.4" opacity=".94">
        <circle cx="24" cy="8" r="4" />
        <path d="M21 14H27C27 17 27 19 29.5 21.5L34 30C35.1 31.7 34.3 33 32.5 33H15.5C13.7 33 12.9 31.7 14 30L18.5 21.5C21 19 21 17 21 14Z" />
        <path d="M15 34H33C34.6 34 35.5 35.2 35.5 36.5S34.4 39 33 39H15C13.6 39 12.5 37.8 12.5 36.5S13.4 34 15 34Z" />
      </g>
      <path d="M5 8H25M70 49H91" stroke="#22D3EE" strokeWidth="1" opacity=".65" />
      <circle cx="11" cy="8" r="1.4" fill="#A855F7" />
      <circle cx="87" cy="49" r="1.4" fill="#A3E635" />
    </svg>
  )
}

function KingCrimsonPreview() {
  return (
    <svg
      viewBox="0 0 96 60"
      className="h-12 w-[76px] shrink-0 overflow-hidden rounded-lg border border-red-400/50 shadow-[0_0_14px_rgba(220,38,38,0.28)]"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="king-crimson-bg" x1="0" y1="0" x2="96" y2="60" gradientUnits="userSpaceOnUse">
          <stop stopColor="#16080B" />
          <stop offset=".55" stopColor="#3A0A11" />
          <stop offset="1" stopColor="#19090B" />
        </linearGradient>
      </defs>
      <rect width="96" height="60" fill="url(#king-crimson-bg)" />
      <path d="M0 13H96M0 27H96M0 41H96M0 55H96M12 0V60M24 0V60M36 0V60M48 0V60M60 0V60M72 0V60M84 0V60" stroke="#FECACA" strokeOpacity=".10" />
      <circle cx="16" cy="45" r="7" fill="none" stroke="#ff2a55" strokeWidth="1.8" />
      <path d="M12 41L20 49M20 41L12 49" stroke="#991b1b" strokeWidth="1.4" strokeLinecap="round" />
      {[
        { x: 27, y: 38, scale: .34, color: '#991b1b' },
        { x: 36, y: 35, scale: .42, color: '#a91c27' },
        { x: 45, y: 31, scale: .50, color: '#dc2626' },
        { x: 54, y: 27, scale: .58, color: '#dc2626' },
        { x: 63, y: 23, scale: .66, color: '#991b1b' },
        { x: 72, y: 19, scale: .74, color: '#dc2626' },
        { x: 81, y: 15, scale: .82, color: '#991b1b' },
      ].map(({ x, y, scale, color }, i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${scale})`} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="24" cy="8" r="4" stroke="#ff2a55" />
          <path d="M21 14H27C27 17 27 19 29.5 21.5L34 30C35 32 34 33 32 33H16C14 33 13 32 14 30L18.5 21.5C21 19 21 17 21 14Z" stroke="#fde047" strokeOpacity=".72" />
          <path d="M15 34H33C35 34 36 36 35 38H13C12 36 13 34 15 34Z" />
        </g>
      ))}
      <path d="M18 45L78 23" stroke="#ff2a55" strokeWidth=".8" strokeLinecap="round" strokeDasharray="2 4" opacity=".45" />
    </svg>
  )
}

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

              <article className="space-y-2 border-t border-border pt-3">
                <strong className="block font-display text-sm">Анимация движения фигур</strong>
                <div className="grid grid-cols-1 gap-2">
                  {[
                    { id: 'standard' as const, title: 'Стандартный', desc: 'Обычный плавный ход', preview: null },
                    { id: 'sandevistan' as const, title: 'Эффект Сандевистан', desc: 'Неоновый след при движении', preview: <SandevistanPreview /> },
                    { id: 'king_crimson' as const, title: 'Вырезанное время (King Crimson)', desc: 'Багровые раскадровки и скачок', preview: <KingCrimsonPreview /> },
                  ].map((mode) => {
                    const active = (settings.movementEffect ?? (settings.sandevistan ? 'sandevistan' : 'standard')) === mode.id
                    return (
                      <button
                        key={mode.id}
                        type="button"
                        onClick={() => onChange({ movementEffect: mode.id, sandevistan: mode.id === 'sandevistan' })}
                        className={cn(
                          'flex min-h-16 w-full items-center gap-3 rounded-xl border-2 p-3 text-left transition',
                          active ? 'border-primary bg-primary/15' : 'border-border bg-popover/60',
                        )}
                      >
                        {mode.preview ?? (
                          <span className="grid size-12 shrink-0 place-items-center rounded-lg border border-white/20 bg-slate-800/80 text-lg text-white" aria-hidden="true">♟</span>
                        )}
                        <span className="min-w-0 flex-1">
                          <span className="block font-semibold text-foreground">{mode.title}</span>
                          <small className="mt-0.5 block text-[10px] leading-tight text-muted-foreground">{mode.desc}</small>
                        </span>
                        <span className={cn('size-4 shrink-0 rounded-full border-2', active ? 'border-primary bg-primary' : 'border-muted-foreground')} />
                      </button>
                    )
                  })}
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
