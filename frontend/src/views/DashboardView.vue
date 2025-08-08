<template>
  <div class="dashboard-container animate__animated animate__fadeIn">
    <!-- Hero -->
    <header class="hero">
      <h1 class="dashboard-title">
        Bienvenido al <span class="highlight">Panel de Supervisión UltraLink</span>
      </h1>
      <p class="dashboard-subtitle">
        Supervisión en tiempo real • <span class="pulse-dot"></span> {{ fechaBonita }}
      </p>
    </header>

    <!-- KPIs -->
    <div class="card-grid">
      <Card
        v-for="(card, i) in cards"
        :key="card.label"
        class="dashboard-card kpi-card animate__animated animate__fadeInUp"
        :style="{ animationDelay: `${i * 0.12}s` }"
      >
        <template #content>
          <div class="card-content">
            <i :class="card.icon" class="card-icon" :style="{ color: card.color }" />
            <div class="kpi-main">
              <p class="card-label">{{ card.label }}</p>
              <div class="kpi-row">
                <h2 class="card-value">{{ animatedValues[i] }}</h2>
                <span
                  class="trend-badge"
                  :class="card.trend >= 0 ? 'up' : 'down'"
                  :title="`Variación vs. ayer: ${card.trend > 0 ? '+' : ''}${card.trend}%`"
                >
                  <i :class="card.trend >= 0 ? 'pi pi-arrow-up' : 'pi pi-arrow-down'"></i>
                  {{ card.trend > 0 ? '+' : '' }}{{ card.trend }}%
                </span>
              </div>

              <!-- Sparkline (ligero, CSS) -->
              <div class="sparkline">
                <span
                  v-for="(v, idx) in card.spark"
                  :key="idx"
                  class="spark-bar"
                  :style="{ '--h': `${v}%`, '--c': card.color }"
                />
              </div>
            </div>
          </div>
        </template>
      </Card>
    </div>

    <!-- Gráficas -->
    <div class="chart-grid">
      <Card class="dashboard-card chart-card animate__animated animate__fadeInLeft">
        <template #title>📅 Acciones esta semana</template>
        <template #content>
          <Chart type="bar" :data="accionesChartData" :options="chartOptions" class="chart" />
        </template>
      </Card>

      <Card class="dashboard-card chart-card animate__animated animate__fadeInRight">
        <template #title>📸 Fotos por categoría</template>
        <template #content>
          <Chart type="doughnut" :data="fotosChartData" :options="chartOptions" class="chart" />
        </template>
      </Card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import Chart from 'primevue/chart'
import Card from 'primevue/card'

/** ====== DATA KPI ====== */
const cards = [
  {
    label: 'Acciones de hoy',
    value: 42,
    icon: 'pi pi-calendar',
    color: '#3b82f6',
    trend: 8, // %
    spark: [25, 45, 35, 60, 70, 55, 80, 65, 90]
  },
  {
    label: 'Técnicos activos',
    value: 5,
    icon: 'pi pi-users',
    color: '#10b981',
    trend: -4,
    spark: [80, 76, 74, 70, 72, 68, 66, 69, 71]
  },
  {
    label: 'Fotos subidas',
    value: 67,
    icon: 'pi pi-image',
    color: '#8b5cf6',
    trend: 12,
    spark: [20, 28, 26, 50, 40, 48, 60, 70, 66]
  }
]

/** Numerador animado */
const animatedValues = ref(cards.map(() => 0))

/** Fecha bonita */
const fechaBonita = computed(() => {
  const d = new Date()
  const opts: Intl.DateTimeFormatOptions = { weekday: 'long', day: '2-digit', month: 'long', hour: '2-digit', minute: '2-digit' }
  return d.toLocaleDateString('es-MX', opts)
})

