import type { H2HMap, PlayerProfile, PlayerRow, RoleInfo, TeamSplit } from '../types/player'

export function tier(h: number): [string, string] {
  if (h >= 1.5) return ['S', 'tier-s']
  if (h >= 1.1) return ['A', 'tier-a']
  if (h >= 0.8) return ['B', 'tier-b']
  if (h >= 0.6) return ['C', 'tier-c']
  return ['D', 'tier-d']
}

export function stdDev(arr: number[]): number {
  if (arr.length < 2) return 0
  const m = arr.reduce((a, b) => a + b, 0) / arr.length
  return Math.sqrt(arr.reduce((s, x) => s + (x - m) ** 2, 0) / (arr.length - 1))
}

const ROLES: Record<string, RoleInfo> = {
  'JAKE TYLER': {
    icon: '👑',
    role: 'Царь горы',
    tagline: 'Фраг-машина. Когда он в лобби — все остальные играют за второе место.',
  },
  НастоятельПрихода: {
    icon: '⚡',
    role: 'Разрушитель входов',
    tagline: 'Лучший энтри-фраггер лобби. 98 первых убийств — мужик просто заходит и всех выносит.',
  },
  'RT-M': {
    icon: '🔥',
    role: 'Гастролёр-терминатор',
    tagline: '4 матча — и уже в топ-3. Пришёл, увидел, нафрагал. Жаль, что редко заходит.',
  },
  Myrka: {
    icon: '🎯',
    role: 'Тихий убийца',
    tagline: 'Тащит из тени. Не самый громкий, но стабильно набирает фраги и имеет лучший хедшот.',
  },
  WeCanSick: {
    icon: '🏆',
    role: 'Мистер Победа',
    tagline: '84% винрейт — ему похуй на рейтинг, он просто побеждает. Командный клей.',
  },
  'килограмм нацвая': {
    icon: '🧱',
    role: 'Надёжный середняк',
    tagline: 'Стабильный как кирпич. Не рвёт, не якорит — просто делает свою работу.',
  },
  Ишакбаев: {
    icon: '🎲',
    role: 'Дикая карта',
    tagline: 'Может выдать 1.44 HLTV, а может 0.50. Лотерея в человеческом обличии.',
  },
  'patrick1199.ru': {
    icon: '😐',
    role: 'Рядовой',
    tagline: 'Ничем не выделяется, ничем не удивляет. Просто есть.',
  },
  'mr.Golova': {
    icon: '🎯',
    role: 'Подносчик снарядов',
    tagline: 'Вроде играет, вроде убивает, но чаще умирает. Зато 86 ассистов — поддержка есть.',
  },
  gorillach: {
    icon: '🦍',
    role: 'Горилла в тумане',
    tagline: 'Бегает, шумит, умирает. Иногда попадает. K/D 0.62 — больно смотреть, но дух не сломлен.',
  },
  'Word of Silence': {
    icon: '🤫',
    role: 'Молчаливый страдалец',
    tagline: 'Молчит и умирает. 20% винрейт. Мужик, может другую игру попробуешь?',
  },
  jackavix: {
    icon: '🐣',
    role: 'Новичок-энтузиаст',
    tagline: '8 матчей и K/D 0.56. Учится, старается, но пока что кормит.',
  },
  "Jaqen_H'ghar": {
    icon: '💀',
    role: 'Профессиональный смертник',
    tagline: '79 первых смертей — рекорд лобби. Заходит на сайт первым. Каждый. Раунд.',
  },
  Stifler: {
    icon: '⚓',
    role: 'Якорь команды',
    tagline: 'K/D 0.51, HLTV 0.58, зато 65% побед. Его тащат, а он не мешает — и на том спасибо.',
  },
  MR: {
    icon: '📉',
    role: 'Дно лобби',
    tagline: 'HLTV 0.56, KAST 50%. Половину раундов просто не существует. Нужна помощь.',
  },
}

