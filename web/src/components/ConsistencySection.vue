<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { Chart, registerables } from 'chart.js'
import type { PlayerProfile } from '../types/player'

Chart.register(...registerables)

const props = defineProps<{ profiles: PlayerProfile[] }>()

const cStd = ref<HTMLCanvasElement | null>(null)
const cRange = ref<HTMLCanvasElement | null>(null)
const cTrend = ref<HTMLCanvasElement | null>(null)
const charts: Chart[] = []

const filtered = () => props.profiles.filter((p) => p.matches >= 5)

function o() {
  return {
    indexAxis: 'y' as const,
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { color: '#22222e' }, ticks: { color: '#8888a0' } },
      y: { grid: { display: false }, ticks: { color: '#e0e0e8', font: { size: 11 } } },
    },
  }
}

function draw() {
  charts.forEach((c) => c.destroy())
  charts.length = 0
  const f = filtered()
  if (!f.length) return

  const n = f.map((p) => p.name)
  const s = f.map((p) => p.std)
  const sc = f.map((p) => (p.std < 0.25 ? '#4ade80' : p.std < 0.4 ? '#22d3ee' : p.std < 0.55 ? '#facc15' : '#f87171'))

  if (cStd.value) {
    charts.push(
      new Chart(cStd.value, {
        type: 'bar',
        data: { labels: n, datasets: [{ data: s, backgroundColor: sc }] },
        options: o(),
      }),
    )
  }

  if (cRange.value) {
    charts.push(
      new Chart(cRange.value, {
        type: 'bar',
        data: {
          labels: n,
          datasets: [
            { label: 'Мин', data: f.map((p) => Math.min(...p.match_log.map((x) => x.HLTV))), backgroundColor: 'rgba(248,113,113,0.6)' },
            { label: 'Сред', data: f.map((p) => p.avg_HLTV), backgroundColor: 'rgba(108,99,255,0.7)' },
            { label: 'Макс', data: f.map((p) => Math.max(...p.match_log.map((x) => x.HLTV))), backgroundColor: 'rgba(74,222,128,0.6)' },
          ],
        },
        options: {
          ...o(),
          plugins: { legend: { labels: { color: '#e0e0e8' } } },
        },
      }),
    )
  }

  const colors = ['#6c63ff', '#4ade80', '#f87171', '#facc15', '#22d3ee', '#fb923c', '#a78bfa', '#f472b6']
  const top = props.profiles.filter((p) => p.matches >= 7).slice(0, 8)
  if (cTrend.value && top.length) {
    const ml = Math.max(...top.map((p) => p.match_log.length))
    charts.push(
      new Chart(cTrend.value, {
        type: 'line',
        data: {
          labels: Array.from({ length: ml }, (_, i) => `#${i + 1}`),
          datasets: top.map((p, i) => ({
            label: p.name,
            data: p.match_log.map((x) => x.HLTV),
            borderColor: colors[i % colors.length],
            backgroundColor: 'transparent',
            tension: 0.3,
            pointRadius: 2,
            borderWidth: 2,
          })),
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { labels: { color: '#e0e0e8', font: { size: 11 } } } },
          scales: {
            x: { grid: { color: '#22222e' }, ticks: { color: '#8888a0' } },
            y: { grid: { color: '#22222e' }, ticks: { color: '#8888a0' }, suggestedMin: 0, suggestedMax: 3 },
          },
        },
      }),
    )
  }
}

onMounted(() => draw())
watch(() => props.profiles, draw, { deep: true })
onBeforeUnmount(() => charts.forEach((c) => c.destroy()))
</script>

<template>
  <section id="consistency">
    <h2>Стабильность</h2>
    <p style="color: var(--dim); font-size: 0.88rem; margin-bottom: 1rem">
      Кто играет ровно, а кто как рандом-генератор.
    </p>
    <div class="grid2">
      <div class="card">
        <h3>Разброс HLTV (меньше = стабильнее)</h3>
        <div class="chart-wrap"><canvas ref="cStd" /></div>
      </div>
      <div class="card">
        <h3>Диапазон: минимум — среднее — максимум</h3>
        <div class="chart-wrap"><canvas ref="cRange" /></div>
      </div>
    </div>
    <div class="card" style="margin-top: 1.5rem">
      <h3>Динамика HLTV по матчам</h3>
      <div class="chart-wrap chart-wrap-lg"><canvas ref="cTrend" /></div>
    </div>
  </section>
</template>
