import { P } from './_p.mjs'
P('lib/chaos/settings.ts', [
[/timeControl: TimeControlId\n/, "timeControl: TimeControlId\nmodeCategory: 'chaos' | 'bullet' | 'blitz' | 'rapid'\n"],
[/timeControl: ['"]none['"],\n/, "timeControl: 'none',\nmodeCategory: 'chaos',\n"],
])
P('app/layout.tsx', [
["import './globals.css'", "import { TmaProvider } from '@/components/tma-provider'\nimport Script from 'next/script'\nimport './globals.css'"],
['<body className="antialiased">', '<body className="antialiased">\n<Script src="https://telegram.org/js/telegram-web-app.js" strategy="beforeInteractive" />\n<TmaProvider />'],
['24 карты', '31 карта'],
])
