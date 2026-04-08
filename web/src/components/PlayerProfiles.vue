<script setup lang="ts">
import type { PlayerProfile } from '../types/player'
import { clrClass } from '../lib/analytics'

defineProps<{ profiles: PlayerProfile[] }>()

function tierColor(tc: string): string {
  if (tc === 'tier-s') return 'var(--gold)'
  if (tc === 'tier-a') return 'var(--green)'
  if (tc === 'tier-b') return 'var(--cyan)'
  if (tc === 'tier-c') return 'var(--dim)'
  return 'var(--red)'
}
</script>

<template>
  <section id="profiles">
    <h2>Досье на каждого</h2>
    <p style="color: var(--dim); font-size: 0.88rem; margin-bottom: 1.5rem">
      Подробный разбор каждого бойца. Без обид, только статистика (и немного сарказма).
    </p>

    <div v-for="p in profiles" :key="p.name" class="player-card" :class="p.tierClass">
      <div class="top">
        <div>
          <div class="name">{{ p.role.icon }} {{ p.name }}</div>
          <div class="role-line">{{ p.role.role }}</div>
        </div>
        <div class="tier-badge" :style="{ color: tierColor(p.tierClass) }">{{ p.tier }}</div>
      </div>
      <div class="tagline">{{ p.role.tagline }}</div>

      <div class="stats-grid">
        <div class="stat">
          <div class="val" :class="clrClass(p.avg_HLTV, 1.1, 0.7)">{{ p.avg_HLTV.toFixed(2) }}</div>
          <div class="lbl">HLTV</div>
        </div>
        <div class="stat">
          <div class="val">{{ p.avg_ADR.toFixed(0) }}</div>
          <div class="lbl">ADR</div>
        </div>
        <div class="stat">
          <div class="val" :class="clrClass(p.KD, 1.0, 0.7)">{{ p.KD.toFixed(2) }}</div>
          <div class="lbl">K/D</div>
        </div>
        <div class="stat">
          <div class="val">{{ p.avg_KAST_pct.toFixed(0) }}%</div>
          <div class="lbl">KAST</div>
        </div>
        <div class="stat">
          <div class="val">{{ p.avg_HS_pct.toFixed(0) }}%</div>
          <div class="lbl">HS%</div>
        </div>
        <div class="stat">
          <div class="val">{{ p.matches }}</div>
          <div class="lbl">Матчей</div>
        </div>
        <div class="stat">
          <div class="val">{{ p.win_pct.toFixed(0) }}%</div>
          <div class="lbl">Побед</div>
        </div>
        <div class="stat">
          <div class="val">{{ p.FK }}/{{ p.FD }}</div>
          <div class="lbl">FK/FD</div>
        </div>
        <div class="stat">
          <div class="val">{{ p.cl_1v1 + p.cl_1v2 + p.cl_1v3 + p.cl_1v4 + p.cl_1v5 }}</div>
          <div class="lbl">Клатчи</div>
        </div>
        <div class="stat">
          <div class="val">{{ p.std.toFixed(2) }}</div>
          <div class="lbl">Разброс</div>
        </div>
      </div>

      <div class="commentary">
        <p v-for="(line, i) in p.commentary" :key="i">{{ line }}</p>
      </div>

      <div class="nemesis-row">
        <div>
          💀 Немезида:
          <strong v-if="p.nemesis">{{ p.nemesis.name }}</strong>
          <span v-if="p.nemesis"> ({{ p.nemesis.deaths }} смертей / {{ p.nemesis.kills }} убийств)</span>
          <span v-else>—</span>
        </div>
        <div>
          🎯 Любимая жертва:
          <strong v-if="p.victim">{{ p.victim.name }}</strong>
          <span v-if="p.victim"> ({{ p.victim.kills }} убийств / {{ p.victim.deaths }} смертей)</span>
          <span v-else>—</span>
        </div>
      </div>
    </div>
  </section>
</template>
