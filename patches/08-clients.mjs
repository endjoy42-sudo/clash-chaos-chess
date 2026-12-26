import { P } from './_p.mjs'
const imp = ["import { cn } from '@/lib/utils'", "import { copyText } from '@/lib/chaos/clipboard'\nimport { cn } from '@/lib/utils'"]
P('components/game/friends-tab.tsx', [
imp,
[/const merged = \[\.\.\.profile\.friends\.filter\(\(f\) => !removed\.has\(f\.id\)\)\]\nfor \(const af of box\.acceptedFriends \|\| \[\]\) if \(!merged\.some\(\(m\) => m\.id === af\.id\)\) merged\.unshift\(af\)\nif \(merged\.length !== profile\.friends\.length\) \{/,
`let changed = false
const merged = profile.friends.filter((f) => { if (removed.has(f.id)) { changed = true; return false } return true })
for (const af of box.acceptedFriends || []) if (!merged.some((m) => m.id === af.id)) { merged.unshift(af); changed = true }
if (changed) {`],
["onClick={() => { navigator.clipboard?.writeText(profile.playerId); setCopied(true); setTimeout(() => setCopied(false), 1500) }}",
"onClick={() => { copyText(profile.playerId).then((ok) => { setCopied(ok); setTimeout(() => setCopied(false), 1500) }) }}"],
])
P('components/game/profile-tab.tsx', [
imp,
[/navigator\.clipboard\?\.writeText\(profile\.playerId\)\nsetCopied\(true\)\nsetTimeout\(\(\) => setCopied\(false\), 1500\)/,
"copyText(profile.playerId).then((ok) => { setCopied(ok); setTimeout(() => setCopied(false), 1500) })"],
])
P('components/game/lobby-screen.tsx', [
imp,
["navigator.clipboard?.writeText(`Clash Chaos Chess ID: ${profile.playerId}`); setCopiedProfile(true); setTimeout(() => setCopiedProfile(false), 1600)",
"copyText(`Clash Chaos Chess ID: ${profile.playerId}`).then((ok) => { setCopiedProfile(ok); setTimeout(() => setCopiedProfile(false), 1600) })"],
])
P('components/game/support-modal.tsx', [
["onSubmit={(e) => { e.preventDefault(); if (!msg.trim()) return; setSent(true); setMsg('') }}",
"onSubmit={async (e) => { e.preventDefault(); if (!msg.trim()) return; try { const r = await fetch('/api/support', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: msg.trim() }) }); if (r.ok) { setSent(true); setMsg('') } } catch {} }}"],
])
