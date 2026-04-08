<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { PlayerRow, TeamSplit } from '../types/player'
import {
  eligibleForTeams,
  findFairSplit,
  getRole,
  jitterRoster,
  maybeFlipTeams,
  pickNearFairSplit,
  randomTenFromEligible,
} from '../lib/analytics'

const props = defineProps<{ players: PlayerRow[] }>()

const eligible = computed(() => eligibleForTeams(props.players))

const selectedNames = ref<string[]>([])

watch(
  eligible,
  (el) => {
    if (el.length < 10) {
      selectedNames.value = el.map((p) => p.name)
      return
    }
    const valid = new Set(el.map((p) => p.name))
    let next = selectedNames.value.filter((n) => valid.has(n))
    const need = 10 - next.length
    if (need > 0) {
      const have = new Set(next)
      for (const p of el) {
        if (next.length >= 10) break
        if (!have.has(p.name)) {
          next.push(p.name)
          have.add(p.name)
        }
      }
    } else if (next.length > 10) {
      const rank = new Map(el.map((p, i) => [p.name, i]))
      next = [...next].sort((a, b) => (rank.get(a) ?? 999) - (rank.get(b) ?? 999)).slice(0, 10)
    }
    selectedNames.value = next
  },
  { immediate: true },
)

const poolSorted = computed(() => {
  const el = eligible.value
  const m = new Map(el.map((p) => [p.name, p]))
  const list = selectedNames.value.map((n) => m.get(n)).filter((x): x is PlayerRow => x != null)
  return list.sort((a, b) => b.avg_HLTV - a.avg_HLTV)
})

const split = ref<TeamSplit | null>(null)

watch(
  poolSorted,
  (pool) => {
    if (pool.length !== 10) {
      split.value = null
      return
    }
    split.value = findFairSplit(pool)
  },
  { immediate: true },
)

const rnd = () => Math.random()

function toggle(name: string) {
  const i = selectedNames.value.indexOf(name)
  if (i >= 0) {
    selectedNames.value = selectedNames.value.filter((n) => n !== name)
  } else {
    if (selectedNames.value.length >= 10) return
    selectedNames.value = [...selectedNames.value, name]
  }
}

function isChecked(name: string) {
  return selectedNames.value.includes(name)
}

function canPickMore() {
  return selectedNames.value.length < 10
}

function randomRoster() {
  const el = eligible.value
  if (el.length < 10) return
  const pick = randomTenFromEligible(el, rnd)
  selectedNames.value = pick.map((p) => p.name)
}

function softShuffleRoster() {
  const el = eligible.value
  if (el.length <= 10 || poolSorted.value.length !== 10) return
  const j = jitterRoster(el, poolSorted.value, rnd, 2)
  selectedNames.value = j.map((p) => p.name)
}

function anotherFairVariant() {
  const pool = poolSorted.value
  if (pool.length !== 10) return
  const near = pickNearFairSplit(pool, rnd)
  if (!near) return
  split.value = maybeFlipTeams(near, rnd)
}

function resetFairSplit() {
  const pool = poolSorted.value
  if (pool.length !== 10) return
  split.value = findFairSplit(pool)
}

const countLabel = computed(() => `${selectedNames.value.length} / 10`)
</script>