export function getRole(name: string): RoleInfo {
  return ROLES[name] ?? { icon: '❓', role: 'Неизвестный боец', tagline: 'Данных недостаточно для вынесения приговора.' }
}

export function buildProfiles(players: PlayerRow[], h2h: H2HMap): PlayerProfile[] {
  return players.map((p) => {
    const hltvs = p.match_log.map((x) => x.HLTV)
    const s = stdDev(hltvs)
    const [t, tc] = tier(p.avg_HLTV)
    const role = getRole(p.name)

    let nemesis: PlayerProfile['nemesis'] = null
    let victim: PlayerProfile['victim'] = null
    const ph = h2h[p.name] ?? {}
    let maxD = 0
    let maxK = 0
    for (const [opp, st] of Object.entries(ph)) {
      if (st.deaths > maxD) {
        maxD = st.deaths
        nemesis = { name: opp, ...st }
      }
      if (st.kills > maxK) {
        maxK = st.kills
        victim = { name: opp, ...st }
      }
    }

    const commentary: string[] = []

    if (p.avg_HLTV >= 1.5)
      commentary.push(`HLTV ${p.avg_HLTV.toFixed(2)} — это уровень про-сцены. В нашем лобби это просто нечестно.`)
    else if (p.avg_HLTV >= 1.1)
      commentary.push(`HLTV ${p.avg_HLTV.toFixed(2)} — крепкий боец, с таким не страшно идти в раш.`)
    else if (p.avg_HLTV >= 0.8)
      commentary.push(`HLTV ${p.avg_HLTV.toFixed(2)} — средний уровень, ни рыба ни мясо.`)
    else if (p.avg_HLTV >= 0.6)
      commentary.push(`HLTV ${p.avg_HLTV.toFixed(2)} — ниже среднего. Есть куда расти. Сильно куда расти.`)
    else commentary.push(`HLTV ${p.avg_HLTV.toFixed(2)} — ну такое. Может, попробовать Dota?`)

    if (p.avg_ADR >= 110)
      commentary.push(
        `${p.avg_ADR.toFixed(0)} ADR — наносит больше урона, чем вся вражеская команда вместе взятая. Абсолютный зверь.`,
      )
    else if (p.avg_ADR >= 80) commentary.push(`${p.avg_ADR.toFixed(0)} ADR — дамажит нормально, свой хлеб отрабатывает.`)
    else if (p.avg_ADR < 55)
      commentary.push(`${p.avg_ADR.toFixed(0)} ADR — в среднем за раунд не может убить даже одного. Может, хоть флешки кидать?`)

    if (p.KD >= 1.5) commentary.push(`K/D ${p.KD} — убивает полтора человека за каждую свою смерть. Обменный курс огонь.`)
    else if (p.KD < 0.6) commentary.push(`K/D ${p.KD} — ходячая кормушка для вражеской экономики.`)

    if (p.FK > 0 && p.FD > 0) {
      const fkr = p.FK / p.FD
      if (fkr >= 2) commentary.push(`FK/FD ${p.FK}/${p.FD} — настоящий entry-god. Заходит первым и УБИВАЕТ первым.`)
      else if (fkr >= 1.2) commentary.push(`FK/FD ${p.FK}/${p.FD} — агрессивный вход, чаще убивает чем умирает первым.`)
      else if (fkr < 0.6) commentary.push(`FK/FD ${p.FK}/${p.FD} — камикадзе. Заходит первым и сразу ложится. Каждый раз.`)
    }

    if (s < 0.2) commentary.push(`Стабильность: робот. Дёргается в диапазоне — можно часы сверять.`)
    else if (s < 0.3) commentary.push(`Стабильный игрок — знаешь что от него ожидать.`)
    else if (s > 0.5) commentary.push(`Нестабильный как курс рубля. Сегодня s1mple, завтра сильвер.`)

    if (p.win_pct >= 75)
      commentary.push(`Винрейт ${p.win_pct}% — этот человек притягивает победы. Или просто всегда в сильной команде, хм.`)
    else if (p.win_pct < 30 && p.matches >= 5) commentary.push(`Винрейт ${p.win_pct}% — пора задуматься о смене вида спорта.`)

    const clutches = p.cl_1v1 + p.cl_1v2 + p.cl_1v3 + p.cl_1v4 + p.cl_1v5
    if (clutches >= 10) commentary.push(`${clutches} клатчей — нервы из стали, руки из титана.`)
    else if (clutches >= 5) commentary.push(`${clutches} клатчей — когда надо, вытащит.`)

    if (p.avg_HS_pct >= 25) commentary.push(`Хедшот ${p.avg_HS_pct}% — целится в голову, а не в ноги. Приятно.`)
    else if (p.avg_HS_pct < 12) commentary.push(`Хедшот ${p.avg_HS_pct}% — стреляет куда попало. Буквально.`)

    if (p.avg_KAST_pct < 55)
      commentary.push(`KAST ${p.avg_KAST_pct}% — почти половину раундов вообще никак не участвует. Призрак.`)

    if (nemesis) {
      const nd = nemesis.deaths - nemesis.kills
      if (nd > 15)
        commentary.push(
          `Заклятый враг — ${nemesis.name}. Умер от него ${nemesis.deaths} раз. Это уже не немезида, это абьюз.`,
        )
      else if (nd > 5) commentary.push(`${nemesis.name} — его персональный кошмар (${nemesis.deaths} смертей).`)
    }
    if (victim && victim.name !== nemesis?.name) {
      const vd = victim.kills - victim.deaths
      if (vd > 15) commentary.push(`Любимая жертва — ${victim.name}. Убил его ${victim.kills} раз. Просто издевательство.`)
      else if (vd > 5) commentary.push(`${victim.name} для него — ходячий фраг (${victim.kills} убийств).`)
    }

    return { ...p, std: s, tier: t, tierClass: tc, role, commentary, nemesis, victim }
  })
}