/** ====== CHARTS ====== */
const accionesChartData = ref({
  labels: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'],
  datasets: [
    {
      label: 'Acciones',
      data: [12, 19, 9, 14, 23, 15, 8],
      backgroundColor: (ctx: any) => {
        const { chart } = ctx
        const { ctx: g, chartArea } = chart
        if (!chartArea) return '#3b82f6'
        const grad = g.createLinearGradient(0, chartArea.top, 0, chartArea.bottom)
        grad.addColorStop(0, 'rgba(59,130,246,0.9)')
        grad.addColorStop(1, 'rgba(59,130,246,0.3)')
        return grad
      },
      borderRadius: 10,
      borderSkipped: false
    }
  ]
})

const fotosChartData = ref({
  labels: ['Instalaciones', 'Reparaciones', 'Mantenimiento'],
  datasets: [
    {
      data: [30, 25, 12],
      backgroundColor: ['#3b82f6', '#10b981', '#f59e0b'],
      hoverBackgroundColor: ['#2563eb', '#059669', '#d97706']
    }
  ]
})

/** Variables CSS del tema actual (se actualizan al volar con getComputedStyle) */
const getVar = (name: string) => getComputedStyle(document.body).getPropertyValue(name).trim()

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { labels: { color: getVar('--text-color') } },
    tooltip: {
      backgroundColor: getVar('--chart-bg') || 'rgba(15,23,42,0.85)',
      titleColor: getVar('--text-color'),
      bodyColor: getVar('--text-color'),
      padding: 12,
      cornerRadius: 10
    }
  },
  scales: {
    x: {
      ticks: { color: getVar('--text-color') },
      grid: { color: 'rgba(120,120,120,0.08)' }
    },
    y: {
      ticks: { color: getVar('--text-color') },
      grid: { color: 'rgba(120,120,120,0.08)' }
    }
  }
}

/** Animaciones al montar (count-up) */
onMounted(() => {
  // Stagger
  cards.forEach((card, index) => {
    const target = card.value
    const steps = 28
    const inc = Math.max(1, Math.round(target / steps))
    const timer = setInterval(() => {
      if (animatedValues.value[index] < target) {
        animatedValues.value[index] += inc
        if (animatedValues.value[index] > target) animatedValues.value[index] = target
      } else clearInterval(timer)
    }, 35 + index * 10)
  })
})
</script>

<style scoped>
@import 'animate.css';

/* ====== Lienzo general con acentos radiales ====== */
.dashboard-container {
  padding: 2rem;
  min-height: 100vh;
  background:
    radial-gradient(800px 300px at 15% 0%, rgba(59,130,246,0.08), transparent 60%),
    radial-gradient(900px 360px at 100% 20%, rgba(139,92,246,0.07), transparent 60%),
    var(--content-bg);
  color: var(--text-color);
  transition: background-color 0.3s ease, color 0.3s ease;
}

/* ====== Hero ====== */
.hero {
  text-align: center;
  margin-bottom: 1.75rem;
}

.dashboard-title {
  font-size: clamp(1.6rem, 2.2vw + 1rem, 2.4rem);
  font-weight: 800;
  margin: 0;
  line-height: 1.2;
}

.highlight {
  background: linear-gradient(90deg, #2563eb, #8b5cf6, #06b6d4);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  position: relative;
  white-space: nowrap;
}
.highlight::after {
  content: '';
  position: absolute;
  left: 0; right: 0; bottom: -6px;
  height: 4px;
  border-radius: 999px;
  background: linear-gradient(90deg, rgba(37,99,235,.25), rgba(139,92,246,.25));
  filter: blur(1px);
}

.dashboard-subtitle {
  margin-top: .6rem;
  color: color-mix(in oklab, var(--text-color) 70%, transparent);
  font-weight: 600;
  letter-spacing: .2px;
}

.pulse-dot {
  display: inline-block;
  width: 10px; height: 10px;
  border-radius: 50%;
  background: #22c55e;
  box-shadow: 0 0 0 0 rgba(34,197,94,.7);
  animation: pulse 1.8s infinite;
  vertical-align: middle;
  margin-right: .35rem;
}
@keyframes pulse {
  0% { box-shadow: 0 0 0 0 rgba(34,197,94,.7); }
  70% { box-shadow: 0 0 0 12px rgba(34,197,94,0); }
  100% { box-shadow: 0 0 0 0 rgba(34,197,94,0); }
}

/* ====== Grids ====== */
.card-grid,
.chart-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 1.2rem;
  margin-bottom: 2rem;
}

