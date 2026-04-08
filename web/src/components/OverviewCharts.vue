<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { Chart, registerables } from 'chart.js'
import type { PlayerProfile } from '../types/player'
import { barColorsByTier } from '../lib/analytics'

Chart.register(...registerables)

const props = defineProps<{ profiles: PlayerProfile[] }>()

const c1 = ref<HTMLCanvasElement | null>(null)
const c2 = ref<HTMLCanvasElement | null>(null)
const c3 = ref<HTMLCanvasElement | null>(null)
const c4 = ref<HTMLCanvasElement | null>(null)
const c5 = ref<HTMLCanvasElement | null>(null)
const c6 = ref<HTMLCanvasElement | null>(null)

const charts: Chart[] = []

function barOpts(minX?: number) {
  return {
    indexAxis: 'y' as const,
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: {
        grid: { color: '#22222e' },
        ticks: { color: '#8888a0' },
        ...(minX !== undefined ? { min: minX } : {}),
      },
      y: { grid: { display: false }, ticks: { color: '#e0e0e8', font: { size: 11 } } },
    },
  }
}

function draw() {
  charts.forEach((c) => c.destroy())
  charts.length = 0
  const pp = props.profiles
  if (!pp.length) return
  const names = pp.map((p) => p.name)
  const colors = pp.map((p) => barColorsByTier(p.avg_HLTV))

  const mk = (canvas: HTMLCanvasElement | null, type: 'bar', data: unknown, opts: object) => {
    if (!canvas) return
    charts.push(new Chart(canvas, { type, data: data as never, options: opts as never }))
  }

  mk(c1.value, 'bar', { labels: names, datasets: [{ data: pp.map((p) => p.avg_HLTV), backgroundColor: colors }] }, barOpts())
  mk(c2.value, 'bar', { labels: names, datasets: [{ data: pp.map((p) => p.avg_ADR), backgroundColor: colors }] }, barOpts())
  mk(c3.value, 'bar', { labels: names, datasets: [{ data: pp.map((p) => p.KD), backgroundColor: colors }] }, barOpts())
  mk(
    c5.value,
    'bar',
    { labels: names, datasets: [{ data: pp.map((p) => p.avg_KAST_pct), backgroundColor: colors }] },
    barOpts(40),
  )
  mk(c6.value, 'bar', { labels: names, datasets: [{ data: pp.map((p) => p.avg_HS_pct), backgroundColor: colors }] }, barOpts())
  mk(
    c4.value,
    'bar',
    {
      labels: names,
      datasets: [
        { label: 'Первые убийства', data: pp.map((p) => p.FK), backgroundColor: '#4ade80' },
        { label: 'Первые смерти', data: pp.map((p) => -p.FD), backgroundColor: '#f87171' },
      ],
    },
    {
      indexAxis: 'y' as const,
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { labels: { color: '#e0e0e8' } } },
      scales: {
        x: { stacked: true, grid: { color: '#22222e' }, ticks: { color: '#8888a0' } },
        y: { stacked: true, grid: { display: false }, ticks: { color: '#e0e0e8', font: { size: 11 } } },
      },
    },
  )
}

onMounted(() => draw())
watch(() => props.profiles, draw, { deep: true })
onBeforeUnmount(() => charts.forEach((c) => c.destroy()))
</script>

<template>
  <section id="overview-charts">
    <h2>Наглядно кто есть кто</h2>
    <div class="grid2">
      <div class="card">
        <h3>HLTV рейтинг — общая сила</h3>
        <div class="chart-wrap"><canvas ref="c1" /></div>
      </div>
      <div class="card">
        <h3>ADR — средний урон за раунд</h3>
        <div class="chart-wrap"><canvas ref="c2" /></div>
      </div>
      <div class="card">
        <h3>K/D — убил/умер</h3>
        <div class="chart-wrap"><canvas ref="c3" /></div>
      </div>
      <div class="card">
        <h3>Энтри: первые убийства vs первые смерти</h3>
        <div class="chart-wrap"><canvas ref="c4" /></div>
      </div>
      <div class="card">
        <h3>KAST% — полезность в раунде</h3>
        <div class="chart-wrap"><canvas ref="c5" /></div>
      </div>
      <div class="card">
        <h3>Хедшот % — качество прицела</h3>
        <div class="chart-wrap"><canvas ref="c6" /></div>
      </div>
    </div>
  </section>
</template>
