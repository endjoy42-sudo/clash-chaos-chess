'use client'
import { BookOpen, CheckCircle2, LifeBuoy, Send, X } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'

export function SupportModal({ open, onClose, playerId }: { open: boolean; onClose: () => void; playerId?: string }) {
  const [msg, setMsg] = useState('')
  const [sent, setSent] = useState(false)
  if (!open) return null
  return (
    <section className="fixed inset-0 z-50 flex items-center justify-center bg-popover/90 tma-safe-top tma-safe-bottom p-3 backdrop-blur-xs">
      <article className="flex max-h-[88dvh] w-full max-w-lg flex-col rounded-2xl border-2 border-primary bg-card p-4 shadow-2xl">
        <header className="flex items-center justify-between border-b border-border pb-3">
          <span className="flex items-center gap-2"><LifeBuoy className="size-5 text-emerald-400" /><h2 className="font-display text-lg">Поддержка и Правила Арены</h2></span>
          <Button variant="ghost" size="sm" onClick={onClose}><X className="size-5" /></Button>
        </header>
        <section className="mt-3 flex-1 space-y-3 overflow-y-auto pr-1 text-xs leading-relaxed">
          <article className="rounded-xl border border-border bg-popover/70 p-3">
            <h3 className="mb-1 flex items-center gap-1.5 font-display text-sm text-primary"><BookOpen className="size-4" />Как работает Clash Chaos Chess?</h3>
            <ul className="list-disc space-y-1 pl-4 text-muted-foreground">
              <li><strong>Первые 10 полуходов:</strong> классический дебют без карт.</li>
              <li><strong>После 10-го полухода открывается ХАОС:</strong> игроки получают карты бойцов и заклинаний Clash Royale.</li>
              <li><strong>Защита фигур:</strong> синий купол <strong>ЩИТ</strong> спасает от одного взятия; красный контур <strong>ПАРИР</strong> контратакует нападающего.</li>
            </ul>
          </article>
          <article className="rounded-xl border border-border bg-popover/70 p-3">
            <h3 className="mb-1.5 font-display text-sm text-emerald-400">Сообщить об ошибке или предложить идею</h3>
            {sent ? (
              <p className="flex items-center gap-2 rounded-lg bg-emerald-500/20 p-3 text-emerald-300"><CheckCircle2 className="size-5 shrink-0" /><span>Обращение принято! Команда Арены рассмотрит его.</span></p>
            ) : (
              <form onSubmit={async (e) => { e.preventDefault(); if (!msg.trim()) return; try { const r = await fetch('/api/support', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: msg.trim(), playerId }) }); if (r.ok) { setSent(true); setMsg('') } } catch {} }} className="space-y-2">
                <textarea value={msg} onChange={(e) => setMsg(e.target.value)} rows={3} placeholder="Опиши проблему или идею..." className="w-full rounded-xl border-2 border-border bg-card p-2.5 text-xs outline-none focus:border-primary" />
                <Button type="submit" size="sm" className="font-display"><Send className="size-3.5" />Отправить</Button>
              </form>
            )}
          </article>
        </section>
      </article>
    </section>
  )
}
