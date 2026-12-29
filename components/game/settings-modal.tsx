'use client'
import { NewYearPreviewModal } from './newyear-pieces'
import { ChatWheelEditor } from './chat-wheel-editor'
import { ImagePlus, Palette, Trash2, X } from 'lucide-react'
import { useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { ARENA_BACKGROUNDS, type ArenaBgId, BOARD_THEMES, type BoardThemeId, type GameSettings, SOUND_THEMES } from '@/lib/chaos/settings'
import { compressImage } from '@/lib/chaos/storage'
import { cn } from '@/lib/utils'
import { AccountLinkCard } from './account-link-card'

const ANGLES = [-90, -30, 30, 90, 150, -150]
const DEF_SLOTS = ['Удачи! 🍀', 'Отличный ход! 👏', 'Ну и ну! 😲', 'Хорошая игра! 🤝', 'Спасибо! 👑', 'Упс! 😅']
const EXTRA_PHRASES = ['GGWP', 'Watch demo', ...DEF_SLOTS]

export function SettingsModal({ open, onClose, settings, onChange, mode = 'visual' }: { open: boolean; onClose: () => void; settings: GameSettings; onChange: (patch: Partial<GameSettings>) => void; mode?: 'visual' | 'game' }) {
  const bgInputRef = useRef<HTMLInputElement>(null)
  const [showAllEffects, setShowAllEffects] = useState(false)
  const [showAllBoards, setShowAllBoards] = useState(false)
  const [previewNewYear, setPreviewNewYear] = useState(false)
  const holdTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [dragPhrase, setDragPhrase] = useState<string | null>(null)
  const [dragFromSlot, setDragFromSlot] = useState<number | null>(null)

  if (!open) return null
  const chatSlots = Array.from({ length: 6 }, (_, i) => settings.quickPhrases?.[i] ?? DEF_SLOTS[i])

  async function handleCustomBg(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    try { onChange({ arenaBg: 'custom', customBg: await compressImage(file, 1080, 1920, 0.78) }) } catch {}
  }

  return (
    <>
    <section className="fixed inset-0 z-50 flex items-center justify-center bg-popover/90 p-3 tma-safe-top tma-safe-bottom backdrop-blur-xs">
      <article className="flex max-h-[88dvh] w-full max-w-lg flex-col rounded-2xl border-2 border-primary bg-card p-4 shadow-2xl">
        <header className="flex items-center justify-between border-b border-border pb-3">
          <span className="flex items-center gap-2"><Palette className="size-5 text-primary" /><h2 className="font-display text-lg">{mode === 'visual' ? 'Темы, фигуры и звук' : 'Настройки игры'}</h2></span>
          <Button variant="ghost" size="sm" onClick={onClose}><X className="size-5" /></Button>
        </header>
        <section className="mt-3 flex-1 space-y-4 overflow-y-auto pr-1 text-xs">
          {mode === 'visual' && (
            <>
              <article className="space-y-2">
                <strong className="block font-display text-sm">Тема шахматной доски</strong>
                <ul className="grid grid-cols-2 gap-2">
                  {(Object.keys(BOARD_THEMES) as BoardThemeId[]).slice(0, showAllBoards ? undefined : 4).map((id) => {
                    const t = BOARD_THEMES[id]
                    return <li key={id}><button type="button" onClick={() => onChange({ boardTheme: id })} className={cn('flex w-full items-center gap-2.5 rounded-xl border-2 p-2.5 text-left transition', settings.boardTheme === id ? 'border-primary bg-primary/15' : 'border-border bg-popover/60')}>{id === 'frozen' ? <img src="/boards/frozen.png" alt="Замёрзший лёд" className="size-7 shrink-0 rounded border border-sky-300/60 object-cover" /> : <span className="grid size-7 shrink-0 grid-cols-2 overflow-hidden rounded border border-black/40"><span style={{ background: t.light }} /><span style={{ background: t.dark }} /><span style={{ background: t.dark }} /><span style={{ background: t.light }} /></span>}<span className="font-semibold text-foreground">{t.name}</span></button></li>
                  })}
                </ul>
                <button type="button" onClick={() => setShowAllBoards((v) => !v)} className="w-full rounded-xl border border-amber-400/50 bg-popover/90 py-1.5 font-display text-xs text-amber-300">{showAllBoards ? 'Свернуть доски ▲' : 'Все доски ▼'}</button>
              </article>

              <article className="space-y-2 border-t border-border pt-3">
                <div className="flex items-center justify-between">
                  <strong className="block font-display text-sm">Скины на шахматы</strong>
                  <span className="text-[10px] text-muted-foreground">Зажми скин для предпросмотра</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => onChange({ pieceSkin: 'classic' })}
                    className={cn('flex items-center gap-2.5 rounded-xl border-2 p-2.5 text-left transition', (settings.pieceSkin ?? 'classic') === 'classic' ? 'border-primary bg-primary/15' : 'border-border bg-popover/60')}
                  >
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-slate-900 text-xl">♟️</span>
                    <span className="min-w-0">
                      <strong className="block font-display text-xs text-foreground">Классические</strong>
                      <small className="text-[10px] text-muted-foreground">Стандартный набор</small>
                    </span>
                  </button>

                  <button
                    type="button"
                    onContextMenu={(e) => e.preventDefault()}
                    onPointerDown={() => {
                      holdTimerRef.current = setTimeout(() => {
                        setPreviewNewYear(true)
                        holdTimerRef.current = null
                      }, 340)
                    }}
                    onPointerUp={() => {
                      if (holdTimerRef.current) {
                        clearTimeout(holdTimerRef.current)
                        holdTimerRef.current = null
                        onChange({ pieceSkin: 'newyear' })
                      }
                    }}
                    onPointerLeave={() => {
                      if (holdTimerRef.current) { clearTimeout(holdTimerRef.current); holdTimerRef.current = null }
                    }}
                    className={cn('flex items-center gap-2.5 rounded-xl border-2 p-2.5 text-left transition select-none', settings.pieceSkin === 'newyear' ? 'border-sky-400 bg-sky-500/20 text-sky-100' : 'border-border bg-popover/60')}
                  >
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-sky-400/50 bg-[#12263a]">
                      <img src="/skins/newyear/wp.png" alt="Новогодние" className="size-8 object-contain" />
                    </span>
                    <span className="min-w-0">
                      <strong className="block font-display text-xs text-foreground">Новогодние</strong>
                      <small className="text-[10px] text-sky-300">Зажми — обзор доски</small>
                    </span>
                  </button>
                </div>
              </article>
              <article className="space-y-2">
                <div className="flex items-center justify-between"><strong className="font-display text-sm">Фон приложения и арены</strong><input ref={bgInputRef} type="file" accept="image/*" onChange={handleCustomBg} className="hidden" /><Button size="sm" variant="outline" className="h-7 border-primary/60 text-[11px]" onClick={() => bgInputRef.current?.click()}><ImagePlus className="size-3.5 text-primary" />Свой фон</Button></div>
                <ul className="grid grid-cols-2 gap-2">
                  {(Object.keys(ARENA_BACKGROUNDS) as ArenaBgId[]).filter((id) => id !== 'custom' || Boolean(settings.customBg)).map((id) => {
                    const bg = ARENA_BACKGROUNDS[id]
                    return <li key={id}><button type="button" onClick={() => onChange({ arenaBg: id })} className={cn('flex w-full items-center gap-2 rounded-xl border-2 p-2.5 text-left transition', settings.arenaBg === id ? 'border-primary bg-primary/15' : 'border-border bg-popover/60')}><span className="size-6 shrink-0 rounded-md border border-white/20 bg-slate-900 bg-cover bg-center" style={id === 'custom' && settings.customBg ? { backgroundImage: `url(${settings.customBg})` } : { background: bg.style || undefined }} /><span className="min-w-0 flex-1 truncate font-semibold text-foreground">{bg.name}</span></button></li>
                  })}
                </ul>
                {settings.arenaBg === 'custom' && settings.customBg && (
                  <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-popover/70 px-3 py-2">
                    <span className="shrink-0 text-muted-foreground">Затемнение: {settings.bgDim}%</span>
                    <input type="range" min={15} max={100} value={settings.bgDim} onChange={(e) => onChange({ bgDim: Number(e.target.value) })} className="w-full accent-amber-400" />
                    <button type="button" onClick={() => onChange({ arenaBg: 'default', customBg: undefined })} className="text-rose-400"><Trash2 className="size-4" /></button>
                  </div>
                )}
              </article>
              <article className="space-y-2">
                <strong className="block font-display text-sm">Звуковая тема</strong>
                <ul className="grid grid-cols-3 gap-2">
                  {SOUND_THEMES.map((st) => <li key={st.id}><button type="button" onClick={() => onChange({ soundTheme: st.id })} className={cn('flex w-full flex-col rounded-xl border-2 p-2 text-left transition', settings.soundTheme === st.id ? 'border-primary bg-primary/15' : 'border-border bg-popover/60')}><span className="font-semibold text-foreground">{st.label}</span><small className="text-[10px] text-muted-foreground">{st.desc}</small></button></li>)}
                </ul>
              </article>
              <article className="space-y-2.5 border-t border-border pt-3">
                <strong className="block font-display text-sm">Эффекты при перетаскивании</strong>
                <div className="relative">
                  <div className={cn('grid grid-cols-2 gap-2', !showAllEffects && 'max-h-[215px] overflow-hidden')}>
                    <button type="button" onClick={() => onChange({ sandevistan: false })} className={cn('flex flex-col overflow-hidden rounded-xl border-2 text-center', !settings.sandevistan ? 'border-primary bg-primary/15' : 'border-border text-muted-foreground')}><div className="flex h-16 w-full items-center justify-center border-b border-border/50"><span className="text-xs opacity-40">Без эффекта</span></div><span className="p-1.5 font-display text-[11px]">Обычный</span></button>
                    <button type="button" onClick={() => onChange({ sandevistan: true, trailStyle: 'sandevistan' })} className={cn('flex flex-col overflow-hidden rounded-xl border-2 text-center', settings.sandevistan && settings.trailStyle === 'sandevistan' ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200' : 'border-border bg-popover/60')}><div className="h-16 w-full overflow-hidden border-b border-border/50 bg-emerald-950"><img src="/cards/sandevistan.png" alt="Сандевистан" className="size-full object-cover" /></div><span className="p-1.5 font-display text-[11px]">Сандевистан</span></button>
                    <button type="button" onClick={() => onChange({ sandevistan: true, trailStyle: 'crimson' })} className={cn('flex flex-col overflow-hidden rounded-xl border-2 text-center', settings.sandevistan && (settings.trailStyle ?? 'crimson') === 'crimson' ? 'border-rose-500 bg-rose-950/60 text-rose-200' : 'border-border bg-popover/60')}><div className="h-16 w-full overflow-hidden border-b border-border/50 bg-[#1a0408]"><img src="/cards/crimson.png" alt="Кинг Кримсон" className="size-full object-cover" /></div><span className="p-1.5 font-display text-[11px]">Кинг Кримсон</span></button>
                    <button type="button" onClick={() => onChange({ sandevistan: true, trailStyle: 'emperor' })} className={cn('flex flex-col overflow-hidden rounded-xl border-2 text-center', settings.sandevistan && settings.trailStyle === 'emperor' ? 'border-amber-400 bg-amber-500/20 text-amber-200' : 'border-border bg-popover/60')}><div className="flex h-20 w-full items-center justify-center overflow-hidden border-b border-border/50 bg-amber-950/50"><img src="/cards/emperor.png" alt="Нимб Императора" className="h-full w-full object-cover object-[50%_22%]" /></div><span className="p-1.5 font-display text-[11px]">Нимб Императора</span></button>
                    <button type="button" onClick={() => onChange({ sandevistan: true, trailStyle: 'pucci' })} className={cn('flex flex-col overflow-hidden rounded-xl border-2 text-center', settings.sandevistan && settings.trailStyle === 'pucci' ? 'border-amber-300 bg-amber-500/20 text-amber-100' : 'border-border bg-popover/60')}><div className="h-16 w-full overflow-hidden border-b border-border/50 bg-slate-900"><img src="/cards/pucci.png" alt="Made in Heaven" className="size-full object-cover" /></div><span className="p-1.5 font-display text-[11px]">Made in Heaven</span></button>
                    <button type="button" onClick={() => onChange({ sandevistan: true, trailStyle: 'gravity' })} className={cn('flex flex-col overflow-hidden rounded-xl border-2 text-center', settings.sandevistan && settings.trailStyle === 'gravity' ? 'border-indigo-400 bg-indigo-500/20 text-indigo-200' : 'border-border bg-popover/60')}><div className="flex h-20 w-full items-center justify-center overflow-hidden border-b border-border/50 bg-indigo-950/70"><span className="text-2xl">♾️</span></div><span className="p-1.5 font-display text-[11px]">Бесконечность</span></button>
                  </div>
                  {!showAllEffects && <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-card via-card/85 to-transparent" />}
                </div>
                <button type="button" onClick={() => setShowAllEffects((v) => !v)} className="w-full rounded-xl border border-amber-400/50 bg-popover/90 py-2 font-display text-xs text-amber-300">
                  {showAllEffects ? 'Свернуть эффекты ▲' : 'Развернуть все эффекты ▼'}
                </button>
              </article>
              <article className="space-y-2.5 border-t border-border pt-3">
                <strong className="block font-display text-sm">Чат</strong>
                <ChatWheelEditor slots={chatSlots} onChange={(next) => onChange({ quickPhrases: next })} />
              </article>
            </>
          )}
          {mode === 'game' && (
            <article className="space-y-2">
              <label className="flex cursor-pointer items-center justify-between rounded-xl border border-border bg-popover/60 p-3">
                <span>Предходы (Premoves) во время хода соперника</span><input type="checkbox" checked={settings.premoves} onChange={(e) => onChange({ premoves: e.target.checked })} className="size-4 accent-amber-400" />
              </label>
              <label className="flex cursor-pointer items-center justify-between rounded-xl border border-border bg-popover/60 p-3">
                <span>Автоматически превращать пешку в Ферзя</span><input type="checkbox" checked={settings.autoQueen} onChange={(e) => onChange({ autoQueen: e.target.checked })} className="size-4 accent-amber-400" />
              </label>
              <AccountLinkCard onProfileLoaded={() => window.location.reload()} />
            </article>
          )}
        </section>
        <footer className="mt-3 flex justify-end border-t border-border pt-3"><Button onClick={onClose} className="font-display">Готово</Button></footer>
      </article>
    </section>
      <NewYearPreviewModal open={previewNewYear} onClose={() => setPreviewNewYear(false)} />
    </>
  )
}
