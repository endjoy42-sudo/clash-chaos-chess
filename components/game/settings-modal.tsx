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
}: {
  open: boolean
  onClose: () => void
  settings: GameSettings
  onChange: (patch: Partial<GameSettings>) => void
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
  const showCreator = clickCount >= 5 || isCreator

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
              Темы и Настройки
            </h2>
          </span>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="size-5" />
          </Button>
        </header>

        <section className="mt-3 flex-1 space-y-4 overflow-y-auto pr-1 text-xs">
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
            <strong className="block font-display text-sm">Значок у ника (Flair)</strong>
            <ul className="grid grid-cols-3 gap-2">
              {FLAIRS.map((f) => (
                <li key={f.id}>
                  <button
                    type="button"
                    onClick={() => onChange({ flair: f.icon })}
                    className={cn(
                      'flex w-full items-center gap-1.5 rounded-xl border-2 p-2 text-left transition',
                      settings.flair === f.icon ? 'border-amber-400 bg-amber-500/20' : 'border-border bg-popover/60',
                    )}
                  >
                    <span className="text-base">{f.icon}</span>
                    <span className="truncate font-medium">{f.label}</span>
                  </button>
                </li>
              ))}
            </ul>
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
            <strong className="block font-display text-sm">Настройки игры (как на Chess.com)</strong>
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
            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-border bg-popover/60 p-3">
              <span>Эффект Sandevistan (следы при перетаскивании)</span>
              <input
                type="checkbox"
                checked={settings.sandevistan}
                onChange={(e) => onChange({ sandevistan: e.target.checked })}
                className="size-4 accent-amber-400"
              />
            </label>
          </article>

          <article className="space-y-2 border-t border-border pt-3">
            <div className="flex items-center justify-between rounded-xl border border-border bg-popover/60 p-3">
              <span className="text-muted-foreground">ID игрока: <strong className="text-foreground">{profile.playerId}</strong></span>
              <Button
                size="sm"
                variant="outline"
                className="h-7 text-[11px]"
                onClick={() => {
                  navigator.clipboard?.writeText(profile.playerId)
                  setStatusMsg('ID скопирован!')
                  setTimeout(() => setStatusMsg(''), 2000)
                }}
              >
                Скопировать ID
              </Button>
            </div>

            {showCreator && (
              <div className="space-y-2.5 rounded-xl border-2 border-amber-500/50 bg-amber-500/10 p-3">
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
