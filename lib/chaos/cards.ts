import type { CardId, Rarity } from './types'

export interface CardDef {
  id: CardId
  name: string
  rarity: Rarity
  group: 'pawn' | 'major' | 'king'
  description: string
}

export const RARITY_LABEL: Record<Rarity, string> = {
  common: 'Обычная',
  rare: 'Редкая',
  epic: 'Эпическая',
  champion: 'Чемпион',
}

export const CARDS: CardDef[] = [
  {
    id: 'barbarian_barrel',
    name: 'Варварская бочка',
    rarity: 'rare',
    group: 'pawn',
    description:
      'Ваша пешка перекатывается через вражескую фигуру впереди (прямо или по диагонали) на пустое поле за ней. Перепрыгнутая пешка уничтожается, фигуры выживают. Нельзя на поле превращения.',
  },
  {
    id: 'guard_shields',
    name: 'Щиты Стражей',
    rarity: 'epic',
    group: 'pawn',
    description:
      'До 3 ваших пешек получают постоянный щит на 1 удар. Пешки, кони, слоны и короли отскакивают назад (ход окончен). Только ферзь и ладья пробивают щит.',
  },
  {
    id: 'royal_recruits',
    name: 'Королевские рекруты',
    rarity: 'common',
    group: 'pawn',
    description: 'Все ваши пешки получают временный щит на 1 удар (те же правила отскока) на 3 полных круга.',
  },
  {
    id: 'bandit_dash',
    name: 'Рывок Бандитки',
    rarity: 'epic',
    group: 'pawn',
    description:
      'Пешка в этот ход делает рывок: со стартовой горизонтали — 2 пустых поля вперёд + взятие по диагонали, иначе 1 поле + взятие. Нельзя на поле превращения.',
  },
  {
    id: 'miner',
    name: 'Шахтёр',
    rarity: 'epic',
    group: 'pawn',
    description: 'Пешка зарывается и выныривает на любом пустом поле вашей половины доски (до центральной линии).',
  },
  {
    id: 'elixir_golem',
    name: 'Эликсирный голем',
    rarity: 'rare',
    group: 'pawn',
    description: 'Пометьте пешку. Если враг её возьмёт, вы сразу получаете бонусную карту (или следующая раздача ближе на 2 хода).',
  },
  {
    id: 'royal_ghost',
    name: 'Королевский призрак',
    rarity: 'epic',
    group: 'pawn',
    description:
      'Пешка становится невидимой на 2 круга. Если в этот ход она берёт фигуру — уничтожает вражеские пешки на 3 полях перед собой.',
  },
  {
    id: 'lumberjack',
    name: 'Дровосек',
    rarity: 'epic',
    group: 'pawn',
    description:
      'Пометьте пешку. Когда она погибнет, на поле остаётся «Лужа Ярости» на 2 круга: ваша фигура, вставшая на неё, получает бонусный ход.',
  },
  {
    id: 'spirit_empress',
    name: 'Императрица Духов',
    rarity: 'champion',
    group: 'pawn',
    description: 'Пешка на вашей половине доски превращается в коня.',
  },
  {
    id: 'ronin',
    name: 'Стойка Ронина',
    rarity: 'champion',
    group: 'pawn',
    description:
      'На 1 круг пешка парирует: конь, слон, ладья или ферзь, пытающиеся её взять, уничтожаются сами. Против пешки парирование не работает.',
  },
  {
    id: 'prince',
    name: 'Принц',
    rarity: 'epic',
    group: 'major',
    description: 'Ваш конь, слон или ладья делает 2 хода подряд в этот ход (бонусный прыжок не может бить короля).',
  },
  {
    id: 'dark_prince',
    name: 'Тёмный Принц',
    rarity: 'epic',
    group: 'major',
    description: 'Когда конь, слон или ладья берёт фигуру в этот ход, булава уничтожает вражеские пешки слева и справа от поля приземления.',
  },
  {
    id: 'witch',
    name: 'Ведьма-бабуля',
    rarity: 'epic',
    group: 'major',
    description: 'Если фигура в этот ход возьмёт пешку, та возрождается рядом как ваш конь.',
  },
  {
    id: 'musketeer',
    name: 'Эво Мушкетёр',
    rarity: 'rare',
    group: 'major',
    description:
      'Вместо хода ваш слон стреляет по открытой диагонали и уничтожает первую вражескую фигуру (не короля), оставаясь на месте.',
  },
  {
    id: 'magic_archer',
    name: 'Волшебный лучник',
    rarity: 'epic',
    group: 'major',
    description:
      'Любая фигура (кроме короля): при взятии стрела пробивает 1 поле за целью и уничтожает фигуру позади (если хотя бы одна из двух — пешка).',
  },
  {
    id: 'boss_bandit',
    name: 'Главная Бандитка',
    rarity: 'champion',
    group: 'major',
    description: 'Ваш конь, слон или ладья ходит или бьёт, а затем мгновенно возвращается на исходное поле.',
  },
  {
    id: 'elixir_collector',
    name: 'Сборщик эликсира',
    rarity: 'rare',
    group: 'major',
    description:
      'Нельзя под шахом. Пропустите ход сейчас — в следующий ход сделаете 2 хода подряд. Если соперник объявит вам шах, сборщик разрушится.',
  },
  {
    id: 'mirror',
    name: 'Зеркало',
    rarity: 'epic',
    group: 'major',
    description: 'Создаёт фиолетовый клон фигуры на зеркальном поле (c3 → f3), если оно пусто. Клон живёт 2 круга.',
  },
  {
    id: 'mighty_miner',
    name: 'Могучий Шахтёр',
    rarity: 'champion',
    group: 'major',
    description:
      'Любая офицерская фигура (конь, слон, ладья, ферзь) оставляет на исходном поле бомбу с таймером 3. В 0 она взрывается в зоне 3×3 и уничтожает всё, кроме королей.',
  },
  {
    id: 'little_prince',
    name: 'Маленький Принц',
    rarity: 'champion',
    group: 'king',
    description: 'Если ваш ферзь жив — телепортируйте его на любое пустое поле вокруг вашего короля.',
  },
  {
    id: 'skeleton_king',
    name: 'Король Скелетов',
    rarity: 'champion',
    group: 'king',
    description: 'До 3 пешек-скелетов появляются на пустых полях вокруг вашего короля на 2 круга.',
  },
  {
    id: 'goblinstein',
    name: 'Гоблинштейн',
    rarity: 'champion',
    group: 'king',
    description: 'Ладья на одной линии с королём: электрическая дуга оглушает все вражеские фигуры между ними на 1 круг.',
  },
  {
    id: 'heroic_queen',
    name: 'Героический Ферзь',
    rarity: 'champion',
    group: 'king',
    description:
      '«Плащ»: ферзь невидим 1 круг и ходит дважды. Или «Цепной рывок»: после взятия пешки ферзь цепочкой бьёт до 3 соседних пешек.',
  },
  {
    id: 'valkyrie',
    name: 'Валькирия',
    rarity: 'epic',
    group: 'major',
    description: 'Выберите фигуру: при взятии в этот ход она круговым ударом сносит вражеские пешки на соседних по прямой клетках.',
  },
  {
    id: 'the_log',
    name: 'Бревно',
    rarity: 'rare',
    group: 'major',
    description: 'Выберите вертикаль: бревно прокатывается вперёд, отталкивая вражеские пешки на 1 клетку назад и сбивая щиты.',
  },
  {
    id: 'goblin_curse',
    name: 'Гоблинское Проклятие',
    rarity: 'epic',
    group: 'major',
    description: 'Выберите фигуру: при взятии в этот ход на соседнем пустом поле появляется ваша новая пешка.',
  },
  {
    id: 'tornado',
    name: 'Торнадо',
    rarity: 'epic',
    group: 'major',
    description: 'Выберите клетку: вражеские пешки и лёгкие фигуры вокруг стягиваются на 1 поле ближе к центру вихря.',
  },
  {
    id: 'ice_spirit',
    name: 'Ледяной Дух',
    rarity: 'common',
    group: 'pawn',
    description: 'Выберите пешку, коня или слона: при взятии в этот ход замораживает соседнюю вражескую фигуру на 1 круг.',
  },
  {
    id: 'graveyard',
    name: 'Кладбище',
    rarity: 'epic',
    group: 'major',
    description: 'Выберите клетку: на 2 соседних пустых полях поднимаются временные пешки-скелеты на 2 круга.',
  },
  {
    id: 'hog_rider',
    name: 'Всадник на Кабане',
    rarity: 'rare',
    group: 'major',
    description: 'Конь или ладья перепрыгивает через 1 любую фигуру по прямой на пустое поле за ней.',
  },
  {
    id: 'inferno_dragon',
    name: 'Пламенный Дракон',
    rarity: 'epic',
    group: 'major',
    description: 'Выберите слона или ладью: в этот ход её взятие пробивает любой щит и стойку Ронина.',
  },
]

export const CARD_MAP: Record<CardId, CardDef> = Object.fromEntries(CARDS.map((c) => [c.id, c])) as Record<
  CardId,
  CardDef
>