function combinations(a: number[], k: number): number[][] {
  const result: number[][] = []
  function combo(start: number, cur: number[]) {
    if (cur.length === k) {
      result.push([...cur])
      return
    }
    for (let i = start; i < a.length; i++) {
      cur.push(a[i])
      combo(i + 1, cur)
      cur.pop()
    }
  }
  combo(0, [])
  return result
}

/** Игроки с достаточной выборкой, по убыванию HLTV (для драфта и фиксированного порядка пула). */
export function eligibleForTeams(players: PlayerRow[]): PlayerRow[] {
  return players.filter((p) => p.matches >= 5).sort((a, b) => b.avg_HLTV - a.avg_HLTV)
}

function teamSplitFromIndices(pool: PlayerRow[], t1idx: number[]): TeamSplit {
  const allIdx = pool.map((_, i) => i)
  const t2idx = allIdx.filter((i) => !t1idx.includes(i))
  const t1 = t1idx.map((i) => pool[i])
  const t2 = t2idx.map((i) => pool[i])
  const h1 = t1.reduce((s, p) => s + p.avg_HLTV, 0) / 5
  const h2 = t2.reduce((s, p) => s + p.avg_HLTV, 0) / 5
  const a1 = t1.reduce((s, p) => s + p.avg_ADR, 0) / 5
  const a2 = t2.reduce((s, p) => s + p.avg_ADR, 0) / 5
  const k1 = t1.reduce((s, p) => s + p.KD, 0) / 5
  const k2 = t2.reduce((s, p) => s + p.KD, 0) / 5
  const sc = Math.abs(h1 - h2) * 3 + Math.abs(a1 - a2) / 100 + Math.abs(k1 - k2) * 0.5
  return { t1, t2, sc, h1, h2, a1, a2, k1, k2 }
}

