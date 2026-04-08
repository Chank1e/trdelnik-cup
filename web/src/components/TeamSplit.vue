<script setup lang="ts">
import type { TeamSplit } from '../types/player'
import { getRole } from '../lib/analytics'

defineProps<{ split: TeamSplit | null }>()
</script>

<template>
  <section id="teams">
    <h2>Честный 5 на 5</h2>
    <p style="color: var(--dim); font-size: 0.88rem; margin-bottom: 1rem">
      Алгоритм перебрал комбинации и нашёл максимально честный сплит по HLTV + ADR + K/D. Только игроки с 5+ матчами.
    </p>

    <template v-if="!split">
      <p>Мало данных для сплита.</p>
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
          <div style="margin-top: 0.8rem; font-size: 0.82rem; color: var(--dim)">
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
          <div style="margin-top: 0.8rem; font-size: 0.82rem; color: var(--dim)">
            Средние: HLTV <strong>{{ split.h2.toFixed(3) }}</strong> | ADR <strong>{{ split.a2.toFixed(1) }}</strong> |
            K/D <strong>{{ split.k2.toFixed(2) }}</strong>
          </div>
        </div>
      </div>
      <div class="card" style="margin-top: 1rem; text-align: center">
        <p style="font-size: 0.88rem; color: var(--dim)">
          Разница: HLTV <strong>{{ Math.abs(split.h1 - split.h2).toFixed(3) }}</strong> | ADR
          <strong>{{ Math.abs(split.a1 - split.a2).toFixed(1) }}</strong> | K/D
          <strong>{{ Math.abs(split.k1 - split.k2).toFixed(2) }}</strong>
        </p>
        <p style="font-size: 0.82rem; color: var(--dim); margin-top: 0.3rem">
          Честнее не бывает. Теперь проигравшие не могут жаловаться на состав.
        </p>
      </div>
    </template>
  </section>
</template>
