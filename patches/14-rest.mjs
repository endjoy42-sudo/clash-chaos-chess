import { P } from './_p.mjs'
P('components/game/chess-board.tsx', [
[/myColor\?: Color\npremove\?: Premove \| null/, "myColor?: Color\nautoQueen?: boolean\npremove?: Premove | null"],
[/myColor = 'w',\npremove = null,/, "myColor = 'w',\nautoQueen = false,\npremove = null,"],
[/if \(cands\.some\(\(m\) => m\.promotion\) \|\| \(isPromotionMove\(state, from, to\) && cands\.length > 1\)\) \{\nsetPromo\(\{ from, to \}\)\n\} else \{/,
"if (autoQueen && cands.some((m) => m.promotion)) {\nonMove(cands.find((m) => m.promotion === 'q') ?? cands[0])\n} else if (cands.some((m) => m.promotion) || (isPromotionMove(state, from, to) && cands.length > 1)) {\nsetPromo({ from, to })\n} else {"],
])
P('components/game/friends-tab.tsx', [
["import { cn } from '@/lib/utils'", "import { copyText } from '@/lib/chaos/clipboard'\nimport { cn } from '@/lib/utils'"],
[/const merged = \[\.\.\.[\s\S]*?if \(merged\.length !== [\s\S]*?\) \{/,
"let changed = false\nconst merged = profile.friends.filter((f) => { if (removed.has(f.id)) { changed = true; return false } return true })\nfor (const af of box.acceptedFriends || []) if (!merged.some((m) => m.id === af.id)) { merged.unshift(af); changed = true }\nif (changed) {"],
[/navigator\.clipboard\?\.writeText\(profile\.playerId\); setCopied\(true\); setTimeout\(\(\) => setCopied\(false\), 1500\)/,
"copyText(profile.playerId).then((ok) => { setCopied(ok); setTimeout(() => setCopied(false), 1500) })"],
])
P('app/api/social/route.ts', [
["import { NextResponse } from 'next/server'", "import { NextResponse } from 'next/server'\nimport { requireTg } from '@/lib/chaos/tg-auth'"],
[/removedIds: string\[\]\n/, "removedIds: string[]\nfriends: string[]\n"],
[/removedIds: \[\], privacy/, "removedIds: [], friends: [], privacy"],
[/const myBox = await kvGet<SocialBox>\(`social:\$\{myId\}`, emptyBox\(\)\)\n/, "const myBox = await kvGet<SocialBox>(`social:${myId}`, emptyBox())\nmyBox.friends ??= []\n"],
[/const targetBox = await kvGet<SocialBox>\(`social:\$\{targetId\}`, emptyBox\(\)\)\n/, "const targetBox = await kvGet<SocialBox>(`social:${targetId}`, emptyBox())\ntargetBox.friends ??= []\n"],
[/if \(!myId\) return NextResponse\.json\(\{ ok: false \}, \{ status: 400 \}\)\n/, "if (!myId) return NextResponse.json({ ok: false }, { status: 400 })\nconst guard = await requireTg(req, myId)\nif (guard) return guard\n"],
[/\nmyBox\.removedIds = myBox\.removedIds\.filter\(\(x\) => x !== targetId\)\n/, "\nmyBox.removedIds = myBox.removedIds.filter((x) => x !== targetId)\nif (!myBox.friends.includes(targetId)) myBox.friends.push(targetId)\n"],
[/\ntargetBox\.removedIds = targetBox\.removedIds\.filter\(\(x\) => x !== myId\)\n/, "\ntargetBox.removedIds = targetBox.removedIds.filter((x) => x !== myId)\nif (!targetBox.friends.includes(myId)) targetBox.friends.push(myId)\n"],
[/myBox\.acceptedFriends = myBox\.acceptedFriends\.filter\(\(f\) => f\.id !== targetId\)\n/, "myBox.acceptedFriends = myBox.acceptedFriends.filter((f) => f.id !== targetId)\nmyBox.friends = myBox.friends.filter((x) => x !== targetId)\n"],
[/targetBox\.acceptedFriends = targetBox\.acceptedFriends\.filter\(\(f\) => f\.id !== myId\)\n/, "targetBox.acceptedFriends = targetBox.acceptedFriends.filter((f) => f.id !== myId)\ntargetBox.friends = targetBox.friends.filter((x) => x !== myId)\n"],
[/const isFriend = targetBox\.acceptedFriends\.some\(\(f\) => f\.id === myId\)/, "const isFriend = (targetBox.friends ?? []).includes(myId) || targetBox.acceptedFriends.some((f) => f.id === myId)"],
])
P('components/game/support-modal.tsx', [
[/onSubmit=\{\(e\) => \{ e\.preventDefault\(\); if \(!msg\.trim\(\)\) return; setSent\(true\); setMsg\(''\) \}\}/,
"onSubmit={async (e) => { e.preventDefault(); if (!msg.trim()) return; try { const r = await fetch('/api/support', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: msg.trim() }) }); if (r.ok) { setSent(true); setMsg('') } } catch {} }}"],
])
