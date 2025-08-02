<template>
  <div class="p-4 fade-in">
    <h1 class="text-2xl font-bold mb-6">
      Bienvenido al Panel de Supervisión <span class="text-primary">UltraLink</span>
    </h1>

    <div class="grid md:grid-cols-3 gap-4">
      <div
        v-for="(card, i) in cards"
        :key="i"
        class="transition-transform transform hover:scale-105 duration-200 shadow-lg rounded-xl p-4 surface-card animate__animated animate__fadeInUp"
        :style="{ animationDelay: `${i * 0.15}s`, animationDuration: '0.6s' }"
      >
        <div class="flex items-center gap-4">
          <i :class="card.icon" class="text-4xl" :style="{ color: card.color }"></i>
          <div>
            <div class="text-gray-500 text-sm">{{ card.label }}</div>
            <div class="text-3xl font-bold" :style="{ color: card.color }">
              {{ card.value }}
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
const cards = [
  {
    label: 'Acciones de hoy',
    value: 42,
    icon: 'pi pi-calendar',
    color: '#2563eb' // azul
  },
  {
    label: 'Técnicos activos',
    value: 5,
    icon: 'pi pi-users',
    color: '#10b981' // verde
  },
  {
    label: 'Fotos subidas',
    value: 67,
    icon: 'pi pi-image',
    color: '#8b5cf6' // morado
  }
]
</script>

<style scoped>
/* Animación fade-in */
.fade-in {
  animation: fadeIn 0.5s ease-out;
}
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