/** Ровно 10 игроков в `pool` (порядок: лучше отсортировать по HLTV). Перебор 126 уникальных 5×5. */
export function findFairSplit(pool: PlayerRow[]): TeamSplit | null {
  if (pool.length !== 10) return null
  const rest = [1, 2, 3, 4, 5, 6, 7, 8, 9]
  let best: TeamSplit | null = null
  let bs = Infinity
  for (const c of combinations(rest, 4)) {
    const t1idx = [0, ...c].sort((a, b) => a - b)
    const split = teamSplitFromIndices(pool, t1idx)
    if (split.sc < bs) {
      bs = split.sc
      best = split
    }
  }
  return best
}

/** Все варианты сплита (игрок с индексом 0 всегда в первой команде — покрывает каждое разбиение ровно раз). */
export function enumerateFairSplits(pool: PlayerRow[]): TeamSplit[] {
  if (pool.length !== 10) return []
  const rest = [1, 2, 3, 4, 5, 6, 7, 8, 9]
  const out: TeamSplit[] = []
  for (const c of combinations(rest, 4)) {
    const t1idx = [0, ...c].sort((a, b) => a - b)
    out.push(teamSplitFromIndices(pool, t1idx))
  }
  return out
}

/**
 * Случайный сплит среди почти оптимальных (скор ≈ лучшему), чтобы команды слегка менялись без дисбаланса.
 */
export function pickNearFairSplit(pool: PlayerRow[], rng: () => number = Math.random): TeamSplit | null {
  const splits = enumerateFairSplits(pool)
  if (splits.length === 0) return null
  const best = Math.min(...splits.map((s) => s.sc))
  const eps = Math.max(0.0015, best * 0.045)
  const good = splits.filter((s) => s.sc <= best + eps)
  const pick = good[Math.floor(rng() * good.length)]
  return pick ?? null
}

/** Случайно поменять местами Команда А / Б (та же расстановка). */
export function maybeFlipTeams(split: TeamSplit, rng: () => number = Math.random): TeamSplit {
  if (rng() >= 0.5) return split
  return {
    ...split,
    t1: split.t2,
    t2: split.t1,
    h1: split.h2,
    h2: split.h1,
    a1: split.a2,
    a2: split.a1,
    k1: split.k2,
    k2: split.k1,
  }
}

/** Равномерно выбрать 10 игроков из лобби. */
export function randomTenFromEligible(eligible: PlayerRow[], rng: () => number = Math.random): PlayerRow[] {
  if (eligible.length <= 10) return [...eligible]
  const a = [...eligible]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[a[i], a[j]] = [a[j]!, a[i]!]
  }
  return a.slice(0, 10)
}

/**
 * Слегка изменить состав: заменить `swaps` случайных игроков на тех, кто вне состава — средние по лобби не прыгают так сильно, как полный рандом.
 */
export function jitterRoster(
  eligible: PlayerRow[],
  current: PlayerRow[],
  rng: () => number = Math.random,
  swaps = 2,
): PlayerRow[] {
  if (eligible.length <= 10) return [...eligible]
  const names = new Set(current.map((p) => p.name))
  const roster = [...current]
  for (let s = 0; s < swaps; s++) {
    const outside = eligible.filter((p) => !names.has(p.name))
    if (outside.length === 0) break
    const ri = Math.floor(rng() * roster.length)
    const oi = Math.floor(rng() * outside.length)
    const out = roster[ri]!
    const inn = outside[oi]!
    names.delete(out.name)
    names.add(inn.name)
    roster[ri] = inn
  }
  return roster
}

export function barColorsByTier(avgHltv: number): string {
  const [, t] = tier(avgHltv)
  if (t === 'tier-s') return '#fbbf24'
  if (t === 'tier-a') return '#4ade80'
  if (t === 'tier-b') return '#22d3ee'
  if (t === 'tier-c') return '#8888a0'
  return '#f87171'
}

export function clrClass(v: number, good: number, bad: number, higher = true): string {
  if (higher) return v >= good ? 'good' : v <= bad ? 'bad' : ''
  return v <= good ? 'good' : v >= bad ? 'bad' : ''
}
