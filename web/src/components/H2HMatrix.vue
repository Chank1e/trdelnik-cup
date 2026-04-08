<script setup lang="ts">
import type { H2HMap, PlayerProfile } from '../types/player'

export interface Props {
  profiles: PlayerProfile[]
  h2h: H2HMap
}

defineProps<Props>()
</script>

<template>
  <section id="h2h">
    <h2>Кто кого ебашит</h2>
    <p style="color: var(--dim); font-size: 0.88rem; margin-bottom: 1rem">
      Строки = убийца, столбцы = жертва. Зелёное — доминирует, красное — доминируют его.
    </p>
    <div class="card h2h-table">
      <table>
        <thead>
          <tr>
            <th></th>
            <th
              v-for="p in profiles"
              :key="p.name"
              style="
                writing-mode: vertical-lr;
                transform: rotate(180deg);
                max-width: 28px;
                font-size: 0.7rem;
              "
            >
              {{ p.name }}
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="p1 in profiles" :key="p1.name">
            <td style="font-weight: 600; font-size: 0.75rem; white-space: nowrap; text-align: left">
              {{ p1.name }}
            </td>
            <td
              v-for="p2 in profiles"
              :key="p1.name + '-' + p2.name"
              :class="
                p1.name === p2.name
                  ? 'h2h-self'
                  : (() => {
                      const s = h2h[p1.name]?.[p2.name]
                      if (!s) return ''
                      const d = s.kills - s.deaths
                      return d > 0 ? 'h2h-pos' : d < 0 ? 'h2h-neg' : ''
                    })()
              "
              :title="
                p1.name === p2.name
                  ? ''
                  : `${p1.name} → ${p2.name}: ${
                      h2h[p1.name]?.[p2.name]
                        ? `${h2h[p1.name][p2.name].kills}k / ${h2h[p1.name][p2.name].deaths}d`
                        : ''
                    }`
              "
            >
              <template v-if="p1.name === p2.name">—</template>
              <template v-else-if="!h2h[p1.name]?.[p2.name]">—</template>
              <template v-else>
                {{ h2h[p1.name][p2.name].kills }}/{{ h2h[p1.name][p2.name].deaths }}<br />
                <small
                  :style="{
                    color:
                      h2h[p1.name][p2.name].kills - h2h[p1.name][p2.name].deaths >= 0
                        ? 'var(--green)'
                        : 'var(--red)',
                  }"
                >
                  {{
                    (h2h[p1.name][p2.name].kills - h2h[p1.name][p2.name].deaths >= 0 ? '+' : '') +
                    (h2h[p1.name][p2.name].kills - h2h[p1.name][p2.name].deaths)
                  }}
                </small>
              </template>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
