<script setup lang="ts">
import type { PlayerProfile } from '../types/player'
import { clrClass, getRole } from '../lib/analytics'

defineProps<{ profiles: PlayerProfile[] }>()
</script>

<template>
  <section id="rankings">
    <h2>Табель о рангах</h2>
    <p style="color: var(--dim); font-size: 0.88rem; margin-bottom: 1rem">
      Сортировка по HLTV 2.0 рейтингу. Зелёное — хорошо. Красное — пиздец.
    </p>
    <div class="card" style="overflow-x: auto">
      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>Боец</th>
            <th class="num">М</th>
            <th class="num">HLTV</th>
            <th class="num">ADR</th>
            <th class="num">K/D</th>
            <th class="num">Убил/Умер</th>
            <th class="num">KAST</th>
            <th class="num">HS%</th>
            <th class="num">FK/FD</th>
            <th class="num">Win%</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(p, i) in profiles" :key="p.name">
            <td class="num">{{ i + 1 }}</td>
            <td>
              {{ getRole(p.name).icon }} <strong>{{ p.name }}</strong><br />
              <small style="color: var(--dim)">{{ getRole(p.name).role }}</small>
            </td>
            <td class="num">{{ p.matches }}</td>
            <td class="num" :class="clrClass(p.avg_HLTV, 1.1, 0.7)">
              <strong>{{ p.avg_HLTV.toFixed(2) }}</strong>
            </td>
            <td class="num" :class="clrClass(p.avg_ADR, 80, 55)">{{ p.avg_ADR.toFixed(0) }}</td>
            <td class="num" :class="clrClass(p.KD, 1.0, 0.7)">{{ p.KD.toFixed(2) }}</td>
            <td class="num">{{ p.K }}/{{ p.D }}</td>
            <td class="num" :class="clrClass(p.avg_KAST_pct, 65, 55)">{{ p.avg_KAST_pct.toFixed(0) }}%</td>
            <td class="num">{{ p.avg_HS_pct.toFixed(0) }}%</td>
            <td class="num" :class="clrClass(p.FK / Math.max(p.FD, 1), 1.0, 0.7)">
              {{ p.FK }}/{{ p.FD }}
            </td>
            <td class="num">{{ p.win_pct.toFixed(0) }}%</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
