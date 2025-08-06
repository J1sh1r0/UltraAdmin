<template>
  <div class="dashboard-container animate__animated animate__fadeIn">
    <!-- Título -->
    <h1 class="dashboard-title">
      Bienvenido al <span class="highlight">Panel de Supervisión UltraLink</span>
    </h1>

    <!-- Tarjetas animadas -->
    <div class="card-grid">
      <Card
        v-for="(card, i) in cards"
        :key="i"
        class="dashboard-card animate__animated animate__fadeInUp"
        :style="{ animationDelay: `${i * 0.2}s` }"
      >
        <template #content>
          <div class="card-content">
            <i :class="card.icon" class="card-icon" :style="{ color: card.color }" />
            <div>
              <p class="card-label">{{ card.label }}</p>
              <h2 class="card-value">{{ animatedValues[i] }}</h2>
            </div>
          </div>
        </template>
      </Card>
    </div>

    <!-- Gráficas -->
    <div class="chart-grid">
      <Card class="dashboard-card animate__animated animate__fadeInLeft">
        <template #title>📅 Acciones esta semana</template>
        <template #content>
          <Chart type="bar" :data="accionesChartData" :options="chartOptions" class="chart" />
        </template>
      </Card>

      <Card class="dashboard-card animate__animated animate__fadeInRight">
        <template #title>📸 Fotos por categoría</template>
        <template #content>
          <Chart type="doughnut" :data="fotosChartData" :options="chartOptions" class="chart" />
        </template>
      </Card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import Chart from 'primevue/chart'
import Card from 'primevue/card'

const cards = [
  { label: 'Acciones de hoy', value: 42, icon: 'pi pi-calendar', color: '#3b82f6' },
  { label: 'Técnicos activos', value: 5, icon: 'pi pi-users', color: '#10b981' },
  { label: 'Fotos subidas', value: 67, icon: 'pi pi-image', color: '#8b5cf6' }
]

const animatedValues = ref(cards.map(() => 0))

onMounted(() => {
  cards.forEach((card, index) => {
    const step = Math.ceil(card.value / 30)
    const interval = setInterval(() => {
      if (animatedValues.value[index] < card.value) {
        animatedValues.value[index] += step
        if (animatedValues.value[index] > card.value) animatedValues.value[index] = card.value
      } else {
        clearInterval(interval)
      }
    }, 40)
  })
})

const accionesChartData = ref({
  labels: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'],
  datasets: [
    {
      label: 'Acciones',
      data: [12, 19, 9, 14, 23, 15, 8],
      backgroundColor: '#3b82f6',
      borderRadius: 8
    }
  ]
})

const fotosChartData = ref({
  labels: ['Instalaciones', 'Reparaciones', 'Mantenimiento'],
  datasets: [
    {
      data: [30, 25, 12],
      backgroundColor: ['#3b82f6', '#10b981', '#f59e0b']
    }
  ]
})

const getVar = (name: string) => getComputedStyle(document.body).getPropertyValue(name).trim()

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { labels: { color: getVar('--text-color') } },
    tooltip: {
      backgroundColor: getVar('--chart-bg'),
      titleColor: getVar('--text-color'),
      bodyColor: getVar('--text-color')
    }
  },
  scales: {
    x: {
      ticks: { color: getVar('--text-color') },
      grid: { color: 'rgba(120,120,120,0.1)' }
    },
    y: {
      ticks: { color: getVar('--text-color') },
      grid: { color: 'rgba(120,120,120,0.1)' }
    }
  }
}
</script>

<style scoped>
@import 'animate.css';

.dashboard-container {
  padding: 2rem;
  min-height: 100vh;
  background-color: var(--content-bg);
  color: var(--text-color);
  transition: background-color 0.3s ease;
}

.dashboard-title {
  font-size: 2rem;
  text-align: center;
  margin-bottom: 2rem;
}

.highlight {
  color: #3b82f6;
}

.card-grid,
.chart-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.dashboard-card {
  background-color: var(--card-bg);
  border-radius: 1.25rem;
  padding: 1rem;
  box-shadow: var(--card-shadow);
  transition: background-color 0.3s ease, box-shadow 0.3s ease;
  backdrop-filter: blur(6px);
}

.card-content {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.card-icon {
  font-size: 2.5rem;
}

.card-label {
  font-size: 0.875rem;
  color: var(--text-color);
}

.card-value {
  font-size: 2rem;
  font-weight: 700;
  color: var(--text-color);
}

.chart {
  width: 100%;
  height: 280px;
}
</style>