/* ====== Tarjetas ====== */
.dashboard-card {
  background: color-mix(in oklab, var(--card-bg, #fff) 88%, transparent);
  border-radius: 1.25rem;
  padding: 1rem 1.1rem;
  box-shadow: var(--card-shadow, 0 10px 18px rgba(2,6,23,.06));
  transition: transform .2s ease, box-shadow .25s ease, background .3s ease;
  backdrop-filter: blur(6px);
  position: relative;
  overflow: hidden;
}

/* Borde glow animado muy sutil */
.dashboard-card::before {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  padding: 1px;
  background: linear-gradient(135deg, rgba(59,130,246,.35), rgba(139,92,246,.25), rgba(16,185,129,.25));
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
          mask-composite: exclude;
  opacity: .65;
  pointer-events: none;
}

/* Hover */
.dashboard-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 12px 26px rgba(2,6,23,.08), 0 18px 38px rgba(37,99,235,.10);
}

/* KPI layout */
.card-content {
  display: grid;
  grid-template-columns: 54px 1fr;
  align-items: center;
  gap: 1rem;
}

.card-icon {
  font-size: 2rem;
  display: grid;
  place-items: center;
  width: 54px; height: 54px;
  border-radius: 16px;
  background: color-mix(in oklab, currentColor 16%, transparent);
  box-shadow: inset 0 0 0 1px color-mix(in oklab, currentColor 40%, transparent);
}

.card-label {
  font-size: 0.9rem;
  color: color-mix(in oklab, var(--text-color) 75%, transparent);
  margin-bottom: .15rem;
}

.card-value {
  font-size: 2rem;
  font-weight: 800;
  line-height: 1;
  color: var(--text-color);
  letter-spacing: .3px;
}

.kpi-row {
  display: flex;
  align-items: center;
  gap: .6rem;
}

.trend-badge {
  display: inline-flex;
  align-items: center;
  gap: .25rem;
  padding: .25rem .5rem;
  border-radius: 999px;
  font-size: .75rem;
  font-weight: 800;
  letter-spacing: .2px;
  background: rgba(2,6,23,.05);
  color: #111827;
  border: 1px solid rgba(2,6,23,.06);
}
:global(.dark-mode) .trend-badge { background: rgba(255,255,255,.06); color: #e5e7eb; border-color: rgba(255,255,255,.08); }
.trend-badge.up { color: #16a34a; border-color: rgba(22,163,74,.35); }
.trend-badge.down { color: #ef4444; border-color: rgba(239,68,68,.35); }

/* Sparkline CSS */
.sparkline {
  margin-top: .6rem;
  display: grid;
  grid-auto-flow: column;
  align-items: end;
  gap: 4px;
  height: 34px;
}
.spark-bar {
  width: 8px;
  height: calc(var(--h) * 1%);
  border-radius: 6px;
  background: color-mix(in oklab, var(--c) 60%, transparent);
  box-shadow: 0 1px 0 color-mix(in oklab, var(--c) 30%, transparent);
  transition: height .3s ease;
}

/* ====== Chart cards ====== */
.chart-card { padding: .5rem 1rem 1rem 1rem; }
.chart-card :deep(.p-card-title) { font-weight: 800; letter-spacing: .2px; }
.chart {
  width: 100%;
  height: 320px;
}

/* ====== Responsive ====== */
@media (max-width: 768px) {
  .dashboard-container { padding: 1.25rem; }
  .chart { height: 280px; }
}
</style>
