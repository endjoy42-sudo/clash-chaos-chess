import{readFileSync as R,existsSync as E}from'node:fs'
let ok=0,bad=0
const T=(f,s,w=true)=>{try{const has=R(f,'utf8').includes(s);if(has===w)ok++;else{bad++;console.log('✗',f,'→',String(s).slice(0,52),w?'(нет)':'(осталось)')}}catch{bad++;console.log('✗ нет файла',f)}}
const F=(f)=>{if(E(f))ok++;else{bad++;console.log('✗ нет файла',f)}}
const L='components/game/lobby-screen.tsx',S='app/api/social/route.ts',B='components/game/chess-board.tsx'
T(B,'autoQueen?: boolean');T(B,'autoQueen = false,');T(B,'if (autoQueen && cands.some')
T('components/game/game-sidebar.tsx','state.drawIn[viewColor]');T('components/game/game-sidebar.tsx','state.drawIn[state.turn]',false)
T('components/game/review-dialog.tsx','entry.color ?? turnGuess');T('components/game/review-dialog.tsx','const accOf');T('components/game/review-dialog.tsx','mover, text: entry.text')
T(L,'const box = data.box');T(L,'joinCode');T(L,'Код комнаты:');T(L,'Создать комнату по коду')
T(L,'modeCategory: m.id');T(L,"modeCategory: 'bullet'");T(L,"modeCategory: 'blitz'");T(L,"modeCategory: 'rapid'")
T(L,'tma-safe-top');T(L,'copyText');T(L,'pt-24',false)
T(S,'friends: string[]');T(S,'requireTg');T(S,'myBox.friends ??= []');T(S,'(targetBox.friends ?? []).includes(myId)');T(S,'myBox.friends = myBox.friends.filter')
T('app/api/profile/route.ts','requireTg')
T('components/game/friends-tab.tsx','let changed = false');T('components/game/friends-tab.tsx','copyText')
T('components/game/profile-tab.tsx','copyText')
T('components/game/support-modal.tsx','/api/support')
T('components/tma-provider.tsx','X-TG-Init-Data');T('components/tma-provider.tsx','BackButton')
T('app/layout.tsx','TmaProvider');T('app/layout.tsx','telegram-web-app.js');T('app/layout.tsx','31 карта')
F('app/api/support/route.ts');F('lib/chaos/tg-auth.ts');F('lib/chaos/clipboard.ts')
console.log(`UI/соц: ${ok} ✓ / ${bad} ✗`);process.exit(bad?1:0)
