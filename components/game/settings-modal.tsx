'use client'
import { ImagePlus, Palette, Trash2, X } from 'lucide-react'
import { useRef } from 'react'
import { Button } from '@/components/ui/button'
import { ARENA_BACKGROUNDS, type ArenaBgId, BOARD_THEMES, type BoardThemeId, FLAIRS, type GameSettings, SOUND_THEMES } from '@/lib/chaos/settings'
import { compressImage } from '@/lib/chaos/storage'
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
            <h2 className="font-display text-lg">Темы и Настройки</h2>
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
