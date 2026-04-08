<script setup lang="ts">
import { onMounted } from 'vue'
import { useAnalyticsData } from './composables/useAnalyticsData'
import RankingsTable from './components/RankingsTable.vue'
import OverviewCharts from './components/OverviewCharts.vue'
import PlayerProfiles from './components/PlayerProfiles.vue'
import H2HMatrix from './components/H2HMatrix.vue'
import ConsistencySection from './components/ConsistencySection.vue'
import TeamSplit from './components/TeamSplit.vue'

const { loading, error, profiles, h2h, teamSplit, load } = useAnalyticsData()

onMounted(() => load())
</script>

<template>
  <div class="container">
    <h1>Trdelnik Cup</h1>
    <p class="subtitle">
      Полный разбор полётов — 25 матчей, Прага &amp; Дюссельдорф — кто тащит, кто якорит, кто просто мясо
    </p>

    <nav class="toc">
      <a href="#rankings">Табель о рангах</a>
      <a href="#overview-charts">Графики</a>
      <a href="#profiles">Досье на каждого</a>
      <a href="#h2h">Кто кого ебашит</a>
      <a href="#consistency">Стабильность</a>
      <a href="#teams">Честный 5 на 5</a>
    </nav>

    <div v-if="loading" class="loading">Загружаем досье…</div>
    <div v-else-if="error" class="err">
      Не удалось загрузить JSON: {{ error }}. Локально запусти <code>npm run sync-data</code> в папке
      <code>web/</code> или скопируй <code>data/</code> в <code>web/public/data/</code>.
    </div>
    <template v-else>
      <RankingsTable :profiles="profiles" />
      <OverviewCharts :profiles="profiles" />
      <PlayerProfiles :profiles="profiles" />
      <H2HMatrix :profiles="profiles" :h2h="h2h" />
      <ConsistencySection :profiles="profiles" />
      <TeamSplit :split="teamSplit" />
    </template>
  </div>
</template>
