# ЖЁСТКИЕ ПРАВИЛА ПРОЕКТА CLASH CHAOS CHESS
1. НИКОГДА не изменять файлы `lib/chaos/engine.ts`, `lib/chaos/effects.ts`, `lib/chaos/reducer.ts`, `app/api/duel/route.ts` и `app/api/social/route.ts` без прямой команды пользователя.
2. Перед любой правкой выполнять `git add . && git commit -m "backup" -q 2>/dev/null || true`.
3. Вносить ТОЛЬКО минимальные точечные изменения под задачу, не переписывать компоненты целиком.
4. Не трогать глобальные фоны (`arenaStyle` в `chaos-game.tsx` и прозрачность `<main>` в `lobby-screen.tsx`).
5. После каждой правки обязательно запускать `npm run build` и проверять отсутствие ошибок.
