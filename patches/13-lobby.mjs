import { P } from './_p.mjs'
P('components/game/lobby-screen.tsx', [
["import { cn } from '@/lib/utils'", "import { copyText } from '@/lib/chaos/clipboard'\nimport { cn } from '@/lib/utils'"],
[/const box = await res\.json\(\)/, "const data = await res.json()\nconst box = data.box"],
[/const \[copiedProfile, setCopiedProfile\] = useState\(false\)\n/, "const [copiedProfile, setCopiedProfile] = useState(false)\nconst [joinCode, setJoinCode] = useState('')\n"],
[/\{hostingCode && <p[\s\S]*?<\/p>\}/,
'{hostingCode && <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-400/50 bg-emerald-500/15 px-3 py-2 text-xs"><span>Код комнаты: <strong className="font-mono text-base tracking-widest text-emerald-300">{hostingCode}</strong></span><span className="flex gap-1.5"><Button size="sm" className="h-7 text-xs" onClick={() => copyText(hostingCode)}>Копировать</Button><Button size="sm" variant="ghost" className="h-7 text-xs" onClick={onCancelRoom}>Отмена</Button></span></div>}'],
[/Песочница карт<\/button>\n<\/div>\n\)\}/,
'Песочница карт</button>\n<button type="button" onClick={onHostRoom} className="col-span-2 flex items-center justify-center gap-2 rounded-2xl border border-emerald-400/50 bg-emerald-500/15 p-3 font-display text-xs text-emerald-300"><Swords className="size-4" />Создать комнату по коду</button>\n<div className="col-span-2 flex gap-2"><input value={joinCode} onChange={(e) => setJoinCode(e.target.value)} inputMode="numeric" maxLength={6} placeholder="Код комнаты друга" className="min-w-0 flex-1 rounded-xl border border-border bg-popover px-3 font-mono text-base outline-none focus:border-primary" /><Button className="font-display" onClick={() => joinCode.trim().length === 6 && onJoinRoom(joinCode)}>Войти</Button></div>\n</div>\n)}'],
[/onUpdateSettings\(\{ timeControl: t\.tc \}\)/, "onUpdateSettings({ timeControl: t.tc, modeCategory: m.id })"],
[/onUpdateSettings\(\{ timeControl: ['"]1m['"] \}\)/, "onUpdateSettings({ timeControl: '1m', modeCategory: 'bullet' })"],
[/onUpdateSettings\(\{ timeControl: ['"]3m['"] \}\)/, "onUpdateSettings({ timeControl: '3m', modeCategory: 'blitz' })"],
[/onUpdateSettings\(\{ timeControl: ['"]10m['"] \}\)/, "onUpdateSettings({ timeControl: '10m', modeCategory: 'rapid' })"],
[/onUpdateSettings\(\{ timeControl: ['"]none['"] \}\)/, "onUpdateSettings({ timeControl: 'none', modeCategory: 'chaos' })"],
[/px-3 pt-24/, "px-3 tma-safe-top"],
[/className="pt-24 flex/, 'className="tma-safe-top flex'],
[/navigator\.clipboard\?\.writeText\(`Clash Chaos Chess ID: \$\{profile\.playerId\}`\); setCopiedProfile\(true\); setTimeout\(\(\) => setCopiedProfile\(false\), 1600\)/,
"copyText(`Clash Chaos Chess ID: ${profile.playerId}`).then((ok) => { setCopiedProfile(ok); setTimeout(() => setCopiedProfile(false), 1600) })"],
])
