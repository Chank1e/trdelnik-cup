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

export function buildTeams(players: PlayerRow[]): TeamSplit | null {
  const el = players.filter((p) => p.matches >= 5)
  if (el.length < 10) return null

  const idx = el.map((_, i) => i)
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

  let best: TeamSplit | null = null
  let bs = Infinity

  for (const t1 of combinations(idx, 5)) {
    const t2 = idx.filter((i) => !t1.includes(i)).slice(0, 5)
    if (t2.length < 5) continue
    const h1 = t1.reduce((s, i) => s + el[i].avg_HLTV, 0) / 5
    const h2 = t2.reduce((s, i) => s + el[i].avg_HLTV, 0) / 5
    const a1 = t1.reduce((s, i) => s + el[i].avg_ADR, 0) / 5
    const a2 = t2.reduce((s, i) => s + el[i].avg_ADR, 0) / 5
    const k1 = t1.reduce((s, i) => s + el[i].KD, 0) / 5
    const k2 = t2.reduce((s, i) => s + el[i].KD, 0) / 5
    const sc = Math.abs(h1 - h2) * 3 + Math.abs(a1 - a2) / 100 + Math.abs(k1 - k2) * 0.5
    if (sc < bs) {
      bs = sc
      best = {
        t1: t1.map((i) => el[i]),
        t2: t2.map((i) => el[i]),
        sc,
        h1,
        h2,
        a1,
        a2,
        k1,
        k2,
      }
    }
  }
  return best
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