<template>
  <section id="teams">
    <h2>Честный 5 на 5</h2>
    <p class="teams-lead">
      Выбери ровно 10 игроков из лобби (5+ матчей). Алгоритм перебирает все 5×5 и минимизирует разницу по HLTV,
      ADR и K/D. «Мягкий» рандом не ломает баланс: либо чуть меняем состав, либо берём другой почти оптимальный
      сплит.
    </p>

    <template v-if="eligible.length < 10">
      <p class="teams-hint">Мало данных: нужны минимум 10 игроков с 5+ матчами.</p>
    </template>

    <template v-else>
      <div class="draft card">
        <div class="draft-head">
          <span class="draft-title">Состав лобби</span>
          <span class="draft-count" :class="{ ok: selectedNames.length === 10, warn: selectedNames.length !== 10 }">
            {{ countLabel }}
          </span>
        </div>
        <div class="draft-actions">
          <button type="button" class="btn btn-ghost" @click="randomRoster">Случайные 10</button>
          <button
            type="button"
            class="btn btn-ghost"
            :disabled="eligible.length <= 10 || selectedNames.length !== 10"
            title="Заменить 1–2 игрока — средняя сила лобби почти не меняется"
            @click="softShuffleRoster"
          >
            Подкрутить состав
          </button>
          <button
            type="button"
            class="btn"
            :disabled="poolSorted.length !== 10"
            title="Другой вариант из почти лучших сплитов + случайный переворот сторон"
            @click="anotherFairVariant"
          >
            Другой честный вариант
          </button>
          <button type="button" class="btn btn-ghost" :disabled="poolSorted.length !== 10" @click="resetFairSplit">
            Лучший сплит заново
          </button>
        </div>
        <div class="picker-grid" role="group" aria-label="Выбор игроков">
          <label
            v-for="p in eligible"
            :key="p.name"
            class="picker-item"
            :class="{ on: isChecked(p.name), disabled: !isChecked(p.name) && !canPickMore() }"
          >
            <input
              type="checkbox"
              :checked="isChecked(p.name)"
              :disabled="!isChecked(p.name) && !canPickMore()"
              @change="toggle(p.name)"
            />
            <span class="picker-name">{{ getRole(p.name).icon }} {{ p.name }}</span>
            <span class="picker-meta">HLTV {{ p.avg_HLTV.toFixed(2) }} · {{ p.matches }} матч.</span>
          </label>
        </div>
      </div>

      <template v-if="selectedNames.length !== 10">
        <p class="teams-hint">Отметь ровно 10 человек — тогда появятся команды.</p>
      </template>

      <template v-else-if="!split">
        <p class="teams-hint">Не удалось посчитать сплит.</p>
      </template>

      <template v-else>
        <div class="grid2">
          <div class="team-box">
            <h3>Команда А</h3>
            <ul>
              <li v-for="p in split.t1" :key="p.name">
                <span>{{ getRole(p.name).icon }} <strong>{{ p.name }}</strong></span>
                <span class="team-stat">
                  HLTV {{ p.avg_HLTV.toFixed(2) }} | ADR {{ p.avg_ADR.toFixed(0) }} | K/D {{ p.KD.toFixed(2) }}
                </span>
              </li>
            </ul>
            <div class="team-avg">
              Средние: HLTV <strong>{{ split.h1.toFixed(3) }}</strong> | ADR <strong>{{ split.a1.toFixed(1) }}</strong> |
              K/D <strong>{{ split.k1.toFixed(2) }}</strong>
            </div>
          </div>
          <div class="team-box">
            <h3>Команда Б</h3>
            <ul>
              <li v-for="p in split.t2" :key="p.name">
                <span>{{ getRole(p.name).icon }} <strong>{{ p.name }}</strong></span>
                <span class="team-stat">
                  HLTV {{ p.avg_HLTV.toFixed(2) }} | ADR {{ p.avg_ADR.toFixed(0) }} | K/D {{ p.KD.toFixed(2) }}
                </span>
              </li>
            </ul>
            <div class="team-avg">
              Средние: HLTV <strong>{{ split.h2.toFixed(3) }}</strong> | ADR <strong>{{ split.a2.toFixed(1) }}</strong> |
              K/D <strong>{{ split.k2.toFixed(2) }}</strong>
            </div>
          </div>
        </div>
        <div class="card split-footer">
          <p class="split-diff">
            Разница: HLTV <strong>{{ Math.abs(split.h1 - split.h2).toFixed(3) }}</strong> | ADR
            <strong>{{ Math.abs(split.a1 - split.a2).toFixed(1) }}</strong> | K/D
            <strong>{{ Math.abs(split.k1 - split.k2).toFixed(2) }}</strong>
            <span class="split-score"> · скор {{ split.sc.toFixed(4) }}</span>
          </p>
          <p class="teams-hint tight">Чем меньше скор — тем ближе команды по стате. «Другой честный вариант» держит скор почти как у лучшего.</p>
        </div>
      </template>
    </template>
  </section>
</template>

<style scoped>
.teams-lead {
  color: var(--dim);
  font-size: 0.88rem;
  margin-bottom: 1rem;
  line-height: 1.55;
}

.teams-hint {
  color: var(--dim);
  font-size: 0.88rem;
  margin: 0.75rem 0;
}

.teams-hint.tight {
  margin-top: 0.4rem;
  font-size: 0.82rem;
}

.draft {
  margin-bottom: 1.25rem;
  padding: 1rem 1.1rem;
}

.draft-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 0.75rem;
}

.draft-title {
  font-weight: 600;
  color: var(--cyan);
}

.draft-count {
  font-size: 0.85rem;
  font-variant-numeric: tabular-nums;
}

.draft-count.ok {
  color: var(--green);
}

.draft-count.warn {
  color: var(--yellow);
}

.draft-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-bottom: 1rem;
}

.btn {
  font: inherit;
  font-size: 0.82rem;
  padding: 0.45rem 0.75rem;
  border-radius: 8px;
  border: 1px solid var(--accent);
  background: rgba(108, 99, 255, 0.2);
  color: var(--text);
  cursor: pointer;
}

.btn:hover:not(:disabled) {
  background: rgba(108, 99, 255, 0.35);
}

.btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.btn-ghost {
  border-color: var(--bg3);
  background: var(--bg2);
}

.picker-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 0.45rem;
}

.picker-item {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.35rem 0.5rem;
  padding: 0.45rem 0.55rem;
  border-radius: 8px;
  border: 1px solid var(--bg3);
  background: var(--bg2);
  cursor: pointer;
  transition: border-color 0.15s, background 0.15s;
}

.picker-item.on {
  border-color: rgba(108, 99, 255, 0.55);
  background: rgba(108, 99, 255, 0.08);
}

.picker-item.disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.picker-item input {
  accent-color: var(--accent);
}

.picker-name {
  flex: 1 1 auto;
  min-width: 0;
  font-size: 0.88rem;
}

.picker-meta {
  width: 100%;
  font-size: 0.75rem;
  color: var(--dim);
  padding-left: 1.35rem;
}

.team-avg {
  margin-top: 0.8rem;
  font-size: 0.82rem;
  color: var(--dim);
}

.split-footer {
  margin-top: 1rem;
  text-align: center;
}

.split-diff {
  font-size: 0.88rem;
  color: var(--dim);
}

.split-score {
  opacity: 0.85;
}
</style>
